"""Rebuild the stereo edition from a locally supplied copy of the song."""
import argparse
import os
from pathlib import Path
import subprocess
import tempfile

import numpy as np


RATE = 48000
LENGTH = 3733488  # 77.781 s, including the end of the original audio
DELAY = 40640     # Measured against the 48 kHz single.
MEDIA = Path(__file__).resolve().parents[2] / "media"
CACHE = Path(os.environ.get("FILM_CACHE", Path(tempfile.gettempdir()) / "btb-4k"))
FF = os.environ.get("FFMPEG", "ffmpeg")


def decode(path):
    data = subprocess.check_output([
        FF, "-v", "error", "-i", str(path), "-map", "0:a:0", "-t", "77.781",
        "-ac", "2", "-ar", str(RATE), "-f", "f32le", "-"
    ])
    return np.frombuffer(data, dtype="<f4").reshape(-1, 2)


def ambience(original, song):
    """Keep effects in the old mix while suppressing its centred music."""
    # The left-minus-right channel is nearly free of the old music.
    side = (original[:, 0] - original[:, 1]) * .5
    centre = original.mean(axis=1)
    music = song.mean(axis=1)
    # Estimate the old music level in short overlapping windows. Attenuate
    # residuals in bins dominated by music, keeping uncorrelated sounds.
    window = np.hanning(2048).astype(np.float32)
    bed = np.zeros_like(centre)
    for start in range(0, len(centre) - len(window) + 1, 512):
        sl = slice(start, start + len(window))
        src, ref = music[sl], centre[sl]
        gain = np.clip(np.dot(src, ref) / (np.dot(src, src) + 1e-8), .65, .87)
        residual = np.fft.rfft((ref - gain * src) * window)
        power = np.abs(residual) ** 2
        mask = power / (power + .12 * np.abs(np.fft.rfft(src * window)) ** 2 + 1e-10)
        bed[sl] += np.fft.irfft(residual * mask) * window / 1.5
    # During the chorus the old mix often has no stereo effects at all.
    # Fade the estimated centre out there to avoid mixing a filtered copy
    # of the old vocals back into the new recording. Keep the side intact.
    step = RATE // 50
    def envelope(track):
        power = np.add.reduceat(track ** 2, np.arange(0, len(track), step)) / step
        return np.sqrt(np.convolve(power, np.hanning(15) / 7, mode="same"))

    weight = np.minimum(1, 1.6 * envelope(side) / (envelope(bed) + 1e-8))
    bed *= np.interp(np.arange(len(bed)), (np.arange(len(weight)) + .5) * step, weight)
    return np.column_stack((bed + side, bed - side))


def remix(source, delay, gain_db):
    original = decode(MEDIA / "summer.mp4")
    track = decode(source)
    if len(original) != LENGTH or not 0 <= delay < RATE * 2 or len(track) < LENGTH - delay:
        raise ValueError("Unexpected length or start offset")
    song = np.zeros_like(original)
    song[delay:] = track[:LENGTH - delay]
    for second in (4, 12, 25, 39, 47, 60, 72):
        sl = slice(second * RATE, (second + 2) * RATE)
        score = np.corrcoef(original[sl].mean(1), song[sl].mean(1))[0, 1]
        if not score > .96:
            raise ValueError(f"Check source and alignment at {second}s (correlation {score:.3f})")
    time = np.arange(LENGTH) / RATE
    effects = ambience(original, song)
    # Fade to the existing edit before the song cuts off at 76.12 s.
    amount = np.interp(time, [1.02, 1.12, 75.98, 76.055], [0, 1, 1, 0])
    blend = (.5 - .5 * np.cos(np.pi * amount))[:, None]
    mixed = original * (1 - blend) + (song * 10 ** (gain_db / 20) + effects) * blend
    if np.max(np.abs(mixed)) >= 1:
        raise ValueError("Clipping detected, reduce --gain-db")
    return mixed.astype("<f4").tobytes()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("song", type=Path)
    parser.add_argument("--delay", type=int, default=DELAY, help="Offset in 48 kHz samples")
    parser.add_argument("--gain-db", type=float, default=-.30)
    opts = parser.parse_args()
    with opts.song.open("rb") as f:
        header = f.read(42)
    info = int.from_bytes(header[18:26], "big")
    if (header[:4] != b"fLaC" or header[4] & 127 or info >> 44 != RATE
            or (info >> 41) & 7 != 1 or (info >> 36) & 31 < 15):
        parser.error("Expected a stereo 48 kHz FLAC file of at least 16 bits")
    pcm = remix(opts.song, opts.delay, opts.gain_db)
    subprocess.run([
        FF, "-v", "error", "-y", "-i", str(CACHE / "picture.mp4"),
        "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-i", "pipe:0",
        "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy",
        "-c:a", "flac", "-sample_fmt", "s32", "-bits_per_raw_sample", "24", "-strict", "-2",
        "-af", "alimiter=limit=0.86:level=0:latency=1:release=50",
        "-metadata", "title=Beyond the Blue · 向着更远的地方 · 4K FLAC Stereo",
        "-metadata:s:a:0", "handler_name=ヨルシカ · 老人と海 (FLAC Stereo)",
        "-movflags", "+faststart", str(MEDIA / "summer-4k.mp4")
    ], input=pcm, check=True)


if __name__ == "__main__":
    main()

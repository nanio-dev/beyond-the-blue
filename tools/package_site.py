"""Build a static site archive with both HD films at their public paths."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "dist" / "beyond-the-blue.zip"


def main():
    files = [ROOT / name for name in (
        ".nojekyll", "index.html", "film.html", "ui.css", "ui.js", "audio.js",
        "media/summer-1080p.mp4", "media/summer-4k.mp4",
    )]
    for directory in ("artwork", "images", "src"):
        files.extend(sorted(p for p in (ROOT / directory).rglob("*")
                            if p.suffix in {".js", ".bin", ".png", ".jpg", ".webp", ".txt"}))
    for path in files:
        if not path.is_file():
            raise SystemExit(f"Missing {path.relative_to(ROOT)}. See README.md for download links.")

    DEST.parent.mkdir(exist_ok=True)
    temp = DEST.with_suffix(".tmp")
    with ZipFile(temp, "w") as archive:
        for path in files:
            compression = ZIP_STORED if path.suffix == ".mp4" else ZIP_DEFLATED
            archive.write(path, path.relative_to(ROOT).as_posix(), compress_type=compression)
    temp.replace(DEST)
    print(f"{DEST} ({DEST.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()

# 向着更远的地方

[在线播放](https://beyond.nanio.cc/film.html) · [1080P](https://beyond.nanio.cc/media/summer-1080p.mp4) · [4K](https://beyond.nanio.cc/media/summer-4k.mp4)

两版均为 30 fps，共 2,333 帧，时长 77.781 秒。1080P 从 4K 缩小，直接复制 FLAC 立体声音轨。综合响度为 −10.0 LUFS，真峰值为 −1.1 dBTP。仓库保留的 [summer.mp4](summer.mp4) 用作混音参考和缺少高清文件时的备用视频。

## 重建 4K

从项目根目录运行。需要 Node.js、Playwright、支持 WebGL 2 和 WebCodecs 的 Chrome、FFmpeg、Python 和 NumPy。音源为本地的ヨルシカ《老人と海》48 kHz 立体声 FLAC 单曲。

~~~sh
npm install --no-save --no-package-lock playwright
node tools/film/render.cjs render
python tools/film/remix.py "老人と海.flac"
~~~

[时间线](../tools/film/timeline.mjs) 定义了 29 个镜头、标题和光照。[渲染脚本](../tools/film/render.cjs) 将画面存入临时目录中的 `picture.mp4`。可用 `CHROME`、`FFMPEG` 指定可执行文件，用 `FILM_CACHE` 指定临时目录，默认是系统临时目录下的 `btb-4k`。

使用 `node tools/film/render.cjs preview` 预览镜头。已缓存全部镜头时，可执行 `node tools/film/render.cjs render 24 25` 重拍第 25 段，再执行 `node tools/film/render.cjs mux` 更新画面。

[混音脚本](../tools/film/remix.py) 将音乐延后 40,640 个采样点，核对七处波形，保留原片环境声和首尾过渡。运行后覆盖 `media/summer-4k.mp4`。

## 生成 1080P

以下命令使用 Lanczos 缩放，保留原帧率、BT.709 色彩和同一条音轨。

~~~sh
ffmpeg -i media/summer-4k.mp4 -map 0:v:0 -map 0:a:0 -vf "scale=1920:1080:flags=lanczos+accurate_rnd+full_chroma_int,setsar=1" -c:v libx264 -preset slow -crf 15 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -c:a copy -strict -2 -metadata "title=Beyond the Blue · 向着更远的地方 · 1080p FLAC Stereo" -movflags +faststart media/summer-1080p.mp4
~~~

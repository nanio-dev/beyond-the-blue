<div align="center">

# 海上列车 · Beyond the Blue

**向着更远的地方**

[**在线预览**](https://beyond.nanio.cc/)　·　[**观看宣传片 〈01:18〉**](https://beyond.nanio.cc/film.html)　·　[**直达花田**](https://beyond.nanio.cc/?shot=field&s=716&t=9)

高清视频　[**1080P · MP4**](https://beyond.nanio.cc/media/summer-1080p.mp4)　·　[**4K · MP4**](https://beyond.nanio.cc/media/summer-4k.mp4)

[![海上列车宣传片封面，点击观看。两节蓝白电车从海面驶来，远处是灯塔与积云。](images/sea.jpg)](https://beyond.nanio.cc/film.html)

</div>

本项目基于 [tofeeqaroos76-coder 的《海上列车》](https://github.com/tofeeqaroos76-coder/beyond-the-blue) 修改，宣传片《向着更远的地方》参考[原作者的视频](https://www.bilibili.com/video/BV1gUyFz1E7W/)重新渲染并二次剪辑，配乐为ヨルシカ《老人と海》。

## 码头的白天与落日

![白天，从海湾上空俯瞰木栈桥、帆船和沙滩](images/pier-day.webp)

![落日时分，帆船的倒影映在粉金色的海面上](images/pier-sunset.webp)

列车开过海上长桥，窗外的蓝色一点点变成草地的绿。你可以一直坐在车里听海，也可以在任何时候按下 **F**，飞出车窗，去看刚才一闪而过的风景。

## 第一次来，试试这三段旅程

**坐在靠窗的位置。** 选「窗外的夏天」或「午后车厢」，打开右上角的声音。到了海上，按 **T** 看落日的颜色从车窗漫进来。

[![午后车厢](images/coach.jpg)](https://beyond.nanio.cc/?shot=salon&dusk=1)

**在花田等一班车。** 选「风中的花田」，看车尾掠过时铁轨边的草叶先伏下、再弹起。打开旅行设置调高风力，海浪、草坡和帘子都会跟着变。

[![电车从雏菊与麦穗上方驶过](images/bloom.jpg)](https://beyond.nanio.cc/?shot=field&s=716&t=9)

**下车，走到海边。** 按 **F** 自由飞行，再按 **8** 去小站，按 **V** 看风铃，或按 **M** 去码头找水下的鱼群。按 **H** 收起界面，遇到喜欢的画面就按 **P** 拍下来。

| 海边小站 | 浅海游鱼 |
| :---: | :---: |
| ![临海站台](images/nagisa.jpg) | ![码头旁的鱼群](images/fish.jpg) |
| **风铃与车票** | **盛夏草甸** |
| ![小站风铃](images/chime.jpg) | ![花坡与海](images/meadow.jpg) |

## 旅行指南

| 想做什么 | 怎么操作 |
| --- | --- |
| 随车旅行 | 打开自动运镜，或用 `[` 和 `]` 在 13 个机位间切换 |
| 暂停、调速 | 空格暂停或继续，底部可选 0.5×、1×、1.5×、2× |
| 自由飞行 | **F** 进入或返回，拖动环顾，**WASD** 移动，**Q / E** 降低或升高，**Shift** 加速 |
| 换个地方 | 飞行时使用目的地栏，18 个落点中有 **1** 浪尖、**4** 灯塔、**5** 帆港、**N** 草甸 |
| 等一场落日 | **T** 切换盛夏与黄昏，**C** 切换绘景天空与程序积云 |
| 留下照片 | **H** 隐藏或恢复界面，**P** 保存当前画面 |
| 听自己的歌 | 打开旅行设置，选择本地音频。文件在设备上播放，无需上传 |

手机上可以使用屏幕上的按钮、摇杆和升降键。建议横屏游览。集成显卡或较旧的设备可以在右上角设置里选择「流畅」。如果设备不支持 WebGL 2，也可以直接看[宣传片](https://beyond.nanio.cc/film.html)。

## 这片海是怎样动起来的

![贴近水面看列车驶过长桥，浪尖映着蓝天和桥墩，远处是灯塔](images/waterline.webp)

- **海面** 由不同尺度的波浪叠加。浅滩的礁石、桥墩旁的白沫和天空倒影会随视角变化。
- **风** 同时吹过海和陆地。近处能看到单片草叶，远处由简化的草簇和花色接上，沿山坡逐渐淡出。
- **镜头** 可以跟随列车、进入车厢、环绕车身，也可以离开轨道。在自由飞行里暂停列车，仍然能移动相机。

![从山坡上俯瞰电车驶向帆港](images/panorama.jpg)

## 在本地运行

下载或克隆仓库，在仓库根目录启动静态服务器。无需安装前端依赖或配置密钥。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

用支持 WebGL 2 的浏览器打开 [本地车站](http://127.0.0.1:8000/)。网页使用原生 JavaScript 和 [Three.js](src/THREE-LICENSE.txt)。场景代码在 `src/`，天空和海面数据在 `artwork/`。

## 高清视频与部署

播放器默认播放 1080P，切换到 4K 时保留播放位置。两个版本均为 30 fps，使用相同的 24 位、48 kHz FLAC 立体声音轨。

仓库只附带[原片](media/summer.mp4)。如需高清播放，请将上方两个 MP4 文件按原文件名放入 `media/` 目录。仅有原片时，播放器会自动播放原片。重新渲染和混音的方法见[视频制作说明](media/README.md)。

在项目根目录运行 `python tools/package_site.py` 即可生成 `dist/beyond-the-blue.zip`。将压缩包内容解压到静态站点根目录，确保首页为 `index.html`。建议服务器为 MP4 开启 HTTP Range 请求，便于拖动进度条和切换分辨率。

# Falcon Dive · Autumn Run

**V2.0.0** · English / [中文](#中文)

Fly above an autumn valley, fold your wings and follow a running hare through the grass. The 32-second flight uses Three.js, WebGL 2 and Web Audio. The terrain, animals, vegetation and sound are generated locally.

![First-person flight over an autumn valley](cover.webp)

## Take flight

[Download the standalone HTML](https://github.com/foxnet66/Falcon-Dive/raw/refs/heads/main/dist/index.html) and open the saved file in a browser with WebGL 2 and hardware acceleration. If the link shows the source, use **Save As** and keep the `.html` extension.

- **Watch flight** plays the full sequence. Move the pointer or tap the screen to reveal playback controls.
- **Free flight** lets you steer with the keyboard or by dragging on the screen. Landscape orientation works best on phones.
- **Compare video** opens a video from your device. Drag the divider to compare it with the live render. Playback follows relative progress so clips of different lengths finish together. The video stays on your device.

Start with **Auto** resolution. Higher settings, including 4K, depend on your graphics hardware.

| Input | Action |
| --- | --- |
| W / S or ↑ / ↓ | Climb / dive |
| A / D or ← / → | Bank left / right |
| Shift or E / Q | Flap / brake |
| Space / R | Pause or resume / restart |
| M / F / Esc | Sound / fullscreen / menu |

## Build

Use Node.js 22 or newer with npm. Run these commands from the repository root.

```sh
npm ci
npm run build
```

Open `dist/index.html` directly or serve `dist/` on a static host. The build embeds the cover, scripts and Three.js license in the HTML. Rebuild after changing the source.

| Source | Purpose |
| --- | --- |
| `flight.js`, `view.js` | Flight path, steering, camera, lighting and postprocessing |
| `wings.js`, `rabbit.js`, `hollow.js` | Falcon, hare, fallen tree and flock |
| `land.js`, `forest.js`, `meadow.js` | Terrain, sky, woodland and grass |
| `audio.js`, `compare.js` | Sound design and local video comparison |
| `shell.html`, `main.js`, `build.mjs` | Interface, playback and build |

## 中文

**猎隼俯冲 · 秋林追逐** 是一段 32 秒的第一视角实时飞行体验。猎隼从山谷上空俯冲，贴着草尖追逐野兔，最后越过倒木，穿过惊起的鸟群。

[下载单文件离线版](https://github.com/foxnet66/Falcon-Dive/raw/refs/heads/main/dist/index.html)，保存后用支持 WebGL 2 的浏览器打开。建议开启硬件加速，先用自动画质体验。点击右上角的语言按钮即可切换中英文。

- **观看俯冲** 可暂停、拖动进度条和重播。
- **自由飞行** 用 W / S 升降，A / D 转向，Shift 振翅，Q 减速。手机上可以横屏拖动操控。
- **导入视频对比** 可选取本地视频，拖动分隔线对照参考画面。两段画面按进度百分比同步，视频只在本机读取。

修改源码后，在项目根目录依次运行 `npm ci` 和 `npm run build`，生成的 `dist/index.html` 可以离线打开，也可将 `dist/` 目录部署到静态网站。

[Original challenge on X / 原帖](https://x.com/camperaigg/status/2135112396972949754)

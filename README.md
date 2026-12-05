# Lumen & Cosmos · 浪漫 3D 粒子星海合集

> 纯原生 WebGL + 5 级 HDR 辉光（Bloom）+ ACES 电影级色调映射打造的 5 款交互式 3D 粒子浪漫网页。  
> **零外部依赖 · 单文件离线可运行 · 支持拖拽旋转 / 滚轮缩放 / 自定义署名 / 合成器八音盒音乐。**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-ff8ec6.svg)](https://aayantha482-debug.github.io/lumen-cosmos/)
[![License: MIT](https://img.shields.io/badge/License-MIT-pink.svg)](LICENSE)
[![WebGL](https://img.shields.io/badge/Rendering-WebGL%20HDR%20Bloom-63c6ff.svg)](#技术亮点)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-5effde.svg)](#快速使用)

**在线体验地址（GitHub Pages）**：https://aayantha482-debug.github.io/lumen-cosmos/

---

## 效果预览

### 01 · 粉樱湖畔圣诞树 (`01-粉樱粒子圣诞树.html`)
星光掠湖点燃同心涟漪环，36,000 颗樱粉粒子与红宝石/珍珠球饰逐层绽放，湖面实时波纹镜面倒影。

![粉樱湖畔圣诞树](previews/01-sakura-tree.png)

### 02 · 璀璨星河与星球 (`02-璀璨星河与星球.html`)
全屏着色器实时渲染深海蔚蓝地平线、旋转云海与瑞利大气弧光；42,000 颗倾斜吸积盘粒子、脉冲星极轴喷流与流星划空。

![璀璨星河与星球](previews/02-cosmic-horizon.png)

### 03 · 极光冰晶圣诞树 (`03-极光冰晶圣诞树.html`)
实时流动的翡翠北极光幕帘与冰湖倒影，六瓣雪晶构型冰蓝粒子树搭配六角霜环与蓝宝石珠饰。

![极光冰晶圣诞树](previews/03-aurora-tree.png)

### 04 · 鎏金黑曜圣诞树 (`04-流金星尘圣诞树.html`)
香槟金与黑曜石高定配色，双螺旋液态流金丝带环绕，缀以红宝石、祖母绿球饰与升腾金色星火。

![鎏金黑曜圣诞树](previews/04-golden-tree.png)

### 05 · 星云爱心与星环 (`05-星云爱心与星环.html`)
隐式曲面均匀采样的无接缝 3D 立体爱心，随真实双拍心跳脉冲跳动，外圈环绕带卡西尼环缝的三层倾斜土星星环。

![星云爱心与星环](previews/05-nebula-heart.png)

---

## 快速使用

1. **本地直接打开**：下载本仓库，直接双击 `index.html` 或任意一款 `01~05-*.html`，无需联网、无需安装任何依赖。
2. **自定义收件人署名**：
   - 在 `index.html` 顶部输入框填写称呼后再点击进入；
   - 或直接在任意场景网址后追加参数 `?to=TA的名字`，例如：`01-粉樱粒子圣诞树.html?to=小鱼`；
   - 或在页面底部悬浮栏点击 **✎ 署名** 按钮实时修改。
3. **部署为在线链接（GitHub Pages）**：
   - Fork 本仓库后，进入 **Settings → Pages → Branch 选择 `main` / `/ (root)` → Save**，等待约 1 分钟即可通过在线链接直接分享给朋友！

---

## 交互与快捷键

| 操作 / 快捷键 | 功能 |
| :--- | :--- |
| 鼠标左键拖拽 / 单指滑动 | 360° 自由旋转视角 |
| 鼠标滚轮 | 缩放远近 |
| `H` | 纯净模式（隐藏文字与代码，方便录屏） |
| `R` | 重播开场入场动画 |
| `M` | 开关内置 Web Audio 混响八音盒音乐 |
| `F` | 全屏切换 |

> 提示：在 URL 中追加 `?clean` 可默认以无文字纯净模式打开；追加 `?t=9` 可直接跳过开场动画展示完整态。

---

## 技术亮点

- **自研轻量 WebGL 引擎 (`src/engine.js`)**：不依赖 Three.js，原生 WebGL 渲染 30,000 ~ 50,000 颗 GPU 粒子。
- **HDR 5 级高斯模糊辉光（Bloom）+ ACES 电影级色调映射**：配合暗角与细微胶片颗粒，避免普通 Canvas 粒子的廉价塑料感。
- **实时程序化着色器**：星球大气瑞利散射、动态云海、北极光幕帘、深空体积星云、3D 球面高光饰件均由 GLSL 着色器实时绘制。
- **零外部音频依赖**：使用原生 Web Audio API 合成多泛音八音盒音色与算法混响。

---

## 二次开发与重新打包

如果你想修改文案、配色、粒子数量或新增场景，可以编辑 `src/` 目录下的源码，然后用 Node.js 重新打包成独立的单文件 HTML：

```bash
# 重新打包全部 5 个独立 HTML
node src/build.js

# 仅打包单个场景（按文件名关键字匹配）
node src/build.js sakura
```

目录结构：

```text
├── index.html                  # 作品集总览导航页
├── 01-粉樱粒子圣诞树.html        # 单文件独立页面（可直接双击/分享）
├── 02-璀璨星河与星球.html
├── 03-极光冰晶圣诞树.html
├── 04-流金星尘圣诞树.html
├── 05-星云爱心与星环.html
├── previews/                   # README 预览截图
└── src/
    ├── engine.js               # WebGL HDR Bloom 粒子引擎
    ├── template.html           # 统一视觉排版与样式模板
    ├── ui.js                   # 代码打字机、诗意文案轮播、混响音乐与交互
    ├── build.js                # 零依赖单文件打包脚本
    └── scenes/                 # 5 个场景的独立配置文件
```

---

## License

本项目采用 [MIT License](LICENSE) 开源，欢迎自由使用、二创与分享 ✨

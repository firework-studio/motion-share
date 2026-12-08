# LiDAR Point-Cloud Web Template（Firework Studio 开源模板）

一套 **零构建、零外部 3D 模型依赖、纯前端 WebGL + 2D 矢量 HUD** 的暗黑激光点云测绘风官网模板。

直接双击 `index.html` 就能运行，改一份 `config.js` 就能替换成你自己的品牌名、配色、章节文案和页脚粒子大字；内置 `.cursorrules` AI 协作规则和 [AI二次开发提示词.md](AI二次开发提示词.md)，丢给 Cursor / Claude Code / Trae 几分钟就能自由定制成你的品牌或 3D 模型。

---

## 核心特性

- **45,000 颗 WebGL GPU 抗锯齿圆点**：不依赖 Three.js 或任何 `.glb` 3D 文件，全部由数学参数实时生成，60fps 流畅运行。
- **4 套独立 3D 场景 + 激光扫描面 3D 粒子变形**：
  - `01 CAPTURE`：双层开窗现代展馆 + 顶部 `UAV-02` 往返航测轨道与 4 射线扫描足迹
  - `02 ENERGY`：6 层窗格立面热力塔楼 + 冰蓝热桥集群
  - `03 LIVING`：大跨度斜顶钢桁架大厅 + 空间人流热点
  - `04 ARCHIVE`：128×128 地形数据山峰 + 72 刻度罗盘环
- **实时测绘 HUD 联动**：鼠标拖拽旋转 / 方向键微调视角、`YAW / PITCH / SCAN 0X 000%→100%` 实时读数、3D 空间自动跟随的 `FLAG` 标注、左侧随滚动填充的 `06–12` 测绘刻度尺、底部统计数字滚动跳动。
- **Sticky 激光切片滚动 + 数据看板 + 页脚粒子大字**：往下滚动触发激光切片平面横扫点云，中段含折线面积图、12×24 交互热力矩阵与可切单位排行条，页脚根据 `config.js` 的品牌名自动采样生成蓝光扫描点云大字。

---

## 文件结构

```text
web/
├── index.html               # 页面骨架（双击直接浏览器打开）
├── style.css                # 暗黑测绘视觉系统与行遮罩动效
├── config.js                # ★ 核心配置文件（英文默认版，改这里即可换品牌）
├── config.zh.example.js     # ★ 中文配置示例（重命名为 config.js 即可切中文版）
├── pointcloud.js            # WebGL 4.5 万点云着色器 + 4 套程序化 3D 模型 + 矢量 HUD
├── charts.js                # 折线图、12×24 热力图、排行条
├── main.js                  # 场景轮播、SCAN 进度、数字跳动、滚动切片驱动
├── .cursorrules             # 给 Cursor / Claude Code / Trae 自动读取的防改崩规则
├── AI二次开发提示词.md       # 6 条可直接复制给 AI 的定制指令集
├── LICENSE                  # MIT 开源许可
└── README.md                # 本使用说明
```

---

## 1 分钟本地预览与改品牌

1. **直接预览**：双击 `index.html`，或在当前目录运行：
   ```bash
   python3 -m http.server 8088
   ```
2. **切换中文或换成你的品牌**：
   - 想直接用中文版：把 `config.zh.example.js` 复制覆盖 `config.js`；
   - 改品牌与配色：编辑 `config.js` 里的 `brand`、`brandWordmark`（页脚点云大字）、`email`、`accent` 和 `heroScenes`。
3. **让 AI 帮你自由定制**：用 Cursor / Claude Code / Trae 打开本文件夹（会自动读取 `.cursorrules`），直接复制 [AI二次开发提示词.md](AI二次开发提示词.md) 里的指令即可。

---

## 30 秒免费上线指南（无需服务器）

本模板为纯静态文件，以下任意平台均免费支持：
- **Netlify Drop**：打开 `app.netlify.com/drop`，把整个 `web/` 文件夹拖进去，30 秒生成可分享的 HTTPS 网址。
- **Cloudflare Pages / Vercel**：新建静态项目，直接上传 `web/` 文件夹或关联你的 GitHub 仓库，无需填写构建命令（Build command 留空，输出目录填 `.`）。
- **GitHub Pages**：推送到 GitHub 仓库后，在 `Settings → Pages` 选择 `main` 分支根目录即可自动发布。

---

## 开源许可

MIT License — Firework Studio（详见 `LICENSE`，可自由商用、修改与再分发）。

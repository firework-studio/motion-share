# motion-share

Firework 工作室分享的动效工程。每个文件夹都能单独运行：视频工程是 [HyperFrames](https://hyperframes.heygen.com) 工程（用 HTML 做视频），网页工具直接在浏览器里打开。

## 工程

| 工程 | 内容 |
| --- | --- |
| [status-bar-to-phone](status-bar-to-phone) | 手机状态栏变形成「连接中」图标，再还原、镜头拉开揭示手机 |
| [qr-tree](qr-tree) | 网页工具：二维码上长出一棵四季小树，点一下变成能扫的二维码 |
| [glass-logo](glass-logo) | 网页工具：水珠胀开成带彩色折射的玻璃图标，可换成自己的 logo |
| [refracted-text](refracted-text) | 网页工具：金属质感的字母依次升起，光带在表面流动，可改字 |
| [swarm-build](swarm-build) | 网页动效：一群光标把网页一层层搭出来，给元素加 `data-b` 就能用在自己的页面上 |
| [outdoor-lookbook](outdoor-lookbook) | 网页模板：服装品牌 Lookbook 购物页，3D 轮播、标记点、拖到身上试穿、中英文切换，改 `data.js` 即可换成自己的品牌 |
| [tutorial-film-skill](tutorial-film-skill) | Skill：把一条喜欢的短视频变成讲你自己内容的教程片，逐帧拆原片、写旁白、配音、会说话的主持人、一段段做出画面（Claude Code / Cursor / Trae 都能用） |
| [corner-cafe](corner-cafe) | 城市小店 01 · 咖啡窗：线稿街角，天黑店员按下开关、灯一盏盏亮起，路人经过路灯拖出影子；手机和电脑壁纸（静态图和首尾无缝的循环视频）加网页源码，可改店名 |
| [christmas-ball](christmas-ball) | 圣诞彩球红团子：液滴长成小红书图标，收藏星钻进团子，变成八颗圣诞彩球，彩带炸开后挂上 REDnote 的松枝；带运动路线和剪辑软件时间轴两种幕后画面 |
| [lidar-pointcloud](lidar-pointcloud) | 网页模板：零构建 WebGL 4.5 万激光雷达点云官网，支持 4 套建筑/地形 3D 粒子变形、无人机往返扫描、Sticky 激光切片滚动、动态数据看板与页脚点云大字；改 `config.js` 即可换品牌，附 AI 定制提示词 |

## 怎么用

视频工程需要 Node.js 18 以上。进入工程的文件夹：

```bash
npx hyperframes preview                    # 浏览器里预览
npx hyperframes render --output out.mp4    # 导出视频
```

网页工具的运行方法见各自的 README。每个工程的 README 里写了常改的地方和用到的做法。

## 许可

代码使用 MIT 协议（`LICENSE`）。

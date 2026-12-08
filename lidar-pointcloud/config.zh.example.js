// 中文配置示例：将此文件重命名为 config.js（覆盖原文件）即可一键切换为中文版官网
window.SITE_CONFIG = {
  brand: "你的品牌",                 // 左上角品牌名
  brandWordmark: "STUDIO",          // 页脚粒子扫描大字（建议 4–10 个大写英文字母效果最锐利）
  email: "hello@yourdomain.com",    // 页脚联系邮箱
  accent: "#7ab3ff",                // 全局激光强调色（如改色请同步改 pointcloud.js 里的 iceBlue）
  sceneDurationSec: 8.5,            // 每个首屏场景自动轮播时长（秒）

  nav: [
    { label: "核心能力", num: "01", href: "#capture" },
    { label: "性能数据", num: "02", href: "#telemetry" },
    { label: "实时模型", num: "03", href: "#hero" },
    { label: "联系合作", num: "04", href: "#footer" }
  ],

  heroScenes: [
    {
      id: "pavilion",
      num: "01",
      tab: "空间扫描",
      fig: "FIG. 01 / 展馆结构 / 实时点云",
      subfig: "LOCAL GRID / 1 : 400",
      eyebrow: "(01) CAPTURE / 空间交互 / 实时点云",
      titleTop: "用代码构建",
      titleBottom: "有深度的数字空间。",
      desc: "纯前端 WebGL 实时生成四万五千颗空间点云，不依赖重型 3D 模型文件，打开浏览器即刻流畅交互。",
      yaw: 0.62,
      pitch: 0.52,
      stats: [
        { label: "实时粒子数", num: 45000, suffix: "", decimals: 0 },
        { label: "模型覆盖率", num: 100.0, suffix: "%", decimals: 1 },
        { label: "外部模型体积", num: 0, suffix: " MB", decimals: 0 }
      ],
      flags: [
        { id: "FLAG-01", label: "屋顶天窗结构 · Δ 11 MM", x: -0.15, y: 0.52, z: -0.1 },
        { id: "FLAG-02", label: "立面热区监测", x: 0.96, y: -0.22, z: 0.74 },
        { id: "FLAG-03", label: "主梁基准校验", x: 0.35, y: 0.46, z: -0.45 }
      ]
    },
    {
      id: "tower",
      num: "02",
      tab: "建筑立面",
      fig: "FIG. 02 / 建筑塔楼 / 立面分析",
      subfig: "LOCAL GRID / 1 : 250",
      eyebrow: "(02) ENERGY / 立面网格 / 热力孪生",
      titleTop: "每一处结构，",
      titleBottom: "清晰可见。",
      desc: "多层窗格立面与蓝光热区由数学参数实时生成，切换场景时所有粒子沿扫描面丝滑重组。",
      yaw: 0.98,
      pitch: 0.46,
      stats: [
        { label: "标注单元", num: 64, suffix: "", decimals: 0 },
        { label: "立面精度", num: 2.1, suffix: " MM", decimals: 1 },
        { label: "刷新帧率", num: 60, suffix: " FPS", decimals: 0 }
      ],
      flags: [
        { id: "FL-01", label: "热桥区域 · 1.9 W/M²K", x: 0.45, y: 0.32, z: 0.52 },
        { id: "FL-02", label: "日照倾角 · 38°", x: -0.58, y: 0.56, z: 0.46 },
        { id: "FL-03", label: "气密性正常", x: 0.52, y: -0.25, z: -0.48 }
      ]
    },
    {
      id: "hall",
      num: "03",
      tab: "大跨空间",
      fig: "FIG. 03 / 中庭大厅 / 空间流线",
      subfig: "LOCAL GRID / 1 : 200",
      eyebrow: "(03) LIVING / 钢构桁架 / 空间洞察",
      titleTop: "让数据与结构，",
      titleBottom: "自然共生。",
      desc: "斜顶钢桁架与空间密度热点实时投射在同一画布中，适合科技产品、建筑工作室与创意团队官网。",
      yaw: 1.38,
      pitch: 0.58,
      stats: [
        { label: "追踪节点", num: 1240, suffix: "", decimals: 0 },
        { label: "峰值密度", num: 85, suffix: "%", decimals: 0 },
        { label: "平均停留", num: 41, suffix: " MIN", decimals: 0 }
      ],
      flags: [
        { id: "ZN-01", label: "桁架跨度 · 28 M", x: 0.1, y: 0.72, z: 0.0 },
        { id: "ZN-02", label: "人流聚集区", x: -0.52, y: -0.35, z: 0.32 },
        { id: "ZN-03", label: "空气指数 · 410 PPM", x: 0.56, y: -0.18, z: -0.25 }
      ]
    },
    {
      id: "archive",
      num: "04",
      tab: "数据地形",
      fig: "FIG. 04 / 数据高程 / 罗盘索引",
      subfig: "INDEX GRID / 128 × 128",
      eyebrow: "(04) ARCHIVE / 地形峰谷 / 开源定制",
      titleTop: "开源免费，",
      titleBottom: "即刻上线。",
      desc: "MIT 开源协议、零构建依赖，修改 config.js 即可在 3 分钟内变成你的专属官网。",
      yaw: 1.82,
      pitch: 0.56,
      stats: [
        { label: "高程采样点", num: 16384, suffix: "", decimals: 0 },
        { label: "响应延迟", num: 10, suffix: " MS", decimals: 0 },
        { label: "目标帧率", num: 60, suffix: " FPS", decimals: 0 }
      ],
      flags: [
        { id: "IDX-7F", label: "核心峰值节点", x: 0.32, y: 0.62, z: -0.24 },
        { id: "REPL-02", label: "多端同步在线", x: -0.58, y: 0.34, z: 0.42 },
        { id: "DIAL-360", label: "360° 测绘罗盘", x: 0.88, y: -0.42, z: 0.55 }
      ]
    }
  ],

  chapters: [
    {
      num: "01",
      tag: "CAPTURE",
      titleTop: "零外部模型，",
      titleBottom: "纯代码生成。",
      desc: "所有建筑与地形点云均由数学参数实时采样生成，无需加载几十兆的 3D 文件，秒开即互动。",
      specs: ["45,000 颗 WebGL 抗锯齿圆点", "纯前端零构建依赖", "支持鼠标拖拽与键盘旋转"]
    },
    {
      num: "02",
      tag: "MODEL",
      titleTop: "四套场景，",
      titleBottom: "丝滑 3D 变形。",
      desc: "共享同一套固定粒子池，切换场景时四万五千颗粒子沿蓝色激光扫描面自然重组。",
      specs: ["GPU 加速 60fps 粒子变形", "正弦缓动激光扫描平面", "可按提示词替换为任意 3D 结构"]
    },
    {
      num: "03",
      tag: "MONITOR",
      titleTop: "滚轮联动，",
      titleBottom: "精密仪表感。",
      desc: "左侧刻度尺、底部进度条与右侧激光切片实时跟随页面滚动，打造专业级测绘仪器体验。",
      specs: ["Sticky 激光切片滚动叙事", "3D 空间自动跟随 HUD 标签", "实时旋转 N/E/S/W 方位罗盘"]
    },
    {
      num: "04",
      tag: "ARCHIVE",
      titleTop: "改一份配置，",
      titleBottom: "马上发上线。",
      desc: "无需复杂打包，拖进 Netlify Drop / Cloudflare Pages / Vercel 即可 30 秒免费获得线上网址。",
      specs: ["MIT 协议可自由商用修改", "附带 Cursor / Claude Code 精修提示词", "页脚粒子大字随品牌名自动生成"]
    }
  ],

  telemetry: {
    areaTitle: "A / 渲染帧率表现",
    areaSub: "不同屏幕尺寸下的平均运行帧率 (FPS)",
    areaBig: "60",
    areaUnit: "AVG FPS",
    areaNote: "桌面与移动端实测",
    areaPoints: [
      { x: "2020", y: 38 }, { x: "2021", y: 44 }, { x: "2022", y: 49 },
      { x: "2023", y: 55 }, { x: "2024", y: 58 }, { x: "2025", y: 60 }, { x: "2026", y: 60 }
    ],
    heatTitle: "B / 光照与交互矩阵",
    heatSub: "悬停查看各时段模拟强度 / 24H × 12",
    rankTitle: "C / 模块体积排行",
    rankSub: "轻量零依赖源码拆分",
    rankA: {
      label: "KB 压缩后",
      items: [
        { name: "WebGL 点云引擎", val: 9.2 },
        { name: "测绘标尺与 HUD", val: 3.1 },
        { name: "数据看板图表", val: 4.2 },
        { name: "页脚粒子大字", val: 2.6 }
      ]
    },
    rankB: {
      label: "毫秒初始化",
      items: [
        { name: "WebGL 点云引擎", val: 16 },
        { name: "测绘标尺与 HUD", val: 2 },
        { name: "数据看板图表", val: 5 },
        { name: "页脚粒子大字", val: 7 }
      ]
    },
    materialsTitle: "D / 代码结构占比",
    materialsSub: "各功能层源码占比",
    materials: [
      { name: "POINT CLOUD ENGINE", pct: "50%" },
      { name: "HUD & LAYOUT", pct: "26%" },
      { name: "CHARTS & WORDMARK", pct: "24%" }
    ]
  },

  footer: {
    fig: "FIG. 12 / OPEN SOURCE / 开源模板",
    sub: "修改 CONFIG.JS 即可替换品牌与页脚点云大字",
    titleTop: "开始打造",
    titleBottom: "你的作品。",
    writeLabel: "联系与合作"
  }
};

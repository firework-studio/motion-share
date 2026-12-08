// Firework Studio — Open-Source LiDAR Point-Cloud Template Config
// Edit this file to customize brand name, scenes, stats, chapters, and telemetry.
window.SITE_CONFIG = {
  brand: "FIREWORK",
  brandWordmark: "FIREWORK",
  email: "hello@firework.studio",
  accent: "#7ab3ff",
  sceneDurationSec: 8.5, // Auto-advance duration as SCAN 0X climbs 000% -> 100%

  nav: [
    { label: "PLATFORM", num: "01", href: "#capture" },
    { label: "TELEMETRY", num: "02", href: "#telemetry" },
    { label: "SCENES", num: "03", href: "#hero" },
    { label: "CONTACT", num: "04", href: "#footer" }
  ],

  // 4 Interactive Hero Scenes with 3D Particle Morphing + Synchronized HUD & Stats
  heroScenes: [
    {
      id: "pavilion",
      num: "01",
      tab: "CAPTURE",
      fig: "FIG. 01 / FIREWORK PAVILION / POINT CLOUD",
      subfig: "LOCAL GRID / 1 : 400",
      eyebrow: "(01) CAPTURE / SPATIAL / LIVE LIDAR",
      titleTop: "The ground truth",
      titleBottom: "for every craft.",
      desc: "Firework Studio builds real-time spatial web experiences and procedural point clouds — zero heavy 3D files, pure code.",
      yaw: 0.62,
      pitch: 0.52,
      stats: [
        { label: "POINTS CAPTURED", num: 45000, suffix: "", decimals: 0 },
        { label: "COVERAGE", num: 100.0, suffix: "%", decimals: 1 },
        { label: "RUNTIME ASSETS", num: 0, suffix: " MB", decimals: 0 }
      ],
      flags: [
        { id: "FLAG-01", label: "SLAB DEFLECTION · Δ 11 MM", x: -0.15, y: 0.52, z: -0.1 },
        { id: "FLAG-02", label: "FACADE MOISTURE", x: 0.96, y: -0.22, z: 0.74 },
        { id: "FLAG-03", label: "BEAM CHECK · Δ 4 MM", x: 0.35, y: 0.46, z: -0.45 }
      ]
    },
    {
      id: "tower",
      num: "02",
      tab: "ENERGY",
      fig: "FIG. 02 / SOLAR BLOCK / THERMAL TWIN",
      subfig: "LOCAL GRID / 1 : 250",
      eyebrow: "(02) ENERGY / FACADE / THERMAL TWIN",
      titleTop: "Every window,",
      titleBottom: "accounted for.",
      desc: "Modular facade grids, daylight arcs, and thermal hotspots rendered directly in 3D canvas space with live morphing.",
      yaw: 0.98,
      pitch: 0.46,
      stats: [
        { label: "UNITS TAGGED", num: 64, suffix: "", decimals: 0 },
        { label: "FACADE DEVIATION", num: 2.1, suffix: " MM", decimals: 1 },
        { label: "AUDIT CYCLE", num: 14, suffix: " DAYS", decimals: 0 }
      ],
      flags: [
        { id: "FL-01", label: "THERMAL BRIDGE · 1.9 W/M²K", x: 0.45, y: 0.32, z: 0.52 },
        { id: "FL-02", label: "SOLAR GAIN · 38°", x: -0.58, y: 0.56, z: 0.46 },
        { id: "FL-03", label: "SEAL CHECK · OK", x: 0.52, y: -0.25, z: -0.48 }
      ]
    },
    {
      id: "hall",
      num: "03",
      tab: "LIVING",
      fig: "FIG. 03 / ATRIUM HALL / OCCUPANCY MODEL",
      subfig: "LOCAL GRID / 1 : 200",
      eyebrow: "(03) LIVING / SPACE / OCCUPANCY",
      titleTop: "Rooms,",
      titleBottom: "measured in use.",
      desc: "Pitched truss spans and spatial density clusters stream into the live point cloud so structure meets human flow.",
      yaw: 1.38,
      pitch: 0.58,
      stats: [
        { label: "NODES TRACKED", num: 1240, suffix: "", decimals: 0 },
        { label: "PEAK DENSITY", num: 85, suffix: "%", decimals: 0 },
        { label: "AVG DWELL", num: 41, suffix: " MIN", decimals: 0 }
      ],
      flags: [
        { id: "ZN-01", label: "TRUSS SPAN · 28 M", x: 0.1, y: 0.72, z: 0.0 },
        { id: "ZN-02", label: "FLOW CLUSTER ACTIVE", x: -0.52, y: -0.35, z: 0.32 },
        { id: "ZN-03", label: "AIR QUALITY · 410 PPM", x: 0.56, y: -0.18, z: -0.25 }
      ]
    },
    {
      id: "archive",
      num: "04",
      tab: "ARCHIVE",
      fig: "FIG. 04 / STUDIO INDEX / TOPOGRAPHY",
      subfig: "INDEX GRID / 72 × 72",
      eyebrow: "(04) ARCHIVE / INDEX / COLD STORAGE",
      titleTop: "Indexed.",
      titleBottom: "Queryable.",
      desc: "Every scan, parameter, and motion preset organized on a live 72×72 topographic heightfield — open source and ready to fork.",
      yaw: 1.82,
      pitch: 0.56,
      stats: [
        { label: "GRID SAMPLES", num: 5184, suffix: "", decimals: 0 },
        { label: "QUERY P95", num: 10, suffix: " MS", decimals: 0 },
        { label: "FRAME BUDGET", num: 60, suffix: " FPS", decimals: 0 }
      ],
      flags: [
        { id: "IDX-7F", label: "PEAK PARTITION · 2.3 PB", x: 0.32, y: 0.62, z: -0.24 },
        { id: "REPL-02", label: "3 SITES · IN SYNC", x: -0.58, y: 0.34, z: 0.42 },
        { id: "DIAL-360", label: "COMPASS RING · ACTIVE", x: 0.88, y: -0.42, z: 0.55 }
      ]
    }
  ],

  holidayScene: {
    id: "tree",
    num: "05",
    tab: "HOLIDAY",
    fig: "FIG. 05 / HOLIDAY LIDAR / POINT CLOUD TREE",
    subfig: "FESTIVE GRID / 2026",
    eyebrow: "(05) SPECIAL / HOLIDAY / PROCEDURAL TREE",
    titleTop: "Crafted in code,",
    titleBottom: "lit for winter.",
    desc: "Switch any point-cloud structure into a layered holiday pine with golden star topper, spiral light ribbon, and drifting snow.",
    yaw: 0.72,
    pitch: 0.46,
    stats: [
      { label: "PINE PARTICLES", num: 14400, suffix: "", decimals: 0 },
      { label: "CANOPY TIERS", num: 6, suffix: "", decimals: 0 },
      { label: "FRAME RATE", num: 60, suffix: " FPS", decimals: 0 }
    ],
    flags: [
      { id: "NODE-01", label: "STAR TOPPER · 1.18 M", x: 0.0, y: 1.12, z: 0.0 },
      { id: "NODE-02", label: "SPIRAL LIGHT RIBBON", x: 0.52, y: 0.22, z: 0.38 },
      { id: "NODE-03", label: "CANOPY TIER · 6 LAYERS", x: -0.62, y: -0.15, z: 0.45 }
    ]
  },

  chapters: [
    {
      num: "01",
      tag: "CAPTURE",
      titleTop: "Measured,",
      titleBottom: "not assumed.",
      desc: "Every surface is sampled procedurally in 3D space before rendering a single pixel, keeping geometry crisp at any screen resolution.",
      specs: [
        "POINT DENSITY · 14,400 MORPHING SAMPLES",
        "PURE CANVAS 3D PROJECTION + SCAN SHADER",
        "ZERO EXTERNAL 3D MODELS"
      ]
    },
    {
      num: "02",
      tag: "MODEL",
      titleTop: "Layered",
      titleBottom: "by structure.",
      desc: "Pavilion, thermal tower, pitched truss hall, data topography, or holiday tree — all share one particle pool for fluid 3D morphing.",
      specs: [
        "FIXED-POOL 3D PARTICLE MORPHING",
        "REAL-TIME ORBIT + KEYBOARD NAVIGATION",
        "CUSTOMIZABLE VIA CONFIG.JS"
      ]
    },
    {
      num: "03",
      tag: "MONITOR",
      titleTop: "Alive after",
      titleBottom: "handover.",
      desc: "A continuous laser slicing plane highlights structural depth in sync with your scroll position, paired with live 3D-projected HUD flags.",
      specs: [
        "SCROLL-DRIVEN LASER CLIPPING PLANE",
        "3D-TO-2D ANCHORED CALLOUT TAGS",
        "DETERMINISTIC SEEDED JITTER"
      ]
    },
    {
      num: "04",
      tag: "ARCHIVE",
      titleTop: "Open source,",
      titleBottom: "ready to ship.",
      desc: "MIT-licensed and zero-build. Drop this folder onto any static host, replace the wordmark in config.js, and publish in minutes.",
      specs: [
        "LICENSE · MIT OPEN SOURCE",
        "BUILD STEP · NONE REQUIRED",
        "FOOTER PARTICLE WORDMARK INCLUDED"
      ]
    }
  ],

  telemetry: {
    areaTitle: "A / RENDER BUDGET",
    areaSub: "FRAME TIME STABILITY ACROSS VIEWPORT SCALES (FPS)",
    areaBig: "60",
    areaUnit: "AVG FPS",
    areaNote: "TESTED 2024 TO 2026",
    areaPoints: [
      { x: "2020", y: 38 },
      { x: "2021", y: 44 },
      { x: "2022", y: 49 },
      { x: "2023", y: 55 },
      { x: "2024", y: 58 },
      { x: "2025", y: 60 },
      { x: "2026", y: 60 }
    ],
    heatTitle: "B / INTERACTION MATRIX",
    heatSub: "PROCEDURAL LIGHT INTENSITY / 24 H BY 12 BANDS",
    rankTitle: "C / MODULES",
    rankSub: "LIGHTWEIGHT OPEN-SOURCE FOOTPRINT, RANKED",
    rankA: {
      label: "KB GZIPPED",
      items: [
        { name: "3D Morphing Engine", val: 9.2 },
        { name: "Scroll HUD & Ruler", val: 3.1 },
        { name: "Telemetry Charts", val: 4.2 },
        { name: "Particle Wordmark", val: 2.6 }
      ]
    },
    rankB: {
      label: "MS INIT",
      items: [
        { name: "3D Morphing Engine", val: 16 },
        { name: "Scroll HUD & Ruler", val: 2 },
        { name: "Telemetry Charts", val: 5 },
        { name: "Particle Wordmark", val: 7 }
      ]
    },
    materialsTitle: "D / STACK COMPOSITION",
    materialsSub: "SHARE OF CODEBASE BY LAYER",
    materials: [
      { name: "POINT CLOUD ENGINE", pct: "50%" },
      { name: "HUD & LAYOUT", pct: "26%" },
      { name: "CHARTS & WORDMARK", pct: "24%" }
    ]
  },

  footer: {
    fig: "FIG. 12 / OPEN SOURCE / MAKE IT YOURS",
    sub: "EDIT CONFIG.JS TO CHANGE BRAND WORDMARK & DATA",
    titleTop: "Let's build",
    titleBottom: "something.",
    writeLabel: "OPEN SOURCE BY FIREWORK STUDIO"
  }
};

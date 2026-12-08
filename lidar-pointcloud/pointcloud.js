// High-Precision WebGL + Vector HUD 3D LiDAR Point-Cloud Engine (Zero Dependencies)
// 45,000 GPU-accelerated anti-aliased circular points with real architectural cutouts,
// wireframe overlays, rotating N/E/S/W survey compass, laser-plane morphing, and UAV scan cone.
(() => {
  const POOL = 45000;

  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function packPool(raw, seed) {
    const rng = mulberry32(seed);
    const pos = new Float32Array(POOL * 3);
    const attr = new Float32Array(POOL * 4); // alpha, size, kind, delay
    for (let i = 0; i < POOL; i++) {
      const s = raw[i % raw.length];
      pos[i * 3] = s.x;
      pos[i * 3 + 1] = s.y;
      pos[i * 3 + 2] = s.z;
      attr[i * 4] = s.a;
      attr[i * 4 + 1] = s.s;
      attr[i * 4 + 2] = s.kind || 0;
      attr[i * 4 + 3] = rng() * 0.25;
    }
    return { pos, attr };
  }

  function addLine(pts, rng, a, b, n, alpha = 0.92, size = 1.5, jitter = 0.003, kind = 0) {
    for (let i = 0; i < n; i++) {
      const u = i / Math.max(1, n - 1);
      pts.push({
        x: a[0] + (b[0] - a[0]) * u + (rng() - 0.5) * jitter,
        y: a[1] + (b[1] - a[1]) * u + (rng() - 0.5) * jitter,
        z: a[2] + (b[2] - a[2]) * u + (rng() - 0.5) * jitter,
        a: alpha * (0.7 + 0.3 * rng()),
        s: size,
        kind
      });
    }
  }

  // Wall with realistic window bay cutouts (produces authentic architectural LiDAR look!)
  function addWindowedWall(pts, rng, x0, x1, y0, y1, z, axis, bays, floors, count) {
    const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0);
    for (let i = 0; i < count; i++) {
      const u = rng(), v = rng();
      // Window bays: skip interior glass panes, concentrate points on mullions & spandrels
      const bx = (u * bays) % 1;
      const by = (v * floors) % 1;
      const inWindow = bx > 0.14 && bx < 0.86 && by > 0.22 && by < 0.84;
      if (inWindow && rng() < 0.86) continue;
      const a = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * v;
      const j = (rng() - 0.5) * 0.008;
      if (axis === "z") {
        pts.push({ x: a + j, y: y + j, z: z + j, a: inWindow ? 0.26 : 0.72 + 0.25 * rng(), s: inWindow ? 1.1 : 1.45, kind: 0 });
      } else {
        pts.push({ x: z + j, y: y + j, z: a + j, a: inWindow ? 0.26 : 0.72 + 0.25 * rng(), s: inWindow ? 1.1 : 1.45, kind: 0 });
      }
    }
  }

  function addSlab(pts, rng, cx, y, cz, w, d, count, alpha = 0.62) {
    for (let i = 0; i < count; i++) {
      pts.push({
        x: cx + (rng() - 0.5) * w,
        y: y + (rng() - 0.5) * 0.006,
        z: cz + (rng() - 0.5) * d,
        a: alpha * (0.4 + 0.6 * rng()),
        s: 1.25,
        kind: 0
      });
    }
  }

  function addGroundScatter(pts, rng, count = 8200, rMax = 2.85, y = -0.58) {
    // Dense structured LiDAR ground terrain + radial survey rays around the building
    for (let i = 0; i < count; i++) {
      const r = Math.pow(rng(), 0.62) * rMax;
      const th = rng() * Math.PI * 2;
      const falloff = Math.max(0.12, 1 - (r / rMax) * 0.78);
      pts.push({
        x: Math.cos(th) * r,
        y: y + (rng() - 0.5) * 0.008,
        z: Math.sin(th) * r,
        a: (0.18 + 0.36 * rng()) * falloff,
        s: 1.05 + rng() * 0.35,
        kind: 2
      });
    }
    // Crisp dotted ground grid ticks right under the building footprint
    for (let gx = -12; gx <= 12; gx++) {
      for (let gz = -10; gz <= 10; gz++) {
        if (rng() < 0.35) continue;
        const x = gx * 0.16, z = gz * 0.16;
        const r = Math.hypot(x, z);
        if (r > 2.35) continue;
        pts.push({ x, y, z, a: 0.32 * (1 - r / 2.5), s: 1.1, kind: 2 });
      }
    }
  }

  // Scene 01: Architectural Library Pavilion (windowed facades, roof parapet, atrium stair, canopy, walkway)
  function genPavilion() {
    const rng = mulberry32(10101);
    const pts = [];
    const lines = [];
    const w = 2.24, h = 1.04, d = 1.44, y0 = -0.58, y1 = y0 + h;

    // 4 Windowed facades
    addWindowedWall(pts, rng, -w/2, w/2, y0, y1, d/2, "z", 6, 2, 7200);
    addWindowedWall(pts, rng, -w/2, w/2, y0, y1, -d/2, "z", 6, 2, 6200);
    addWindowedWall(pts, rng, -d/2, d/2, y0, y1, -w/2, "x", 4, 2, 4800);
    addWindowedWall(pts, rng, -d/2, d/2, y0, y1, w/2, "x", 4, 2, 4800);

    // Roof slab + recessed parapet + mezzanine slab
    addSlab(pts, rng, 0, y1, 0, w, d, 4200, 0.55);
    addSlab(pts, rng, 0.22, y0 + 0.52, 0, 1.5, 1.28, 2600, 0.52);

    // Upper skylight clerestory volume
    const sw = 1.18, sd = 0.78, sy1 = y1 + 0.22;
    addWindowedWall(pts, rng, -0.78, -0.78 + sw, y1, sy1, -0.1 + sd/2, "z", 4, 1, 1600);
    addWindowedWall(pts, rng, -0.78, -0.78 + sw, y1, sy1, -0.1 - sd/2, "z", 4, 1, 1400);
    addSlab(pts, rng, -0.78 + sw/2, sy1, -0.1, sw, sd, 1200, 0.65);

    // Crisp architectural wireframe + edge density
    const boxEdges = (cx, cy0, cy1, cz, bw, bd) => {
      const x0 = cx - bw/2, x1 = cx + bw/2, z0 = cz - bd/2, z1 = cz + bd/2;
      const segs = [
        [[x0,cy0,z0],[x1,cy0,z0]],[[x1,cy0,z0],[x1,cy0,z1]],[[x1,cy0,z1],[x0,cy0,z1]],[[x0,cy0,z1],[x0,cy0,z0]],
        [[x0,cy1,z0],[x1,cy1,z0]],[[x1,cy1,z0],[x1,cy1,z1]],[[x1,cy1,z1],[x0,cy1,z1]],[[x0,cy1,z1],[x0,cy1,z0]],
        [[x0,cy0,z0],[x0,cy1,z0]],[[x1,cy0,z0],[x1,cy1,z0]],[[x1,cy0,z1],[x1,cy1,z1]],[[x0,cy0,z1],[x0,cy1,z1]]
      ];
      for (const [a, b] of segs) {
        lines.push([a, b]);
        addLine(pts, rng, a, b, 68, 0.92, 1.55, 0.004);
      }
    };
    boxEdges(0, y0, y1, 0, w, d);
    boxEdges(-0.19, y1, sy1, -0.1, sw, sd);

    // Detailed diagonal atrium staircase (18 treads + 2 handrails)
    for (let s = 0; s < 18; s++) {
      const u = s / 17;
      const sx = -0.18 + u * 0.72, sy = y0 + 0.04 + u * 0.52, sz = 0.52 - u * 0.26;
      addSlab(pts, rng, sx, sy, sz, 0.24, 0.08, 45, 0.92);
    }
    addLine(pts, rng, [-0.30, y0 + 0.16, 0.52], [0.42, y0 + 0.68, 0.26], 60, 0.9, 1.45);
    addLine(pts, rng, [-0.06, y0 + 0.16, 0.52], [0.66, y0 + 0.68, 0.26], 60, 0.9, 1.45);

    // Entrance canopy + slender columns + approach path
    addSlab(pts, rng, -0.52, y0 + 0.36, d/2 + 0.22, 0.68, 0.44, 720, 0.85);
    boxEdges(-0.52, y0 + 0.34, y0 + 0.37, d/2 + 0.22, 0.68, 0.44);
    addLine(pts, rng, [-0.84, y0, d/2 + 0.42], [-0.84, y0 + 0.35, d/2 + 0.42], 32, 0.9, 1.4);
    addLine(pts, rng, [-0.20, y0, d/2 + 0.42], [-0.20, y0 + 0.35, d/2 + 0.42], 32, 0.9, 1.4);
    addLine(pts, rng, [-0.84, y0, d/2 + 0.05], [-0.84, y0, d/2 + 1.55], 90, 0.45, 1.15);
    addLine(pts, rng, [-0.20, y0, d/2 + 0.05], [-0.20, y0, d/2 + 1.55], 90, 0.45, 1.15);

    // Dense glowing LiDAR anomaly clusters (blue)
    const addHotspot = (hx, hy, hz, rx, ry, rz, n) => {
      for (let i = 0; i < n; i++) {
        const g = () => (rng() + rng() + rng() - 1.5) * 0.7;
        pts.push({ x: hx + g() * rx, y: hy + g() * ry, z: hz + g() * rz, a: 0.95, s: 2.0 + rng() * 1.1, kind: 1 });
      }
    };
    addHotspot(0.92, -0.26, 0.72, 0.14, 0.14, 0.04, 480);
    addHotspot(-0.12, 0.48, -0.08, 0.18, 0.05, 0.16, 420);

    addGroundScatter(pts, rng, 6500);
    return { ...packPool(pts, 101), lines };
  }

  // Scene 02: 6-Story Thermal Facade Apartment Block
  function genTower() {
    const rng = mulberry32(20202);
    const pts = [];
    const lines = [];
    const w = 1.72, h = 1.62, d = 1.14, y0 = -0.58, y1 = y0 + h;

    addWindowedWall(pts, rng, -w/2, w/2, y0, y1, d/2, "z", 7, 6, 10500);
    addWindowedWall(pts, rng, -w/2, w/2, y0, y1, -d/2, "z", 7, 6, 8200);
    addWindowedWall(pts, rng, -d/2, d/2, y0, y1, -w/2, "x", 4, 6, 5600);
    addWindowedWall(pts, rng, -d/2, d/2, y0, y1, w/2, "x", 4, 6, 5600);

    for (let f = 0; f <= 6; f++) {
      const fy = y0 + (f / 6) * h;
      addSlab(pts, rng, 0, fy, 0, w + 0.06, d + 0.06, 850, 0.52);
      const x0 = -w/2 - 0.03, x1 = w/2 + 0.03, z0 = -d/2 - 0.03, z1 = d/2 + 0.03;
      lines.push([[x0,fy,z0],[x1,fy,z0]],[[x1,fy,z0],[x1,fy,z1]],[[x1,fy,z1],[x0,fy,z1]],[[x0,fy,z1],[x0,fy,z0]]);
    }
    lines.push([[-w/2,y0,-d/2],[-w/2,y1,-d/2]],[[w/2,y0,-d/2],[w/2,y1,-d/2]],[[w/2,y0,d/2],[w/2,y1,d/2]],[[-w/2,y0,d/2],[-w/2,y1,d/2]]);

    // Glowing thermal bridge hotspots
    for (const [hx, hy, hz] of [[0.42, 0.34, d/2 + 0.02], [-0.46, 0.56, d/2 + 0.02]]) {
      for (let i = 0; i < 650; i++) {
        const g = () => (rng() + rng() + rng() - 1.5) * 0.7;
        pts.push({ x: hx + g() * 0.22, y: hy + g() * 0.18, z: hz + g() * 0.04, a: 0.95, s: 2.1, kind: 1 });
      }
    }
    addGroundScatter(pts, rng, 5500);
    return { ...packPool(pts, 202), lines };
  }

  // Scene 03: Pitched Steel-Truss Atrium Hall
  function genHall() {
    const rng = mulberry32(30303);
    const pts = [];
    const lines = [];
    const w = 1.98, d = 2.18, y0 = -0.58, wallH = 0.84, peakH = 1.42;

    addWindowedWall(pts, rng, -d/2, d/2, y0, y0 + wallH, -w/2, "x", 8, 2, 6200);
    addWindowedWall(pts, rng, -d/2, d/2, y0, y0 + wallH, w/2, "x", 8, 2, 6200);

    // Pitched roof slopes
    for (let i = 0; i < 11000; i++) {
      const side = rng() < 0.5 ? -1 : 1;
      const u = rng();
      const x = side * u * (w / 2);
      const y = y0 + peakH - u * (peakH - wallH);
      const z = (rng() - 0.5) * d;
      pts.push({ x, y, z, a: 0.45 + 0.45 * rng(), s: 1.35, kind: 0 });
    }
    // 8 steel truss frames with internal V-bracing
    for (let r = 0; r < 8; r++) {
      const z = -d/2 + (r / 7) * d;
      const pL = [-w/2, y0 + wallH, z], pR = [w/2, y0 + wallH, z], pTop = [0, y0 + peakH, z];
      lines.push([pL, pTop], [pR, pTop], [pL, pR]);
      addLine(pts, rng, pL, pTop, 65, 0.95, 1.55);
      addLine(pts, rng, pR, pTop, 65, 0.95, 1.55);
      addLine(pts, rng, pL, pR, 80, 0.8, 1.35);
      // Web diagonals
      addLine(pts, rng, [-w/4, y0 + wallH, z], [0, y0 + peakH, z], 32, 0.72, 1.25);
      addLine(pts, rng, [w/4, y0 + wallH, z], [0, y0 + peakH, z], 32, 0.72, 1.25);
    }
    // Occupancy crowd heat clusters
    for (const [cx, cz] of [[-0.48, 0.35], [0.42, -0.28]]) {
      for (let i = 0; i < 950; i++) {
        const g = () => (rng() + rng() + rng() - 1.5) * 0.7;
        pts.push({ x: cx + g() * 0.35, y: y0 + 0.08 + rng() * 0.16, z: cz + g() * 0.35, a: 0.95, s: 1.9, kind: 1 });
      }
    }
    addGroundScatter(pts, rng, 5000);
    return { ...packPool(pts, 303), lines };
  }

  // Scene 04: 72x72 Precision Data Topography Heightfield + Graduated Compass Ring
  function genArchive() {
    const rng = mulberry32(40404);
    const pts = [];
    const lines = [];
    const G = 128;
    const span = 2.15;
    const peaks = [
      { x: 0.32, z: -0.24, h: 1.08, s: 0.32 },
      { x: -0.46, z: -0.18, h: 0.84, s: 0.35 },
      { x: 0.08, z: 0.38, h: 0.72, s: 0.34 },
      { x: -0.54, z: 0.42, h: 0.46, s: 0.30 }
    ];
    for (let iz = 0; iz < G; iz++) {
      for (let ix = 0; ix < G; ix++) {
        const x = (ix / (G - 1) - 0.5) * span;
        const z = (iz / (G - 1) - 0.5) * span;
        let h = 0;
        for (const pk of peaks) {
          const d2 = (x - pk.x) ** 2 + (z - pk.z) ** 2;
          h += pk.h * Math.exp(-d2 / (2 * pk.s * pk.s));
        }
        const y = -0.48 + h;
        pts.push({
          x, y, z,
          a: 0.32 + Math.min(0.68, h * 0.78),
          s: 1.25 + h * 0.65,
          kind: h > 0.82 ? 1 : 0
        });
      }
    }
    return { ...packPool(pts, 404), lines };
  }

  // Scene 05: Holiday LiDAR Christmas Tree (6 lush tiers + golden spiral + star topper + snow)
  function genTree() {
    const rng = mulberry32(50505);
    const pts = [];
    const lines = [];
    for (let i = 0; i < 1400; i++) {
      const h = -0.58 + rng() * 0.42, th = rng() * Math.PI * 2, r = 0.10 + rng() * 0.03;
      pts.push({ x: Math.cos(th) * r, y: h, z: Math.sin(th) * r, a: 0.72, s: 1.35, kind: 0 });
    }
    const tiers = [
      { y0: -0.32, h: 0.44, rMax: 1.04, n: 6500 },
      { y0: -0.04, h: 0.40, rMax: 0.88, n: 5600 },
      { y0: 0.22, h: 0.36, rMax: 0.72, n: 4800 },
      { y0: 0.45, h: 0.32, rMax: 0.56, n: 4000 },
      { y0: 0.65, h: 0.28, rMax: 0.40, n: 3100 },
      { y0: 0.82, h: 0.25, rMax: 0.24, n: 2200 }
    ];
    for (const tier of tiers) {
      for (let i = 0; i < tier.n; i++) {
        const u = rng(), y = tier.y0 + u * tier.h;
        const th = rng() * Math.PI * 2;
        const r = tier.rMax * (1 - u * 0.78) * (1 + 0.09 * Math.sin(th * 9)) * (0.76 + 0.24 * rng());
        pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, a: 0.42 + 0.52 * rng(), s: 1.25 + rng() * 0.5, kind: 0 });
      }
    }
    for (let i = 0; i < 1400; i++) {
      const u = i / 1400, y = -0.28 + u * 1.28, r = 1.00 * (1 - u * 0.86) + 0.03, th = u * Math.PI * 11;
      pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, a: 0.98, s: 2.2, kind: i % 4 === 0 ? 3 : 1 });
    }
    for (let i = 0; i < 650; i++) {
      const th = (i / 650) * Math.PI * 2, rad = (i % 2 === 0 ? 0.15 : 0.06) * (0.3 + 0.7 * rng());
      pts.push({ x: Math.cos(th) * rad, y: 1.14 + Math.sin(th) * rad, z: (rng() - 0.5) * 0.04, a: 1.0, s: 2.3, kind: 3 });
    }
    addGroundScatter(pts, rng, 5000, 2.35);
    return { ...packPool(pts, 505), lines };
  }

  const CLOUDS = {
    pavilion: genPavilion(),
    tower: genTower(),
    hall: genHall(),
    archive: genArchive(),
    tree: genTree()
  };

  // WebGL Shaders for crisp anti-aliased glowing circular points + GPU 3D morphing
  const VS = `
    attribute vec3 aFromPos;
    attribute vec4 aFromAttr;
    attribute vec3 aToPos;
    attribute vec4 aToAttr;

    uniform float uMorph;
    uniform float uYaw;
    uniform float uPitch;
    uniform vec2 uRes;
    uniform float uDpr;
    uniform float uScale;
    uniform vec2 uCenter;
    uniform vec3 uUav;
    uniform float uPlaneX;
    uniform float uUsePlane;
    uniform float uUseUav;

    varying float vAlpha;
    varying float vHighlight;
    varying float vKind;

    float easeInOutCubic(float t) {
      return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
    }

    void main() {
      float local = clamp((uMorph - aToAttr.w) / 0.75, 0.0, 1.0);
      float u = uMorph >= 0.999 ? 1.0 : easeInOutCubic(local);
      float swirl = sin(u * 3.1415926) * 0.12;
      vec3 pos = mix(aFromPos, aToPos, u);
      pos.y += swirl * (fract(aToAttr.w * 73.1) - 0.5);

      float aBase = mix(aFromAttr.x, aToAttr.x, u);
      float sBase = mix(aFromAttr.y, aToAttr.y, u);
      vKind = u > 0.5 ? aToAttr.z : aFromAttr.z;

      float hl = 0.0;
      if (uUseUav > 0.5) {
        // Rectangular laser scan footprint directly underneath the 4 UAV rays
        vec2 dBox = abs(pos.xz - uUav.xz);
        float inFoot = clamp(1.0 - max(dBox.x / 0.44, dBox.y / 0.38), 0.0, 1.0);
        float edgePulse = smoothstep(0.0, 0.35, inFoot);
        hl = max(hl, edgePulse * 1.15);
      }
      if (uUsePlane > 0.5) {
        float dPlane = abs(pos.x - uPlaneX);
        float sharpBand = exp(-pow(dPlane / 0.075, 2.0));
        hl = max(hl, sharpBand * 1.35 * uUsePlane);
      }

      float cy = cos(uYaw), sy = sin(uYaw);
      float cp = cos(uPitch), sp = sin(uPitch);
      float x1 = pos.x * cy - pos.z * sy;
      float z1 = pos.x * sy + pos.z * cy;
      float y2 = pos.y * cp - z1 * sp;
      float z2 = pos.y * sp + z1 * cp;

      float persp = 4.6 / (4.6 + z2);
      float sx = uCenter.x + x1 * uScale * persp;
      float syScr = uCenter.y - y2 * uScale * persp;

      vec2 clip = vec2((sx / uRes.x) * 2.0 - 1.0, 1.0 - (syScr / uRes.y) * 2.0);
      gl_Position = vec4(clip, clamp(z2 * 0.1, -0.9, 0.9), 1.0);

      float depthFade = clamp(1.08 - z2 * 0.22, 0.24, 1.0);
      vAlpha = aBase * depthFade;
      vHighlight = hl;
      gl_PointSize = clamp(sBase * persp * uDpr * (1.0 + hl * 0.95), 1.0, 7.2);
    }
  `;

  const FS = `
    precision mediump float;
    varying float vAlpha;
    varying float vHighlight;
    varying float vKind;

    void main() {
      vec2 c = gl_PointCoord - vec2(0.5);
      float r = length(c);
      if (r > 0.5) discard;
      float soft = smoothstep(0.5, 0.14, r);

      vec3 warmWhite = vec3(0.94, 0.92, 0.89);
      vec3 iceBlue = vec3(0.48, 0.71, 1.0);
      vec3 warmGold = vec3(0.96, 0.82, 0.46);

      vec3 col = warmWhite;
      if (vKind > 2.5) {
        col = warmGold;
      } else if (vKind > 0.5 && vKind < 1.5) {
        col = iceBlue;
      } else {
        col = mix(warmWhite, iceBlue, clamp(vHighlight * 1.15, 0.0, 1.0));
      }
      float a = clamp(vAlpha + vHighlight * 0.42, 0.0, 1.0) * soft;
      gl_FragColor = vec4(col, a);
    }
  `;

  function createShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  }

  class PointCloudView {
    constructor(canvas, opts = {}) {
      this.canvas = canvas; // WebGL canvas
      // Create crisp 2D vector overlay canvas right on top for razor-sharp wireframes, compass rings & UAV
      this.overlay = document.createElement("canvas");
      this.overlay.className = "pc-overlay";
      this.overlay.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;";
      canvas.parentElement.insertBefore(this.overlay, canvas.nextSibling);
      this.ctx = this.overlay.getContext("2d");

      this.gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: false });
      this.mode = opts.mode || "hero";
      this.fromKey = opts.model || "pavilion";
      this.toKey = this.fromKey;
      this.morphStart = -10;
      this.morphDur = 1.35;
      this.yaw = opts.yaw ?? 0.62;
      this.pitch = opts.pitch ?? 0.52;
      this.targetYaw = this.yaw;
      this.targetPitch = this.pitch;
      this.slicePos = -1.2;
      this.targetSlice = -0.6;
      this.dragging = false;
      this.paused = false;
      this.lastX = 0;
      this.lastY = 0;
      this.flags = opts.flags || [];
      this.onFlags = opts.onFlags || null;
      this.onTelemetry = opts.onTelemetry || null;
      this.lastTime = 0;

      this.initGL();
      this.resize();
      this.bindOrbit();
    }

    initGL() {
      const gl = this.gl;
      if (!gl) return;
      const prog = gl.createProgram();
      gl.attachShader(prog, createShader(gl, gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, createShader(gl, gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      this.prog = prog;
      gl.useProgram(prog);

      this.u = {
        uMorph: gl.getUniformLocation(prog, "uMorph"),
        uYaw: gl.getUniformLocation(prog, "uYaw"),
        uPitch: gl.getUniformLocation(prog, "uPitch"),
        uRes: gl.getUniformLocation(prog, "uRes"),
        uDpr: gl.getUniformLocation(prog, "uDpr"),
        uScale: gl.getUniformLocation(prog, "uScale"),
        uCenter: gl.getUniformLocation(prog, "uCenter"),
        uUav: gl.getUniformLocation(prog, "uUav"),
        uPlaneX: gl.getUniformLocation(prog, "uPlaneX"),
        uUsePlane: gl.getUniformLocation(prog, "uUsePlane"),
        uUseUav: gl.getUniformLocation(prog, "uUseUav")
      };

      this.a = {
        fromPos: gl.getAttribLocation(prog, "aFromPos"),
        fromAttr: gl.getAttribLocation(prog, "aFromAttr"),
        toPos: gl.getAttribLocation(prog, "aToPos"),
        toAttr: gl.getAttribLocation(prog, "aToAttr")
      };

      this.bufs = {};
      for (const key of Object.keys(CLOUDS)) {
        const bp = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, bp);
        gl.bufferData(gl.ARRAY_BUFFER, CLOUDS[key].pos, gl.STATIC_DRAW);
        const ba = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, ba);
        gl.bufferData(gl.ARRAY_BUFFER, CLOUDS[key].attr, gl.STATIC_DRAW);
        this.bufs[key] = { pos: bp, attr: ba };
      }

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    }

    morphTo(modelKey, opts = {}) {
      if (!CLOUDS[modelKey] || modelKey === this.toKey) return;
      this.fromKey = this.toKey;
      this.toKey = modelKey;
      this.morphStart = this.lastTime;
      if (opts.yaw != null) this.targetYaw = opts.yaw;
      if (opts.pitch != null) this.targetPitch = opts.pitch;
      if (opts.flags) this.flags = opts.flags;
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = Math.max(1, rect.width);
      this.h = Math.max(1, rect.height);
      const pw = Math.round(this.w * this.dpr);
      const ph = Math.round(this.h * this.dpr);
      this.canvas.width = pw;
      this.canvas.height = ph;
      this.overlay.width = pw;
      this.overlay.height = ph;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (this.gl) this.gl.viewport(0, 0, pw, ph);
    }

    bindOrbit() {
      const el = this.canvas;
      el.addEventListener("pointerdown", (e) => {
        this.dragging = true; this.lastX = e.clientX; this.lastY = e.clientY;
        el.setPointerCapture(e.pointerId);
      });
      el.addEventListener("pointermove", (e) => {
        if (!this.dragging) return;
        const dx = e.clientX - this.lastX, dy = e.clientY - this.lastY;
        this.lastX = e.clientX; this.lastY = e.clientY;
        this.targetYaw += dx * 0.007;
        this.targetPitch = Math.max(0.16, Math.min(1.12, this.targetPitch + dy * 0.005));
      });
      const stop = () => { this.dragging = false; };
      el.addEventListener("pointerup", stop);
      el.addEventListener("pointercancel", stop);
    }

    project(x, y, z, cosY, sinY, cosP, sinP, scale, cx, cy) {
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      const y2 = y * cosP - z1 * sinP;
      const z2 = y * sinP + z1 * cosP;
      const persp = 4.6 / (4.6 + z2);
      return { sx: cx + x1 * scale * persp, sy: cy - y2 * scale * persp, z: z2, persp };
    }

    render(timeSec) {
      this.lastTime = timeSec;
      if (!this.paused && !this.dragging) {
        this.targetYaw += this.mode === "hero" ? 0.0015 : 0.0011;
      }
      this.yaw += (this.targetYaw - this.yaw) * 0.065;
      this.pitch += (this.targetPitch - this.pitch) * 0.065;
      // In slice mode, keep a gentle breathing laser oscillation even when user stops scrolling
      const sliceTarget = this.mode === "slice"
        ? this.targetSlice + Math.sin(timeSec * 0.9) * 0.14
        : this.targetSlice;
      this.slicePos += (sliceTarget - this.slicePos) * 0.08;

      const cosY = Math.cos(this.yaw), sinY = Math.sin(this.yaw);
      const cosP = Math.cos(this.pitch), sinP = Math.sin(this.pitch);
      const scale = Math.min(this.w, this.h) * (this.mode === "hero" ? 0.34 : 0.31);
      const cx = this.mode === "hero" ? this.w * 0.62 : this.w * 0.52;
      const cy = this.mode === "hero" ? this.h * 0.55 : this.h * 0.54;

      const rawMorph = Math.max(0, Math.min(1, (timeSec - this.morphStart) / this.morphDur));
      const isMorphing = rawMorph < 1 && this.fromKey !== this.toKey;
      // Smooth sine-eased laser sweep across building during morph, with soft fade-in/fade-out
      const easeSweep = 0.5 - 0.5 * Math.cos(rawMorph * Math.PI);
      const morphPlaneX = -1.35 + easeSweep * 2.7;
      const planeStrength = isMorphing ? Math.sin(rawMorph * Math.PI) : (this.mode === "slice" ? 1.0 : 0.0);

      // Stadium/racetrack LiDAR survey orbit: back-and-forth straight passes over roof + smooth turns
      function stadiumPos(phase) {
        const p = ((phase % 1) + 1) % 1;
        const straight = 1.05, rTurn = 0.34;
        if (p < 0.35) {
          const u = p / 0.35;
          return { x: -straight + u * straight * 2, z: -rTurn };
        } else if (p < 0.5) {
          const a = -Math.PI / 2 + ((p - 0.35) / 0.15) * Math.PI;
          return { x: straight + Math.cos(a) * rTurn, z: Math.sin(a) * rTurn };
        } else if (p < 0.85) {
          const u = (p - 0.5) / 0.35;
          return { x: straight - u * straight * 2, z: rTurn };
        } else {
          const a = Math.PI / 2 + ((p - 0.85) / 0.15) * Math.PI;
          return { x: -straight + Math.cos(a) * rTurn, z: Math.sin(a) * rTurn };
        }
      }
      const uavPos = stadiumPos(timeSec * 0.085);
      const uavX = uavPos.x;
      const uavY = 1.24;
      const uavZ = uavPos.z;

      // 1. Render 45,000 crisp circular GPU points
      const gl = this.gl;
      if (gl) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(this.prog);

        const fb = this.bufs[this.fromKey];
        const tb = this.bufs[this.toKey];
        gl.bindBuffer(gl.ARRAY_BUFFER, fb.pos);
        gl.enableVertexAttribArray(this.a.fromPos);
        gl.vertexAttribPointer(this.a.fromPos, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, fb.attr);
        gl.enableVertexAttribArray(this.a.fromAttr);
        gl.vertexAttribPointer(this.a.fromAttr, 4, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, tb.pos);
        gl.enableVertexAttribArray(this.a.toPos);
        gl.vertexAttribPointer(this.a.toPos, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, tb.attr);
        gl.enableVertexAttribArray(this.a.toAttr);
        gl.vertexAttribPointer(this.a.toAttr, 4, gl.FLOAT, false, 0, 0);

        gl.uniform1f(this.u.uMorph, isMorphing ? rawMorph : 1.0);
        gl.uniform1f(this.u.uYaw, this.yaw);
        gl.uniform1f(this.u.uPitch, this.pitch);
        gl.uniform2f(this.u.uRes, this.w, this.h);
        gl.uniform1f(this.u.uDpr, this.dpr);
        gl.uniform1f(this.u.uScale, scale);
        gl.uniform2f(this.u.uCenter, cx, cy);
        gl.uniform3f(this.u.uUav, uavX, uavY, uavZ);
        gl.uniform1f(this.u.uPlaneX, isMorphing ? morphPlaneX : this.slicePos);
        gl.uniform1f(this.u.uUsePlane, planeStrength);
        gl.uniform1f(this.u.uUseUav, this.mode === "hero" ? 1.0 : 0.0);

        gl.drawArrays(gl.POINTS, 0, POOL);
      }

      // 2. Render razor-sharp 2D vector architectural overlay (survey compass rings, N/E/S/W, wireframes, UAV, laser plane)
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);

      // Ground survey rings + radial axes
      const yG = this.toKey === "archive" ? -0.48 : -0.58;
      const ringRadii = this.toKey === "archive" ? [1.58, 1.66, 2.25] : [1.35, 1.95, 2.48];
      ctx.lineWidth = 0.75;
      for (let ri = 0; ri < ringRadii.length; ri++) {
        const R = ringRadii[ri];
        ctx.strokeStyle = this.toKey === "archive" && ri === 0 ? "rgba(241,237,230,0.34)" : "rgba(241,237,230,0.10)";
        ctx.beginPath();
        for (let k = 0; k <= 96; k++) {
          const th = (k / 96) * Math.PI * 2;
          const p = this.project(Math.cos(th) * R, yG, Math.sin(th) * R, cosY, sinY, cosP, sinP, scale, cx, cy);
          if (k === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
        }
        ctx.stroke();
      }

      // Archive compass radial tick marks
      if (this.toKey === "archive") {
        ctx.strokeStyle = "rgba(241,237,230,0.28)";
        ctx.beginPath();
        for (let k = 0; k < 72; k++) {
          const th = (k / 72) * Math.PI * 2;
          const rIn = k % 6 === 0 ? 1.46 : 1.53;
          const p0 = this.project(Math.cos(th) * rIn, yG, Math.sin(th) * rIn, cosY, sinY, cosP, sinP, scale, cx, cy);
          const p1 = this.project(Math.cos(th) * 1.58, yG, Math.sin(th) * 1.58, cosY, sinY, cosP, sinP, scale, cx, cy);
          ctx.moveTo(p0.sx, p0.sy); ctx.lineTo(p1.sx, p1.sy);
        }
        ctx.stroke();
      }

      // Rotating N / E / S / W compass axes & labels
      const dirs = [
        { lbl: "N 000°", a: -Math.PI / 2 },
        { lbl: "E 090°", a: 0 },
        { lbl: "S 180°", a: Math.PI / 2 },
        { lbl: "W 270°", a: Math.PI }
      ];
      ctx.strokeStyle = "rgba(241,237,230,0.07)";
      ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = "rgba(241,237,230,0.42)";
      for (const d of dirs) {
        const p0 = this.project(Math.cos(d.a) * 0.6, yG, Math.sin(d.a) * 0.6, cosY, sinY, cosP, sinP, scale, cx, cy);
        const p1 = this.project(Math.cos(d.a) * 2.52, yG, Math.sin(d.a) * 2.52, cosY, sinY, cosP, sinP, scale, cx, cy);
        ctx.beginPath(); ctx.moveTo(p0.sx, p0.sy); ctx.lineTo(p1.sx, p1.sy); ctx.stroke();
        const pt = this.project(Math.cos(d.a) * 2.15, yG, Math.sin(d.a) * 2.15, cosY, sinY, cosP, sinP, scale, cx, cy);
        ctx.fillText(d.lbl, pt.sx - 16, pt.sy + 3);
      }

      // Ultra-thin architectural wireframe overlay (fades in once morph settles)
      const wireAlpha = isMorphing ? Math.max(0, (rawMorph - 0.65) / 0.35) * 0.16 : 0.16;
      const lines = CLOUDS[this.toKey].lines;
      if (lines && lines.length && wireAlpha > 0.01) {
        ctx.strokeStyle = `rgba(241,237,230,${wireAlpha.toFixed(3)})`;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        for (const [a, b] of lines) {
          const pa = this.project(a[0], a[1], a[2], cosY, sinY, cosP, sinP, scale, cx, cy);
          const pb = this.project(b[0], b[1], b[2], cosY, sinY, cosP, sinP, scale, cx, cy);
          ctx.moveTo(pa.sx, pa.sy); ctx.lineTo(pb.sx, pb.sy);
        }
        ctx.stroke();
      }

      // Laser scan / morph plane with soft alpha envelope + precision corner crosshairs (+)
      if (planeStrength > 0.01) {
        const sx = isMorphing ? morphPlaneX : this.slicePos;
        const quad = [
          this.project(sx, -0.62, -1.04, cosY, sinY, cosP, sinP, scale, cx, cy),
          this.project(sx, 0.92, -1.04, cosY, sinY, cosP, sinP, scale, cx, cy),
          this.project(sx, 0.92, 1.04, cosY, sinY, cosP, sinP, scale, cx, cy),
          this.project(sx, -0.62, 1.04, cosY, sinY, cosP, sinP, scale, cx, cy)
        ];
        ctx.fillStyle = `rgba(122, 179, 255, ${(0.06 * planeStrength).toFixed(3)})`;
        ctx.strokeStyle = `rgba(122, 179, 255, ${(0.78 * planeStrength).toFixed(3)})`;
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(quad[0].sx, quad[0].sy);
        for (let k = 1; k < 4; k++) ctx.lineTo(quad[k].sx, quad[k].sy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Precision corner crosshairs (+)
        ctx.strokeStyle = `rgba(175, 212, 255, ${(0.9 * planeStrength).toFixed(3)})`;
        ctx.beginPath();
        for (const q of quad) {
          ctx.moveTo(q.sx - 6, q.sy); ctx.lineTo(q.sx + 6, q.sy);
          ctx.moveTo(q.sx, q.sy - 6); ctx.lineTo(q.sx, q.sy + 6);
        }
        ctx.stroke();
      }

      // Hero UAV-02 + stadium/racetrack dotted survey track + 4 laser rays & illuminated ground footprint
      if (this.mode === "hero") {
        ctx.fillStyle = "rgba(241,237,230,0.28)";
        for (let i = 0; i < 110; i++) {
          const sp = stadiumPos(i / 110);
          const p = this.project(sp.x, uavY, sp.z, cosY, sinY, cosP, sinP, scale, cx, cy);
          ctx.fillRect(p.sx, p.sy, 1.3, 1.3);
        }

        const uavP = this.project(uavX, uavY, uavZ, cosY, sinY, cosP, sinP, scale, cx, cy);
        const fy = 0.08;
        const cone = [
          this.project(uavX - 0.34, fy, uavZ - 0.30, cosY, sinY, cosP, sinP, scale, cx, cy),
          this.project(uavX + 0.34, fy, uavZ - 0.30, cosY, sinY, cosP, sinP, scale, cx, cy),
          this.project(uavX + 0.34, fy, uavZ + 0.30, cosY, sinY, cosP, sinP, scale, cx, cy),
          this.project(uavX - 0.34, fy, uavZ + 0.30, cosY, sinY, cosP, sinP, scale, cx, cy)
        ];
        // 4 crisp laser rays
        ctx.strokeStyle = "rgba(122, 179, 255, 0.48)";
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        for (const tp of cone) { ctx.moveTo(uavP.sx, uavP.sy); ctx.lineTo(tp.sx, tp.sy); }
        ctx.stroke();

        // Illuminated rectangular scan footprint on the building
        ctx.fillStyle = "rgba(122, 179, 255, 0.09)";
        ctx.strokeStyle = "rgba(122, 179, 255, 0.55)";
        ctx.beginPath();
        ctx.moveTo(cone[0].sx, cone[0].sy);
        for (let k = 1; k < 4; k++) ctx.lineTo(cone[k].sx, cone[k].sy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Crisp quadcopter silhouette
        ctx.strokeStyle = "#f1ede6";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(uavP.sx - 12, uavP.sy - 4); ctx.lineTo(uavP.sx + 12, uavP.sy + 4);
        ctx.moveTo(uavP.sx - 12, uavP.sy + 4); ctx.lineTo(uavP.sx + 12, uavP.sy - 4);
        ctx.stroke();
        for (const [rx, ry] of [[-12,-4],[12,4],[-12,4],[12,-4]]) {
          ctx.beginPath(); ctx.ellipse(uavP.sx + rx, uavP.sy + ry, 5, 2, 0, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.fillStyle = "#f1ede6";
        ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText("UAV-02", uavP.sx + 18, uavP.sy - 4);
      }

      if (this.onFlags && this.flags.length) {
        const projected = this.flags.map((f) => {
          const p = this.project(f.x, f.y, f.z, cosY, sinY, cosP, sinP, scale, cx, cy);
          return { ...f, sx: p.sx, sy: p.sy, opacity: isMorphing ? Math.max(0, (rawMorph - 0.55) / 0.45) : 1 };
        });
        this.onFlags(projected);
      }

      if (this.onTelemetry) {
        const yawDeg = Math.round((((this.yaw * 180) / Math.PI) % 360 + 360) % 360);
        const pitchDeg = Math.round((this.pitch * 180) / Math.PI);
        this.onTelemetry({ yawDeg, pitchDeg });
      }
    }
  }

  class WordmarkCloud {
    constructor(canvas, text = "FIREWORK") {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.text = text;
      this.particles = [];
      this.resize();
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = Math.max(300, rect.width);
      this.h = Math.max(120, rect.height);
      this.canvas.width = Math.round(this.w * dpr);
      this.canvas.height = Math.round(this.h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.sampleText();
    }
    sampleText() {
      const off = document.createElement("canvas");
      off.width = Math.round(this.w); off.height = Math.round(this.h);
      const octx = off.getContext("2d");
      const fontSize = Math.min(this.h * 0.86, (this.w / Math.max(4, this.text.length)) * 1.48);
      octx.fillStyle = "#ffffff";
      octx.font = `700 ${Math.round(fontSize)}px "Inter Tight", -apple-system, sans-serif`;
      octx.textAlign = "center"; octx.textBaseline = "middle";
      octx.fillText(this.text, this.w / 2, this.h * 0.54);
      const data = octx.getImageData(0, 0, off.width, off.height).data;
      const rng = mulberry32(9911);
      const pts = [];
      for (let y = 0; y < off.height; y += 3) {
        for (let x = 0; x < off.width; x += 3) {
          if (data[(y * off.width + x) * 4 + 3] > 120 && rng() < 0.65) {
            pts.push({ x: x + (rng() - 0.5) * 1.6, y: y + (rng() - 0.5) * 1.6, s: 1.0 + rng() * 0.9, a: 0.35 + rng() * 0.65 });
          }
        }
      }
      this.particles = pts;
    }
    render(timeSec) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);
      const scanX = ((timeSec * 0.18) % 1.25 - 0.12) * this.w;
      const grad = ctx.createLinearGradient(scanX - 60, 0, scanX + 20, 0);
      grad.addColorStop(0, "rgba(122,179,255,0)");
      grad.addColorStop(0.8, "rgba(122,179,255,0.14)");
      grad.addColorStop(1, "rgba(122,179,255,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(scanX - 60, 0, 80, this.h);
      ctx.strokeStyle = "rgba(122,179,255,0.75)";
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(scanX, 8); ctx.lineTo(scanX, this.h - 8); ctx.stroke();
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        const dist = Math.abs(p.x - scanX);
        if (dist < 42) {
          const boost = 1 - dist / 42;
          ctx.fillStyle = `rgba(122, 179, 255, ${Math.min(1, p.a + boost * 0.5)})`;
          ctx.fillRect(p.x, p.y, p.s * (1 + boost * 0.45), p.s * (1 + boost * 0.45));
        } else {
          ctx.fillStyle = `rgba(241, 237, 230, ${(p.a * 0.72).toFixed(3)})`;
          ctx.fillRect(p.x, p.y, p.s, p.s);
        }
      }
    }
  }

  window.PointCloudView = PointCloudView;
  window.WordmarkCloud = WordmarkCloud;
})();

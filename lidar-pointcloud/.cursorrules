# AI Coding Rules for LiDAR Point-Cloud Template (Cursor / Claude Code / Trae)

When helping the user customize this template, follow these rules so the WebGL point cloud and HUD never break:

1. **Keep copy & data inside `config.js`**: Do not hardcode brand names, emails, chapter text, or telemetry data into `index.html` or `main.js`.
2. **Preserve `POOL = 45000` in `pointcloud.js`**: All 3D models (`pavilion`, `tower`, `hall`, `archive`, or any newly added custom model) MUST be normalized via `packPool(pts, seed)` to the exact same `POOL` length so GPU vertex buffer morphing between `aFromPos` and `aToPos` stays seamless.
3. **Sync accent color in two places**: When changing `--accent` in `config.js` / `style.css`, also update `vec3 iceBlue` inside the WebGL fragment shader (`FS`) and the `rgba(122, 179, 255, ...)` overlay strokes in `pointcloud.js`.
4. **Zero-build constraint**: Unless the user explicitly asks to migrate to React/Next.js, keep all files pure Vanilla HTML/CSS/ES6 JS so `index.html` opens directly in any browser without `npm install`.
5. **Verify after edits**: Check for zero console errors, smooth 3D morphing across all 4 tabs (`01`–`04`), and legible footer particle wordmark.

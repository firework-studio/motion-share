(() => {
  const C = window.SITE_CONFIG;
  document.documentElement.style.setProperty("--accent", C.accent);

  document.getElementById("brand-name").textContent = C.brand;
  document.getElementById("nav-links").innerHTML = C.nav
    .map((n) => `<a href="${n.href}">${n.label}<sup>${n.num}</sup></a>`)
    .join("");

  // Build clickable bottom hero scene tabs with top progress bar
  const stripChaptersEl = document.getElementById("strip-chapters");
  stripChaptersEl.innerHTML = C.heroScenes
    .map(
      (s, i) => `
    <button class="strip-chap ${i === 0 ? "active" : ""}" data-scene="${i}">
      <span class="chap-prog"><i></i></span>
      <span class="chap-num">${s.num}</span>
      <span>${s.tab}</span>
    </button>`
    )
    .join("");
  const heroTabBtns = [...stripChaptersEl.querySelectorAll(".strip-chap")];

  // Chapters in sticky scroll section
  document.getElementById("chapters-col").innerHTML = C.chapters
    .map(
      (c, i) => `
    <article class="chapter-step ${i === 0 ? "active" : ""}" id="chapter-${i}">
      <div class="chap-eyebrow">${c.num} —— ${c.tag}</div>
      <h2 class="chap-title">${c.titleTop}<span>${c.titleBottom}</span></h2>
      <p class="chap-desc">${c.desc}</p>
      <ul class="chap-specs">${c.specs.map((s) => `<li>${s}</li>`).join("")}</ul>
    </article>`
    )
    .join("");
  document.getElementById("sticky-tabs").innerHTML = C.chapters
    .map((c, i) => `<div class="sticky-tab ${i === 0 ? "active" : ""}">${c.num} ${c.tag}</div>`)
    .join("");

  // Telemetry dashboard (triggered dynamically when scrolled into view!)
  const T = C.telemetry;
  document.getElementById("area-title").textContent = T.areaTitle;
  document.getElementById("area-sub").textContent = T.areaSub;
  const areaBigEl = document.getElementById("area-big");
  areaBigEl.textContent = "0";
  document.getElementById("area-unit").innerHTML = `${T.areaUnit}<br>${T.areaNote}`;
  const areaSvgEl = document.getElementById("area-svg");
  window.TelemetryCharts.drawAreaChart(areaSvgEl, T.areaPoints, false);

  document.getElementById("heat-title").textContent = T.heatTitle;
  document.getElementById("heat-sub").textContent = T.heatSub;
  const hmGridEl = document.getElementById("hm-grid");
  const heatPeakEl = document.getElementById("heat-peak");
  window.TelemetryCharts.buildHeatmap(hmGridEl, heatPeakEl, false);

  document.getElementById("rank-title").textContent = T.rankTitle;
  document.getElementById("rank-sub").textContent = T.rankSub;
  const btnA = document.getElementById("unit-a");
  const btnB = document.getElementById("unit-b");
  const rankList = document.getElementById("rank-list");
  btnA.textContent = T.rankA.label;
  btnB.textContent = T.rankB.label;
  window.TelemetryCharts.renderRankedBars(rankList, T.rankA.items, false);
  btnA.addEventListener("click", () => {
    btnA.classList.add("active"); btnB.classList.remove("active");
    window.TelemetryCharts.renderRankedBars(rankList, T.rankA.items, true);
  });
  btnB.addEventListener("click", () => {
    btnB.classList.add("active"); btnA.classList.remove("active");
    window.TelemetryCharts.renderRankedBars(rankList, T.rankB.items, true);
  });

  document.getElementById("mat-title").textContent = T.materialsTitle;
  document.getElementById("mat-sub").textContent = T.materialsSub;
  const matGridEl = document.getElementById("mat-grid");
  matGridEl.innerHTML = T.materials
    .map((m) => `<div class="mat-block"><span>${m.name}</span><b data-pct="${parseFloat(m.pct)}">0%</b></div>`)
    .join("");

  // Scroll-triggered animations for Telemetry Dashboard & Footer
  const teleSection = document.getElementById("telemetry");
  const footerSection = document.getElementById("footer");
  let teleAnimated = false;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        if (en.target === teleSection && !teleAnimated) {
          teleAnimated = true;
          teleSection.classList.add("revealed");
          window.TelemetryCharts.countUp(areaBigEl, parseFloat(T.areaBig), 0, "", 1050);
          window.TelemetryCharts.drawAreaChart(areaSvgEl, T.areaPoints, true);
          window.TelemetryCharts.buildHeatmap(hmGridEl, heatPeakEl, true);
          window.TelemetryCharts.renderRankedBars(rankList, T.rankA.items, true);
          matGridEl.querySelectorAll("b").forEach((bEl, i) => {
            window.TelemetryCharts.countUp(bEl, parseFloat(bEl.dataset.pct), 0, "%", 850 + i * 120);
          });
        }
        if (en.target === footerSection) {
          footerSection.classList.add("revealed");
        }
      });
    },
    { threshold: 0.18 }
  );
  io.observe(teleSection);
  io.observe(footerSection);

  // Footer
  document.getElementById("footer-fig").innerHTML = `${C.footer.fig}<br>${C.footer.sub}`;
  document.getElementById("footer-title").innerHTML = `${C.footer.titleTop}<span>${C.footer.titleBottom}</span>`;
  document.getElementById("footer-write").textContent = C.footer.writeLabel;
  const emailEl = document.getElementById("footer-email-link");
  emailEl.textContent = C.email;
  emailEl.href = `mailto:${C.email}`;

  // Hero scene state + synchronized HUD, stats counting, SCAN 0X / 000% -> 100%
  const flagsLayer = document.getElementById("flags-layer");
  const yawPitchEl = document.getElementById("yaw-pitch");
  const scanReadoutEl = document.getElementById("scan-readout");
  const heroFigEl = document.getElementById("hero-fig");
  const heroSubfigEl = document.getElementById("hero-subfig");
  const heroEyebrowEl = document.getElementById("hero-eyebrow");
  const heroTitleEl = document.getElementById("hero-title");
  const heroDescEl = document.getElementById("hero-desc");
  const stripStatsEl = document.getElementById("strip-stats");
  const heroCopyEl = document.querySelector(".hero-copy");

  let flagNodes = [];
  let activeSceneIdx = 0;
  let sceneElapsed = 0;

  function formatStat(val, decimals, suffix) {
    const fixed = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toString();
    const parts = fixed.split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return parts.join(".") + suffix;
  }

  let statAnimId = 0;
  function animateStats(stats) {
    const myId = ++statAnimId;
    stripStatsEl.innerHTML = stats
      .map((s) => `<div class="strip-stat"><small>${s.label}</small><b>0</b></div>`)
      .join("");
    const bEls = [...stripStatsEl.querySelectorAll("b")];
    const start = performance.now();
    const dur = 680;
    function step(now) {
      if (myId !== statAnimId) return;
      const u = Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - u, 3);
      stats.forEach((s, i) => {
        bEls[i].textContent = formatStat(s.num * ease, s.decimals, s.suffix);
      });
      if (u < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const firstScene = C.heroScenes[0];
  const heroView = new window.PointCloudView(document.getElementById("hero-canvas"), {
    mode: "hero",
    model: firstScene.id,
    yaw: firstScene.yaw,
    pitch: firstScene.pitch,
    flags: firstScene.flags,
    onFlags: (flags) => {
      if (flagNodes.length !== flags.length) {
        flagsLayer.innerHTML = flags.map((f) => `<div class="flag-tag"><b>${f.id}</b>${f.label}</div>`).join("");
        flagNodes = [...flagsLayer.children];
      }
      flags.forEach((f, i) => {
        const el = flagNodes[i];
        if (!el) return;
        el.innerHTML = `<b>${f.id}</b>${f.label}`;
        el.style.left = `${f.sx.toFixed(1)}px`;
        el.style.top = `${f.sy.toFixed(1)}px`;
        el.style.opacity = f.opacity.toFixed(2);
      });
    },
    onTelemetry: ({ yawDeg, pitchDeg }) => {
      yawPitchEl.textContent = `YAW ${String(yawDeg).padStart(3, "0")} / PITCH ${String(pitchDeg).padStart(2, "0")}`;
    }
  });

  const sliceView = new window.PointCloudView(document.getElementById("slice-canvas"), {
    mode: "slice",
    model: "pavilion",
    yaw: 0.58,
    pitch: 0.44
  });
  const wordmark = new window.WordmarkCloud(document.getElementById("wordmark-canvas"), C.brandWordmark);

  function applyScene(scene, tabIdx) {
    sceneElapsed = 0;
    heroView.morphTo(scene.id, { yaw: scene.yaw, pitch: scene.pitch, flags: scene.flags });

    heroCopyEl.classList.add("swapping");
    setTimeout(() => {
      heroFigEl.textContent = scene.fig;
      heroSubfigEl.textContent = scene.subfig;
      heroEyebrowEl.textContent = scene.eyebrow;
      heroTitleEl.innerHTML = `<span class="title-line"><i>${scene.titleTop}</i></span><span class="title-line"><i>${scene.titleBottom}</i></span>`;
      heroDescEl.textContent = scene.desc;
      heroCopyEl.classList.remove("swapping");
    }, 160);

    animateStats(scene.stats);

    heroTabBtns.forEach((b, i) => {
      b.classList.toggle("active", i === tabIdx);
      b.querySelector(".chap-prog i").style.width = "0%";
    });
  }

  // Initial hydrate
  applyScene(firstScene, 0);

  // Bottom 01..04 tab clicks
  heroTabBtns.forEach((btn, i) => {
    btn.addEventListener("click", () => {
      activeSceneIdx = i;
      applyScene(C.heroScenes[i], i);
    });
  });

  // Pause toggle
  const pauseBtn = document.getElementById("pause-toggle");
  pauseBtn.addEventListener("click", () => {
    heroView.paused = !heroView.paused;
    pauseBtn.textContent = heroView.paused ? "▶" : "Ⅱ";
  });

  // Keyboard orbit & scene arrows
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") heroView.targetYaw -= 0.18;
    if (e.key === "ArrowRight") heroView.targetYaw += 0.18;
    if (e.key === "ArrowUp") heroView.targetPitch = Math.min(1.1, heroView.targetPitch + 0.1);
    if (e.key === "ArrowDown") heroView.targetPitch = Math.max(0.18, heroView.targetPitch - 0.1);
  });

  // Scroll ruler + Sticky laser slice
  const rulerFill = document.getElementById("ruler-fill");
  const rulerCode = document.getElementById("ruler-code");
  const captureEl = document.getElementById("capture");
  const chapterEls = [...document.querySelectorAll(".chapter-step")];
  const stickyTabs = [...document.querySelectorAll(".sticky-tab")];
  const sliceFig = document.getElementById("slice-fig");
  const stickyModels = ["pavilion", "tower", "hall", "archive"];
  let lastStickyIdx = 0;

  function onScroll() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    rulerFill.style.height = `${(pct * 100).toFixed(2)}%`;
    rulerCode.textContent = String(Math.max(1, Math.round(pct * 100))).padStart(3, "0");

    const rect = captureEl.getBoundingClientRect();
    const total = Math.max(1, rect.height - window.innerHeight);
    const local = Math.max(0, Math.min(1, -rect.top / total));
    sliceView.targetSlice = -1.18 + local * 2.36;
    sliceView.targetYaw = 0.55 + local * 2.2;

    const idx = Math.min(C.chapters.length - 1, Math.floor(local * C.chapters.length));
    if (idx !== lastStickyIdx) {
      lastStickyIdx = idx;
      sliceView.morphTo(stickyModels[idx]);
    }
    chapterEls.forEach((el, i) => el.classList.toggle("active", i === idx));
    stickyTabs.forEach((el, i) => el.classList.toggle("active", i === idx));
    sliceFig.textContent = `FIG. 07.${idx + 1} / ${C.chapters[idx].tag}`;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  window.addEventListener("resize", () => {
    heroView.resize();
    sliceView.resize();
    wordmark.resize();
  });

  let prevNow = performance.now();
  const t0 = prevNow;
  function tick(now) {
    const dt = Math.min(0.1, (now - prevNow) / 1000);
    prevNow = now;
    const sec = (now - t0) / 1000;

    if (!heroView.paused) {
      sceneElapsed += dt;
      const frac = Math.min(1, sceneElapsed / C.sceneDurationSec);
      const curNum = C.heroScenes[activeSceneIdx].num;
      scanReadoutEl.textContent = `SCAN ${curNum} / ${String(Math.round(frac * 100)).padStart(3, "0")}%`;

      if (heroTabBtns[activeSceneIdx]) {
        heroTabBtns[activeSceneIdx].querySelector(".chap-prog i").style.width = `${(frac * 100).toFixed(1)}%`;
      }

      // Auto-advance to next scene when SCAN hits 100%
      if (sceneElapsed >= C.sceneDurationSec) {
        activeSceneIdx = (activeSceneIdx + 1) % C.heroScenes.length;
        applyScene(C.heroScenes[activeSceneIdx], activeSceneIdx);
      }
    }

    heroView.render(sec);
    sliceView.render(sec);
    wordmark.render(sec);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

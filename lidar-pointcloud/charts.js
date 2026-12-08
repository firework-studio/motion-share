// Telemetry Charts with Scroll-Triggered Line Draw, Staggered Heatmap Wave & Counting Numbers
(() => {
  function countUp(el, target, decimals = 0, suffix = "", dur = 900) {
    const start = performance.now();
    function step(now) {
      const u = Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - u, 3);
      const val = target * ease;
      el.textContent = (decimals > 0 ? val.toFixed(decimals) : Math.round(val)) + suffix;
      if (u < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function drawAreaChart(svgEl, points, animate = false) {
    const W = 560, H = 200, padL = 36, padR = 16, padT = 16, padB = 28;
    const maxY = 80;
    const xs = (i) => padL + (i / (points.length - 1)) * (W - padL - padR);
    const ys = (v) => padT + (1 - v / maxY) * (H - padT - padB);

    let grid = "";
    for (const yv of [0, 20, 40, 60, 80]) {
      const y = ys(yv);
      grid += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>`;
      grid += `<text x="4" y="${y + 4}" fill="#6e6961" font-size="10" font-family="JetBrains Mono, monospace">${yv}</text>`;
    }
    const linePts = points.map((p, i) => `${xs(i).toFixed(1)},${ys(p.y).toFixed(1)}`).join(" ");
    const areaPts = `${xs(0).toFixed(1)},${ys(0).toFixed(1)} ${linePts} ${xs(points.length - 1).toFixed(1)},${ys(0).toFixed(1)}`;
    const xLabels = points
      .map((p, i) => `<text x="${xs(i).toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="#6e6961" font-size="10" font-family="JetBrains Mono, monospace">${p.x}</text>`)
      .join("");

    svgEl.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svgEl.innerHTML = `
      ${grid}
      <polygon class="area-fill" points="${areaPts}" fill="rgba(241,237,230,0.08)" style="opacity:${animate ? 0 : 1};transition:opacity 0.9s ease 0.25s"/>
      <polyline class="area-line" points="${linePts}" fill="none" stroke="#f1ede6" stroke-width="1.8"/>
      ${xLabels}
    `;
    const poly = svgEl.querySelector(".area-line");
    const fill = svgEl.querySelector(".area-fill");
    if (animate && poly) {
      const len = poly.getTotalLength ? poly.getTotalLength() : 700;
      poly.style.strokeDasharray = `${len}`;
      poly.style.strokeDashoffset = `${len}`;
      poly.style.transition = "stroke-dashoffset 1.15s cubic-bezier(0.22, 1, 0.36, 1)";
      requestAnimationFrame(() => {
        poly.style.strokeDashoffset = "0";
        if (fill) fill.style.opacity = "1";
      });
    }
  }

  function buildHeatmap(container, peakReadout, animate = false) {
    const months = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
    container.innerHTML = "";
    months.forEach((m, r) => {
      const row = document.createElement("div");
      row.className = "hm-row";
      const lbl = document.createElement("span");
      lbl.className = "hm-lbl";
      lbl.textContent = m;
      row.appendChild(lbl);

      for (let c = 0; c < 24; c++) {
        const cell = document.createElement("div");
        cell.className = "hm-cell";
        const monthDist = Math.abs(r - 5.5) / 5.5;
        const hourDist = Math.abs(c - 12) / 10;
        const val = Math.max(0, Math.min(1, (1 - hourDist * 1.15) * (1 - monthDist * 0.55)));
        const pct = Math.round(val * 86);
        if (val > 0.62) {
          cell.style.background = `rgba(122, 179, 255, ${(0.45 + val * 0.5).toFixed(2)})`;
        } else if (val > 0.2) {
          cell.style.background = `rgba(180, 175, 166, ${(val * 0.65).toFixed(2)})`;
        } else {
          cell.style.background = "rgba(255, 255, 255, 0.04)";
        }
        if (animate) {
          cell.style.opacity = "0";
          cell.style.transform = "scale(0.6)";
          cell.style.transition = `opacity 0.35s ease ${(c * 24 + r * 14)}ms, transform 0.35s ease ${(c * 24 + r * 14)}ms`;
          requestAnimationFrame(() => {
            cell.style.opacity = "1";
            cell.style.transform = "scale(1)";
          });
        }
        cell.addEventListener("mouseenter", () => {
          if (peakReadout) {
            peakReadout.textContent = `${m} / ${String(c).padStart(2, "0")}:00 / ${pct}%`;
          }
        });
        row.appendChild(cell);
      }
      container.appendChild(row);
    });
  }

  function renderRankedBars(container, items, animate = true) {
    const max = Math.max(...items.map((x) => x.val), 1);
    container.innerHTML = items
      .map(
        (it, idx) => `
      <div class="rank-row">
        <span class="rank-idx">#${idx + 1}</span>
        <span class="rank-name">${it.name}</span>
        <div class="rank-bar-bg"><i data-w="${Math.round((it.val / max) * 100)}%" style="width:${animate ? "0%" : Math.round((it.val / max) * 100) + "%"}"></i></div>
        <span class="rank-val" data-v="${it.val}">${animate ? "0" : it.val}</span>
      </div>`
      )
      .join("");
    if (animate) {
      requestAnimationFrame(() => {
        container.querySelectorAll(".rank-bar-bg i").forEach((bar, i) => {
          bar.style.transition = `width 0.75s cubic-bezier(0.22, 1, 0.36, 1) ${i * 70}ms`;
          bar.style.width = bar.dataset.w;
        });
        container.querySelectorAll(".rank-val").forEach((valEl, i) => {
          const v = parseFloat(valEl.dataset.v);
          const dec = String(v).includes(".") ? 1 : 0;
          countUp(valEl, v, dec, "", 750 + i * 70);
        });
      });
    }
  }

  window.TelemetryCharts = { drawAreaChart, buildHeatmap, renderRankedBars, countUp };
})();

import { mountCanvasLoop } from '@shared/motion';
import { POLY_TIERS, type PolyTier } from '../data/content';

export function initPolyStrataLab(): void {
  const chipsContainer = document.getElementById('poly-tier-chips');
  const modelTabEl = document.getElementById('poly-active-model-tab');
  const hwBadgeEl = document.getElementById('poly-hw-spec-badge');
  const metricsStripEl = document.getElementById('poly-metrics-strip');
  const svgWrapEl = document.getElementById('basinkv-svg-wrap');
  const traceOutputEl = document.getElementById('poly-trace-output');
  const statusLineEl = document.getElementById('poly-status-line');
  const peakReadoutEl = document.getElementById('poly-peak-readout');
  const dflashToggle = document.getElementById('poly-dflash-toggle');
  const stressBtn = document.getElementById('poly-stress-btn');
  const canvas = document.getElementById('poly-routing-canvas') as HTMLCanvasElement | null;

  if (!chipsContainer || !canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeTier: PolyTier = POLY_TIERS[0];
  let dflashOn = false;
  let stressPulse = 0;

  // Setup crisp Canvas DPR
  const W = 540;
  const H = 300;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Render hardware tier raised chips
  function renderTierChips() {
    if (!chipsContainer) return;
    chipsContainer.innerHTML = '';
    POLY_TIERS.forEach((tier) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `button-raised${tier.id === activeTier.id ? ' is-active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(tier.id === activeTier.id));
      btn.textContent = tier.chipLabel;
      btn.addEventListener('click', () => {
        activeTier = tier;
        if (!tier.toksDflash) {
          dflashOn = false;
        }
        updateUI();
      });
      chipsContainer.appendChild(btn);
    });
  }

  function renderBasinCurve() {
    if (!svgWrapEl) return;
    const labels = ['0K', '32K', '64K', '128K', '192K', '256K'];
    const padL = 42;
    const padR = 20;
    const padT = 22;
    const padB = 34;
    const chartW = 460 - padL - padR;
    const chartH = 220 - padT - padB;

    const densePoints = [15, 38, 66, 98, 100, 100]; // Traditional dense KV hits OOM wall at 128K
    const sparsePoints = activeTier.curvePoints;

    const toXY = (vals: number[]) =>
      vals.map((v, idx) => {
        const x = padL + (idx / (vals.length - 1)) * chartW;
        const y = padT + chartH - (v / 100) * chartH;
        return { x, y, v };
      });

    const denseCoords = toXY(densePoints);
    const sparseCoords = toXY(sparsePoints);

    const buildPath = (pts: Array<{ x: number; y: number }>) =>
      pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

    const densePath = buildPath(denseCoords);
    const sparsePath = buildPath(sparseCoords);
    const areaPath = `${sparsePath} L ${sparseCoords[sparseCoords.length - 1].x.toFixed(1)} ${(padT + chartH).toFixed(1)} L ${padL} ${(padT + chartH).toFixed(1)} Z`;

    const lastSparse = sparseCoords[sparseCoords.length - 1];

    svgWrapEl.innerHTML = `
      <svg viewBox="0 0 460 220" role="img" aria-label="BasinKV 稀疏上下文显存曲线">
        <!-- Horizontal editorial gridlines -->
        ${[0, 25, 50, 75, 100]
          .map((pct) => {
            const y = padT + chartH - (pct / 100) * chartH;
            return `
              <line x1="${padL}" y1="${y}" x2="${460 - padR}" y2="${y}" stroke="#ebebeb" stroke-width="1" />
              <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-family="Fira Mono, monospace" font-size="10" fill="#808080">${pct}%</text>
            `;
          })
          .join('')}

        <!-- OOM Ceiling line -->
        <line x1="${padL}" y1="${padT}" x2="${460 - padR}" y2="${padT}" stroke="#d43008" stroke-dasharray="3 3" stroke-width="1" opacity="0.55" />
        <text x="${460 - padR}" y="${padT - 6}" text-anchor="end" font-family="Fira Sans, sans-serif" font-size="10" fill="#d43008">VRAM OOM 上限 (100%)</text>

        <!-- X-axis context labels -->
        ${labels
          .map((lbl, idx) => {
            const x = padL + (idx / (labels.length - 1)) * chartW;
            return `<text x="${x}" y="${220 - 10}" text-anchor="middle" font-family="Fira Mono, monospace" font-size="10.5" fill="#666666">${lbl}</text>`;
          })
          .join('')}

        <!-- Traditional Dense KV (OOM) -->
        <path d="${densePath}" fill="none" stroke="#808080" stroke-width="1.8" stroke-dasharray="5 4" />

        <!-- BasinKV Area + Animated Stroke -->
        <path d="${areaPath}" fill="rgba(212, 48, 8, 0.07)" />
        <path id="basinkv-active-path" d="${sparsePath}" fill="none" stroke="#d43008" stroke-width="2.4" />

        <!-- Data nodes -->
        ${sparseCoords
          .map(
            (p) =>
              `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" fill="#ffffff" stroke="#d43008" stroke-width="2" />`
          )
          .join('')}

        <!-- Active Endpoint Annotation -->
        <rect x="${lastSparse.x - 118}" y="${lastSparse.y - 26}" width="116" height="20" rx="3" fill="#262626" />
        <text x="${lastSparse.x - 60}" y="${lastSparse.y - 12.5}" text-anchor="middle" font-family="Fira Mono, monospace" font-size="10.5" fill="#fdfdfd">${activeTier.contextWindow}: ${lastSparse.v}% VRAM</text>
      </svg>
    `;

    // Animate SVG stroke-dashoffset draw-in
    const activePath = svgWrapEl.querySelector('#basinkv-active-path') as SVGPathElement | null;
    if (activePath && !reducedMotion) {
      const len = activePath.getTotalLength();
      activePath.style.strokeDasharray = `${len}`;
      activePath.style.strokeDashoffset = `${len}`;
      requestAnimationFrame(() => {
        activePath.style.transition = 'stroke-dashoffset 0.65s cubic-bezier(0.22, 1, 0.36, 1)';
        activePath.style.strokeDashoffset = '0';
      });
    }
  }

  function renderTraceLog() {
    if (!traceOutputEl) return;
    traceOutputEl.innerHTML = activeTier.traceLines
      .map(
        (line, i) => `
          <div class="editor-line">
            <span class="editor-gutter-num">${i + 1}</span>
            <span class="editor-line-code">${line}</span>
          </div>
        `
      )
      .join('');
  }

  function updateUI() {
    renderTierChips();
    const effectiveSpeed =
      dflashOn && activeTier.toksDflash
        ? `${activeTier.toksDflash} tok/s (DFlash2 峰值)`
        : activeTier.toksRange;

    if (modelTabEl) modelTabEl.textContent = activeTier.modelName;
    if (hwBadgeEl) hwBadgeEl.textContent = activeTier.hardwareSpec;
    if (statusLineEl) statusLineEl.textContent = activeTier.summary;
    if (peakReadoutEl) peakReadoutEl.textContent = effectiveSpeed;

    if (dflashToggle) {
      const canDflash = Boolean(activeTier.toksDflash);
      dflashToggle.setAttribute('aria-pressed', String(dflashOn && canDflash));
      const stdOpt = dflashToggle.querySelector('[data-mode="std"]');
      const dfOpt = dflashToggle.querySelector('[data-mode="dflash"]');
      stdOpt?.classList.toggle('is-selected', !(dflashOn && canDflash));
      dfOpt?.classList.toggle('is-selected', dflashOn && canDflash);
      (dflashToggle as HTMLButtonElement).title = canDflash
        ? '切换 DFlash2 投机加速 (399 tok/s 峰值)'
        : '切换到 24 GB 4090 D 档位体验 399 tok/s DFlash2 峰值';
    }

    if (metricsStripEl) {
      metricsStripEl.innerHTML = `
        <div class="poly-metric-cell">
          <div class="poly-metric-k">实测吞吐</div>
          <div class="poly-metric-v is-primary">${effectiveSpeed}</div>
        </div>
        <div class="poly-metric-cell">
          <div class="poly-metric-k">稀疏长上下文</div>
          <div class="poly-metric-v">${activeTier.sparseRatio}</div>
        </div>
        <div class="poly-metric-cell">
          <div class="poly-metric-k">三层负载 (VRAM/RAM/NVMe)</div>
          <div class="poly-metric-v">${activeTier.vramPct}% / ${activeTier.ramPct}% / ${activeTier.nvmePct}%</div>
        </div>
      `;
    }

    renderBasinCurve();
    renderTraceLog();
    redrawRouting?.();
  }

  let redrawRouting: (() => void) | null = null;

  // Right-pane tab switch (Curve / Trace)
  const polyTabBtns = document.querySelectorAll<HTMLButtonElement>('[data-poly-tab]');
  const panelCurve = document.getElementById('poly-panel-curve');
  const panelTrace = document.getElementById('poly-panel-trace');
  polyTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.polyTab;
      polyTabBtns.forEach((b) => b.classList.toggle('editor-tab-active', b === btn));
      if (panelCurve) panelCurve.hidden = target !== 'curve';
      if (panelTrace) panelTrace.hidden = target !== 'trace';
    });
  });

  dflashToggle?.addEventListener('click', () => {
    if (!activeTier.toksDflash) {
      // Jump smoothly to 24 GB 4090 D tier when user clicks DFLASH2
      const tier24 = POLY_TIERS.find((t) => t.id === 'vram-24gb');
      if (tier24) activeTier = tier24;
      dflashOn = true;
    } else {
      dflashOn = !dflashOn;
    }
    stressPulse = 1;
    updateUI();
  });

  stressBtn?.addEventListener('click', () => {
    stressPulse = 1;
    renderBasinCurve();
  });

  // Live Canvas 2D: 16 MoE Expert Migration + Sparkline Pulse
  let phase = 0;
  const sparkline: number[] = Array.from({ length: 42 }, () => 0.5);

  function drawRoutingCanvas(isStatic = true) {
    if (!ctx) return;
    if (!isStatic) {
      phase += dflashOn ? 0.095 : 0.048;
      stressPulse = Math.max(0, stressPulse - 0.015);
    }

    ctx.clearRect(0, 0, W, H);

    // Subtle horizontal strata bands
    const tiers = [
      { label: 'GPU VRAM (热专家常驻)', pct: activeTier.vramPct, y: 26, color: '#d43008' },
      { label: 'SYSTEM RAM (BasinKV 缓冲)', pct: activeTier.ramPct, y: 112, color: '#262626' },
      { label: 'NVMe SSD (冷参数分层)', pct: activeTier.nvmePct, y: 198, color: '#808080' },
    ];

    tiers.forEach((t) => {
      ctx.font = '500 10.5px "Fira Sans", sans-serif';
      ctx.fillStyle = t.color;
      ctx.fillText(t.label, 16, t.y);

      // Utilization bar on right
      const barX = 356;
      const barW = 166;
      ctx.fillStyle = '#f2f2f2';
      ctx.fillRect(barX, t.y - 9, barW, 8);
      ctx.fillStyle = t.color;
      ctx.fillRect(barX, t.y - 9, (barW * t.pct) / 100, 8);

      ctx.font = '400 10.5px "Fira Mono", monospace';
      ctx.fillStyle = '#666666';
      ctx.fillText(`${t.pct}%`, barX - 34, t.y);
    });

    // 16 MoE Experts arranged across 3 tiers dynamically
    const expertsPerRow = 8;
    const cellW = 54;
    const cellH = 26;
    const gap = 10;
    const baseX = 16;

    // Animated expert hot indices
    const activeSet = new Set<number>();
    for (let k = 0; k < activeTier.activeExperts; k++) {
      activeSet.add(Math.floor(phase * 1.8 + k * 4) % 16);
    }

    // Draw migration traces between rows
    activeSet.forEach((idx) => {
      const col = idx % expertsPerRow;
      const x = baseX + col * (cellW + gap) + cellW / 2;
      const yTop = 36 + cellH;
      const yMid = 122;
      ctx.beginPath();
      ctx.moveTo(x, yMid);
      ctx.lineTo(x, yTop);
      ctx.strokeStyle = 'rgba(212, 48, 8, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Rising orange particle
      const frac = (phase * 0.7 + idx * 0.23) % 1;
      const py = yMid - frac * (yMid - yTop);
      ctx.beginPath();
      ctx.arc(x, py, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ff3e00';
      ctx.fill();
    });

    // Draw Expert blocks (Row 1 = VRAM 0..7, Row 2 = RAM 8..15, Row 3 = NVMe Cold Index)
    for (let i = 0; i < 16; i++) {
      const row = i < 8 ? 0 : 1;
      const col = i % 8;
      const x = baseX + col * (cellW + gap);
      const y = row === 0 ? 38 : 124;
      const isHot = activeSet.has(i);

      // Raised bevel
      ctx.fillStyle = isHot ? '#d43008' : '#e2e2e2';
      ctx.fillRect(x + 2, y + 2, cellW, cellH);

      ctx.fillStyle = isHot ? '#fff8f6' : '#ffffff';
      ctx.fillRect(x, y, cellW, cellH);
      ctx.strokeStyle = isHot ? '#d43008' : '#ebebeb';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, cellW - 1, cellH - 1);

      ctx.font = '500 10.5px "Fira Mono", monospace';
      ctx.fillStyle = isHot ? '#d43008' : '#262626';
      ctx.fillText(`M${String(i + 1).padStart(2, '0')}`, x + 8, y + 17);

      if (isHot) {
        ctx.fillStyle = '#ff3e00';
        ctx.fillRect(x + cellW - 10, y + 10, 4, 6);
      }
    }

    // Bottom Strip: NVMe Cold Strata + Live tok/s Pulse Waveform
    const nvmeY = 212;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(16, nvmeY, 506, 72);
    ctx.strokeStyle = '#ebebeb';
    ctx.strokeRect(16.5, nvmeY + 0.5, 505, 71);

    // Update sparkline sample
    if (!isStatic && Math.floor(phase * 10) % 2 === 0) {
      const base = dflashOn && activeTier.toksDflash ? 0.88 : Math.min(0.82, activeTier.toksStd / 200 + 0.2);
      const jitter = Math.sin(phase * 2.4) * 0.08 + stressPulse * 0.16;
      sparkline.push(Math.max(0.15, Math.min(0.95, base + jitter)));
      if (sparkline.length > 42) sparkline.shift();
    }

    ctx.font = '400 10.5px "Fira Sans", sans-serif';
    ctx.fillStyle = '#666666';
    ctx.fillText('LIVE DECODE PULSE (tok/s)', 26, nvmeY + 18);
    ctx.font = '500 12px "Fira Mono", monospace';
    ctx.fillStyle = '#d43008';
    const readout = dflashOn && activeTier.toksDflash ? `${activeTier.toksDflash} tok/s` : activeTier.toksRange;
    ctx.fillText(readout, 26, nvmeY + 38);
    ctx.font = '400 10px "Fira Mono", monospace';
    ctx.fillStyle = '#808080';
    ctx.fillText(`NVMe Swap: ${activeTier.nvmePct}% · Zero Cloud Fee`, 26, nvmeY + 58);

    // Draw sparkline waveform on right half of bottom strip
    const waveX = 224;
    const waveW = 286;
    const waveBaseY = nvmeY + 60;
    const waveH = 44;
    ctx.beginPath();
    sparkline.forEach((v, idx) => {
      const px = waveX + (idx / (sparkline.length - 1)) * waveW;
      const py = waveBaseY - v * waveH;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = '#d43008';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  updateUI();
  const polyLoop = mountCanvasLoop(canvas, ({ isStatic }) => drawRoutingCanvas(isStatic));
  redrawRouting = () => polyLoop.redraw();
}

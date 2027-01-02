import { mountCanvasLoop } from '@shared/motion';
import gsap from 'gsap';
import { POLYSTRATA_PROFILES, type HardwareTierProfile } from '../data/lingerxData';

export function initPolystrataRouter(): void {
  const root = document.getElementById('polystrata-root');
  if (!root) return;

  let activeProfile: HardwareTierProfile = POLYSTRATA_PROFILES[0];
  let activeContext: '128k' | '256k' = '256k';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  root.innerHTML = `
    <div class="tier-tabs" role="tablist" aria-label="硬件档位选择">
      ${POLYSTRATA_PROFILES.map(
        (p, idx) => `
          <button
            type="button"
            class="tier-tab ${idx === 0 ? 'active' : ''}"
            data-profile-id="${p.id}"
            role="tab"
            aria-selected="${idx === 0 ? 'true' : 'false'}"
          >
            <span>${p.label}</span>
          </button>
        `,
      ).join('')}
    </div>

    <div class="router-grid">
      <!-- Left Panel: PolyStrata 3-Tier Expert Migration Telemetry -->
      <div class="k-card router-card">
        <div class="router-card-head">
          <div>
            <div class="t-small t-mono" style="color: var(--kraken-silver-blue); font-weight: 600;">
              POLYSTRATA 3-TIER MOE SCHEDULER
            </div>
            <h3 class="t-feature" id="ps-model-title" style="margin-top: 4px;">${activeProfile.model}</h3>
            <div class="t-small" id="ps-chip-sub" style="color: var(--kraken-cool-gray); margin-top: 2px;">
              ${activeProfile.chip} · ${activeProfile.paramsLabel}
            </div>
          </div>
          <span class="badge-purple t-mono" id="ps-peak-badge">${activeProfile.peakBadge ?? activeProfile.contextLabel}</span>
        </div>

        <div class="router-metric-strip">
          <div class="router-metric-box">
            <div class="router-metric-val accent t-num" id="ps-tps-val">${activeProfile.tokPerSec} tok/s</div>
            <div class="router-metric-label" id="ps-tps-range">${activeProfile.tokRangeLabel}</div>
          </div>
          <div class="router-metric-box">
            <div class="router-metric-val t-num" id="ps-vram-val">${activeProfile.vramUsedGb} / ${activeProfile.vramTotalGb} GB</div>
            <div class="router-metric-label">热专家驻留显存</div>
          </div>
          <div class="router-metric-box">
            <div class="router-metric-val t-num" id="ps-ram-val">${activeProfile.ramOffloadGb} GB</div>
            <div class="router-metric-label">RAM 异步协同池</div>
          </div>
        </div>

        <div class="polystrata-canvas-box">
          <canvas id="polystrata-canvas" aria-label="PolyStrata GPU/RAM/SSD 三级专家迁移实时可视化"></canvas>
        </div>

        <p class="router-summary-text" id="ps-summary">${activeProfile.summary}</p>
        <div class="router-highlights" id="ps-highlights"></div>
      </div>

      <!-- Right Panel: BasinKV 128K-256K Sparse Context Curve -->
      <div class="k-card router-card">
        <div class="router-card-head">
          <div>
            <div class="t-small t-mono" style="color: var(--kraken-silver-blue); font-weight: 600;">
              BASINKV SPARSE LONG-CONTEXT OFFLOAD
            </div>
            <h3 class="t-feature" style="margin-top: 4px;">128K–256K 稀疏长上下文显存曲线</h3>
            <div class="t-small" style="color: var(--kraken-cool-gray); margin-top: 2px;">
              传统 Full KV Cache vs. BasinKV 稀疏卸载（GB 显存占用）
            </div>
          </div>
          <div class="context-toggle-group" role="group" aria-label="上下文长度切换">
            <button type="button" class="ctx-btn" data-ctx="128k">128K</button>
            <button type="button" class="ctx-btn active" data-ctx="256k">256K</button>
          </div>
        </div>

        <div class="basinkv-svg-wrap">
          <svg id="basinkv-svg" viewBox="0 0 460 210" fill="none" role="img" aria-label="BasinKV 显存占用对比图">
            <defs>
              <linearGradient id="basinArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#7132f5" stop-opacity="0.20" />
                <stop offset="100%" stop-color="#7132f5" stop-opacity="0.02" />
              </linearGradient>
              <linearGradient id="saveArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#149e61" stop-opacity="0.14" />
                <stop offset="100%" stop-color="#149e61" stop-opacity="0.02" />
              </linearGradient>
            </defs>
            <!-- Grid lines -->
            <g stroke="#dedee5" stroke-width="1">
              <line x1="42" y1="22" x2="442" y2="22" stroke-dasharray="3 4" />
              <line x1="42" y1="70" x2="442" y2="70" stroke-dasharray="3 4" />
              <line x1="42" y1="118" x2="442" y2="118" stroke-dasharray="3 4" />
              <line x1="42" y1="166" x2="442" y2="166" />
            </g>
            <!-- Y axis labels -->
            <g fill="#9497a9" font-family="IBM Plex Mono, monospace" font-size="10">
              <text x="6" y="26">36 GB</text>
              <text x="6" y="74">24 GB</text>
              <text x="6" y="122">12 GB</text>
              <text x="14" y="170">0 GB</text>
            </g>
            <!-- X axis labels -->
            <g fill="#9497a9" font-family="IBM Plex Mono, monospace" font-size="10" text-anchor="middle">
              <text x="42" y="188">16K</text>
              <text x="142" y="188">64K</text>
              <text x="242" y="188">128K</text>
              <text x="342" y="188">192K</text>
              <text x="442" y="188">256K</text>
            </g>

            <!-- Savings zone polygon -->
            <path id="kv-savings-zone" fill="url(#saveArea)" />
            <!-- Standard Full KV line -->
            <path id="kv-full-line" stroke="#9497a9" stroke-width="2.2" stroke-dasharray="6 4" stroke-linecap="round" />
            <!-- BasinKV area & line -->
            <path id="kv-basin-area" fill="url(#basinArea)" />
            <path id="kv-basin-line" stroke="#7132f5" stroke-width="3" stroke-linecap="round" />

            <!-- Highlight focus cursor -->
            <line id="kv-focus-line" x1="442" y1="22" x2="442" y2="166" stroke="#149e61" stroke-width="1.5" stroke-dasharray="3 3" />
            <circle id="kv-full-dot" cx="442" cy="34" r="4.5" fill="#9497a9" stroke="#ffffff" stroke-width="2" />
            <circle id="kv-basin-dot" cx="442" cy="150" r="5.5" fill="#7132f5" stroke="#ffffff" stroke-width="2" />

            <!-- Value callout -->
            <g id="kv-callout">
              <rect id="kv-callout-bg" x="304" y="96" width="130" height="44" rx="8" fill="#ffffff" stroke="#dedee5" />
              <text id="kv-callout-title" x="314" y="114" fill="#7132f5" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700">BasinKV: 3.9 GB</text>
              <text id="kv-callout-sub" x="314" y="130" fill="#026b3f" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="600">vs Full 33.6 GB (-88%)</text>
            </g>
          </svg>

          <div class="basinkv-legend">
            <span class="legend-item">
              <span class="legend-swatch" style="background: #7132f5;"></span>
              BasinKV 稀疏卸载（稳定常驻）
            </span>
            <span class="legend-item">
              <span class="legend-swatch" style="background: #9497a9;"></span>
              传统全量 KV Cache（易 OOM 爆显存）
            </span>
            <span class="legend-item">
              <span class="legend-swatch" style="background: #149e61;"></span>
              释放出的可用显存空间
            </span>
          </div>
        </div>

        <div class="basinkv-savings-banner" id="basinkv-banner">
          <span id="basinkv-saving-text">256K 上下文仅需 3.9 GB 显存 · 节省 88.4% KV 占用</span>
          <span class="t-mono">$0.00 云端 Token 费</span>
        </div>
      </div>
    </div>
  `;

  const renderHighlights = (profile: HardwareTierProfile) => {
    const el = document.getElementById('ps-highlights');
    if (!el) return;
    el.innerHTML = profile.highlights
      .map((h) => `<span class="badge-success">✓ ${h}</span>`)
      .join('');
  };

  const updateBasinKvChart = (profile: HardwareTierProfile, ctxMode: '128k' | '256k') => {
    const maxGb = 36;
    const xPts = [42, 142, 242, 342, 442];
    const yForGb = (gb: number) => 166 - (Math.min(gb, maxGb) / maxGb) * 144;

    const full256 = profile.fullKv256kGb;
    const basin256 = profile.basinKv256kGb;

    const fullSeries = [
      full256 * 0.08,
      full256 * 0.25,
      profile.fullKv128kGb,
      full256 * 0.75,
      full256,
    ];
    const basinSeries = [
      basin256 * 0.26,
      basin256 * 0.42,
      profile.basinKv128kGb,
      basin256 * 0.82,
      basin256,
    ];

    const fullPath = xPts.map((x, i) => `${i === 0 ? 'M' : 'L'}${x} ${yForGb(fullSeries[i]).toFixed(1)}`).join(' ');
    const basinPath = xPts.map((x, i) => `${i === 0 ? 'M' : 'L'}${x} ${yForGb(basinSeries[i]).toFixed(1)}`).join(' ');
    const basinArea = `${basinPath} L442 166 L42 166 Z`;
    const revBasin = [...xPts]
      .reverse()
      .map((x, i) => `L${x} ${yForGb(basinSeries[xPts.length - 1 - i]).toFixed(1)}`)
      .join(' ');
    const savingsZone = `${fullPath} ${revBasin} Z`;

    document.getElementById('kv-full-line')?.setAttribute('d', fullPath);
    document.getElementById('kv-basin-line')?.setAttribute('d', basinPath);
    document.getElementById('kv-basin-area')?.setAttribute('d', basinArea);
    document.getElementById('kv-savings-zone')?.setAttribute('d', savingsZone);

    const focusIdx = ctxMode === '128k' ? 2 : 4;
    const fx = xPts[focusIdx];
    const fFullY = yForGb(fullSeries[focusIdx]);
    const fBasinY = yForGb(basinSeries[focusIdx]);
    const curFull = fullSeries[focusIdx];
    const curBasin = basinSeries[focusIdx];
    const savedPct = Math.round(((curFull - curBasin) / curFull) * 1000) / 10;

    document.getElementById('kv-focus-line')?.setAttribute('x1', String(fx));
    document.getElementById('kv-focus-line')?.setAttribute('x2', String(fx));
    document.getElementById('kv-full-dot')?.setAttribute('cx', String(fx));
    document.getElementById('kv-full-dot')?.setAttribute('cy', fFullY.toFixed(1));
    document.getElementById('kv-basin-dot')?.setAttribute('cx', String(fx));
    document.getElementById('kv-basin-dot')?.setAttribute('cy', fBasinY.toFixed(1));

    const calloutX = ctxMode === '128k' ? 106 : 302;
    document.getElementById('kv-callout-bg')?.setAttribute('x', String(calloutX));
    const titleEl = document.getElementById('kv-callout-title');
    const subEl = document.getElementById('kv-callout-sub');
    if (titleEl) {
      titleEl.setAttribute('x', String(calloutX + 10));
      titleEl.textContent = `BasinKV: ${curBasin.toFixed(1)} GB`;
    }
    if (subEl) {
      subEl.setAttribute('x', String(calloutX + 10));
      subEl.textContent = `vs Full ${curFull.toFixed(1)} GB (-${savedPct.toFixed(0)}%)`;
    }

    const bannerText = document.getElementById('basinkv-saving-text');
    if (bannerText) {
      bannerText.textContent = `${ctxMode.toUpperCase()} 上下文仅占 ${curBasin.toFixed(1)} GB 显存 · 较全量 KV 节省 ${savedPct.toFixed(1)}%`;
    }
  };

  const applyProfile = (profile: HardwareTierProfile) => {
    activeProfile = profile;
    const titleEl = document.getElementById('ps-model-title');
    const chipEl = document.getElementById('ps-chip-sub');
    const badgeEl = document.getElementById('ps-peak-badge');
    const tpsValEl = document.getElementById('ps-tps-val');
    const tpsRangeEl = document.getElementById('ps-tps-range');
    const vramEl = document.getElementById('ps-vram-val');
    const ramEl = document.getElementById('ps-ram-val');
    const summaryEl = document.getElementById('ps-summary');

    if (titleEl) titleEl.textContent = profile.model;
    if (chipEl) chipEl.textContent = `${profile.chip} · ${profile.paramsLabel}`;
    if (badgeEl) badgeEl.textContent = profile.peakBadge ?? profile.contextLabel;
    if (tpsRangeEl) tpsRangeEl.textContent = profile.tokRangeLabel;
    if (vramEl) vramEl.textContent = `${profile.vramUsedGb} / ${profile.vramTotalGb} GB`;
    if (ramEl) ramEl.textContent = `${profile.ramOffloadGb} GB`;
    if (summaryEl) summaryEl.textContent = profile.summary;

    if (tpsValEl) {
      if (prefersReduced) {
        tpsValEl.textContent = `${profile.tokPerSec} tok/s`;
      } else {
        const counter = { val: 0 };
        gsap.to(counter, {
          val: profile.tokPerSec,
          duration: 0.65,
          ease: 'power2.out',
          onUpdate: () => {
            const formatted = Number.isInteger(profile.tokPerSec)
              ? Math.round(counter.val).toString()
              : counter.val.toFixed(1);
            tpsValEl.textContent = `${formatted} tok/s`;
          },
        });
      }
    }

    renderHighlights(profile);
    updateBasinKvChart(profile, activeContext);
    redrawRouter?.();
  };

  let redrawRouter: (() => void) | null = null;

  // Tab bindings
  root.querySelectorAll<HTMLButtonElement>('.tier-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.profileId;
      const found = POLYSTRATA_PROFILES.find((p) => p.id === id);
      if (!found) return;
      root.querySelectorAll<HTMLButtonElement>('.tier-tab').forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      applyProfile(found);
    });
  });

  root.querySelectorAll<HTMLButtonElement>('.ctx-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ctxVal = btn.dataset.ctx as '128k' | '256k';
      activeContext = ctxVal;
      root.querySelectorAll<HTMLButtonElement>('.ctx-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      updateBasinKvChart(activeProfile, activeContext);
    });
  });

  renderHighlights(activeProfile);
  updateBasinKvChart(activeProfile, activeContext);

  // Canvas 2D: 3-Tier Expert Migration Flow (GPU VRAM <-> RAM <-> NVMe SSD)
  const canvas = document.getElementById('polystrata-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let cw = 520;
  let ch = 230;

  const resizeCanvas = () => {
    const rect = canvas.parentElement?.getBoundingClientRect();
    cw = Math.max(280, Math.floor(rect?.width ?? 520));
    ch = Math.max(210, Math.floor(rect?.height ?? 230));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(cw * dpr);
    canvas.height = Math.floor(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resizeCanvas();

  interface Packet {
    progress: number;
    speed: number;
    route: 'ram-gpu' | 'ssd-ram' | 'gpu-out';
    green: boolean;
  }

  const packets: Packet[] = Array.from({ length: 18 }, (_, i) => ({
    progress: (i * 0.17) % 1,
    speed: 0.008 + (i % 4) * 0.0028,
    route: i % 3 === 0 ? 'gpu-out' : i % 3 === 1 ? 'ram-gpu' : 'ssd-ram',
    green: i % 3 === 0,
  }));

  const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  const drawRouter = (isStatic = true) => {
    ctx.clearRect(0, 0, cw, ch);

    const padX = Math.max(14, cw * 0.035);
    const colW = Math.min(136, (cw - padX * 2 - 48) / 3);
    const gap = (cw - padX * 2 - colW * 3) / 2;

    const nodes = [
      {
        x: padX,
        y: 44,
        w: colW,
        h: 152,
        title: 'NVMe SSD',
        sub: '冷层权重池',
        pct: activeProfile.ssdSharePct,
        metric: `${activeProfile.ssdWarmGb.toFixed(1)} GB`,
        accent: '#686b82',
        bg: 'rgba(104, 107, 130, 0.06)',
      },
      {
        x: padX + colW + gap,
        y: 44,
        w: colW,
        h: 152,
        title: 'System RAM',
        sub: '温专家异步预取',
        pct: activeProfile.ramSharePct,
        metric: `${activeProfile.ramOffloadGb.toFixed(1)} GB`,
        accent: '#5741d8',
        bg: 'rgba(133, 91, 251, 0.08)',
      },
      {
        x: padX + (colW + gap) * 2,
        y: 44,
        w: colW,
        h: 152,
        title: 'GPU VRAM',
        sub: '热专家高频常驻',
        pct: activeProfile.gpuSharePct,
        metric: `${activeProfile.vramUsedGb.toFixed(1)} GB`,
        accent: '#7132f5',
        bg: 'rgba(133, 91, 251, 0.15)',
      },
    ];

    // Connection tracks
    const cy = 120;
    ctx.strokeStyle = '#dedee5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(nodes[0].x + colW, cy);
    ctx.lineTo(nodes[1].x, cy);
    ctx.moveTo(nodes[1].x + colW, cy);
    ctx.lineTo(nodes[2].x, cy);
    ctx.stroke();

    // Draw nodes
    nodes.forEach((n) => {
      roundRect(n.x, n.y, n.w, n.h, 12);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = n.accent === '#7132f5' ? '#7132f5' : '#dedee5';
      ctx.lineWidth = n.accent === '#7132f5' ? 1.6 : 1;
      ctx.stroke();

      // Header band
      roundRect(n.x + 8, n.y + 8, n.w - 16, 40, 8);
      ctx.fillStyle = n.bg;
      ctx.fill();

      ctx.fillStyle = '#101114';
      ctx.font = '700 12px "IBM Plex Sans", sans-serif';
      ctx.fillText(n.title, n.x + 15, n.y + 25);

      ctx.fillStyle = '#686b82';
      ctx.font = '500 10px "IBM Plex Sans", sans-serif';
      ctx.fillText(n.sub, n.x + 15, n.y + 40);

      // Percentage & metric
      ctx.fillStyle = n.accent;
      ctx.font = '700 20px "Plus Jakarta Sans", "IBM Plex Sans", sans-serif';
      ctx.fillText(`${n.pct}%`, n.x + 14, n.y + 86);

      ctx.fillStyle = '#686b82';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText(n.metric, n.x + 14, n.y + 106);

      // Mini utilization bar
      const barW = n.w - 28;
      roundRect(n.x + 14, n.y + 124, barW, 8, 4);
      ctx.fillStyle = 'rgba(148, 151, 169, 0.16)';
      ctx.fill();

      const fillW = Math.max(4, (barW * Math.max(n.pct, 4)) / 100);
      roundRect(n.x + 14, n.y + 124, fillW, 8, 4);
      ctx.fillStyle = n.accent;
      ctx.fill();
    });

    // Animated MoE expert migration packets
    const speedFactor = Math.max(0.65, activeProfile.tokPerSec / 110);
    for (const p of packets) {
      if (!isStatic) {
        p.progress = (p.progress + p.speed * speedFactor) % 1;
      }

      let x = 0;
      let y = cy;
      if (p.route === 'ssd-ram') {
        if (activeProfile.ssdSharePct === 0) continue;
        x = nodes[0].x + colW + (nodes[1].x - (nodes[0].x + colW)) * p.progress;
        y = cy - 6;
      } else if (p.route === 'ram-gpu') {
        x = nodes[1].x + colW + (nodes[2].x - (nodes[1].x + colW)) * p.progress;
        y = cy + 6;
      } else {
        // Output token stream pulse neatly beneath the top caption bar
        x = nodes[2].x + 12 + (colW - 24) * p.progress;
        y = 32;
      }

      ctx.beginPath();
      ctx.arc(x, y, p.green ? 4.0 : 3.6, 0, Math.PI * 2);
      ctx.fillStyle = p.green ? '#149e61' : '#7132f5';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x, y, p.green ? 7.5 : 7, 0, Math.PI * 2);
      ctx.fillStyle = p.green ? 'rgba(20, 158, 97, 0.22)' : 'rgba(113, 50, 245, 0.22)';
      ctx.fill();
    }

    // Top caption bar inside canvas (left & right aligned — zero overlap, zero clipping)
    ctx.textAlign = 'left';
    ctx.fillStyle = '#686b82';
    ctx.font = '600 10.5px "IBM Plex Mono", monospace';
    ctx.fillText('MoE EXPERT MIGRATION PIPELINE', padX, 18);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#026b3f';
    ctx.font = '700 11px "IBM Plex Mono", monospace';
    ctx.fillText(`STREAM -> ${activeProfile.tokPerSec} tok/s`, cw - padX, 18);
    ctx.textAlign = 'left';
  };

  const routerLoop = mountCanvasLoop(
    canvas,
    ({ isStatic }) => drawRouter(isStatic),
    { onResize: resizeCanvas }
  );
  redrawRouter = () => routerLoop.redraw();
}

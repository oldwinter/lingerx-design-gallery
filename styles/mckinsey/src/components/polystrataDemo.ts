import gsap from 'gsap';
import { POLYSTRATA_TIERS, type PolyStrataTier } from '../data/content';

interface Packet {
  lane: 0 | 1 | 2;
  progress: number;
  speed: number;
}

export function initPolyStrataDemo(): void {
  const tabsEl = document.getElementById('polystrataTabs');
  const canvas = document.getElementById('polystrataCanvas') as HTMLCanvasElement | null;
  const svgEl = document.getElementById('basinKvSvg');
  if (!tabsEl || !canvas || !svgEl) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeTier: PolyStrataTier = POLYSTRATA_TIERS[0];
  let animTime = 0;
  let rafId = 0;
  let isVisible = true;

  const packets: Packet[] = Array.from({ length: 16 }, (_, i) => ({
    lane: (i % 3) as 0 | 1 | 2,
    progress: (i * 0.13) % 1,
    speed: 0.0045 + (i % 4) * 0.0014,
  }));

  // Render Tier Tabs
  tabsEl.innerHTML = POLYSTRATA_TIERS.map(
    (tier, idx) => `
      <button
        type="button"
        class="tier-tab ${idx === 0 ? 'is-active' : ''}"
        role="tab"
        aria-selected="${idx === 0 ? 'true' : 'false'}"
        data-tier-id="${tier.id}"
      >
        <span class="tier-tab-title">${tier.shortLabel}</span>
        <span class="tier-tab-sub">${tier.throughputDisplay} tok/s · ${tier.contextWindow}</span>
      </button>
    `,
  ).join('');

  const updateSvgChart = (tier: PolyStrataTier) => {
    const w = 460;
    const h = 190;
    const padL = 42;
    const padR = 18;
    const padT = 18;
    const padB = 28;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const maxGb = Math.max(48, ...tier.kvCurveStandard) * 1.04;
    const labels = ['0K', '64K', '128K', '192K', '256K'];

    const toX = (i: number) => padL + (i / (labels.length - 1)) * plotW;
    const toY = (gb: number) => padT + plotH - (gb / maxGb) * plotH;

    const stdPoints = tier.kvCurveStandard.map((v, i) => `${toX(i).toFixed(1)},${toY(v).toFixed(1)}`);
    const basinPoints = tier.kvCurveBasin.map((v, i) => `${toX(i).toFixed(1)},${toY(v).toFixed(1)}`);
    const basinArea = `M ${toX(0).toFixed(1)},${(padT + plotH).toFixed(1)} L ${basinPoints.join(' L ')} L ${toX(labels.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

    const vramLimitY = toY(tier.vramTotalGb);

    const gridYSteps = [0, 12, 24, 36, 48];
    const gridLines = gridYSteps
      .map((gb) => {
        const y = toY(gb);
        return `
          <line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="#e6e6e6" stroke-width="1" />
          <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#666666" font-size="10" font-family="JetBrains Mono, monospace">${gb}G</text>
        `;
      })
      .join('');

    const xTicks = labels
      .map(
        (lb, i) =>
          `<text x="${toX(i).toFixed(1)}" y="${h - 8}" text-anchor="middle" fill="#666666" font-size="10" font-family="JetBrains Mono, monospace">${lb}</text>`,
      )
      .join('');

    const basinDots = tier.kvCurveBasin
      .map(
        (v, i) =>
          `<rect x="${(toX(i) - 3).toFixed(1)}" y="${(toY(v) - 3).toFixed(1)}" width="6" height="6" fill="#2251ff" />`,
      )
      .join('');

    svgEl.innerHTML = `
      ${gridLines}
      ${xTicks}
      <line x1="${padL}" y1="${vramLimitY.toFixed(1)}" x2="${w - padR}" y2="${vramLimitY.toFixed(1)}" stroke="#051c2c" stroke-width="1" stroke-dasharray="4 4" />
      <text x="${w - padR - 2}" y="${(vramLimitY - 5).toFixed(1)}" text-anchor="end" fill="#051c2c" font-size="10" font-family="JetBrains Mono, monospace">物理显存上限 ${tier.vramTotalGb} GB</text>
      <path d="${basinArea}" fill="rgba(170, 230, 240, 0.38)" />
      <polyline id="stdKvPath" fill="none" stroke="#d51f31" stroke-width="2" stroke-dasharray="5 3" points="${stdPoints.join(' ')}" />
      <polyline id="basinKvPath" fill="none" stroke="#2251ff" stroke-width="2.6" points="${basinPoints.join(' ')}" />
      ${basinDots}
    `;

    if (!prefersReduced) {
      const basinPath = svgEl.querySelector('#basinKvPath') as SVGPolylineElement | null;
      if (basinPath && typeof basinPath.getTotalLength === 'function') {
        const len = basinPath.getTotalLength();
        gsap.fromTo(
          basinPath,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 0.65, ease: 'power2.out' },
        );
      }
    }
  };

  const applyTier = (tier: PolyStrataTier) => {
    activeTier = tier;

    const setText = (id: string, val: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setText('psHardwareLabel', tier.hardware);
    setText('psModelBadge', tier.model);
    setText('psHotPct', `${tier.hotExpertsPct}%`);
    setText('psWarmPct', `${tier.warmExpertsPct}%`);
    setText('psColdPct', `${tier.coldExpertsPct}%`);
    setText('psGpuNote', tier.gpuLabel);
    setText('psRamNote', tier.ramLabel);
    setText('psNvmeNote', tier.nvmeLabel);
    setText('psPeakBadge', tier.peakDisplay);
    setText('psTokVal', tier.throughputDisplay);
    setText('psCtxLabel', `上下文窗口：${tier.contextWindow} · ${tier.peakDisplay}`);
    setText('psVramVal', tier.vramUsedGb.toFixed(1));
    setText('psVramTotal', `/ ${tier.vramTotalGb} GB`);
    setText('psSummaryNote', tier.summary);

    const setBar = (id: string, pct: number) => {
      const el = document.getElementById(id) as HTMLElement | null;
      if (el) el.style.width = `${pct}%`;
    };
    setBar('psHotBar', tier.hotExpertsPct);
    setBar('psWarmBar', tier.warmExpertsPct);
    setBar('psColdBar', tier.coldExpertsPct);

    tabsEl.querySelectorAll<HTMLButtonElement>('.tier-tab').forEach((btn) => {
      const isAct = btn.dataset.tierId === tier.id;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });

    updateSvgChart(tier);
  };

  tabsEl.addEventListener('click', (e) => {
    const target = (e.target as HTMLElement).closest<HTMLButtonElement>('.tier-tab');
    if (!target) return;
    const found = POLYSTRATA_TIERS.find((t) => t.id === target.dataset.tierId);
    if (found) applyTier(found);
  });

  // Live Routing Matrix Canvas
  let cw = 640;
  let ch = 320;
  const resizeCanvas = () => {
    const rect = canvas.getBoundingClientRect();
    cw = Math.max(300, Math.floor(rect.width));
    ch = Math.max(260, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(cw * dpr);
    canvas.height = Math.floor(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const drawCanvas = (t: number) => {
    ctx.clearRect(0, 0, cw, ch);

    // Subtle dark architectural grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < cw; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, ch);
      ctx.stroke();
    }

    const leftX = 22;
    const routerW = Math.min(122, cw * 0.22);
    const strataX = leftX + routerW + Math.min(82, cw * 0.14);
    const strataW = cw - strataX - 22;

    // Router Gate Box (Left)
    const routerY = ch * 0.2;
    const routerH = ch * 0.6;
    ctx.fillStyle = '#08263b';
    ctx.strokeStyle = '#2251ff';
    ctx.lineWidth = 1.5;
    ctx.fillRect(leftX, routerY, routerW, routerH);
    ctx.strokeRect(leftX, routerY, routerW, routerH);

    ctx.fillStyle = '#aae6f0';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillText('POLYSTRATA', leftX + 10, routerY + 24);
    ctx.fillStyle = '#ffffff';
    ctx.font = '500 12px "Inter", "Noto Sans SC", sans-serif';
    ctx.fillText('MoE 路由器', leftX + 10, routerY + 44);
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.font = '400 10px "JetBrains Mono", monospace';
    ctx.fillText(`${activeTier.throughputDisplay} t/s`, leftX + 10, routerY + routerH - 28);
    ctx.fillText(`CTX ${activeTier.contextWindow}`, leftX + 10, routerY + routerH - 12);

    const tiers = [
      {
        name: 'TIER 01 · GPU VRAM (热专家常驻)',
        pct: activeTier.hotExpertsPct,
        color: '#2251ff',
        y: 26,
        h: 76,
      },
      {
        name: 'TIER 02 · SYSTEM RAM (温专家协同)',
        pct: activeTier.warmExpertsPct,
        color: '#00a9f4',
        y: 122,
        h: 76,
      },
      {
        name: 'TIER 03 · NVMe SSD (冷专家按需)',
        pct: activeTier.coldExpertsPct,
        color: '#aae6f0',
        y: 218,
        h: 76,
      },
    ];

    const speedFactor = Math.max(0.7, Math.min(2.2, activeTier.throughputValue / 75));

    tiers.forEach((tr, idx) => {
      const midY = tr.y + tr.h * 0.5;
      const startX = leftX + routerW;
      const startY = routerY + routerH * (0.22 + idx * 0.28);

      // Sharp orthogonal bus trace
      ctx.strokeStyle = tr.pct > 0 ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      const midX = startX + (strataX - startX) * 0.5;
      ctx.lineTo(midX, startY);
      ctx.lineTo(midX, midY);
      ctx.lineTo(strataX, midY);
      ctx.stroke();

      // Tier Box
      ctx.fillStyle = '#062032';
      ctx.strokeStyle = tr.pct > 0 ? tr.color : 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1.4;
      ctx.fillRect(strataX, tr.y, strataW, tr.h);
      ctx.strokeRect(strataX, tr.y, strataW, tr.h);

      // Left color stripe
      ctx.fillStyle = tr.color;
      ctx.fillRect(strataX, tr.y, 4, tr.h);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 10px "JetBrains Mono", "Noto Sans SC", monospace';
      ctx.fillText(tr.name, strataX + 12, tr.y + 20);

      ctx.fillStyle = '#aae6f0';
      ctx.textAlign = 'right';
      ctx.fillText(`${tr.pct}%`, strataX + strataW - 10, tr.y + 20);
      ctx.textAlign = 'left';

      // Expert Cells Matrix (16 sharp blocks)
      const cols = 16;
      const cellGap = 4;
      const innerW = strataW - 24;
      const cellW = Math.max(6, (innerW - cellGap * (cols - 1)) / cols);
      const activeCount = Math.round((tr.pct / 100) * cols);

      for (let c = 0; c < cols; c++) {
        const cx = strataX + 12 + c * (cellW + cellGap);
        const cy = tr.y + 34;
        const pulse = Math.sin(t * 3.4 * speedFactor + c * 0.7 + idx * 1.9);
        const isLit = c < activeCount;
        if (isLit) {
          ctx.fillStyle = pulse > 0.35 ? '#ffffff' : tr.color;
          ctx.globalAlpha = pulse > 0.35 ? 0.92 : 0.78;
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.1)';
          ctx.globalAlpha = 1;
        }
        ctx.fillRect(cx, cy, cellW, 24);
      }
      ctx.globalAlpha = 1;
    });

    // Animated Token Packets flowing along orthogonal routing lines
    for (const p of packets) {
      const tr = tiers[p.lane];
      if (tr.pct <= 0) continue;
      if (!prefersReduced) {
        p.progress = (p.progress + p.speed * speedFactor) % 1;
      }

      const startX = leftX + routerW;
      const startY = routerY + routerH * (0.22 + p.lane * 0.28);
      const midX = startX + (strataX - startX) * 0.5;
      const endX = strataX;
      const endY = tr.y + tr.h * 0.5;

      let px = startX;
      let py = startY;
      if (p.progress < 0.35) {
        const k = p.progress / 0.35;
        px = startX + (midX - startX) * k;
        py = startY;
      } else if (p.progress < 0.65) {
        const k = (p.progress - 0.35) / 0.3;
        px = midX;
        py = startY + (endY - startY) * k;
      } else {
        const k = (p.progress - 0.65) / 0.35;
        px = midX + (endX - midX) * k;
        py = endY;
      }

      ctx.fillStyle = tr.color;
      ctx.fillRect(px - 3, py - 3, 6, 6);
    }
  };

  const loop = () => {
    if (!isVisible) return;
    animTime += 0.016;
    drawCanvas(animTime);
    rafId = requestAnimationFrame(loop);
  };

  applyTier(POLYSTRATA_TIERS[0]);
  resizeCanvas();
  drawCanvas(0.5);

  if (!prefersReduced) {
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(loop);
        } else {
          cancelAnimationFrame(rafId);
        }
      },
      { threshold: 0.05 },
    );
    io.observe(canvas);
    rafId = requestAnimationFrame(loop);
  }

  const ro = new ResizeObserver(() => {
    resizeCanvas();
    drawCanvas(animTime || 0.5);
  });
  ro.observe(canvas);
}

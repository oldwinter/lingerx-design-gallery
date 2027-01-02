import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. HERO ISOMETRIC 3D POLYSTRATA CUBE CANVAS (60fps)                        */
/* -------------------------------------------------------------------------- */
function initHeroCubeCanvas(): void {
  const canvas = document.getElementById('heroCubeCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 600;
  let height = 490;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;
  let t = 0;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(280, rect.width || 600);
    height = Math.max(300, rect.height || 490);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    targetX = ((e.clientX - r.left) / r.width - 0.5) * 2;
    targetY = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  canvas.addEventListener('pointerleave', () => {
    targetX = 0;
    targetY = 0;
  });

  const iso = (x: number, y: number, z: number, cx: number, cy: number, scale: number) => {
    const sx = (x - z) * 0.866 * scale;
    const sy = (x + z) * 0.5 * scale - y * scale;
    return { x: cx + sx, y: cy + sy };
  };

  const drawSlab = (
    cx: number,
    cy: number,
    scale: number,
    yBase: number,
    h: number,
    size: number,
    topColor: string,
    leftColor: string,
    rightColor: string,
    strokeColor: string,
    ox = 0,
    oz = 0,
  ) => {
    const s = size / 2;
    const pTop = [
      iso(ox - s, yBase + h, oz - s, cx, cy, scale),
      iso(ox + s, yBase + h, oz - s, cx, cy, scale),
      iso(ox + s, yBase + h, oz + s, cx, cy, scale),
      iso(ox - s, yBase + h, oz + s, cx, cy, scale),
    ];
    const pBot = [
      iso(ox - s, yBase, oz - s, cx, cy, scale),
      iso(ox + s, yBase, oz - s, cx, cy, scale),
      iso(ox + s, yBase, oz + s, cx, cy, scale),
      iso(ox - s, yBase, oz + s, cx, cy, scale),
    ];

    // Left face
    ctx.beginPath();
    ctx.moveTo(pTop[3].x, pTop[3].y);
    ctx.lineTo(pTop[2].x, pTop[2].y);
    ctx.lineTo(pBot[2].x, pBot[2].y);
    ctx.lineTo(pBot[3].x, pBot[3].y);
    ctx.closePath();
    ctx.fillStyle = leftColor;
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Right face
    ctx.beginPath();
    ctx.moveTo(pTop[2].x, pTop[2].y);
    ctx.lineTo(pTop[1].x, pTop[1].y);
    ctx.lineTo(pBot[1].x, pBot[1].y);
    ctx.lineTo(pBot[2].x, pBot[2].y);
    ctx.closePath();
    ctx.fillStyle = rightColor;
    ctx.fill();
    ctx.stroke();

    // Top face
    ctx.beginPath();
    ctx.moveTo(pTop[0].x, pTop[0].y);
    ctx.lineTo(pTop[1].x, pTop[1].y);
    ctx.lineTo(pTop[2].x, pTop[2].y);
    ctx.lineTo(pTop[3].x, pTop[3].y);
    ctx.closePath();
    ctx.fillStyle = topColor;
    ctx.fill();
    ctx.stroke();
  };

  const render = (isStatic = true) => {
    pointerX += (targetX - pointerX) * 0.08;
    pointerY += (targetY - pointerY) * 0.08;

    ctx.clearRect(0, 0, width, height);

    // Subtle dark architectural isometric grid
    ctx.strokeStyle = 'rgba(178, 182, 189, 0.06)';
    ctx.lineWidth = 1;
    const step = 36;
    for (let x = -height; x < width + height; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height * 0.86, height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, height);
      ctx.lineTo(x + height * 0.86, 0);
      ctx.stroke();
    }

    const cx = width * 0.44 + pointerX * 12;
    const cy = height * 0.46 + pointerY * 8;
    const scale = Math.min(width, height) * 0.155;
    const breathe = prefersReduced() ? 0 : Math.sin(t * 1.3) * 0.08;

    // Layer 1 (Bottom): Cold NVMe
    drawSlab(cx, cy, scale, -1.35, 0.42, 2.35, '#252830', '#181b22', '#1f232b', 'rgba(178,182,189,0.22)');

    // Layer 2 (Mid): Warm System RAM (64 GB)
    drawSlab(
      cx,
      cy,
      scale,
      -0.45 + breathe * 0.5,
      0.46,
      2.05,
      '#4a2a75',
      '#2d194a',
      '#39215c',
      'rgba(145,28,237,0.45)',
    );

    // Layer 3 (Top): Hot GPU VRAM (Terraform Purple)
    drawSlab(
      cx,
      cy,
      scale,
      0.52 + breathe,
      0.56,
      1.72,
      '#911ced',
      '#612f9b',
      '#7b42bc',
      'rgba(255,255,255,0.42)',
    );

    // Sub-cubes (Active MoE Experts arranged in a 3x3 matrix on top plane)
    const gridCoords = [-0.46, 0, 0.46];
    let idx = 0;
    for (const gx of gridCoords) {
      for (const gz of gridCoords) {
        const pulse = prefersReduced() ? 0.5 : (Math.sin(t * 2.4 + idx * 0.9) + 1) * 0.5;
        const lift = 1.12 + breathe + pulse * 0.14;
        const active = pulse > 0.62;
        drawSlab(
          cx,
          cy,
          scale,
          lift,
          0.22,
          0.34,
          active ? '#ffffff' : '#b782f7',
          active ? '#d8d8e0' : '#7b42bc',
          active ? '#e6e8ec' : '#911ced',
          'rgba(255,255,255,0.35)',
          gx,
          gz,
        );
        idx++;
      }
    }

    // Vertical Telemetry Bus Lines & Moving Token Packets
    const busCorners = [
      [-1.1, -1.1],
      [1.1, -1.1],
      [1.1, 1.1],
      [-1.1, 1.1],
    ];
    busCorners.forEach(([bx, bz], i) => {
      const pA = iso(bx, -1.1, bz, cx, cy, scale);
      const pB = iso(bx, 1.65 + breathe, bz, cx, cy, scale);
      ctx.strokeStyle = 'rgba(145, 28, 237, 0.32)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y);
      ctx.lineTo(pB.x, pB.y);
      ctx.stroke();

      const prog = prefersReduced() ? 0.5 : (t * 0.55 + i * 0.25) % 1;
      const py = pA.y + (pB.y - pA.y) * prog;
      const px = pA.x + (pB.x - pA.x) * prog;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Layer labels along right edge
    ctx.font = '600 11px Inter, sans-serif';
    ctx.fillStyle = '#b2b6bd';
    const lHot = iso(1.3, 0.8 + breathe, 0, cx, cy, scale);
    const lWarm = iso(1.35, -0.2, 0, cx, cy, scale);
    const lCold = iso(1.4, -1.1, 0, cx, cy, scale);
    ctx.fillText('HOT · GPU VRAM', Math.min(width - 115, lHot.x + 12), lHot.y);
    ctx.fillText('WARM · SYSTEM RAM', Math.min(width - 128, lWarm.x + 12), lWarm.y);
    ctx.fillText('COLD · NVME ZERO-STALL', Math.min(width - 148, lCold.x + 12), lCold.y);

    if (!isStatic) {
      t += 0.016;
    }
  };

  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic), { onResize: resize });
}

/* -------------------------------------------------------------------------- */
/* 2. MODULE 1: POLYSTRATA MOE + BASINKV ROUTING DEMO                         */
/* -------------------------------------------------------------------------- */
interface PolyTier {
  id: string;
  model: string;
  speed: number;
  dflashSpeed?: number;
  rangeText: string;
  dflashRangeText?: string;
  ctx: string;
  hw: string;
  kvSave: string;
  hot: number;
  warm: number;
  cold: number;
  curveFactor: number;
}

const POLY_TIERS: Record<string, PolyTier> = {
  rtx8: {
    id: 'rtx8',
    model: 'Qwen4-35B-A3B (MoE · BasinKV)',
    speed: 88.0,
    rangeText: '实测区间：82–94 tok/s @ 128K · 8 GB 消费级显存',
    ctx: '128K',
    hw: '8 GB VRAM 消费级显卡',
    kvSave: '−71% 稀疏卸载',
    hot: 72,
    warm: 22,
    cold: 6,
    curveFactor: 0.72,
  },
  rtx12: {
    id: 'rtx12',
    model: 'Qwen3.8-Flash-Next (125B Claude 级 MoE)',
    speed: 45.5,
    rangeText: '实测速度：45.5 tok/s · RTX 3060 12 GB + 64 GB RAM',
    ctx: '128K',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    kvSave: '−74% 稀疏卸载',
    hot: 64,
    warm: 28,
    cold: 8,
    curveFactor: 0.65,
  },
  rtx24: {
    id: 'rtx24',
    model: 'Qwen4-35B-A3B + BasinKV (RTX 4090 D 24 GB)',
    speed: 191.0,
    dflashSpeed: 399.0,
    rangeText: '实测区间：131–191 tok/s @ 256K（可开启 DFlash2）',
    dflashRangeText: 'DFlash2 投机解码开启：峰值 399 tok/s @ 256K',
    ctx: '256K',
    hw: 'RTX 4090 D 24 GB',
    kvSave: '−81% 稀疏卸载',
    hot: 88,
    warm: 10,
    cold: 2,
    curveFactor: 0.88,
  },
  m5ultra: {
    id: 'm5ultra',
    model: 'Qwen3.8-Flash-Next (Apple Silicon Unified)',
    speed: 105.0,
    rangeText: '实测稳定：105 tok/s @ 256K · 高带宽统一内存',
    ctx: '256K',
    hw: 'Apple M5 Ultra',
    kvSave: '−78% 稀疏卸载',
    hot: 82,
    warm: 16,
    cold: 2,
    curveFactor: 0.82,
  },
};

function initPolyStrataDemo(): void {
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.hc-tier-btn'));
  const canvas = document.getElementById('polyStrataCanvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') ?? null;

  const modelEl = document.getElementById('polyModelLabel');
  const speedEl = document.getElementById('polySpeedVal');
  const rangeEl = document.getElementById('polyRangeLabel');
  const ctxEl = document.getElementById('polyCtxVal');
  const hwEl = document.getElementById('polyHwVal');
  const kvEl = document.getElementById('polyKvSaveVal');
  const hotPct = document.getElementById('polyHotPct');
  const warmPct = document.getElementById('polyWarmPct');
  const coldPct = document.getElementById('polyColdPct');
  const hotBar = document.getElementById('polyHotBar');
  const warmBar = document.getElementById('polyWarmBar');
  const coldBar = document.getElementById('polyColdBar');
  const dflashCheck = document.getElementById('dflashCheckbox') as HTMLInputElement | null;
  const dflashWrap = document.getElementById('dflashToggleWrap');

  let currentTier: PolyTier = POLY_TIERS.rtx12;
  let displayedSpeed = currentTier.speed;
  let animT = 0;

  const applyTier = (tierId: string) => {
    const tier = POLY_TIERS[tierId] || POLY_TIERS.rtx12;
    currentTier = tier;

    buttons.forEach((b) => {
      const active = b.dataset.tier === tier.id;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    const supportsDflash = typeof tier.dflashSpeed === 'number';
    if (dflashCheck && dflashWrap) {
      dflashCheck.disabled = !supportsDflash;
      if (!supportsDflash) dflashCheck.checked = false;
      dflashWrap.classList.toggle('is-disabled', !supportsDflash);
    }

    const useDflash = Boolean(supportsDflash && dflashCheck?.checked);
    const targetSpeed = useDflash && tier.dflashSpeed ? tier.dflashSpeed : tier.speed;

    if (modelEl) modelEl.textContent = tier.model;
    if (rangeEl) rangeEl.textContent = useDflash && tier.dflashRangeText ? tier.dflashRangeText : tier.rangeText;
    if (ctxEl) ctxEl.textContent = tier.ctx;
    if (hwEl) hwEl.textContent = tier.hw;
    if (kvEl) kvEl.textContent = tier.kvSave;
    if (hotPct) hotPct.textContent = `${tier.hot}%`;
    if (warmPct) warmPct.textContent = `${tier.warm}%`;
    if (coldPct) coldPct.textContent = `${tier.cold}%`;
    if (hotBar) hotBar.style.width = `${tier.hot}%`;
    if (warmBar) warmBar.style.width = `${tier.warm}%`;
    if (coldBar) coldBar.style.width = `${tier.cold}%`;

    if (prefersReduced()) {
      displayedSpeed = targetSpeed;
      if (speedEl) speedEl.textContent = targetSpeed % 1 === 0 ? targetSpeed.toFixed(0) : targetSpeed.toFixed(1);
    } else {
      const obj = { v: displayedSpeed };
      gsap.to(obj, {
        v: targetSpeed,
        duration: 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          displayedSpeed = obj.v;
          if (speedEl) {
            speedEl.textContent = targetSpeed % 1 === 0 ? Math.round(obj.v).toString() : obj.v.toFixed(1);
          }
        },
      });
    }
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => applyTier(btn.dataset.tier || 'rtx12'));
  });
  dflashCheck?.addEventListener('change', () => applyTier(currentTier.id));

  applyTier('rtx12');

  if (!canvas || !ctx) return;
  let w = 720;
  let h = 310;
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    w = Math.max(260, r.width || 720);
    h = Math.max(240, r.height || 310);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const draw = (isStatic = true) => {
    ctx.clearRect(0, 0, w, h);

    const padX = 18;
    const laneTop = 22;
    const laneH = 44;
    const laneGap = 14;
    const lanes = [
      { label: 'HOT · GPU VRAM', pct: currentTier.hot, color: '#911ced' },
      { label: 'WARM · SYSTEM RAM', pct: currentTier.warm, color: '#7b42bc' },
      { label: 'COLD · NVME', pct: currentTier.cold, color: '#4c515e' },
    ];

    // Draw 3 MoE expert strata lanes
    lanes.forEach((lane, li) => {
      const y = laneTop + li * (laneH + laneGap);
      ctx.fillStyle = '#15181e';
      ctx.strokeStyle = 'rgba(178,182,189,0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(padX, y, w - padX * 2, laneH, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#b2b6bd';
      ctx.font = '600 11px Inter, sans-serif';
      ctx.fillText(lane.label, padX + 12, y + 26);

      const slotsStart = Math.min(w * 0.36, padX + 148);
      const slotsW = w - padX - 12 - slotsStart;
      const cols = 14;
      const gap = 5;
      const cellW = Math.max(6, (slotsW - gap * (cols - 1)) / cols);
      const activeCount = Math.max(1, Math.round((lane.pct / 100) * cols));

      for (let c = 0; c < cols; c++) {
        const cx = slotsStart + c * (cellW + gap);
        const wave = prefersReduced() ? 0.8 : (Math.sin(animT * 3.2 + c * 0.7 + li * 2) + 1) * 0.5;
        const lit = c < activeCount;
        ctx.fillStyle = lit ? lane.color : '#252830';
        ctx.globalAlpha = lit ? 0.55 + wave * 0.45 : 0.6;
        ctx.beginPath();
        ctx.roundRect(cx, y + 10, cellW, laneH - 20, 3);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });

    // Bottom BasinKV Sparse Memory Curve vs Naive Full-KV
    const chartY = laneTop + 3 * (laneH + laneGap) + 12;
    const chartH = Math.max(70, h - chartY - 18);
    const chartW = w - padX * 2;

    ctx.fillStyle = '#101218';
    ctx.strokeStyle = 'rgba(178,182,189,0.14)';
    ctx.beginPath();
    ctx.roundRect(padX, chartY, chartW, chartH, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#656a76';
    ctx.font = '600 10px Inter, sans-serif';
    ctx.fillText(`BASINKV SPARSE CONTEXT MEMORY (${currentTier.ctx})`, padX + 12, chartY + 16);

    // Naive linear KV growth (dashed dim line)
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(178, 182, 189, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX + 14, chartY + chartH - 12);
    ctx.lineTo(padX + chartW - 14, chartY + 24);
    ctx.stroke();
    ctx.restore();

    // BasinKV flat-logarithmic sparse curve (bright white + purple glow)
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    const steps = 48;
    for (let s = 0; s <= steps; s++) {
      const ratio = s / steps;
      const x = padX + 14 + ratio * (chartW - 28);
      const ripple = prefersReduced() ? 0 : Math.sin(animT * 2.5 + ratio * 7) * 1.8;
      const yNorm = Math.log1p(ratio * 4.5) / Math.log1p(4.5) * (1 - currentTier.curveFactor * 0.45);
      const y = chartY + chartH - 12 - yNorm * (chartH - 36) + ripple;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '600 11px Inter, sans-serif';
    ctx.fillText('BasinKV', padX + chartW - 64, chartY + chartH - 22);

    if (!isStatic) {
      animT += 0.018;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* -------------------------------------------------------------------------- */
/* 3. MODULE 2: PRIVACY AIRLOCK + AIR-GAP 0 B LOCK                            */
/* -------------------------------------------------------------------------- */
interface AirlockScenario {
  rawHtml: string;
  redactedHtml: string;
  restoredHtml: string;
  bytes: string;
}

const AIRLOCK_SCENARIOS: AirlockScenario[] = [
  {
    rawHtml:
      '请检查生产网关密钥 <span class="hc-tok-secret">sk-live-94f2a8c1e7b03d99</span> 的轮换状态，并对比 staging 集群日志。',
    redactedHtml:
      '请检查生产网关密钥 <span class="hc-tok-masked">&lt;SECRET_API_KEY_01&gt;</span> 的轮换状态，并对比 staging 集群日志。',
    restoredHtml:
      '已完成轮换核对：密钥 <span class="hc-tok-restored">sk-live-94f2a8c1e7b03d99</span> 有效期剩余 18 天，建议周四 02:00 零停机切换。',
    bytes: '1.42 KB',
  },
  {
    rawHtml:
      '排查内网核心数据库节点 <span class="hc-tok-secret">10.24.8.19</span> 在凌晨 03:00 的慢查询毛刺，并生成索引优化 SQL。',
    redactedHtml:
      '排查内网核心数据库节点 <span class="hc-tok-masked">&lt;INTERNAL_IP_01&gt;</span> 在凌晨 03:00 的慢查询毛刺，并生成索引优化 SQL。',
    restoredHtml:
      '针对 <span class="hc-tok-restored">10.24.8.19</span> 的执行计划分析完成：已生成复合索引 DDL，预计 P99 延迟下降 64%。',
    bytes: '1.18 KB',
  },
  {
    rawHtml:
      '整理机密研发代号 <span class="hc-tok-secret">Project Helios-9</span> Q4 预估毛利 <span class="hc-tok-secret">¥4,820 万</span> 的董事会纪要摘要。',
    redactedHtml:
      '整理机密研发代号 <span class="hc-tok-masked">&lt;CODENAME_01&gt;</span> Q4 预估毛利 <span class="hc-tok-masked">&lt;METRIC_FIN_02&gt;</span> 的董事会纪要摘要。',
    restoredHtml:
      '摘要已就绪：<span class="hc-tok-restored">Project Helios-9</span> Q4 毛利口径 <span class="hc-tok-restored">¥4,820 万</span> 与上季环比提升 14.2%，已写入本地 Wiki。',
    bytes: '1.65 KB',
  },
];

function initAirlockDemo(): void {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('.hc-scenario-btn'));
  const rawEl = document.getElementById('airlockRawText');
  const redactedEl = document.getElementById('airlockRedactedText');
  const restoredEl = document.getElementById('airlockRestoredText');
  const replayBtn = document.getElementById('airlockReplayBtn');
  const toggleBtn = document.getElementById('airgapToggleBtn');
  const airgapCard = document.getElementById('airgapCard');
  const statusBadge = document.getElementById('airgapStatusBadge');
  const bytesVal = document.getElementById('airgapBytesVal');
  const bytesDesc = document.getElementById('airgapBytesDesc');
  const wireStage = document.getElementById('airlockWireStage');
  const wireTag = document.getElementById('wireStageTag');
  const wireMeta = document.getElementById('wireStageMeta');
  const wireByteBadge = document.getElementById('wireByteBadge');
  const conduit1 = document.getElementById('airlockConduit');
  const conduit2 = document.getElementById('airlockReturnConduit');
  const conduitLabel = document.getElementById('conduitLabel');
  const returnLabel = document.getElementById('returnLabel');
  const procGrid = document.getElementById('airgapProcGrid');
  const procRoutes = Array.from(document.querySelectorAll<HTMLElement>('[data-proc-route]'));

  let activeIdx = 0;
  let airgapped = false;

  const renderState = (animate: boolean) => {
    const sc = AIRLOCK_SCENARIOS[activeIdx] || AIRLOCK_SCENARIOS[0];
    btns.forEach((b, i) => {
      b.classList.toggle('is-active', i === activeIdx);
      b.setAttribute('aria-selected', i === activeIdx ? 'true' : 'false');
    });

    if (rawEl) rawEl.innerHTML = sc.rawHtml;
    if (restoredEl) restoredEl.innerHTML = sc.restoredHtml;

    if (airgapped) {
      if (redactedEl) {
        redactedEl.innerHTML =
          '<span class="hc-tok-blocked">⛔ AIR-GAP 0 B 硬锁激活：所有公网 TCP/UDP 出站已硬阻断（0 Bytes 发送）。请求已无缝切换至本地 PolyStrata 125B 闭环完成。</span>';
      }
      if (wireTag) wireTag.textContent = '02 · EXTERNAL LINK SEVERED';
      if (wireMeta) wireMeta.textContent = '四进程纯本地离线硬锁';
      if (wireByteBadge) wireByteBadge.textContent = '公网出站：0 B';
      if (statusBadge) statusBadge.textContent = 'AIR-GAP 0 B LOCKED';
      if (bytesVal) bytesVal.textContent = '0 B';
      if (bytesDesc) bytesDesc.textContent = '四进程全本地闭环 · 零外部连接';
      if (toggleBtn) {
        toggleBtn.textContent = '解除 Air-Gap 硬锁（切回混合气闸）';
        toggleBtn.setAttribute('aria-pressed', 'true');
        toggleBtn.classList.add('is-airgapped');
      }
      if (conduitLabel) conduitLabel.textContent = '✕ 出站已阻断';
      if (returnLabel) returnLabel.textContent = '本地闭环直出 →';
      procRoutes.forEach((el) => (el.textContent = '127.0.0.1 · 0 B 出站'));
    } else {
      if (redactedEl) redactedEl.innerHTML = sc.redactedHtml;
      if (wireTag) wireTag.textContent = '02 · OUTBOUND PAYLOAD';
      if (wireMeta) wireMeta.textContent = '云端仅见易失 RAM 脱敏占位符';
      if (wireByteBadge) wireByteBadge.textContent = '明文泄露：0 字符';
      if (statusBadge) statusBadge.textContent = 'HYBRID AIRLOCK';
      if (bytesVal) bytesVal.textContent = sc.bytes;
      if (bytesDesc) bytesDesc.textContent = '仅发送脱敏占位符载荷';
      if (toggleBtn) {
        toggleBtn.textContent = '开启 Air-Gap 0 B 四进程纯本地硬锁';
        toggleBtn.setAttribute('aria-pressed', 'false');
        toggleBtn.classList.remove('is-airgapped');
      }
      if (conduitLabel) conduitLabel.textContent = 'RAM 实时脱敏 →';
      if (returnLabel) returnLabel.textContent = '← SSE 毫秒还原';
      const defaultRoutes = ['脱敏代理 · TLS', '127.0.0.1 本地推理', '本地 Markdown 图谱', 'Open Kitchen 可旁观'];
      procRoutes.forEach((el, i) => (el.textContent = defaultRoutes[i] || '本地安全通道'));
    }

    airgapCard?.classList.toggle('is-airgapped', airgapped);
    wireStage?.classList.toggle('is-airgapped', airgapped);
    conduit1?.classList.toggle('is-airgapped', airgapped);
    conduit2?.classList.toggle('is-airgapped', airgapped);
    procGrid?.classList.toggle('is-airgapped', airgapped);

    if (animate && !prefersReduced()) {
      gsap.fromTo(
        '#airlockPipeline .hc-pipe-stage',
        { y: 8 },
        { y: 0, duration: 0.35, stagger: 0.08, ease: 'power2.out', clearProps: 'transform' },
      );
    }
  };

  btns.forEach((b, i) => {
    b.addEventListener('click', () => {
      activeIdx = i;
      renderState(true);
    });
  });

  replayBtn?.addEventListener('click', () => renderState(true));
  toggleBtn?.addEventListener('click', () => {
    airgapped = !airgapped;
    renderState(true);
  });

  renderState(false);
}

/* -------------------------------------------------------------------------- */
/* 4. KERNEL 24 GB OOM SAFE RELIEF INTERACTION                                */
/* -------------------------------------------------------------------------- */
function initKernelOomDemo(): void {
  const btn = document.getElementById('oomRelieveBtn') as HTMLButtonElement | null;
  const bar3 = document.getElementById('memBar3');
  const bar4 = document.getElementById('memBar4');
  const val3 = document.getElementById('memVal3');
  const val4 = document.getElementById('memVal4');
  const note = document.getElementById('oomStatusNote');

  let relieved = false;
  btn?.addEventListener('click', () => {
    relieved = !relieved;
    if (relieved) {
      if (bar3) bar3.style.width = '4%';
      if (bar4) bar4.style.width = '2%';
      if (val3) val3.textContent = '0.9 GB';
      if (val4) val4.textContent = '0.4 GB';
      if (note) {
        note.textContent =
          '安全减压完成：已释放 5.1 GB 闲置缓存（当前 18.1 / 24.0 GB），L1 活跃 Claude Code / Codex 会话零中断。';
      }
      btn.textContent = '重置内存压力演示';
    } else {
      if (bar3) bar3.style.width = '18%';
      if (bar4) bar4.style.width = '9%';
      if (val3) val3.textContent = '4.3 GB';
      if (val4) val4.textContent = '2.1 GB';
      if (note) {
        note.textContent =
          '当前占用：23.2 / 24.0 GB（压力预警）· 点击安全减压仅回收 L3/L4 闲置缓存，绝不终止活跃 Agent。';
      }
      btn.textContent = '执行一键安全减压';
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 5. MODULE 3: 6-TIER HARDWARE BENCHMARKS TABLE                              */
/* -------------------------------------------------------------------------- */
interface HwBenchRow {
  hw: string;
  platform: 'mac' | 'nvidia';
  model: string;
  speed: number;
  score: number;
  equiv: string;
}

const HW_BENCHMARKS: HwBenchRow[] = [
  { hw: 'Mac 16 GB', platform: 'mac', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: 31.5, equiv: '≈ Gemini 2.5 Pro' },
  { hw: 'Mac 24 GB', platform: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: 53.4, equiv: '≈ Claude Sonnet 4.6' },
  { hw: 'Mac 32 GB', platform: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: 54.2, equiv: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 8 GB + 32 GB', platform: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 12 GB + 32 GB', platform: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 24 GB + 64 GB', platform: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: 58.8, equiv: '≈ Claude Opus 4.6' },
];

function initBenchmarksDemo(): void {
  const tbody = document.getElementById('benchTableBody');
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.hc-filter-btn'));

  const renderRows = (filter: string) => {
    if (!tbody) return;
    const rows = filter === 'all' ? HW_BENCHMARKS : HW_BENCHMARKS.filter((r) => r.platform === filter);
    tbody.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, Math.round((r.speed / 130) * 100));
        return `
          <tr>
            <td class="hc-hw-name">${r.hw}</td>
            <td>${r.model}</td>
            <td>
              <div class="hc-speed-cell">
                <span class="hc-speed-num">${r.speed} tok/s</span>
                <div class="hc-mini-bar"><div class="hc-mini-fill" style="width:${pct}%"></div></div>
              </div>
            </td>
            <td><strong>${r.score.toFixed(1)}</strong></td>
            <td><span class="hc-tier-equiv">${r.equiv}</span></td>
          </tr>
        `;
      })
      .join('');
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.hwFilter || 'all';
      filterBtns.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      renderRows(f);
    });
  });

  renderRows('all');
}

/* -------------------------------------------------------------------------- */
/* 6. MODULE 4: INSTALL COMMANDER + ED25519 DRY_RUN + SHA-256 APPROVAL CARD   */
/* -------------------------------------------------------------------------- */
const INSTALL_TARGETS: Record<string, { label: string; cmd: string }> = {
  macos: {
    label: 'macOS Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 · 保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    label: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 内置 PowerShell & Git Bash，无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    label: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo · 强制 SHA-256',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    label: 'Android (.apk) + iOS TestFlight · 局域网端到端配对本机 LingerX',
    cmd: 'https://lingerx.oldwinter.top/mobile  # Android .apk & iOS TestFlight',
  },
};

function initInstallAndApproval(): void {
  const osTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.hc-os-tab'));
  const labelEl = document.getElementById('installArtifactLabel');
  const cmdEl = document.getElementById('installCmdText');
  const copyBtn = document.getElementById('copyInstallBtn');
  const dryRunBtn = document.getElementById('runDryRunBtn') as HTMLButtonElement | null;
  const dryRunLog = document.getElementById('dryRunLog');

  let currentCmd = INSTALL_TARGETS.macos.cmd;

  osTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const os = tab.dataset.os || 'macos';
      const data = INSTALL_TARGETS[os] || INSTALL_TARGETS.macos;
      currentCmd = data.cmd;
      osTabs.forEach((t) => {
        t.classList.toggle('is-active', t === tab);
        t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
      });
      if (labelEl) labelEl.textContent = data.label;
      if (cmdEl) cmdEl.textContent = data.cmd;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(currentCmd);
    } catch {
      // Fallback when clipboard permission is unavailable
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1600);
  });

  // LINGERX_DRY_RUN=1 Ed25519 Fail-Closed Simulator
  let dryRunTimer: number | null = null;
  dryRunBtn?.addEventListener('click', () => {
    if (!dryRunLog) return;
    if (dryRunTimer) window.clearTimeout(dryRunTimer);

    const steps = [
      { cls: 'hc-log-dim', text: '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh' },
      { cls: '', text: '[1/5] 连接 Cloudflare Worker 边缘分发节点（Fail-Closed 模式）...' },
      { cls: 'hc-log-accent', text: '[2/5] 核对固定 Ed25519 公钥指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: 'hc-log-ok', text: '[3/5] Ed25519 签名验证通过 (VALID · 0 字节偏差)' },
      { cls: 'hc-log-ok', text: '[4/5] SHA-256 安装包摘要校验通过 · 确认保留现有 ~/.lingerx 配置' },
      { cls: 'hc-log-ok', text: '[5/5] DRY_RUN 预检完成：零磁盘写入，随时可正式执行安装。' },
    ];

    dryRunLog.innerHTML = '';
    if (prefersReduced()) {
      steps.forEach((s) => {
        const div = document.createElement('div');
        div.className = `hc-log-line ${s.cls}`;
        div.textContent = s.text;
        dryRunLog.appendChild(div);
      });
      return;
    }

    let i = 0;
    const pushNext = () => {
      if (i >= steps.length) return;
      const div = document.createElement('div');
      div.className = `hc-log-line ${steps[i].cls}`;
      div.textContent = steps[i].text;
      dryRunLog.appendChild(div);
      i++;
      if (i < steps.length) {
        dryRunTimer = window.setTimeout(pushNext, 260);
      }
    };
    pushNext();
  });

  // SHA-256 Payload Hash-Lock Approval Card
  const card = document.getElementById('approvalCard');
  const badge = document.getElementById('approvalStatusBadge');
  const payloadEl = document.getElementById('approvalPayloadText');
  const liveHashEl = document.getElementById('liveHashVal');
  const feedbackEl = document.getElementById('approvalFeedback');
  const approveBtn = document.getElementById('approvePayloadBtn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('tamperPayloadBtn');
  const resetBtn = document.getElementById('resetPayloadBtn');

  const LOCKED_PAYLOAD = '{"env":"staging","replicas":2,"dry_run":false}';
  const TAMPERED_PAYLOAD = '{"env":"staging","replicas":3,"dry_run":false}';
  const LOCKED_HASH = '9f84c2e1b7a04d39f5182c6e11a8b4d0e7c3a9f2d4b6e108a3c5f7d9e2b4a106';
  const TAMPERED_HASH = '4e19b7a2c8d30f61a9e42b17c5d8f0e3a2b91c4d7e6f8a0b2c3d5e7f9a1b4c82';

  let tampered = false;

  const setApprovalState = (mode: 'pending' | 'approved' | 'tampered') => {
    card?.classList.remove('is-approved', 'is-tampered');
    if (mode === 'pending') {
      tampered = false;
      if (badge) badge.textContent = '待人工批准';
      if (payloadEl) payloadEl.textContent = LOCKED_PAYLOAD;
      if (liveHashEl) liveHashEl.textContent = LOCKED_HASH;
      if (feedbackEl) feedbackEl.textContent = '哈希锁匹配 · 载荷完整性已固定，等待操作员确认。';
      if (approveBtn) approveBtn.disabled = false;
    } else if (mode === 'approved') {
      card?.classList.add('is-approved');
      if (badge) badge.textContent = '已验签放行 ✓';
      if (feedbackEl) feedbackEl.textContent = 'SHA-256 哈希锁核验一致 · 外发请求已原子放行并写入本地审计日志。';
    } else {
      tampered = true;
      card?.classList.add('is-tampered');
      if (badge) badge.textContent = '1-BYTE 篡改熔断';
      if (payloadEl) payloadEl.textContent = TAMPERED_PAYLOAD;
      if (liveHashEl) liveHashEl.textContent = TAMPERED_HASH;
      if (feedbackEl) {
        feedbackEl.textContent =
          'FAIL-CLOSED 熔断触发：检测到 replicas 字段 1 字节变动（2 → 3），SHA-256 不匹配，审批通道已硬锁拒绝外发。';
      }
      if (approveBtn) approveBtn.disabled = true;
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (!tampered) setApprovalState('approved');
  });
  tamperBtn?.addEventListener('click', () => setApprovalState('tampered'));
  resetBtn?.addEventListener('click', () => setApprovalState('pending'));
}

/* -------------------------------------------------------------------------- */
/* 7. NAVIGATION + GSAP SCROLL CHOREOGRAPHY (NEVER STUCK AT OPACITY: 0)       */
/* -------------------------------------------------------------------------- */
function initNavigation(): void {
  const toggle = document.getElementById('mobileMenuToggle');
  const drawer = document.getElementById('mobileDrawer');

  toggle?.addEventListener('click', () => {
    const open = drawer?.classList.toggle('is-open') ?? false;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  drawer?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      drawer.classList.remove('is-open');
      toggle?.setAttribute('aria-expanded', 'false');
    });
  });

  const sections = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'));
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.hc-nav-link'));
  if (sections.length && navLinks.length) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`);
            });
          }
        }
      },
      { rootMargin: '-28% 0px -58% 0px' },
    );
    sections.forEach((s) => io.observe(s));
  }
}

function initChoreography(): void {
  if (prefersReduced()) return;

  // Hero elements start fully visible (opacity 1), only crisp y-settle
  gsap.from('.hc-hero-copy > *', {
    y: 16,
    duration: 0.65,
    stagger: 0.06,
    ease: 'power3.out',
    clearProps: 'transform',
  });

  // Counter sweep for Hero KPIs
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count || '0');
    const dec = Number(el.dataset.decimals || '0');
    const suffix = el.dataset.suffix || '';
    const state = { v: target * 0.45 };
    gsap.to(state, {
      v: target,
      duration: 0.9,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = `${state.v.toFixed(dec)}${suffix}`;
      },
      onComplete: () => {
        el.textContent = `${target.toFixed(dec)}${suffix}`;
      },
    });
  });

  // Scroll-triggered subtle card lifts (never hides section at opacity 0)
  gsap.utils.toArray<HTMLElement>('.hc-product-card, .hc-feature-card, .hc-chart-card').forEach((card) => {
    gsap.from(card, {
      y: 22,
      duration: 0.55,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: card,
        start: 'top 90%',
        once: true,
      },
    });
  });

  // Animate benchmark horizontal bars on scroll
  gsap.utils.toArray<HTMLElement>('[data-bar-width]').forEach((bar) => {
    const w = bar.dataset.barWidth || '50';
    gsap.fromTo(
      bar,
      { width: '8%' },
      {
        width: `${w}%`,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: bar,
          start: 'top 92%',
          once: true,
        },
      },
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initHeroCubeCanvas();
  initPolyStrataDemo();
  initAirlockDemo();
  initKernelOomDemo();
  initBenchmarksDemo();
  initInstallAndApproval();
  initChoreography();
});

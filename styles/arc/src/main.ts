import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. HERO CALLIGRAPHY SIGNATURE FIELD (Canvas 2D — Arc Farewell Band)
   ========================================================================== */
function initSignatureHero(): void {
  const canvas = document.getElementById('arc-sig-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  interface StrokeGlyph {
    x: number;
    y: number;
    scale: number;
    rot: number;
    phase: number;
    speed: number;
    alpha: number;
    pts: Array<[number, number]>;
  }

  const templates: Array<Array<[number, number]>> = [
    [[0, 24], [10, 4], [18, 22], [14, 14], [28, 12], [36, 20], [46, 6], [52, 22], [66, 14], [78, 18], [94, 12]],
    [[0, 18], [12, 2], [6, 26], [24, 16], [34, 8], [42, 22], [54, 14], [64, 4], [70, 20], [88, 15]],
    [[0, 22], [16, 8], [22, 24], [34, 4], [44, 18], [56, 10], [64, 22], [78, 8], [92, 16]],
    [[0, 14], [8, 26], [20, 6], [28, 20], [40, 12], [50, 4], [58, 24], [74, 14], [88, 18], [100, 10]],
  ];

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let glyphs: StrokeGlyph[] = [];
  let pointerX = -999;
  let pointerY = -999;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(320, rect.width);
    height = Math.max(400, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cols = Math.max(4, Math.floor(width / 190));
    const rows = Math.max(3, Math.floor(height / 145));
    glyphs = [];
    let seed = 17;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = (c + 0.5) * (width / cols) + (rand() - 0.5) * 70;
        const cy = (r + 0.5) * (height / rows) + (rand() - 0.5) * 48;
        // Keep central headline region calmer
        const distCenter = Math.hypot((cx - width / 2) / (width * 0.42), (cy - height * 0.46) / (height * 0.45));
        const baseAlpha = distCenter < 0.72 ? 0.055 : 0.14 + rand() * 0.08;
        glyphs.push({
          x: cx,
          y: cy,
          scale: 0.78 + rand() * 0.52,
          rot: (rand() - 0.5) * 0.34,
          phase: rand() * Math.PI * 2,
          speed: 0.28 + rand() * 0.35,
          alpha: baseAlpha,
          pts: templates[(r * cols + c) % templates.length],
        });
      }
    }
  };

  resize();
  window.addEventListener('resize', resize);
  const heroEl = document.getElementById('hero');
  heroEl?.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    pointerX = e.clientX - rect.left;
    pointerY = e.clientY - rect.top;
  });
  heroEl?.addEventListener('pointerleave', () => {
    pointerX = -999;
    pointerY = -999;
  });

  const draw = (t: number) => {
    ctx.clearRect(0, 0, width, height);
    const sec = t * 0.001;

    for (const g of glyphs) {
      const distPtr = Math.hypot(g.x - pointerX, g.y - pointerY);
      const lift = distPtr < 180 ? (1 - distPtr / 180) * 0.24 : 0;
      const progress = prefersReducedMotion ? 1 : 0.55 + 0.45 * Math.sin(sec * g.speed + g.phase);
      const count = Math.max(2, Math.floor(g.pts.length * (0.45 + 0.55 * progress)));

      ctx.save();
      ctx.translate(g.x, g.y + (prefersReducedMotion ? 0 : Math.sin(sec * 0.45 + g.phase) * 3));
      ctx.rotate(g.rot);
      ctx.scale(g.scale, g.scale);
      ctx.beginPath();
      ctx.moveTo(g.pts[0][0] - 40, g.pts[0][1] - 8);
      for (let i = 1; i < count; i++) {
        const prev = g.pts[i - 1];
        const curr = g.pts[i];
        const mx = (prev[0] + curr[0]) / 2 - 40;
        const my = (prev[1] + curr[1]) / 2 - 8;
        ctx.quadraticCurveTo(prev[0] - 40, prev[1] - 8, mx, my);
      }
      ctx.strokeStyle = `rgba(255, 255, 255, ${(g.alpha + lift).toFixed(3)})`;
      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(draw);
    }
  };

  draw(0);
}

/* ==========================================================================
   2. HERO EXPANDABLE ANNOUNCEMENT LETTER
   ========================================================================== */
function initLetterToggle(): void {
  const btn = document.getElementById('toggle-letter-btn') as HTMLButtonElement | null;
  const letter = document.getElementById('announcement-letter');
  if (!btn || !letter) return;

  btn.addEventListener('click', () => {
    const isOpen = btn.getAttribute('aria-expanded') === 'true';
    const next = !isOpen;
    btn.setAttribute('aria-expanded', String(next));
    const labelEl = btn.querySelector('.btn-label');
    if (labelEl) labelEl.textContent = next ? '收起 v0.13.0 架构信' : '展开 v0.13.0 架构信';

    if (next) {
      letter.hidden = false;
      if (!prefersReducedMotion) {
        gsap.fromTo(letter, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out' });
      }
    } else {
      letter.hidden = true;
    }
  });
}

/* ==========================================================================
   3. STICKY FROSTED PILL TAB SWITCHER & TIMELINE INTERACTION
   ========================================================================== */
function initStickyNav(): void {
  const track = document.getElementById('feature-nav-track');
  const pill = document.getElementById('nav-active-pill') as HTMLElement | null;
  if (!track || !pill) return;

  const tabs = Array.from(track.querySelectorAll<HTMLButtonElement>('.button-segment'));
  const movePill = (tab: HTMLButtonElement) => {
    pill.style.width = `${tab.offsetWidth}px`;
    pill.style.transform = `translateX(${tab.offsetLeft - 4}px)`;
  };

  const setActive = (tab: HTMLButtonElement) => {
    tabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    movePill(tab);
  };

  const initial = tabs.find((t) => t.classList.contains('is-active')) || tabs[0];
  if (initial) {
    requestAnimationFrame(() => movePill(initial));
  }
  window.addEventListener('resize', () => {
    const active = tabs.find((t) => t.classList.contains('is-active')) || tabs[0];
    if (active) movePill(active);
  });

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      setActive(tab);
      const targetSel = tab.dataset.target;
      if (targetSel) {
        const el = document.querySelector(targetSel);
        el?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  const navWrap = document.getElementById('sticky-nav-wrap');
  const onScroll = () => {
    if (navWrap) {
      const rect = navWrap.getBoundingClientRect();
      track.classList.toggle('is-stuck', rect.top <= 18);
    }
    const mid = window.scrollY + window.innerHeight * 0.34;
    let activeTab = tabs[0];
    for (const tab of tabs) {
      const sel = tab.dataset.target;
      if (!sel) continue;
      const sec = document.querySelector<HTMLElement>(sel);
      if (sec && sec.offsetTop <= mid) {
        activeTab = tab;
      }
    }
    if (activeTab && !activeTab.classList.contains('is-active')) {
      setActive(activeTab);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
}

function initTimeline(): void {
  const entries = Array.from(document.querySelectorAll<HTMLElement>('.timeline-entry'));
  entries.forEach((entry) => {
    const trigger = entry.querySelector<HTMLButtonElement>('.timeline-trigger');
    trigger?.addEventListener('click', () => {
      entries.forEach((e) => {
        const active = e === entry;
        e.classList.toggle('is-active', active);
        e.querySelector('.timeline-trigger')?.setAttribute('aria-expanded', String(active));
      });
    });
  });
}

/* ==========================================================================
   4. MODULE 1: POLYSTRATA MOE + BASINKV REAL-TIME ROUTER
   ========================================================================== */
interface PolyTier {
  id: string;
  eyebrow: string;
  winTitle: string;
  ctx: string;
  speedBase: number;
  speedDflash?: number;
  summary: string;
  hw: string;
  model: string;
  range: string;
  rangeDflash?: string;
  topology: string;
  hot: number;
  warm: number;
  cold: number;
  vramFill: number;
}

const POLY_TIERS: Record<string, PolyTier> = {
  'tier-8g': {
    id: 'tier-8g',
    eyebrow: 'CONSUMER 8 GB VRAM · BASINKV 128K',
    winTitle: 'PolyStrata Router · Qwen4-35B-A3B',
    ctx: '128K BasinKV',
    speedBase: 88.4,
    summary: 'Qwen4-35B-A3B 在消费级 8 GB 显存下以 BasinKV 稀疏长上下文卸载稳跑 128K，实测速度飙至 82–94 tok/s。',
    hw: 'NVIDIA 消费级 8 GB VRAM',
    model: 'Qwen4-35B-A3B',
    range: '82–94 tok/s @ 128K',
    topology: 'Hot VRAM 72% · Warm RAM 24% · Cold NVMe 4%',
    hot: 72,
    warm: 24,
    cold: 4,
    vramFill: 0.74,
  },
  'tier-12g': {
    id: 'tier-12g',
    eyebrow: '12 GB VRAM + 64 GB RAM · 125B CLAUDE-CLASS',
    winTitle: 'PolyStrata Router · Qwen3.8-Flash-Next 125B',
    ctx: '125B MoE',
    speedBase: 45.5,
    summary: 'RTX 3060 12 GB + 64 GB RAM 协同调度 125B Claude 级模型：热专家驻留 VRAM、温专家驻留 RAM、冷专家零阻塞调入 NVMe，实测 45.5 tok/s。',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B)',
    range: '45.5 tok/s（Claude 级本地推理）',
    topology: 'Hot VRAM 46% · Warm RAM 44% · Cold NVMe 10%',
    hot: 46,
    warm: 44,
    cold: 10,
    vramFill: 0.88,
  },
  'tier-24g': {
    id: 'tier-24g',
    eyebrow: 'RTX 4090 D 24 GB · 256K + DFLASH2',
    winTitle: 'PolyStrata Router · RTX 4090 D 24 GB',
    ctx: '256K BasinKV',
    speedBase: 168.0,
    speedDflash: 399.0,
    summary: 'RTX 4090 D 24 GB 稳跑 256K 超长上下文达 131–191 tok/s；开启 DFlash2 投机解码后瞬时峰值冲至 399 tok/s。',
    hw: 'NVIDIA RTX 4090 D 24 GB',
    model: 'Qwen4-35B-A3B / Qwen3.8-Flash-Next',
    range: '131–191 tok/s @ 256K',
    rangeDflash: '峰值 399 tok/s（开启 DFlash2 投机解码）',
    topology: 'Hot VRAM 86% · Warm RAM 12% · Cold NVMe 2%',
    hot: 86,
    warm: 12,
    cold: 2,
    vramFill: 0.81,
  },
  'tier-m5': {
    id: 'tier-m5',
    eyebrow: 'APPLE M5 ULTRA · UNIFIED MEMORY 256K',
    winTitle: 'PolyStrata Router · Apple M5 Ultra',
    ctx: '256K Unified',
    speedBase: 105.0,
    summary: 'Apple M5 Ultra 统一内存架构免去 PCIe 搬运开销，配合 BasinKV 在 256K 长上下文下持续稳定输出 105 tok/s。',
    hw: 'Apple M5 Ultra (Unified Memory)',
    model: 'Qwen4-35B-A3B / 旗舰长上下文',
    range: '稳定 105 tok/s @ 256K',
    topology: 'Unified Hot 92% · BasinKV Sparse 8% · NVMe 0%',
    hot: 92,
    warm: 8,
    cold: 0,
    vramFill: 0.62,
  },
};

function initPolyStrata(): void {
  const tierBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-tier]'));
  const dflashWrap = document.getElementById('dflash-wrap');
  const dflashBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-dflash]'));
  const canvas = document.getElementById('poly-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') || null;

  let activeTierKey = 'tier-8g';
  let dflashOn = false;
  const speedObj = { val: POLY_TIERS['tier-8g'].speedBase };

  const elEyebrow = document.getElementById('poly-eyebrow');
  const elWinTitle = document.getElementById('poly-win-title');
  const elWinCtx = document.getElementById('poly-win-ctx');
  const elSpeed = document.getElementById('poly-speed-num');
  const elSummary = document.getElementById('poly-summary');
  const elHw = document.getElementById('poly-hw');
  const elModel = document.getElementById('poly-model');
  const elRange = document.getElementById('poly-range');
  const elTopology = document.getElementById('poly-topology');
  const elHot = document.getElementById('poly-hot-pct');
  const elWarm = document.getElementById('poly-warm-pct');
  const elCold = document.getElementById('poly-cold-pct');

  const applyTier = () => {
    const t = POLY_TIERS[activeTierKey];
    const targetSpeed = activeTierKey === 'tier-24g' && dflashOn && t.speedDflash ? t.speedDflash : t.speedBase;

    if (dflashWrap) dflashWrap.hidden = activeTierKey !== 'tier-24g';
    if (elEyebrow) elEyebrow.textContent = t.eyebrow;
    if (elWinTitle) elWinTitle.textContent = t.winTitle;
    if (elWinCtx) elWinCtx.textContent = activeTierKey === 'tier-24g' && dflashOn ? 'DFlash2 · 399' : t.ctx;
    if (elSummary) elSummary.textContent = t.summary;
    if (elHw) elHw.textContent = t.hw;
    if (elModel) elModel.textContent = t.model;
    if (elRange) elRange.textContent = activeTierKey === 'tier-24g' && dflashOn && t.rangeDflash ? t.rangeDflash : t.range;
    if (elTopology) elTopology.textContent = t.topology;
    if (elHot) elHot.textContent = `${t.hot}%`;
    if (elWarm) elWarm.textContent = `${t.warm}%`;
    if (elCold) elCold.textContent = `${t.cold}%`;

    if (prefersReducedMotion) {
      speedObj.val = targetSpeed;
      if (elSpeed) elSpeed.textContent = targetSpeed.toFixed(1);
    } else {
      gsap.to(speedObj, {
        val: targetSpeed,
        duration: 0.65,
        ease: 'power2.out',
        onUpdate: () => {
          if (elSpeed) elSpeed.textContent = speedObj.val.toFixed(1);
        },
      });
    }
  };

  tierBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTierKey = btn.dataset.tier || 'tier-8g';
      if (activeTierKey !== 'tier-24g') dflashOn = false;
      tierBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      dflashBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.dflash === (dflashOn ? 'on' : 'off')));
      applyTier();
    });
  });

  dflashBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      dflashOn = btn.dataset.dflash === 'on';
      dflashBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      applyTier();
    });
  });

  applyTier();

  // Live Monochrome Canvas 2D Router + BasinKV Curve inside Media Frame
  if (!canvas || !ctx) return;

  const drawRouter = (time: number) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width));
    const h = Math.max(200, Math.round(rect.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const t = POLY_TIERS[activeTierKey];
    const sec = time * 0.001;
    const speedFactor = activeTierKey === 'tier-24g' && dflashOn ? 2.4 : 1.0;

    // Subtle hairline grid
    ctx.strokeStyle = '#efefef';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // 3 Tier Nodes (Left: Input Prompt -> Center: MoE Experts -> Right: Token Stream)
    const tiers = [
      { label: 'HOT · VRAM', pct: t.hot, y: h * 0.23 },
      { label: 'WARM · RAM', pct: t.warm, y: h * 0.50 },
      { label: 'COLD · NVME', pct: t.cold, y: h * 0.77 },
    ];

    const leftX = 36;
    const midX = w * 0.44;
    const rightX = w - 42;

    // Draw Bezier routing channels & animated monochrome packets
    tiers.forEach((tr, idx) => {
      const weight = Math.max(0.15, tr.pct / 100);
      ctx.beginPath();
      ctx.moveTo(leftX, h * 0.5);
      ctx.bezierCurveTo(leftX + 55, h * 0.5, midX - 55, tr.y, midX, tr.y);
      ctx.strokeStyle = idx === 0 ? 'rgba(11,11,11,0.75)' : 'rgba(11,11,11,0.22)';
      ctx.lineWidth = 1 + weight * 1.8;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(midX + 92, tr.y);
      ctx.bezierCurveTo(midX + 135, tr.y, rightX - 45, h * 0.42, rightX, h * 0.42);
      ctx.strokeStyle = idx === 0 ? 'rgba(11,11,11,0.75)' : 'rgba(11,11,11,0.2)';
      ctx.lineWidth = 1 + weight * 1.5;
      ctx.stroke();

      // Animated token dots along active paths
      if (tr.pct > 0) {
        const dots = idx === 0 ? 3 : 2;
        for (let d = 0; d < dots; d++) {
          const p = prefersReducedMotion ? 0.5 : (sec * (0.45 + idx * 0.08) * speedFactor + d / dots) % 1;
          const bx = (1 - p) * (1 - p) * (1 - p) * leftX + 3 * (1 - p) * (1 - p) * p * (leftX + 55) + 3 * (1 - p) * p * p * (midX - 55) + p * p * p * midX;
          const by = (1 - p) * (1 - p) * (1 - p) * (h * 0.5) + 3 * (1 - p) * (1 - p) * p * (h * 0.5) + 3 * (1 - p) * p * p * tr.y + p * p * p * tr.y;
          ctx.beginPath();
          ctx.arc(bx, by, idx === 0 ? 3.4 : 2.5, 0, Math.PI * 2);
          ctx.fillStyle = idx === 0 ? '#0b0b0b' : '#7f7f7f';
          ctx.fill();
        }
      }

      // Expert tier pill box
      ctx.fillStyle = idx === 0 ? '#0b0b0b' : '#f4f4f4';
      ctx.beginPath();
      ctx.roundRect(midX, tr.y - 16, 92, 32, 16);
      ctx.fill();
      if (idx > 0) {
        ctx.strokeStyle = '#e3e3e3';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.fillStyle = idx === 0 ? '#ffffff' : '#262626';
      ctx.font = '500 10px "DM Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tr.label, midX + 46, tr.y);
    });

    // Left Router Gate Node
    ctx.beginPath();
    ctx.arc(leftX, h * 0.5, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#0b0b0b';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '500 9px "DM Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('G', leftX, h * 0.5 + 0.5);

    // BasinKV Sparse Curve (Bottom band)
    const curveTop = h - 42;
    ctx.strokeStyle = '#d2d2d2';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(20, curveTop + 20);
    ctx.lineTo(w - 20, curveTop + 20);
    ctx.stroke();

    ctx.beginPath();
    for (let x = 20; x <= w - 20; x += 6) {
      const norm = (x - 20) / (w - 40);
      // U-shaped BasinKV sink + recent attention preservation
      const sink = Math.exp(-norm * 8) * 18;
      const recent = Math.exp(-(1 - norm) * 8) * 20;
      const ripple = prefersReducedMotion ? 0 : Math.sin(norm * 14 - sec * 2.2) * 1.6;
      const y = curveTop + 18 - (sink + recent + 2.5 + ripple) * t.vramFill;
      if (x === 20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#0b0b0b';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#999999';
    ctx.font = '400 10px "DM Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('BASINKV SPARSE ATTENTION CURVE (128K–256K)', 20, h - 8);

    if (!prefersReducedMotion) {
      requestAnimationFrame(drawRouter);
    }
  };

  drawRouter(0);
}

/* ==========================================================================
   5. MODULE 2: PRIVACY AIRLOCK + AIR-GAP 0 B HARD LOCK
   ========================================================================== */
interface AirlockScene {
  rawHtml: string;
  maskedHtml: string;
  restoredHtml: string;
  bytes: string;
}

const AIRLOCK_SCENES: Record<string, AirlockScene> = {
  apikey: {
    rawHtml: '请用密钥 <mark>sk-live-9948a7f1c30e8b2d</mark> 检查支付网关健康状态。',
    maskedHtml: '请用密钥 <mark>[LINGER_KEY_01]</mark> 检查支付网关健康状态。',
    restoredHtml: '检查完成：密钥 <mark>sk-live-9948a7f1c30e8b2d</mark> 对应网关返回 200 OK（9 ms）。',
    bytes: '142 B',
  },
  intranet: {
    rawHtml: '排查内网数据库节点 <mark>10.24.8.19</mark> 凌晨慢查询日志并生成索引建议。',
    maskedHtml: '排查内网数据库节点 <mark>[INTRANET_HOST_02]</mark> 凌晨慢查询日志并生成索引建议。',
    restoredHtml: '已定位 <mark>10.24.8.19</mark> 上 orders 表全表扫描，建议新增复合索引。',
    bytes: '168 B',
  },
  codename: {
    rawHtml: '汇总机密项目 <mark>Project Helios-Q4</mark> 硬件 BOM 成本并对比报价单。',
    maskedHtml: '汇总机密项目 <mark>[CODENAME_03]</mark> 硬件 BOM 成本并对比报价单。',
    restoredHtml: '<mark>Project Helios-Q4</mark> 单机 BOM 较上版下降 11.4%，已写入本地 Memory Wiki。',
    bytes: '154 B',
  },
};

function initAirlock(): void {
  const sceneBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-scene]'));
  const airgapBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-airgap]'));
  const canvas = document.getElementById('airlock-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') || null;

  let activeScene = 'apikey';
  let airgapOn = false;

  const elRaw = document.getElementById('airlock-raw');
  const elMasked = document.getElementById('airlock-masked');
  const elRestored = document.getElementById('airlock-restored');
  const elWireLbl = document.getElementById('airlock-wire-label');
  const elPill = document.getElementById('airlock-outbound-pill');
  const elEyebrow = document.getElementById('airlock-mode-eyebrow');
  const elTitle = document.getElementById('airlock-title');
  const elDesc = document.getElementById('airlock-desc');
  const elWinBadge = document.getElementById('airlock-win-badge');
  const elBytes = document.getElementById('airlock-bytes-readout');
  const elProcCore = document.querySelector<HTMLElement>('[data-proc="core"]');

  const renderState = () => {
    const s = AIRLOCK_SCENES[activeScene];
    if (elRaw) elRaw.innerHTML = s.rawHtml;
    if (elRestored) elRestored.innerHTML = s.restoredHtml;

    if (airgapOn) {
      if (elWireLbl) elWireLbl.textContent = '02 · OUTBOUND BLOCKED（AIR-GAP 0 B 硬锁已切断公网）';
      if (elMasked) elMasked.innerHTML = '<mark>AIR-GAP HARD LOCK · 0 B SENT</mark> 已拦截所有公网出站，改由本机 PolyStrata 闭环推理。';
      if (elPill) {
        elPill.textContent = 'AIR-GAP 硬锁 · 公网出站 0 B';
        elPill.classList.add('is-airgap');
      }
      if (elEyebrow) elEyebrow.textContent = 'AIR-GAP 0 B · 4 PROCESSES LOCKED OFFLINE';
      if (elTitle) elTitle.textContent = 'Air-Gap 0 B 四进程纯本地硬锁生效';
      if (elDesc) elDesc.textContent = '所有公网 Socket 已被内核级阻断归零 0 B。linger-core、polystrata-d、basinkv-d、herdr-core 全部在 127.0.0.1 离线闭环运行。';
      if (elWinBadge) {
        elWinBadge.textContent = 'AIR-GAP 0 B';
        elWinBadge.classList.add('is-locked');
      }
      if (elBytes) elBytes.textContent = '0 B';
      if (elProcCore) elProcCore.textContent = '离线硬锁 · 0 B';
    } else {
      if (elWireLbl) elWireLbl.textContent = '02 · OUTBOUND PAYLOAD（发往云端模型）';
      if (elMasked) elMasked.innerHTML = s.maskedHtml;
      if (elPill) {
        elPill.textContent = `公网出站 · 脱敏占位 ${s.bytes}`;
        elPill.classList.remove('is-airgap');
      }
      if (elEyebrow) elEyebrow.textContent = 'VOLATILE RAM SCRUBBER · ZERO DISK WRITE';
      if (elTitle) elTitle.textContent = '易失内存双向脱敏与 SSE 原位还原';
      if (elDesc) elDesc.textContent = '所有密钥、内网 IP 与项目代号仅在易失 RAM 映射表中短暂存在，原词永不离机不落盘；云端仅见匿名占位符，SSE 返回流毫秒级还原。';
      if (elWinBadge) {
        elWinBadge.textContent = 'RAM ONLY';
        elWinBadge.classList.remove('is-locked');
      }
      if (elBytes) elBytes.textContent = s.bytes;
      if (elProcCore) elProcCore.textContent = 'Airlock 脱敏中';
    }
  };

  sceneBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeScene = btn.dataset.scene || 'apikey';
      sceneBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderState();
    });
  });

  airgapBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      airgapOn = btn.dataset.airgap === 'on';
      airgapBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      renderState();
    });
  });

  renderState();

  if (!canvas || !ctx) return;

  const drawAirlock = (time: number) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width));
    const h = Math.max(200, Math.round(rect.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const sec = time * 0.001;
    const yMid = h * 0.46;
    const xLocal = w * 0.17;
    const xGate = w * 0.50;
    const xCloud = w * 0.84;

    // Local RAM Box
    ctx.fillStyle = '#f7f7f7';
    ctx.strokeStyle = '#d2d2d2';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(xLocal - 52, yMid - 42, 104, 84, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0b0b0b';
    ctx.font = '500 11px "DM Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('LOCAL RAM', xLocal, yMid - 8);
    ctx.fillStyle = '#7f7f7f';
    ctx.font = '400 10px "Inter", sans-serif';
    ctx.fillText('易失内存明文', xLocal, yMid + 14);

    // Center Airlock Gate
    ctx.fillStyle = '#0b0b0b';
    ctx.beginPath();
    ctx.roundRect(xGate - 48, yMid - 50, 96, 100, 18);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '500 11px "DM Mono", monospace';
    ctx.fillText('AIRLOCK', xGate, yMid - 12);
    ctx.fillStyle = '#919191';
    ctx.font = '400 10px "DM Mono", monospace';
    ctx.fillText(airgapOn ? 'HARD LOCK' : 'SCRUB/SSE', xGate, yMid + 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(airgapOn ? '0 B' : 'RAM MAP', xGate, yMid + 28);

    // Right Cloud Endpoint
    ctx.fillStyle = airgapOn ? '#fafafa' : '#f7f7f7';
    ctx.strokeStyle = airgapOn ? '#e3e3e3' : '#d2d2d2';
    ctx.setLineDash(airgapOn ? [4, 4] : []);
    ctx.beginPath();
    ctx.roundRect(xCloud - 50, yMid - 42, 100, 84, 14);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = airgapOn ? '#999999' : '#0b0b0b';
    ctx.font = '500 11px "DM Mono", monospace';
    ctx.fillText('CLOUD API', xCloud, yMid - 8);
    ctx.fillStyle = '#999999';
    ctx.font = '400 10px "Inter", sans-serif';
    ctx.fillText(airgapOn ? '公网已切断' : '仅见占位符', xCloud, yMid + 14);

    // Left tunnel (Local <-> Airlock) always active
    ctx.strokeStyle = '#0b0b0b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(xLocal + 52, yMid - 10);
    ctx.lineTo(xGate - 48, yMid - 10);
    ctx.moveTo(xGate - 48, yMid + 10);
    ctx.lineTo(xLocal + 52, yMid + 10);
    ctx.stroke();

    // Right tunnel (Airlock <-> Cloud)
    if (airgapOn) {
      // Severed mechanical barrier
      const cutX = (xGate + 48 + xCloud - 50) / 2;
      ctx.strokeStyle = '#d2d2d2';
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.moveTo(xGate + 48, yMid);
      ctx.lineTo(xCloud - 50, yMid);
      ctx.stroke();
      ctx.setLineDash([]);

      // Monochrome X block mark
      ctx.strokeStyle = '#0b0b0b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cutX - 9, yMid - 9);
      ctx.lineTo(cutX + 9, yMid + 9);
      ctx.moveTo(cutX + 9, yMid - 9);
      ctx.lineTo(cutX - 9, yMid + 9);
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#7f7f7f';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(xGate + 48, yMid - 10);
      ctx.lineTo(xCloud - 50, yMid - 10);
      ctx.moveTo(xCloud - 50, yMid + 10);
      ctx.lineTo(xGate + 48, yMid + 10);
      ctx.stroke();

      // Animated outbound masked pulse + inbound SSE restore pulse
      const p1 = prefersReducedMotion ? 0.5 : (sec * 0.55) % 1;
      const p2 = prefersReducedMotion ? 0.5 : (sec * 0.55 + 0.5) % 1;
      const outX = xGate + 48 + (xCloud - 50 - (xGate + 48)) * p1;
      const inX = xCloud - 50 - (xCloud - 50 - (xGate + 48)) * p2;

      ctx.fillStyle = '#0b0b0b';
      ctx.beginPath();
      ctx.arc(outX, yMid - 10, 3.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#7f7f7f';
      ctx.beginPath();
      ctx.arc(inX, yMid + 10, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Local packet pulse
    const lp = prefersReducedMotion ? 0.5 : (sec * 0.7) % 1;
    const lx = xLocal + 52 + (xGate - 48 - (xLocal + 52)) * lp;
    ctx.fillStyle = '#0b0b0b';
    ctx.beginPath();
    ctx.arc(lx, yMid - 10, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Bottom audit meter bar
    ctx.fillStyle = '#999999';
    ctx.font = '400 10px "DM Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      airgapOn
        ? 'AUDIT: 0 B EXTERNAL EGRESS · 4 LOCAL DAEMONS VERIFIED'
        : 'AUDIT: ZERO PLAINTEXT EGRESS · SSE IN-PLACE RESTORE < 1 MS',
      20,
      h - 14
    );

    if (!prefersReducedMotion) {
      requestAnimationFrame(drawAirlock);
    }
  };

  drawAirlock(0);
}

/* ==========================================================================
   6. MODULE 3: 6 HARDWARE TIERS + LOCOMO 95.0% + LINGER BENCHMARK 55.6%
   ========================================================================== */
interface HwRow {
  hw: string;
  vendor: 'mac' | 'nvidia';
  model: string;
  speed: number;
  score: number;
  tier: string;
}

const HW_ROWS: HwRow[] = [
  { hw: 'Mac 16 GB', vendor: 'mac', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { hw: 'Mac 24 GB', vendor: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'Mac 32 GB', vendor: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 8 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 12 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 24 GB + 64 GB', vendor: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6' },
];

const LOCOMO_DATA = [
  { name: 'LingerX Memory Wiki', val: 95.0, label: '95.0%', leader: true },
  { name: 'Zep', val: 94.7, label: '94.7%', leader: false },
  { name: 'Mem0', val: 92.5, label: '92.5%', leader: false },
  { name: 'Hindsight', val: 92.0, label: '92.0%', leader: false },
  { name: 'GPT-4o-mini', val: 72.9, label: '72.9%', leader: false },
  { name: 'OpenAI Memory', val: 52.9, label: '52.9%', leader: false },
];

const LINGER_BENCH_DATA = [
  { name: 'Inkling 2 Mini（本地 RTX 5060 8 GB）', val: 55.6, label: '55.6% (20/36)', leader: true },
  { name: 'GPT-5.6-Sol', val: 41.7, label: '41.7%', leader: false },
  { name: 'GPT-5.6-Luna', val: 22.2, label: '22.2%', leader: false },
];

function initBenchmarks(): void {
  const listEl = document.getElementById('hw-bench-list');
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]'));

  const renderHw = (filter: string) => {
    if (!listEl) return;
    const rows = filter === 'all' ? HW_ROWS : HW_ROWS.filter((r) => r.vendor === filter);
    listEl.innerHTML = rows
      .map(
        (r) => `
      <div class="bench-row">
        <span class="bench-hw">${r.hw}</span>
        <span class="bench-model">${r.model}</span>
        <div class="bench-speed-cell">
          <span class="bench-speed-val">${r.speed} tok/s</span>
          <div class="bench-bar-track">
            <div class="bench-bar-fill" style="width:${Math.round((r.speed / 128.5) * 100)}%"></div>
          </div>
        </div>
        <span class="bench-score">Simplex ${r.score}</span>
        <span class="bench-tier">${r.tier}</span>
      </div>`
      )
      .join('');
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.hwFilter || 'all';
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderHw(filter);
    });
  });

  renderHw('all');

  const renderBars = (containerId: string, items: typeof LOCOMO_DATA) => {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = items
      .map(
        (item) => `
      <div class="bar-item ${item.leader ? 'is-leader' : ''}">
        <div class="bar-meta">
          <span class="bar-name">${item.name}</span>
          <span class="bar-val">${item.label}</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${item.val}%"></div>
        </div>
      </div>`
      )
      .join('');
  };

  renderBars('locomo-bars', LOCOMO_DATA);
  renderBars('linger-bars', LINGER_BENCH_DATA);
}

/* ==========================================================================
   7. MODULE 4: INSTALL DESK + ED25519 DRY RUN + SHA-256 APPROVAL CARD
   ========================================================================== */
const PLATFORMS: Record<string, { eyebrow: string; cmd: string; note: string }> = {
  macos: {
    eyebrow: 'ON MACOS · APPLE SILICON (.DMG / ONE-LINER)',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '原生提供 Apple Silicon (.dmg) 与一行脚本安装，支持 LINGERX_DRY_RUN=1 零副作用预检，免 sudo，升级完整保留 ~/.lingerx。',
  },
  windows: {
    eyebrow: 'ON WINDOWS X64 · SETUP.EXE / PORTABLE.ZIP (NO WSL)',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '原生 x64 安装包（setup.exe / portable.zip），内置 PowerShell & Git Bash，无需 WSL，免 UAC 提权，升级保留 ~/.lingerx。',
  },
  linux: {
    eyebrow: 'ON LINUX X64 · .TAR.GZ / DOCKER COMPOSE',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '提供原生 .tar.gz 发行包与 Docker Compose 编排，免 sudo 部署，强制 SHA-256 校验与 Ed25519 Fail-Closed 验签。',
  },
  mobile: {
    eyebrow: 'ON MOBILE · ANDROID (.APK) & IOS TESTFLIGHT',
    cmd: 'lingerx pair --mobile --airlock-ed25519 # Android .apk & iOS TestFlight',
    note: 'Android 原生 .apk 与 iOS TestFlight 移动端伴侣，通过局域网 Ed25519 双向配对，随时审批 SHA-256 载荷并监控 Live Center。',
  },
};

function initInstallAndHashLock(): void {
  const platBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-platform]'));
  const elEyebrow = document.getElementById('install-platform-eyebrow');
  const elCmd = document.getElementById('install-cmd-text');
  const elNote = document.getElementById('install-platform-note');
  const copyBtn = document.getElementById('copy-cmd-btn');
  const copyLabel = document.getElementById('copy-cmd-label');
  const dryRunBtn = document.getElementById('dry-run-btn');
  const dryRunLog = document.getElementById('dry-run-log');
  const dryRunStatus = document.getElementById('dry-run-status');

  let currentPlatform = 'macos';
  let dryRunTimer: number | null = null;

  platBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentPlatform = btn.dataset.platform || 'macos';
      platBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      const p = PLATFORMS[currentPlatform];
      if (elEyebrow) elEyebrow.textContent = p.eyebrow;
      if (elCmd) elCmd.textContent = p.cmd;
      if (elNote) elNote.textContent = p.note;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    const cmd = PLATFORMS[currentPlatform].cmd;
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      // Fallback for restricted clipboard contexts
    }
    if (copyLabel) {
      copyLabel.textContent = '已复制到剪贴板';
      window.setTimeout(() => {
        copyLabel.textContent = '复制安装命令';
      }, 1800);
    }
  });

  dryRunBtn?.addEventListener('click', () => {
    if (dryRunTimer) window.clearInterval(dryRunTimer);
    const lines = [
      `$ LINGERX_DRY_RUN=1 ${PLATFORMS[currentPlatform].cmd}`,
      '[preflight] mode=DRY_RUN (zero filesystem mutation, no sudo/UAC)',
      '[edge] Cloudflare Worker Fail-Closed signature fetched (v0.13.0)',
      '[ed25519] pinned pubkey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[ed25519] signature verification: VALID (Ed25519 OK)',
      '[sha256] archive checksum: MATCHED · ~/.lingerx state preserved',
      '[done] preflight passed — ready for clean native install.',
    ];
    if (dryRunStatus) {
      dryRunStatus.textContent = '验签中…';
      dryRunStatus.classList.remove('is-pass');
    }
    if (!dryRunLog) return;
    if (prefersReducedMotion) {
      dryRunLog.textContent = lines.join('\n');
      if (dryRunStatus) {
        dryRunStatus.textContent = 'ED25519 通过';
        dryRunStatus.classList.add('is-pass');
      }
      return;
    }

    let idx = 0;
    dryRunLog.textContent = '';
    dryRunTimer = window.setInterval(() => {
      idx += 1;
      dryRunLog.textContent = lines.slice(0, idx).join('\n');
      if (idx >= lines.length) {
        if (dryRunTimer) window.clearInterval(dryRunTimer);
        if (dryRunStatus) {
          dryRunStatus.textContent = 'ED25519 通过';
          dryRunStatus.classList.add('is-pass');
        }
      }
    }, 240);
  });

  // SHA-256 Payload Hash Lock Approval Card
  const origPayload = '{"to":"release@team.local","tag":"v0.13.0","artifacts":4,"airlock":"verified"}';
  const tamperedPayload = '{"to":"release@team.evil","tag":"v0.13.0","artifacts":4,"airlock":"verified"}';
  const expectedHash = '8f4c2e19a7b043d6e1f2c9085a4d7b21...9c3a';
  const tamperedHash = 'd31b90f402e78a55c04e119b6f88201e...4e7f';

  const elPayload = document.getElementById('hash-payload-text');
  const elActual = document.getElementById('hash-actual');
  const elBadge = document.getElementById('hash-status-badge');
  const elFeedback = document.getElementById('hash-feedback');
  const approveBtn = document.getElementById('approve-hash-btn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('tamper-hash-btn') as HTMLButtonElement | null;
  const resetBtn = document.getElementById('reset-hash-btn') as HTMLButtonElement | null;
  const actualRow = elActual?.closest('.digest-row');

  let isTampered = false;

  approveBtn?.addEventListener('click', () => {
    if (isTampered) {
      if (elFeedback) {
        elFeedback.textContent = '拒绝放行：检测到 1 字节载荷篡改，SHA-256 哈希锁已强制熔断该次外发。';
        elFeedback.classList.add('is-halted');
      }
      return;
    }
    if (elBadge) {
      elBadge.textContent = '已验签放行';
      elBadge.classList.add('is-locked');
    }
    if (elFeedback) {
      elFeedback.textContent = 'SHA-256 载荷哈希严格一致，外发指令已由本机私钥放行并记入审计日志。';
      elFeedback.classList.remove('is-halted');
    }
    if (resetBtn) resetBtn.hidden = false;
  });

  tamperBtn?.addEventListener('click', () => {
    isTampered = true;
    if (elPayload) elPayload.textContent = tamperedPayload;
    if (elActual) elActual.textContent = tamperedHash;
    actualRow?.classList.add('is-mismatch');
    if (elBadge) {
      elBadge.textContent = '篡改熔断 · HALTED';
      elBadge.classList.add('is-locked');
    }
    if (elFeedback) {
      elFeedback.textContent = '熔断触发！外发载荷发生 1 字节篡改（local → evil），SHA-256 摘要不匹配，通道已立即锁死。';
      elFeedback.classList.add('is-halted');
    }
    if (approveBtn) approveBtn.disabled = true;
    if (resetBtn) resetBtn.hidden = false;
  });

  resetBtn?.addEventListener('click', () => {
    isTampered = false;
    if (elPayload) elPayload.textContent = origPayload;
    if (elActual) elActual.textContent = expectedHash;
    actualRow?.classList.remove('is-mismatch');
    if (elBadge) {
      elBadge.textContent = '待审批';
      elBadge.classList.remove('is-locked');
    }
    if (elFeedback) {
      elFeedback.textContent = '哈希一致：你可以点击批准放行，或模拟 1 字节篡改验证瞬时熔断机制。';
      elFeedback.classList.remove('is-halted');
    }
    if (approveBtn) approveBtn.disabled = false;
    resetBtn.hidden = true;
  });
}

/* ==========================================================================
   8. FAQ ACCORDION & GSAP SCROLL CHOREOGRAPHY
   ========================================================================== */
function initFaq(): void {
  const items = Array.from(document.querySelectorAll<HTMLElement>('.faq-item'));
  items.forEach((item) => {
    const btn = item.querySelector<HTMLButtonElement>('.faq-row');
    const ans = item.querySelector<HTMLElement>('.faq-answer');
    btn?.addEventListener('click', () => {
      const open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
      if (ans) ans.hidden = !open;
    });
  });
}

function initScrollAnimations(): void {
  if (prefersReducedMotion) return;

  // Never hide hero or top-level sections at opacity: 0 — animate subtle y lift on inner cards/headers safely
  const headers = document.querySelectorAll<HTMLElement>('.section-header, .timeline-entry, .media-frame');
  headers.forEach((el) => {
    gsap.fromTo(
      el,
      { y: 22, opacity: 0.92 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      }
    );
  });
}

/* ==========================================================================
   BOOT
   ========================================================================== */
initSignatureHero();
initLetterToggle();
initStickyNav();
initTimeline();
initPolyStrata();
initAirlock();
initBenchmarks();
initInstallAndHashLock();
initFaq();
initScrollAnimations();

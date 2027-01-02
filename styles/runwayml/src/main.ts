import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { manageInfiniteTween, mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. NAV SCROLL STATE & MOBILE MENU                                          */
/* -------------------------------------------------------------------------- */
const navEl = document.getElementById('rw-nav');
const menuBtn = document.getElementById('rw-menu-btn');
const mobileNav = document.getElementById('rw-mobile-nav');

window.addEventListener(
  'scroll',
  () => {
    navEl?.classList.toggle('is-scrolled', window.scrollY > 40);
  },
  { passive: true }
);

menuBtn?.addEventListener('click', () => {
  if (!mobileNav) return;
  const open = mobileNav.hasAttribute('hidden');
  if (open) {
    mobileNav.removeAttribute('hidden');
    menuBtn.setAttribute('aria-expanded', 'true');
  } else {
    mobileNav.setAttribute('hidden', '');
    menuBtn.setAttribute('aria-expanded', 'false');
  }
});

mobileNav?.querySelectorAll('a').forEach((a) => {
  a.addEventListener('click', () => {
    mobileNav.setAttribute('hidden', '');
    menuBtn?.setAttribute('aria-expanded', 'false');
  });
});

/* -------------------------------------------------------------------------- */
/* 2. FULL-BLEED CINEMATIC ANAMORPHIC LIGHT-FIELD HERO CANVAS                 */
/* -------------------------------------------------------------------------- */
function initHeroCinema() {
  const canvas = document.getElementById('rw-hero-canvas') as HTMLCanvasElement | null;
  const tcEl = document.getElementById('rw-timecode');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let px = 0.62;
  let py = 0.42;

  function resize() {
    const rect = canvas!.getBoundingClientRect();
    w = Math.max(320, rect.width);
    h = Math.max(500, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas!.width = Math.round(w * dpr);
    canvas!.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener(
    'pointermove',
    (e) => {
      px = e.clientX / Math.max(1, window.innerWidth);
      py = e.clientY / Math.max(1, window.innerHeight);
    },
    { passive: true }
  );

  let frame = 0;

  function render() {
    frame++;
    const t = frame * 0.012;

    // Deep cinematic matte black frame
    ctx!.fillStyle = '#000000';
    ctx!.fillRect(0, 0, w, h);

    // Volumetric photographic mist & cool-slate cinematic lighting (rendered inside film frame)
    const cx1 = w * (0.68 + Math.sin(t * 0.6) * 0.06 + (px - 0.5) * 0.08);
    const cy1 = h * (0.34 + Math.cos(t * 0.5) * 0.05 + (py - 0.5) * 0.06);
    const g1 = ctx!.createRadialGradient(cx1, cy1, 10, cx1, cy1, Math.max(w, h) * 0.56);
    g1.addColorStop(0, 'rgba(233, 236, 242, 0.28)');
    g1.addColorStop(0.28, 'rgba(118, 125, 136, 0.16)');
    g1.addColorStop(0.65, 'rgba(26, 26, 26, 0.08)');
    g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx!.fillStyle = g1;
    ctx!.fillRect(0, 0, w, h);

    const cx2 = w * (0.32 + Math.cos(t * 0.45) * 0.07);
    const cy2 = h * (0.62 + Math.sin(t * 0.4) * 0.06);
    const g2 = ctx!.createRadialGradient(cx2, cy2, 20, cx2, cy2, Math.max(w, h) * 0.48);
    g2.addColorStop(0, 'rgba(125, 132, 142, 0.2)');
    g2.addColorStop(0.5, 'rgba(64, 64, 64, 0.08)');
    g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx!.fillStyle = g2;
    ctx!.fillRect(0, 0, w, h);

    // Anamorphic topographic horizon waves (cinema landscape depth)
    for (let layer = 0; layer < 9; layer++) {
      const yBase = h * (0.28 + layer * 0.072);
      const alpha = 0.06 + (layer === 3 ? 0.14 : layer * 0.015);
      ctx!.strokeStyle = `rgba(233, 236, 242, ${alpha})`;
      ctx!.lineWidth = layer === 3 ? 1.4 : 1;
      ctx!.beginPath();
      const segs = 48;
      for (let s = 0; s <= segs; s++) {
        const u = s / segs;
        const x = u * w;
        const amp = 18 + layer * 6;
        const y =
          yBase +
          Math.sin(u * 5.2 + t * (0.7 + layer * 0.06) + layer) * amp +
          Math.cos(u * 11 - t * 0.45 + layer * 0.7) * (amp * 0.32);
        if (s === 0) ctx!.moveTo(x, y);
        else ctx!.lineTo(x, y);
      }
      ctx!.stroke();
    }

    // Crisp horizontal anamorphic lens streak
    const streakY = cy1;
    const streak = ctx!.createLinearGradient(0, streakY, w, streakY);
    streak.addColorStop(0, 'rgba(255,255,255,0)');
    streak.addColorStop(0.45, 'rgba(233,236,242,0.06)');
    streak.addColorStop(0.68, 'rgba(255,255,255,0.22)');
    streak.addColorStop(1, 'rgba(255,255,255,0)');
    ctx!.fillStyle = streak;
    ctx!.fillRect(0, streakY - 1, w, 2);

    // Subtle photographic vignette for high-contrast editorial legibility
    const vig = ctx!.createLinearGradient(0, 0, 0, h);
    vig.addColorStop(0, 'rgba(0,0,0,0.42)');
    vig.addColorStop(0.42, 'rgba(0,0,0,0.16)');
    vig.addColorStop(0.85, 'rgba(0,0,0,0.78)');
    vig.addColorStop(1, 'rgba(0,0,0,0.96)');
    ctx!.fillStyle = vig;
    ctx!.fillRect(0, 0, w, h);

    if (tcEl && frame % 6 === 0) {
      const f = String(frame % 24).padStart(2, '0');
      const s = String(Math.floor(frame / 24) % 60).padStart(2, '0');
      tcEl.textContent = `TC 00:13:${s}:${f} · LOCAL 0 B CLOUD`;
    }
  }

  mountCanvasLoop(canvas, () => render(), { onResize: resize });
}

/* -------------------------------------------------------------------------- */
/* 3. MEMORY WIKI EDITORIAL CARD CANVAS                                       */
/* -------------------------------------------------------------------------- */
function initWikiCanvas() {
  const canvas = document.getElementById('rw-wiki-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const nodes = [
    { x: 0.2, y: 0.36, label: 'mail.md' },
    { x: 0.42, y: 0.28, label: 'meetings.md' },
    { x: 0.55, y: 0.56, label: 'Memory Wiki (95.0%)' },
    { x: 0.78, y: 0.34, label: 'Claude Code' },
    { x: 0.8, y: 0.66, label: 'Codex / Pi' },
    { x: 0.25, y: 0.72, label: 'Dreaming --on' },
  ];
  const edges = [
    [0, 2],
    [1, 2],
    [5, 2],
    [2, 3],
    [2, 4],
    [1, 3],
  ];

  let t = 0;

  function draw() {
    t += 0.02;
    const rect = canvas!.getBoundingClientRect();
    const w = Math.max(260, rect.width);
    const h = Math.max(220, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas!.width !== Math.round(w * dpr) || canvas!.height !== Math.round(h * dpr)) {
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
    }
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.fillStyle = '#030303';
    ctx!.fillRect(0, 0, w, h);

    // Soft photographic spotlight behind center node
    const rad = ctx!.createRadialGradient(w * 0.55, h * 0.54, 8, w * 0.55, h * 0.54, w * 0.45);
    rad.addColorStop(0, 'rgba(233, 236, 242, 0.16)');
    rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx!.fillStyle = rad;
    ctx!.fillRect(0, 0, w, h);

    edges.forEach(([a, b], idx) => {
      const na = nodes[a];
      const nb = nodes[b];
      ctx!.strokeStyle = 'rgba(118, 125, 136, 0.42)';
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.moveTo(na.x * w, na.y * h);
      ctx!.lineTo(nb.x * w, nb.y * h);
      ctx!.stroke();

      const u = (t * 0.35 + idx * 0.19) % 1;
      const px = na.x * w + (nb.x - na.x) * w * u;
      const py = na.y * h + (nb.y - na.y) * h * u;
      ctx!.fillStyle = '#ffffff';
      ctx!.beginPath();
      ctx!.arc(px, py, 2.2, 0, Math.PI * 2);
      ctx!.fill();
    });

    nodes.forEach((n, idx) => {
      const nx = n.x * w;
      const ny = n.y * h + Math.sin(t + idx) * 2.5;
      const main = idx === 2;
      ctx!.fillStyle = main ? '#ffffff' : '#1a1a1a';
      ctx!.strokeStyle = main ? '#ffffff' : '#767d88';
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.arc(nx, ny, main ? 6 : 4, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.stroke();

      ctx!.fillStyle = main ? '#ffffff' : '#a7a7a7';
      ctx!.font = '11px "DM Sans", sans-serif';
      ctx!.fillText(n.label, nx + 10, ny + 4);
    });
  }

  mountCanvasLoop(canvas, () => draw());
}

/* -------------------------------------------------------------------------- */
/* 4. 24 GB MEMORY DECOMPRESSION                                              */
/* -------------------------------------------------------------------------- */
function initMemDecompress() {
  const btn = document.getElementById('rw-reclaim-btn');
  const readout = document.getElementById('rw-mem-readout');
  const note = document.getElementById('rw-mem-note');
  const m2 = document.getElementById('rw-m2');
  const m3 = document.getElementById('rw-m3');

  let cleaned = false;
  btn?.addEventListener('click', () => {
    cleaned = !cleaned;
    if (cleaned) {
      if (readout) readout.textContent = '13.9 GB / 24.0 GB';
      if (m2) m2.style.width = '14%';
      if (m3) m3.style.width = '3%';
      if (note) note.textContent = '已安全释放 5.5 GB 冷缓存；Claude Code / Codex / Pi / Antigravity 全部零中断运行。';
      btn.textContent = '恢复压力';
    } else {
      if (readout) readout.textContent = '19.4 GB / 24.0 GB';
      if (m2) m2.style.width = '24%';
      if (m3) m3.style.width = '14%';
      if (note) note.textContent = '活跃 Agent (9.1 GB) 锁定受保护；可一键回收 5.5 GB 冷权重与渲染缓存而不杀任何进程。';
      btn.textContent = '安全减压';
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 5. POLYSTRATA + BASINKV CINEMA MONITOR                                     */
/* -------------------------------------------------------------------------- */
interface RwPolyProfile {
  badge: string;
  tps: string;
  tpsDflash?: string;
  model: string;
  ctx: string;
  desc: string;
  split: string;
  hot: number;
  warm: number;
  ctxK: number;
}

const RW_POLY: Record<string, RwPolyProfile> = {
  '8gb': {
    badge: 'MONITOR / 8 GB · 128K',
    tps: '82–94',
    model: 'Qwen4-35B-A3B · 消费级 8 GB VRAM + 32 GB RAM',
    ctx: '128K BasinKV 稀疏卸载',
    desc: '入门级 8 GB 显存稳跑 128K 长上下文',
    split: 'VRAM 28% / RAM 56% / NVMe 16%',
    hot: 0.28,
    warm: 0.56,
    ctxK: 128,
  },
  '12gb': {
    badge: 'MONITOR / 12 GB · 125B MOE',
    tps: '45.5',
    model: 'Qwen3.8-Flash-Next (125B MoE) · RTX 3060 12 GB + 64 GB RAM',
    ctx: '128K BasinKV 稀疏卸载',
    desc: '12 GB 显卡协同 64 GB RAM 跑 125B Claude 级模型',
    split: 'VRAM 34% / RAM 54% / NVMe 12%',
    hot: 0.34,
    warm: 0.54,
    ctxK: 128,
  },
  '24gb': {
    badge: 'MONITOR / 24 GB RTX 4090 D · 256K',
    tps: '131–191',
    tpsDflash: '399',
    model: 'Qwen4-35B-A3B · RTX 4090 D 24 GB + 64 GB RAM',
    ctx: '256K BasinKV 稀疏卸载',
    desc: '256K 超长窗口；DFlash2 投机解码峰值 399 tok/s',
    split: 'VRAM 68% / RAM 26% / NVMe 6%',
    hot: 0.68,
    warm: 0.26,
    ctxK: 256,
  },
  m5: {
    badge: 'MONITOR / APPLE M5 ULTRA · 256K',
    tps: '105',
    model: 'Qwen4-35B-A3B · Apple M5 Ultra 统一内存',
    ctx: '256K 零拷贝统一内存',
    desc: 'Apple 硅片稳定 105 tok/s @ 256K 上下文',
    split: 'Unified GPU 74% / RAM 22% / NVMe 4%',
    hot: 0.74,
    warm: 0.22,
    ctxK: 256,
  },
};

function initPolyMonitor() {
  const tabs = document.getElementById('rw-tier-tabs');
  const dflashBtn = document.getElementById('rw-dflash-btn');
  const badgeEl = document.getElementById('rw-poly-badge');
  const splitEl = document.getElementById('rw-poly-split');
  const tpsEl = document.getElementById('rw-poly-tps');
  const modelEl = document.getElementById('rw-poly-model');
  const ctxEl = document.getElementById('rw-poly-ctx');
  const descEl = document.getElementById('rw-poly-desc');
  const canvas = document.getElementById('rw-poly-canvas') as HTMLCanvasElement | null;

  let tier = '12gb';
  let dflash = false;

  function sync() {
    const p = RW_POLY[tier];
    const boosted = dflash && tier === '24gb' && p.tpsDflash;
    if (badgeEl) badgeEl.textContent = boosted ? `${p.badge} · DFLASH2 ACTIVE` : p.badge;
    if (splitEl) splitEl.textContent = p.split;
    if (tpsEl) tpsEl.textContent = boosted ? p.tpsDflash! : p.tps;
    if (modelEl) modelEl.textContent = p.model;
    if (ctxEl) ctxEl.textContent = boosted ? '256K BasinKV + DFlash2 投机解码' : p.ctx;
    if (descEl) descEl.textContent = boosted ? 'DFlash2 投机解码已开启，峰值吞吐 399 tok/s' : p.desc;

    dflashBtn?.classList.toggle('is-on', dflash);
    dflashBtn?.setAttribute('aria-pressed', String(dflash));
    if (dflashBtn) {
      dflashBtn.textContent = dflash
        ? 'DFlash2 投机解码：已开启（4090 D 399 tok/s）'
        : '切换 DFlash2 投机解码（4090 D 峰值 399 tok/s）';
    }
  }

  tabs?.querySelectorAll<HTMLButtonElement>('.rw-tier-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      tier = btn.dataset.tier || '12gb';
      tabs.querySelectorAll('.rw-tier-btn').forEach((b) => {
        const a = b === btn;
        b.classList.toggle('is-active', a);
        b.setAttribute('aria-selected', String(a));
      });
      sync();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    dflash = !dflash;
    if (dflash && tier !== '24gb') {
      tier = '24gb';
      tabs?.querySelectorAll<HTMLButtonElement>('.rw-tier-btn').forEach((b) => {
        const a = b.dataset.tier === '24gb';
        b.classList.toggle('is-active', a);
        b.setAttribute('aria-selected', String(a));
      });
    }
    sync();
  });

  sync();

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let t = 0;
  function draw() {
    t += 0.025;
    const rect = canvas!.getBoundingClientRect();
    const w = Math.max(280, rect.width);
    const h = 330;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas!.width !== Math.round(w * dpr) || canvas!.height !== Math.round(h * dpr)) {
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
    }
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.fillStyle = '#000000';
    ctx!.fillRect(0, 0, w, h);

    const p = RW_POLY[tier];
    const speed = dflash && tier === '24gb' ? 1.9 : 1.0;

    // 3 horizontal cinema light lanes: Hot VRAM, Warm RAM, Cold NVMe
    const lanes = [
      { y: 56, label: 'HOT · GPU VRAM', ratio: p.hot, bright: 0.95 },
      { y: 112, label: 'WARM · SYSTEM RAM', ratio: p.warm, bright: 0.52 },
      { y: 168, label: 'COLD · NVME ZERO-BLOCK', ratio: Math.max(0.04, 1 - p.hot - p.warm), bright: 0.28 },
    ];

    lanes.forEach((lane, li) => {
      ctx!.fillStyle = '#767d88';
      ctx!.font = '11px "DM Sans", sans-serif';
      ctx!.fillText(lane.label, 14, lane.y - 12);

      const barW = w - 28;
      ctx!.fillStyle = '#1a1a1a';
      ctx!.fillRect(14, lane.y, barW, 18);

      const activeW = barW * lane.ratio;
      ctx!.fillStyle = `rgba(255, 255, 255, ${lane.bright})`;
      ctx!.fillRect(14, lane.y, activeW, 18);

      // Moving cinema token pulse inside lane
      const pulseX = 14 + ((t * 95 * speed + li * 80) % Math.max(24, barW - 24));
      ctx!.fillStyle = 'rgba(233, 236, 242, 0.75)';
      ctx!.fillRect(pulseX, lane.y - 2, 18, 22);
    });

    // Bottom oscilloscope: BasinKV sparse retention vs dense KV
    const topY = 216;
    const botY = 306;
    ctx!.fillStyle = '#767d88';
    ctx!.fillText(`BASINKV SPARSE RETENTION HORIZON (0K → ${p.ctxK}K)`, 14, topY - 6);

    ctx!.strokeStyle = '#27272a';
    ctx!.beginPath();
    ctx!.moveTo(14, botY);
    ctx!.lineTo(w - 14, botY);
    ctx!.stroke();

    // Dense reference
    ctx!.strokeStyle = 'rgba(118, 125, 136, 0.45)';
    ctx!.setLineDash([4, 4]);
    ctx!.beginPath();
    ctx!.moveTo(14, botY - 4);
    ctx!.lineTo(w - 14, topY + 10);
    ctx!.stroke();
    ctx!.setLineDash([]);

    // BasinKV monochrome beam
    ctx!.strokeStyle = '#ffffff';
    ctx!.lineWidth = 2;
    ctx!.beginPath();
    const steps = 54;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = 14 + u * (w - 28);
      const lift = (1 - Math.exp(-u * 4)) * (p.ctxK === 256 ? 48 : 34);
      const wave = Math.sin(u * 10 - t * 3 * speed) * 2.2;
      const y = botY - 6 - lift + wave;
      if (i === 0) ctx!.moveTo(x, y);
      else ctx!.lineTo(x, y);
    }
    ctx!.stroke();
  }

  mountCanvasLoop(canvas, () => draw());
}

/* -------------------------------------------------------------------------- */
/* 6. BENCHMARKS 6-TIER TABLE FILTER                                          */
/* -------------------------------------------------------------------------- */
const RW_HARDWARE = [
  { p: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, score: '31.5', eq: '≈ Gemini 2.5 Pro' },
  { p: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: '53.4', eq: '≈ Claude Sonnet 4.6' },
  { p: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, score: '54.2', eq: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, score: '53.9', eq: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, score: '53.9', eq: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: '58.8', eq: '≈ Claude Opus 4.6' },
];

function initBenchmarks() {
  const rowsEl = document.getElementById('rw-hw-rows');
  const filterWrap = document.getElementById('rw-bench-filters');
  if (!rowsEl) return;

  function render(f: string) {
    const items = f === 'all' ? RW_HARDWARE : RW_HARDWARE.filter((r) => r.p === f);
    rowsEl!.innerHTML = items
      .map((r) => {
        const w = Math.min(100, Math.round((r.tps / 135) * 100));
        return `<div class="rw-hw-row">
          <div class="rw-hw-name">${r.hw}</div>
          <div class="rw-hw-model">${r.model}</div>
          <div class="rw-hw-tps"><span>${r.tps} tok/s</span><span class="rw-hw-bar"><i style="width:${w}%"></i></span></div>
          <div>${r.score}</div>
          <div>${r.eq}</div>
        </div>`;
      })
      .join('');
  }

  filterWrap?.querySelectorAll<HTMLButtonElement>('.rw-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      filterWrap.querySelectorAll('.rw-filter-btn').forEach((b) => {
        const a = b === btn;
        b.classList.toggle('is-active', a);
        b.setAttribute('aria-selected', String(a));
      });
      render(btn.dataset.filter || 'all');
    });
  });

  render('all');
}

/* -------------------------------------------------------------------------- */
/* 7. PRIVACY AIRLOCK — 3 SCENARIOS + AIR-GAP 0 B LOCK                        */
/* -------------------------------------------------------------------------- */
const RW_SCENES: Record<string, { raw: string; masked: string; restored: string; tag: string; bytes: string }> = {
  apikey: {
    raw: '调用生产结算网关，附带密钥 <span class="rw-tok-raw">sk-live-9f8e7d6c5b4a3210</span> 核对对账流水异常。',
    masked: '调用生产结算网关，附带密钥 <span class="rw-tok-mask">[LX_KEY_01]</span> 核对对账流水异常。',
    restored: 'SSE 返回并原位还原：密钥 <span class="rw-tok-raw">sk-live-9f8e7d6c5b4a3210</span> 权限正常，异常来自上游重试队列。',
    tag: '[LX_KEY_01]',
    bytes: '1.4 KB',
  },
  ip: {
    raw: '登录内网主库 <span class="rw-tok-raw">10.24.8.19</span> 分析过去 24 小时慢查询并生成索引优化方案。',
    masked: '登录内网主库 <span class="rw-tok-mask">[LX_IP_02]</span> 分析过去 24 小时慢查询并生成索引优化方案。',
    restored: 'SSE 原位还原完成：针对 <span class="rw-tok-raw">10.24.8.19</span> 的无锁索引 DDL 已生成并待审批。',
    tag: '[LX_IP_02]',
    bytes: '1.1 KB',
  },
  codename: {
    raw: '整理未公开项目 <span class="rw-tok-raw">Project-Hyperion-Q4</span> 的架构评审录音，提炼风险清单写入 Wiki。',
    masked: '整理未公开项目 <span class="rw-tok-mask">[LX_PROJ_03]</span> 的架构评审录音，提炼风险清单写入 Wiki。',
    restored: '<span class="rw-tok-raw">Project-Hyperion-Q4</span> 纪要已沉淀为本机纯文本 Markdown，全员 Agent 可直接检索。',
    tag: '[LX_PROJ_03]',
    bytes: '1.6 KB',
  },
};

function initAirlock() {
  const tabs = document.getElementById('rw-airlock-scenes');
  const airgapBtn = document.getElementById('rw-airgap-btn');
  const airgapText = document.getElementById('rw-airgap-text');
  const rawEl = document.getElementById('rw-airlock-raw');
  const maskedEl = document.getElementById('rw-airlock-masked');
  const restoredEl = document.getElementById('rw-airlock-restored');
  const wireState = document.getElementById('rw-wire-state');
  const restoreTag = document.getElementById('rw-restore-tag');
  const wireLine = document.getElementById('rw-wire-line');
  const wireDot = document.getElementById('rw-wire-dot');
  const wireCut = document.getElementById('rw-wire-cut');
  const cloudToken = document.getElementById('rw-cloud-token');
  const cloudBytes = document.getElementById('rw-cloud-bytes');
  const auditEgress = document.getElementById('rw-audit-egress');

  let scene = 'apikey';
  let locked = false;

  function render() {
    const s = RW_SCENES[scene];
    if (rawEl) rawEl.innerHTML = s.raw;
    if (restoredEl) restoredEl.innerHTML = s.restored;

    if (locked) {
      if (maskedEl) {
        maskedEl.innerHTML = '<span class="rw-tok-cut">AIR-GAP LOCKED · 0 B</span> 四进程纯本地硬锁生效，所有公网出站均已物理阻断。';
      }
      if (wireState) wireState.textContent = '0 B HARD-LOCKED';
      if (restoreTag) restoreTag.textContent = 'LOCAL ONLY';
      if (airgapText) airgapText.textContent = 'Air-Gap 0 B 纯本地硬锁：已开启';
      airgapBtn?.classList.add('is-locked');
      airgapBtn?.setAttribute('aria-pressed', 'true');
      wireLine?.setAttribute('stroke', '#e5484d');
      wireDot?.setAttribute('opacity', '0');
      wireCut?.setAttribute('opacity', '1');
      if (cloudToken) cloudToken.textContent = 'SEVERED';
      if (cloudBytes) cloudBytes.textContent = 'EGRESS: 0 B';
      if (auditEgress) auditEgress.textContent = '0 B · 纯本地离线';
    } else {
      if (maskedEl) maskedEl.innerHTML = s.masked;
      if (wireState) wireState.textContent = 'RAM SCRUBBING';
      if (restoreTag) restoreTag.textContent = 'SSE RESTORE';
      if (airgapText) airgapText.textContent = 'Air-Gap 0 B 纯本地硬锁：关闭';
      airgapBtn?.classList.remove('is-locked');
      airgapBtn?.setAttribute('aria-pressed', 'false');
      wireLine?.setAttribute('stroke', '#ffffff');
      wireDot?.setAttribute('opacity', '1');
      wireCut?.setAttribute('opacity', '0');
      if (cloudToken) cloudToken.textContent = s.tag;
      if (cloudBytes) cloudBytes.textContent = `EGRESS: ${s.bytes}`;
      if (auditEgress) auditEgress.textContent = `${s.bytes} · 0 明文`;
    }
  }

  tabs?.querySelectorAll<HTMLButtonElement>('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      scene = btn.dataset.scene || 'apikey';
      tabs.querySelectorAll('button').forEach((b) => {
        const a = b === btn;
        b.classList.toggle('rw-btn--light', a);
        b.classList.toggle('rw-btn--ghost', !a);
        b.setAttribute('aria-selected', String(a));
      });
      render();
    });
  });

  const wireDotTween = wireDot
    ? manageInfiniteTween(
        wireDot,
        gsap.fromTo(wireDot, { attr: { cx: 112 } }, { attr: { cx: 208 }, duration: 1.5, repeat: -1, ease: 'none' })
      )
    : null;

  airgapBtn?.addEventListener('click', () => {
    locked = !locked;
    wireDotTween?.setPaused(locked);
    render();
  });

  render();
}

/* -------------------------------------------------------------------------- */
/* 8. INSTALL, DRY-RUN ED25519 & SHA-256 HASHLOCK                             */
/* -------------------------------------------------------------------------- */
const RW_OS: Record<string, { pkg: string; desc: string; cmd: string }> = {
  macos: {
    pkg: 'APPLE SILICON (.DMG) · NATIVE',
    desc: '原生 Apple Silicon .dmg，免 sudo 一行安装并自动保留 ~/.lingerx 本地记忆与规则。',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    pkg: 'WINDOWS X64 (SETUP.EXE / PORTABLE.ZIP)',
    desc: '内置 PowerShell & Git Bash，无需 WSL 与 UAC，强制执行 SHA-256 校验。',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    pkg: 'LINUX X64 (.TAR.GZ / DOCKER COMPOSE)',
    desc: '支持标准 .tar.gz 二进制与 Docker Compose 部署，完整兼容 LINGERX_DRY_RUN=1 预检。',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    pkg: 'ANDROID (.APK) + IOS TESTFLIGHT',
    desc: '移动端伴侣实时同步 Live Center 审批与 SHA-256 载荷哈希锁状态。',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | LINGERX_TARGET=mobile sh',
  },
};

function initDeploy() {
  const osTabs = document.getElementById('rw-os-tabs');
  const pkgEl = document.getElementById('rw-os-pkg');
  const descEl = document.getElementById('rw-os-desc');
  const cmdEl = document.getElementById('rw-install-cmd');
  const copyBtn = document.getElementById('rw-copy-btn');
  const dryBtn = document.getElementById('rw-dryrun-btn');
  const dryLog = document.getElementById('rw-dryrun-log');
  const dryState = document.getElementById('rw-dryrun-state');

  let os = 'macos';
  let timer: number | undefined;

  osTabs?.querySelectorAll<HTMLButtonElement>('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      os = btn.dataset.os || 'macos';
      osTabs.querySelectorAll('button').forEach((b) => {
        const a = b === btn;
        b.classList.toggle('rw-btn--light', a);
        b.classList.toggle('rw-btn--ghost', !a);
        b.setAttribute('aria-selected', String(a));
      });
      const item = RW_OS[os];
      if (pkgEl) pkgEl.textContent = item.pkg;
      if (descEl) descEl.textContent = item.desc;
      if (cmdEl) cmdEl.textContent = item.cmd;
    });
  });

  copyBtn?.addEventListener('click', () => {
    navigator.clipboard?.writeText(RW_OS[os].cmd).catch(() => {});
    const old = copyBtn.textContent;
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => {
      copyBtn.textContent = old;
    }, 1400);
  });

  dryBtn?.addEventListener('click', () => {
    if (!dryLog || !dryState) return;
    if (timer) window.clearInterval(timer);

    const lines = [
      `$ LINGERX_DRY_RUN=1 ${RW_OS[os].cmd}`,
      '[worker] Cloudflare Edge Ed25519 Fail-Closed handshake...',
      '[pubkey] a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[verify] Signature VALID · release v0.13.0',
      '[sha256] Artifact digest matched · zero tampering',
      '[policy] ~/.lingerx preserved · 0 writes performed',
      '[status] DRY-RUN PASSED.',
    ];

    dryState.textContent = 'RUNNING';
    dryLog.textContent = '';

    if (prefersReduced) {
      dryLog.textContent = lines.join('\n');
      dryState.textContent = 'VERIFIED';
      return;
    }

    let i = 0;
    timer = window.setInterval(() => {
      dryLog.textContent += (i === 0 ? '' : '\n') + lines[i];
      i++;
      if (i >= lines.length) {
        window.clearInterval(timer);
        dryState.textContent = 'VERIFIED';
      }
    }, 210);
  });

  // SHA-256 Hash-Lock Card
  const statusEl = document.getElementById('rw-hash-status');
  const payloadEl = document.getElementById('rw-hash-payload');
  const computedEl = document.getElementById('rw-hash-computed');
  const msgEl = document.getElementById('rw-hash-msg');
  const approveBtn = document.getElementById('rw-approve-btn');
  const tamperBtn = document.getElementById('rw-tamper-btn');
  const resetBtn = document.getElementById('rw-reset-btn');

  const CLEAN_P = '{"version":"0.13.0","airGapCheck":true,"egress":"signed"}';
  const BAD_P = '{"version":"0.13.0","airGapCheck":true,"egress":"signfd"}';
  const CLEAN_H = '4a91f0c82e7b53d10c4e89a2f6d1b07c3e95a84f21d0c6b7e3a9f54182c0d1e4';
  const BAD_H = 'f18c7d3a90e2441b87f0c2e6d1a5b943e820f17a6c3b9d40e5a1f28c7b6e3910';

  let tampered = false;

  function reset() {
    tampered = false;
    if (payloadEl) payloadEl.textContent = CLEAN_P;
    if (computedEl) {
      computedEl.textContent = CLEAN_H;
      computedEl.classList.remove('is-mismatch');
    }
    if (statusEl) {
      statusEl.textContent = 'PENDING APPROVAL';
      statusEl.className = 'rw-hash-status';
    }
    if (msgEl) {
      msgEl.textContent = '摘要完全匹配。点击“批准放行”签发令牌，或点击“模拟 1-bit 篡改”验证熔断机制。';
      msgEl.classList.remove('is-tripped');
    }
  }

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      if (msgEl) {
        msgEl.textContent = '无法批准：载荷已发生 1-bit 篡改，哈希锁处于 Fail-Closed 熔断状态。';
        msgEl.classList.add('is-tripped');
      }
      return;
    }
    if (statusEl) {
      statusEl.textContent = 'APPROVED';
      statusEl.className = 'rw-hash-status is-approved';
    }
    if (msgEl) {
      msgEl.textContent = 'SHA-256 载荷锁已批准，单次外发令牌已签发并记录于透明审计日志。';
      msgEl.classList.remove('is-tripped');
    }
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    if (payloadEl) payloadEl.textContent = BAD_P;
    if (computedEl) {
      computedEl.textContent = BAD_H;
      computedEl.classList.add('is-mismatch');
    }
    if (statusEl) {
      statusEl.textContent = 'TRIPPED · FAIL-CLOSED';
      statusEl.className = 'rw-hash-status is-tripped';
    }
    if (msgEl) {
      msgEl.textContent = '检测到 1-bit 篡改（"signed" → "signfd"），SHA-256 摘要失配！外发通道已立即熔断。';
      msgEl.classList.add('is-tripped');
    }
  });

  resetBtn?.addEventListener('click', reset);
}

/* -------------------------------------------------------------------------- */
/* 9. GSAP SCROLL CHOREOGRAPHY (ZERO OPACITY STUCK)                           */
/* -------------------------------------------------------------------------- */
function initScrollChoreography() {
  if (prefersReduced) return;

  gsap.from('.rw-feature-card', {
    y: 24,
    duration: 0.7,
    stagger: 0.12,
    ease: 'power2.out',
    clearProps: 'transform',
    scrollTrigger: { trigger: '.rw-editorial-grid', start: 'top 86%', once: true },
  });

  document.querySelectorAll<HTMLElement>('.rw-lbar-track i').forEach((bar) => {
    const pct = bar.dataset.pct || '50';
    gsap.fromTo(
      bar,
      { width: '0%' },
      {
        width: `${pct}%`,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: bar.closest('.rw-light-card'), start: 'top 86%', once: true },
      }
    );
  });
}

initHeroCinema();
initWikiCanvas();
initMemDecompress();
initPolyMonitor();
initBenchmarks();
initAirlock();
initDeploy();
initScrollChoreography();

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { manageInfiniteTween, mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. MOBILE DRAWER & SEARCH PILL JUMP                                        */
/* -------------------------------------------------------------------------- */
const menuBtn = document.getElementById('nk-menu-btn');
const drawer = document.getElementById('nk-mobile-drawer');
const searchForm = document.getElementById('nk-search-form');
const searchInput = document.getElementById('nk-search-input') as HTMLInputElement | null;

menuBtn?.addEventListener('click', () => {
  if (!drawer) return;
  const open = drawer.hasAttribute('hidden');
  if (open) {
    drawer.removeAttribute('hidden');
    menuBtn.setAttribute('aria-expanded', 'true');
  } else {
    drawer.setAttribute('hidden', '');
    menuBtn.setAttribute('aria-expanded', 'false');
  }
});

drawer?.querySelectorAll('a').forEach((a) => {
  a.addEventListener('click', () => {
    drawer.setAttribute('hidden', '');
    menuBtn?.setAttribute('aria-expanded', 'false');
  });
});

searchForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const q = (searchInput?.value || '').toLowerCase();
  let targetId = 'polystrata';
  if (q.includes('air') || q.includes('ip') || q.includes('隐')) targetId = 'airlock';
  else if (q.includes('locomo') || q.includes('bench') || q.includes('mac') || q.includes('nv')) targetId = 'benchmarks';
  else if (q.includes('install') || q.includes('sha') || q.includes('ed25519')) targetId = 'install';
  document.getElementById(targetId)?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
});

/* -------------------------------------------------------------------------- */
/* 2. KINETIC ATHLETIC TELEMETRY HERO CANVAS (CARBON VELOCITY RIBBONS)        */
/* -------------------------------------------------------------------------- */
function initHeroCanvas() {
  const canvas = document.getElementById('nk-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let px = 0.7;

  function resize() {
    const rect = canvas!.getBoundingClientRect();
    w = Math.max(320, rect.width);
    h = Math.max(520, rect.height);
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
    },
    { passive: true }
  );

  let t = 0;

  function draw() {
    t += 0.018;
    ctx!.fillStyle = '#111111';
    ctx!.fillRect(0, 0, w, h);

    // Architectural carbon studio grid on right half
    ctx!.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx!.lineWidth = 1;
    const step = 40;
    for (let x = 0; x < w; x += step) {
      ctx!.beginPath();
      ctx!.moveTo(x, 0);
      ctx!.lineTo(x, h);
      ctx!.stroke();
    }

    // Sweeping kinetic velocity curves (Nike Vaporfly / ACG aerodynamics)
    for (let i = 0; i < 12; i++) {
      const ratio = i / 11;
      const startY = h * (0.85 - ratio * 0.62);
      const ctrlX = w * (0.45 + (px - 0.5) * 0.12);
      const ctrlY = h * (0.28 + Math.sin(t + i * 0.45) * 0.06 + ratio * 0.25);
      const endY = h * (0.14 + ratio * 0.46);

      ctx!.strokeStyle =
        i === 5
          ? 'rgba(255, 255, 255, 0.42)'
          : `rgba(245, 245, 245, ${0.06 + ratio * 0.14})`;
      ctx!.lineWidth = i === 5 ? 2.5 : 1.1;
      ctx!.beginPath();
      ctx!.moveTo(w * 0.22, startY);
      ctx!.quadraticCurveTo(ctrlX, ctrlY, w * 1.05, endY);
      ctx!.stroke();
    }

    // High-contrast kinetic speed ticks along top-right diagonal
    if (w > 720) {
      const originX = w * 0.68;
      const originY = h * 0.34;
      for (let k = 0; k < 24; k++) {
        const ang = -0.5 + (k / 24) * 1.15;
        const r1 = 110 + Math.sin(t * 2 + k * 0.4) * 6;
        const r2 = r1 + (k % 4 === 0 ? 34 : 16);
        ctx!.strokeStyle = k % 4 === 0 ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.16)';
        ctx!.lineWidth = k % 4 === 0 ? 2 : 1;
        ctx!.beginPath();
        ctx!.moveTo(originX + Math.cos(ang) * r1, originY + Math.sin(ang) * r1);
        ctx!.lineTo(originX + Math.cos(ang) * r2, originY + Math.sin(ang) * r2);
        ctx!.stroke();
      }

      ctx!.fillStyle = 'rgba(255,255,255,0.85)';
      ctx!.font = '500 12px "JetBrains Mono", monospace';
      ctx!.fillText('PEAK 399 TOK/S · DFLASH2', originX - 42, originY + 8);
    }

    // Left dark vignette so towering white Futura/Bebas lockup stays razor crisp
    const fade = ctx!.createLinearGradient(0, 0, w * 0.72, 0);
    fade.addColorStop(0, 'rgba(17,17,17,0.86)');
    fade.addColorStop(0.55, 'rgba(17,17,17,0.45)');
    fade.addColorStop(1, 'rgba(17,17,17,0.08)');
    ctx!.fillStyle = fade;
    ctx!.fillRect(0, 0, w, h);
  }

  mountCanvasLoop(canvas, () => draw(), { onResize: resize });
}

/* -------------------------------------------------------------------------- */
/* 3. POLYSTRATA PDP STUDIO + SWATCHES + LIVE CANVAS                          */
/* -------------------------------------------------------------------------- */
interface NkPolyTier {
  badge: string;
  hw: string;
  model: string;
  tps: string;
  tpsDflash?: string;
  split: string;
  ctx: string;
  note: string;
  hot: number;
  warm: number;
  ctxK: number;
}

const NK_TIERS: Record<string, NkPolyTier> = {
  '8gb': {
    badge: 'ENTRY RUNNER · 8 GB 128K',
    hw: '消费级 8 GB VRAM + 32 GB RAM',
    model: 'Qwen4-35B-A3B (BasinKV 128K)',
    tps: '82–94 tok/s',
    split: 'VRAM 28% · RAM 56% · NVMe 16%',
    ctx: '128K BasinKV 稀疏上下文',
    note: '消费级 8 GB 显存飙至 82–94 tok/s @ 128K，入门级显卡零压力运转长程代理工作流。',
    hot: 0.28,
    warm: 0.56,
    ctxK: 128,
  },
  '12gb': {
    badge: 'TOP RATED · 125B ON 12 GB',
    hw: 'RTX 3060 12 GB + 64 GB RAM 消费级工作站',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    tps: '45.5 tok/s',
    split: 'VRAM 34% · RAM 54% · NVMe 12%',
    ctx: '128K BasinKV 稀疏上下文',
    note: '消费级 12 GB 显卡协同 64 GB RAM 稳跑 125B Claude 级模型：热专家驻留 VRAM，温专家协同 RAM，冷专家 NVMe 零阻塞按需调入。',
    hot: 0.34,
    warm: 0.54,
    ctxK: 128,
  },
  '24gb': {
    badge: 'PRO TRACK · 4090 D 256K',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    model: 'Qwen4-35B-A3B · 256K 满血版',
    tps: '131–191 tok/s',
    tpsDflash: '399 tok/s',
    split: 'VRAM 68% · RAM 26% · NVMe 6%',
    ctx: '256K BasinKV 稀疏上下文',
    note: 'RTX 4090 D 24 GB 飙至 131–191 tok/s @ 256K，开启 DFlash2 投机解码后峰值直冲 399 tok/s。',
    hot: 0.68,
    warm: 0.26,
    ctxK: 256,
  },
  m5: {
    badge: 'UNIFIED SILICON · M5 ULTRA',
    hw: 'Apple M5 Ultra 统一内存工作站',
    model: 'Qwen4-35B-A3B · 256K 零拷贝',
    tps: '105 tok/s',
    split: 'Unified GPU 74% · RAM 22% · NVMe 4%',
    ctx: '256K 统一内存直通',
    note: 'Apple M5 Ultra 稳定输出 105 tok/s @ 256K，静音无风扇咆哮，全天本地推理 ¥0.00。',
    hot: 0.74,
    warm: 0.22,
    ctxK: 256,
  },
};

function initPolyStudio() {
  const chips = document.getElementById('nk-poly-chips');
  const swatches = document.getElementById('nk-poly-swatches');
  const dflashBtn = document.getElementById('nk-dflash-btn');
  const badgeEl = document.getElementById('nk-stage-badge');
  const splitEl = document.getElementById('nk-stage-split');
  const ctxEl = document.getElementById('nk-stage-ctx');
  const hwEl = document.getElementById('nk-poly-hw');
  const modelEl = document.getElementById('nk-poly-model');
  const tpsEl = document.getElementById('nk-poly-tps');
  const noteEl = document.getElementById('nk-poly-note');
  const canvas = document.getElementById('nk-poly-canvas') as HTMLCanvasElement | null;

  let active = '12gb';
  let dflash = false;

  function sync() {
    const p = NK_TIERS[active];
    const boosted = dflash && active === '24gb' && p.tpsDflash;
    if (badgeEl) badgeEl.textContent = boosted ? 'DFLASH2 BOOST · 399 TOK/S' : p.badge;
    if (splitEl) splitEl.textContent = p.split;
    if (ctxEl) ctxEl.textContent = boosted ? '256K BasinKV + DFlash2 投机解码' : p.ctx;
    if (hwEl) hwEl.textContent = p.hw;
    if (modelEl) modelEl.textContent = p.model;
    if (tpsEl) tpsEl.textContent = boosted ? p.tpsDflash! : p.tps;
    if (noteEl) noteEl.textContent = p.note;

    chips?.querySelectorAll<HTMLButtonElement>('.nk-chip').forEach((c) => {
      const on = c.dataset.tier === active;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-selected', String(on));
    });
    swatches?.querySelectorAll<HTMLButtonElement>('.nk-swatch').forEach((s) => {
      s.classList.toggle('is-active', s.dataset.tier === active);
    });
    dflashBtn?.classList.toggle('is-on', dflash);
    dflashBtn?.setAttribute('aria-pressed', String(dflash));
    if (dflashBtn) {
      dflashBtn.textContent = dflash
        ? 'DFlash2 投机解码已激活（4090 D 399 tok/s）'
        : '开启 DFlash2 投机解码（4090 D 峰值 399 tok/s）';
    }
  }

  chips?.querySelectorAll<HTMLButtonElement>('.nk-chip').forEach((c) => {
    c.addEventListener('click', () => {
      active = c.dataset.tier || '12gb';
      sync();
    });
  });

  swatches?.querySelectorAll<HTMLButtonElement>('.nk-swatch').forEach((s) => {
    s.addEventListener('click', () => {
      active = s.dataset.tier || '12gb';
      sync();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    dflash = !dflash;
    if (dflash && active !== '24gb') active = '24gb';
    sync();
  });

  sync();

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let t = 0;
  function draw() {
    t += 0.028;
    const rect = canvas!.getBoundingClientRect();
    const w = Math.max(280, rect.width);
    const h = 410;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas!.width !== Math.round(w * dpr) || canvas!.height !== Math.round(h * dpr)) {
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
    }
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.fillStyle = '#f5f5f5';
    ctx!.fillRect(0, 0, w, h);

    const p = NK_TIERS[active];
    const speed = dflash && active === '24gb' ? 1.85 : 1.0;

    // Top studio grid: 3 athletic performance horizontal tracks
    const startY = 66;
    const bars = [
      { label: 'HOT EXPERTS · GPU VRAM', ratio: p.hot, color: '#111111' },
      { label: 'WARM EXPERTS · SYSTEM RAM', ratio: p.warm, color: '#4b4b4d' },
      { label: 'COLD EXPERTS · NVME', ratio: Math.max(0.04, 1 - p.hot - p.warm), color: '#9e9ea0' },
    ];

    bars.forEach((b, idx) => {
      const y = startY + idx * 54;
      ctx!.fillStyle = '#707072';
      ctx!.font = '500 11px "Inter", sans-serif';
      ctx!.fillText(b.label, 8, y - 8);
      ctx!.fillStyle = '#111111';
      ctx!.fillText(`${Math.round(b.ratio * 100)}%`, w - 38, y - 8);

      const trackW = w - 16;
      ctx!.fillStyle = '#e5e5e5';
      ctx!.fillRect(8, y, trackW, 20);
      ctx!.fillStyle = b.color;
      ctx!.fillRect(8, y, trackW * b.ratio, 20);

      // Kinetic runner marker
      const pulse = 8 + ((t * 110 * speed + idx * 65) % Math.max(30, trackW - 14));
      ctx!.fillStyle = '#ffffff';
      ctx!.fillRect(pulse, y + 3, 6, 14);
    });

    // Bottom BasinKV Sparse Curve on white studio card
    const boxY = 236;
    const boxH = 156;
    ctx!.fillStyle = '#ffffff';
    ctx!.fillRect(8, boxY, w - 16, boxH);
    ctx!.strokeStyle = '#cacacb';
    ctx!.lineWidth = 1;
    ctx!.strokeRect(8, boxY, w - 16, boxH);

    ctx!.fillStyle = '#111111';
    ctx!.font = '500 11px "Inter", sans-serif';
    ctx!.fillText(`BASINKV SPARSE MEMORY CURVE · 0K → ${p.ctxK}K`, 22, boxY + 24);

    // Dense reference
    ctx!.strokeStyle = '#cacacb';
    ctx!.setLineDash([4, 4]);
    ctx!.beginPath();
    ctx!.moveTo(22, boxY + boxH - 22);
    ctx!.lineTo(w - 22, boxY + 42);
    ctx!.stroke();
    ctx!.setLineDash([]);

    // BasinKV curve in stark Nike Black
    ctx!.strokeStyle = '#111111';
    ctx!.lineWidth = 2.5;
    ctx!.beginPath();
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = 22 + u * (w - 44);
      const lift = (1 - Math.exp(-u * 4.2)) * (p.ctxK === 256 ? 68 : 48);
      const wave = Math.sin(u * 9 - t * 3 * speed) * 2;
      const y = boxY + boxH - 22 - lift + wave;
      if (i === 0) ctx!.moveTo(x, y);
      else ctx!.lineTo(x, y);
    }
    ctx!.stroke();

    // Accent dot
    const su = (t * 0.18 * speed) % 1;
    const sx = 22 + su * (w - 44);
    const sy = boxY + boxH - 22 - (1 - Math.exp(-su * 4.2)) * (p.ctxK === 256 ? 68 : 48);
    ctx!.fillStyle = dflash && active === '24gb' ? '#d30005' : '#111111';
    ctx!.beginPath();
    ctx!.arc(sx, sy, 4.5, 0, Math.PI * 2);
    ctx!.fill();
  }

  mountCanvasLoop(canvas, () => draw());
}

/* -------------------------------------------------------------------------- */
/* 4. 24 GB MEMORY DECOMPRESS PRODUCT CARD                                    */
/* -------------------------------------------------------------------------- */
function initMemoryCard() {
  const btn = document.getElementById('nk-reclaim-btn');
  const badge = document.getElementById('nk-mem-badge');
  const num = document.getElementById('nk-mem-num');
  const desc = document.getElementById('nk-mem-desc');
  const save = document.getElementById('nk-mem-save');
  const b2 = document.getElementById('nk-mb2');
  const b3 = document.getElementById('nk-mb3');

  let freed = false;
  btn?.addEventListener('click', () => {
    freed = !freed;
    if (freed) {
      if (badge) badge.textContent = '24 GB · 58% OPTIMAL';
      if (num) num.textContent = '13.9 GB';
      if (b2) b2.style.width = '14%';
      if (b3) b3.style.width = '3%';
      if (desc) desc.textContent = '4 个活跃 Agent 零中断保活运行';
      if (save) save.textContent = '已安全释放 5.5 GB ✓';
      btn.textContent = '模拟高负载';
    } else {
      if (badge) badge.textContent = '24 GB · 81% USED';
      if (num) num.textContent = '19.4 GB';
      if (b2) b2.style.width = '24%';
      if (b3) b3.style.width = '14%';
      if (desc) desc.textContent = '释放冷缓存防 OOM，绝不杀活跃 Agent';
      if (save) save.textContent = '可安全回收 5.5 GB';
      btn.textContent = '一键安全减压';
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 5. PRIVACY AIRLOCK SANDBOX + AIR-GAP 0 B LOCK                              */
/* -------------------------------------------------------------------------- */
const NK_SCENES: Record<string, { raw: string; masked: string; restored: string; tag: string; bytes: string }> = {
  apikey: {
    raw: '校验生产结算密钥 <span class="nk-tok-raw">sk-live-9f8e7d6c5b4a3210</span> 的回调延迟与签名头完整性。',
    masked: '校验生产结算密钥 <span class="nk-tok-mask">[LX_KEY_01]</span> 的回调延迟与签名头完整性。',
    restored: '毫秒还原完成：密钥 <span class="nk-tok-raw">sk-live-9f8e7d6c5b4a3210</span> 验签通过，超时位于下游重试池。',
    tag: '[LX_KEY_01]',
    bytes: '1.4 KB',
  },
  ip: {
    raw: '连接内网数据库 <span class="nk-tok-raw">10.24.8.19</span> 分析慢 SQL 并输出并发索引语句。',
    masked: '连接内网数据库 <span class="nk-tok-mask">[LX_IP_02]</span> 分析慢 SQL 并输出并发索引语句。',
    restored: '已针对 <span class="nk-tok-raw">10.24.8.19</span> 输出零锁表索引迁移脚本，待本机审批执行。',
    tag: '[LX_IP_02]',
    bytes: '1.1 KB',
  },
  codename: {
    raw: '汇总机密代号 <span class="nk-tok-raw">Project-Hyperion-Q4</span> 的周会纪要并更新本地 Memory Wiki。',
    masked: '汇总机密代号 <span class="nk-tok-mask">[LX_PROJ_03]</span> 的周会纪要并更新本地 Memory Wiki。',
    restored: '<span class="nk-tok-raw">Project-Hyperion-Q4</span> 风险与行动项已归档至本机 Markdown 知识图谱。',
    tag: '[LX_PROJ_03]',
    bytes: '1.6 KB',
  },
};

function initAirlock() {
  const chips = document.getElementById('nk-airlock-chips');
  const lockBtn = document.getElementById('nk-airgap-btn');
  const egressEl = document.getElementById('nk-egress-stat');
  const rawEl = document.getElementById('nk-al-raw');
  const maskedEl = document.getElementById('nk-al-masked');
  const restoredEl = document.getElementById('nk-al-restored');
  const wireTag = document.getElementById('nk-al-wire-tag');
  const restoreTag = document.getElementById('nk-al-restore-tag');
  const wireLine = document.getElementById('nk-wire-line');
  const wireDot = document.getElementById('nk-wire-dot');
  const wireCut = document.getElementById('nk-wire-cut');
  const cloudTag = document.getElementById('nk-cloud-tag');
  const cloudSub = document.getElementById('nk-cloud-sub');

  let scene = 'apikey';
  let locked = false;

  function render() {
    const s = NK_SCENES[scene];
    if (rawEl) rawEl.innerHTML = s.raw;
    if (restoredEl) restoredEl.innerHTML = s.restored;

    if (locked) {
      if (maskedEl) {
        maskedEl.innerHTML = '<span class="nk-tok-cut">AIR-GAP 0 B 硬锁生效</span> · 四进程纯本地离线推理，所有公网流量强制阻断归零。';
      }
      if (lockBtn) lockBtn.textContent = 'Air-Gap 0 B 纯本地硬锁：已开启';
      lockBtn?.setAttribute('aria-pressed', 'true');
      if (egressEl) {
        egressEl.textContent = '0 B（四进程纯本地离线）';
        egressEl.classList.add('is-locked');
      }
      if (wireTag) wireTag.textContent = '0 B 硬阻断';
      if (restoreTag) restoreTag.textContent = '纯本地直出';
      wireLine?.setAttribute('stroke', '#d30005');
      wireDot?.setAttribute('opacity', '0');
      wireCut?.setAttribute('opacity', '1');
      if (cloudTag) cloudTag.textContent = 'BLOCKED';
      if (cloudSub) cloudSub.textContent = 'EGRESS: 0 B';
    } else {
      if (maskedEl) maskedEl.innerHTML = s.masked;
      if (lockBtn) lockBtn.textContent = 'Air-Gap 0 B 纯本地硬锁：关闭';
      lockBtn?.setAttribute('aria-pressed', 'false');
      if (egressEl) {
        egressEl.textContent = `${s.bytes}（已脱敏 · 0 明文）`;
        egressEl.classList.remove('is-locked');
      }
      if (wireTag) wireTag.textContent = 'RAM 双向脱敏';
      if (restoreTag) restoreTag.textContent = 'SSE 毫秒还原';
      wireLine?.setAttribute('stroke', '#111111');
      wireDot?.setAttribute('opacity', '1');
      wireCut?.setAttribute('opacity', '0');
      if (cloudTag) cloudTag.textContent = s.tag;
      if (cloudSub) cloudSub.textContent = 'ZERO SECRETS';
    }
  }

  chips?.querySelectorAll<HTMLButtonElement>('.nk-chip').forEach((c) => {
    c.addEventListener('click', () => {
      scene = c.dataset.scene || 'apikey';
      chips.querySelectorAll('.nk-chip').forEach((b) => {
        const a = b === c;
        b.classList.toggle('is-active', a);
        b.setAttribute('aria-selected', String(a));
      });
      render();
    });
  });

  const wireDotTween = wireDot
    ? manageInfiniteTween(
        wireDot,
        gsap.fromTo(wireDot, { attr: { cx: 112 } }, { attr: { cx: 206 }, duration: 1.4, repeat: -1, ease: 'none' })
      )
    : null;

  lockBtn?.addEventListener('click', () => {
    locked = !locked;
    wireDotTween?.setPaused(locked);
    render();
  });

  render();
}

/* -------------------------------------------------------------------------- */
/* 6. HARDWARE PLP GRID (6 VERIFIED TIERS)                                    */
/* -------------------------------------------------------------------------- */
const NK_HW = [
  { p: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, score: '31.5', eq: '≈ Gemini 2.5 Pro', dot: '#0a7281' },
  { p: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: '53.4', eq: '≈ Claude Sonnet 4.6', dot: '#beaffd' },
  { p: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, score: '54.2', eq: '≈ Claude Sonnet 4.6', dot: '#beaffd' },
  { p: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, score: '53.9', eq: '≈ Claude Sonnet 4.6', dot: '#111111' },
  { p: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, score: '53.9', eq: '≈ Claude Sonnet 4.6', dot: '#111111' },
  { p: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: '58.8', eq: '≈ Claude Opus 4.6', dot: '#ed1aa0' },
];

function initHardwareCatalog() {
  const grid = document.getElementById('nk-hw-grid');
  const chips = document.getElementById('nk-bench-chips');
  if (!grid) return;

  function render(filter: string) {
    const items = filter === 'all' ? NK_HW : NK_HW.filter((h) => h.p === filter);
    grid!.innerHTML = items
      .map((item) => {
        const w = Math.min(100, Math.round((item.tps / 135) * 100));
        return `<article class="nk-hw-card">
          <div class="nk-hw-stage">
            <div class="nk-hw-stage-top">
              <span class="nk-badge-promo">${item.eq}</span>
              <span class="nk-swatch-mini"><i style="background:${item.dot}"></i><i style="background:#111111"></i></span>
            </div>
            <div class="nk-hw-tps-num">${item.tps}<small>tok/s</small></div>
            <div class="nk-hw-meter"><i style="width:${w}%"></i></div>
          </div>
          <div class="nk-hw-meta">
            <strong>${item.hw}</strong>
            <span>${item.model}</span>
            <span class="nk-hw-score">SimplexAI ${item.score}</span>
          </div>
        </article>`;
      })
      .join('');
  }

  chips?.querySelectorAll<HTMLButtonElement>('.nk-chip').forEach((c) => {
    c.addEventListener('click', () => {
      chips.querySelectorAll('.nk-chip').forEach((b) => {
        const a = b === c;
        b.classList.toggle('is-active', a);
        b.setAttribute('aria-selected', String(a));
      });
      render(c.dataset.filter || 'all');
    });
  });

  render('all');
}

/* -------------------------------------------------------------------------- */
/* 7. INSTALL & SHA-256 HASH-LOCK APPROVAL                                    */
/* -------------------------------------------------------------------------- */
const NK_OS: Record<string, { pkg: string; desc: string; cmd: string }> = {
  macos: {
    pkg: 'macOS Apple Silicon (.dmg)',
    desc: '原生 Apple Silicon 安装包，支持 LINGERX_DRY_RUN=1 零副作用预检并保留 ~/.lingerx。',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    pkg: 'Windows x64 (setup.exe / portable.zip)',
    desc: '内置 PowerShell & Git Bash，无需 WSL 与 UAC，强制执行 SHA-256 校验。',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    pkg: 'Linux x64 (.tar.gz / Docker Compose)',
    desc: '支持原生 .tar.gz 二进制与 Docker Compose 编排，零 sudo 权限部署。',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    pkg: 'Android (.apk) + iOS TestFlight',
    desc: '移动端伴侣实时同步 Live Center 审批与 SHA-256 载荷哈希锁。',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | LINGERX_TARGET=mobile sh',
  },
};

function initInstall() {
  const osChips = document.getElementById('nk-os-chips');
  const pkgEl = document.getElementById('nk-os-pkg');
  const descEl = document.getElementById('nk-os-desc');
  const cmdEl = document.getElementById('nk-install-cmd');
  const copyBtn = document.getElementById('nk-copy-btn');
  const dryBtn = document.getElementById('nk-dryrun-btn');
  const dryState = document.getElementById('nk-dryrun-state');
  const dryOut = document.getElementById('nk-dryrun-out');

  let os = 'macos';
  let timer: number | undefined;

  osChips?.querySelectorAll<HTMLButtonElement>('.nk-chip').forEach((c) => {
    c.addEventListener('click', () => {
      os = c.dataset.os || 'macos';
      osChips.querySelectorAll('.nk-chip').forEach((b) => {
        const a = b === c;
        b.classList.toggle('is-active', a);
        b.setAttribute('aria-selected', String(a));
      });
      const item = NK_OS[os];
      if (pkgEl) pkgEl.textContent = item.pkg;
      if (descEl) descEl.textContent = item.desc;
      if (cmdEl) cmdEl.textContent = item.cmd;
    });
  });

  copyBtn?.addEventListener('click', () => {
    navigator.clipboard?.writeText(NK_OS[os].cmd).catch(() => {});
    const old = copyBtn.textContent;
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => {
      copyBtn.textContent = old;
    }, 1400);
  });

  dryBtn?.addEventListener('click', () => {
    if (!dryOut || !dryState) return;
    if (timer) window.clearInterval(timer);

    const lines = [
      `$ LINGERX_DRY_RUN=1 ${NK_OS[os].cmd}`,
      '[edge] Connecting Cloudflare Worker Ed25519 verifier (Fail-Closed)...',
      '[key ] Pinned PubKey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[sig ] Ed25519 signature VALID for LingerX v0.13.0',
      '[hash] SHA-256 artifact checksum MATCHED',
      '[dir ] ~/.lingerx preserved · zero side effects',
      '[ok  ] DRY-RUN PASSED — ready for native install.',
    ];

    dryState.textContent = 'VERIFYING';
    dryOut.textContent = '';

    if (prefersReduced) {
      dryOut.textContent = lines.join('\n');
      dryState.textContent = 'VERIFIED ✓';
      return;
    }

    let i = 0;
    timer = window.setInterval(() => {
      dryOut.textContent += (i === 0 ? '' : '\n') + lines[i];
      i++;
      if (i >= lines.length) {
        window.clearInterval(timer);
        dryState.textContent = 'VERIFIED ✓';
      }
    }, 210);
  });

  // SHA-256 Hash-Lock Approval Card
  const stateEl = document.getElementById('nk-hash-state');
  const payloadEl = document.getElementById('nk-hash-payload');
  const computedEl = document.getElementById('nk-hash-computed');
  const feedbackEl = document.getElementById('nk-hash-feedback');
  const approveBtn = document.getElementById('nk-approve-btn');
  const tamperBtn = document.getElementById('nk-tamper-btn');
  const resetBtn = document.getElementById('nk-reset-btn');

  const CLEAN_P = '{"target":"prod","release":"v0.13.0","verified":true}';
  const BAD_P = '{"target":"prod","release":"v0.13.0","verified":trve}';
  const CLEAN_H = '7c3e91a4b2d80f6541e2c9a7b3d5f1082e4a6c8d9f0b1a2c3e4d5f6a7b8c9d01';
  const BAD_H = 'e904a1b8c7d2305f19a8c4e6b2d0713f8a5c2e9d401b6f3a8c7e2d1904b5a6c2';

  let tampered = false;

  function reset() {
    tampered = false;
    if (payloadEl) payloadEl.textContent = CLEAN_P;
    if (computedEl) {
      computedEl.textContent = CLEAN_H;
      computedEl.classList.remove('is-mismatch');
    }
    if (stateEl) {
      stateEl.textContent = '待人工审批';
      stateEl.className = 'nk-approval-state';
    }
    if (feedbackEl) {
      feedbackEl.textContent = '摘要一致（Verified Match）。可点击“批准放行”或“模拟 1-bit 篡改”测试熔断。';
      feedbackEl.classList.remove('is-tripped');
    }
  }

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      if (feedbackEl) {
        feedbackEl.textContent = '放行已阻断：检测到 1-bit 篡改，必须重置并重新核验 SHA-256 摘要。';
        feedbackEl.classList.add('is-tripped');
      }
      return;
    }
    if (stateEl) {
      stateEl.textContent = '已批准放行 ✓';
      stateEl.className = 'nk-approval-state is-approved';
    }
    if (feedbackEl) {
      feedbackEl.textContent = 'SHA-256 载荷锁已确认，单次外发令牌签发成功并记入透明审计日志。';
      feedbackEl.classList.remove('is-tripped');
    }
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    if (payloadEl) payloadEl.textContent = BAD_P;
    if (computedEl) {
      computedEl.textContent = BAD_H;
      computedEl.classList.add('is-mismatch');
    }
    if (stateEl) {
      stateEl.textContent = 'FAIL-CLOSED 熔断';
      stateEl.className = 'nk-approval-state is-tripped';
    }
    if (feedbackEl) {
      feedbackEl.textContent = '检测到 1-bit 篡改（"true" → "trve"），SHA-256 摘要失配！外发通道已强制熔断阻断。';
      feedbackEl.classList.add('is-tripped');
    }
  });

  resetBtn?.addEventListener('click', reset);
}

/* -------------------------------------------------------------------------- */
/* 8. GSAP SCROLL CHOREOGRAPHY (NO STUCK OPACITY)                             */
/* -------------------------------------------------------------------------- */
function initScroll() {
  if (prefersReduced) return;

  gsap.from('.nk-product-card', {
    y: 24,
    duration: 0.6,
    stagger: 0.08,
    ease: 'power2.out',
    clearProps: 'transform',
    scrollTrigger: { trigger: '.nk-product-grid-4', start: 'top 86%', once: true },
  });

  document.querySelectorAll<HTMLElement>('.nk-bar-bg i').forEach((bar) => {
    const pct = bar.dataset.pct || '50';
    gsap.fromTo(
      bar,
      { width: '0%' },
      {
        width: `${pct}%`,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: { trigger: bar.closest('.nk-compare-col'), start: 'top 86%', once: true },
      }
    );
  });
}

initHeroCanvas();
initPolyStudio();
initMemoryCard();
initAirlock();
initHardwareCatalog();
initInstall();
initScroll();

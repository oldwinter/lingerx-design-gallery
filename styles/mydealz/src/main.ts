import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------------------------------
   1. Signature mydealz Hot/Cold Crowd Temperature Voting
--------------------------------------------------------- */
const totalHeatEl = document.getElementById('md-total-heat');

function syncTotalHeat() {
  let sum = 0;
  document.querySelectorAll<HTMLElement>('.temperature-control').forEach((ctrl) => {
    sum += Number(ctrl.dataset.tempVal || '0');
  });
  if (totalHeatEl) totalHeatEl.textContent = `${sum.toLocaleString('en-US')}°`;
}

document.querySelectorAll<HTMLElement>('.temperature-control').forEach((ctrl) => {
  const reading = ctrl.querySelector<HTMLElement>('.temp-reading');
  const btnUp = ctrl.querySelector<HTMLButtonElement>('.temp-up');
  const btnDown = ctrl.querySelector<HTMLButtonElement>('.temp-down');

  const updateTemp = (delta: number) => {
    const next = Number(ctrl.dataset.tempVal || '1000') + delta;
    ctrl.dataset.tempVal = String(next);
    if (reading) {
      reading.textContent = `${next}°`;
      reading.classList.remove('is-hot', 'is-warm', 'is-cold');
      if (next >= 1000) reading.classList.add('is-hot');
      else if (next >= 0) reading.classList.add('is-warm');
      else reading.classList.add('is-cold');
      if (!prefersReducedMotion) {
        gsap.fromTo(reading, { scale: 1.24 }, { scale: 1, duration: 0.22, ease: 'back.out(2)' });
      }
    }
    syncTotalHeat();
  };

  btnUp?.addEventListener('click', () => updateTemp(12));
  btnDown?.addEventListener('click', () => updateTemp(-12));
});
syncTotalHeat();

/* ---------------------------------------------------------
   2. Live Search Pill Filtering across Feed Deal Cards
--------------------------------------------------------- */
const searchInput = document.getElementById('feed-search-input') as HTMLInputElement | null;
const searchForm = document.getElementById('feed-search-form');
searchForm?.addEventListener('submit', (e) => e.preventDefault());

searchInput?.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  document.querySelectorAll<HTMLElement>('.deal-card[data-search]').forEach((card) => {
    const hay = `${card.dataset.search || ''} ${card.textContent || ''}`.toLowerCase();
    card.classList.toggle('is-dimmed', Boolean(q) && !hay.includes(q));
  });
});

/* ---------------------------------------------------------
   3. Hero 60fps Canvas — Live Deal Heat & Token Cost Savings
--------------------------------------------------------- */
function initHeroCanvas() {
  const canvas = document.getElementById('mydealz-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(220, rect.width);
    h = Math.max(170, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let t = 0;
  const draw = (isStatic = true) => {
    ctx.clearRect(0, 0, w, h);

    // Subtle cool-gray grid
    ctx.strokeStyle = '#edf0f3';
    ctx.lineWidth = 1;
    for (let y = 32; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Center Thermometer Arc Gauge
    const cx = w * 0.5;
    const cy = h * 0.58;
    const r = Math.min(w, h) * 0.34;

    // Background gauge arc
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.85, Math.PI * 2.15);
    ctx.strokeStyle = '#dfe1e4';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Active Deal-Green to Hot-Red arc sweep
    const sweep = 0.82 + 0.08 * Math.sin(t * 0.05);
    const endAngle = Math.PI * 0.85 + sweep * (Math.PI * 1.3);
    const grad = ctx.createLinearGradient(cx - r, cy, cx + r, cy);
    grad.addColorStop(0, '#034eb1');
    grad.addColorStop(0.5, '#30a83c');
    grad.addColorStop(1, '#ce1736');

    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.85, endAngle);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Center live number
    ctx.textAlign = 'center';
    ctx.font = '700 26px Mulish, sans-serif';
    ctx.fillStyle = '#ce1736';
    ctx.fillText('2026°', cx, cy + 4);

    ctx.font = '700 11px Mulish, sans-serif';
    ctx.fillStyle = '#197e25';
    ctx.fillText('LOCAL 125B · ¥0.00', cx, cy + 22);

    // Bottom live throughput bars (mydealz green)
    const barCount = 14;
    const bw = (w - 36) / barCount;
    for (let i = 0; i < barCount; i++) {
      const val = 8 + Math.abs(Math.sin(t * 0.06 + i * 0.55)) * 18;
      ctx.fillStyle = i > 10 ? '#ce1736' : '#30a83c';
      ctx.beginPath();
      ctx.roundRect(18 + i * bw, h - 10 - val, Math.max(4, bw - 4), val, 2);
      ctx.fill();
    }

    if (!isStatic) {
      t += 1;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}
initHeroCanvas();

/* ---------------------------------------------------------
   4. Module 1 — PolyStrata MoE + BasinKV
--------------------------------------------------------- */
interface MdPolyTier {
  toks: number;
  dflash?: number;
  label: string;
  ctx: string;
  hot: number;
  warm: number;
  cold: number;
  save: string;
  speed: number;
}

const mdPolyTiers: Record<string, MdPolyTier> = {
  '8gb': {
    toks: 88.4,
    label: '<strong>Qwen4-35B-A3B</strong> · 8 GB 显存 (82–94 tok/s)',
    ctx: '128K Context',
    hot: 34,
    warm: 48,
    cold: 18,
    save: '-78% 显存占用',
    speed: 1.4,
  },
  '12gb': {
    toks: 45.5,
    label: '<strong>Qwen3.8-Flash-Next (125B)</strong> · RTX 3060 12 GB + 64 GB RAM',
    ctx: '128K Context',
    hot: 28,
    warm: 54,
    cold: 18,
    save: '-76% 显存占用',
    speed: 1.0,
  },
  '24gb': {
    toks: 191.0,
    dflash: 399.0,
    label: '<strong>Qwen4-35B-A3B</strong> · RTX 4090 D 24 GB (131–191 / DFlash2 399)',
    ctx: '256K Context',
    hot: 68,
    warm: 24,
    cold: 8,
    save: '-82% KV 峰值',
    speed: 2.0,
  },
  m5: {
    toks: 105.0,
    label: '<strong>Qwen4-35B-A3B</strong> · Apple M5 Ultra 统一内存',
    ctx: '256K Context',
    hot: 82,
    warm: 14,
    cold: 4,
    save: '-80% 带宽压力',
    speed: 1.5,
  },
};

let activeMdTier = '12gb';
let mdDflash = false;
const mdCounter = { v: 45.5 };

const mdPolyToks = document.getElementById('md-poly-toks');
const mdPolySave = document.getElementById('md-poly-save');
const mdPolyCtxPill = document.getElementById('md-poly-ctx-pill');
const mdPolyModelLabel = document.getElementById('md-poly-model-label');
const mdPolyWindow = document.getElementById('md-poly-window');
const mdHotPct = document.getElementById('md-hot-pct');
const mdWarmPct = document.getElementById('md-warm-pct');
const mdColdPct = document.getElementById('md-cold-pct');
const mdHotBar = document.getElementById('md-hot-bar');
const mdWarmBar = document.getElementById('md-warm-bar');
const mdColdBar = document.getElementById('md-cold-bar');
const mdDflashCheck = document.getElementById('md-dflash-check') as HTMLInputElement | null;

function renderMdPoly() {
  const t = mdPolyTiers[activeMdTier];
  const target = activeMdTier === '24gb' && mdDflash && t.dflash ? t.dflash : t.toks;

  if (prefersReducedMotion) {
    mdCounter.v = target;
    if (mdPolyToks) mdPolyToks.textContent = `${target >= 100 && Number.isInteger(target) ? target : target.toFixed(1)} tok/s`;
  } else {
    gsap.to(mdCounter, {
      v: target,
      duration: 0.45,
      ease: 'power2.out',
      onUpdate: () => {
        if (mdPolyToks) {
          const val = target >= 100 && Number.isInteger(target) ? Math.round(mdCounter.v) : mdCounter.v.toFixed(1);
          mdPolyToks.textContent = `${val} tok/s`;
        }
      },
    });
  }

  if (mdPolySave) mdPolySave.textContent = t.save;
  if (mdPolyCtxPill) mdPolyCtxPill.textContent = t.ctx;
  if (mdPolyWindow) mdPolyWindow.textContent = t.ctx;
  if (mdPolyModelLabel) {
    mdPolyModelLabel.innerHTML =
      activeMdTier === '24gb' && mdDflash
        ? '<strong>Qwen4-35B-A3B + DFlash2 投机解码</strong> · RTX 4090 D 峰值 399 tok/s'
        : t.label;
  }
  if (mdHotPct) mdHotPct.textContent = `${t.hot}%`;
  if (mdWarmPct) mdWarmPct.textContent = `${t.warm}%`;
  if (mdColdPct) mdColdPct.textContent = `${t.cold}%`;
  if (mdHotBar) mdHotBar.style.width = `${t.hot}%`;
  if (mdWarmBar) mdWarmBar.style.width = `${t.warm}%`;
  if (mdColdBar) mdColdBar.style.width = `${t.cold}%`;
}

document.querySelectorAll<HTMLButtonElement>('[data-md-tier]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeMdTier = btn.dataset.mdTier || '12gb';
    document.querySelectorAll<HTMLButtonElement>('[data-md-tier]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    renderMdPoly();
  });
});

mdDflashCheck?.addEventListener('change', () => {
  mdDflash = Boolean(mdDflashCheck.checked);
  if (mdDflash && activeMdTier !== '24gb') {
    activeMdTier = '24gb';
    document.querySelectorAll<HTMLButtonElement>('[data-md-tier]').forEach((b) => {
      const is24 = b.dataset.mdTier === '24gb';
      b.classList.toggle('is-active', is24);
      b.setAttribute('aria-selected', String(is24));
    });
  }
  renderMdPoly();
});

function initMdPolyCanvas() {
  const canvas = document.getElementById('mydealz-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(260, rect.width);
    h = Math.max(220, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let tick = 0;
  const draw = (isStatic = true) => {
    const t = mdPolyTiers[activeMdTier];
    const mult = activeMdTier === '24gb' && mdDflash ? 1.8 : 1.0;
    const speed = t.speed * mult;

    ctx.clearRect(0, 0, w, h);

    // 3 Expert Lanes (light deal-card aesthetic)
    const lanes = [
      { label: `HOT VRAM ${t.hot}%`, count: Math.max(3, Math.round((t.hot / 100) * 16)), color: '#30a83c', bg: '#defde4' },
      { label: `WARM RAM ${t.warm}%`, count: Math.max(2, Math.round((t.warm / 100) * 16)), color: '#034eb1', bg: '#eef4fc' },
      { label: `COLD NVMe ${t.cold}%`, count: Math.max(1, 16 - Math.round(((t.hot + t.warm) / 100) * 16)), color: '#6b6d70', bg: '#f3f5f7' },
    ];

    lanes.forEach((ln, idx) => {
      const y = 12 + idx * 42;
      ctx.fillStyle = ln.bg;
      ctx.strokeStyle = '#dfe1e4';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(10, y, w - 20, 34, 6);
      ctx.fill();
      ctx.stroke();

      ctx.font = '700 11px Mulish, sans-serif';
      ctx.fillStyle = ln.color;
      ctx.textAlign = 'left';
      ctx.fillText(ln.label, 20, y + 21);

      const startX = Math.min(136, w * 0.36);
      const avail = w - startX - 20;
      const bw = Math.max(10, Math.min(24, (avail - ln.count * 4) / Math.max(1, ln.count)));
      for (let i = 0; i < ln.count; i++) {
        const pulse = 0.55 + 0.45 * Math.sin(tick * 0.06 * speed + i * 0.8 + idx);
        ctx.fillStyle = ln.color;
        ctx.globalAlpha = 0.4 + pulse * 0.6;
        ctx.beginPath();
        ctx.roundRect(startX + i * (bw + 4), y + 8, bw, 18, 4);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });

    // Bottom BasinKV Curve
    const cTop = 152;
    const cBot = h - 16;
    const cLeft = 16;
    const cRight = w - 16;
    const cW = cRight - cLeft;
    const cH = Math.max(60, cBot - cTop);

    ctx.font = '700 11px Mulish, sans-serif';
    ctx.fillStyle = '#6b6d70';
    ctx.textAlign = 'left';
    ctx.fillText(`BasinKV 稀疏显存曲线 (${t.ctx})`, cLeft, cTop - 4);

    // OOM Full KV red dashed line
    ctx.beginPath();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#ce1736';
    ctx.lineWidth = 1.6;
    ctx.moveTo(cLeft, cBot - 6);
    ctx.lineTo(cRight, cTop + 8);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#ce1736';
    ctx.textAlign = 'right';
    ctx.fillText('全量 KV (OOM)', cRight, cTop - 4);

    // Deal Green BasinKV flat curve
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const r = i / 40;
      const x = cLeft + r * cW;
      const y = cBot - 8 - (1 - Math.exp(-r * 4.2)) * (cH * 0.34) + Math.sin(r * 10 - tick * 0.06 * speed) * 2;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#30a83c';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    const p = (tick * 0.009 * speed) % 1;
    const px = cLeft + p * cW;
    const py = cBot - 8 - (1 - Math.exp(-p * 4.2)) * (cH * 0.34);
    ctx.fillStyle = '#197e25';
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#197e25';
    ctx.fillText(`BasinKV 稳态 (${t.save})`, cRight, cBot - 12);

    if (!isStatic) {
      tick += 1;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}
initMdPolyCanvas();
renderMdPoly();

/* ---------------------------------------------------------
   5. Module 2 — Privacy Airlock + Air-Gap 0 B
--------------------------------------------------------- */
const mdScenarios: Record<string, { raw: string; masked: string; restored: string; hits: string; egress: string }> = {
  apikey: {
    raw: `轮换生产支付接口密钥：\nSTRIPE=<span class="t-hot">sk_live_98a7f2c4e1b09d44a8e2</span>\nOPENAI=<span class="t-hot">sk-proj-LX9021-prod-7741a</span>`,
    masked: `轮换生产支付接口密钥：\nSTRIPE=<span class="t-cold">[LX_RAM_KEY_01]</span>\nOPENAI=<span class="t-cold">[LX_RAM_KEY_02]</span>`,
    restored: `配置轮换脚本已就绪：\nSTRIPE=<span class="t-green">sk_live_98a7f2c4e1b09d44a8e2</span>\nOPENAI=<span class="t-green">sk-proj-LX9021-prod-7741a</span>`,
    hits: '2 处生产密钥',
    egress: '外发：1.4 KB 脱敏',
  },
  intranet: {
    raw: `排查私有集群连接告警：\nNODE_A=<span class="t-hot">10.24.8.19</span>:2222\nNODE_B=<span class="t-hot">10.24.8.42</span>:5432`,
    masked: `排查私有集群连接告警：\nNODE_A=<span class="t-cold">[LX_LAN_IP_01]</span>:2222\nNODE_B=<span class="t-cold">[LX_LAN_IP_02]</span>:5432`,
    restored: `定位到连接池超时，建议重载：\nNODE_A=<span class="t-green">10.24.8.19</span>:2222\nNODE_B=<span class="t-green">10.24.8.42</span>:5432`,
    hits: '2 处内网 IP',
    egress: '外发：1.1 KB 脱敏',
  },
  codename: {
    raw: `生成 Q4 研发保密周报：\n项目：<span class="t-hot">Project Obsidian-X7</span>\n客户：<span class="t-hot">星航精密制造 · 内部机密</span>`,
    masked: `生成 Q4 研发保密周报：\n项目：<span class="t-cold">[LX_CODE_01]</span>\n客户：<span class="t-cold">[LX_ORG_02]</span>`,
    restored: `周报已归档至 Memory Wiki：\n项目：<span class="t-green">Project Obsidian-X7</span>\n客户：<span class="t-green">星航精密制造 · 内部机密</span>`,
    hits: '2 处机密代号',
    egress: '外发：1.2 KB 脱敏',
  },
};

let activeMdSc = 'apikey';
let mdAirGap = false;

const mdAirRaw = document.getElementById('md-air-raw');
const mdAirMasked = document.getElementById('md-air-masked');
const mdAirRestored = document.getElementById('md-air-restored');
const mdAirHits = document.getElementById('md-air-hits');
const mdAirStatusBadge = document.getElementById('md-air-status-badge');
const mdAirEgressPill = document.getElementById('md-air-egress-pill');
const mdAirMidBox = document.getElementById('md-air-mid-box');
const mdAirMidTitle = document.getElementById('md-air-mid-title');
const mdAirMidBadge = document.getElementById('md-air-mid-badge');
const mdAirGapBtn = document.getElementById('md-airgap-btn');
const mdAuditCloud = document.getElementById('md-audit-cloud');

function renderMdAirlock(anim = false) {
  const sc = mdScenarios[activeMdSc];
  if (mdAirRaw) mdAirRaw.innerHTML = sc.raw;
  if (mdAirHits) mdAirHits.textContent = sc.hits;

  if (mdAirGap) {
    mdAirGapBtn?.classList.add('is-locked');
    mdAirMidBox?.classList.add('is-blocked');
    if (mdAirGapBtn) {
      mdAirGapBtn.textContent = '已硬锁 0 B（点击解除）';
      mdAirGapBtn.setAttribute('aria-pressed', 'true');
    }
    if (mdAirStatusBadge) mdAirStatusBadge.textContent = 'AIR-GAP 四进程离线硬锁生效';
    if (mdAirEgressPill) mdAirEgressPill.textContent = '公网出站：0 B';
    if (mdAirMidTitle) mdAirMidTitle.textContent = '02. 公网已硬断 (0 B)';
    if (mdAirMidBadge) mdAirMidBadge.textContent = '0 B 阻断';
    if (mdAirMasked) {
      mdAirMasked.innerHTML = `<span class="t-hot">AIR-GAP LOCKED · 0 B</span>\n四进程网络隔离生效：\n• core → 127.0.0.1\n• polystrata → LOCAL GPU\n• cloud → DROPPED`;
    }
    if (mdAirRestored) mdAirRestored.innerHTML = sc.restored;
    if (mdAuditCloud) mdAuditCloud.textContent = '云端模型 · 0 B 硬阻断';
  } else {
    mdAirGapBtn?.classList.remove('is-locked');
    mdAirMidBox?.classList.remove('is-blocked');
    if (mdAirGapBtn) {
      mdAirGapBtn.textContent = '开启 Air-Gap 0 B 硬锁';
      mdAirGapBtn.setAttribute('aria-pressed', 'false');
    }
    if (mdAirStatusBadge) mdAirStatusBadge.textContent = '纯易失 RAM · 原词永不离机';
    if (mdAirEgressPill) mdAirEgressPill.textContent = sc.egress;
    if (mdAirMidTitle) mdAirMidTitle.textContent = '02. 云端出站载荷';
    if (mdAirMidBadge) mdAirMidBadge.textContent = 'RAM 已脱敏';
    if (mdAirMasked) mdAirMasked.innerHTML = sc.masked;
    if (mdAirRestored) mdAirRestored.innerHTML = sc.restored;
    if (mdAuditCloud) mdAuditCloud.textContent = '云端模型 · RAM 脱敏';
  }

  if (anim && !prefersReducedMotion) {
    gsap.fromTo('.air-box', { y: 6, opacity: 0.78 }, { y: 0, opacity: 1, duration: 0.28, stagger: 0.06, ease: 'power2.out' });
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-md-sc]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeMdSc = btn.dataset.mdSc || 'apikey';
    document.querySelectorAll<HTMLButtonElement>('[data-md-sc]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    renderMdAirlock(true);
  });
});

mdAirGapBtn?.addEventListener('click', () => {
  mdAirGap = !mdAirGap;
  renderMdAirlock(true);
});

document.getElementById('md-air-replay')?.addEventListener('click', () => renderMdAirlock(true));
renderMdAirlock(false);

/* ---------------------------------------------------------
   6. Module 3 — 6-Tier Hardware Benchmarks Table
--------------------------------------------------------- */
const mdHwData = [
  { vendor: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, text: '41 tok/s', score: '31.5', tier: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, text: '29.9 tok/s', score: '53.4', tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, text: '30 tok/s', score: '54.2', tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, text: '50 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, text: '68 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, text: '128.5 tok/s', score: '58.8', tier: '≈ Claude Opus 4.6' },
];

const mdHwTbody = document.getElementById('md-hw-tbody');

function renderMdHw(filter: string) {
  if (!mdHwTbody) return;
  const rows = filter === 'all' ? mdHwData : mdHwData.filter((r) => r.vendor === filter);
  mdHwTbody.innerHTML = rows
    .map((r) => {
      const pct = Math.min(100, Math.round((r.speed / 128.5) * 100));
      return `
        <tr>
          <td class="hw-cell-bold">${r.hw}</td>
          <td class="hw-cell-mono">${r.model}</td>
          <td class="hw-cell-speed">
            <div>${r.text}</div>
            <div class="hw-mini-bar"><div style="width:${pct}%"></div></div>
          </td>
          <td class="hw-cell-bold">${r.score}</td>
          <td><span class="discount-badge">${r.tier}</span></td>
        </tr>
      `;
    })
    .join('');
}

document.querySelectorAll<HTMLButtonElement>('[data-md-hw]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.mdHw || 'all';
    document.querySelectorAll<HTMLButtonElement>('[data-md-hw]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    renderMdHw(f);
  });
});
renderMdHw('all');

/* ---------------------------------------------------------
   7. Module 4 — 4-Platform Install + Ed25519 Dry-Run + SHA-256
--------------------------------------------------------- */
const mdPlats: Record<string, { cmd: string; note: string; pkg: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'macOS Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 校验 · 保留 ~/.lingerx',
    pkg: 'lingerx-0.13.0-darwin-arm64.dmg',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash · 无需 WSL · 免 UAC',
    pkg: 'lingerx-0.13.0-win-x64-setup.exe',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'Linux x64 (.tar.gz / Docker Compose) · 免 root · 强制 SHA-256 校验',
    pkg: 'lingerx-0.13.0-linux-x64.tar.gz',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/mobile  # Android .apk & iOS TestFlight',
    note: 'Android (.apk) + iOS TestFlight · 局域网端到端加密直连桌面节点',
    pkg: 'lingerx-0.13.0-android-arm64.apk',
  },
};

let activeMdPlat = 'macos';
const mdPlatNote = document.getElementById('md-plat-note');
const mdInstallCmd = document.getElementById('md-install-cmd');
const mdCopyBtn = document.getElementById('md-copy-btn');
const mdSideCopy = document.getElementById('md-side-copy');
const mdDryBtn = document.getElementById('md-dry-btn');
const mdDryLog = document.getElementById('md-dry-log');

document.querySelectorAll<HTMLButtonElement>('[data-md-plat]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeMdPlat = btn.dataset.mdPlat || 'macos';
    document.querySelectorAll<HTMLButtonElement>('[data-md-plat]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    const p = mdPlats[activeMdPlat];
    if (mdPlatNote) mdPlatNote.textContent = p.note;
    if (mdInstallCmd) mdInstallCmd.textContent = p.cmd;
  });
});

function copyCmd(text: string, btn: HTMLElement | null, orig: string) {
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).catch(() => {});
  if (btn) {
    btn.textContent = '已复制 ✓';
    window.setTimeout(() => {
      btn.textContent = orig;
    }, 1500);
  }
}

mdCopyBtn?.addEventListener('click', () => copyCmd(mdPlats[activeMdPlat].cmd, mdCopyBtn, '复制口令'));
mdSideCopy?.addEventListener('click', () =>
  copyCmd('curl -fsSL https://lingerx.oldwinter.top/install.sh | sh', mdSideCopy, '一键复制安装命令')
);

let mdDryTimers: number[] = [];
mdDryBtn?.addEventListener('click', () => {
  if (!mdDryLog) return;
  mdDryTimers.forEach((id) => window.clearTimeout(id));
  mdDryTimers = [];
  const p = mdPlats[activeMdPlat];
  const lines = [
    `<span class="dt-dim">$ LINGERX_DRY_RUN=1 ${p.cmd}</span>`,
    `<strong class="text-green">[edge-worker]</strong> Fail-Closed Ed25519 fetch: ${p.pkg}.sig`,
    `<strong class="text-green">[ed25519]</strong> PINNED_PUBKEY = a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c`,
    `<strong class="text-green">[ed25519]</strong> Signature VALID · SHA-256 checksum verified`,
    `<strong class="text-green">[PASS]</strong> 零副作用预检通过，~/.lingerx 配置安全保留。`,
  ];
  mdDryLog.innerHTML = '';
  lines.forEach((l, i) => {
    const id = window.setTimeout(() => {
      const div = document.createElement('div');
      div.innerHTML = l;
      mdDryLog.appendChild(div);
    }, prefersReducedMotion ? 0 : i * 210);
    mdDryTimers.push(id);
  });
});

/* SHA-256 Approval Card */
const MD_CLEAN_JSON = `{
  "action": "publish_release_alert",
  "target": "team-ops@local.dev",
  "airlock_scrubbed": true,
  "cloud_cost_cny": 0.00
}`;

const MD_BAD_JSON = `{
  "action": "publish_release_alert",
  "target": "team-ops@loca1.dev",
  "airlock_scrubbed": true,
  "cloud_cost_cny": 0.00
}`;

const mdApBox = document.getElementById('md-ap-box');
const mdApBadge = document.getElementById('md-ap-badge');
const mdApJson = document.getElementById('md-ap-json');
const mdApExp = document.getElementById('md-ap-exp');
const mdApAct = document.getElementById('md-ap-act');
const mdApMsg = document.getElementById('md-ap-msg');
const mdApApprove = document.getElementById('md-ap-approve') as HTMLButtonElement | null;
const mdApTamper = document.getElementById('md-ap-tamper');

let mdTampered = false;
let mdExpHash = '4a8c9e2f10b7d3c5e6f891a2b4c6d8e0f1a3b5c7d9e1f3a5b7c9d1e3f5a7b9c1';
let mdBadHash = 'd91e4f7a2c8b5031e6d9a2f4b8c1e3d5f7a9c0b2e4d6f8a1c3e5b7d9f0a2c4e6';

async function calcSha256(str: string): Promise<string> {
  if (window.crypto?.subtle) {
    const buf = new TextEncoder().encode(str);
    const dig = await window.crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(dig))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return str === MD_CLEAN_JSON ? mdExpHash : mdBadHash;
}

function renderMdApproval(approved = false) {
  mdApBox?.classList.remove('is-tampered', 'is-approved');
  if (mdApJson) mdApJson.textContent = mdTampered ? MD_BAD_JSON : MD_CLEAN_JSON;
  if (mdApExp) mdApExp.textContent = mdExpHash;
  if (mdApAct) mdApAct.textContent = mdTampered ? mdBadHash : mdExpHash;

  if (mdTampered) {
    mdApBox?.classList.add('is-tampered');
    if (mdApBadge) mdApBadge.textContent = 'FAIL-CLOSED 熔断';
    if (mdApMsg) mdApMsg.textContent = '1-Byte 篡改命中（local → loca1）！SHA-256 哈希失配，外发已熔断拦截！';
    if (mdApApprove) mdApApprove.disabled = true;
    if (mdApTamper) mdApTamper.textContent = '恢复合法载荷';
  } else if (approved) {
    mdApBox?.classList.add('is-approved');
    if (mdApBadge) mdApBadge.textContent = '已按哈希放行';
    if (mdApMsg) mdApMsg.textContent = 'SHA-256 字节摘要严格匹配，请求已安全放行！';
    if (mdApApprove) mdApApprove.disabled = false;
    if (mdApTamper) mdApTamper.textContent = '模拟 1-Byte 篡改熔断';
  } else {
    if (mdApBadge) mdApBadge.textContent = '待操作员审批';
    if (mdApMsg) mdApMsg.textContent = '哈希摘要一致，等待批准放行。';
    if (mdApApprove) mdApApprove.disabled = false;
    if (mdApTamper) mdApTamper.textContent = '模拟 1-Byte 篡改熔断';
  }
}

(async () => {
  mdExpHash = await calcSha256(MD_CLEAN_JSON);
  mdBadHash = await calcSha256(MD_BAD_JSON);
  renderMdApproval(false);
})();

mdApApprove?.addEventListener('click', () => {
  if (!mdTampered) renderMdApproval(true);
});

mdApTamper?.addEventListener('click', () => {
  mdTampered = !mdTampered;
  renderMdApproval(false);
});

/* ---------------------------------------------------------
   8. GSAP ScrollTrigger Bar Reveals
--------------------------------------------------------- */
function initScrollBars() {
  const fill = () => {
    document.querySelectorAll<HTMLElement>('.md-bar-fill[data-w]').forEach((el) => {
      el.style.width = `${el.dataset.w}%`;
    });
  };
  if (prefersReducedMotion) {
    fill();
    return;
  }
  ScrollTrigger.create({
    trigger: '.bench-2col',
    start: 'top 86%',
    once: true,
    onEnter: fill,
  });
}
initScrollBars();

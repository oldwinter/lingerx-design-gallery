import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. MOBILE NAVIGATION
   ========================================================================== */
const menuBtn = document.getElementById('sq-menu-btn');
const mobileNav = document.getElementById('sq-mobile-nav');
if (menuBtn && mobileNav) {
  menuBtn.addEventListener('click', () => {
    const isHidden = mobileNav.hasAttribute('hidden');
    if (isHidden) {
      mobileNav.removeAttribute('hidden');
      menuBtn.setAttribute('aria-expanded', 'true');
    } else {
      mobileNav.setAttribute('hidden', '');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });
  mobileNav.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      mobileNav.setAttribute('hidden', '');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ==========================================================================
   2. HERO BESPOKE 60FPS ARCHITECTURAL STUDIO-LIGHTING CANVAS
   Evokes Square's photographic hardware craft without neon/aurora:
   precision machined square grids, subtle studio rim-light sweep & pulse ticks.
   ========================================================================== */
function initSquareHeroCanvas() {
  const canvas = document.getElementById('sq-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 1440;
  let h = 640;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(320, Math.floor(rect.width));
    h = Math.max(460, Math.floor(rect.height));
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let t = 0;
  const render = () => {
    t += prefersReducedMotion ? 0 : 0.008;
    ctx.clearRect(0, 0, w, h);

    // Pure deep studio black base
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    // Warm studio directional keylight (subtle photographic lighting, no aurora)
    const gx = w * (0.68 + Math.sin(t * 0.7) * 0.04);
    const gy = h * 0.35;
    const keyLight = ctx.createRadialGradient(gx, gy, 10, gx, gy, Math.max(w, h) * 0.62);
    keyLight.addColorStop(0, 'rgba(0, 106, 255, 0.22)');
    keyLight.addColorStop(0.45, 'rgba(36, 44, 62, 0.14)');
    keyLight.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = keyLight;
    ctx.fillRect(0, 0, w, h);

    // Architectural square tile perspective grid (paying homage to Square's geometry)
    const tile = 72;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.065)';
    ctx.lineWidth = 1;
    for (let x = (w % tile) / 2; x < w; x += tile) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = (h % tile) / 2; y < h; y += tile) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Precision Square Blue settlement ticks travelling along horizontal rails
    for (let i = 0; i < 6; i++) {
      const rowY = Math.floor((h / 7) * (i + 1));
      const progress = (t * 0.35 + i * 0.19) % 1;
      const x = progress * (w + 180) - 90;
      const grad = ctx.createLinearGradient(x - 70, rowY, x + 8, rowY);
      grad.addColorStop(0, 'rgba(0, 106, 255, 0)');
      grad.addColorStop(1, 'rgba(74, 149, 255, 0.75)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - 70, rowY);
      ctx.lineTo(x + 8, rowY);
      ctx.stroke();

      ctx.fillStyle = '#006aff';
      ctx.fillRect(x + 6, rowY - 2.5, 5, 5);
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(render);
    }
  };
  render();
}

/* ==========================================================================
   3. POLYSTRATA + BASINKV HARDWARE TIERS & PRECISION OSCILLOSCOPE CANVAS
   ========================================================================== */
interface SqTier {
  id: string;
  eyebrow: string;
  model: string;
  tps: number;
  dflashTps: number;
  ctx: string;
  vram: number;
  ram: number;
  nvme: number;
  summary: string;
}

const SQ_TIERS: Record<string, SqTier> = {
  '8gb': {
    id: '8gb',
    eyebrow: 'ACTIVE PROFILE · 消费级 8 GB 显存',
    model: 'Qwen4-35B-A3B · BasinKV 128K',
    tps: 94.0,
    dflashTps: 142.0,
    ctx: '128K',
    vram: 64,
    ram: 28,
    nvme: 8,
    summary: '热专家驻留 8 GB VRAM（64%），BasinKV 将非活跃上下文稀疏卸载至系统内存（28%），82–94 tok/s @ 128K 零卡顿。',
  },
  '12gb': {
    id: '12gb',
    eyebrow: 'ACTIVE PROFILE · RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    tps: 45.5,
    dflashTps: 74.2,
    ctx: '128K',
    vram: 78,
    ram: 18,
    nvme: 4,
    summary: '热专家驻留 12 GB VRAM（78%），温专家异步预取于 64 GB 系统内存（18%），冷专家按需由 NVMe 零阻塞调入（4%）。',
  },
  '24gb': {
    id: '24gb',
    eyebrow: 'ACTIVE PROFILE · RTX 4090 D 24 GB + DFLASH2',
    model: 'Qwen4-35B-A3B / Qwen3.8-Flash-Next',
    tps: 191.0,
    dflashTps: 399.0,
    ctx: '256K',
    vram: 92,
    ram: 7,
    nvme: 1,
    summary: 'RTX 4090 D 24 GB 原生输出 131–191 tok/s @ 256K；开启 DFlash2 投机解码瞬间释放 399 tok/s 旗舰峰值。',
  },
  m5: {
    id: 'm5',
    eyebrow: 'ACTIVE PROFILE · APPLE M5 ULTRA 统一内存',
    model: 'Qwen4-35B-A3B Unified · 256K',
    tps: 105.0,
    dflashTps: 158.0,
    ctx: '256K',
    vram: 88,
    ram: 12,
    nvme: 0,
    summary: 'Apple M5 Ultra 统一高带宽内存省去 PCIe 搬运，256K 超长上下文持续稳定 105 tok/s，全天静音低功耗。',
  },
};

function initSqPolyStrata() {
  const eyebrowEl = document.getElementById('sq-poly-eyebrow');
  const modelEl = document.getElementById('sq-poly-model');
  const tpsEl = document.getElementById('sq-tps-num');
  const ctxEl = document.getElementById('sq-ctx-val');
  const summaryEl = document.getElementById('sq-poly-summary');
  const dflashBtn = document.getElementById('sq-dflash-btn');
  const dflashStatus = document.getElementById('sq-dflash-status');
  const canvas = document.getElementById('sq-polystrata-canvas') as HTMLCanvasElement | null;

  let active = SQ_TIERS['12gb'];
  let dflashOn = false;
  let animTps = { v: active.tps };

  const selectTier = (key: string) => {
    active = SQ_TIERS[key] || SQ_TIERS['12gb'];
    const target = dflashOn ? active.dflashTps : active.tps;
    if (eyebrowEl) eyebrowEl.textContent = active.eyebrow;
    if (modelEl) modelEl.textContent = active.model;
    if (ctxEl) ctxEl.textContent = active.ctx;
    if (summaryEl) summaryEl.textContent = active.summary;
    if (dflashStatus) {
      dflashStatus.textContent = dflashOn ? `DFlash2: 已加速 (${target} tok/s)` : 'DFlash2: 待命';
    }
    if (tpsEl) {
      gsap.to(animTps, {
        v: target,
        duration: prefersReducedMotion ? 0 : 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          tpsEl.textContent = animTps.v >= 100 ? animTps.v.toFixed(0) : animTps.v.toFixed(1);
        },
      });
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.sq-tier-card').forEach((card) => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.sq-tier-card').forEach((c) => {
        c.classList.remove('is-featured');
        c.setAttribute('aria-selected', 'false');
      });
      card.classList.add('is-featured');
      card.setAttribute('aria-selected', 'true');
      selectTier(card.dataset.tier || '12gb');
    });
  });

  if (dflashBtn) {
    dflashBtn.addEventListener('click', () => {
      dflashOn = !dflashOn;
      dflashBtn.textContent = dflashOn ? '关闭 DFlash2 投机解码' : '开启 DFlash2 投机解码';
      selectTier(active.id);
    });
  }

  selectTier('12gb');

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 900;
  let h = 240;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(280, Math.floor(rect.width));
    h = 240;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let tick = 0;
  const draw = () => {
    const mult = Math.max(0.5, Math.min(2.8, (dflashOn ? active.dflashTps : active.tps) / 80));
    tick += prefersReducedMotion ? 0 : 0.02 * mult;
    ctx.clearRect(0, 0, w, h);

    // Subtle horizontal calibration rules
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    [52, 118, 184].forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    });

    const tiers = [
      { label: `HOT VRAM ${active.vram}%`, y: 52, pct: active.vram, color: '#006aff' },
      { label: `WARM RAM ${active.ram}%`, y: 118, pct: active.ram, color: '#4a95ff' },
      { label: `COLD NVMe ${active.nvme}%`, y: 184, pct: active.nvme, color: '#707070' },
    ];

    const leftPad = 148;
    const trackW = Math.max(100, w - leftPad - 20);

    tiers.forEach((tr, idx) => {
      ctx.fillStyle = '#bbbbbb';
      ctx.font = '500 11.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(tr.label, 8, tr.y + 4);

      // Allocated bar backdrop
      const allocW = Math.max(18, (tr.pct / 100) * trackW);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fillRect(leftPad, tr.y - 12, trackW, 24);
      ctx.fillStyle = idx === 0 ? 'rgba(0, 106, 255, 0.24)' : 'rgba(74, 149, 255, 0.14)';
      ctx.fillRect(leftPad, tr.y - 12, allocW, 24);

      // Crisp Square square-blocks travelling along expert bus
      const blockCount = Math.max(1, Math.round(tr.pct / 15));
      for (let i = 0; i < blockCount; i++) {
        const p = (tick * (idx === 0 ? 1 : idx === 1 ? 0.62 : 0.34) + i / blockCount) % 1;
        const bx = leftPad + p * (trackW - 18);
        ctx.fillStyle = tr.color;
        ctx.fillRect(bx, tr.y - 7, 14, 14);
      }
    });

    // BasinKV Sparse Memory Curve at bottom
    ctx.beginPath();
    for (let x = leftPad; x <= leftPad + trackW; x += 6) {
      const n = (x - leftPad) / trackW;
      const y = 224 - Math.sin(n * 10 - tick * 2.4) * 5 - (1 - n * 0.4) * 10;
      if (x === leftPad) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#0bb634';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    if (!prefersReducedMotion) requestAnimationFrame(draw);
  };
  draw();
}

/* ==========================================================================
   4. PRIVACY AIRLOCK + AIR-GAP 0 B INTERACTIVE SANDBOX
   ========================================================================== */
const SQ_SCENES: Record<
  string,
  { raw: string; masked: string; restored: string; map: Array<[string, string]>; note: string }
> = {
  apikey: {
    raw: '校验清算 Webhook 签名：\nSTRIPE_KEY=<span class="sq-tok-sec">rk_live_9821a7c4f0</span>\nSIGNING_SEC=<span class="sq-tok-sec">whsec_7e4d11b90x</span>',
    masked:
      '校验清算 Webhook 签名：\nSTRIPE_KEY=<span class="sq-tok-mask">{{RAM_SECRET_01}}</span>\nSIGNING_SEC=<span class="sq-tok-mask">{{RAM_SECRET_02}}</span>',
    restored:
      '签名中间件已修复，请保留 <span class="sq-tok-ok">rk_live_9821a7c4f0</span> 轮换策略并校验 <span class="sq-tok-ok">whsec_7e4d11b90x</span> 时间窗。',
    map: [
      ['rk_live_9821…', '{{RAM_SECRET_01}}'],
      ['whsec_7e4d…', '{{RAM_SECRET_02}}'],
    ],
    note: '2 项生产凭据已在纯易失内存中拦截，云端仅收到占位符语义。',
  },
  ip: {
    raw: '排查对账集群延迟：\nPRIMARY=<span class="sq-tok-sec">10.24.8.19</span>:5432\nSTANDBY=<span class="sq-tok-sec">10.24.8.23</span>:5432',
    masked:
      '排查对账集群延迟：\nPRIMARY=<span class="sq-tok-mask">{{PRIVATE_IP_01}}</span>:5432\nSTANDBY=<span class="sq-tok-mask">{{PRIVATE_IP_02}}</span>:5432',
    restored:
      '主库 <span class="sq-tok-ok">10.24.8.19</span> 存在 WAL 归档抖动，建议在 <span class="sq-tok-ok">10.24.8.23</span> 启用异步流复制监测。',
    map: [
      ['10.24.8.19', '{{PRIVATE_IP_01}}'],
      ['10.24.8.23', '{{PRIVATE_IP_02}}'],
    ],
    note: '内网 IP 拓扑从未离开本机 RAM，Network Activity 五类审计实时记账 0 B 原文。',
  },
  codename: {
    raw: '整理 <span class="sq-tok-sec">Project-Meridian</span> 费率谈判底线，客户代号 <span class="sq-tok-sec">Harbor-Retail</span>，目标费率 1.45%。',
    masked:
      '整理 <span class="sq-tok-mask">{{PROJECT_ID_01}}</span> 费率谈判底线，客户代号 <span class="sq-tok-mask">{{CLIENT_ID_02}}</span>，目标费率 1.45%。',
    restored:
      '已生成 <span class="sq-tok-ok">Project-Meridian</span> 谈判备忘录，面向 <span class="sq-tok-ok">Harbor-Retail</span> 提供阶梯费率测算。',
    map: [
      ['Project-Meridian', '{{PROJECT_ID_01}}'],
      ['Harbor-Retail', '{{CLIENT_ID_02}}'],
    ],
    note: '商业机密项目代号双向映射不落盘，会话关闭后易失字典自动清零。',
  },
};

function initSqAirlock() {
  const shell = document.getElementById('sq-airlock-shell');
  const rawEl = document.getElementById('sq-raw-code');
  const maskedEl = document.getElementById('sq-masked-code');
  const restoredEl = document.getElementById('sq-restored-code');
  const mapEl = document.getElementById('sq-ram-map');
  const noteEl = document.getElementById('sq-cloud-note');
  const cloudEyebrow = document.getElementById('sq-cloud-eyebrow');
  const cloudBadge = document.getElementById('sq-cloud-badge');
  const cloudTitle = document.getElementById('sq-cloud-title');
  const boundaryText = document.getElementById('sq-boundary-text');
  const sseBadge = document.getElementById('sq-sse-badge');
  const airgapBtn = document.getElementById('sq-airgap-btn');
  const airgapText = document.getElementById('sq-airgap-text');
  const replayBtn = document.getElementById('sq-sse-replay');

  let scene = 'apikey';
  let airgap = false;
  let timer: number | null = null;

  const update = (animate = false) => {
    const data = SQ_SCENES[scene];
    if (!data || !rawEl || !maskedEl || !restoredEl || !mapEl || !noteEl) return;
    if (timer) window.clearTimeout(timer);

    rawEl.innerHTML = data.raw;
    mapEl.innerHTML = data.map.map(([k, v]) => `<span class="sq-kv-chip">${k} ⇄ ${v}</span>`).join('');

    if (airgap) {
      maskedEl.textContent =
        '[AIR-GAP 0 B 硬锁生效]\n四进程公网出站套接字已切断 (0 Bytes)。\n当前请求完全由本机 PolyStrata 引擎闭环处理。';
      noteEl.textContent = '四进程纯本地离线硬锁：公网出站总计 0 B，零外部网络请求。';
      if (cloudEyebrow) cloudEyebrow.textContent = 'STEP 02 · AIR-GAP SEVERED';
      if (cloudBadge) cloudBadge.textContent = 'BLOCKED · 0 B';
      if (cloudTitle) cloudTitle.textContent = '公网通道已物理级硬阻断';
      if (boundaryText) boundaryText.textContent = 'Air-Gap 0 B 已锁死 · 四进程纯本地推理运行中';
    } else {
      maskedEl.innerHTML = data.masked;
      noteEl.textContent = data.note;
      if (cloudEyebrow) cloudEyebrow.textContent = 'STEP 02 · EGRESS PAYLOAD';
      if (cloudBadge) cloudBadge.textContent = '0 B 原文';
      if (cloudTitle) cloudTitle.textContent = '发往云端的脱敏载荷';
      if (boundaryText) boundaryText.textContent = 'Network Activity 审计：明文出站 0 B · 易失 RAM 映射激活';
    }

    if (animate && !prefersReducedMotion) {
      if (sseBadge) sseBadge.textContent = '流式还原中…';
      restoredEl.innerHTML = '<span style="color:#707070">正在通过易失 RAM 映射表原位回填 SSE 分片…</span>';
      timer = window.setTimeout(() => {
        restoredEl.innerHTML = data.restored;
        if (sseBadge) sseBadge.textContent = airgap ? '纯本地直出' : '毫秒级已还原';
      }, 340);
    } else {
      restoredEl.innerHTML = data.restored;
      if (sseBadge) sseBadge.textContent = airgap ? '纯本地直出' : '毫秒级还原';
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.sq-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sq-tab').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      scene = btn.dataset.scene || 'apikey';
      update(true);
    });
  });

  if (airgapBtn && airgapText && shell) {
    airgapBtn.addEventListener('click', () => {
      airgap = !airgap;
      airgapBtn.classList.toggle('is-airgap', airgap);
      airgapBtn.setAttribute('aria-pressed', String(airgap));
      shell.classList.toggle('is-airgap', airgap);
      airgapText.textContent = airgap ? 'Air-Gap 0 B 硬锁：已锁死（点击解除）' : '开启 Air-Gap 0 B 纯本地硬锁';
      update(true);
    });
  }

  replayBtn?.addEventListener('click', () => update(true));
  update(false);
}

/* ==========================================================================
   5. BENCHMARKS: 6-TIER CONSUMER HARDWARE + LOCOMO + LINGER BENCHMARK
   ========================================================================== */
const BENCH_ROWS = [
  { hw: 'Mac 16 GB', vendor: 'mac', model: 'Spark-X2.6-4B Q4_K_M', tps: 41.0, score: 31.5, parity: '≈ Gemini 2.5 Pro' },
  { hw: 'Mac 24 GB', vendor: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: 53.4, parity: '≈ Claude Sonnet 4.6' },
  { hw: 'Mac 32 GB', vendor: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30.0, score: 54.2, parity: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 8 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50.0, score: 53.9, parity: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 12 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68.0, score: 53.9, parity: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 24 GB + 64 GB', vendor: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: 58.8, parity: '≈ Claude Opus 4.6' },
];

const LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, top: true },
  { name: 'Zep', val: 94.7, top: false },
  { name: 'Mem0', val: 92.5, top: false },
  { name: 'Hindsight', val: 92.0, top: false },
  { name: 'GPT-4o-mini', val: 72.9, top: false },
  { name: 'OpenAI Memory', val: 52.9, top: false },
];

const LINGER_BM = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, lbl: '55.6% (20/36)', top: true },
  { name: 'GPT-5.6-Sol', val: 41.7, lbl: '41.7%', top: false },
  { name: 'GPT-5.6-Luna', val: 22.2, lbl: '22.2%', top: false },
];

function initSqBenchmarks() {
  const tbody = document.getElementById('sq-bench-tbody');
  const locomoHost = document.getElementById('sq-locomo-bars');
  const lingerHost = document.getElementById('sq-linger-bars');

  const renderRows = (filter: string) => {
    if (!tbody) return;
    const rows = BENCH_ROWS.filter((r) => filter === 'all' || r.vendor === filter);
    tbody.innerHTML = rows
      .map((r) => {
        const wPct = Math.min(100, Math.round((r.tps / 135) * 100));
        return `
        <tr>
          <td class="td-hw">${r.hw}</td>
          <td class="td-model">${r.model}</td>
          <td>
            <div class="td-bar-wrap">
              <span class="td-bar-val">${r.tps} tok/s</span>
              <div class="td-bar-track"><div class="td-bar-fill" style="width:${wPct}%"></div></div>
            </div>
          </td>
          <td class="td-hw">${r.score.toFixed(1)}</td>
          <td><span class="td-parity">${r.parity}</span></td>
        </tr>`;
      })
      .join('');
  };

  document.querySelectorAll<HTMLButtonElement>('.sq-filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sq-filter-pill').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      renderRows(btn.dataset.filter || 'all');
    });
  });

  renderRows('all');

  if (locomoHost) {
    locomoHost.innerHTML = LOCOMO.map(
      (d) => `
      <div class="sq-bar-row ${d.top ? 'is-top' : ''}">
        <div class="sq-bar-meta"><span>${d.name}</span><span>${d.val.toFixed(1)}%</span></div>
        <div class="sq-bar-bg"><div class="sq-bar-fg" style="width:${d.val}%"></div></div>
      </div>`
    ).join('');
  }

  if (lingerHost) {
    lingerHost.innerHTML = LINGER_BM.map(
      (d) => `
      <div class="sq-bar-row ${d.top ? 'is-top' : ''}">
        <div class="sq-bar-meta"><span>${d.name}</span><span>${d.lbl}</span></div>
        <div class="sq-bar-bg"><div class="sq-bar-fg" style="width:${Math.round((d.val / 65) * 100)}%"></div></div>
      </div>`
    ).join('');
  }
}

/* ==========================================================================
   6. INSTALL COMMANDER + LINGERX_DRY_RUN=1 + SHA-256 SETTLEMENT APPROVAL SLIP
   ========================================================================== */
const SQ_OS: Record<string, { cmd: string; desc: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    desc: 'macOS Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    desc: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 内置 PowerShell & Git Bash，无需 WSL',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    desc: 'Linux x64 (.tar.gz / Docker Compose) · 免 root · Ed25519 Fail-Closed 边缘验签',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/#mobile  # Android .apk & iOS TestFlight',
    desc: 'Android (.apk) + iOS TestFlight · 移动审批 SHA-256 载荷锁与远程监控 Live Center',
  },
};

async function computeSha256(str: string): Promise<string> {
  if (window.crypto && window.crypto.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let a = 0x811c9dc5 ^ str.length;
  let b = 0x243f6a88 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    a = Math.imul(a ^ str.charCodeAt(i), 16777619);
    b = Math.imul(b ^ str.charCodeAt(i), 2246822519);
  }
  return (((a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0')).repeat(4)).slice(0, 64);
}

function initSqInstallAndApproval() {
  const inputEl = document.getElementById('sq-cmd-input') as HTMLInputElement | null;
  const descEl = document.getElementById('sq-os-desc');
  const copyBtn = document.getElementById('sq-copy-btn');
  const dryBtn = document.getElementById('sq-dryrun-btn');
  const dryLog = document.getElementById('sq-dryrun-log');

  let curOs = 'macos';
  document.querySelectorAll<HTMLButtonElement>('.sq-os-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sq-os-tab').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      curOs = btn.dataset.os || 'macos';
      const item = SQ_OS[curOs] || SQ_OS.macos;
      if (inputEl) inputEl.value = item.cmd;
      if (descEl) descEl.textContent = item.desc;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    const val = inputEl?.value || SQ_OS[curOs].cmd;
    try {
      await navigator.clipboard.writeText(val);
    } catch {
      // headless fallback
    }
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1500);
  });

  const dryLines = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[edge]   GET https://lingerx.oldwinter.top/releases/v0.13.0.sig',
    '[pubkey] a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
    '[verify] Ed25519 Fail-Closed 验签通过 · 无任何降级回退',
    '[sha256] 安装包摘要一致 · ~/.lingerx 保留 · Dry-Run 零写入退出 (code 0)',
  ];

  let timers: number[] = [];
  const runDry = (instant = false) => {
    if (!dryLog) return;
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    if (instant || prefersReducedMotion) {
      dryLog.textContent = dryLines.join('\n');
      return;
    }
    dryLog.textContent = dryLines[0];
    dryLines.slice(1).forEach((ln, i) => {
      timers.push(
        window.setTimeout(() => {
          dryLog.textContent += '\n' + ln;
        }, (i + 1) * 250)
      );
    });
  };
  dryBtn?.addEventListener('click', () => runDry(false));
  runDry(true);

  // SHA-256 Settlement Slip
  const slip = document.getElementById('sq-approval-slip');
  const statusEl = document.getElementById('sq-slip-status');
  const payloadEl = document.getElementById('sq-slip-payload');
  const lockedEl = document.getElementById('sq-hash-locked');
  const liveEl = document.getElementById('sq-hash-live');
  const noticeEl = document.getElementById('sq-slip-notice');
  const approveBtn = document.getElementById('sq-approve-btn');
  const tamperBtn = document.getElementById('sq-tamper-btn');
  const resetBtn = document.getElementById('sq-reset-btn');

  const cleanPayload = JSON.stringify(
    {
      operation: 'invoice.dispatch_summary',
      destination: 'ops@merchant.local',
      total_usd: 120,
      airlock_scrubbed: true,
      agent: 'Claude Code (L1)',
    },
    null,
    2
  );
  const badPayload = cleanPayload.replace('"total_usd": 120', '"total_usd": 920');

  let lockedDigest = '';
  let activePayload = cleanPayload;

  const renderSlip = async (state: 'pending' | 'approved' | 'tripped') => {
    if (!lockedDigest) lockedDigest = await computeSha256(cleanPayload);
    const liveDigest = await computeSha256(activePayload);
    const ok = liveDigest === lockedDigest;

    if (payloadEl) payloadEl.textContent = activePayload;
    if (lockedEl) lockedEl.textContent = lockedDigest;
    if (liveEl) {
      liveEl.textContent = liveDigest;
      liveEl.classList.toggle('is-bad', !ok);
    }

    slip?.classList.toggle('is-tripped', !ok || state === 'tripped');
    if (statusEl && noticeEl) {
      statusEl.classList.remove('is-pending', 'is-approved', 'is-tripped');
      if (!ok || state === 'tripped') {
        statusEl.classList.add('is-tripped');
        statusEl.textContent = '1-BYTE 篡改熔断';
        noticeEl.textContent =
          'FAIL-CLOSED 阻断：检测到载荷金额字段被篡改 1 字节 (120 -> 920)，SHA-256 不一致，操作已拒绝。';
      } else if (state === 'approved') {
        statusEl.classList.add('is-approved');
        statusEl.textContent = '已验签放行';
        noticeEl.textContent = 'SHA-256 载荷哈希锁核验完全一致，外发指令已安全放行并写入只读审计日志。';
      } else {
        statusEl.classList.add('is-pending');
        statusEl.textContent = '待审批';
        noticeEl.textContent = '哈希一致：点击“批准放行”完成授权，或点击“模拟 1 字节篡改”验证防篡改熔断。';
      }
    }
  };

  approveBtn?.addEventListener('click', () => void renderSlip(activePayload === cleanPayload ? 'approved' : 'tripped'));
  tamperBtn?.addEventListener('click', () => {
    activePayload = badPayload;
    void renderSlip('tripped');
  });
  resetBtn?.addEventListener('click', () => {
    activePayload = cleanPayload;
    void renderSlip('pending');
  });
  void renderSlip('pending');
}

/* ==========================================================================
   7. GSAP SCROLL CHOREOGRAPHY (Hero 100% immediate visibility)
   ========================================================================== */
function initScrollMotion() {
  if (prefersReducedMotion) return;
  gsap.from('.sq-tier-card, .sq-feature-card, .sq-pricing-card', {
    y: 20,
    duration: 0.55,
    stagger: 0.06,
    ease: 'power2.out',
    clearProps: 'transform',
    scrollTrigger: {
      trigger: '#polystrata',
      start: 'top 86%',
      once: true,
    },
  });
}

initSquareHeroCanvas();
initSqPolyStrata();
initSqAirlock();
initSqBenchmarks();
initSqInstallAndApproval();
initScrollMotion();

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. SUNO GRAINY GOLD / RED-ORANGE / MAGENTA AURA CANVAS (Hero Backdrop)     */
/* -------------------------------------------------------------------------- */
let auraEnergy = 1.0;

function initHeroAuraCanvas() {
  const canvas = document.getElementById('suno-aura-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let t = 0;

  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    w = Math.max(300, rect.width);
    h = Math.max(400, rect.height);
    canvas.width = Math.round(w * 0.65);
    canvas.height = Math.round(h * 0.65);
    ctx!.setTransform(0.65, 0, 0, 0.65, 0, 0);
  }

  function render() {
    if (!ctx) return;
    t += REDUCED_MOTION ? 0 : 0.008 * auraEnergy;
    auraEnergy += (1.0 - auraEnergy) * 0.04;

    ctx.fillStyle = '#101012';
    ctx.fillRect(0, 0, w, h);

    // Three overlapping luminous listening-room auras (gold, red-orange, magenta)
    const blobs = [
      {
        x: w * (0.28 + Math.sin(t) * 0.06),
        y: h * (0.26 + Math.cos(t * 0.8) * 0.04),
        r: Math.max(w, h) * 0.42,
        c0: 'rgba(229, 166, 62, 0.34)',
        c1: 'rgba(230, 97, 33, 0.14)',
      },
      {
        x: w * (0.54 + Math.cos(t * 0.9) * 0.07),
        y: h * (0.22 + Math.sin(t * 1.1) * 0.04),
        r: Math.max(w, h) * 0.44,
        c0: 'rgba(230, 68, 104, 0.36)',
        c1: 'rgba(253, 66, 156, 0.12)',
      },
      {
        x: w * (0.76 + Math.sin(t * 0.7) * 0.05),
        y: h * (0.34 + Math.cos(t * 0.6) * 0.05),
        r: Math.max(w, h) * 0.36,
        c0: 'rgba(230, 97, 33, 0.28)',
        c1: 'rgba(16, 16, 18, 0)',
      },
    ];

    ctx.globalCompositeOperation = 'screen';
    blobs.forEach((b) => {
      const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      g.addColorStop(0, b.c0);
      g.addColorStop(0.5, b.c1);
      g.addColorStop(1, 'rgba(16, 16, 18, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
    ctx.globalCompositeOperation = 'source-over';

    // Subtle concentric harmonic listening rings
    ctx.strokeStyle = 'rgba(247, 244, 239, 0.055)';
    ctx.lineWidth = 1;
    const cx = w * 0.5;
    const cy = h * 0.34;
    for (let i = 1; i <= 4; i++) {
      const radius = 110 * i + Math.sin(t * 1.5 + i) * 8;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Bottom fade back to pure #101012 canvas
    const fade = ctx.createLinearGradient(0, h * 0.55, 0, h);
    fade.addColorStop(0, 'rgba(16, 16, 18, 0)');
    fade.addColorStop(1, '#101012');
    ctx.fillStyle = fade;
    ctx.fillRect(0, h * 0.55, w, h * 0.45);

    if (!REDUCED_MOTION) {
      requestAnimationFrame(render);
    }
  }

  resize();
  render();
  window.addEventListener('resize', resize);
}

/* -------------------------------------------------------------------------- */
/* 2. HERO PROMPT COMPOSER                                                    */
/* -------------------------------------------------------------------------- */
function initHeroPromptComposer() {
  const input = document.getElementById('hero-prompt-input') as HTMLInputElement | null;
  const chips = document.querySelectorAll<HTMLButtonElement>('.btn-prompt-chip');
  const createBtn = document.getElementById('hero-create-btn');
  const echo = document.getElementById('hero-prompt-echo');

  let pendingReply =
    'PolyStrata 已锁定 12 GB 热专家 + 64 GB RAM 温专家，45.5 tok/s 就绪，云端费用 ¥0.00。';

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => c.classList.toggle('is-active', c === chip));
      if (input) input.value = chip.dataset.prompt || '';
      pendingReply = chip.dataset.reply || pendingReply;
      auraEnergy = 2.6;
      if (echo) {
        echo.innerHTML = `<span class="echo-dot"></span><span>${pendingReply}</span>`;
      }
    });
  });

  createBtn?.addEventListener('click', () => {
    auraEnergy = 3.2;
    const txt = (input?.value || '').trim();
    if (echo) {
      const msg = txt
        ? `已下发至本机 LingerX 代理编排器：「${txt.slice(0, 42)}」 · 0 B 云端泄漏 · 响应就绪。`
        : pendingReply;
      echo.innerHTML = `<span class="echo-dot"></span><span>${msg}</span>`;
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 3. POLYSTRATA ACOUSTIC HARMONIC ROUTER                                     */
/* -------------------------------------------------------------------------- */
interface SunoPolyTier {
  hw: string;
  model: string;
  split: string;
  ctx: string;
  ctxShort: string;
  tps: string;
  dflashTps?: string;
  desc: string;
  canDFlash: boolean;
  hotWeight: number;
  warmWeight: number;
  coldWeight: number;
}

const SUNO_TIERS: Record<string, SunoPolyTier> = {
  '8gb': {
    hw: '消费级 8 GB GPU + 32 GB RAM',
    model: 'Qwen4-35B-A3B · BasinKV 128K',
    split: 'HOT 42% · WARM 44% · COLD 14%',
    ctx: '128K BASINKV',
    ctxShort: '128K',
    tps: '82–94',
    desc: 'BasinKV 稀疏卸载仅保留高注意力权重沉降槽，消费级 8 GB 显存在 128K 长上下文下仍能飙至 82–94 tok/s。',
    canDFlash: false,
    hotWeight: 0.72,
    warmWeight: 0.56,
    coldWeight: 0.28,
  },
  '12gb': {
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next · 125B MoE',
    split: 'HOT 18% · WARM 56% · COLD 26%',
    ctx: '128K 三级分层',
    ctxShort: '128K',
    tps: '45.5',
    desc: '热专家常驻 12 GB GPU VRAM，温专家协同 64 GB 系统内存异步流水线调度，冷专家按需零阻塞调入 NVMe，稳态输出 45.5 tok/s。',
    canDFlash: false,
    hotWeight: 0.58,
    warmWeight: 0.84,
    coldWeight: 0.45,
  },
  '24gb': {
    hw: 'NVIDIA RTX 4090 D 24 GB + 64 GB RAM',
    model: 'Qwen4-35B-A3B · 256K 超长上下文',
    split: 'HOT 76% · WARM 20% · COLD 4%',
    ctx: '256K BASINKV',
    ctxShort: '256K',
    tps: '131–191',
    dflashTps: '399',
    desc: 'RTX 4090 D 24 GB 稳态达 131–191 tok/s @ 256K；开启 DFlash2 投机解码后并行验证草稿 Token，峰值冲至 399 tok/s。',
    canDFlash: true,
    hotWeight: 0.94,
    warmWeight: 0.36,
    coldWeight: 0.14,
  },
  m5: {
    hw: 'Apple M5 Ultra 统一内存',
    model: 'Qwen4-35B-A3B · Metal UMA 256K',
    split: 'UNIFIED 88% · STREAM 12% · NVME 0%',
    ctx: '256K UNIFIED',
    ctxShort: '256K',
    tps: '105',
    desc: 'Apple M5 Ultra 统一内存零拷贝直连 GPU，256K 长上下文全程保持 105 tok/s 静音流畅输出。',
    canDFlash: false,
    hotWeight: 0.88,
    warmWeight: 0.42,
    coldWeight: 0.08,
  },
};

function initSunoPolyStrata() {
  const btns = document.querySelectorAll<HTMLButtonElement>('#polystrata .seg-btn');
  const dflashBtn = document.getElementById('suno-dflash-btn') as HTMLButtonElement | null;
  const hwEl = document.getElementById('suno-poly-hw');
  const modelEl = document.getElementById('suno-poly-model');
  const splitEl = document.getElementById('suno-poly-split');
  const ctxEl = document.getElementById('suno-poly-ctx');
  const descEl = document.getElementById('suno-poly-desc');
  const statTps = document.getElementById('suno-stat-tps');
  const statCtx = document.getElementById('suno-stat-ctx');

  let curTier = SUNO_TIERS['12gb'];
  let dflashOn = false;

  function syncUI() {
    if (hwEl) hwEl.textContent = curTier.hw;
    if (modelEl) {
      modelEl.textContent =
        dflashOn && curTier.canDFlash ? `${curTier.model} + DFlash2` : curTier.model;
    }
    if (splitEl) splitEl.textContent = curTier.split;
    if (ctxEl) ctxEl.textContent = curTier.ctx;
    if (descEl) descEl.textContent = curTier.desc;
    if (statTps) {
      statTps.textContent = dflashOn && curTier.dflashTps ? curTier.dflashTps : curTier.tps;
    }
    if (statCtx) statCtx.textContent = curTier.ctxShort;

    if (dflashBtn) {
      dflashBtn.disabled = !curTier.canDFlash;
      dflashBtn.classList.toggle('is-on', dflashOn && curTier.canDFlash);
      if (!curTier.canDFlash) {
        dflashBtn.textContent = 'DFlash2 投机解码：仅 4090 D 可用';
      } else {
        dflashBtn.textContent = dflashOn
          ? 'DFlash2 投机解码：已开启 (399 tok/s)'
          : '开启 DFlash2 投机解码 (峰值 399 tok/s)';
      }
    }
  }

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.tier || '12gb';
      curTier = SUNO_TIERS[key] || SUNO_TIERS['12gb'];
      if (!curTier.canDFlash) dflashOn = false;
      btns.forEach((b) => {
        const act = b === btn;
        b.classList.toggle('is-active', act);
        b.setAttribute('aria-selected', String(act));
      });
      syncUI();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    if (!curTier.canDFlash) return;
    dflashOn = !dflashOn;
    syncUI();
  });

  // 60fps Acoustic-Harmonic MoE Equalizer + BasinKV Sparsity Ribbon Canvas
  const canvas = document.getElementById('suno-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let t = 0;

  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    w = Math.max(260, rect.width);
    h = Math.max(200, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw() {
    if (!ctx) return;
    const speed = dflashOn ? 2.2 : 1.0;
    t += REDUCED_MOTION ? 0 : 0.032 * speed;
    ctx.clearRect(0, 0, w, h);

    // Subtle horizontal decibel / memory strata lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const y = (h / 4) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Spectrum equalizer bars representing 36 MoE experts across Hot / Warm / Cold strata
    const barCount = w < 520 ? 22 : 38;
    const gap = 8;
    const barW = Math.max(4, (w - 48 - gap * (barCount - 1)) / barCount);
    const baseY = h * 0.82;

    for (let i = 0; i < barCount; i++) {
      const ratio = i / barCount;
      let weight = curTier.coldWeight;
      let color = '#6b6b73';
      if (ratio < 0.36) {
        weight = curTier.hotWeight;
        color = dflashOn ? '#02d95c' : '#f7f4ef';
      } else if (ratio < 0.74) {
        weight = curTier.warmWeight;
        color = '#e64468';
      } else {
        color = '#e66121';
      }

      const wave = Math.sin(t * 2.1 + i * 0.45) * 0.28 + Math.cos(t * 1.3 - i * 0.22) * 0.16 + 0.56;
      const barH = Math.max(12, h * 0.58 * weight * wave);
      const x = 24 + i * (barW + gap);

      ctx.fillStyle = color;
      ctx.globalAlpha = ratio < 0.36 ? 0.92 : 0.72;
      ctx.beginPath();
      ctx.roundRect(x, baseY - barH, barW, barH, 4);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Flowing BasinKV sparse ribbon overlay
    ctx.strokeStyle = dflashOn ? '#eaf5f5' : '#fd9fcb';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 20; x <= w - 20; x += 6) {
      const y =
        h * 0.32 +
        Math.sin(x * 0.018 + t * 1.4) * 18 +
        Math.cos(x * 0.009 - t) * 10;
      if (x === 20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Legend labels
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillStyle = '#f7f4ef';
    ctx.fillText('HOT · GPU VRAM', 24, 24);
    ctx.fillStyle = '#fd9fcb';
    ctx.fillText('WARM · SYSTEM RAM', w * 0.38, 24);
    ctx.fillStyle = '#e66121';
    ctx.fillText('COLD · NVME PREFETCH', Math.max(w * 0.7, w - 165), 24);

    if (!REDUCED_MOTION) {
      requestAnimationFrame(draw);
    }
  }

  syncUI();
  resize();
  draw();
  window.addEventListener('resize', resize);
}

/* -------------------------------------------------------------------------- */
/* 4. PRIVACY AIRLOCK + AIR-GAP 0 B                                           */
/* -------------------------------------------------------------------------- */
const SUNO_SCENARIOS: Record<
  string,
  { inHtml: string; outHtml: string; resHtml: string; bytes: string; lat: string }
> = {
  apikey: {
    inHtml: `部署支付回调服务：\nSTRIPE_KEY=<span class="s-red">sk-live-98f2a7c4e109b8a1</span>\nSIGNING_SEC=<span class="s-red">whsec_lx_7731_prod</span>\nREPO=<span class="s-red">corp-billing-core</span>`,
    outHtml: `部署支付回调服务：\nSTRIPE_KEY=<span class="s-mask">[REDACTED_KEY_01]</span>\nSIGNING_SEC=<span class="s-mask">[REDACTED_SEC_02]</span>\nREPO=<span class="s-mask">[PROJECT_ALIAS_03]</span>`,
    resHtml: `已完成回调验签修复，请轮换：\nSTRIPE_KEY=<span class="s-ok">sk-live-98f2a7c4e109b8a1</span>\n并更新 <span class="s-ok">corp-billing-core</span> 幂等锁。`,
    bytes: '1.42 KB',
    lat: '0.8 ms',
  },
  ip: {
    inHtml: `排查内网延迟抖动：\nPRIMARY_DB=<span class="s-red">10.24.8.19</span>:5432\nBASTION=<span class="s-red">10.24.8.204</span>\nVPC=<span class="s-red">hz-finance-vpc-02</span>`,
    outHtml: `排查内网延迟抖动：\nPRIMARY_DB=<span class="s-mask">[INTERNAL_IP_01]</span>:5432\nBASTION=<span class="s-mask">[INTERNAL_IP_02]</span>\nVPC=<span class="s-mask">[VPC_CLUSTER_03]</span>`,
    resHtml: `定位到 <span class="s-ok">10.24.8.19</span> 连接池耗尽，建议通过 <span class="s-ok">10.24.8.204</span> 扩容 <span class="s-ok">hz-finance-vpc-02</span> 路由。`,
    bytes: '1.18 KB',
    lat: '0.6 ms',
  },
  project: {
    inHtml: `生成季度并购评审稿：\n代号=<span class="s-red">Project-Helios-V4</span>\n合作方=<span class="s-red">星穹清结算中心</span>\n预算上限=<span class="s-red">¥4,800,000</span>`,
    outHtml: `生成季度并购评审稿：\n代号=<span class="s-mask">[CODENAME_01]</span>\n合作方=<span class="s-mask">[CLIENT_ENTITY_02]</span>\n预算上限=<span class="s-mask">[BUDGET_CAP_03]</span>`,
    resHtml: `已定稿 <span class="s-ok">Project-Helios-V4</span> 方案，合作主体 <span class="s-ok">星穹清结算中心</span>，预算锁定 <span class="s-ok">¥4,800,000</span>。`,
    bytes: '1.31 KB',
    lat: '0.7 ms',
  },
};

function initSunoAirlock() {
  const scBtns = document.querySelectorAll<HTMLButtonElement>('#airlock .seg-btn');
  const toggleBtn = document.getElementById('suno-airgap-toggle');
  const replayBtn = document.getElementById('suno-airlock-replay');
  const panel = document.getElementById('suno-airgap-panel');
  const bytesEl = document.getElementById('suno-airgap-bytes');
  const inEl = document.getElementById('suno-air-in');
  const outEl = document.getElementById('suno-air-out');
  const resEl = document.getElementById('suno-air-res');
  const midCard = document.getElementById('suno-air-mid-card');
  const midBadge = document.getElementById('suno-air-mid-badge');
  const midTag = document.getElementById('suno-air-mid-tag');
  const midTitle = document.getElementById('suno-air-mid-title');
  const midNote = document.getElementById('suno-air-mid-note');
  const latEl = document.getElementById('suno-air-lat');
  const resTitle = document.getElementById('suno-air-res-title');

  let activeSc = 'apikey';
  let airgap = false;

  function render(animate = false) {
    const sc = SUNO_SCENARIOS[activeSc];
    if (inEl) inEl.innerHTML = sc.inHtml;
    if (resEl) resEl.innerHTML = sc.resHtml;

    panel?.classList.toggle('is-airgap', airgap);
    midCard?.classList.toggle('is-blocked', airgap);

    if (airgap) {
      if (bytesEl) bytesEl.textContent = '0 B';
      if (toggleBtn) {
        toggleBtn.textContent = '解除 Air-Gap 0 B 硬锁';
        toggleBtn.setAttribute('aria-pressed', 'true');
      }
      if (midBadge) midBadge.textContent = '02 · AIR-GAP HARD CUT';
      if (midTag) midTag.textContent = '0 B OUTBOUND';
      if (midTitle) midTitle.textContent = '公网出站彻底断开（0 B）';
      if (midNote) midNote.textContent = '四进程纯本地离线闭环，禁止一切公网 Socket。';
      if (outEl) {
        outEl.innerHTML = `<span class="s-red">[AIR-GAP LOCKED · ECONNREFUSED]</span>\n全部公网出站已硬阻断归零：<strong>0 B</strong>\n任务自动路由至本机 PolyStrata 127.0.0.1 推理。`;
      }
      if (latEl) latEl.textContent = '0.0 ms';
      if (resTitle) resTitle.textContent = '本机直出完成（零云端接触）';
    } else {
      if (bytesEl) bytesEl.textContent = sc.bytes;
      if (toggleBtn) {
        toggleBtn.textContent = '开启 Air-Gap 0 B 硬锁';
        toggleBtn.setAttribute('aria-pressed', 'false');
      }
      if (midBadge) midBadge.textContent = '02 · REDACTED TUNNEL';
      if (midTag) midTag.textContent = '0 字符明文';
      if (midTitle) midTitle.textContent = '气闸出站载荷（仅占位符）';
      if (midNote) midNote.textContent = '请求结束即刻销毁易失映射表，云端零留痕。';
      if (outEl) outEl.innerHTML = sc.outHtml;
      if (latEl) latEl.textContent = sc.lat;
      if (resTitle) resTitle.textContent = 'SSE 流式原位还原';
    }

    document.querySelectorAll<HTMLElement>('#suno-audit-rows [data-airgap]').forEach((el) => {
      el.textContent = airgap ? el.dataset.airgap || '' : el.dataset.normal || '';
    });

    if (animate && !REDUCED_MOTION) {
      gsap.fromTo(
        '.airlock-card',
        { y: 8, opacity: 0.65 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.08, ease: 'power2.out' }
      );
    }
  }

  scBtns.forEach((b) => {
    b.addEventListener('click', () => {
      activeSc = b.dataset.sc || 'apikey';
      scBtns.forEach((x) => {
        const act = x === b;
        x.classList.toggle('is-active', act);
        x.setAttribute('aria-selected', String(act));
      });
      render(true);
    });
  });

  toggleBtn?.addEventListener('click', () => {
    airgap = !airgap;
    render(true);
  });

  replayBtn?.addEventListener('click', () => render(true));
  render(false);
}

/* -------------------------------------------------------------------------- */
/* 5. 6 VERIFIED HARDWARE TIER CARDS (SUNO PLAN GRAMMAR)                      */
/* -------------------------------------------------------------------------- */
interface HwItem {
  platform: 'mac' | 'nvidia';
  hw: string;
  model: string;
  tps: number;
  score: number;
  parity: string;
  tierClass: 'plan-card' | 'plan-card-premier' | 'plan-card-platinum';
  badgeClass: string;
}

const HW_ITEMS: HwItem[] = [
  {
    platform: 'mac',
    hw: 'Mac 16 GB',
    model: 'Spark-X2.6-4B Q4_K_M',
    tps: 41,
    score: 31.5,
    parity: '≈ Gemini 2.5 Pro',
    tierClass: 'plan-card',
    badgeClass: 'saving-tag',
  },
  {
    platform: 'mac',
    hw: 'Mac 24 GB',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    tps: 29.9,
    score: 53.4,
    parity: '≈ Claude Sonnet 4.6',
    tierClass: 'plan-card',
    badgeClass: 'badge-popular',
  },
  {
    platform: 'mac',
    hw: 'Mac 32 GB',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    tps: 30,
    score: 54.2,
    parity: '≈ Claude Sonnet 4.6',
    tierClass: 'plan-card',
    badgeClass: 'badge-popular',
  },
  {
    platform: 'nvidia',
    hw: 'NVIDIA 8 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tps: 50,
    score: 53.9,
    parity: '≈ Claude Sonnet 4.6',
    tierClass: 'plan-card',
    badgeClass: 'badge-popular',
  },
  {
    platform: 'nvidia',
    hw: 'NVIDIA 12 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tps: 68,
    score: 53.9,
    parity: '≈ Claude Sonnet 4.6',
    tierClass: 'plan-card-premier',
    badgeClass: 'badge-best-value',
  },
  {
    platform: 'nvidia',
    hw: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    tps: 128.5,
    score: 58.8,
    parity: '≈ Claude Opus 4.6',
    tierClass: 'plan-card-platinum',
    badgeClass: 'badge-top-tier',
  },
];

function initSunoBenchmarks() {
  const grid = document.getElementById('suno-hw-grid');
  const filterBtns = document.querySelectorAll<HTMLButtonElement>('.bench-filter-toggle .seg-btn');
  if (!grid) return;

  function render(filter: string, animate = false) {
    const list = filter === 'all' ? HW_ITEMS : HW_ITEMS.filter((i) => i.platform === filter);
    grid!.innerHTML = list
      .map((item) => {
        const pct = Math.min(100, Math.round((item.tps / 135) * 100));
        const extra =
          item.tierClass === 'plan-card-premier'
            ? 'is-premier'
            : item.tierClass === 'plan-card-platinum'
              ? 'is-platinum'
              : '';
        return `
          <article class="${item.tierClass} hw-card ${extra}">
            <div class="hw-card__top">
              <strong class="hw-card__name">${item.hw}</strong>
              <span class="${item.badgeClass}">${item.parity}</span>
            </div>
            <div class="hw-card__price mono">${item.tps} <small>tok/s</small></div>
            <div class="hw-card__model mono">${item.model}</div>
            <div class="hw-meter"><i style="width:${pct}%"></i></div>
            <div class="caption-body">SimplexAI 评分：<strong class="mono" style="color:#fcfbf9">${item.score}</strong> · 云端费 ¥0.00</div>
          </article>
        `;
      })
      .join('');

    if (animate && !REDUCED_MOTION) {
      gsap.fromTo(
        '.hw-card',
        { y: 12, opacity: 0.55 },
        { y: 0, opacity: 1, duration: 0.36, stagger: 0.05, ease: 'power2.out' }
      );
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        const act = b === btn;
        b.classList.toggle('is-active', act);
        b.setAttribute('aria-selected', String(act));
      });
      render(btn.dataset.hw || 'all', true);
    });
  });

  render('all', false);
}

/* -------------------------------------------------------------------------- */
/* 6. INSTALL + ED25519 DRY-RUN + SHA-256 HASH-LOCK APPROVAL                  */
/* -------------------------------------------------------------------------- */
const OS_MAP: Record<string, { meta: string; cmd: string }> = {
  macos: {
    meta: 'macOS Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    meta: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，无需 WSL · 免 UAC',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    meta: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo · 强制 SHA-256 校验',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    meta: 'Android (.apk) + iOS TestFlight · 移动审批 SHA-256 哈希锁与 Open Kitchen 旁观',
    cmd: '# 下载原生签名包：https://lingerx.oldwinter.top/downloads (.apk / TestFlight)',
  },
};

const DRY_LINES = [
  '[dry-run] LINGERX_DRY_RUN=1 · 零副作用预检开启，保留 ~/.lingerx',
  '[worker]  拉取 Cloudflare Worker 边缘发布清单 v0.13.0',
  '[ed25519] 核对固定公钥指纹：',
  '          a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
  '[ed25519] PASS · Fail-Closed 边缘签名核验通过 (0.4 ms)',
  '[sha256]  PASS · 安装包 SHA-256 摘要完全匹配',
  '[done]    预检通过，可执行真实安装。',
];

async function sha256Hex(str: string): Promise<string> {
  try {
    if (window.crypto && window.crypto.subtle) {
      const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // fallback
  }
  let a = 0x811c9dc5;
  let b = 0x243f6a88;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    a = Math.imul(a ^ c, 16777619);
    b = Math.imul(b ^ c, 2654435761);
  }
  const h = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  return (h(a) + h(b) + h(a ^ b) + h(a + b)).repeat(2);
}

function initSunoInstallAndHash() {
  const osBtns = document.querySelectorAll<HTMLButtonElement>('#install .seg-btn');
  const metaEl = document.getElementById('suno-os-meta');
  const cmdEl = document.getElementById('suno-os-cmd');
  const copyBtn = document.getElementById('suno-copy-btn');
  const dryBtn = document.getElementById('suno-dryrun-btn');
  const dryLog = document.getElementById('suno-dryrun-log');

  let activeCmd = OS_MAP.macos.cmd;

  osBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.os || 'macos';
      const info = OS_MAP[k] || OS_MAP.macos;
      activeCmd = info.cmd;
      osBtns.forEach((b) => {
        const act = b === btn;
        b.classList.toggle('is-active', act);
        b.setAttribute('aria-selected', String(act));
      });
      if (metaEl) metaEl.textContent = info.meta;
      if (cmdEl) cmdEl.textContent = info.cmd;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(activeCmd);
    } catch {
      // ignore in headless
    }
    copyBtn.textContent = '已复制命令 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制安装命令';
    }, 1800);
  });

  let timer: number | undefined;
  dryBtn?.addEventListener('click', () => {
    if (!dryLog) return;
    if (timer) window.clearInterval(timer);
    dryLog.innerHTML = '';
    let i = 0;
    const push = () => {
      if (i >= DRY_LINES.length) {
        if (timer) window.clearInterval(timer);
        return;
      }
      const line = DRY_LINES[i++];
      const d = document.createElement('div');
      if (line.includes('PASS') || line.includes('[done]')) d.className = 'dry-ok';
      else if (line.includes('a567f3d3')) d.className = 'dry-pink';
      d.textContent = line;
      dryLog.appendChild(d);
    };
    if (REDUCED_MOTION) {
      while (i < DRY_LINES.length) push();
    } else {
      push();
      timer = window.setInterval(push, 180);
    }
  });

  // SHA-256 Approval Card
  const origPayload = `{
  "action": "webhook.publish_release",
  "agent": "Claude Code",
  "version": "v0.13.0",
  "outbound_bytes": 0,
  "approved_scope": "local-signed"
}`;
  const tamperedPayload = origPayload.replace('"outbound_bytes": 0', '"outbound_bytes": 1');

  const card = document.getElementById('suno-approval-card');
  const stateTag = document.getElementById('suno-hash-state');
  const pre = document.getElementById('suno-payload-pre');
  const lockedEl = document.getElementById('suno-hash-locked');
  const liveEl = document.getElementById('suno-hash-live');
  const msgEl = document.getElementById('suno-approval-msg');
  const approveBtn = document.getElementById('suno-approve-btn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('suno-tamper-btn') as HTMLButtonElement | null;
  const resetBtn = document.getElementById('suno-reset-btn') as HTMLButtonElement | null;

  let lockedDigest = '';
  let tampered = false;

  async function renderHash(mode: 'pending' | 'ok' | 'bad') {
    if (!lockedDigest) lockedDigest = await sha256Hex(origPayload);
    const currentText = tampered ? tamperedPayload : origPayload;
    const liveDigest = await sha256Hex(currentText);

    if (lockedEl) lockedEl.textContent = lockedDigest;
    if (liveEl) {
      liveEl.textContent = liveDigest;
      liveEl.classList.toggle('is-bad', liveDigest !== lockedDigest);
    }
    if (pre) {
      pre.innerHTML = tampered
        ? origPayload.replace('"outbound_bytes": 0', '"outbound_bytes": <span class="tamper-mark">1</span>')
        : origPayload;
    }

    card?.classList.remove('is-ok', 'is-bad');
    if (mode === 'ok') {
      card?.classList.add('is-ok');
      if (stateTag) stateTag.textContent = '已放行 ✓';
      if (msgEl) msgEl.textContent = 'SHA-256 摘要完全一致，已安全放行并留存本机审计记录。';
      if (resetBtn) resetBtn.hidden = false;
    } else if (mode === 'bad') {
      card?.classList.add('is-bad');
      if (stateTag) stateTag.textContent = '篡改熔断';
      if (msgEl) msgEl.textContent = '检测到 1-Byte 篡改（0→1），SHA-256 失配，外发通道已强制熔断！';
      if (approveBtn) approveBtn.disabled = true;
      if (resetBtn) resetBtn.hidden = false;
    } else {
      if (stateTag) stateTag.textContent = '待审批';
      if (msgEl) msgEl.textContent = '摘要匹配中，等待你的审批决策。';
      if (approveBtn) approveBtn.disabled = false;
      if (resetBtn) resetBtn.hidden = true;
    }
  }

  approveBtn?.addEventListener('click', () => {
    if (!tampered) renderHash('ok');
  });
  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    renderHash('bad');
  });
  resetBtn?.addEventListener('click', () => {
    tampered = false;
    renderHash('pending');
  });

  renderHash('pending');
}

/* -------------------------------------------------------------------------- */
/* 7. GSAP SCROLL CHOREOGRAPHY                                                */
/* -------------------------------------------------------------------------- */
function initScrollAnimations() {
  if (REDUCED_MOTION) return;

  gsap.utils
    .toArray<HTMLElement>('.media-frame, .stats-grid-3, .airlock-3col, .bench-split-2, .install-2col')
    .forEach((el) => {
      gsap.from(el, {
        y: 22,
        duration: 0.6,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      });
    });

  gsap.utils
    .toArray<HTMLElement>('#suno-locomo-bars i, #suno-linger-bars i')
    .forEach((bar) => {
      const w = bar.dataset.w || '50';
      gsap.fromTo(
        bar,
        { width: '0%' },
        {
          width: `${w}%`,
          duration: 0.85,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: bar.closest('.bench-panel'),
            start: 'top 86%',
            once: true,
          },
        }
      );
    });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroAuraCanvas();
  initHeroPromptComposer();
  initSunoPolyStrata();
  initSunoAirlock();
  initSunoBenchmarks();
  initSunoInstallAndHash();
  initScrollAnimations();
});

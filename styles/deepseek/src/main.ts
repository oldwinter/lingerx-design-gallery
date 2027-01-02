import { mountCanvasLoop } from '@shared/motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==================== 1. HEADER SCROLL & POLARITY ADAPTATION ==================== */
const topBar = document.getElementById('top-bar')!;
const airlockSec = document.getElementById('airlock')!;
const mobileMenuBtn = document.getElementById('mobile-menu-btn')!;
const mobileDrawer = document.getElementById('mobile-drawer')!;

function updateHeaderState() {
  const y = window.scrollY;
  topBar.classList.toggle('is-scrolled', y > 24);
  const rect = airlockSec.getBoundingClientRect();
  const inDark = rect.top <= 96 && rect.bottom >= 68;
  topBar.classList.toggle('is-dark', inDark);
}
window.addEventListener('scroll', updateHeaderState, { passive: true });
updateHeaderState();

mobileMenuBtn.addEventListener('click', () => {
  const open = mobileDrawer.hasAttribute('hidden');
  if (open) {
    mobileDrawer.removeAttribute('hidden');
    mobileMenuBtn.setAttribute('aria-expanded', 'true');
  } else {
    mobileDrawer.setAttribute('hidden', '');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }
});

mobileDrawer.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    mobileDrawer.setAttribute('hidden', '');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  });
});

/* Locale / Spec toggle */
const i18nCopy: Record<'zh' | 'spec', Record<string, string>> = {
  zh: {
    'hero-note': 'LingerX v0.13.0 Ed25519 签名桌面正式版发布：12 GB 消费级显卡运行 125B Claude 级模型，LoCoMo 个人记忆达 95.0%',
    'hero-title': '你的 AI 团队，跑在你的机器上',
    'hero-sub': 'Your agents. Your machine. Your rules. — 零云端 Token 费，纯易失 RAM 脱敏，按你的规矩办事。',
  },
  spec: {
    'hero-note': 'LingerX v0.13.0 Ed25519 Signed Desktop Release: 125B local reasoning on 12 GB VRAM · 95.0% LoCoMo Memory Wiki',
    'hero-title': 'Your agents. Your machine.',
    'hero-sub': 'Your rules. — PolyStrata MoE + BasinKV 256K local inference, volatile-RAM Privacy Airlock, Air-Gap 0 B hard lock.',
  },
};

document.querySelectorAll<HTMLButtonElement>('.locale-item').forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.mode as 'zh' | 'spec';
    document.querySelectorAll('.locale-item').forEach((b) => b.classList.toggle('is-active', b === btn));
    document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n!;
      if (i18nCopy[mode]?.[key]) el.textContent = i18nCopy[mode][key];
    });
  });
});

/* ==================== 2. HERO SKY CLOUD & RESEARCH GRID CANVAS ==================== */
const skyCanvas = document.getElementById('sky-canvas') as HTMLCanvasElement;
const skyCtx = skyCanvas.getContext('2d')!;

interface CloudPuff {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  hue: 'sky' | 'white' | 'cobalt';
}

interface TokenSpark {
  x: number;
  y: number;
  speed: number;
  len: number;
  alpha: number;
}

let skyW = 0;
let skyH = 0;
const puffs: CloudPuff[] = [];
const sparks: TokenSpark[] = [];

function resizeSky() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  skyW = skyCanvas.clientWidth || window.innerWidth;
  skyH = skyCanvas.clientHeight || 820;
  skyCanvas.width = Math.floor(skyW * dpr);
  skyCanvas.height = Math.floor(skyH * dpr);
  skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (puffs.length === 0) {
    for (let i = 0; i < 9; i++) {
      puffs.push({
        x: (i / 9) * skyW,
        y: skyH * (0.14 + (i % 3) * 0.22),
        r: 180 + (i % 4) * 75,
        vx: (i % 2 === 0 ? 1 : -1) * (0.12 + (i % 3) * 0.06),
        vy: Math.sin(i) * 0.04,
        alpha: i % 3 === 0 ? 0.42 : 0.28,
        hue: i % 4 === 0 ? 'cobalt' : i % 2 === 0 ? 'white' : 'sky',
      });
    }
    for (let i = 0; i < 18; i++) {
      sparks.push({
        x: Math.floor(Math.random() * 28) * 48,
        y: Math.random() * skyH,
        speed: 0.45 + Math.random() * 0.7,
        len: 28 + Math.random() * 54,
        alpha: 0.14 + Math.random() * 0.22,
      });
    }
  }
}

function drawSky(isStatic = true) {
  skyCtx.clearRect(0, 0, skyW, skyH);

  for (const p of puffs) {
    if (!isStatic) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < -p.r) p.x = skyW + p.r;
      if (p.x > skyW + p.r) p.x = -p.r;
    }
    const g = skyCtx.createRadialGradient(p.x, p.y, 10, p.x, p.y, p.r);
    if (p.hue === 'cobalt') {
      g.addColorStop(0, `rgba(65, 118, 230, ${p.alpha * 0.32})`);
      g.addColorStop(1, 'rgba(65, 118, 230, 0)');
    } else if (p.hue === 'white') {
      g.addColorStop(0, `rgba(255, 255, 255, ${p.alpha * 1.3})`);
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    } else {
      g.addColorStop(0, `rgba(190, 207, 234, ${p.alpha * 1.4})`);
      g.addColorStop(1, 'rgba(190, 207, 234, 0)');
    }
    skyCtx.fillStyle = g;
    skyCtx.beginPath();
    skyCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    skyCtx.fill();
  }

  /* Subtle cobalt vertical grid pulses */
  for (const s of sparks) {
    if (!isStatic) {
      s.y -= s.speed;
      if (s.y + s.len < 0) {
        s.y = skyH + 30;
        s.x = Math.floor(Math.random() * Math.max(8, Math.floor(skyW / 48))) * 48;
      }
    }
    const lg = skyCtx.createLinearGradient(s.x, s.y, s.x, s.y + s.len);
    lg.addColorStop(0, `rgba(65, 118, 230, ${s.alpha})`);
    lg.addColorStop(1, 'rgba(65, 118, 230, 0)');
    skyCtx.strokeStyle = lg;
    skyCtx.lineWidth = 1.25;
    skyCtx.beginPath();
    skyCtx.moveTo(s.x, s.y);
    skyCtx.lineTo(s.x, s.y + s.len);
    skyCtx.stroke();
  }
}

resizeSky();
mountCanvasLoop(skyCanvas, ({ isStatic }) => drawSky(isStatic), { onResize: resizeSky });

/* ==================== 3. HERO PROMPT CARD INTERACTION ==================== */
const chipDeepThink = document.getElementById('chip-deepthink')!;
const chipAirlock = document.getElementById('chip-airlock')!;
const chipWiki = document.getElementById('chip-wiki')!;
const heroSendBtn = document.getElementById('hero-send-btn')!;
const heroPromptInput = document.getElementById('hero-prompt-input') as HTMLTextAreaElement;
const heroRouteReadout = document.getElementById('hero-route-readout')!;

[chipDeepThink, chipAirlock, chipWiki].forEach((chip) => {
  chip.addEventListener('click', () => {
    const active = chip.classList.toggle('is-active');
    chip.setAttribute('aria-pressed', String(active));
    updateHeroPromptPreview();
  });
});

function updateHeroPromptPreview(customAction = false) {
  const text = heroPromptInput.value.trim();
  const hasIp = /\b\d{1,3}(?:\.\d{1,3}){3}\b/.test(text);
  const polyOn = chipDeepThink.classList.contains('is-active');
  const airOn = chipAirlock.classList.contains('is-active');
  const wikiOn = chipWiki.classList.contains('is-active');

  const engine = polyOn ? 'Qwen3.8-Flash-Next (45.5 tok/s · 12 GB VRAM)' : 'Qwen4-35B-A3B (88 tok/s · 8 GB VRAM)';
  const privacy = airOn
    ? hasIp
      ? 'Air-Gap 0 B 已锁 · 内网 IP 原地拦截'
      : 'Air-Gap 0 B 纯本地硬锁已生效'
    : '易失 RAM 脱敏就绪 · 原词不离机';
  const wiki = wikiOn ? 'Memory Wiki 95.0% 命中 3 条本机 Markdown' : '无外部上下文';
  const prefix = customAction ? '✓ 已派发至 Herdr-Core：' : '';
  heroRouteReadout.textContent = `${prefix}${engine} · ${privacy} · ${wiki}`;
}

heroSendBtn.addEventListener('click', () => {
  updateHeroPromptPreview(true);
  gsap.fromTo(
    heroRouteReadout,
    { opacity: 0.35, y: 4 },
    { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }
  );
});

/* ==================== 4. POLYSTRATA + BASINKV REAL-TIME VISUALIZER ==================== */
interface TierSpec {
  id: string;
  model: string;
  tps: number;
  tpsBoost?: number;
  ctx: string;
  memSplit: string;
  kvReadout: string;
  note: string;
  hot: number;
  warm: number;
  cold: number;
  supportsDFlash: boolean;
}

const TIERS: Record<string, TierSpec> = {
  'tier-8g': {
    id: 'tier-8g',
    model: 'Qwen4-35B-A3B (BasinKV 稀疏卸载)',
    tps: 88.4,
    ctx: '上下文窗口：128K BasinKV',
    memSplit: '8 GB VRAM · 32 GB RAM · NVMe',
    kvReadout: '82–94 tok/s @ 128K · 消费级 8 GB 显卡稳定运行',
    note: 'BasinKV 稀疏长上下文卸载让 8 GB 入门显卡畅跑 128K 长上下文。',
    hot: 42,
    warm: 40,
    cold: 18,
    supportsDFlash: false,
  },
  'tier-12g': {
    id: 'tier-12g',
    model: 'Qwen3.8-Flash-Next (125B Claude 级 MoE)',
    tps: 45.5,
    ctx: '上下文窗口：128K BasinKV',
    memSplit: '12 GB VRAM · 64 GB RAM · NVMe',
    kvReadout: '128K 稳定无 OOM · 热/温/冷专家零阻塞流转',
    note: 'RTX 3060 12 GB + 64 GB RAM 协同驱动 125B 旗舰大脑，实测 45.5 tok/s。',
    hot: 32,
    warm: 48,
    cold: 20,
    supportsDFlash: false,
  },
  'tier-24g': {
    id: 'tier-24g',
    model: 'Qwen4-35B-A3B / Qwen3.8-Flash-Next (RTX 4090 D)',
    tps: 191.0,
    tpsBoost: 399.0,
    ctx: '上下文窗口：256K BasinKV',
    memSplit: '24 GB VRAM · 64 GB RAM · Gen4 NVMe',
    kvReadout: '131–191 tok/s @ 256K · 开启 DFlash2 峰值 399 tok/s',
    note: '24 GB 显存完整容纳高频热专家，结合 DFlash2 投机解码突破 399 tok/s。',
    hot: 64,
    warm: 28,
    cold: 8,
    supportsDFlash: true,
  },
  'tier-m5': {
    id: 'tier-m5',
    model: 'Apple M5 Ultra Unified PolyStrata',
    tps: 105.0,
    ctx: '上下文窗口：256K Unified BasinKV',
    memSplit: '高带宽统一内存 · 零 PCIe 搬运',
    kvReadout: '稳定 105 tok/s @ 256K · 全静音持续满载',
    note: '统一内存架构免除主存与显存拷贝开销，256K 全程稳定输出 105 tok/s。',
    hot: 76,
    warm: 20,
    cold: 4,
    supportsDFlash: false,
  },
};

let activeTierKey = 'tier-12g';
let dflashActive = false;

const polyCanvas = document.getElementById('poly-canvas') as HTMLCanvasElement;
const polyCtx = polyCanvas.getContext('2d')!;
const polyModelLabel = document.getElementById('poly-model-label')!;
const polyCtxBadge = document.getElementById('poly-ctx-badge')!;
const polyTpsEl = document.getElementById('poly-tps')!;
const polyTpsNote = document.getElementById('poly-tps-note')!;
const polyMemSplit = document.getElementById('poly-mem-split')!;
const polyKvReadout = document.getElementById('poly-kv-readout')!;
const dflashToggle = document.getElementById('dflash-toggle')!;
const barHot = document.getElementById('bar-hot')!;
const barWarm = document.getElementById('bar-warm')!;
const barCold = document.getElementById('bar-cold')!;

function applyTier(key: string) {
  activeTierKey = key;
  const spec = TIERS[key];
  if (!spec.supportsDFlash) {
    dflashActive = false;
    dflashToggle.setAttribute('hidden', '');
    dflashToggle.classList.remove('is-active');
    dflashToggle.setAttribute('aria-pressed', 'false');
  } else {
    dflashToggle.removeAttribute('hidden');
  }

  const targetTps = spec.supportsDFlash && dflashActive && spec.tpsBoost ? spec.tpsBoost : spec.tps;
  polyModelLabel.textContent = spec.model;
  polyCtxBadge.textContent = spec.ctx + (dflashActive ? ' + DFlash2' : '');
  polyTpsNote.textContent = spec.note;
  polyMemSplit.textContent = spec.memSplit;
  polyKvReadout.textContent = spec.kvReadout;
  barHot.style.width = `${spec.hot}%`;
  barWarm.style.width = `${spec.warm}%`;
  barCold.style.width = `${spec.cold}%`;

  if (reducedMotion) {
    polyTpsEl.textContent = targetTps.toFixed(1);
  } else {
    const counter = { val: parseFloat(polyTpsEl.textContent || '45.5') };
    gsap.to(counter, {
      val: targetTps,
      duration: 0.65,
      ease: 'power2.out',
      onUpdate: () => {
        polyTpsEl.textContent = counter.val.toFixed(1);
      },
    });
  }
}

document.querySelectorAll<HTMLButtonElement>('.poly-tier-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.tier!;
    document.querySelectorAll('.poly-tier-btn').forEach((b) => {
      const sel = b === btn;
      b.classList.toggle('is-active', sel);
      b.setAttribute('aria-selected', String(sel));
    });
    applyTier(key);
  });
});

dflashToggle.addEventListener('click', () => {
  dflashActive = !dflashActive;
  dflashToggle.classList.toggle('is-active', dflashActive);
  dflashToggle.setAttribute('aria-pressed', String(dflashActive));
  applyTier(activeTierKey);
});

/* Live PolyStrata Canvas 2D renderer */
let polyTick = 0;
function drawPolyCanvas(isStatic = true) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = polyCanvas.clientWidth || 640;
  const h = polyCanvas.clientHeight || 290;
  if (polyCanvas.width !== Math.floor(w * dpr) || polyCanvas.height !== Math.floor(h * dpr)) {
    polyCanvas.width = Math.floor(w * dpr);
    polyCanvas.height = Math.floor(h * dpr);
  }
  polyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  polyCtx.clearRect(0, 0, w, h);

  const spec = TIERS[activeTierKey];
  const speedMul = dflashActive ? 2.4 : spec.tps / 55;
  if (!isStatic) polyTick += 0.025 * Math.max(0.65, speedMul);

  /* Faint grid */
  polyCtx.strokeStyle = 'rgba(21, 36, 67, 0.05)';
  polyCtx.lineWidth = 1;
  for (let gx = 32; gx < w; gx += 32) {
    polyCtx.beginPath();
    polyCtx.moveTo(gx, 0);
    polyCtx.lineTo(gx, h);
    polyCtx.stroke();
  }

  /* 3 Tier Lanes: Hot VRAM / Warm RAM / Cold NVMe */
  const lanes = [
    { label: 'HOT · VRAM', y: 46, color: '#4176e6', ratio: spec.hot / 100 },
    { label: 'WARM · RAM', y: 102, color: '#6b8fc9', ratio: spec.warm / 100 },
    { label: 'COLD · NVMe', y: 158, color: '#b4c3db', ratio: spec.cold / 100 },
  ];

  const laneStart = 112;
  const laneEnd = w - 26;
  const laneSpan = Math.max(120, laneEnd - laneStart);

  lanes.forEach((lane, idx) => {
    polyCtx.font = '500 11px "JetBrains Mono", monospace';
    polyCtx.fillStyle = '#575757';
    polyCtx.fillText(lane.label, 14, lane.y + 4);

    /* Track */
    polyCtx.strokeStyle = '#eae9e9';
    polyCtx.lineWidth = 10;
    polyCtx.lineCap = 'round';
    polyCtx.beginPath();
    polyCtx.moveTo(laneStart, lane.y);
    polyCtx.lineTo(laneEnd, lane.y);
    polyCtx.stroke();

    /* Active Expert Fill */
    const activeW = laneSpan * Math.min(0.95, lane.ratio + 0.12);
    polyCtx.strokeStyle = lane.color;
    polyCtx.globalAlpha = 0.24;
    polyCtx.beginPath();
    polyCtx.moveTo(laneStart, lane.y);
    polyCtx.lineTo(laneStart + activeW, lane.y);
    polyCtx.stroke();
    polyCtx.globalAlpha = 1;

    /* Moving Expert Token Pulses */
    const count = idx === 0 ? 5 : idx === 1 ? 4 : 2;
    for (let k = 0; k < count; k++) {
      const progress = ((polyTick * (1.2 - idx * 0.28) + k / count) % 1);
      const px = laneStart + progress * laneSpan;
      polyCtx.fillStyle = lane.color;
      polyCtx.beginPath();
      polyCtx.arc(px, lane.y, idx === 0 ? 4.2 : 3.4, 0, Math.PI * 2);
      polyCtx.fill();
    }
  });

  /* Bottom BasinKV Sparse Context Curve */
  const curveTop = 204;
  const curveBottom = h - 18;
  polyCtx.font = '500 11px "JetBrains Mono", monospace';
  polyCtx.fillStyle = '#152443';
  polyCtx.fillText('BASINKV SPARSE KV RETENTION', 14, curveTop - 4);

  polyCtx.beginPath();
  const steps = 42;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = 14 + t * (w - 28);
    /* Basin shape: high sink tokens on left, low middle sparse basin, high recent window on right */
    const sink = Math.exp(-t * 9) * 0.85;
    const recent = Math.exp(-(1 - t) * 7) * 0.9;
    const ripple = Math.sin(t * 14 + polyTick * 1.8) * 0.05;
    const amp = Math.min(1, Math.max(0.14, sink + recent + 0.16 + ripple));
    const y = curveBottom - amp * (curveBottom - curveTop);
    if (i === 0) polyCtx.moveTo(x, y);
    else polyCtx.lineTo(x, y);
  }
  polyCtx.strokeStyle = '#152443';
  polyCtx.lineWidth = 2;
  polyCtx.stroke();

  polyCtx.lineTo(w - 14, curveBottom);
  polyCtx.lineTo(14, curveBottom);
  polyCtx.closePath();
  const cg = polyCtx.createLinearGradient(0, curveTop, 0, curveBottom);
  cg.addColorStop(0, 'rgba(65, 118, 230, 0.22)');
  cg.addColorStop(1, 'rgba(65, 118, 230, 0.02)');
  polyCtx.fillStyle = cg;
  polyCtx.fill();
}

mountCanvasLoop(polyCanvas, ({ isStatic }) => drawPolyCanvas(isStatic));

/* ==================== 5. PRIVACY AIRLOCK + AIR-GAP 0 B + OOM ==================== */
interface AirlockScenario {
  rawHtml: string;
  maskedHtml: string;
  restoredHtml: string;
  bytes: string;
  latency: string;
}

const SCENARIOS: Record<string, AirlockScenario> = {
  apikey: {
    rawHtml: '请使用生产密钥 <span class="tok-secret">sk-live-lx94f8a2c1e0b7d39f</span> 调用支付对账接口，并将异常账单同步到个人周报。',
    maskedHtml: '请使用生产密钥 <span class="tok-masked">[REDACTED_API_KEY_01]</span> 调用支付对账接口，并将异常账单同步到个人周报。',
    restoredHtml: '✓ 对账脚本已生成：在本地运行时自动从易失 RAM 回填 <span class="tok-restored">sk-live-lx94f8a2c1e0b7d39f</span>，云端日志零残留。',
    bytes: '342 B (已脱敏)',
    latency: '还原耗时 0.4 ms',
  },
  intranet: {
    rawHtml: '排查内网数据库节点 <span class="tok-secret">10.24.8.19:5432</span> 慢查询峰值，对比昨夜 Memory Wiki 记录的索引变更。',
    maskedHtml: '排查内网数据库节点 <span class="tok-masked">[INTERNAL_IPV4_01]:5432</span> 慢查询峰值，对比昨夜 Memory Wiki 记录的索引变更。',
    restoredHtml: '✓ 已定位锁表 SQL，针对 <span class="tok-restored">10.24.8.19:5432</span> 生成无锁并发建索引方案，等待 SHA-256 审批执行。',
    bytes: '298 B (已脱敏)',
    latency: '还原耗时 0.3 ms',
  },
  codename: {
    rawHtml: '整理绝密硬件项目 <span class="tok-secret">Project-Helios-V4</span> 的供应商报价单，并自动登录采购后台比价（凭据代填）。',
    maskedHtml: '整理绝密硬件项目 <span class="tok-masked">[CONFIDENTIAL_PROJ_01]</span> 的供应商报价单，并自动登录采购后台比价（Fill-Not-Reveal）。',
    restoredHtml: '✓ <span class="tok-restored">Project-Helios-V4</span> 比价表已写入本机 Markdown，登录凭据由金库直填浏览器，模型全程未见明文。',
    bytes: '316 B (已脱敏)',
    latency: '还原耗时 0.5 ms',
  },
};

let currentScenario = 'apikey';
let airGapLocked = false;

const airlockRaw = document.getElementById('airlock-raw')!;
const airlockMasked = document.getElementById('airlock-masked')!;
const airlockRestored = document.getElementById('airlock-restored')!;
const airlockMidHead = document.getElementById('airlock-mid-head')!;
const airlockMidTag = document.getElementById('airlock-mid-tag')!;
const airlockRestoreLatency = document.getElementById('airlock-restore-latency')!;
const outboundBadge = document.getElementById('outbound-badge')!;
const outboundBytes = document.getElementById('outbound-bytes')!;
const auditLlm = document.getElementById('audit-llm')!;
const airlockDaemonTag = document.getElementById('airlock-daemon-tag')!;
const conduitWanLine = document.getElementById('conduit-wan-line')!;
const conduitWanTitle = document.getElementById('conduit-wan-title')!;
const conduitWanSub = document.getElementById('conduit-wan-sub')!;
const airgapBtn = document.getElementById('airgap-toggle-btn')!;
const airgapBtnLabel = document.getElementById('airgap-btn-label')!;
const airlockReplayBtn = document.getElementById('airlock-replay-btn')!;

function renderAirlock(animate = false) {
  const sc = SCENARIOS[currentScenario];
  airlockRaw.innerHTML = sc.rawHtml;

  if (airGapLocked) {
    airlockMidHead.textContent = '② 公网出站通道（Air-Gap 0 B 硬锁已切断）';
    airlockMidTag.textContent = 'OUTBOUND 0 B';
    airlockMasked.innerHTML = '<span class="tok-secret">[AIR-GAP HARD LOCK ACTIVE]</span> 所有公网出站套接字已阻断归零 0 B，任务直接交由本机 PolyStrata 125B 推理完成。';
    airlockRestored.innerHTML = sc.restoredHtml;
    airlockRestoreLatency.textContent = '纯本机直出 · 0 B 公网';
    outboundBadge.classList.add('is-airgap');
    outboundBytes.textContent = '0 B (Air-Gap 硬锁)';
    auditLlm.textContent = '0 B (纯本地)';
    airlockDaemonTag.textContent = 'AIR-GAP 0B';
    airlockDaemonTag.classList.add('is-hardlock');
    conduitWanLine.setAttribute('stroke', '#f87171');
    conduitWanLine.setAttribute('stroke-dasharray', '2 8');
    conduitWanTitle.textContent = '公网通道已物理熔断';
    conduitWanSub.textContent = '四进程纯本地 · 出站 0 B';
    airgapBtn.classList.add('is-locked');
    airgapBtn.setAttribute('aria-pressed', 'true');
    airgapBtnLabel.textContent = '已锁定 Air-Gap 0 B（点击恢复混合气闸）';
  } else {
    airlockMidHead.textContent = '② 气闸出站载荷（易失 RAM 自动占位符）';
    airlockMidTag.textContent = '0 原词离机';
    airlockMasked.innerHTML = sc.maskedHtml;
    airlockRestored.innerHTML = sc.restoredHtml;
    airlockRestoreLatency.textContent = sc.latency;
    outboundBadge.classList.remove('is-airgap');
    outboundBytes.textContent = sc.bytes;
    auditLlm.textContent = sc.bytes;
    airlockDaemonTag.textContent = 'FILTERING';
    airlockDaemonTag.classList.remove('is-hardlock');
    conduitWanLine.setAttribute('stroke', '#4176e6');
    conduitWanLine.setAttribute('stroke-dasharray', '5 4');
    conduitWanTitle.textContent = '云端边界（零敏感词）';
    conduitWanSub.textContent = 'SSE 毫秒级原位还原';
    airgapBtn.classList.remove('is-locked');
    airgapBtn.setAttribute('aria-pressed', 'false');
    airgapBtnLabel.textContent = '开启 Air-Gap 0 B 纯本地硬锁';
  }

  if (animate && !reducedMotion) {
    gsap.fromTo(
      [airlockRaw, airlockMasked, airlockRestored],
      { opacity: 0.25, y: 6 },
      { opacity: 1, y: 0, duration: 0.38, stagger: 0.09, ease: 'power2.out' }
    );
  }
}

document.querySelectorAll<HTMLButtonElement>('.sidebar-item').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentScenario = btn.dataset.scenario!;
    document.querySelectorAll('.sidebar-item').forEach((b) => b.classList.toggle('is-active', b === btn));
    renderAirlock(true);
  });
});

airgapBtn.addEventListener('click', () => {
  airGapLocked = !airGapLocked;
  renderAirlock(true);
});

airlockReplayBtn.addEventListener('click', () => renderAirlock(true));
renderAirlock(false);

/* 24 GB OOM Safe Decompress Interaction */
let oomRelieved = false;
const oomRelieveBtn = document.getElementById('oom-relieve-btn')!;
const oomTotal = document.getElementById('oom-total')!;
const oomB3 = document.getElementById('oom-b3')!;
const oomB4 = document.getElementById('oom-b4')!;
const oomV3 = document.getElementById('oom-v3')!;
const oomV4 = document.getElementById('oom-v4')!;

oomRelieveBtn.addEventListener('click', () => {
  oomRelieved = !oomRelieved;
  if (oomRelieved) {
    oomTotal.textContent = '15.2 / 24.0 GB (安全)';
    oomB3.style.width = '5%';
    oomB4.style.width = '2%';
    oomV3.textContent = '0.4 GB';
    oomV4.textContent = '0.2 GB';
    oomRelieveBtn.textContent = '已释放 3.2 GB · 活跃 Agent 零中断';
  } else {
    oomTotal.textContent = '18.4 / 24.0 GB';
    oomB3.style.width = '18%';
    oomB4.style.width = '10%';
    oomV3.textContent = '2.6 GB';
    oomV4.textContent = '1.2 GB';
    oomRelieveBtn.textContent = '一键安全减压';
  }
});

/* ==================== 6. BENCHMARKS DATA & RENDER ==================== */
interface HardwareRow {
  group: 'mac' | 'nvidia';
  hw: string;
  model: string;
  tps: number;
  score: number;
  equiv: string;
}

const HARDWARE_BENCH: HardwareRow[] = [
  { group: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, score: 31.5, equiv: '≈ Gemini 2.5 Pro' },
  { group: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: 53.4, equiv: '≈ Claude Sonnet 4.6' },
  { group: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, score: 54.2, equiv: '≈ Claude Sonnet 4.6' },
  { group: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, score: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { group: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, score: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { group: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: 58.8, equiv: '≈ Claude Opus 4.6' },
];

const benchRowsEl = document.getElementById('bench-rows')!;

function renderBenchRows(filter: 'all' | 'mac' | 'nvidia') {
  const list = filter === 'all' ? HARDWARE_BENCH : HARDWARE_BENCH.filter((r) => r.group === filter);
  benchRowsEl.innerHTML = list
    .map((r) => {
      const pct = Math.min(100, (r.tps / 135) * 100);
      return `
        <div class="bench-row">
          <div class="bench-hw">${r.hw}</div>
          <div class="bench-model">${r.model}</div>
          <div class="bench-bar-cell">
            <span class="bench-num">${r.tps} tok/s</span>
            <div class="bench-mini-track"><div class="bench-mini-fill" style="width:${pct.toFixed(1)}%"></div></div>
          </div>
          <div class="bench-score">${r.score.toFixed(1)}</div>
          <div class="bench-equiv">${r.equiv}</div>
        </div>
      `;
    })
    .join('');

  if (!reducedMotion) {
    gsap.fromTo(
      benchRowsEl.querySelectorAll('.bench-row'),
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.35, stagger: 0.04, ease: 'power2.out' }
    );
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.filter as 'all' | 'mac' | 'nvidia';
    document.querySelectorAll('[data-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
    renderBenchRows(f);
  });
});

renderBenchRows('all');

/* LoCoMo & Linger Benchmark Bars */
const LOCOMO_DATA = [
  { name: 'LingerX Memory Wiki', val: 95.0, label: '95.0%', leader: true },
  { name: 'Zep', val: 94.7, label: '94.7%', leader: false },
  { name: 'Mem0', val: 92.5, label: '92.5%', leader: false },
  { name: 'Hindsight', val: 92.0, label: '92.0%', leader: false },
  { name: 'GPT-4o-mini', val: 72.9, label: '72.9%', leader: false },
  { name: 'OpenAI Memory', val: 52.9, label: '52.9%', leader: false },
];

const LINGER_BENCH_DATA = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, label: '55.6% (20/36)', leader: true },
  { name: 'GPT-5.6-Sol', val: 41.7, label: '41.7%', leader: false },
  { name: 'GPT-5.6-Luna', val: 22.2, label: '22.2%', leader: false },
];

function renderCompareBars(containerId: string, items: typeof LOCOMO_DATA, scaleMax = 100) {
  const el = document.getElementById(containerId)!;
  el.innerHTML = items
    .map(
      (item) => `
      <div class="bar-item ${item.leader ? 'is-leader' : ''}">
        <div class="bar-meta">
          <span class="bar-name">${item.name}</span>
          <span class="bar-val">${item.label}</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${((item.val / scaleMax) * 100).toFixed(1)}%"></div>
        </div>
      </div>
    `
    )
    .join('');
}

renderCompareBars('locomo-bars', LOCOMO_DATA, 100);
renderCompareBars('linger-bench-bars', LINGER_BENCH_DATA, 70);

/* ==================== 7. INSTALL DECK + ED25519 DRY RUN + SHA-256 LOCK ==================== */
const OS_COMMANDS: Record<string, { prompt: string; cmd: string; meta: string }> = {
  macos: {
    prompt: '$',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'macOS Apple Silicon (.dmg) · 支持 LINGERX_DRY_RUN=1 · 免 sudo · 强制 SHA-256 · 升级保留 ~/.lingerx',
  },
  windows: {
    prompt: '>',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    meta: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，无需 WSL · 免 UAC',
  },
  linux: {
    prompt: '$',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 校验 · L1/L2 守护进程自保活',
  },
  mobile: {
    prompt: '#',
    cmd: 'https://lingerx.oldwinter.top/download  # Android .apk & iOS TestFlight',
    meta: '移动端原生伴侣应用 · 扫码配对本机局域网 Memory Wiki 与 SHA-256 远程审批',
  },
};

const installPromptChar = document.getElementById('install-prompt-char')!;
const installCmdEl = document.getElementById('install-cmd')!;
const installOsMeta = document.getElementById('install-os-meta')!;
const copyCmdBtn = document.getElementById('copy-cmd-btn')!;

document.querySelectorAll<HTMLButtonElement>('[data-os]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const os = btn.dataset.os!;
    document.querySelectorAll('[data-os]').forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    const info = OS_COMMANDS[os];
    installPromptChar.textContent = info.prompt;
    installCmdEl.textContent = info.cmd;
    installOsMeta.textContent = info.meta;
  });
});

copyCmdBtn.addEventListener('click', async () => {
  const txt = installCmdEl.textContent || '';
  try {
    await navigator.clipboard.writeText(txt);
    copyCmdBtn.textContent = '已复制';
  } catch {
    copyCmdBtn.textContent = '已选中';
  }
  setTimeout(() => {
    copyCmdBtn.textContent = '复制';
  }, 1600);
});

/* LINGERX_DRY_RUN=1 Ed25519 Fail-Closed Verification Animation */
const dryRunBtn = document.getElementById('dry-run-btn')!;
const dryRunLog = document.getElementById('dry-run-log')!;
const dryRunStatus = document.getElementById('dry-run-status')!;
let dryRunTimers: number[] = [];

dryRunBtn.addEventListener('click', () => {
  dryRunTimers.forEach((t) => window.clearTimeout(t));
  dryRunTimers = [];

  const lines = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[edge] Connecting to Cloudflare Worker release gateway (Fail-Closed)...',
    '[ed25519] Pinned key: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
    '[verify] Signature manifest lingerx-v0.13.0.sig → VALID (Ed25519)',
    '[sha256] Artifact digest matched · Existing ~/.lingerx preserved (dry-run: 0 bytes written)',
    '[ok] Pre-flight PASSED. Ready for zero-sudo local install.',
  ];

  dryRunStatus.textContent = '验签中…';
  dryRunStatus.classList.remove('is-verified');
  dryRunLog.textContent = lines[0];

  lines.slice(1).forEach((line, idx) => {
    const timer = window.setTimeout(() => {
      dryRunLog.textContent += '\n' + line;
      if (idx === lines.length - 2) {
        dryRunStatus.textContent = 'Ed25519 PASS';
        dryRunStatus.classList.add('is-verified');
      }
    }, reducedMotion ? 10 : (idx + 1) * 260);
    dryRunTimers.push(timer);
  });
});

/* SHA-256 Payload Hash Lock Approval Card */
const CLEAN_PAYLOAD = `{
  "action": "git.push_patch",
  "target": "origin/sec-fix-10-24",
  "amount_usd": 0,
  "airlock_sanitized": true
}`;

const TAMPERED_PAYLOAD_HTML = `{
  "action": "git.push_patch",
  "target": "origin/sec-fix-10-24",
  "amount_usd": <span class="tamper-byte">1</span>,
  "airlock_sanitized": true
}`;

const CLEAN_HASH = '8f4c2a19d70e5b61a2c38f91e044d7b2';
const TAMPERED_HASH = 'd91b7e04f3a810c66c2e51a7b0f39e8d';

const approvalCard = document.getElementById('approval-card')!;
const approvalBadge = document.getElementById('approval-status-badge')!;
const payloadPreview = document.getElementById('payload-preview')!;
const hashLocked = document.getElementById('hash-locked')!;
const hashLive = document.getElementById('hash-live')!;
const approvalVerdict = document.getElementById('approval-verdict')!;
const approveBtn = document.getElementById('approve-btn')!;
const tamperBtn = document.getElementById('tamper-btn')!;
const resetApprovalBtn = document.getElementById('reset-approval-btn')!;

function resetApproval() {
  approvalCard.classList.remove('is-tripped', 'is-approved');
  approvalBadge.classList.remove('is-tripped', 'is-approved');
  approvalBadge.textContent = '等待审批';
  payloadPreview.textContent = CLEAN_PAYLOAD;
  hashLocked.textContent = CLEAN_HASH;
  hashLive.textContent = CLEAN_HASH;
  hashLive.classList.remove('is-mismatch');
  approvalVerdict.textContent = '状态：载荷字节完整性一致，等待用户一键签名放行。';
}

approveBtn.addEventListener('click', () => {
  if (approvalCard.classList.contains('is-tripped')) {
    approvalVerdict.textContent = '拒绝放行：检测到 1-Byte 哈希失配，必须先重置载荷并重新生成审批单。';
    return;
  }
  approvalCard.classList.add('is-approved');
  approvalBadge.classList.add('is-approved');
  approvalBadge.textContent = 'SHA-256 放行';
  approvalVerdict.textContent = '✓ 已放行：执行期实时 SHA-256 与锁定哈希完全匹配，外发完成并写入本机审计日志。';
});

tamperBtn.addEventListener('click', () => {
  approvalCard.classList.remove('is-approved');
  approvalCard.classList.add('is-tripped');
  approvalBadge.classList.remove('is-approved');
  approvalBadge.classList.add('is-tripped');
  approvalBadge.textContent = 'FAIL-CLOSED 熔断';
  payloadPreview.innerHTML = TAMPERED_PAYLOAD_HTML;
  hashLive.textContent = TAMPERED_HASH;
  hashLive.classList.add('is-mismatch');
  approvalVerdict.textContent = '⛔ 熔断触发：检测到第 4 行 1-Byte 篡改（0 → 1），SHA-256 哈希不匹配，外发请求已被内核立即终止。';
});

resetApprovalBtn.addEventListener('click', resetApproval);
resetApproval();

/* ==================== 8. GSAP SCROLL CHOREOGRAPHY (NEVER STUCK AT OPACITY 0) ==================== */
if (!reducedMotion) {
  gsap.from('.hero-content > *', {
    y: 16,
    opacity: 0.92,
    duration: 0.65,
    stagger: 0.08,
    ease: 'power2.out',
    clearProps: 'transform,opacity',
  });

  document.querySelectorAll<HTMLElement>('.research-row, .harness-feature-card, .compare-block').forEach((el) => {
    gsap.from(el, {
      y: 20,
      opacity: 0.92,
      duration: 0.55,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: el,
        start: 'top 90%',
        once: true,
      },
    });
  });
}

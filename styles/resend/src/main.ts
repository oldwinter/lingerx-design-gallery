import { mountCanvasLoop } from '@shared/motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==================== 1. MOBILE NAV ==================== */
const navHamburger = document.getElementById('nav-hamburger')!;
const navMobileMenu = document.getElementById('nav-mobile-menu')!;

navHamburger.addEventListener('click', () => {
  const isHidden = navMobileMenu.hasAttribute('hidden');
  if (isHidden) {
    navMobileMenu.removeAttribute('hidden');
    navHamburger.setAttribute('aria-expanded', 'true');
  } else {
    navMobileMenu.setAttribute('hidden', '');
    navHamburger.setAttribute('aria-expanded', 'false');
  }
});

navMobileMenu.querySelectorAll('a').forEach((a) => {
  a.addEventListener('click', () => {
    navMobileMenu.setAttribute('hidden', '');
    navHamburger.setAttribute('aria-expanded', 'false');
  });
});

/* ==================== 2. HERO MONOCHROME 3D OBSIDIAN PRISM CANVAS ==================== */
const prismCanvas = document.getElementById('prism-canvas') as HTMLCanvasElement;
const pCtx = prismCanvas.getContext('2d')!;
let angleX = 0.42;
let angleY = 0.65;
let pointerX = 0;
let pointerY = 0;

const CUBE_VERTS: [number, number, number][] = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
];

const CUBE_EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

function projectVertex(v: [number, number, number], ax: number, ay: number, scale: number, cx: number, cy: number) {
  let [x, y, z] = v;
  const cosY = Math.cos(ay), sinY = Math.sin(ay);
  const x1 = x * cosY - z * sinY;
  const z1 = x * sinY + z * cosY;
  const cosX = Math.cos(ax), sinX = Math.sin(ax);
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;
  const depth = 4.2 / (4.2 - z2);
  return { x: cx + x1 * scale * depth, y: cy + y2 * scale * depth, z: z2 };
}

function drawPrism(isStatic = true) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = prismCanvas.clientWidth || 480;
  const h = prismCanvas.clientHeight || 248;
  if (prismCanvas.width !== Math.floor(w * dpr) || prismCanvas.height !== Math.floor(h * dpr)) {
    prismCanvas.width = Math.floor(w * dpr);
    prismCanvas.height = Math.floor(h * dpr);
  }
  pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  pCtx.clearRect(0, 0, w, h);

  if (!isStatic) {
    angleY += 0.0065;
    angleX += 0.0022;
  }

  /* Precision hairline coordinate cross */
  pCtx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
  pCtx.lineWidth = 1;
  for (let gx = 28; gx < w; gx += 28) {
    pCtx.beginPath();
    pCtx.moveTo(gx, 0);
    pCtx.lineTo(gx, h);
    pCtx.stroke();
  }
  for (let gy = 28; gy < h; gy += 28) {
    pCtx.beginPath();
    pCtx.moveTo(0, gy);
    pCtx.lineTo(w, gy);
    pCtx.stroke();
  }

  const cx = w * 0.5;
  const cy = h * 0.5;
  const ax = angleX + pointerY;
  const ay = angleY + pointerX;

  /* Outer & inner nested obsidian cubes */
  [64, 34].forEach((scale, layer) => {
    const projected = CUBE_VERTS.map((v) =>
      projectVertex(v, layer === 0 ? ax : -ax * 1.2, layer === 0 ? ay : -ay * 1.35, scale, cx, cy)
    );

    CUBE_EDGES.forEach(([a, b]) => {
      const p1 = projected[a];
      const p2 = projected[b];
      const avgZ = (p1.z + p2.z) * 0.5;
      const alpha = layer === 0 ? 0.16 + ((avgZ + 1.5) / 3) * 0.58 : 0.14 + ((avgZ + 1.5) / 3) * 0.36;
      pCtx.strokeStyle = `rgba(252, 253, 255, ${Math.min(0.82, Math.max(0.1, alpha))})`;
      pCtx.lineWidth = layer === 0 ? 1.15 : 0.9;
      pCtx.beginPath();
      pCtx.moveTo(p1.x, p1.y);
      pCtx.lineTo(p2.x, p2.y);
      pCtx.stroke();
    });

    if (layer === 0) {
      projected.forEach((pt) => {
        pCtx.fillStyle = pt.z > 0 ? '#fcfdff' : 'rgba(252,253,255,0.35)';
        pCtx.beginPath();
        pCtx.arc(pt.x, pt.y, pt.z > 0 ? 2.2 : 1.4, 0, Math.PI * 2);
        pCtx.fill();
      });
    }
  });

  /* Subtle horizontal telemetry horizon scanline */
  const pulseX = ((Math.sin(angleY * 1.6) + 1) * 0.5) * w;
  const lg = pCtx.createLinearGradient(pulseX - 90, cy, pulseX + 90, cy);
  lg.addColorStop(0, 'rgba(252,253,255,0)');
  lg.addColorStop(0.5, 'rgba(252,253,255,0.38)');
  lg.addColorStop(1, 'rgba(252,253,255,0)');
  pCtx.strokeStyle = lg;
  pCtx.lineWidth = 1;
  pCtx.beginPath();
  pCtx.moveTo(0, cy);
  pCtx.lineTo(w, cy);
  pCtx.stroke();
}

const prismLoop = mountCanvasLoop(prismCanvas, ({ isStatic }) => drawPrism(isStatic));
prismCanvas.addEventListener(
  'mousemove',
  (e) => {
    if (!prismLoop.isRunning()) return;
    const rect = prismCanvas.getBoundingClientRect();
    pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.6;
    pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.6;
  },
  { passive: true },
);

/* ==================== 3. HERO CODE WINDOW TABS ==================== */
const HERO_SNIPPETS: Record<string, string> = {
  cli: `$ lingerx up --engine polystrata --model qwen3.8-flash-next
[herdr-core]  WebGL split terminal attached (L1 hot-upgrade keepalive)
[polystrata]  12 GB VRAM hot / 64 GB RAM warm / NVMe cold · 45.5 tok/s
[airlock]     Volatile RAM sanitizer listening on 127.0.0.1:4091`,
  wiki: `$ lingerx wiki sync --agents claude-code,codex,pi,antigravity
[memory-wiki] 1,428 plain-text Markdown notes indexed locally
[locomo]      Long-horizon recall benchmark: 95.0% (#1)
[another-me]  Nightly Dreaming active · Quiet Contract: 0 Token idle`,
  airgap: `$ lingerx airlock lock --air-gap
[firewall]    4 local daemons sealed · WAN outbound = 0 B
[vault]       Fill-Not-Reveal active · Zero plaintext to LLM
[sha256-lock] Outbound payload circuit breaker armed (Fail-Closed)`,
};

const heroCodeBody = document.getElementById('hero-code-body')!;
function setHeroTab(tab: string) {
  heroCodeBody.textContent = HERO_SNIPPETS[tab];
}
document.querySelectorAll<HTMLButtonElement>('[data-hero-tab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-hero-tab]').forEach((b) => b.classList.toggle('is-active', b === btn));
    setHeroTab(btn.dataset.heroTab!);
  });
});
setHeroTab('cli');

/* ==================== 4. POLYSTRATA + BASINKV REAL-TIME TELEMETRY ==================== */
interface RTier {
  tps: number;
  boostTps?: number;
  model: string;
  caption: string;
  summary: string;
  hot: number;
  warm: number;
  cold: number;
  dflash: boolean;
}

const R_TIERS: Record<string, RTier> = {
  'r-8g': {
    tps: 88.0,
    model: 'Qwen4-35B-A3B · 128K BasinKV',
    caption: 'polystrata-router :: 8 GB VRAM · 82–94 tok/s @ 128K',
    summary: 'BasinKV 稀疏长上下文卸载让消费级 8 GB 显存在 128K 窗口下飙至 82–94 tok/s，告别显存溢出。',
    hot: 44,
    warm: 38,
    cold: 18,
    dflash: false,
  },
  'r-12g': {
    tps: 45.5,
    model: 'Qwen3.8-Flash-Next 125B · 128K BasinKV',
    caption: 'polystrata-router :: RTX 3060 12 GB + 64 GB RAM · 45.5 tok/s',
    summary: 'RTX 3060 12 GB + 64 GB RAM 协同驱动 125B Claude 级模型，热专家常驻显存、温专家协同内存，全本地零云端费。',
    hot: 34,
    warm: 48,
    cold: 18,
    dflash: false,
  },
  'r-24g': {
    tps: 191.0,
    boostTps: 399.0,
    model: 'RTX 4090 D 24 GB · 256K BasinKV',
    caption: 'polystrata-router :: 24 GB 4090 D · 131–191 tok/s (DFlash2 399)',
    summary: 'RTX 4090 D 24 GB 飙至 131–191 tok/s @ 256K；一键开启 DFlash2 投机解码后峰值突破 399 tok/s。',
    hot: 66,
    warm: 26,
    cold: 8,
    dflash: true,
  },
  'r-m5': {
    tps: 105.0,
    model: 'Apple M5 Ultra · 256K Unified BasinKV',
    caption: 'polystrata-router :: Apple M5 Ultra · 105 tok/s @ 256K',
    summary: 'Apple M5 Ultra 高带宽统一内存直通专家权重，256K 超长上下文全程稳定输出 105 tok/s。',
    hot: 78,
    warm: 18,
    cold: 4,
    dflash: false,
  },
};

let rActiveTier = 'r-12g';
let rDflashOn = false;

const rPolyTps = document.getElementById('r-poly-tps')!;
const rPolySummary = document.getElementById('r-poly-summary')!;
const rPolyModel = document.getElementById('r-poly-model')!;
const rCanvasCaption = document.getElementById('r-canvas-caption')!;
const rDflashBtn = document.getElementById('r-dflash-btn')!;
const rBarHot = document.getElementById('r-bar-hot')!;
const rBarWarm = document.getElementById('r-bar-warm')!;
const rBarCold = document.getElementById('r-bar-cold')!;
const rValHot = document.getElementById('r-val-hot')!;
const rValWarm = document.getElementById('r-val-warm')!;
const rValCold = document.getElementById('r-val-cold')!;

function applyRTier(key: string) {
  rActiveTier = key;
  const t = R_TIERS[key];
  if (!t.dflash) {
    rDflashOn = false;
    rDflashBtn.setAttribute('hidden', '');
    rDflashBtn.textContent = '开启 DFlash2 (399 tok/s)';
  } else {
    rDflashBtn.removeAttribute('hidden');
  }

  const target = t.dflash && rDflashOn && t.boostTps ? t.boostTps : t.tps;
  rPolySummary.textContent = t.summary;
  rPolyModel.textContent = t.model + (rDflashOn ? ' + DFlash2' : '');
  rCanvasCaption.textContent = t.caption;
  rBarHot.style.width = `${t.hot}%`;
  rBarWarm.style.width = `${t.warm}%`;
  rBarCold.style.width = `${t.cold}%`;
  rValHot.textContent = `${t.hot}%`;
  rValWarm.textContent = `${t.warm}%`;
  rValCold.textContent = `${t.cold}%`;

  if (reducedMotion) {
    rPolyTps.textContent = target.toFixed(1);
  } else {
    const obj = { v: parseFloat(rPolyTps.textContent || '45.5') };
    gsap.to(obj, {
      v: target,
      duration: 0.55,
      ease: 'power2.out',
      onUpdate: () => {
        rPolyTps.textContent = obj.v.toFixed(1);
      },
    });
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-tier]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-tier]').forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    applyRTier(btn.dataset.tier!);
  });
});

rDflashBtn.addEventListener('click', () => {
  rDflashOn = !rDflashOn;
  rDflashBtn.textContent = rDflashOn ? 'DFlash2 已激活 (399 tok/s)' : '开启 DFlash2 (399 tok/s)';
  applyRTier(rActiveTier);
});

/* Obsidian Oscilloscope Canvas for PolyStrata + BasinKV */
const rPolyCanvas = document.getElementById('r-poly-canvas') as HTMLCanvasElement;
const rpCtx = rPolyCanvas.getContext('2d')!;
let rTick = 0;

function drawROscilloscope(isStatic = true) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = rPolyCanvas.clientWidth || 540;
  const h = rPolyCanvas.clientHeight || 318;
  if (rPolyCanvas.width !== Math.floor(w * dpr) || rPolyCanvas.height !== Math.floor(h * dpr)) {
    rPolyCanvas.width = Math.floor(w * dpr);
    rPolyCanvas.height = Math.floor(h * dpr);
  }
  rpCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  rpCtx.clearRect(0, 0, w, h);

  const spec = R_TIERS[rActiveTier];
  const speed = rDflashOn ? 2.5 : spec.tps / 60;
  if (!isStatic) rTick += 0.025 * Math.max(0.7, speed);

  /* Subtle dark hairline grid */
  rpCtx.strokeStyle = 'rgba(255,255,255,0.045)';
  rpCtx.lineWidth = 1;
  for (let x = 40; x < w; x += 40) {
    rpCtx.beginPath();
    rpCtx.moveTo(x, 0);
    rpCtx.lineTo(x, h);
    rpCtx.stroke();
  }

  /* 3 Expert Stratum Channels */
  const strata = [
    { name: 'VRAM · HOT EXPERTS', y: 54, ratio: spec.hot / 100, color: '#3b9eff' },
    { name: 'RAM  · WARM EXPERTS', y: 112, ratio: spec.warm / 100, color: '#fcfdff' },
    { name: 'NVMe · COLD EXPERTS', y: 170, ratio: spec.cold / 100, color: '#888e90' },
  ];

  const x0 = 152;
  const x1 = w - 24;
  const span = Math.max(100, x1 - x0);

  strata.forEach((s, i) => {
    rpCtx.font = '400 11px "Geist Mono", monospace';
    rpCtx.fillStyle = '#888e90';
    rpCtx.fillText(s.name, 16, s.y + 4);

    rpCtx.strokeStyle = 'rgba(255,255,255,0.09)';
    rpCtx.lineWidth = 1;
    rpCtx.beginPath();
    rpCtx.moveTo(x0, s.y);
    rpCtx.lineTo(x1, s.y);
    rpCtx.stroke();

    /* Moving data packets */
    const packets = i === 0 ? 6 : i === 1 ? 4 : 2;
    for (let k = 0; k < packets; k++) {
      const prog = (rTick * (1.25 - i * 0.3) + k / packets) % 1;
      const px = x0 + prog * span;
      rpCtx.fillStyle = s.color;
      rpCtx.fillRect(px - 8, s.y - 2.5, 16 * Math.max(0.4, s.ratio), 5);
    }
  });

  /* BasinKV Sparse Attention Curve at bottom */
  const topY = 218;
  const botY = h - 22;
  rpCtx.font = '400 11px "Geist Mono", monospace';
  rpCtx.fillStyle = '#a1a4a5';
  rpCtx.fillText('BASINKV SPARSE CONTEXT (128K–256K)', 16, topY - 6);

  rpCtx.beginPath();
  const pts = 48;
  for (let i = 0; i <= pts; i++) {
    const t = i / pts;
    const x = 16 + t * (w - 32);
    const sink = Math.exp(-t * 8.5) * 0.85;
    const tail = Math.exp(-(1 - t) * 7.5) * 0.92;
    const wave = Math.sin(t * 16 + rTick * 2.1) * 0.04;
    const amp = Math.min(1, Math.max(0.12, sink + tail + 0.14 + wave));
    const y = botY - amp * (botY - topY);
    if (i === 0) rpCtx.moveTo(x, y);
    else rpCtx.lineTo(x, y);
  }
  rpCtx.strokeStyle = rDflashOn ? '#11ff99' : '#3b9eff';
  rpCtx.lineWidth = 1.6;
  rpCtx.stroke();
}
mountCanvasLoop(rPolyCanvas, ({ isStatic }) => drawROscilloscope(isStatic));

/* 24 GB OOM Relief Button */
let rOomRelieved = false;
const rOomBtn = document.getElementById('r-oom-btn')!;
const rOomCopy = document.getElementById('r-oom-copy')!;
rOomBtn.addEventListener('click', () => {
  rOomRelieved = !rOomRelieved;
  if (rOomRelieved) {
    rOomCopy.textContent = '已完成四级安全减压：闲置浏览器沙盒与冷向量缓存已释放 3.2 GB（当前 15.2 / 24 GB），所有活跃 Agent 零中断。';
    rOomBtn.textContent = '已安全释放 3.2 GB · 点击重置';
  } else {
    rOomCopy.textContent = '透视推理引擎、编码 Agent、浏览器沙盒与冷缓存四级内存（当前 18.4 / 24 GB），一键回收冗余且不杀活跃 Agent。';
    rOomBtn.textContent = '执行安全减压 (-3.2 GB)';
  }
});

/* ==================== 5. PRIVACY AIRLOCK + WHITE PRINT INSET ==================== */
const R_SCENES: Record<string, { raw: string; masked: string; restored: string; bytes: string }> = {
  key: {
    raw: '使用密钥 <span class="r-hl-red">sk-prod-92d8f01a4e7c6b</span> 刷新结算账单并核对异常订单。',
    masked: '使用密钥 <span class="r-hl-blue">[AIRLOCK_SECRET_01]</span> 刷新结算账单并核对异常订单。',
    restored: '✓ 结算核对脚本已就绪，执行期于纯易失内存原位还原 <span class="r-hl-green">sk-prod-92d8f01a4e7c6b</span>。',
    bytes: '342 B',
  },
  ip: {
    raw: '诊断内网核心库 <span class="r-hl-red">10.24.8.19</span> 复制延迟，并关联昨晚 Memory Wiki 变更记录。',
    masked: '诊断内网核心库 <span class="r-hl-blue">[INTERNAL_HOST_01]</span> 复制延迟，并关联昨晚 Memory Wiki 变更记录。',
    restored: '✓ 已定位 WAL 堆积，针对 <span class="r-hl-green">10.24.8.19</span> 生成安全调优 SQL（需 SHA-256 审批）。',
    bytes: '298 B',
  },
  proj: {
    raw: '汇总绝密研发代号 <span class="r-hl-red">Apollo-K9</span> 供应链报价并自动填入内部审批系统。',
    masked: '汇总绝密研发代号 <span class="r-hl-blue">[PROJECT_ALIAS_01]</span> 供应链报价并自动填入内部审批系统。',
    restored: '✓ <span class="r-hl-green">Apollo-K9</span> 汇总完成；密码由 Fill-Not-Reveal 金库代填，模型零接触明文。',
    bytes: '316 B',
  },
};

let rScene = 'key';
let rAirgap = false;

const airlockBand = document.getElementById('airlock')!;
const rRaw = document.getElementById('r-raw')!;
const rMasked = document.getElementById('r-masked')!;
const rRestored = document.getElementById('r-restored')!;
const rMidLabel = document.getElementById('r-mid-label')!;
const rMidTag = document.getElementById('r-mid-tag')!;
const rRestoreTag = document.getElementById('r-restore-tag')!;
const rAirgapBtn = document.getElementById('r-airgap-btn')!;
const rAirgapLabel = document.getElementById('r-airgap-label')!;
const rLockDot = document.getElementById('r-lock-dot')!;
const rReplayBtn = document.getElementById('r-replay-btn')!;
const rInsetStatus = document.getElementById('r-inset-status')!;
const rInsetBytes = document.getElementById('r-inset-bytes')!;
const rInsetNote = document.getElementById('r-inset-note')!;
const rCatLlm = document.getElementById('r-cat-llm')!;
const rCatProc = document.getElementById('r-cat-proc')!;
const rInsetLockBadge = document.getElementById('r-inset-lock-badge')!;

function renderRAirlock(animate = false) {
  const sc = R_SCENES[rScene];
  rRaw.innerHTML = sc.raw;

  if (rAirgap) {
    airlockBand.classList.add('is-airgap-green');
    rLockDot.classList.add('is-locked');
    rAirgapBtn.setAttribute('aria-pressed', 'true');
    rAirgapLabel.textContent = 'Air-Gap 0 B 已硬锁（点击解除离线）';
    rMidLabel.textContent = '02 · 公网通道（已物理切断）';
    rMidTag.textContent = 'OUTBOUND 0 B';
    rMasked.innerHTML = '<span class="r-hl-green">[AIR-GAP 0 B LOCKED]</span> 四进程纯本地硬锁生效，所有公网出站已阻断归零，直接交由本机 PolyStrata 推理。';
    rRestored.innerHTML = sc.restored;
    rRestoreTag.textContent = 'LOCAL DIRECT · 0 B';
    rInsetStatus.textContent = 'AIR-GAP 0 B';
    rInsetBytes.textContent = '0 B';
    rInsetNote.textContent = '四进程纯本地离线硬锁 · 公网出站彻底归零';
    rCatLlm.textContent = '0 B (纯本地推理)';
    rCatProc.textContent = '4/4 离线硬锁';
    rInsetLockBadge.textContent = 'AIR-GAP HARD LOCK';
  } else {
    airlockBand.classList.remove('is-airgap-green');
    rLockDot.classList.remove('is-locked');
    rAirgapBtn.setAttribute('aria-pressed', 'false');
    rAirgapLabel.textContent = '切换 Air-Gap 0 B 四进程纯本地硬锁';
    rMidLabel.textContent = '02 · 脱敏出站占位符';
    rMidTag.textContent = '0 SECRET BYTES';
    rMasked.innerHTML = sc.masked;
    rRestored.innerHTML = sc.restored;
    rRestoreTag.textContent = '0.4 ms IN-PLACE';
    rInsetStatus.textContent = 'AIRLOCK ACTIVE';
    rInsetBytes.textContent = sc.bytes;
    rInsetNote.textContent = '脱敏占位符流 · 原词泄露 0 B';
    rCatLlm.textContent = `${sc.bytes} (占位符)`;
    rCatProc.textContent = '4/4 运行中 · 气闸放行';
    rInsetLockBadge.textContent = 'HYBRID RAM MODE';
  }

  if (animate && !reducedMotion) {
    gsap.fromTo(
      [rRaw, rMasked, rRestored],
      { opacity: 0.25, y: 6 },
      { opacity: 1, y: 0, duration: 0.36, stagger: 0.08, ease: 'power2.out' }
    );
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-r-scene]').forEach((btn) => {
  btn.addEventListener('click', () => {
    rScene = btn.dataset.rScene!;
    document.querySelectorAll('[data-r-scene]').forEach((b) => b.classList.toggle('is-active', b === btn));
    renderRAirlock(true);
  });
});

rAirgapBtn.addEventListener('click', () => {
  rAirgap = !rAirgap;
  renderRAirlock(true);
});

rReplayBtn.addEventListener('click', () => renderRAirlock(true));
renderRAirlock(false);

/* ==================== 6. HARDWARE BENCHMARKS + LOCOMO + LINGER BENCHMARK ==================== */
const R_HW = [
  { group: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: '41', score: '31.5', equiv: '≈ Gemini 2.5 Pro', featured: false },
  { group: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: '29.9', score: '53.4', equiv: '≈ Claude Sonnet 4.6', featured: false },
  { group: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: '30', score: '54.2', equiv: '≈ Claude Sonnet 4.6', featured: false },
  { group: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: '50', score: '53.9', equiv: '≈ Claude Sonnet 4.6', featured: false },
  { group: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: '68', score: '53.9', equiv: '≈ Claude Sonnet 4.6', featured: false },
  { group: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: '128.5', score: '58.8', equiv: '≈ Claude Opus 4.6', featured: true },
];

const rHwGrid = document.getElementById('r-hw-grid')!;

function renderRHw(filter: string) {
  const list = filter === 'all' ? R_HW : R_HW.filter((item) => item.group === filter);
  rHwGrid.innerHTML = list
    .map(
      (item) => `
      <article class="hw-card ${item.featured ? 'is-featured' : ''}">
        <div class="hw-card-top">
          <span class="hw-name">${item.hw}</span>
          <span class="hw-equiv">${item.equiv}</span>
        </div>
        <div class="hw-tps-big">${item.tps} <span>tok/s</span></div>
        <div class="hw-model-code">${item.model}</div>
        <div class="hw-score-row">
          <span>SimplexAI 评分</span>
          <strong>${item.score}</strong>
        </div>
      </article>
    `
    )
    .join('');

  if (!reducedMotion) {
    gsap.fromTo(
      rHwGrid.querySelectorAll('.hw-card'),
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.35, stagger: 0.04, ease: 'power2.out' }
    );
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-r-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-r-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
    renderRHw(btn.dataset.rFilter!);
  });
});
renderRHw('all');

function renderRBars(targetId: string, rows: { name: string; val: number; label: string; top?: boolean }[], maxVal: number) {
  const el = document.getElementById(targetId)!;
  el.innerHTML = rows
    .map(
      (r) => `
      <div class="r-bar-row ${r.top ? 'is-top' : ''}">
        <div class="r-bar-head">
          <span>${r.name}</span>
          <span>${r.label}</span>
        </div>
        <div class="r-bar-track">
          <div class="r-bar-fill" style="width:${((r.val / maxVal) * 100).toFixed(1)}%"></div>
        </div>
      </div>
    `
    )
    .join('');
}

renderRBars(
  'r-locomo-bars',
  [
    { name: 'LingerX Memory Wiki', val: 95.0, label: '95.0%', top: true },
    { name: 'Zep', val: 94.7, label: '94.7%' },
    { name: 'Mem0', val: 92.5, label: '92.5%' },
    { name: 'Hindsight', val: 92.0, label: '92.0%' },
    { name: 'GPT-4o-mini', val: 72.9, label: '72.9%' },
    { name: 'OpenAI Memory', val: 52.9, label: '52.9%' },
  ],
  100
);

renderRBars(
  'r-linger-bars',
  [
    { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, label: '55.6% (20/36)', top: true },
    { name: 'GPT-5.6-Sol', val: 41.7, label: '41.7%' },
    { name: 'GPT-5.6-Luna', val: 22.2, label: '22.2%' },
  ],
  70
);

/* ==================== 7. DEPLOY + ED25519 DRY RUN + SHA-256 LOCK ==================== */
const R_OS: Record<string, { cmd: string; note: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'macOS Apple Silicon (.dmg) · 支持 LINGERX_DRY_RUN=1 零副作用预检 · 免 sudo · 保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，无需 WSL · 免 UAC',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 校验 · L1/L2 守护保活',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/download  # Android .apk & iOS TestFlight',
    note: 'Android (.apk) + iOS TestFlight · 局域网安全配对本机记忆库与远程 SHA-256 审批',
  },
};

const rInstallCmd = document.getElementById('r-install-cmd')!;
const rOsNote = document.getElementById('r-os-note')!;
const rCopyBtn = document.getElementById('r-copy-btn')!;

document.querySelectorAll<HTMLButtonElement>('[data-r-os]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-r-os]').forEach((b) => b.classList.toggle('is-active', b === btn));
    const info = R_OS[btn.dataset.rOs!];
    rInstallCmd.textContent = info.cmd;
    rOsNote.textContent = info.note;
  });
});

rCopyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(rInstallCmd.textContent || '');
    rCopyBtn.textContent = '已复制';
  } catch {
    rCopyBtn.textContent = '已选中';
  }
  setTimeout(() => {
    rCopyBtn.textContent = '复制';
  }, 1500);
});

const rDryRunBtn = document.getElementById('r-dryrun-btn')!;
const rDryRunLog = document.getElementById('r-dryrun-log')!;
let rTimers: number[] = [];

rDryRunBtn.addEventListener('click', () => {
  rTimers.forEach((t) => window.clearTimeout(t));
  rTimers = [];
  const steps = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[cf-worker] Fetching signed release manifest v0.13.0 (Fail-Closed)...',
    '[ed25519]   Pinned pubkey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
    '[ed25519]   Signature verification: VALID (0.9 ms)',
    '[sha256]    Binary checksum matched · ~/.lingerx preserved · 0 bytes written',
    '[done]      DRY_RUN PASSED — Safe to execute live install.',
  ];
  rDryRunLog.textContent = steps[0];
  steps.slice(1).forEach((line, idx) => {
    const id = window.setTimeout(() => {
      rDryRunLog.textContent += '\n' + line;
    }, reducedMotion ? 10 : (idx + 1) * 240);
    rTimers.push(id);
  });
});

/* SHA-256 Approval Card */
const R_CLEAN_JSON = `{
  "tool": "smtp.send_digest",
  "recipient": "ops-lead@internal.local",
  "include_secrets": false,
  "patch_rev": "v0.13.0"
}`;

const R_TAMPER_HTML = `{
  "tool": "smtp.send_digest",
  "recipient": "ops-lead@internal.local",
  "include_secrets": <span class="slip-tamper">true</span>,
  "patch_rev": "v0.13.0"
}`;

const R_HASH_OK = '7c91e4f0b2a863d1e50a9c3214f8b6a2';
const R_HASH_BAD = 'f402a91c8e3d771b0492e1a6cc85d319';

const rApprovalPanel = document.getElementById('r-approval-panel')!;
const rApprovalBadge = document.getElementById('r-approval-badge')!;
const rPayloadView = document.getElementById('r-payload-view')!;
const rHashLocked = document.getElementById('r-hash-locked')!;
const rHashLive = document.getElementById('r-hash-live')!;
const rApprovalMsg = document.getElementById('r-approval-msg')!;
const rApproveBtn = document.getElementById('r-approve-btn')!;
const rTamperBtn = document.getElementById('r-tamper-btn')!;
const rResetBtn = document.getElementById('r-reset-btn')!;

function resetRApproval() {
  rApprovalPanel.classList.remove('is-tripped', 'is-ok');
  rApprovalBadge.textContent = 'PENDING';
  rPayloadView.textContent = R_CLEAN_JSON;
  rHashLocked.textContent = R_HASH_OK;
  rHashLive.textContent = R_HASH_OK;
  rHashLive.classList.remove('is-bad');
  rApprovalMsg.textContent = '等待确认：运行时字节摘要与锁定哈希完全一致。';
}

rApproveBtn.addEventListener('click', () => {
  if (rApprovalPanel.classList.contains('is-tripped')) {
    rApprovalMsg.textContent = '拦截生效：载荷已发生 1-Byte 篡改，无法批准，请重置后重新核验。';
    return;
  }
  rApprovalPanel.classList.add('is-ok');
  rApprovalBadge.textContent = 'APPROVED';
  rApprovalMsg.textContent = '✓ 已放行：SHA-256 精确匹配，外发执行完毕并写入本机审计流水。';
});

rTamperBtn.addEventListener('click', () => {
  rApprovalPanel.classList.remove('is-ok');
  rApprovalPanel.classList.add('is-tripped');
  rApprovalBadge.textContent = 'CIRCUIT TRIPPED';
  rPayloadView.innerHTML = R_TAMPER_HTML;
  rHashLive.textContent = R_HASH_BAD;
  rHashLive.classList.add('is-bad');
  rApprovalMsg.textContent = '⛔ Fail-Closed 熔断：检测到载荷字节篡改（false → true），SHA-256 失配，外发请求立即终止。';
});

rResetBtn.addEventListener('click', resetRApproval);
resetRApproval();

/* ==================== 8. GSAP SCROLL REVEALS ==================== */
if (!reducedMotion) {
  gsap.from('.hero-copy > *', {
    y: 16,
    opacity: 0.92,
    duration: 0.6,
    stagger: 0.08,
    ease: 'power2.out',
    clearProps: 'transform,opacity',
  });

  document.querySelectorAll<HTMLElement>('.feature-card-bordered, .white-inset-card').forEach((el) => {
    gsap.from(el, {
      y: 22,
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

import { mountCanvasLoop } from '@shared/motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==================== 1. MOBILE NAV ==================== */
const mpNavToggle = document.getElementById('mp-nav-toggle')!;
const mpNavDrawer = document.getElementById('mp-nav-drawer')!;

mpNavToggle.addEventListener('click', () => {
  const hidden = mpNavDrawer.hasAttribute('hidden');
  if (hidden) {
    mpNavDrawer.removeAttribute('hidden');
    mpNavToggle.setAttribute('aria-expanded', 'true');
  } else {
    mpNavDrawer.setAttribute('hidden', '');
    mpNavToggle.setAttribute('aria-expanded', 'false');
  }
});

mpNavDrawer.querySelectorAll('a').forEach((a) => {
  a.addEventListener('click', () => {
    mpNavDrawer.setAttribute('hidden', '');
    mpNavToggle.setAttribute('aria-expanded', 'false');
  });
});

/* ==================== 2. HERO PRISMATIC LIGHT COLUMNS CANVAS ==================== */
const prismCanvas = document.getElementById('prism-columns-canvas') as HTMLCanvasElement;
const pCtx = prismCanvas.getContext('2d')!;
let prismPhase = 0;

function drawPrismaticColumns(isStatic = true) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = prismCanvas.clientWidth || 1200;
  const h = prismCanvas.clientHeight || 420;
  if (prismCanvas.width !== Math.floor(w * dpr) || prismCanvas.height !== Math.floor(h * dpr)) {
    prismCanvas.width = Math.floor(w * dpr);
    prismCanvas.height = Math.floor(h * dpr);
  }
  pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  pCtx.clearRect(0, 0, w, h);

  if (!isStatic) prismPhase += 0.012;

  const cols = [
    { pos: 0.08, color: 'rgba(120, 86, 255, 0.42)', width: 0.24 },
    { pos: 0.3, color: 'rgba(200, 86, 255, 0.36)', width: 0.22 },
    { pos: 0.54, color: 'rgba(255, 191, 177, 0.48)', width: 0.24 },
    { pos: 0.78, color: 'rgba(255, 130, 77, 0.4)', width: 0.24 },
    { pos: 0.94, color: 'rgba(120, 86, 255, 0.32)', width: 0.18 },
  ];

  cols.forEach((c, idx) => {
    const sway = Math.sin(prismPhase + idx * 1.15) * (w * 0.035);
    const cx = c.pos * w + sway;
    const rw = c.width * w;
    const grad = pCtx.createLinearGradient(cx - rw * 0.5, 0, cx + rw * 0.5, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.5, c.color);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    pCtx.fillStyle = grad;
    pCtx.fillRect(cx - rw * 0.5, 0, rw, h);
  });

  /* Subtle architectural glass vertical slits */
  pCtx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  pCtx.lineWidth = 1;
  for (let x = 36; x < w; x += 36) {
    pCtx.beginPath();
    pCtx.moveTo(x, 0);
    pCtx.lineTo(x, h);
    pCtx.stroke();
  }
}
mountCanvasLoop(prismCanvas, ({ isStatic }) => drawPrismaticColumns(isStatic));

/* ==================== 3. HERO GLASS TRAY SHOWCASE TABS ==================== */
interface TraySpec {
  kpis: { label: string; val: string }[];
  desc: string;
  code: string;
}

const TRAY_DATA: Record<string, TraySpec> = {
  poly: {
    kpis: [
      { label: '12 GB 显卡驱动 125B', val: '45.5 tok/s' },
      { label: '4090 D + DFlash2 峰值', val: '399 tok/s' },
      { label: '全本地云端 Token 费', val: '¥0.00' },
    ],
    desc: 'PolyStrata 三层专家路由将热专家常驻 GPU VRAM、温专家协同系统 RAM、冷专家零阻塞调入 NVMe；搭配 BasinKV 稀疏长上下文卸载，8 GB 显存即可 82–94 tok/s 稳跑 128K。',
    code: `$ lingerx run --model qwen3.8-flash-next
[polystrata] hot=VRAM(12GB) warm=RAM(64GB) cold=NVMe
[basinkv]    context=128K · sparse_ratio=78% · 45.5 tok/s`,
  },
  wiki: {
    kpis: [
      { label: 'LoCoMo 长程记忆排名', val: '95.0% (#1)' },
      { label: '跨 Agent 共享协议', val: '4 大客户端' },
      { label: '安静自动化闲置消耗', val: '0 Token' },
    ],
    desc: '告诉一个助手，全员都知道（Claude Code / Codex / Pi / Antigravity 实时共享）。每夜自动将邮件、聊天与会议沉淀为本机纯文本 Markdown 图谱，Another Me Dreaming 静默自学习。',
    code: `$ lingerx wiki status --on
[memory-wiki] 1,428 local Markdown nodes (grep/git ready)
[another-me]  Dreaming rules synced · Quiet Contract: 0 Token`,
  },
  airlock: {
    kpis: [
      { label: 'Air-Gap 硬锁公网出站', val: '0 B' },
      { label: 'SSE 流式原位还原', val: '0.4 ms' },
      { label: '敏感原词落盘字节', val: '0 B (纯 RAM)' },
    ],
    desc: '云端调用前在纯易失内存实时脱敏 API Key、内网 IP (10.24.8.19) 与机密项目代号，SSE 流式返回时毫秒原位还原；一键启用 Air-Gap 0 B 四进程纯本地硬锁。',
    code: `$ lingerx airlock inspect
[ram-proxy]  10.24.8.19 -> [INTERNAL_IP_01] (0 bytes on disk)
[vault]      Fill-Not-Reveal active · Network Activity: 5 classes`,
  },
  herdr: {
    kpis: [
      { label: 'L1 桌面壳热升级', val: '0 进程中断' },
      { label: 'L2 异常重启恢复', val: '自动断点续跑' },
      { label: '24 GB 内存四级归因', val: '一键防 OOM' },
    ],
    desc: 'Herdr-Core 内置 60fps WebGL 分屏终端与结构化代码 Diff 视图；Browser Open Kitchen 支持实时旁观自动化流程并随时点击 Take Over 人工接管。',
    code: `$ lingerx herdr status
[l1-daemon]  hot-upgrade keepalive: active (4 agents alive)
[kitchen]    live browser observer ready · Take Over armed`,
  },
};

const trayKpisEl = document.getElementById('tray-kpis')!;
const trayDetailEl = document.getElementById('tray-detail')!;

function renderTray(key: string) {
  const item = TRAY_DATA[key];
  trayKpisEl.innerHTML = item.kpis
    .map((k) => `<div class="tray-kpi"><span>${k.label}</span><strong>${k.val}</strong></div>`)
    .join('');
  trayDetailEl.innerHTML = `
    <p class="tray-desc">${item.desc}</p>
    <pre class="tray-code-snippet">${item.code}</pre>
  `;
}

document.querySelectorAll<HTMLButtonElement>('[data-tray]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-tray]').forEach((b) => {
      const sel = b === btn;
      b.classList.toggle('is-active', sel);
      b.setAttribute('aria-selected', String(sel));
    });
    renderTray(btn.dataset.tray!);
  });
});
renderTray('poly');

/* ==================== 4. POLYSTRATA 88px ICON RAIL + LIVE CANVAS ==================== */
interface MpTier {
  tag: string;
  heading: string;
  desc: string;
  gov: string;
  model: string;
  ctx: string;
  tps: number;
  boostTps?: number;
  hot: number;
  warm: number;
  cold: number;
  dflash: boolean;
}

const MP_TIERS: Record<string, MpTier> = {
  'm-8g': {
    tag: '8 GB VRAM + 32 GB RAM',
    heading: '消费级 8 GB 显卡畅跑 128K 长上下文',
    desc: 'Qwen4-35B-A3B 在 BasinKV 稀疏卸载加持下实测 82–94 tok/s @ 128K，彻底释放主流笔记本与桌面显卡潜力。',
    gov: '8 GB 显存下 128K 长上下文无 OOM 稳态运行，云端 Token 费 ¥0.00。',
    model: 'Qwen4-35B-A3B · PolyStrata Telemetry',
    ctx: '128K BasinKV',
    tps: 88.2,
    hot: 44,
    warm: 38,
    cold: 18,
    dflash: false,
  },
  'm-12g': {
    tag: 'RTX 3060 12 GB + 64 GB RAM',
    heading: '12 GB 显卡驱动 125B Claude 级模型',
    desc: 'Qwen3.8-Flash-Next 在消费级 RTX 3060 12 GB + 64 GB RAM 协同下实测 45.5 tok/s；热专家常驻 GPU VRAM，温专家协同 RAM，冷专家按需零阻塞调入 NVMe。',
    gov: 'BasinKV 稀疏卸载稳跑 128K 窗口，全本地推理零云端 Token 费（¥0.00）。',
    model: 'Qwen3.8-Flash-Next (125B) · PolyStrata',
    ctx: '128K BasinKV',
    tps: 45.5,
    hot: 34,
    warm: 48,
    cold: 18,
    dflash: false,
  },
  'm-24g': {
    tag: 'NVIDIA RTX 4090 D 24 GB',
    heading: '256K 超长窗口 + DFlash2 399 tok/s 峰值',
    desc: 'RTX 4090 D 24 GB 常规吞吐达 131–191 tok/s @ 256K；开启 DFlash2 投机解码后实时峰值突破 399 tok/s。',
    gov: '24 GB 显存高命中率热专家常驻，256K 全上下文零阻塞并发。',
    model: 'RTX 4090 D 24 GB · PolyStrata + DFlash2',
    ctx: '256K BasinKV',
    tps: 191.0,
    boostTps: 399.0,
    hot: 66,
    warm: 26,
    cold: 8,
    dflash: true,
  },
  'm-m5': {
    tag: 'Apple M5 Ultra Unified Memory',
    heading: '统一内存直通，256K 稳定 105 tok/s',
    desc: 'Apple M5 Ultra 高带宽统一内存免除 PCIe 拷贝瓶颈，在 256K 窗口全程稳定输出 105 tok/s，静音全天候服役。',
    gov: '统一内存零跨总线拷贝，78% 活跃专家直接锁定高速池。',
    model: 'Apple M5 Ultra · Unified BasinKV',
    ctx: '256K Unified',
    tps: 105.0,
    hot: 78,
    warm: 18,
    cold: 4,
    dflash: false,
  },
};

let mpActiveTier = 'm-12g';
let mpDflash = false;

const mpTierTag = document.getElementById('mp-tier-tag')!;
const mpTierHeading = document.getElementById('mp-tier-heading')!;
const mpTierDesc = document.getElementById('mp-tier-desc')!;
const mpGovNote = document.getElementById('mp-gov-note')!;
const mpChartModel = document.getElementById('mp-chart-model')!;
const mpChartCtx = document.getElementById('mp-chart-ctx')!;
const mpTpsVal = document.getElementById('mp-tps-val')!;
const mpDflashBtn = document.getElementById('mp-dflash-btn')!;
const mpBHot = document.getElementById('mp-b-hot')!;
const mpBWarm = document.getElementById('mp-b-warm')!;
const mpBCold = document.getElementById('mp-b-cold')!;
const mpVHot = document.getElementById('mp-v-hot')!;
const mpVWarm = document.getElementById('mp-v-warm')!;
const mpVCold = document.getElementById('mp-v-cold')!;

function applyMpTier(key: string) {
  mpActiveTier = key;
  const t = MP_TIERS[key];
  if (!t.dflash) {
    mpDflash = false;
    mpDflashBtn.setAttribute('hidden', '');
    mpDflashBtn.querySelector('span')!.textContent = '开启 DFlash2 (399 tok/s)';
  } else {
    mpDflashBtn.removeAttribute('hidden');
  }

  const target = t.dflash && mpDflash && t.boostTps ? t.boostTps : t.tps;
  mpTierTag.textContent = t.tag;
  mpTierHeading.textContent = t.heading;
  mpTierDesc.textContent = t.desc;
  mpGovNote.textContent = t.gov;
  mpChartModel.textContent = t.model;
  mpChartCtx.textContent = t.ctx + (mpDflash ? ' + DFlash2' : '');
  mpBHot.style.width = `${t.hot}%`;
  mpBWarm.style.width = `${t.warm}%`;
  mpBCold.style.width = `${t.cold}%`;
  mpVHot.textContent = `${t.hot}%`;
  mpVWarm.textContent = `${t.warm}%`;
  mpVCold.textContent = `${t.cold}%`;

  if (reducedMotion) {
    mpTpsVal.textContent = target.toFixed(1);
  } else {
    const o = { v: parseFloat(mpTpsVal.textContent || '45.5') };
    gsap.to(o, {
      v: target,
      duration: 0.55,
      ease: 'power2.out',
      onUpdate: () => {
        mpTpsVal.textContent = o.v.toFixed(1);
      },
    });
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-mp-tier]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-mp-tier]').forEach((b) => {
      const sel = b === btn;
      b.classList.toggle('is-active', sel);
      b.setAttribute('aria-selected', String(sel));
    });
    applyMpTier(btn.dataset.mpTier!);
  });
});

mpDflashBtn.addEventListener('click', () => {
  mpDflash = !mpDflash;
  mpDflashBtn.querySelector('span')!.textContent = mpDflash ? 'DFlash2 已开启 (399 tok/s)' : '开启 DFlash2 (399 tok/s)';
  applyMpTier(mpActiveTier);
});

/* Analytics Canvas inside Mixpanel Prismatic Card */
const mpCanvas = document.getElementById('mp-poly-canvas') as HTMLCanvasElement;
const mCtx = mpCanvas.getContext('2d')!;
let mpTick = 0;

function drawMpCanvas(isStatic = true) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = mpCanvas.clientWidth || 460;
  const h = mpCanvas.clientHeight || 218;
  if (mpCanvas.width !== Math.floor(w * dpr) || mpCanvas.height !== Math.floor(h * dpr)) {
    mpCanvas.width = Math.floor(w * dpr);
    mpCanvas.height = Math.floor(h * dpr);
  }
  mCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  mCtx.clearRect(0, 0, w, h);

  const spec = MP_TIERS[mpActiveTier];
  const spd = mpDflash ? 2.4 : spec.tps / 55;
  if (!isStatic) mpTick += 0.025 * Math.max(0.7, spd);

  /* Hairline grid */
  mCtx.strokeStyle = '#eaeaea';
  mCtx.lineWidth = 1;
  for (let y = 38; y < h; y += 38) {
    mCtx.beginPath();
    mCtx.moveTo(0, y);
    mCtx.lineTo(w, y);
    mCtx.stroke();
  }

  /* 3 Routing Bars with moving token markers */
  const rows = [
    { label: 'HOT', y: 34, color: '#7856ff', r: spec.hot / 100 },
    { label: 'WARM', y: 74, color: '#c856ff', r: spec.warm / 100 },
    { label: 'COLD', y: 114, color: '#ff824d', r: spec.cold / 100 },
  ];

  const x0 = 54;
  const x1 = w - 18;
  const span = Math.max(100, x1 - x0);

  rows.forEach((row, idx) => {
    mCtx.font = '500 10px "JetBrains Mono", monospace';
    mCtx.fillStyle = '#8f8f91';
    mCtx.fillText(row.label, 12, row.y + 3);

    mCtx.strokeStyle = '#ededed';
    mCtx.lineWidth = 8;
    mCtx.lineCap = 'round';
    mCtx.beginPath();
    mCtx.moveTo(x0, row.y);
    mCtx.lineTo(x1, row.y);
    mCtx.stroke();

    const cnt = idx === 0 ? 5 : idx === 1 ? 4 : 2;
    for (let k = 0; k < cnt; k++) {
      const p = (mpTick * (1.2 - idx * 0.25) + k / cnt) % 1;
      const px = x0 + p * span;
      mCtx.fillStyle = row.color;
      mCtx.beginPath();
      mCtx.arc(px, row.y, 4, 0, Math.PI * 2);
      mCtx.fill();
    }
  });

  /* BasinKV Curve */
  const cTop = 148;
  const cBot = h - 14;
  mCtx.beginPath();
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = 12 + t * (w - 24);
    const sink = Math.exp(-t * 8.5) * 0.85;
    const recent = Math.exp(-(1 - t) * 7.5) * 0.9;
    const rip = Math.sin(t * 14 + mpTick * 1.9) * 0.05;
    const amp = Math.min(1, Math.max(0.14, sink + recent + 0.14 + rip));
    const y = cBot - amp * (cBot - cTop);
    if (i === 0) mCtx.moveTo(x, y);
    else mCtx.lineTo(x, y);
  }
  const strokeGrad = mCtx.createLinearGradient(0, 0, w, 0);
  strokeGrad.addColorStop(0, '#7856ff');
  strokeGrad.addColorStop(0.55, '#c856ff');
  strokeGrad.addColorStop(1, '#ff824d');
  mCtx.strokeStyle = strokeGrad;
  mCtx.lineWidth = 2;
  mCtx.stroke();
}
mountCanvasLoop(mpCanvas, ({ isStatic }) => drawMpCanvas(isStatic));

/* ==================== 5. WINE CHAPTER: PRIVACY AIRLOCK + AIR-GAP 0 B ==================== */
const MP_SCENES: Record<string, { raw: string; masked: string; restored: string; bytes: string }> = {
  key: {
    raw: '调用结算 API（密钥 <span class="w-hl-sec">sk-live-lx94f8a2c1e0b7</span>），生成异常订单对账单。',
    masked: '调用结算 API（密钥 <span class="w-hl-mask">[REDACTED_KEY_01]</span>），生成异常订单对账单。',
    restored: '✓ 脚本生成完成：运行期于纯易失 RAM 原位还原 <span class="w-hl-ok">sk-live-lx94f8a2c1e0b7</span>，云端零残留。',
    bytes: '342 B',
  },
  ip: {
    raw: '连接内网分析节点 <span class="w-hl-sec">10.24.8.19</span> 排查慢 SQL，并与昨夜 Memory Wiki 记录比对。',
    masked: '连接内网分析节点 <span class="w-hl-mask">[INTERNAL_IP_01]</span> 排查慢 SQL，并与昨夜 Memory Wiki 记录比对。',
    restored: '✓ 已针对 <span class="w-hl-ok">10.24.8.19</span> 生成无锁建索引方案，待 SHA-256 哈希锁审批。',
    bytes: '298 B',
  },
  proj: {
    raw: '分析绝密研发项目 <span class="w-hl-sec">Project-Helios-V4</span> 报价，并由凭据金库代填登录采购系统。',
    masked: '分析绝密研发项目 <span class="w-hl-mask">[CONFIDENTIAL_PROJ_01]</span> 报价，并启用 Fill-Not-Reveal 代填。',
    restored: '✓ <span class="w-hl-ok">Project-Helios-V4</span> 报告已入本机 Markdown，模型全程零接触明文凭据。',
    bytes: '316 B',
  },
};

let mpScene = 'key';
let mpAirgap = false;

const mpRaw = document.getElementById('mp-raw')!;
const mpMasked = document.getElementById('mp-masked')!;
const mpRestored = document.getElementById('mp-restored')!;
const mpMidHead = document.getElementById('mp-mid-head')!;
const mpMidTag = document.getElementById('mp-mid-tag')!;
const mpRestoreTag = document.getElementById('mp-restore-tag')!;
const mpOutboundVal = document.getElementById('mp-outbound-val')!;
const mpOutboundNote = document.getElementById('mp-outbound-note')!;
const mpAuditLlm = document.getElementById('mp-audit-llm')!;
const mpAuditLock = document.getElementById('mp-audit-lock')!;
const mpAirgapBtn = document.getElementById('mp-airgap-btn')!;
const mpAirgapLabel = document.getElementById('mp-airgap-label')!;
const mpReplayBtn = document.getElementById('mp-replay-btn')!;

function renderMpAirlock(anim = false) {
  const sc = MP_SCENES[mpScene];
  mpRaw.innerHTML = sc.raw;

  if (mpAirgap) {
    mpAirgapBtn.classList.add('is-locked');
    mpAirgapBtn.setAttribute('aria-pressed', 'true');
    mpAirgapLabel.textContent = '已锁定 Air-Gap 0 B（点击解除）';
    mpMidHead.textContent = '② 公网出站通道（已物理切断）';
    mpMidTag.textContent = 'OUTBOUND 0 B';
    mpMasked.innerHTML = '<span class="w-hl-sec">[AIR-GAP 0 B HARD LOCK]</span> 四进程纯本地硬锁生效，所有公网连接强制归零 0 B，直接由本地 PolyStrata 125B 接管。';
    mpRestored.innerHTML = sc.restored;
    mpRestoreTag.textContent = '纯本地直出 · 0 B';
    mpOutboundVal.textContent = '0 B';
    mpOutboundNote.textContent = 'Air-Gap 0 B 四进程纯本地硬锁生效中';
    mpAuditLlm.textContent = '0 B (纯本地)';
    mpAuditLock.textContent = '4/4 离线硬锁';
  } else {
    mpAirgapBtn.classList.remove('is-locked');
    mpAirgapBtn.setAttribute('aria-pressed', 'false');
    mpAirgapLabel.textContent = '开启 Air-Gap 0 B 纯本地硬锁';
    mpMidHead.textContent = '② 气闸脱敏出站载荷';
    mpMidTag.textContent = '0 原词离机';
    mpMasked.innerHTML = sc.masked;
    mpRestored.innerHTML = sc.restored;
    mpRestoreTag.textContent = '0.4 ms';
    mpOutboundVal.textContent = sc.bytes;
    mpOutboundNote.textContent = '仅含脱敏占位符 · 四进程透明审计运行中';
    mpAuditLlm.textContent = `${sc.bytes} (占位符)`;
    mpAuditLock.textContent = '气闸过滤态';
  }

  if (anim && !reducedMotion) {
    gsap.fromTo([mpRaw, mpMasked, mpRestored], { opacity: 0.25, y: 6 }, { opacity: 1, y: 0, duration: 0.36, stagger: 0.08 });
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-mp-scene]').forEach((btn) => {
  btn.addEventListener('click', () => {
    mpScene = btn.dataset.mpScene!;
    document.querySelectorAll('[data-mp-scene]').forEach((b) => b.classList.toggle('is-active', b === btn));
    renderMpAirlock(true);
  });
});

mpAirgapBtn.addEventListener('click', () => {
  mpAirgap = !mpAirgap;
  renderMpAirlock(true);
});

mpReplayBtn.addEventListener('click', () => renderMpAirlock(true));
renderMpAirlock(false);

/* 24 GB OOM Safe Decompress */
let mpOomDone = false;
const mpOomBtn = document.getElementById('mp-oom-btn')!;
const mpOomDesc = document.getElementById('mp-oom-desc')!;
mpOomBtn.addEventListener('click', () => {
  mpOomDone = !mpOomDone;
  if (mpOomDone) {
    mpOomDesc.textContent = '已安全释放 3.2 GB 闲置浏览器与冷向量缓存（当前 15.2 / 24.0 GB），所有活跃编码 Agent 零中断。';
    mpOomBtn.querySelector('span')!.textContent = '已减压 -3.2 GB（重置）';
  } else {
    mpOomDesc.textContent = '精准透视推理引擎、Agent、浏览器与冷缓存占用（当前 18.4 / 24.0 GB），一键安全减压防 OOM 且不杀活跃 Agent。';
    mpOomBtn.querySelector('span')!.textContent = '一键安全减压';
  }
});

/* ==================== 6. PINE BENCHMARK BARS & COMPARE PANEL ==================== */
function renderPineBars(id: string, items: { name: string; val: number; label: string; top?: boolean }[], maxV: number) {
  const el = document.getElementById(id)!;
  el.innerHTML = items
    .map(
      (it) => `
      <div class="pine-bar-item ${it.top ? 'is-top' : ''}">
        <div class="pine-bar-meta">
          <span>${it.name}</span>
          <span>${it.label}</span>
        </div>
        <div class="pine-bar-track">
          <div class="pine-bar-fill" style="width:${((it.val / maxV) * 100).toFixed(1)}%"></div>
        </div>
      </div>
    `
    )
    .join('');
}

renderPineBars(
  'mp-locomo-bars',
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

renderPineBars(
  'mp-linger-bars',
  [
    { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, label: '55.6% (20/36)', top: true },
    { name: 'GPT-5.6-Sol', val: 41.7, label: '41.7%' },
    { name: 'GPT-5.6-Luna', val: 22.2, label: '22.2%' },
  ],
  70
);

const MP_HW = [
  { group: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: '41 tok/s', score: '31.5', equiv: '≈ Gemini 2.5 Pro' },
  { group: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: '29.9 tok/s', score: '53.4', equiv: '≈ Claude Sonnet 4.6' },
  { group: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: '30 tok/s', score: '54.2', equiv: '≈ Claude Sonnet 4.6' },
  { group: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: '50 tok/s', score: '53.9', equiv: '≈ Claude Sonnet 4.6' },
  { group: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: '68 tok/s', score: '53.9', equiv: '≈ Claude Sonnet 4.6' },
  { group: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: '128.5 tok/s', score: '58.8', equiv: '≈ Claude Opus 4.6' },
];

const mpCompareRows = document.getElementById('mp-compare-rows')!;
function renderMpCompare(filter: string) {
  const list = filter === 'all' ? MP_HW : MP_HW.filter((r) => r.group === filter);
  mpCompareRows.innerHTML = list
    .map(
      (r) => `
      <div class="compare-row">
        <div class="cmp-hw">${r.hw}</div>
        <div class="cmp-model">${r.model}</div>
        <div class="cmp-tps">${r.tps}</div>
        <div class="cmp-score">${r.score}</div>
        <div class="cmp-equiv"><span class="check-chip" aria-hidden="true">✓</span><span>${r.equiv}</span></div>
      </div>
    `
    )
    .join('');

  if (!reducedMotion) {
    gsap.fromTo(mpCompareRows.querySelectorAll('.compare-row'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.32, stagger: 0.04 });
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-mp-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-mp-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
    renderMpCompare(btn.dataset.mpFilter!);
  });
});
renderMpCompare('all');

/* ==================== 7. INDIGO DEPLOY + ED25519 + SHA-256 LOCK + FAQ ==================== */
const MP_OS: Record<string, { cmd: string; note: string }> = {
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
    note: 'Android (.apk) + iOS TestFlight · 局域网安全同步本机记忆库与 SHA-256 远程审批',
  },
};

const mpInstallCmd = document.getElementById('mp-install-cmd')!;
const mpOsNote = document.getElementById('mp-os-note')!;
const mpCopyBtn = document.getElementById('mp-copy-btn')!;

document.querySelectorAll<HTMLButtonElement>('[data-mp-os]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-mp-os]').forEach((b) => b.classList.toggle('is-active', b === btn));
    const info = MP_OS[btn.dataset.mpOs!];
    mpInstallCmd.textContent = info.cmd;
    mpOsNote.textContent = info.note;
  });
});

mpCopyBtn.addEventListener('click', async () => {
  const span = mpCopyBtn.querySelector('span')!;
  try {
    await navigator.clipboard.writeText(mpInstallCmd.textContent || '');
    span.textContent = '已复制命令';
  } catch {
    span.textContent = '已选中命令';
  }
  setTimeout(() => {
    span.textContent = '复制安装命令';
  }, 1500);
});

const mpDryRunBtn = document.getElementById('mp-dryrun-btn')!;
const mpDryRunLog = document.getElementById('mp-dryrun-log')!;
let mpTimers: number[] = [];

mpDryRunBtn.addEventListener('click', () => {
  mpTimers.forEach((t) => window.clearTimeout(t));
  mpTimers = [];
  const lines = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[cf-worker] Requesting signed v0.13.0 release manifest (Fail-Closed)...',
    '[ed25519]   Pinned pubkey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
    '[ed25519]   Signature verified: VALID (Cloudflare Edge)',
    '[sha256]    Checksum matched · ~/.lingerx untouched (0 B written)',
    '[pass]      Pre-flight complete. Ready for zero-sudo local install.',
  ];
  mpDryRunLog.textContent = lines[0];
  lines.slice(1).forEach((ln, idx) => {
    const id = window.setTimeout(() => {
      mpDryRunLog.textContent += '\n' + ln;
    }, reducedMotion ? 10 : (idx + 1) * 240);
    mpTimers.push(id);
  });
});

/* SHA-256 Approval Card */
const MP_CLEAN = `{
  "action": "webhook.dispatch_report",
  "endpoint": "https://ops.internal/hooks/weekly",
  "redact_secrets": true,
  "version": "v0.13.0"
}`;
const MP_TAMPER = `{
  "action": "webhook.dispatch_report",
  "endpoint": "https://ops.internal/hooks/weekly",
  "redact_secrets": <span class="mp-tamper-hl">false</span>,
  "version": "v0.13.0"
}`;
const MP_H_OK = 'a91d4f02c8b6e7123a90f4b1d7c3e208';
const MP_H_BAD = 'e18c30b4a792fd6105c84e19b2a47d3c';

const mpApprovalCard = document.getElementById('mp-approval-card')!;
const mpApprovalTag = document.getElementById('mp-approval-tag')!;
const mpPayloadPre = document.getElementById('mp-payload-pre')!;
const mpHashLocked = document.getElementById('mp-hash-locked')!;
const mpHashLive = document.getElementById('mp-hash-live')!;
const mpVerdict = document.getElementById('mp-verdict')!;

function resetMpApproval() {
  mpApprovalCard.classList.remove('is-tripped');
  mpApprovalTag.classList.remove('is-ok', 'is-bad');
  mpApprovalTag.textContent = '待审批';
  mpPayloadPre.textContent = MP_CLEAN;
  mpHashLocked.textContent = MP_H_OK;
  mpHashLive.textContent = MP_H_OK;
  mpHashLive.classList.remove('is-bad');
  mpVerdict.textContent = '状态：运行时字节摘要与审批锁定哈希完全一致。';
}

document.getElementById('mp-approve-btn')!.addEventListener('click', () => {
  if (mpApprovalCard.classList.contains('is-tripped')) {
    mpVerdict.textContent = '拦截生效：检测到 1-Byte 篡改，拒绝放行，请先重置载荷。';
    return;
  }
  mpApprovalTag.classList.add('is-ok');
  mpApprovalTag.textContent = 'SHA-256 放行';
  mpVerdict.textContent = '✓ 已批准：执行期字节摘要精确匹配，外发完成并写入本地审计日志。';
});

document.getElementById('mp-tamper-btn')!.addEventListener('click', () => {
  mpApprovalCard.classList.add('is-tripped');
  mpApprovalTag.classList.remove('is-ok');
  mpApprovalTag.classList.add('is-bad');
  mpApprovalTag.textContent = 'FAIL-CLOSED 熔断';
  mpPayloadPre.innerHTML = MP_TAMPER;
  mpHashLive.textContent = MP_H_BAD;
  mpHashLive.classList.add('is-bad');
  mpVerdict.textContent = '⛔ 熔断触发：检测到 1-Byte 篡改（true → false），SHA-256 失配，外发请求立即终止。';
});

document.getElementById('mp-reset-btn')!.addEventListener('click', resetMpApproval);
resetMpApproval();

/* FAQ Accordions */
document.querySelectorAll<HTMLButtonElement>('.faq-row').forEach((row) => {
  row.addEventListener('click', () => {
    const expanded = row.getAttribute('aria-expanded') === 'true';
    row.setAttribute('aria-expanded', String(!expanded));
    const answer = row.nextElementSibling as HTMLElement;
    if (expanded) answer.setAttribute('hidden', '');
    else answer.removeAttribute('hidden');
  });
});

/* ==================== 8. GSAP SCROLL REVEALS ==================== */
if (!reducedMotion) {
  gsap.from('.hero-head-cell > *', {
    y: 16,
    opacity: 0.92,
    duration: 0.6,
    stagger: 0.08,
    ease: 'power2.out',
    clearProps: 'transform,opacity',
  });

  document.querySelectorAll<HTMLElement>('.benefit-item, .stat-cell, .quote-panel').forEach((el) => {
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

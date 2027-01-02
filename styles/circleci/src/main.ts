import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------------------------------
   1. Hero CLI Switcher & Copy
--------------------------------------------------------- */
const heroCliOptions = [
  {
    label: 'macOS / Linux — sh',
    prompt: '$',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  {
    label: 'Windows x64 — PowerShell',
    prompt: 'PS>',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
];
let heroCliIdx = 0;

const heroCliToggle = document.getElementById('hero-cli-toggle');
const heroCliLabel = document.getElementById('hero-cli-platform-label');
const heroCliPrompt = document.getElementById('hero-cli-prompt');
const heroCliCmd = document.getElementById('hero-cli-cmd');
const heroCliCopy = document.getElementById('hero-cli-copy');
const heroCliCopyText = document.getElementById('hero-cli-copy-text');

heroCliToggle?.addEventListener('click', () => {
  heroCliIdx = (heroCliIdx + 1) % heroCliOptions.length;
  const opt = heroCliOptions[heroCliIdx];
  if (heroCliLabel) heroCliLabel.textContent = opt.label;
  if (heroCliPrompt) heroCliPrompt.textContent = opt.prompt;
  if (heroCliCmd) heroCliCmd.textContent = opt.cmd;
});

function copyText(text: string, labelEl: HTMLElement | null, defaultText: string) {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
  if (labelEl) {
    labelEl.textContent = '已复制 ✓';
    window.setTimeout(() => {
      labelEl.textContent = defaultText;
    }, 1600);
  }
}

heroCliCopy?.addEventListener('click', () => {
  copyText(heroCliOptions[heroCliIdx].cmd, heroCliCopyText, '复制');
});

/* ---------------------------------------------------------
   2. Hero 60fps Canvas 2D — CircleCI Pipeline × LingerX DAG
--------------------------------------------------------- */
const heroCanvas = document.getElementById('hero-pipeline-canvas') as HTMLCanvasElement | null;
const heroStageMetric = document.getElementById('hero-stage-metric');
const heroStageEgress = document.getElementById('hero-stage-egress');

const heroStages = [
  {
    name: 'PolyStrata',
    metric: '399 tok/s',
    egress: '0 B · Air-Gapped',
    activeNode: 0,
    accent: '#00db75',
  },
  {
    name: 'Airlock 0 B',
    metric: '1.2 ms SSE',
    egress: '0 B · 四进程硬锁',
    activeNode: 2,
    accent: '#00f583',
  },
  {
    name: 'Herdr L1/L2',
    metric: '95.0% LoCoMo',
    egress: 'L1 保活 · 零 OOM',
    activeNode: 4,
    accent: '#75cdff',
  },
];
let currentHeroStage = 0;

document.querySelectorAll<HTMLButtonElement>('[data-hero-stage]').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentHeroStage = Number(btn.dataset.heroStage || '0');
    document.querySelectorAll('[data-hero-stage]').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    const st = heroStages[currentHeroStage];
    if (heroStageMetric) heroStageMetric.textContent = st.metric;
    if (heroStageEgress) heroStageEgress.textContent = st.egress;
  });
});

function initHeroCanvas() {
  if (!heroCanvas) return;
  const ctx = heroCanvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = heroCanvas.getBoundingClientRect();
    width = Math.max(300, rect.width);
    height = Math.max(240, rect.height);
    heroCanvas.width = Math.round(width * dpr);
    heroCanvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const nodes = [
    { rx: 0.14, ry: 0.28, label: 'PolyStrata', sub: '125B MoE', color: '#00db75' },
    { rx: 0.14, ry: 0.72, label: 'BasinKV', sub: '256K Sparse', color: '#75cdff' },
    { rx: 0.5, ry: 0.5, label: 'Airlock', sub: 'RAM · 0 B', color: '#00f583' },
    { rx: 0.85, ry: 0.28, label: 'Memory Wiki', sub: '95.0% #1', color: '#0055ff' },
    { rx: 0.85, ry: 0.72, label: 'Herdr-Core', sub: 'L1/L2 + Ed25519', color: '#00db75' },
  ];

  const edges: [number, number][] = [
    [0, 2],
    [1, 2],
    [2, 3],
    [2, 4],
    [0, 3],
    [1, 4],
  ];

  let t = 0;
  const draw = (isStatic = true) => {
    ctx.clearRect(0, 0, width, height);

    // Subtle engineering grid
    ctx.strokeStyle = 'rgba(75, 98, 134, 0.18)';
    ctx.lineWidth = 1;
    const step = 28;
    for (let x = step; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = step; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Draw pipeline curves and traveling packets
    edges.forEach(([aIdx, bIdx], idx) => {
      const a = nodes[aIdx];
      const b = nodes[bIdx];
      const ax = a.rx * width;
      const ay = a.ry * height;
      const bx = b.rx * width;
      const by = b.ry * height;
      const cx = (ax + bx) * 0.5;

      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.bezierCurveTo(cx, ay, cx, by, bx, by);
      ctx.strokeStyle = 'rgba(117, 205, 255, 0.28)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Animated data token packet along cubic bezier
      const p = ((t * 0.0085 + idx * 0.19) % 1);
      const u = 1 - p;
      const px = u * u * u * ax + 3 * u * u * p * cx + 3 * u * p * p * cx + p * p * p * bx;
      const py = u * u * u * ay + 3 * u * u * p * ay + 3 * u * p * p * by + p * p * p * by;

      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fillStyle = idx % 2 === 0 ? '#00db75' : '#0055ff';
      ctx.fill();
    });

    // Draw CircleCI concentric pipeline nodes
    const focusIdx = heroStages[currentHeroStage].activeNode;
    nodes.forEach((n, idx) => {
      const x = n.rx * width;
      const y = n.ry * height;
      const isFocus = idx === focusIdx;
      const pulse = isFocus ? 3 + Math.sin(t * 0.08) * 2.5 : 0;

      // Outer concentric ring
      ctx.beginPath();
      ctx.arc(x, y, 22 + pulse, 0, Math.PI * 2);
      ctx.strokeStyle = isFocus ? '#00db75' : 'rgba(75, 98, 134, 0.65)';
      ctx.lineWidth = isFocus ? 2.5 : 1.5;
      ctx.stroke();

      // Node core
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.fillStyle = '#1c273a';
      ctx.fill();
      ctx.strokeStyle = n.color;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Inner checkmark / dot
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = n.color;
      ctx.fill();

      // Labels
      ctx.textAlign = 'center';
      ctx.font = '600 12px Inter, sans-serif';
      ctx.fillStyle = '#fafafa';
      ctx.fillText(n.label, x, y + 36);
      ctx.font = '400 11px "Space Mono", monospace';
      ctx.fillStyle = '#b7bbc0';
      ctx.fillText(n.sub, x, y + 50);
    });

    if (!isStatic) {
      t += 1;
    }
  };

  mountCanvasLoop(heroCanvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}
initHeroCanvas();

/* ---------------------------------------------------------
   3. Interactive Module 1 — PolyStrata MoE + BasinKV Canvas
--------------------------------------------------------- */
interface PolyTier {
  id: string;
  toks: number;
  dflashToks?: number;
  model: string;
  hw: string;
  ctx: string;
  tag: string;
  hot: number;
  warm: number;
  cold: number;
  kvSave: string;
  speedScale: number;
}

const polyTiers: Record<string, PolyTier> = {
  '8gb': {
    id: '8gb',
    toks: 88.4,
    model: 'Qwen4-35B-A3B (BasinKV 稀疏卸载)',
    hw: '消费级 8 GB VRAM · 实测区间 82–94 tok/s',
    ctx: '128K Context',
    tag: '8 GB VRAM · 128K 稀疏上下文',
    hot: 34,
    warm: 48,
    cold: 18,
    kvSave: '-78% VRAM 占用',
    speedScale: 1.35,
  },
  '12gb': {
    id: '12gb',
    toks: 45.5,
    model: 'Qwen3.8-Flash-Next (125B Claude 级)',
    hw: 'RTX 3060 12 GB + 64 GB RAM 协同',
    ctx: '128K Context',
    tag: '125B MoE · 三级协同零阻塞',
    hot: 28,
    warm: 54,
    cold: 18,
    kvSave: '-76% VRAM 占用',
    speedScale: 1.0,
  },
  '24gb': {
    id: '24gb',
    toks: 191.0,
    dflashToks: 399.0,
    model: 'Qwen4-35B-A3B · 256K 超长上下文',
    hw: 'RTX 4090 D 24 GB (131–191 tok/s · DFlash2 399)',
    ctx: '256K Context',
    tag: '24 GB 4090 D · 256K BasinKV',
    hot: 68,
    warm: 24,
    cold: 8,
    kvSave: '-82% KV 显存峰值',
    speedScale: 2.1,
  },
  m5: {
    id: 'm5',
    toks: 105.0,
    model: 'Qwen4-35B-A3B · 统一内存直驱',
    hw: 'Apple M5 Ultra Unified Memory',
    ctx: '256K Context',
    tag: 'Apple M5 Ultra · 256K 稳定直出',
    hot: 82,
    warm: 14,
    cold: 4,
    kvSave: '-80% 内存带宽压力',
    speedScale: 1.55,
  },
};

let activeTierKey = '12gb';
let dflashEnabled = false;

const polyToksEl = document.getElementById('poly-toks');
const polyModelEl = document.getElementById('poly-model');
const polyHwEl = document.getElementById('poly-hw');
const polyCtxBadge = document.getElementById('poly-ctx-badge');
const polyContextTag = document.getElementById('poly-context-tag');
const polyHotPct = document.getElementById('poly-hot-pct');
const polyWarmPct = document.getElementById('poly-warm-pct');
const polyColdPct = document.getElementById('poly-cold-pct');
const polyHotBar = document.getElementById('poly-hot-bar');
const polyWarmBar = document.getElementById('poly-warm-bar');
const polyColdBar = document.getElementById('poly-cold-bar');
const polyKvSave = document.getElementById('poly-kv-save');
const dflashCheckbox = document.getElementById('dflash-checkbox') as HTMLInputElement | null;

const counterState = { val: 45.5 };

function renderPolyTier() {
  const tier = polyTiers[activeTierKey];
  const targetToks = activeTierKey === '24gb' && dflashEnabled && tier.dflashToks ? tier.dflashToks : tier.toks;

  if (prefersReducedMotion) {
    counterState.val = targetToks;
    if (polyToksEl) polyToksEl.textContent = targetToks.toFixed(1).replace(/\.0$/, '');
  } else {
    gsap.to(counterState, {
      val: targetToks,
      duration: 0.55,
      ease: 'power2.out',
      onUpdate: () => {
        if (polyToksEl) {
          const v = counterState.val;
          polyToksEl.textContent = v >= 100 && Number.isInteger(targetToks) ? Math.round(v).toString() : v.toFixed(1);
        }
      },
    });
  }

  if (polyModelEl) {
    polyModelEl.textContent =
      activeTierKey === '24gb' && dflashEnabled ? 'Qwen4-35B-A3B + DFlash2 投机解码' : tier.model;
  }
  if (polyHwEl) polyHwEl.textContent = tier.hw;
  if (polyCtxBadge) polyCtxBadge.textContent = tier.ctx;
  if (polyContextTag) {
    polyContextTag.textContent =
      activeTierKey === '24gb' && dflashEnabled ? '4090 D + DFlash2 · 399 tok/s 峰值' : tier.tag;
  }
  if (polyHotPct) polyHotPct.textContent = `${tier.hot}%`;
  if (polyWarmPct) polyWarmPct.textContent = `${tier.warm}%`;
  if (polyColdPct) polyColdPct.textContent = `${tier.cold}%`;
  if (polyHotBar) polyHotBar.style.width = `${tier.hot}%`;
  if (polyWarmBar) polyWarmBar.style.width = `${tier.warm}%`;
  if (polyColdBar) polyColdBar.style.width = `${tier.cold}%`;
  if (polyKvSave) polyKvSave.textContent = tier.kvSave;
}

document.querySelectorAll<HTMLButtonElement>('[data-tier]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeTierKey = btn.dataset.tier || '12gb';
    document.querySelectorAll<HTMLButtonElement>('[data-tier]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    renderPolyTier();
  });
});

dflashCheckbox?.addEventListener('change', () => {
  dflashEnabled = Boolean(dflashCheckbox.checked);
  if (dflashEnabled && activeTierKey !== '24gb') {
    activeTierKey = '24gb';
    document.querySelectorAll<HTMLButtonElement>('[data-tier]').forEach((b) => {
      const is24 = b.dataset.tier === '24gb';
      b.classList.toggle('is-active', is24);
      b.setAttribute('aria-selected', String(is24));
    });
  }
  renderPolyTier();
});

function initPolyCanvas() {
  const canvas = document.getElementById('polystrata-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(300, rect.width);
    h = Math.max(260, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let tick = 0;
  const experts = Array.from({ length: 18 }, (_, i) => ({
    idx: i,
    phase: i * 0.65,
  }));

  const render = (isStatic = true) => {
    const tier = polyTiers[activeTierKey];
    const boost = activeTierKey === '24gb' && dflashEnabled ? 1.7 : 1.0;
    const speed = tier.speedScale * boost;

    ctx.clearRect(0, 0, w, h);

    // Top half: 3-tier MoE Expert Lanes
    const laneTop = 20;
    const laneH = 44;
    const laneGap = 12;
    const lanes = [
      { label: 'HOT · GPU VRAM', pct: tier.hot, color: '#00db75', bg: 'rgba(0, 219, 117, 0.12)' },
      { label: 'WARM · SYS RAM', pct: tier.warm, color: '#75cdff', bg: 'rgba(117, 205, 255, 0.10)' },
      { label: 'COLD · NVMe', pct: tier.cold, color: '#8fa3bf', bg: 'rgba(75, 98, 134, 0.16)' },
    ];

    const hotCount = Math.max(3, Math.round((tier.hot / 100) * 18));
    const warmCount = Math.max(2, Math.round((tier.warm / 100) * 18));

    lanes.forEach((lane, lIdx) => {
      const y = laneTop + lIdx * (laneH + laneGap);
      ctx.fillStyle = lane.bg;
      ctx.strokeStyle = 'rgba(75, 98, 134, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(14, y, w - 28, laneH, 10);
      ctx.fill();
      ctx.stroke();

      ctx.font = '700 11px "Space Mono", monospace';
      ctx.fillStyle = lane.color;
      ctx.textAlign = 'left';
      ctx.fillText(`${lane.label} (${lane.pct}%)`, 26, y + 26);

      // Draw animated expert blocks inside each lane
      const blockStart = Math.min(200, w * 0.42);
      const availW = w - blockStart - 28;
      const count = lIdx === 0 ? hotCount : lIdx === 1 ? warmCount : Math.max(1, 18 - hotCount - warmCount);
      const slotW = Math.max(12, Math.min(28, (availW - count * 5) / Math.max(1, count)));

      for (let i = 0; i < count; i++) {
        const bx = blockStart + i * (slotW + 5);
        const pulse = 0.55 + 0.45 * Math.sin(tick * 0.05 * speed + experts[(i + lIdx * 5) % 18].phase);
        ctx.fillStyle = lane.color;
        ctx.globalAlpha = 0.35 + pulse * 0.65;
        ctx.beginPath();
        ctx.roundRect(bx, y + 11, slotW, 22, 5);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });

    // Bottom half: BasinKV Sparse Context Curve vs Dense Full KV
    const chartTop = laneTop + 3 * (laneH + laneGap) + 22;
    const chartBottom = h - 24;
    const chartLeft = 24;
    const chartRight = w - 24;
    const chartW = chartRight - chartLeft;
    const chartH = Math.max(70, chartBottom - chartTop);

    ctx.font = '700 11px "Space Mono", monospace';
    ctx.fillStyle = '#b7bbc0';
    ctx.textAlign = 'left';
    ctx.fillText(`BasinKV 稀疏显存曲线 (${tier.ctx})`, chartLeft, chartTop - 6);

    // Dense baseline (dashed linear rise)
    ctx.beginPath();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(245, 185, 178, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.moveTo(chartLeft, chartBottom - 8);
    ctx.lineTo(chartRight, chartTop + 8);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '400 10px "Space Mono", monospace';
    ctx.fillStyle = '#f5b9b2';
    ctx.textAlign = 'right';
    ctx.fillText('传统全量 KV (OOM)', chartRight, chartTop - 6);

    // BasinKV sparse bounded curve (stays flat & low with animated wave)
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const ratio = i / 48;
      const x = chartLeft + ratio * chartW;
      const basinCap = 1 - Math.exp(-ratio * 4.2);
      const wave = Math.sin(ratio * 10 - tick * 0.06 * speed) * 2.4;
      const y = chartBottom - 10 - basinCap * (chartH * 0.32) + wave;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#00db75';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Electric-blue token head dot on curve
    const scanRatio = ((tick * 0.008 * speed) % 1);
    const sx = chartLeft + scanRatio * chartW;
    const sy = chartBottom - 10 - (1 - Math.exp(-scanRatio * 4.2)) * (chartH * 0.32);
    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#0055ff';
    ctx.fill();
    ctx.strokeStyle = '#fafafa';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#00db75';
    ctx.textAlign = 'right';
    ctx.fillText(`BasinKV 稳态显存 (${tier.kvSave})`, chartRight, chartBottom - 14);

    if (!isStatic) {
      tick += 1;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic), { onResize: resize });
}
initPolyCanvas();
renderPolyTier();

/* ---------------------------------------------------------
   4. Interactive Module 2 — Privacy Airlock + Air-Gap 0 B
--------------------------------------------------------- */
interface AirlockScenario {
  rawHtml: string;
  scrubbedHtml: string;
  restoredHtml: string;
  countText: string;
  bytes: string;
}

const airlockScenarios: Record<string, AirlockScenario> = {
  apikey: {
    rawHtml: `检查生产支付网关连接并轮换密钥：\nSTRIPE_KEY=<span class="tok-secret">sk_live_98a7f2c4e1b09d44a8e2</span>\nOPENAI_KEY=<span class="tok-secret">sk-proj-LX9021-prod-7741a</span>`,
    scrubbedHtml: `检查生产支付网关连接并轮换密钥：\nSTRIPE_KEY=<span class="tok-mask">[LX_RAM_SECRET_01]</span>\nOPENAI_KEY=<span class="tok-mask">[LX_RAM_SECRET_02]</span>`,
    restoredHtml: `已完成配置诊断与轮换脚本生成：\nSTRIPE_KEY=<span class="tok-restored">sk_live_98a7f2c4e1b09d44a8e2</span>\nOPENAI_KEY=<span class="tok-restored">sk-proj-LX9021-prod-7741a</span>`,
    countText: '2 处生产 API 密钥',
    bytes: '1.4 KB 脱敏外发',
  },
  intranet: {
    rawHtml: `分析内网集群告警日志：\nSSH_HOST=<span class="tok-secret">10.24.8.19</span>:2222\nDB_REPLICA=<span class="tok-secret">10.24.8.42</span> (pg-primary-cn)`,
    scrubbedHtml: `分析内网集群告警日志：\nSSH_HOST=<span class="tok-mask">[LX_INTRANET_IP_01]</span>:2222\nDB_REPLICA=<span class="tok-mask">[LX_INTRANET_IP_02]</span> (pg-primary-cn)`,
    restoredHtml: `定位到连接池耗尽，建议重启节点：\nSSH_HOST=<span class="tok-restored">10.24.8.19</span>:2222\nDB_REPLICA=<span class="tok-restored">10.24.8.42</span> (pg-primary-cn)`,
    countText: '2 处内网私有 IP',
    bytes: '1.1 KB 脱敏外发',
  },
  codename: {
    rawHtml: `起草 Q4 研发路线图摘要：\n代号：<span class="tok-secret">Project Obsidian-X7</span>\n目标客户：<span class="tok-secret">星航精密制造 · 内部保密</span>`,
    scrubbedHtml: `起草 Q4 研发路线图摘要：\n代号：<span class="tok-mask">[LX_CODENAME_01]</span>\n目标客户：<span class="tok-mask">[LX_CLIENT_02]</span>`,
    restoredHtml: `Q4 路线图交付里程碑已生成：\n代号：<span class="tok-restored">Project Obsidian-X7</span>\n目标客户：<span class="tok-restored">星航精密制造 · 内部保密</span>`,
    countText: '2 处机密项目实体',
    bytes: '1.2 KB 脱敏外发',
  },
};

let activeScenarioKey = 'apikey';
let isAirGap = false;

const rawEl = document.getElementById('airlock-raw');
const scrubbedEl = document.getElementById('airlock-scrubbed');
const restoredEl = document.getElementById('airlock-restored');
const detectedEl = document.getElementById('airlock-tokens-detected');
const restoreStatusEl = document.getElementById('airlock-restore-status');
const airgapCard = document.getElementById('airgap-card');
const airgapBadge = document.getElementById('airgap-badge');
const airgapBytes = document.getElementById('airgap-bytes');
const airgapDesc = document.getElementById('airgap-desc');
const airgapToggleBtn = document.getElementById('airgap-toggle-btn');
const airgapBtnLabel = document.getElementById('airgap-btn-label');
const airlockMidPanel = document.getElementById('airlock-pipe-panel');
const airlockMidBadge = document.getElementById('airlock-mid-badge');
const airlockMidTitle = document.getElementById('airlock-mid-title');
const airlockPipeFoot = document.getElementById('airlock-pipe-foot');
const airlockFlowLine = document.getElementById('airlock-flow-line');
const airlockGateRect = document.getElementById('airlock-gate-rect');
const airlockGateText = document.getElementById('airlock-gate-text');
const airlockCloudDot = document.getElementById('airlock-cloud-dot');
const airlockReplayBtn = document.getElementById('airlock-replay-btn');

function renderAirlock(animate = false) {
  const sc = airlockScenarios[activeScenarioKey];
  if (rawEl) rawEl.innerHTML = sc.rawHtml;
  if (detectedEl) detectedEl.textContent = sc.countText;

  if (isAirGap) {
    airgapCard?.classList.add('is-airgap');
    airlockMidPanel?.classList.add('is-blocked');
    if (airgapBadge) {
      airgapBadge.textContent = 'AIR-GAP 硬锁生效';
      airgapBadge.className = 'badge badge-coral';
    }
    if (airgapBytes) airgapBytes.textContent = '0 B 公网出站';
    if (airgapDesc) airgapDesc.textContent = '四进程纯本地离线硬锁已启用：所有公网 Socket 阻断归零，仅调用本地 PolyStrata 模型。';
    if (airgapBtnLabel) airgapBtnLabel.textContent = '解除 Air-Gap 硬锁（切回 RAM 气闸）';
    airgapToggleBtn?.setAttribute('aria-pressed', 'true');

    if (airlockMidBadge) {
      airlockMidBadge.textContent = '公网通道已熔断';
      airlockMidBadge.className = 'badge badge-coral';
    }
    if (airlockMidTitle) airlockMidTitle.textContent = '02. Air-Gap 0 B 离线阻断';
    if (scrubbedEl) {
      scrubbedEl.innerHTML = `<span class="tok-secret">BLOCKED · 0 B EGRESS</span>\n四进程网络边界已硬锁：\n• linger-core → 127.0.0.1 ONLY\n• polystrata-infer → LOCAL GPU\n• outbound-cloud → DROPPED (0 B)`;
    }
    if (airlockPipeFoot) airlockPipeFoot.textContent = '所有公网出站已硬阻断 · 0 B 外发';
    airlockFlowLine?.setAttribute('stroke', '#f5b9b2');
    airlockGateRect?.setAttribute('fill', '#7a0000');
    if (airlockGateText) airlockGateText.textContent = '0 B LOCKED';
    airlockCloudDot?.setAttribute('fill', '#6b7284');
    if (restoredEl) restoredEl.innerHTML = sc.restoredHtml;
    if (restoreStatusEl) restoreStatusEl.textContent = '纯本地 PolyStrata 直出（零公网接触）';

    const cloudAudit = document.querySelector('[data-audit="cloud"]');
    if (cloudAudit) cloudAudit.textContent = '已阻断 (0 B)';
  } else {
    airgapCard?.classList.remove('is-airgap');
    airlockMidPanel?.classList.remove('is-blocked');
    if (airgapBadge) {
      airgapBadge.textContent = 'RAM 气闸护航';
      airgapBadge.className = 'badge badge-green';
    }
    if (airgapBytes) airgapBytes.textContent = sc.bytes;
    if (airgapDesc) airgapDesc.textContent = '敏感凭据已替换为易失占位符，原词仅存在于本机 RAM，不落盘不留痕。';
    if (airgapBtnLabel) airgapBtnLabel.textContent = '开启 Air-Gap 0 B 纯本地硬锁';
    airgapToggleBtn?.setAttribute('aria-pressed', 'false');

    if (airlockMidBadge) {
      airlockMidBadge.textContent = '易失内存映射表';
      airlockMidBadge.className = 'badge badge-blue';
    }
    if (airlockMidTitle) airlockMidTitle.textContent = '02. 云端出站脱敏载荷';
    if (scrubbedEl) scrubbedEl.innerHTML = sc.scrubbedHtml;
    if (airlockPipeFoot) airlockPipeFoot.textContent = '不落盘 · 会话结束 RAM 即刻清零';
    airlockFlowLine?.setAttribute('stroke', '#00db75');
    airlockGateRect?.setAttribute('fill', '#1c273a');
    if (airlockGateText) airlockGateText.textContent = 'RAM MASK';
    airlockCloudDot?.setAttribute('fill', '#0055ff');
    if (restoredEl) restoredEl.innerHTML = sc.restoredHtml;
    if (restoreStatusEl) restoreStatusEl.textContent = 'SSE 原位无损还原完成 (1.2 ms)';

    const cloudAudit = document.querySelector('[data-audit="cloud"]');
    if (cloudAudit) cloudAudit.textContent = 'RAM 已脱敏';
  }

  if (animate && !prefersReducedMotion) {
    gsap.fromTo(
      '.airlock-panel',
      { y: 8, opacity: 0.72 },
      { y: 0, opacity: 1, duration: 0.35, stagger: 0.08, ease: 'power2.out' }
    );
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-scenario]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeScenarioKey = btn.dataset.scenario || 'apikey';
    document.querySelectorAll<HTMLButtonElement>('[data-scenario]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    renderAirlock(true);
  });
});

airgapToggleBtn?.addEventListener('click', () => {
  isAirGap = !isAirGap;
  renderAirlock(true);
});

airlockReplayBtn?.addEventListener('click', () => {
  renderAirlock(true);
});

renderAirlock(false);

/* ---------------------------------------------------------
   5. Interactive Module 3 — 6-Tier Hardware Benchmarks
--------------------------------------------------------- */
interface HwRow {
  vendor: 'mac' | 'nvidia';
  hw: string;
  model: string;
  speed: number;
  speedText: string;
  score: string;
  tier: string;
}

const hwRows: HwRow[] = [
  {
    vendor: 'mac',
    hw: 'Mac 16 GB',
    model: 'Spark-X2.6-4B Q4_K_M',
    speed: 41,
    speedText: '41 tok/s',
    score: '31.5',
    tier: '≈ Gemini 2.5 Pro',
  },
  {
    vendor: 'mac',
    hw: 'Mac 24 GB',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    speed: 29.9,
    speedText: '29.9 tok/s',
    score: '53.4',
    tier: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'mac',
    hw: 'Mac 32 GB',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    speed: 30,
    speedText: '30 tok/s',
    score: '54.2',
    tier: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    hw: 'NVIDIA 8 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    speed: 50,
    speedText: '50 tok/s',
    score: '53.9',
    tier: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    hw: 'NVIDIA 12 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    speed: 68,
    speedText: '68 tok/s',
    score: '53.9',
    tier: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    hw: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    speed: 128.5,
    speedText: '128.5 tok/s',
    score: '58.8',
    tier: '≈ Claude Opus 4.6',
  },
];

const hwRowsContainer = document.getElementById('hw-rows-container');

function renderHwRows(filter: 'all' | 'mac' | 'nvidia') {
  if (!hwRowsContainer) return;
  const list = filter === 'all' ? hwRows : hwRows.filter((r) => r.vendor === filter);
  hwRowsContainer.innerHTML = list
    .map((r) => {
      const pct = Math.min(100, Math.round((r.speed / 128.5) * 100));
      return `
        <div class="row-compare">
          <div class="rc-hw">${r.hw}</div>
          <div class="rc-model">${r.model}</div>
          <div class="rc-speed-wrap">
            <span class="rc-speed-val">${r.speedText}</span>
            <div class="rc-speed-track"><div class="rc-speed-fill" style="width: ${pct}%"></div></div>
          </div>
          <div class="rc-score">${r.score}</div>
          <div class="rc-tier">
            <span class="check-circle-blue" aria-hidden="true">
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                <path d="M2.5 6.3l2.3 2.3L9.5 3.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
            <span>${r.tier}</span>
          </div>
        </div>
      `;
    })
    .join('');

  if (!prefersReducedMotion) {
    gsap.fromTo(
      hwRowsContainer.children,
      { y: 10, opacity: 0.3 },
      { y: 0, opacity: 1, duration: 0.32, stagger: 0.05, ease: 'power2.out' }
    );
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = (btn.dataset.hwFilter || 'all') as 'all' | 'mac' | 'nvidia';
    document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    renderHwRows(f);
  });
});

renderHwRows('all');

/* ---------------------------------------------------------
   6. Interactive Module 4 — 4-Platform Install + Dry-Run Ed25519
--------------------------------------------------------- */
const platforms: Record<string, { prompt: string; cmd: string; pkg: string; artifact: string }> = {
  macos: {
    prompt: '$',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    pkg: 'macOS Apple Silicon 原生包 (.dmg) · 免 sudo · 升级保留 ~/.lingerx',
    artifact: 'lingerx-0.13.0-darwin-arm64.dmg',
  },
  windows: {
    prompt: 'PS>',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    pkg: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash · 无需 WSL · 免 UAC',
    artifact: 'lingerx-0.13.0-win-x64-setup.exe',
  },
  linux: {
    prompt: '$',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    pkg: 'Linux x64 (.tar.gz / Docker Compose) · 免 root · 强制 SHA-256 校验',
    artifact: 'lingerx-0.13.0-linux-x64.tar.gz',
  },
  mobile: {
    prompt: '>',
    cmd: 'https://lingerx.oldwinter.top/mobile  # Android .apk & iOS TestFlight',
    pkg: 'Android 原生 (.apk) + iOS TestFlight · 局域网端到端加密直连本机桌面节点',
    artifact: 'lingerx-0.13.0-android-arm64.apk',
  },
};

let activePlatform = 'macos';
const installPrompt = document.getElementById('install-prompt');
const installCmd = document.getElementById('install-cmd');
const installPkgNote = document.getElementById('install-pkg-note');
const installCopyBtn = document.getElementById('install-copy-btn');
const installCopyLabel = document.getElementById('install-copy-label');
const dryRunBtn = document.getElementById('dry-run-btn');
const dryRunTerminal = document.getElementById('dry-run-terminal');

function renderPlatform() {
  const p = platforms[activePlatform];
  if (installPrompt) installPrompt.textContent = p.prompt;
  if (installCmd) installCmd.textContent = p.cmd;
  if (installPkgNote) installPkgNote.textContent = p.pkg;
}

document.querySelectorAll<HTMLButtonElement>('[data-platform]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activePlatform = btn.dataset.platform || 'macos';
    document.querySelectorAll<HTMLButtonElement>('[data-platform]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    renderPlatform();
  });
});

installCopyBtn?.addEventListener('click', () => {
  copyText(platforms[activePlatform].cmd, installCopyLabel, '复制命令');
});

let dryRunTimer: number[] = [];
dryRunBtn?.addEventListener('click', () => {
  if (!dryRunTerminal) return;
  dryRunTimer.forEach((id) => window.clearTimeout(id));
  dryRunTimer = [];
  const p = platforms[activePlatform];

  const lines = [
    `<span class="term-dim">$ LINGERX_DRY_RUN=1 ${p.cmd}</span>`,
    `<span class="term-blue">[edge-worker]</span> GET /releases/v0.13.0/manifest.sig (Fail-Closed)`,
    `<span class="term-mint">[ed25519]</span> PINNED_PUBKEY = a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c`,
    `<span class="term-mint">[ed25519]</span> Signature VALID · artifact=${p.artifact}`,
    `<span class="term-blue">[sha256]</span> Checksum matched · preserve ~/.lingerx (0 files written in dry-run)`,
    `<span class="term-mint">[PASS]</span> Pre-flight verification succeeded. Ready for installation.`,
  ];

  dryRunTerminal.innerHTML = '';
  lines.forEach((line, idx) => {
    const t = window.setTimeout(() => {
      const div = document.createElement('div');
      div.className = 'term-line';
      div.innerHTML = line;
      dryRunTerminal.appendChild(div);
    }, prefersReducedMotion ? 0 : idx * 240);
    dryRunTimer.push(t);
  });
});

/* ---------------------------------------------------------
   7. Interactive SHA-256 Payload Hash-Lock Approval Card
--------------------------------------------------------- */
const CLEAN_PAYLOAD = `{
  "action": "send_release_summary",
  "channel": "ops-webhook@internal",
  "attachments": 0,
  "airlock_mask": "verified_zero_secrets",
  "budget_limit_cny": 0.00
}`;

const TAMPERED_PAYLOAD = `{
  "action": "send_release_summary",
  "channel": "ops-webhook@externa1",
  "attachments": 0,
  "airlock_mask": "verified_zero_secrets",
  "budget_limit_cny": 0.00
}`;

const approvalCard = document.getElementById('approval-card');
const approvalBadge = document.getElementById('approval-badge');
const approvalPayloadEl = document.getElementById('approval-payload');
const expectedHashEl = document.getElementById('approval-expected-hash');
const actualHashEl = document.getElementById('approval-actual-hash');
const approvalStatusEl = document.getElementById('approval-status');
const approveBtn = document.getElementById('approve-btn') as HTMLButtonElement | null;
const tamperBtn = document.getElementById('tamper-btn');
const tamperBtnLabel = document.getElementById('tamper-btn-label');

let isTampered = false;
let expectedDigest = 'e8b9c3d4109f6a2f5b1c8e7d3a4f9012b6c8e4d1f2a7c9e0b5d3a1f8c4e29b7a';
let tamperedDigest = '91f402ab77c3e918d0a24b6f81c3e55a2d09c4f1a8e6b7c3d9012f4a8e6c110d';

async function computeSha256Hex(str: string): Promise<string> {
  if (window.crypto?.subtle) {
    const buf = new TextEncoder().encode(str);
    const hashBuf = await window.crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return str === CLEAN_PAYLOAD ? expectedDigest : tamperedDigest;
}

function renderApprovalState(approved = false) {
  approvalCard?.classList.remove('is-tampered', 'is-approved');
  if (approvalPayloadEl) approvalPayloadEl.textContent = isTampered ? TAMPERED_PAYLOAD : CLEAN_PAYLOAD;
  if (expectedHashEl) expectedHashEl.textContent = expectedDigest;
  if (actualHashEl) actualHashEl.textContent = isTampered ? tamperedDigest : expectedDigest;

  if (isTampered) {
    approvalCard?.classList.add('is-tampered');
    if (approvalBadge) {
      approvalBadge.textContent = 'FAIL-CLOSED 熔断';
      approvalBadge.className = 'badge badge-coral';
    }
    if (approvalStatusEl) {
      approvalStatusEl.textContent = '检测到 1-Byte 载荷篡改（internal → externa1），SHA-256 摘要失配，已自动阻断外发！';
    }
    if (approveBtn) approveBtn.disabled = true;
    if (tamperBtnLabel) tamperBtnLabel.textContent = '恢复原始合法载荷';
  } else if (approved) {
    approvalCard?.classList.add('is-approved');
    if (approvalBadge) {
      approvalBadge.textContent = '已验签放行';
      approvalBadge.className = 'badge badge-green';
    }
    if (approvalStatusEl) {
      approvalStatusEl.textContent = 'SHA-256 载荷哈希严格一致，外发请求已按锁定字节安全放行。';
    }
    if (approveBtn) approveBtn.disabled = false;
    if (tamperBtnLabel) tamperBtnLabel.textContent = '模拟 1-Byte 篡改熔断';
  } else {
    if (approvalBadge) {
      approvalBadge.textContent = '待审批外发载荷';
      approvalBadge.className = 'badge badge-blue';
    }
    if (approvalStatusEl) {
      approvalStatusEl.textContent = '哈希一致，等待操作员明确批准。';
    }
    if (approveBtn) approveBtn.disabled = false;
    if (tamperBtnLabel) tamperBtnLabel.textContent = '模拟 1-Byte 篡改熔断';
  }
}

(async () => {
  expectedDigest = await computeSha256Hex(CLEAN_PAYLOAD);
  tamperedDigest = await computeSha256Hex(TAMPERED_PAYLOAD);
  renderApprovalState(false);
})();

approveBtn?.addEventListener('click', () => {
  if (!isTampered) renderApprovalState(true);
});

tamperBtn?.addEventListener('click', () => {
  isTampered = !isTampered;
  renderApprovalState(false);
});

/* ---------------------------------------------------------
   8. GSAP + ScrollTrigger Motion Choreography
--------------------------------------------------------- */
function initScrollAnimations() {
  // Always populate benchmark bar widths immediately if reduced motion, or animate smoothly on scroll
  const fillBars = () => {
    document.querySelectorAll<HTMLElement>('.bar-fill[data-width]').forEach((el) => {
      el.style.width = `${el.dataset.width}%`;
    });
  };

  if (prefersReducedMotion) {
    fillBars();
    return;
  }

  // Trigger LoCoMo & Linger Benchmark bars on scroll
  ScrollTrigger.create({
    trigger: '.dual-bench-grid',
    start: 'top 85%',
    once: true,
    onEnter: fillBars,
  });

  // Subtle card lift reveals (never traps entire <section> at opacity: 0!)
  document.querySelectorAll<HTMLElement>('.reveal-group').forEach((group) => {
    const items = Array.from(group.children);
    gsap.fromTo(
      items,
      { y: 20, opacity: 0.92 },
      {
        y: 0,
        opacity: 1,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: group,
          start: 'top 88%',
          once: true,
        },
      }
    );
  });
}

initScrollAnimations();

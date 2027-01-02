import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. Hero Markets Table + 60fps Canvas 2D Compute Candlestick Chart
   ========================================================================== */
const HERO_MARKETS: Record<
  string,
  Array<{ code: string; name: string; sub: string; val: string; delta: string; up: boolean }>
> = {
  popular: [
    { code: 'Q38', name: 'QWEN3.8 / 125B', sub: 'RTX 3060 12 GB + 64 GB', val: '45.5 tok/s', delta: '¥0.00 / 本地', up: true },
    { code: 'Q4', name: 'QWEN4 / 128K', sub: '8 GB VRAM + BasinKV', val: '94.0 tok/s', delta: '+128K 上下文', up: true },
    { code: 'DF2', name: '4090 D / DFLASH2', sub: '24 GB 投机解码峰值', val: '399 tok/s', delta: '+208% 加速', up: true },
    { code: 'M5U', name: 'APPLE M5 ULTRA', sub: '统一内存 256K 直通', val: '105 tok/s', delta: '0 拷贝开销', up: true },
  ],
  agents: [
    { code: 'CC', name: 'CLAUDE CODE', sub: 'L1 热升级保活中', val: 'ONLINE', delta: 'Memory Wiki 同步', up: true },
    { code: 'CX', name: 'CODEX AGENT', sub: 'Herdr-Core 分屏 Diff', val: 'ONLINE', delta: 'L2 断点就绪', up: true },
    { code: 'PI', name: 'PI WORKER', sub: 'Another Me 夜间规则', val: '0 TOKEN', delta: '安静自动化契约', up: true },
    { code: 'AG', name: 'ANTIGRAVITY', sub: 'Privacy Airlock 托管', val: '0 B LEAK', delta: 'Air-Gap 就绪', up: true },
  ],
};

function initHeroMarketsAndKline(): void {
  const listEl = document.getElementById('hero-markets-list');

  function renderMarkets(key: string): void {
    if (!listEl) return;
    const rows = HERO_MARKETS[key] || HERO_MARKETS.popular;
    listEl.innerHTML = rows
      .map(
        (r) => `
      <div class="bn-mk-row">
        <div class="bn-mk-pair">
          <span class="bn-coin-icon bn-num">${r.code}</span>
          <div class="bn-mk-name">
            <strong class="bn-num">${r.name}</strong>
            <span>${r.sub}</span>
          </div>
        </div>
        <div class="bn-mk-val bn-num">${r.val}</div>
        <div class="bn-mk-delta bn-num ${r.up ? 'bn-up' : 'bn-down'}">${r.delta}</div>
      </div>
    `
      )
      .join('');
  }

  document.querySelectorAll<HTMLButtonElement>('[data-mk]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.mk || 'popular';
      document.querySelectorAll<HTMLButtonElement>('[data-mk]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      renderMarkets(k);
    });
  });

  renderMarkets('popular');

  const canvas = document.getElementById('hero-kline-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = 540;
  const H = 170;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);

  const candles = Array.from({ length: 30 }, (_, i) => {
    const base = 60 + i * 2.6 + Math.sin(i * 0.7) * 14;
    const open = base;
    const close = base + (i % 4 === 2 ? -10 : 14 + (i % 3) * 4);
    return {
      open,
      close,
      high: Math.max(open, close) + 8 + (i % 5) * 2,
      low: Math.min(open, close) - 7 - (i % 3) * 2,
    };
  });

  let tick = 0;

  function draw(isStatic = true): void {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0b0e11';
    ctx.fillRect(0, 0, W, H);

    // Subtle trading grid
    ctx.strokeStyle = '#1e2329';
    ctx.lineWidth = 1;
    for (let y = 32; y < H; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    const step = (W - 24) / candles.length;
    candles.forEach((c, idx) => {
      const x = 14 + idx * step;
      const jitter = REDUCED_MOTION ? 0 : Math.sin(tick * 0.05 + idx * 0.5) * 3.5;
      const openY = H - Math.min(H - 16, Math.max(20, c.open * 0.85 + jitter));
      const closeY = H - Math.min(H - 16, Math.max(20, c.close * 0.85 + jitter));
      const highY = H - Math.min(H - 10, Math.max(12, c.high * 0.85 + jitter));
      const lowY = H - Math.min(H - 10, Math.max(12, c.low * 0.85 + jitter));
      const isUp = closeY <= openY;
      const color = isUp ? '#0ecb81' : '#f6465d';

      // Wick
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + 5, highY);
      ctx.lineTo(x + 5, lowY);
      ctx.stroke();

      // Body
      ctx.fillStyle = color;
      const bodyTop = Math.min(openY, closeY);
      const bodyH = Math.max(4, Math.abs(closeY - openY));
      ctx.fillRect(x + 1, bodyTop, 8, bodyH);
    });

    // Binance Yellow Moving Average line
    ctx.strokeStyle = '#fcd535';
    ctx.lineWidth = 2;
    ctx.beginPath();
    candles.forEach((c, idx) => {
      const x = 19 + idx * step;
      const jitter = REDUCED_MOTION ? 0 : Math.cos(tick * 0.04 + idx * 0.35) * 2.5;
      const avgY = H - Math.min(H - 16, Math.max(20, ((c.open + c.close) / 2) * 0.85 + jitter));
      if (idx === 0) ctx.moveTo(x, avgY);
      else ctx.lineTo(x, avgY);
    });
    ctx.stroke();

    // Right price tag in yellow
    ctx.fillStyle = '#fcd535';
    ctx.fillRect(W - 86, 14, 78, 20);
    ctx.fillStyle = '#181a20';
    ctx.font = '700 11px "IBM Plex Mono", monospace';
    const liveTok = (394 + (REDUCED_MOTION ? 5 : Math.sin(tick * 0.08) * 5)).toFixed(1);
    ctx.fillText(`${liveTok} t/s`, W - 80, 28);

    if (!isStatic) {
      tick += 1;
    }
  }

  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic));
}

/* ==========================================================================
   2. Module 1: PolyStrata Compute Orderbook + BasinKV Depth Canvas
   ========================================================================== */
interface PolyProfile {
  speed: string;
  model: string;
  ctx: string;
  split: string;
  desc: string;
  hot: number;
  warm: number;
  cold: number;
  curveHeight: number;
  tag: string;
}

const POLY_PROFILES: Record<string, PolyProfile> = {
  '8gb': {
    speed: '82–94 tok/s',
    model: 'Qwen4-35B-A3B',
    ctx: '128K 稀疏卸载',
    split: 'VRAM 58% · RAM 28% · NVMe 14%',
    desc: '消费级 8 GB 显存飙至 82–94 tok/s @ 128K；BasinKV 稀疏卸载让长上下文稳定零 OOM。',
    hot: 0.58,
    warm: 0.28,
    cold: 0.14,
    curveHeight: 0.62,
    tag: '8GB · 128K SPARSE',
  },
  '12gb': {
    speed: '45.5 tok/s',
    model: 'Qwen3.8-Flash-Next (125B)',
    ctx: '125B Claude 级协同',
    split: 'VRAM 42% · RAM 44% · NVMe 14%',
    desc: 'RTX 3060 12 GB + 64 GB RAM 协同驱动 125B 旗舰模型达 45.5 tok/s，全本地零云端 Token 费。',
    hot: 0.42,
    warm: 0.44,
    cold: 0.14,
    curveHeight: 0.76,
    tag: '125B LOCAL FLAGSHIP',
  },
  '24gb': {
    speed: '131–191 / 399 tok/s',
    model: 'Qwen4-35B-A3B + DFlash2',
    ctx: '256K + DFlash2 投机解码',
    split: 'VRAM 78% · RAM 16% · NVMe 6%',
    desc: 'RTX 4090 D 24 GB 飙至 131–191 tok/s @ 256K，开启 DFlash2 投机解码峰值达 399 tok/s。',
    hot: 0.78,
    warm: 0.16,
    cold: 0.06,
    curveHeight: 0.94,
    tag: 'DFLASH2 399 TOK/S',
  },
  m5: {
    speed: '105 tok/s',
    model: 'Qwen4-35B-A3B Unified',
    ctx: '256K 统一内存直通',
    split: 'Unified GPU 76% · Shared 20% · SSD 4%',
    desc: 'Apple M5 Ultra 统一内存架构稳定 105 tok/s @ 256K，热温专家零 PCIe 拷贝延迟。',
    hot: 0.76,
    warm: 0.20,
    cold: 0.04,
    curveHeight: 0.85,
    tag: 'M5 ULTRA 256K',
  },
};

function initPolyDepthCanvas(): void {
  const canvas = document.getElementById('poly-depth-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = 1180;
  const H = 320;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);

  let active = POLY_PROFILES['8gb'];
  let curHot = active.hot;
  let curWarm = active.warm;
  let curCold = active.cold;
  let tick = 0;

  const elSpeed = document.getElementById('poly-speed');
  const elModel = document.getElementById('poly-model');
  const elCtx = document.getElementById('poly-ctx');
  const elSplit = document.getElementById('poly-split');
  const elDesc = document.getElementById('poly-desc');

  function syncText(p: PolyProfile): void {
    if (elSpeed) elSpeed.textContent = p.speed;
    if (elModel) elModel.textContent = p.model;
    if (elCtx) elCtx.textContent = p.ctx;
    if (elSplit) elSplit.textContent = p.split;
    if (elDesc) elDesc.textContent = p.desc;
  }

  document.querySelectorAll<HTMLButtonElement>('[data-poly]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.poly || '8gb';
      if (!POLY_PROFILES[key]) return;
      active = POLY_PROFILES[key];
      document.querySelectorAll<HTMLButtonElement>('[data-poly]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      syncText(active);
      if (REDUCED_MOTION) {
        curHot = active.hot;
        curWarm = active.warm;
        curCold = active.cold;
        draw();
      }
    });
  });

  syncText(active);

  function draw(isStatic = true): void {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0b0e11';
    ctx.fillRect(0, 0, W, H);

    curHot += (active.hot - curHot) * 0.12;
    curWarm += (active.warm - curWarm) * 0.12;
    curCold += (active.cold - curCold) * 0.12;

    // LEFT HALF: Orderbook-style MoE Expert Depth (x: 16..570)
    ctx.fillStyle = '#929aa5';
    ctx.font = '600 12px "IBM Plex Mono", monospace';
    ctx.fillText('MOE EXPERT ORDERBOOK (HOT VRAM / WARM RAM / COLD NVME)', 18, 24);

    const rows = [
      { label: 'HOT-E01 · GPU VRAM', ratio: curHot, color: '#0ecb81', bg: 'rgba(14,203,129,0.16)', val: '0.18ms' },
      { label: 'HOT-E02 · GPU VRAM', ratio: curHot * 0.88, color: '#0ecb81', bg: 'rgba(14,203,129,0.14)', val: '0.21ms' },
      { label: 'HOT-E03 · GPU VRAM', ratio: curHot * 0.74, color: '#0ecb81', bg: 'rgba(14,203,129,0.12)', val: '0.24ms' },
      { label: 'WARM-E04 · SYS RAM', ratio: curWarm * 1.35, color: '#fcd535', bg: 'rgba(252,213,53,0.14)', val: '1.15ms' },
      { label: 'WARM-E05 · SYS RAM', ratio: curWarm * 1.1, color: '#fcd535', bg: 'rgba(252,213,53,0.12)', val: '1.38ms' },
      { label: 'COLD-E06 · NVME IO', ratio: curCold * 1.9, color: '#929aa5', bg: 'rgba(146,154,165,0.15)', val: 'ZERO-STALL' },
      { label: 'COLD-E07 · NVME IO', ratio: curCold * 1.4, color: '#929aa5', bg: 'rgba(146,154,165,0.12)', val: 'PREFETCH' },
    ];

    rows.forEach((r, idx) => {
      const y = 44 + idx * 36;
      const pulse = REDUCED_MOTION ? 0 : Math.sin(tick * 0.06 + idx * 0.9) * 10;
      const barW = Math.max(40, Math.min(540, r.ratio * 520 + pulse));

      ctx.fillStyle = '#1e2329';
      ctx.fillRect(18, y, 540, 28);
      ctx.fillStyle = r.bg;
      ctx.fillRect(18, y, barW, 28);
      ctx.fillStyle = r.color;
      ctx.fillRect(18, y, 3, 28);

      ctx.fillStyle = '#eaecef';
      ctx.font = '600 12px "IBM Plex Mono", monospace';
      ctx.fillText(r.label, 30, y + 18);

      ctx.fillStyle = r.color;
      ctx.textAlign = 'right';
      ctx.fillText(r.val, 546, y + 18);
      ctx.textAlign = 'left';
    });

    // Vertical divider
    ctx.strokeStyle = '#2b3139';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(586, 12);
    ctx.lineTo(586, 306);
    ctx.stroke();

    // RIGHT HALF: BasinKV Sparse Memory Curve (x: 610..1160)
    ctx.fillStyle = '#929aa5';
    ctx.font = '600 12px "IBM Plex Mono", monospace';
    ctx.fillText('BASINKV SPARSE CONTEXT DEPTH (128K–256K)', 612, 24);

    ctx.fillStyle = '#fcd535';
    ctx.fillRect(1008, 8, 152, 22);
    ctx.fillStyle = '#181a20';
    ctx.font = '700 11px "IBM Plex Mono", monospace';
    ctx.fillText(active.tag, 1016, 23);

    const gx = 612;
    const gy = 46;
    const gw = 548;
    const gh = 224;

    ctx.fillStyle = '#14181e';
    ctx.strokeStyle = '#2b3139';
    ctx.fillRect(gx, gy, gw, gh);
    ctx.strokeRect(gx, gy, gw, gh);

    // Grid lines
    for (let i = 1; i < 4; i++) {
      const y = gy + (gh / 4) * i;
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx + gw, y);
      ctx.stroke();
    }

    // Full KV Red Risk Curve
    ctx.strokeStyle = '#f6465d';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, gy + gh - 12);
    ctx.lineTo(gx + gw * 0.58, gy + 18);
    ctx.lineTo(gx + gw, gy + 10);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#f6465d';
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.fillText('FULL KV CACHE · OOM RISK ZONE', gx + 170, gy + 24);

    // BasinKV Green Depth Curve
    ctx.beginPath();
    ctx.moveTo(gx, gy + gh - 18);
    for (let x = 0; x <= gw; x += 8) {
      const t = x / gw;
      const wave = REDUCED_MOTION ? 0 : Math.sin(t * 9 + tick * 0.07) * 3;
      const y = gy + gh - 24 - (Math.log1p(t * 4.2) / Math.log(5.2)) * (gh * 0.52 * active.curveHeight) + wave;
      ctx.lineTo(gx + x, y);
    }
    ctx.strokeStyle = '#0ecb81';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.lineTo(gx + gw, gy + gh);
    ctx.lineTo(gx, gy + gh);
    ctx.closePath();
    ctx.fillStyle = 'rgba(14, 203, 129, 0.14)';
    ctx.fill();

    ctx.fillStyle = '#0ecb81';
    ctx.font = '600 12px "IBM Plex Mono", monospace';
    ctx.fillText('BASINKV ACTIVE · SPARSE VRAM COMPRESSION', gx + 14, gy + gh - 14);

    // Axis labels
    ctx.fillStyle = '#707a8a';
    ctx.font = '500 11px "IBM Plex Mono", monospace';
    ['0K', '64K', '128K', '192K', '256K'].forEach((lbl, i) => {
      ctx.fillText(lbl, gx + i * (gw / 4) - (i === 4 ? 28 : 0), gy + gh + 20);
    });

    if (!isStatic) {
      tick += 1;
    }
  }

  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic));
}

/* ==========================================================================
   3. Module 2: DATA IS SAFU — Privacy Airlock + Air-Gap 0 B Lock
   ========================================================================== */
const BN_SCENES: Record<string, { raw: string; masked: string; restored: string; blocked: string }> = {
  apikey: {
    raw: 'HEADER X-API-KEY: <span class="bn-hi-secret">sk-live-88c9f21a4b77d0e1</span>\nTASK: 审计本机撮合服务鉴权中间件并修复过期凭据。',
    masked: 'HEADER X-API-KEY: <span class="bn-hi-mask">[AIRLOCK_KEY_01]</span>\nTASK: 审计本机撮合服务鉴权中间件并修复过期凭据。',
    restored: 'SSE 本地还原：\n已将 <span class="bn-hi-ok">sk-live-88c9f21a4b77d0e1</span> 迁移至 Fill-Not-Reveal 金库，\n原词零落盘、零出境。',
    blocked: '[AIR-GAP 0 B LOCKED]\n公网 Socket 硬阻断 · 出站流量：0 B\n已切入四进程纯本地 PolyStrata 推理闭环。',
  },
  ip: {
    raw: 'SSH_TARGET: <span class="bn-hi-secret">10.24.8.19</span>:9443\nTASK: 排查内网风控节点长尾延迟与连接池耗尽问题。',
    masked: 'SSH_TARGET: <span class="bn-hi-mask">[AIRLOCK_IP_01]</span>:9443\nTASK: 排查内网风控节点长尾延迟与连接池耗尽问题。',
    restored: 'SSE 本地还原：\n针对 <span class="bn-hi-ok">10.24.8.19</span>:9443 已生成热补丁，\nP99 延迟预计下降 58%。',
    blocked: '[AIR-GAP 0 B LOCKED]\n公网出站已硬阻断 · 0 B 外发\n内网 IP 10.24.8.19 严格封锁于本机易失内存。',
  },
  codename: {
    raw: 'REPO: <span class="bn-hi-secret">PROJECT-TITAN-LEDGER</span>\nTASK: 结合昨晚会议纪要更新本机 Memory Wiki 决策树。',
    masked: 'REPO: <span class="bn-hi-mask">[AIRLOCK_CODE_01]</span>\nTASK: 结合昨晚会议纪要更新本机 Memory Wiki 决策树。',
    restored: 'SSE 本地还原：\n<span class="bn-hi-ok">PROJECT-TITAN-LEDGER</span> 已归档至\n~/.lingerx/memory-wiki/titan.md。',
    blocked: '[AIR-GAP 0 B LOCKED]\n四进程离线模式运行中 · 公网流量：0 B\n项目代号全链路留存本机纯文本 Markdown 图谱。',
  },
};

function initAirlock(): void {
  let scene = 'apikey';
  let locked = false;

  const rawEl = document.getElementById('bn-raw');
  const maskedEl = document.getElementById('bn-masked');
  const restoredEl = document.getElementById('bn-restored');
  const cloudPane = document.getElementById('bn-cloud-pane');
  const cloudHead = document.getElementById('bn-cloud-head');
  const cloudTag = document.getElementById('bn-cloud-tag');
  const routeStatus = document.getElementById('bn-route-status');
  const toggleBtn = document.getElementById('bn-airgap-toggle');
  const toggleTxt = document.getElementById('bn-airgap-text');
  const safuStat = document.getElementById('safu-bytes-stat');

  function render(): void {
    const s = BN_SCENES[scene];
    if (!s) return;
    if (rawEl) rawEl.innerHTML = s.raw;
    if (maskedEl) maskedEl.innerHTML = locked ? s.blocked : s.masked;
    if (restoredEl) restoredEl.innerHTML = s.restored;

    cloudPane?.classList.toggle('is-blocked', locked);
    routeStatus?.classList.toggle('is-locked', locked);
    toggleBtn?.classList.toggle('is-locked', locked);
    toggleBtn?.setAttribute('aria-pressed', String(locked));

    if (cloudHead) cloudHead.textContent = locked ? '② 公网出站已切断 (Air-Gap)' : '② 出站云端报文（占位符）';
    if (cloudTag) {
      cloudTag.textContent = locked ? '0 B DISCONNECTED' : 'MASKED · 0 SECRET';
      cloudTag.className = locked ? 'bn-num bn-down' : 'bn-num bn-yellow-text';
    }
    if (routeStatus) routeStatus.textContent = locked ? 'AIR-GAP HARD LOCK: 0 B' : 'OUTBOUND: MASKED ONLY';
    if (toggleTxt) toggleTxt.textContent = locked ? 'Air-Gap 0 B 硬锁已开启' : '开启 Air-Gap 0 B 四进程硬锁';
    if (safuStat) safuStat.textContent = locked ? '0 B (LOCKED)' : '0 B';
  }

  document.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach((btn) => {
    btn.addEventListener('click', () => {
      scene = btn.dataset.scene || 'apikey';
      document.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      render();
    });
  });

  toggleBtn?.addEventListener('click', () => {
    locked = !locked;
    render();
  });

  render();
}

/* ==========================================================================
   4. Module 3: 6-Tier Verified Hardware Markets Table with Filter & Sort
   ========================================================================== */
interface HwRow {
  platform: 'mac' | 'nvidia';
  tier: string;
  model: string;
  speed: number;
  speedText: string;
  simplex: number;
  equiv: string;
}

const HW_ROWS: HwRow[] = [
  { platform: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, speedText: '41 tok/s', simplex: 31.5, equiv: '≈ Gemini 2.5 Pro' },
  { platform: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, speedText: '29.9 tok/s', simplex: 53.4, equiv: '≈ Claude Sonnet 4.6' },
  { platform: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, speedText: '30 tok/s', simplex: 54.2, equiv: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, speedText: '50 tok/s', simplex: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, speedText: '68 tok/s', simplex: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, speedText: '128.5 tok/s', simplex: 58.8, equiv: '≈ Claude Opus 4.6' },
];

function initBenchmarks(): void {
  const tbody = document.getElementById('bn-bench-tbody');
  const sortBtn = document.getElementById('bn-sort-btn');
  let filter = 'all';
  let sortMode: 'default' | 'speed' | 'simplex' = 'default';

  function render(): void {
    if (!tbody) return;
    let rows = filter === 'all' ? [...HW_ROWS] : HW_ROWS.filter((r) => r.platform === filter);
    if (sortMode === 'speed') rows.sort((a, b) => b.speed - a.speed);
    if (sortMode === 'simplex') rows.sort((a, b) => b.simplex - a.simplex);

    tbody.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, Math.round((r.speed / 128.5) * 100));
        return `
          <tr>
            <td><strong>${r.tier}</strong></td>
            <td class="bn-num">${r.model}</td>
            <td>
              <div class="bn-speed-bar-inline">
                <div class="bn-speed-rail"><div class="bn-speed-fill" style="width:${pct}%"></div></div>
                <strong class="bn-num bn-up">${r.speedText}</strong>
              </div>
            </td>
            <td class="bn-num bn-yellow-text"><strong>${r.simplex.toFixed(1)}</strong></td>
            <td><span class="bn-equiv-pill">${r.equiv}</span></td>
            <td class="bn-num bn-up">¥0.00</td>
          </tr>
        `;
      })
      .join('');
  }

  document.querySelectorAll<HTMLButtonElement>('[data-hw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      filter = btn.dataset.hw || 'all';
      document.querySelectorAll<HTMLButtonElement>('[data-hw]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      render();
    });
  });

  sortBtn?.addEventListener('click', () => {
    if (sortMode === 'default') {
      sortMode = 'speed';
      sortBtn.textContent = '排序：吞吐 tok/s ↓';
    } else if (sortMode === 'speed') {
      sortMode = 'simplex';
      sortBtn.textContent = '排序：SimplexAI ↓';
    } else {
      sortMode = 'default';
      sortBtn.textContent = '排序：默认 ⇅';
    }
    render();
  });

  render();
}

/* ==========================================================================
   5. Module 4: Light-Mode Transactional Install, Ed25519 & SHA-256 Order Lock
   ========================================================================== */
const BN_OS: Record<string, { note: string; cmd: string }> = {
  macos: {
    note: 'macOS Apple Silicon (.dmg) · 免 sudo · 升级自动保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    note: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    note: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 与 Ed25519 验签',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    note: 'Android (.apk) + iOS TestFlight · 本地加密配对桌面端 Live Center',
    cmd: '# 访问 https://lingerx.oldwinter.top 获取签名版 Android .apk 与 iOS TestFlight',
  },
};

const ORDER_ORIG =
  '{\n  "order_id": "LX-2026-0130",\n  "operation": "webhook.dispatch",\n  "destination": "https://internal.prod/release",\n  "airlock_secrets": 0,\n  "amount_tokens": "¥0.00 (LOCAL)"\n}';

const ORDER_TAMPER =
  '{\n  "order_id": "LX-2026-0130",\n  "operation": "webhook.dispatch",\n  "destination": "https://evil-ext.prod/release",\n  "airlock_secrets": 0,\n  "amount_tokens": "¥0.00 (LOCAL)"\n}';

async function sha256Hex(str: string): Promise<string> {
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0').repeat(8);
}

function initTransactionalInstall(): void {
  let curOs = 'macos';
  const noteEl = document.getElementById('bn-os-note');
  const cmdEl = document.getElementById('bn-os-cmd');
  const copyBtn = document.getElementById('bn-copy-btn');

  document.querySelectorAll<HTMLButtonElement>('[data-os]').forEach((btn) => {
    btn.addEventListener('click', () => {
      curOs = btn.dataset.os || 'macos';
      document.querySelectorAll<HTMLButtonElement>('[data-os]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      const cfg = BN_OS[curOs];
      if (cfg && noteEl && cmdEl) {
        noteEl.textContent = cfg.note;
        cmdEl.textContent = cfg.cmd;
      }
      if (copyBtn) copyBtn.textContent = '复制命令';
    });
  });

  copyBtn?.addEventListener('click', () => {
    const text = BN_OS[curOs]?.cmd || '';
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1800);
  });

  // Ed25519 Fail-Closed Dry-Run
  const dryBtn = document.getElementById('bn-dryrun-btn');
  const dryLog = document.getElementById('bn-dryrun-log');
  let timer: number | null = null;

  dryBtn?.addEventListener('click', () => {
    if (!dryLog) return;
    if (timer) window.clearInterval(timer);

    const steps = [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[EDGE] 拉取 Cloudflare Worker Ed25519 签名清单 (Fail-Closed)...',
      '[KEY ] 核对固定公钥指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[HASH] SHA-256 校验通过 · 保留现有 ~/.lingerx 配置目录 · 无需 sudo/UAC',
      '[PASS] DRY_RUN 预检成功：零磁盘副作用，供应链验证 100% 可信 ✓',
    ];

    if (REDUCED_MOTION) {
      dryLog.textContent = steps.join('\n');
      return;
    }

    let idx = 1;
    dryLog.textContent = steps[0];
    timer = window.setInterval(() => {
      dryLog.textContent = steps.slice(0, idx + 1).join('\n');
      idx += 1;
      if (idx >= steps.length && timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }, 320);
  });

  // SHA-256 Order Hash Lock
  const payloadEl = document.getElementById('bn-payload-pre');
  const lockEl = document.getElementById('bn-hash-lock');
  const liveEl = document.getElementById('bn-hash-live');
  const statusEl = document.getElementById('bn-order-status');
  const msgEl = document.getElementById('bn-order-msg');

  let lockedDigest = '';
  let payload = ORDER_ORIG;
  let tampered = false;

  async function updateOrder(state: 'idle' | 'ok' | 'fail'): Promise<void> {
    if (!lockedDigest) lockedDigest = await sha256Hex(ORDER_ORIG);
    const liveDigest = await sha256Hex(payload);
    const mismatch = liveDigest !== lockedDigest;

    if (payloadEl) payloadEl.textContent = payload;
    if (lockEl) lockEl.textContent = lockedDigest;
    if (liveEl) {
      liveEl.textContent = liveDigest;
      liveEl.classList.toggle('is-mismatch', mismatch);
    }

    statusEl?.classList.remove('is-ok', 'is-fail');
    msgEl?.classList.remove('is-ok', 'is-fail');

    if (mismatch || state === 'fail') {
      statusEl?.classList.add('is-fail');
      if (statusEl) statusEl.textContent = 'CIRCUIT BROKEN';
      msgEl?.classList.add('is-fail');
      if (msgEl) {
        msgEl.textContent =
          'FAIL-CLOSED 熔断生效：载荷被篡改（internal.prod → evil-ext.prod），SHA-256 哈希不匹配，本次外发已彻底阻断！';
      }
    } else if (state === 'ok') {
      statusEl?.classList.add('is-ok');
      if (statusEl) statusEl.textContent = 'APPROVED ✓';
      msgEl?.classList.add('is-ok');
      if (msgEl) {
        msgEl.textContent = 'SHA-256 载荷摘要核验一致，已安全放行本次外发指令。';
      }
    } else {
      if (statusEl) statusEl.textContent = 'PENDING';
      if (msgEl) {
        msgEl.textContent = '摘要 100% 匹配 · 批准后仅执行锁定哈希对应的原始载荷，任意 1-bit 篡改将立即熔断。';
      }
    }
  }

  document.getElementById('bn-approve-btn')?.addEventListener('click', () => {
    void updateOrder(tampered ? 'fail' : 'ok');
  });

  document.getElementById('bn-tamper-btn')?.addEventListener('click', () => {
    tampered = true;
    payload = ORDER_TAMPER;
    void updateOrder('fail');
  });

  document.getElementById('bn-reset-btn')?.addEventListener('click', () => {
    tampered = false;
    payload = ORDER_ORIG;
    void updateOrder('idle');
  });

  void updateOrder('idle');
}

/* ==========================================================================
   6. GSAP ScrollTrigger Choreography
   ========================================================================== */
function initGsap(): void {
  if (REDUCED_MOTION) return;

  gsap.from('.bn-terminal-card', {
    y: 24,
    duration: 0.55,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '#polystrata',
      start: 'top 82%',
      once: true,
    },
  });

  gsap.from('.bn-stat-callout', {
    y: 20,
    duration: 0.5,
    stagger: 0.1,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '#airlock',
      start: 'top 82%',
      once: true,
    },
  });

  gsap.from('.bn-bench-card', {
    y: 22,
    duration: 0.55,
    stagger: 0.12,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '#benchmarks',
      start: 'top 78%',
      once: true,
    },
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroMarketsAndKline();
  initPolyDepthCanvas();
  initAirlock();
  initBenchmarks();
  initTransactionalInstall();
  initGsap();
});

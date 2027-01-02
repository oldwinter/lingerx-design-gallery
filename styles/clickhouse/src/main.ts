import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   1. Mobile Menu Toggle
   -------------------------------------------------------------------------- */
const mobileBtn = document.getElementById('mobile-menu-btn') as HTMLButtonElement | null;
const mobileDrawer = document.getElementById('mobile-drawer') as HTMLDivElement | null;
if (mobileBtn && mobileDrawer) {
  mobileBtn.addEventListener('click', () => {
    const isHidden = mobileDrawer.hasAttribute('hidden');
    if (isHidden) {
      mobileDrawer.removeAttribute('hidden');
      mobileBtn.setAttribute('aria-expanded', 'true');
    } else {
      mobileDrawer.setAttribute('hidden', '');
      mobileBtn.setAttribute('aria-expanded', 'false');
    }
  });
  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.setAttribute('hidden', '');
      mobileBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* --------------------------------------------------------------------------
   2. Hero Code-Window Tabs & Live Columnar Vector Canvas (60fps)
   -------------------------------------------------------------------------- */
const HERO_SNIPPETS: Record<string, string> = {
  query: `<span class="c-dim">-- LingerX v0.13.0 · 本地列式 MoE 专家调度实时剖析</span>
<span class="c-kw">SELECT</span> tier, active_experts, kv_window, throughput_tps
<span class="c-kw">FROM</span> <span class="c-fn">lingerx.polystrata_runtime</span>
<span class="c-kw">WHERE</span> model = <span class="c-str">'Qwen3.8-Flash-Next-125B'</span>
  <span class="c-kw">AND</span> cloud_token_cost_cny = <span class="c-num">0.00</span>
<span class="c-kw">ORDER BY</span> vram_residency <span class="c-kw">DESC</span>;

<span class="c-ok">┌─tier──────────┬─experts─┬─kv_window─┬─throughput─┐</span>
<span class="c-row">│ GPU VRAM (Hot)│  16/128 │ 256K Basn │ <span class="c-num">191.0 t/s</span> │</span>
<span class="c-row">│ Sys RAM (Warm)│  48/128 │ Zero-Copy │ <span class="c-num"> 45.5 t/s</span> │</span>
<span class="c-row">│ NVMe (Cold)   │  64/128 │ Async-DMA │ <span class="c-num">  0 ms blk</span>│</span>
<span class="c-ok">└───────────────┴─────────┴───────────┴────────────┘</span>`,
  kernel: `<span class="c-dim"># Herdr-Core L1/L2 永不断电内核 · 实时保活快照</span>
<span class="c-ok">[14:22:08.114]</span> <span class="c-fn">L1.HOT_RELOAD</span> desktop-shell v0.12.9 -> <span class="c-num">v0.13.0</span>
<span class="c-ok">[14:22:08.119]</span> <span class="c-kw">KEEP_ALIVE</span> claude-code (pid 8412) · codex (pid 8440)
<span class="c-ok">[14:22:08.121]</span> <span class="c-kw">KEEP_ALIVE</span> pi-agent (pid 8498) · antigravity (pid 8510)
<span class="c-ok">[14:22:08.128]</span> <span class="c-fn">L2.CHECKPOINT</span> journal synced -> <span class="c-str">~/.lingerx/wal/0094.bin</span>
<span class="c-ok">[14:22:08.140]</span> <span class="c-fn">WIKI.DREAMING</span> LoCoMo index hit: <span class="c-num">95.0%</span> (0 Cloud Tokens)`,
  airlock: `<span class="c-dim">// Privacy Airlock · 纯易失内存双向脱敏管线</span>
<span class="c-kw">RAM_LOCK</span>   : <span class="c-fn">mlock(ephemeral_table, 64KB)</span>  <span class="c-ok">// 永不落盘</span>
<span class="c-kw">REDACT_IN</span>  : <span class="c-err">sk-live-94f8…</span> -> <span class="c-num">{{LX_KEY_01}}</span>
<span class="c-kw">REDACT_IN</span>  : <span class="c-err">10.24.8.19</span>    -> <span class="c-num">{{LX_NET_02}}</span>
<span class="c-kw">SSE_STREAM</span> : <span class="c-num">{{LX_NET_02}}</span>  -> <span class="c-str">10.24.8.19</span> (<span class="c-num">0.4 ms</span>)
<span class="c-kw">AIR_GAP</span>    : <span class="c-fn">4-PROCESS HARD LOCK READY</span> (<span class="c-num">0 B</span> public egress)`,
};

const heroCodeView = document.getElementById('hero-code-view');
document.querySelectorAll<HTMLButtonElement>('[data-hero-tab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.heroTab || 'query';
    document.querySelectorAll('[data-hero-tab]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    if (heroCodeView) {
      heroCodeView.innerHTML = `<code>${HERO_SNIPPETS[key] || HERO_SNIPPETS.query}</code>`;
    }
  });
});

function initHeroCanvas(): void {
  const canvas = document.getElementById('hero-columnar-canvas') as HTMLCanvasElement | null;
  const tokLabel = document.getElementById('hero-live-tok');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const cols = 36;
  const heights = Array.from({ length: cols }, (_, i) => 0.25 + 0.55 * Math.abs(Math.sin(i * 0.45)));
  const targets = [...heights];
  const sparks = Array.from({ length: 18 }, (_, i) => ({
    x: (i / 18) * 600,
    y: 25 + (i % 4) * 28,
    vx: 1.6 + (i % 5) * 0.45,
    hot: i % 3 === 0,
  }));

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(300, Math.floor(rect.width * dpr));
    canvas.height = Math.max(120, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let frame = 0;
  const render = (isStatic = true) => {
    const w = canvas.clientWidth || 500;
    const h = canvas.clientHeight || 176;
    ctx.clearRect(0, 0, w, h);

    // Subtle ClickHouse engineering grid
    ctx.strokeStyle = '#1b1b1b';
    ctx.lineWidth = 1;
    for (let y = 24; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Columnar vectorized bars (signature ClickHouse bar geometry)
    const padX = 14;
    const gap = 4;
    const barW = Math.max(4, (w - padX * 2 - gap * (cols - 1)) / cols);
    const maxH = h - 46;

    for (let i = 0; i < cols; i++) {
      if (!prefersReducedMotion && frame % 12 === i % 12) {
        targets[i] = 0.2 + 0.72 * Math.random();
      }
      heights[i] += (targets[i] - heights[i]) * 0.14;
      const bh = Math.max(6, heights[i] * maxH);
      const x = padX + i * (barW + gap);
      const y = h - 34 - bh;

      const isHot = i % 7 === 1 || i % 11 === 4 || heights[i] > 0.76;
      ctx.fillStyle = isHot ? '#faff69' : i % 3 === 0 ? '#2f2f2f' : '#222222';
      ctx.fillRect(x, y, barW, bh);

      if (isHot) {
        ctx.fillStyle = '#0a0a0a';
        ctx.fillRect(x, y + 6, barW, 2);
      }
    }

    // Streaming token pulses across the top lane
    for (const s of sparks) {
      if (!prefersReducedMotion) {
        s.x += s.vx;
        if (s.x > w + 24) s.x = -24;
      }
      ctx.fillStyle = s.hot ? '#faff69' : '#3b82f6';
      ctx.fillRect(s.x, s.y, s.hot ? 16 : 9, 2.5);
    }

    if (!prefersReducedMotion && frame % 30 === 0 && tokLabel) {
      const val = (188 + Math.sin(frame * 0.05) * 6 + Math.random() * 4).toFixed(1);
      tokLabel.textContent = `${val} tok/s`;
    }

    if (!isStatic) {
      frame++;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic), { onResize: resize });
}
initHeroCanvas();

/* --------------------------------------------------------------------------
   3. Pillar 1: PolyStrata MoE + BasinKV Interactive Router (#polystrata)
   -------------------------------------------------------------------------- */
interface PolyTier {
  id: string;
  model: string;
  hwTitle: string;
  baseTps: number;
  boostTps?: number;
  range: string;
  boostRange?: string;
  vramVal: string;
  vramPct: number;
  ramVal: string;
  ramPct: number;
  nvmeVal: string;
  nvmePct: number;
  kvVal: string;
  kvPct: number;
  note: string;
  canDflash: boolean;
  hotRatio: number;
  warmRatio: number;
}

const POLY_TIERS: Record<string, PolyTier> = {
  gpu8: {
    id: 'gpu8',
    model: 'QWEN4-35B-A3B · BASINKV SPARSE',
    hwTitle: '消费级 8 GB VRAM + 32 GB RAM',
    baseTps: 88.4,
    range: '实测区间：82–94 tok/s @ 128K 上下文',
    vramVal: '6.8 / 8.0 GB',
    vramPct: 85,
    ramVal: '14.2 GB 温专家协同',
    ramPct: 48,
    nvmeVal: '按需异步 0 ms 阻塞',
    nvmePct: 24,
    kvVal: '128K · 省 76% KV 显存',
    kvPct: 76,
    note: '8 GB 入门显卡即可流畅运行 Qwen4-35B-A3B 与 128K 长上下文，零云端 Token 费。',
    canDflash: false,
    hotRatio: 0.42,
    warmRatio: 0.36,
  },
  gpu12: {
    id: 'gpu12',
    model: 'QWEN3.8-FLASH-NEXT 125B · POLYSTRATA',
    hwTitle: 'RTX 3060 12 GB + 64 GB RAM',
    baseTps: 45.5,
    range: '实测稳定：45.5 tok/s · 125B Claude 级本地模型',
    vramVal: '10.9 / 12.0 GB',
    vramPct: 91,
    ramVal: '46.4 / 64.0 GB 温层',
    ramPct: 73,
    nvmeVal: '冷专家零阻塞预取',
    nvmePct: 38,
    kvVal: '128K · 省 79% KV 显存',
    kvPct: 79,
    note: '12 GB 甜品级显卡通过热/温/冷三级权重调度，将 125B 旗舰模型拉进普通桌面主机。',
    canDflash: false,
    hotRatio: 0.28,
    warmRatio: 0.48,
  },
  gpu24: {
    id: 'gpu24',
    model: 'QWEN4 / QWEN3.8-FLASH · BASINKV + DFLASH2',
    hwTitle: 'RTX 4090 D 24 GB + 64 GB RAM',
    baseTps: 191.0,
    boostTps: 399.0,
    range: '常规实测：131–191 tok/s @ 256K 上下文',
    boostRange: 'DFlash2 投机解码峰值：399 tok/s @ 256K',
    vramVal: '21.8 / 24.0 GB',
    vramPct: 91,
    ramVal: '28.5 / 64.0 GB 协同',
    ramPct: 45,
    nvmeVal: '极速热命中 0 ms',
    nvmePct: 14,
    kvVal: '256K · 省 84% KV 显存',
    kvPct: 84,
    note: '24 GB 旗舰显存解锁 256K 稀疏上下文，开启 DFlash2 投机解码输出峰值直冲 399 tok/s。',
    canDflash: true,
    hotRatio: 0.65,
    warmRatio: 0.25,
  },
  m5: {
    id: 'm5',
    model: 'APPLE SILICON UNIFIED MEMORY · BASINKV',
    hwTitle: 'Apple M5 Ultra · 统一内存架构',
    baseTps: 105.0,
    range: '实测稳定：105 tok/s @ 256K 超长上下文',
    vramVal: '统一高带宽直连池',
    vramPct: 78,
    ramVal: '零 PCIe 拷贝共享',
    ramPct: 68,
    nvmeVal: '纯内存驻留 0 回落',
    nvmePct: 6,
    kvVal: '256K · 省 82% KV 带宽',
    kvPct: 82,
    note: '统一内存架构免除 PCIe 搬运，256K 全仓库语义索引与多 Agent 并发稳定维持 105 tok/s。',
    canDflash: false,
    hotRatio: 0.72,
    warmRatio: 0.22,
  },
};

let currentPolyKey = 'gpu8';
let dflashOn = false;
const polyNumState = { tps: 88.4 };

const polyModelLabel = document.getElementById('poly-model-label');
const polyHwTitle = document.getElementById('poly-hw-title');
const polyTpsDisplay = document.getElementById('poly-tps-display');
const polyTpsRange = document.getElementById('poly-tps-range');
const polyVramVal = document.getElementById('poly-vram-val');
const polyVramBar = document.getElementById('poly-vram-bar') as HTMLElement | null;
const polyRamVal = document.getElementById('poly-ram-val');
const polyRamBar = document.getElementById('poly-ram-bar') as HTMLElement | null;
const polyNvmeVal = document.getElementById('poly-nvme-val');
const polyNvmeBar = document.getElementById('poly-nvme-bar') as HTMLElement | null;
const polyKvVal = document.getElementById('poly-kv-val');
const polyKvBar = document.getElementById('poly-kv-bar') as HTMLElement | null;
const polyNote = document.getElementById('poly-note');
const dflashToggle = document.getElementById('dflash-toggle') as HTMLButtonElement | null;

function applyPolyTier(key: string): void {
  const tier = POLY_TIERS[key] || POLY_TIERS.gpu8;
  currentPolyKey = tier.id;
  if (!tier.canDflash) {
    dflashOn = false;
  }

  if (dflashToggle) {
    dflashToggle.disabled = !tier.canDflash;
    dflashToggle.classList.toggle('is-on', dflashOn && tier.canDflash);
    dflashToggle.setAttribute('aria-pressed', String(dflashOn && tier.canDflash));
    dflashToggle.style.opacity = tier.canDflash ? '1' : '0.45';
  }

  const targetTps = dflashOn && tier.boostTps ? tier.boostTps : tier.baseTps;

  if (polyModelLabel) polyModelLabel.textContent = tier.model;
  if (polyHwTitle) polyHwTitle.textContent = tier.hwTitle;
  if (polyTpsRange) polyTpsRange.textContent = dflashOn && tier.boostRange ? tier.boostRange : tier.range;
  if (polyVramVal) polyVramVal.textContent = tier.vramVal;
  if (polyVramBar) polyVramBar.style.width = `${tier.vramPct}%`;
  if (polyRamVal) polyRamVal.textContent = tier.ramVal;
  if (polyRamBar) polyRamBar.style.width = `${tier.ramPct}%`;
  if (polyNvmeVal) polyNvmeVal.textContent = tier.nvmeVal;
  if (polyNvmeBar) polyNvmeBar.style.width = `${tier.nvmePct}%`;
  if (polyKvVal) polyKvVal.textContent = tier.kvVal;
  if (polyKvBar) polyKvBar.style.width = `${tier.kvPct}%`;
  if (polyNote) polyNote.textContent = tier.note;

  if (prefersReducedMotion) {
    polyNumState.tps = targetTps;
    if (polyTpsDisplay) polyTpsDisplay.textContent = `${targetTps.toFixed(targetTps % 1 === 0 ? 0 : 1)} tok/s`;
  } else {
    gsap.to(polyNumState, {
      tps: targetTps,
      duration: 0.55,
      ease: 'power2.out',
      onUpdate: () => {
        if (polyTpsDisplay) {
          polyTpsDisplay.textContent = `${polyNumState.tps.toFixed(1)} tok/s`;
        }
      },
    });
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const tier = btn.dataset.polyTier || 'gpu8';
    document.querySelectorAll('[data-poly-tier]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    if (tier === 'gpu24') {
      dflashOn = true;
    }
    applyPolyTier(tier);
  });
});

if (dflashToggle) {
  dflashToggle.addEventListener('click', () => {
    if (!POLY_TIERS[currentPolyKey].canDflash) return;
    dflashOn = !dflashOn;
    applyPolyTier(currentPolyKey);
  });
}

function initPolyCanvas(): void {
  const canvas = document.getElementById('poly-router-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(300, Math.floor(rect.width * dpr));
    canvas.height = Math.max(220, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const packets = Array.from({ length: 28 }, (_, i) => ({
    lane: i % 3,
    t: Math.random(),
    speed: 0.005 + (i % 4) * 0.0022,
  }));

  let tick = 0;
  const draw = (isStatic = true) => {
    const w = canvas.clientWidth || 640;
    const h = canvas.clientHeight || 310;
    ctx.clearRect(0, 0, w, h);

    const tier = POLY_TIERS[currentPolyKey];
    const speedMul = dflashOn && tier.canDflash ? 2.1 : tier.baseTps / 88;

    // Top 55%: 3-Tier Expert Grid (Hot / Warm / Cold)
    const lanes = [
      { label: 'HOT · GPU VRAM', y: 34, color: '#faff69', count: Math.round(16 * tier.hotRatio) + 4 },
      { label: 'WARM · SYS RAM', y: 84, color: '#3b82f6', count: Math.round(16 * tier.warmRatio) + 3 },
      { label: 'COLD · NVMe DMA', y: 134, color: '#6b7280', count: Math.max(2, 14 - Math.round(16 * tier.hotRatio)) },
    ];

    const leftX = 128;
    const laneW = Math.max(120, w - leftX - 24);
    const cells = 16;
    const cellGap = 5;
    const cellW = Math.max(6, (laneW - cellGap * (cells - 1)) / cells);

    ctx.font = '600 11px "JetBrains Mono", monospace';
    for (let l = 0; l < lanes.length; l++) {
      const ln = lanes[l];
      ctx.fillStyle = '#888888';
      ctx.fillText(ln.label, 14, ln.y + 15);

      for (let c = 0; c < cells; c++) {
        const cx = leftX + c * (cellW + cellGap);
        const active = c < ln.count;
        const pulse = active && ((c + Math.floor(tick / 10)) % 5 === l);
        ctx.fillStyle = pulse ? ln.color : active ? `${ln.color}55` : '#1a1a1a';
        ctx.fillRect(cx, ln.y, cellW, 22);
        ctx.strokeStyle = '#2a2a2a';
        ctx.lineWidth = 1;
        ctx.strokeRect(cx, ln.y, cellW, 22);
      }
    }

    // Traveling data packets along active lanes
    for (const p of packets) {
      if (!prefersReducedMotion) {
        p.t += p.speed * speedMul;
        if (p.t > 1) p.t = 0;
      }
      const ln = lanes[p.lane];
      const px = leftX + p.t * laneW;
      ctx.fillStyle = ln.color;
      ctx.fillRect(px, ln.y + 8, p.lane === 0 && dflashOn ? 18 : 10, 5);
    }

    // Bottom 45%: BasinKV Sparse Context Curve vs Dense KV
    const chartTop = 186;
    const chartBottom = h - 24;
    const chartH = chartBottom - chartTop;

    ctx.strokeStyle = '#2a2a2a';
    ctx.beginPath();
    ctx.moveTo(14, chartTop);
    ctx.lineTo(w - 14, chartTop);
    ctx.stroke();

    ctx.fillStyle = '#888888';
    ctx.fillText(`BASINKV SPARSE MEMORY CURVE · ${tier.kvVal}`, 14, chartTop + 16);

    // Dense KV (dashed red-gray rising line)
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#5a5a5a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(14, chartBottom - 8);
    ctx.lineTo(w - 14, chartTop + 26);
    ctx.stroke();
    ctx.restore();

    // BasinKV Sparse Curve (bright emerald + yellow peak anchors)
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = 14 + u * (w - 28);
      // Basin shape: high sink tokens at start & recent tokens at end, low flat basin in middle
      const basin = Math.exp(-u * 8) * 0.55 + Math.exp(-(1 - u) * 7) * 0.65 + 0.14 + Math.sin(u * 14 + tick * 0.04) * 0.03;
      const y = chartBottom - Math.min(0.92, basin) * (chartH - 28);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Fill area under BasinKV curve
    ctx.lineTo(w - 14, chartBottom);
    ctx.lineTo(14, chartBottom);
    ctx.closePath();
    ctx.fillStyle = 'rgba(34, 197, 94, 0.12)';
    ctx.fill();

    if (!isStatic) {
      tick++;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}
applyPolyTier('gpu8');
initPolyCanvas();

/* --------------------------------------------------------------------------
   4. 24 GB Four-Level RAM Safe Relief Button (Pillar 4)
   -------------------------------------------------------------------------- */
const ramBtn = document.getElementById('ram-relieve-btn') as HTMLButtonElement | null;
const ramStatus = document.getElementById('ram-status-text');
const ramCacheSeg = document.getElementById('ram-cache-seg') as HTMLElement | null;
let ramRelieved = false;
if (ramBtn && ramStatus && ramCacheSeg) {
  ramBtn.addEventListener('click', () => {
    ramRelieved = !ramRelieved;
    if (ramRelieved) {
      ramCacheSeg.style.width = '5%';
      ramCacheSeg.innerHTML = '<span>缓冲 0.9G</span>';
      ramStatus.textContent = '已安全释放 3.4 GB 闲置缓冲 · 当前 15.2 / 24.0 GB · 0 个活跃 Agent 中断';
      ramBtn.textContent = '恢复满载模拟';
    } else {
      ramCacheSeg.style.width = '20%';
      ramCacheSeg.innerHTML = '<span>可回收缓冲 4.3G</span>';
      ramStatus.textContent = '当前占用 18.6 / 24.0 GB · 活跃 Agent 保护锁定';
      ramBtn.textContent = '一键安全减压（不杀活跃 Agent）';
    }
  });
}

/* --------------------------------------------------------------------------
   5. Pillar 3: Privacy Airlock Sandbox & Air-Gap 0 B Hard Lock (#airlock)
   -------------------------------------------------------------------------- */
interface AirlockScene {
  raw: string;
  sanitized: string;
  restored: string;
  egressBytes: string;
}

const AIRLOCK_SCENES: AirlockScene[] = [
  {
    raw: `排查生产节点 <span class="tok-secret">10.24.8.19</span> 的连接池抖动，\n使用网关密钥 <span class="tok-secret">sk-live-94f8e2c1a07b</span> 拉取最近 10 分钟日志，\n不要影响 <span class="tok-secret">Project-Helios</span> 线上流量。`,
    sanitized: `排查生产节点 <span class="tok-mask">{{LX_IP_01}}</span> 的连接池抖动，\n使用网关密钥 <span class="tok-mask">{{LX_SECRET_02}}</span> 拉取最近 10 分钟日志，\n不要影响 <span class="tok-mask">{{LX_CODENAME_03}}</span> 线上流量。`,
    restored: `已完成根因定位：节点 <span class="tok-restored">10.24.8.19</span> 连接复用超时。\n已通过受控凭据 <span class="tok-restored">sk-live-94f8e2c1a07b</span> 验证健康检查，\n<span class="tok-restored">Project-Helios</span> 零中断恢复。`,
    egressBytes: '1,428 B',
  },
  {
    raw: `登录内部控制台 <span class="tok-secret">https://ops.10.24.8.19:8443</span>，\n用金库凭据 <span class="tok-secret">vault://prod-admin-token</span> 部署\n<span class="tok-secret">Mercury-v4</span> 灰度版本，切勿泄露明文给云端。`,
    sanitized: `登录内部控制台 <span class="tok-mask">{{LX_URL_01}}</span>，\n用金库凭据 <span class="tok-mask">{{LX_FILL_NOT_REVEAL_02}}</span> 部署\n<span class="tok-mask">{{LX_PROJECT_03}}</span> 灰度版本，切勿泄露明文给云端。`,
    restored: `Fill-Not-Reveal 已在本地浏览器代填 <span class="tok-restored">vault://prod-admin-token</span>。\n<span class="tok-restored">Mercury-v4</span> 已于 <span class="tok-restored">https://ops.10.24.8.19:8443</span> 就绪，\nOpen Kitchen 全程可一键 Take Over。`,
    egressBytes: '1,210 B',
  },
  {
    raw: `汇总 <span class="tok-secret">Q4-Apex-Audit</span> 会议纪要与内网库\n<span class="tok-secret">pg://10.24.8.19/ledger_2026</span> 对账差异，\n密钥 <span class="tok-secret">lx_pat_77c091df2a</span> 仅限本次易失会话。`,
    sanitized: `汇总 <span class="tok-mask">{{LX_AUDIT_01}}</span> 会议纪要与内网库\n<span class="tok-mask">{{LX_DSN_02}}</span> 对账差异，\n密钥 <span class="tok-mask">{{LX_PAT_03}}</span> 仅限本次易失会话。`,
    restored: `<span class="tok-restored">Q4-Apex-Audit</span> 差异清单已写入本地 Memory Wiki，\n<span class="tok-restored">pg://10.24.8.19/ledger_2026</span> 校验一致。\n易失 RAM 令牌 <span class="tok-restored">lx_pat_77c091df2a</span> 已销毁。`,
    egressBytes: '1,564 B',
  },
];

let activeScene = 0;
let isAirGapLocked = false;

const rawEl = document.getElementById('airlock-raw');
const sanitizedEl = document.getElementById('airlock-sanitized');
const restoredEl = document.getElementById('airlock-restored');
const airgapBtn = document.getElementById('airgap-toggle');
const airgapLabel = document.getElementById('airgap-label');
const airgapBytes = document.getElementById('airgap-bytes');
const midCol = document.getElementById('airlock-cloud-col');
const midBadge = document.getElementById('airlock-mid-badge');
const midStatus = document.getElementById('airlock-mid-status');
const midFoot = document.getElementById('airlock-mid-foot');
const restoreTag = document.getElementById('airlock-restore-tag');
const auditTotal = document.getElementById('audit-egress-total');

function renderAirlock(): void {
  const sc = AIRLOCK_SCENES[activeScene];
  if (rawEl) rawEl.innerHTML = sc.raw;
  if (restoredEl) restoredEl.innerHTML = sc.restored;

  if (isAirGapLocked) {
    if (sanitizedEl) {
      sanitizedEl.innerHTML = `<span class="c-err">[AIR-GAP HARD LOCK ACTIVE]</span>\n所有 4 个核心进程公网出站已硬阻断：\n• lingerx-airlockd  -> <span class="c-err">DENY (0 B)</span>\n• lingerx-browserd  -> <span class="c-err">DENY (0 B)</span>\n• 已自动回落至本地 PolyStrata 125B 推理。`;
    }
    airgapBtn?.classList.add('is-locked');
    airgapBtn?.setAttribute('aria-pressed', 'true');
    if (airgapLabel) airgapLabel.textContent = 'Air-Gap 0 B 纯本地硬锁：已锁定';
    if (airgapBytes) airgapBytes.textContent = 'EGRESS 0 B';
    midCol?.classList.add('is-airgapped');
    if (midBadge) midBadge.textContent = '02 · BLOCKED (0 B)';
    if (midStatus) midStatus.textContent = '公网通道已熔断';
    if (midFoot) midFoot.textContent = '四进程纯本地离线闭环 · 公网出站严格 0 B';
    if (restoreTag) restoreTag.textContent = '本地 PolyStrata 直出';
    if (auditTotal) auditTotal.textContent = '0 B';
  } else {
    if (sanitizedEl) sanitizedEl.innerHTML = sc.sanitized;
    airgapBtn?.classList.remove('is-locked');
    airgapBtn?.setAttribute('aria-pressed', 'false');
    if (airgapLabel) airgapLabel.textContent = 'Air-Gap 0 B 纯本地硬锁：关闭';
    if (airgapBytes) airgapBytes.textContent = `CLOUD ${sc.egressBytes}`;
    midCol?.classList.remove('is-airgapped');
    if (midBadge) midBadge.textContent = '02 · SANITIZED EGRESS';
    if (midStatus) midStatus.textContent = '占位符脱敏放行';
    if (midFoot) midFoot.textContent = '脱敏映射表仅留本地 RAM · 0 字节敏感明文泄露';
    if (restoreTag) restoreTag.textContent = '0.4 ms SSE 原位还原';
    if (auditTotal) auditTotal.textContent = sc.egressBytes;
  }

  document.querySelectorAll<HTMLElement>('#audit-grid .ch-audit-row').forEach((row, idx) => {
    const stateEl = row.querySelector('.audit-state');
    const bytesEl = row.querySelector('.audit-bytes');
    if (!stateEl || !bytesEl) return;
    if (row.dataset.boundary === 'cloud' && idx < 2) {
      if (isAirGapLocked) {
        stateEl.textContent = 'AIR-GAP 硬阻断';
        stateEl.className = 'audit-state is-blocked';
        bytesEl.textContent = '0 B';
      } else {
        stateEl.textContent = idx === 0 ? '脱敏放行' : 'Fill-Not-Reveal';
        stateEl.className = 'audit-state is-pass';
        bytesEl.textContent = idx === 0 ? '1,180 B' : '248 B';
      }
    }
  });
}

document.querySelectorAll<HTMLButtonElement>('[data-airlock-scene]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeScene = Number(btn.dataset.airlockScene || 0);
    document.querySelectorAll('[data-airlock-scene]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    renderAirlock();
  });
});

airgapBtn?.addEventListener('click', () => {
  isAirGapLocked = !isAirGapLocked;
  renderAirlock();
});
renderAirlock();

/* --------------------------------------------------------------------------
   6. Benchmarks: 6 Real Consumer Hardware Tiers (#benchmarks)
   -------------------------------------------------------------------------- */
interface HwBench {
  name: string;
  platform: 'mac' | 'nvidia';
  model: string;
  tps: number;
  score: number;
  tier: string;
  flagship?: boolean;
}

const HW_BENCHMARKS: HwBench[] = [
  { name: 'Mac 16 GB', platform: 'mac', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, score: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { name: 'Mac 24 GB', platform: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { name: 'Mac 32 GB', platform: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, score: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { name: 'NVIDIA 8 GB + 32 GB', platform: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { name: 'NVIDIA 12 GB + 32 GB', platform: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { name: 'NVIDIA 24 GB + 64 GB', platform: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6', flagship: true },
];

let hwFilter: 'all' | 'mac' | 'nvidia' = 'all';
let hwSort: 'tps' | 'score' = 'tps';
const hwGrid = document.getElementById('hw-bench-grid');

function renderHardwareBenchmarks(): void {
  if (!hwGrid) return;
  const list = HW_BENCHMARKS.filter((item) => hwFilter === 'all' || item.platform === hwFilter).sort((a, b) =>
    hwSort === 'tps' ? b.tps - a.tps : b.score - a.score
  );

  hwGrid.innerHTML = list
    .map(
      (item) => `
      <article class="ch-hw-card ${item.flagship ? 'is-flagship' : ''}">
        <div class="hw-top">
          <div class="hw-name">${item.name}</div>
          <span class="${item.flagship ? 'ch-badge-yellow' : 'ch-badge-pill'}">${item.platform === 'mac' ? 'APPLE' : 'NVIDIA'}</span>
        </div>
        <div class="hw-model">${item.model}</div>
        <div class="hw-metrics">
          <div>
            <div class="hw-metric-val">${item.tps} tok/s</div>
            <div class="hw-metric-lbl">实测吞吐速度</div>
          </div>
          <div>
            <div class="hw-metric-val is-white">${item.score.toFixed(1)}</div>
            <div class="hw-metric-lbl">SimplexAI 评分</div>
          </div>
        </div>
        <div class="hw-tier">能力对标：${item.tier}</div>
      </article>`
    )
    .join('');
}

document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    hwFilter = (btn.dataset.hwFilter as 'all' | 'mac' | 'nvidia') || 'all';
    document.querySelectorAll('[data-hw-filter]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    renderHardwareBenchmarks();
  });
});

document.querySelectorAll<HTMLButtonElement>('[data-hw-sort]').forEach((btn) => {
  btn.addEventListener('click', () => {
    hwSort = (btn.dataset.hwSort as 'tps' | 'score') || 'tps';
    document.querySelectorAll('[data-hw-sort]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    renderHardwareBenchmarks();
  });
});

renderHardwareBenchmarks();

/* --------------------------------------------------------------------------
   7. Pillar 5: 4-Platform Installer + LINGERX_DRY_RUN=1 + SHA-256 Approval Card
   -------------------------------------------------------------------------- */
const INSTALL_PLATFORMS: Record<string, { meta: string; cmd: string; dryCmd: string }> = {
  macos: {
    meta: 'macOS Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dryCmd: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    meta: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash · 无需 WSL · 免 UAC',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    dryCmd: '$env:LINGERX_DRY_RUN=1; irm https://lingerx.oldwinter.top/install.ps1 | iex',
  },
  linux: {
    meta: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo · 强制 SHA-256 与 Ed25519 验签',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dryCmd: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    meta: 'Android (.apk) + iOS TestFlight · 局域网端到端加密直连你的桌面 LingerX 内核',
    cmd: 'open https://lingerx.oldwinter.top/#mobile-downloads',
    dryCmd: 'lingerx-cli verify-release --target mobile --dry-run',
  },
};

let activeOs = 'macos';
const installMeta = document.getElementById('install-meta');
const installCmd = document.getElementById('install-cmd');
const copyCmdBtn = document.getElementById('copy-cmd-btn') as HTMLButtonElement | null;
const dryrunBtn = document.getElementById('dryrun-btn') as HTMLButtonElement | null;
const dryrunTerminal = document.getElementById('dryrun-terminal');

function renderOs(): void {
  const cfg = INSTALL_PLATFORMS[activeOs];
  if (installMeta) installMeta.textContent = cfg.meta;
  if (installCmd) installCmd.textContent = cfg.cmd;
}

document.querySelectorAll<HTMLButtonElement>('[data-os]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeOs = btn.dataset.os || 'macos';
    document.querySelectorAll('[data-os]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    renderOs();
  });
});

copyCmdBtn?.addEventListener('click', async () => {
  const text = INSTALL_PLATFORMS[activeOs].cmd;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Fallback when clipboard unavailable in headless contexts
  }
  copyCmdBtn.textContent = '已复制 ✓';
  setTimeout(() => {
    copyCmdBtn.textContent = '复制命令';
  }, 1600);
});

let dryRunTimer: number | null = null;
dryrunBtn?.addEventListener('click', () => {
  if (!dryrunTerminal) return;
  if (dryRunTimer) window.clearTimeout(dryRunTimer);
  const cfg = INSTALL_PLATFORMS[activeOs];
  const lines = [
    `<div class="term-line"><span class="t-prompt">$</span> ${cfg.dryCmd}</div>`,
    `<div class="term-line t-muted">[1/4] 探测平台 (${activeOs}) · 免 sudo / 免 UAC · 检测 ~/.lingerx 保留目录</div>`,
    `<div class="term-line t-yellow">[2/4] Cloudflare Worker 边缘 Ed25519 Fail-Closed 验签...</div>`,
    `<div class="term-line t-ok">      Pinned PubKey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c ✓</div>`,
    `<div class="term-line t-ok">[3/4] Manifest SHA-256 校验通过 (v0.13.0) · 0 字节偏差 ✓</div>`,
    `<div class="term-line t-yellow">[4/4] DRY_RUN=1 完成：未写入任何磁盘文件，随时可执行真实安装。</div>`,
  ];
  dryrunTerminal.innerHTML = '';
  let idx = 0;
  const step = () => {
    if (!dryrunTerminal || idx >= lines.length) return;
    dryrunTerminal.innerHTML += lines[idx++];
    dryrunTerminal.scrollTop = dryrunTerminal.scrollHeight;
    dryRunTimer = window.setTimeout(step, prefersReducedMotion ? 20 : 240);
  };
  step();
});
renderOs();

// Interactive SHA-256 Payload Hash-Lock Approval Card
const CLEAN_PAYLOAD = `{
  "action": "publish_release_note",
  "repo": "oldwinter/linger",
  "tag": "v0.13.0",
  "dry_run_verified": true
}`;

const TAMPERED_PAYLOAD = `{
  "action": "publish_release_note",
  "repo": "oldwinter/linger",
  "tag": "v0.13.1",
  "dry_run_verified": true
}`;

const LOCKED_HASH = 'e8b4f109c72a4d60a13e9b5c7742f9a1d08e3c5b2f6a4189d7e20c3b1a5f8904';
const TAMPERED_HASH = '4c91a702ef381d5b90e4a62f81c3d57a6b2094f1e8c73a5512d609b4e3f1a7c8';

const apprCard = document.getElementById('approval-card');
const apprBadge = document.getElementById('appr-badge');
const payloadByteState = document.getElementById('payload-byte-state');
const payloadContent = document.getElementById('payload-content');
const hashLive = document.getElementById('hash-live');
const apprStatus = document.getElementById('appr-status');
const approveBtn = document.getElementById('appr-approve-btn') as HTMLButtonElement | null;
const tamperBtn = document.getElementById('appr-tamper-btn') as HTMLButtonElement | null;
const resetBtn = document.getElementById('appr-reset-btn') as HTMLButtonElement | null;

let payloadTampered = false;

function resetApproval(): void {
  payloadTampered = false;
  apprCard?.classList.remove('is-approved', 'is-fused');
  if (apprBadge) apprBadge.textContent = 'AWAITING APPROVAL';
  if (payloadByteState) {
    payloadByteState.textContent = '完整无篡改 · 142 bytes';
    payloadByteState.classList.remove('is-tampered');
  }
  if (payloadContent) payloadContent.textContent = CLEAN_PAYLOAD;
  if (hashLive) {
    hashLive.textContent = LOCKED_HASH;
    hashLive.classList.remove('is-mismatch');
  }
  if (apprStatus) {
    apprStatus.textContent = '等待人工核验载荷指纹。任何 1 字节篡改都将立即触发 TOCTOU 熔断阻断外发。';
    apprStatus.className = 'ch-appr-status';
  }
  if (approveBtn) approveBtn.disabled = false;
}

approveBtn?.addEventListener('click', () => {
  if (payloadTampered) return;
  apprCard?.classList.remove('is-fused');
  apprCard?.classList.add('is-approved');
  if (apprBadge) apprBadge.textContent = 'APPROVED · SIGNED';
  if (apprStatus) {
    apprStatus.textContent = 'SHA-256 指纹完全匹配，已通过本地 Ed25519 审批并安全放行该笔外发请求。';
    apprStatus.className = 'ch-appr-status is-approved';
  }
});

tamperBtn?.addEventListener('click', () => {
  payloadTampered = true;
  apprCard?.classList.remove('is-approved');
  apprCard?.classList.add('is-fused');
  if (apprBadge) apprBadge.textContent = 'FUSED · HASH MISMATCH';
  if (payloadByteState) {
    payloadByteState.textContent = '检测到 1 字节篡改 ("0" → "1")';
    payloadByteState.classList.add('is-tampered');
  }
  if (payloadContent) payloadContent.textContent = TAMPERED_PAYLOAD;
  if (hashLive) {
    hashLive.textContent = TAMPERED_HASH;
    hashLive.classList.add('is-mismatch');
  }
  if (apprStatus) {
    apprStatus.textContent = '熔断阻断！检测到载荷 1 字节变化（v0.13.0 → v0.13.1），SHA-256 哈希锁不匹配，已禁止外发。';
    apprStatus.className = 'ch-appr-status is-fused';
  }
  if (approveBtn) approveBtn.disabled = true;
});

resetBtn?.addEventListener('click', resetApproval);
resetApproval();

/* --------------------------------------------------------------------------
   8. GSAP ScrollTrigger Reveals (Safe: sections stay opacity:1; items animate)
   -------------------------------------------------------------------------- */
if (!prefersReducedMotion) {
  document.querySelectorAll<HTMLElement>('.reveal-item').forEach((el) => {
    gsap.from(el, {
      y: 22,
      opacity: 0.92,
      duration: 0.45,
      ease: 'power2.out',
      clearProps: 'opacity,transform',
      scrollTrigger: {
        trigger: el,
        start: 'top 92%',
        once: true,
      },
    });
  });
}

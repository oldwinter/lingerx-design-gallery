import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   1. HERO CODE WINDOW TABS
   ========================================================= */
const HERO_CODE_SNIPPETS: Record<string, { html: string; status: string }> = {
  polystrata: {
    status: 'PolyStrata Router · RTX 3060 12 GB + 64 GB RAM · 45.5 tok/s 实时编排',
    html: [
      `<span class="hl-ln">01</span><span class="hl-kw">import</span> { <span class="hl-cls">PolyStrata</span>, <span class="hl-cls">BasinKV</span> } <span class="hl-kw">from</span> <span class="hl-str">'@lingerx/runtime'</span>;`,
      `<span class="hl-ln">02</span>`,
      `<span class="hl-ln">03</span><span class="hl-kw">export const</span> engine = <span class="hl-cls">PolyStrata</span>.mount({`,
      `<span class="hl-ln">04</span>  model: <span class="hl-str">'Qwen3.8-Flash-Next-125B'</span>,`,
      `<span class="hl-ln">05</span>  strata: { hot: <span class="hl-str">'VRAM:12GB'</span>, warm: <span class="hl-str">'RAM:64GB'</span>, cold: <span class="hl-str">'NVMe:zero-block'</span> },`,
      `<span class="hl-ln">06</span>  kvCache: <span class="hl-cls">BasinKV</span>.sparse({ window: <span class="hl-str">'128K..256K'</span>, dflash2: <span class="hl-num">true</span> }),`,
      `<span class="hl-ln">07</span>  cloudCostPerMillion: <span class="hl-num">0.00</span>, <span class="hl-cmt">// ¥0.00 全本地零云端 Token 费</span>`,
      `<span class="hl-ln">08</span>});`,
      `<span class="hl-ln">09</span>`,
      `<span class="hl-ln">10</span><span class="hl-cmt">// 实测吞吐: 45.5 tok/s (3060 12G) · 399 tok/s (4090 D + DFlash2)</span>`,
    ].join('\n'),
  },
  airlock: {
    status: 'Privacy Airlock · 易失 RAM 双向脱敏 + Air-Gap 0 B 四进程硬锁',
    html: [
      `<span class="hl-ln">01</span><span class="hl-cmt"># ~/.lingerx/airlock.rules — 纯易失 RAM，永不落盘</span>`,
      `<span class="hl-ln">02</span><span class="hl-kw">policy</span> <span class="hl-cls">volatile_ram_scrub</span> {`,
      `<span class="hl-ln">03</span>  redact_patterns = [<span class="hl-str">'sk-live-*'</span>, <span class="hl-str">'10.24.8.19'</span>, <span class="hl-str">'Project-Phoenix'</span>]`,
      `<span class="hl-ln">04</span>  sse_rehydrate   = <span class="hl-num">true</span>  <span class="hl-cmt"># 流式返回毫秒原位还原</span>`,
      `<span class="hl-ln">05</span>  fill_not_reveal = <span class="hl-num">true</span>  <span class="hl-cmt"># 凭据代填不暴露明文给模型</span>`,
      `<span class="hl-ln">06</span>  payload_hash    = <span class="hl-str">'SHA-256'</span> <span class="hl-cmt"># 1-bit 篡改即熔断</span>`,
      `<span class="hl-ln">07</span>}`,
      `<span class="hl-ln">08</span><span class="hl-kw">mode</span> <span class="hl-cls">air_gap_hardlock</span> = <span class="hl-str">'0 B egress · 4 local processes'</span>`,
    ].join('\n'),
  },
  herdr: {
    status: 'Herdr-Core · L1/L2 永不断电保活 · 24 GB 四级进程归因防 OOM',
    html: [
      `<span class="hl-ln">01</span><span class="hl-cmt"># LingerX v0.13.0 — L1 热升级保活 + L2 断点续跑</span>`,
      `<span class="hl-ln">02</span>$ lingerx <span class="hl-cls">daemon</span> --keep-alive <span class="hl-str">claude,codex,pi,antigravity</span>`,
      `<span class="hl-ln">03</span><span class="hl-str">[L1]</span> Desktop shell hot-reloaded · <span class="hl-num">4</span> active agents untouched`,
      `<span class="hl-ln">04</span><span class="hl-str">[L2]</span> Checkpoint snapshot synced → <span class="hl-cls">~/.lingerx/wiki/</span>`,
      `<span class="hl-ln">05</span><span class="hl-str">[MEM]</span> 24 GB 4-Tier Attribution: <span class="hl-num">14.2 GB</span> active · <span class="hl-cls">OOM Guard OK</span>`,
      `<span class="hl-ln">06</span>$ lingerx <span class="hl-cls">another-me</span> --on <span class="hl-str">pr,mail,calendar</span> --quiet-0-token`,
    ].join('\n'),
  },
};

function initHeroCodeTabs() {
  const pane = document.getElementById('hero-code-pane');
  const statusEl = document.getElementById('hero-code-status');
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-hero-tab]'));
  if (!pane || !statusEl) return;

  const render = (key: string) => {
    const item = HERO_CODE_SNIPPETS[key] || HERO_CODE_SNIPPETS.polystrata;
    pane.innerHTML = item.html;
    statusEl.textContent = item.status;
    tabs.forEach((btn) => {
      const active = btn.dataset.heroTab === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  };

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => render(btn.dataset.heroTab || 'polystrata'));
  });
  render('polystrata');
}

/* =========================================================
   2. HERO ISOMETRIC ARCHITECTURAL CANVAS (60fps)
   ========================================================= */
function initHeroIsoCanvas() {
  const canvas = document.getElementById('hero-iso-canvas') as HTMLCanvasElement | null;
  const tpsEl = document.getElementById('hero-live-tps');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 340;
  let height = 224;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    width = rect.width;
    height = rect.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const plates = [
    { label: 'VRAM · HOT', yBase: 54, color: '#00a6f4', fill: 'rgba(0, 166, 244, 0.08)' },
    { label: 'RAM · WARM', yBase: 112, color: '#f6339a', fill: 'rgba(246, 51, 154, 0.06)' },
    { label: 'NVMe · COLD', yBase: 170, color: '#030712', fill: 'rgba(3, 7, 18, 0.04)' },
  ];

  const drawDiamond = (cx: number, cy: number, rx: number, ry: number) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx - rx, cy);
    ctx.closePath();
  };

  let tick = 0;
  const renderFrame = (isStatic = true) => {
    ctx.clearRect(0, 0, width, height);
    const cx = width * 0.58;
    const rx = Math.min(width * 0.27, 92);
    const ry = rx * 0.36;

    // Vertical guide rails
    ctx.save();
    ctx.strokeStyle = '#d9dadc';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    [cx - rx, cx, cx + rx].forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, 26);
      ctx.lineTo(x, height - 16);
      ctx.stroke();
    });
    ctx.restore();

    // Draw isometric plates from bottom to top
    for (let i = plates.length - 1; i >= 0; i--) {
      const p = plates[i];
      const bob = REDUCED_MOTION ? 0 : Math.sin(tick * 0.03 + i * 1.4) * 3.5;
      const cy = p.yBase + bob;

      drawDiamond(cx, cy, rx, ry);
      ctx.fillStyle = p.fill;
      ctx.fill();
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Internal isometric utility grid lines
      ctx.save();
      ctx.strokeStyle = 'rgba(3, 7, 18, 0.08)';
      ctx.lineWidth = 0.8;
      for (let g = -2; g <= 2; g++) {
        const f = g / 3;
        ctx.beginPath();
        ctx.moveTo(cx + f * rx * 0.5, cy - ry + Math.abs(f) * ry * 0.5);
        ctx.lineTo(cx + f * rx * 0.5 + rx * 0.5, cy + Math.abs(f) * ry * 0.5);
        ctx.stroke();
      }
      ctx.restore();

      // Label tag at left
      ctx.fillStyle = '#030712';
      ctx.font = '600 9.5px "IBM Plex Mono", monospace';
      ctx.fillText(p.label, 10, cy + 3);
    }

    // Traveling token pulses between strata
    for (let k = 0; k < 6; k++) {
      const progress = ((tick * 0.014 + k / 6) % 1);
      const y = 170 - progress * 116;
      const xOffset = Math.sin(progress * Math.PI * 2 + k) * (rx * 0.42);
      const col = k % 3 === 0 ? '#00a6f4' : k % 3 === 1 ? '#f6339a' : '#e12afb';
      ctx.beginPath();
      ctx.arc(cx + xOffset, y, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    }

    if (tpsEl && !REDUCED_MOTION && tick % 24 === 0) {
      const val = (45.2 + Math.sin(tick * 0.08) * 0.6).toFixed(1);
      tpsEl.textContent = `${val} tok/s`;
    }

    if (!isStatic) {
      tick += 1;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => renderFrame(isStatic), { onResize: resize });
}

/* =========================================================
   3. POLYSTRATA + BASINKV INTERACTIVE ROUTER
   ========================================================= */
interface PolyTier {
  id: string;
  model: string;
  hw: string;
  tps: number;
  dflashTps?: number;
  tpsDisplay: string;
  note: string;
  hotVal: string;
  hotPct: number;
  warmVal: string;
  warmPct: number;
  coldVal: string;
  coldPct: number;
  kvStat: string;
  sparseRatio: number;
}

const POLY_TIERS: Record<string, PolyTier> = {
  '8gb': {
    id: '8gb',
    model: 'Qwen4-35B-A3B · BasinKV',
    hw: '消费级 8 GB VRAM · 128K Context',
    tps: 88,
    tpsDisplay: '82–94',
    note: '8 GB 显存跑 35B MoE + 128K 长上下文，零云端 Token 费（¥0.00）',
    hotVal: '7.4 / 8 GB',
    hotPct: 92,
    warmVal: '18.6 / 32 GB',
    warmPct: 58,
    coldVal: '按需零阻塞 · 0.6 ms',
    coldPct: 24,
    kvStat: '128K 稀疏卸载 · 显存占用压缩 71%',
    sparseRatio: 0.29,
  },
  '12gb': {
    id: '12gb',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    tps: 45.5,
    tpsDisplay: '45.5',
    note: '消费级 12 GB 显卡驱动 125B Claude 级模型 · 云端费用 ¥0.00',
    hotVal: '11.4 / 12 GB',
    hotPct: 95,
    warmVal: '46.2 / 64 GB',
    warmPct: 72,
    coldVal: 'NVMe 异步预取 · 0.4 ms',
    coldPct: 31,
    kvStat: '128K 稳定窗口 · 显存占用压缩 68%',
    sparseRatio: 0.32,
  },
  '24gb': {
    id: '24gb',
    model: 'Qwen4-35B-A3B · BasinKV 256K',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    tps: 168,
    dflashTps: 399,
    tpsDisplay: '131–191',
    note: '24 GB 显存飙至 256K 长上下文；开启 DFlash2 投机解码峰值 399 tok/s',
    hotVal: '21.8 / 24 GB',
    hotPct: 91,
    warmVal: '24.0 / 64 GB',
    warmPct: 38,
    coldVal: '全热驻留 · 0.1 ms',
    coldPct: 12,
    kvStat: '256K 超长窗口 · DFlash2 加速最高 2.4×',
    sparseRatio: 0.24,
  },
  m5: {
    id: 'm5',
    model: 'Qwen4-35B-A3B · Unified Metal',
    hw: 'Apple M5 Ultra · 256K Context',
    tps: 105,
    tpsDisplay: '105',
    note: '统一内存高带宽架构，256K 上下文全程稳定 105 tok/s · 静音低功耗',
    hotVal: 'Unified Hot · 64%',
    hotPct: 64,
    warmVal: 'Unified Warm · 26%',
    warmPct: 26,
    coldVal: 'SSD Swap · 0.0 ms',
    coldPct: 8,
    kvStat: '256K 统一内存零拷贝 · 稳定 105 tok/s',
    sparseRatio: 0.22,
  },
};

function initPolyStrata() {
  const canvas = document.getElementById('poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]'));
  const modelBadge = document.getElementById('poly-model-badge')!;
  const ctxBadge = document.getElementById('poly-ctx-badge')!;
  const tpsVal = document.getElementById('poly-tps-value')!;
  const tpsNote = document.getElementById('poly-tps-note')!;
  const hotVal = document.getElementById('poly-hot-val')!;
  const hotBar = document.getElementById('poly-hot-bar')!;
  const warmVal = document.getElementById('poly-warm-val')!;
  const warmBar = document.getElementById('poly-warm-bar')!;
  const coldVal = document.getElementById('poly-cold-val')!;
  const coldBar = document.getElementById('poly-cold-bar')!;
  const kvStat = document.getElementById('poly-kv-stat')!;
  const dflashWrap = document.getElementById('dflash-wrap')!;
  const dflashCheck = document.getElementById('dflash-checkbox') as HTMLInputElement;

  let activeTier: PolyTier = POLY_TIERS['12gb'];
  let dflashOn = false;

  const updateUI = () => {
    const t = activeTier;
    const is24 = t.id === '24gb';
    dflashWrap.classList.toggle('is-visible', is24);
    if (!is24) {
      dflashOn = false;
      dflashCheck.checked = false;
    }

    modelBadge.textContent = t.model;
    ctxBadge.textContent = t.hw;
    tpsVal.textContent = is24 && dflashOn && t.dflashTps ? String(t.dflashTps) : t.tpsDisplay;
    tpsNote.textContent = is24 && dflashOn
      ? 'DFlash2 投机解码已激活：RTX 4090 D 24 GB 峰值飙至 399 tok/s @ 256K'
      : t.note;

    hotVal.textContent = t.hotVal;
    hotBar.style.width = `${t.hotPct}%`;
    warmVal.textContent = t.warmVal;
    warmBar.style.width = `${t.warmPct}%`;
    coldVal.textContent = t.coldVal;
    coldBar.style.width = `${t.coldPct}%`;
    kvStat.textContent = t.kvStat;

    buttons.forEach((b) => {
      b.classList.toggle('is-active', b.dataset.polyTier === t.id);
    });
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.polyTier || '12gb';
      activeTier = POLY_TIERS[key] || POLY_TIERS['12gb'];
      updateUI();
    });
  });

  dflashCheck.addEventListener('change', () => {
    dflashOn = dflashCheck.checked;
    updateUI();
  });

  updateUI();

  // Canvas 2D PolyStrata Router + BasinKV Curve
  let w = 600;
  let h = 292;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    w = rect.width;
    h = rect.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const particles = Array.from({ length: 24 }, (_, idx) => ({
    t: idx / 24,
    lane: idx % 3,
    speed: 0.004 + (idx % 5) * 0.0012,
  }));

  let frame = 0;
  const draw = (isStatic = true) => {
    ctx.clearRect(0, 0, w, h);
    const pad = 16;
    const splitY = h * 0.56;

    // Top half: 3-tier MoE Expert Router Tracks
    const lanes = [
      { y: 36, name: 'HOT · GPU VRAM', color: '#00a6f4', count: 8 },
      { y: 84, name: 'WARM · SYS RAM', color: '#f6339a', count: 6 },
      { y: 132, name: 'COLD · NVMe', color: '#030712', count: 4 },
    ];

    const speedMul = activeTier.id === '24gb' ? (dflashOn ? 2.6 : 1.7) : activeTier.id === 'm5' ? 1.45 : activeTier.id === '8gb' ? 1.3 : 1.0;

    lanes.forEach((lane, lIdx) => {
      ctx.fillStyle = '#6a7282';
      ctx.font = '500 10.5px "IBM Plex Mono", monospace';
      ctx.fillText(lane.name, pad, lane.y + 4);

      const startX = Math.min(138, w * 0.32);
      const endX = w - pad;

      // Hairline track
      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(startX, lane.y);
      ctx.lineTo(endX, lane.y);
      ctx.stroke();

      // Expert cells along track
      const cellCount = lane.count;
      const usableW = endX - startX;
      for (let c = 0; c < cellCount; c++) {
        const cx = startX + ((c + 0.5) / cellCount) * usableW;
        const pulse = Math.sin(frame * 0.06 * speedMul + c * 1.1 + lIdx) > 0.35;
        ctx.fillStyle = pulse ? lane.color : '#ffffff';
        ctx.strokeStyle = pulse ? lane.color : '#d9dadc';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(cx - 11, lane.y - 9, 22, 18, 4);
        ctx.fill();
        ctx.stroke();
      }
    });

    // Animated token packets gliding along tracks
    const startX = Math.min(138, w * 0.32);
    const endX = w - pad;
    particles.forEach((p) => {
      if (!REDUCED_MOTION) {
        p.t = (p.t + p.speed * speedMul) % 1;
      }
      const lane = lanes[p.lane];
      const px = startX + p.t * (endX - startX);
      ctx.beginPath();
      ctx.arc(px, lane.y, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = lane.color;
      ctx.fill();
    });

    // Divider line
    ctx.strokeStyle = '#f2f2f3';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad, splitY);
    ctx.lineTo(w - pad, splitY);
    ctx.stroke();

    // Bottom half: BasinKV Sparse Retention Curve vs Naive Full KV
    const chartTop = splitY + 24;
    const chartBottom = h - 22;
    const chartLeft = pad;
    const chartRight = w - pad;
    const chartW = chartRight - chartLeft;
    const chartH = chartBottom - chartTop;

    ctx.fillStyle = '#030712';
    ctx.font = '600 10.5px "IBM Plex Mono", monospace';
    ctx.fillText('BASINKV SPARSE MEMORY CURVE (128K–256K)', chartLeft, splitY + 15);

    // Naive full KV dashed linear climb
    ctx.save();
    ctx.strokeStyle = '#cccccc';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(chartLeft, chartBottom);
    ctx.lineTo(chartRight, chartTop + 4);
    ctx.stroke();
    ctx.restore();

    // BasinKV flat sparse plateau curve
    ctx.beginPath();
    ctx.moveTo(chartLeft, chartBottom);
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = chartLeft + u * chartW;
      const wave = REDUCED_MOTION ? 0 : Math.sin(u * 8 + frame * 0.04) * 2.5;
      const y = chartBottom - Math.min(0.85, Math.pow(u, 0.35) * activeTier.sparseRatio * 1.9) * chartH + wave;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#00a6f4';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Fill area under BasinKV curve
    ctx.lineTo(chartRight, chartBottom);
    ctx.closePath();
    ctx.fillStyle = 'rgba(0, 166, 244, 0.11)';
    ctx.fill();

    // Legend labels
    ctx.fillStyle = '#99a1af';
    ctx.font = '400 10px "IBM Plex Mono", monospace';
    ctx.fillText('Naive Full KV (OOM)', chartRight - 122, chartTop + 12);
    ctx.fillStyle = '#00598a';
    ctx.fillText('BasinKV Sparse', chartRight - 96, chartBottom - 10);

    if (!isStatic) {
      frame += 1;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* =========================================================
   4. PRIVACY AIRLOCK SANDBOX + AIR-GAP 0 B
   ========================================================= */
interface AirlockScenario {
  rawHtml: string;
  wireHtml: string;
  restoredHtml: string;
  egressBytes: number;
  mappings: Array<{ raw: string; placeholder: string }>;
}

const AIRLOCK_SCENARIOS: Record<string, AirlockScenario> = {
  apikey: {
    egressBytes: 148,
    rawHtml: `帮我排查部署脚本为何鉴权失败，当前生产密钥为 <span class="secret-mark">sk-live-9f8e7d6c5b4a3210</span>，并检查 webhook 回调签名。`,
    wireHtml: `帮我排查部署脚本为何鉴权失败，当前生产密钥为 <span class="token-mark">&lt;LX_SECRET_KEY_01&gt;</span>，并检查 webhook 回调签名。`,
    restoredHtml: `已定位 401 原因：Authorization 头缺少 Bearer 前缀。本机安全替换验证已回填 <span class="restored-mark">sk-live-9f8e7d6c5b4a3210</span> 并通过本地干跑。`,
    mappings: [
      { raw: 'sk-live-9f8e7d6c5b4a3210', placeholder: '<LX_SECRET_KEY_01>' },
      { raw: 'webhook_hmac_prod', placeholder: '<LX_VAULT_REF_02>' },
    ],
  },
  intranet: {
    egressBytes: 162,
    rawHtml: `分析内网网关 <span class="secret-mark">10.24.8.19:8443</span> 的 TLS 握手超时日志，并对比备节点 <span class="secret-mark">10.24.8.20</span> 路由表。`,
    wireHtml: `分析内网网关 <span class="token-mark">&lt;LX_IPV4_01&gt;:8443</span> 的 TLS 握手超时日志，并对比备节点 <span class="token-mark">&lt;LX_IPV4_02&gt;</span> 路由表。`,
    restoredHtml: `TLS 超时来自 MTU 分片丢包。已生成针对 <span class="restored-mark">10.24.8.19:8443</span> 与 <span class="restored-mark">10.24.8.20</span> 的本机修复补丁。`,
    mappings: [
      { raw: '10.24.8.19', placeholder: '<LX_IPV4_01>' },
      { raw: '10.24.8.20', placeholder: '<LX_IPV4_02>' },
    ],
  },
  codename: {
    egressBytes: 154,
    rawHtml: `总结 <span class="secret-mark">Project-Phoenix</span> 芯片流片排期，并与 <span class="secret-mark">Q4-Tapeout-Spec.md</span> 的关键里程碑对齐。`,
    wireHtml: `总结 <span class="token-mark">&lt;LX_CODENAME_01&gt;</span> 芯片流片排期，并与 <span class="token-mark">&lt;LX_DOC_02&gt;</span> 的关键里程碑对齐。`,
    restoredHtml: `已完成 <span class="restored-mark">Project-Phoenix</span> 里程碑核对，并同步写入本机 <span class="restored-mark">Q4-Tapeout-Spec.md</span> Memory Wiki 索引。`,
    mappings: [
      { raw: 'Project-Phoenix', placeholder: '<LX_CODENAME_01>' },
      { raw: 'Q4-Tapeout-Spec.md', placeholder: '<LX_DOC_02>' },
    ],
  },
};

function initAirlock() {
  const sceneBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-airlock-scene]'));
  const airgapBtn = document.getElementById('airgap-toggle') as HTMLButtonElement | null;
  const egressPill = document.getElementById('airlock-egress-pill');
  const rawEl = document.getElementById('airlock-raw-prompt');
  const mapEl = document.getElementById('airlock-map-list');
  const wireEl = document.getElementById('airlock-wire-payload');
  const sseEl = document.getElementById('airlock-sse-restored');
  const conduit = document.getElementById('airlock-conduit');
  const conduitBadge = document.getElementById('conduit-status-badge');
  const conduitSvgLabel = document.getElementById('conduit-svg-label');
  const rightTitle = document.getElementById('airlock-right-title');
  const rightTag = document.getElementById('airlock-right-tag');
  const auditEgress = document.getElementById('audit-egress-bytes');
  const replayBtn = document.getElementById('airlock-replay-btn');

  if (!airgapBtn || !rawEl || !mapEl || !wireEl || !sseEl) return;

  let currentSceneKey = 'apikey';
  let isAirGap = false;

  const renderAirlock = (animate = false) => {
    const s = AIRLOCK_SCENARIOS[currentSceneKey] || AIRLOCK_SCENARIOS.apikey;
    sceneBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.airlockScene === currentSceneKey));

    const esc = (str: string) => str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    rawEl.innerHTML = s.rawHtml;
    mapEl.innerHTML = s.mappings
      .map(
        (m) =>
          `<div class="airlock-map-item"><span class="hl-kw">${esc(m.raw)}</span><span class="hl-cmt">⇄</span><span class="hl-cls">${esc(m.placeholder)}</span></div>`
      )
      .join('');

    airgapBtn.setAttribute('aria-checked', String(isAirGap));
    conduit?.classList.toggle('is-airgap', isAirGap);
    egressPill?.classList.toggle('is-airgap', isAirGap);
    auditEgress?.classList.toggle('is-blocked', isAirGap);

    if (isAirGap) {
      if (egressPill) egressPill.textContent = 'Air-Gap 硬锁：0 B 公网出站';
      if (conduitBadge) conduitBadge.textContent = 'AIR-GAP · 0 B LOCKED';
      if (conduitSvgLabel) conduitSvgLabel.textContent = '0 B BLOCK';
      if (rightTitle) rightTitle.textContent = 'LOCAL 4-PROCESS AIR-GAP · 断网纯本地';
      if (rightTag) rightTag.textContent = '0 B EGRESS';
      if (auditEgress) auditEgress.textContent = '0 B (公网硬阻断)';
      wireEl.innerHTML = `<span class="hl-kw">[AIR-GAP HARDLOCK]</span> 公网套接字已熔断，云端出站流量强制归零 <span class="hl-cls">0 B</span>。请求已自动切换至本机 PolyStrata (Qwen3.8-Flash-Next)。`;
      sseEl.innerHTML = `<span class="hl-cls">[LOCAL INFERENCE]</span> 四进程纯本地闭环完成回答，全程无任何字节离开网卡。`;
    } else {
      if (egressPill) egressPill.textContent = `云端出站：已脱敏 ${s.egressBytes} B`;
      if (conduitBadge) conduitBadge.textContent = 'RAM AIRLOCK ACTIVE';
      if (conduitSvgLabel) conduitSvgLabel.textContent = '0ms SCRUB';
      if (rightTitle) rightTitle.textContent = 'CLOUD WIRE & SSE 毫秒原位还原';
      if (rightTag) rightTag.textContent = 'SSE Stream';
      if (auditEgress) auditEgress.textContent = `${s.egressBytes} B (仅占位符)`;
      wireEl.innerHTML = s.wireHtml;
      sseEl.innerHTML = s.restoredHtml;
    }

    if (animate && !REDUCED_MOTION) {
      gsap.fromTo(
        [wireEl, sseEl],
        { opacity: 0.35, y: 6 },
        { opacity: 1, y: 0, duration: 0.38, stagger: 0.12, ease: 'power2.out' }
      );
    }
  };

  sceneBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentSceneKey = btn.dataset.airlockScene || 'apikey';
      renderAirlock(true);
    });
  });

  airgapBtn.addEventListener('click', () => {
    isAirGap = !isAirGap;
    renderAirlock(true);
  });

  replayBtn?.addEventListener('click', () => renderAirlock(true));
  renderAirlock(false);
}

/* =========================================================
   5. BENCHMARKS: 6 HARDWARE TIERS + LOCOMO + LINGER BENCHMARK
   ========================================================= */
interface HwRow {
  platform: 'mac' | 'nvidia';
  tier: string;
  model: string;
  tps: number;
  score: number;
  equiv: string;
  badgeClass: string;
  barClass: string;
}

const HW_ROWS: HwRow[] = [
  {
    platform: 'mac',
    tier: 'Mac 16 GB',
    model: 'Spark-X2.6-4B Q4_K_M',
    tps: 41,
    score: 31.5,
    equiv: '≈ Gemini 2.5 Pro',
    badgeClass: 'tag-supporter',
    barClass: '',
  },
  {
    platform: 'mac',
    tier: 'Mac 24 GB',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    tps: 29.9,
    score: 53.4,
    equiv: '≈ Claude Sonnet 4.6',
    badgeClass: 'tag-ambassador',
    barClass: 'hw-meter__fill--pink',
  },
  {
    platform: 'mac',
    tier: 'Mac 32 GB',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    tps: 30,
    score: 54.2,
    equiv: '≈ Claude Sonnet 4.6',
    badgeClass: 'tag-ambassador',
    barClass: 'hw-meter__fill--pink',
  },
  {
    platform: 'nvidia',
    tier: 'NVIDIA 8 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tps: 50,
    score: 53.9,
    equiv: '≈ Claude Sonnet 4.6',
    badgeClass: 'tag-ambassador',
    barClass: 'hw-meter__fill--pink',
  },
  {
    platform: 'nvidia',
    tier: 'NVIDIA 12 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tps: 68,
    score: 53.9,
    equiv: '≈ Claude Sonnet 4.6',
    badgeClass: 'tag-partner',
    barClass: 'hw-meter__fill--sky',
  },
  {
    platform: 'nvidia',
    tier: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    tps: 128.5,
    score: 58.8,
    equiv: '≈ Claude Opus 4.6',
    badgeClass: 'tag-partner',
    barClass: 'hw-meter__fill--sky',
  },
];

const LOCOMO_DATA = [
  { name: 'LingerX Memory Wiki', val: 95.0, leader: true },
  { name: 'Zep', val: 94.7, leader: false },
  { name: 'Mem0', val: 92.5, leader: false },
  { name: 'Hindsight', val: 92.0, leader: false },
  { name: 'GPT-4o-mini', val: 72.9, leader: false },
  { name: 'OpenAI Memory', val: 52.9, leader: false },
];

const LINGER_BENCH_DATA = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, label: '55.6% (20/36)', leader: true },
  { name: 'GPT-5.6-Sol (云端)', val: 41.7, label: '41.7%', leader: false },
  { name: 'GPT-5.6-Luna (云端)', val: 22.2, label: '22.2%', leader: false },
];

function initBenchmarks() {
  const listEl = document.getElementById('hw-directory-list');
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]'));
  const locomoEl = document.getElementById('locomo-bars');
  const lingerEl = document.getElementById('linger-bench-bars');

  const renderHw = (filter: string) => {
    if (!listEl) return;
    const rows = filter === 'all' ? HW_ROWS : HW_ROWS.filter((r) => r.platform === filter);
    listEl.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, Math.round((r.tps / 130) * 100));
        return `
          <div class="hw-row">
            <div>
              <div class="hw-row__title">
                <span>${r.tier}</span>
                <span class="${r.badgeClass}">${r.equiv}</span>
              </div>
              <div class="hw-row__model">${r.model}</div>
            </div>
            <div class="hw-row__meter-wrap">
              <div class="hw-row__meter-nums">
                <span class="hw-row__tps">${r.tps} tok/s</span>
                <span class="hw-row__score">SimplexAI ${r.score}</span>
              </div>
              <div class="hw-meter">
                <div class="hw-meter__fill ${r.barClass}" style="width: ${pct}%"></div>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    filterBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.hwFilter === filter));
  };

  filterBtns.forEach((b) => {
    b.addEventListener('click', () => renderHw(b.dataset.hwFilter || 'all'));
  });
  renderHw('all');

  if (locomoEl) {
    locomoEl.innerHTML = LOCOMO_DATA.map(
      (d) => `
        <div class="bar-item">
          <div class="bar-item__head">
            <span class="bar-item__name ${d.leader ? 'is-leader' : ''}">${d.name}</span>
            <span class="bar-item__val ${d.leader ? 'is-leader' : ''}">${d.val.toFixed(1)}%</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill ${d.leader ? 'bar-fill--sky' : ''}" style="width: ${d.val}%"></div>
          </div>
        </div>
      `
    ).join('');
  }

  if (lingerEl) {
    lingerEl.innerHTML = LINGER_BENCH_DATA.map(
      (d) => `
        <div class="bar-item">
          <div class="bar-item__head">
            <span class="bar-item__name ${d.leader ? 'is-leader' : ''}">${d.name}</span>
            <span class="bar-item__val ${d.leader ? 'is-leader' : ''}">${d.label}</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill ${d.leader ? 'bar-fill--pink' : ''}" style="width: ${(d.val / 60) * 100}%"></div>
          </div>
        </div>
      `
    ).join('');
  }
}

/* =========================================================
   6. INSTALL CONSOLE + LINGERX_DRY_RUN=1 + SHA-256 LOCK
   ========================================================= */
const INSTALL_PLATFORMS: Record<string, { prompt: string; cmd: string; meta: string }> = {
  macos: {
    prompt: '$',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'Apple Silicon 原生 <code>.dmg</code> · 免 <code>sudo</code> · 强制 SHA-256 校验 · 升级完整保留 <code>~/.lingerx</code>',
  },
  windows: {
    prompt: 'PS>',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    meta: 'Windows x64 <code>setup.exe</code> / <code>portable.zip</code> · 内置 PowerShell &amp; Git Bash（无需 WSL）· 免 UAC',
  },
  linux: {
    prompt: '$',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'Linux x64 原生 <code>.tar.gz</code> / Docker Compose · 免 <code>sudo</code> · 支持 <code>LINGERX_DRY_RUN=1</code>',
  },
  mobile: {
    prompt: 'APP',
    cmd: 'https://lingerx.oldwinter.top/#downloads (Android .apk / iOS TestFlight)',
    meta: '原生 Android <code>.apk</code> 与 iOS TestFlight · 局域网端到端加密直连你的桌面 LingerX 节点',
  },
};

const DRYRUN_STEPS = [
  `<span class="hl-cls">$ LINGERX_DRY_RUN=1</span> curl -fsSL https://lingerx.oldwinter.top/install.sh | sh`,
  `<span class="hl-cmt">[1/4]</span> Connecting Cloudflare Worker edge verifier (Fail-Closed)...`,
  `<span class="hl-str">[2/4]</span> Ed25519 pubkey pinned: <span class="hl-cls">a567f3d3...fb151f2c</span> ✓ MATCH`,
  `<span class="hl-str">[3/4]</span> Release manifest v0.13.0 signature verified (0.18 ms) · SHA-256 OK`,
  `<span class="hl-kw">[4/4]</span> DRY_RUN=1 complete: 0 files written · ~/.lingerx preserved · READY`,
];

async function computeSha256Hex(text: string): Promise<string> {
  try {
    if (window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode(text);
      const hashBuf = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(hashBuf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // fallback below
  }
  // Deterministic fallback hash when subtle crypto is unavailable in non-secure context
  let h1 = 0xdeadbeef ^ text.length;
  let h2 = 0x41c6ce57 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  return (part(h1) + part(h2) + part(h1 ^ h2) + part(h1 + h2)).repeat(2).slice(0, 64);
}

function initInstallAndApproval() {
  const osTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-os]'));
  const promptEl = document.getElementById('install-prompt-sign');
  const cmdEl = document.getElementById('install-cmd-text');
  const metaEl = document.getElementById('install-meta-note');
  const copyBtn = document.getElementById('copy-install-btn');
  const dryBtn = document.getElementById('run-dryrun-btn');
  const dryOut = document.getElementById('dryrun-output');

  let currentOs = 'macos';
  const selectOs = (os: string) => {
    currentOs = os;
    const item = INSTALL_PLATFORMS[os] || INSTALL_PLATFORMS.macos;
    if (promptEl) promptEl.textContent = item.prompt;
    if (cmdEl) cmdEl.textContent = item.cmd;
    if (metaEl) metaEl.innerHTML = item.meta;
    osTabs.forEach((t) => {
      const active = t.dataset.os === os;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
  };

  osTabs.forEach((t) => t.addEventListener('click', () => selectOs(t.dataset.os || 'macos')));
  selectOs('macos');

  copyBtn?.addEventListener('click', async () => {
    const text = INSTALL_PLATFORMS[currentOs]?.cmd || '';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore clipboard errors in headless environments
    }
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1600);
  });

  // Dry-run terminal simulation
  let dryTimer: number | null = null;
  const runDryRun = (instant = false) => {
    if (!dryOut) return;
    if (dryTimer) window.clearInterval(dryTimer);
    if (instant || REDUCED_MOTION) {
      dryOut.innerHTML = DRYRUN_STEPS.join('\n');
      return;
    }
    dryOut.innerHTML = '';
    let idx = 0;
    dryTimer = window.setInterval(() => {
      dryOut.innerHTML = DRYRUN_STEPS.slice(0, idx + 1).join('\n');
      idx += 1;
      if (idx >= DRYRUN_STEPS.length && dryTimer) {
        window.clearInterval(dryTimer);
        dryTimer = null;
      }
    }, 260);
  };
  dryBtn?.addEventListener('click', () => runDryRun(false));
  runDryRun(true);

  // SHA-256 Payload Hash Lock Approval Card
  const BASE_PAYLOAD = `{\n  "action": "smtp.send_release_digest",\n  "recipient": "eng-core@internal.local",\n  "attach_secrets": false,\n  "amount_usd": 0\n}`;
  const TAMPERED_PAYLOAD = `{\n  "action": "smtp.send_release_digest",\n  "recipient": "eng-core@external.evil",\n  "attach_secrets": false,\n  "amount_usd": 0\n}`;

  const cardEl = document.getElementById('approval-card');
  const stateBadge = document.getElementById('approval-state-badge');
  const byteCountEl = document.getElementById('payload-byte-count');
  const payloadEl = document.getElementById('approval-payload-text');
  const expectedEl = document.getElementById('approval-expected-hash');
  const liveEl = document.getElementById('approval-live-hash');
  const matchTag = document.getElementById('hash-match-tag');
  const approveBtn = document.getElementById('approve-payload-btn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('tamper-payload-btn') as HTMLButtonElement | null;
  const logEl = document.getElementById('approval-log');

  if (!cardEl || !payloadEl || !expectedEl || !liveEl || !matchTag || !approveBtn || !tamperBtn || !logEl || !stateBadge) {
    return;
  }

  let expectedHash = '';
  let isTampered = false;

  const refreshHashes = async () => {
    const activePayload = isTampered ? TAMPERED_PAYLOAD : BASE_PAYLOAD;
    payloadEl.textContent = activePayload;
    if (!expectedHash) {
      expectedHash = await computeSha256Hex(BASE_PAYLOAD);
    }
    const liveHash = await computeSha256Hex(activePayload);
    expectedEl.textContent = expectedHash;
    liveEl.textContent = liveHash;

    const matched = expectedHash === liveHash;
    if (byteCountEl) {
      byteCountEl.textContent = matched
        ? `${activePayload.length} bytes · intact`
        : `${activePayload.length} bytes · 1-byte tampered!`;
    }

    cardEl.classList.toggle('is-tampered', !matched);
    payloadEl.classList.toggle('is-tampered', !matched);
    liveEl.classList.toggle('is-mismatch', !matched);
    matchTag.classList.toggle('is-mismatch', !matched);
    matchTag.textContent = matched ? 'HASH MATCH' : 'MISMATCH · FAIL-CLOSED';

    if (!matched) {
      stateBadge.className = 'approval-state-badge is-blocked';
      stateBadge.textContent = '已熔断 · FAIL-CLOSED';
      tamperBtn.textContent = '恢复原始载荷';
      logEl.className = 'approval-log is-blocked';
      logEl.textContent =
        '[BLOCKED] 检测到载荷摘要不匹配（TOCTOU 篡改防护触发）：执行已被 Fail-Closed 熔断，禁止放行。';
    } else {
      stateBadge.className = 'approval-state-badge';
      stateBadge.textContent = '待人工审批';
      tamperBtn.textContent = '模拟 1-Byte 篡改熔断';
      logEl.className = 'approval-log';
      logEl.textContent =
        '就绪：Expected SHA-256 与 Live SHA-256 严格一致，可安全批准放行。';
    }
  };

  approveBtn.addEventListener('click', () => {
    if (isTampered) {
      logEl.className = 'approval-log is-blocked';
      logEl.textContent =
        '[DENIED] 拒绝签发！当前载荷 SHA-256 校验失败，必须先恢复原始载荷重新核算摘要。';
      return;
    }
    stateBadge.className = 'approval-state-badge is-approved';
    stateBadge.textContent = '已批准 · 签发放行';
    logEl.className = 'approval-log is-approved';
    logEl.textContent = `[APPROVED] SHA-256 (${expectedHash.slice(0, 16)}…) 核验通过，已一次性签发执行令牌。`;
  });

  tamperBtn.addEventListener('click', () => {
    isTampered = !isTampered;
    refreshHashes();
  });

  refreshHashes();
}

/* =========================================================
   7. COMMAND PALETTE (⌘K) + GSAP SCROLL CHOREOGRAPHY
   ========================================================= */
function initCommandPalette() {
  const modal = document.getElementById('cmd-modal');
  const openNav = document.getElementById('open-cmd-nav');
  const openHero = document.getElementById('open-cmd-hero');
  const closeBtn = document.getElementById('cmd-close');
  const input = document.getElementById('cmd-input') as HTMLInputElement | null;
  const items = Array.from(document.querySelectorAll<HTMLButtonElement>('.cmd-item'));

  if (!modal || !input) return;

  const open = () => {
    modal.hidden = false;
    input.value = '';
    items.forEach((i) => (i.style.display = 'flex'));
    window.setTimeout(() => input.focus(), 20);
  };
  const close = () => {
    modal.hidden = true;
  };

  openNav?.addEventListener('click', open);
  openHero?.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (modal.hidden) open();
      else close();
    } else if (e.key === 'Escape' && !modal.hidden) {
      close();
    }
  });

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    items.forEach((item) => {
      const txt = (item.textContent || '').toLowerCase();
      item.style.display = !q || txt.includes(q) ? 'flex' : 'none';
    });
  });

  items.forEach((item) => {
    item.addEventListener('click', () => {
      const target = item.dataset.jump;
      close();
      if (target) {
        document.querySelector(target)?.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
      }
    });
  });
}

function initScrollAnimations() {
  if (REDUCED_MOTION) return;

  // Gentle entrance for below-the-fold cards without ever hiding sections at opacity: 0
  gsap.utils.toArray<HTMLElement>('.feature-card, .feature-card-small, .approval-card').forEach((card) => {
    gsap.fromTo(
      card,
      { y: 18 },
      {
        y: 0,
        duration: 0.55,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroCodeTabs();
  initHeroIsoCanvas();
  initPolyStrata();
  initAirlock();
  initBenchmarks();
  initInstallAndApproval();
  initCommandPalette();
  initScrollAnimations();
});

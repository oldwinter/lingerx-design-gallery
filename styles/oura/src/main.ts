import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------------------------------
 * 1. HERO SCULPTURAL RING & CONCENTRIC EARTH TELEMETRY CANVAS (Oura)
 * --------------------------------------------------------- */
function initOuraHeroCanvas(): void {
  const canvas = document.getElementById('oura-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let rafId = 0;

  function resize() {
    const rect = canvas!.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(280, rect.width);
    h = Math.max(260, rect.height);
    canvas!.width = Math.round(w * dpr);
    canvas!.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(now: number) {
    ctx!.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    const baseR = Math.min(w, h) * 0.34;
    const t = prefersReducedMotion ? 0 : now * 0.00075;

    // Subtle warm radial glow behind the sculptural ring (per Oura DESIGN.md)
    const glow = ctx!.createRadialGradient(cx, cy, baseR * 0.25, cx, cy, baseR * 1.45);
    glow.addColorStop(0, 'rgba(221, 170, 97, 0.26)');
    glow.addColorStop(0.55, 'rgba(206, 212, 184, 0.18)');
    glow.addColorStop(1, 'rgba(236, 236, 236, 0)');
    ctx!.fillStyle = glow;
    ctx!.fillRect(0, 0, w, h);

    // Outer calibrated compass ticks (warm stone)
    const tickR = baseR * 1.24;
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const major = i % 5 === 0;
      const r0 = tickR - (major ? 7 : 3);
      ctx!.strokeStyle = major ? 'rgba(74, 71, 65, 0.42)' : 'rgba(74, 71, 65, 0.18)';
      ctx!.lineWidth = major ? 1.4 : 1;
      ctx!.beginPath();
      ctx!.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx!.lineTo(cx + Math.cos(a) * tickR, cy + Math.sin(a) * tickR);
      ctx!.stroke();
    }

    // Three orbital earth-tone rings: Gold (VRAM), Olive (BasinKV), Clay (Memory Dreaming)
    const rings = [
      { r: baseR * 1.08, start: -Math.PI * 0.65 + t * 0.55, span: Math.PI * 1.38, color: '#af751b', width: 5.5 },
      { r: baseR * 0.89, start: Math.PI * 0.15 - t * 0.42, span: Math.PI * 1.24, color: '#5c6f5d', width: 4.5 },
      { r: baseR * 0.72, start: -Math.PI * 0.25 + t * 0.35, span: Math.PI * 1.05, color: '#6b443d', width: 3.8 },
    ];

    rings.forEach((rg) => {
      // Hairline base circle
      ctx!.strokeStyle = 'rgba(74, 71, 65, 0.12)';
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.arc(cx, cy, rg.r, 0, Math.PI * 2);
      ctx!.stroke();

      // Active arc
      ctx!.strokeStyle = rg.color;
      ctx!.lineWidth = rg.width;
      ctx!.lineCap = 'round';
      ctx!.beginPath();
      ctx!.arc(cx, cy, rg.r, rg.start, rg.start + rg.span);
      ctx!.stroke();

      // Orbital bead
      const endA = rg.start + rg.span;
      const bx = cx + Math.cos(endA) * rg.r;
      const by = cy + Math.sin(endA) * rg.r;
      ctx!.fillStyle = '#f7f1e8';
      ctx!.strokeStyle = rg.color;
      ctx!.lineWidth = 2;
      ctx!.beginPath();
      ctx!.arc(bx, by, 5, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.stroke();
    });

    // Sculptural Metallic Ring Core (chamfered brushed titanium/warm gold)
    const coreR = baseR * 0.52;
    const metalGrad = ctx!.createLinearGradient(cx - coreR, cy - coreR, cx + coreR, cy + coreR);
    metalGrad.addColorStop(0, '#ffffff');
    metalGrad.addColorStop(0.42, '#d8d2c7');
    metalGrad.addColorStop(0.75, '#7e786e');
    metalGrad.addColorStop(1, '#4a4741');

    ctx!.strokeStyle = metalGrad;
    ctx!.lineWidth = 14;
    ctx!.beginPath();
    ctx!.arc(cx, cy, coreR, 0, Math.PI * 2);
    ctx!.stroke();

    // Inner warm cream dial
    ctx!.fillStyle = '#f7f1e8';
    ctx!.beginPath();
    ctx!.arc(cx, cy, coreR - 7, 0, Math.PI * 2);
    ctx!.fill();

    // Center quiet readout
    ctx!.textAlign = 'center';
    ctx!.fillStyle = '#838280';
    ctx!.font = '700 10px "Hanken Grotesk", sans-serif';
    ctx!.fillText('LOCAL ENGINE', cx, cy - 12);

    ctx!.fillStyle = '#1c1b1a';
    ctx!.font = '300 26px "Newsreader", Georgia, serif';
    ctx!.fillText('v0.13.0', cx, cy + 12);

    ctx!.fillStyle = '#5c6f5d';
    ctx!.font = '500 11px "JetBrains Mono", monospace';
    ctx!.fillText('0 B EGRESS', cx, cy + 28);
    ctx!.textAlign = 'left';

    if (!prefersReducedMotion) rafId = requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener('resize', resize);
  if (prefersReducedMotion) draw(0);
  else rafId = requestAnimationFrame(draw);
  window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
}

/* ---------------------------------------------------------
 * 2. MODULE 1: POLYSTRATA + BASINKV EARTH-TONE STAGE (#polystrata)
 * --------------------------------------------------------- */
interface OuraPolyTier {
  id: string;
  tps: string;
  tpsBoost?: string;
  tpsNum: number;
  model: string;
  ctx: string;
  vram: string;
  ram: string;
  nvme: string;
  hot: number;
  warm: number;
  cold: number;
  kvRatio: number;
}

const OURA_POLY: Record<string, OuraPolyTier> = {
  gpu8: {
    id: 'gpu8',
    tps: '82–94 tok/s',
    tpsNum: 88,
    model: 'Qwen4-35B-A3B',
    ctx: '128K 稀疏卸载',
    vram: '消费级 8 GB 显存：7.6 GB 常驻热专家',
    ram: '32 GB 系统内存：温专家低延迟协同',
    nvme: '冷专家按需零阻塞调入 · KV 压缩 76%',
    hot: 0.63,
    warm: 0.27,
    cold: 0.1,
    kvRatio: 0.24,
  },
  gpu12: {
    id: 'gpu12',
    tps: '45.5 tok/s',
    tpsNum: 45.5,
    model: 'Qwen3.8-Flash-Next (125B)',
    ctx: '128K 稀疏卸载',
    vram: 'RTX 3060 12 GB：11.4 GB 常驻高频路由专家',
    ram: '64 GB 内存协同预取，保持流畅生成节奏',
    nvme: '零阻塞按需调入，长上下文 KV 显存节省 78%',
    hot: 0.46,
    warm: 0.39,
    cold: 0.15,
    kvRatio: 0.22,
  },
  gpu24: {
    id: 'gpu24',
    tps: '131–191 tok/s',
    tpsBoost: '399 tok/s (DFlash2)',
    tpsNum: 170,
    model: 'Qwen4-35B-A3B · RTX 4090 D',
    ctx: '256K 稀疏卸载',
    vram: 'RTX 4090 D 24 GB：22.1 GB 全热专家驻留',
    ram: '64 GB 内存：DFlash2 投机草稿高速缓冲',
    nvme: '256K BasinKV 稀疏压降 · 峰值 399 tok/s',
    hot: 0.78,
    warm: 0.17,
    cold: 0.05,
    kvRatio: 0.19,
  },
  m5: {
    id: 'm5',
    tps: '105 tok/s',
    tpsNum: 105,
    model: 'Apple M5 Ultra Unified',
    ctx: '256K 恒定长上下文',
    vram: 'Apple 统一高带宽内存，零 PCIe 拷贝延迟',
    ram: 'Metal 稀疏注意力内核静默调度',
    nvme: '冷层几乎零换入，256K 稳定 105 tok/s',
    hot: 0.85,
    warm: 0.13,
    cold: 0.02,
    kvRatio: 0.2,
  },
};

function initOuraPoly(): void {
  const canvas = document.getElementById('oura-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const tpsEl = document.getElementById('oura-poly-tps')!;
  const modelEl = document.getElementById('oura-poly-model')!;
  const ctxEl = document.getElementById('oura-poly-ctx')!;
  const vramEl = document.getElementById('oura-poly-vram')!;
  const ramEl = document.getElementById('oura-poly-ram')!;
  const nvmeEl = document.getElementById('oura-poly-nvme')!;
  const dflashBtn = document.getElementById('oura-dflash-btn') as HTMLButtonElement;
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-poly]'));

  let active = OURA_POLY.gpu12;
  let boost = false;
  let w = 0;
  let h = 0;
  let rafId = 0;

  const beads = Array.from({ length: 18 }, (_, i) => ({
    lane: i % 3,
    p: Math.random(),
    v: 0.004 + (i % 4) * 0.0015,
  }));

  function syncUI() {
    const boosted = active.id === 'gpu24' && boost;
    tpsEl.textContent = boosted && active.tpsBoost ? active.tpsBoost : active.tps;
    modelEl.textContent = active.model;
    ctxEl.textContent = active.ctx;
    vramEl.textContent = active.vram;
    ramEl.textContent = active.ram;
    nvmeEl.textContent = active.nvme;

    dflashBtn.hidden = active.id !== 'gpu24';
    dflashBtn.classList.toggle('is-boost', boost);
    dflashBtn.setAttribute('aria-pressed', String(boost));
    dflashBtn.textContent = boost ? 'DFlash2 投机解码：已开启 (399 tok/s)' : '开启 DFlash2 投机解码 (399 tok/s)';

    tabs.forEach((b) => {
      const on = b.dataset.poly === active.id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
  }

  tabs.forEach((b) => {
    b.addEventListener('click', () => {
      const id = b.dataset.poly || 'gpu12';
      active = OURA_POLY[id] || OURA_POLY.gpu12;
      if (id !== 'gpu24') boost = false;
      syncUI();
    });
  });

  dflashBtn.addEventListener('click', () => {
    boost = !boost;
    syncUI();
  });

  function resize() {
    const rect = canvas!.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(300, rect.width);
    h = Math.max(220, rect.height);
    canvas!.width = Math.round(w * dpr);
    canvas!.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function render(now: number) {
    ctx!.clearRect(0, 0, w, h);
    const pad = 24;
    const splitX = w > 640 ? w * 0.54 : w - pad;

    // Left: Warm Earth-Tone Routing Tracks (Gold / Olive / Clay)
    ctx!.fillStyle = '#838280';
    ctx!.font = '700 11px "Hanken Grotesk", sans-serif';
    ctx!.fillText('POLYSTRATA HARMONIC ROUTING', pad, 26);

    const tracks = [
      { label: 'HOT · GPU VRAM', ratio: active.hot, y: 70, fill: '#af751b', soft: '#f3e6cf' },
      { label: 'WARM · SYSTEM RAM', ratio: active.warm, y: 138, fill: '#5c6f5d', soft: '#e8ece2' },
      { label: 'COLD · NVMe 0-BLOCK', ratio: active.cold, y: 206, fill: '#6b443d', soft: '#efe4e1' },
    ];

    const speed = active.id === 'gpu24' && boost ? 2.4 : active.tpsNum / 58;
    const barW = Math.max(120, splitX - pad - 24);

    tracks.forEach((tr) => {
      ctx!.fillStyle = '#4a4741';
      ctx!.font = '500 12px "JetBrains Mono", monospace';
      ctx!.fillText(tr.label, pad, tr.y - 12);
      ctx!.fillStyle = '#838280';
      ctx!.fillText(`${Math.round(tr.ratio * 100)}%`, pad + barW - 34, tr.y - 12);

      // Capsule track
      ctx!.fillStyle = tr.soft;
      ctx!.beginPath();
      ctx!.roundRect(pad, tr.y, barW, 14, 999);
      ctx!.fill();

      // Earth-tone active capsule
      ctx!.fillStyle = tr.fill;
      ctx!.beginPath();
      ctx!.roundRect(pad, tr.y, Math.max(16, barW * tr.ratio), 14, 999);
      ctx!.fill();
    });

    for (const bd of beads) {
      if (!prefersReducedMotion) bd.p = (bd.p + bd.v * speed) % 1;
      const tr = tracks[bd.lane];
      const px = pad + barW * bd.p;
      ctx!.fillStyle = '#f7f1e8';
      ctx!.beginPath();
      ctx!.arc(px, tr.y + 7, 3.6, 0, Math.PI * 2);
      ctx!.fill();
    }

    // Right: BasinKV Warm Olive/Gold Curve
    if (w > 640) {
      const gx = splitX + 12;
      const gw = w - gx - pad;
      const gy = 54;
      const gh = h - 92;

      ctx!.strokeStyle = '#e1dcd3';
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.moveTo(splitX - 6, 18);
      ctx!.lineTo(splitX - 6, h - 18);
      ctx!.stroke();

      ctx!.fillStyle = '#838280';
      ctx!.font = '700 11px "Hanken Grotesk", sans-serif';
      ctx!.fillText('BASINKV SPARSE CONTEXT CURVE', gx, 26);

      ctx!.strokeStyle = '#cccac7';
      ctx!.beginPath();
      ctx!.moveTo(gx, gy);
      ctx!.lineTo(gx, gy + gh);
      ctx!.lineTo(gx + gw, gy + gh);
      ctx!.stroke();

      // Dense baseline
      ctx!.save();
      ctx!.setLineDash([4, 4]);
      ctx!.strokeStyle = '#a8a5a0';
      ctx!.lineWidth = 1.5;
      ctx!.beginPath();
      ctx!.moveTo(gx, gy + gh - 8);
      ctx!.lineTo(gx + gw, gy + 12);
      ctx!.stroke();
      ctx!.restore();

      // BasinKV curve in Warm Gold (#af751b)
      ctx!.strokeStyle = '#af751b';
      ctx!.lineWidth = 2.8;
      ctx!.beginPath();
      const wave = prefersReducedMotion ? 0 : Math.sin(now * 0.0025) * 2.5;
      for (let i = 0; i <= 28; i++) {
        const u = i / 28;
        const x = gx + gw * u;
        const y = gy + gh - 12 - Math.pow(u, 0.56) * gh * active.kvRatio * 2.2 + wave * u;
        if (i === 0) ctx!.moveTo(x, y);
        else ctx!.lineTo(x, y);
      }
      ctx!.stroke();

      ctx!.font = '500 11px "JetBrains Mono", monospace';
      ctx!.fillStyle = '#838280';
      ctx!.fillText('Dense KV (OOM)', gx + gw - 102, gy + 12);
      ctx!.fillStyle = '#af751b';
      ctx!.fillText('BasinKV Sparse', gx + gw - 100, gy + gh - gh * active.kvRatio * 2.2 - 18);
      ctx!.fillStyle = '#838280';
      ctx!.fillText('0K', gx, gy + gh + 18);
      ctx!.fillText(active.ctx.includes('256K') ? '256K' : '128K', gx + gw - 32, gy + gh + 18);
    }

    if (!prefersReducedMotion) rafId = requestAnimationFrame(render);
  }

  syncUI();
  resize();
  window.addEventListener('resize', resize);
  if (prefersReducedMotion) render(0);
  else rafId = requestAnimationFrame(render);
  window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
}

/* ---------------------------------------------------------
 * 3. MODULE 2: PRIVACY AIRLOCK + AIR-GAP 0 B (#airlock)
 * --------------------------------------------------------- */
const OURA_SCENES: Record<string, { raw: string; masked: string; restored: string; egress: string }> = {
  apikey: {
    raw: '使用生产令牌 <span class="tok-earth-raw">sk-live-9f8a2c7b1e44d09a</span> 验证部署网关签名并生成报告。',
    masked: '使用生产令牌 <span class="tok-earth-mask">«AIRLOCK_KEY_01»</span> 验证部署网关签名并生成报告。',
    restored: '已校验 <span class="tok-earth-raw">sk-live-9f8a2c7b1e44d09a</span> 鉴权头，SSE 毫秒级原位还原完成。',
    egress: '412 B',
  },
  ip: {
    raw: '分析核心内网数据库 <span class="tok-earth-raw">10.24.8.19</span>:5432 夜间备份窗口延迟并输出优化建议。',
    masked: '分析核心内网数据库 <span class="tok-earth-mask">«AIRLOCK_IP_01»</span>:5432 夜间备份窗口延迟并输出优化建议。',
    restored: '针对 <span class="tok-earth-raw">10.24.8.19</span> 的 WAL 参数调优方案已还原至本机终端。',
    egress: '368 B',
  },
  codename: {
    raw: '为机密项目 <span class="tok-earth-raw">PROJECT-HELIOS-Q4</span> 起草核心技术尽调纪要并归档至 Memory Wiki。',
    masked: '为机密项目 <span class="tok-earth-mask">«AIRLOCK_PROJ_01»</span> 起草核心技术尽调纪要并归档至 Memory Wiki。',
    restored: '<span class="tok-earth-raw">PROJECT-HELIOS-Q4</span> 纪要已写入本机纯文本 Markdown 知识图谱。',
    egress: '486 B',
  },
};

function initOuraAirlock(): void {
  const band = document.getElementById('airlock')!;
  const egressNum = document.getElementById('oura-egress-num')!;
  const rawSlip = document.getElementById('oura-raw-slip')!;
  const maskedSlip = document.getElementById('oura-masked-slip')!;
  const restoredSlip = document.getElementById('oura-restored-slip')!;
  const midEyebrow = document.getElementById('oura-mid-eyebrow')!;
  const midTitle = document.getElementById('oura-mid-title')!;
  const midCap = document.getElementById('oura-mid-cap')!;
  const outTitle = document.getElementById('oura-out-title')!;
  const outCap = document.getElementById('oura-out-cap')!;
  const auditStatus = document.getElementById('oura-audit-status')!;
  const toggleBtn = document.getElementById('oura-airgap-btn') as HTMLButtonElement;
  const sceneBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-airlock]'));
  const auditCodes = Array.from(document.querySelectorAll<HTMLElement>('#oura-audit-grid code'));

  let sceneKey = 'apikey';
  let locked = false;

  const render = () => {
    const s = OURA_SCENES[sceneKey] || OURA_SCENES.apikey;
    rawSlip.innerHTML = s.raw;
    band.classList.toggle('is-airgap-forest', locked);
    toggleBtn.classList.toggle('is-locked', locked);
    toggleBtn.setAttribute('aria-pressed', String(locked));

    if (locked) {
      egressNum.textContent = '0 B';
      toggleBtn.textContent = 'Air-Gap 0 B 已锁定（点击解除）';
      midEyebrow.textContent = '02 · 公网通道已熔断';
      midTitle.textContent = '四进程纯本地离线';
      midCap.textContent = '所有公网出站连接硬阻断归零 0 B，完全由本地 PolyStrata 承接。';
      maskedSlip.innerHTML = '<span class="tok-earth-mask">[AIR-GAP 0 B ACTIVE]</span> 公网出站已切断，数据 100% 闭环于本机硬件。';
      outTitle.textContent = '纯本地直出结果';
      outCap.textContent = '0 B 公网流量 · 静默运行于本机内存。';
      restoredSlip.innerHTML = s.restored.replace('SSE 毫秒级原位还原完成', '纯本地推理完成，0 B 公网出站');
      auditStatus.textContent = '当前：Air-Gap 0 B 纯本地硬锁已启用 · 所有公网出站硬阻断';
      auditCodes.forEach((c) => (c.textContent = c.dataset.locked || '0 B'));
    } else {
      egressNum.textContent = s.egress;
      toggleBtn.textContent = '开启 Air-Gap 0 B 纯本地硬锁';
      midEyebrow.textContent = '02 · 脱敏出站载荷';
      midTitle.textContent = '云端仅见占位符';
      midCap.textContent = '所有密钥、内网 IP 与项目代号均替换为一次性占位符。';
      maskedSlip.innerHTML = s.masked;
      outTitle.textContent = '0.4 ms 原位还原';
      outCap.textContent = '流式返回瞬间在本地内存原位还原，工作流无感衔接。';
      restoredSlip.innerHTML = s.restored;
      auditStatus.textContent = '当前：双向脱敏代理模式 · Fill-Not-Reveal 凭据金库已启用';
      auditCodes.forEach((c) => (c.textContent = c.dataset.base || '0 B'));
    }

    sceneBtns.forEach((b) => {
      const on = b.dataset.airlock === sceneKey;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
  };

  sceneBtns.forEach((b) =>
    b.addEventListener('click', () => {
      sceneKey = b.dataset.airlock || 'apikey';
      render();
    })
  );
  toggleBtn.addEventListener('click', () => {
    locked = !locked;
    render();
  });
  render();
}

/* ---------------------------------------------------------
 * 4. MODULE 3: HARDWARE BENCHMARKS + LOCOMO 95% (#benchmarks)
 * --------------------------------------------------------- */
const OURA_HW = [
  { vendor: 'mac', tag: 'APPLE MAC', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: '41 tok/s', simplex: '31.5', parity: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', tag: 'APPLE MAC', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: '29.9 tok/s', simplex: '53.4', parity: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', tag: 'APPLE MAC', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: '30 tok/s', simplex: '54.2', parity: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tag: 'NVIDIA', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: '50 tok/s', simplex: '53.9', parity: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tag: 'NVIDIA', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: '68 tok/s', simplex: '53.9', parity: '≈ Claude Sonnet 4.6' },
  {
    vendor: 'nvidia',
    tag: 'NVIDIA · 旗舰实测',
    tier: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    tps: '128.5 tok/s',
    simplex: '58.8',
    parity: '≈ Claude Opus 4.6',
    gold: true,
  },
];

const OURA_LOCOMO = [
  { label: 'LingerX Memory Wiki', pct: 95.0, text: '95.0%', top: true },
  { label: 'Zep', pct: 94.7, text: '94.7%' },
  { label: 'Mem0', pct: 92.5, text: '92.5%' },
  { label: 'Hindsight', pct: 92.0, text: '92.0%' },
  { label: 'GPT-4o-mini', pct: 72.9, text: '72.9%' },
  { label: 'OpenAI Memory', pct: 52.9, text: '52.9%' },
];

const OURA_LINGER = [
  { label: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', pct: 55.6, text: '55.6% (20/36)', top: true },
  { label: 'GPT-5.6-Sol', pct: 41.7, text: '41.7%' },
  { label: 'GPT-5.6-Luna', pct: 22.2, text: '22.2%' },
];

function initOuraBenchmarks(): void {
  const container = document.getElementById('oura-hw-cards')!;
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-hw]'));

  const renderCards = (filter: string) => {
    const items = filter === 'all' ? OURA_HW : OURA_HW.filter((i) => i.vendor === filter);
    container.innerHTML = items
      .map(
        (h) => `
      <article class="news-card ${h.gold ? 'is-gold-highlight' : ''}">
        <div class="hw-card-head">
          <span class="eyebrow-label">${h.tag}</span>
          <span class="caption-text">SimplexAI ${h.simplex}</span>
        </div>
        <h3 class="card-title-sans">${h.tier}</h3>
        <div class="hw-speed-serif">${h.tps}</div>
        <div class="hw-model-chip">${h.model}</div>
        <div class="hw-foot-row">
          <span>${h.parity}</span>
          <span>¥0.00 / 1M</span>
        </div>
      </article>`
      )
      .join('');

    filterBtns.forEach((b) => {
      const on = b.dataset.hw === filter;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
  };

  filterBtns.forEach((b) => b.addEventListener('click', () => renderCards(b.dataset.hw || 'all')));
  renderCards('all');

  const mountBars = (id: string, rows: typeof OURA_LOCOMO) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = rows
      .map(
        (r) => `
      <div class="earth-bar-row ${r.top ? 'is-top' : ''}">
        <div class="earth-bar-meta">
          <span>${r.label}</span>
          <code>${r.text}</code>
        </div>
        <div class="earth-bar-track">
          <div class="earth-bar-fill" style="width:${r.pct}%"></div>
        </div>
      </div>`
      )
      .join('');
  };

  mountBars('oura-locomo-bars', OURA_LOCOMO);
  mountBars('oura-linger-bars', OURA_LINGER);
}

/* ---------------------------------------------------------
 * 5. JOURNAL CIRCULAR "+" EXPANDERS
 * --------------------------------------------------------- */
function initJournalCards(): void {
  document.querySelectorAll<HTMLElement>('[data-journal-card]').forEach((card) => {
    const btn = card.querySelector<HTMLButtonElement>('.btn-icon-circular');
    const extra = card.querySelector<HTMLElement>('.journal-extra');
    if (!btn || !extra) return;
    btn.addEventListener('click', () => {
      const open = !extra.hidden;
      extra.hidden = open;
      btn.textContent = open ? '+' : '−';
      btn.setAttribute('aria-expanded', String(!open));
    });
  });
}

/* ---------------------------------------------------------
 * 6. MODULE 4: INSTALL + DRY_RUN ED25519 + SHA-256 APPROVAL (#install)
 * --------------------------------------------------------- */
const OURA_PLATS: Record<string, { cmd: string; cap: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    cap: '原生包：macOS Apple Silicon (.dmg) · 支持 LINGERX_DRY_RUN=1 零副作用预检 · 免 sudo · 保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    cap: '原生包：Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，无需 WSL · 免 UAC',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    cap: '原生包：Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 校验 · 支持 LINGERX_DRY_RUN=1',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/#mobile  # Android .apk · iOS TestFlight',
    cap: '移动端：Android (.apk) + iOS TestFlight · 局域网端到端加密同步本机 Memory Wiki',
  },
};

async function digestSha256(str: string): Promise<string> {
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let a = 0x6a09e667;
  let b = 0xbb67ae85;
  for (let i = 0; i < str.length; i++) {
    a = Math.imul(a ^ str.charCodeAt(i), 2654435761);
    b = Math.imul(b ^ str.charCodeAt(i), 1597334677);
  }
  return (((a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0')).repeat(4)).slice(0, 64);
}

function initOuraInstall(): void {
  const cmdEl = document.getElementById('oura-install-cmd')!;
  const capEl = document.getElementById('oura-plat-cap')!;
  const copyBtn = document.getElementById('oura-copy-btn') as HTMLButtonElement;
  const platBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-plat]'));

  const setPlat = (k: string) => {
    const p = OURA_PLATS[k] || OURA_PLATS.macos;
    cmdEl.textContent = p.cmd;
    capEl.textContent = p.cap;
    platBtns.forEach((b) => {
      const on = b.dataset.plat === k;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
  };
  platBtns.forEach((b) => b.addEventListener('click', () => setPlat(b.dataset.plat || 'macos')));
  setPlat('macos');

  copyBtn.addEventListener('click', () => {
    const done = () => {
      copyBtn.textContent = '已复制';
      setTimeout(() => (copyBtn.textContent = '复制命令'), 1600);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(cmdEl.textContent || '').then(done).catch(done);
    } else {
      done();
    }
  });

  // LINGERX_DRY_RUN=1 Ed25519 Fail-Closed Verifier
  const logEl = document.getElementById('oura-dryrun-log')!;
  const dryBtn = document.getElementById('oura-dryrun-btn') as HTMLButtonElement;
  const lines = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[dry-run] 零副作用预检已启动：不修改系统文件、免 sudo / 免 UAC',
    '[edge]    Cloudflare Worker 拉取 v0.13.0 Ed25519 签名清单',
    '[ed25519] 校验固定公钥指纹 a567f3d300e29dcf...fb151f2c',
    '[ed25519] 签名验真通过 (Fail-Closed PASS)',
    '[sha256]  安装包摘要一致 · 既有 ~/.lingerx 目录将完整保留',
    '[ready]   预检完成，移除 LINGERX_DRY_RUN=1 即可正式安装。',
  ];

  let timer: number | null = null;
  const playDry = (instant = false) => {
    if (timer !== null) window.clearInterval(timer);
    if (instant || prefersReducedMotion) {
      logEl.textContent = lines.join('\n');
      return;
    }
    let idx = 1;
    logEl.textContent = lines[0];
    timer = window.setInterval(() => {
      idx++;
      logEl.textContent = lines.slice(0, idx).join('\n');
      if (idx >= lines.length && timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    }, 220);
  };
  dryBtn.addEventListener('click', () => playDry(false));
  playDry(true);

  // SHA-256 Payload Hash Lock Approval Card
  const basePayload = JSON.stringify(
    {
      action: 'wiki.publish_signed_digest',
      version: 'v0.13.0',
      runner: 'another-me/dreaming',
      egress_policy: 'airlock-verified',
      tamper_flag: 0,
    },
    null,
    2
  );
  const tamperedPayload = basePayload.replace('"tamper_flag": 0', '"tamper_flag": 1');

  const card = document.getElementById('oura-approval-card')!;
  const badge = document.getElementById('oura-approval-badge')!;
  const pre = document.getElementById('oura-payload-pre')!;
  const expEl = document.getElementById('oura-hash-expected')!;
  const actEl = document.getElementById('oura-hash-actual')!;
  const noteEl = document.getElementById('oura-approval-note')!;
  const approveBtn = document.getElementById('oura-approve-btn') as HTMLButtonElement;
  const tamperBtn = document.getElementById('oura-tamper-btn') as HTMLButtonElement;
  const resetBtn = document.getElementById('oura-reset-btn') as HTMLButtonElement;

  let expectedHash = '';
  let current = basePayload;
  let state: 'pending' | 'approved' | 'tampered' = 'pending';

  const sync = async () => {
    if (!expectedHash) expectedHash = await digestSha256(basePayload);
    const actual = await digestSha256(current);
    pre.textContent = current;
    expEl.textContent = expectedHash;
    actEl.textContent = actual;

    const mismatch = actual !== expectedHash;
    actEl.classList.toggle('is-mismatch', mismatch);
    card.classList.toggle('is-tampered', mismatch);

    if (mismatch) {
      state = 'tampered';
      badge.textContent = '1-byte 篡改 · 已熔断';
      badge.className = 'approval-pill-status is-tampered';
      noteEl.textContent = '检测到 1-byte 载荷篡改（0 → 1），SHA-256 摘要失配！外发操作已被红框熔断拦截。';
      approveBtn.disabled = true;
      tamperBtn.hidden = true;
      resetBtn.hidden = false;
    } else if (state === 'approved') {
      badge.textContent = 'SHA-256 核验通过 · 已放行';
      badge.className = 'approval-pill-status is-approved';
      noteEl.textContent = '实机重算 SHA-256 与锁定摘要完全一致，载荷已安全放行并写入本机审计日志。';
      approveBtn.disabled = false;
      tamperBtn.hidden = false;
      resetBtn.hidden = true;
    } else {
      badge.textContent = '待审批';
      badge.className = 'approval-pill-status';
      noteEl.textContent = '批准前内核锁定载荷 SHA-256；若执行瞬间发生哪怕 1 字节篡改，立即以红框熔断阻拦。';
      approveBtn.disabled = false;
      tamperBtn.hidden = false;
      resetBtn.hidden = true;
    }
  };

  approveBtn.addEventListener('click', () => {
    if (current !== basePayload) return;
    state = 'approved';
    void sync();
  });
  tamperBtn.addEventListener('click', () => {
    current = tamperedPayload;
    state = 'tampered';
    void sync();
  });
  resetBtn.addEventListener('click', () => {
    current = basePayload;
    state = 'pending';
    void sync();
  });

  void sync();
}

/* ---------------------------------------------------------
 * 7. GSAP + SCROLLTRIGGER MOTION (0-second hero visible, no opacity:0 traps)
 * --------------------------------------------------------- */
function initOuraMotion(): void {
  if (prefersReducedMotion) return;

  gsap.from('.stat-badge', {
    y: 12,
    duration: 0.55,
    stagger: 0.08,
    ease: 'power2.out',
    clearProps: 'transform',
  });

  gsap.utils.toArray<HTMLElement>('.section-center-head, .clay-head, .ink-section-head').forEach((el) => {
    gsap.from(el, {
      y: 20,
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
}

document.addEventListener('DOMContentLoaded', () => {
  initOuraHeroCanvas();
  initOuraPoly();
  initOuraAirlock();
  initOuraBenchmarks();
  initJournalCards();
  initOuraInstall();
  initOuraMotion();
});

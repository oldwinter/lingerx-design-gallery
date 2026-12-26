import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------------------------------
 * 1. HERO COMPOSITED ARCHITECTURE TOPOLOGY CANVAS (SAP Navy/Sky/White)
 * --------------------------------------------------------- */
function initSapHeroCanvas(): void {
  const canvas = document.getElementById('sap-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let rafId = 0;

  const nodes = [
    { x: 0.22, y: 0.52, label: 'GPU VRAM', sub: 'Hot Experts' },
    { x: 0.5, y: 0.28, label: 'BasinKV', sub: '256K Sparse' },
    { x: 0.5, y: 0.55, label: 'Herdr-Core', sub: 'L1/L2 Kernel' },
    { x: 0.5, y: 0.8, label: 'Memory Wiki', sub: '95.0% LoCoMo' },
    { x: 0.78, y: 0.44, label: 'Airlock', sub: '0 B Air-Gap' },
  ];

  const links: Array<[number, number]> = [
    [0, 1],
    [0, 2],
    [0, 3],
    [1, 4],
    [2, 4],
    [3, 2],
  ];

  const packets = links.map((_, i) => ({
    linkIdx: i,
    t: (i * 0.19) % 1,
    speed: 0.0045 + (i % 3) * 0.0018,
  }));

  function resize() {
    const rect = canvas!.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(300, rect.width);
    height = Math.max(240, rect.height);
    canvas!.width = Math.round(width * dpr);
    canvas!.height = Math.round(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(now: number) {
    ctx!.clearRect(0, 0, width, height);

    // Subtle enterprise blueprint grid
    ctx!.strokeStyle = 'rgba(107, 192, 255, 0.1)';
    ctx!.lineWidth = 1;
    const step = 36;
    for (let x = 0; x < width; x += step) {
      ctx!.beginPath();
      ctx!.moveTo(x, 0);
      ctx!.lineTo(x, height);
      ctx!.stroke();
    }
    for (let y = 0; y < height; y += step) {
      ctx!.beginPath();
      ctx!.moveTo(0, y);
      ctx!.lineTo(width, y);
      ctx!.stroke();
    }

    // SAP signature dotted connector lines between nodes
    ctx!.save();
    ctx!.setLineDash([4, 5]);
    ctx!.strokeStyle = 'rgba(107, 192, 255, 0.55)';
    ctx!.lineWidth = 1.4;
    for (const [aIdx, bIdx] of links) {
      const a = nodes[aIdx];
      const b = nodes[bIdx];
      ctx!.beginPath();
      ctx!.moveTo(a.x * width, a.y * height);
      ctx!.lineTo(b.x * width, b.y * height);
      ctx!.stroke();
    }
    ctx!.restore();

    // Flowing packets
    for (const p of packets) {
      if (!prefersReducedMotion) {
        p.t = (p.t + p.speed) % 1;
      }
      const [aIdx, bIdx] = links[p.linkIdx];
      const a = nodes[aIdx];
      const b = nodes[bIdx];
      const px = (a.x + (b.x - a.x) * p.t) * width;
      const py = (a.y + (b.y - a.y) * p.t) * height;

      ctx!.fillStyle = '#6bc0ff';
      ctx!.beginPath();
      ctx!.arc(px, py, 4, 0, Math.PI * 2);
      ctx!.fill();
    }

    // Nodes (8px rounded enterprise badges)
    const pulse = prefersReducedMotion ? 0 : Math.sin(now * 0.0025) * 2;
    nodes.forEach((n, idx) => {
      const cx = n.x * width;
      const cy = n.y * height;
      const bw = 108;
      const bh = 42;
      const bx = cx - bw / 2;
      const by = cy - bh / 2;

      ctx!.fillStyle = idx === 2 ? '#0057d2' : 'rgba(2, 40, 121, 0.92)';
      ctx!.strokeStyle = idx === 2 ? '#6bc0ff' : 'rgba(255, 255, 255, 0.45)';
      ctx!.lineWidth = idx === 2 ? 1.8 : 1;

      ctx!.beginPath();
      ctx!.roundRect(bx, by, bw, bh, 8);
      ctx!.fill();
      ctx!.stroke();

      ctx!.fillStyle = '#ffffff';
      ctx!.font = '600 12px "Source Sans 3", system-ui, sans-serif';
      ctx!.textAlign = 'center';
      ctx!.fillText(n.label, cx, cy - 2);

      ctx!.fillStyle = '#6bc0ff';
      ctx!.font = '400 10px "JetBrains Mono", monospace';
      ctx!.fillText(n.sub, cx, cy + 13);

      if (idx === 2) {
        ctx!.strokeStyle = 'rgba(107, 192, 255, 0.25)';
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.roundRect(bx - 5 - pulse, by - 5 - pulse, bw + 10 + pulse * 2, bh + 10 + pulse * 2, 10);
        ctx!.stroke();
      }
    });
    ctx!.textAlign = 'left';

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(draw);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  if (prefersReducedMotion) draw(0);
  else rafId = requestAnimationFrame(draw);
  window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
}

/* ---------------------------------------------------------
 * 2. PRODUCT TAB RAIL ACTIVE SYNC
 * --------------------------------------------------------- */
function initProductTabRail(): void {
  const tabs = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-rail-tab]'));
  const ids = ['top', 'polystrata', 'airlock', 'benchmarks', 'install'];

  const setActive = (id: string) => {
    tabs.forEach((t) => t.classList.toggle('is-active', t.dataset.railTab === id));
  };

  ids.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 40%',
      end: 'bottom 40%',
      onEnter: () => setActive(id),
      onEnterBack: () => setActive(id),
    });
  });
}

/* ---------------------------------------------------------
 * 3. MODULE 1: POLYSTRATA MoE + BASINKV ROUTER (#polystrata)
 * --------------------------------------------------------- */
interface SapPolyTier {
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

const SAP_POLY_TIERS: Record<string, SapPolyTier> = {
  gpu8: {
    id: 'gpu8',
    tps: '82–94 tok/s',
    tpsNum: 88,
    model: 'Qwen4-35B-A3B',
    ctx: '128K 稀疏卸载',
    vram: '消费级 8 GB 显存：7.6 GB 热专家常驻，4 路并行路由',
    ram: '32 GB 系统内存：温专家零阻塞异步预取',
    nvme: '冷专家按需调入，BasinKV 稀疏压缩 76%',
    hot: 0.64,
    warm: 0.26,
    cold: 0.1,
    kvRatio: 0.24,
  },
  gpu12: {
    id: 'gpu12',
    tps: '45.5 tok/s',
    tpsNum: 45.5,
    model: 'Qwen3.8-Flash-Next (125B)',
    ctx: '128K 稀疏卸载',
    vram: 'RTX 3060 12 GB：11.4 GB 热专家与路由门控常驻显存',
    ram: '64 GB 系统内存：异步预取温专家，PCIe 带宽零停顿',
    nvme: '冷专家零阻塞按需调入，稀疏 KV 缓存压缩率 78%',
    hot: 0.45,
    warm: 0.4,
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
    vram: 'RTX 4090 D 24 GB：22.1 GB 全热专家高速驻留',
    ram: '64 GB 内存：DFlash2 投机草稿同步校验队列',
    nvme: '256K BasinKV 稀疏压降，峰值飙升 399 tok/s',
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
    vram: 'Apple 统一高带宽内存：零 PCIe 拷贝延迟',
    ram: 'Metal BasinKV 稀疏注意力内核原生调度',
    nvme: '冷专家几乎零换入，256K 恒定 105 tok/s 输出',
    hot: 0.85,
    warm: 0.13,
    cold: 0.02,
    kvRatio: 0.2,
  },
};

function initSapPolyStrata(): void {
  const canvas = document.getElementById('sap-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const tpsEl = document.getElementById('sap-poly-tps')!;
  const modelEl = document.getElementById('sap-poly-model')!;
  const ctxEl = document.getElementById('sap-poly-ctx')!;
  const vramEl = document.getElementById('sap-poly-vram')!;
  const ramEl = document.getElementById('sap-poly-ram')!;
  const nvmeEl = document.getElementById('sap-poly-nvme')!;
  const dflashBtn = document.getElementById('sap-dflash-btn') as HTMLButtonElement;
  const tierBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]'));

  let active = SAP_POLY_TIERS.gpu12;
  let dflashOn = false;
  let width = 0;
  let height = 0;
  let rafId = 0;

  const tokens = Array.from({ length: 24 }, (_, i) => ({
    lane: i % 3,
    p: Math.random(),
    v: 0.0045 + (i % 4) * 0.0018,
  }));

  function syncUI() {
    const boost = active.id === 'gpu24' && dflashOn;
    tpsEl.textContent = boost && active.tpsBoost ? active.tpsBoost : active.tps;
    modelEl.textContent = active.model;
    ctxEl.textContent = active.ctx;
    vramEl.textContent = active.vram;
    ramEl.textContent = active.ram;
    nvmeEl.textContent = active.nvme;

    dflashBtn.hidden = active.id !== 'gpu24';
    dflashBtn.setAttribute('aria-pressed', String(dflashOn));
    dflashBtn.textContent = dflashOn ? 'DFlash2 投机解码：已开启 (399 tok/s)' : '启用 DFlash2 投机解码 (399 tok/s)';
    dflashBtn.classList.toggle('btn-primary', dflashOn);
    dflashBtn.classList.toggle('btn-outline', !dflashOn);

    tierBtns.forEach((b) => {
      const on = b.dataset.polyTier === active.id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
  }

  tierBtns.forEach((b) => {
    b.addEventListener('click', () => {
      const id = b.dataset.polyTier || 'gpu12';
      active = SAP_POLY_TIERS[id] || SAP_POLY_TIERS.gpu12;
      if (id !== 'gpu24') dflashOn = false;
      syncUI();
    });
  });

  dflashBtn.addEventListener('click', () => {
    dflashOn = !dflashOn;
    syncUI();
  });

  function resize() {
    const rect = canvas!.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(300, rect.width);
    height = Math.max(220, rect.height);
    canvas!.width = Math.round(width * dpr);
    canvas!.height = Math.round(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function render(now: number) {
    ctx!.clearRect(0, 0, width, height);
    const pad = 22;
    const splitX = width > 640 ? width * 0.56 : width - pad;

    ctx!.font = '600 12px "Source Sans 3", system-ui, sans-serif';
    ctx!.fillStyle = '#475e75';
    ctx!.fillText('POLYSTRATA 分层专家管线 (VRAM / RAM / NVMe)', pad, 26);

    const rows = [
      { label: 'HOT · GPU VRAM', ratio: active.hot, y: 68, color: '#0057d2' },
      { label: 'WARM · SYSTEM RAM', ratio: active.warm, y: 136, color: '#022879' },
      { label: 'COLD · NVMe 0-BLOCK', ratio: active.cold, y: 204, color: '#6bc0ff' },
    ];

    const speedFactor = active.id === 'gpu24' && dflashOn ? 2.5 : active.tpsNum / 60;
    const barW = Math.max(120, splitX - pad - 24);

    rows.forEach((r) => {
      ctx!.fillStyle = '#223548';
      ctx!.font = '500 12px "JetBrains Mono", monospace';
      ctx!.fillText(r.label, pad, r.y - 12);
      ctx!.fillStyle = '#475e75';
      ctx!.fillText(`${Math.round(r.ratio * 100)}%`, pad + barW - 34, r.y - 12);

      // Background bar (4px radius)
      ctx!.fillStyle = '#e4edf6';
      ctx!.beginPath();
      ctx!.roundRect(pad, r.y, barW, 14, 4);
      ctx!.fill();

      // Active ratio fill
      ctx!.fillStyle = r.color;
      ctx!.beginPath();
      ctx!.roundRect(pad, r.y, Math.max(14, barW * r.ratio), 14, 4);
      ctx!.fill();
    });

    // Animated square enterprise packets along tracks
    for (const tk of tokens) {
      if (!prefersReducedMotion) tk.p = (tk.p + tk.v * speedFactor) % 1;
      const r = rows[tk.lane];
      const px = pad + barW * tk.p;
      ctx!.fillStyle = tk.lane === 2 ? '#022879' : '#ffffff';
      ctx!.fillRect(px - 4, r.y + 4, 8, 6);
    }

    // Right Zone: BasinKV Sparse Context Curve
    if (width > 640) {
      const gx = splitX + 12;
      const gw = width - gx - pad;
      const gy = 54;
      const gh = height - 92;

      ctx!.strokeStyle = '#d5dce2';
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.moveTo(splitX - 4, 18);
      ctx!.lineTo(splitX - 4, height - 18);
      ctx!.stroke();

      ctx!.fillStyle = '#475e75';
      ctx!.font = '600 12px "Source Sans 3", system-ui, sans-serif';
      ctx!.fillText('BASINKV 稀疏显存占用曲线', gx, 26);

      ctx!.strokeStyle = '#9db1c4';
      ctx!.beginPath();
      ctx!.moveTo(gx, gy);
      ctx!.lineTo(gx, gy + gh);
      ctx!.lineTo(gx + gw, gy + gh);
      ctx!.stroke();

      // Dense baseline
      ctx!.save();
      ctx!.setLineDash([5, 4]);
      ctx!.strokeStyle = '#8b9eb2';
      ctx!.lineWidth = 1.6;
      ctx!.beginPath();
      ctx!.moveTo(gx, gy + gh - 8);
      ctx!.lineTo(gx + gw, gy + 10);
      ctx!.stroke();
      ctx!.restore();

      // BasinKV curve in SAP Blue (#0057d2)
      ctx!.strokeStyle = '#0057d2';
      ctx!.lineWidth = 2.6;
      ctx!.beginPath();
      const wave = prefersReducedMotion ? 0 : Math.sin(now * 0.0028) * 2.5;
      for (let i = 0; i <= 28; i++) {
        const u = i / 28;
        const x = gx + gw * u;
        const y = gy + gh - 12 - Math.pow(u, 0.56) * gh * active.kvRatio * 2.2 + wave * u;
        if (i === 0) ctx!.moveTo(x, y);
        else ctx!.lineTo(x, y);
      }
      ctx!.stroke();

      ctx!.font = '500 11px "JetBrains Mono", monospace';
      ctx!.fillStyle = '#475e75';
      ctx!.fillText('Dense KV (OOM)', gx + gw - 104, gy + 12);
      ctx!.fillStyle = '#0057d2';
      ctx!.fillText('BasinKV Sparse', gx + gw - 102, gy + gh - gh * active.kvRatio * 2.2 - 18);
      ctx!.fillStyle = '#475e75';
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
 * 4. MODULE 2: PRIVACY AIRLOCK + AIR-GAP 0 B (#airlock)
 * --------------------------------------------------------- */
const SAP_AIRLOCK_SCENES: Record<
  string,
  { raw: string; masked: string; restored: string; egress: string }
> = {
  apikey: {
    raw: '部署流水线注入令牌 <span class="tok-raw">sk-live-9f8a2c7b1e44d09a</span> 并验证生产集群健康检查。',
    masked: '部署流水线注入令牌 <span class="tok-mask">«AIRLOCK_KEY_01»</span> 并验证生产集群健康检查。',
    restored: '已输出安全脚本并恢复 <span class="tok-raw">sk-live-9f8a2c7b1e44d09a</span>；云端仅处理占位符。',
    egress: '412 B',
  },
  ip: {
    raw: '诊断核心内网数据库节点 <span class="tok-raw">10.24.8.19</span>:5432 的连接池拥塞与慢查询日志。',
    masked: '诊断核心内网数据库节点 <span class="tok-mask">«AIRLOCK_IP_01»</span>:5432 的连接池拥塞与慢查询日志。',
    restored: '针对 <span class="tok-raw">10.24.8.19</span> 的诊断命令已生成，SSE 流式 0.4 ms 原位还原。',
    egress: '368 B',
  },
  codename: {
    raw: '整理机密收购代号 <span class="tok-raw">PROJECT-HELIOS-Q4</span> 的尽调会议纪要并同步至本地 Wiki。',
    masked: '整理机密收购代号 <span class="tok-mask">«AIRLOCK_PROJ_01»</span> 的尽调会议纪要并同步至本地 Wiki。',
    restored: '<span class="tok-raw">PROJECT-HELIOS-Q4</span> 纪要已落盘至本机纯文本 Markdown 知识图谱。',
    egress: '486 B',
  },
};

function initSapAirlock(): void {
  const skyPanel = document.getElementById('sap-sky-status')!;
  const headline = document.getElementById('sap-airgap-headline')!;
  const sub = document.getElementById('sap-airgap-sub')!;
  const egressVal = document.getElementById('sap-egress-val')!;
  const rawBox = document.getElementById('sap-raw-box')!;
  const maskedBox = document.getElementById('sap-masked-box')!;
  const restoredBox = document.getElementById('sap-restored-box')!;
  const stage2Title = document.getElementById('sap-stage2-title')!;
  const stage2Note = document.getElementById('sap-stage2-note')!;
  const stage3Title = document.getElementById('sap-stage3-title')!;
  const stage3Note = document.getElementById('sap-stage3-note')!;
  const toggleBtn = document.getElementById('sap-airgap-btn') as HTMLButtonElement;
  const sceneBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-scene]'));
  const auditCells = Array.from(document.querySelectorAll<HTMLElement>('#sap-audit-tbody [data-base]'));

  let sceneKey = 'apikey';
  let locked = false;

  const render = () => {
    const s = SAP_AIRLOCK_SCENES[sceneKey] || SAP_AIRLOCK_SCENES.apikey;
    rawBox.innerHTML = s.raw;

    skyPanel.classList.toggle('is-airgap', locked);
    toggleBtn.classList.toggle('is-locked', locked);
    toggleBtn.setAttribute('aria-pressed', String(locked));

    if (locked) {
      toggleBtn.textContent = 'Air-Gap 0 B 硬锁已开启（点击解除）';
      headline.textContent = '当前策略：Air-Gap 0 B 四进程纯本地硬锁已激活';
      sub.textContent = '所有公网出站 Socket 物理级硬阻断，推理与记忆 100% 闭环于本机。';
      egressVal.textContent = '0 B';
      stage2Title.textContent = '公网出站通道（硬阻断）';
      stage2Note.textContent = '已切断 airlock-proxy 与 browser-kitchen 全部公网连接。';
      maskedBox.innerHTML =
        '<span class="tok-mask">[AIR-GAP 0 B LOCKED]</span> 出站流量已归零，请求直连本机 PolyStrata 推理引擎。';
      stage3Title.textContent = '本机纯离线推理结果';
      stage3Note.textContent = '四进程纯本地执行 · 0 B 公网出站 · 零云端依赖。';
      restoredBox.innerHTML = s.restored.replace('云端仅处理占位符', '本机零出站直出');
      auditCells.forEach((c) => (c.textContent = c.dataset.locked || '0 B'));
    } else {
      toggleBtn.textContent = '开启 Air-Gap 0 B 四进程硬锁';
      headline.textContent = '当前策略：易失 RAM 双向脱敏（原词不离机、不落盘）';
      sub.textContent = '仅授权脱敏占位符经 airlock-proxy 出站，SSE 返回流毫秒级原位还原。';
      egressVal.textContent = s.egress;
      stage2Title.textContent = '云端可见脱敏载荷';
      stage2Note.textContent = '所有敏感实体已被替换为一次性不可逆占位符。';
      maskedBox.innerHTML = s.masked;
      stage3Title.textContent = '本机 SSE 流式原位还原';
      stage3Note.textContent = '0.4 ms 令牌级还原，用户看到完整可执行答案。';
      restoredBox.innerHTML = s.restored;
      auditCells.forEach((c) => (c.textContent = c.dataset.base || '0 B'));
    }

    sceneBtns.forEach((b) => {
      const on = b.dataset.scene === sceneKey;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
  };

  sceneBtns.forEach((b) =>
    b.addEventListener('click', () => {
      sceneKey = b.dataset.scene || 'apikey';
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
 * 5. MODULE 3: 6-TIER HARDWARE MATRIX + LOCOMO 95% (#benchmarks)
 * --------------------------------------------------------- */
const SAP_HW_ROWS = [
  { vendor: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: '41 tok/s', simplex: '31.5', parity: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: '29.9 tok/s', simplex: '53.4', parity: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: '30 tok/s', simplex: '54.2', parity: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: '50 tok/s', simplex: '53.9', parity: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: '68 tok/s', simplex: '53.9', parity: '≈ Claude Sonnet 4.6' },
  {
    vendor: 'nvidia',
    tier: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    tps: '128.5 tok/s',
    simplex: '58.8',
    parity: '≈ Claude Opus 4.6',
    flagship: true,
  },
];

const SAP_LOCOMO = [
  { label: 'LingerX Memory Wiki', pct: 95.0, val: '95.0%', leader: true },
  { label: 'Zep', pct: 94.7, val: '94.7%' },
  { label: 'Mem0', pct: 92.5, val: '92.5%' },
  { label: 'Hindsight', pct: 92.0, val: '92.0%' },
  { label: 'GPT-4o-mini', pct: 72.9, val: '72.9%' },
  { label: 'OpenAI Memory', pct: 52.9, val: '52.9%' },
];

const SAP_LINGER_BENCH = [
  { label: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', pct: 55.6, val: '55.6% (20/36)', leader: true },
  { label: 'GPT-5.6-Sol', pct: 41.7, val: '41.7%' },
  { label: 'GPT-5.6-Luna', pct: 22.2, val: '22.2%' },
];

function initSapBenchmarks(): void {
  const tbody = document.getElementById('sap-hw-tbody')!;
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]'));

  const renderTable = (filter: string) => {
    const rows = filter === 'all' ? SAP_HW_ROWS : SAP_HW_ROWS.filter((r) => r.vendor === filter);
    tbody.innerHTML = rows
      .map(
        (r) => `
      <tr class="${r.flagship ? 'is-flagship-row' : ''}">
        <td>${r.tier}</td>
        <td class="mono-cell">${r.model}</td>
        <td class="num-col">${r.tps}</td>
        <td class="num-col">${r.simplex}</td>
        <td>${r.parity}</td>
      </tr>`
      )
      .join('');

    filterBtns.forEach((b) => {
      const on = b.dataset.hwFilter === filter;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
  };

  filterBtns.forEach((b) => b.addEventListener('click', () => renderTable(b.dataset.hwFilter || 'all')));
  renderTable('all');

  const mountBars = (id: string, data: typeof SAP_LOCOMO) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = data
      .map(
        (d) => `
      <div class="sap-bar-row ${d.leader ? 'is-leader' : ''}">
        <div class="sap-bar-meta">
          <span>${d.label}</span>
          <span class="mono-cell">${d.val}</span>
        </div>
        <div class="sap-bar-track">
          <div class="sap-bar-fill" style="width:${d.pct}%"></div>
        </div>
      </div>`
      )
      .join('');
  };

  mountBars('sap-locomo-bars', SAP_LOCOMO);
  mountBars('sap-linger-bars', SAP_LINGER_BENCH);
}

/* ---------------------------------------------------------
 * 6. MODULE 4: INSTALL + DRY_RUN ED25519 + SHA-256 HASH LOCK (#install)
 * --------------------------------------------------------- */
const SAP_PLATFORMS: Record<string, { cmd: string; note: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '原生安装包：macOS Apple Silicon (.dmg) · 支持 LINGERX_DRY_RUN=1 零副作用预检 · 免 sudo · 自动保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '原生安装包：Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，无需 WSL · 免 UAC',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '原生安装包：Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 校验 · 支持 LINGERX_DRY_RUN=1',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/#mobile  # Android .apk · iOS TestFlight',
    note: '移动端：Android (.apk) + iOS TestFlight · 局域网端到端加密直连本机 LingerX 运行时',
  },
};

async function sha256Hex(text: string): Promise<string> {
  if (window.crypto && window.crypto.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h1 = 0x811c9dc5;
  let h2 = 0x243f6a88;
  for (let i = 0; i < text.length; i++) {
    h1 = Math.imul(h1 ^ text.charCodeAt(i), 16777619);
    h2 = Math.imul(h2 ^ text.charCodeAt(i), 2654435761);
  }
  return (((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0')).repeat(4)).slice(0, 64);
}

function initSapInstall(): void {
  const cmdEl = document.getElementById('sap-install-cmd')!;
  const noteEl = document.getElementById('sap-plat-note')!;
  const copyBtn = document.getElementById('sap-copy-cmd') as HTMLButtonElement;
  const platBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-plat]'));

  const setPlat = (k: string) => {
    const p = SAP_PLATFORMS[k] || SAP_PLATFORMS.macos;
    cmdEl.textContent = p.cmd;
    noteEl.textContent = p.note;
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
      copyBtn.textContent = '已复制命令';
      setTimeout(() => (copyBtn.textContent = '复制安装命令'), 1600);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(cmdEl.textContent || '').then(done).catch(done);
    } else {
      done();
    }
  });

  // LINGERX_DRY_RUN=1 Ed25519 Fail-Closed Verifier
  const logEl = document.getElementById('sap-dryrun-log')!;
  const dryBtn = document.getElementById('sap-dryrun-btn') as HTMLButtonElement;
  const lines = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[preflight] 零副作用预检模式已开启，不写入系统目录，不请求 sudo/UAC',
    '[edge]      Cloudflare Worker 获取 v0.13.0 签名清单 manifest.sig',
    '[ed25519]   核对固定公钥 a567f3d300e29dcfae274629069c93f3...fb151f2c',
    '[ed25519]   签名验证通过 (Fail-Closed OK)',
    '[sha256]    二进制校验和匹配，既有 ~/.lingerx 目录将完整保留',
    '[status]    EXIT 0 — 供应链可验真，可安全执行正式安装。',
  ];

  let timer: number | null = null;
  const playDryRun = (instant = false) => {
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
  dryBtn.addEventListener('click', () => playDryRun(false));
  playDryRun(true);

  // SHA-256 Payload Hash Lock Card
  const basePayload = JSON.stringify(
    {
      operation: 'deploy.enterprise_artifact',
      release: 'lingerx-v0.13.0',
      executor: 'herdr-core/codex',
      egress_audit: 'clean',
      tamper_bits: 0,
    },
    null,
    2
  );
  const tamperedPayload = basePayload.replace('"tamper_bits": 0', '"tamper_bits": 1');

  const card = document.getElementById('sap-approval-card')!;
  const tag = document.getElementById('sap-approval-tag')!;
  const pre = document.getElementById('sap-payload-pre')!;
  const lockEl = document.getElementById('sap-hash-lock')!;
  const liveEl = document.getElementById('sap-hash-live')!;
  const msgEl = document.getElementById('sap-approval-msg')!;
  const approveBtn = document.getElementById('sap-approve-btn') as HTMLButtonElement;
  const tamperBtn = document.getElementById('sap-tamper-btn') as HTMLButtonElement;
  const resetBtn = document.getElementById('sap-reset-btn') as HTMLButtonElement;

  let lockHash = '';
  let payload = basePayload;
  let status: 'pending' | 'ok' | 'fail' = 'pending';

  const sync = async () => {
    if (!lockHash) lockHash = await sha256Hex(basePayload);
    const liveHash = await sha256Hex(payload);
    pre.textContent = payload;
    lockEl.textContent = lockHash;
    liveEl.textContent = liveHash;

    const mismatch = liveHash !== lockHash;
    liveEl.classList.toggle('is-mismatch', mismatch);
    card.classList.toggle('is-tampered', mismatch);

    if (mismatch) {
      status = 'fail';
      tag.textContent = '哈希失配 · Fail-Closed 熔断';
      tag.className = 'approval-tag is-fail';
      msgEl.textContent = '检测到 1-byte 载荷篡改（0 → 1），SHA-256 摘要不匹配！外发已立即熔断阻拦。';
      approveBtn.disabled = true;
      tamperBtn.hidden = true;
      resetBtn.hidden = false;
    } else if (status === 'ok') {
      tag.textContent = 'SHA-256 核验通过 · 已放行';
      tag.className = 'approval-tag is-ok';
      msgEl.textContent = '实机重算 SHA-256 与锁定摘要一致，操作已安全放行并记录审计追踪。';
      approveBtn.disabled = false;
      tamperBtn.hidden = false;
      resetBtn.hidden = true;
    } else {
      tag.textContent = '待审批';
      tag.className = 'approval-tag';
      msgEl.textContent = '外发动作必须先核验锁定 SHA-256 摘要；任何 1 字节篡改都将触发 Fail-Closed 熔断。';
      approveBtn.disabled = false;
      tamperBtn.hidden = false;
      resetBtn.hidden = true;
    }
  };

  approveBtn.addEventListener('click', () => {
    if (payload !== basePayload) return;
    status = 'ok';
    void sync();
  });
  tamperBtn.addEventListener('click', () => {
    payload = tamperedPayload;
    status = 'fail';
    void sync();
  });
  resetBtn.addEventListener('click', () => {
    payload = basePayload;
    status = 'pending';
    void sync();
  });

  void sync();
}

/* ---------------------------------------------------------
 * 7. GSAP + SCROLLTRIGGER MOTION (0-second hero visible, no opacity:0 traps)
 * --------------------------------------------------------- */
function initSapMotion(): void {
  if (prefersReducedMotion) return;

  gsap.from('.floating-ui-card', {
    y: 12,
    duration: 0.55,
    stagger: 0.1,
    ease: 'power2.out',
    clearProps: 'transform',
  });

  gsap.utils.toArray<HTMLElement>('.section-header').forEach((hd) => {
    gsap.from(hd, {
      y: 18,
      duration: 0.5,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: hd,
        start: 'top 88%',
        once: true,
      },
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initSapHeroCanvas();
  initProductTabRail();
  initSapPolyStrata();
  initSapAirlock();
  initSapBenchmarks();
  initSapInstall();
  initSapMotion();
});

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================
 * 1. MOBILE NAVIGATION DRAWER
 * ============================================================ */
function initNav() {
  const burger = document.getElementById('nv-burger');
  const drawer = document.getElementById('nv-drawer');
  if (!burger || !drawer) return;

  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!open));
    drawer.hidden = open;
  });
  drawer.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      burger.setAttribute('aria-expanded', 'false');
      drawer.hidden = true;
    });
  });
}

/* ============================================================
 * 2. HERO SILICON WAFER & TENSOR BUS CANVAS (60fps)
 * ============================================================ */
function initSiliconHeroCanvas() {
  const canvas = document.getElementById('nv-silicon-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    w = canvas!.clientWidth || 620;
    h = canvas!.clientHeight || 410;
    canvas!.width = Math.round(w * dpr);
    canvas!.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  let t = 0;

  function render(isStatic = true) {
    ctx!.clearRect(0, 0, w, h);

    // CAD technical grid
    ctx!.strokeStyle = 'rgba(94, 94, 94, 0.24)';
    ctx!.lineWidth = 1;
    const grid = 28;
    for (let x = 0; x < w; x += grid) {
      ctx!.beginPath();
      ctx!.moveTo(x, 0);
      ctx!.lineTo(x, h);
      ctx!.stroke();
    }
    for (let y = 0; y < h; y += grid) {
      ctx!.beginPath();
      ctx!.moveTo(0, y);
      ctx!.lineTo(w, y);
      ctx!.stroke();
    }

    const cx = w * 0.5;
    const cy = h * 0.5;

    // Outer silicon die frame
    const dieW = Math.min(340, w * 0.62);
    const dieH = Math.min(220, h * 0.58);
    const dx = cx - dieW / 2;
    const dy = cy - dieH / 2;

    // PCIe / NVLink bus lines radiating left & right
    for (let i = 0; i < 6; i++) {
      const ly = dy + 22 + (i * (dieH - 44)) / 5;
      ctx!.strokeStyle = '#333333';
      ctx!.lineWidth = 1.5;
      ctx!.beginPath();
      ctx!.moveTo(16, ly);
      ctx!.lineTo(dx, ly);
      ctx!.moveTo(dx + dieW, ly);
      ctx!.lineTo(w - 16, ly);
      ctx!.stroke();

      // Traveling green signal packets
      const pL = (t * 0.65 + i * 0.17) % 1;
      ctx!.fillStyle = '#76b900';
      ctx!.fillRect(16 + pL * (dx - 24), ly - 2, 14, 4);

      const pR = (t * 0.65 + i * 0.21 + 0.4) % 1;
      ctx!.fillRect(dx + dieW + pR * (w - 16 - (dx + dieW) - 14), ly - 2, 14, 4);
    }

    // Die substrate
    ctx!.fillStyle = '#111111';
    ctx!.fillRect(dx, dy, dieW, dieH);
    ctx!.strokeStyle = '#5e5e5e';
    ctx!.lineWidth = 1.5;
    ctx!.strokeRect(dx, dy, dieW, dieH);

    // Signature NVIDIA green corner square on die
    ctx!.fillStyle = '#76b900';
    ctx!.fillRect(dx, dy, 12, 12);

    // Tensor Core / PolyStrata MoE Matrix (6x4 blocks)
    const cols = 6;
    const rows = 4;
    const pad = 18;
    const cellW = (dieW - pad * 2 - (cols - 1) * 6) / cols;
    const cellH = (dieH - pad * 2 - (rows - 1) * 6) / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const bx = dx + pad + c * (cellW + 6);
        const by = dy + pad + r * (cellH + 6);
        const wave = Math.sin(t * 2.4 + c * 0.7 + r * 0.9);
        const isHot = wave > 0.35;
        const isWarm = wave > -0.2 && !isHot;

        ctx!.fillStyle = isHot ? '#76b900' : isWarm ? '#2f4a00' : '#1a1a1a';
        ctx!.fillRect(bx, by, cellW, cellH);
        ctx!.strokeStyle = isHot ? '#bff230' : '#3a3a3a';
        ctx!.lineWidth = 1;
        ctx!.strokeRect(bx, by, cellW, cellH);
      }
    }

    // Telemetry corner readouts
    ctx!.font = '700 11px "Inter", Arial, sans-serif';
    ctx!.fillStyle = '#76b900';
    ctx!.fillText('POLYSTRATA MoE FABRIC // 125B LOCAL', dx, dy - 10);
    ctx!.fillStyle = 'rgba(255,255,255,0.72)';
    ctx!.fillText('VRAM HOT  ·  RAM WARM  ·  NVMe COLD', dx, dy + dieH + 20);

    if (!isStatic) {
      t += 0.02;
    }
  }

  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic), { onResize: resize });
}

/* ============================================================
 * 3. INTERACTIVE MODULE 1: POLYSTRATA + BASINKV
 * ============================================================ */
interface NvPolySpec {
  id: string;
  hw: string;
  model: string;
  speedBase: number;
  speedDflash: number;
  speedDesc: string;
  ctx: string;
  ctxDesc: string;
  vram: number;
  ram: number;
  nvme: number;
}

const NV_POLY: Record<string, NvPolySpec> = {
  '8gb': {
    id: '8gb',
    hw: '消费级 NVIDIA 8 GB VRAM + 32 GB RAM',
    model: '模型：Qwen4-35B-A3B · BasinKV 128K',
    speedBase: 88,
    speedDflash: 94,
    speedDesc: '消费级 8 GB 显存下实测 82–94 tok/s @ 128K 超长上下文。',
    ctx: '128K',
    ctxDesc: 'BasinKV 稀疏卸载把 128K 上下文压入 8 GB 显存预算。',
    vram: 0.42,
    ram: 0.44,
    nvme: 0.14,
  },
  '12gb': {
    id: '12gb',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    model: '模型：Qwen3.8-Flash-Next (125B MoE)',
    speedBase: 45.5,
    speedDflash: 64.2,
    speedDesc: 'RTX 3060 12 GB 协同 64 GB RAM 实测 125B 模型连续解码吞吐。',
    ctx: '128K',
    ctxDesc: 'PolyStrata 热温冷三级专家协同 + BasinKV 稀疏缓存。',
    vram: 0.34,
    ram: 0.52,
    nvme: 0.14,
  },
  '24gb': {
    id: '24gb',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    model: '模型：Qwen4-35B-A3B / 125B 旗舰双模',
    speedBase: 191,
    speedDflash: 399,
    speedDesc: 'RTX 4090 D 24 GB 常规 131–191 tok/s，开启 DFlash2 峰值 399 tok/s。',
    ctx: '256K',
    ctxDesc: '256K 超长窗口本地全速运行，无需切分代码仓库。',
    vram: 0.76,
    ram: 0.2,
    nvme: 0.04,
  },
  m5: {
    id: 'm5',
    hw: 'Apple M5 Ultra Unified Memory',
    model: '模型：Qwen4-35B-A3B · 统一内存架构',
    speedBase: 105,
    speedDflash: 105,
    speedDesc: 'Apple M5 Ultra 稳定维持 105 tok/s @ 256K，零 NVMe 换出。',
    ctx: '256K',
    ctxDesc: '统一内存零拷贝直访 BasinKV 缓存块。',
    vram: 0.84,
    ram: 0.16,
    nvme: 0.0,
  },
};

function initPolyModule() {
  const canvas = document.getElementById('nv-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.nv-tab[data-nv-poly]'));
  const dflash = document.getElementById('nv-dflash-check') as HTMLInputElement | null;
  const hwEl = document.getElementById('nv-poly-hw');
  const modelEl = document.getElementById('nv-poly-model');
  const splitEl = document.getElementById('nv-poly-split');
  const speedEl = document.getElementById('nv-poly-speed');
  const speedDescEl = document.getElementById('nv-poly-speed-desc');
  const ctxEl = document.getElementById('nv-poly-ctx');
  const ctxDescEl = document.getElementById('nv-poly-ctx-desc');
  const vramPctEl = document.getElementById('nv-poly-vram-pct');

  let active = NV_POLY['12gb'];
  const counter = { v: active.speedBase };

  function setProfile(id: string) {
    active = NV_POLY[id] || NV_POLY['12gb'];
    tabs.forEach((b) => {
      const m = b.dataset.nvPoly === id;
      b.classList.toggle('is-active', m);
      b.setAttribute('aria-selected', String(m));
    });

    const boost = Boolean(dflash?.checked) && id === '24gb';
    const target = boost ? active.speedDflash : active.speedBase;

    if (hwEl) hwEl.textContent = active.hw;
    if (modelEl) modelEl.textContent = boost ? `${active.model} + DFlash2 投机解码` : active.model;
    if (splitEl)
      splitEl.textContent = `分配：VRAM ${Math.round(active.vram * 100)}% / RAM ${Math.round(active.ram * 100)}% / NVMe ${Math.round(active.nvme * 100)}%`;
    if (speedDescEl) speedDescEl.textContent = active.speedDesc;
    if (ctxEl) ctxEl.textContent = active.ctx;
    if (ctxDescEl) ctxDescEl.textContent = active.ctxDesc;
    if (vramPctEl) vramPctEl.textContent = `${Math.round(active.vram * 100)}%`;

    if (prefersReducedMotion) {
      counter.v = target;
      if (speedEl) speedEl.textContent = String(target);
    } else {
      gsap.to(counter, {
        v: target,
        duration: 0.45,
        ease: 'power2.out',
        onUpdate: () => {
          if (speedEl) speedEl.textContent = counter.v >= 100 ? Math.round(counter.v).toString() : counter.v.toFixed(1);
        },
      });
    }
  }

  tabs.forEach((b) => b.addEventListener('click', () => setProfile(b.dataset.nvPoly || '12gb')));
  dflash?.addEventListener('change', () => {
    if (dflash.checked && active.id !== '24gb') setProfile('24gb');
    else setProfile(active.id);
  });

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    w = canvas!.clientWidth || 620;
    h = canvas!.clientHeight || 290;
    canvas!.width = Math.round(w * dpr);
    canvas!.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  let tick = 0;
  function draw(isStatic = true) {
    ctx!.clearRect(0, 0, w, h);

    // Technical grid
    ctx!.strokeStyle = 'rgba(94, 94, 94, 0.25)';
    ctx!.lineWidth = 1;
    for (let x = 20; x < w; x += 40) {
      ctx!.beginPath();
      ctx!.moveTo(x, 0);
      ctx!.lineTo(x, h);
      ctx!.stroke();
    }

    const padX = 20;
    const barW = w - padX * 2;
    const bands = [
      { title: 'GPU VRAM (HOT EXPERTS)', ratio: active.vram, y: 40, fill: '#76b900' },
      { title: 'SYSTEM RAM (WARM EXPERTS)', ratio: active.ram, y: 100, fill: '#5a8d00' },
      { title: 'NVMe SSD (COLD ZERO-BLOCK)', ratio: active.nvme, y: 160, fill: '#5e5e5e' },
    ];

    bands.forEach((b, i) => {
      ctx!.font = '700 11px "Inter", Arial, sans-serif';
      ctx!.fillStyle = '#ffffff';
      ctx!.fillText(`${b.title} — ${Math.round(b.ratio * 100)}%`, padX, b.y - 8);

      ctx!.strokeStyle = '#5e5e5e';
      ctx!.strokeRect(padX, b.y, barW, 22);

      const fw = Math.max(2, barW * b.ratio);
      ctx!.fillStyle = b.fill;
      ctx!.fillRect(padX + 1, b.y + 1, fw - 2, 20);

      if (b.ratio > 0) {
        const speedMul = dflash?.checked && active.id === '24gb' ? 2.2 : 1;
        for (let k = 0; k < 4; k++) {
          const p = (tick * 0.45 * speedMul + k * 0.25 + i * 0.12) % 1;
          const sx = padX + 4 + p * Math.max(10, fw - 12);
          ctx!.fillStyle = '#ffffff';
          ctx!.fillRect(sx, b.y + 7, 8, 8);
        }
      }
    });

    // BasinKV Sparse Retention Oscilloscope
    const topY = 212;
    const baseY = h - 18;
    ctx!.font = '700 11px "Inter", Arial, sans-serif';
    ctx!.fillStyle = '#76b900';
    ctx!.fillText('BASINKV SPARSE CONTEXT CURVE (128K–256K)', padX, topY - 4);

    ctx!.beginPath();
    for (let x = 0; x <= barW; x += 4) {
      const nx = x / barW;
      const basin = Math.exp(-nx * 4.0) * 0.8 + Math.exp(-Math.pow((nx - 0.92) * 5.2, 2)) * 0.92;
      const osc = Math.sin(nx * 16 + tick * 2.5) * 0.04;
      const py = baseY - Math.min(1, Math.max(0.06, basin + osc)) * (baseY - topY - 4);
      if (x === 0) ctx!.moveTo(padX + x, py);
      else ctx!.lineTo(padX + x, py);
    }
    ctx!.strokeStyle = '#76b900';
    ctx!.lineWidth = 2;
    ctx!.stroke();

    if (!isStatic) {
      tick += 0.02;
    }
  }

  setProfile('12gb');
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* ============================================================
 * 4. INTERACTIVE MODULE 2: PRIVACY AIRLOCK + AIR-GAP 0 B
 * ============================================================ */
const NV_SCENES: Record<string, { raw: string; masked: string; restored: string; hl: string; bytes: string }> = {
  apikey: {
    raw: `HEADER="Authorization: Bearer <span class="nv-hl-sec">sk-prod-9f8a77c2e41b09d3</span>"\nPOST https://internal.billing/v2/export`,
    masked: `HEADER="Authorization: Bearer <span class="nv-hl-tok">[NV_AIRLOCK_KEY_01]</span>"\nPOST https://internal.billing/v2/export`,
    restored: 'SSE 流式返回已于易失 RAM 原位还原：\n',
    hl: 'Bearer sk-prod-9f8a77c2e41b09d3 (0 B 落盘)',
    bytes: '412 B',
  },
  ip: {
    raw: `诊断数据库主节点 <span class="nv-hl-sec">10.24.8.19:5432</span> 锁等待，\n仅经由跳板 <span class="nv-hl-sec">10.24.0.4</span> 执行只读排查。`,
    masked: `诊断数据库主节点 <span class="nv-hl-tok">[NV_AIRLOCK_IP_01]:5432</span> 锁等待，\n仅经由跳板 <span class="nv-hl-tok">[NV_AIRLOCK_IP_02]</span> 执行只读排查。`,
    restored: '已输出只读诊断命令并本地还原内网拓扑：\n',
    hl: '10.24.8.19:5432 ← 10.24.0.4',
    bytes: '368 B',
  },
  codename: {
    raw: `分析未发布芯片项目 <span class="nv-hl-sec">Project-Helios-Q4</span> 良率曲线，\n生成给 <span class="nv-hl-sec">ApexSemi-Tier1</span> 的交付纪要。`,
    masked: `分析未发布芯片项目 <span class="nv-hl-tok">[NV_AIRLOCK_PROJ_01]</span> 良率曲线，\n生成给 <span class="nv-hl-tok">[NV_AIRLOCK_ORG_02]</span> 的交付纪要。`,
    restored: '纪要已写入本机 Memory Wiki 并还原项目代号：\n',
    hl: 'Project-Helios-Q4 · ApexSemi-Tier1',
    bytes: '446 B',
  },
};

function initAirlockModule() {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.nv-tab[data-nv-scene]'));
  const rawEl = document.getElementById('nv-al-raw');
  const maskedEl = document.getElementById('nv-al-masked');
  const restoredEl = document.getElementById('nv-al-restored');
  const wireCard = document.getElementById('nv-al-wire-card');
  const wireTag = document.getElementById('nv-al-wire-tag');
  const wireTitle = document.getElementById('nv-al-wire-title');
  const wireBytes = document.getElementById('nv-al-wire-bytes');
  const airgapBtn = document.getElementById('nv-airgap-btn');
  const airgapText = document.getElementById('nv-airgap-text');
  const auditBar = document.getElementById('nv-audit-bar');
  const auditTotal = document.getElementById('nv-audit-total');
  const netCloud = document.getElementById('nv-net-cloud');
  const netBrowser = document.getElementById('nv-net-browser');
  const replayBtn = document.getElementById('nv-al-replay');

  let sceneKey = 'apikey';
  let locked = false;
  let timer: number | null = null;

  function render(animate = false) {
    const s = NV_SCENES[sceneKey] || NV_SCENES.apikey;
    if (timer) window.clearTimeout(timer);

    if (rawEl) rawEl.innerHTML = s.raw;
    wireCard?.classList.toggle('is-blocked', locked);
    auditBar?.classList.toggle('is-locked', locked);
    airgapBtn?.classList.toggle('is-locked', locked);
    airgapBtn?.setAttribute('aria-pressed', String(locked));

    if (locked) {
      if (airgapText) airgapText.textContent = 'AIR-GAP 0 B 离线硬锁：已锁定';
      if (wireTag) wireTag.textContent = 'STAGE 02 · AIR-GAP BLOCKED';
      if (wireTitle) wireTitle.textContent = '公网通道已硬切断（四进程离线）';
      if (wireBytes) wireBytes.textContent = '公网出站：0 B';
      if (maskedEl)
        maskedEl.innerHTML = `<span class="nv-hl-sec">[HARD LOCK: 0 B OUTBOUND]</span>\n所有外部 TCP/HTTPS 连接已被内核层阻断，任务全部转交本地 PolyStrata 引擎。`;
      if (auditTotal) auditTotal.textContent = '公网出站总计：0 B（四进程纯本地硬锁）';
      if (netCloud) netCloud.textContent = '0 B（硬阻断）';
      if (netBrowser) netBrowser.textContent = '0 B（离线隔离）';
    } else {
      if (airgapText) airgapText.textContent = 'AIR-GAP 0 B 离线硬锁：未开启';
      if (wireTag) wireTag.textContent = 'STAGE 02 · OUTBOUND WIRE';
      if (wireTitle) wireTitle.textContent = '云端可见载荷（已脱敏占位符）';
      if (wireBytes) wireBytes.textContent = '出站敏感词：0 B';
      if (maskedEl) maskedEl.innerHTML = s.masked;
      if (auditTotal) auditTotal.textContent = `公网出站总计：${s.bytes}（零敏感明文）`;
      if (netCloud) netCloud.textContent = `${s.bytes}（仅占位符）`;
      if (netBrowser) netBrowser.textContent = '旁观中 · 一键 Take Over';
    }

    const htmlDone = `${s.restored}<span class="nv-hl-ok">${s.hl}</span>`;
    if (animate && !prefersReducedMotion && restoredEl) {
      restoredEl.textContent = 'SSE 流式接收中… 易失 RAM 映射表原位还原…';
      timer = window.setTimeout(() => {
        restoredEl.innerHTML = htmlDone;
      }, 260);
    } else if (restoredEl) {
      restoredEl.innerHTML = htmlDone;
    }
  }

  tabs.forEach((t) => {
    t.addEventListener('click', () => {
      sceneKey = t.dataset.nvScene || 'apikey';
      tabs.forEach((x) => {
        const a = x === t;
        x.classList.toggle('is-active', a);
        x.setAttribute('aria-selected', String(a));
      });
      render(true);
    });
  });

  airgapBtn?.addEventListener('click', () => {
    locked = !locked;
    render(true);
  });

  replayBtn?.addEventListener('click', () => render(true));
  render(false);
}

/* ============================================================
 * 5. INTERACTIVE MODULE 3: 6-TIER HARDWARE BENCHMARKS
 * ============================================================ */
const NV_HW = [
  { p: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: 58.8, eq: '≈ Claude Opus 4.6', flagship: true },
  { p: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: 53.9, eq: '≈ Claude Sonnet 4.6', flagship: false },
  { p: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: 53.9, eq: '≈ Claude Sonnet 4.6', flagship: false },
  { p: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: 54.2, eq: '≈ Claude Sonnet 4.6', flagship: false },
  { p: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: 53.4, eq: '≈ Claude Sonnet 4.6', flagship: false },
  { p: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: 31.5, eq: '≈ Gemini 2.5 Pro', flagship: false },
];

function initBenchmarksModule() {
  const grid = document.getElementById('nv-hw-grid');
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.nv-tab[data-nv-filter]'));
  if (!grid) return;

  function render(filter: string) {
    const items = filter === 'all' ? NV_HW : NV_HW.filter((x) => x.p === filter);
    grid!.innerHTML = items
      .map((item) => {
        const pct = Math.min(100, Math.round((item.speed / 128.5) * 100));
        return `
          <article class="nv-hw-card ${item.flagship ? 'is-flagship' : ''}">
            <span class="nv-corner-sq" aria-hidden="true"></span>
            <div class="nv-hw-card__top">
              <span class="nv-badge-tag">${item.p === 'nvidia' ? 'NVIDIA CUDA' : 'APPLE SILICON'}</span>
              <span class="nv-hw-card__eq">${item.eq}</span>
            </div>
            <h3>${item.name}</h3>
            <p class="nv-hw-card__model">${item.model}</p>
            <div class="nv-hw-card__speed">${item.speed}<span>tok/s</span></div>
            <div class="nv-hw-bar"><i style="width:${pct}%"></i></div>
            <div class="nv-hw-card__foot">
              <span>SimplexAI 评分 ${item.score}</span>
              <span>¥0.00 / Token</span>
            </div>
          </article>
        `;
      })
      .join('');
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        const a = t === tab;
        t.classList.toggle('is-active', a);
        t.setAttribute('aria-selected', String(a));
      });
      render(tab.dataset.nvFilter || 'all');
    });
  });

  render('all');

  const bars = Array.from(document.querySelectorAll<HTMLElement>('.nv-bar-track i[data-w]'));
  if (prefersReducedMotion) {
    bars.forEach((b) => {
      b.style.width = `${b.dataset.w}%`;
    });
  } else {
    bars.forEach((b) => {
      gsap.to(b, {
        width: `${b.dataset.w}%`,
        duration: 0.75,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: b,
          start: 'top 92%',
          once: true,
        },
      });
    });
  }
}

/* ============================================================
 * 6. INTERACTIVE MODULE 4: INSTALLER + DRY_RUN + SHA-256 LOCK
 * ============================================================ */
const NV_OS: Record<string, { cmd: string; pkg: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    pkg: 'macOS Apple Silicon (.dmg) · 免 sudo · 保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    pkg: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash · 无需 WSL',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    pkg: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 校验',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top  # Android (.apk) & iOS TestFlight',
    pkg: 'Android (.apk) + iOS TestFlight · 移动审批与遥测伴侣',
  },
};

function initInstallModule() {
  const osTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.nv-tab[data-nv-os]'));
  const cmdEl = document.getElementById('nv-cmd-text');
  const pkgEl = document.getElementById('nv-os-pkg');
  const copyBtn = document.getElementById('nv-copy-cmd');
  const dryBtn = document.getElementById('nv-run-dry') as HTMLButtonElement | null;
  const dryLog = document.getElementById('nv-dryrun-log');

  osTabs.forEach((t) => {
    t.addEventListener('click', () => {
      const k = t.dataset.nvOs || 'macos';
      osTabs.forEach((x) => {
        const a = x === t;
        x.classList.toggle('is-active', a);
        x.setAttribute('aria-selected', String(a));
      });
      if (cmdEl) cmdEl.textContent = NV_OS[k].cmd;
      if (pkgEl) pkgEl.textContent = NV_OS[k].pkg;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(cmdEl?.textContent || '');
    } catch {
      // ignore
    }
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1600);
  });

  const lines = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[1/5] Cloudflare Worker 边缘返回 v0.13.0 manifest 与 Ed25519 签名',
    '[2/5] 固定公钥指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
    '[3/5] Ed25519 Fail-Closed 验签通过 (VERIFIED · ZERO DOWNGRADE)',
    '[4/5] SHA-256 安装包校验一致 · 升级自动保留 ~/.lingerx',
    '[5/5] DRY_RUN 预检成功：0 文件写入、免 sudo / 免 UAC。',
  ];

  let timer: number | null = null;
  dryBtn?.addEventListener('click', () => {
    if (!dryLog) return;
    if (timer) window.clearInterval(timer);
    if (prefersReducedMotion) {
      dryLog.textContent = lines.join('\n');
      return;
    }
    dryLog.textContent = '';
    dryBtn.disabled = true;
    let i = 0;
    timer = window.setInterval(() => {
      dryLog.textContent += (i > 0 ? '\n' : '') + lines[i];
      i += 1;
      if (i >= lines.length) {
        if (timer) window.clearInterval(timer);
        dryBtn.disabled = false;
      }
    }, 210);
  });

  // SHA-256 Approval Card
  const card = document.getElementById('nv-approval-card');
  const stateEl = document.getElementById('nv-approval-state');
  const payloadEl = document.getElementById('nv-approval-payload');
  const lockedEl = document.getElementById('nv-hash-locked');
  const liveEl = document.getElementById('nv-hash-live');
  const fbEl = document.getElementById('nv-approval-feedback');
  const btnApprove = document.getElementById('nv-btn-approve') as HTMLButtonElement | null;
  const btnTamper = document.getElementById('nv-btn-tamper');
  const btnReset = document.getElementById('nv-btn-reset');

  const CLEAN_JSON = `{
  "operation": "cluster.artifact.deploy",
  "release": "LingerX-v0.13.0",
  "gpu_profile": "RTX-4090D-24GB",
  "airlock_redacted": true,
  "secret_bytes": 0
}`;
  const TAMPERED_JSON = `{
  "operation": "cluster.artifact.deploy",
  "release": "LingerX-v0.13.0",
  "gpu_profile": "RTX-4090D-24GB",
  "airlock_redacted": true,
  "secret_bytes": 1
}`;
  const CLEAN_HASH = '7b3e9a04c1d852f6a094e2c7b1f38a6d5e0c29a4f8b71d3e6a02c5f9e8b4a107';
  const TAMPERED_HASH = 'f20c84d91a6b3e57c902a4f8d1e6b375a09c4e28f7b1d630e8a5c2f4b901d7e2';

  let tampered = false;

  function reset() {
    tampered = false;
    card?.classList.remove('is-approved', 'is-tampered');
    if (stateEl) stateEl.textContent = '待审批';
    if (payloadEl) payloadEl.textContent = CLEAN_JSON;
    if (lockedEl) lockedEl.textContent = CLEAN_HASH;
    if (liveEl) liveEl.textContent = CLEAN_HASH;
    if (fbEl) fbEl.textContent = '哈希一致：点击「批准放行」验证正常签发，或点击「模拟 1 字节篡改熔断」触发防 TOCTOU 硬件级熔断。';
    if (btnApprove) btnApprove.disabled = false;
  }

  btnApprove?.addEventListener('click', () => {
    if (tampered) return;
    card?.classList.remove('is-tampered');
    card?.classList.add('is-approved');
    if (stateEl) stateEl.textContent = '已批准 · SHA-256 匹配';
    if (fbEl) fbEl.textContent = '✓ SHA-256 哈希锁核验通过，外发指令已签发并写入本地审计日志。';
  });

  btnTamper?.addEventListener('click', () => {
    tampered = true;
    card?.classList.remove('is-approved');
    card?.classList.add('is-tampered');
    if (stateEl) stateEl.textContent = '✖ 篡改熔断';
    if (payloadEl) payloadEl.textContent = TAMPERED_JSON;
    if (liveEl) liveEl.textContent = TAMPERED_HASH;
    if (fbEl) fbEl.textContent = '✖ 检测到 1 字节篡改（0 → 1），SHA-256 摘要不匹配！外发通道已立即 Fail-Closed 熔断，批准按钮已锁死。';
    if (btnApprove) btnApprove.disabled = true;
  });

  btnReset?.addEventListener('click', reset);
  reset();
}

function initScrollEffects() {
  if (prefersReducedMotion) return;
  gsap.utils.toArray<HTMLElement>('.nv-callout-stat, .nv-feature-card, .nv-bench-panel').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 16 },
      {
        y: 0,
        duration: 0.5,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 92%',
          once: true,
        },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initSiliconHeroCanvas();
  initPolyModule();
  initAirlockModule();
  initBenchmarksModule();
  initInstallModule();
  initScrollEffects();
});

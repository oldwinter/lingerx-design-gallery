import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   1. Masthead Quick Jump
   -------------------------------------------------------------------------- */
const jumpForm = document.getElementById('n2k-quick-jump');
const jumpSel = document.getElementById('n2k-jump-select') as HTMLSelectElement | null;
jumpForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!jumpSel) return;
  const target = document.querySelector(jumpSel.value);
  target?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
});

/* --------------------------------------------------------------------------
   2. Hero Plate Canvas 2D — Y2K Circuit-Board Traces + Spinning Wireframe Core
   -------------------------------------------------------------------------- */
function initHeroCircuitCanvas(): void {
  const heroPlate = document.getElementById('hero');
  const canvas = document.getElementById('n2k-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas || !heroPlate) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let theme = 'teal';
  const themeColors: Record<string, { trace: string; pulse: string; wire: string }> = {
    teal: { trace: 'rgba(159, 190, 231, 0.25)', pulse: '#ecab37', wire: '#9fbee7' },
    lavender: { trace: 'rgba(255, 255, 255, 0.25)', pulse: '#f68d1f', wire: '#ffffff' },
    red: { trace: 'rgba(255, 210, 175, 0.24)', pulse: '#ecab37', wire: '#ffe49c' },
  };

  document.querySelectorAll<HTMLButtonElement>('[data-hero-tint]').forEach((btn) => {
    btn.addEventListener('click', () => {
      theme = btn.dataset.heroTint || 'teal';
      heroPlate.setAttribute('data-theme', theme);
      document.querySelectorAll('[data-hero-tint]').forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });

  let w = 0;
  let h = 0;
  function resize(): void {
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  const verts: [number, number, number][] = [
    [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
    [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
  ];
  const edges: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];

  let frame = 0;
  function draw(): void {
    if (!ctx) return;
    frame++;
    ctx.clearRect(0, 0, w, h);
    const pal = themeColors[theme] || themeColors.teal;

    // Circuit-board PCB orthogonal traces & solder pads
    ctx.strokeStyle = pal.trace;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 12; i++) {
      const y = 24 + i * 24;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w * 0.35 + (i % 3) * 40, y);
      ctx.lineTo(w * 0.4 + (i % 3) * 40, y + 14);
      ctx.lineTo(w, y + 14);
      ctx.stroke();

      // Animated PCB electron dot
      const px = ((frame * (1.4 + (i % 3) * 0.5) + i * 95) % (w + 40)) - 20;
      ctx.fillStyle = pal.pulse;
      ctx.fillRect(px, y - 2, 6, 4);
    }

    // Y2K scanline micro-bands
    ctx.fillStyle = 'rgba(33, 36, 46, 0.12)';
    for (let y = 0; y < h; y += 4) {
      ctx.fillRect(0, y, w, 1);
    }

    // Spinning isometric console wireframe cube (GameCube-era tribute!)
    if (w > 640) {
      const cx = w * 0.61;
      const cy = h * 0.48;
      const scale = 42;
      const ax = frame * 0.015;
      const ay = frame * 0.022;
      const projected = verts.map(([x, y, z]) => {
        const rx = x * Math.cos(ay) - z * Math.sin(ay);
        const rz = x * Math.sin(ay) + z * Math.cos(ay);
        const ry = y * Math.cos(ax) - rz * Math.sin(ax);
        const rz2 = y * Math.sin(ax) + rz * Math.cos(ax);
        const persp = 3.2 / (3.2 - rz2 * 0.45);
        return [cx + rx * scale * persp, cy + ry * scale * persp];
      });
      ctx.strokeStyle = pal.wire;
      ctx.lineWidth = 1.8;
      for (const [a, b] of edges) {
        ctx.beginPath();
        ctx.moveTo(projected[a][0], projected[a][1]);
        ctx.lineTo(projected[b][0], projected[b][1]);
        ctx.stroke();
      }
      ctx.fillStyle = pal.pulse;
      for (const [px, py] of projected) {
        ctx.fillRect(px - 2.5, py - 2.5, 5, 5);
      }
    }

    if (!prefersReducedMotion) requestAnimationFrame(draw);
  }
  draw();
}

/* --------------------------------------------------------------------------
   3. Module 1: PolyStrata MoE + BasinKV Hardware Oscilloscope
   -------------------------------------------------------------------------- */
interface N2kPoly {
  label: string;
  hw: string;
  range: string;
  rangeBoost?: string;
  tps: number;
  tpsBoost?: number;
  vram: number;
  ram: number;
  nvme: number;
}

const N2K_POLY: Record<string, N2kPoly> = {
  '8g': {
    label: 'QWEN4-35B-A3B // BASINKV 128K',
    hw: '消费级 8 GB VRAM + 32 GB RAM',
    range: '82–94 tok/s @ 128K',
    tps: 88.0,
    vram: 42,
    ram: 38,
    nvme: 20,
  },
  '12g': {
    label: 'QWEN3.8-FLASH-NEXT 125B // 12GB SYNERGY',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    range: '45.5 tok/s 125B Claude 级本地模型',
    tps: 45.5,
    vram: 34,
    ram: 48,
    nvme: 18,
  },
  '24g': {
    label: 'RTX 4090 D 24 GB // BASINKV 256K',
    hw: 'NVIDIA RTX 4090 D 24 GB + 64 GB RAM',
    range: '131–191 tok/s @ 256K',
    rangeBoost: 'DFlash2 投机解码峰值 399 tok/s @ 256K',
    tps: 164.0,
    tpsBoost: 399.0,
    vram: 68,
    ram: 24,
    nvme: 8,
  },
  m5: {
    label: 'APPLE M5 ULTRA // UNIFIED 256K',
    hw: 'Apple M5 Ultra 统一内存架构',
    range: '稳定 105 tok/s @ 256K',
    tps: 105.0,
    vram: 78,
    ram: 18,
    nvme: 4,
  },
};

function initPolyConsole(): void {
  const canvas = document.getElementById('n2k-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const modelEl = document.getElementById('n2k-poly-model')!;
  const tpsEl = document.getElementById('n2k-poly-tps')!;
  const hwEl = document.getElementById('n2k-poly-hw')!;
  const rangeEl = document.getElementById('n2k-poly-range')!;
  const splitEl = document.getElementById('n2k-poly-split')!;
  const dflashBtn = document.getElementById('n2k-dflash-btn') as HTMLButtonElement;

  let cur = '8g';
  let turbo = false;
  const valObj = { tps: 88.0 };

  function sync(): void {
    const p = N2K_POLY[cur];
    const isBoost = turbo && cur === '24g';
    const target = isBoost && p.tpsBoost ? p.tpsBoost : p.tps;
    modelEl.textContent = isBoost ? 'RTX 4090 D // DFLASH2 TURBO 399 TOK/S' : p.label;
    hwEl.textContent = p.hw;
    rangeEl.textContent = isBoost && p.rangeBoost ? p.rangeBoost : p.range;
    splitEl.textContent = `${p.vram}% / ${p.ram}% / ${p.nvme}%`;
    dflashBtn.setAttribute('aria-pressed', String(turbo));
    dflashBtn.textContent = turbo ? 'DFLASH2 TURBO: ON (399)' : 'DFLASH2 TURBO: OFF';

    if (prefersReducedMotion) {
      valObj.tps = target;
      tpsEl.textContent = `${target.toFixed(1)} tok/s`;
    } else {
      gsap.to(valObj, {
        tps: target,
        duration: 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          tpsEl.textContent = `${valObj.tps.toFixed(1)} tok/s`;
        },
      });
    }
  }

  document.querySelectorAll<HTMLButtonElement>('[data-n2k-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      cur = btn.dataset.n2kTier || '8g';
      document.querySelectorAll('[data-n2k-tier]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      sync();
    });
  });

  dflashBtn.addEventListener('click', () => {
    turbo = !turbo;
    if (turbo && cur !== '24g') {
      cur = '24g';
      document.querySelectorAll<HTMLButtonElement>('[data-n2k-tier]').forEach((b) => {
        const hit = b.dataset.n2kTier === '24g';
        b.classList.toggle('is-active', hit);
        b.setAttribute('aria-selected', String(hit));
      });
    }
    sync();
  });

  sync();

  let tick = 0;
  function draw(): void {
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(280, Math.floor(rect.width));
    const ch = Math.max(190, Math.floor(rect.height));
    if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    const p = N2K_POLY[cur];
    const boosted = turbo && cur === '24g';
    tick += boosted ? 2.4 : 1.0;

    // Retro green/teal oscilloscope grid
    ctx.strokeStyle = 'rgba(159, 190, 231, 0.16)';
    ctx.lineWidth = 1;
    for (let x = 0; x < cw; x += 24) {
      ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, ch); ctx.stroke();
    }
    for (let y = 0; y < ch; y += 24) {
      ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(cw, y + 0.5); ctx.stroke();
    }

    // 24 Hardware Expert LED Blocks across top
    const cols = 12;
    const padX = 12;
    const gap = 5;
    const bw = (cw - padX * 2 - gap * (cols - 1)) / cols;
    const hotN = Math.round((p.vram / 100) * 24);
    const warmN = Math.round((p.ram / 100) * 24);

    for (let i = 0; i < 24; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const bx = padX + c * (bw + gap);
      const by = 12 + r * 24;
      const lit = Math.sin(tick * 0.1 + i * 0.7) > (boosted ? 0.0 : 0.35);

      let col = '#9fbee7';
      if (i < hotN) col = '#f68d1f';
      else if (i < hotN + warmN) col = '#ecab37';

      ctx.fillStyle = lit ? col : '#1d2d3a';
      ctx.fillRect(bx, by, bw, 18);
      ctx.strokeStyle = col;
      ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, 17);
    }

    // BasinKV Oscilloscope Curve
    const topY = 74;
    const botY = ch - 18;
    const span = cw - padX * 2;

    // Dense OOM reference line
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#e60012';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(padX, botY);
    ctx.lineTo(padX + span, topY + 6);
    ctx.stroke();
    ctx.restore();

    // BasinKV bright amber/orange trace
    ctx.strokeStyle = '#ecab37';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let s = 0; s <= 36; s++) {
      const r = s / 36;
      const px = padX + r * span;
      const py = botY - Math.pow(r, 0.44) * (botY - topY - 12) * 0.42 + Math.sin(tick * 0.08 + s * 0.5) * 2;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.font = 'bold 10px Arial, sans-serif';
    ctx.fillStyle = '#ff6b77';
    ctx.fillText('DENSE KV (OOM)', padX + span - 92, topY + 14);
    ctx.fillStyle = '#ecab37';
    ctx.fillText('BASINKV SPARSE TRACE OK', padX + span - 144, botY - 6);

    if (!prefersReducedMotion) requestAnimationFrame(draw);
  }
  draw();
}

/* --------------------------------------------------------------------------
   4. Module 2: News Row Accordion + 24 GB Safe Relief
   -------------------------------------------------------------------------- */
function initNewsAndMemory(): void {
  document.querySelectorAll<HTMLElement>('.n2k-news-row').forEach((row) => {
    row.querySelector('.n2k-news-trigger')?.addEventListener('click', () => {
      row.classList.toggle('is-open');
    });
  });

  const ramBtn = document.getElementById('n2k-ram-btn');
  const r2 = document.getElementById('n2k-r2');
  const r3 = document.getElementById('n2k-r3');
  const r4 = document.getElementById('n2k-r4');
  const tot = document.getElementById('n2k-ram-total');
  const note = document.getElementById('n2k-ram-note');
  let relieved = false;

  ramBtn?.addEventListener('click', () => {
    relieved = !relieved;
    if (r2) r2.textContent = relieved ? '7.6 GB' : '8.4 GB';
    if (r3) r3.textContent = relieved ? '1.4 GB' : '2.9 GB';
    if (r4) r4.textContent = relieved ? '0.6 GB' : '4.9 GB';
    if (tot) tot.textContent = relieved ? '14.8 / 24.0 GB (-6.6 GB · 0 AGENTS KILLED)' : '21.4 / 24.0 GB (4 ACTIVE AGENTS PROTECTED)';
    if (note) note.textContent = relieved ? '减压完成！已安全释放 6.6 GB，Claude Code / Codex / Pi / Antigravity 全员保活。' : '检测到 4.9 GB 可回收页，支持一键安全减压防 OOM（绝不杀活跃 Agent）。';
    ramBtn.textContent = relieved ? 'RESTORE LOAD' : 'SAFE RELIEF 减压';
  });
}

/* --------------------------------------------------------------------------
   5. Module 3: Privacy Airlock + Air-Gap 0 B
   -------------------------------------------------------------------------- */
const N2K_AIRLOCK = {
  apikey: {
    raw: `审计密钥 <span class="n2k-tok-red">sk-live-9f8a4c2d7e11b80f</span> 的环境变量读取逻辑，并生成安全轮换脚本。`,
    mid: `审计密钥 <span class="n2k-tok-blue">{{AIRLOCK_KEY_01}}</span> 的环境变量读取逻辑，并生成安全轮换脚本。`,
    out: `[SSE 0.8ms 还原] 已为 <span class="n2k-tok-amber">sk-live-9f8a4c2d7e11b80f</span> 生成轮换补丁，建议接入 Fill-Not-Reveal 金库。`,
    gapMid: `<span class="n2k-tok-red">[AIR-GAP 0 B]</span> 公网物理硬锁已切断，四进程全本地运行。`,
    gapOut: `[纯本地 0 B 完成] 本地模型完成 <span class="n2k-tok-amber">sk-live-9f8a4c2d7e11b80f</span> 审计，公网出站 0 B。`,
    bytes: '1.42 KB (SCRUBBED PLACEHOLDERS ONLY)',
  },
  ip: {
    raw: `检查内网控制面 <span class="n2k-tok-red">10.24.8.19</span> 与备机 <span class="n2k-tok-red">10.24.8.20</span> 的同步抖动。`,
    mid: `检查内网控制面 <span class="n2k-tok-blue">{{AIRLOCK_IP_01}}</span> 与备机 <span class="n2k-tok-blue">{{AIRLOCK_IP_02}}</span> 的同步抖动。`,
    out: `[SSE 0.6ms 还原] 节点 <span class="n2k-tok-amber">10.24.8.19</span> 磁盘刷盘延迟高于 <span class="n2k-tok-amber">10.24.8.20</span>，已定位瓶颈。`,
    gapMid: `<span class="n2k-tok-red">[AIR-GAP 0 B]</span> 内网 IP 拓扑禁止出网，已切换纯本地回环。`,
    gapOut: `[纯本地 0 B 完成] 已完成 <span class="n2k-tok-amber">10.24.8.19</span> 本地诊断，公网出站 0 B。`,
    bytes: '1.18 KB (SCRUBBED PLACEHOLDERS ONLY)',
  },
  codename: {
    raw: `汇总未公开代号 <span class="n2k-tok-red">PROJECT-AETHER-X9</span> 的测试结果并起草周报邮件。`,
    mid: `汇总未公开代号 <span class="n2k-tok-blue">{{AIRLOCK_PROJ_01}}</span> 的测试结果并起草周报邮件。`,
    out: `[SSE 0.9ms 还原] 已生成 <span class="n2k-tok-amber">PROJECT-AETHER-X9</span> 周报草稿，外发前已锁定 SHA-256 哈希。`,
    gapMid: `<span class="n2k-tok-red">[AIR-GAP 0 B]</span> 机密代号零触网，四进程离线运行。`,
    gapOut: `[纯本地 0 B 完成] 本机生成 <span class="n2k-tok-amber">PROJECT-AETHER-X9</span> 报告，原词零离机。`,
    bytes: '1.65 KB (SCRUBBED PLACEHOLDERS ONLY)',
  },
};

function initAirlock(): void {
  const panel = document.getElementById('n2k-airlock-panel');
  const badge = document.getElementById('n2k-airlock-badge');
  const wanBytes = document.getElementById('n2k-wan-bytes');
  const rawEl = document.getElementById('n2k-al-raw');
  const midEl = document.getElementById('n2k-al-mid');
  const outEl = document.getElementById('n2k-al-out');
  const midTitle = document.getElementById('n2k-al-mid-title');
  const outTitle = document.getElementById('n2k-al-out-title');
  const gapBtn = document.getElementById('n2k-airgap-btn') as HTMLButtonElement | null;

  let sc: keyof typeof N2K_AIRLOCK = 'apikey';
  let airgap = false;

  function render(): void {
    const d = N2K_AIRLOCK[sc];
    if (rawEl) rawEl.innerHTML = d.raw;
    if (midEl) midEl.innerHTML = airgap ? d.gapMid : d.mid;
    if (outEl) outEl.innerHTML = airgap ? d.gapOut : d.out;
    panel?.classList.toggle('is-airgap', airgap);
    if (badge) badge.textContent = airgap ? 'AIR-GAP 0 B LOCKED' : 'RAM MASKING ACTIVE';
    if (wanBytes) wanBytes.textContent = airgap ? '0 B (HARD BLOCKED · 4 LOCAL PROCESSES)' : d.bytes;
    if (midTitle) midTitle.textContent = airgap ? '2. 公网通道 [已物理熔断 0 B]' : '2. 气闸出站 [原词永不离机]';
    if (outTitle) outTitle.textContent = airgap ? '3. 纯本地推理闭环 [0 B]' : '3. SSE 流式毫秒级原位还原';
    if (gapBtn) {
      gapBtn.setAttribute('aria-pressed', String(airgap));
      gapBtn.textContent = airgap ? 'AIR-GAP 0 B HARD LOCK: ON' : 'AIR-GAP 0 B HARD LOCK: OFF';
    }
  }

  document.querySelectorAll<HTMLButtonElement>('[data-n2k-sc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sc = (btn.dataset.n2kSc as keyof typeof N2K_AIRLOCK) || 'apikey';
      document.querySelectorAll('[data-n2k-sc]').forEach((b) => b.classList.toggle('is-active', b === btn));
      render();
    });
  });

  gapBtn?.addEventListener('click', () => {
    airgap = !airgap;
    render();
  });

  render();
}

/* --------------------------------------------------------------------------
   6. Module 4: 6 Hardware Systems Tiles + LoCoMo & Linger Benchmark
   -------------------------------------------------------------------------- */
const N2K_HW = [
  { p: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: 41.0, score: 31.5, tier: '≈ Gemini 2.5 Pro', stamp: 'PRO' },
  { p: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6', stamp: 'S4.6' },
  { p: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30.0, score: 54.2, tier: '≈ Claude Sonnet 4.6', stamp: 'S4.6' },
  { p: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50.0, score: 53.9, tier: '≈ Claude Sonnet 4.6', stamp: 'S4.6' },
  { p: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68.0, score: 53.9, tier: '≈ Claude Sonnet 4.6', stamp: 'S4.6' },
  { p: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6', stamp: 'OPUS', flag: true },
];

const N2K_LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, win: true },
  { name: 'Zep', val: 94.7 },
  { name: 'Mem0', val: 92.5 },
  { name: 'Hindsight', val: 92.0 },
  { name: 'GPT-4o-mini', val: 72.9 },
  { name: 'OpenAI Memory', val: 52.9 },
];

const N2K_LINGER = [
  { name: 'Inkling 2 Mini (RTX 5060 8 GB)', val: 55.6, txt: '55.6% (20/36)', win: true },
  { name: 'GPT-5.6-Sol', val: 41.7, txt: '41.7%' },
  { name: 'GPT-5.6-Luna', val: 22.2, txt: '22.2%' },
];

function initBenchmarks(): void {
  const grid = document.getElementById('n2k-systems-grid');
  const locomoEl = document.getElementById('n2k-locomo-bars');
  const lingerEl = document.getElementById('n2k-linger-bars');

  function render(filter: string): void {
    if (!grid) return;
    const rows = filter === 'all' ? N2K_HW : N2K_HW.filter((r) => r.p === filter);
    grid.innerHTML = rows
      .map(
        (r) => `
      <article class="n2k-sys-tile ${r.flag ? 'n2k-sys-tile--flagship' : ''}">
        <div class="n2k-sys-top">
          <span class="n2k-sys-name">${r.name}</span>
          <span class="n2k-esrb-rating">${r.stamp}</span>
        </div>
        <span class="n2k-sys-model">${r.model}</span>
        <div class="n2k-sys-tps">${r.tps} <small style="font-size:11px">tok/s</small></div>
        <div class="n2k-sys-meta">
          <span>SimplexAI ${r.score}</span>
          <strong>${r.tier}</strong>
        </div>
      </article>`
      )
      .join('');
  }

  document.querySelectorAll<HTMLButtonElement>('[data-n2k-hw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-n2k-hw]').forEach((b) => b.classList.toggle('is-active', b === btn));
      render(btn.dataset.n2kHw || 'all');
    });
  });
  render('all');

  if (locomoEl) {
    locomoEl.innerHTML = N2K_LOCOMO.map(
      (i) => `
      <div class="n2k-led-row ${i.win ? 'n2k-led-row--win' : ''}">
        <div class="n2k-led-row__top"><span>${i.name}</span><span>${i.val.toFixed(1)}%</span></div>
        <div class="n2k-led-track"><div class="n2k-led-fill" style="width:${i.val}%"></div></div>
      </div>`
    ).join('');
  }

  if (lingerEl) {
    lingerEl.innerHTML = N2K_LINGER.map(
      (i) => `
      <div class="n2k-led-row ${i.win ? 'n2k-led-row--win' : ''}">
        <div class="n2k-led-row__top"><span>${i.name}</span><span>${i.txt}</span></div>
        <div class="n2k-led-track"><div class="n2k-led-fill" style="width:${(i.val / 65) * 100}%"></div></div>
      </div>`
    ).join('');
  }
}

/* --------------------------------------------------------------------------
   7. Module 5: 4-Platform Installer + Ed25519 Dry-Run + SHA-256 Hash Lock + Poll
   -------------------------------------------------------------------------- */
const N2K_OS: Record<string, { cmd: string; meta: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'macOS Apple Silicon (.dmg) · 免 sudo · 支持 LINGERX_DRY_RUN=1 · 升级保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    meta: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 内置 PowerShell & Git Bash，无需 WSL。',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 校验 · 升级保留 ~/.lingerx。',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/downloads#mobile  # Android .apk / iOS TestFlight',
    meta: 'Android (.apk) + iOS TestFlight 原生伴侣，随时审批 SHA-256 外发哈希锁。',
  },
};

function initInstallAndPoll(): void {
  const cmdInput = document.getElementById('n2k-cmd-input') as HTMLInputElement | null;
  const osMeta = document.getElementById('n2k-os-meta');
  const copyBtn = document.getElementById('n2k-copy-btn');
  let os = 'macos';

  document.querySelectorAll<HTMLButtonElement>('[data-n2k-os]').forEach((btn) => {
    btn.addEventListener('click', () => {
      os = btn.dataset.n2kOs || 'macos';
      document.querySelectorAll('[data-n2k-os]').forEach((b) => b.classList.toggle('is-active', b === btn));
      if (cmdInput) cmdInput.value = N2K_OS[os].cmd;
      if (osMeta) osMeta.textContent = N2K_OS[os].meta;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(N2K_OS[os].cmd);
    } catch {
      cmdInput?.select();
    }
    copyBtn.textContent = 'COPIED!';
    setTimeout(() => {
      copyBtn.textContent = 'COPY';
    }, 1500);
  });

  const dryBtn = document.getElementById('n2k-dryrun-btn');
  const dryOut = document.getElementById('n2k-dryrun-out');
  let timer: number | null = null;
  dryBtn?.addEventListener('click', () => {
    if (!dryOut) return;
    if (timer) window.clearInterval(timer);
    const lines = [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[EDGE WORKER] Fetching Ed25519 signature manifest for v0.13.0...',
      '[PINNED KEY]  a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[VERIFY]      Ed25519 Fail-Closed Signature == VALID',
      '[SHA-256]     Payload digest verified · No sudo / No UAC required',
      '[DRY-RUN OK]  ~/.lingerx preserved · 0 side effects.',
    ];
    if (prefersReducedMotion) {
      dryOut.textContent = lines.join('\n');
      return;
    }
    let i = 0;
    dryOut.textContent = lines[0];
    timer = window.setInterval(() => {
      i++;
      if (i >= lines.length) {
        if (timer) window.clearInterval(timer);
        return;
      }
      dryOut.textContent += '\n' + lines[i];
      dryOut.scrollTop = dryOut.scrollHeight;
    }, 200);
  });

  // SHA-256 Hash Lock Card
  const box = document.getElementById('n2k-hashlock-box');
  const status = document.getElementById('n2k-hl-status');
  const pay = document.getElementById('n2k-hl-payload');
  const act = document.getElementById('n2k-hl-act');
  const verdict = document.getElementById('n2k-hl-verdict');
  const CLEAN_P = '{"target":"release-v0.13.0","airgap":true,"cloud_usd":0}';
  const BAD_P = '{"target":"release-v0.13.0","airgap":true,"cloud_usd":9}';
  const CLEAN_H = '7c3a9f2e10b8d4c6a5e1f8b3d2c9a4e7f0b1d6c8a3e5f2b9d4c7a1e8f3b0d5c2';
  const BAD_H = 'f18e2b4d90c3a7e51d6b8f2a4c9e03d7b5a2f8c1e4d6a9b0c3f7e2d1a8b4c6e9';
  let tampered = false;

  document.getElementById('n2k-hl-approve')?.addEventListener('click', () => {
    if (!box || !status || !verdict) return;
    if (tampered) {
      box.classList.remove('is-approved');
      box.classList.add('is-tampered');
      status.textContent = 'STATUS: CIRCUIT BREAKER TRIPPED!';
      verdict.textContent = '拒签熔断：检测到 1-Byte 篡改，SHA-256 哈希失配，外发指令已被 Fail-Closed 拦截！';
      return;
    }
    box.classList.remove('is-tampered');
    box.classList.add('is-approved');
    status.textContent = 'STATUS: APPROVED & RELEASED';
    verdict.textContent = '验签通过：SHA-256 载荷哈希锁逐位匹配，已安全放行！';
  });

  document.getElementById('n2k-hl-tamper')?.addEventListener('click', () => {
    if (!box || !status || !pay || !act || !verdict) return;
    tampered = true;
    box.classList.remove('is-approved');
    box.classList.add('is-tampered');
    pay.textContent = BAD_P;
    act.textContent = BAD_H;
    status.textContent = 'STATUS: 1-BYTE TAMPER MELTDOWN!';
    verdict.textContent = '熔断警报：载荷末尾 0→9 篡改 1 字节，SHA-256 立即雪崩失配，内核强制阻断外发！';
  });

  document.getElementById('n2k-hl-reset')?.addEventListener('click', () => {
    if (!box || !status || !pay || !act || !verdict) return;
    tampered = false;
    box.classList.remove('is-approved', 'is-tampered');
    pay.textContent = CLEAN_P;
    act.textContent = CLEAN_H;
    status.textContent = 'STATUS: READY FOR APPROVAL';
    verdict.textContent = '哈希逐位一致：点击 APPROVE 放行，或点击 TAMPER 注入 1 字节篡改触发熔断。';
  });

  // Right-rail Operator's Poll
  const pollForm = document.getElementById('n2k-poll-form');
  const pollRes = document.getElementById('n2k-poll-result');
  const votes = { moe: 46, wiki: 31, airgap: 23 };
  pollForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const checked = pollForm.querySelector<HTMLInputElement>('input[name="n2k-poll"]:checked');
    const key = (checked?.value as keyof typeof votes) || 'moe';
    votes[key] += 2;
    const sum = votes.moe + votes.wiki + votes.airgap;
    const p1 = Math.round((votes.moe / sum) * 100);
    const p2 = Math.round((votes.wiki / sum) * 100);
    const p3 = 100 - p1 - p2;
    if (pollRes) {
      pollRes.textContent = `投票已记录！12 GB 125B (${p1}%) · Wiki (${p2}%) · Air-Gap (${p3}%)`;
    }
  });
}

function initScroll(): void {
  if (prefersReducedMotion) return;
  document.querySelectorAll<HTMLElement>('.n2k-reveal').forEach((plate) => {
    gsap.from(plate, {
      y: 16,
      duration: 0.45,
      ease: 'power2.out',
      scrollTrigger: { trigger: plate, start: 'top 90%', once: true },
    });
  });
}

initHeroCircuitCanvas();
initPolyConsole();
initNewsAndMemory();
initAirlock();
initBenchmarks();
initInstallAndPoll();
initScroll();

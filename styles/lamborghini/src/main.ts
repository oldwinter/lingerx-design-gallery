import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   1. NAVIGATION DRAWER
   ========================================================= */
function initMenuDrawer(): void {
  const btn = document.getElementById('menu-toggle-btn');
  const drawer = document.getElementById('nav-drawer');
  if (!btn || !drawer) return;

  btn.addEventListener('click', () => {
    const open = drawer.hasAttribute('hidden');
    if (open) drawer.removeAttribute('hidden');
    else drawer.setAttribute('hidden', '');
    btn.setAttribute('aria-expanded', String(open));
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      drawer.setAttribute('hidden', '');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* =========================================================
   2. HERO Y-LIGHT AERODYNAMIC TUNNEL & HEX GRID CANVAS (60fps)
   ========================================================= */
function initHeroCanvas(): void {
  const canvas = document.getElementById('lambo-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const pauseBtn = document.getElementById('lambo-pause-btn');
  const pauseIcon = document.getElementById('lambo-pause-icon');
  const progressBar = document.getElementById('lambo-hero-progress');

  let paused = prefersReducedMotion;
  let w = 0;
  let h = 0;
  let t = 0;
  let raf = 0;

  pauseBtn?.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.setAttribute('aria-pressed', String(paused));
    if (pauseIcon) pauseIcon.textContent = paused ? '▶' : '❚❚';
    if (!paused) loop();
  });

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(t);
  };

  const drawHex = (cx: number, cy: number, r: number) => {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI / 3) * i - Math.PI / 6;
      const x = cx + r * Math.cos(ang);
      const y = cy + r * Math.sin(ang);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  };

  const draw = (time: number) => {
    // True uncompromising #000000 void
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    // Subtle hexagonal wireframe field on the right half
    const hexR = 34;
    const dx = hexR * Math.sqrt(3);
    const dy = hexR * 1.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let row = 0; row * dy < h + hexR; row++) {
      for (let col = Math.floor((w * 0.42) / dx); col * dx < w + hexR; col++) {
        const cx = col * dx + (row % 2 ? dx / 2 : 0);
        const cy = row * dy;
        drawHex(cx, cy, hexR - 3);
      }
    }

    // Supercar Y-Shaped Light Signature (Right Focal)
    const ox = w * 0.78;
    const oy = h * 0.42;
    const scale = Math.min(w, h) * 0.34;
    const pulse = 0.7 + 0.3 * Math.sin(time * 2.2);

    ctx.save();
    ctx.translate(ox, oy);
    ctx.strokeStyle = `rgba(255, 192, 0, ${0.42 + pulse * 0.48})`;
    ctx.lineWidth = 2.5;

    // Main Y-stem & angular forks (12-degree aerodynamic sweep)
    ctx.beginPath();
    ctx.moveTo(-scale * 0.85, scale * 0.14);
    ctx.lineTo(-scale * 0.12, 0);
    ctx.lineTo(scale * 0.48, -scale * 0.56);
    ctx.moveTo(-scale * 0.12, 0);
    ctx.lineTo(scale * 0.52, scale * 0.48);
    ctx.stroke();

    // Inner white core filament
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.55 + pulse * 0.45})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-scale * 0.8, scale * 0.13);
    ctx.lineTo(-scale * 0.12, 0);
    ctx.lineTo(scale * 0.44, -scale * 0.52);
    ctx.moveTo(-scale * 0.12, 0);
    ctx.lineTo(scale * 0.48, scale * 0.44);
    ctx.stroke();

    // Concentric rotating telemetry hexagons
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    drawHex(-scale * 0.12, 0, scale * 0.28 + Math.sin(time) * 6);
    ctx.strokeStyle = 'rgba(255, 192, 0, 0.22)';
    drawHex(-scale * 0.12, 0, scale * 0.52);
    ctx.restore();

    // High-speed horizontal aerodynamic flow streaks
    for (let i = 0; i < 14; i++) {
      const y = h * (0.12 + (i / 14) * 0.72);
      const speed = 120 + (i % 4) * 55;
      const len = 70 + (i % 3) * 60;
      const x = ((time * speed + i * 190) % (w + len * 2)) - len;
      ctx.strokeStyle = i % 5 === 0 ? 'rgba(255, 192, 0, 0.45)' : 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = i % 5 === 0 ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, y - 6);
      ctx.stroke();
    }

    if (progressBar) {
      const pct = ((time * 8) % 100).toFixed(1);
      progressBar.style.width = `${Math.max(12, Number(pct))}%`;
    }
  };

  const loop = () => {
    if (paused) return;
    t += 0.016;
    draw(t);
    raf = requestAnimationFrame(loop);
  };

  window.addEventListener('resize', resize);
  resize();
  if (!paused) loop();
  window.addEventListener('beforeunload', () => cancelAnimationFrame(raf));
}

/* =========================================================
   3. POWERTRAIN POLYSTRATA + BASINKV HUD
   ========================================================= */
interface DriveMode {
  id: string;
  model: string;
  ctx: string;
  tps: number;
  tpsBoost: number;
  caption: string;
  hot: string;
  warm: string;
  cold: string;
  hotR: number;
  warmR: number;
  coldR: number;
}

const DRIVE_MODES: Record<string, DriveMode> = {
  '8gb': {
    id: '8gb',
    model: 'STRADA // QWEN4-35B-A3B',
    ctx: 'BASINKV 128K SPARSE',
    tps: 88.4,
    tpsBoost: 88.4,
    caption: '消费级 8 GB 显存开启 BasinKV 稀疏长上下文，实测 82–94 tok/s @ 128K',
    hot: '62% · 8 GB VRAM',
    warm: '30% · SYSTEM RAM',
    cold: '8% · NVME PREFETCH',
    hotR: 0.62,
    warmR: 0.3,
    coldR: 0.08,
  },
  '12gb': {
    id: '12gb',
    model: 'SPORT // QWEN3.8-FLASH-NEXT 125B',
    ctx: 'BASINKV 128K SPARSE',
    tps: 45.5,
    tpsBoost: 45.5,
    caption: 'RTX 3060 12 GB + 64 GB RAM 协同驱动 125B Claude 级旗舰模型',
    hot: '28% · 12 GB VRAM',
    warm: '54% · 64 GB RAM',
    cold: '18% · NVME ZERO-BLOCK',
    hotR: 0.28,
    warmR: 0.54,
    coldR: 0.18,
  },
  '24gb': {
    id: '24gb',
    model: 'CORSA // RTX 4090 D 24 GB + DFLASH2',
    ctx: 'BASINKV 256K SPARSE',
    tps: 191.0,
    tpsBoost: 399.0,
    caption: 'RTX 4090 D 24 GB @ 256K：标准 131–191 tok/s，DFlash2 峰值 399 tok/s',
    hot: '74% · 24 GB VRAM',
    warm: '22% · 64 GB RAM',
    cold: '4% · NVME PREFETCH',
    hotR: 0.74,
    warmR: 0.22,
    coldR: 0.04,
  },
  m5: {
    id: 'm5',
    model: 'V12 // APPLE M5 ULTRA UNIFIED',
    ctx: 'BASINKV 256K STEADY',
    tps: 105.0,
    tpsBoost: 105.0,
    caption: 'Apple M5 Ultra 统一内存直连 PolyStrata，256K 上下文稳定 105 tok/s',
    hot: '88% · UNIFIED MEM',
    warm: '12% · SHARED POOL',
    cold: '0% · ZERO SWAP',
    hotR: 0.88,
    warmR: 0.12,
    coldR: 0.0,
  },
};

function initPowertrain(): void {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-drive]'));
  const boost = document.getElementById('l-dflash-toggle') as HTMLInputElement | null;
  const modelEl = document.getElementById('l-poly-model');
  const ctxEl = document.getElementById('l-poly-ctx');
  const tpsEl = document.getElementById('l-tps-num');
  const capEl = document.getElementById('l-hw-caption');
  const hotEl = document.getElementById('l-hot-val');
  const warmEl = document.getElementById('l-warm-val');
  const coldEl = document.getElementById('l-cold-val');

  let cur = DRIVE_MODES['12gb'];
  const anim = { tps: cur.tps };

  const apply = (id: string) => {
    cur = DRIVE_MODES[id] || DRIVE_MODES['12gb'];
    tabs.forEach((b) => {
      const on = b.dataset.drive === id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    if (modelEl) modelEl.textContent = cur.model;
    if (ctxEl) ctxEl.textContent = cur.ctx;
    if (capEl) capEl.textContent = cur.caption;
    if (hotEl) hotEl.textContent = cur.hot;
    if (warmEl) warmEl.textContent = cur.warm;
    if (coldEl) coldEl.textContent = cur.cold;

    const target = boost?.checked ? cur.tpsBoost : cur.tps;
    if (prefersReducedMotion) {
      anim.tps = target;
      if (tpsEl) tpsEl.textContent = target >= 100 ? String(Math.round(target)) : target.toFixed(1);
    } else {
      gsap.to(anim, {
        tps: target,
        duration: 0.5,
        ease: 'power2.out',
        onUpdate: () => {
          if (tpsEl) {
            tpsEl.textContent = anim.tps >= 100 ? String(Math.round(anim.tps)) : anim.tps.toFixed(1);
          }
        },
      });
    }
  };

  tabs.forEach((t) => t.addEventListener('click', () => apply(t.dataset.drive || '12gb')));
  boost?.addEventListener('change', () => apply(cur.id));

  // Cockpit Tachometer & Cylinder Bank Canvas
  const canvas = document.getElementById('lambo-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let frame = 0;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const render = () => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    // Angular telemetry grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Left: Hexagonal Rev Dial
    const cx = Math.min(120, w * 0.22);
    const cy = h * 0.48;
    const rad = Math.min(72, w * 0.15);
    const ratio = Math.min(1, anim.tps / 400);

    ctx.strokeStyle = '#313131';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, Math.PI * 0.75, Math.PI * 2.25);
    ctx.stroke();

    ctx.strokeStyle = '#FFC000';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * ratio));
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '24px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(anim.tps)}`, cx, cy + 6);
    ctx.fillStyle = '#7D7D7D';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText('TOK/S', cx, cy + 22);
    ctx.textAlign = 'left';

    // Right: 3-Bank MoE Expert Telemetry Bars + BasinKV Waveform
    const rx = cx + rad + 28;
    const rw = Math.max(100, w - rx - 20);
    const banks = [
      { label: 'HOT VRAM', r: cur.hotR, y: 34, color: '#FFC000' },
      { label: 'WARM RAM', r: cur.warmR, y: 78, color: '#FFFFFF' },
      { label: 'COLD NVME', r: cur.coldR, y: 122, color: '#7D7D7D' },
    ];

    banks.forEach((b, bi) => {
      ctx.fillStyle = '#7D7D7D';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText(b.label, rx, b.y - 6);

      const segs = 16;
      const sw = rw / segs - 3;
      const lit = Math.round(b.r * segs);
      for (let i = 0; i < segs; i++) {
        const flicker = 0.72 + 0.28 * Math.sin(frame * 0.1 + i * 0.5 + bi);
        ctx.fillStyle = i < lit ? b.color : '#202020';
        ctx.globalAlpha = i < lit ? flicker : 1;
        ctx.fillRect(rx + i * (sw + 3), b.y, Math.max(3, sw), 16);
      }
      ctx.globalAlpha = 1;
    });

    // BasinKV Curve
    const gy = h - 34;
    ctx.fillStyle = '#29ABE2';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText('BASINKV SPARSE KV TELEMETRY', rx, 174);

    ctx.strokeStyle = '#29ABE2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 36; i++) {
      const p = i / 36;
      const x = rx + p * rw;
      const y = gy - (1 - Math.exp(-p * 3.6)) * 56 + Math.sin(p * 11 - frame * 0.09) * 2.5;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.lineWidth = 1;

    if (!prefersReducedMotion) {
      frame += 1;
      requestAnimationFrame(render);
    }
  };

  window.addEventListener('resize', resize);
  resize();
  render();
}

/* =========================================================
   4. PRIVACY AIRLOCK + 20PX AIR-GAP SWITCH + OOM RELIEF
   ========================================================= */
const L_SCENES: Record<string, { raw: string; wire: string; restore: string; bytes: string }> = {
  apikey: {
    raw: `curl -H "X-API-Key: <span class="l-sec">sk-live-77f2d0a9e4c18b30</span>" https://core.bank.internal/tx`,
    wire: `curl -H "X-API-Key: <span class="l-tok">{{RAM_MASK_KEY_01}}</span>" https://core.bank.internal/tx`,
    restore: `# SSE STREAM IN-PLACE RESTORE (ZERO DISK TRACE)\nAPI_KEY="<span class="l-ok">sk-live-77f2d0a9e4c18b30</span>"`,
    bytes: '412 B',
  },
  ip: {
    raw: `rsync -avz /telemetry/ ops@<span class="l-sec">10.24.8.19</span>:/srv/cluster-04/`,
    wire: `rsync -avz /telemetry/ ops@<span class="l-tok">{{INTERNAL_NODE_01}}</span>:/srv/cluster-04/`,
    restore: `# LOCAL TERMINAL EXECUTION RESTORED\nTARGET_NODE="<span class="l-ok">10.24.8.19</span>" # VOLATILE RAM CLEARED`,
    bytes: '368 B',
  },
  codename: {
    raw: `分析 <span class="l-sec">Project-Revuelto-AI</span> 在 <span class="l-sec">LAB-SANTAGATA-03</span> 的端到端延时`,
    wire: `分析 <span class="l-tok">{{CODENAME_01}}</span> 在 <span class="l-tok">{{SITE_02}}</span> 的端到端延时`,
    restore: `# SAVED TO LOCAL MEMORY WIKI (LOCOMO 95.0%)\n- <span class="l-ok">Project-Revuelto-AI</span> @ <span class="l-ok">LAB-SANTAGATA-03</span>`,
    bytes: '296 B',
  },
};

function initAirlock(): void {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-lscene]'));
  const sw = document.getElementById('l-airgap-switch') as HTMLInputElement | null;
  const panel = document.getElementById('l-airgap-panel');
  const badge = document.getElementById('l-airgap-badge');
  const bytesEl = document.getElementById('l-airgap-bytes');
  const copyEl = document.getElementById('l-airgap-copy');
  const rawEl = document.getElementById('l-raw-code');
  const wireEl = document.getElementById('l-wire-code');
  const resEl = document.getElementById('l-restore-code');
  const wireCard = document.getElementById('l-wire-card');
  const wireKicker = document.getElementById('l-wire-kicker');
  const wireBadge = document.getElementById('l-wire-badge');
  const wireTitle = document.getElementById('l-wire-title');
  const auditVal = document.getElementById('l-audit-val');
  const replayBtn = document.getElementById('l-replay-btn');

  let scene = 'apikey';

  const draw = (anim = false) => {
    const s = L_SCENES[scene] || L_SCENES.apikey;
    const locked = Boolean(sw?.checked);

    btns.forEach((b) => b.classList.toggle('is-active', b.dataset.lscene === scene));
    if (rawEl) rawEl.innerHTML = s.raw;
    if (resEl) resEl.innerHTML = s.restore;

    panel?.classList.toggle('is-locked', locked);
    wireCard?.classList.toggle('is-airgap', locked);

    if (locked) {
      if (badge) badge.textContent = 'AIR-GAP 0 B LOCKED';
      if (bytesEl) bytesEl.textContent = 'EGRESS: 0 B';
      if (copyEl) copyEl.textContent = '硬锁已激活：所有公网出站已断开，四进程 100% 跑在本机 PolyStrata 引擎。';
      if (wireKicker) wireKicker.textContent = 'STAGE 02 // AIR-GAP KILL SWITCH';
      if (wireBadge) wireBadge.textContent = '0 B BLOCKED';
      if (wireTitle) wireTitle.textContent = '公网链路物理级熔断';
      if (wireEl) {
        wireEl.innerHTML = `<span class="l-sec">[AIR-GAP LOCKED]</span> OUTBOUND SOCKETS TERMINATED\nEXTERNAL EGRESS : 0 B\nACTIVE ROUTER   : POLYSTRATA LOCAL 127.0.0.1\nPROCESSES       : 4 / 4 PURE LOCAL`;
      }
      if (auditVal) auditVal.textContent = '五类透明审计 · 0 B AIR-GAP HARD LOCK';
    } else {
      if (badge) badge.textContent = 'CLOUD SANITIZED';
      if (bytesEl) bytesEl.textContent = `EGRESS: ${s.bytes}`;
      if (copyEl) copyEl.textContent = '开启后强制四进程回落本地 PolyStrata 推理，外发字节硬归零 0 B。';
      if (wireKicker) wireKicker.textContent = 'STAGE 02 // OUTBOUND WIRE';
      if (wireBadge) wireBadge.textContent = 'REDACTED';
      if (wireTitle) wireTitle.textContent = '脱敏占位符载荷';
      if (wireEl) wireEl.innerHTML = s.wire;
      if (auditVal) auditVal.textContent = `五类透明审计 · ${s.bytes} REDACTED`;
    }

    if (anim && !prefersReducedMotion) {
      gsap.fromTo('.chamber-card', { y: 6 }, { y: 0, duration: 0.3, stagger: 0.07 });
    }
  };

  btns.forEach((b) => b.addEventListener('click', () => { scene = b.dataset.lscene || 'apikey'; draw(true); }));
  sw?.addEventListener('change', () => draw(true));
  replayBtn?.addEventListener('click', () => draw(true));
  draw(false);

  const oomBtn = document.getElementById('l-oom-btn');
  let freed = false;
  oomBtn?.addEventListener('click', () => {
    freed = !freed;
    oomBtn.textContent = freed ? '已释放 3.5 GB · 活跃 AGENT 保活 ✓' : '一键安全减压 (18.6 → 15.1 GB)';
  });
}

/* =========================================================
   5. BENCHMARKS + LOCOMO 95% + LINGER BENCHMARK
   ========================================================= */
const L_HW = [
  { p: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, score: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { p: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { p: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, score: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6' },
];

const L_LOCOMO = [
  { name: 'LingerX Memory Wiki', v: 95.0, p1: true },
  { name: 'Zep', v: 94.7, p1: false },
  { name: 'Mem0', v: 92.5, p1: false },
  { name: 'Hindsight', v: 92.0, p1: false },
  { name: 'GPT-4o-mini', v: 72.9, p1: false },
  { name: 'OpenAI Memory', v: 52.9, p1: false },
];

const L_LINGER = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', v: 55.6, label: '55.6% (20/36)', p1: true },
  { name: 'GPT-5.6-Sol', v: 41.7, label: '41.7%', p1: false },
  { name: 'GPT-5.6-Luna', v: 22.2, label: '22.2%', p1: false },
];

function initBenchmarks(): void {
  const tbody = document.getElementById('l-bench-tbody');
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-lhw]'));

  const render = (f: string) => {
    if (!tbody) return;
    const rows = f === 'all' ? L_HW : L_HW.filter((r) => r.p === f);
    tbody.innerHTML = rows
      .map(
        (r) => `<tr>
        <td><strong>${r.hw}</strong></td>
        <td><code>${r.model}</code></td>
        <td>
          <div class="l-bar-row">
            <div class="l-bar-bg"><div class="l-bar-fill" style="width:${Math.round((r.tps / 130) * 100)}%"></div></div>
            <span>${r.tps} tok/s</span>
          </div>
        </td>
        <td>${r.score.toFixed(1)}</td>
        <td><span class="micro-badge">${r.tier}</span></td>
      </tr>`
      )
      .join('');
  };

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.toggle('is-active', x === b));
      render(b.dataset.lhw || 'all');
    });
  });
  render('all');

  const locEl = document.getElementById('l-locomo-bars');
  if (locEl) {
    locEl.innerHTML = L_LOCOMO.map(
      (i) => `<div class="tbar-item ${i.p1 ? 'is-p1' : ''}">
        <div class="tbar-head"><span class="tbar-name">${i.name}</span><span>${i.v.toFixed(1)}%</span></div>
        <div class="tbar-track"><div class="tbar-fill" style="width:${i.v}%"></div></div>
      </div>`
    ).join('');
  }

  const lbEl = document.getElementById('l-linger-bars');
  if (lbEl) {
    lbEl.innerHTML = L_LINGER.map(
      (i) => `<div class="tbar-item ${i.p1 ? 'is-p1' : ''}">
        <div class="tbar-head"><span class="tbar-name">${i.name}</span><span>${i.label}</span></div>
        <div class="tbar-track"><div class="tbar-fill" style="width:${Math.round((i.v / 65) * 100)}%"></div></div>
      </div>`
    ).join('');
  }
}

/* =========================================================
   6. PIT LANE INSTALL + ED25519 DRY-RUN + SHA-256 LOCK
   ========================================================= */
const L_PLATS: Record<string, { meta: string; cmd: string; dry: string[] }> = {
  macos: {
    meta: 'APPLE SILICON (.DMG) · NO SUDO · PRESERVES ~/.LINGERX',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dry: [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[EDGE] CLOUDFLARE WORKER ED25519 FAIL-CLOSED GATE',
      '[KEY ] a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[SIG ] lingerx-v0.13.0-darwin-arm64.dmg.sig -> VERIFIED',
      '[SHA ] SHA-256 MATCHED · ~/.lingerx PRESERVED',
      '[OK  ] 0 SIDE EFFECTS · READY FOR IGNITION',
    ],
  },
  windows: {
    meta: 'WINDOWS X64 (SETUP.EXE / PORTABLE.ZIP) · POWERSHELL + GIT BASH BUNDLED · NO WSL / NO UAC',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    dry: [
      'PS> $env:LINGERX_DRY_RUN="1"; irm https://lingerx.oldwinter.top/install.ps1 | iex',
      '[EDGE] CLOUDFLARE WORKER ED25519 FAIL-CLOSED GATE',
      '[KEY ] a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[SIG ] lingerx-v0.13.0-win64-setup.exe.sig -> VERIFIED',
      '[ENV ] BUNDLED POWERSHELL + GIT BASH OK · NO WSL · NO UAC',
      '[OK  ] 0 SIDE EFFECTS · READY FOR IGNITION',
    ],
  },
  linux: {
    meta: 'LINUX X64 (.TAR.GZ / DOCKER COMPOSE) · USER-SPACE · SHA-256 ENFORCED',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dry: [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[EDGE] CLOUDFLARE WORKER ED25519 FAIL-CLOSED GATE',
      '[KEY ] a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[SIG ] lingerx-v0.13.0-linux-x86_64.tar.gz.sig -> VERIFIED',
      '[SHA ] SHA-256 MATCHED · DOCKER COMPOSE READY',
      '[OK  ] 0 SIDE EFFECTS · READY FOR IGNITION',
    ],
  },
  mobile: {
    meta: 'ANDROID (.APK) + IOS TESTFLIGHT · LAN ENCRYPTED PAIRING',
    cmd: 'https://lingerx.oldwinter.top/mobile  # Android APK & iOS TestFlight',
    dry: [
      '$ lingerx mobile verify --version v0.13.0',
      '[EDGE] CLOUDFLARE WORKER ED25519 FAIL-CLOSED GATE',
      '[KEY ] a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[SIG ] lingerx-v0.13.0-android.apk.sig -> VERIFIED',
      '[OK  ] LAN PAIRING SIGNATURE VERIFIED · ZERO RELAY',
    ],
  },
};

function initPitLane(): void {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-lplat]'));
  const metaEl = document.getElementById('l-plat-meta');
  const cmdEl = document.getElementById('l-cmd-code');
  const copyBtn = document.getElementById('l-copy-btn');
  const dryBtn = document.getElementById('l-dryrun-btn');
  const dryOut = document.getElementById('l-dryrun-out');

  let curPlat = 'macos';
  let timers: number[] = [];

  const setPlat = (k: string) => {
    curPlat = k;
    const cfg = L_PLATS[k] || L_PLATS.macos;
    btns.forEach((b) => b.classList.toggle('is-active', b.dataset.lplat === k));
    if (metaEl) metaEl.textContent = cfg.meta;
    if (cmdEl) cmdEl.textContent = cfg.cmd;
    if (dryOut) dryOut.textContent = cfg.dry.join('\n');
  };

  btns.forEach((b) => b.addEventListener('click', () => setPlat(b.dataset.lplat || 'macos')));

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(L_PLATS[curPlat].cmd);
    } catch {
      // ignore in headless
    }
    copyBtn.textContent = 'COPIED ✓';
    window.setTimeout(() => (copyBtn.textContent = 'COPY COMMAND'), 1500);
  });

  dryBtn?.addEventListener('click', () => {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
    const lines = L_PLATS[curPlat].dry;
    if (!dryOut) return;
    if (prefersReducedMotion) {
      dryOut.textContent = lines.join('\n');
      return;
    }
    dryOut.textContent = '';
    lines.forEach((ln, idx) => {
      timers.push(
        window.setTimeout(() => {
          dryOut.textContent += (idx === 0 ? '' : '\n') + ln;
        }, idx * 200)
      );
    });
  });

  // SHA-256 Lock Card
  const card = document.getElementById('l-sha-card');
  const statusEl = document.getElementById('l-sha-status');
  const payloadEl = document.getElementById('l-sha-payload');
  const liveEl = document.getElementById('l-hash-live');
  const logEl = document.getElementById('l-sha-log');
  const approveBtn = document.getElementById('l-sha-approve');
  const tamperBtn = document.getElementById('l-sha-tamper');
  const resetBtn = document.getElementById('l-sha-reset');

  const CLEAN_P = '{"channel":"release-ops","action":"deploy_v0130","airlock":"strict","egress_bytes":0}';
  const TAMPER_P = '{"channel":"release-ops","action":"deploy_v0131","airlock":"strict","egress_bytes":0}';
  const CLEAN_H = '3a91c0f8e4d27b65104e89a2c7f1d03568b4e2a9f7c103d85e2a4b6c9d0f1e23';
  const TAMPER_H = 'f802d4e19b7a63c50128f4d9e6a3c071b54829e0a1d6f3c8472b5e90a1d4f682';
  let tampered = false;

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      card?.classList.remove('is-approved');
      card?.classList.add('is-tripped');
      if (statusEl) statusEl.textContent = 'KILL SWITCH TRIPPED';
      if (logEl) logEl.textContent = 'BLOCKED: SHA-256 HASH MISMATCH · LAUNCH ABORTED';
      return;
    }
    card?.classList.remove('is-tripped');
    card?.classList.add('is-approved');
    if (statusEl) statusEl.textContent = 'LAUNCH AUTHORIZED';
    if (logEl) logEl.textContent = 'VERIFIED: SHA-256 EXACT MATCH · PAYLOAD SIGNED & RELEASED';
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    card?.classList.remove('is-approved');
    card?.classList.add('is-tripped');
    if (statusEl) statusEl.textContent = '1-BYTE TAMPER DETECTED';
    if (payloadEl) payloadEl.textContent = TAMPER_P;
    if (liveEl) liveEl.textContent = TAMPER_H;
    if (logEl) logEl.textContent = 'KILL SWITCH: v0130 -> v0131 1-BYTE MUTATION · FAIL-CLOSED TRIPPED';
  });

  resetBtn?.addEventListener('click', () => {
    tampered = false;
    card?.classList.remove('is-approved', 'is-tripped');
    if (statusEl) statusEl.textContent = 'STANDBY';
    if (payloadEl) payloadEl.textContent = CLEAN_P;
    if (liveEl) liveEl.textContent = CLEAN_H;
    if (logEl) logEl.textContent = 'TELEMETRY: AWAITING OPERATOR IGNITION · 1-BIT DIFF = KILL SWITCH';
  });
}

function initScrollMotion(): void {
  if (prefersReducedMotion) return;

  gsap.from('.mode-tab', {
    y: 16,
    duration: 0.45,
    stagger: 0.06,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.drive-mode-grid',
      start: 'top 90%',
      once: true,
    },
  });

  gsap.from('.podium-card', {
    y: 20,
    duration: 0.55,
    stagger: 0.1,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.podium-grid',
      start: 'top 88%',
      once: true,
    },
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initMenuDrawer();
  initHeroCanvas();
  initPowertrain();
  initAirlock();
  initBenchmarks();
  initPitLane();
  initScrollMotion();
});

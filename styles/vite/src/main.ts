import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================
 * 1. NAVIGATION, MOBILE MENU & ⌘K QUICK JUMP PALETTE
 * ============================================================ */
function initChrome() {
  const burger = document.getElementById('v-burger');
  const mobileMenu = document.getElementById('v-mobile-menu');
  const searchBtn = document.getElementById('v-search-trigger');
  const modal = document.getElementById('v-cmdk-modal');
  const closeBtn = document.getElementById('v-cmdk-close');

  if (burger && mobileMenu) {
    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!open));
      mobileMenu.hidden = open;
    });
    mobileMenu.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        burger.setAttribute('aria-expanded', 'false');
        mobileMenu.hidden = true;
      });
    });
  }

  function setModal(open: boolean) {
    if (!modal) return;
    modal.hidden = !open;
  }

  searchBtn?.addEventListener('click', () => setModal(true));
  closeBtn?.addEventListener('click', () => setModal(false));
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) setModal(false);
  });
  modal?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => setModal(false));
  });

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      setModal(Boolean(modal?.hidden));
    } else if (e.key === 'Escape' && modal && !modal.hidden) {
      setModal(false);
    }
  });

  // Hero quick install tabs
  const heroCmds: Record<string, string> = {
    sh: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    ps1: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    dry: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  };
  const heroTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.v-install-tab[data-hero-os]'));
  const heroCmdEl = document.getElementById('v-hero-cmd');
  const heroCopyBtn = document.getElementById('v-hero-copy');

  heroTabs.forEach((t) => {
    t.addEventListener('click', () => {
      const key = t.dataset.heroOs || 'sh';
      heroTabs.forEach((btn) => {
        const active = btn === t;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      if (heroCmdEl) heroCmdEl.textContent = heroCmds[key];
    });
  });

  heroCopyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(heroCmdEl?.textContent || '');
    } catch {
      // ignore
    }
    heroCopyBtn.textContent = 'Copied';
    window.setTimeout(() => {
      heroCopyBtn.textContent = 'Copy';
    }, 1500);
  });
}

/* ============================================================
 * 2. HERO ISOMETRIC DIAMOND PRISM CANVAS (60fps)
 * ============================================================ */
function initVitePrismCanvas() {
  const canvas = document.getElementById('vite-prism-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    w = canvas!.clientWidth || 540;
    h = canvas!.clientHeight || 390;
    canvas!.width = Math.round(w * dpr);
    canvas!.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  const layers = [
    { name: 'ED25519 FAIL-CLOSED', dy: -94, color: '#d8b4fe' },
    { name: 'PRIVACY AIRLOCK 0 B', dy: -32, color: '#a855f7' },
    { name: 'MEMORY WIKI · 95.0%', dy: 30, color: '#8b5cf6' },
    { name: 'POLYSTRATA · 399 tok/s', dy: 92, color: '#6b1eb9' },
  ];

  let t = 0;
  function drawIsoDiamond(cx: number, cy: number, rx: number, ry: number, stroke: string, fill: string) {
    ctx!.beginPath();
    ctx!.moveTo(cx, cy - ry);
    ctx!.lineTo(cx + rx, cy);
    ctx!.lineTo(cx, cy + ry);
    ctx!.lineTo(cx - rx, cy);
    ctx!.closePath();
    ctx!.fillStyle = fill;
    ctx!.fill();
    ctx!.strokeStyle = stroke;
    ctx!.lineWidth = 1.2;
    ctx!.stroke();
  }

  function render(isStatic = true) {
    ctx!.clearRect(0, 0, w, h);

    // Subtle hairline architectural grid
    ctx!.strokeStyle = 'rgba(59, 52, 64, 0.55)';
    ctx!.lineWidth = 1;
    const step = 36;
    for (let x = 0; x < w; x += step) {
      ctx!.beginPath();
      ctx!.moveTo(x, 0);
      ctx!.lineTo(x, h);
      ctx!.stroke();
    }
    for (let y = 0; y < h; y += step) {
      ctx!.beginPath();
      ctx!.moveTo(0, y);
      ctx!.lineTo(w, y);
      ctx!.stroke();
    }

    const cx = w * 0.5;
    const cy = h * 0.52;

    // Electric violet ambient glow behind stack
    const glow = ctx!.createRadialGradient(cx, cy, 12, cx, cy, Math.min(w, h) * 0.48);
    glow.addColorStop(0, 'rgba(155, 93, 229, 0.34)');
    glow.addColorStop(0.5, 'rgba(107, 30, 185, 0.14)');
    glow.addColorStop(1, 'rgba(20, 18, 26, 0)');
    ctx!.fillStyle = glow;
    ctx!.fillRect(0, 0, w, h);

    // Central vertical optical fiber beam
    ctx!.strokeStyle = 'rgba(216, 180, 254, 0.45)';
    ctx!.lineWidth = 1.5;
    ctx!.beginPath();
    ctx!.moveTo(cx, cy - 135);
    ctx!.lineTo(cx, cy + 135);
    ctx!.stroke();

    // Draw stacked isometric diamonds bottom-to-top
    const rx = Math.min(132, w * 0.28);
    const ry = rx * 0.44;

    for (let i = layers.length - 1; i >= 0; i--) {
      const layer = layers[i];
      const bob = Math.sin(t * 1.4 + i * 0.9) * 4;
      const ly = cy + layer.dy + bob;

      drawIsoDiamond(cx, ly, rx, ry, layer.color, 'rgba(22, 23, 29, 0.82)');
      drawIsoDiamond(cx, ly, rx * 0.62, ry * 0.62, 'rgba(255, 255, 255, 0.22)', 'rgba(107, 30, 185, 0.22)');

      // Traveling signal dot along diamond edge
      const p = (t * 0.35 + i * 0.27) % 1;
      const seg = Math.floor(p * 4);
      const f = (p * 4) % 1;
      const pts = [
        [cx, ly - ry],
        [cx + rx, ly],
        [cx, ly + ry],
        [cx - rx, ly],
      ];
      const a = pts[seg];
      const b = pts[(seg + 1) % 4];
      const px = a[0] + (b[0] - a[0]) * f;
      const py = a[1] + (b[1] - a[1]) * f;

      ctx!.beginPath();
      ctx!.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx!.fillStyle = '#ffffff';
      ctx!.fill();

      // Callout tag on right or left
      const rightSide = i % 2 === 0;
      const lx = rightSide ? cx + rx + 14 : cx - rx - 14;
      ctx!.font = '400 10.5px "JetBrains Mono", monospace';
      ctx!.fillStyle = '#d8b4fe';
      ctx!.textAlign = rightSide ? 'left' : 'right';
      if (w > 420) {
        ctx!.fillText(layer.name, lx, ly + 4);
      }
    }
    ctx!.textAlign = 'left';

    if (!isStatic) {
      t += 0.018;
    }
  }

  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic), { onResize: resize });
}

/* ============================================================
 * 3. INTERACTIVE MODULE 1: POLYSTRATA + BASINKV
 * ============================================================ */
interface VitePolyProfile {
  id: string;
  speedBase: number;
  speedDflash: number;
  hw: string;
  ctx: string;
  model: string;
  split: string;
  vram: number;
  ram: number;
  nvme: number;
}

const VITE_POLY: Record<string, VitePolyProfile> = {
  '8gb': {
    id: '8gb',
    speedBase: 88,
    speedDflash: 94,
    hw: '消费级 8 GB VRAM + 32 GB RAM',
    ctx: '128K',
    model: 'Qwen4-35B-A3B · 82–94 tok/s',
    split: 'VRAM 42% / RAM 44% / NVMe 14%',
    vram: 0.42,
    ram: 0.44,
    nvme: 0.14,
  },
  '12gb': {
    id: '12gb',
    speedBase: 45.5,
    speedDflash: 64.2,
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    ctx: '128K',
    model: 'Qwen3.8-Flash-Next (125B) · ¥0.00',
    split: 'VRAM 34% / RAM 52% / NVMe 14%',
    vram: 0.34,
    ram: 0.52,
    nvme: 0.14,
  },
  '24gb': {
    id: '24gb',
    speedBase: 191,
    speedDflash: 399,
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    ctx: '256K',
    model: 'BasinKV 131–191 tok/s · DFlash2 399',
    split: 'VRAM 76% / RAM 20% / NVMe 4%',
    vram: 0.76,
    ram: 0.2,
    nvme: 0.04,
  },
  m5: {
    id: 'm5',
    speedBase: 105,
    speedDflash: 105,
    hw: 'Apple M5 Ultra Unified Memory',
    ctx: '256K',
    model: '稳态 105 tok/s · 零磁盘换出',
    split: 'Unified GPU 84% / RAM 16% / NVMe 0%',
    vram: 0.84,
    ram: 0.16,
    nvme: 0.0,
  },
};

function initPolyModule() {
  const canvas = document.getElementById('v-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.v-tier-tab[data-poly]'));
  const dflash = document.getElementById('v-dflash-toggle') as HTMLInputElement | null;
  const speedEl = document.getElementById('v-poly-speed');
  const hwEl = document.getElementById('v-poly-hw');
  const ctxEl = document.getElementById('v-poly-ctx');
  const modelEl = document.getElementById('v-poly-model');
  const splitEl = document.getElementById('v-poly-split');

  let active = VITE_POLY['12gb'];
  const animNum = { v: active.speedBase };

  function selectProfile(id: string) {
    active = VITE_POLY[id] || VITE_POLY['12gb'];
    tabs.forEach((b) => {
      const m = b.dataset.poly === id;
      b.classList.toggle('is-active', m);
      b.setAttribute('aria-selected', String(m));
    });

    const boosted = Boolean(dflash?.checked) && id === '24gb';
    const target = boosted ? active.speedDflash : active.speedBase;

    if (hwEl) hwEl.textContent = active.hw;
    if (ctxEl) ctxEl.textContent = active.ctx;
    if (modelEl) modelEl.textContent = boosted ? 'DFlash2 投机解码峰值 · ¥0.00' : active.model;
    if (splitEl) splitEl.textContent = active.split;

    if (prefersReducedMotion) {
      animNum.v = target;
      if (speedEl) speedEl.textContent = String(target);
    } else {
      gsap.to(animNum, {
        v: target,
        duration: 0.5,
        ease: 'power2.out',
        onUpdate: () => {
          if (speedEl) speedEl.textContent = animNum.v >= 100 ? Math.round(animNum.v).toString() : animNum.v.toFixed(1);
        },
      });
    }
  }

  tabs.forEach((b) => b.addEventListener('click', () => selectProfile(b.dataset.poly || '12gb')));
  dflash?.addEventListener('change', () => {
    if (dflash.checked && active.id !== '24gb') {
      selectProfile('24gb');
    } else {
      selectProfile(active.id);
    }
  });

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    w = canvas!.clientWidth || 500;
    h = canvas!.clientHeight || 270;
    canvas!.width = Math.round(w * dpr);
    canvas!.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  let tick = 0;
  function render(isStatic = true) {
    ctx!.clearRect(0, 0, w, h);

    // Hairline matrix background
    ctx!.strokeStyle = 'rgba(59, 52, 64, 0.5)';
    ctx!.lineWidth = 1;
    for (let x = 20; x < w; x += 40) {
      ctx!.beginPath();
      ctx!.moveTo(x, 0);
      ctx!.lineTo(x, h);
      ctx!.stroke();
    }

    const rows = [
      { label: 'HOT_EXPERTS  // GPU VRAM', val: active.vram, y: 42, color: '#c084fc' },
      { label: 'WARM_EXPERTS // SYSTEM RAM', val: active.ram, y: 98, color: '#9333ea' },
      { label: 'COLD_EXPERTS // NVMe ZERO-BLOCK', val: active.nvme, y: 154, color: '#6b1eb9' },
    ];

    const padX = 18;
    const barW = w - padX * 2;

    rows.forEach((r, idx) => {
      ctx!.font = '400 10.5px "JetBrains Mono", monospace';
      ctx!.fillStyle = '#b9b9bb';
      ctx!.fillText(`${r.label} [${Math.round(r.val * 100)}%]`, padX, r.y - 8);

      ctx!.strokeStyle = '#3b3440';
      ctx!.strokeRect(padX, r.y, barW, 20);

      const fw = Math.max(4, barW * r.val);
      ctx!.fillStyle = r.color;
      ctx!.globalAlpha = r.val > 0 ? 0.78 : 0.12;
      ctx!.fillRect(padX + 1, r.y + 1, fw - 2, 18);
      ctx!.globalAlpha = 1;

      if (r.val > 0) {
        const speedMul = dflash?.checked && active.id === '24gb' ? 2.2 : 1;
        for (let k = 0; k < 3; k++) {
          const p = (tick * 0.42 * speedMul + k * 0.33 + idx * 0.15) % 1;
          const sx = padX + 4 + p * Math.max(12, fw - 10);
          ctx!.fillStyle = '#ffffff';
          ctx!.fillRect(sx, r.y + 6, 6, 8);
        }
      }
    });

    // BasinKV oscilloscope trace
    const baseY = h - 18;
    const topY = 202;
    ctx!.font = '400 10.5px "JetBrains Mono", monospace';
    ctx!.fillStyle = '#867e8e';
    ctx!.fillText('BASINKV_SPARSE_KV_TRACE (128K–256K)', padX, topY - 4);

    ctx!.beginPath();
    for (let x = 0; x <= barW; x += 4) {
      const nx = x / barW;
      const curve = Math.exp(-nx * 4.2) * 0.8 + Math.exp(-Math.pow((nx - 0.9) * 5.2, 2)) * 0.9;
      const osc = Math.sin(nx * 18 + tick * 2.6) * 0.05;
      const py = baseY - Math.min(1, Math.max(0.06, curve + osc)) * (baseY - topY - 4);
      if (x === 0) ctx!.moveTo(padX + x, py);
      else ctx!.lineTo(padX + x, py);
    }
    ctx!.strokeStyle = '#d8b4fe';
    ctx!.lineWidth = 1.8;
    ctx!.stroke();

    if (!isStatic) {
      tick += 0.02;
    }
  }

  selectProfile('12gb');
  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic), { onResize: resize });
}

/* ============================================================
 * 4. INTERACTIVE MODULE 2: PRIVACY AIRLOCK + AIR-GAP 0 B
 * ============================================================ */
const VITE_SCENES: Record<string, { raw: string; masked: string; restored: string; hl: string; bytes: string }> = {
  apikey: {
    raw: `export STRIPE_KEY=<span class="v-hl-sec">sk-live-88f1c9a0e42b77d1</span>\nlingerx run "核对本月账单异常"`,
    masked: `export STRIPE_KEY=<span class="v-hl-tok">[RAM_MASK_KEY_01]</span>\nlingerx run "核对本月账单异常"`,
    restored: 'SSE 流式原位还原完成 → ',
    hl: 'sk-live-88f1c9a0e42b77d1 (仅存在于易失内存)',
    bytes: '412 B',
  },
  ip: {
    raw: `ssh ops@<span class="v-hl-sec">10.24.8.19</span> "pg_stat_activity --top 5"\n# 堡垒机白名单: <span class="v-hl-sec">10.24.0.4</span>`,
    masked: `ssh ops@<span class="v-hl-tok">[RAM_MASK_IP_01]</span> "pg_stat_activity --top 5"\n# 堡垒机白名单: <span class="v-hl-tok">[RAM_MASK_IP_02]</span>`,
    restored: '诊断指令已还原内网拓扑 → ',
    hl: '10.24.8.19 / 10.24.0.4',
    bytes: '368 B',
  },
  codename: {
    raw: `汇总未公开芯片 <span class="v-hl-sec">Project-Helios-Q4</span> 流片报告，\n准备发给 <span class="v-hl-sec">ApexSemi-Tier1</span>。`,
    masked: `汇总未公开芯片 <span class="v-hl-tok">[RAM_MASK_PROJ_01]</span> 流片报告，\n准备发给 <span class="v-hl-tok">[RAM_MASK_ORG_02]</span>。`,
    restored: '摘要已同步本机 Memory Wiki 并还原 → ',
    hl: 'Project-Helios-Q4 · ApexSemi-Tier1',
    bytes: '446 B',
  },
};

function initAirlockModule() {
  const term = document.getElementById('v-airlock-term');
  const wire = document.getElementById('v-al-wire');
  const rawEl = document.getElementById('v-al-raw');
  const maskedEl = document.getElementById('v-al-masked');
  const restoredEl = document.getElementById('v-al-restored');
  const midTitle = document.getElementById('v-al-mid-title');
  const bytesEl = document.getElementById('v-al-bytes');
  const summaryEl = document.getElementById('v-al-summary');
  const modeEl = document.getElementById('v-al-mode');
  const airgapBtn = document.getElementById('v-airgap-btn');
  const airgapLabel = document.getElementById('v-airgap-label');
  const replayBtn = document.getElementById('v-al-replay');
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.v-scene-tab[data-scene]'));

  let current = 'apikey';
  let airgapped = false;
  let timer: number | null = null;

  function render(animate = false) {
    const sc = VITE_SCENES[current] || VITE_SCENES.apikey;
    if (timer) window.clearTimeout(timer);

    if (rawEl) rawEl.innerHTML = sc.raw;

    term?.classList.toggle('is-airgapped', airgapped);
    wire?.classList.toggle('is-blocked', airgapped);
    airgapBtn?.classList.toggle('is-locked', airgapped);
    airgapBtn?.setAttribute('aria-pressed', String(airgapped));

    if (airgapped) {
      if (airgapLabel) airgapLabel.textContent = 'AIR-GAP 0 B: LOCKED';
      if (midTitle) midTitle.textContent = 'OUTBOUND WIRE（四进程硬锁已切断）';
      if (bytesEl) bytesEl.textContent = 'OUTBOUND 0 B';
      if (maskedEl) maskedEl.innerHTML = `<span class="v-hl-sec">[SOCKET_BLOCKED]</span> 所有公网出站已硬阻断（0 B）。\n四核心进程全部锁定 127.0.0.1 本地 PolyStrata 推理。`;
      if (summaryEl) summaryEl.textContent = 'Network Activity (5类): 公网出站 0 B · 纯本地离线';
      if (modeEl) modeEl.textContent = 'MODE: AIRGAP_0B';
    } else {
      if (airgapLabel) airgapLabel.textContent = 'AIR-GAP 0 B: OFF';
      if (midTitle) midTitle.textContent = 'OUTBOUND WIRE（脱敏占位符）';
      if (bytesEl) bytesEl.textContent = '0 B SECRET';
      if (maskedEl) maskedEl.innerHTML = sc.masked;
      if (summaryEl) summaryEl.textContent = `Network Activity (5类): 公网出站 ${sc.bytes} · 敏感词 0 B`;
      if (modeEl) modeEl.textContent = 'MODE: AIRLOCK_MASK';
    }

    const doneHtml = `${sc.restored}<span class="v-hl-ok">${sc.hl}</span>`;
    if (animate && !prefersReducedMotion && restoredEl) {
      restoredEl.textContent = 'streaming SSE chunks... restoring volatile RAM map...';
      timer = window.setTimeout(() => {
        restoredEl.innerHTML = doneHtml;
      }, 260);
    } else if (restoredEl) {
      restoredEl.innerHTML = doneHtml;
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      current = tab.dataset.scene || 'apikey';
      tabs.forEach((t) => {
        const m = t === tab;
        t.classList.toggle('is-active', m);
        t.setAttribute('aria-selected', String(m));
      });
      render(true);
    });
  });

  airgapBtn?.addEventListener('click', () => {
    airgapped = !airgapped;
    render(true);
  });

  replayBtn?.addEventListener('click', () => render(true));
  render(false);
}

/* ============================================================
 * 5. INTERACTIVE MODULE 3: 6-TIER HARDWARE MATRIX & LOCOMO 95%
 * ============================================================ */
const VITE_HW = [
  { p: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: 31.5, eq: '≈ Gemini 2.5 Pro', flagship: false },
  { p: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: 53.4, eq: '≈ Claude Sonnet 4.6', flagship: false },
  { p: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: 54.2, eq: '≈ Claude Sonnet 4.6', flagship: false },
  { p: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: 53.9, eq: '≈ Claude Sonnet 4.6', flagship: false },
  { p: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: 53.9, eq: '≈ Claude Sonnet 4.6', flagship: false },
  { p: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: 58.8, eq: '≈ Claude Opus 4.6', flagship: true },
];

function initBenchmarksModule() {
  const matrix = document.getElementById('v-hw-matrix');
  const filters = Array.from(document.querySelectorAll<HTMLButtonElement>('.v-filter-btn[data-hw-filter]'));
  if (!matrix) return;

  function renderMatrix(f: string) {
    const list = f === 'all' ? VITE_HW : VITE_HW.filter((x) => x.p === f);
    matrix!.innerHTML = list
      .map((item) => {
        const pct = Math.min(100, Math.round((item.speed / 128.5) * 100));
        return `
          <article class="v-hw-cell ${item.flagship ? 'is-flagship' : ''}">
            <div class="v-hw-cell__top">
              <span class="v-eyebrow">${item.p === 'mac' ? 'APPLE SILICON' : 'NVIDIA CUDA'}</span>
              <span class="v-hw-cell__tier">${item.eq}</span>
            </div>
            <h3>${item.name}</h3>
            <p class="v-hw-cell__model">${item.model}</p>
            <div class="v-hw-cell__speed">${item.speed}<span>tok/s</span></div>
            <div class="v-hw-cell__bar"><i style="width:${pct}%"></i></div>
            <div class="v-hw-cell__foot">
              <span>SimplexAI: ${item.score}</span>
              <span>¥0.00 / Token</span>
            </div>
          </article>
        `;
      })
      .join('');
  }

  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      filters.forEach((b) => {
        const a = b === btn;
        b.classList.toggle('is-active', a);
        b.setAttribute('aria-selected', String(a));
      });
      renderMatrix(btn.dataset.hwFilter || 'all');
    });
  });

  renderMatrix('all');

  const bars = Array.from(document.querySelectorAll<HTMLElement>('.v-bar-rail i[data-w]'));
  if (prefersReducedMotion) {
    bars.forEach((b) => {
      b.style.width = `${b.dataset.w}%`;
    });
  } else {
    bars.forEach((b) => {
      gsap.to(b, {
        width: `${b.dataset.w}%`,
        duration: 0.8,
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
 * 6. INTERACTIVE MODULE 4: INSTALL + DRY_RUN + SHA-256 LOCK
 * ============================================================ */
const VITE_OS_CMDS: Record<string, { cmd: string; note: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'macOS Apple Silicon (.dmg) · 免 sudo · 保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，无需 WSL',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 校验',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top  # Android .apk & iOS TestFlight',
    note: 'Android (.apk) + iOS TestFlight · 移动端审批与遥测伴侣',
  },
};

function initInstallAndHashLock() {
  const osTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.v-install-tab[data-os]'));
  const cmdEl = document.getElementById('v-cmd-text');
  const noteEl = document.getElementById('v-cmd-note');
  const copyBtn = document.getElementById('v-cmd-copy');
  const dryBtn = document.getElementById('v-run-dry') as HTMLButtonElement | null;
  const dryOut = document.getElementById('v-dryrun-out');

  osTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const k = tab.dataset.os || 'macos';
      osTabs.forEach((t) => {
        const m = t === tab;
        t.classList.toggle('is-active', m);
        t.setAttribute('aria-selected', String(m));
      });
      if (cmdEl) cmdEl.textContent = VITE_OS_CMDS[k].cmd;
      if (noteEl) noteEl.textContent = VITE_OS_CMDS[k].note;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(cmdEl?.textContent || '');
    } catch {
      // ignore
    }
    copyBtn.textContent = 'Copied';
    window.setTimeout(() => {
      copyBtn.textContent = 'Copy';
    }, 1500);
  });

  const dryLines = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[edge]   Cloudflare Worker 返回 v0.13.0 release manifest & Ed25519 .sig',
    '[pubkey] a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
    '[verify] Ed25519 Fail-Closed 签名校验通过 (0x00 OK)',
    '[sha256] 二进制摘要核验一致 · 保留现有 ~/.lingerx/wiki 与配置',
    '[done]   DRY_RUN 结束：零写入、免 sudo / 免 UAC，可安全安装。',
  ];

  let timer: number | null = null;
  dryBtn?.addEventListener('click', () => {
    if (!dryOut) return;
    if (timer) window.clearInterval(timer);
    if (prefersReducedMotion) {
      dryOut.textContent = dryLines.join('\n');
      return;
    }
    dryOut.textContent = '';
    dryBtn.disabled = true;
    let i = 0;
    timer = window.setInterval(() => {
      dryOut.textContent += (i > 0 ? '\n' : '') + dryLines[i];
      i += 1;
      if (i >= dryLines.length) {
        if (timer) window.clearInterval(timer);
        dryBtn.disabled = false;
      }
    }, 200);
  });

  // SHA-256 Approval Card
  const card = document.getElementById('v-approval-card');
  const badge = document.getElementById('v-approval-badge');
  const payloadEl = document.getElementById('v-approval-payload');
  const lockedEl = document.getElementById('v-hash-locked');
  const liveEl = document.getElementById('v-hash-live');
  const msgEl = document.getElementById('v-approval-msg');
  const btnApprove = document.getElementById('v-btn-approve') as HTMLButtonElement | null;
  const btnTamper = document.getElementById('v-btn-tamper');
  const btnReset = document.getElementById('v-btn-reset');

  const CLEAN_PAYLOAD = `{
  "event": "prod.webhook.dispatch",
  "release": "v0.13.0",
  "agent": "Codex",
  "airlock_verified": true,
  "outbound_secret_bytes": 0
}`;
  const TAMPERED_PAYLOAD = `{
  "event": "prod.webhook.dispatch",
  "release": "v0.13.0",
  "agent": "Codex",
  "airlock_verified": true,
  "outbound_secret_bytes": 1
}`;
  const CLEAN_SHA = '9c41f7e0b2a84d31f5c6e809a1d74b23c8e5f901a3d4b6e78c20f1a4d5b7e912';
  const TAMPERED_SHA = 'd17a30f84e29c5b106fa82d4e79c13b05f4a8e21d9c6b037a8e4f1c2b905d63a';

  let tampered = false;

  function reset() {
    tampered = false;
    card?.classList.remove('is-approved', 'is-tampered');
    if (badge) badge.textContent = 'PENDING APPROVAL';
    if (payloadEl) payloadEl.textContent = CLEAN_PAYLOAD;
    if (lockedEl) lockedEl.textContent = CLEAN_SHA;
    if (liveEl) liveEl.textContent = CLEAN_SHA;
    if (msgEl) msgEl.textContent = '载荷哈希一致：可安全点击「批准放行」，或点击「模拟 1 字节篡改熔断」测试防篡改拦截。';
    if (btnApprove) btnApprove.disabled = false;
  }

  btnApprove?.addEventListener('click', () => {
    if (tampered) return;
    card?.classList.remove('is-tampered');
    card?.classList.add('is-approved');
    if (badge) badge.textContent = 'APPROVED · SHA-256 MATCH';
    if (msgEl) msgEl.textContent = '✓ 外发载荷 SHA-256 字节级一致，审批通过并写入本机透明审计日志。';
  });

  btnTamper?.addEventListener('click', () => {
    tampered = true;
    card?.classList.remove('is-approved');
    card?.classList.add('is-tampered');
    if (badge) badge.textContent = 'TRIPPED · HASH MISMATCH';
    if (payloadEl) payloadEl.textContent = TAMPERED_PAYLOAD;
    if (liveEl) liveEl.textContent = TAMPERED_SHA;
    if (msgEl) msgEl.textContent = '✖ 检测到 1 字节篡改（0 → 1），SHA-256 哈希失配！外发请求已 Fail-Closed 熔断，批准按钮已锁死。';
    if (btnApprove) btnApprove.disabled = true;
  });

  btnReset?.addEventListener('click', reset);
  reset();
}

function initScrollMotion() {
  if (prefersReducedMotion) return;
  gsap.utils.toArray<HTMLElement>('.v-floating-term, .v-testimonial-card, .v-approval-card').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 18 },
      {
        y: 0,
        duration: 0.55,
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
  initChrome();
  initVitePrismCanvas();
  initPolyModule();
  initAirlockModule();
  initBenchmarksModule();
  initInstallAndHashLock();
  initScrollMotion();
});

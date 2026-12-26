import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. HERO QUICK-INSTALL CAPTURE & LIVE LEDGER CANVAS                         */
/* -------------------------------------------------------------------------- */
function initHeroCaptureAndCanvas() {
  const input = document.getElementById('hero-cmd-input') as HTMLInputElement | null;
  const copyBtn = document.getElementById('hero-copy-btn');
  const switches = document.querySelectorAll<HTMLButtonElement>('.mini-os-switch');

  const cmds: Record<string, string> = {
    unix: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    win: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  };

  switches.forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.heroOs || 'unix';
      switches.forEach((b) => b.classList.toggle('is-active', b === btn));
      if (input) input.value = cmds[k];
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(input?.value || cmds.unix);
    } catch {
      // ignore in headless
    }
    copyBtn.textContent = '已复制到剪贴板 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制一行安装命令';
    }, 1800);
  });

  // Hero 60fps Canvas: Financial-Ledger Local Throughput vs Cloud Spend Flatline (¥0.00)
  const canvas = document.getElementById('ramp-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let t = 0;

  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    w = Math.max(240, rect.width);
    h = Math.max(180, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function render() {
    if (!ctx) return;
    t += REDUCED_MOTION ? 0 : 0.025;
    ctx.clearRect(0, 0, w, h);

    // Ledger rules
    ctx.strokeStyle = '#dfdddb';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const y = Math.round((h / 5) * i) + 0.5;
      ctx.beginPath();
      ctx.moveTo(16, y);
      ctx.lineTo(w - 16, y);
      ctx.stroke();
    }

    // Precision ledger bars representing local token throughput
    const cols = w < 460 ? 18 : 30;
    const pad = 20;
    const gap = 5;
    const bw = Math.max(4, (w - pad * 2 - gap * (cols - 1)) / cols);
    const floor = h - 26;

    for (let i = 0; i < cols; i++) {
      const norm = i / (cols - 1);
      const val =
        0.34 +
        norm * 0.44 +
        Math.sin(t * 1.4 + i * 0.35) * 0.08 +
        Math.cos(t * 0.9 - i * 0.2) * 0.05;
      const bh = Math.max(16, val * (h - 70));
      const x = pad + i * (bw + gap);
      const isPeak = i >= cols - 4;
      ctx.fillStyle = isPeak ? '#e4f222' : '#1a1919';
      ctx.fillRect(x, floor - bh, bw, bh);
      if (isPeak) {
        ctx.strokeStyle = '#0c0a08';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, floor - bh + 0.5, bw - 1, bh - 1);
      }
    }

    // Flatline ¥0.00 Cloud API spend baseline
    ctx.strokeStyle = '#6d6c6b';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pad, floor);
    ctx.lineTo(w - pad, floor);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillStyle = '#0c0a08';
    ctx.fillText('LOCAL TOK/S (PEAK 399)', pad, 18);
    ctx.fillStyle = '#6d6c6b';
    ctx.fillText('CLOUD API SPEND: ¥0.00', Math.max(pad + 170, w - 175), 18);

    if (!REDUCED_MOTION) {
      requestAnimationFrame(render);
    }
  }

  resize();
  render();
  window.addEventListener('resize', resize);
}

/* -------------------------------------------------------------------------- */
/* 2. POLYSTRATA + BASINKV LEDGER ROUTER                                      */
/* -------------------------------------------------------------------------- */
interface RampPolyProfile {
  model: string;
  hw: string;
  tps: string;
  dflashTps?: string;
  sub: string;
  desc: string;
  vram: string;
  ram: string;
  nvme: string;
  ctx: string;
  canDFlash: boolean;
  hotRatio: number;
  warmRatio: number;
  coldRatio: number;
}

const RAMP_TIERS: Record<string, RampPolyProfile> = {
  '8gb': {
    model: 'Qwen4-35B-A3B',
    hw: ' · 消费级 8 GB 显存 + 32 GB RAM',
    tps: '82–94 tok/s',
    sub: '稳态本地生成速率 · BasinKV 128K 稀疏卸载',
    desc: 'BasinKV 稀疏上下文卸载让消费级 8 GB 显存也能稳定驾驭 128K 长上下文，吞吐飙至 82–94 tok/s，云端费用 ¥0.00。',
    vram: '7.3 / 8 GB (42%)',
    ram: '19.6 / 32 GB (44%)',
    nvme: '14% · 0 ms stall',
    ctx: '128K 稀疏卸载',
    canDFlash: false,
    hotRatio: 0.42,
    warmRatio: 0.44,
    coldRatio: 0.14,
  },
  '12gb': {
    model: 'Qwen3.8-Flash-Next (125B)',
    hw: ' · RTX 3060 12 GB + 64 GB RAM',
    tps: '45.5 tok/s',
    sub: '稳态本地生成速率 · BasinKV 128K 三级分层',
    desc: '热专家锁定在 12 GB GPU VRAM，温专家由 64 GB 系统 RAM 流水线调度，冷专家按需零阻塞预取自 NVMe，全程云端 Token 费 ¥0.00。',
    vram: '10.8 / 12 GB (18%)',
    ram: '46.4 / 64 GB (56%)',
    nvme: '26% · 0 ms stall',
    ctx: '128K 三级分层',
    canDFlash: false,
    hotRatio: 0.18,
    warmRatio: 0.56,
    coldRatio: 0.26,
  },
  '24gb': {
    model: 'Qwen4-35B-A3B',
    hw: ' · RTX 4090 D 24 GB + 64 GB RAM',
    tps: '131–191 tok/s',
    dflashTps: '399 tok/s',
    sub: '256K 超长上下文 · 支持 DFlash2 投机解码',
    desc: 'RTX 4090 D 24 GB 稳态达 131–191 tok/s @ 256K；启用 DFlash2 投机解码后并行验证草稿 Token，峰值冲至 399 tok/s。',
    vram: '21.6 / 24 GB (76%)',
    ram: '18.2 / 64 GB (20%)',
    nvme: '4% · 0 ms stall',
    ctx: '256K 超长上下文',
    canDFlash: true,
    hotRatio: 0.76,
    warmRatio: 0.2,
    coldRatio: 0.04,
  },
  m5: {
    model: 'Qwen4-35B-A3B',
    hw: ' · Apple M5 Ultra 统一内存',
    tps: '105 tok/s',
    sub: '256K 统一内存零拷贝稳态吞吐',
    desc: 'Apple M5 Ultra 统一内存消除 PCIe 拷贝开销，256K 长上下文全程维持 105 tok/s 静音流畅输出。',
    vram: 'Unified UMA (88%)',
    ram: 'Zero-Copy Pool (12%)',
    nvme: '0% · 全内存常驻',
    ctx: '256K 统一内存',
    canDFlash: false,
    hotRatio: 0.88,
    warmRatio: 0.12,
    coldRatio: 0.0,
  },
};

function initRampPolyStrata() {
  const tabs = document.querySelectorAll<HTMLButtonElement>('#polystrata .tier-tab');
  const dflashBtn = document.getElementById('ramp-dflash-btn') as HTMLButtonElement | null;
  const modelEl = document.getElementById('ramp-poly-model');
  const hwEl = document.getElementById('ramp-poly-hw');
  const descEl = document.getElementById('ramp-poly-desc');
  const tpsEl = document.getElementById('ramp-poly-tps');
  const subEl = document.getElementById('ramp-poly-sub');
  const vramEl = document.getElementById('ramp-vram');
  const ramEl = document.getElementById('ramp-ram');
  const nvmeEl = document.getElementById('ramp-nvme');
  const ctxEl = document.getElementById('ramp-ctx');

  let cur = RAMP_TIERS['12gb'];
  let dflashOn = false;

  function sync() {
    if (modelEl) modelEl.textContent = dflashOn && cur.canDFlash ? `${cur.model} + DFlash2` : cur.model;
    if (hwEl) hwEl.textContent = cur.hw;
    if (descEl) descEl.textContent = cur.desc;
    if (tpsEl) tpsEl.textContent = dflashOn && cur.dflashTps ? `${cur.dflashTps} (峰值)` : cur.tps;
    if (subEl) subEl.textContent = cur.sub;
    if (vramEl) vramEl.textContent = cur.vram;
    if (ramEl) ramEl.textContent = cur.ram;
    if (nvmeEl) nvmeEl.textContent = cur.nvme;
    if (ctxEl) ctxEl.textContent = cur.ctx;

    if (dflashBtn) {
      dflashBtn.disabled = !cur.canDFlash;
      dflashBtn.classList.toggle('is-on', dflashOn && cur.canDFlash);
      if (!cur.canDFlash) {
        dflashBtn.textContent = 'DFlash2：切换至 4090 D 启用';
      } else {
        dflashBtn.textContent = dflashOn ? 'DFlash2 已开启 (399 tok/s)' : '开启 DFlash2 (峰值 399 tok/s)';
      }
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const k = tab.dataset.tier || '12gb';
      cur = RAMP_TIERS[k] || RAMP_TIERS['12gb'];
      if (!cur.canDFlash) dflashOn = false;
      tabs.forEach((t) => {
        const act = t === tab;
        t.classList.toggle('is-active', act);
        t.setAttribute('aria-selected', String(act));
      });
      sync();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    if (!cur.canDFlash) return;
    dflashOn = !dflashOn;
    sync();
  });

  // 60fps Precision Ledger Strata Canvas (White floor, charcoal ink, acid-lime active highlights)
  const canvas = document.getElementById('ramp-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let t = 0;

  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    w = Math.max(240, rect.width);
    h = Math.max(220, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw() {
    if (!ctx) return;
    t += REDUCED_MOTION ? 0 : dflashOn ? 0.055 : 0.025;
    ctx.clearRect(0, 0, w, h);

    const rows = [
      { label: 'HOT · GPU VRAM', y: h * 0.23, ratio: cur.hotRatio, fill: '#1a1919' },
      { label: 'WARM · SYSTEM RAM', y: h * 0.52, ratio: cur.warmRatio, fill: '#6d6c6b' },
      { label: 'COLD · NVME PREFETCH', y: h * 0.81, ratio: Math.max(0.06, cur.coldRatio), fill: '#b8b4af' },
    ];

    const leftX = 24;
    const barStart = 24;
    const barMax = w - 48;

    rows.forEach((row, idx) => {
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#0c0a08';
      ctx.fillText(row.label, leftX, row.y - 14);

      // Track
      ctx.fillStyle = '#f4f2f0';
      ctx.strokeStyle = '#dfdddb';
      ctx.lineWidth = 1;
      ctx.fillRect(barStart, row.y - 6, barMax, 24);
      ctx.strokeRect(barStart + 0.5, row.y - 5.5, barMax - 1, 23);

      // Allocated fill
      const animWidth = Math.max(26, barMax * row.ratio);
      ctx.fillStyle = dflashOn && idx === 0 ? '#e4f222' : row.fill;
      ctx.fillRect(barStart + 1, row.y - 5, animWidth - 2, 22);

      // Streaming token dispatch pulses inside track
      for (let p = 0; p < 5; p++) {
        const prog = (t * (0.45 + idx * 0.1) + p * 0.2) % 1;
        const px = barStart + 6 + prog * (barMax - 18);
        const insideFill = px < barStart + animWidth;
        ctx.fillStyle =
          dflashOn && idx === 0
            ? '#0c0a08'
            : insideFill
              ? '#e4f222'
              : '#1a1919';
        ctx.fillRect(px, row.y + 1, 8, 10);
      }
    });

    if (!REDUCED_MOTION) {
      requestAnimationFrame(draw);
    }
  }

  sync();
  resize();
  draw();
  window.addEventListener('resize', resize);
}

/* -------------------------------------------------------------------------- */
/* 3. PRIVACY AIRLOCK + AIR-GAP 0 B                                           */
/* -------------------------------------------------------------------------- */
const RAMP_SCENARIOS: Record<
  string,
  { inHtml: string; outHtml: string; resHtml: string; bytes: string; lat: string }
> = {
  apikey: {
    inHtml: `审计生产支付网关：\nAPI_KEY=<span class="rk-sec">sk-live-98f2a7c4e109b8a1</span>\nWEBHOOK=<span class="rk-sec">whsec_lx_7731_prod</span>\nREPO=<span class="rk-sec">corp-billing-core</span>`,
    outHtml: `审计生产支付网关：\nAPI_KEY=<span class="rk-mask">[REDACTED_KEY_01]</span>\nWEBHOOK=<span class="rk-mask">[REDACTED_SEC_02]</span>\nREPO=<span class="rk-mask">[PROJECT_ALIAS_03]</span>`,
    resHtml: `建议立即轮换：\nAPI_KEY=<span class="rk-ok">sk-live-98f2a7c4e109b8a1</span>\n并在 <span class="rk-ok">corp-billing-core</span> 启用幂等锁。`,
    bytes: '1.42 KB',
    lat: '0.8 ms · 就绪',
  },
  ip: {
    inHtml: `诊断内网数据库延迟：\nDB_HOST=<span class="rk-sec">10.24.8.19</span>:5432\nBASTION=<span class="rk-sec">10.24.8.204</span>\nVPC=<span class="rk-sec">hz-finance-vpc-02</span>`,
    outHtml: `诊断内网数据库延迟：\nDB_HOST=<span class="rk-mask">[INTERNAL_IP_01]</span>:5432\nBASTION=<span class="rk-mask">[INTERNAL_IP_02]</span>\nVPC=<span class="rk-mask">[VPC_CLUSTER_03]</span>`,
    resHtml: `针对 <span class="rk-ok">10.24.8.19</span> 连接池饱和，建议经 <span class="rk-ok">10.24.8.204</span> 扩容 <span class="rk-ok">hz-finance-vpc-02</span>。`,
    bytes: '1.18 KB',
    lat: '0.6 ms · 就绪',
  },
  codename: {
    inHtml: `整理财务并购评审：\n项目=<span class="rk-sec">Project-Helios-V4</span>\n主体=<span class="rk-sec">星穹清结算中心</span>\n预算=<span class="rk-sec">¥4,800,000</span>`,
    outHtml: `整理财务并购评审：\n项目=<span class="rk-mask">[CODENAME_01]</span>\n主体=<span class="rk-mask">[CLIENT_ENTITY_02]</span>\n预算=<span class="rk-mask">[BUDGET_CAP_03]</span>`,
    resHtml: `已定稿 <span class="rk-ok">Project-Helios-V4</span> 纪要，合作方 <span class="rk-ok">星穹清结算中心</span>，预算 <span class="rk-ok">¥4,800,000</span>。`,
    bytes: '1.31 KB',
    lat: '0.7 ms · 就绪',
  },
};

function initRampAirlock() {
  const scBtns = document.querySelectorAll<HTMLButtonElement>('#airlock .tier-tab');
  const airgapBtn = document.getElementById('ramp-airgap-btn');
  const airgapBox = document.getElementById('ramp-airgap-box');
  const airgapBytes = document.getElementById('ramp-airgap-bytes');
  const airgapNote = document.getElementById('ramp-airgap-note');
  const replayBtn = document.getElementById('ramp-airlock-replay');

  const inEl = document.getElementById('ramp-air-in');
  const outEl = document.getElementById('ramp-air-out');
  const resEl = document.getElementById('ramp-air-res');
  const midCard = document.getElementById('ramp-air-mid');
  const midEyebrow = document.getElementById('ramp-mid-eyebrow');
  const midTitle = document.getElementById('ramp-mid-title');
  const midLeak = document.getElementById('ramp-mid-leak');
  const resTitle = document.getElementById('ramp-res-title');
  const latEl = document.getElementById('ramp-air-lat');

  let curSc = 'apikey';
  let airgap = false;

  function render(animate = false) {
    const sc = RAMP_SCENARIOS[curSc];
    if (inEl) inEl.innerHTML = sc.inHtml;
    if (resEl) resEl.innerHTML = sc.resHtml;

    airgapBox?.classList.toggle('is-airgap', airgap);
    midCard?.classList.toggle('is-blocked', airgap);

    if (airgap) {
      if (airgapBytes) airgapBytes.textContent = '0 B';
      if (airgapBtn) {
        airgapBtn.textContent = '解除 Air-Gap 0 B 硬锁';
        airgapBtn.className = 'btn-primary';
        airgapBtn.setAttribute('aria-pressed', 'true');
      }
      if (airgapNote) {
        airgapNote.textContent = 'Air-Gap 硬锁已激活：所有公网出站已硬阻断（0 B），四进程纯本地运行。';
      }
      if (midEyebrow) midEyebrow.textContent = 'STAGE 02 · AIR-GAP HARD BLOCK';
      if (midTitle) midTitle.innerHTML = '公网出站硬阻断 <span class="tone-muted">· 0 B 流量</span>';
      if (midLeak) midLeak.textContent = '0 B (LOCKED)';
      if (outEl) {
        outEl.innerHTML = `<span class="rk-sec">[AIR-GAP ENFORCED · 0 B]</span>\n已切断全部外部 Socket。\n全部推理切换至本机 PolyStrata 127.0.0.1。`;
      }
      if (resTitle) resTitle.innerHTML = '纯本地直出 <span class="tone-muted">· 零云端接触</span>';
      if (latEl) latEl.textContent = '0.0 ms · 纯本地';
    } else {
      if (airgapBytes) airgapBytes.textContent = sc.bytes;
      if (airgapBtn) {
        airgapBtn.textContent = '启用 Air-Gap 0 B 硬锁';
        airgapBtn.className = 'btn-dark';
        airgapBtn.setAttribute('aria-pressed', 'false');
      }
      if (airgapNote) {
        airgapNote.textContent = '当前为脱敏出站模式；开启硬锁后四进程纯本地闭环，公网流量强制归零。';
      }
      if (midEyebrow) midEyebrow.textContent = 'STAGE 02 · REDACTED EGRESS';
      if (midTitle) midTitle.innerHTML = '出站脱敏载荷 <span class="tone-muted">· 仅占位符</span>';
      if (midLeak) midLeak.textContent = '0 chars';
      if (outEl) outEl.innerHTML = sc.outHtml;
      if (resTitle) resTitle.innerHTML = '毫秒原位还原 <span class="tone-muted">· Open Kitchen</span>';
      if (latEl) latEl.textContent = sc.lat;
    }

    document.querySelectorAll<HTMLElement>('#ramp-audit-list [data-airgap]').forEach((el) => {
      el.textContent = airgap ? el.dataset.airgap || '' : el.dataset.normal || '';
    });

    if (animate && !REDUCED_MOTION) {
      gsap.fromTo(
        '.airlock-col',
        { y: 8, opacity: 0.65 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.08, ease: 'power2.out' }
      );
    }
  }

  scBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      curSc = btn.dataset.sc || 'apikey';
      scBtns.forEach((b) => {
        const act = b === btn;
        b.classList.toggle('is-active', act);
        b.classList.toggle('tier-tab-featured', act);
        b.setAttribute('aria-selected', String(act));
      });
      render(true);
    });
  });

  airgapBtn?.addEventListener('click', () => {
    airgap = !airgap;
    render(true);
  });

  replayBtn?.addEventListener('click', () => render(true));
  render(false);
}

/* -------------------------------------------------------------------------- */
/* 4. 6 VERIFIED HARDWARE TIERS (RAMP PRICING-TIER GRAMMAR)                   */
/* -------------------------------------------------------------------------- */
interface RampHwRow {
  platform: 'mac' | 'nvidia';
  hw: string;
  model: string;
  tps: number;
  score: number;
  parity: string;
  featured?: boolean;
  enterprise?: boolean;
}

const RAMP_HW_ROWS: RampHwRow[] = [
  {
    platform: 'mac',
    hw: 'Mac 16 GB',
    model: 'Spark-X2.6-4B Q4_K_M',
    tps: 41,
    score: 31.5,
    parity: '≈ Gemini 2.5 Pro',
  },
  {
    platform: 'mac',
    hw: 'Mac 24 GB',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    tps: 29.9,
    score: 53.4,
    parity: '≈ Claude Sonnet 4.6',
  },
  {
    platform: 'mac',
    hw: 'Mac 32 GB',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    tps: 30,
    score: 54.2,
    parity: '≈ Claude Sonnet 4.6',
  },
  {
    platform: 'nvidia',
    hw: 'NVIDIA 8 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tps: 50,
    score: 53.9,
    parity: '≈ Claude Sonnet 4.6',
  },
  {
    platform: 'nvidia',
    hw: 'NVIDIA 12 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tps: 68,
    score: 53.9,
    parity: '≈ Claude Sonnet 4.6',
    featured: true,
  },
  {
    platform: 'nvidia',
    hw: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    tps: 128.5,
    score: 58.8,
    parity: '≈ Claude Opus 4.6',
    enterprise: true,
  },
];

function initRampBenchmarks() {
  const grid = document.getElementById('ramp-hw-grid');
  const filterBtns = document.querySelectorAll<HTMLButtonElement>('#benchmarks .tier-tab');
  if (!grid) return;

  function render(filter: string, animate = false) {
    const items = filter === 'all' ? RAMP_HW_ROWS : RAMP_HW_ROWS.filter((x) => x.platform === filter);
    grid!.innerHTML = items
      .map((item) => {
        const pct = Math.min(100, Math.round((item.tps / 135) * 100));
        const cardCls = item.featured ? 'pricing-tier-featured' : 'pricing-tier';
        const tabCls = item.featured
          ? 'tier-tab tier-tab-featured floating-tab is-active'
          : item.enterprise
            ? 'tier-tab tier-tab-enterprise floating-tab is-active'
            : 'tier-tab floating-tab';
        return `
          <article class="${cardCls} hw-tier-card">
            <span class="${tabCls}">${item.parity}</span>
            <div class="tier-head-line">
              <span class="tier-name">${item.hw}</span>
              <span class="tier-tps mono">${item.tps} tok/s</span>
            </div>
            <div class="body-sm tone-muted mono">${item.model}</div>
            <div class="tier-meter"><i style="width:${pct}%"></i></div>
            <div class="comparison-row compact-row">
              <span>SimplexAI 评分</span>
              <span class="mono row-val">${item.score}</span>
            </div>
          </article>
        `;
      })
      .join('');

    if (animate && !REDUCED_MOTION) {
      gsap.fromTo(
        '.hw-tier-card',
        { y: 10, opacity: 0.6 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.05, ease: 'power2.out' }
      );
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        const act = b === btn;
        b.classList.toggle('is-active', act);
        b.classList.toggle('tier-tab-featured', act);
        b.setAttribute('aria-selected', String(act));
      });
      render(btn.dataset.hw || 'all', true);
    });
  });

  render('all', false);
}

/* -------------------------------------------------------------------------- */
/* 5. INSTALL COMMANDER + ED25519 DRY-RUN + SHA-256 HASH-LOCK                 */
/* -------------------------------------------------------------------------- */
const RAMP_OS: Record<string, { desc: string; cmd: string }> = {
  macos: {
    desc: 'macOS Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    desc: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，无需 WSL · 免 UAC',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    desc: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo · 强制 SHA-256 校验',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    desc: 'Android (.apk) + iOS TestFlight · 移动审批 SHA-256 载荷哈希锁与 Open Kitchen',
    cmd: '# 原生移动端下载：https://lingerx.oldwinter.top/downloads (.apk / TestFlight)',
  },
};

const RAMP_DRY_LINES = [
  '[dry-run] LINGERX_DRY_RUN=1 · 零副作用预检开启，保留 ~/.lingerx',
  '[edge]    连接 Cloudflare Worker 边缘发布清单 v0.13.0',
  '[ed25519] 核对固定公钥指纹：',
  '          a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
  '[ed25519] PASS · Fail-Closed 边缘签名验真成功 (0.4 ms)',
  '[sha256]  PASS · 安装包 SHA-256 摘要完全一致',
  '[ok]      预检完成，可执行无特权原生安装。',
];

async function computeDigest(str: string): Promise<string> {
  try {
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // fallback
  }
  let x = 0x811c9dc5;
  let y = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    x = Math.imul(x ^ ch, 16777619);
    y = Math.imul(y ^ ch, 2654435761);
  }
  const hex = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  return (hex(x) + hex(y) + hex(x ^ y) + hex(x + y)).repeat(2);
}

function initRampInstallAndApproval() {
  const osTabs = document.querySelectorAll<HTMLButtonElement>('#install .tier-tab[data-os]');
  const descEl = document.getElementById('ramp-os-desc');
  const cmdEl = document.getElementById('ramp-os-cmd');
  const copyBtn = document.getElementById('ramp-copy-cmd');
  const dryBtn = document.getElementById('ramp-dryrun-btn');
  const dryLog = document.getElementById('ramp-dryrun-log');

  let curCmd = RAMP_OS.macos.cmd;

  osTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const k = tab.dataset.os || 'macos';
      const info = RAMP_OS[k] || RAMP_OS.macos;
      curCmd = info.cmd;
      osTabs.forEach((t) => {
        const act = t === tab;
        t.classList.toggle('is-active', act);
        t.classList.toggle('tier-tab-featured', act);
        t.setAttribute('aria-selected', String(act));
      });
      if (descEl) descEl.textContent = info.desc;
      if (cmdEl) cmdEl.textContent = info.cmd;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(curCmd);
    } catch {
      // ignore
    }
    copyBtn.textContent = '已复制命令 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制安装命令';
    }, 1800);
  });

  let timer: number | undefined;
  dryBtn?.addEventListener('click', () => {
    if (!dryLog) return;
    if (timer) window.clearInterval(timer);
    dryLog.innerHTML = '';
    let i = 0;
    const step = () => {
      if (i >= RAMP_DRY_LINES.length) {
        if (timer) window.clearInterval(timer);
        return;
      }
      const line = RAMP_DRY_LINES[i++];
      const div = document.createElement('div');
      if (line.includes('PASS') || line.includes('[ok]') || line.includes('a567f3d3')) {
        div.className = 'dry-lime';
      }
      div.textContent = line;
      dryLog.appendChild(div);
    };
    if (REDUCED_MOTION) {
      while (i < RAMP_DRY_LINES.length) step();
    } else {
      step();
      timer = window.setInterval(step, 180);
    }
  });

  // SHA-256 Approval Card
  const basePayload = `{
  "action": "ledger.export_audit",
  "agent": "Antigravity",
  "destination": "internal-s3-vault",
  "airlock_redacted": true,
  "transfer_limit": 0
}`;
  const tamperedPayload = basePayload.replace('"transfer_limit": 0', '"transfer_limit": 1');

  const card = document.getElementById('ramp-approval-card');
  const tab = document.getElementById('ramp-approval-tab');
  const pre = document.getElementById('ramp-payload-pre');
  const lockedEl = document.getElementById('ramp-hash-locked');
  const liveEl = document.getElementById('ramp-hash-live');
  const msgEl = document.getElementById('ramp-approval-msg');
  const approveBtn = document.getElementById('ramp-approve-btn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('ramp-tamper-btn') as HTMLButtonElement | null;
  const resetBtn = document.getElementById('ramp-reset-btn') as HTMLButtonElement | null;

  let lockedDigest = '';
  let tampered = false;

  async function renderApproval(state: 'pending' | 'approved' | 'tampered') {
    if (!lockedDigest) lockedDigest = await computeDigest(basePayload);
    const liveDigest = await computeDigest(tampered ? tamperedPayload : basePayload);

    if (lockedEl) lockedEl.textContent = lockedDigest;
    if (liveEl) {
      liveEl.textContent = liveDigest;
      liveEl.classList.toggle('hash-mismatch', liveDigest !== lockedDigest);
    }
    if (pre) {
      pre.innerHTML = tampered
        ? basePayload.replace(
            '"transfer_limit": 0',
            '"transfer_limit": <span class="tamper-chip">1</span>'
          )
        : basePayload;
    }

    card?.classList.remove('is-approved', 'is-tampered');
    if (state === 'approved') {
      card?.classList.add('is-approved');
      if (tab) tab.textContent = 'SHA-256 核验放行 ✓';
      if (msgEl) msgEl.textContent = '摘要完全匹配：已批准并放行该次外发操作，审计记录已入账。';
      if (resetBtn) resetBtn.hidden = false;
    } else if (state === 'tampered') {
      card?.classList.add('is-tampered');
      if (tab) tab.textContent = '1-BYTE 篡改熔断';
      if (msgEl) {
        msgEl.textContent = '熔断阻断：检测到 1 字节篡改（0→1），SHA-256 失配，外发执行已强制中止。';
      }
      if (approveBtn) approveBtn.disabled = true;
      if (resetBtn) resetBtn.hidden = false;
    } else {
      if (tab) tab.textContent = 'SHA-256 载荷哈希锁 · 待审批';
      if (msgEl) msgEl.textContent = '摘要一致：可点击批准放行，或模拟 1 字节篡改验证熔断机制。';
      if (approveBtn) approveBtn.disabled = false;
      if (resetBtn) resetBtn.hidden = true;
    }
  }

  approveBtn?.addEventListener('click', () => {
    if (!tampered) renderApproval('approved');
  });
  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    renderApproval('tampered');
  });
  resetBtn?.addEventListener('click', () => {
    tampered = false;
    renderApproval('pending');
  });

  renderApproval('pending');
}

/* -------------------------------------------------------------------------- */
/* 6. GSAP SCROLL CHOREOGRAPHY                                                */
/* -------------------------------------------------------------------------- */
function initScrollMotion() {
  if (REDUCED_MOTION) return;

  gsap.utils
    .toArray<HTMLElement>('.poly-2col, .airlock-grid-3, .bench-2col, .install-2col, .cta-banner')
    .forEach((el) => {
      gsap.from(el, {
        y: 18,
        duration: 0.55,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      });
    });

  gsap.utils
    .toArray<HTMLElement>('#ramp-locomo-bars i, #ramp-linger-bars i')
    .forEach((bar) => {
      const w = bar.dataset.w || '50';
      gsap.fromTo(
        bar,
        { width: '0%' },
        {
          width: `${w}%`,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: bar.closest('.bench-card'),
            start: 'top 86%',
            once: true,
          },
        }
      );
    });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroCaptureAndCanvas();
  initRampPolyStrata();
  initRampAirlock();
  initRampBenchmarks();
  initRampInstallAndApproval();
  initScrollMotion();
});

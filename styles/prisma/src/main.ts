import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================================
   1. Floating Scroll Nav Pill
   ============================================================================ */
function initFloatingNav(): void {
  const wrap = document.getElementById('floating-nav-wrap');
  if (!wrap) return;
  const onScroll = () => {
    const show = window.scrollY > 180;
    wrap.classList.toggle('is-visible', show);
    wrap.setAttribute('aria-hidden', String(!show));
    wrap.inert = !show;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ============================================================================
   2. Hero 60fps Prisma Prism-Refraction Agent Loop Canvas
   ============================================================================ */
function initHeroPrismCanvas(): void {
  const canvas = document.getElementById('prisma-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = 1120;
  const H = 310;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);

  let frame = 0;

  const leftAgents = [
    { name: 'Claude Code', sub: 'L1 热升级保活', y: 54 },
    { name: 'Codex', sub: '共享 Wiki 记忆', y: 124 },
    { name: 'Pi Agent', sub: 'L2 断点续跑', y: 194 },
    { name: 'Antigravity', sub: 'Herdr-Core 终端', y: 264 },
  ];

  const rightLayers = [
    { name: 'PolyStrata + BasinKV', metric: '399 tok/s 峰值', wash: '#eeffff', deep: '#006772', dot: '#01d7e4', y: 66 },
    { name: 'Memory Wiki · Dreaming', metric: '95.0% LoCoMo #1', wash: '#fff7e0', deep: '#7a4200', dot: '#eaa700', y: 155 },
    { name: 'Privacy Airlock · Air-Gap', metric: '0 B 公网硬锁', wash: '#ffeeee', deep: '#8e0b29', dot: '#f34a60', y: 244 },
  ];

  const draw = (isStatic = true) => {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    // Subtle paper dot grid inside wireframe window
    ctx.fillStyle = 'rgba(21, 21, 21, 0.06)';
    for (let x = 24; x < W; x += 28) {
      for (let y = 20; y < H; y += 28) {
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    }

    const prismX = 540;
    const prismY = 155;

    // Incoming monochrome beams from 4 agents into central Prism Core
    leftAgents.forEach((ag, idx) => {
      ctx.strokeStyle = '#e5e5e5';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(240, ag.y);
      ctx.bezierCurveTo(360, ag.y, 410, prismY, prismX - 66, prismY);
      ctx.stroke();

      // Animated graphite pulse dot
      const p = (frame * 0.012 + idx * 0.25) % 1;
      const inv = 1 - p;
      const px =
        inv * inv * inv * 240 +
        3 * inv * inv * p * 360 +
        3 * inv * p * p * 410 +
        p * p * p * (prismX - 66);
      const py =
        inv * inv * inv * ag.y +
        3 * inv * inv * p * ag.y +
        3 * inv * p * p * prismY +
        p * p * p * prismY;

      ctx.fillStyle = '#151515';
      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Agent wireframe pill card
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(24, ag.y - 22, 216, 44, 12);
      ctx.fill();
      ctx.strokeStyle = '#e5e5e5';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#151515';
      ctx.font = '600 13px "Inter", sans-serif';
      ctx.fillText(ag.name, 40, ag.y - 2);
      ctx.fillStyle = '#646567';
      ctx.font = '400 11.5px "Inter", sans-serif';
      ctx.fillText(ag.sub, 40, ag.y + 14);
    });

    // Refracted 3-color Prism Beams (Cyan / Yellow / Coral) from central Prism to 3 local pillars
    rightLayers.forEach((ly, idx) => {
      ctx.strokeStyle = ly.dot;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.lineDashOffset = -frame * 0.7;
      ctx.beginPath();
      ctx.moveTo(prismX + 66, prismY);
      ctx.bezierCurveTo(680, prismY, 720, ly.y, 796, ly.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Moving colored prism bead
      const p = (frame * 0.014 + idx * 0.33) % 1;
      const inv = 1 - p;
      const px =
        inv * inv * inv * (prismX + 66) +
        3 * inv * inv * p * 680 +
        3 * inv * p * p * 720 +
        p * p * p * 796;
      const py =
        inv * inv * inv * prismY +
        3 * inv * inv * p * prismY +
        3 * inv * p * p * ly.y +
        p * p * p * ly.y;

      ctx.fillStyle = ly.dot;
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Right layer card
      ctx.fillStyle = ly.wash;
      ctx.beginPath();
      ctx.roundRect(796, ly.y - 30, 300, 60, 14);
      ctx.fill();
      ctx.strokeStyle = ly.dot;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = ly.deep;
      ctx.font = '600 14px "Inter", sans-serif';
      ctx.fillText(ly.name, 816, ly.y - 4);
      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.fillText(ly.metric, 816, ly.y + 16);
    });

    // Central Refracting Prism Triangle Card
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(prismX - 70, prismY - 76, 140, 152, 18);
    ctx.fill();
    ctx.strokeStyle = '#dbdbdb';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Prism geometric triangle + 3 refracted inner stripes
    ctx.beginPath();
    ctx.moveTo(prismX, prismY - 48);
    ctx.lineTo(prismX + 38, prismY + 18);
    ctx.lineTo(prismX - 38, prismY + 18);
    ctx.closePath();
    ctx.strokeStyle = '#151515';
    ctx.lineWidth = 2;
    ctx.stroke();

    const stripes = [
      { y: prismY + 8, w: 26, c: '#01d7e4' },
      { y: prismY - 4, w: 19, c: '#eaa700' },
      { y: prismY - 16, w: 12, c: '#f34a60' },
    ];
    stripes.forEach((s) => {
      ctx.strokeStyle = s.c;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(prismX - s.w, s.y);
      ctx.lineTo(prismX + s.w, s.y);
      ctx.stroke();
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#151515';
    ctx.font = '500 13px "Sora", sans-serif';
    ctx.fillText('LingerX Core', prismX, prismY + 42);
    ctx.fillStyle = '#646567';
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillText('¥0.00 / Local', prismX, prismY + 59);
    ctx.textAlign = 'left';

    if (!isStatic) {
      frame += 1;
    }
  };

  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic));
}

/* ============================================================================
   3. PolyStrata Stack Diagram Card + Swap Controls + 60fps BasinKV Canvas
   ============================================================================ */
type PrTier = '8gb' | '12gb' | '24gb' | 'm5';

interface PrTierSpec {
  model: string;
  vram: number;
  ram: number;
  nvme: number;
  vramDesc: string;
  ramDesc: string;
  nvmeDesc: string;
  baseTps: number;
  dflashTps: number;
  ctx: string;
}

const PR_TIERS: Record<PrTier, PrTierSpec> = {
  '8gb': {
    model: 'Qwen4-35B-A3B',
    vram: 68,
    ram: 26,
    nvme: 6,
    vramDesc: '高频热专家常驻 8 GB 显存（0.4 ms · 82–94 tok/s）',
    ramDesc: '32 GB 系统内存温专家零拷贝协同（1.8 ms）',
    nvmeDesc: 'BasinKV 稀疏卸载 128K 长上下文，冷专家零阻塞预取',
    baseTps: 88,
    dflashTps: 142,
    ctx: '128K BasinKV',
  },
  '12gb': {
    model: 'Qwen3.8-Flash-Next (125B)',
    vram: 44,
    ram: 48,
    nvme: 8,
    vramDesc: 'RTX 3060 12 GB 驻留核心热专家（45.5 tok/s）',
    ramDesc: '64 GB 系统 RAM 承接 125B 温专家矩阵协同',
    nvmeDesc: '冷专家按需异步预取，无感畅跑 Claude 级模型',
    baseTps: 45.5,
    dflashTps: 74.2,
    ctx: '128K · 125B',
  },
  '24gb': {
    model: 'RTX 4090 D 24 GB · BasinKV',
    vram: 86,
    ram: 12,
    nvme: 2,
    vramDesc: '24 GB 4090 D 高速驻留（131–191 tok/s · DFlash2 399 tok/s）',
    ramDesc: '64 GB RAM 温专家超低延迟接力（1.1 ms）',
    nvmeDesc: '256K 超长上下文满窗运行，近零冷专家命中',
    baseTps: 168,
    dflashTps: 399,
    ctx: '256K BasinKV',
  },
  m5: {
    model: 'Apple M5 Ultra Unified',
    vram: 92,
    ram: 8,
    nvme: 0,
    vramDesc: '统一高带宽内存池（稳定 105 tok/s @ 256K）',
    ramDesc: '零 PCIe 拷贝统一寻址缓冲区',
    nvmeDesc: '全量驻留，0 磁盘换页开销',
    baseTps: 105,
    dflashTps: 178,
    ctx: '256K Unified',
  },
};

function initPrismaPoly(): void {
  let tier: PrTier = '8gb';
  let dflash = false;
  let animTps = 88;
  let frame = 0;

  const swapBtns = document.querySelectorAll<HTMLButtonElement>('#pr-tier-swaps .button-swap-option');
  const dflashBtn = document.getElementById('pr-dflash-toggle');
  const dflashState = document.getElementById('pr-dflash-state');
  const tpsEl = document.getElementById('pr-poly-tps');

  const sync = () => {
    const s = PR_TIERS[tier];
    const target = dflash ? s.dflashTps : s.baseTps;

    const set = (id: string, val: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    set('pr-vram-val', `${s.vram}%`);
    set('pr-ram-val', `${s.ram}%`);
    set('pr-nvme-val', `${s.nvme}%`);
    set('pr-vram-desc', s.vramDesc);
    set('pr-ram-desc', s.ramDesc);
    set('pr-nvme-desc', s.nvmeDesc);
    set('pr-model-pill', `当前模型：${s.model}`);

    const ctxEl = document.getElementById('pr-poly-ctx');
    if (ctxEl) {
      ctxEl.innerHTML = `<span class="dot-cyan"></span>${dflash && tier === '24gb' ? '256K · DFlash2 峰值' : s.ctx}`;
    }

    const proxy = { n: animTps };
    gsap.to(proxy, {
      n: target,
      duration: prefersReducedMotion ? 0 : 0.45,
      ease: 'power2.out',
      onUpdate: () => {
        animTps = proxy.n;
        if (tpsEl) tpsEl.textContent = animTps.toFixed(1);
      },
    });
  };

  swapBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tier = (btn.dataset.tier || '8gb') as PrTier;
      swapBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      sync();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    dflash = !dflash;
    dflashBtn.classList.toggle('is-active', dflash);
    dflashBtn.setAttribute('aria-pressed', String(dflash));
    if (dflashState) dflashState.textContent = dflash ? 'ON' : 'OFF';
    sync();
  });

  sync();

  const canvas = document.getElementById('prisma-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = 1040;
  const H = 230;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);

  const render = (isStatic = true) => {
    const s = PR_TIERS[tier];
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    // Left: 3 Prism-Tinted Routing Bars
    const rows = [
      { name: 'VRAM 热专家', pct: s.vram, wash: '#eeffff', color: '#01d7e4', deep: '#006772', y: 34 },
      { name: 'RAM 温专家', pct: s.ram, wash: '#fff7e0', color: '#eaa700', deep: '#7a4200', y: 100 },
      { name: 'NVMe 冷专家', pct: Math.max(4, s.nvme), wash: '#ffeeee', color: '#f34a60', deep: '#8e0b29', y: 166 },
    ];

    rows.forEach((r, idx) => {
      ctx.fillStyle = '#3a3b3c';
      ctx.font = '600 12.5px "Inter", sans-serif';
      ctx.fillText(r.name, 16, r.y - 8);

      ctx.fillStyle = r.wash;
      ctx.beginPath();
      ctx.roundRect(16, r.y, 440, 28, 10);
      ctx.fill();

      const w = Math.max(32, (440 * r.pct) / 100);
      ctx.fillStyle = r.color;
      ctx.beginPath();
      ctx.roundRect(16, r.y, w, 28, 10);
      ctx.fill();

      // Animated light bead
      const bx = 24 + ((frame * (2.2 - idx * 0.4) * (dflash ? 1.8 : 1)) % Math.max(18, w - 16));
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(bx, r.y + 14, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = r.deep;
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText(`${r.pct}%`, 468, r.y + 19);
    });

    // Right: BasinKV Sparse Context Wireframe Curve
    const gx = 540;
    const gy = 22;
    const gw = 480;
    const gh = 184;

    ctx.fillStyle = '#fbfbfb';
    ctx.beginPath();
    ctx.roundRect(gx, gy, gw, gh, 14);
    ctx.fill();
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#151515';
    ctx.font = '500 13px "Sora", sans-serif';
    ctx.fillText(`BasinKV 稀疏上下文显存水位 (${s.ctx})`, gx + 18, gy + 26);

    // Naive OOM dashed line
    ctx.strokeStyle = '#dbdbdb';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(gx + 20, gy + gh - 26);
    ctx.lineTo(gx + gw - 20, gy + 44);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#646567';
    ctx.font = '400 11px "Inter", sans-serif';
    ctx.fillText('传统全量 KV (OOM 溢出)', gx + gw - 140, gy + 54);

    // Prism Gradient Curve for BasinKV
    const grad = ctx.createLinearGradient(gx + 20, 0, gx + gw - 20, 0);
    grad.addColorStop(0, '#01d7e4');
    grad.addColorStop(0.5, '#eaa700');
    grad.addColorStop(1, '#f34a60');

    ctx.strokeStyle = grad;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const r = i / 40;
      const px = gx + 20 + r * (gw - 40);
      const wave = Math.sin(frame * 0.08 + i * 0.4) * (dflash ? 3.5 : 1.3);
      const py = gy + gh - 30 - Math.log(1 + r * 4.5) * 32 + wave;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.fillStyle = '#006772';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText(`实时输出：${animTps.toFixed(1)} tok/s · ¥0.00`, gx + 20, gy + gh - 64);

    if (!isStatic) {
      frame += 1;
    }
  };

  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic));
}

/* ============================================================================
   4. Privacy Airlock Before/After + Air-Gap 0 B
   ============================================================================ */
type ScKey = 'apikey' | 'ip' | 'codename';

const PR_SCENARIOS: Record<ScKey, { raw: string; mask: string; out: string; bytes: string }> = {
  apikey: {
    raw: `检查自动化脚本鉴权头并补充重试：\nAuthorization: Bearer <span class="tok-raw">sk-live-9f8a7c2e41b09d3f88a1</span>`,
    mask: `检查自动化脚本鉴权头并补充重试：\nAuthorization: Bearer <span class="tok-mask">&lt;LX_SECRET_KEY_01&gt;</span>`,
    out: `已生成指数退避鉴权逻辑，并原位还原：\nBearer <span class="tok-raw">sk-live-9f8a7c2e41b09d3f88a1</span> [SSE 0.3 ms]`,
    bytes: '出站：214 B (已脱敏)',
  },
  ip: {
    raw: `诊断核心数据库节点高延迟：\nssh ops@<span class="tok-raw">10.24.8.19</span> -p 2202`,
    mask: `诊断核心数据库节点高延迟：\nssh ops@<span class="tok-mask">&lt;LX_LAN_IP_04&gt;</span> -p 2202`,
    out: `已在本地为 <span class="tok-raw">10.24.8.19</span> 还原完整排查命令。[SSE 0.3 ms]`,
    bytes: '出站：198 B (已脱敏)',
  },
  codename: {
    raw: `汇总 <span class="tok-raw">Project-Helios-Q4</span> 会议并复核 <span class="tok-raw">Atlas-Vault</span> 异常。`,
    mask: `汇总 <span class="tok-mask">&lt;LX_PROJ_07&gt;</span> 会议并复核 <span class="tok-mask">&lt;LX_ENTITY_02&gt;</span> 异常。`,
    out: `<span class="tok-raw">Project-Helios-Q4</span> 与 <span class="tok-raw">Atlas-Vault</span> 纪要已写入本机 Wiki。`,
    bytes: '出站：226 B (已脱敏)',
  },
};

function initPrismaAirlock(): void {
  let sc: ScKey = 'apikey';
  let airGap = false;

  const rawEl = document.getElementById('pr-airlock-raw');
  const midEl = document.getElementById('pr-airlock-mid');
  const outEl = document.getElementById('pr-airlock-out');
  const midTitle = document.getElementById('pr-mid-title');
  const outTitle = document.getElementById('pr-out-title');
  const badgeEl = document.getElementById('pr-after-badge');
  const egressEl = document.getElementById('pr-egress-total');
  const gapBtn = document.getElementById('pr-airgap-btn');
  const gapLabel = document.getElementById('pr-airgap-label');

  const render = (animate = false) => {
    const s = PR_SCENARIOS[sc];
    if (rawEl) rawEl.innerHTML = s.raw;

    if (airGap) {
      gapBtn?.classList.add('is-locked');
      if (gapLabel) gapLabel.textContent = '已锁入 Air-Gap 0 B（点击切回气闸）';
      if (badgeEl) badgeEl.innerHTML = '<span class="dot-coral"></span>Air-Gap 0 B 硬锁';
      if (midTitle) midTitle.textContent = 'airgap-firewall · 0 B EGRESS';
      if (midEl) midEl.innerHTML = `<span class="tok-block">[EGRESS BLOCKED · 0 B]</span>\n四进程纯本地硬锁生效，公网出站归零 0 B。`;
      if (outTitle) outTitle.textContent = 'local-polystrata · 127.0.0.1';
      if (outEl) outEl.innerHTML = s.out.replace('[SSE 0.3 ms]', '[100% 本地推理 · 0 B 公网]');
      if (egressEl) egressEl.textContent = '公网出站：0 B（已硬阻断）';
    } else {
      gapBtn?.classList.remove('is-locked');
      if (gapLabel) gapLabel.textContent = '开启 Air-Gap 0 B 纯本地硬锁';
      if (badgeEl) badgeEl.innerHTML = '<span class="dot-cyan"></span>0 B 明文外泄';
      if (midTitle) midTitle.textContent = 'airlock-egress · volatile RAM';
      if (midEl) midEl.innerHTML = s.mask;
      if (outTitle) outTitle.textContent = 'sse-restore · 0.3 ms local';
      if (outEl) outEl.innerHTML = s.out;
      if (egressEl) egressEl.textContent = s.bytes;
    }

    document.querySelectorAll<HTMLElement>('[data-pr-chip]').forEach((chip) => {
      chip.textContent = airGap ? `${(chip.dataset.prChip || '').split(':')[0]}: 0 B [LOCKED]` : chip.dataset.prChip || '';
    });

    if (animate && !prefersReducedMotion) {
      gsap.fromTo('#pr-after-card .wireframe-mini', { y: 6, opacity: 0.7 }, { y: 0, opacity: 1, duration: 0.32, stagger: 0.08 });
    }
  };

  document.querySelectorAll<HTMLButtonElement>('#pr-airlock-tabs .scenario-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      sc = (tab.dataset.sc || 'apikey') as ScKey;
      document.querySelectorAll('#pr-airlock-tabs .scenario-tab').forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      render(true);
    });
  });

  gapBtn?.addEventListener('click', () => {
    airGap = !airGap;
    gapBtn.setAttribute('aria-pressed', String(airGap));
    render(true);
  });

  render(false);
}

/* ============================================================================
   5. Benchmarks Table + LoCoMo Rival Columns + Linger Benchmark + OOM Relief
   ============================================================================ */
const HW_DATA = [
  { tier: 'Mac 16 GB', plat: 'mac', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, simplex: 31.5, eq: '≈ Gemini 2.5 Pro' },
  { tier: 'Mac 24 GB', plat: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, simplex: 53.4, eq: '≈ Claude Sonnet 4.6' },
  { tier: 'Mac 32 GB', plat: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, simplex: 54.2, eq: '≈ Claude Sonnet 4.6' },
  { tier: 'NVIDIA 8 GB + 32 GB', plat: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, simplex: 53.9, eq: '≈ Claude Sonnet 4.6' },
  { tier: 'NVIDIA 12 GB + 32 GB', plat: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, simplex: 53.9, eq: '≈ Claude Sonnet 4.6' },
  { tier: 'NVIDIA 24 GB + 64 GB', plat: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, simplex: 58.8, eq: '≈ Claude Opus 4.6' },
];

const LOCOMO_RIVALS = [
  { name: 'LingerX Wiki', score: '95.0%', note: '本机 Markdown · 排名 #1', win: true },
  { name: 'Zep', score: '94.7%', note: '云端托管图谱', win: false },
  { name: 'Mem0', score: '92.5%', note: '向量记忆服务', win: false },
  { name: 'Hindsight', score: '92.0%', note: '实验性索引', win: false },
  { name: 'GPT-4o-mini', score: '72.9%', note: '长窗口检索', win: false },
  { name: 'OpenAI Memory', score: '52.9%', note: '闭源对话记忆', win: false },
];

const LB_ITEMS = [
  { name: 'Inkling 2 Mini (RTX 5060 8 GB)', val: 55.6, txt: '55.6% (20/36)', top: true },
  { name: 'GPT-5.6-Sol', val: 41.7, txt: '41.7%', top: false },
  { name: 'GPT-5.6-Luna', val: 22.2, txt: '22.2%', top: false },
];

function initPrismaBenchmarks(): void {
  const tbody = document.getElementById('pr-bench-tbody');
  const btns = document.querySelectorAll<HTMLButtonElement>('#pr-bench-filters .button-tier');

  const renderTable = (filter: string) => {
    if (!tbody) return;
    const rows = filter === 'all' ? HW_DATA : HW_DATA.filter((r) => r.plat === filter);
    tbody.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, (r.tps / 130) * 100);
        return `<tr>
          <td><strong>${r.tier}</strong></td>
          <td><code>${r.model}</code></td>
          <td><div class="pr-bar-track"><div class="pr-bar-fill" style="width:${pct}%"></div></div></td>
          <td class="num"><strong>${r.tps} tok/s</strong></td>
          <td class="num"><strong>${r.simplex}</strong></td>
          <td>${r.eq}</td>
        </tr>`;
      })
      .join('');
  };

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      btns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('button-tier-featured', on);
        b.setAttribute('aria-selected', String(on));
      });
      renderTable(btn.dataset.filter || 'all');
    });
  });

  renderTable('all');

  const rivalsEl = document.getElementById('pr-locomo-rivals');
  if (rivalsEl) {
    rivalsEl.innerHTML = LOCOMO_RIVALS.map(
      (r) => `<div class="rival-col ${r.win ? 'is-winner' : ''}">
        <div class="rival-name">${r.name}</div>
        <div class="rival-score">${r.score}</div>
        <div class="rival-bar"></div>
        <div class="rival-note">${r.note}</div>
      </div>`
    ).join('');
  }

  const lbEl = document.getElementById('pr-lb-bars');
  if (lbEl) {
    lbEl.innerHTML = LB_ITEMS.map(
      (i) => `<div class="mini-bar-row ${i.top ? 'is-top' : ''}">
        <div class="mini-bar-head"><span>${i.name}</span><span>${i.txt}</span></div>
        <div class="mini-bar-rail"><div class="mini-bar-fill" style="width:${i.val}%"></div></div>
      </div>`
    ).join('');
  }

  let relieved = false;
  const oomBtn = document.getElementById('pr-oom-btn');
  oomBtn?.addEventListener('click', () => {
    relieved = !relieved;
    const l3 = document.getElementById('pr-oom-l3');
    const l4 = document.getElementById('pr-oom-l4');
    if (l3) l3.textContent = relieved ? 'L3 索引缓存: 1.1 GB ↓' : 'L3 索引缓存: 4.8 GB';
    if (l4) l4.textContent = relieved ? 'L4 闲置快照: 0.0 GB ✓' : 'L4 闲置快照: 1.9 GB';
    oomBtn.textContent = relieved ? '已减压至 17.7 / 24 GB（恢复）' : '一键安全减压防 OOM';
    oomBtn.classList.toggle('button-tier-featured', relieved);
  });
}

/* ============================================================================
   6. Installer (4 Platforms) + LINGERX_DRY_RUN=1 + SHA-256 Approval Card
   ============================================================================ */
type Plat = 'macos' | 'windows' | 'linux' | 'mobile';

const PLAT_MAP: Record<Plat, { desc: string; cmd: string }> = {
  macos: {
    desc: 'macOS Apple Silicon 原生 .dmg 或一行脚本安装（免 sudo · 保留 ~/.lingerx）',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    desc: 'Windows x64 原生 setup.exe / portable.zip（内置 PowerShell & Git Bash，无需 WSL，免 UAC）',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    desc: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 校验',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    desc: 'Android (.apk) + iOS TestFlight · 随时接入 Live Center 远程审批',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | LINGERX_MOBILE_LINK=1 sh',
  },
};

const PR_PAYLOAD_OK = `{
  "agent": "antigravity",
  "action": "sync_memory_wiki_backup",
  "version": "v0.13.0",
  "egress_policy": "sha256_hash_lock"
}`;

const PR_PAYLOAD_TAMPERED = `{
  "agent": "antigravity",
  "action": "sync_memory_wiki_backup",
  "version": "v0.13.8",
  "egress_policy": "sha256_hash_lock"
}`;

async function sha256(str: string): Promise<string> {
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

function initPrismaInstall(): void {
  let activePlat: Plat = 'macos';
  const tabs = document.querySelectorAll<HTMLButtonElement>('#pr-platform-tabs .button-tier');
  const descEl = document.getElementById('pr-plat-desc');
  const cmdEl = document.getElementById('pr-plat-cmd');
  const copyBtn = document.getElementById('pr-copy-btn');
  const copyHint = document.getElementById('pr-copy-hint');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activePlat = (tab.dataset.plat || 'macos') as Plat;
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('button-tier-featured', on);
        t.setAttribute('aria-selected', String(on));
      });
      if (descEl) descEl.textContent = PLAT_MAP[activePlat].desc;
      if (cmdEl) cmdEl.textContent = PLAT_MAP[activePlat].cmd;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PLAT_MAP[activePlat].cmd);
    } catch {
      // ignore in headless
    }
    if (copyBtn) copyBtn.textContent = '已复制 ✓';
    if (copyHint) copyHint.textContent = `已复制 ${activePlat} 一行安装命令（支持 LINGERX_DRY_RUN=1 预检）。`;
    window.setTimeout(() => {
      if (copyBtn) copyBtn.textContent = '复制';
    }, 1800);
  });

  // Dry-run Ed25519 simulator
  const dryBtn = document.getElementById('pr-dryrun-btn');
  const dryOut = document.getElementById('pr-dryrun-out');
  let timer: number | null = null;
  const steps = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[1/5] DRY_RUN 预检模式：零磁盘修改，免 sudo / 免 UAC',
    '[2/5] Cloudflare Worker 边缘发布节点校验中 ... OK',
    '[3/5] 核对固定 Ed25519 公钥指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c ... MATCH',
    '[4/5] 校验安装包 SHA-256 签名（Fail-Closed） ... PASS',
    '[5/5] 检测到 ~/.lingerx 将无损保留 · 预检通过 [EXIT 0]',
  ];

  dryBtn?.addEventListener('click', () => {
    if (!dryOut) return;
    if (timer !== null) window.clearInterval(timer);
    let idx = 1;
    dryOut.textContent = steps[0];
    timer = window.setInterval(() => {
      if (idx >= steps.length) {
        if (timer !== null) window.clearInterval(timer);
        timer = null;
        return;
      }
      dryOut.textContent += '\n' + steps[idx];
      idx += 1;
    }, prefersReducedMotion ? 50 : 260);
  });

  // SHA-256 Approval Card
  const lockedEl = document.getElementById('pr-sha-locked');
  const payloadEl = document.getElementById('pr-sha-payload');
  const liveEl = document.getElementById('pr-sha-live');
  const verdictEl = document.getElementById('pr-sha-verdict');
  const badgeEl = document.getElementById('pr-sha-badge');

  let locked = '';
  let tampered = false;

  const update = async (txt: string, state: 'pending' | 'approved' | 'tripped') => {
    if (payloadEl) payloadEl.textContent = txt;
    const h = await sha256(txt);
    if (!locked) {
      locked = h;
      if (lockedEl) lockedEl.textContent = locked;
    }
    if (liveEl) liveEl.textContent = h;
    if (badgeEl) {
      if (state === 'approved') {
        badgeEl.innerHTML = '<span class="dot-cyan"></span>已按哈希锁放行';
      } else if (state === 'tripped') {
        badgeEl.innerHTML = '<span class="dot-coral"></span>FAIL-CLOSED 熔断';
      } else {
        badgeEl.innerHTML = '<span class="dot-yellow"></span>待人工审批';
      }
    }
    if (verdictEl) {
      verdictEl.classList.toggle('is-tripped', state === 'tripped');
      if (state === 'approved') {
        verdictEl.textContent = 'SHA-256 摘要校验通过 · 已签署单次放行凭证';
      } else if (state === 'tripped') {
        verdictEl.textContent = '检测到 1 字节篡改 ("v0.13.0" → "v0.13.8")！摘要失配，已触发 Fail-Closed 熔断阻断！';
      } else {
        verdictEl.textContent = '摘要完全一致 · 等待您的确认放行';
      }
    }
  };

  void update(PR_PAYLOAD_OK, 'pending');

  document.getElementById('pr-sha-approve')?.addEventListener('click', () => {
    void update(tampered ? PR_PAYLOAD_TAMPERED : PR_PAYLOAD_OK, tampered ? 'tripped' : 'approved');
  });

  document.getElementById('pr-sha-tamper')?.addEventListener('click', () => {
    tampered = true;
    void update(PR_PAYLOAD_TAMPERED, 'tripped');
  });

  document.getElementById('pr-sha-reset')?.addEventListener('click', () => {
    tampered = false;
    void update(PR_PAYLOAD_OK, 'pending');
  });
}

/* ============================================================================
   7. ScrollTrigger Motion (Zero Opacity Traps)
   ============================================================================ */
function initScrollMotion(): void {
  if (prefersReducedMotion) return;

  gsap.utils.toArray<HTMLElement>('.stack-diagram-card, .after-card-rim, .value-card, .step-card').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 16 },
      {
        y: 0,
        duration: 0.45,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initFloatingNav();
  initHeroPrismCanvas();
  initPrismaPoly();
  initPrismaAirlock();
  initPrismaBenchmarks();
  initPrismaInstall();
  initScrollMotion();
});

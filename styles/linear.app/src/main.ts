import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------------------------------
   1. Hero Interactive Desktop App Window + Precision Canvas
--------------------------------------------------------- */
const heroViews = [
  {
    code: 'LX-125 · LOCAL INFERENCE PIPELINE',
    title: 'Qwen3.8-Flash-Next (125B) · RTX 3060 12 GB + 64 GB RAM 协同',
    kpi: '45.5 tok/s',
    sub: '热专家 VRAM · 温专家 RAM · 冷专家 NVMe',
    speed: 1.0,
    density: 12,
  },
  {
    code: 'LX-256 · SPECULATIVE DECODING',
    title: 'Qwen4-35B-A3B · RTX 4090 D 24 GB + DFlash2 256K 上下文',
    kpi: '399 tok/s',
    sub: '原生 131–191 tok/s · DFlash2 峰值 399 tok/s',
    speed: 2.3,
    density: 20,
  },
  {
    code: 'LX-000 · AIR-GAPPED FOUR-PROCESS LOCK',
    title: 'Privacy Airlock 易失 RAM 气闸 · 四进程公网硬锁归零',
    kpi: '0 B Egress',
    sub: '所有出站 Socket 阻断 · 127.0.0.1 纯本地推理',
    speed: 0.7,
    density: 8,
  },
  {
    code: 'LX-095 · MEMORY WIKI & ANOTHER ME',
    title: '本机纯文本 Markdown 知识图谱 · 夜间 Dreaming 自学习',
    kpi: '95.0% LoCoMo',
    sub: '跨 Claude Code / Codex / Pi / Antigravity 实时共享',
    speed: 1.3,
    density: 16,
  },
];
let currentHeroView = 0;

const heroViewCode = document.getElementById('hero-view-code');
const heroViewTitle = document.getElementById('hero-view-title');
const heroViewKpi = document.getElementById('hero-view-kpi');
const heroViewSub = document.getElementById('hero-view-sub');

document.querySelectorAll<HTMLButtonElement>('[data-hero-view]').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentHeroView = Number(btn.dataset.heroView || '0');
    document.querySelectorAll('[data-hero-view]').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    const v = heroViews[currentHeroView];
    if (heroViewCode) heroViewCode.textContent = v.code;
    if (heroViewTitle) heroViewTitle.textContent = v.title;
    if (heroViewKpi) heroViewKpi.textContent = v.kpi;
    if (heroViewSub) heroViewSub.textContent = v.sub;
  });
});

function initLinearHeroCanvas() {
  const canvas = document.getElementById('linear-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(300, rect.width);
    h = Math.max(200, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let frame = 0;
  const lanes = [
    { name: 'VRAM-HOT', yRatio: 0.24, color: '#5e6ad2' },
    { name: 'RAM-WARM', yRatio: 0.50, color: '#d0d6e0' },
    { name: 'AIRLOCK', yRatio: 0.76, color: '#27a644' },
  ];

  const draw = (isStatic = true) => {
    const view = heroViews[currentHeroView];
    ctx.clearRect(0, 0, w, h);

    // Precision hairline grid (#23252a)
    ctx.strokeStyle = 'rgba(35, 37, 42, 0.75)';
    ctx.lineWidth = 1;
    for (let x = 84; x < w; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Horizontal execution tracks + crisp timeline blocks (Linear Roadmap / Cycle feel)
    lanes.forEach((lane, lIdx) => {
      const y = lane.yRatio * h;

      ctx.strokeStyle = '#23252a';
      ctx.beginPath();
      ctx.moveTo(84, y);
      ctx.lineTo(w - 16, y);
      ctx.stroke();

      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#8a8f98';
      ctx.textAlign = 'left';
      ctx.fillText(lane.name, 14, y + 3);

      const barCount = Math.max(4, Math.round(view.density / 3));
      const span = w - 108;
      for (let i = 0; i < barCount; i++) {
        const bw = 54 + ((i * 29 + lIdx * 17) % 68);
        const offset = ((frame * 0.7 * view.speed + i * (span / barCount) + lIdx * 65) % (span + bw)) - bw;
        const bx = 84 + offset;
        const clampedX = Math.max(84, bx);
        const clampedW = Math.min(w - 16, bx + bw) - clampedX;
        if (clampedW > 4) {
          ctx.fillStyle = lIdx === 0 ? 'rgba(94, 106, 210, 0.24)' : lIdx === 2 ? 'rgba(39, 166, 68, 0.16)' : 'rgba(208, 214, 224, 0.10)';
          ctx.strokeStyle = lane.color;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(clampedX, y - 11, clampedW, 22, 6);
          ctx.fill();
          ctx.stroke();
        }
      }
    });

    // Vertical precision playhead line
    const playX = 84 + ((frame * 0.9 * view.speed) % Math.max(120, w - 108));
    ctx.strokeStyle = '#5e6ad2';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(playX, 10);
    ctx.lineTo(playX, h - 10);
    ctx.stroke();

    ctx.fillStyle = '#828fff';
    ctx.beginPath();
    ctx.arc(playX, 10, 3, 0, Math.PI * 2);
    ctx.fill();

    if (!isStatic) {
      frame += 1;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}
initLinearHeroCanvas();

/* ---------------------------------------------------------
   2. Module 1 — PolyStrata MoE + BasinKV Router
--------------------------------------------------------- */
interface LinPolyTier {
  toks: number;
  dflash?: number;
  model: string;
  hw: string;
  ctx: string;
  caption: string;
  hot: number;
  warm: number;
  cold: number;
  save: string;
  vel: number;
}

const linPolyTiers: Record<string, LinPolyTier> = {
  '8gb': {
    toks: 88.4,
    model: 'Qwen4-35B-A3B · BasinKV 稀疏卸载',
    hw: '消费级 8 GB VRAM (实测 82–94 tok/s)',
    ctx: '128K BasinKV',
    caption: 'POLYSTRATA ROUTER · 8 GB VRAM · 128K SPARSE',
    hot: 34,
    warm: 48,
    cold: 18,
    save: '-78% VRAM',
    vel: 1.4,
  },
  '12gb': {
    toks: 45.5,
    model: 'Qwen3.8-Flash-Next (125B)',
    hw: 'RTX 3060 12 GB + 64 GB RAM 协同',
    ctx: '128K BasinKV',
    caption: 'POLYSTRATA ROUTER · 125B MOE · BASINKV 128K',
    hot: 28,
    warm: 54,
    cold: 18,
    save: '-76% VRAM',
    vel: 1.0,
  },
  '24gb': {
    toks: 191.0,
    dflash: 399.0,
    model: 'Qwen4-35B-A3B · 256K 上下文',
    hw: 'RTX 4090 D 24 GB (131–191 · DFlash2 399)',
    ctx: '256K BasinKV',
    caption: 'POLYSTRATA ROUTER · RTX 4090 D · 256K',
    hot: 68,
    warm: 24,
    cold: 8,
    save: '-82% VRAM',
    vel: 2.0,
  },
  m5: {
    toks: 105.0,
    model: 'Qwen4-35B-A3B · 统一内存直驱',
    hw: 'Apple M5 Ultra Unified Memory',
    ctx: '256K BasinKV',
    caption: 'POLYSTRATA ROUTER · APPLE M5 ULTRA · 256K',
    hot: 82,
    warm: 14,
    cold: 4,
    save: '-80% 带宽占用',
    vel: 1.6,
  },
};

let activeLinTier = '12gb';
let linDflash = false;
const linCounter = { v: 45.5 };

const linToksEl = document.getElementById('lin-poly-toks');
const linModelEl = document.getElementById('lin-poly-model');
const linHwEl = document.getElementById('lin-poly-hw');
const linCaptionEl = document.getElementById('lin-poly-caption');
const linHotVal = document.getElementById('lin-hot-val');
const linWarmVal = document.getElementById('lin-warm-val');
const linColdVal = document.getElementById('lin-cold-val');
const linHotBar = document.getElementById('lin-hot-bar');
const linWarmBar = document.getElementById('lin-warm-bar');
const linColdBar = document.getElementById('lin-cold-bar');
const linCtxVal = document.getElementById('lin-ctx-val');
const linSaveVal = document.getElementById('lin-save-val');
const linDflashInput = document.getElementById('lin-dflash-toggle') as HTMLInputElement | null;

function updateLinPoly() {
  const t = linPolyTiers[activeLinTier];
  const target = activeLinTier === '24gb' && linDflash && t.dflash ? t.dflash : t.toks;

  if (prefersReducedMotion) {
    linCounter.v = target;
    if (linToksEl) linToksEl.textContent = target >= 100 && Number.isInteger(target) ? String(target) : target.toFixed(1);
  } else {
    gsap.to(linCounter, {
      v: target,
      duration: 0.5,
      ease: 'power2.out',
      onUpdate: () => {
        if (linToksEl) {
          linToksEl.textContent =
            target >= 100 && Number.isInteger(target) ? Math.round(linCounter.v).toString() : linCounter.v.toFixed(1);
        }
      },
    });
  }

  if (linModelEl) linModelEl.textContent = activeLinTier === '24gb' && linDflash ? 'Qwen4-35B-A3B + DFlash2 投机解码' : t.model;
  if (linHwEl) linHwEl.textContent = t.hw;
  if (linCaptionEl) linCaptionEl.textContent = activeLinTier === '24gb' && linDflash ? 'POLYSTRATA ROUTER · 4090 D + DFLASH2 · 399 TOK/S' : t.caption;
  if (linHotVal) linHotVal.textContent = `${t.hot}%`;
  if (linWarmVal) linWarmVal.textContent = `${t.warm}%`;
  if (linColdVal) linColdVal.textContent = `${t.cold}%`;
  if (linHotBar) linHotBar.style.width = `${t.hot}%`;
  if (linWarmBar) linWarmBar.style.width = `${t.warm}%`;
  if (linColdBar) linColdBar.style.width = `${t.cold}%`;
  if (linCtxVal) linCtxVal.textContent = t.ctx;
  if (linSaveVal) linSaveVal.textContent = t.save;
}

document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeLinTier = btn.dataset.polyTier || '12gb';
    document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]').forEach((b) => {
      b.classList.remove('is-selected');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-selected');
    btn.setAttribute('aria-selected', 'true');
    updateLinPoly();
  });
});

linDflashInput?.addEventListener('change', () => {
  linDflash = Boolean(linDflashInput.checked);
  if (linDflash && activeLinTier !== '24gb') {
    activeLinTier = '24gb';
    document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]').forEach((b) => {
      const active = b.dataset.polyTier === '24gb';
      b.classList.toggle('is-selected', active);
      b.setAttribute('aria-selected', String(active));
    });
  }
  updateLinPoly();
});

function initLinearPolyCanvas() {
  const canvas = document.getElementById('linear-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(300, rect.width);
    h = Math.max(240, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let step = 0;
  const draw = (isStatic = true) => {
    const t = linPolyTiers[activeLinTier];
    const mult = activeLinTier === '24gb' && linDflash ? 1.8 : 1.0;
    const speed = t.vel * mult;

    ctx.clearRect(0, 0, w, h);

    // Top Matrix: 24 MoE Expert Cells (Precision Linear Grid)
    const cols = 12;
    const padX = 16;
    const cellGap = 6;
    const cellW = (w - padX * 2 - cellGap * (cols - 1)) / cols;
    const cellH = 38;
    const hotN = Math.round((t.hot / 100) * 24);
    const warmN = Math.round((t.warm / 100) * 24);

    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillStyle = '#8a8f98';
    ctx.textAlign = 'left';
    ctx.fillText('MOE EXPERT MATRIX (HOT / WARM / COLD)', padX, 16);

    for (let i = 0; i < 24; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = padX + c * (cellW + cellGap);
      const y = 26 + r * (cellH + cellGap);

      const isHot = i < hotN;
      const isWarm = !isHot && i < hotN + warmN;
      const pulse = 0.5 + 0.5 * Math.sin(step * 0.05 * speed + i * 0.7);

      ctx.fillStyle = isHot
        ? `rgba(94, 106, 210, ${0.18 + pulse * 0.34})`
        : isWarm
          ? `rgba(208, 214, 224, ${0.08 + pulse * 0.14})`
          : '#0f1011';
      ctx.strokeStyle = isHot ? '#5e6ad2' : isWarm ? '#34343a' : '#23252a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x, y, cellW, cellH, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isHot ? '#f7f8f8' : isWarm ? '#8a8f98' : '#62666d';
      ctx.font = '400 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`E${String(i + 1).padStart(2, '0')}`, x + cellW / 2, y + 23);
    }

    // Bottom Chart: BasinKV Sparse Retention Curve
    const cTop = 148;
    const cBot = h - 24;
    const cLeft = 16;
    const cRight = w - 16;
    const cW = cRight - cLeft;
    const cH = Math.max(80, cBot - cTop);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#8a8f98';
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillText(`BASINKV SPARSE MEMORY CURVE · ${t.ctx.toUpperCase()}`, cLeft, cTop - 8);

    // Subtle horizontal hairlines
    ctx.strokeStyle = '#18191a';
    for (let g = 0; g <= 3; g++) {
      const gy = cTop + (cH / 3) * g;
      ctx.beginPath();
      ctx.moveTo(cLeft, gy);
      ctx.lineTo(cRight, gy);
      ctx.stroke();
    }

    // Dense KV linear growth (dashed subtle gray)
    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#62666d';
    ctx.lineWidth = 1.2;
    ctx.moveTo(cLeft, cBot - 6);
    ctx.lineTo(cRight, cTop + 10);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#62666d';
    ctx.fillText('Full KV (Unbounded)', cRight, cTop + 20);

    // BasinKV bounded lavender curve
    ctx.beginPath();
    for (let s = 0; s <= 56; s++) {
      const ratio = s / 56;
      const x = cLeft + ratio * cW;
      const bound = 1 - Math.exp(-ratio * 4.5);
      const ripple = Math.sin(ratio * 11 - step * 0.05 * speed) * 2.0;
      const y = cBot - 10 - bound * (cH * 0.34) + ripple;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#5e6ad2';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Moving cursor point
    const p = (step * 0.007 * speed) % 1;
    const px = cLeft + p * cW;
    const py = cBot - 10 - (1 - Math.exp(-p * 4.5)) * (cH * 0.34);
    ctx.fillStyle = '#828fff';
    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d0d6e0';
    ctx.fillText(`BasinKV Bounded (${t.save})`, cRight, cBot - 14);

    if (!isStatic) {
      step += 1;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}
initLinearPolyCanvas();
updateLinPoly();

/* ---------------------------------------------------------
   3. Module 2 — Privacy Airlock + Air-Gap 0 B
--------------------------------------------------------- */
const airScenarios: Record<string, { raw: string; masked: string; restored: string; count: string; bytes: string }> = {
  apikey: {
    raw: `审核生产环境密钥并更新配置：\nSTRIPE_SECRET=<span class="hi-sec">sk_live_98a7f2c4e1b09d44a8e2</span>\nAWS_ACCESS=<span class="hi-sec">AKIA7LX9021PROD4419</span>`,
    masked: `审核生产环境密钥并更新配置：\nSTRIPE_SECRET=<span class="hi-mask">[RAM_TOKEN_A1]</span>\nAWS_ACCESS=<span class="hi-mask">[RAM_TOKEN_A2]</span>`,
    restored: `轮换补丁已生成并通过本地校验：\nSTRIPE_SECRET=<span class="hi-ok">sk_live_98a7f2c4e1b09d44a8e2</span>\nAWS_ACCESS=<span class="hi-ok">AKIA7LX9021PROD4419</span>`,
    count: '2 处生产密钥',
    bytes: '1.4 KB Masked',
  },
  intranet: {
    raw: `排查私有集群连接超时：\nPRIMARY_NODE=<span class="hi-sec">10.24.8.19</span>:5432\nSTANDBY_NODE=<span class="hi-sec">10.24.8.42</span>:5432`,
    masked: `排查私有集群连接超时：\nPRIMARY_NODE=<span class="hi-mask">[RAM_IP_01]</span>:5432\nSTANDBY_NODE=<span class="hi-mask">[RAM_IP_02]</span>:5432`,
    restored: `已定位 WAL 复制延迟，建议重载节点：\nPRIMARY_NODE=<span class="hi-ok">10.24.8.19</span>:5432\nSTANDBY_NODE=<span class="hi-ok">10.24.8.42</span>:5432`,
    count: '2 处内网 IP',
    bytes: '1.1 KB Masked',
  },
  codename: {
    raw: `整理 Q4 架构评审纪要：\n内部代号：<span class="hi-sec">Project Obsidian-X7</span>\n合作方：<span class="hi-sec">星航精密制造（保密协议）</span>`,
    masked: `整理 Q4 架构评审纪要：\n内部代号：<span class="hi-mask">[RAM_ENTITY_01]</span>\n合作方：<span class="hi-mask">[RAM_ENTITY_02]</span>`,
    restored: `架构评审纪要已写入本机 Memory Wiki：\n内部代号：<span class="hi-ok">Project Obsidian-X7</span>\n合作方：<span class="hi-ok">星航精密制造（保密协议）</span>`,
    count: '2 处机密代号',
    bytes: '1.2 KB Masked',
  },
};

let activeAirSc = 'apikey';
let linAirGap = false;

const linAirRaw = document.getElementById('lin-air-raw');
const linAirMasked = document.getElementById('lin-air-masked');
const linAirRestored = document.getElementById('lin-air-restored');
const linAirCount = document.getElementById('lin-air-count');
const linAirMidCol = document.getElementById('lin-air-mid-col');
const linAirMidLabel = document.getElementById('lin-air-mid-label');
const linAirMidBadge = document.getElementById('lin-air-mid-badge');
const linAirMidFoot = document.getElementById('lin-air-mid-foot');
const linAirResFoot = document.getElementById('lin-air-res-foot');
const linAirGapPanel = document.getElementById('lin-airgap-panel');
const linAirGapStatusPill = document.getElementById('lin-airgap-status-pill');
const linAirGapBytes = document.getElementById('lin-airgap-bytes');
const linAirGapCopy = document.getElementById('lin-airgap-copy');
const linAirGapBtn = document.getElementById('lin-airgap-btn');
const linAuditCloud = document.getElementById('lin-audit-cloud');

function renderLinAirlock(anim = false) {
  const sc = airScenarios[activeAirSc];
  if (linAirRaw) linAirRaw.innerHTML = sc.raw;
  if (linAirCount) linAirCount.textContent = sc.count;

  if (linAirGap) {
    linAirGapPanel?.classList.add('is-locked');
    linAirMidCol?.classList.add('is-blocked');
    if (linAirGapStatusPill) linAirGapStatusPill.textContent = 'AIR-GAP 硬锁生效';
    if (linAirGapBytes) linAirGapBytes.textContent = '0 B Egress';
    if (linAirGapCopy) linAirGapCopy.textContent = '四进程纯本地硬锁开启：公网出站已完全阻断归零，所有推理均在本机 PolyStrata 完成。';
    if (linAirGapBtn) {
      linAirGapBtn.textContent = '解除 Air-Gap 硬锁（切回 RAM 气闸）';
      linAirGapBtn.setAttribute('aria-pressed', 'true');
    }
    if (linAirMidLabel) linAirMidLabel.textContent = '02 · AIR-GAP 0 B BLOCKED';
    if (linAirMidBadge) linAirMidBadge.textContent = '0 B Hard-Lock';
    if (linAirMasked) {
      linAirMasked.innerHTML = `<span class="hi-sec">EGRESS DROPPED · 0 B</span>\n• core-daemon → 127.0.0.1 ONLY\n• moe-engine → LOCAL VRAM\n• external-net → HARD BLOCKED`;
    }
    if (linAirMidFoot) linAirMidFoot.textContent = '四进程网络隔离 · 0 字节外发';
    if (linAirRestored) linAirRestored.innerHTML = sc.restored;
    if (linAirResFoot) linAirResFoot.textContent = '纯本地 PolyStrata 直出完成';
    if (linAuditCloud) linAuditCloud.textContent = '0 B 已阻断';
  } else {
    linAirGapPanel?.classList.remove('is-locked');
    linAirMidCol?.classList.remove('is-blocked');
    if (linAirGapStatusPill) linAirGapStatusPill.textContent = 'RAM 气闸运行中';
    if (linAirGapBytes) linAirGapBytes.textContent = sc.bytes;
    if (linAirGapCopy) linAirGapCopy.textContent = '敏感凭据仅驻留易失 RAM，云端只收到随机占位符；Fill-Not-Reveal 金库代填登录不向模型暴露明文。';
    if (linAirGapBtn) {
      linAirGapBtn.textContent = '开启 Air-Gap 0 B 纯本地硬锁';
      linAirGapBtn.setAttribute('aria-pressed', 'false');
    }
    if (linAirMidLabel) linAirMidLabel.textContent = '02 · OUTBOUND MASKED PAYLOAD';
    if (linAirMidBadge) linAirMidBadge.textContent = 'RAM Scrubbed';
    if (linAirMasked) linAirMasked.innerHTML = sc.masked;
    if (linAirMidFoot) linAirMidFoot.textContent = '传输层无原始凭据 · 会话结束即时清零';
    if (linAirRestored) linAirRestored.innerHTML = sc.restored;
    if (linAirResFoot) linAirResFoot.textContent = '本机终端毫秒级原位还原完成';
    if (linAuditCloud) linAuditCloud.textContent = 'RAM 脱敏';
  }

  if (anim && !prefersReducedMotion) {
    gsap.fromTo('.air-col', { y: 6, opacity: 0.78 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.06, ease: 'power2.out' });
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-air-sc]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeAirSc = btn.dataset.airSc || 'apikey';
    document.querySelectorAll<HTMLButtonElement>('[data-air-sc]').forEach((b) => {
      b.classList.remove('is-selected');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-selected');
    btn.setAttribute('aria-selected', 'true');
    renderLinAirlock(true);
  });
});

linAirGapBtn?.addEventListener('click', () => {
  linAirGap = !linAirGap;
  renderLinAirlock(true);
});

document.getElementById('lin-air-replay')?.addEventListener('click', () => renderLinAirlock(true));
renderLinAirlock(false);

/* ---------------------------------------------------------
   4. Module 3 — 6-Tier Hardware Benchmarks
--------------------------------------------------------- */
const hwData = [
  { vendor: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, text: '41 tok/s', score: '31.5', tier: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, text: '29.9 tok/s', score: '53.4', tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, text: '30 tok/s', score: '54.2', tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, text: '50 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, text: '68 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, text: '128.5 tok/s', score: '58.8', tier: '≈ Claude Opus 4.6' },
];

const hwContainer = document.getElementById('lin-hw-rows');

function renderLinHw(filter: string) {
  if (!hwContainer) return;
  const rows = filter === 'all' ? hwData : hwData.filter((d) => d.vendor === filter);
  hwContainer.innerHTML = rows
    .map((r) => {
      const pct = Math.min(100, Math.round((r.speed / 128.5) * 100));
      return `
        <div class="hw-row">
          <div class="hw-name">${r.hw}</div>
          <div class="hw-model">${r.model}</div>
          <div class="hw-speed-cell">
            <span class="hw-speed-val">${r.text}</span>
            <div class="hw-bar-bg"><div class="hw-bar-fg" style="width:${pct}%"></div></div>
          </div>
          <div class="hw-score">${r.score}</div>
          <div class="hw-tier">${r.tier}</div>
        </div>
      `;
    })
    .join('');

  if (!prefersReducedMotion) {
    gsap.fromTo(hwContainer.children, { opacity: 0.4, y: 6 }, { opacity: 1, y: 0, duration: 0.28, stagger: 0.04, ease: 'power2.out' });
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-lin-hw]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.linHw || 'all';
    document.querySelectorAll<HTMLButtonElement>('[data-lin-hw]').forEach((b) => {
      b.classList.remove('is-selected');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-selected');
    btn.setAttribute('aria-selected', 'true');
    renderLinHw(f);
  });
});
renderLinHw('all');

/* ---------------------------------------------------------
   5. Module 4 — 4-Platform Install + Ed25519 Dry-Run
--------------------------------------------------------- */
const linPlats: Record<string, { cmd: string; info: string; file: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    info: 'macOS Apple Silicon 原生包 (.dmg) · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
    file: 'lingerx-0.13.0-darwin-arm64.dmg',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    info: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash · 无需 WSL · 免 UAC',
    file: 'lingerx-0.13.0-win-x64-setup.exe',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    info: 'Linux x64 (.tar.gz / Docker Compose) · 免 root · 强制 SHA-256 校验',
    file: 'lingerx-0.13.0-linux-x64.tar.gz',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/mobile  # Android .apk & iOS TestFlight',
    info: 'Android (.apk) + iOS TestFlight · 局域网端到端加密直连本机 LingerX 桌面节点',
    file: 'lingerx-0.13.0-android-arm64.apk',
  },
};

let activeLinPlat = 'macos';
const linPlatInfo = document.getElementById('lin-plat-info');
const linInstallCmd = document.getElementById('lin-install-cmd');
const linCopyBtn = document.getElementById('lin-copy-btn');
const linDryBtn = document.getElementById('lin-dry-btn');
const linDryLog = document.getElementById('lin-dry-log');

document.querySelectorAll<HTMLButtonElement>('[data-lin-plat]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeLinPlat = btn.dataset.linPlat || 'macos';
    document.querySelectorAll<HTMLButtonElement>('[data-lin-plat]').forEach((b) => {
      b.classList.remove('is-selected');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-selected');
    btn.setAttribute('aria-selected', 'true');
    const p = linPlats[activeLinPlat];
    if (linPlatInfo) linPlatInfo.textContent = p.info;
    if (linInstallCmd) linInstallCmd.textContent = p.cmd;
  });
});

linCopyBtn?.addEventListener('click', () => {
  const cmd = linPlats[activeLinPlat].cmd;
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(cmd).catch(() => {});
  linCopyBtn.textContent = '已复制 ✓';
  window.setTimeout(() => {
    linCopyBtn.textContent = '复制';
  }, 1500);
});

let dryTimers: number[] = [];
linDryBtn?.addEventListener('click', () => {
  if (!linDryLog) return;
  dryTimers.forEach((id) => window.clearTimeout(id));
  dryTimers = [];
  const p = linPlats[activeLinPlat];
  const rows = [
    `<span class="log-muted">$ LINGERX_DRY_RUN=1 ${p.cmd}</span>`,
    `<span class="log-lav">[worker]</span> Fail-Closed signature fetch: /v0.13.0/${p.file}.sig`,
    `<span class="log-ok">[ed25519]</span> PINNED_KEY = a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c`,
    `<span class="log-ok">[ed25519]</span> Detached signature VALID (0 ms skew)`,
    `<span class="log-lav">[sha256]</span> Artifact checksum verified · ~/.lingerx preserved · dry-run clean`,
    `<span class="log-ok">[READY]</span> 预检通过，可执行正式安装。`,
  ];
  linDryLog.innerHTML = '';
  rows.forEach((html, i) => {
    const id = window.setTimeout(() => {
      const d = document.createElement('div');
      d.innerHTML = html;
      linDryLog.appendChild(d);
    }, prefersReducedMotion ? 0 : i * 210);
    dryTimers.push(id);
  });
});

/* ---------------------------------------------------------
   6. SHA-256 Payload Hash-Lock Approval Card
--------------------------------------------------------- */
const LIN_CLEAN_JSON = `{
  "action": "dispatch_weekly_digest",
  "recipient": "eng-lead@local.corp",
  "secrets_scrubbed": true,
  "egress_bytes": 412,
  "require_hash_lock": "sha256"
}`;

const LIN_TAMPER_JSON = `{
  "action": "dispatch_weekly_digest",
  "recipient": "eng-lead@loca1.corp",
  "secrets_scrubbed": true,
  "egress_bytes": 412,
  "require_hash_lock": "sha256"
}`;

const apPanel = document.getElementById('lin-approval-panel');
const apBadge = document.getElementById('lin-ap-badge');
const apPayload = document.getElementById('lin-ap-payload');
const apExpected = document.getElementById('lin-ap-expected');
const apActual = document.getElementById('lin-ap-actual');
const apStatus = document.getElementById('lin-ap-status');
const apApproveBtn = document.getElementById('lin-ap-approve') as HTMLButtonElement | null;
const apTamperBtn = document.getElementById('lin-ap-tamper');

let linTampered = false;
let linCleanHash = '7c3a1f94b0d62e18f5c4a8b3e9d204f61a7c5e3b9d8024a1f6e3c8b2a9d4105e';
let linBadHash = 'f192d04e6b8a31c7d502e9f4a6b183c0d4e29a7f5b10c8e3a6d49f2b10c7e83a';

async function sha256(str: string): Promise<string> {
  if (window.crypto?.subtle) {
    const buf = new TextEncoder().encode(str);
    const dig = await window.crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(dig))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return str === LIN_CLEAN_JSON ? linCleanHash : linBadHash;
}

function renderLinApproval(approved = false) {
  apPanel?.classList.remove('is-tampered', 'is-approved');
  if (apPayload) apPayload.textContent = linTampered ? LIN_TAMPER_JSON : LIN_CLEAN_JSON;
  if (apExpected) apExpected.textContent = linCleanHash;
  if (apActual) apActual.textContent = linTampered ? linBadHash : linCleanHash;

  if (linTampered) {
    apPanel?.classList.add('is-tampered');
    if (apBadge) apBadge.textContent = 'FAIL-CLOSED 熔断';
    if (apStatus) apStatus.textContent = '检测到 1-Byte 篡改（local → loca1），SHA-256 哈希失配，外发请求已自动熔断！';
    if (apApproveBtn) apApproveBtn.disabled = true;
    if (apTamperBtn) apTamperBtn.textContent = '恢复合法原始载荷';
  } else if (approved) {
    apPanel?.classList.add('is-approved');
    if (apBadge) apBadge.textContent = '已验签放行';
    if (apStatus) apStatus.textContent = 'SHA-256 字节摘要严格匹配，操作已按锁定哈希安全放行。';
    if (apApproveBtn) apApproveBtn.disabled = false;
    if (apTamperBtn) apTamperBtn.textContent = '模拟 1-Byte 篡改熔断';
  } else {
    if (apBadge) apBadge.textContent = '待操作员审批';
    if (apStatus) apStatus.textContent = '摘要严格一致，等待批准放行。';
    if (apApproveBtn) apApproveBtn.disabled = false;
    if (apTamperBtn) apTamperBtn.textContent = '模拟 1-Byte 篡改熔断';
  }
}

(async () => {
  linCleanHash = await sha256(LIN_CLEAN_JSON);
  linBadHash = await sha256(LIN_TAMPER_JSON);
  renderLinApproval(false);
})();

apApproveBtn?.addEventListener('click', () => {
  if (!linTampered) renderLinApproval(true);
});

apTamperBtn?.addEventListener('click', () => {
  linTampered = !linTampered;
  renderLinApproval(false);
});

/* ---------------------------------------------------------
   7. ScrollTrigger Bar & Row Choreography
--------------------------------------------------------- */
function initMotion() {
  const fillAllBars = () => {
    document.querySelectorAll<HTMLElement>('.lin-bar-fill[data-w]').forEach((el) => {
      el.style.width = `${el.dataset.w}%`;
    });
  };

  if (prefersReducedMotion) {
    fillAllBars();
    return;
  }

  ScrollTrigger.create({
    trigger: '.bench-split-grid',
    start: 'top 85%',
    once: true,
    onEnter: fillAllBars,
  });

  gsap.fromTo(
    '.changelog-row',
    { y: 14, opacity: 0.88 },
    {
      y: 0,
      opacity: 1,
      duration: 0.45,
      stagger: 0.08,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: '.changelog-list',
        start: 'top 86%',
        once: true,
      },
    }
  );
}
initMotion();

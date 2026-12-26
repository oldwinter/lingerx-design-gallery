import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. Mobile Drawer                                                            */
/* -------------------------------------------------------------------------- */
const psNavToggle = document.getElementById('psNavToggle');
const psMobileDrawer = document.getElementById('psMobileDrawer');
if (psNavToggle && psMobileDrawer) {
  psNavToggle.addEventListener('click', () => {
    const hidden = psMobileDrawer.hasAttribute('hidden');
    if (hidden) {
      psMobileDrawer.removeAttribute('hidden');
      psNavToggle.setAttribute('aria-expanded', 'true');
    } else {
      psMobileDrawer.setAttribute('hidden', '');
      psNavToggle.setAttribute('aria-expanded', 'false');
    }
  });
  psMobileDrawer.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      psMobileDrawer.setAttribute('hidden', '');
      psNavToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* -------------------------------------------------------------------------- */
/* 2. Hero 60fps Canvas — Sculpted Console Optical Light-Bar & Symbol Geometry */
/* -------------------------------------------------------------------------- */
const psHeroCanvas = document.getElementById('psHeroCanvas') as HTMLCanvasElement | null;
let heroChapterIdx = 0;

if (psHeroCanvas) {
  const ctx = psHeroCanvas.getContext('2d');
  let w = 0;
  let h = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = psHeroCanvas.getBoundingClientRect();
    w = Math.max(320, rect.width);
    h = Math.max(400, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    psHeroCanvas.width = Math.round(w * dpr);
    psHeroCanvas.height = Math.round(h * dpr);
  };
  resize();
  window.addEventListener('resize', resize);

  const symbols = [
    { x: 0.64, y: 0.24, kind: 0, s: 11, phase: 0.2 },
    { x: 0.86, y: 0.3, kind: 1, s: 10, phase: 1.5 },
    { x: 0.72, y: 0.68, kind: 2, s: 12, phase: 2.7 },
    { x: 0.9, y: 0.62, kind: 3, s: 11, phase: 4.1 },
    { x: 0.56, y: 0.54, kind: 1, s: 8, phase: 3.4 },
  ];

  let t = 0;
  const draw = () => {
    if (!ctx) return;
    t += 0.016;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    // Pure black backdrop with subtle optical blue horizon aura on the right
    const cx = w > 820 ? w * 0.76 : w * 0.55;
    const cy = h * 0.44;
    const aura = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(w, h) * 0.45);
    aura.addColorStop(0, 'rgba(0, 112, 209, 0.42)');
    aura.addColorStop(0.45, 'rgba(0, 100, 183, 0.16)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);

    // Sculpted PlayStation-inspired twin-fin hardware monolith silhouette
    const isDesktop = w > 820;
    const scale = isDesktop ? 1 : 0.56;
    const floatY = prefersReducedMotion ? 0 : Math.sin(t * 1.1) * 7;

    ctx.save();
    ctx.translate(isDesktop ? cx : w * 0.84, isDesktop ? cy + floatY : h * 0.24 + floatY * 0.5);
    ctx.scale(scale, scale);
    ctx.globalAlpha = isDesktop ? 1 : 0.32;

    // Outer optical rings
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      const rad = 118 + r * 44 + (prefersReducedMotion ? 0 : Math.sin(t + r) * 4);
      ctx.ellipse(0, 0, rad * 1.18, rad * 0.52, -0.24 + heroChapterIdx * 0.08, 0, Math.PI * 2);
      ctx.strokeStyle =
        r === 0 ? 'rgba(83, 177, 255, 0.45)' : `rgba(0, 112, 209, ${0.28 - r * 0.07})`;
      ctx.lineWidth = r === 0 ? 1.8 : 1.1;
      ctx.stroke();
    }

    // Center obsidian core tower
    ctx.fillStyle = '#121314';
    ctx.beginPath();
    ctx.moveTo(-46, -135);
    ctx.lineTo(46, -135);
    ctx.lineTo(36, 130);
    ctx.lineTo(-36, 130);
    ctx.closePath();
    ctx.fill();

    // Glowing PlayStation Blue dual light bars
    const glowAlpha = 0.72 + (prefersReducedMotion ? 0 : Math.sin(t * 2.2) * 0.22);
    ctx.strokeStyle = `rgba(83, 177, 255, ${glowAlpha})`;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-48, -136);
    ctx.quadraticCurveTo(-60, -10, -38, 128);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(48, -136);
    ctx.quadraticCurveTo(60, -10, 38, 128);
    ctx.stroke();

    // Sculpted white shell wings (PlayStation dual-shell silhouette)
    ctx.fillStyle = '#f5f7fa';
    ctx.beginPath();
    ctx.moveTo(-50, -148);
    ctx.quadraticCurveTo(-92, -65, -72, 134);
    ctx.lineTo(-42, 126);
    ctx.quadraticCurveTo(-56, -18, -46, -132);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(50, -148);
    ctx.quadraticCurveTo(92, -65, 72, 134);
    ctx.lineTo(42, 126);
    ctx.quadraticCurveTo(56, -18, 46, -132);
    ctx.closePath();
    ctx.fill();

    // Vertical PlayStation Blue telemetry spine on monolith center
    ctx.fillStyle = '#0070d1';
    ctx.fillRect(-2, -96, 4, 180);
    const pulseY = -96 + (((t * 70) % 180) + 180) % 180;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-3, pulseY, 6, 16);

    ctx.restore();

    // Flowing optical blue sine streams across lower hero
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      const base = h * (0.64 + k * 0.06);
      for (let x = 0; x <= w; x += 20) {
        const y =
          base +
          Math.sin(x * 0.005 + t * (1.2 + k * 0.25) + heroChapterIdx) * (16 + k * 5);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle =
        k === 0 ? 'rgba(83, 177, 255, 0.32)' : `rgba(0, 112, 209, ${0.24 - k * 0.05})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Subtle geometric controller-symbol wireframes (△ ○ × □)
    ctx.lineWidth = 1.5;
    symbols.forEach((sym) => {
      const sx = sym.x * w;
      const sy = sym.y * h + (prefersReducedMotion ? 0 : Math.sin(t * 1.4 + sym.phase) * 8);
      ctx.strokeStyle = 'rgba(83, 177, 255, 0.34)';
      ctx.beginPath();
      if (sym.kind === 0) {
        ctx.moveTo(sx, sy - sym.s);
        ctx.lineTo(sx + sym.s, sy + sym.s * 0.8);
        ctx.lineTo(sx - sym.s, sy + sym.s * 0.8);
        ctx.closePath();
      } else if (sym.kind === 1) {
        ctx.arc(sx, sy, sym.s * 0.85, 0, Math.PI * 2);
      } else if (sym.kind === 2) {
        ctx.moveTo(sx - sym.s * 0.7, sy - sym.s * 0.7);
        ctx.lineTo(sx + sym.s * 0.7, sy + sym.s * 0.7);
        ctx.moveTo(sx + sym.s * 0.7, sy - sym.s * 0.7);
        ctx.lineTo(sx - sym.s * 0.7, sy + sym.s * 0.7);
      } else {
        ctx.rect(sx - sym.s * 0.75, sy - sym.s * 0.75, sym.s * 1.5, sym.s * 1.5);
      }
      ctx.stroke();
    });

    ctx.restore();
    if (!prefersReducedMotion) requestAnimationFrame(draw);
  };
  draw();
}

// Hero chapter switcher
const heroChapters = [
  {
    title: '你的 AI 团队，跑在你自己的电脑上。',
    desc: '以消费级主机硬件驱动旗舰级本地大脑：12 GB 显卡直跑 125B 模型、95.0% LoCoMo 个人记忆 Wiki、易失 RAM 双向隐私气闸，一切按你的规矩办事。',
  },
  {
    title: '95.0% LoCoMo，记忆图谱永久归你。',
    desc: '告诉一个助手，全员都知道。每夜 Dreaming 自动把邮件、聊天与会议沉淀为本机纯文本 Markdown，跨 Claude Code、Codex、Pi 与 Antigravity 同步共享。',
  },
  {
    title: '易失 RAM 脱敏，一键切入 0 B 硬锁。',
    desc: '云端调用前在易失内存中替换 API Key、内网 IP 与项目代号，SSE 毫秒还原；切换 Air-Gap 后四进程公网出站硬阻断归零 0 B。',
  },
  {
    title: 'L1/L2 永不断电，Ed25519 全链验签。',
    desc: '桌面热升级不杀正在工作的 Agent，意外重启断点续跑，内置 Herdr-Core WebGL 分屏终端与 SHA-256 载荷哈希锁审批卡。',
  },
];

const psHeroTitle = document.getElementById('psHeroTitle');
const psHeroDesc = document.getElementById('psHeroDesc');
const heroTiles = Array.from(document.querySelectorAll<HTMLButtonElement>('.ps-hero-tile'));
const heroDots = Array.from(document.querySelectorAll<HTMLElement>('.ps-dot'));

function setHeroChapter(idx: number) {
  heroChapterIdx = idx % heroChapters.length;
  const ch = heroChapters[heroChapterIdx];
  if (psHeroTitle) psHeroTitle.textContent = ch.title;
  if (psHeroDesc) psHeroDesc.textContent = ch.desc;
  heroTiles.forEach((el, i) => el.classList.toggle('is-active', i === heroChapterIdx));
  heroDots.forEach((el, i) => el.classList.toggle('is-active', i === heroChapterIdx));
}

heroTiles.forEach((tile) => {
  tile.addEventListener('click', () => setHeroChapter(Number(tile.dataset.chapter || 0)));
});

/* -------------------------------------------------------------------------- */
/* 3. #polystrata — 4-Tier Console Hardware Showcase + Canvas Cutaway          */
/* -------------------------------------------------------------------------- */
interface PsTier {
  id: string;
  hw: string;
  model: string;
  ctx: string;
  speed: number;
  range?: string;
  dflash?: number;
  hot: number;
  warm: number;
  cold: number;
  vel: number;
}

const psTiers: PsTier[] = [
  {
    id: '8gb',
    hw: '消费级 8 GB 显存',
    model: 'Qwen4-35B-A3B',
    ctx: 'BasinKV 128K · 云费 ¥0.00',
    speed: 88,
    range: '82–94',
    hot: 52,
    warm: 36,
    cold: 12,
    vel: 1.25,
  },
  {
    id: '12gb',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B)',
    ctx: 'BasinKV 128K · Claude 级 · ¥0.00',
    speed: 45.5,
    hot: 62,
    warm: 28,
    cold: 10,
    vel: 1.0,
  },
  {
    id: '24gb',
    hw: 'RTX 4090 D 24 GB',
    model: 'Qwen4-35B-A3B / Qwen3.8-Flash-Next',
    ctx: 'BasinKV 256K · 支持 DFlash2',
    speed: 191,
    range: '131–191',
    dflash: 399,
    hot: 78,
    warm: 18,
    cold: 4,
    vel: 1.9,
  },
  {
    id: 'm5',
    hw: 'Apple M5 Ultra',
    model: 'Qwen4-35B-A3B Unified Memory',
    ctx: 'BasinKV 256K 统一内存 · ¥0.00',
    speed: 105,
    hot: 86,
    warm: 12,
    cold: 2,
    vel: 1.45,
  },
];

let psTierIdx = 1;
let psDflashOn = false;

const psPolyHw = document.getElementById('psPolyHw');
const psPolyModel = document.getElementById('psPolyModel');
const psPolyCtx = document.getElementById('psPolyCtx');
const psPolySpeed = document.getElementById('psPolySpeed');
const psHotPct = document.getElementById('psHotPct');
const psWarmPct = document.getElementById('psWarmPct');
const psColdPct = document.getElementById('psColdPct');
const psHotBar = document.getElementById('psHotBar') as HTMLElement | null;
const psWarmBar = document.getElementById('psWarmBar') as HTMLElement | null;
const psColdBar = document.getElementById('psColdBar') as HTMLElement | null;
const psDflashBtn = document.getElementById('psDflashBtn') as HTMLButtonElement | null;
const psTierCards = Array.from(document.querySelectorAll<HTMLButtonElement>('.ps-tier-card'));

function renderPsTier(index: number) {
  psTierIdx = (index + psTiers.length) % psTiers.length;
  const tier = psTiers[psTierIdx];
  if (tier.id !== '24gb') psDflashOn = false;

  const target = tier.id === '24gb' && psDflashOn && tier.dflash ? tier.dflash : tier.speed;

  if (psPolyHw) psPolyHw.textContent = tier.hw;
  if (psPolyModel) psPolyModel.textContent = tier.model;
  if (psPolyCtx) {
    psPolyCtx.textContent =
      tier.id === '24gb' && psDflashOn ? 'BasinKV 256K · DFlash2 投机解码峰值激活' : tier.ctx;
  }

  if (psPolySpeed) {
    if (prefersReducedMotion) {
      psPolySpeed.textContent =
        tier.id === '24gb' && psDflashOn ? '399' : tier.range || String(tier.speed);
    } else {
      const start = parseFloat(psPolySpeed.textContent || '45.5') || 45.5;
      const counter = { v: start };
      gsap.to(counter, {
        v: target,
        duration: 0.45,
        ease: 'power2.out',
        onUpdate: () => {
          if (psPolySpeed) {
            psPolySpeed.textContent =
              target % 1 !== 0 ? counter.v.toFixed(1) : String(Math.round(counter.v));
          }
        },
        onComplete: () => {
          if (psPolySpeed && tier.range && !(tier.id === '24gb' && psDflashOn)) {
            psPolySpeed.textContent = tier.range;
          }
        },
      });
    }
  }

  if (psHotPct) psHotPct.textContent = `${tier.hot}%`;
  if (psWarmPct) psWarmPct.textContent = `${tier.warm}%`;
  if (psColdPct) psColdPct.textContent = `${tier.cold}%`;
  if (psHotBar) psHotBar.style.width = `${tier.hot}%`;
  if (psWarmBar) psWarmBar.style.width = `${tier.warm}%`;
  if (psColdBar) psColdBar.style.width = `${tier.cold}%`;

  if (psDflashBtn) {
    if (tier.id === '24gb') {
      psDflashBtn.hidden = false;
      psDflashBtn.textContent = psDflashOn
        ? 'DFlash2 已激活 · 399 tok/s 峰值'
        : '开启 DFlash2 投机解码 (399 tok/s)';
    } else {
      psDflashBtn.hidden = true;
    }
  }

  psTierCards.forEach((c, i) => {
    const active = i === psTierIdx;
    c.classList.toggle('is-active', active);
    c.setAttribute('aria-selected', String(active));
  });
}

psTierCards.forEach((c, i) => c.addEventListener('click', () => renderPsTier(i)));
document.getElementById('psTierPrev')?.addEventListener('click', () => renderPsTier(psTierIdx - 1));
document.getElementById('psTierNext')?.addEventListener('click', () => renderPsTier(psTierIdx + 1));
psDflashBtn?.addEventListener('click', () => {
  psDflashOn = !psDflashOn;
  renderPsTier(psTierIdx);
});

// Light Canvas 2D PolyStrata Architecture Cutaway
const psPolyCanvas = document.getElementById('psPolyCanvas') as HTMLCanvasElement | null;
if (psPolyCanvas) {
  const pCtx = psPolyCanvas.getContext('2d');
  let cw = 0;
  let ch = 0;
  let cdpr = Math.min(window.devicePixelRatio || 1, 2);

  const resizePoly = () => {
    const rect = psPolyCanvas.getBoundingClientRect();
    cw = Math.max(280, rect.width);
    ch = Math.max(300, rect.height);
    cdpr = Math.min(window.devicePixelRatio || 1, 2);
    psPolyCanvas.width = Math.round(cw * cdpr);
    psPolyCanvas.height = Math.round(ch * cdpr);
  };
  resizePoly();
  window.addEventListener('resize', resizePoly);

  let pt = 0;
  const drawPoly = () => {
    if (!pCtx) return;
    const tier = psTiers[psTierIdx];
    const mult = tier.id === '24gb' && psDflashOn ? 2.5 : tier.vel;
    pt += 0.022 * mult;

    pCtx.save();
    pCtx.scale(cdpr, cdpr);
    pCtx.clearRect(0, 0, cw, ch);

    // Subtle light technical backdrop grid
    pCtx.strokeStyle = '#f0f3f7';
    pCtx.lineWidth = 1;
    for (let x = 24; x < cw; x += 36) {
      pCtx.beginPath();
      pCtx.moveTo(x, 0);
      pCtx.lineTo(x, ch);
      pCtx.stroke();
    }

    const tiers = [
      { title: `GPU VRAM 热专家 · ${tier.hot}%`, y: ch * 0.19, pct: tier.hot, color: '#0070d1' },
      { title: `System RAM 温专家 · ${tier.warm}%`, y: ch * 0.41, pct: tier.warm, color: '#53b1ff' },
      { title: `NVMe 零阻塞冷专家 · ${tier.cold}%`, y: ch * 0.62, pct: tier.cold, color: '#1f2024' },
    ];

    pCtx.font = '500 12px Roboto, Inter, sans-serif';
    tiers.forEach((row, idx) => {
      pCtx.fillStyle = '#121314';
      pCtx.fillText(row.title, 20, row.y - 12);

      // Bus rail
      pCtx.fillStyle = '#eef2f7';
      pCtx.beginPath();
      pCtx.roundRect(20, row.y - 4, cw - 40, 14, 7);
      pCtx.fill();

      // Flowing hardware packet pills
      const count = Math.max(2, Math.round((row.pct / 100) * 8));
      for (let i = 0; i < count; i++) {
        const prog = (((pt * (0.26 + idx * 0.04) + i / count) % 1) + 1) % 1;
        const px = 22 + prog * (cw - 76);
        pCtx.fillStyle = row.color;
        pCtx.beginPath();
        pCtx.roundRect(px, row.y - 2, 32, 10, 5);
        pCtx.fill();
      }
    });

    // BasinKV Sparse Compression Curve
    const baseY = ch * 0.94;
    pCtx.fillStyle = '#0064b7';
    pCtx.fillText(`BasinKV 稀疏上下文卸载包络 · ${tier.ctx}`, 20, ch * 0.74);

    pCtx.beginPath();
    for (let x = 20; x <= cw - 20; x += 6) {
      const n = (x - 20) / (cw - 40);
      const env = Math.exp(-n * 2.3) * 28;
      const osc = Math.sin(n * 15 - pt * 2.2) * 3.2;
      const y = baseY - env - osc - 3;
      if (x === 20) pCtx.moveTo(x, y);
      else pCtx.lineTo(x, y);
    }
    pCtx.strokeStyle = '#0070d1';
    pCtx.lineWidth = 2.4;
    pCtx.stroke();

    pCtx.lineTo(cw - 20, baseY + 6);
    pCtx.lineTo(20, baseY + 6);
    pCtx.closePath();
    pCtx.fillStyle = 'rgba(0, 112, 209, 0.1)';
    pCtx.fill();

    pCtx.restore();
    if (!prefersReducedMotion) requestAnimationFrame(drawPoly);
  };
  drawPoly();
}

/* -------------------------------------------------------------------------- */
/* 4. #airlock — 3 Scenarios + Volatile RAM + Air-Gap 0 B Switch               */
/* -------------------------------------------------------------------------- */
const psAirScenes: Record<
  string,
  { local: string; masked: string; restored: string; blocked: string; offlineOut: string; bytes: string }
> = {
  apikey: {
    local:
      '审计生产发布脚本中的 <span class="ps-tok-secret">sk-live-9f84a2c0e71b448d9a</span> 令牌权限并检测过期回调。',
    masked:
      '审计生产发布脚本中的 <span class="ps-tok-mask">[AIRLOCK_KEY_01]</span> 令牌权限并检测过期回调。',
    restored:
      'SSE 还原完毕：已建议将 <span class="ps-tok-restore">sk-live-9f84a2c0e71b448d9a</span> 收敛至最小只读权限并托管至 Fill-Not-Reveal 金库。',
    blocked:
      '[AIR-GAP 0 B 硬锁激活] 四进程公网出站已全部断开。\n已自动改由本机 PolyStrata 离线模型执行审计，公网流量严格为 0 B。',
    offlineOut:
      '[本机离线完成] 已检测 <span class="ps-tok-restore">sk-live-9f84a2c0e71b448d9a</span> 并输出最小权限配置补丁（公网出站 0 B）。',
    bytes: '0 B 明文 / 218 B 脱敏',
  },
  ip: {
    local:
      '定位内网主库 <span class="ps-tok-secret">10.24.8.19:5432</span> 夜间慢查询与连接池抖动根因。',
    masked:
      '定位内网主库 <span class="ps-tok-mask">[AIRLOCK_HOST_A]:5432</span> 夜间慢查询与连接池抖动根因。',
    restored:
      'SSE 还原完毕：<span class="ps-tok-restore">10.24.8.19:5432</span> 存在复合索引缺失，已生成安全在线建索引 SQL。',
    blocked:
      '[AIR-GAP 0 B 硬锁激活] 内网拓扑严禁触网，所有公网连接硬阻断归零。\n本地 Qwen3.8-Flash-Next 正在离线分析慢查询日志。',
    offlineOut:
      '[本机离线完成] 已定位 <span class="ps-tok-restore">10.24.8.19:5432</span> 锁等待并输出优化方案（公网出站 0 B）。',
    bytes: '0 B 明文 / 194 B 脱敏',
  },
  codename: {
    local:
      '汇总 <span class="ps-tok-secret">Project-Helios-Q4</span> 关键研发里程碑，草拟内部同步简报。',
    masked:
      '汇总 <span class="ps-tok-mask">[AIRLOCK_PROJ_07]</span> 关键研发里程碑，草拟内部同步简报。',
    restored:
      'SSE 还原完毕：<span class="ps-tok-restore">Project-Helios-Q4</span> 进度超前 3 天，外发前需通过 SHA-256 载荷哈希锁审批。',
    blocked:
      '[AIR-GAP 0 B 硬锁激活] 机密项目代号纯本地隔离，0 B 离开本机。\n由本机 Memory Wiki + PolyStrata 离线生成简报。',
    offlineOut:
      '[本机离线完成] 已基于本地 Memory Wiki 生成 <span class="ps-tok-restore">Project-Helios-Q4</span> 简报（公网出站 0 B）。',
    bytes: '0 B 明文 / 206 B 脱敏',
  },
};

let psAirScene = 'apikey';
let psAirgapOn = false;

const psAirLocal = document.getElementById('psAirLocal');
const psAirRedacted = document.getElementById('psAirRedacted');
const psAirRestored = document.getElementById('psAirRestored');
const psAirWireCard = document.getElementById('psAirWireCard');
const psAirWireTag = document.getElementById('psAirWireTag');
const psAirWireTitle = document.getElementById('psAirWireTitle');
const psAirBytes = document.getElementById('psAirBytes');
const psAirSseTag = document.getElementById('psAirSseTag');
const psAirgapToggle = document.getElementById('psAirgapToggle');
const psAirgapLabel = document.getElementById('psAirgapLabel');
const psProcStrip = document.getElementById('psProcStrip');
const psProxyStat = document.getElementById('psProxyStat');
const psProxyDesc = document.getElementById('psProxyDesc');
const psAirTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#airlock .ps-dark-pill'));

function renderPsAirlock(animate = false) {
  const s = psAirScenes[psAirScene] || psAirScenes.apikey;
  if (psAirLocal) psAirLocal.innerHTML = s.local;

  if (psAirgapOn) {
    if (psAirRedacted) psAirRedacted.textContent = s.blocked;
    if (psAirRestored) psAirRestored.innerHTML = s.offlineOut;
    if (psAirWireTag) {
      psAirWireTag.textContent = '0 B 硬锁阻断';
      psAirWireTag.classList.add('is-warn');
    }
    if (psAirWireTitle) psAirWireTitle.textContent = '四进程纯本地离线模式';
    if (psAirBytes) psAirBytes.textContent = '0 B（公网硬阻断）';
    if (psAirSseTag) psAirSseTag.textContent = '100% 本地推理';
    if (psAirgapToggle) {
      psAirgapToggle.textContent = 'Air-Gap 0 B 硬锁已开启（点击解除）';
      psAirgapToggle.classList.add('ps-btn--airgap-active');
      psAirgapToggle.setAttribute('aria-pressed', 'true');
    }
    if (psAirgapLabel) psAirgapLabel.textContent = '当前状态：Air-Gap 0 B 四进程硬锁生效 · 公网出站归零';
    if (psProxyStat) psProxyStat.textContent = '0 B 硬阻断';
    if (psProxyDesc) psProxyDesc.textContent = '公网套接字已切断';
  } else {
    if (psAirRedacted) psAirRedacted.innerHTML = s.masked;
    if (psAirRestored) psAirRestored.innerHTML = s.restored;
    if (psAirWireTag) {
      psAirWireTag.textContent = '脱敏占位符外发';
      psAirWireTag.classList.remove('is-warn');
    }
    if (psAirWireTitle) psAirWireTitle.textContent = '云端通道可见载荷';
    if (psAirBytes) psAirBytes.textContent = s.bytes;
    if (psAirSseTag) psAirSseTag.textContent = '毫秒原位还原';
    if (psAirgapToggle) {
      psAirgapToggle.textContent = '切换 Air-Gap 0 B 纯本地硬锁';
      psAirgapToggle.classList.remove('ps-btn--airgap-active');
      psAirgapToggle.setAttribute('aria-pressed', 'false');
    }
    if (psAirgapLabel) psAirgapLabel.textContent = '当前状态：易失 RAM 双向脱敏守护中 · 公网明文 0 B';
    if (psProxyStat) psProxyStat.textContent = '0 B 明文';
    if (psProxyDesc) psProxyDesc.textContent = '五类边界透明审计';
  }

  psAirWireCard?.classList.toggle('is-airgap', psAirgapOn);
  psProcStrip?.classList.toggle('is-airgap', psAirgapOn);

  psAirTabs.forEach((btn) => {
    const active = btn.dataset.scene === psAirScene;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  if (animate && !prefersReducedMotion) {
    gsap.fromTo(
      '#airlock .ps-dark-card',
      { y: 10, opacity: 0.72 },
      { y: 0, opacity: 1, duration: 0.36, stagger: 0.07, ease: 'power2.out' }
    );
  }
}

psAirTabs.forEach((b) =>
  b.addEventListener('click', () => {
    psAirScene = b.dataset.scene || 'apikey';
    renderPsAirlock(true);
  })
);
psAirgapToggle?.addEventListener('click', () => {
  psAirgapOn = !psAirgapOn;
  renderPsAirlock(true);
});
document.getElementById('psReplayAirlock')?.addEventListener('click', () => renderPsAirlock(true));
renderPsAirlock(false);

/* -------------------------------------------------------------------------- */
/* 5. 24 GB 4-Level Memory Attribution Relief                                  */
/* -------------------------------------------------------------------------- */
let psRamRelieved = false;
const psRamBtn = document.getElementById('psRamBtn');
const psRamSummary = document.getElementById('psRamSummary');

psRamBtn?.addEventListener('click', () => {
  psRamRelieved = !psRamRelieved;
  const vals = psRamRelieved
    ? ['8.2 GB', '6.2 GB', '2.4 GB', '0.6 GB']
    : ['8.2 GB', '6.8 GB', '5.3 GB', '2.6 GB'];
  document.querySelectorAll('#psRamBars [data-val]').forEach((el, i) => {
    el.textContent = vals[i];
  });
  if (psRamBtn) psRamBtn.textContent = psRamRelieved ? '恢复模拟负载' : '一键安全减压';
  if (psRamSummary) {
    psRamSummary.textContent = psRamRelieved
      ? '已安全释放 5.5 GB · 当前 17.4 / 24.0 GB（活跃 Agent 0 中断）'
      : '当前占用 22.9 / 24.0 GB';
  }
});

/* -------------------------------------------------------------------------- */
/* 6. #benchmarks — 6-Tier Filter + Animated LoCoMo & Linger Benchmark         */
/* -------------------------------------------------------------------------- */
const psHwRows = [
  {
    vendor: 'mac',
    tier: 'Mac 16 GB',
    model: 'Spark-X2.6-4B Q4_K_M',
    tok: 41,
    score: '31.5',
    equiv: '≈ Gemini 2.5 Pro',
  },
  {
    vendor: 'mac',
    tier: 'Mac 24 GB',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    tok: 29.9,
    score: '53.4',
    equiv: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'mac',
    tier: 'Mac 32 GB',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    tok: 30,
    score: '54.2',
    equiv: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    tier: 'NVIDIA 8 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tok: 50,
    score: '53.9',
    equiv: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    tier: 'NVIDIA 12 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tok: 68,
    score: '53.9',
    equiv: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    tier: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    tok: 128.5,
    score: '58.8',
    equiv: '≈ Claude Opus 4.6',
  },
];

const psBenchGrid = document.getElementById('psBenchGrid');
const psFilterPills = Array.from(document.querySelectorAll<HTMLButtonElement>('#benchmarks .ps-filter-pill'));

function renderPsBench(filter: string) {
  const rows = filter === 'all' ? psHwRows : psHwRows.filter((r) => r.vendor === filter);
  if (psBenchGrid) {
    psBenchGrid.innerHTML = rows
      .map((r) => {
        const w = Math.min(100, Math.round((r.tok / 135) * 100));
        return `<article class="ps-bench-card">
          <div class="ps-bench-card__top">
            <span class="ps-bench-card__tier">${r.tier}</span>
            <span class="ps-bench-card__equiv">${r.equiv}</span>
          </div>
          <div class="ps-bench-card__model">${r.model}</div>
          <div class="ps-bench-card__nums">
            <span class="ps-bench-card__tok">${r.tok} tok/s</span>
            <span class="ps-bench-card__score">SimplexAI ${r.score}</span>
          </div>
          <div class="ps-meter"><i style="width:${w}%"></i></div>
        </article>`;
      })
      .join('');
  }
  psFilterPills.forEach((b) => {
    const active = b.dataset.filter === filter;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-selected', String(active));
  });
}

psFilterPills.forEach((b) =>
  b.addEventListener('click', () => renderPsBench(b.dataset.filter || 'all'))
);
renderPsBench('all');

const fillPsCharts = () => {
  document.querySelectorAll<HTMLElement>('.ps-chart-fill[data-w]').forEach((el) => {
    el.style.width = `${el.dataset.w}%`;
  });
};

if (prefersReducedMotion) {
  fillPsCharts();
} else {
  ScrollTrigger.create({
    trigger: '#benchmarks',
    start: 'top 80%',
    once: true,
    onEnter: fillPsCharts,
  });
}

/* -------------------------------------------------------------------------- */
/* 7. #install — 4 Platforms + Dry-Run Ed25519 + SHA-256 Hash Lock Card        */
/* -------------------------------------------------------------------------- */
const psPlatforms: Record<string, { meta: string; cmd: string; note: string }> = {
  macos: {
    meta: 'macOS Apple Silicon (.dmg) · 免 sudo · 保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '支持 LINGERX_DRY_RUN=1 零副作用预检 · 强制 SHA-256 二进制校验',
  },
  windows: {
    meta: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '内置 PowerShell & Git Bash，无需 WSL · 支持 $env:LINGERX_DRY_RUN="1" 预检',
  },
  linux: {
    meta: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '原生二进制与 Docker Compose 双向支持 · 保留 ~/.lingerx 本地知识图谱',
  },
  mobile: {
    meta: 'Android (.apk) + iOS TestFlight · 移动审批端',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh -s -- --pair-mobile',
    note: '局域网零云端配对，随时审批 SHA-256 外发哈希锁任务卡',
  },
};

const psPlatMeta = document.getElementById('psPlatMeta');
const psCmdInput = document.getElementById('psCmdInput') as HTMLInputElement | null;
const psPlatNote = document.getElementById('psPlatNote');
const psCopyBtn = document.getElementById('psCopyBtn');
const psPlatBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-plat]'));

psPlatBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const k = btn.dataset.plat || 'macos';
    const cfg = psPlatforms[k] || psPlatforms.macos;
    if (psPlatMeta) psPlatMeta.textContent = cfg.meta;
    if (psCmdInput) psCmdInput.value = cfg.cmd;
    if (psPlatNote) psPlatNote.textContent = cfg.note;
    psPlatBtns.forEach((b) => {
      const active = b.dataset.plat === k;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
  });
});

psCopyBtn?.addEventListener('click', async () => {
  const val = psCmdInput?.value || '';
  try {
    await navigator.clipboard.writeText(val);
    psCopyBtn.textContent = '已复制到剪贴板 ✓';
  } catch {
    psCopyBtn.textContent = '命令已选中';
  }
  setTimeout(() => {
    if (psCopyBtn) psCopyBtn.textContent = '复制安装命令';
  }, 1800);
});

const psDryRunOut = document.getElementById('psDryRunOut');
const psDryRunBtn = document.getElementById('psDryRunBtn');
let dryTimers: number[] = [];

const dryLines = [
  '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  '[1/5] 启动零副作用预检（免 sudo / 免 UAC / 保护 ~/.lingerx）',
  '[2/5] 请求 Cloudflare Worker 边缘 Ed25519 验签（Fail-Closed）',
  '[3/5] 核对固定公钥指纹：',
  '      a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c [OK]',
  '[4/5] 校验 LingerX v0.13.0 发行签名与 SHA-256 校验和 [PASS]',
  '[5/5] 预检完成：0 文件改动，验签可信，可正式安装。',
];

psDryRunBtn?.addEventListener('click', () => {
  dryTimers.forEach((id) => window.clearTimeout(id));
  dryTimers = [];
  if (!psDryRunOut) return;
  psDryRunOut.textContent = '';
  if (prefersReducedMotion) {
    psDryRunOut.textContent = dryLines.join('\n');
    return;
  }
  dryLines.forEach((line, i) => {
    const id = window.setTimeout(() => {
      if (psDryRunOut) psDryRunOut.textContent += (i === 0 ? '' : '\n') + line;
    }, i * 220);
    dryTimers.push(id);
  });
});

// SHA-256 Hash Lock Approval Card
const BASE_PAYLOAD = `{
  "action": "release.publish",
  "repo": "oldwinter/linger",
  "version": "v0.13.0",
  "channel": "stable-signed",
  "plaintext_secrets": 0
}`;

const MOD_PAYLOAD = `{
  "action": "release.publish",
  "repo": "oldwinter/linger",
  "version": "v0.13.0",
  "channel": "untrusted-mirror",
  "plaintext_secrets": 0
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

let psLockedDigest = '';
let psCurPayload = BASE_PAYLOAD;
let psTampered = false;

const psPayloadText = document.getElementById('psPayloadText');
const psHashLocked = document.getElementById('psHashLocked');
const psHashLive = document.getElementById('psHashLive');
const psApprovalCard = document.getElementById('psApprovalCard');
const psApprovalBadge = document.getElementById('psApprovalBadge');
const psApprovalMsg = document.getElementById('psApprovalMsg');

async function updatePsApproval(mode: 'init' | 'approve' | 'tamper' | 'reset') {
  if (mode === 'init') {
    psLockedDigest = await sha256(BASE_PAYLOAD);
    if (psHashLocked) psHashLocked.textContent = psLockedDigest;
  }
  if (mode === 'reset') {
    psCurPayload = BASE_PAYLOAD;
    psTampered = false;
  } else if (mode === 'tamper') {
    psCurPayload = MOD_PAYLOAD;
    psTampered = true;
  }

  if (psPayloadText) psPayloadText.textContent = psCurPayload;
  const live = await sha256(psCurPayload);
  if (psHashLive) psHashLive.textContent = live;

  if (live !== psLockedDigest || psTampered) {
    psApprovalCard?.classList.add('is-tampered');
    if (psApprovalBadge) {
      psApprovalBadge.textContent = '1-Bit 篡改 · 已熔断';
      psApprovalBadge.classList.add('is-warn');
    }
    if (psApprovalMsg) {
      psApprovalMsg.textContent =
        'FAIL-CLOSED 熔断生效：SHA-256 摘要失配（channel 字段被篡改），外发请求已被硬阻断。';
    }
  } else if (mode === 'approve') {
    psApprovalCard?.classList.remove('is-tampered');
    if (psApprovalBadge) {
      psApprovalBadge.textContent = '已验签批准 ✓';
      psApprovalBadge.classList.remove('is-warn');
    }
    if (psApprovalMsg) {
      psApprovalMsg.textContent =
        'SHA-256 哈希锁 100% 一致 · 外发操作已放行并记录至本地透明审计日志。';
    }
  } else {
    psApprovalCard?.classList.remove('is-tampered');
    if (psApprovalBadge) {
      psApprovalBadge.textContent = '等待人工审批';
      psApprovalBadge.classList.remove('is-warn');
    }
    if (psApprovalMsg) {
      psApprovalMsg.textContent =
        '摘要一致 · 可安全批准放行，或点击「模拟 1 字节篡改」验证 1-bit 熔断。';
    }
  }
}

document.getElementById('psApproveBtn')?.addEventListener('click', () => updatePsApproval('approve'));
document.getElementById('psTamperBtn')?.addEventListener('click', () => updatePsApproval('tamper'));
document.getElementById('psResetBtn')?.addEventListener('click', () => updatePsApproval('reset'));
updatePsApproval('init');

/* -------------------------------------------------------------------------- */
/* 8. GSAP Scroll Choreography (Hero opacity 1 at 0s, zero stuck sections)     */
/* -------------------------------------------------------------------------- */
if (!prefersReducedMotion) {
  gsap.from('.ps-tier-card, .ps-product-card', {
    y: 20,
    duration: 0.6,
    stagger: 0.08,
    ease: 'power2.out',
    clearProps: 'transform',
    scrollTrigger: {
      trigger: '#polystrata',
      start: 'top 82%',
      once: true,
    },
  });

  gsap.from('.ps-plus-banner', {
    y: 22,
    duration: 0.65,
    ease: 'power2.out',
    clearProps: 'transform',
    scrollTrigger: {
      trigger: '#memory',
      start: 'top 84%',
      once: true,
    },
  });
}

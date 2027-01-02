import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. Progress Bar, Mobile Sheet & Product Tabs                               */
/* -------------------------------------------------------------------------- */
const abProgressBar = document.getElementById('abProgressBar');
const onScroll = () => {
  if (!abProgressBar) return;
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  abProgressBar.style.width = `${Math.min(100, (window.scrollY / max) * 100).toFixed(1)}%`;
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileSheet = document.getElementById('mobileSheet');
if (mobileMenuBtn && mobileSheet) {
  mobileMenuBtn.addEventListener('click', () => {
    const open = mobileSheet.classList.toggle('is-open');
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
  });
  mobileSheet.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      mobileSheet.classList.remove('is-open');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

document.querySelectorAll<HTMLAnchorElement>('.product-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.product-tab').forEach((t) => t.classList.toggle('is-active', t === tab));
  });
});

/* Clickable Heart Buttons */
document.addEventListener('click', (e) => {
  const target = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('.heart-circle');
  if (!target) return;
  const saved = target.classList.toggle('is-saved');
  target.setAttribute('aria-pressed', String(saved));
});

/* -------------------------------------------------------------------------- */
/* 2. Interactive Pill Search Bar (Cycles Hardware & Mode + Search Orb Jump)  */
/* -------------------------------------------------------------------------- */
const searchHwCycle = [
  { key: '12gb', label: 'RTX 3060 12 GB · 125B' },
  { key: '24gb', label: 'RTX 4090 D 24 GB · 399 tok/s' },
  { key: '8gb', label: '消费级 8 GB · Qwen4-35B 128K' },
  { key: 'm5', label: 'Apple M5 Ultra · 256K' },
];
let searchHwIdx = 0;
let searchAirgapPref = false;

const searchTeamCycle = [
  'Claude Code · Codex · Pi',
  'Antigravity · Claude Code',
  '四进程本地共享 Memory Wiki',
];
let searchTeamIdx = 0;

const searchSegHw = document.getElementById('searchSegHw');
const searchHwVal = document.getElementById('searchHwVal');
const searchSegMode = document.getElementById('searchSegMode');
const searchModeVal = document.getElementById('searchModeVal');
const searchSegTeam = document.getElementById('searchSegTeam');
const searchTeamVal = document.getElementById('searchTeamVal');
const searchOrbBtn = document.getElementById('searchOrbBtn');

searchSegHw?.addEventListener('click', () => {
  searchHwIdx = (searchHwIdx + 1) % searchHwCycle.length;
  if (searchHwVal) searchHwVal.textContent = searchHwCycle[searchHwIdx].label;
  applyTier(searchHwCycle[searchHwIdx].key);
});

searchSegMode?.addEventListener('click', () => {
  searchAirgapPref = !searchAirgapPref;
  if (searchModeVal) {
    searchModeVal.textContent = searchAirgapPref ? 'Air-Gap 0 B 纯本地硬锁' : '易失 RAM 脱敏 · 可一键 0 B';
  }
  isAirGap = searchAirgapPref;
  renderAirlock();
});

searchSegTeam?.addEventListener('click', () => {
  searchTeamIdx = (searchTeamIdx + 1) % searchTeamCycle.length;
  if (searchTeamVal) searchTeamVal.textContent = searchTeamCycle[searchTeamIdx];
});

searchOrbBtn?.addEventListener('click', () => {
  applyTier(searchHwCycle[searchHwIdx].key);
  document.getElementById('polystrata')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
});

/* -------------------------------------------------------------------------- */
/* 3. Hero Warm Sunlit Local Habitat Canvas 2D                                */
/* -------------------------------------------------------------------------- */
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const cards = [
    { label: 'Claude Code', sub: 'Herdr-Core · Active', rx: 0.22, ry: 0.30, accent: '#ff385c' },
    { label: 'Memory Wiki', sub: 'LoCoMo 95.0%', rx: 0.72, ry: 0.28, accent: '#222222' },
    { label: 'PolyStrata 125B', sub: '45.5 tok/s · ¥0', rx: 0.48, ry: 0.50, accent: '#ff385c' },
    { label: 'Privacy Airlock', sub: 'Volatile RAM · 0 B', rx: 0.76, ry: 0.58, accent: '#222222' },
    { label: 'Codex · Pi', sub: 'L1/L2 Unkillable', rx: 0.24, ry: 0.62, accent: '#6a6a6a' },
  ];

  const draw = (ms: number) => {
    const t = prefersReducedMotion ? 0 : ms * 0.001;
    ctx.clearRect(0, 0, w, h);

    // Warm sunlit linen gradient background (strictly Airbnb light warm palette)
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#fff7f8');
    bg.addColorStop(0.55, '#f9f8f7');
    bg.addColorStop(1, '#fff0f3');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Soft organic architectural rings
    const cx = w * 0.48;
    const cy = h * 0.46;
    [95, 160, 230].forEach((r, idx) => {
      ctx.strokeStyle = idx === 0 ? 'rgba(255, 56, 92, 0.20)' : 'rgba(34, 34, 34, 0.07)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r + Math.sin(t + idx) * 4, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Connection arcs from central hub (index 2) to peers
    const hub = cards[2];
    const hx = hub.rx * w;
    const hy = hub.ry * h;

    cards.forEach((c, idx) => {
      if (idx === 2) return;
      const px = c.rx * w;
      const py = c.ry * h + Math.sin(t * 1.3 + idx) * 4;

      ctx.strokeStyle = 'rgba(255, 56, 92, 0.24)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.setLineDash([]);

      // Traveling warm Rausch pulse dot
      const prog = (t * 0.42 + idx * 0.23) % 1;
      const dx = hx + (px - hx) * prog;
      const dy = hy + (py - hy) * prog;
      ctx.fillStyle = '#ff385c';
      ctx.beginPath();
      ctx.arc(dx, dy, 3.6, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw soft pill nodes
    cards.forEach((c, idx) => {
      const px = c.rx * w;
      const py = c.ry * h + (idx === 2 ? 0 : Math.sin(t * 1.3 + idx) * 4);
      const pw = idx === 2 ? 156 : 132;
      const ph = 46;

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = idx === 2 ? '#ff385c' : '#dddddd';
      ctx.lineWidth = idx === 2 ? 1.8 : 1;
      ctx.beginPath();
      ctx.roundRect(px - pw / 2, py - ph / 2, pw, ph, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = c.accent;
      ctx.beginPath();
      ctx.arc(px - pw / 2 + 16, py, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#222222';
      ctx.font = '600 12px "DM Sans", sans-serif';
      ctx.fillText(c.label, px - pw / 2 + 28, py - 2);

      ctx.fillStyle = '#6a6a6a';
      ctx.font = '400 10.5px "DM Sans", sans-serif';
      ctx.fillText(c.sub, px - pw / 2 + 28, py + 13);
    });

    if (!prefersReducedMotion) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}
initHeroCanvas();

/* -------------------------------------------------------------------------- */
/* 4. Interactive Module 1: PolyStrata MoE + BasinKV                          */
/* -------------------------------------------------------------------------- */
interface TierSpec {
  badge: string;
  title: string;
  speedBase: number;
  speedDflash?: number;
  context: string;
  rating: string;
  vram: number;
  vramTxt: string;
  ram: number;
  ramTxt: string;
  nvme: number;
  nvmeTxt: string;
}

const tierSpecs: Record<string, TierSpec> = {
  '8gb': {
    badge: '消费级 8 GB 显存 · BasinKV 128K',
    title: 'Qwen4-35B-A3B · 82–94 tok/s @ 128K',
    speedBase: 88.0,
    context: '128K BasinKV 稀疏',
    rating: '53.9',
    vram: 58,
    vramTxt: '58% · 7.4 GB',
    ram: 30,
    ramTxt: '30% · 14.2 GB',
    nvme: 12,
    nvmeTxt: '12% · 零阻塞',
  },
  '12gb': {
    badge: 'RTX 3060 12 GB + 64 GB RAM',
    title: 'Qwen3.8-Flash-Next (125B MoE)',
    speedBase: 45.5,
    context: '128K 分层协同',
    rating: '53.9',
    vram: 32,
    vramTxt: '32% · 11.2 GB',
    ram: 48,
    ramTxt: '48% · 41.6 GB',
    nvme: 20,
    nvmeTxt: '20% · 预取掩盖',
  },
  '24gb': {
    badge: 'RTX 4090 D 24 GB · 256K + DFlash2',
    title: 'Qwen3.8-Flash-Next · 131–191 / 399 tok/s',
    speedBase: 191.0,
    speedDflash: 399.0,
    context: '256K 稀疏卸载',
    rating: '58.8',
    vram: 74,
    vramTxt: '74% · 22.8 GB',
    ram: 20,
    ramTxt: '20% · 24.0 GB',
    nvme: 6,
    nvmeTxt: '6% · 热命中',
  },
  m5: {
    badge: 'Apple M5 Ultra · 统一内存 256K',
    title: 'Apple Silicon 256K 静音旗舰',
    speedBase: 105.0,
    context: '256K 统一内存',
    rating: '54.2',
    vram: 86,
    vramTxt: '86% · 统一内存',
    ram: 12,
    ramTxt: '12% · 稀疏 KV',
    nvme: 2,
    nvmeTxt: '2% · 冷按需',
  },
};

let activeTier = '12gb';
let dflashEnabled = false;
const speedTween = { val: 45.5 };

const polyBadge = document.getElementById('polyBadge');
const polyTitle = document.getElementById('polyTitle');
const polySpeedDisplay = document.getElementById('polySpeedDisplay');
const vramVal = document.getElementById('vramVal');
const ramVal = document.getElementById('ramVal');
const nvmeVal = document.getElementById('nvmeVal');
const vramFill = document.getElementById('vramFill');
const ramFill = document.getElementById('ramFill');
const nvmeFill = document.getElementById('nvmeFill');
const resRatingVal = document.getElementById('resRatingVal');
const resContext = document.getElementById('resContext');
const resSpeedSummary = document.getElementById('resSpeedSummary');
const dflashCheck = document.getElementById('dflashCheck') as HTMLInputElement | null;

function applyTier(key: string) {
  activeTier = key;
  const spec = tierSpecs[key] || tierSpecs['12gb'];

  document.querySelectorAll<HTMLButtonElement>('#polyTierBtns .tier-choice').forEach((btn) => {
    const on = btn.dataset.tier === key;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-selected', String(on));
  });

  const target = key === '24gb' && dflashEnabled && spec.speedDflash ? spec.speedDflash : spec.speedBase;
  if (polyBadge) polyBadge.textContent = spec.badge;
  if (polyTitle) polyTitle.textContent = spec.title;
  if (vramVal) vramVal.textContent = spec.vramTxt;
  if (ramVal) ramVal.textContent = spec.ramTxt;
  if (nvmeVal) nvmeVal.textContent = spec.nvmeTxt;
  if (vramFill) vramFill.style.width = `${spec.vram}%`;
  if (ramFill) ramFill.style.width = `${spec.ram}%`;
  if (nvmeFill) nvmeFill.style.width = `${spec.nvme}%`;
  if (resRatingVal) resRatingVal.textContent = spec.rating;
  if (resContext) resContext.textContent = key === '24gb' && dflashEnabled ? '256K + DFlash2 投机解码' : spec.context;
  if (resSpeedSummary) resSpeedSummary.textContent = `${target} tok/s`;

  if (prefersReducedMotion || !polySpeedDisplay) {
    speedTween.val = target;
    if (polySpeedDisplay) polySpeedDisplay.textContent = target >= 100 ? String(Math.round(target)) : target.toFixed(1);
  } else {
    gsap.to(speedTween, {
      val: target,
      duration: 0.5,
      ease: 'power2.out',
      onUpdate: () => {
        if (polySpeedDisplay) {
          polySpeedDisplay.textContent = target >= 100 ? String(Math.round(speedTween.val)) : speedTween.val.toFixed(1);
        }
      },
    });
  }
}

document.querySelectorAll<HTMLButtonElement>('#polyTierBtns .tier-choice').forEach((btn) => {
  btn.addEventListener('click', () => applyTier(btn.dataset.tier || '12gb'));
});

dflashCheck?.addEventListener('change', () => {
  dflashEnabled = dflashCheck.checked;
  if (dflashEnabled && activeTier !== '24gb') applyTier('24gb');
  else applyTier(activeTier);
});

/* PolyStrata Warm Canvas 2D Visualizer */
function initPolyCanvas() {
  const canvas = document.getElementById('polyCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const render = (ms: number) => {
    const t = prefersReducedMotion ? 0 : ms * 0.001;
    const spec = tierSpecs[activeTier] || tierSpecs['12gb'];
    const mult = activeTier === '24gb' && dflashEnabled ? 2.3 : activeTier === '24gb' ? 1.5 : 1.0;

    ctx.clearRect(0, 0, w, h);

    // Subtle hairline grid
    ctx.strokeStyle = '#ebebeb';
    ctx.lineWidth = 1;
    for (let x = 36; x < w; x += 56) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    const lanes = [
      { y: h * 0.24, color: '#ff385c', label: `VRAM 热专家 · ${spec.vram}%`, pct: spec.vram },
      { y: h * 0.50, color: '#222222', label: `RAM 温专家 · ${spec.ram}%`, pct: spec.ram },
      { y: h * 0.74, color: '#929292', label: `NVMe 冷专家 · ${spec.nvme}%`, pct: spec.nvme },
    ];

    lanes.forEach((lane, idx) => {
      ctx.strokeStyle = '#dddddd';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, lane.y);
      ctx.lineTo(w - 20, lane.y);
      ctx.stroke();

      ctx.fillStyle = '#6a6a6a';
      ctx.font = '600 11px "DM Sans", sans-serif';
      ctx.fillText(lane.label, 20, lane.y - 10);

      const pills = Math.max(3, Math.round(lane.pct / 13));
      for (let i = 0; i < pills; i++) {
        const phase = (t * 0.24 * mult * (1.2 - idx * 0.2) + i / pills) % 1;
        const sx = 20 + phase * (w - 64);
        ctx.fillStyle = lane.color;
        ctx.beginPath();
        ctx.roundRect(sx, lane.y - 6, 22, 12, 6);
        ctx.fill();
      }
    });

    // BasinKV Smooth Curve at bottom
    ctx.beginPath();
    ctx.strokeStyle = '#ff385c';
    ctx.lineWidth = 2;
    for (let x = 20; x <= w - 20; x += 6) {
      const r = (x - 20) / Math.max(1, w - 40);
      const y = h - 18 - Math.exp(-Math.pow((r - 0.5) * 3, 2)) * 18 + Math.sin(r * 10 + t * 2) * 3;
      if (x === 20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#222222';
    ctx.font = '600 10.5px "DM Sans", sans-serif';
    ctx.fillText(`BasinKV 稀疏上下文曲线 · ${spec.context}`, 20, h - 5);

    if (!prefersReducedMotion) requestAnimationFrame(render);
  };
  requestAnimationFrame(render);
}
initPolyCanvas();

/* -------------------------------------------------------------------------- */
/* 5. Interactive Module 2: Privacy Airlock & Air-Gap 0 B                     */
/* -------------------------------------------------------------------------- */
const airlockData: Record<string, { raw: string; mask: string; restored: string; bytes: string }> = {
  apikey: {
    raw: `检查结算服务配置，使用凭证 <span class="hl-secret">sk-live-9f84a2c7e1b04d39</span> 刷新签名校验脚本。`,
    mask: `检查结算服务配置，使用凭证 <span class="hl-mask">[RAM_SECRET_01]</span> 刷新签名校验脚本。`,
    restored: `脚本已在本地原位填入 <span class="hl-ok">sk-live-9f84a2c7e1b04d39</span>，原词全程仅留易失 RAM。`,
    bytes: '384 B (零原词)',
  },
  intranet: {
    raw: `分析内网数据库 <span class="hl-secret">10.24.8.19:5432</span> 慢查询计划并生成索引建议。`,
    mask: `分析内网数据库 <span class="hl-mask">[INTRANET_NODE_A]:5432</span> 慢查询计划并生成索引建议。`,
    restored: `已输出针对 <span class="hl-ok">10.24.8.19:5432</span> 的索引方案，内网拓扑零外泄。`,
    bytes: '312 B (零原词)',
  },
  codename: {
    raw: `整理 <span class="hl-secret">Project-Helios-Q4</span> 未公开硬件路线图并同步给本地团队。`,
    mask: `整理 <span class="hl-mask">[PROJECT_TOKEN_07]</span> 未公开硬件路线图并同步给本地团队。`,
    restored: `已基于本机 Memory Wiki 完成 <span class="hl-ok">Project-Helios-Q4</span> 摘要。`,
    bytes: '348 B (零原词)',
  },
};

let currentScene = 'apikey';
let isAirGap = false;

const sceneRaw = document.getElementById('sceneRaw');
const sceneMasked = document.getElementById('sceneMasked');
const sceneRestored = document.getElementById('sceneRestored');
const midStepLabel = document.getElementById('midStepLabel');
const midBytesLabel = document.getElementById('midBytesLabel');
const midExplain = document.getElementById('midExplain');
const airlockMidCard = document.getElementById('airlockMidCard');
const airgapBox = document.getElementById('airgapBox');
const airgapTitle = document.getElementById('airgapTitle');
const airgapDesc = document.getElementById('airgapDesc');
const airgapBtn = document.getElementById('airgapBtn');

function renderAirlock() {
  const sc = airlockData[currentScene] || airlockData.apikey;
  if (sceneRaw) sceneRaw.innerHTML = sc.raw;
  if (sceneRestored) sceneRestored.innerHTML = sc.restored;

  airlockMidCard?.classList.toggle('is-blocked', isAirGap);
  airgapBox?.classList.toggle('is-locked', isAirGap);

  if (isAirGap) {
    if (sceneMasked) {
      sceneMasked.innerHTML = `<span class="hl-secret">AIR-GAP 0 B 硬锁已生效</span><br/>四进程公网出站已彻底阻断，任务自动路由至本机 PolyStrata 离线闭环。`;
    }
    if (midStepLabel) midStepLabel.textContent = '02 公网硬阻断 · 0 B';
    if (midBytesLabel) midBytesLabel.textContent = '0 B (全本地)';
    if (midExplain) midExplain.textContent = '无任何外发字节离开本机网卡，满足最高保密工作流。';
    if (airgapTitle) airgapTitle.textContent = '当前：Air-Gap 0 B 纯本地硬锁';
    if (airgapDesc) airgapDesc.textContent = '四进程全部离线 · 公网流量严格归零';
    if (airgapBtn) {
      airgapBtn.textContent = '切回脱敏气闸';
      airgapBtn.setAttribute('aria-pressed', 'true');
    }
  } else {
    if (sceneMasked) sceneMasked.innerHTML = sc.mask;
    if (midStepLabel) midStepLabel.textContent = '02 出站占位符';
    if (midBytesLabel) midBytesLabel.textContent = sc.bytes;
    if (midExplain) midExplain.textContent = '云端仅见不可逆会话占位符，杜绝凭据与拓扑暴露。';
    if (airgapTitle) airgapTitle.textContent = '当前：易失 RAM 双向脱敏模式';
    if (airgapDesc) airgapDesc.textContent = '公网出站零原词 · 点击一键硬锁 0 B';
    if (airgapBtn) {
      airgapBtn.textContent = '开启 Air-Gap 0 B';
      airgapBtn.setAttribute('aria-pressed', 'false');
    }
  }

  document.querySelectorAll<HTMLElement>('.proc-val').forEach((el) => {
    el.textContent = isAirGap ? el.dataset.airgap || '0 B' : el.dataset.normal || '0 B';
  });
}

document.querySelectorAll<HTMLButtonElement>('#airlockScenes .scene-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentScene = btn.dataset.scene || 'apikey';
    document.querySelectorAll('#airlockScenes .scene-pill').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    renderAirlock();
  });
});

airgapBtn?.addEventListener('click', () => {
  isAirGap = !isAirGap;
  renderAirlock();
});
renderAirlock();

/* -------------------------------------------------------------------------- */
/* 6. Interactive Module 3: 6 Real Hardware Property Cards                    */
/* -------------------------------------------------------------------------- */
const hwList = [
  { plat: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: '31.5', tier: '≈ Gemini 2.5 Pro', flagship: false },
  { plat: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: '53.4', tier: '≈ Claude Sonnet 4.6', flagship: false },
  { plat: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: '54.2', tier: '≈ Claude Sonnet 4.6', flagship: false },
  { plat: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: '53.9', tier: '≈ Claude Sonnet 4.6', flagship: false },
  { plat: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: '53.9', tier: '≈ Claude Sonnet 4.6', flagship: false },
  { plat: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: '58.8', tier: '≈ Claude Opus 4.6', flagship: true },
];

const hwCardsGrid = document.getElementById('hwCardsGrid');
function renderHwCards(filter: string) {
  if (!hwCardsGrid) return;
  const items = filter === 'all' ? hwList : hwList.filter((i) => i.plat === filter);
  hwCardsGrid.innerHTML = items
    .map((item) => {
      const pct = Math.min(100, Math.round((item.speed / 128.5) * 100));
      return `
        <article class="property-card">
          <div class="property-plate ${item.flagship ? 'is-flagship' : ''}">
            <div class="plate-top-row">
              <span class="guest-favorite-badge">${item.flagship ? '旗舰首选 · ' : ''}${item.tier}</span>
              <button type="button" class="heart-circle ${item.flagship ? 'is-saved' : ''}" aria-label="收藏 ${item.hw}" aria-pressed="${item.flagship}">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 20.4l-1.35-1.23C5.4 14.4 2 11.32 2 7.5 2 4.42 4.42 2 7.5 2c1.74 0 3.41.81 4.5 2.09C13.09 2.81 14.76 2 16.5 2 19.58 2 22 4.42 22 7.5c0 3.82-3.4 6.9-8.65 11.68L12 20.4z"/>
                </svg>
              </button>
            </div>
            <div class="plate-speed-row">
              <div class="plate-speed-num">${item.speed} <small>tok/s</small></div>
              <div class="ab-track" style="margin-top:8px;">
                <div class="ab-fill ${item.flagship ? 'fill-rausch' : 'fill-ink'}" style="width:${pct}%"></div>
              </div>
            </div>
          </div>
          <div class="property-meta-row">
            <strong class="title-md" style="margin:0;">${item.hw}</strong>
            <span class="ink-rating">★ ${item.score}</span>
          </div>
          <div class="property-model">${item.model}</div>
          <div class="body-sm muted-copy"><strong>¥0.00</strong> 云端费 · SimplexAI ${item.score}</div>
        </article>
      `;
    })
    .join('');
}

document.querySelectorAll<HTMLButtonElement>('#benchFilters .cat-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.filter || 'all';
    document.querySelectorAll('#benchFilters .cat-tab').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    renderHwCards(f);
  });
});
renderHwCards('all');

/* -------------------------------------------------------------------------- */
/* 7. Interactive Module 4: Install + Ed25519 Dry-Run + SHA-256 Approval      */
/* -------------------------------------------------------------------------- */
const platData: Record<string, { meta: string; cmd: string; note: string }> = {
  macos: {
    meta: 'macOS Apple Silicon (.dmg / CLI) · 免 sudo',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '原生 Apple Silicon 签名包，支持 LINGERX_DRY_RUN=1 零副作用预检，自动保留 ~/.lingerx。',
  },
  windows: {
    meta: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '内置 PowerShell 与 Git Bash，免 WSL 开箱即用，升级完整保留 ~/.lingerx。',
  },
  linux: {
    meta: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '原生二进制与 Docker Compose 双模式，强制 Ed25519 Fail-Closed 边缘签名验真。',
  },
  mobile: {
    meta: 'Android (.apk) + iOS TestFlight · 移动端随身协同',
    cmd: 'https://lingerx.oldwinter.top/#mobile-download',
    note: '随时随地接收外发审批推送、查看 Live Center 实况，一键 Take Over 接管。',
  },
};

let activePlat = 'macos';
const platMetaLabel = document.getElementById('platMetaLabel');
const platCmdCode = document.getElementById('platCmdCode');
const platNoteText = document.getElementById('platNoteText');
const copyBtn = document.getElementById('copyBtn');

document.querySelectorAll<HTMLButtonElement>('#platTabs .plat-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    activePlat = btn.dataset.plat || 'macos';
    document.querySelectorAll('#platTabs .plat-tab').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    const d = platData[activePlat];
    if (d && platMetaLabel && platCmdCode && platNoteText) {
      platMetaLabel.textContent = d.meta;
      platCmdCode.textContent = d.cmd;
      platNoteText.textContent = d.note;
    }
  });
});

copyBtn?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(platData[activePlat]?.cmd || '');
  } catch {
    // ignore clipboard block
  }
  const orig = copyBtn.textContent;
  copyBtn.textContent = '已复制 ✓';
  setTimeout(() => {
    if (copyBtn) copyBtn.textContent = orig || '复制命令';
  }, 1500);
});

const dryRunBtn = document.getElementById('dryRunBtn') as HTMLButtonElement | null;
const dryRunOut = document.getElementById('dryRunOut');
const drySteps = [
  '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  '[1/4] Cloudflare Worker Edge Gate → manifest v0.13.0 verified',
  '[2/4] Ed25519 Pin → a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
  '[3/4] Fail-Closed Signature Check → PASS',
  '[4/4] SHA-256 Digest & ~/.lingerx Preserve → DRY-RUN OK (zero side effects)',
];

dryRunBtn?.addEventListener('click', () => {
  if (!dryRunOut || !dryRunBtn) return;
  dryRunBtn.disabled = true;
  let i = 0;
  dryRunOut.textContent = '';
  const step = () => {
    i += 1;
    dryRunOut.textContent = drySteps.slice(0, i).join('\n');
    if (i < drySteps.length) setTimeout(step, prefersReducedMotion ? 10 : 260);
    else dryRunBtn.disabled = false;
  };
  step();
});

/* SHA-256 Approval Card */
const EXP_HASH = '7c9b31e4a052d8f61e30b4a9c2817f5e0d4a62c891e3f5b20a47d6c18e93f10a';
const BAD_HASH = 'e3091f7a44c82d60b5a1983f72d4c0e91a58b2f6c7401d9e38a6b5c20f17e499';

const approvalCard = document.getElementById('approvalCard');
const approvalBadge = document.getElementById('approvalBadge');
const payloadPreview = document.getElementById('payloadPreview');
const hashActual = document.getElementById('hashActual');
const approvalFeedback = document.getElementById('approvalFeedback');
const approveBtn = document.getElementById('approveBtn') as HTMLButtonElement | null;
const tamperBtn = document.getElementById('tamperBtn');
const resetBtn = document.getElementById('resetBtn');

let tampered = false;
function updateApproval(state: 'idle' | 'approved' | 'tampered') {
  tampered = state === 'tampered';
  approvalCard?.classList.toggle('is-error', tampered);
  hashActual?.classList.toggle('is-mismatch', tampered);
  approvalFeedback?.classList.remove('is-error', 'is-ok');

  if (state === 'idle') {
    if (approvalBadge) approvalBadge.textContent = '待审批 · SHA-256 哈希锁';
    if (payloadPreview) payloadPreview.textContent = '{"release":"v0.13.0","cloud_fee":0,"channel":"ops-digest"}';
    if (hashActual) hashActual.textContent = EXP_HASH;
    if (approvalFeedback) approvalFeedback.textContent = '双端 SHA-256 指纹完全匹配，可安全批准放行或模拟 1 字节篡改演练熔断。';
    if (approveBtn) approveBtn.disabled = false;
  } else if (state === 'approved') {
    if (approvalBadge) approvalBadge.textContent = '已签名放行 · VERIFIED ✓';
    if (hashActual) hashActual.textContent = EXP_HASH;
    if (approvalFeedback) {
      approvalFeedback.textContent = '哈希锁校验通过，已使用本机私钥签名并放行外发动作。';
      approvalFeedback.classList.add('is-ok');
    }
    if (approveBtn) approveBtn.disabled = false;
  } else {
    if (approvalBadge) approvalBadge.textContent = '熔断拦截 · 1-BIT TAMPER';
    if (payloadPreview) payloadPreview.textContent = '{"release":"v0.13.0","cloud_fee":1,"channel":"ops-digest"}';
    if (hashActual) hashActual.textContent = BAD_HASH;
    if (approvalFeedback) {
      approvalFeedback.textContent = '检测到 1 字节载荷篡改（cloud_fee: 0 → 1），SHA-256 哈希锁已强制熔断并拦截外发！';
      approvalFeedback.classList.add('is-error');
    }
    if (approveBtn) approveBtn.disabled = true;
  }
}

approveBtn?.addEventListener('click', () => {
  if (!tampered) updateApproval('approved');
});
tamperBtn?.addEventListener('click', () => updateApproval('tampered'));
resetBtn?.addEventListener('click', () => updateApproval('idle'));

/* -------------------------------------------------------------------------- */
/* 8. Subtle GSAP ScrollTrigger Motion (Never leaves sections invisible)      */
/* -------------------------------------------------------------------------- */
if (!prefersReducedMotion) {
  gsap.utils.toArray<HTMLElement>('.mini-listing-card, .airlock-card').forEach((el, i) => {
    gsap.from(el, {
      y: 18,
      duration: 0.45,
      delay: (i % 4) * 0.05,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
    });
  });

  gsap.utils.toArray<HTMLElement>('.lb-anim').forEach((bar) => {
    const w = bar.dataset.w || '40';
    gsap.fromTo(
      bar,
      { width: '0%' },
      {
        width: `${w}%`,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: { trigger: bar, start: 'top 92%', once: true },
      }
    );
  });
}

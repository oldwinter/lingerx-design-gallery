import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. Mobile Nav Drawer & Quick Spec Search Jump
   ========================================================================== */
const menuToggle = document.getElementById('metaMenuToggle') as HTMLButtonElement | null;
const mobileDrawer = document.getElementById('metaMobileDrawer') as HTMLDivElement | null;

if (menuToggle && mobileDrawer) {
  menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!open));
    mobileDrawer.hidden = open;
  });
  mobileDrawer.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileDrawer.hidden = true;
    });
  });
}

const quickSearch = document.getElementById('specQuickSearch') as HTMLInputElement | null;
if (quickSearch) {
  quickSearch.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const q = quickSearch.value.trim().toLowerCase();
    if (!q) return;
    if (q.includes('air') || q.includes('0 b') || q.includes('隐私') || q.includes('ip')) {
      document.getElementById('airlock')?.scrollIntoView({ behavior: 'smooth' });
    } else if (q.includes('locomo') || q.includes('95') || q.includes('wiki')) {
      document.getElementById('benchmarks')?.scrollIntoView({ behavior: 'smooth' });
    } else if (q.includes('install') || q.includes('ed25519') || q.includes('sha')) {
      document.getElementById('install')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      document.getElementById('polystrata')?.scrollIntoView({ behavior: 'smooth' });
    }
  });
}

/* ==========================================================================
   2. Hero 60fps Spatial Optical Compute Core Canvas (Quest / Ray-Ban Lens Feel)
   ========================================================================== */
type LensKey = 'cobalt' | 'purple' | 'obsidian';

interface LensConfig {
  primary: string;
  secondary: string;
  glow: string;
  title: string;
  sub: string;
  rings: number;
}

const LENSES: Record<LensKey, LensConfig> = {
  cobalt: {
    primary: '#0091ff',
    secondary: '#0064e0',
    glow: 'rgba(0, 145, 255, 0.32)',
    title: 'RTX 3060 12 GB + 64 GB RAM',
    sub: 'Qwen3.8-Flash-Next 125B · 45.5 tok/s · ¥0.00',
    rings: 4
  },
  purple: {
    primary: '#d06bff',
    secondary: '#a121ce',
    glow: 'rgba(161, 33, 206, 0.36)',
    title: 'RTX 4090 D 24 GB · DFlash2',
    sub: 'BasinKV 256K · 131–191 tok/s · 峰值 399 tok/s',
    rings: 5
  },
  obsidian: {
    primary: '#7dd3fc',
    secondary: '#31a24c',
    glow: 'rgba(49, 162, 76, 0.28)',
    title: 'Apple M5 Ultra Unified',
    sub: 'Metal 统一热池 · 稳定 105 tok/s @ 256K',
    rings: 3
  }
};

function initMetaHeroCanvas(): void {
  const canvas = document.getElementById('metaHeroCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let activeLens: LensKey = 'cobalt';
  let w = 1200;
  let h = 510;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const readout = document.getElementById('heroLensReadout');

  function resize(): void {
    const rect = canvas!.getBoundingClientRect();
    w = Math.max(320, Math.round(rect.width));
    h = Math.max(360, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas!.width = w * dpr;
    canvas!.height = h * dpr;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  document.querySelectorAll<HTMLButtonElement>('[data-hero-lens]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-hero-lens]').forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      activeLens = (btn.dataset.heroLens as LensKey) || 'cobalt';
      const cfg = LENSES[activeLens];
      if (readout) {
        readout.innerHTML = `<strong>${cfg.title}</strong><span>${cfg.sub}</span>`;
      }
    });
  });

  // Pre-seed 3D orbital photonic nodes
  const particles = Array.from({ length: 48 }, (_, i) => ({
    angle: (i / 48) * Math.PI * 2,
    radius: 85 + (i % 6) * 28,
    tilt: ((i % 5) - 2) * 0.26,
    speed: 0.28 + (i % 4) * 0.12,
    size: 1.8 + (i % 3) * 1.1
  }));

  function frame(now: number): void {
    const t = prefersReducedMotion ? 1.2 : now * 0.001;
    const cfg = LENSES[activeLens];
    ctx!.clearRect(0, 0, w, h);

    const cx = w > 760 ? w * 0.68 : w * 0.52;
    const cy = h * 0.44;

    // Volumetric atmospheric halo
    const grad = ctx!.createRadialGradient(cx, cy, 18, cx, cy, Math.min(w, h) * 0.68);
    grad.addColorStop(0, cfg.glow);
    grad.addColorStop(0.45, 'rgba(0, 100, 224, 0.12)');
    grad.addColorStop(1, 'rgba(6, 12, 20, 0)');
    ctx!.fillStyle = grad;
    ctx!.fillRect(0, 0, w, h);

    // Subtle precision spatial grid
    ctx!.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx!.lineWidth = 1;
    for (let x = 0; x < w; x += 48) {
      ctx!.beginPath();
      ctx!.moveTo(x, 0);
      ctx!.lineTo(x, h);
      ctx!.stroke();
    }
    for (let y = 0; y < h; y += 48) {
      ctx!.beginPath();
      ctx!.moveTo(0, y);
      ctx!.lineTo(w, y);
      ctx!.stroke();
    }

    // Meta Infinity Ribbon + Concentric Spatial Rings
    for (let r = 0; r < cfg.rings; r++) {
      const rx = 110 + r * 44;
      const ry = 54 + r * 22;
      const rot = t * (0.14 + r * 0.05) * (r % 2 === 0 ? 1 : -1) + r * 0.5;
      ctx!.save();
      ctx!.translate(cx, cy);
      ctx!.rotate(rot);
      ctx!.beginPath();
      ctx!.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx!.strokeStyle = r === 0 ? cfg.primary : 'rgba(255, 255, 255, 0.16)';
      ctx!.lineWidth = r === 0 ? 2 : 1;
      ctx!.stroke();
      ctx!.restore();
    }

    // Glowing Figure-Eight Spatial Infinity Core
    ctx!.save();
    ctx!.translate(cx, cy);
    ctx!.beginPath();
    const scaleX = Math.min(185, w * 0.22);
    const scaleY = scaleX * 0.48;
    for (let s = 0; s <= 120; s++) {
      const u = (s / 120) * Math.PI * 2;
      const x = Math.sin(u) * scaleX;
      const y = Math.sin(u) * Math.cos(u) * scaleY * 2 + Math.sin(u * 2 + t) * 4;
      if (s === 0) ctx!.moveTo(x, y);
      else ctx!.lineTo(x, y);
    }
    ctx!.strokeStyle = cfg.primary;
    ctx!.lineWidth = 2.6;
    ctx!.shadowColor = cfg.primary;
    ctx!.shadowBlur = 18;
    ctx!.stroke();
    ctx!.shadowBlur = 0;
    ctx!.restore();

    // Photonic compute nodes orbiting the core
    particles.forEach((p, idx) => {
      const a = p.angle + t * p.speed;
      const px = cx + Math.cos(a) * p.radius * 1.45;
      const py = cy + Math.sin(a) * p.radius * 0.62 + Math.cos(a + p.tilt) * 26;
      ctx!.beginPath();
      ctx!.arc(px, py, p.size, 0, Math.PI * 2);
      ctx!.fillStyle = idx % 3 === 0 ? cfg.primary : 'rgba(255, 255, 255, 0.72)';
      ctx!.fill();
    });

    if (!prefersReducedMotion) {
      requestAnimationFrame(frame);
    }
  }

  requestAnimationFrame(frame);
}

/* ==========================================================================
   3. PDP PolyStrata + BasinKV Interactive Configurator (#polystrata)
   ========================================================================== */
interface MetaTier {
  title: string;
  hw: string;
  desc: string;
  tok: number;
  burstTok: number;
  ctx: string;
  kv: string;
  vramPct: number;
  ramPct: number;
  vramText: string;
  ramText: string;
  hot: number;
  warm: number;
  cold: number;
}

const META_TIERS: Record<string, MetaTier> = {
  '8gb': {
    title: '8 GB 显存 · 128K 长上下文',
    hw: 'NVIDIA 8 GB VRAM + 32 GB RAM',
    desc: 'Qwen4-35B-A3B 在消费级 8 GB 显存下实测飙至 82–94 tok/s @ 128K，BasinKV 稀疏卸载守住显存红线。',
    tok: 88,
    burstTok: 94,
    ctx: '128K',
    kv: '5.1×',
    vramPct: 68,
    ramPct: 44,
    vramText: '12 个高频热专家驻留 8 GB VRAM',
    ramText: '14 个温专家低延迟协同 32 GB RAM',
    hot: 12,
    warm: 14,
    cold: 6
  },
  '12gb': {
    title: '12 GB 125B 旗舰协同',
    hw: 'RTX 3060 12 GB + 64 GB RAM + NVMe',
    desc: 'Qwen3.8-Flash-Next 125B 在 RTX 3060 12 GB + 64 GB RAM 实测达 45.5 tok/s，单机获得 Claude 级旗舰推理。',
    tok: 45.5,
    burstTok: 52.0,
    ctx: '128K',
    kv: '4.2×',
    vramPct: 76,
    ramPct: 58,
    vramText: '常驻 18 个高频专家，零 PCIe 往返延迟',
    ramText: '协同 34 个温专家，PCIe 预取流水线',
    hot: 18,
    warm: 22,
    cold: 10
  },
  '24gb': {
    title: '24 GB 4090 D · DFlash2 极速版',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    desc: '256K 超长上下文常规 131–191 tok/s，开启 DFlash2 投机解码后峰值飙升至 399 tok/s。',
    tok: 191,
    burstTok: 399,
    ctx: '256K',
    kv: '6.0×',
    vramPct: 86,
    ramPct: 32,
    vramText: '28 个热专家满血驻留 24 GB GDDR6X',
    ramText: '12 个温专家高速预热 · DFlash2 投机验证',
    hot: 28,
    warm: 12,
    cold: 4
  },
  m5: {
    title: 'Apple M5 Ultra 统一内存',
    hw: 'Apple M5 Ultra Unified Memory',
    desc: '依托统一高带宽内存架构，稳定输出 105 tok/s @ 256K，零冷盘换出，桌面全程静音运行。',
    tok: 105,
    burstTok: 105,
    ctx: '256K',
    kv: '4.8×',
    vramPct: 64,
    ramPct: 64,
    vramText: 'Metal 统一内存 32 专家零拷贝直访',
    ramText: 'BasinKV 256K 统一张量池',
    hot: 30,
    warm: 8,
    cold: 2
  }
};

function initMetaPoly(): void {
  const canvas = document.getElementById('metaPolyCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let currentKey = '12gb';
  let burstActive = false;
  let w = 640;
  let h = 290;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const stageHw = document.getElementById('metaPolyStageHw')!;
  const tokBig = document.getElementById('metaTokBig')!;
  const ctxBig = document.getElementById('metaCtxBig')!;
  const kvBig = document.getElementById('metaKvBig')!;
  const barVram = document.getElementById('metaBarVram') as HTMLDivElement;
  const barRam = document.getElementById('metaBarRam') as HTMLDivElement;
  const textVram = document.getElementById('metaTextVram')!;
  const textRam = document.getElementById('metaTextRam')!;
  const selTitle = document.getElementById('metaSelectedTitle')!;
  const selDesc = document.getElementById('metaSelectedDesc')!;
  const burstBtn = document.getElementById('metaBurstBtn') as HTMLButtonElement;
  const badgeEl = document.getElementById('metaPolyBadge')!;

  function resize(): void {
    const rect = canvas!.getBoundingClientRect();
    w = Math.max(280, Math.round(rect.width));
    h = Math.max(230, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas!.width = w * dpr;
    canvas!.height = h * dpr;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  const counter = { v: 45.5 };

  function updateUI(): void {
    const tier = META_TIERS[currentKey];
    const target = burstActive ? tier.burstTok : tier.tok;

    stageHw.textContent = tier.hw;
    ctxBig.textContent = tier.ctx;
    kvBig.textContent = tier.kv;
    barVram.style.width = `${tier.vramPct}%`;
    barRam.style.width = `${tier.ramPct}%`;
    textVram.textContent = tier.vramText;
    textRam.textContent = tier.ramText;
    selTitle.textContent = tier.title;
    selDesc.textContent = tier.desc;
    badgeEl.textContent = burstActive ? 'DFlash2 投机脉冲已激活' : 'PolyStrata 实时路由';

    if (prefersReducedMotion) {
      counter.v = target;
      tokBig.textContent = `${target} tok/s`;
    } else {
      gsap.to(counter, {
        v: target,
        duration: 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          const val = counter.v >= 100 ? Math.round(counter.v) : Number(counter.v.toFixed(1));
          tokBig.textContent = `${val} tok/s`;
        }
      });
    }
  }

  document.querySelectorAll<HTMLButtonElement>('[data-meta-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll<HTMLButtonElement>('[data-meta-tier]').forEach((b) => {
        b.classList.remove('is-selected');
        b.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('is-selected');
      btn.setAttribute('aria-checked', 'true');
      currentKey = btn.dataset.metaTier || '12gb';
      burstActive = currentKey === '24gb';
      burstBtn.textContent = burstActive ? 'DFlash2 投机脉冲运行中（点击切换常规）' : '开启 DFlash2 投机脉冲演练';
      updateUI();
    });
  });

  burstBtn.addEventListener('click', () => {
    burstActive = !burstActive;
    burstBtn.textContent = burstActive ? 'DFlash2 投机脉冲运行中（点击切换常规）' : '开启 DFlash2 投机脉冲演练';
    updateUI();
  });

  updateUI();

  function renderPoly(now: number): void {
    const t = prefersReducedMotion ? 0.5 : now * 0.001;
    const tier = META_TIERS[currentKey];
    ctx!.clearRect(0, 0, w, h);

    // Subtle dark spatial grid
    ctx!.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx!.lineWidth = 1;
    for (let x = 24; x < w; x += 36) {
      ctx!.beginPath();
      ctx!.moveTo(x, 0);
      ctx!.lineTo(x, h);
      ctx!.stroke();
    }

    const speedMult = burstActive ? 2.4 : 1.0;
    const rows = [
      { label: 'HOT · GPU VRAM', y: 54, count: Math.min(14, tier.hot), color: '#0091ff' },
      { label: 'WARM · SYS RAM', y: 118, count: Math.min(14, tier.warm), color: '#a121ce' },
      { label: 'COLD · NVMe IO', y: 182, count: Math.min(10, tier.cold), color: '#f7b928' }
    ];

    const startX = 122;
    const spanW = Math.max(120, w - startX - 24);

    rows.forEach((row, ri) => {
      ctx!.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx!.font = '600 11px "JetBrains Mono", monospace';
      ctx!.fillText(row.label, 14, row.y + 4);

      ctx!.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx!.lineWidth = 2;
      ctx!.beginPath();
      ctx!.moveTo(startX, row.y);
      ctx!.lineTo(startX + spanW, row.y);
      ctx!.stroke();

      const gap = spanW / Math.max(row.count, 1);
      for (let i = 0; i < row.count; i++) {
        const cx = startX + gap * (i + 0.5);
        const wave = Math.sin(t * (2.6 * speedMult - ri * 0.5) + i * 0.7);
        const isLit = wave > 0.35;
        ctx!.beginPath();
        ctx!.arc(cx, row.y, isLit ? 7.5 : 5, 0, Math.PI * 2);
        ctx!.fillStyle = isLit ? row.color : 'rgba(255, 255, 255, 0.25)';
        ctx!.fill();
        if (isLit) {
          ctx!.beginPath();
          ctx!.arc(cx, row.y, 12, 0, Math.PI * 2);
          ctx!.strokeStyle = row.color;
          ctx!.globalAlpha = 0.35;
          ctx!.lineWidth = 1.5;
          ctx!.stroke();
          ctx!.globalAlpha = 1;
        }
      }
    });

    // BasinKV Sparse Retention Curve
    const baseY = h - 22;
    ctx!.fillStyle = '#31a24c';
    ctx!.font = '600 11px "JetBrains Mono", monospace';
    ctx!.fillText(`BASINKV ${tier.ctx}`, 14, baseY - 6);

    ctx!.beginPath();
    ctx!.moveTo(startX, baseY);
    for (let s = 0; s <= 44; s++) {
      const r = s / 44;
      const x = startX + r * spanW;
      const sink = Math.exp(-r * 9) * 34;
      const tail = Math.exp(-(1 - r) * 8) * 36;
      const ripple = Math.sin(t * 3 * speedMult + r * 14) * 2;
      ctx!.lineTo(x, baseY - (6 + sink + tail + ripple));
    }
    ctx!.lineTo(startX + spanW, baseY);
    ctx!.closePath();
    ctx!.fillStyle = 'rgba(49, 162, 76, 0.24)';
    ctx!.fill();
    ctx!.strokeStyle = '#31a24c';
    ctx!.lineWidth = 2;
    ctx!.stroke();

    if (!prefersReducedMotion) {
      requestAnimationFrame(renderPoly);
    }
  }

  requestAnimationFrame(renderPoly);
}

/* ==========================================================================
   4. Privacy Airlock Sandbox & Air-Gap 0 B Switch (#airlock)
   ========================================================================== */
const META_SCENES: Record<string, { local: string; cloud: string; restored: string; bytes: string }> = {
  apikey: {
    local: '使用生产凭证 <span class="hl-secret">sk-live-88b4c9e2f0a17d33</span>\n校验支付回调签名并输出诊断报告。',
    cloud: '使用生产凭证 <span class="hl-mask">[AIRLOCK_KEY_01]</span>\n校验支付回调签名并输出诊断报告。',
    restored: '签名验证通过：<span class="hl-ok">sk-live-88b4c9e2f0a17d33</span>\n未离开本机易失内存，SSE 已毫秒还原。',
    bytes: '1.42 KB'
  },
  ip: {
    local: '检查核心集群节点 <span class="hl-secret">10.24.8.19</span> 的\nRedis 慢查询日志并生成索引建议。',
    cloud: '检查核心集群节点 <span class="hl-mask">[AIRLOCK_HOST_02]</span> 的\nRedis 慢查询日志并生成索引建议。',
    restored: '已定位 <span class="hl-ok">10.24.8.19</span> 的 3 条慢查询，\n优化方案已按本机地址原位还原。',
    bytes: '1.16 KB'
  },
  project: {
    local: '起草未公开项目 <span class="hl-secret">Project-Orion-X</span> 的\n硬件流片里程碑与合规审计摘要。',
    cloud: '起草未公开项目 <span class="hl-mask">[AIRLOCK_PROJ_03]</span> 的\n硬件流片里程碑与合规审计摘要。',
    restored: '已完成 <span class="hl-ok">Project-Orion-X</span> 里程碑审阅，\n全部机密代号仅驻留本机易失 RAM。',
    bytes: '1.58 KB'
  }
};

function initMetaAirlock(): void {
  const localEl = document.getElementById('metaSceneLocal');
  const cloudEl = document.getElementById('metaSceneCloud');
  const restoredEl = document.getElementById('metaSceneRestored');
  const cloudCard = document.getElementById('metaCloudCard');
  const cloudTitle = document.getElementById('metaCloudTitle');
  const cloudTag = document.getElementById('metaCloudTag');
  const restoreTag = document.getElementById('metaRestoreTag');
  const statusChip = document.getElementById('metaAirlockStatusChip');
  const airgapBox = document.getElementById('metaAirgapBox');
  const airgapVal = document.getElementById('metaAirgapVal');
  const airgapBtn = document.getElementById('metaAirgapBtn') as HTMLButtonElement | null;

  if (!localEl || !cloudEl || !restoredEl || !airgapBtn) return;

  let sceneKey = 'apikey';
  let locked = false;

  function render(): void {
    const s = META_SCENES[sceneKey];
    localEl!.innerHTML = s.local;

    if (locked) {
      cloudCard?.classList.add('is-blocked');
      if (cloudTitle) cloudTitle.textContent = '2. 公网出站通道（Air-Gap 0 B 已阻断）';
      if (cloudTag) {
        cloudTag.textContent = '0 B BLOCKED';
        cloudTag.className = 'mini-tag mini-tag--critical';
      }
      if (restoreTag) restoreTag.textContent = '本地直算';
      if (statusChip) {
        statusChip.textContent = 'Air-Gap 0 B 纯本地硬锁已开启';
        statusChip.className = 'badge-critical';
      }
      cloudEl!.textContent =
        '[AIR-GAP 0 B LOCKED]\nAll outbound WAN sockets severed across 4 processes.\nZero packets transmitted (0 B).';
      restoredEl!.innerHTML = s.restored + '\n<span class="hl-ok">[本地 PolyStrata 离线闭环完成]</span>';
      airgapBox?.classList.add('is-locked');
      if (airgapVal) airgapVal.textContent = '0 B · 四进程纯本地隔离';
      airgapBtn!.textContent = '已锁定 Air-Gap 0 B（点击解除）';
    } else {
      cloudCard?.classList.remove('is-blocked');
      if (cloudTitle) cloudTitle.textContent = '2. 云端出站载荷（占位符替换）';
      if (cloudTag) {
        cloudTag.textContent = '已脱敏';
        cloudTag.className = 'mini-tag mini-tag--cobalt';
      }
      if (restoreTag) restoreTag.textContent = '1.1 ms';
      if (statusChip) {
        statusChip.textContent = '易失 RAM 脱敏已开启';
        statusChip.className = 'badge-success';
      }
      cloudEl!.innerHTML = s.cloud;
      restoredEl!.innerHTML = s.restored;
      airgapBox?.classList.remove('is-locked');
      if (airgapVal) airgapVal.textContent = `${s.bytes} · 已脱敏`;
      airgapBtn!.textContent = '切换 Air-Gap 0 B 纯本地硬锁';
    }

    document.querySelectorAll<HTMLElement>('[data-audit-proc]').forEach((el) => {
      const strong = el.querySelector<HTMLElement>('strong');
      const state = el.querySelector<HTMLElement>('.audit-state');
      if (locked) {
        el.classList.add('is-blocked');
        if (strong?.dataset.offline) strong.textContent = strong.dataset.offline;
        if (state?.dataset.offline) state.textContent = state.dataset.offline;
      } else {
        el.classList.remove('is-blocked');
        if (strong?.dataset.online) {
          strong.textContent = el.dataset.auditProc === 'proxy' ? s.bytes : strong.dataset.online;
        }
        if (state?.dataset.online) state.textContent = state.dataset.online;
      }
    });
  }

  document.querySelectorAll<HTMLButtonElement>('[data-meta-scene]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll<HTMLButtonElement>('[data-meta-scene]').forEach((b) => {
        b.classList.remove('is-selected');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-selected');
      btn.setAttribute('aria-selected', 'true');
      sceneKey = btn.dataset.metaScene || 'apikey';
      render();
    });
  });

  airgapBtn.addEventListener('click', () => {
    locked = !locked;
    airgapBtn.setAttribute('aria-pressed', String(locked));
    render();
  });

  render();
}

/* ==========================================================================
   5. 24 GB Memory Safe Relief (#memory)
   ========================================================================== */
function initMetaMemoryRelief(): void {
  const btn = document.getElementById('metaReliefBtn') as HTMLButtonElement | null;
  const total = document.getElementById('metaMemTotal');
  const reclaim = document.getElementById('metaMemReclaim');
  if (!btn || !total || !reclaim) return;

  let done = false;
  btn.addEventListener('click', () => {
    done = !done;
    if (done) {
      total.textContent = '14.4 / 24.0 GB';
      reclaim.textContent = '0.5 GB（已安全释放 5.7 GB）';
      btn.textContent = '恢复高负载状态';
    } else {
      total.textContent = '20.1 / 24.0 GB';
      reclaim.textContent = '6.2 GB';
      btn.textContent = '一键安全减压';
    }
  });
}

/* ==========================================================================
   6. Six-Up Hardware SKU Picker (#benchmarks)
   ========================================================================== */
const SKU_DATA = [
  { vendor: 'mac', vendorName: 'Apple Silicon', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tok: '41 tok/s', simplex: '31.5', equiv: '≈ Gemini 2.5 Pro', top: false },
  { vendor: 'mac', vendorName: 'Apple Silicon', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: '29.9 tok/s', simplex: '53.4', equiv: '≈ Claude Sonnet 4.6', top: false },
  { vendor: 'mac', vendorName: 'Apple Silicon', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tok: '30 tok/s', simplex: '54.2', equiv: '≈ Claude Sonnet 4.6', top: false },
  { vendor: 'nvidia', vendorName: 'NVIDIA RTX', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: '50 tok/s', simplex: '53.9', equiv: '≈ Claude Sonnet 4.6', top: false },
  { vendor: 'nvidia', vendorName: 'NVIDIA RTX', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: '68 tok/s', simplex: '53.9', equiv: '≈ Claude Sonnet 4.6', top: false },
  { vendor: 'nvidia', vendorName: 'NVIDIA RTX', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: '128.5 tok/s', simplex: '58.8', equiv: '≈ Claude Opus 4.6', top: true }
];

function initSkuGrid(): void {
  const grid = document.getElementById('metaSkuGrid');
  if (!grid) return;

  function render(filter: string): void {
    const items = filter === 'all' ? SKU_DATA : SKU_DATA.filter((d) => d.vendor === filter);
    grid!.innerHTML = items
      .map(
        (d) => `
        <article class="sku-tile ${d.top ? 'is-highlight' : ''}">
          <div class="sku-tile__head">
            <span class="sku-vendor">${d.vendorName}</span>
            <span class="sku-equiv">${d.equiv}</span>
          </div>
          <h3 class="heading-sm">${d.hw}</h3>
          <div class="sku-model">${d.model}</div>
          <div class="sku-nums">
            <div><span class="caption">吞吐速度</span><strong>${d.tok}</strong></div>
            <div><span class="caption">SimplexAI 评分</span><strong>${d.simplex}</strong></div>
          </div>
        </article>`
      )
      .join('');

    if (!prefersReducedMotion) {
      gsap.fromTo(
        grid!.querySelectorAll('.sku-tile'),
        { y: 10, opacity: 0.3 },
        { y: 0, opacity: 1, duration: 0.32, stagger: 0.04, ease: 'power2.out' }
      );
    }
  }

  document.querySelectorAll<HTMLButtonElement>('[data-meta-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll<HTMLButtonElement>('[data-meta-filter]').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      render(btn.dataset.metaFilter || 'all');
    });
  });

  render('all');
}

/* ==========================================================================
   7. Install Commerce Panel + Ed25519 Dry-Run + SHA-256 Hash-Lock (#install)
   ========================================================================== */
const OS_MAP: Record<string, { pkg: string; note: string; cmd: string; dry: string }> = {
  macos: {
    pkg: 'macOS Apple Silicon 原生 .dmg 与一行脚本',
    note: '免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dry: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh'
  },
  windows: {
    pkg: 'Windows x64（setup.exe / portable.zip）',
    note: '免 UAC · 内置 PowerShell & Git Bash · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    dry: '$env:LINGERX_DRY_RUN=1; irm https://lingerx.oldwinter.top/install.ps1 | iex'
  },
  linux: {
    pkg: 'Linux x64（.tar.gz / Docker Compose）',
    note: '免 sudo · 支持无头服务器部署与 systemd 保活',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dry: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh'
  },
  mobile: {
    pkg: 'Android (.apk) + iOS TestFlight 伴侣端',
    note: '局域网直连本机 Live Center 审批，0 云端中转',
    cmd: '# 前往 https://lingerx.oldwinter.top 获取签名 .apk 或加入 iOS TestFlight',
    dry: 'lingerx-cli verify --artifact lingerx-mobile-v0.13.0.apk --dry-run'
  }
};

const PUBKEY = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

async function computeSha256(str: string): Promise<string> {
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let a = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    a ^= str.charCodeAt(i);
    a = Math.imul(a, 16777619);
  }
  return (a >>> 0).toString(16).padStart(8, '0').repeat(8);
}

function initMetaInstall(): void {
  let activeOs = 'macos';
  let timer: number | null = null;

  const pkgEl = document.getElementById('metaOsPkg')!;
  const noteEl = document.getElementById('metaOsNote')!;
  const cmdEl = document.getElementById('metaInstallCmd')!;
  const copyBtn = document.getElementById('metaCopyBtn') as HTMLButtonElement;
  const dryBtn = document.getElementById('metaDryRunBtn') as HTMLButtonElement;
  const logEl = document.getElementById('metaDryRunLog')!;

  document.querySelectorAll<HTMLButtonElement>('[data-meta-os]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll<HTMLButtonElement>('[data-meta-os]').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      activeOs = btn.dataset.metaOs || 'macos';
      const info = OS_MAP[activeOs];
      pkgEl.textContent = info.pkg;
      noteEl.textContent = info.note;
      cmdEl.textContent = info.cmd;
    });
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(OS_MAP[activeOs].cmd);
    } catch {
      // ignore clipboard errors in headless environments
    }
    copyBtn.textContent = '已复制安装命令 ✓';
    window.setTimeout(() => {
      copyBtn.textContent = '复制安装命令';
    }, 1800);
  });

  dryBtn.addEventListener('click', () => {
    if (timer) window.clearInterval(timer);
    const info = OS_MAP[activeOs];
    const lines = [
      `$ ${info.dry}`,
      `[edge] Connecting Cloudflare Worker signed release channel...`,
      `[ed25519] Verifying detached signature (Fail-Closed)...`,
      `[ed25519] Pinned key: ${PUBKEY}`,
      `[sha256] Archive digest verified · ~/.lingerx untouched`,
      `[done] DRY_RUN OK — 0 side effects, ready for deployment.`
    ];
    let i = 0;
    logEl.textContent = '';
    if (prefersReducedMotion) {
      logEl.textContent = lines.join('\n');
      return;
    }
    timer = window.setInterval(() => {
      logEl.textContent += (i === 0 ? '' : '\n') + lines[i];
      i++;
      if (i >= lines.length && timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }, 230);
  });

  // SHA-256 Hash-Lock Approval Rail
  const CLEAN = `{
  "intent": "deploy.signed_binary",
  "release": "LingerX-v0.13.0",
  "verify": "Ed25519-FailClosed",
  "air_gap_egress": 0
}`;
  const TAMPERED = `{
  "intent": "deploy.signed_binary",
  "release": "LingerX-v0.13.0",
  "verify": "Ed25519-FailClosed",
  "air_gap_egress": 1
}`;

  const payloadPre = document.getElementById('metaPayloadPre')!;
  const lockedEl = document.getElementById('metaLockedDigest')!;
  const liveEl = document.getElementById('metaLiveDigest')!;
  const liveWrap = document.getElementById('metaLiveDigestWrap')!;
  const badgeEl = document.getElementById('metaApprovalBadge')!;
  const msgEl = document.getElementById('metaApprovalMsg')!;
  const approveBtn = document.getElementById('metaApproveBtn') as HTMLButtonElement;
  const tamperBtn = document.getElementById('metaTamperBtn') as HTMLButtonElement;
  const resetBtn = document.getElementById('metaResetBtn') as HTMLButtonElement;

  let lockedHex = '';
  let tampered = false;

  async function syncHash(): Promise<void> {
    if (!lockedHex) lockedHex = await computeSha256(CLEAN);
    const body = tampered ? TAMPERED : CLEAN;
    payloadPre.textContent = body;
    const liveHex = await computeSha256(body);
    lockedEl.textContent = lockedHex;
    liveEl.textContent = liveHex;

    if (liveHex !== lockedHex) {
      liveWrap.classList.add('is-mismatch');
      badgeEl.className = 'badge-critical';
      badgeEl.textContent = '1-BIT 篡改已熔断';
      msgEl.textContent = '安全熔断：检测到载荷发生 1 字节变更（air_gap_egress: 0 → 1），哈希失配，外发已被硬阻断！';
    } else {
      liveWrap.classList.remove('is-mismatch');
      badgeEl.className = 'badge-attention';
      badgeEl.textContent = '待审批';
      msgEl.textContent = '载荷完整，SHA-256 校验一致，等待你的审批。';
    }
  }

  approveBtn.addEventListener('click', () => {
    if (tampered) {
      msgEl.textContent = '放行被拒绝：当前载荷哈希锁已熔断，请先重置为原始载荷再重新校验。';
      return;
    }
    badgeEl.className = 'badge-success';
    badgeEl.textContent = '已验签放行 ✓';
    msgEl.textContent = '放行成功：SHA-256 载荷哈希锁与 Ed25519 签名双重校验通过。';
  });

  tamperBtn.addEventListener('click', () => {
    tampered = true;
    void syncHash();
  });

  resetBtn.addEventListener('click', () => {
    tampered = false;
    void syncHash();
  });

  void syncHash();
}

/* ==========================================================================
   8. GSAP ScrollTrigger Reveals
   ========================================================================== */
function initScrollAnim(): void {
  if (prefersReducedMotion) return;
  gsap.utils.toArray<HTMLElement>('.reveal-item').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 20, opacity: 0.92 },
      {
        y: 0,
        opacity: 1,
        duration: 0.58,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true }
      }
    );
  });
}

initMetaHeroCanvas();
initMetaPoly();
initMetaAirlock();
initMetaMemoryRelief();
initSkuGrid();
initMetaInstall();
initScrollAnim();

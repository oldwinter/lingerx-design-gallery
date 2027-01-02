import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createVisibleInterval, mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. Mobile Nav & Promo Banner Dismiss */
const navMenuToggle = document.getElementById('navMenuToggle');
const mobileNav = document.getElementById('mobileNav');
if (navMenuToggle && mobileNav) {
  navMenuToggle.addEventListener('click', () => {
    const hidden = mobileNav.hasAttribute('hidden');
    if (hidden) {
      mobileNav.removeAttribute('hidden');
      navMenuToggle.setAttribute('aria-expanded', 'true');
    } else {
      mobileNav.setAttribute('hidden', '');
      navMenuToggle.setAttribute('aria-expanded', 'false');
    }
  });
  mobileNav.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      mobileNav.setAttribute('hidden', '');
      navMenuToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

const promoClose = document.getElementById('promoClose');
const promoWrap = document.getElementById('promoWrap');
promoClose?.addEventListener('click', () => {
  if (promoWrap) promoWrap.style.display = 'none';
});

/* 2. Hero Two-Way Toggle + Rotating Pink Highlight Word */
const heroRotatingWord = document.getElementById('heroRotatingWord');
const heroWordsLocal = ['本地旗舰显卡', '纯文本记忆图谱', '易失 RAM 气闸', '永不断电内核'];
const heroWordsAirgap = ['0 B 纯本地闭环', '四进程离线安全舱', 'SHA-256 哈希锁'];
let heroMode: 'local' | 'airgap' = 'local';
let wordIdx = 0;

document.querySelectorAll<HTMLButtonElement>('[data-hero-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    heroMode = (btn.dataset.heroMode as 'local' | 'airgap') || 'local';
    wordIdx = 0;
    document.querySelectorAll<HTMLButtonElement>('[data-hero-mode]').forEach((b) => {
      const active = b === btn;
      b.classList.toggle('toggle-tab-active', active);
      b.classList.toggle('toggle-tab-inactive', !active);
      b.setAttribute('aria-selected', String(active));
    });
    if (heroRotatingWord) {
      heroRotatingWord.textContent =
        heroMode === 'local' ? heroWordsLocal[0] : heroWordsAirgap[0];
    }
  });
});

if (heroRotatingWord) {
  createVisibleInterval(
    heroRotatingWord,
    () => {
      const list = heroMode === 'local' ? heroWordsLocal : heroWordsAirgap;
      wordIdx = (wordIdx + 1) % list.length;
      gsap.fromTo(
        heroRotatingWord,
        { y: 8, opacity: 0.2 },
        { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out' }
      );
      heroRotatingWord.textContent = list[wordIdx];
    },
    3200
  );
}

/* 3. Hero Media Frame 60fps Colorful Shot Showcase Canvas */
const heroGalleryCanvas = document.getElementById('heroGalleryCanvas') as HTMLCanvasElement | null;
const heroCapsuleAvatar = document.getElementById('heroCapsuleAvatar');
const heroCapsuleTitle = document.getElementById('heroCapsuleTitle');
const heroCapsuleSub = document.getElementById('heroCapsuleSub');

const heroSlides = [
  {
    av: 'PS',
    title: 'PolyStrata MoE · 125B Local',
    sub: '45.5 tok/s · RTX 3060 12 GB',
    bg: '#f7f2fb',
    accentA: '#ea4c89',
    accentB: '#4f46e5',
    accentC: '#10b981',
    label: 'POLYSTRATA 125B ROUTING',
  },
  {
    av: 'MW',
    title: 'Memory Wiki · 95.0% LoCoMo',
    sub: 'Markdown 知识图谱 · 全员共享',
    bg: '#eef9f5',
    accentA: '#10b981',
    accentB: '#0d0c22',
    accentC: '#ea4c89',
    label: 'MEMORY WIKI GRAPH · 95.0%',
  },
  {
    av: 'PA',
    title: 'Privacy Airlock · Air-Gap 0 B',
    sub: '纯易失 RAM 脱敏 · SSE 原位还原',
    bg: '#fdf2f8',
    accentA: '#0d0c22',
    accentB: '#ea4c89',
    accentC: '#f97316',
    label: 'VOLATILE RAM AIRLOCK · 0 B',
  },
];

let activeSlide = 0;

function selectHeroSlide(idx: number) {
  activeSlide = idx;
  const s = heroSlides[idx];
  document.querySelectorAll<HTMLButtonElement>('[data-slide]').forEach((b) => {
    b.classList.toggle('is-active', Number(b.dataset.slide) === idx);
  });
  if (heroCapsuleAvatar) heroCapsuleAvatar.textContent = s.av;
  if (heroCapsuleTitle) heroCapsuleTitle.textContent = s.title;
  if (heroCapsuleSub) heroCapsuleSub.textContent = s.sub;
}

document.querySelectorAll<HTMLButtonElement>('[data-slide]').forEach((btn) => {
  btn.addEventListener('click', () => {
    selectHeroSlide(Number(btn.dataset.slide || 0));
  });
});

if (heroGalleryCanvas) {
  const ctx = heroGalleryCanvas.getContext('2d');
  let frame = 0;

  const drawHeroArt = (isStatic = true) => {
    if (!ctx) return;
    const w = heroGalleryCanvas.width;
    const h = heroGalleryCanvas.height;
    const s = heroSlides[activeSlide];

    ctx.fillStyle = s.bg;
    ctx.fillRect(0, 0, w, h);

    // Bold Dribbble-gallery editorial geometry & colorful artboard inside the frame
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(38, 34, w - 76, h - 102, 20);
    ctx.fill();

    // Header dots inside mockup
    const dots = [s.accentA, s.accentB, s.accentC];
    dots.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(68 + i * 18, 62, 5.5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#6e6d7a';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText(s.label, 132, 66);

    // Animated colorful token/node blocks
    const cols = 12;
    const startX = 68;
    const startY = 100;
    const barW = (w - 136 - (cols - 1) * 10) / cols;

    for (let i = 0; i < cols; i++) {
      const wave =
        0.35 +
        0.55 * Math.abs(Math.sin(frame * 0.032 + i * 0.55 + activeSlide * 1.4));
      const bh = Math.round(wave * 170);
      const bx = startX + i * (barW + 10);
      const by = startY + (180 - bh);

      ctx.fillStyle = i % 3 === 0 ? s.accentA : i % 3 === 1 ? s.accentB : s.accentC;
      ctx.beginPath();
      ctx.roundRect(bx, by, barW, bh, 10);
      ctx.fill();
    }

    // Bottom metric chips inside artboard
    ctx.fillStyle = '#f3f3f6';
    ctx.beginPath();
    ctx.roundRect(68, 304, 174, 42, 12);
    ctx.roundRect(256, 304, 174, 42, 12);
    ctx.roundRect(444, 304, 168, 42, 12);
    ctx.fill();

    ctx.fillStyle = '#0d0c22';
    ctx.font = '700 13px "Mona Sans", sans-serif';
    ctx.fillText('12 GB → 125B', 86, 330);
    ctx.fillText('LoCoMo 95.0%', 276, 330);
    ctx.fillText('¥0.00 Cloud', 466, 330);

    if (!isStatic) {
      frame += 1;
    }
  };
  mountCanvasLoop(heroGalleryCanvas, ({ isStatic }) => drawHeroArt(isStatic));
}

/* 4. Module 1: PolyStrata MoE + BasinKV Search, Chips & 4-Column Shot Grid */
interface PolyTier {
  speed: number;
  dflashSpeed: number;
  ctx: string;
  desc: string;
  vram: string;
  vramPct: number;
  ram: string;
  ramPct: number;
  nvme: string;
  nvmePct: number;
  canDflash: boolean;
  accent: string;
}

const polyTiers: Record<string, PolyTier> = {
  gpu8: {
    speed: 88.4,
    dflashSpeed: 88.4,
    ctx: '128K',
    desc: '消费级 8 GB 显存借助 BasinKV 稀疏长上下文卸载稳跑 Qwen4-35B-A3B，128K 上下文稳定输出 82–94 tok/s，零云端 Token 费。',
    vram: '6.8 / 8 GB',
    vramPct: 85,
    ram: '14.2 / 32 GB',
    ramPct: 44,
    nvme: '零阻塞 0.4 ms',
    nvmePct: 18,
    canDflash: false,
    accent: '#10b981',
  },
  gpu12: {
    speed: 45.5,
    dflashSpeed: 45.5,
    ctx: '125B',
    desc: 'RTX 3060 12 GB + 64 GB RAM 协同驱动 Qwen3.8-Flash-Next 125B Claude 级模型达 45.5 tok/s，热温冷三级专家零阻塞调度。',
    vram: '11.2 / 12 GB',
    vramPct: 93,
    ram: '46.8 / 64 GB',
    ramPct: 73,
    nvme: '按需预取 0.6 ms',
    nvmePct: 34,
    canDflash: false,
    accent: '#ea4c89',
  },
  gpu24: {
    speed: 176.0,
    dflashSpeed: 399.0,
    ctx: '256K',
    desc: 'RTX 4090 D 24 GB 在 256K 长上下文下原生输出 131–191 tok/s，开启 DFlash2 投机解码峰值飙升至 399 tok/s。',
    vram: '21.8 / 24 GB',
    vramPct: 91,
    ram: '28.4 / 64 GB',
    ramPct: 44,
    nvme: '直通待命 0.2 ms',
    nvmePct: 10,
    canDflash: true,
    accent: '#4f46e5',
  },
  m5: {
    speed: 105.0,
    dflashSpeed: 105.0,
    ctx: '256K',
    desc: 'Apple M5 Ultra 统一内存池结合 BasinKV 稀疏卸载，在静音低功耗桌面环境稳定保持 105 tok/s @ 256K。',
    vram: '统一池 64 GB',
    vramPct: 78,
    ram: '高带宽共享',
    ramPct: 52,
    nvme: '极低换出 0.1 ms',
    nvmePct: 8,
    canDflash: false,
    accent: '#f97316',
  },
};

let activePoly = 'gpu8';
const polySpeedVal = document.getElementById('polySpeedVal');
const polyBadgeCtx = document.getElementById('polyBadgeCtx');
const polyDesc = document.getElementById('polyDesc');
const vramStat = document.getElementById('vramStat');
const vramFill = document.getElementById('vramFill');
const ramStat = document.getElementById('ramStat');
const ramFill = document.getElementById('ramFill');
const nvmeStat = document.getElementById('nvmeStat');
const nvmeFill = document.getElementById('nvmeFill');
const dflashCheck = document.getElementById('dflashCheck') as HTMLInputElement | null;
const polySpeedProxy = { v: 88.4 };

function setPolyTier(key: string) {
  activePoly = key;
  const t = polyTiers[key];
  if (!t) return;

  document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]').forEach((b) => {
    const sel = b.dataset.polyTier === key;
    b.classList.toggle('search-tab-active', sel);
    b.classList.toggle('search-tab-inactive', !sel);
    b.setAttribute('aria-selected', String(sel));
  });

  document.querySelectorAll<HTMLElement>('[data-shot-tier]').forEach((card) => {
    card.classList.toggle('is-selected', card.dataset.shotTier === key);
  });

  if (polyBadgeCtx) polyBadgeCtx.textContent = t.canDflash && dflashCheck?.checked ? '256K + DFLASH2' : t.ctx;
  if (polyDesc) polyDesc.textContent = t.desc;
  if (vramStat) vramStat.textContent = t.vram;
  if (vramFill) vramFill.style.width = `${t.vramPct}%`;
  if (ramStat) ramStat.textContent = t.ram;
  if (ramFill) ramFill.style.width = `${t.ramPct}%`;
  if (nvmeStat) nvmeStat.textContent = t.nvme;
  if (nvmeFill) nvmeFill.style.width = `${t.nvmePct}%`;

  const target = t.canDflash && dflashCheck?.checked ? t.dflashSpeed : t.speed;
  if (prefersReducedMotion) {
    polySpeedProxy.v = target;
    if (polySpeedVal) polySpeedVal.textContent = target.toFixed(1);
  } else {
    gsap.to(polySpeedProxy, {
      v: target,
      duration: 0.55,
      ease: 'power2.out',
      onUpdate: () => {
        if (polySpeedVal) polySpeedVal.textContent = polySpeedProxy.v.toFixed(1);
      },
    });
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.polyTier || 'gpu8';
    if (dflashCheck) dflashCheck.checked = key === 'gpu24';
    setPolyTier(key);
  });
});

document.querySelectorAll<HTMLButtonElement>('[data-chip-tier]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.chipTier || 'gpu8';
    if (dflashCheck) dflashCheck.checked = key === 'gpu24';
    setPolyTier(key);
  });
});

document.querySelectorAll<HTMLElement>('[data-shot-tier]').forEach((card) => {
  card.addEventListener('click', () => {
    const key = card.dataset.shotTier || 'gpu8';
    if (dflashCheck) dflashCheck.checked = key === 'gpu24';
    setPolyTier(key);
  });
});

dflashCheck?.addEventListener('change', () => {
  if (dflashCheck.checked && activePoly !== 'gpu24') {
    setPolyTier('gpu24');
  } else {
    setPolyTier(activePoly);
  }
});

// Search bar smart matching
const polySearchForm = document.getElementById('polySearchForm');
const polySearchInput = document.getElementById('polySearchInput') as HTMLInputElement | null;
polySearchForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const q = (polySearchInput?.value || '').toLowerCase();
  if (q.includes('125') || q.includes('3060') || q.includes('12')) {
    if (dflashCheck) dflashCheck.checked = false;
    setPolyTier('gpu12');
  } else if (q.includes('4090') || q.includes('399') || q.includes('dflash') || q.includes('24')) {
    if (dflashCheck) dflashCheck.checked = true;
    setPolyTier('gpu24');
  } else if (q.includes('m5') || q.includes('apple') || q.includes('mac') || q.includes('105')) {
    if (dflashCheck) dflashCheck.checked = false;
    setPolyTier('m5');
  } else {
    if (dflashCheck) dflashCheck.checked = false;
    setPolyTier('gpu8');
  }
});

// PolyStrata Routing Canvas
const polyRouteCanvas = document.getElementById('polyRouteCanvas') as HTMLCanvasElement | null;
if (polyRouteCanvas) {
  const ctx = polyRouteCanvas.getContext('2d');
  let tick = 0;

  const drawPolyRoute = (isStatic = true) => {
    if (!ctx) return;
    const w = polyRouteCanvas.width;
    const h = polyRouteCanvas.height;
    const tier = polyTiers[activePoly];
    const boost = tier.canDflash && !!dflashCheck?.checked;

    ctx.clearRect(0, 0, w, h);

    const rows = [
      { title: 'HOT VRAM', y: 42, fill: '#0d0c22', ratio: tier.vramPct / 100 },
      { title: 'WARM RAM', y: 96, fill: '#3a3546', ratio: tier.ramPct / 100 },
      { title: 'COLD NVMe', y: 150, fill: '#ea4c89', ratio: tier.nvmePct / 100 },
    ];

    rows.forEach((row, rIdx) => {
      ctx.fillStyle = '#6e6d7a';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(row.title, 14, row.y + 4);

      const slots = 24;
      const sx = 104;
      const sw = (w - sx - 16) / slots;
      for (let i = 0; i < slots; i++) {
        const wave = Math.sin(tick * (boost ? 0.14 : 0.07) + i * 0.42 + rIdx * 1.3);
        const on = wave > 0.8 - row.ratio * 1.4;
        ctx.fillStyle = on ? row.fill : '#e3e1ea';
        ctx.beginPath();
        ctx.roundRect(sx + i * sw, row.y - 10, sw - 5, 20, 6);
        ctx.fill();
      }
    });

    // BasinKV sparse retention curve
    ctx.strokeStyle = tier.accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 14; x <= w - 14; x += 10) {
      const p = (x - 14) / (w - 28);
      const y =
        214 -
        (Math.exp(-p * 5) * 26 +
          Math.exp(-(1 - p) * 6.5) * 18 +
          Math.sin(p * 18 + tick * 0.08) * 2.4 +
          4);
      if (x === 14) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#0d0c22';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText(
      `BasinKV Sparse Curve · ${tier.ctx} ${boost ? '· DFlash2 399 tok/s' : '· ¥0.00 Cloud Cost'}`,
      14,
      226
    );

    if (!isStatic) {
      tick += 1;
    }
  };
  mountCanvasLoop(polyRouteCanvas, ({ isStatic }) => drawPolyRoute(isStatic));
}

/* 5. 24 GB 4-Tier Safe Relief Widget */
const memReliefBtn = document.getElementById('memReliefBtn');
const memStatText = document.getElementById('memStatText');
const mTier3 = document.getElementById('mTier3');
const mTier4 = document.getElementById('mTier4');
let relieved = false;
memReliefBtn?.addEventListener('click', () => {
  relieved = !relieved;
  if (relieved) {
    if (mTier3) mTier3.style.width = '4%';
    if (mTier4) mTier4.style.width = '3%';
    if (memStatText) memStatText.textContent = '已减压至 15.6 / 24 GB（0 Agent 中断）';
    memReliefBtn.textContent = '恢复高负载';
  } else {
    if (mTier3) mTier3.style.width = '19%';
    if (mTier4) mTier4.style.width = '12%';
    if (memStatText) memStatText.textContent = '当前占用 21.4 / 24 GB';
    memReliefBtn.textContent = '一键安全减压';
  }
});

/* 6. Module 2: Privacy Airlock 3-Scenario Sandbox + Air-Gap 0 B Switch */
const airlockData: Record<string, { local: string; cloud: string; restored: string; bytes: string }> = {
  apikey: {
    local: '部署网关配置，授权令牌 <mark>sk-prod-77d9a3f28e110c4b</mark>，通知 SRE 渠道。',
    cloud: '部署网关配置，授权令牌 <mark>«VOLATILE_KEY_01»</mark>，通知 SRE 渠道。',
    restored: '已校验令牌 <mark>sk-prod-77d9a3f28e110c4b</mark> 作用域，建议切换只读路由并完成发布。',
    bytes: '412 B',
  },
  ip: {
    local: '排查内网集群 <mark>10.24.8.19</mark> 延迟毛刺，并核对网关 <mark>10.24.8.1</mark> 路由表。',
    cloud: '排查内网集群 <mark>«VOLATILE_IP_01»</mark> 延迟毛刺，并核对网关 <mark>«VOLATILE_IP_02»</mark> 路由表。',
    restored: '已定位 <mark>10.24.8.19</mark> TCP 重传峰值，建议在 <mark>10.24.8.1</mark> 开启 ECN 拥塞标记。',
    bytes: '384 B',
  },
  project: {
    local: '整理机密代号 <mark>Project Aurora-X</mark> 的 Q4 架构评审结论与风险清单。',
    cloud: '整理机密代号 <mark>«VOLATILE_CODE_09»</mark> 的 Q4 架构评审结论与风险清单。',
    restored: '已完成 <mark>Project Aurora-X</mark> Q4 评审纪要，标注 3 项核心阻塞与回滚预案。',
    bytes: '356 B',
  },
};

let activeAl = 'apikey';
const alLocal = document.getElementById('alLocal');
const alCloud = document.getElementById('alCloud');
const alRestored = document.getElementById('alRestored');
const alCloudCard = document.getElementById('alCloudCard');
const alCloudBadge = document.getElementById('alCloudBadge');
const alCloudTitle = document.getElementById('alCloudTitle');
const alCloudCaption = document.getElementById('alCloudCaption');
const airgapCheckbox = document.getElementById('airgapCheckbox') as HTMLInputElement | null;
const airgapControlPill = document.getElementById('airgapControlPill');
const airgapLabel = document.getElementById('airgapLabel');
const airlockBytesBadge = document.getElementById('airlockBytesBadge');
const auditCloudChip = document.getElementById('auditCloudChip');
const auditCloudBytes = document.getElementById('auditCloudBytes');

function renderAirlock() {
  const d = airlockData[activeAl];
  const locked = !!airgapCheckbox?.checked;
  if (!d) return;

  if (alLocal) alLocal.innerHTML = d.local;
  if (alRestored) alRestored.innerHTML = d.restored;

  airgapControlPill?.classList.toggle('is-locked', locked);
  alCloudCard?.classList.toggle('is-blocked', locked);
  airlockBytesBadge?.classList.toggle('is-zero', locked);
  auditCloudChip?.classList.toggle('is-zero', locked);

  if (locked) {
    if (airgapLabel) airgapLabel.textContent = 'Air-Gap 0 B 纯本地硬锁：已开启';
    if (airlockBytesBadge) airlockBytesBadge.textContent = '公网出站：0 B（四进程纯本地硬阻断）';
    if (alCloudBadge) alCloudBadge.textContent = '0 B BLOCKED';
    if (alCloudTitle) alCloudTitle.textContent = '公网出站通道已硬断开';
    if (alCloud) {
      alCloud.innerHTML =
        '[AIR-GAP 0 B] 四进程纯本地硬锁生效，所有公网连接硬阻断归零 0 B，自动由本地 PolyStrata 接管推理。';
    }
    if (alCloudCaption) alCloudCaption.textContent = '零字节公网流出，物理级隐私隔离。';
    if (auditCloudBytes) auditCloudBytes.textContent = '0 B 硬锁';
  } else {
    if (airgapLabel) airgapLabel.textContent = 'Air-Gap 0 B 纯本地硬锁：关闭';
    if (airlockBytesBadge) airlockBytesBadge.textContent = `公网出站：${d.bytes}（仅占位符）`;
    if (alCloudBadge) alCloudBadge.textContent = 'STAGE 02';
    if (alCloudTitle) alCloudTitle.textContent = '云端出站脱敏载荷';
    if (alCloud) alCloud.innerHTML = d.cloud;
    if (alCloudCaption) alCloudCaption.textContent = '云端模型仅见随机占位符，无法还原任何真值。';
    if (auditCloudBytes) auditCloudBytes.textContent = `${d.bytes} 脱敏`;
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-airlock-sc]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeAl = btn.dataset.airlockSc || 'apikey';
    document.querySelectorAll<HTMLButtonElement>('[data-airlock-sc]').forEach((b) => {
      const sel = b === btn;
      b.classList.toggle('toggle-tab-active', sel);
      b.classList.toggle('toggle-tab-inactive', !sel);
      b.setAttribute('aria-selected', String(sel));
    });
    renderAirlock();
  });
});

airgapCheckbox?.addEventListener('change', renderAirlock);
renderAirlock();

/* 7. Module 3: 6-Tier Hardware Benchmarks Service Cards */
const hwData = [
  { vendor: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tok: 41, score: '31.5', eq: '≈ Gemini 2.5 Pro', badge: 'PRO', bg: '#eef9f5' },
  { vendor: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: 29.9, score: '53.4', eq: '≈ Claude Sonnet 4.6', badge: 'PRO', bg: '#f5f3ff' },
  { vendor: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tok: 30, score: '54.2', eq: '≈ Claude Sonnet 4.6', badge: 'PRO', bg: '#fff7ed' },
  { vendor: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 50, score: '53.9', eq: '≈ Claude Sonnet 4.6', badge: 'PRO', bg: '#fdf2f8' },
  { vendor: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 68, score: '53.9', eq: '≈ Claude Sonnet 4.6', badge: 'PRO+', bg: '#eef2ff' },
  { vendor: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: 128.5, score: '58.8', eq: '≈ Claude Opus 4.6', badge: 'PRO+', bg: '#fdedf3' },
];

const hwServiceGrid = document.getElementById('hwServiceGrid');

function renderHwGrid(filter: string) {
  if (!hwServiceGrid) return;
  const list = filter === 'all' ? hwData : hwData.filter((x) => x.vendor === filter);
  hwServiceGrid.innerHTML = list
    .map((item) => {
      const pct = Math.min(100, (item.tok / 128.5) * 100).toFixed(1);
      const badgeCls = item.badge === 'PRO+' ? 'badge-pro-plus' : 'badge-pro';
      return `
        <article class="service-card">
          <div class="service-thumb" style="background:${item.bg}">
            <div class="service-thumb-top">
              <span class="service-tok">${item.tok} tok/s</span>
              <span class="${badgeCls}">${item.badge}</span>
            </div>
            <div>
              <div style="font-family:var(--font-mono);font-size:11px;color:#524b63">${item.model}</div>
              <div class="service-bar"><div class="service-bar-fill" style="width:${pct}%"></div></div>
            </div>
          </div>
          <h3 class="service-title">${item.tier}</h3>
          <div class="service-meta-row">
            <span>SimplexAI ${item.score}</span>
            <span class="service-price">${item.eq}</span>
          </div>
        </article>
      `;
    })
    .join('');
}

document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.hwFilter || 'all';
    document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
    });
    renderHwGrid(f);
  });
});

renderHwGrid('all');

/* 8. Module 4: Install Commander + Ed25519 Dry-Run + SHA-256 Approval */
const platCommands: Record<string, { cmd: string; meta: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'macOS Apple Silicon (.dmg) · 支持 LINGERX_DRY_RUN=1 零副作用预检 · 免 sudo · 升级保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    meta: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，无需 WSL · 免 UAC',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
  },
  mobile: {
    cmd: 'lingerx pair --mobile --ed25519-verify',
    meta: 'Android (.apk) + iOS TestFlight 原生伴侣端 · 局域网端到端配对与远程审批',
  },
};

const installCmd = document.getElementById('installCmd');
const installPlatMeta = document.getElementById('installPlatMeta');
const copyInstallBtn = document.getElementById('copyInstallBtn');

document.querySelectorAll<HTMLButtonElement>('[data-plat]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const k = btn.dataset.plat || 'macos';
    const info = platCommands[k];
    document.querySelectorAll<HTMLButtonElement>('[data-plat]').forEach((b) => {
      const sel = b === btn;
      b.classList.toggle('toggle-tab-active', sel);
      b.classList.toggle('toggle-tab-inactive', !sel);
      b.setAttribute('aria-selected', String(sel));
    });
    if (installCmd && info) installCmd.textContent = info.cmd;
    if (installPlatMeta && info) installPlatMeta.textContent = info.meta;
  });
});

copyInstallBtn?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(installCmd?.textContent || '');
  } catch {
    // ignore
  }
  copyInstallBtn.textContent = '已复制 ✓';
  setTimeout(() => {
    copyInstallBtn.textContent = '复制命令';
  }, 1500);
});

const dryrunPlayBtn = document.getElementById('dryrunPlayBtn') as HTMLButtonElement | null;
const dryrunConsole = document.getElementById('dryrunConsole');
let dryTimer: number | null = null;

dryrunPlayBtn?.addEventListener('click', () => {
  if (!dryrunConsole) return;
  if (dryTimer) window.clearInterval(dryTimer);
  const steps = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[edge] Cloudflare Worker Ed25519 Fail-Closed verifier: CONNECTED',
    '[key ] pinned_ed25519 = a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
    '[sig ] Release v0.13.0 signature -> VERIFIED',
    '[sha ] Binary SHA-256 checksum   -> MATCHED',
    '[keep] Existing ~/.lingerx state -> PRESERVED (免 sudo / 免 UAC)',
    '[pass] DRY_RUN=1 预检完成，0 副作用，可随时移除环境变量正式安装。',
  ];
  dryrunConsole.textContent = steps[0];
  let idx = 1;
  dryrunPlayBtn.disabled = true;
  dryTimer = window.setInterval(() => {
    if (idx < steps.length) {
      dryrunConsole.textContent += '\n' + steps[idx];
      idx++;
    } else {
      if (dryTimer) window.clearInterval(dryTimer);
      dryrunPlayBtn.disabled = false;
    }
  }, 240);
});

// SHA-256 Approval Card
const apPayload = document.getElementById('apPayload');
const apLiveHash = document.getElementById('apLiveHash');
const approvalPill = document.getElementById('approvalPill');
const apMsg = document.getElementById('apMsg');
const apApproveBtn = document.getElementById('apApproveBtn');
const apTamperBtn = document.getElementById('apTamperBtn');
const apResetBtn = document.getElementById('apResetBtn');

const OK_PAYLOAD = '{"version":"0.13.0","channel":"stable","rollback":true}';
const OK_HASH = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
const BAD_PAYLOAD = '{"version":"0.13.0","channel":"stable","rollback":false}';
const BAD_HASH = '9f14d8c210aa76e93bc0e8411f90c22477d1a4b8902e55c18a3f9041c0d6e12a';
let tampered = false;

function updateApproval(mode: 'reset' | 'approve' | 'tamper') {
  if (!apPayload || !apLiveHash || !approvalPill || !apMsg) return;
  approvalPill.classList.remove('is-ok', 'is-fail');
  apLiveHash.classList.remove('is-bad');

  if (mode === 'reset') {
    tampered = false;
    apPayload.textContent = OK_PAYLOAD;
    apLiveHash.textContent = OK_HASH;
    approvalPill.textContent = '待人工审批';
    apMsg.textContent = '摘要一致：实时 SHA-256 与审批锁定摘要完全匹配，可安全签发放行。';
  } else if (mode === 'approve') {
    if (tampered) {
      approvalPill.textContent = '1-BIT 篡改熔断';
      approvalPill.classList.add('is-fail');
      apLiveHash.classList.add('is-bad');
      apMsg.textContent = '拒绝放行！实时载荷哈希与签发摘要失配，Fail-Closed 熔断器已强制锁死。';
      return;
    }
    approvalPill.textContent = '已签发放行 ✓';
    approvalPill.classList.add('is-ok');
    apMsg.textContent = '核验通过：载荷摘要一致，已放行本次动作并记录至本地审计账本。';
  } else {
    tampered = true;
    apPayload.textContent = BAD_PAYLOAD;
    apLiveHash.textContent = BAD_HASH;
    apLiveHash.classList.add('is-bad');
    approvalPill.textContent = '1-BIT 篡改熔断';
    approvalPill.classList.add('is-fail');
    apMsg.textContent = '熔断警报：检测到载荷被篡改 1 字节，SHA-256 摘要雪崩失配，外发已被强制拦截！';
  }
}

apApproveBtn?.addEventListener('click', () => updateApproval('approve'));
apTamperBtn?.addEventListener('click', () => updateApproval('tamper'));
apResetBtn?.addEventListener('click', () => updateApproval('reset'));

/* 9. Subtle ScrollTrigger Entrance (Always safe opacity >= 0.92) */
if (!prefersReducedMotion) {
  document.querySelectorAll<HTMLElement>('.reveal-card').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 18, opacity: 0.94 },
      {
        y: 0,
        opacity: 1,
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

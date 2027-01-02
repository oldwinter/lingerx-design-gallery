import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. Mobile Menu */
const burger = document.getElementById('dji-burger');
const mobileNav = document.getElementById('dji-mobile-nav');
if (burger && mobileNav) {
  burger.addEventListener('click', () => {
    const hidden = mobileNav.hasAttribute('hidden');
    if (hidden) {
      mobileNav.removeAttribute('hidden');
      burger.setAttribute('aria-expanded', 'true');
    } else {
      mobileNav.setAttribute('hidden', '');
      burger.setAttribute('aria-expanded', 'false');
    }
  });
  mobileNav.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      mobileNav.setAttribute('hidden', '');
      burger.setAttribute('aria-expanded', 'false');
    })
  );
}

/* 2. Hero Carousel & 60fps Precision Gimbal / Optical Horizon Canvas */
const HERO_SLIDES = [
  {
    kicker: 'FLAGSHIP LOCAL INTELLIGENCE · ED25519 SIGNED',
    title: '你的 AI 团队，<br />跑在自己电脑上，<br />按你的规矩办事。',
    sub: 'Your agents. Your machine. Your rules. 12 GB 显卡直驱 125B Claude 级本地大脑，95.0% LoCoMo 个人记忆 Wiki，与易失 RAM 隐私气闸。',
  },
  {
    kicker: 'LOCOMO #1 · PERSONAL MARKDOWN KNOWLEDGE GRAPH',
    title: '告诉一个助手，<br />全员都知道。',
    sub: '每夜自动将邮件、聊天与会议沉淀为本机纯文本 Markdown 知识图谱，跨 Claude Code / Codex / Pi / Antigravity 共享，95.0% 领先全业界。',
  },
  {
    kicker: 'PRIVACY AIRLOCK · VOLATILE RAM HARD LOCK',
    title: '原词永不离机，<br />一键硬锁 0 B 出站。',
    sub: '纯易失 RAM 毫秒级双向脱敏 API Key 与内网 IP，SSE 流式原位还原；四进程纯本地 Air-Gap 模式下公网流量严格归零。',
  },
];

let activeHeroSlide = 0;
const slideKicker = document.getElementById('hero-slide-kicker');
const slideTitle = document.getElementById('hero-slide-title');
const slideSub = document.getElementById('hero-slide-sub');

document.querySelectorAll<HTMLButtonElement>('[data-hero-slide]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeHeroSlide = Number(btn.dataset.heroSlide || 0);
    document.querySelectorAll('[data-hero-slide]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    const s = HERO_SLIDES[activeHeroSlide];
    if (slideKicker) slideKicker.textContent = s.kicker;
    if (slideTitle) slideTitle.innerHTML = s.title;
    if (slideSub) slideSub.textContent = s.sub;
  });
});

function initHeroGimbalCanvas(): void {
  const canvas = document.getElementById('dji-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(320, Math.floor(rect.width * dpr));
    canvas.height = Math.max(300, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let t = 0;
  const draw = (isStatic = true) => {
    const w = canvas.clientWidth || 1200;
    const h = canvas.clientHeight || 600;
    ctx.clearRect(0, 0, w, h);

    // Deep studio sky-night gradient
    const bg = ctx.createRadialGradient(w * 0.68, h * 0.42, 30, w * 0.65, h * 0.45, Math.max(w, h) * 0.75);
    bg.addColorStop(0, '#102948');
    bg.addColorStop(0.45, '#091322');
    bg.addColorStop(1, '#06090e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.68;
    const cy = h * 0.46;
    const baseR = Math.min(w, h) * 0.34;

    // Precision perspective telemetry grid lines
    ctx.strokeStyle = 'rgba(0, 112, 213, 0.14)';
    ctx.lineWidth = 1;
    for (let i = -5; i <= 5; i++) {
      const y = h * 0.72 + i * 24;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Precision 3-axis optical gimbal rings
    for (let rIdx = 0; rIdx < 3; rIdx++) {
      const radius = baseR * (0.55 + rIdx * 0.24);
      const rot = t * (0.004 + rIdx * 0.0025) * (rIdx % 2 === 0 ? 1 : -1) + activeHeroSlide * 0.7;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.strokeStyle = rIdx === 1 ? 'rgba(0, 112, 213, 0.65)' : 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = rIdx === 1 ? 1.8 : 1;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 1.65);
      ctx.stroke();

      // Optical degree ticks
      for (let d = 0; d < 24; d++) {
        const a = (d / 24) * Math.PI * 2;
        const len = d % 6 === 0 ? 10 : 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (radius - len), Math.sin(a) * (radius - len));
        ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Optical core lens glow + reticle
    const lens = ctx.createRadialGradient(cx, cy, 4, cx, cy, baseR * 0.44);
    lens.addColorStop(0, 'rgba(0, 112, 213, 0.65)');
    lens.addColorStop(0.5, 'rgba(24, 144, 255, 0.18)');
    lens.addColorStop(1, 'rgba(0, 112, 213, 0)');
    ctx.fillStyle = lens;
    ctx.beginPath();
    ctx.arc(cx, cy, baseR * 0.44, 0, Math.PI * 2);
    ctx.fill();

    // Horizon telemetry crosshair
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - baseR * 1.15, cy);
    ctx.lineTo(cx - baseR * 0.48, cy);
    ctx.moveTo(cx + baseR * 0.48, cy);
    ctx.lineTo(cx + baseR * 1.15, cy);
    ctx.moveTo(cx, cy - baseR * 0.9);
    ctx.lineTo(cx, cy - baseR * 0.48);
    ctx.moveTo(cx, cy + baseR * 0.48);
    ctx.lineTo(cx, cy + baseR * 0.9);
    ctx.stroke();

    // Orbiting telemetry telemetry nodes (Hot/Warm/Cold layers)
    for (let p = 0; p < 14; p++) {
      const a = t * 0.012 + p * ((Math.PI * 2) / 14);
      const orbit = baseR * (0.62 + (p % 3) * 0.2);
      const px = cx + Math.cos(a) * orbit;
      const py = cy + Math.sin(a) * orbit * 0.68;
      ctx.fillStyle = p % 3 === 0 ? '#1890ff' : 'rgba(255, 255, 255, 0.7)';
      ctx.beginPath();
      ctx.arc(px, py, p % 3 === 0 ? 3 : 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!isStatic) {
      t++;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}
initHeroGimbalCanvas();

/* 3. Pillar 1: PolyStrata DJI Store Configurator (#polystrata) */
interface DjiTier {
  id: string;
  badge: string;
  model: string;
  tps: number;
  boostTps?: number;
  range: string;
  boostRange?: string;
  vram: string;
  ram: string;
  nvme: string;
  kv: string;
  canDflash: boolean;
  hotPct: number;
}

const DJI_TIERS: Record<string, DjiTier> = {
  gpu8: {
    id: 'gpu8',
    badge: 'BASINKV · 128K',
    model: 'Qwen4-35B-A3B (8 GB VRAM)',
    tps: 88.4,
    range: '82–94 tok/s @ 128K',
    vram: '6.8 / 8.0 GB 热专家驻留',
    ram: '14.2 GB 温专家协同',
    nvme: '冷专家零阻塞预取 (0 ms)',
    kv: '128K · 显存节省 76%',
    canDflash: false,
    hotPct: 0.45,
  },
  gpu12: {
    id: 'gpu12',
    badge: '125B CLAUDE-CLASS',
    model: 'Qwen3.8-Flash-Next (RTX 3060 12 GB)',
    tps: 45.5,
    range: '45.5 tok/s · 125B 本地协同',
    vram: '10.9 / 12.0 GB 热层锁定',
    ram: '46.4 / 64.0 GB 温层加速',
    nvme: 'NVMe 异步冷专家按需调入',
    kv: '128K · 显存节省 79%',
    canDflash: false,
    hotPct: 0.32,
  },
  gpu24: {
    id: 'gpu24',
    badge: '256K + DFLASH2',
    model: 'RTX 4090 D 24 GB 旗舰集群',
    tps: 191.0,
    boostTps: 399.0,
    range: '131–191 tok/s @ 256K',
    boostRange: 'DFlash2 投机解码峰值 399 tok/s',
    vram: '21.8 / 24.0 GB 满载热驻留',
    ram: '28.5 / 64.0 GB 协同',
    nvme: '热命中极速直通',
    kv: '256K · 显存节省 84%',
    canDflash: true,
    hotPct: 0.72,
  },
  m5: {
    id: 'm5',
    badge: 'UNIFIED MEMORY · 256K',
    model: 'Apple M5 Ultra 统一内存',
    tps: 105.0,
    range: '105 tok/s @ 256K 稳定输出',
    vram: '统一高带宽内存直连',
    ram: '零 PCIe 拷贝共享权重',
    nvme: '全驻留 0 回落',
    kv: '256K · 带宽节省 82%',
    canDflash: false,
    hotPct: 0.78,
  },
};

let djiTierKey = 'gpu8';
let djiDflash = false;
let djiPolyView: 'orbit' | 'curve' = 'orbit';
const djiCounter = { tps: 88.4 };

const stageBadge = document.getElementById('poly-stage-badge');
const stageModel = document.getElementById('poly-stage-model');
const tpsValEl = document.getElementById('dji-poly-tps');
const rangeValEl = document.getElementById('dji-poly-range');
const benVram = document.getElementById('ben-vram');
const benRam = document.getElementById('ben-ram');
const benNvme = document.getElementById('ben-nvme');
const benKv = document.getElementById('ben-kv');
const djiDflashBtn = document.getElementById('dji-dflash-btn') as HTMLButtonElement | null;

function applyDjiTier(key: string): void {
  const t = DJI_TIERS[key] || DJI_TIERS.gpu8;
  djiTierKey = t.id;
  if (!t.canDflash) djiDflash = false;
  const target = djiDflash && t.boostTps ? t.boostTps : t.tps;

  if (stageBadge) stageBadge.textContent = t.badge;
  if (stageModel) stageModel.textContent = t.model;
  if (rangeValEl) rangeValEl.textContent = djiDflash && t.boostRange ? t.boostRange : t.range;
  if (benVram) benVram.textContent = t.vram;
  if (benRam) benRam.textContent = t.ram;
  if (benNvme) benNvme.textContent = t.nvme;
  if (benKv) benKv.textContent = t.kv;

  if (djiDflashBtn) {
    djiDflashBtn.textContent = t.canDflash
      ? djiDflash
        ? 'DFlash2 已开启 (399 tok/s)'
        : '开启 DFlash2 投机解码'
      : '切至 4090 D 解锁 DFlash2';
  }

  if (prefersReducedMotion) {
    djiCounter.tps = target;
    if (tpsValEl) tpsValEl.textContent = `${target.toFixed(1)} tok/s`;
  } else {
    gsap.to(djiCounter, {
      tps: target,
      duration: 0.5,
      ease: 'power2.out',
      onUpdate: () => {
        if (tpsValEl) tpsValEl.textContent = `${djiCounter.tps.toFixed(1)} tok/s`;
      },
    });
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-dji-tier]').forEach((card) => {
  card.addEventListener('click', () => {
    const id = card.dataset.djiTier || 'gpu8';
    document.querySelectorAll('[data-dji-tier]').forEach((c) => {
      c.classList.remove('is-selected');
      c.setAttribute('aria-checked', 'false');
    });
    card.classList.add('is-selected');
    card.setAttribute('aria-checked', 'true');
    if (id === 'gpu24') djiDflash = true;
    applyDjiTier(id);
  });
});

djiDflashBtn?.addEventListener('click', () => {
  if (!DJI_TIERS[djiTierKey].canDflash) {
    const card24 = document.querySelector<HTMLButtonElement>('[data-dji-tier="gpu24"]');
    card24?.click();
    return;
  }
  djiDflash = !djiDflash;
  applyDjiTier(djiTierKey);
});

document.querySelectorAll<HTMLButtonElement>('[data-poly-view]').forEach((btn) => {
  btn.addEventListener('click', () => {
    djiPolyView = (btn.dataset.polyView as 'orbit' | 'curve') || 'orbit';
    document.querySelectorAll('[data-poly-view]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
  });
});

function initDjiPolyCanvas(): void {
  const canvas = document.getElementById('dji-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(300, Math.floor(rect.width * dpr));
    canvas.height = Math.max(240, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let frame = 0;
  const draw = (isStatic = true) => {
    const w = canvas.clientWidth || 600;
    const h = canvas.clientHeight || 310;
    ctx.clearRect(0, 0, w, h);

    const tier = DJI_TIERS[djiTierKey];
    const speed = djiDflash && tier.canDflash ? 2.4 : tier.tps / 85;

    if (djiPolyView === 'orbit') {
      // Precision concentric flight-radar MoE rings
      const cx = w * 0.5;
      const cy = h * 0.5;
      const rings = [
        { r: Math.min(w, h) * 0.19, label: 'HOT · GPU VRAM', color: '#0070d5', count: 10 },
        { r: Math.min(w, h) * 0.31, label: 'WARM · SYS RAM', color: '#1890ff', count: 14 },
        { r: Math.min(w, h) * 0.43, label: 'COLD · NVMe DMA', color: '#8c8c8c', count: 18 },
      ];

      // Radar sweep
      const sweepAngle = (frame * 0.025 * speed) % (Math.PI * 2);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = 'rgba(0, 112, 213, 0.14)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, rings[2].r, sweepAngle, sweepAngle + 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      rings.forEach((ring, ri) => {
        ctx.strokeStyle = ri === 0 ? 'rgba(0, 112, 213, 0.7)' : 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = ri === 0 ? 1.8 : 1;
        ctx.beginPath();
        ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
        ctx.stroke();

        for (let i = 0; i < ring.count; i++) {
          const ang = (i / ring.count) * Math.PI * 2 + frame * 0.008 * speed * (ri % 2 === 0 ? 1 : -1);
          const x = cx + Math.cos(ang) * ring.r;
          const y = cy + Math.sin(ang) * ring.r;
          const active = i / ring.count < (ri === 0 ? tier.hotPct + 0.3 : 0.65);
          ctx.fillStyle = active ? ring.color : 'rgba(255,255,255,0.22)';
          ctx.beginPath();
          ctx.arc(x, y, ri === 0 && active ? 4 : 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      ctx.fillStyle = '#ffffff';
      ctx.font = '600 13px "Open Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(djiDflash && tier.canDflash ? 'DFLASH2' : 'POLYSTRATA', cx, cy + 4);
      ctx.textAlign = 'left';
      ctx.font = '400 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#9fa3a6';
      ctx.fillText('HOT: VRAM  |  WARM: RAM  |  COLD: NVMe', 16, h - 14);
    } else {
      // BasinKV Sparse Memory Curve view
      const pad = 34;
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      for (let i = 0; i < 4; i++) {
        const y = pad + ((h - pad * 2) / 3) * i;
        ctx.beginPath();
        ctx.moveTo(pad, y);
        ctx.lineTo(w - pad, y);
        ctx.stroke();
      }
      // Dense KV dashed baseline
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = '#6c7073';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pad, h - pad);
      ctx.lineTo(w - pad, pad + 10);
      ctx.stroke();
      ctx.restore();

      // BasinKV sparse curve
      ctx.strokeStyle = '#1890ff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const u = i / 48;
        const x = pad + u * (w - pad * 2);
        const v = Math.exp(-u * 7.5) * 0.65 + Math.exp(-(1 - u) * 6.5) * 0.72 + 0.14 + Math.sin(u * 12 + frame * 0.04) * 0.025;
        const y = h - pad - Math.min(0.92, v) * (h - pad * 2);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '400 11.5px "JetBrains Mono", monospace';
      ctx.fillText(`BasinKV Sparse Curve · ${tier.kv}`, pad, 22);
    }

    if (!isStatic) {
      frame++;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}
applyDjiTier('gpu8');
initDjiPolyCanvas();

/* 4. Pillar 3: Privacy Airlock Sandbox (#airlock) */
const DJI_SCENES = [
  {
    raw: `检查内网主机 <span class="mk-raw">10.24.8.19</span> 的推理守护进程，\n使用令牌 <span class="mk-raw">sk-live-94f8e2c1a07b</span> 拉取日志并比对\n<span class="mk-raw">Project-Helios</span> 性能基线。`,
    sanitized: `检查内网主机 <span class="mk-mask">{{LX_IP_01}}</span> 的推理守护进程，\n使用令牌 <span class="mk-mask">{{LX_KEY_02}}</span> 拉取日志并比对\n<span class="mk-mask">{{LX_CODENAME_03}}</span> 性能基线。`,
    restored: `已完成诊断：主机 <span class="mk-ok">10.24.8.19</span> 吞吐正常。\n已通过受控令牌 <span class="mk-ok">sk-live-94f8e2c1a07b</span> 生成\n<span class="mk-ok">Project-Helios</span> 完整复盘报告。`,
    bytes: '1,428 B',
  },
  {
    raw: `打开内部部署面板 <span class="mk-raw">https://ops.10.24.8.19:8443</span>，\n通过金库凭据 <span class="mk-raw">vault://release-sign-key</span> 自动登录\n<span class="mk-raw">Mercury-v4</span>（Fill-Not-Reveal 不暴露给模型）。`,
    sanitized: `打开内部部署面板 <span class="mk-mask">{{LX_HOST_01}}</span>，\n通过金库凭据 <span class="mk-mask">{{LX_VAULT_FILL_02}}</span> 自动登录\n<span class="mk-mask">{{LX_PROJECT_03}}</span>（模型仅见占位符）。`,
    restored: `Browser Open Kitchen 已代填 <span class="mk-ok">vault://release-sign-key</span>。\n<span class="mk-ok">Mercury-v4</span> 于 <span class="mk-ok">https://ops.10.24.8.19:8443</span> 验证完成，\n全程支持一键 Take Over 接管。`,
    bytes: '1,196 B',
  },
  {
    raw: `整理 <span class="mk-raw">Q4-Apex-Audit</span> 会议纪要与\n<span class="mk-raw">pg://10.24.8.19/ledger_2026</span> 财务对账表，\n会话密钥 <span class="mk-raw">lx_pat_77c091df2a</span> 用后即毁。`,
    sanitized: `整理 <span class="mk-mask">{{LX_MEETING_01}}</span> 会议纪要与\n<span class="mk-mask">{{LX_DB_02}}</span> 财务对账表，\n会话密钥 <span class="mk-mask">{{LX_TOKEN_03}}</span> 用后即毁。`,
    restored: `<span class="mk-ok">Q4-Apex-Audit</span> 已归档至本机 Memory Wiki。\n<span class="mk-ok">pg://10.24.8.19/ledger_2026</span> 零差异，\n易失内存中的 <span class="mk-ok">lx_pat_77c091df2a</span> 已清零。`,
    bytes: '1,512 B',
  },
];

let djiSceneIdx = 0;
let djiAirGap = false;

const alRaw = document.getElementById('dji-al-raw');
const alSan = document.getElementById('dji-al-sanitized');
const alRes = document.getElementById('dji-al-restored');
const alMidCard = document.getElementById('dji-al-mid-card');
const alMidEyebrow = document.getElementById('dji-al-mid-eyebrow');
const alMidTag = document.getElementById('dji-al-mid-tag');
const alMidTitle = document.getElementById('dji-al-mid-title');
const alResTag = document.getElementById('dji-al-res-tag');
const airgapBtn = document.getElementById('dji-airgap-btn');
const airgapText = document.getElementById('dji-airgap-text');
const egressVal = document.getElementById('dji-egress-val');

function renderDjiAirlock(): void {
  const sc = DJI_SCENES[djiSceneIdx];
  if (alRaw) alRaw.innerHTML = sc.raw;
  if (alRes) alRes.innerHTML = sc.restored;

  if (djiAirGap) {
    if (alSan) {
      alSan.innerHTML = `<span class="mk-raw">[AIR-GAP 0 B 硬锁已生效]</span>\n四进程全部切入纯本地离线模式：\n• lingerx-airlockd  -> 0 B\n• lingerx-browserd  -> 0 B\n• PolyStrata 125B   -> 127.0.0.1 本地直推`;
    }
    alMidCard?.classList.add('is-blocked');
    if (alMidEyebrow) alMidEyebrow.textContent = '02 · EGRESS BLOCKED (0 B)';
    if (alMidTag) {
      alMidTag.textContent = '公网已切断';
      alMidTag.className = 'sq-tag is-err';
    }
    if (alMidTitle) alMidTitle.textContent = '公网出站已硬阻断';
    if (alResTag) alResTag.textContent = '纯本地直出';
    airgapBtn?.classList.add('is-locked');
    airgapBtn?.setAttribute('aria-pressed', 'true');
    if (airgapText) airgapText.textContent = 'Air-Gap 0 B 已锁定（点击解除）';
    if (egressVal) egressVal.textContent = '0 B';
  } else {
    if (alSan) alSan.innerHTML = sc.sanitized;
    alMidCard?.classList.remove('is-blocked');
    if (alMidEyebrow) alMidEyebrow.textContent = '02 · Sanitized Egress';
    if (alMidTag) {
      alMidTag.textContent = '占位符放行';
      alMidTag.className = 'sq-tag is-blue';
    }
    if (alMidTitle) alMidTitle.textContent = '云端可见脱敏载荷';
    if (alResTag) alResTag.textContent = '0.4 ms 还原';
    airgapBtn?.classList.remove('is-locked');
    airgapBtn?.setAttribute('aria-pressed', 'false');
    if (airgapText) airgapText.textContent = '开启 Air-Gap 0 B 纯本地硬锁';
    if (egressVal) egressVal.textContent = sc.bytes;
  }

  document.querySelectorAll<HTMLElement>('#dji-audit-table .dji-arow').forEach((row, idx) => {
    const st = row.querySelector('.ar-status');
    const val = row.querySelector('.ar-val');
    if (!st || !val) return;
    if (row.dataset.egress === 'cloud' && idx < 2) {
      if (djiAirGap) {
        st.textContent = 'Air-Gap 硬阻断';
        st.className = 'ar-status is-blocked';
        val.textContent = '0 B';
      } else {
        st.textContent = idx === 0 ? '易失脱敏放行' : 'Fill-Not-Reveal 托管';
        st.className = 'ar-status is-active';
        val.textContent = idx === 0 ? '1,180 B' : '248 B';
      }
    }
  });
}

document.querySelectorAll<HTMLButtonElement>('[data-dji-scene]').forEach((btn) => {
  btn.addEventListener('click', () => {
    djiSceneIdx = Number(btn.dataset.djiScene || 0);
    document.querySelectorAll('[data-dji-scene]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    renderDjiAirlock();
  });
});

airgapBtn?.addEventListener('click', () => {
  djiAirGap = !djiAirGap;
  renderDjiAirlock();
});
renderDjiAirlock();

/* 5. Benchmarks: 6 Real Consumer Hardware Tiers (#benchmarks) */
const DJI_HW = [
  { name: 'Mac 16 GB', plat: 'mac', rank: 'Entry Local', model: 'Spark-X2.6-4B Q4_K_M', tps: '41 tok/s', score: '31.5', tier: '≈ Gemini 2.5 Pro', flag: false },
  { name: 'Mac 24 GB', plat: 'mac', rank: 'Balanced', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: '29.9 tok/s', score: '53.4', tier: '≈ Claude Sonnet 4.6', flag: false },
  { name: 'Mac 32 GB', plat: 'mac', rank: 'Pro Unified', model: 'Inkling 2 Mini UD-Q4_K_M', tps: '30 tok/s', score: '54.2', tier: '≈ Claude Sonnet 4.6', flag: false },
  { name: 'NVIDIA 8 GB + 32 GB', plat: 'nvidia', rank: 'Mainstream', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: '50 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6', flag: false },
  { name: 'NVIDIA 12 GB + 32 GB', plat: 'nvidia', rank: 'Advanced', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: '68 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6', flag: false },
  { name: 'NVIDIA 24 GB + 64 GB', plat: 'nvidia', rank: 'Flagship', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: '128.5 tok/s', score: '58.8', tier: '≈ Claude Opus 4.6', flag: true },
];

const specGrid = document.getElementById('dji-spec-grid');
function renderDjiBench(filter: string): void {
  if (!specGrid) return;
  const rows = DJI_HW.filter((r) => filter === 'all' || r.plat === filter);
  specGrid.innerHTML = rows
    .map(
      (r) => `
      <article class="dji-spec-col ${r.flag ? 'is-flag' : ''}">
        <span class="dji-tier-eyebrow">${r.rank}</span>
        <div class="sc-name">${r.name}</div>
        <div class="sc-model">${r.model}</div>
        <div class="sc-metrics">
          <div>
            <div class="sc-num">${r.tps}</div>
            <div class="dji-spec-caption">实测吞吐速度</div>
          </div>
          <div>
            <div class="sc-num">${r.score}</div>
            <div class="dji-spec-caption">SimplexAI 评分</div>
          </div>
        </div>
        <div class="sc-tier">能力对标：${r.tier}</div>
      </article>`
    )
    .join('');
}

document.querySelectorAll<HTMLButtonElement>('[data-bench-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.benchFilter || 'all';
    document.querySelectorAll('[data-bench-filter]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    renderDjiBench(f);
  });
});
renderDjiBench('all');

/* 6. 24 GB RAM Safe Relief Action */
const djiRamBtn = document.getElementById('dji-ram-btn');
const djiRamDesc = document.getElementById('dji-ram-desc');
let djiRamFreed = false;
djiRamBtn?.addEventListener('click', () => {
  djiRamFreed = !djiRamFreed;
  if (djiRamDesc) {
    djiRamDesc.textContent = djiRamFreed
      ? '已安全释放 3.4 GB 闲置缓冲（当前 15.2 / 24.0 GB），4 个活跃 Agent 会话零中断。'
      : '实时透视 24 GB 内存四级占比（当前 18.6 GB），一键安全减压防 OOM，绝不误杀活跃 Agent。';
  }
  if (djiRamBtn) {
    djiRamBtn.textContent = djiRamFreed ? '恢复满载模拟 ›' : '一键安全减压 ›';
  }
});

/* 7. Pillar 5: Installer + Dry-Run + SHA-256 Approval Card */
const DJI_OS: Record<string, { meta: string; cmd: string; dry: string }> = {
  macos: {
    meta: 'macOS Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dry: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    meta: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    dry: '$env:LINGERX_DRY_RUN=1; irm https://lingerx.oldwinter.top/install.ps1 | iex',
  },
  linux: {
    meta: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo · Ed25519 Fail-Closed 验签',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dry: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    meta: 'Android (.apk) + iOS TestFlight · 局域网端到端加密直连桌面 LingerX 内核',
    cmd: 'open https://lingerx.oldwinter.top/#mobile-downloads',
    dry: 'lingerx-cli verify-release --target mobile --dry-run',
  },
};

let djiOsKey = 'macos';
const osMetaEl = document.getElementById('dji-os-meta');
const osCmdEl = document.getElementById('dji-os-cmd');
const copyBtn = document.getElementById('dji-copy-btn');
const dryrunBtn = document.getElementById('dji-dryrun-btn');
const dryrunLog = document.getElementById('dji-dryrun-log');

document.querySelectorAll<HTMLButtonElement>('[data-dji-os]').forEach((btn) => {
  btn.addEventListener('click', () => {
    djiOsKey = btn.dataset.djiOs || 'macos';
    document.querySelectorAll<HTMLButtonElement>('[data-dji-os]').forEach((b) => {
      b.className = 'dji-btn-outline';
      b.setAttribute('aria-selected', 'false');
    });
    btn.className = 'dji-btn-primary';
    btn.setAttribute('aria-selected', 'true');
    const c = DJI_OS[djiOsKey];
    if (osMetaEl) osMetaEl.textContent = c.meta;
    if (osCmdEl) osCmdEl.textContent = c.cmd;
  });
});

copyBtn?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(DJI_OS[djiOsKey].cmd);
  } catch {
    // headless fallback
  }
  copyBtn.textContent = '已复制到剪贴板 ✓';
  setTimeout(() => {
    copyBtn.textContent = '复制安装命令';
  }, 1500);
});

let djiDryTimer: number | null = null;
dryrunBtn?.addEventListener('click', () => {
  if (!dryrunLog) return;
  if (djiDryTimer) window.clearTimeout(djiDryTimer);
  const c = DJI_OS[djiOsKey];
  const steps = [
    `<div class="dt-line is-dim">$ ${c.dry}</div>`,
    `<div class="dt-line">[1/4] 检测目标环境 (${djiOsKey}) · 无需 sudo / UAC · 保留 ~/.lingerx</div>`,
    `<div class="dt-line is-blue">[2/4] Cloudflare Worker 边缘 Ed25519 Fail-Closed 验签...</div>`,
    `<div class="dt-line is-ok">      Pinned PubKey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c ✓</div>`,
    `<div class="dt-line is-ok">[3/4] SHA-256 发行清单逐字节比对一致 (v0.13.0) ✓</div>`,
    `<div class="dt-line is-blue">[4/4] LINGERX_DRY_RUN=1 预检完成 · 0 副作用写入。</div>`,
  ];
  dryrunLog.innerHTML = '';
  let i = 0;
  const tick = () => {
    if (!dryrunLog || i >= steps.length) return;
    dryrunLog.innerHTML += steps[i++];
    djiDryTimer = window.setTimeout(tick, prefersReducedMotion ? 20 : 230);
  };
  tick();
});

// SHA-256 Hash-Lock Approval Card
const DJI_CLEAN_PAYLOAD = `{
  "agent": "Another Me",
  "endpoint": "api.github.com/repos/oldwinter/linger/releases",
  "tag": "v0.13.0",
  "credential_mode": "Fill-Not-Reveal"
}`;
const DJI_TAMPER_PAYLOAD = `{
  "agent": "Another Me",
  "endpoint": "api.github.com/repos/oldwinter/linger/releases",
  "tag": "v0.13.9",
  "credential_mode": "Fill-Not-Reveal"
}`;
const DJI_HASH_CLEAN = 'f3c902a4e817b6d5c1a09482e57b3d6f89c401a2e7b59034d18f62c0a4e917b2';
const DJI_HASH_TAMPER = '9b12e4c70a55f81d3e62a9b0c74d18f3a209e5c6b1748d2f0a9c3e5b7184f201';

const djiApprCard = document.getElementById('dji-appr-card');
const djiApprCorner = document.getElementById('dji-appr-corner');
const djiPayloadPre = document.getElementById('dji-payload-pre');
const djiLiveHash = document.getElementById('dji-live-hash');
const djiApprMsg = document.getElementById('dji-appr-msg');
const djiApproveBtn = document.getElementById('dji-approve-btn') as HTMLButtonElement | null;
const djiTamperBtn = document.getElementById('dji-tamper-btn');
const djiResetBtn = document.getElementById('dji-reset-btn');
let djiTampered = false;

function resetDjiApproval(): void {
  djiTampered = false;
  djiApprCard?.classList.remove('is-approved', 'is-fused');
  if (djiApprCorner) djiApprCorner.textContent = '待人工审批';
  if (djiPayloadPre) djiPayloadPre.textContent = DJI_CLEAN_PAYLOAD;
  if (djiLiveHash) {
    djiLiveHash.textContent = DJI_HASH_CLEAN;
    djiLiveHash.classList.remove('is-mismatch');
  }
  if (djiApprMsg) {
    djiApprMsg.textContent = '载荷完整（138 bytes）。请核对后选择「批准放行」或点击「模拟 1 字节篡改」验证熔断机制。';
    djiApprMsg.className = 'dji-appr-msg';
  }
  if (djiApproveBtn) djiApproveBtn.disabled = false;
}

djiApproveBtn?.addEventListener('click', () => {
  if (djiTampered) return;
  djiApprCard?.classList.remove('is-fused');
  djiApprCard?.classList.add('is-approved');
  if (djiApprCorner) djiApprCorner.textContent = '已验签放行';
  if (djiApprMsg) {
    djiApprMsg.textContent = 'SHA-256 指纹核验一致，已签署放行本次 Fill-Not-Reveal 外发请求。';
    djiApprMsg.className = 'dji-appr-msg is-approved';
  }
});

djiTamperBtn?.addEventListener('click', () => {
  djiTampered = true;
  djiApprCard?.classList.remove('is-approved');
  djiApprCard?.classList.add('is-fused');
  if (djiApprCorner) djiApprCorner.textContent = '篡改熔断';
  if (djiPayloadPre) djiPayloadPre.textContent = DJI_TAMPER_PAYLOAD;
  if (djiLiveHash) {
    djiLiveHash.textContent = DJI_HASH_TAMPER;
    djiLiveHash.classList.add('is-mismatch');
  }
  if (djiApprMsg) {
    djiApprMsg.textContent = '熔断拦截！检测到 1 字节篡改（v0.13.0 → v0.13.9），实时 SHA-256 与锁定哈希不符，已禁止放行。';
    djiApprMsg.className = 'dji-appr-msg is-fused';
  }
  if (djiApproveBtn) djiApproveBtn.disabled = true;
});

djiResetBtn?.addEventListener('click', resetDjiApproval);

/* 8. GSAP ScrollTrigger Reveals */
if (!prefersReducedMotion) {
  document.querySelectorAll<HTMLElement>('.reveal-item').forEach((el) => {
    gsap.from(el, {
      y: 20,
      opacity: 0.92,
      duration: 0.45,
      ease: 'power2.out',
      clearProps: 'opacity,transform',
      scrollTrigger: {
        trigger: el,
        start: 'top 92%',
        once: true,
      },
    });
  });
}

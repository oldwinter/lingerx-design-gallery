import { mountCanvasLoop } from '@shared/motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. Mobile Navigation Drawer */
const navBurger = document.getElementById('navBurger');
const mobileMenu = document.getElementById('mobileMenu');
if (navBurger && mobileMenu) {
  navBurger.addEventListener('click', () => {
    const isHidden = mobileMenu.hasAttribute('hidden');
    if (isHidden) {
      mobileMenu.removeAttribute('hidden');
      navBurger.setAttribute('aria-expanded', 'true');
    } else {
      mobileMenu.setAttribute('hidden', '');
      navBurger.setAttribute('aria-expanded', 'false');
    }
  });
  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.setAttribute('hidden', '');
      navBurger.setAttribute('aria-expanded', 'false');
    });
  });
}

/* 2. Hero Atmospheric Pastel Orb & Silk Acoustic Canvas */
const heroOrbCanvas = document.getElementById('heroOrbCanvas') as HTMLCanvasElement | null;
if (heroOrbCanvas) {
  const ctx = heroOrbCanvas.getContext('2d');
  const orbs = [
    { x: 0.18, y: 0.28, r: 290, color: '167, 229, 211', vx: 0.00018, vy: 0.00012, p: 0.2 }, // mint
    { x: 0.78, y: 0.24, r: 320, color: '244, 197, 168', vx: -0.00015, vy: 0.00016, p: 1.4 }, // peach
    { x: 0.56, y: 0.72, r: 300, color: '200, 184, 224', vx: 0.00014, vy: -0.00013, p: 2.7 }, // lavender
    { x: 0.85, y: 0.76, r: 260, color: '168, 200, 232', vx: -0.00016, vy: -0.0001, p: 4.1 }, // sky
    { x: 0.34, y: 0.8, r: 240, color: '232, 184, 196', vx: 0.00011, vy: -0.00014, p: 5.2 }, // rose
  ];

  const resizeHeroOrb = () => {
    const rect = heroOrbCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    heroOrbCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
    heroOrbCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resizeHeroOrb();

  let t = 0;
  const drawHeroField = (isStatic = true) => {
    if (!ctx) return;
    const w = heroOrbCanvas.clientWidth;
    const h = heroOrbCanvas.clientHeight;
    ctx.clearRect(0, 0, w, h);

    for (const o of orbs) {
      const cx = (o.x + Math.sin(t * 0.4 + o.p) * 0.045) * w;
      const cy = (o.y + Math.cos(t * 0.32 + o.p) * 0.045) * h;
      const radius = Math.min(o.r, Math.max(150, w * 0.24));
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      grad.addColorStop(0, `rgba(${o.color}, 0.52)`);
      grad.addColorStop(0.6, `rgba(${o.color}, 0.18)`);
      grad.addColorStop(1, `rgba(${o.color}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle editorial harmonic hairline waves
    ctx.lineWidth = 1;
    for (let k = 0; k < 3; k++) {
      ctx.strokeStyle = `rgba(41, 37, 36, ${0.05 + k * 0.02})`;
      ctx.beginPath();
      const baseY = h * (0.28 + k * 0.24);
      for (let x = 0; x <= w; x += 18) {
        const y =
          baseY +
          Math.sin(x * 0.0042 + t * (0.6 + k * 0.18) + k) * (14 + k * 5) +
          Math.cos(x * 0.0021 - t * 0.4) * 8;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    if (!isStatic) {
      t += 0.016;
    }
  };
  mountCanvasLoop(heroOrbCanvas, ({ isStatic }) => drawHeroField(isStatic), {
    onResize: resizeHeroOrb,
  });
}

/* 3. Hero Audio-Waveform Style Local Agent Deck */
interface HeroTrack {
  title: string;
  primary: string;
  secondary: string;
  freq: number;
  amp: number;
  tint: string;
}

const heroTracks: HeroTrack[] = [
  {
    title: 'PolyStrata 125B · RTX 3060 12 GB 协同',
    primary: '45.5 tok/s',
    secondary: 'Qwen3.8-Flash-Next · ¥0.00 云端费',
    freq: 0.032,
    amp: 0.78,
    tint: '#292524',
  },
  {
    title: 'Memory Wiki · 纯文本 Markdown 知识图谱',
    primary: '95.0% LoCoMo',
    secondary: '跨 Claude Code / Codex / Pi / Antigravity 共享',
    freq: 0.022,
    amp: 0.62,
    tint: '#57534e',
  },
  {
    title: 'Privacy Airlock · 易失 RAM 实时脱敏与 0 B 硬锁',
    primary: '0 B Egress',
    secondary: '原词永不离机 · SSE 毫秒原位还原',
    freq: 0.044,
    amp: 0.52,
    tint: '#16a34a',
  },
  {
    title: 'Herdr-Core · L1 热升级保活 & L2 断点续跑',
    primary: '24 GB 4-Tier',
    secondary: 'WebGL 分屏终端 · 一键安全减压不杀 Agent',
    freq: 0.028,
    amp: 0.72,
    tint: '#292524',
  },
];

let activeTrackIdx = 0;
let wavePlaying = !prefersReducedMotion;
const heroWaveCanvas = document.getElementById('heroWaveCanvas') as HTMLCanvasElement | null;
const heroTrackTitle = document.getElementById('heroTrackTitle');
const heroStatPrimary = document.getElementById('heroStatPrimary');
const heroStatSecondary = document.getElementById('heroStatSecondary');
const heroWaveToggle = document.getElementById('heroWaveToggle');
const heroWaveToggleText = document.getElementById('heroWaveToggleText');

let redrawWave: (() => void) | null = null;
let setWavePaused: ((p: boolean) => void) | null = null;

document.querySelectorAll<HTMLButtonElement>('[data-track]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const idx = Number(btn.dataset.track || 0);
    activeTrackIdx = idx;
    const track = heroTracks[idx];
    document.querySelectorAll<HTMLButtonElement>('[data-track]').forEach((b) => {
      const sel = b === btn;
      b.classList.toggle('is-active', sel);
      b.setAttribute('aria-selected', String(sel));
    });
    if (heroTrackTitle) heroTrackTitle.textContent = track.title;
    if (heroStatPrimary) heroStatPrimary.textContent = track.primary;
    if (heroStatSecondary) heroStatSecondary.textContent = track.secondary;
    redrawWave?.();
  });
});

if (heroWaveToggle && heroWaveToggleText) {
  heroWaveToggle.setAttribute('aria-pressed', String(wavePlaying));
  heroWaveToggleText.textContent = wavePlaying ? '实时谐振中' : '已暂停波形';
  heroWaveToggle.addEventListener('click', () => {
    wavePlaying = !wavePlaying;
    heroWaveToggle.setAttribute('aria-pressed', String(wavePlaying));
    heroWaveToggleText.textContent = wavePlaying ? '实时谐振中' : '已暂停波形';
    setWavePaused?.(!wavePlaying);
  });
}

if (heroWaveCanvas) {
  const wCtx = heroWaveCanvas.getContext('2d');
  let phase = 0;
  const renderWave = (isStatic = true) => {
    if (!wCtx) return;
    const w = heroWaveCanvas.width;
    const h = heroWaveCanvas.height;
    const track = heroTracks[activeTrackIdx];
    wCtx.clearRect(0, 0, w, h);

    const bars = 68;
    const gap = w / bars;
    for (let i = 0; i < bars; i++) {
      const norm = i / bars;
      const env = Math.sin(norm * Math.PI);
      const wave =
        Math.abs(
          Math.sin(i * 0.34 + phase * (track.freq * 65)) * 0.6 +
            Math.cos(i * 0.19 - phase * 1.1) * 0.4
        ) *
          track.amp *
          env +
        0.1;
      const barH = Math.max(8, wave * (h - 24));
      const x = i * gap + gap * 0.28;
      const y = (h - barH) / 2;
      wCtx.fillStyle = i % 7 === 0 ? '#777169' : track.tint;
      wCtx.beginPath();
      wCtx.roundRect(x, y, Math.max(3, gap * 0.44), barH, 3);
      wCtx.fill();
    }

    if (!isStatic && wavePlaying) {
      phase += 0.04;
    }
  };
  const waveLoop = mountCanvasLoop(
    heroWaveCanvas,
    ({ isStatic }) => renderWave(isStatic),
    { paused: !wavePlaying }
  );
  redrawWave = () => waveLoop.redraw();
  setWavePaused = (p: boolean) => waveLoop.setPaused(p);
}

/* 4. Module 1: PolyStrata MoE + BasinKV Interactive Studio */
interface PolyProfile {
  orb: string;
  model: string;
  headline: string;
  desc: string;
  speedBase: number;
  speedDflash: number;
  context: string;
  vramText: string;
  vramPct: number;
  ramText: string;
  ramPct: number;
  nvmeText: string;
  nvmePct: number;
  kvNote: string;
  rangeNote: string;
  canDflash: boolean;
}

const polyProfiles: Record<string, PolyProfile> = {
  gpu8: {
    orb: 'mint',
    model: 'QWEN4-35B-A3B · BASINKV SPARSE',
    headline: '消费级 8 GB 显卡 + 32 GB RAM',
    desc: 'BasinKV 稀疏长上下文卸载让 Qwen4-35B-A3B 在 8 GB 显存下稳跑 128K 上下文，吞吐稳定 82–94 tok/s，零云端 Token 费。',
    speedBase: 88.4,
    speedDflash: 88.4,
    context: '128K CONTEXT',
    vramText: '6.8 / 8 GB',
    vramPct: 85,
    ramText: '14.2 / 32 GB',
    ramPct: 44,
    nvmeText: '零阻塞 0.4 ms',
    nvmePct: 18,
    kvNote: '稀疏保留关键注意力锚点，节省 74% KV Cache',
    rangeNote: '实测 82–94 tok/s @ 128K · ¥0.00 云端费',
    canDflash: false,
  },
  gpu12: {
    orb: 'peach',
    model: 'QWEN3.8-FLASH-NEXT 125B · POLYSTRATA MOE',
    headline: 'RTX 3060 12 GB + 64 GB RAM 跑 125B',
    desc: '热专家常驻 12 GB VRAM、温专家协同 64 GB 系统 RAM、冷专家零阻塞调入 NVMe，消费级中端显卡跑出 Claude 级 125B 旗舰大脑。',
    speedBase: 45.5,
    speedDflash: 45.5,
    context: '125B CLAUDE-CLASS',
    vramText: '11.2 / 12 GB',
    vramPct: 93,
    ramText: '46.8 / 64 GB',
    ramPct: 73,
    nvmeText: '按需预取 0.6 ms',
    nvmePct: 34,
    kvNote: '热/温/冷三级专家路由，避免整层换页抖动',
    rangeNote: '实测 45.5 tok/s · 12 GB 显卡运行 125B',
    canDflash: false,
  },
  gpu24: {
    orb: 'lavender',
    model: 'RTX 4090 D 24 GB · BASINKV + DFLASH2',
    headline: 'RTX 4090 D 24 GB · 256K 极速投机解码',
    desc: '24 GB 显存直接承载全量高频专家，256K 超长上下文原生达 131–191 tok/s；开启 DFlash2 投机解码后瞬时峰值飙升至 399 tok/s。',
    speedBase: 176.0,
    speedDflash: 399.0,
    context: '256K + DFLASH2',
    vramText: '21.8 / 24 GB',
    vramPct: 91,
    ramText: '28.4 / 64 GB',
    ramPct: 44,
    nvmeText: '待命直通 0.2 ms',
    nvmePct: 10,
    kvNote: '256K 上下文零溢出，开启 DFlash2 提速 2.2×',
    rangeNote: '常规 131–191 tok/s · DFlash2 峰值 399 tok/s',
    canDflash: true,
  },
  m5: {
    orb: 'sky',
    model: 'APPLE M5 ULTRA · UNIFIED MEMORY 256K',
    headline: 'Apple M5 Ultra 统一内存静默旗舰',
    desc: '借助统一内存高带宽与 BasinKV 稀疏卸载，在桌面低噪功耗下持续输出 105 tok/s @ 256K 长上下文，适合全天候多 Agent 常驻。',
    speedBase: 105.0,
    speedDflash: 105.0,
    context: '256K UNIFIED',
    vramText: '统一池 64 GB 活跃',
    vramPct: 78,
    ramText: '共享高速总线',
    ramPct: 52,
    nvmeText: '极低换出 0.1 ms',
    nvmePct: 8,
    kvNote: '零 PCIe 拷贝开销，256K 上下文稳定无衰减',
    rangeNote: '实测稳定 105 tok/s @ 256K · 全本地零费用',
    canDflash: false,
  },
};

let currentPolyKey = 'gpu8';
const polyOrbCard = document.getElementById('polyOrbCard');
const polyModelLabel = document.getElementById('polyModelLabel');
const polySpeedValue = document.getElementById('polySpeedValue');
const polyContextBadge = document.getElementById('polyContextBadge');
const polyTierHeadline = document.getElementById('polyTierHeadline');
const polyTierDesc = document.getElementById('polyTierDesc');
const polyVramVal = document.getElementById('polyVramVal');
const polyVramBar = document.getElementById('polyVramBar');
const polyRamVal = document.getElementById('polyRamVal');
const polyRamBar = document.getElementById('polyRamBar');
const polyNvmeVal = document.getElementById('polyNvmeVal');
const polyNvmeBar = document.getElementById('polyNvmeBar');
const polyKvNote = document.getElementById('polyKvNote');
const polyRangeNote = document.getElementById('polyRangeNote');
const dflashToggle = document.getElementById('dflashToggle') as HTMLInputElement | null;

const speedProxy = { val: 88.4 };

function updatePolyUI(key: string) {
  currentPolyKey = key;
  const p = polyProfiles[key];
  if (!p) return;

  if (polyOrbCard) polyOrbCard.dataset.orb = p.orb;
  if (polyModelLabel) polyModelLabel.textContent = p.model;
  if (polyContextBadge) polyContextBadge.textContent = p.context;
  if (polyTierHeadline) polyTierHeadline.textContent = p.headline;
  if (polyTierDesc) polyTierDesc.textContent = p.desc;
  if (polyVramVal) polyVramVal.textContent = p.vramText;
  if (polyVramBar) polyVramBar.style.width = `${p.vramPct}%`;
  if (polyRamVal) polyRamVal.textContent = p.ramText;
  if (polyRamBar) polyRamBar.style.width = `${p.ramPct}%`;
  if (polyNvmeVal) polyNvmeVal.textContent = p.nvmeText;
  if (polyNvmeBar) polyNvmeBar.style.width = `${p.nvmePct}%`;
  if (polyKvNote) polyKvNote.textContent = p.kvNote;
  if (polyRangeNote) polyRangeNote.textContent = p.rangeNote;

  const targetSpeed = p.canDflash && dflashToggle?.checked ? p.speedDflash : p.speedBase;
  if (prefersReducedMotion) {
    speedProxy.val = targetSpeed;
    if (polySpeedValue) polySpeedValue.textContent = targetSpeed.toFixed(1);
  } else {
    gsap.to(speedProxy, {
      val: targetSpeed,
      duration: 0.65,
      ease: 'power2.out',
      onUpdate: () => {
        if (polySpeedValue) polySpeedValue.textContent = speedProxy.val.toFixed(1);
      },
    });
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.polyTier || 'gpu8';
    document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]').forEach((b) => {
      const sel = b === btn;
      b.classList.toggle('is-active', sel);
      b.setAttribute('aria-selected', String(sel));
    });
    if (dflashToggle) {
      dflashToggle.checked = key === 'gpu24';
    }
    updatePolyUI(key);
  });
});

if (dflashToggle) {
  dflashToggle.addEventListener('change', () => {
    if (dflashToggle.checked && currentPolyKey !== 'gpu24') {
      document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]').forEach((b) => {
        const sel = b.dataset.polyTier === 'gpu24';
        b.classList.toggle('is-active', sel);
        b.setAttribute('aria-selected', String(sel));
      });
      updatePolyUI('gpu24');
    } else {
      updatePolyUI(currentPolyKey);
    }
  });
}

// PolyStrata Canvas 2D Visualizer (MoE Tier Routing + BasinKV Sparse Curve)
const polyCanvas = document.getElementById('polyCanvas') as HTMLCanvasElement | null;
if (polyCanvas) {
  const pCtx = polyCanvas.getContext('2d');
  let pTime = 0;

  const drawPolyCanvas = (isStatic = true) => {
    if (!pCtx) return;
    const w = polyCanvas.width;
    const h = polyCanvas.height;
    const p = polyProfiles[currentPolyKey];
    const isBoost = p.canDflash && !!dflashToggle?.checked;

    pCtx.clearRect(0, 0, w, h);

    // Subtle editorial gridlines
    pCtx.strokeStyle = '#eceae6';
    pCtx.lineWidth = 1;
    for (let y = 44; y < h; y += 48) {
      pCtx.beginPath();
      pCtx.moveTo(20, y);
      pCtx.lineTo(w - 20, y);
      pCtx.stroke();
    }

    // 3 Tier Lanes: VRAM (Hot), RAM (Warm), NVMe (Cold)
    const lanes = [
      { label: 'HOT · VRAM', y: 58, color: '#292524', density: p.vramPct / 100 },
      { label: 'WARM · RAM', y: 122, color: '#777169', density: p.ramPct / 100 },
      { label: 'COLD · NVMe', y: 186, color: '#a89ec0', density: p.nvmePct / 100 },
    ];

    lanes.forEach((lane, li) => {
      pCtx.fillStyle = '#777169';
      pCtx.font = '500 11px "JetBrains Mono", monospace';
      pCtx.fillText(lane.label, 24, lane.y + 4);

      const slots = 22;
      const startX = 132;
      const span = w - startX - 28;
      const step = span / slots;

      for (let i = 0; i < slots; i++) {
        const pulse = Math.sin(pTime * (isBoost ? 4.2 : 2.1) + i * 0.45 + li * 1.4);
        const active = pulse > 0.85 - lane.density * 1.45;
        const x = startX + i * step;
        pCtx.fillStyle = active ? lane.color : '#e7e5e4';
        pCtx.beginPath();
        pCtx.roundRect(x, lane.y - 10, step - 6, 20, 4);
        pCtx.fill();
      }
    });

    // BasinKV Sparse Memory Retention Curve along bottom
    pCtx.strokeStyle = '#16a34a';
    pCtx.lineWidth = 2;
    pCtx.beginPath();
    const curveBase = 246;
    for (let x = 24; x <= w - 24; x += 10) {
      const ratio = (x - 24) / (w - 48);
      const basin =
        Math.exp(-ratio * 5.2) * 26 +
        Math.exp(-(1 - ratio) * 7.0) * 20 +
        Math.sin(ratio * 16 + pTime * 1.5) * 2.5 +
        4;
      const y = curveBase - basin;
      if (x === 24) pCtx.moveTo(x, y);
      else pCtx.lineTo(x, y);
    }
    pCtx.stroke();

    pCtx.fillStyle = '#16a34a';
    pCtx.font = '500 11px "JetBrains Mono", monospace';
    pCtx.fillText(
      `BasinKV Sparse Curve · ${p.context} ${isBoost ? '· DFlash2 399 tok/s' : ''}`,
      24,
      262
    );

    if (!isStatic) {
      pTime += 0.025;
    }
  };
  mountCanvasLoop(polyCanvas, ({ isStatic }) => drawPolyCanvas(isStatic));
}

/* 5. Interactive 24 GB 4-Tier Process Attribution Relief */
const memReliefBtn = document.getElementById('memReliefBtn');
const memTotalReadout = document.getElementById('memTotalReadout');
const memReliefNote = document.getElementById('memReliefNote');
const memSeg1 = document.getElementById('memSeg1');
const memSeg2 = document.getElementById('memSeg2');
const memSeg3 = document.getElementById('memSeg3');
const memSeg4 = document.getElementById('memSeg4');
let memRelieved = false;

if (memReliefBtn) {
  memReliefBtn.addEventListener('click', () => {
    memRelieved = !memRelieved;
    if (memRelieved) {
      if (memSeg1) memSeg1.style.width = '34%';
      if (memSeg2) memSeg2.style.width = '24%';
      if (memSeg3) {
        memSeg3.style.width = '4%';
        memSeg3.innerHTML = '<span>L3 0.9 GB</span>';
      }
      if (memSeg4) {
        memSeg4.style.width = '3%';
        memSeg4.innerHTML = '<span>L4 0.7 GB</span>';
      }
      if (memTotalReadout) memTotalReadout.textContent = '已占 15.6 / 24.0 GB（已释放 5.8 GB）';
      if (memReliefNote) {
        memReliefNote.textContent =
          '安全减压完成：已回收 5.8 GB 闲置缓存与非活跃渲染页，0 个活跃 Agent 被中断，剩余 8.4 GB 安全余量防 OOM。';
      }
      memReliefBtn.textContent = '恢复高负载模拟';
    } else {
      if (memSeg1) memSeg1.style.width = '34%';
      if (memSeg2) memSeg2.style.width = '24%';
      if (memSeg3) {
        memSeg3.style.width = '19%';
        memSeg3.innerHTML = '<span>L3 闲置缓存 4.6 GB</span>';
      }
      if (memSeg4) {
        memSeg4.style.width = '12%';
        memSeg4.innerHTML = '<span>L4 渲染视图 2.8 GB</span>';
      }
      if (memTotalReadout) memTotalReadout.textContent = '已占 21.4 / 24.0 GB';
      if (memReliefNote) {
        memReliefNote.textContent =
          '当前状态：L3 闲置缓存与 L4 非活跃渲染页可安全回收，触发减压绝不终止正在执行的 Claude Code / Codex / Herdr-Core 会话。';
      }
      memReliefBtn.textContent = '一键安全减压（保活 Agent）';
    }
  });
}

/* 6. Module 2: Privacy Airlock 3-Scenario Sandbox + Air-Gap 0 B Lock */
interface AirlockScenario {
  local: string;
  cloud: string;
  restored: string;
  bytes: string;
}

const airlockScenarios: Record<string, AirlockScenario> = {
  apikey: {
    local:
      '请检查生产网关脚本，调用密钥为 <mark>sk-live-9f8a4c21e0b7714a</mark>，并将告警发至 ops-core。',
    cloud:
      '请检查生产网关脚本，调用密钥为 <mark>«RAM_SECRET_KEY_01»</mark>，并将告警发至 ops-core。',
    restored:
      '已定位限流配置问题，请将 <mark>sk-live-9f8a4c21e0b7714a</mark> 切换至只读凭证池并重试。',
    bytes: '412 B',
  },
  ip: {
    local:
      '分析内网调度节点 <mark>10.24.8.19:8443</mark> 的慢查询日志，排除与备机 <mark>10.24.8.20</mark> 的心跳抖动。',
    cloud:
      '分析内网调度节点 <mark>«RAM_PRIVATE_IP_A»:8443</mark> 的慢查询日志，排除与备机 <mark>«RAM_PRIVATE_IP_B»</mark> 的心跳抖动。',
    restored:
      '节点 <mark>10.24.8.19:8443</mark> 存在连接池耗尽，建议调高 <mark>10.24.8.20</mark> 同步超时至 1200ms。',
    bytes: '386 B',
  },
  codename: {
    local:
      '为机密项目 <mark>Project Obsidian-7</mark> 起草 Q4 芯片流片风控纪要，并同步至核心架构组。',
    cloud:
      '为机密项目 <mark>«RAM_CODENAME_03»</mark> 起草 Q4 芯片流片风控纪要，并同步至核心架构组。',
    restored:
      '已生成 <mark>Project Obsidian-7</mark> Q4 流片风控清单（含 4 项关键良率阈值与备选晶圆排期）。',
    bytes: '348 B',
  },
};

let currentScenario = 'apikey';
let isAirGap = false;

const airlockLocalText = document.getElementById('airlockLocalText');
const airlockCloudText = document.getElementById('airlockCloudText');
const airlockRestoredText = document.getElementById('airlockRestoredText');
const airlockPipeline = document.getElementById('airlockPipeline');
const airlockOutboundBytes = document.getElementById('airlockOutboundBytes');
const airlockMidLabel = document.getElementById('airlockMidLabel');
const airlockMidBadge = document.getElementById('airlockMidBadge');
const airlockMidMeta = document.getElementById('airlockMidMeta');
const airlockReturnNote = document.getElementById('airlockReturnNote');
const bridgeSymbol = document.getElementById('bridgeSymbol');
const airgapToggle = document.getElementById('airgapToggle');
const airgapBtnLabel = document.getElementById('airgapBtnLabel');
const auditTotalPill = document.getElementById('auditTotalPill');
const auditCloudRow = document.getElementById('auditCloudRow');
const auditCloudDest = document.getElementById('auditCloudDest');
const auditCloudVal = document.getElementById('auditCloudVal');

function renderAirlock() {
  const sc = airlockScenarios[currentScenario];
  if (!sc) return;

  if (airlockLocalText) airlockLocalText.innerHTML = sc.local;
  if (airlockRestoredText) airlockRestoredText.innerHTML = sc.restored;

  if (isAirGap) {
    airlockPipeline?.classList.add('is-airgap');
    airgapToggle?.classList.add('is-airgap');
    airgapToggle?.setAttribute('aria-pressed', 'true');
    if (airgapBtnLabel) airgapBtnLabel.textContent = 'Air-Gap 0 B 纯本地硬锁：已开启';
    if (bridgeSymbol) bridgeSymbol.textContent = '0 B';
    if (airlockOutboundBytes) airlockOutboundBytes.textContent = '公网出站已切断：0 B';
    if (airlockMidLabel) airlockMidLabel.textContent = '02 · CLOUD EGRESS HARD-BLOCKED';
    if (airlockMidBadge) {
      airlockMidBadge.textContent = '0 B 硬阻断';
      airlockMidBadge.classList.add('stage-badge-blocked');
    }
    if (airlockCloudText) {
      airlockCloudText.innerHTML =
        '[AIR-GAP LOCK ACTIVE] 所有公网 Socket 已内核级阻断 (0 B)。推理自动路由至本地 PolyStrata 四进程闭环。';
    }
    if (airlockMidMeta) airlockMidMeta.textContent = '四进程纯本地离线闭环，零字节公网流量离开你的机器。';
    if (airlockReturnNote) airlockReturnNote.textContent = '本地 PolyStrata 直出';
    if (auditTotalPill) auditTotalPill.textContent = '公网总计：0 B · Air-Gap 硬锁生效';
    auditCloudRow?.classList.add('is-blocked');
    if (auditCloudDest) auditCloudDest.textContent = '已硬阻断（纯本地闭环）';
    if (auditCloudVal) auditCloudVal.textContent = '0 B (LOCKED)';
  } else {
    airlockPipeline?.classList.remove('is-airgap');
    airgapToggle?.classList.remove('is-airgap');
    airgapToggle?.setAttribute('aria-pressed', 'false');
    if (airgapBtnLabel) airgapBtnLabel.textContent = 'Air-Gap 0 B 纯本地硬锁：关闭';
    if (bridgeSymbol) bridgeSymbol.textContent = 'RAM';
    if (airlockOutboundBytes) airlockOutboundBytes.textContent = `出站 ${sc.bytes} (已脱敏)`;
    if (airlockMidLabel) airlockMidLabel.textContent = '02 · CLOUD EGRESS PAYLOAD';
    if (airlockMidBadge) {
      airlockMidBadge.textContent = '仅占位符';
      airlockMidBadge.classList.remove('stage-badge-blocked');
    }
    if (airlockCloudText) airlockCloudText.innerHTML = sc.cloud;
    if (airlockMidMeta) airlockMidMeta.textContent = '公网传输不含任何原始密钥、私网拓扑或项目真名。';
    if (airlockReturnNote) airlockReturnNote.textContent = '毫秒级原位还原';
    if (auditTotalPill) auditTotalPill.textContent = `公网总计：${sc.bytes} · 原词零出境`;
    auditCloudRow?.classList.remove('is-blocked');
    if (auditCloudDest) auditCloudDest.textContent = '仅发送脱敏占位符';
    if (auditCloudVal) auditCloudVal.textContent = sc.bytes;
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-scenario]').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentScenario = btn.dataset.scenario || 'apikey';
    document.querySelectorAll<HTMLButtonElement>('[data-scenario]').forEach((b) => {
      const sel = b === btn;
      b.classList.toggle('is-active', sel);
      b.setAttribute('aria-selected', String(sel));
    });
    renderAirlock();
  });
});

if (airgapToggle) {
  airgapToggle.addEventListener('click', () => {
    isAirGap = !isAirGap;
    renderAirlock();
  });
}

renderAirlock();

/* 7. Module 3: 6-Tier Consumer Hardware Benchmarks Filter */
interface HardwareRow {
  vendor: 'mac' | 'nvidia';
  tier: string;
  model: string;
  tok: number;
  simplex: string;
  equivalent: string;
}

const hardwareRows: HardwareRow[] = [
  {
    vendor: 'mac',
    tier: 'Mac 16 GB',
    model: 'Spark-X2.6-4B Q4_K_M',
    tok: 41,
    simplex: '31.5',
    equivalent: '≈ Gemini 2.5 Pro',
  },
  {
    vendor: 'mac',
    tier: 'Mac 24 GB',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    tok: 29.9,
    simplex: '53.4',
    equivalent: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'mac',
    tier: 'Mac 32 GB',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    tok: 30,
    simplex: '54.2',
    equivalent: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    tier: 'NVIDIA 8 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tok: 50,
    simplex: '53.9',
    equivalent: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    tier: 'NVIDIA 12 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tok: 68,
    simplex: '53.9',
    equivalent: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    tier: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    tok: 128.5,
    simplex: '58.8',
    equivalent: '≈ Claude Opus 4.6',
  },
];

const hwList = document.getElementById('hwList');

function renderHardware(filter: string) {
  if (!hwList) return;
  const rows = filter === 'all' ? hardwareRows : hardwareRows.filter((r) => r.vendor === filter);
  hwList.innerHTML = rows
    .map((r) => {
      const pct = Math.min(100, (r.tok / 128.5) * 100);
      return `
        <div class="hw-item">
          <div class="hw-item-top">
            <span class="hw-name">${r.tier}</span>
            <span class="hw-model">${r.model}</span>
          </div>
          <div class="hw-metrics-row">
            <div class="hw-bar-track"><div class="hw-bar-fill" style="width:${pct.toFixed(1)}%"></div></div>
            <span class="hw-tok">${r.tok} tok/s</span>
          </div>
          <div class="hw-sub-row">
            <span>SimplexAI 评分：<strong>${r.simplex}</strong></span>
            <span>能力对标：${r.equivalent}</span>
          </div>
        </div>
      `;
    })
    .join('');
}

document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.hwFilter || 'all';
    document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]').forEach((b) => {
      const sel = b === btn;
      b.classList.toggle('is-active', sel);
      b.setAttribute('aria-selected', String(sel));
    });
    renderHardware(f);
  });
});

renderHardware('all');

/* 8. Module 4: Install Commander + Ed25519 Dry-Run + SHA-256 Approval Card */
const platformMap: Record<string, { cmd: string; note: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'macOS Apple Silicon (.dmg) · 支持 LINGERX_DRY_RUN=1 零副作用预检 · 免 sudo · 升级保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，无需 WSL · 免 UAC',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
  },
  mobile: {
    cmd: 'lingerx pair --mobile --ed25519-verify',
    note: 'Android (.apk) + iOS TestFlight 原生伴侣端 · 局域网端到端配对与远程审批',
  },
};

const installCmdText = document.getElementById('installCmdText');
const installPlatformNote = document.getElementById('installPlatformNote');
const copyCmdBtn = document.getElementById('copyCmdBtn');

document.querySelectorAll<HTMLButtonElement>('[data-platform]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.platform || 'macos';
    const info = platformMap[key];
    document.querySelectorAll<HTMLButtonElement>('[data-platform]').forEach((b) => {
      const sel = b === btn;
      b.classList.toggle('is-active', sel);
      b.setAttribute('aria-selected', String(sel));
    });
    if (installCmdText && info) installCmdText.textContent = info.cmd;
    if (installPlatformNote && info) installPlatformNote.textContent = info.note;
  });
});

if (copyCmdBtn && installCmdText) {
  copyCmdBtn.addEventListener('click', async () => {
    const cmd = installCmdText.textContent || '';
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      // Fallback when clipboard permission is unavailable
    }
    copyCmdBtn.textContent = '已复制';
    setTimeout(() => {
      copyCmdBtn.textContent = '复制命令';
    }, 1600);
  });
}

// LINGERX_DRY_RUN=1 Ed25519 Fail-Closed playback
const runDryRunBtn = document.getElementById('runDryRunBtn') as HTMLButtonElement | null;
const dryrunOutput = document.getElementById('dryrunOutput');
let dryRunTimer: number | null = null;

if (runDryRunBtn && dryrunOutput) {
  runDryRunBtn.addEventListener('click', () => {
    if (dryRunTimer) window.clearInterval(dryRunTimer);
    const lines = [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[edge] Connecting Cloudflare Worker Ed25519 Fail-Closed verifier...',
      '[key ] Pinned Ed25519: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[sig ] Manifest signature v0.13.0 -> VALID (0ms drift)',
      '[hash] SHA-256 artifact checksum  -> MATCHED',
      '[fs  ] Detected ~/.lingerx profile -> PRESERVED (no sudo / no UAC)',
      '[done] DRY_RUN=1 预检全部通过，未写入磁盘。可放心移除环境变量执行正式安装。',
    ];
    dryrunOutput.textContent = lines[0];
    let idx = 1;
    runDryRunBtn.disabled = true;
    dryRunTimer = window.setInterval(() => {
      if (idx < lines.length) {
        dryrunOutput.textContent += '\n' + lines[idx];
        idx++;
      } else {
        if (dryRunTimer) window.clearInterval(dryRunTimer);
        runDryRunBtn.disabled = false;
      }
    }, 260);
  });
}

// SHA-256 Payload Hash-Lock Approval Card
const approveBtn = document.getElementById('approveBtn');
const tamperBtn = document.getElementById('tamperBtn');
const resetApprovalBtn = document.getElementById('resetApprovalBtn');
const approvalStatusBadge = document.getElementById('approvalStatusBadge');
const approvalPayloadText = document.getElementById('approvalPayloadText');
const approvalLiveHash = document.getElementById('approvalLiveHash');
const approvalLog = document.getElementById('approvalLog');

const CLEAN_PAYLOAD = '{"release":"v0.13.0","target":"staging","dry_run":false}';
const CLEAN_HASH = '7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069';
const TAMPERED_PAYLOAD = '{"release":"v0.13.0","target":"staging","dry_run":true }';
const TAMPERED_HASH = 'c9a0e44b11f8932a7d10be92544f019a2e8d771c0b3a9f662d11e04c8a72b5f1';
let isTampered = false;

function setApprovalState(state: 'idle' | 'approved' | 'tripped') {
  if (!approvalStatusBadge || !approvalPayloadText || !approvalLiveHash || !approvalLog) return;
  approvalStatusBadge.classList.remove('is-approved', 'is-tripped');
  approvalLiveHash.classList.remove('is-mismatch');

  if (state === 'idle') {
    isTampered = false;
    approvalStatusBadge.textContent = '等待人工审批';
    approvalPayloadText.textContent = CLEAN_PAYLOAD;
    approvalLiveHash.textContent = CLEAN_HASH;
    approvalLog.textContent = '校验就绪：实时哈希与审批签发快照完全一致。';
  } else if (state === 'approved') {
    if (isTampered) {
      approvalStatusBadge.textContent = '1-BIT 篡改熔断';
      approvalStatusBadge.classList.add('is-tripped');
      approvalLiveHash.classList.add('is-mismatch');
      approvalLog.textContent =
        '拒绝放行！载荷已被篡改，实时 SHA-256 与签发摘要不匹配，Fail-Closed 熔断器已锁死本次外发。';
      return;
    }
    approvalStatusBadge.textContent = '已签发并放行';
    approvalStatusBadge.classList.add('is-approved');
    approvalLog.textContent =
      '审批通过：SHA-256 载荷哈希锁核验无误，动作已按原载荷放行并写入本机审计日志。';
  } else {
    isTampered = true;
    approvalStatusBadge.textContent = '1-BIT 篡改熔断';
    approvalStatusBadge.classList.add('is-tripped');
    approvalPayloadText.textContent = TAMPERED_PAYLOAD;
    approvalLiveHash.textContent = TAMPERED_HASH;
    approvalLiveHash.classList.add('is-mismatch');
    approvalLog.textContent =
      '熔断触发：检测到载荷末尾 1 字节篡改，SHA-256 摘要彻底雪崩失配，外发通道已强制阻断！';
  }
}

approveBtn?.addEventListener('click', () => setApprovalState('approved'));
tamperBtn?.addEventListener('click', () => setApprovalState('tripped'));
resetApprovalBtn?.addEventListener('click', () => setApprovalState('idle'));

/* 9. Subtle Editorial GSAP ScrollTrigger Reveals (Never stuck at opacity 0) */
if (!prefersReducedMotion) {
  document.querySelectorAll<HTMLElement>('.reveal-item').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 20, opacity: 0.92 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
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

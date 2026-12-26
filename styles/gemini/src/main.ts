import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   1. RAIL COLLAPSE / MOBILE DRAWER & ACTIVE SCROLL SPY
   ========================================================= */
function initShellRail(): void {
  const shell = document.getElementById('appShell');
  const railToggle = document.getElementById('railToggleBtn');
  const mobileOpen = document.getElementById('mobileRailOpen');
  const scrim = document.getElementById('railScrim');
  const railLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.rail-item[data-section]'));

  const isMobile = () => window.innerWidth <= 960;

  const closeMobile = () => {
    shell?.classList.remove('is-mobile-rail-open');
  };

  railToggle?.addEventListener('click', () => {
    if (isMobile()) {
      closeMobile();
    } else {
      const collapsed = shell?.classList.toggle('is-rail-collapsed');
      railToggle.setAttribute('aria-expanded', String(!collapsed));
    }
  });

  mobileOpen?.addEventListener('click', () => {
    if (isMobile()) {
      shell?.classList.add('is-mobile-rail-open');
    } else {
      shell?.classList.remove('is-rail-collapsed');
      railToggle?.setAttribute('aria-expanded', 'true');
    }
  });

  scrim?.addEventListener('click', closeMobile);

  railLinks.forEach((link) => {
    link.addEventListener('click', () => {
      railLinks.forEach((l) => l.classList.remove('is-active'));
      link.classList.add('is-active');
      if (isMobile()) closeMobile();
    });
  });

  // Update active rail item on scroll
  const sectionIds = ['hero', 'polystrata', 'memory-kernel', 'airlock', 'benchmarks', 'install'];
  sectionIds.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 45%',
      end: 'bottom 45%',
      onEnter: () => setActiveRail(id),
      onEnterBack: () => setActiveRail(id),
    });
  });

  function setActiveRail(id: string): void {
    railLinks.forEach((l) => {
      l.classList.toggle('is-active', l.dataset.section === id);
    });
  }
}

/* =========================================================
   2. HERO CANVAS: GEMINI RADIAL SKY-BLUE GLOW + TOKEN SPARKLES
   ========================================================= */
let pulseGlow = () => {};

function initHeroGlowCanvas(): void {
  const canvas = document.getElementById('heroGlowCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let targetX = 0.5;
  let targetY = 0.54;
  let currX = 0.5;
  let currY = 0.54;
  let ripple = 0;

  interface Spark {
    x: number;
    y: number;
    r: number;
    vx: number;
    vy: number;
    alpha: number;
    phase: number;
  }

  const sparks: Spark[] = Array.from({ length: 28 }, (_, i) => ({
    x: (i * 0.037 + 0.08) % 0.88 + 0.06,
    y: ((i * 0.19) % 0.72) + 0.14,
    r: 1.5 + (i % 3) * 1.1,
    vx: ((i % 2 === 0 ? 1 : -1) * (0.00008 + (i % 5) * 0.00002)),
    vy: -0.00006 - (i % 4) * 0.00002,
    alpha: 0.25 + (i % 4) * 0.12,
    phase: i * 0.6,
  }));

  function resize(): void {
    const rect = canvas!.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas!.width = Math.round(width * dpr);
    canvas!.height = Math.round(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  pulseGlow = () => {
    ripple = 1;
  };

  window.addEventListener('resize', resize);
  const heroEl = document.getElementById('hero');
  heroEl?.addEventListener('pointermove', (e) => {
    const rect = heroEl.getBoundingClientRect();
    targetX = Math.max(0.25, Math.min(0.75, (e.clientX - rect.left) / rect.width));
    targetY = Math.max(0.32, Math.min(0.72, (e.clientY - rect.top) / rect.height));
  });

  resize();

  function drawFrame(now: number): void {
    const t = now * 0.001;
    currX += (targetX - currX) * 0.04;
    currY += (targetY - currY) * 0.04;
    ripple *= 0.94;

    ctx!.clearRect(0, 0, width, height);

    // Primary Gemini radial sky-blue glow (#c2e2fd fading to #faf9f9)
    const cx = width * currX;
    const cy = height * currY;
    const rx = Math.max(width * 0.46, 320) * (1 + Math.sin(t * 0.8) * 0.03 + ripple * 0.12);
    const ry = Math.max(height * 0.34, 210) * (1 + Math.cos(t * 0.7) * 0.04 + ripple * 0.08);

    ctx!.save();
    ctx!.translate(cx, cy);
    ctx!.scale(1, ry / rx);
    const grad = ctx!.createRadialGradient(0, 0, rx * 0.05, 0, 0, rx);
    grad.addColorStop(0, `rgba(194, 226, 253, ${0.95})`);
    grad.addColorStop(0.38, `rgba(157, 210, 255, ${0.42 + ripple * 0.18})`);
    grad.addColorStop(0.72, 'rgba(246, 249, 252, 0.35)');
    grad.addColorStop(1, 'rgba(250, 249, 249, 0)');
    ctx!.fillStyle = grad;
    ctx!.beginPath();
    ctx!.arc(0, 0, rx, 0, Math.PI * 2);
    ctx!.fill();
    ctx!.restore();

    // Soft secondary drifting halo
    const hx = width * (0.5 + Math.sin(t * 0.35) * 0.14);
    const hy = height * (0.48 + Math.cos(t * 0.4) * 0.06);
    const hr = Math.min(width, height) * 0.36;
    const grad2 = ctx!.createRadialGradient(hx, hy, 10, hx, hy, hr);
    grad2.addColorStop(0, 'rgba(157, 210, 255, 0.28)');
    grad2.addColorStop(1, 'rgba(250, 249, 249, 0)');
    ctx!.fillStyle = grad2;
    ctx!.beginPath();
    ctx!.arc(hx, hy, hr, 0, Math.PI * 2);
    ctx!.fill();

    // Subtle luminous token motes
    for (const s of sparks) {
      if (!prefersReducedMotion) {
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < 0.04) s.x = 0.96;
        if (s.x > 0.96) s.x = 0.04;
        if (s.y < 0.08) s.y = 0.88;
      }
      const px = s.x * width;
      const py = s.y * height;
      const twinkle = 0.55 + 0.45 * Math.sin(t * 1.8 + s.phase);
      ctx!.fillStyle = `rgba(11, 87, 208, ${s.alpha * twinkle * 0.55})`;
      ctx!.beginPath();
      ctx!.arc(px, py, s.r, 0, Math.PI * 2);
      ctx!.fill();
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(drawFrame);
    }
  }

  if (prefersReducedMotion) {
    drawFrame(0);
  } else {
    requestAnimationFrame(drawFrame);
  }
}

/* =========================================================
   3. HERO INTERACTIVE PROMPT PILL & CAPABILITY PRESETS
   ========================================================= */
function initHeroPrompt(): void {
  const input = document.getElementById('heroPromptInput') as HTMLInputElement | null;
  const replyText = document.getElementById('promptReplyText');
  const modelBtn = document.getElementById('heroModelPicker');
  const modelLabel = document.getElementById('heroModelLabel');
  const cycleBtn = document.getElementById('promptCycleBtn');
  const runBtn = document.getElementById('heroRunBtn');
  const tiles = Array.from(document.querySelectorAll<HTMLButtonElement>('.template-tile[data-preset]'));

  const presets: Record<string, { prompt: string; reply: string; model: string; target: string }> = {
    poly: {
      prompt: '用 RTX 3060 12 GB 本地加载 Qwen3.8-Flash-Next 125B，并开启 0 B 离线气闸审计',
      reply: '热专家驻留 12 GB VRAM · 温专家协同 64 GB RAM · 实测 45.5 tok/s · 本机出站 0 B · 云端账单 ¥0.00',
      model: 'Auto · 125B 本地',
      target: '#polystrata',
    },
    basinkv: {
      prompt: '在 RTX 4090 D 24 GB 上以 BasinKV 256K 上下文 + DFlash2 投机解码分析整仓源码',
      reply: 'BasinKV 稀疏卸载就绪 · 131–191 tok/s @ 256K · DFlash2 峰值 399 tok/s · 全程零云端 Token 费',
      model: 'BasinKV · 256K',
      target: '#polystrata',
    },
    wiki: {
      prompt: '汇总本周邮件与会议纪要写入 ~/.lingerx/wiki/，并共享给 Claude Code 与 Codex',
      reply: 'Memory Wiki 纯文本图谱已更新 · LoCoMo 95.0% 检索精度 · 夜间 Dreaming 遵循无变更 0 Token 契约',
      model: 'Memory Wiki · 95%',
      target: '#memory-kernel',
    },
    airlock: {
      prompt: '脱敏生产 API Key 与内网 IP 10.24.8.19 后再调用模型，或切换四进程 0 B 硬锁',
      reply: 'Privacy Airlock 纯易失 RAM 拦截已激活 · 原词零落盘 · SSE 流式毫秒级还原 · 支持一键 0 B Air-Gap',
      model: 'Airlock · 易失 RAM',
      target: '#airlock',
    },
    herdr: {
      prompt: '热升级 LingerX v0.13.0 桌面壳并保持当前 Herdr-Core 分屏终端任务不断电',
      reply: 'L1 热升级保活就绪 · L2 断点续跑已挂载 · 24 GB 内存四级归因防 OOM（不杀活跃 Agent）',
      model: 'Herdr-Core · L1/L2',
      target: '#memory-kernel',
    },
  };

  const presetKeys = Object.keys(presets);
  let modelIdx = 0;
  const models = ['Auto · 125B 本地', 'BasinKV · 256K', 'Inkling 2 Mini · 8 GB', 'Air-Gap · 0 B 本地'];

  function applyPreset(key: string): void {
    const p = presets[key];
    if (!p) return;
    if (input) input.value = p.prompt;
    if (replyText) replyText.textContent = p.reply;
    if (modelLabel) modelLabel.textContent = p.model;
    tiles.forEach((t) => t.classList.toggle('is-selected', t.dataset.preset === key));
    pulseGlow();
  }

  tiles.forEach((tile) => {
    tile.addEventListener('click', () => {
      const key = tile.dataset.preset || 'poly';
      applyPreset(key);
    });
  });

  cycleBtn?.addEventListener('click', () => {
    const activeIdx = tiles.findIndex((t) => t.classList.contains('is-selected'));
    const nextKey = presetKeys[(activeIdx + 1) % presetKeys.length];
    applyPreset(nextKey);
  });

  modelBtn?.addEventListener('click', () => {
    modelIdx = (modelIdx + 1) % models.length;
    if (modelLabel) modelLabel.textContent = models[modelIdx];
    pulseGlow();
  });

  runBtn?.addEventListener('click', () => {
    const activeTile = tiles.find((t) => t.classList.contains('is-selected'));
    const key = activeTile?.dataset.preset || 'poly';
    const target = presets[key]?.target || '#polystrata';
    pulseGlow();
    document.querySelector(target)?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });
}

/* =========================================================
   4. SECTION 1: POLYSTRATA MoE + BASINKV LIVE CANVAS
   ========================================================= */
interface PolyTier {
  model: string;
  hardware: string;
  speedNum: number;
  speedDisplay: string;
  ctx: string;
  vramPct: number;
  vramLabel: string;
  note: string;
  hotRatio: number;
  warmRatio: number;
}

const POLY_TIERS: Record<string, PolyTier> = {
  tier8: {
    model: 'Qwen4-35B-A3B · BasinKV',
    hardware: '消费级 8 GB 显存 + 32 GB RAM',
    speedNum: 94,
    speedDisplay: '82–94 tok/s',
    ctx: '128K 稀疏卸载',
    vramPct: 62,
    vramLabel: 'BasinKV 稀疏保留 62% 热 KV',
    note: '消费级 8 GB 显卡即可流畅承载 128K 长上下文对话，不爆显存、不租云端 GPU。',
    hotRatio: 0.45,
    warmRatio: 0.35,
  },
  tier12: {
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    hardware: 'RTX 3060 12 GB + 64 GB RAM 协同',
    speedNum: 45.5,
    speedDisplay: '45.5 tok/s',
    ctx: '128K – 256K',
    vramPct: 74,
    vramLabel: '热/温专家协同命中率 74%',
    note: '消费级 12 GB 显存即可驾驭 125B Claude 级推理能力，热专家驻留 VRAM、温专家协同 RAM、冷专家零阻塞调入 NVMe。',
    hotRatio: 0.54,
    warmRatio: 0.32,
  },
  tier24: {
    model: 'Qwen4-35B-A3B + DFlash2 投机解码',
    hardware: 'RTX 4090 D 24 GB + 64 GB RAM',
    speedNum: 399,
    speedDisplay: '131–191 / 峰值 399 tok/s',
    ctx: '256K 满载长上下文',
    vramPct: 88,
    vramLabel: 'BasinKV 256K + DFlash2 加速',
    note: '24 GB 显存常规 131–191 tok/s @ 256K，开启 DFlash2 投机解码后瞬间飙升至 399 tok/s。',
    hotRatio: 0.78,
    warmRatio: 0.16,
  },
  tierM5: {
    model: 'Apple M5 Ultra 统一内存架构',
    hardware: 'Apple Silicon 统一高带宽内存',
    speedNum: 105,
    speedDisplay: '105 tok/s @ 256K',
    ctx: '256K 稳定长程窗口',
    vramPct: 82,
    vramLabel: '统一内存零拷贝直通 82%',
    note: 'Apple M5 Ultra 全本地稳定维持 105 tok/s @ 256K，静音低功耗全天候驱动个人 AI 团队。',
    hotRatio: 0.68,
    warmRatio: 0.24,
  },
};

function initPolyStrata(): void {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#polyTabs .tab-pill'));
  const modelChip = document.getElementById('polyModelChip');
  const hwSub = document.getElementById('polyHardwareSub');
  const speedVal = document.getElementById('polySpeedVal');
  const rateHeadline = document.getElementById('polyRateHeadline');
  const rateNote = document.getElementById('polyRateNote');
  const ctxVal = document.getElementById('polyCtxVal');
  const vramFill = document.getElementById('polyVramFill');
  const vramLabel = document.getElementById('polyVramLabel');
  const canvas = document.getElementById('polyCanvas') as HTMLCanvasElement | null;

  let activeTier = POLY_TIERS.tier12;
  const speedProxy = { val: activeTier.speedNum };

  function selectTier(key: string): void {
    const tier = POLY_TIERS[key];
    if (!tier) return;
    activeTier = tier;
    tabs.forEach((btn) => {
      const on = btn.dataset.tier === key;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
    });

    if (modelChip) modelChip.textContent = tier.model;
    if (hwSub) hwSub.textContent = tier.hardware;
    if (rateHeadline) rateHeadline.textContent = tier.speedDisplay;
    if (rateNote) rateNote.textContent = tier.note;
    if (ctxVal) ctxVal.textContent = tier.ctx;
    if (vramFill) vramFill.style.width = `${tier.vramPct}%`;
    if (vramLabel) vramLabel.textContent = tier.vramLabel;

    if (prefersReducedMotion) {
      speedProxy.val = tier.speedNum;
      if (speedVal) speedVal.textContent = Number.isInteger(tier.speedNum) ? String(tier.speedNum) : tier.speedNum.toFixed(1);
    } else {
      gsap.to(speedProxy, {
        val: tier.speedNum,
        duration: 0.65,
        ease: 'power2.out',
        onUpdate: () => {
          if (!speedVal) return;
          const v = speedProxy.val;
          speedVal.textContent = tier.speedNum % 1 !== 0 ? v.toFixed(1) : Math.round(v).toString();
        },
      });
    }
  }

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => selectTier(btn.dataset.tier || 'tier12'));
  });

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize(): void {
    const rect = canvas!.getBoundingClientRect();
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas!.width = Math.round(w * dpr);
    canvas!.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  interface TokenPulse {
    lane: number;
    t: number;
    speed: number;
  }

  const pulses: TokenPulse[] = Array.from({ length: 18 }, (_, i) => ({
    lane: i % 3,
    t: (i * 0.13) % 1,
    speed: 0.004 + (i % 4) * 0.0014,
  }));

  function render(now: number): void {
    const time = now * 0.001;
    ctx!.clearRect(0, 0, w, h);

    // Three PolyStrata bands (Hot VRAM / Warm RAM / Cold NVMe)
    const padX = 20;
    const bandW = w - padX * 2;
    const layers = [
      { label: 'HOT · GPU VRAM', y: 26, h: 52, color: '#0b57d0', bg: 'rgba(11, 87, 208, 0.08)', ratio: activeTier.hotRatio },
      { label: 'WARM · SYSTEM RAM', y: 92, h: 52, color: '#58a8f8', bg: 'rgba(157, 210, 255, 0.24)', ratio: activeTier.warmRatio },
      { label: 'COLD · NVMe STREAM', y: 158, h: 48, color: '#8f98a3', bg: 'rgba(242, 240, 240, 0.95)', ratio: Math.max(0.06, 1 - activeTier.hotRatio - activeTier.warmRatio) },
    ];

    layers.forEach((layer, idx) => {
      // Rounded container
      roundRect(ctx!, padX, layer.y, bandW, layer.h, 18);
      ctx!.fillStyle = layer.bg;
      ctx!.fill();

      // Label
      ctx!.fillStyle = '#444746';
      ctx!.font = '500 11px Inter, sans-serif';
      ctx!.fillText(layer.label, padX + 14, layer.y + 20);

      // Expert cells
      const cellCount = 10;
      const startX = padX + 14;
      const availW = bandW - 28;
      const gap = 6;
      const cellW = (availW - gap * (cellCount - 1)) / cellCount;
      const activeCells = Math.max(1, Math.round(layer.ratio * cellCount));

      for (let c = 0; c < cellCount; c++) {
        const cx = startX + c * (cellW + gap);
        const cy = layer.y + 28;
        const isLit = c < activeCells;
        const pulse = isLit ? 0.72 + 0.28 * Math.sin(time * 3.2 + c * 0.7 + idx) : 0.2;
        roundRect(ctx!, cx, cy, cellW, 14, 7);
        ctx!.fillStyle = isLit
          ? idx === 0
            ? `rgba(11, 87, 208, ${pulse})`
            : idx === 1
            ? `rgba(110, 184, 252, ${pulse})`
            : `rgba(114, 118, 118, ${pulse * 0.85})`
          : 'rgba(255, 255, 255, 0.75)';
        ctx!.fill();
      }
    });

    // Moving token routing pulses
    const speedFactor = Math.min(2.2, Math.max(0.65, activeTier.speedNum / 90));
    for (const p of pulses) {
      if (!prefersReducedMotion) {
        p.t = (p.t + p.speed * speedFactor) % 1;
      }
      const layer = layers[p.lane];
      const px = padX + 18 + p.t * (bandW - 36);
      const py = layer.y + 35;
      ctx!.fillStyle = p.lane === 0 ? '#9dd2ff' : p.lane === 1 ? '#0b57d0' : '#444746';
      ctx!.beginPath();
      ctx!.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx!.fill();
    }

    // Bottom BasinKV Sparse Attention Curve
    const curveY = 258;
    ctx!.fillStyle = '#737373';
    ctx!.font = '500 11px Inter, sans-serif';
    ctx!.fillText('BasinKV 稀疏上下文显存曲线 (128K–256K 零阻塞卸载)', padX + 4, 224);

    ctx!.beginPath();
    ctx!.moveTo(padX + 4, curveY);
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = padX + 4 + u * (bandW - 8);
      // Basin U-shape: strong sink tokens at start & recent tokens at end, compressed middle
      const sink = Math.exp(-u * 9) * 24;
      const recent = Math.exp(-(1 - u) * 7) * 28;
      const wave = Math.sin(u * 14 - time * 2.2) * 3 * (activeTier.vramPct / 100);
      const y = curveY - (sink + recent + 6 + wave);
      ctx!.lineTo(x, y);
    }
    ctx!.lineTo(padX + bandW - 4, curveY + 12);
    ctx!.lineTo(padX + 4, curveY + 12);
    ctx!.closePath();
    const areaGrad = ctx!.createLinearGradient(0, curveY - 34, 0, curveY + 12);
    areaGrad.addColorStop(0, 'rgba(157, 210, 255, 0.72)');
    areaGrad.addColorStop(1, 'rgba(194, 226, 253, 0.08)');
    ctx!.fillStyle = areaGrad;
    ctx!.fill();

    // Stroke curve
    ctx!.beginPath();
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = padX + 4 + u * (bandW - 8);
      const sink = Math.exp(-u * 9) * 24;
      const recent = Math.exp(-(1 - u) * 7) * 28;
      const wave = Math.sin(u * 14 - time * 2.2) * 3 * (activeTier.vramPct / 100);
      const y = curveY - (sink + recent + 6 + wave);
      if (i === 0) ctx!.moveTo(x, y);
      else ctx!.lineTo(x, y);
    }
    ctx!.strokeStyle = '#0b57d0';
    ctx!.lineWidth = 2;
    ctx!.stroke();

    if (!prefersReducedMotion) {
      requestAnimationFrame(render);
    }
  }

  if (prefersReducedMotion) {
    render(0);
  } else {
    requestAnimationFrame(render);
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/* =========================================================
   5. SECTION 2: 24 GB 4-TIER RAM RELIEF DEMO
   ========================================================= */
function initRamRelief(): void {
  const btn = document.getElementById('ramRelieveBtn');
  const note = document.getElementById('ramStatusNote');
  const fills = Array.from(document.querySelectorAll<HTMLElement>('#ramBars .ram-fill'));
  const labels = Array.from(document.querySelectorAll<HTMLElement>('#ramBars strong'));
  let relieved = false;

  btn?.addEventListener('click', () => {
    relieved = !relieved;
    fills.forEach((f) => {
      const target = relieved ? f.dataset.relieved : f.dataset.base;
      if (target) f.style.width = `${target}%`;
    });
    labels.forEach((l) => {
      const next = relieved ? l.dataset.relievedText || l.dataset.ramText : l.dataset.ramText;
      if (next) l.textContent = next;
    });
    if (btn) {
      btn.textContent = relieved ? '恢复满载对比' : '一键安全减压（不杀活跃 Agent）';
    }
    if (note) {
      note.textContent = relieved
        ? '安全减压完成：释放 4.5 GB 温冷缓存 → 总占用降至 18.1 / 24.0 GB，活跃 Agent 0 中断'
        : '当前总占用 22.6 / 24.0 GB · 点击减压仅释放 L3/L4，活跃任务 0 中断';
    }
  });
}

/* =========================================================
   6. SECTION 3: PRIVACY AIRLOCK + AIR-GAP 0 B LOCK
   ========================================================= */
interface AirlockScenario {
  rawHtml: string;
  maskedHtml: string;
  restoredHtml: string;
  normalBytes: string;
}

const AIRLOCK_SCENARIOS: Record<string, AirlockScenario> = {
  apikey: {
    rawHtml:
      '帮我检查部署脚本并轮换生产密钥 <span class="tok-secret">sk-live-9f8a7c6d5e4b3a21</span>，不要提交到公开仓库。',
    maskedHtml:
      '帮我检查部署脚本并轮换生产密钥 <span class="tok-mask">[AIRLOCK_SECRET_KEY_01]</span>，不要提交到公开仓库。',
    restoredHtml:
      '已定位第 42 行硬编码密钥 <span class="tok-restored">sk-live-9f8a7c6d5e4b3a21</span>，已通过 Fill-Not-Reveal 迁移至本机凭据金库。',
    normalBytes: '1.4 KB（仅脱敏占位符）',
  },
  ip: {
    rawHtml:
      '排查内网核心数据库节点 <span class="tok-secret">10.24.8.19</span> 的连接池超时日志并生成修复补丁。',
    maskedHtml:
      '排查内网核心数据库节点 <span class="tok-mask">[AIRLOCK_LAN_IP_01]</span> 的连接池超时日志并生成修复补丁。',
    restoredHtml:
      '已针对内网节点 <span class="tok-restored">10.24.8.19</span> 生成最小连接池超时修复 Diff，原 IP 从未离开本机内存。',
    normalBytes: '1.1 KB（仅脱敏占位符）',
  },
  codename: {
    rawHtml:
      '起草机密项目 <span class="tok-secret">Project-Helios-Q4</span> 的收购尽调摘要，同步进本地 Memory Wiki。',
    maskedHtml:
      '起草机密项目 <span class="tok-mask">[AIRLOCK_CODENAME_01]</span> 的收购尽调摘要，同步进本地 Memory Wiki。',
    restoredHtml:
      '已完成 <span class="tok-restored">Project-Helios-Q4</span> 尽调要点并归档至 ~/.lingerx/wiki/，全程 0 落盘泄露。',
    normalBytes: '1.6 KB（仅脱敏占位符）',
  },
};

function initAirlock(): void {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#airlockScenarioTabs .tab-pill'));
  const toggleBtn = document.getElementById('airgapToggleBtn');
  const toggleLabel = document.getElementById('airgapBtnLabel');
  const card = document.getElementById('airlockCard');
  const modeBadge = document.getElementById('airlockModeBadge');
  const outboundVal = document.getElementById('airlockOutboundVal');
  const cloudLabel = document.getElementById('airlockCloudLabel');
  const rawEl = document.getElementById('airlockRawText');
  const maskedEl = document.getElementById('airlockMaskedText');
  const restoredEl = document.getElementById('airlockRestoredText');
  const pipeTag1 = document.getElementById('pipeTag1');
  const pipeTag2 = document.getElementById('pipeTag2');
  const railStatus = document.getElementById('railAirgapStatus');
  const auditBytes = Array.from(document.querySelectorAll<HTMLElement>('#auditGrid .audit-bytes'));

  let currentKey = 'apikey';
  let airgapLocked = false;

  function renderAirlock(): void {
    const s = AIRLOCK_SCENARIOS[currentKey];
    if (!s) return;
    if (rawEl) rawEl.innerHTML = s.rawHtml;
    if (restoredEl) restoredEl.innerHTML = s.restoredHtml;

    card?.classList.toggle('is-airgap', airgapLocked);
    toggleBtn?.classList.toggle('is-locked', airgapLocked);
    toggleBtn?.setAttribute('aria-pressed', String(airgapLocked));

    if (airgapLocked) {
      if (toggleLabel) toggleLabel.textContent = '已硬锁 Air-Gap 0 B（点击解除）';
      if (modeBadge) modeBadge.textContent = 'Air-Gap 四进程纯本地硬锁 · 出站 0 B';
      if (outboundVal) outboundVal.textContent = '0 B（公网出站已硬阻断）';
      if (cloudLabel) cloudLabel.textContent = '2. 公网出站通道（已硬断开 · 路由转本机 PolyStrata）';
      if (maskedEl) {
        maskedEl.innerHTML =
          '<strong>[AIR-GAP 0 B 硬锁生效]</strong> 所有外部 DNS 与 HTTPS 出站连接已彻底断开，当前任务 100% 由本机 PolyStrata + Memory Wiki 闭环执行。';
      }
      if (pipeTag1) pipeTag1.textContent = '公网已熔断';
      if (pipeTag2) pipeTag2.textContent = '本机直出';
      if (railStatus) railStatus.textContent = 'Air-Gap 硬锁 · 出站 0 B';
    } else {
      if (toggleLabel) toggleLabel.textContent = '开启 Air-Gap 0 B 纯本地硬锁';
      if (modeBadge) modeBadge.textContent = '易失 RAM 双向脱敏中 · 0 落盘';
      if (outboundVal) outboundVal.textContent = s.normalBytes;
      if (cloudLabel) cloudLabel.textContent = '2. 经气闸脱敏外发载荷（原词永不离机）';
      if (maskedEl) maskedEl.innerHTML = s.maskedHtml;
      if (pipeTag1) pipeTag1.textContent = 'RAM 实时替换';
      if (pipeTag2) pipeTag2.textContent = 'SSE 原位还原';
      if (railStatus) railStatus.textContent = '易失 RAM 气闸就绪 · 0 落盘';
    }

    auditBytes.forEach((el) => {
      el.textContent = airgapLocked ? el.dataset.locked || '0 B · 硬阻断' : el.dataset.normal || '0 B';
    });
  }

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentKey = btn.dataset.scenario || 'apikey';
      tabs.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      renderAirlock();
    });
  });

  toggleBtn?.addEventListener('click', () => {
    airgapLocked = !airgapLocked;
    renderAirlock();
  });

  renderAirlock();
}

/* =========================================================
   7. SECTION 4: 6-TIER REAL CONSUMER HARDWARE BENCHMARKS
   ========================================================= */
interface HardwareRow {
  vendor: 'mac' | 'nvidia';
  tier: string;
  model: string;
  speed: number;
  speedLabel: string;
  score: string;
  equiv: string;
}

const HARDWARE_ROWS: HardwareRow[] = [
  {
    vendor: 'mac',
    tier: 'Mac 16 GB',
    model: 'Spark-X2.6-4B Q4_K_M',
    speed: 41,
    speedLabel: '41 tok/s',
    score: 'SimplexAI 31.5',
    equiv: '≈ Gemini 2.5 Pro',
  },
  {
    vendor: 'mac',
    tier: 'Mac 24 GB',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    speed: 29.9,
    speedLabel: '29.9 tok/s',
    score: 'SimplexAI 53.4',
    equiv: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'mac',
    tier: 'Mac 32 GB',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    speed: 30,
    speedLabel: '30 tok/s',
    score: 'SimplexAI 54.2',
    equiv: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    tier: 'NVIDIA 8 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    speed: 50,
    speedLabel: '50 tok/s',
    score: 'SimplexAI 53.9',
    equiv: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    tier: 'NVIDIA 12 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    speed: 68,
    speedLabel: '68 tok/s',
    score: 'SimplexAI 53.9',
    equiv: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    tier: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    speed: 128.5,
    speedLabel: '128.5 tok/s',
    score: 'SimplexAI 58.8',
    equiv: '≈ Claude Opus 4.6',
  },
];

function initBenchmarks(): void {
  const listEl = document.getElementById('hwList');
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('#benchFilterTabs .tab-pill'));

  function renderList(filter: string): void {
    if (!listEl) return;
    const rows = filter === 'all' ? HARDWARE_ROWS : HARDWARE_ROWS.filter((r) => r.vendor === filter);
    const maxSpeed = 128.5;

    listEl.innerHTML = rows
      .map((r) => {
        const pct = Math.max(18, Math.round((r.speed / maxSpeed) * 100));
        return `
          <div class="hw-item">
            <div class="hw-item-top">
              <span class="hw-tier-name">${r.tier}</span>
              <span class="hw-model-name">${r.model}</span>
            </div>
            <div class="hw-metrics-row">
              <span class="hw-speed">${r.speedLabel}</span>
              <span class="hw-score">${r.score}</span>
              <span class="hw-equiv">${r.equiv}</span>
            </div>
            <div class="hw-bar-track">
              <div class="hw-bar-fill" style="width: ${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join('');

    if (!prefersReducedMotion) {
      gsap.fromTo(
        listEl.querySelectorAll('.hw-item'),
        { y: 10, opacity: 0.4 },
        { y: 0, opacity: 1, duration: 0.32, stagger: 0.04, ease: 'power2.out' }
      );
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      renderList(btn.dataset.filter || 'all');
    });
  });

  renderList('all');
}

/* =========================================================
   8. SECTION 5: INSTALL COMMANDER + ED25519 + SHA-256 APPROVAL
   ========================================================= */
function initInstallAndApproval(): void {
  const osTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#osTabs .tab-pill'));
  const pkgDesc = document.getElementById('osPkgDesc');
  const cmdCode = document.getElementById('installCmdCode');
  const copyBtn = document.getElementById('copyCmdBtn');
  const runDryBtn = document.getElementById('runDryRunBtn');
  const dryOutput = document.getElementById('dryRunOutput');

  const osConfigs: Record<string, { desc: string; cmd: string; dryCmd: string }> = {
    macos: {
      desc: 'macOS Apple Silicon 原生 .dmg · 免 sudo · 升级完整保留 ~/.lingerx',
      cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      dryCmd: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    },
    windows: {
      desc: 'Windows x64 原生 setup.exe / portable.zip · 内置 PowerShell & Git Bash · 无需 WSL · 免 UAC',
      cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
      dryCmd: '$env:LINGERX_DRY_RUN=1; irm https://lingerx.oldwinter.top/install.ps1 | iex',
    },
    linux: {
      desc: 'Linux x64 原生 .tar.gz / Docker Compose · 免 root · 强制 SHA-256 校验',
      cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      dryCmd: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    },
    mobile: {
      desc: 'Android (.apk) + iOS TestFlight 伴侣端 · 局域网端到端加密连接本机 LingerX',
      cmd: 'https://lingerx.oldwinter.top/download#mobile',
      dryCmd: 'lingerx-cli verify --platform mobile --ed25519-pin',
    },
  };

  let activeOs = 'macos';

  osTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeOs = btn.dataset.os || 'macos';
      osTabs.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      const cfg = osConfigs[activeOs];
      if (pkgDesc) pkgDesc.textContent = cfg.desc;
      if (cmdCode) cmdCode.textContent = cfg.cmd;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    const text = cmdCode?.textContent || '';
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.textContent = '已复制';
    } catch {
      copyBtn.textContent = '已选中命令';
    }
    setTimeout(() => {
      if (copyBtn) copyBtn.textContent = '复制命令';
    }, 1800);
  });

  let dryTimer: number | null = null;
  runDryBtn?.addEventListener('click', () => {
    if (!dryOutput) return;
    if (dryTimer) window.clearTimeout(dryTimer);
    const cfg = osConfigs[activeOs];
    const lines = [
      `$ ${cfg.dryCmd}`,
      '[1/4] 连接 Cloudflare Worker 边缘校验网关 (Fail-Closed 模式)...',
      '[2/4] 固定 Ed25519 公钥指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[3/4] 验签 LingerX v0.13.0 Release Manifest -> SIGNATURE VALID (Ed25519)',
      '[4/4] SHA-256 产物哈希一致 · 零磁盘副作用 · ~/.lingerx 配置目录完好保留 [PASS]',
    ];
    dryOutput.textContent = lines[0];
    let idx = 1;
    const step = () => {
      if (idx < lines.length) {
        dryOutput.textContent += '\n' + lines[idx];
        idx += 1;
        dryTimer = window.setTimeout(step, prefersReducedMotion ? 10 : 280);
      }
    };
    dryTimer = window.setTimeout(step, prefersReducedMotion ? 10 : 220);
  });

  // SHA-256 Payload Hash-Lock Approval Card
  const approvalCard = document.getElementById('approvalCard');
  const statePill = document.getElementById('approvalStatePill');
  const payloadEl = document.getElementById('approvalPayloadText');
  const actualHashEl = document.getElementById('approvalActualHash');
  const verdictEl = document.getElementById('approvalVerdict');
  const approveBtn = document.getElementById('approveSendBtn');
  const tamperBtn = document.getElementById('tamperBtn');
  const resetBtn = document.getElementById('resetApprovalBtn');

  const CLEAN_PAYLOAD = '{"action":"APPROVE","commit":"v0.13.0-signed","pii_scrubbed":true}';
  const TAMPERED_PAYLOAD = '{"action":"APPROVE","commit":"v0.13.0-signed","pii_scrubbed":falsE}';
  const CLEAN_HASH = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
  const TAMPERED_HASH = '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4';

  let isTampered = false;

  function resetApproval(): void {
    isTampered = false;
    approvalCard?.classList.remove('is-approved', 'is-tripped');
    if (statePill) statePill.textContent = '等待审批';
    if (payloadEl) payloadEl.textContent = CLEAN_PAYLOAD;
    if (actualHashEl) actualHashEl.textContent = CLEAN_HASH;
    if (verdictEl) {
      verdictEl.textContent =
        '载荷与签名时字节完全一致（0-bit 偏差）。你可以批准放行，或模拟 1 字节篡改触发硬件级熔断。';
    }
  }

  approveBtn?.addEventListener('click', () => {
    if (isTampered) {
      approvalCard?.classList.remove('is-approved');
      approvalCard?.classList.add('is-tripped');
      if (statePill) statePill.textContent = '熔断拦截 · 禁止放行';
      if (verdictEl) {
        verdictEl.textContent =
          'Fail-Closed 拦截：检测到 1 字节篡改导致 SHA-256 哈希失配，外发请求已被永久阻断，请先重置载荷。';
      }
      return;
    }
    approvalCard?.classList.remove('is-tripped');
    approvalCard?.classList.add('is-approved');
    if (statePill) statePill.textContent = '已验签放行';
    if (verdictEl) {
      verdictEl.textContent =
        'SHA-256 载荷哈希核验通过（100% 匹配）。外发请求已附带本机审批签名安全投递，审计日志已落盘。';
    }
  });

  tamperBtn?.addEventListener('click', () => {
    isTampered = true;
    approvalCard?.classList.remove('is-approved');
    approvalCard?.classList.add('is-tripped');
    if (statePill) statePill.textContent = '1-bit 篡改熔断';
    if (payloadEl) payloadEl.textContent = TAMPERED_PAYLOAD;
    if (actualHashEl) actualHashEl.textContent = TAMPERED_HASH;
    if (verdictEl) {
      verdictEl.textContent =
        '熔断触发！仅 1 字节改动（true → falsE）即引发 SHA-256 雪崩失配，Privacy Airlock 已立即阻断此次外发。';
    }
  });

  resetBtn?.addEventListener('click', resetApproval);
}

/* =========================================================
   9. SUBTLE GSAP SCROLL REVEALS (Hero always opacity: 1)
   ========================================================= */
function initScrollMotion(): void {
  if (prefersReducedMotion) return;

  const sections = Array.from(document.querySelectorAll<HTMLElement>('.reveal-section'));
  sections.forEach((sec) => {
    gsap.fromTo(
      sec,
      { y: 20, opacity: 0.92 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sec,
          start: 'top 88%',
          once: true,
        },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initShellRail();
  initHeroGlowCanvas();
  initHeroPrompt();
  initPolyStrata();
  initRamRelief();
  initAirlock();
  initBenchmarks();
  initInstallAndApproval();
  initScrollMotion();
});

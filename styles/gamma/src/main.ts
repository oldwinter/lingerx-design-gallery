import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================
 * 1. NAVIGATION FROSTED TRANSITION & MOBILE DRAWER
 * ============================================================ */
const nav = document.getElementById('g-nav');
const burger = document.getElementById('g-burger');
const drawer = document.getElementById('g-drawer');

function updateNavFrost() {
  if (!nav) return;
  const hero = document.getElementById('hero');
  const threshold = hero ? hero.offsetHeight - 120 : 520;
  nav.classList.toggle('is-frosted', window.scrollY > threshold);
}
window.addEventListener('scroll', updateNavFrost, { passive: true });
updateNavFrost();

if (burger && drawer) {
  burger.addEventListener('click', () => {
    const expanded = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!expanded));
    drawer.hidden = expanded;
  });
  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      burger.setAttribute('aria-expanded', 'false');
      drawer.hidden = true;
    });
  });
}

/* ============================================================
 * 2. HERO STARRY NIGHT + BIOLUMINESCENT JELLYFISH CANVAS (60fps)
 * ============================================================ */
function initHeroSkyCanvas() {
  const canvas = document.getElementById('hero-sky-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  interface Star {
    x: number;
    y: number;
    r: number;
    phase: number;
    speed: number;
  }
  interface Jelly {
    x: number;
    y: number;
    radius: number;
    drift: number;
    phase: number;
    hue: string;
  }

  let stars: Star[] = [];
  let jellies: Jelly[] = [];

  function resize() {
    width = canvas!.clientWidth || window.innerWidth;
    height = canvas!.clientHeight || 820;
    canvas!.width = Math.round(width * dpr);
    canvas!.height = Math.round(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

    stars = Array.from({ length: 84 }, (_, i) => ({
      x: ((i * 197.3) % 1) * width,
      y: ((i * 73.7) % 0.72) * height,
      r: 0.8 + (i % 4) * 0.48,
      phase: i * 0.7,
      speed: 0.6 + (i % 5) * 0.25,
    }));

    jellies = [
      { x: width * 0.14, y: height * 0.26, radius: 44, drift: 14, phase: 0.2, hue: 'rgba(132, 193, 250, 0.28)' },
      { x: width * 0.86, y: height * 0.22, radius: 52, drift: 18, phase: 1.9, hue: 'rgba(234, 75, 205, 0.20)' },
      { x: width * 0.76, y: height * 0.52, radius: 34, drift: 11, phase: 3.6, hue: 'rgba(132, 193, 250, 0.22)' },
    ];
  }

  resize();

  let t = 0;
  function drawFrame(isStatic = true) {
    ctx!.clearRect(0, 0, width, height);

    // Subtle glowing aurora ribbon
    const aurora = ctx!.createRadialGradient(width * 0.5, height * 0.36, 40, width * 0.5, height * 0.36, width * 0.58);
    aurora.addColorStop(0, 'rgba(99, 172, 247, 0.26)');
    aurora.addColorStop(0.55, 'rgba(8, 88, 247, 0.10)');
    aurora.addColorStop(1, 'rgba(0, 34, 83, 0)');
    ctx!.fillStyle = aurora;
    ctx!.fillRect(0, 0, width, height);

    // Twinkling stars
    for (const s of stars) {
      const alpha = 0.32 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
      ctx!.beginPath();
      ctx!.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx!.fillStyle = `rgba(235, 243, 254, ${alpha.toFixed(3)})`;
      ctx!.fill();
    }

    // Dreamlike translucent jellyfish domes & tendrils (Gamma signature scenery)
    for (const j of jellies) {
      const cy = j.y + Math.sin(t * 0.9 + j.phase) * j.drift;
      const cx = j.x + Math.cos(t * 0.5 + j.phase) * 8;

      const glow = ctx!.createRadialGradient(cx, cy, 4, cx, cy, j.radius * 1.9);
      glow.addColorStop(0, j.hue);
      glow.addColorStop(1, 'rgba(0, 34, 83, 0)');
      ctx!.fillStyle = glow;
      ctx!.beginPath();
      ctx!.arc(cx, cy, j.radius * 1.9, 0, Math.PI * 2);
      ctx!.fill();

      ctx!.beginPath();
      ctx!.arc(cx, cy, j.radius * 0.62, Math.PI, 0);
      ctx!.strokeStyle = 'rgba(235, 243, 254, 0.42)';
      ctx!.lineWidth = 1.4;
      ctx!.stroke();

      for (let k = -2; k <= 2; k++) {
        ctx!.beginPath();
        const startX = cx + k * (j.radius * 0.2);
        ctx!.moveTo(startX, cy);
        const wave = Math.sin(t * 1.6 + j.phase + k) * 9;
        ctx!.quadraticCurveTo(startX + wave, cy + j.radius * 0.65, startX - wave * 0.5, cy + j.radius * 1.35);
        ctx!.strokeStyle = 'rgba(208, 230, 254, 0.26)';
        ctx!.lineWidth = 1;
        ctx!.stroke();
      }
    }

    if (!isStatic) {
      t += 0.016;
    }
  }

  mountCanvasLoop(canvas, ({ isStatic }) => drawFrame(isStatic), { onResize: resize });
}

/* ============================================================
 * 3. INTERACTIVE MODULE 1: POLYSTRATA + BASINKV ROUTER CANVAS
 * ============================================================ */
interface PolyProfile {
  id: string;
  model: string;
  hw: string;
  ctx: string;
  speedBase: number;
  speedDflash: number;
  splitText: string;
  vramRatio: number;
  ramRatio: number;
  nvmeRatio: number;
  curveFactor: number;
}

const POLY_PROFILES: Record<string, PolyProfile> = {
  '8gb': {
    id: '8gb',
    model: 'Qwen4-35B-A3B · BasinKV 128K',
    hw: '消费级 8 GB 显存 + 32 GB RAM',
    ctx: '128K BasinKV 稀疏卸载',
    speedBase: 88.0,
    speedDflash: 94.0,
    splitText: 'VRAM 42% · RAM 44% · NVMe 14%',
    vramRatio: 0.42,
    ramRatio: 0.44,
    nvmeRatio: 0.14,
    curveFactor: 0.55,
  },
  '12gb': {
    id: '12gb',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    ctx: '128K PolyStrata 三级协同',
    speedBase: 45.5,
    speedDflash: 64.2,
    splitText: 'VRAM 34% · RAM 52% · NVMe 14%',
    vramRatio: 0.34,
    ramRatio: 0.52,
    nvmeRatio: 0.14,
    curveFactor: 0.72,
  },
  '24gb': {
    id: '24gb',
    model: 'Qwen4-35B-A3B / 125B 旗舰双模',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    ctx: '256K BasinKV 超长上下文',
    speedBase: 191.0,
    speedDflash: 399.0,
    splitText: 'VRAM 76% · RAM 20% · NVMe 4%',
    vramRatio: 0.76,
    ramRatio: 0.2,
    nvmeRatio: 0.04,
    curveFactor: 0.92,
  },
  m5: {
    id: 'm5',
    model: 'Qwen4-35B-A3B · 统一内存直连',
    hw: 'Apple M5 Ultra Unified Memory',
    ctx: '256K 稳态 BasinKV 零换出',
    speedBase: 105.0,
    speedDflash: 105.0,
    splitText: 'Unified GPU 84% · RAM 16% · NVMe 0%',
    vramRatio: 0.84,
    ramRatio: 0.16,
    nvmeRatio: 0.0,
    curveFactor: 0.84,
  },
};

function initPolyStrataModule() {
  const canvas = document.getElementById('polystrata-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const modelEl = document.getElementById('poly-model-name');
  const speedEl = document.getElementById('poly-speed-val');
  const hwEl = document.getElementById('poly-hw-label');
  const ctxEl = document.getElementById('poly-ctx-label');
  const splitEl = document.getElementById('poly-split-label');
  const dflashToggle = document.getElementById('dflash-toggle') as HTMLInputElement | null;
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.g-pill-switch[data-profile]'));

  let active = POLY_PROFILES['12gb'];
  const speedState = { val: active.speedBase };

  function applyProfile(id: string) {
    active = POLY_PROFILES[id] || POLY_PROFILES['12gb'];
    buttons.forEach((b) => {
      const match = b.dataset.profile === id;
      b.classList.toggle('is-active', match);
      b.setAttribute('aria-selected', String(match));
    });

    const useDflash = Boolean(dflashToggle?.checked) && id === '24gb';
    const targetSpeed = useDflash ? active.speedDflash : active.speedBase;

    if (modelEl) modelEl.textContent = useDflash ? `${active.model} + DFlash2` : active.model;
    if (hwEl) hwEl.textContent = active.hw;
    if (ctxEl) ctxEl.textContent = active.ctx;
    if (splitEl) splitEl.textContent = active.splitText;

    if (prefersReducedMotion) {
      speedState.val = targetSpeed;
      if (speedEl) speedEl.textContent = targetSpeed.toFixed(1).replace(/\.0$/, '');
    } else {
      gsap.to(speedState, {
        val: targetSpeed,
        duration: 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          if (speedEl) speedEl.textContent = speedState.val >= 100 ? Math.round(speedState.val).toString() : speedState.val.toFixed(1);
        },
      });
    }
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => applyProfile(btn.dataset.profile || '12gb'));
  });

  if (dflashToggle) {
    dflashToggle.addEventListener('change', () => {
      if (dflashToggle.checked && active.id !== '24gb') {
        applyProfile('24gb');
      } else {
        applyProfile(active.id);
      }
    });
  }

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    w = canvas!.clientWidth || 560;
    h = canvas!.clientHeight || 290;
    canvas!.width = Math.round(w * dpr);
    canvas!.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  interface Packet {
    tier: number;
    p: number;
    speed: number;
  }
  const packets: Packet[] = Array.from({ length: 20 }, (_, i) => ({
    tier: i % 3,
    p: (i * 0.17) % 1,
    speed: 0.006 + (i % 4) * 0.0025,
  }));

  let tick = 0;
  function render(isStatic = true) {
    ctx!.clearRect(0, 0, w, h);

    // Subtle blueprint grid
    ctx!.strokeStyle = 'rgba(132, 193, 250, 0.09)';
    ctx!.lineWidth = 1;
    for (let x = 24; x < w; x += 48) {
      ctx!.beginPath();
      ctx!.moveTo(x, 0);
      ctx!.lineTo(x, h);
      ctx!.stroke();
    }

    const tiers = [
      { label: 'HOT · GPU VRAM', y: 54, ratio: active.vramRatio, color: '#2c88f7' },
      { label: 'WARM · SYSTEM RAM', y: 112, ratio: active.ramRatio, color: '#84c1fa' },
      { label: 'COLD · NVMe ZERO-BLOCK', y: 170, ratio: active.nvmeRatio, color: '#ea4bcd' },
    ];

    const startX = 24;
    const endX = w - 24;
    const barW = endX - startX;

    tiers.forEach((tier, idx) => {
      // Track
      ctx!.fillStyle = 'rgba(255, 255, 255, 0.07)';
      ctx!.beginPath();
      ctx!.roundRect(startX, tier.y, barW, 24, 12);
      ctx!.fill();

      // Active utilization fill
      const fillW = Math.max(12, barW * tier.ratio);
      const grad = ctx!.createLinearGradient(startX, tier.y, startX + fillW, tier.y);
      grad.addColorStop(0, tier.color);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0.85)');
      ctx!.fillStyle = grad;
      ctx!.globalAlpha = tier.ratio > 0 ? 0.88 : 0.15;
      ctx!.beginPath();
      ctx!.roundRect(startX, tier.y, fillW, 24, 12);
      ctx!.fill();
      ctx!.globalAlpha = 1;

      // Label
      ctx!.font = '600 11px "Figtree", sans-serif';
      ctx!.fillStyle = '#d8e9ff';
      ctx!.fillText(`${tier.label}  (${Math.round(tier.ratio * 100)}%)`, startX + 2, tier.y - 7);

      // Animated expert packets
      for (const pk of packets) {
        if (pk.tier !== idx || tier.ratio === 0) continue;
        const speedBoost = dflashToggle?.checked && active.id === '24gb' ? 2.1 : 1;
        if (!prefersReducedMotion) pk.p = (pk.p + pk.speed * speedBoost) % 1;
        const px = startX + 10 + pk.p * Math.max(20, fillW - 20);
        ctx!.beginPath();
        ctx!.arc(px, tier.y + 12, 4.2, 0, Math.PI * 2);
        ctx!.fillStyle = '#ffffff';
        ctx!.fill();
      }
    });

    // BasinKV Sparse Context Curve at bottom
    const baseY = h - 22;
    const topY = 214;
    ctx!.font = '600 11px "JetBrains Mono", monospace';
    ctx!.fillStyle = '#84c1fa';
    ctx!.fillText('BasinKV Sparse Attention Retention Curve (128K–256K)', startX, topY - 4);

    ctx!.beginPath();
    ctx!.moveTo(startX, baseY);
    for (let x = 0; x <= barW; x += 6) {
      const nx = x / barW;
      const basin = Math.exp(-nx * 3.8) * 0.72 + Math.exp(-Math.pow((nx - 0.92) * 5, 2)) * 0.88;
      const ripple = Math.sin(nx * 14 + tick * 2.2) * 0.04;
      const val = Math.min(1, Math.max(0.08, (basin + ripple) * active.curveFactor));
      const py = baseY - val * (baseY - topY - 6);
      ctx!.lineTo(startX + x, py);
    }
    ctx!.lineTo(endX, baseY);
    ctx!.closePath();
    const areaGrad = ctx!.createLinearGradient(0, topY, 0, baseY);
    areaGrad.addColorStop(0, 'rgba(44, 136, 247, 0.45)');
    areaGrad.addColorStop(1, 'rgba(44, 136, 247, 0.03)');
    ctx!.fillStyle = areaGrad;
    ctx!.fill();

    ctx!.strokeStyle = '#84c1fa';
    ctx!.lineWidth = 2;
    ctx!.stroke();

    if (!isStatic) {
      tick += 0.02;
    }
  }

  applyProfile('12gb');
  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic), { onResize: resize });
}

/* ============================================================
 * 4. INTERACTIVE MODULE 2: PRIVACY AIRLOCK SANDBOX + AIR-GAP 0 B
 * ============================================================ */
interface AirlockScene {
  rawHtml: string;
  maskedHtml: string;
  restoredText: string;
  restoredHighlight: string;
  bytes: string;
}

const AIRLOCK_SCENES: Record<string, AirlockScene> = {
  apikey: {
    rawHtml: `curl -H "Authorization: Bearer <span class="g-hl-secret">sk-prod-9f8a77c2e41b09d3</span>"\n  https://api.corp.internal/v2/billing/export`,
    maskedHtml: `curl -H "Authorization: Bearer <span class="g-hl-token">[AIRLOCK_KEY_01]</span>"\n  https://api.corp.internal/v2/billing/export`,
    restoredText: '已生成重试脚本并在本机 RAM 原位还原凭据：Bearer ',
    restoredHighlight: 'sk-prod-9f8a77c2e41b09d3（SSE 0.4ms 还原 · 零落盘）',
    bytes: '412 B',
  },
  ip: {
    rawHtml: `排查内网核心库 <span class="g-hl-secret">10.24.8.19:5432</span> 慢查询，\n仅允许跳板机 <span class="g-hl-secret">10.24.0.4</span> 执行只读索引分析。`,
    maskedHtml: `排查内网核心库 <span class="g-hl-token">[AIRLOCK_IP_01]:5432</span> 慢查询，\n仅允许跳板机 <span class="g-hl-token">[AIRLOCK_IP_02]</span> 执行只读索引分析。`,
    restoredText: '已输出 SQL 索引优化方案并本地还原拓扑：目标主机 ',
    restoredHighlight: '10.24.8.19:5432 ← 跳板 10.24.0.4',
    bytes: '368 B',
  },
  codename: {
    rawHtml: `总结未公开芯片项目 <span class="g-hl-secret">Project-Helios-Q4</span> 的良率评审，\n并同步客户 <span class="g-hl-secret">ApexSemi-Tier1</span> 交付排期。`,
    maskedHtml: `总结未公开芯片项目 <span class="g-hl-token">[AIRLOCK_PROJ_01]</span> 的良率评审，\n并同步客户 <span class="g-hl-token">[AIRLOCK_CLIENT_02]</span> 交付排期。`,
    restoredText: '会议纪要已写入本机 Memory Wiki 并还原代号：',
    restoredHighlight: 'Project-Helios-Q4 · ApexSemi-Tier1',
    bytes: '446 B',
  },
};

function initAirlockModule() {
  const panel = document.getElementById('airlock-panel');
  const rawEl = document.getElementById('airlock-raw');
  const maskedEl = document.getElementById('airlock-masked');
  const restoredEl = document.getElementById('airlock-restored');
  const bridgeEl = document.getElementById('airlock-bridge');
  const bridgeLabel = document.getElementById('airlock-bridge-label');
  const cloudBox = document.getElementById('airlock-cloud-box');
  const midTitle = document.getElementById('airlock-mid-title');
  const bytesBadge = document.getElementById('airlock-bytes-badge');
  const totalOut = document.getElementById('airlock-total-out');
  const netLlmVal = document.getElementById('net-llm-val');
  const netBrowserVal = document.getElementById('net-browser-val');
  const airgapBtn = document.getElementById('airgap-toggle');
  const airgapBtnText = document.getElementById('airgap-btn-text');
  const statusTitle = document.getElementById('airlock-status-title');
  const replayBtn = document.getElementById('airlock-replay');
  const sceneTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.g-airlock-tab[data-scene]'));

  let currentSceneKey = 'apikey';
  let isAirgapped = false;
  let sseTimer: number | null = null;

  function renderAirlock(animateStream = false) {
    const scene = AIRLOCK_SCENES[currentSceneKey] || AIRLOCK_SCENES.apikey;
    if (sseTimer) {
      window.clearTimeout(sseTimer);
      sseTimer = null;
    }

    if (rawEl) rawEl.innerHTML = scene.rawHtml;

    panel?.classList.toggle('is-airgapped', isAirgapped);
    bridgeEl?.classList.toggle('is-blocked', isAirgapped);
    cloudBox?.classList.toggle('is-blocked', isAirgapped);
    airgapBtn?.classList.toggle('is-active', isAirgapped);
    airgapBtn?.setAttribute('aria-pressed', String(isAirgapped));

    if (isAirgapped) {
      if (airgapBtnText) airgapBtnText.textContent = 'Air-Gap 0 B 硬锁：已锁定';
      if (statusTitle) statusTitle.textContent = '四进程纯本地离线硬锁 · 全部公网已断连';
      if (bridgeLabel) bridgeLabel.textContent = '✖ 公网出站已硬阻断 · 路由转交 PolyStrata 本地模型';
      if (midTitle) midTitle.textContent = '② 云端通道状态（Air-Gap 熔断隔离）';
      if (bytesBadge) bytesBadge.textContent = '公网出站 0 B';
      if (maskedEl) maskedEl.innerHTML = `<span class="g-hl-secret">[AIR-GAP HARD LOCK ACTIVE]</span> 所有公网 Socket 已被内核阻断，发送字节：0 B。\n本地 4 进程仅通过 127.0.0.1 内部总线推理。`;
      if (totalOut) totalOut.textContent = '公网出站：0 B（四进程纯本地硬锁）';
      if (netLlmVal) netLlmVal.textContent = '0 B (断开)';
      if (netBrowserVal) netBrowserVal.textContent = '0 B (隔离)';
    } else {
      if (airgapBtnText) airgapBtnText.textContent = 'Air-Gap 0 B 硬锁：关闭';
      if (statusTitle) statusTitle.textContent = '双向易失内存实时脱敏 · 原词永不落盘';
      if (bridgeLabel) bridgeLabel.textContent = 'RAM 映射表脱敏 → 出站仅含占位符';
      if (midTitle) midTitle.textContent = '② 云端可见载荷（已彻底剥离原词）';
      if (bytesBadge) bytesBadge.textContent = '出站敏感词 0 B';
      if (maskedEl) maskedEl.innerHTML = scene.maskedHtml;
      if (totalOut) totalOut.textContent = `公网出站：${scene.bytes}（敏感词 0 B）`;
      if (netLlmVal) netLlmVal.textContent = scene.bytes;
      if (netBrowserVal) netBrowserVal.textContent = 'Open Kitchen 旁观';
    }

    const finalHtml = `${scene.restoredText}<span class="g-hl-restored">${scene.restoredHighlight}</span>`;
    if (animateStream && !prefersReducedMotion && restoredEl) {
      restoredEl.textContent = 'SSE 流式接收中… 正在易失 RAM 内原位还原占位符…';
      sseTimer = window.setTimeout(() => {
        restoredEl.innerHTML = finalHtml;
      }, 280);
    } else if (restoredEl) {
      restoredEl.innerHTML = finalHtml;
    }
  }

  sceneTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      currentSceneKey = tab.dataset.scene || 'apikey';
      sceneTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderAirlock(true);
    });
  });

  airgapBtn?.addEventListener('click', () => {
    isAirgapped = !isAirgapped;
    renderAirlock(true);
  });

  replayBtn?.addEventListener('click', () => renderAirlock(true));

  renderAirlock(false);
}

/* ============================================================
 * 5. INTERACTIVE MODULE 3: 6-TIER REAL HARDWARE BENCHMARKS
 * ============================================================ */
interface HardwareTier {
  platform: 'mac' | 'nvidia';
  name: string;
  model: string;
  speed: number;
  simplex: number;
  equivalent: string;
  featured?: boolean;
  tag: string;
}

const HARDWARE_TIERS: HardwareTier[] = [
  {
    platform: 'mac',
    name: 'Mac 16 GB',
    model: 'Spark-X2.6-4B Q4_K_M',
    speed: 41,
    simplex: 31.5,
    equivalent: '≈ Gemini 2.5 Pro',
    tag: '轻量便携首选',
  },
  {
    platform: 'mac',
    name: 'Mac 24 GB',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    speed: 29.9,
    simplex: 53.4,
    equivalent: '≈ Claude Sonnet 4.6',
    tag: '四级内存归因优化',
  },
  {
    platform: 'mac',
    name: 'Mac 32 GB',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    speed: 30,
    simplex: 54.2,
    equivalent: '≈ Claude Sonnet 4.6',
    tag: '高精度 Q4 量化',
  },
  {
    platform: 'nvidia',
    name: 'NVIDIA 8 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    speed: 50,
    simplex: 53.9,
    equivalent: '≈ Claude Sonnet 4.6',
    tag: '主流独显甜点',
  },
  {
    platform: 'nvidia',
    name: 'NVIDIA 12 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    speed: 68,
    simplex: 53.9,
    equivalent: '≈ Claude Sonnet 4.6',
    tag: '高性价比开发机',
  },
  {
    platform: 'nvidia',
    name: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    speed: 128.5,
    simplex: 58.8,
    equivalent: '≈ Claude Opus 4.6',
    featured: true,
    tag: '旗舰工作站推荐',
  },
];

function initBenchmarksModule() {
  const grid = document.getElementById('hw-grid');
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.g-folder-tab[data-filter]'));
  if (!grid) return;

  function renderGrid(filter: string) {
    const items = filter === 'all' ? HARDWARE_TIERS : HARDWARE_TIERS.filter((i) => i.platform === filter);
    grid!.innerHTML = items
      .map((item) => {
        const pct = Math.min(100, Math.round((item.speed / 128.5) * 100));
        const badgeHtml = item.featured
          ? `<span class="g-badge-popular">旗舰推荐</span><span class="g-badge-savings">¥0.00 云端费</span>`
          : `<span class="g-badge-neutral">${item.tag}</span><span class="g-badge-savings">¥0.00</span>`;
        const btnClass = item.featured ? 'g-btn g-btn--gradient g-hw-card__cta' : 'g-btn g-btn--outline g-hw-card__cta';

        return `
          <article class="g-hw-card ${item.featured ? 'is-featured' : ''}">
            <div class="g-hw-card__badges">${badgeHtml}</div>
            <h3 class="g-hw-card__name">${item.name}</h3>
            <p class="g-hw-card__model">${item.model}</p>
            <div class="g-hw-card__speed">
              <strong data-target="${item.speed}">${item.speed}</strong>
              <span>tok/s</span>
            </div>
            <div class="g-hw-card__meter"><i style="width:${pct}%"></i></div>
            <div class="g-hw-card__meta">
              <span>SimplexAI 评分 <strong>${item.simplex}</strong></span>
              <span class="g-hw-card__tier">${item.equivalent}</span>
            </div>
            <a href="#install" class="${btnClass}">按此配置部署 LingerX</a>
          </article>
        `;
      })
      .join('');

    if (!prefersReducedMotion) {
      gsap.fromTo(
        grid!.querySelectorAll('.g-hw-card'),
        { y: 12, opacity: 0.7 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.05, ease: 'power2.out' }
      );
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderGrid(tab.dataset.filter || 'all');
    });
  });

  renderGrid('all');

  // Animate LoCoMo and Linger Benchmark bars
  const fills = Array.from(document.querySelectorAll<HTMLElement>('.g-bar-fill[data-width]'));
  if (prefersReducedMotion) {
    fills.forEach((f) => {
      f.style.width = `${f.dataset.width}%`;
    });
  } else {
    fills.forEach((f) => {
      gsap.to(f, {
        width: `${f.dataset.width}%`,
        duration: 0.85,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: f,
          start: 'top 92%',
          once: true,
        },
      });
    });
  }
}

/* ============================================================
 * 6. INTERACTIVE MODULE 4: INSTALL COMMANDER + DRY_RUN + SHA-256 LOCK
 * ============================================================ */
const INSTALL_TARGETS: Record<string, { cmd: string; note: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'macOS Apple Silicon (.dmg) · 免 sudo · 保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: 'Windows x64 (setup.exe / portable.zip) · 内置 Git Bash · 免 UAC',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'Linux x64 (.tar.gz / Docker Compose) · 免 root · 强制 SHA-256',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top  # Android .apk & iOS TestFlight 伴侣端',
    note: 'Android (.apk) + iOS TestFlight · 局域网安全配对审批',
  },
};

function initInstallAndApproval() {
  const osTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.g-billing-pill[data-os]'));
  const cmdEl = document.getElementById('install-cmd-text');
  const noteEl = document.getElementById('install-pkg-note');
  const copyBtn = document.getElementById('copy-cmd-btn');
  const dryRunBtn = document.getElementById('run-dryrun-btn') as HTMLButtonElement | null;
  const dryRunLog = document.getElementById('dryrun-log');

  let currentOs = 'macos';

  osTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      currentOs = tab.dataset.os || 'macos';
      osTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      const cfg = INSTALL_TARGETS[currentOs];
      if (cmdEl) cmdEl.textContent = cfg.cmd;
      if (noteEl) noteEl.textContent = cfg.note;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    const text = cmdEl?.textContent || '';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard may be unavailable in non-secure contexts
    }
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1800);
  });

  const dryRunLines = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[1/5] Cloudflare Worker 边缘拉取 v0.13.0 manifest + .sig 签名包...',
    '[2/5] 核验固定 Ed25519 公钥指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
    '[3/5] Ed25519 Fail-Closed 验签通过 (signature_valid=true, 0 downgrade)',
    '[4/5] 校验安装包 SHA-256 摘要一致 · 检测到已有 ~/.lingerx 配置将完整保留',
    '[5/5] DRY_RUN 预检完成：零文件写入、免 sudo / 免 UAC，可随时安全执行正式安装。',
  ];

  let dryRunTimer: number | null = null;
  dryRunBtn?.addEventListener('click', () => {
    if (!dryRunLog) return;
    if (dryRunTimer) window.clearInterval(dryRunTimer);
    if (prefersReducedMotion) {
      dryRunLog.textContent = dryRunLines.join('\n');
      return;
    }
    dryRunLog.textContent = '';
    let idx = 0;
    dryRunBtn.disabled = true;
    dryRunTimer = window.setInterval(() => {
      dryRunLog.textContent += (idx > 0 ? '\n' : '') + dryRunLines[idx];
      idx += 1;
      if (idx >= dryRunLines.length) {
        if (dryRunTimer) window.clearInterval(dryRunTimer);
        dryRunBtn.disabled = false;
      }
    }, 220);
  });

  // SHA-256 Payload Hash Lock Approval Card
  const card = document.getElementById('approval-card');
  const statusPill = document.getElementById('approval-status-pill');
  const payloadEl = document.getElementById('approval-payload-text');
  const hashLockedEl = document.getElementById('hash-locked');
  const hashLiveEl = document.getElementById('hash-live');
  const feedbackEl = document.getElementById('approval-feedback');
  const btnApprove = document.getElementById('btn-approve-payload') as HTMLButtonElement | null;
  const btnTamper = document.getElementById('btn-tamper-payload');
  const btnReset = document.getElementById('btn-reset-payload');

  const CLEAN_PAYLOAD = `{
  "action": "github.release.publish",
  "tag": "v0.13.0",
  "target": "oldwinter/linger",
  "airlock_redacted": true,
  "secrets_leaked_bytes": 0
}`;
  const TAMPERED_PAYLOAD = `{
  "action": "github.release.publish",
  "tag": "v0.13.0",
  "target": "oldwinter/linger",
  "airlock_redacted": true,
  "secrets_leaked_bytes": 1
}`;
  const CLEAN_HASH = 'e8b4c92a7f01d3b6829f4a1c5e7d9b04a2c8f1e63b9d7a4c0e1f8b2d6a5c9e31';
  const TAMPERED_HASH = '4f09d2c7a1e85b34c9107f2e6d8a3c419b5e7f20a8c3d1e47f6b90a2c5d8e17f';

  let tampered = false;

  function resetApproval() {
    tampered = false;
    card?.classList.remove('is-approved', 'is-tampered');
    if (statusPill) statusPill.textContent = '待人工审批';
    if (payloadEl) payloadEl.textContent = CLEAN_PAYLOAD;
    if (hashLockedEl) hashLockedEl.textContent = CLEAN_HASH;
    if (hashLiveEl) hashLiveEl.textContent = CLEAN_HASH;
    if (feedbackEl) feedbackEl.textContent = '哈希一致：点击「批准放行」验证正常签发，或点击「模拟 1 字节篡改」触发防 TOCTOU 熔断保护。';
    if (btnApprove) btnApprove.disabled = false;
  }

  btnApprove?.addEventListener('click', () => {
    if (tampered) return;
    card?.classList.remove('is-tampered');
    card?.classList.add('is-approved');
    if (statusPill) statusPill.textContent = 'SHA-256 校验通过 · 已放行';
    if (feedbackEl) feedbackEl.textContent = '✓ 外发载荷字节级一致，审批哈希锁已核验并记录至本机不可篡改审计日志。';
  });

  btnTamper?.addEventListener('click', () => {
    tampered = true;
    card?.classList.remove('is-approved');
    card?.classList.add('is-tampered');
    if (statusPill) statusPill.textContent = '✖ 哈希失配 · 已熔断阻断';
    if (payloadEl) payloadEl.textContent = TAMPERED_PAYLOAD;
    if (hashLiveEl) hashLiveEl.textContent = TAMPERED_HASH;
    if (feedbackEl) feedbackEl.textContent = '⚠ 检测到 1 字节篡改（0 → 1），SHA-256 摘要完全偏移！外发请求已 Fail-Closed 熔断，禁止批准。';
    if (btnApprove) btnApprove.disabled = true;
  });

  btnReset?.addEventListener('click', resetApproval);
  resetApproval();
}

/* ============================================================
 * 7. GSAP SCROLL CHOREOGRAPHY (Never traps sections at opacity: 0)
 * ============================================================ */
function initScrollChoreography() {
  if (prefersReducedMotion) return;

  // Gentle entrance for hero cards (keeps H1 and hero section at opacity 1 from t=0)
  gsap.fromTo(
    '.g-deck-card',
    { y: 18 },
    { y: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out' }
  );

  // Subtle upward glide on feature blocks without zeroing parent <section> opacity
  gsap.utils.toArray<HTMLElement>('.g-showcase-panel, .g-format-card, .g-quote-card').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 22 },
      {
        y: 0,
        duration: 0.65,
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
  initHeroSkyCanvas();
  initPolyStrataModule();
  initAirlockModule();
  initBenchmarksModule();
  initInstallAndApproval();
  initScrollChoreography();
});

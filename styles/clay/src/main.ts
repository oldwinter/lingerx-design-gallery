import './styles.css';
import { mountCanvasLoop } from '@shared/motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   1. Hero 3D-Shaded Procedural Claymation Canvas (Sculpted Mountains + Mascots)
   -------------------------------------------------------------------------- */
function initClayHeroCanvas(): void {
  const canvas = document.getElementById('clayHeroCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let t = 0;
  let mx = 0.5;
  let my = 0.5;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth || 520;
    h = canvas.clientHeight || 460;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const drawClaySphere = (
    cx: number,
    cy: number,
    r: number,
    lightColor: string,
    midColor: string,
    shadowColor: string,
    hasEyes = false
  ) => {
    // Soft ambient occlusion beneath sphere
    ctx.save();
    ctx.fillStyle = 'rgba(26, 58, 58, 0.14)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + r * 0.96, r * 0.78, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3D tactile clay sphere shading
    const grad = ctx.createRadialGradient(
      cx - r * 0.32,
      cy - r * 0.34,
      r * 0.12,
      cx,
      cy,
      r
    );
    grad.addColorStop(0, lightColor);
    grad.addColorStop(0.55, midColor);
    grad.addColorStop(1, shadowColor);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Subtle matte specular rim
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.3, cy - r * 0.35, r * 0.26, r * 0.14, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // Playful claymation mascot eyes
    if (hasEyes) {
      const blink = Math.sin(t * 2.1 + cx) > 0.96 ? 0.2 : 1;
      const lookX = (mx - 0.5) * 4;
      const lookY = (my - 0.5) * 3;
      ctx.fillStyle = '#0a0a0a';
      ctx.beginPath();
      ctx.ellipse(cx - r * 0.24 + lookX, cy - r * 0.04 + lookY, r * 0.09, r * 0.11 * blink, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + r * 0.24 + lookX, cy - r * 0.04 + lookY, r * 0.09, r * 0.11 * blink, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tiny smile
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx + lookX * 0.6, cy + r * 0.1 + lookY * 0.5, r * 0.16, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawClayHill = (
    baseY: number,
    peakX: number,
    peakY: number,
    topColor: string,
    botColor: string
  ) => {
    const grad = ctx.createLinearGradient(0, peakY, 0, h);
    grad.addColorStop(0, topColor);
    grad.addColorStop(1, botColor);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-20, h + 10);
    ctx.lineTo(-20, baseY);
    ctx.quadraticCurveTo(peakX, peakY, w + 20, baseY + 18);
    ctx.lineTo(w + 20, h + 10);
    ctx.closePath();
    ctx.fill();
  };

  const render = () => {
    // Warm cream sky
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#fffaf0');
    sky.addColorStop(1, '#f5ebd6');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Floating tactile clay sun disc
    drawClaySphere(w * 0.78, h * 0.24, 34, '#fff2c2', '#e8b94a', '#c99322', false);

    // Sculpted 3D clay mountains (layered depth)
    const parallaxX = (mx - 0.5) * 14;
    drawClayHill(h * 0.66, w * 0.25 + parallaxX * 0.4, h * 0.34, '#cbb9f7', '#9e84de');
    drawClayHill(h * 0.76, w * 0.76 - parallaxX * 0.6, h * 0.43, '#ffc5a3', '#eb8e5c');
    drawClayHill(h * 0.85, w * 0.42 + parallaxX, h * 0.56, '#bfe8db', '#7cbca8');

    // Orbiting agent nodes connected by soft dashed clay-threads
    const cx = w * 0.5;
    const cy = h * 0.46;

    const bobA = prefersReducedMotion ? 0 : Math.sin(t * 1.4) * 8;
    const bobB = prefersReducedMotion ? 0 : Math.cos(t * 1.15 + 1.2) * 9;
    const bobC = prefersReducedMotion ? 0 : Math.sin(t * 1.7 + 2.4) * 7;

    const pMain = { x: cx, y: cy + bobA };
    const pLeft = { x: w * 0.24, y: h * 0.4 + bobB };
    const pRight = { x: w * 0.78, y: h * 0.52 + bobC };

    // Connecting data pathways
    ctx.save();
    ctx.strokeStyle = 'rgba(26, 58, 58, 0.32)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(pLeft.x, pLeft.y);
    ctx.quadraticCurveTo(cx, cy - 42, pMain.x, pMain.y);
    ctx.quadraticCurveTo(cx + 60, cy + 44, pRight.x, pRight.y);
    ctx.stroke();
    ctx.restore();

    // Three signature claymation agent mascots
    drawClaySphere(pLeft.x, pLeft.y, 34, '#d3c3fa', '#b8a4ed', '#8e74d4', true);
    drawClaySphere(pMain.x, pMain.y, 54, '#ff7eab', '#ff4d8b', '#cf2864', true);
    drawClaySphere(pRight.x, pRight.y, 38, '#ffd0b3', '#ffb084', '#db8050', true);

    // Small ochre clay pill token orbiting
    const orbX = pMain.x + Math.cos(t * 1.6) * 82;
    const orbY = pMain.y + Math.sin(t * 1.6) * 38;
    drawClaySphere(orbX, orbY, 13, '#ffe399', '#e8b94a', '#ba8a1e', false);
  };

  const heroLoop = mountCanvasLoop(
    canvas,
    ({ isStatic }) => {
      if (!isStatic) t += 0.018;
      render();
    },
    { onResize: resize }
  );

  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!heroLoop.isRunning()) return;
      const rect = canvas.getBoundingClientRect();
      mx = (e.clientX - rect.left) / Math.max(1, rect.width);
      my = (e.clientY - rect.top) / Math.max(1, rect.height);
    },
    { passive: true }
  );
}

/* --------------------------------------------------------------------------
   2. Module 1: PolyStrata MoE + BasinKV Routing Studio (#polystrata)
   -------------------------------------------------------------------------- */
interface ClayTier {
  model: string;
  hw: string;
  ctx: string;
  split: string;
  base: number;
  dflash: number;
  canDflash: boolean;
  hot: number;
  warm: number;
  cold: number;
  desc: string;
}

const CLAY_TIERS: Record<string, ClayTier> = {
  '8gb': {
    model: 'Qwen4-35B-A3B',
    hw: '消费级 8 GB VRAM',
    ctx: '128K BasinKV 稀疏卸载',
    split: '62% Hot / 28% Warm / 10% Cold',
    base: 88.4,
    dflash: 94.0,
    canDflash: false,
    hot: 0.62,
    warm: 0.28,
    cold: 0.1,
    desc: '8 GB 消费级显卡配合 BasinKV 稀疏长上下文，实测稳定输出 82–94 tok/s @ 128K。',
  },
  '12gb': {
    model: 'Qwen3.8-Flash-Next (125B)',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    ctx: '128K 三级热温冷协同',
    split: '34% Hot / 52% Warm / 14% Cold',
    base: 45.5,
    dflash: 45.5,
    canDflash: false,
    hot: 0.34,
    warm: 0.52,
    cold: 0.14,
    desc: '12 GB 显卡跑 125B Claude 级旗舰模型实测 45.5 tok/s；热专家驻留 VRAM，温专家协同内存，冷专家 NVMe 零阻塞调入。',
  },
  '24gb': {
    model: 'Qwen4-35B-A3B + DFlash2',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    ctx: '256K 稀疏上下文',
    split: '82% Hot / 14% Warm / 4% Cold',
    base: 191.0,
    dflash: 399.0,
    canDflash: true,
    hot: 0.82,
    warm: 0.14,
    cold: 0.04,
    desc: 'RTX 4090 D 24 GB 原生 131–191 tok/s @ 256K；开启 DFlash2 投机解码后峰值狂飙至 399 tok/s。',
  },
  m5: {
    model: 'Qwen4-35B-A3B Unified',
    hw: 'Apple M5 Ultra 统一内存',
    ctx: '256K 统一内存加速',
    split: '90% Unified / 10% BasinKV',
    base: 105.0,
    dflash: 105.0,
    canDflash: false,
    hot: 0.9,
    warm: 0.08,
    cold: 0.02,
    desc: 'Apple M5 Ultra 统一内存 + BasinKV 稀疏卸载，256K 超长上下文全程稳跑 105 tok/s。',
  },
};

function initClayPolyStrata(): void {
  const canvas = document.getElementById('clayPolyCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let tier = CLAY_TIERS['8gb'];
  let dflashOn = true;
  let phase = 0;

  const modelEl = document.getElementById('clayPolyModelTag');
  const speedEl = document.getElementById('clayPolySpeed');
  const descEl = document.getElementById('clayPolyDesc');
  const hwEl = document.getElementById('clayPolyHw');
  const ctxEl = document.getElementById('clayPolyCtx');
  const splitEl = document.getElementById('clayPolySplit');
  const dflashBtn = document.getElementById('clayDflashBtn');
  const dflashText = document.getElementById('clayDflashText');

  const speedState = { val: tier.base };
  const getTarget = () => (tier.canDflash && dflashOn ? tier.dflash : tier.base);

  const updateReadout = () => {
    if (modelEl) modelEl.textContent = tier.model;
    if (descEl) descEl.textContent = tier.desc;
    if (hwEl) hwEl.textContent = tier.hw;
    if (ctxEl) ctxEl.textContent = tier.ctx;
    if (splitEl) splitEl.textContent = tier.split;
    if (dflashText) {
      dflashText.textContent = tier.canDflash
        ? `DFlash2 投机解码：${dflashOn ? '开启 (399 tok/s)' : '关闭 (191 tok/s)'}`
        : '切换 4090 D 体验 DFlash2 (399 tok/s)';
    }
    dflashBtn?.setAttribute('aria-pressed', String(tier.canDflash && dflashOn));

    const target = getTarget();
    if (prefersReducedMotion) {
      speedState.val = target;
      if (speedEl) speedEl.textContent = target.toFixed(1);
    } else {
      gsap.to(speedState, {
        val: target,
        duration: 0.6,
        ease: 'power2.out',
        onUpdate: () => {
          if (speedEl) speedEl.textContent = speedState.val.toFixed(1);
        },
      });
    }
  };

  document.querySelectorAll<HTMLButtonElement>('#clayPolyTabs [data-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.tier || '8gb';
      if (!CLAY_TIERS[k]) return;
      tier = CLAY_TIERS[k];
      document.querySelectorAll('#clayPolyTabs [data-tier]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      updateReadout();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    if (!tier.canDflash) {
      tier = CLAY_TIERS['24gb'];
      dflashOn = true;
      document.querySelectorAll<HTMLButtonElement>('#clayPolyTabs [data-tier]').forEach((b) => {
        const is24 = b.dataset.tier === '24gb';
        b.classList.toggle('is-active', is24);
        b.setAttribute('aria-selected', String(is24));
      });
    } else {
      dflashOn = !dflashOn;
    }
    updateReadout();
  });

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 600;
    const h = canvas.clientHeight || 310;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const drawRoundRect = (x: number, y: number, rw: number, rh: number, r: number) => {
    const rad = Math.min(r, rw / 2, rh / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + rw, y, x + rw, y + rh, rad);
    ctx.arcTo(x + rw, y + rh, x, y + rh, rad);
    ctx.arcTo(x, y + rh, x, y, rad);
    ctx.arcTo(x, y, x + rw, y, rad);
    ctx.closePath();
  };

  const render = () => {
    const w = canvas.clientWidth || 600;
    const h = canvas.clientHeight || 310;
    ctx.fillStyle = '#0a1a1a';
    ctx.fillRect(0, 0, w, h);

    const pad = 18;
    const barW = Math.max(120, w - pad * 2);
    const lanes = [
      { label: 'HOT · GPU VRAM', ratio: tier.hot, color: '#ff4d8b', y: 36 },
      { label: 'WARM · SYSTEM RAM', ratio: tier.warm, color: '#e8b94a', y: 98 },
      { label: 'COLD · NVME ZERO-STALL', ratio: tier.cold, color: '#a4d4c5', y: 160 },
    ];

    lanes.forEach((lane, idx) => {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillText(`${lane.label} — ${Math.round(lane.ratio * 100)}%`, pad, lane.y - 8);

      ctx.fillStyle = '#1a2a2a';
      drawRoundRect(pad, lane.y, barW, 28, 14);
      ctx.fill();

      const fillW = Math.max(28, barW * lane.ratio);
      ctx.fillStyle = lane.color;
      drawRoundRect(pad, lane.y, fillW, 28, 14);
      ctx.fill();

      // Tactile rounded clay capsules flowing inside lane
      const pills = Math.max(2, Math.round(lane.ratio * 8));
      const speedMult = 0.25 + (getTarget() / 400) * 0.9;
      for (let i = 0; i < pills; i++) {
        const px = pad + 8 + (((phase * speedMult + i / pills + idx * 0.23) % 1) * Math.max(10, fillW - 24));
        ctx.fillStyle = 'rgba(255, 250, 240, 0.92)';
        ctx.beginPath();
        ctx.arc(px, lane.y + 14, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // BasinKV Smooth Sparse Curve
    const base = h - 22;
    const top = 216;
    ctx.fillStyle = '#b8a4ed';
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText(`BASINKV SPARSE ATTENTION BASIN · ${tier.ctx}`, pad, top - 6);

    ctx.strokeStyle = '#b8a4ed';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const r = i / 40;
      const x = pad + r * barW;
      const bowl = Math.exp(-r * 4.2) * 0.65 + Math.exp(-(1 - r) * 4.6) * 0.7 + 0.14;
      const wave = Math.sin(phase * 3 + i * 0.35) * 2.5;
      const y = base - bowl * (base - top - 6) + wave;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };

  updateReadout();
  mountCanvasLoop(
    canvas,
    ({ isStatic }) => {
      if (!isStatic) phase += 0.015;
      render();
    },
    { onResize: resize }
  );
}

/* --------------------------------------------------------------------------
   3. Module 2: Privacy Airlock Sandbox + Air-Gap 0 B (#airlock)
   -------------------------------------------------------------------------- */
const CLAY_SCENES: Record<string, { raw: string; masked: string; restored: string; bytes: number }> = {
  apikey: {
    raw: 'export STRIPE_KEY=<span class="c-secret">sk_live_7b94c2e18a0f</span>\n# 检查昨日账单同步失败原因并生成修复 Patch',
    masked: 'export STRIPE_KEY=<span class="c-mask">«RAM_SECRET_01»</span>\n# 检查昨日账单同步失败原因并生成修复 Patch',
    restored: '已定位 <span class="c-restore">sk_live_7b94c2e18a0f</span> 对应 Webhook 签名超时，\n补丁已通过 Herdr-Core Diff 视图准备就绪。',
    bytes: 184,
  },
  ip: {
    raw: 'kubectl --server=https://<span class="c-secret">10.24.8.19</span>:6443 get pods\n# 诊断生产集群内存抖动并输出减压方案',
    masked: 'kubectl --server=https://<span class="c-mask">«RAM_IP_01»</span>:6443 get pods\n# 诊断生产集群内存抖动并输出减压方案',
    restored: '目标集群 <span class="c-restore">10.24.8.19</span> 的 worker-03 存在缓存堆积，\n已生成安全减压脚本并等待你的哈希锁确认。',
    bytes: 168,
  },
  project: {
    raw: '汇总 <span class="c-secret">Project-Helios</span> 与 <span class="c-secret">SimplexAI-NDA</span> 会议纪要，\n写入本机 Memory Wiki 供全部 Agent 共享。',
    masked: '汇总 <span class="c-mask">«RAM_PROJ_01»</span> 与 <span class="c-mask">«RAM_NDA_01»</span> 会议纪要，\n写入本机 Memory Wiki 供全部 Agent 共享。',
    restored: '已将 <span class="c-restore">Project-Helios</span> 与 <span class="c-restore">SimplexAI-NDA</span> 决策沉淀至\n~/memory-wiki/2026-q4.md，全员助手已同步。',
    bytes: 152,
  },
};

function initClayAirlock(): void {
  let scene = 'apikey';
  let airgap = false;

  const rawEl = document.getElementById('clayAirRaw');
  const maskedEl = document.getElementById('clayAirMasked');
  const restoredEl = document.getElementById('clayAirRestored');
  const badgeEl = document.getElementById('clayAirlockBadge');
  const btnEl = document.getElementById('clayAirgapBtn');
  const pipeStatus = document.getElementById('clayPipeStatus');
  const pipeLine = document.getElementById('clayPipeLine');
  const pipeBytes = document.getElementById('clayPipeBytes');
  const cloudPane = document.getElementById('clayCloudPane');
  const cloudTitle = document.getElementById('clayCloudPaneTitle');
  const cloudChip = document.getElementById('clayCloudChip');
  const restoreChip = document.getElementById('clayRestoreChip');
  const fourProc = document.getElementById('clayFourProcPill');

  const render = (pulse = false) => {
    const s = CLAY_SCENES[scene];
    if (!s) return;
    if (rawEl) rawEl.innerHTML = s.raw;
    if (restoredEl) restoredEl.innerHTML = s.restored;

    if (airgap) {
      cloudPane?.classList.add('is-blocked');
      pipeStatus?.classList.add('is-locked');
      pipeLine?.classList.add('is-locked');
      if (pipeStatus) pipeStatus.textContent = '0 B 熔断';
      if (pipeBytes) pipeBytes.textContent = '0 B WAN';
      if (cloudTitle) cloudTitle.textContent = '02 · 公网通道已硬阻断';
      if (cloudChip) cloudChip.textContent = '0 B BLOCKED';
      if (maskedEl) {
        maskedEl.textContent = '[AIR-GAP 0 B PURE LOCAL]\n四进程所有公网出站已硬阻断。\n当前请求无缝转交本地 PolyStrata 引擎执行。';
      }
      if (restoreChip) restoreChip.textContent = '本地推理';
      if (badgeEl) badgeEl.textContent = 'Air-Gap 硬锁生效 · 0 B 出站';
      if (btnEl) {
        btnEl.textContent = '解除 Air-Gap 硬锁';
        btnEl.setAttribute('aria-pressed', 'true');
      }
      if (fourProc) fourProc.textContent = '四进程出站状态：全部锁死本机 · 0 B';
    } else {
      cloudPane?.classList.remove('is-blocked');
      pipeStatus?.classList.remove('is-locked');
      pipeLine?.classList.remove('is-locked');
      if (pipeStatus) pipeStatus.textContent = 'RAM 映射';
      if (pipeBytes) pipeBytes.textContent = `${s.bytes} B`;
      if (cloudTitle) cloudTitle.textContent = '02 · 出站占位符载荷';
      if (cloudChip) cloudChip.textContent = '零明文泄露';
      if (maskedEl) maskedEl.innerHTML = s.masked;
      if (restoreChip) restoreChip.textContent = '1.4 ms SSE';
      if (badgeEl) badgeEl.textContent = `脱敏气闸运行中 · ${s.bytes} B`;
      if (btnEl) {
        btnEl.textContent = '开启 Air-Gap 0 B 纯本地硬锁';
        btnEl.setAttribute('aria-pressed', 'false');
      }
      if (fourProc) fourProc.textContent = '四进程出站状态：仅 Airlock 代理脱敏中继';
    }

    if (pulse && !prefersReducedMotion && restoredEl) {
      gsap.fromTo(restoredEl, { opacity: 0.35, y: 6 }, { opacity: 1, y: 0, duration: 0.4 });
    }
  };

  document.querySelectorAll<HTMLButtonElement>('#clayAirlockTabs [data-scene]').forEach((btn) => {
    btn.addEventListener('click', () => {
      scene = btn.dataset.scene || 'apikey';
      document.querySelectorAll('#clayAirlockTabs [data-scene]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('category-tab-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      render(true);
    });
  });

  btnEl?.addEventListener('click', () => {
    airgap = !airgap;
    render(true);
  });

  render(false);
}

/* --------------------------------------------------------------------------
   4. Module 3: 6-Tier Hardware Enrichment Table + LoCoMo 95.0% (#benchmarks)
   -------------------------------------------------------------------------- */
const HW_DATA = [
  { tier: 'Mac 16 GB', os: 'mac', model: 'Spark-X2.6-4B Q4_K_M', toks: 41, simplex: 31.5, equiv: '≈ Gemini 2.5 Pro' },
  { tier: 'Mac 24 GB', os: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', toks: 29.9, simplex: 53.4, equiv: '≈ Claude Sonnet 4.6' },
  { tier: 'Mac 32 GB', os: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', toks: 30, simplex: 54.2, equiv: '≈ Claude Sonnet 4.6' },
  { tier: 'NVIDIA 8 GB + 32 GB', os: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', toks: 50, simplex: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { tier: 'NVIDIA 12 GB + 32 GB', os: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', toks: 68, simplex: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { tier: 'NVIDIA 24 GB + 64 GB', os: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', toks: 128.5, simplex: 58.8, equiv: '≈ Claude Opus 4.6' },
];

const LOCOMO_LIST = [
  { name: 'LingerX Memory Wiki', pct: 95.0, top: true },
  { name: 'Zep', pct: 94.7, top: false },
  { name: 'Mem0', pct: 92.5, top: false },
  { name: 'Hindsight', pct: 92.0, top: false },
  { name: 'GPT-4o-mini', pct: 72.9, top: false },
  { name: 'OpenAI Memory', pct: 52.9, top: false },
];

const LINGER_LIST = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', pct: 55.6, label: '55.6% (20/36)', top: true },
  { name: 'GPT-5.6-Sol', pct: 41.7, label: '41.7%', top: false },
  { name: 'GPT-5.6-Luna', pct: 22.2, label: '22.2%', top: false },
];

function initClayBenchmarks(): void {
  const body = document.getElementById('clayBenchBody');
  const renderTable = (filter: string) => {
    if (!body) return;
    const rows = filter === 'all' ? HW_DATA : HW_DATA.filter((r) => r.os === filter);
    body.innerHTML = rows
      .map(
        (r) => `
      <div class="enrichment-row">
        <div class="en-tier">${r.tier}</div>
        <div class="en-model">${r.model}</div>
        <div class="en-bar-wrap">
          <div class="en-track"><div class="en-fill" data-w="${Math.min(100, (r.toks / 135) * 100).toFixed(1)}"></div></div>
          <span class="en-toks">${r.toks} tok/s</span>
        </div>
        <div class="en-simplex">${r.simplex.toFixed(1)}</div>
        <div class="en-equiv">${r.equiv}</div>
      </div>`
      )
      .join('');

    body.querySelectorAll<HTMLElement>('.en-fill').forEach((bar, i) => {
      const target = `${bar.dataset.w || '0'}%`;
      if (prefersReducedMotion) bar.style.width = target;
      else gsap.fromTo(bar, { width: '0%' }, { width: target, duration: 0.55, delay: i * 0.04, ease: 'power2.out' });
    });
  };

  document.querySelectorAll<HTMLButtonElement>('#clayBenchTabs [data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter || 'all';
      document.querySelectorAll('#clayBenchTabs [data-filter]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('category-tab-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderTable(f);
    });
  });

  renderTable('all');

  const locomoEl = document.getElementById('clayLocomoList');
  if (locomoEl) {
    locomoEl.innerHTML = LOCOMO_LIST.map(
      (i) => `
      <div>
        <div class="f-bar-head ${i.top ? 'is-top' : ''}"><span>${i.name}</span><span>${i.pct.toFixed(1)}%</span></div>
        <div class="f-bar-track"><div class="f-bar-fill ${i.top ? 'is-top' : ''}" style="width:${i.pct}%"></div></div>
      </div>`
    ).join('');
  }

  const lingerEl = document.getElementById('clayLingerList');
  if (lingerEl) {
    lingerEl.innerHTML = LINGER_LIST.map(
      (i) => `
      <div>
        <div class="f-bar-head ${i.top ? 'is-top' : ''}"><span>${i.name}</span><span>${i.label}</span></div>
        <div class="f-bar-track"><div class="f-bar-fill ${i.top ? 'is-top' : ''}" style="width:${i.pct}%"></div></div>
      </div>`
    ).join('');
  }
}

/* --------------------------------------------------------------------------
   5. Module 4: Install Desk + Ed25519 Dry-Run + SHA-256 Approval Lock (#install)
   -------------------------------------------------------------------------- */
const OS_MAP: Record<string, { badge: string; cmd: string; note: string }> = {
  macos: {
    badge: 'macOS Apple Silicon · .dmg',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '支持 LINGERX_DRY_RUN=1 零副作用预检 · 免 sudo · 强制 SHA-256 校验 · 保留 ~/.lingerx。',
  },
  windows: {
    badge: 'Windows x64 · setup.exe / portable.zip',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '内置 PowerShell & Git Bash，无需 WSL，免 UAC 提权，一键完成边缘 Ed25519 验签。',
  },
  linux: {
    badge: 'Linux x64 · .tar.gz / Docker Compose',
    cmd: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '提供原生二进制归档与 Docker Compose 方案，零 Root 依赖即可启动四进程本地集群。',
  },
  mobile: {
    badge: 'Android .apk & iOS TestFlight',
    cmd: 'open https://lingerx.oldwinter.top/download#mobile',
    note: '原生移动端伴侣，随时随地一键审批 SHA-256 外发哈希锁与远程接管 Live Center。',
  },
};

async function sha256Hex(str: string): Promise<string> {
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0').repeat(8);
}

function initClayInstall(): void {
  let os = 'macos';
  const badge = document.getElementById('clayOsBadge');
  const cmd = document.getElementById('clayInstallCmd');
  const note = document.getElementById('clayOsNote');
  const copyBtn = document.getElementById('clayCopyBtn');

  const sync = () => {
    const item = OS_MAP[os];
    if (!item) return;
    if (badge) badge.textContent = item.badge;
    if (cmd) cmd.textContent = item.cmd;
    if (note) note.textContent = item.note;
  };

  document.querySelectorAll<HTMLButtonElement>('#clayPlatformTabs [data-os]').forEach((btn) => {
    btn.addEventListener('click', () => {
      os = btn.dataset.os || 'macos';
      document.querySelectorAll('#clayPlatformTabs [data-os]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('category-tab-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      sync();
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(OS_MAP[os]?.cmd || '');
    } catch {
      // ignore clipboard restriction
    }
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1500);
  });
  sync();

  // Dry-run verifier
  const dryBtn = document.getElementById('clayDryRunBtn');
  const dryOut = document.getElementById('clayDryRunOut');
  let timers: number[] = [];

  dryBtn?.addEventListener('click', () => {
    if (!dryOut) return;
    timers.forEach((id) => clearTimeout(id));
    timers = [];
    dryOut.innerHTML = '';

    const steps = [
      { cls: '', txt: '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh' },
      { cls: 'out-muted', txt: '→ Connecting Cloudflare Worker Ed25519 release edge...' },
      { cls: 'out-muted', txt: '→ Checking pinned key: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: 'out-ok', txt: '✓ Ed25519 signature PASS (Fail-Closed enforced).' },
      { cls: 'out-ok', txt: '✓ SHA-256 verified · ~/.lingerx untouched · DRY_RUN exited 0.' },
    ];

    steps.forEach((st, idx) => {
      const id = window.setTimeout(() => {
        const div = document.createElement('div');
        div.className = st.cls;
        div.textContent = st.txt;
        dryOut.appendChild(div);
      }, prefersReducedMotion ? 0 : idx * 220);
      timers.push(id);
    });
  });

  // SHA-256 Approval Lock Card
  const CLEAN = '{"action":"send_pr_comment","repo":"oldwinter/linger","cost":"0.00 CNY","airlock":"pass"}';
  const TAMPERED = '{"action":"send_pr_comment","repo":"oldwinter/linger","cost":"9.00 CNY","airlock":"pass"}';

  const pill = document.getElementById('clayApprovalPill');
  const payloadEl = document.getElementById('clayPayloadView');
  const approvedEl = document.getElementById('clayApprovedHash');
  const liveEl = document.getElementById('clayLiveHash');
  const msgEl = document.getElementById('clayApprovalMsg');

  let cleanHash = '';
  let badHash = '';

  void (async () => {
    cleanHash = await sha256Hex(CLEAN);
    badHash = await sha256Hex(TAMPERED);
    if (approvedEl) approvedEl.textContent = cleanHash;
    if (liveEl) liveEl.textContent = cleanHash;
  })();

  const setStatus = (mode: 'pending' | 'approved' | 'tampered') => {
    if (pill) pill.dataset.state = mode;
    if (mode === 'pending') {
      if (pill) pill.textContent = '待人工审批';
      if (payloadEl) payloadEl.textContent = CLEAN;
      if (liveEl) {
        liveEl.textContent = cleanHash;
        liveEl.classList.remove('is-bad');
      }
      if (msgEl) msgEl.textContent = '演示步骤：先点击“批准并锁定哈希”，再点击“模拟 1 字节篡改”查看即时熔断。';
    } else if (mode === 'approved') {
      if (pill) pill.textContent = '哈希锁定已放行 ✓';
      if (payloadEl) payloadEl.textContent = CLEAN;
      if (liveEl) {
        liveEl.textContent = cleanHash;
        liveEl.classList.remove('is-bad');
      }
      if (msgEl) msgEl.textContent = '已签署并锁定 SHA-256 摘要：外发网关仅放行与该哈希逐字节一致的载荷。';
    } else {
      if (pill) pill.textContent = '1 字节篡改 · 已熔断';
      if (payloadEl) payloadEl.textContent = TAMPERED;
      if (liveEl) {
        liveEl.textContent = badHash;
        liveEl.classList.add('is-bad');
      }
      if (msgEl) msgEl.textContent = '熔断拦截！载荷仅发生 1 字节变化（0.00 → 9.00），SHA-256 失配，外发请求立即终止。';
    }
  };

  document.getElementById('clayApproveBtn')?.addEventListener('click', () => setStatus('approved'));
  document.getElementById('clayTamperBtn')?.addEventListener('click', () => setStatus('tampered'));
  document.getElementById('clayResetBtn')?.addEventListener('click', () => setStatus('pending'));
}

/* --------------------------------------------------------------------------
   6. Mobile Drawer & Gentle Scroll Reveals
   -------------------------------------------------------------------------- */
function initClayChrome(): void {
  const toggle = document.getElementById('mobileToggleBtn');
  const drawer = document.getElementById('mobileDrawer');
  toggle?.addEventListener('click', () => {
    if (!drawer) return;
    const closed = drawer.hasAttribute('hidden');
    if (closed) drawer.removeAttribute('hidden');
    else drawer.setAttribute('hidden', '');
    toggle.setAttribute('aria-expanded', String(closed));
  });

  drawer?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      drawer.setAttribute('hidden', '');
      toggle?.setAttribute('aria-expanded', 'false');
    });
  });

  if (!prefersReducedMotion) {
    gsap.utils.toArray<HTMLElement>('.reveal-card').forEach((card, idx) => {
      gsap.fromTo(
        card,
        { y: 18, opacity: 0.92 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          delay: (idx % 3) * 0.06,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 90%',
            once: true,
          },
        }
      );
    });
  }
}

initClayHeroCanvas();
initClayPolyStrata();
initClayAirlock();
initClayBenchmarks();
initClayInstall();
initClayChrome();

import './styles.css';
import { mountCanvasLoop, prefersReducedMotion as isReducedMotion } from '@shared/motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   1. Hero Canvas: Full-Bleed Motorsport Telemetry & Carbon Wind-Tunnel Sweep
   -------------------------------------------------------------------------- */
function initBmwHeroCanvas(): void {
  const canvas = document.getElementById('bmwHeroCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let t = 0;
  let paused = isReducedMotion();

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth || window.innerWidth;
    h = canvas.clientHeight || 610;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const toggleBtn = document.getElementById('bmwHeroToggleBtn');
  const toggleIcon = document.getElementById('bmwHeroToggleIcon');
  const syncToggleBtn = () => {
    toggleBtn?.setAttribute('aria-pressed', String(paused));
    if (toggleIcon) toggleIcon.textContent = paused ? '▶' : '❚❚';
  };
  syncToggleBtn();

  const draw = () => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    // Subtle directional carbon-weave studio reflection lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;
    const step = 36;
    const shift = (t * 24) % step;
    for (let x = -h; x < w + h; x += step) {
      ctx.beginPath();
      ctx.moveTo(x + shift, 0);
      ctx.lineTo(x + shift - h * 0.45, h);
      ctx.stroke();
    }

    // Precision motorsport wind-tunnel aerodynamic streamlines on right studio bay
    const originY = h * 0.52;

    for (let i = 0; i < 9; i++) {
      const offset = (i - 4) * 26;
      ctx.beginPath();
      ctx.strokeStyle = i === 4 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.08)';
      ctx.lineWidth = i === 4 ? 1.5 : 1;
      for (let x = w * 0.25; x <= w; x += 22) {
        const norm = (x - w * 0.25) / (w * 0.75);
        const aeroLift = Math.sin(norm * Math.PI * 1.4 - t * 1.6 + i * 0.25) * (16 + Math.abs(offset) * 0.2);
        const y = originY + offset + aeroLift * norm;
        if (x === w * 0.25) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // M Tricolor razor-sharp diagonal light-blade signature (brand identity accent)
    const isNarrow = w < 768;
    const blades = [
      { color: '#0066b1', dx: 0 },
      { color: '#1c69d4', dx: 14 },
      { color: '#e22718', dx: 28 },
    ];
    const bladeX = (isNarrow ? w * 0.94 : w * 0.8) + Math.sin(t * 0.55) * (isNarrow ? 6 : 18);
    blades.forEach((b) => {
      ctx.save();
      ctx.strokeStyle = b.color;
      ctx.lineWidth = isNarrow ? 3.5 : 5;
      ctx.globalAlpha = isNarrow ? 0.45 : 0.88;
      ctx.beginPath();
      ctx.moveTo(bladeX + b.dx + 120, 0);
      ctx.lineTo(bladeX + b.dx - 110, h);
      ctx.stroke();
      ctx.restore();
    });

    // Precision digital RPM / tok/s concentric arc on desktop right-hand studio bay
    if (isNarrow) return;
    const arcR = Math.min(w * 0.22, 185);
    const arcCx = w * 0.76;
    const arcCy = h * 0.52;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(arcCx, arcCy, arcR, Math.PI * 0.78, Math.PI * 2.22);
    ctx.stroke();

    const sweep = Math.PI * 0.78 + (Math.PI * 1.32) * (0.76 + Math.sin(t * 1.1) * 0.12);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(arcCx, arcCy, arcR, Math.PI * 0.78, sweep);
    ctx.stroke();

    // Redline sector at peak 399 tok/s
    ctx.strokeStyle = '#e22718';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(arcCx, arcCy, arcR + 9, Math.PI * 1.92, Math.PI * 2.22);
    ctx.stroke();

    // Crisp motorsport tick marks
    for (let k = 0; k <= 24; k++) {
      const ang = Math.PI * 0.78 + (k / 24) * (Math.PI * 1.44);
      const r1 = arcR - (k % 4 === 0 ? 12 : 6);
      const r2 = arcR - 2;
      ctx.strokeStyle = k > 20 ? '#e22718' : 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = k % 4 === 0 ? 1.6 : 1;
      ctx.beginPath();
      ctx.moveTo(arcCx + Math.cos(ang) * r1, arcCy + Math.sin(ang) * r1);
      ctx.lineTo(arcCx + Math.cos(ang) * r2, arcCy + Math.sin(ang) * r2);
      ctx.stroke();
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 28px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('399', arcCx, arcCy + 4);
    ctx.fillStyle = '#bbbbbb';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillText('PEAK TOK/S · DFLASH2', arcCx, arcCy + 24);
    ctx.textAlign = 'left';
  };

  const heroLoop = mountCanvasLoop(
    canvas,
    ({ isStatic }) => {
      if (!isStatic) t += 0.016;
      draw();
    },
    { onResize: resize, paused }
  );

  toggleBtn?.addEventListener('click', () => {
    paused = !paused;
    syncToggleBtn();
    heroLoop.setPaused(paused);
  });
}

/* --------------------------------------------------------------------------
   2. Module 1: PolyStrata Motorsport Telemetry Cockpit (#polystrata)
   -------------------------------------------------------------------------- */
interface BmwMode {
  title: string;
  model: string;
  hw: string;
  ctx: string;
  split: string;
  base: number;
  boost: number;
  hasBoost: boolean;
  hot: number;
  warm: number;
  cold: number;
  desc: string;
}

const BMW_MODES: Record<string, BmwMode> = {
  '8gb': {
    title: 'M-TELEMETRY · QWEN4-35B-A3B · 128K BASINKV',
    model: 'Qwen4-35B-A3B',
    hw: '8 GB VRAM 消费级显卡',
    ctx: '128K 稀疏卸载',
    split: '62% / 28% / 10%',
    base: 88.4,
    boost: 94.0,
    hasBoost: false,
    hot: 0.62,
    warm: 0.28,
    cold: 0.1,
    desc: '消费级 8 GB 显存运行 Qwen4-35B-A3B，BasinKV 稀疏长上下文卸载稳跑 128K，实测 82–94 tok/s。',
  },
  '12gb': {
    title: 'M-TELEMETRY · 125B QWEN3.8-FLASH-NEXT · 3-TIER MOE',
    model: 'Qwen3.8-Flash-Next (125B)',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    ctx: '128K 热温冷三级协同',
    split: '34% / 52% / 14%',
    base: 45.5,
    boost: 45.5,
    hasBoost: false,
    hot: 0.34,
    warm: 0.52,
    cold: 0.14,
    desc: 'RTX 3060 12 GB + 64 GB RAM 跑出 125B Claude 级旗舰模型 45.5 tok/s；热专家锁死 VRAM，温专家协同内存，冷专家 NVMe 零阻塞调入。',
  },
  '24gb': {
    title: 'M-TELEMETRY · RTX 4090 D 24 GB · 256K + DFLASH2',
    model: 'Qwen4-35B-A3B + DFlash2',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    ctx: '256K 稀疏上下文',
    split: '82% / 14% / 4%',
    base: 191.0,
    boost: 399.0,
    hasBoost: true,
    hot: 0.82,
    warm: 0.14,
    cold: 0.04,
    desc: 'RTX 4090 D 24 GB 在 256K 上下文下实测 131–191 tok/s；激活 DFlash2 投机解码后瞬间突破至 399 tok/s 峰值。',
  },
  m5: {
    title: 'M-TELEMETRY · APPLE M5 ULTRA · 256K UNIFIED',
    model: 'Qwen4-35B-A3B (Metal)',
    hw: 'Apple M5 Ultra 统一内存',
    ctx: '256K 全程稳定 105 tok/s',
    split: '90% / 8% / 2%',
    base: 105.0,
    boost: 105.0,
    hasBoost: false,
    hot: 0.9,
    warm: 0.08,
    cold: 0.02,
    desc: 'Apple M5 Ultra 统一内存协同 BasinKV 稀疏卸载，在 256K 超长上下文窗口下全程稳跑 105 tok/s。',
  },
};

function initBmwPolyStrata(): void {
  const canvas = document.getElementById('bmwPolyCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let mode = BMW_MODES['8gb'];
  let boostOn = true;
  let phase = 0;

  const titleEl = document.getElementById('bmwCockpitTitle');
  const speedEl = document.getElementById('bmwSpeedVal');
  const descEl = document.getElementById('bmwModeDesc');
  const modelEl = document.getElementById('bmwModelVal');
  const hwEl = document.getElementById('bmwHwVal');
  const ctxEl = document.getElementById('bmwCtxVal');
  const splitEl = document.getElementById('bmwSplitVal');
  const dflashBtn = document.getElementById('bmwDflashBtn');
  const dflashLabel = document.getElementById('bmwDflashLabel');

  const speedProxy = { val: mode.base };
  const targetVal = () => (mode.hasBoost && boostOn ? mode.boost : mode.base);

  const sync = () => {
    if (titleEl) titleEl.textContent = mode.title;
    if (descEl) descEl.textContent = mode.desc;
    if (modelEl) modelEl.textContent = mode.model;
    if (hwEl) hwEl.textContent = mode.hw;
    if (ctxEl) ctxEl.textContent = mode.ctx;
    if (splitEl) splitEl.textContent = mode.split;
    if (dflashLabel) {
      dflashLabel.textContent = mode.hasBoost
        ? `DFLASH2 BOOST: ${boostOn ? 'ON (399 TOK/S)' : 'OFF (191 TOK/S)'} →`
        : 'ENGAGE 4090 D + DFLASH2 →';
    }
    dflashBtn?.setAttribute('aria-pressed', String(mode.hasBoost && boostOn));

    const next = targetVal();
    if (prefersReducedMotion) {
      speedProxy.val = next;
      if (speedEl) speedEl.textContent = next.toFixed(1);
    } else {
      gsap.to(speedProxy, {
        val: next,
        duration: 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          if (speedEl) speedEl.textContent = speedProxy.val.toFixed(1);
        },
      });
    }
  };

  document.querySelectorAll<HTMLButtonElement>('#bmwPolyTabs [data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.mode || '8gb';
      if (!BMW_MODES[k]) return;
      mode = BMW_MODES[k];
      document.querySelectorAll('#bmwPolyTabs [data-mode]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('category-tab-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      sync();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    if (!mode.hasBoost) {
      mode = BMW_MODES['24gb'];
      boostOn = true;
      document.querySelectorAll<HTMLButtonElement>('#bmwPolyTabs [data-mode]').forEach((b) => {
        const is24 = b.dataset.mode === '24gb';
        b.classList.toggle('category-tab-active', is24);
        b.setAttribute('aria-selected', String(is24));
      });
    } else {
      boostOn = !boostOn;
    }
    sync();
  });

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 640;
    const h = canvas.clientHeight || 340;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const draw = () => {
    const w = canvas.clientWidth || 640;
    const h = canvas.clientHeight || 340;
    ctx.fillStyle = '#0d0d0d';
    ctx.fillRect(0, 0, w, h);

    // Technical millimeter grid
    ctx.strokeStyle = '#1b1b1b';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    const pad = 22;
    const barW = Math.max(120, w - pad * 2);

    const bars = [
      { label: 'STAGE 01 · HOT EXPERTS (GPU VRAM)', ratio: mode.hot, color: '#e22718', y: 44 },
      { label: 'STAGE 02 · WARM EXPERTS (SYSTEM RAM)', ratio: mode.warm, color: '#1c69d4', y: 108 },
      { label: 'STAGE 03 · COLD EXPERTS (NVME ZERO-STALL)', ratio: mode.cold, color: '#0066b1', y: 172 },
    ];

    bars.forEach((b, idx) => {
      ctx.fillStyle = '#bbbbbb';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillText(`${b.label} — ${Math.round(b.ratio * 100)}%`, pad, b.y - 10);

      // Sharp 0px background rail
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(pad, b.y, barW, 20);

      // Active segmented telemetry fill
      const fillW = barW * b.ratio;
      ctx.fillStyle = b.color;
      ctx.fillRect(pad, b.y, fillW, 20);

      // High-velocity telemetry ticks gliding across rail
      const count = Math.max(3, Math.round(b.ratio * 10));
      const vel = 0.25 + (targetVal() / 400) * 1.1;
      for (let i = 0; i < count; i++) {
        const px = pad + (((phase * vel + i / count + idx * 0.19) % 1) * fillW);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px, b.y + 3, 4, 14);
      }
    });

    // BasinKV Sparse Context Curve (motorsport torque-curve style)
    const topY = 226;
    const botY = h - 22;
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillText(`BASINKV SPARSE ATTENTION TELEMETRY · ${mode.ctx.toUpperCase()}`, pad, topY - 6);

    ctx.strokeStyle = '#3c3c3c';
    ctx.beginPath();
    ctx.moveTo(pad, botY);
    ctx.lineTo(w - pad, botY);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const r = i / 48;
      const x = pad + r * barW;
      const shape = Math.exp(-r * 4.4) * 0.62 + Math.exp(-(1 - r) * 5.0) * 0.72 + 0.12;
      const pulse = Math.sin(phase * 3.4 + i * 0.32) * 2;
      const y = botY - shape * (botY - topY - 8) + pulse;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };

  sync();
  mountCanvasLoop(
    canvas,
    ({ isStatic }) => {
      if (!isStatic) phase += 0.016;
      draw();
    },
    { onResize: resize }
  );
}

/* --------------------------------------------------------------------------
   3. Module 2: Privacy Airlock & Air-Gap 0 B Kill-Switch (#airlock)
   -------------------------------------------------------------------------- */
const BMW_CASES: Record<string, { raw: string; masked: string; restored: string; bytes: number }> = {
  key: {
    raw: 'HEADER="Authorization: Bearer <span class="m-secret">sk-prod-92fe0a71c4b8</span>"\ncurl -s https://telemetry.corp.internal/v1/jobs\n# 诊断鉴权异常并生成安全轮换脚本',
    masked: 'HEADER="Authorization: Bearer <span class="m-mask">«RAM_KEY_01»</span>"\ncurl -s https://<span class="m-mask">«RAM_HOST_01»</span>/v1/jobs\n# 诊断鉴权异常并生成安全轮换脚本',
    restored: '已定位密钥 <span class="m-restore">sk-prod-92fe0a71c4b8</span> 触发权限策略，\n已在本地生成 Fill-Not-Reveal 轮换脚本，待哈希锁放行。',
    bytes: 184,
  },
  ip: {
    raw: 'ssh admin@<span class="m-secret">10.24.8.19</span> "systemctl status linger-worker"\n# 排查 10.24.8.19 节点 GPU 显存碎片与进程归因',
    masked: 'ssh admin@<span class="m-mask">«RAM_IP_01»</span> "systemctl status linger-worker"\n# 排查 <span class="m-mask">«RAM_IP_01»</span> 节点 GPU 显存碎片与进程归因',
    restored: '节点 <span class="m-restore">10.24.8.19</span> 四级进程归因显示冷缓存占 5.4 GB，\n执行一键安全减压可回收内存且不中断活跃 Agent。',
    bytes: 164,
  },
  codename: {
    raw: '整理 <span class="m-secret">Project-Helios-M</span> 架构评审结论：\n目标延迟 <span class="m-secret">12 ms</span>，写入本机 Memory Wiki。',
    masked: '整理 <span class="m-mask">«RAM_PROJ_01»</span> 架构评审结论：\n目标延迟 <span class="m-mask">«RAM_METRIC_01»</span>，写入本机 Memory Wiki。',
    restored: '已将 <span class="m-restore">Project-Helios-M</span>（目标 <span class="m-restore">12 ms</span>）\n归档至本机 Markdown 知识图谱，全员 Agent 立即可检索。',
    bytes: 146,
  },
};

function initBmwAirlock(): void {
  let current = 'key';
  let airgap = false;

  const rawEl = document.getElementById('bmwAirRaw');
  const maskedEl = document.getElementById('bmwAirMasked');
  const restoredEl = document.getElementById('bmwAirRestored');
  const meterEl = document.getElementById('bmwAirlockMeter');
  const btnEl = document.getElementById('bmwAirgapBtn');
  const cloudCell = document.getElementById('bmwAirCloudCell');
  const cloudTitle = document.getElementById('bmwAirCloudTitle');
  const cloudStatus = document.getElementById('bmwAirCloudStatus');
  const restoreStatus = document.getElementById('bmwAirRestoreStatus');
  const fourProc = document.getElementById('bmwFourProcStatus');

  const render = (animate = false) => {
    const c = BMW_CASES[current];
    if (!c) return;
    if (rawEl) rawEl.innerHTML = c.raw;
    if (restoredEl) restoredEl.innerHTML = c.restored;

    if (airgap) {
      cloudCell?.classList.add('is-severed');
      meterEl?.classList.add('is-airgap');
      if (meterEl) meterEl.textContent = 'AIR-GAP HARD LOCK · 0 B';
      if (btnEl) {
        btnEl.textContent = 'DISENGAGE AIR-GAP LOCK';
        btnEl.setAttribute('aria-pressed', 'true');
      }
      if (cloudTitle) cloudTitle.textContent = '02 · WAN LINK SEVERED';
      if (cloudStatus) cloudStatus.textContent = '0 B BLOCKED';
      if (maskedEl) {
        maskedEl.textContent =
          '[AIR-GAP 0 B KILL-SWITCH ENGAGED]\n四进程公网出站已硬阻断归零 (0 B)。\n当前推理完全由本地 PolyStrata 引擎接管。';
      }
      if (restoreStatus) restoreStatus.textContent = 'LOCAL ENGINE';
      if (fourProc) fourProc.textContent = '4 LOCAL PROCESSES · 0 B WAN EGRESS';
    } else {
      cloudCell?.classList.remove('is-severed');
      meterEl?.classList.remove('is-airgap');
      if (meterEl) meterEl.textContent = `MASKED RELAY · ${c.bytes} B`;
      if (btnEl) {
        btnEl.textContent = 'ENGAGE AIR-GAP 0 B LOCK';
        btnEl.setAttribute('aria-pressed', 'false');
      }
      if (cloudTitle) cloudTitle.textContent = '02 · REDACTED WIRE PAYLOAD';
      if (cloudStatus) cloudStatus.textContent = `${c.bytes} B MASKED`;
      if (maskedEl) maskedEl.innerHTML = c.masked;
      if (restoreStatus) restoreStatus.textContent = '1.4 MS IN-RAM';
      if (fourProc) fourProc.textContent = `3 LOCAL + 1 MASKED PROXY (${c.bytes} B)`;
    }

    if (animate && !prefersReducedMotion && restoredEl) {
      gsap.fromTo(restoredEl, { opacity: 0.3, y: 6 }, { opacity: 1, y: 0, duration: 0.4 });
    }
  };

  document.querySelectorAll<HTMLButtonElement>('#bmwAirTabs [data-case]').forEach((btn) => {
    btn.addEventListener('click', () => {
      current = btn.dataset.case || 'key';
      document.querySelectorAll('#bmwAirTabs [data-case]').forEach((b) => {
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
   4. Module 3: 6-Tier Carbon-Spec Benchmarks + LoCoMo 95.0% (#benchmarks)
   -------------------------------------------------------------------------- */
const SPEC_ROWS = [
  { tier: 'Mac 16 GB', os: 'mac', model: 'Spark-X2.6-4B Q4_K_M', toks: 41, simplex: 31.5, equiv: '≈ Gemini 2.5 Pro' },
  { tier: 'Mac 24 GB', os: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', toks: 29.9, simplex: 53.4, equiv: '≈ Claude Sonnet 4.6' },
  { tier: 'Mac 32 GB', os: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', toks: 30, simplex: 54.2, equiv: '≈ Claude Sonnet 4.6' },
  { tier: 'NVIDIA 8 GB + 32 GB', os: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', toks: 50, simplex: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { tier: 'NVIDIA 12 GB + 32 GB', os: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', toks: 68, simplex: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { tier: 'NVIDIA 24 GB + 64 GB', os: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', toks: 128.5, simplex: 58.8, equiv: '≈ Claude Opus 4.6' },
];

const LOCOMO = [
  { name: 'LingerX Memory Wiki', pct: 95.0, first: true },
  { name: 'Zep', pct: 94.7, first: false },
  { name: 'Mem0', pct: 92.5, first: false },
  { name: 'Hindsight', pct: 92.0, first: false },
  { name: 'GPT-4o-mini', pct: 72.9, first: false },
  { name: 'OpenAI Memory', pct: 52.9, first: false },
];

const LINGER_BENCH = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', pct: 55.6, label: '55.6% (20/36)', first: true },
  { name: 'GPT-5.6-Sol', pct: 41.7, label: '41.7%', first: false },
  { name: 'GPT-5.6-Luna', pct: 22.2, label: '22.2%', first: false },
];

function initBmwBenchmarks(): void {
  const body = document.getElementById('bmwBenchBody');

  const render = (platform: string) => {
    if (!body) return;
    const list = platform === 'all' ? SPEC_ROWS : SPEC_ROWS.filter((r) => r.os === platform);
    body.innerHTML = list
      .map(
        (r) => `
      <div class="carbon-row">
        <div class="c-tier">${r.tier}</div>
        <div class="c-model">${r.model}</div>
        <div class="c-bar-cell">
          <div class="c-bar-track"><div class="c-bar-fill" data-w="${Math.min(100, (r.toks / 135) * 100).toFixed(1)}"></div></div>
          <span class="c-toks">${r.toks} tok/s</span>
        </div>
        <div class="c-score">${r.simplex.toFixed(1)}</div>
        <div class="c-equiv">${r.equiv}</div>
      </div>`
      )
      .join('');

    body.querySelectorAll<HTMLElement>('.c-bar-fill').forEach((bar, i) => {
      const target = `${bar.dataset.w || '0'}%`;
      if (prefersReducedMotion) bar.style.width = target;
      else gsap.fromTo(bar, { width: '0%' }, { width: target, duration: 0.55, delay: i * 0.04, ease: 'power2.out' });
    });
  };

  document.querySelectorAll<HTMLButtonElement>('#bmwBenchTabs [data-platform]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.platform || 'all';
      document.querySelectorAll('#bmwBenchTabs [data-platform]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('category-tab-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      render(p);
    });
  });

  render('all');

  const locomoEl = document.getElementById('bmwLocomoBars');
  if (locomoEl) {
    locomoEl.innerHTML = LOCOMO.map(
      (i) => `
      <div>
        <div class="m-bar-head ${i.first ? 'is-first' : ''}"><span>${i.name}</span><span>${i.pct.toFixed(1)}%</span></div>
        <div class="m-bar-track"><div class="m-bar-fill ${i.first ? 'is-first' : ''}" style="width:${i.pct}%"></div></div>
      </div>`
    ).join('');
  }

  const lingerEl = document.getElementById('bmwLingerBars');
  if (lingerEl) {
    lingerEl.innerHTML = LINGER_BENCH.map(
      (i) => `
      <div>
        <div class="m-bar-head ${i.first ? 'is-first' : ''}"><span>${i.name}</span><span>${i.label}</span></div>
        <div class="m-bar-track"><div class="m-bar-fill ${i.first ? 'is-first' : ''}" style="width:${i.pct}%"></div></div>
      </div>`
    ).join('');
  }
}

/* --------------------------------------------------------------------------
   5. Module 4: Install + Ed25519 Fail-Closed + SHA-256 Lock (#install)
   -------------------------------------------------------------------------- */
const BMW_OS: Record<string, { meta: string; cmd: string; note: string }> = {
  macos: {
    meta: 'MACOS APPLE SILICON · .DMG · NO SUDO · SHA-256 ENFORCED',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '支持 LINGERX_DRY_RUN=1 零副作用预检，免 sudo，升级完整保留本地 ~/.lingerx 数据。',
  },
  windows: {
    meta: 'WINDOWS X64 · SETUP.EXE / PORTABLE.ZIP · NO WSL · NO UAC',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '内置 PowerShell & Git Bash，无需 WSL 与管理员 UAC，默认执行 Ed25519 + SHA-256 验签。',
  },
  linux: {
    meta: 'LINUX X64 · .TAR.GZ / DOCKER COMPOSE · FAIL-CLOSED',
    cmd: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '提供原生二进制归档与 Docker Compose 编排，免 root 权限部署四进程本地代理集群。',
  },
  mobile: {
    meta: 'MOBILE COMPANION · ANDROID .APK & IOS TESTFLIGHT',
    cmd: 'open https://lingerx.oldwinter.top/download#mobile',
    note: 'Android 原生 .apk 与 iOS TestFlight，随时远程批准 SHA-256 载荷哈希锁与监控 Live Center。',
  },
};

async function digestSha256(str: string): Promise<string> {
  if (window.crypto?.subtle) {
    const out = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(out))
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

function initBmwInstall(): void {
  let os = 'macos';
  const metaEl = document.getElementById('bmwOsMeta');
  const cmdEl = document.getElementById('bmwInstallCmd');
  const noteEl = document.getElementById('bmwOsNote');
  const copyBtn = document.getElementById('bmwCopyBtn');

  const sync = () => {
    const d = BMW_OS[os];
    if (!d) return;
    if (metaEl) metaEl.textContent = d.meta;
    if (cmdEl) cmdEl.textContent = d.cmd;
    if (noteEl) noteEl.textContent = d.note;
  };

  document.querySelectorAll<HTMLButtonElement>('#bmwOsTabs [data-os]').forEach((btn) => {
    btn.addEventListener('click', () => {
      os = btn.dataset.os || 'macos';
      document.querySelectorAll('#bmwOsTabs [data-os]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('category-tab-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      sync();
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(BMW_OS[os]?.cmd || '');
    } catch {
      // ignore
    }
    copyBtn.textContent = 'COPIED ✓';
    window.setTimeout(() => {
      copyBtn.textContent = 'COPY COMMAND →';
    }, 1500);
  });
  sync();

  // Dry-Run Ed25519
  const dryBtn = document.getElementById('bmwDryRunBtn');
  const dryLines = document.getElementById('bmwDryRunLines');
  let timers: number[] = [];

  const runVerify = () => {
    if (!dryLines) return;
    timers.forEach((id) => clearTimeout(id));
    timers = [];
    dryLines.innerHTML = '';

    const entries = [
      { cls: '', text: '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh' },
      { cls: 'line-muted', text: '[EDGE] Contacting Cloudflare Worker Ed25519 Fail-Closed endpoint...' },
      { cls: 'line-muted', text: '[KEY ] a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: 'line-pass', text: '[PASS] Ed25519 signature verified — binary provenance authentic.' },
      { cls: 'line-pass', text: '[PASS] SHA-256 matched · ~/.lingerx preserved · DRY_RUN exited 0.' },
    ];

    entries.forEach((e, i) => {
      const id = window.setTimeout(() => {
        const div = document.createElement('div');
        div.className = e.cls;
        div.textContent = e.text;
        dryLines.appendChild(div);
      }, prefersReducedMotion ? 0 : i * 220);
      timers.push(id);
    });
  };

  dryBtn?.addEventListener('click', runVerify);
  document.getElementById('bmwQuickTerminalBtn')?.addEventListener('click', () => {
    document.getElementById('install')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    runVerify();
  });

  // SHA-256 Approval Lock
  const CLEAN = '{"target":"release-webhook","version":"v0.13.0","cloud_cost":"0.00 CNY","airlock":"ok"}';
  const TAMPERED = '{"target":"release-webhook","version":"v0.13.0","cloud_cost":"9.00 CNY","airlock":"ok"}';

  const tagEl = document.getElementById('bmwApprovalTag');
  const payloadEl = document.getElementById('bmwPayloadCode');
  const approvedEl = document.getElementById('bmwApprovedHash');
  const liveEl = document.getElementById('bmwLiveHash');
  const msgEl = document.getElementById('bmwApprovalMsg');

  let cleanHash = '';
  let badHash = '';

  void (async () => {
    cleanHash = await digestSha256(CLEAN);
    badHash = await digestSha256(TAMPERED);
    if (approvedEl) approvedEl.textContent = cleanHash;
    if (liveEl) liveEl.textContent = cleanHash;
  })();

  const setGate = (state: 'pending' | 'approved' | 'tampered') => {
    if (tagEl) tagEl.dataset.state = state;
    if (state === 'pending') {
      if (tagEl) tagEl.textContent = 'PENDING';
      if (payloadEl) payloadEl.textContent = CLEAN;
      if (liveEl) {
        liveEl.textContent = cleanHash;
        liveEl.classList.remove('is-fault');
      }
      if (msgEl) msgEl.textContent = '操作指引：先点击 APPROVE RELEASE 锁定哈希，再点击 SIMULATE 1-BYTE TAMPER 检验 1 字节熔断。';
    } else if (state === 'approved') {
      if (tagEl) tagEl.textContent = 'LOCKED & CLEARED';
      if (payloadEl) payloadEl.textContent = CLEAN;
      if (liveEl) {
        liveEl.textContent = cleanHash;
        liveEl.classList.remove('is-fault');
      }
      if (msgEl) msgEl.textContent = '放行已批准：SHA-256 载荷哈希已与外发通道强绑定，任何 1-bit 偏差将立即熔断。';
    } else {
      if (tagEl) tagEl.textContent = 'TAMPER CUTOFF';
      if (payloadEl) payloadEl.textContent = TAMPERED;
      if (liveEl) {
        liveEl.textContent = badHash;
        liveEl.classList.add('is-fault');
      }
      if (msgEl) msgEl.textContent = '熔断生效！载荷仅 1 字节被篡改（0.00 → 9.00），SHA-256 校验失配，外发请求已被 Fail-Closed 阻断。';
    }
  };

  document.getElementById('bmwApproveBtn')?.addEventListener('click', () => setGate('approved'));
  document.getElementById('bmwTamperBtn')?.addEventListener('click', () => setGate('tampered'));
  document.getElementById('bmwResetBtn')?.addEventListener('click', () => setGate('pending'));
}

/* --------------------------------------------------------------------------
   6. Mobile Drawer & Crisp Motion Reveals
   -------------------------------------------------------------------------- */
function initBmwChrome(): void {
  const btn = document.getElementById('bmwMenuBtn');
  const overlay = document.getElementById('bmwMobileOverlay');
  btn?.addEventListener('click', () => {
    if (!overlay) return;
    const isHidden = overlay.hasAttribute('hidden');
    if (isHidden) overlay.removeAttribute('hidden');
    else overlay.setAttribute('hidden', '');
    btn.setAttribute('aria-expanded', String(isHidden));
  });

  overlay?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      overlay.setAttribute('hidden', '');
      btn?.setAttribute('aria-expanded', 'false');
    });
  });

  if (!prefersReducedMotion) {
    gsap.utils.toArray<HTMLElement>('.reveal-m').forEach((el, idx) => {
      gsap.fromTo(
        el,
        { y: 18, opacity: 0.92 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          delay: idx * 0.06,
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
}

initBmwHeroCanvas();
initBmwPolyStrata();
initBmwAirlock();
initBmwBenchmarks();
initBmwInstall();
initBmwChrome();

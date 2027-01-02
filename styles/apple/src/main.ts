import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. HERO STUDIO HARDWARE PEDESTAL CANVAS (Silicon Die & Aluminum Unibody)   */
/* -------------------------------------------------------------------------- */
function initAppleHeroCanvas(): void {
  const canvas = document.getElementById('apHeroCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 920;
  let h = 360;
  let t = 0;
  let mx = 0.5;
  let targetMx = 0.5;

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    w = Math.max(280, r.width || 920);
    h = Math.max(220, r.height || 360);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    targetMx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
  });
  canvas.addEventListener('pointerleave', () => {
    targetMx = 0.5;
  });

  const render = (isStatic = true) => {
    mx += (targetMx - mx) * 0.08;
    ctx.clearRect(0, 0, w, h);

    // Studio obsidian display glass backdrop (crisp photographic product stage)
    ctx.fillStyle = '#111113';
    ctx.fillRect(0, 0, w, h);

    // Subtle horizontal brushed-aluminum hairline shimmer
    const sheenX = w * (0.2 + mx * 0.6);
    const sheen = ctx.createRadialGradient(sheenX, h * 0.35, 16, sheenX, h * 0.5, w * 0.55);
    sheen.addColorStop(0, 'rgba(41, 151, 255, 0.22)');
    sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.05)');
    sheen.addColorStop(1, 'rgba(17, 17, 19, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);

    // Precision Apple Silicon-inspired central Neural Compute Die
    const dieSize = Math.min(w * 0.26, h * 0.56);
    const dx = w * 0.5 - dieSize / 2;
    const dy = h * 0.5 - dieSize / 2;

    // Trace buses radiating symmetrically left & right from the silicon package
    const busRows = [-0.34, -0.17, 0, 0.17, 0.34];
    busRows.forEach((frac, idx) => {
      const y = h * 0.5 + frac * dieSize * 1.45;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(28, y);
      ctx.lineTo(dx - 10, y);
      ctx.moveTo(dx + dieSize + 10, y);
      ctx.lineTo(w - 28, y);
      ctx.stroke();

      // Traveling Sky Blue signal photon along each bus
      const p = prefersReduced() ? 0.5 : (t * 0.45 + idx * 0.19) % 1;
      const lx = 28 + p * (dx - 38);
      const rx = dx + dieSize + 10 + p * (w - dx - dieSize - 38);
      ctx.fillStyle = '#2997ff';
      ctx.beginPath();
      ctx.arc(lx, y, 2.5, 0, Math.PI * 2);
      ctx.arc(rx, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Outer anodized titanium rim
    ctx.fillStyle = '#1d1d1f';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(dx - 10, dy - 10, dieSize + 20, dieSize + 20, 22);
    ctx.fill();
    ctx.stroke();

    // Inner silicon core wafer
    ctx.fillStyle = '#0a0a0c';
    ctx.strokeStyle = 'rgba(41, 151, 255, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(dx, dy, dieSize, dieSize, 14);
    ctx.fill();
    ctx.stroke();

    // Micro core matrix inside the die (4x4 MoE strata tiles)
    const pad = 16;
    const cols = 4;
    const gap = 6;
    const cell = (dieSize - pad * 2 - gap * (cols - 1)) / cols;
    for (let r = 0; r < cols; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = dx + pad + c * (cell + gap);
        const cy = dy + pad + r * (cell + gap);
        const wave = prefersReduced() ? 0.5 : (Math.sin(t * 2.2 + r * 0.9 + c * 0.7) + 1) * 0.5;
        const active = wave > 0.6;
        ctx.fillStyle = active ? 'rgba(41, 151, 255, 0.48)' : 'rgba(255, 255, 255, 0.08)';
        ctx.beginPath();
        ctx.roundRect(cx, cy, cell, cell, 4);
        ctx.fill();
      }
    }

    // Center etched wordmark
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 13px "SF Pro Display", Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('POLYSTRATA', w * 0.5, dy + dieSize * 0.5 - 2);
    ctx.fillStyle = '#2997ff';
    ctx.font = '600 11px "SF Pro Text", Inter, sans-serif';
    ctx.fillText('125B · LOCAL', w * 0.5, dy + dieSize * 0.5 + 14);

    // Side callouts on wider viewports
    if (w > 540) {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 13px "SF Pro Display", Inter, sans-serif';
      ctx.fillText('BasinKV 256K', 32, 42);
      ctx.fillStyle = '#cccccc';
      ctx.font = '400 12px "SF Pro Text", Inter, sans-serif';
      ctx.fillText('Sparse Local Offload', 32, 60);

      ctx.fillStyle = '#ffffff';
      ctx.font = '600 13px "SF Pro Display", Inter, sans-serif';
      ctx.fillText('Privacy Airlock', 32, h - 42);
      ctx.fillStyle = '#2997ff';
      ctx.font = '400 12px "SF Pro Text", Inter, sans-serif';
      ctx.fillText('Air-Gap 0 B Ready', 32, h - 24);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 13px "SF Pro Display", Inter, sans-serif';
      ctx.fillText('Memory Wiki', w - 32, 42);
      ctx.fillStyle = '#cccccc';
      ctx.font = '400 12px "SF Pro Text", Inter, sans-serif';
      ctx.fillText('LoCoMo 95.0% #1', w - 32, 60);

      ctx.fillStyle = '#ffffff';
      ctx.font = '600 13px "SF Pro Display", Inter, sans-serif';
      ctx.fillText('Ed25519 Signed', w - 32, h - 42);
      ctx.fillStyle = '#2997ff';
      ctx.font = '400 12px "SF Pro Text", Inter, sans-serif';
      ctx.fillText('Fail-Closed Supply Chain', w - 32, h - 24);
    }
    ctx.textAlign = 'left';

    if (!isStatic) {
      t += 0.016;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic), { onResize: resize });
}

/* -------------------------------------------------------------------------- */
/* 2. MODULE 1: POLYSTRATA CONFIGURATOR + LIVE BASINKV CANVAS                 */
/* -------------------------------------------------------------------------- */
interface ApTier {
  model: string;
  speed: number;
  dflashSpeed?: number;
  note: string;
  dflashNote?: string;
  hot: number;
  warm: number;
  cold: number;
  ctx: string;
  kv: string;
}

const AP_TIERS: Record<string, ApTier> = {
  rtx8: {
    model: 'Qwen4-35B-A3B · BasinKV 128K',
    speed: 88,
    note: '8 GB 消费级显存 · 实测 82–94 tok/s @ 128K',
    hot: 72,
    warm: 22,
    cold: 6,
    ctx: '128K',
    kv: '−71% 显存',
  },
  rtx12: {
    model: 'Qwen3.8-Flash-Next · 125B MoE',
    speed: 45.5,
    note: 'RTX 3060 12 GB + 64 GB RAM · Claude 级 125B 协同',
    hot: 64,
    warm: 28,
    cold: 8,
    ctx: '128K',
    kv: '−74% 显存',
  },
  rtx24: {
    model: 'Qwen4-35B-A3B + BasinKV · 4090 D',
    speed: 191,
    dflashSpeed: 399,
    note: 'RTX 4090 D 24 GB · 131–191 tok/s @ 256K（可开启 DFlash2）',
    dflashNote: 'DFlash2 投机解码开启 · 峰值飙至 399 tok/s @ 256K',
    hot: 88,
    warm: 10,
    cold: 2,
    ctx: '256K',
    kv: '−81% 显存',
  },
  m5ultra: {
    model: 'Qwen3.8-Flash-Next · Apple Silicon',
    speed: 105,
    note: 'Apple M5 Ultra 统一内存 · 稳定 105 tok/s @ 256K',
    hot: 82,
    warm: 16,
    cold: 2,
    ctx: '256K',
    kv: '−78% 显存',
  },
};

function initApPolyStrata(): void {
  const chips = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-ap-tier]'));
  const modelEl = document.getElementById('apPolyModel');
  const speedEl = document.getElementById('apSpeedNum');
  const noteEl = document.getElementById('apSpeedNote');
  const hotPct = document.getElementById('apHotPct');
  const warmPct = document.getElementById('apWarmPct');
  const coldPct = document.getElementById('apColdPct');
  const hotBar = document.getElementById('apHotBar');
  const warmBar = document.getElementById('apWarmBar');
  const coldBar = document.getElementById('apColdBar');
  const ctxVal = document.getElementById('apCtxVal');
  const kvVal = document.getElementById('apKvVal');
  const dflashCheck = document.getElementById('apDflashCheck') as HTMLInputElement | null;
  const dflashLabel = document.getElementById('apDflashLabel');

  let activeId = 'rtx12';
  let shownSpeed = 45.5;
  let animT = 0;

  const setTier = (id: string) => {
    activeId = id;
    const t = AP_TIERS[id] || AP_TIERS.rtx12;
    chips.forEach((c) => {
      const sel = c.dataset.apTier === id;
      c.classList.toggle('is-selected', sel);
      c.setAttribute('aria-selected', sel ? 'true' : 'false');
    });

    const canDflash = typeof t.dflashSpeed === 'number';
    if (dflashCheck && dflashLabel) {
      dflashCheck.disabled = !canDflash;
      if (!canDflash) dflashCheck.checked = false;
      dflashLabel.classList.toggle('is-disabled', !canDflash);
    }

    const useDflash = Boolean(canDflash && dflashCheck?.checked);
    const targetSpeed = useDflash && t.dflashSpeed ? t.dflashSpeed : t.speed;

    if (modelEl) modelEl.textContent = t.model;
    if (noteEl) noteEl.textContent = useDflash && t.dflashNote ? t.dflashNote : t.note;
    if (hotPct) hotPct.textContent = `${t.hot}%`;
    if (warmPct) warmPct.textContent = `${t.warm}%`;
    if (coldPct) coldPct.textContent = `${t.cold}%`;
    if (hotBar) hotBar.style.width = `${t.hot}%`;
    if (warmBar) warmBar.style.width = `${t.warm}%`;
    if (coldBar) coldBar.style.width = `${t.cold}%`;
    if (ctxVal) ctxVal.textContent = t.ctx;
    if (kvVal) kvVal.textContent = t.kv;

    if (prefersReduced()) {
      shownSpeed = targetSpeed;
      if (speedEl) speedEl.textContent = targetSpeed % 1 === 0 ? `${targetSpeed}` : targetSpeed.toFixed(1);
    } else {
      const obj = { v: shownSpeed };
      gsap.to(obj, {
        v: targetSpeed,
        duration: 0.5,
        ease: 'power2.out',
        onUpdate: () => {
          shownSpeed = obj.v;
          if (speedEl) speedEl.textContent = targetSpeed % 1 === 0 ? `${Math.round(obj.v)}` : obj.v.toFixed(1);
        },
      });
    }
  };

  chips.forEach((c) => c.addEventListener('click', () => setTier(c.dataset.apTier || 'rtx12')));
  dflashCheck?.addEventListener('change', () => setTier(activeId));
  setTier('rtx12');

  const canvas = document.getElementById('apPolyCanvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;

  let w = 680;
  let h = 270;
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    w = Math.max(240, r.width || 680);
    h = Math.max(200, r.height || 270);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const draw = (isStatic = true) => {
    const cfg = AP_TIERS[activeId] || AP_TIERS.rtx12;
    ctx.clearRect(0, 0, w, h);

    // Clean precision 3-strata waveform bands
    const bands = [
      { label: 'VRAM', pct: cfg.hot, color: '#2997ff', y: 42 },
      { label: 'RAM', pct: cfg.warm, color: '#ffffff', y: 94 },
      { label: 'NVME', pct: cfg.cold, color: '#8e8e93', y: 146 },
    ];

    bands.forEach((b, bi) => {
      ctx.fillStyle = '#cccccc';
      ctx.font = '600 11px "SF Pro Text", Inter, sans-serif';
      ctx.fillText(b.label, 8, b.y + 4);

      const x0 = 64;
      const span = w - x0 - 16;
      const segs = 18;
      const lit = Math.max(1, Math.round((b.pct / 100) * segs));
      const gap = 5;
      const sw = (span - gap * (segs - 1)) / segs;

      for (let i = 0; i < segs; i++) {
        const x = x0 + i * (sw + gap);
        const pulse = prefersReduced() ? 0.9 : 0.55 + 0.45 * Math.sin(animT * 2.8 + i * 0.55 + bi);
        ctx.fillStyle = i < lit ? b.color : 'rgba(255, 255, 255, 0.08)';
        ctx.globalAlpha = i < lit ? pulse : 1;
        ctx.beginPath();
        ctx.roundRect(x, b.y - 10, sw, 20, 999);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });

    // Bottom BasinKV precision curve
    const baseY = h - 18;
    const topY = 180;
    ctx.fillStyle = '#8e8e93';
    ctx.font = '400 11px "SF Pro Text", Inter, sans-serif';
    ctx.fillText(`BasinKV 稀疏上下文曲线 (${cfg.ctx})`, 8, topY + 6);

    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(64, baseY);
    ctx.lineTo(w - 16, topY + 14);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#2997ff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let s = 0; s <= 44; s++) {
      const r = s / 44;
      const x = 64 + r * (w - 80);
      const wave = prefersReduced() ? 0 : Math.sin(animT * 2.2 + r * 6) * 1.4;
      const y = baseY - (Math.log1p(r * 3.2) / Math.log1p(3.2)) * (baseY - topY - 26) + wave;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    if (!isStatic) {
      animT += 0.018;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* -------------------------------------------------------------------------- */
/* 3. MODULE 2: PRIVACY AIRLOCK + AIR-GAP 0 B                                 */
/* -------------------------------------------------------------------------- */
const AP_SCENARIOS = [
  {
    raw: '校验网关密钥 <span class="ap-tok-raw">sk-live-94f2a8c1e7b03d99</span> 权限范围并输出审计报告，绝不落盘。',
    wire: '校验网关密钥 <span class="ap-tok-mask">[RAM_KEY_01]</span> 权限范围并输出审计报告，绝不落盘。',
    restored: '已核对 <span class="ap-tok-raw">sk-live-94f2a8c1e7b03d99</span> 最小权限配置，全程仅驻留易失内存。',
    bytes: '外发载荷：1.42 KB（0 明文）',
  },
  {
    raw: '诊断内网核心节点 <span class="ap-tok-raw">10.24.8.19</span> 的慢查询抖动，并生成索引优化建议。',
    wire: '诊断内网核心节点 <span class="ap-tok-mask">[INTERNAL_IP_01]</span> 的慢查询抖动，并生成索引优化建议。',
    restored: '已完成 <span class="ap-tok-raw">10.24.8.19</span> 慢查询定位，预计复合索引可降低 P99 延迟 64%。',
    bytes: '外发载荷：1.16 KB（0 明文）',
  },
  {
    raw: '总结机密代号 <span class="ap-tok-raw">Project Helios-9</span> 季度毛利 <span class="ap-tok-raw">¥4,820 万</span> 经营简报。',
    wire: '总结机密代号 <span class="ap-tok-mask">[CODENAME_01]</span> 季度毛利 <span class="ap-tok-mask">[FIN_METRIC_02]</span> 经营简报。',
    restored: '<span class="ap-tok-raw">Project Helios-9</span> 简报（<span class="ap-tok-raw">¥4,820 万</span>）已生成并同步至本机 Memory Wiki。',
    bytes: '外发载荷：1.58 KB（0 明文）',
  },
];

function initApAirlock(): void {
  const chips = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-ap-sc]'));
  const rawEl = document.getElementById('apRawCopy');
  const wireEl = document.getElementById('apWireCopy');
  const restoredEl = document.getElementById('apRestoredCopy');
  const wireCard = document.getElementById('apWireCard');
  const wireTag = document.getElementById('apWireTag');
  const wireMeta = document.getElementById('apWireMeta');
  const cluster = document.getElementById('apAirgapCluster');
  const readout = document.getElementById('apAirgapReadout');
  const toggleBtn = document.getElementById('apAirgapBtn');
  const procGrid = document.getElementById('apProcGrid');
  const procLabels = Array.from(document.querySelectorAll<HTMLElement>('[data-ap-proc]'));

  let idx = 0;
  let airgapped = false;

  const render = () => {
    const sc = AP_SCENARIOS[idx];
    chips.forEach((c, i) => {
      c.classList.toggle('is-selected', i === idx);
      c.setAttribute('aria-selected', i === idx ? 'true' : 'false');
    });

    if (rawEl) rawEl.innerHTML = sc.raw;
    if (restoredEl) restoredEl.innerHTML = sc.restored;

    if (airgapped) {
      if (wireEl) {
        wireEl.innerHTML =
          '<span class="ap-tok-cut">Air-Gap 0 B 硬锁已生效：四进程全部公网出站已硬阻断（0 Bytes），已自动切换本机 PolyStrata 125B 离线闭环。</span>';
      }
      if (wireTag) wireTag.textContent = '02 · 公网链路已切断（0 B）';
      if (wireMeta) wireMeta.textContent = '四进程纯本地离线硬锁';
      if (readout) readout.textContent = '公网出站：0 B（纯本地硬锁）';
      if (toggleBtn) {
        toggleBtn.textContent = '解除 Air-Gap 0 B 硬锁';
        toggleBtn.setAttribute('aria-pressed', 'true');
      }
      procLabels.forEach((p) => (p.textContent = '127.0.0.1 · 0 B 出站'));
    } else {
      if (wireEl) wireEl.innerHTML = sc.wire;
      if (wireTag) wireTag.textContent = '02 · 外发脱敏载荷';
      if (wireMeta) wireMeta.textContent = 'Network Activity 五类审计';
      if (readout) readout.textContent = sc.bytes;
      if (toggleBtn) {
        toggleBtn.textContent = '开启 Air-Gap 0 B 纯本地硬锁';
        toggleBtn.setAttribute('aria-pressed', 'false');
      }
      const defs = ['易失 RAM 双向脱敏', '127.0.0.1 本地推理', '本机纯文本 Markdown', 'Open Kitchen · 一键 Take Over'];
      procLabels.forEach((p, i) => (p.textContent = defs[i] || '本地通道'));
    }

    wireCard?.classList.toggle('is-airgapped', airgapped);
    cluster?.classList.toggle('is-airgapped', airgapped);
    procGrid?.classList.toggle('is-airgapped', airgapped);
  };

  chips.forEach((c, i) => c.addEventListener('click', () => { idx = i; render(); }));
  toggleBtn?.addEventListener('click', () => { airgapped = !airgapped; render(); });
  render();
}

/* -------------------------------------------------------------------------- */
/* 4. OOM RELIEF + 6-TIER BENCHMARKS + INSTALL / SHA-256 APPROVAL             */
/* -------------------------------------------------------------------------- */
function initApOom(): void {
  const btn = document.getElementById('apOomBtn') as HTMLButtonElement | null;
  const note = document.getElementById('apOomNote');
  const b3 = document.getElementById('apOomB3');
  const b4 = document.getElementById('apOomB4');
  const v3 = document.getElementById('apOomV3');
  const v4 = document.getElementById('apOomV4');
  let freed = false;

  btn?.addEventListener('click', () => {
    freed = !freed;
    if (freed) {
      if (b3) b3.style.width = '4%';
      if (b4) b4.style.width = '2%';
      if (v3) v3.textContent = '0.9 GB';
      if (v4) v4.textContent = '0.4 GB';
      if (note) note.textContent = '安全减压完成：18.1 / 24.0 GB（释放 5.1 GB，L1 活跃 Agent 零中断）';
      btn.textContent = '重置演示';
    } else {
      if (b3) b3.style.width = '18%';
      if (b4) b4.style.width = '9%';
      if (v3) v3.textContent = '4.3 GB';
      if (v4) v4.textContent = '2.1 GB';
      if (note) note.textContent = '当前 23.2 / 24.0 GB · 仅回收 L3/L4，不杀活跃 Agent';
      btn.textContent = '执行一键安全减压';
    }
  });
}

const AP_HW_LIST = [
  { hw: 'Mac 16 GB', plat: 'mac', model: 'Spark-X2.6-4B Q4_K_M', speed: '41 tok/s', score: '31.5', equiv: '≈ Gemini 2.5 Pro' },
  { hw: 'Mac 24 GB', plat: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: '29.9 tok/s', score: '53.4', equiv: '≈ Claude Sonnet 4.6' },
  { hw: 'Mac 32 GB', plat: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', speed: '30 tok/s', score: '54.2', equiv: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 8 GB + 32 GB', plat: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: '50 tok/s', score: '53.9', equiv: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 12 GB + 32 GB', plat: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: '68 tok/s', score: '53.9', equiv: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 24 GB + 64 GB', plat: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: '128.5 tok/s', score: '58.8', equiv: '≈ Claude Opus 4.6' },
];

function initApBenchmarks(): void {
  const grid = document.getElementById('apHwGrid');
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-ap-hw]'));

  const render = (f: string) => {
    if (!grid) return;
    const rows = f === 'all' ? AP_HW_LIST : AP_HW_LIST.filter((r) => r.plat === f);
    grid.innerHTML = rows
      .map(
        (r) => `
        <article class="ap-hw-card">
          <div class="ap-hw-top">
            <span class="ap-hw-name">${r.hw}</span>
            <span class="ap-card-tag">SimplexAI ${r.score}</span>
          </div>
          <div class="ap-hw-speed">${r.speed}</div>
          <div class="ap-hw-model">${r.model}</div>
          <div class="ap-hw-foot">
            <span>能力对标</span>
            <strong>${r.equiv}</strong>
          </div>
        </article>
      `,
      )
      .join('');
  };

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => {
        x.classList.toggle('is-selected', x === b);
        x.setAttribute('aria-selected', x === b ? 'true' : 'false');
      });
      render(b.dataset.apHw || 'all');
    });
  });
  render('all');
}

const AP_OS_DATA: Record<string, { label: string; cmd: string }> = {
  macos: {
    label: 'macOS Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 · 保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    label: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 内置 PowerShell & Git Bash，无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    label: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo · 强制 SHA-256',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    label: 'Android (.apk) + iOS TestFlight · 局域网端到端安全配对',
    cmd: 'https://lingerx.oldwinter.top/mobile  # Android .apk & iOS TestFlight',
  },
};

function initApInstallAndApproval(): void {
  const osBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-ap-os]'));
  const labelEl = document.getElementById('apOsLabel');
  const codeEl = document.getElementById('apCmdCode');
  const copyBtn = document.getElementById('apCopyBtn');
  const dryRunBtn = document.getElementById('apDryRunBtn');
  const dryRunOut = document.getElementById('apDryRunOut');

  let currentCmd = AP_OS_DATA.macos.cmd;

  osBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.apOs || 'macos';
      const d = AP_OS_DATA[k] || AP_OS_DATA.macos;
      currentCmd = d.cmd;
      osBtns.forEach((x) => {
        x.classList.toggle('is-selected', x === btn);
        x.setAttribute('aria-selected', x === btn ? 'true' : 'false');
      });
      if (labelEl) labelEl.textContent = d.label;
      if (codeEl) codeEl.textContent = d.cmd;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(currentCmd);
    } catch {
      // ignore
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1500);
  });

  let timer: number | null = null;
  dryRunBtn?.addEventListener('click', () => {
    if (!dryRunOut) return;
    if (timer) window.clearTimeout(timer);
    const lines = [
      { cls: 'ap-out-muted', txt: '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh' },
      { cls: '', txt: '[1/4] 连接 Cloudflare Worker 边缘节点（Fail-Closed 验签）...' },
      { cls: 'ap-out-sky', txt: '[2/4] 固定 Ed25519 公钥: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: 'ap-out-sky', txt: '[3/4] Ed25519 签名与安装包 SHA-256 全部校验通过 · 保留 ~/.lingerx' },
      { cls: '', txt: '[4/4] DRY_RUN 预检完成：零副作用，随时可正式执行安装。' },
    ];
    dryRunOut.innerHTML = '';
    if (prefersReduced()) {
      lines.forEach((l) => {
        const d = document.createElement('div');
        d.className = l.cls;
        d.textContent = l.txt;
        dryRunOut.appendChild(d);
      });
      return;
    }
    let i = 0;
    const step = () => {
      if (i >= lines.length) return;
      const d = document.createElement('div');
      d.className = lines[i].cls;
      d.textContent = lines[i].txt;
      dryRunOut.appendChild(d);
      i++;
      if (i < lines.length) timer = window.setTimeout(step, 240);
    };
    step();
  });

  // SHA-256 Approval Panel
  const panel = document.getElementById('apApprovalPanel');
  const badge = document.getElementById('apAppBadge');
  const payloadEl = document.getElementById('apPayloadStr');
  const liveHex = document.getElementById('apLiveHex');
  const msgEl = document.getElementById('apAppMsg');
  const approveBtn = document.getElementById('apApproveBtn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('apTamperBtn');
  const resetBtn = document.getElementById('apResetBtn');

  const OK_PAYLOAD = '{"channel":"stable","verify_ed25519":true,"outbound_bytes":0}';
  const BAD_PAYLOAD = '{"channel":"stable","verify_ed25519":false,"outbound_bytes":0}';
  const OK_HASH = '7d2e9b4a1c8f0356e2b4d9a1f7c30e85a6b2d4f1c9e7a3b5d8f0c2e4a6b8d109';
  const BAD_HASH = 'f19c0a3e8b74d2651c09e4a7f2b8d3c6e1a509b7c4d2e8f6a1b3c5d7e9f0a214';
  let tampered = false;

  const setMode = (m: 'pending' | 'approved' | 'tampered') => {
    panel?.classList.remove('is-approved', 'is-tampered');
    if (m === 'pending') {
      tampered = false;
      if (badge) badge.textContent = '待批准';
      if (payloadEl) payloadEl.textContent = OK_PAYLOAD;
      if (liveHex) liveHex.textContent = OK_HASH;
      if (msgEl) msgEl.textContent = '哈希锁匹配 · 载荷完整未变动，等待操作员批准。';
      if (approveBtn) approveBtn.disabled = false;
    } else if (m === 'approved') {
      panel?.classList.add('is-approved');
      if (badge) badge.textContent = '已放行 ✓';
      if (msgEl) msgEl.textContent = 'SHA-256 哈希锁核验一致，请求已原子放行并写入本地审计日志。';
    } else {
      tampered = true;
      panel?.classList.add('is-tampered');
      if (badge) badge.textContent = '1-BYTE 篡改熔断';
      if (payloadEl) payloadEl.textContent = BAD_PAYLOAD;
      if (liveHex) liveHex.textContent = BAD_HASH;
      if (msgEl) msgEl.textContent = 'Fail-Closed 熔断：verify_ed25519 字段遭篡改，SHA-256 失配，硬锁拒绝外发。';
      if (approveBtn) approveBtn.disabled = true;
    }
  };

  approveBtn?.addEventListener('click', () => { if (!tampered) setMode('approved'); });
  tamperBtn?.addEventListener('click', () => setMode('tampered'));
  resetBtn?.addEventListener('click', () => setMode('pending'));
}

/* -------------------------------------------------------------------------- */
/* 5. MOBILE MENU & GSAP CHOREOGRAPHY                                         */
/* -------------------------------------------------------------------------- */
function initMobileAndChoreography(): void {
  const btn = document.getElementById('apMobileBtn');
  const tray = document.getElementById('apMobileTray');
  btn?.addEventListener('click', () => {
    const open = tray?.classList.toggle('is-open') ?? false;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  tray?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      tray.classList.remove('is-open');
      btn?.setAttribute('aria-expanded', 'false');
    });
  });

  if (prefersReduced()) return;

  gsap.from('.ap-hero .ap-center-wrap > *', {
    y: 14,
    duration: 0.6,
    stagger: 0.06,
    ease: 'power2.out',
    clearProps: 'transform',
  });

  document.querySelectorAll<HTMLElement>('[data-ap-count]').forEach((el) => {
    const target = Number(el.dataset.apCount || '0');
    const dec = Number(el.dataset.apDec || '0');
    const suf = el.dataset.apSuf || '';
    const st = { v: target * 0.45 };
    gsap.to(st, {
      v: target,
      duration: 0.9,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = `${st.v.toFixed(dec)}${suf}`;
      },
      onComplete: () => {
        el.textContent = `${target.toFixed(dec)}${suf}`;
      },
    });
  });

  gsap.utils.toArray<HTMLElement>('[data-ap-bar]').forEach((bar) => {
    const w = bar.dataset.apBar || '50';
    gsap.fromTo(
      bar,
      { width: '8%' },
      {
        width: `${w}%`,
        duration: 0.75,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: bar,
          start: 'top 92%',
          once: true,
        },
      },
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initAppleHeroCanvas();
  initApPolyStrata();
  initApAirlock();
  initApOom();
  initApBenchmarks();
  initApInstallAndApproval();
  initMobileAndChoreography();
});

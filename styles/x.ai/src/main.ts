import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { manageInfiniteTween, mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ─── 1. Hero Cosmic Eclipse & Local Node Orbital Field ─── */
function initHeroCosmos(): void {
  const canvas = document.getElementById('hero-cosmos') as HTMLCanvasElement | null;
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
    alpha: number;
    drift: number;
  }

  const stars: Star[] = Array.from({ length: 72 }, (_, i) => ({
    x: ((i * 137.5) % 100) / 100,
    y: ((i * 73.1 + 19) % 100) / 100,
    r: i % 5 === 0 ? 1.4 : 0.85,
    alpha: 0.14 + ((i * 29) % 35) / 100,
    drift: 0.000018 + (i % 4) * 0.000008,
  }));

  function resize() {
    const rect = canvas!.getBoundingClientRect();
    width = Math.max(320, rect.width);
    height = Math.max(480, rect.height);
    canvas!.width = Math.round(width * dpr);
    canvas!.height = Math.round(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();

  let tick = 0;
  function render(isStatic = true) {
    ctx!.clearRect(0, 0, width, height);

    // Subtle deep-space background vignette
    const cx = width * 0.76;
    const cy = height * 0.34;
    const radius = Math.min(width, height) * 0.36;

    // Warm sunset corona arc (only chromatic moment in the hero)
    const corona = ctx!.createRadialGradient(
      cx - radius * 0.18,
      cy - radius * 0.14,
      radius * 0.58,
      cx,
      cy,
      radius * 1.42
    );
    corona.addColorStop(0, 'rgba(10, 10, 10, 0)');
    corona.addColorStop(0.62, 'rgba(255, 122, 23, 0.09)');
    corona.addColorStop(0.74, 'rgba(255, 194, 133, 0.14)');
    corona.addColorStop(0.86, 'rgba(124, 58, 237, 0.05)');
    corona.addColorStop(1, 'rgba(10, 10, 10, 0)');

    ctx!.fillStyle = corona;
    ctx!.fillRect(0, 0, width, height);

    // Sparse star telemetry points
    for (const s of stars) {
      const sx = ((s.x + tick * s.drift) % 1) * width;
      const sy = s.y * height;
      ctx!.fillStyle = `rgba(218, 219, 223, ${s.alpha})`;
      ctx!.fillRect(sx, sy, s.r, s.r);
    }

    // Concentric hairline orbital rings
    const ringScales = [0.68, 0.92, 1.18, 1.48];
    ringScales.forEach((scale, idx) => {
      ctx!.beginPath();
      ctx!.arc(cx, cy, radius * scale, 0, Math.PI * 2);
      ctx!.strokeStyle = idx === 1 ? 'rgba(255, 255, 255, 0.12)' : 'rgba(33, 35, 39, 0.9)';
      ctx!.lineWidth = 1;
      ctx!.stroke();
    });

    // Eclipse dark body + razor rim
    ctx!.beginPath();
    ctx!.arc(cx, cy, radius * 0.68, 0, Math.PI * 2);
    ctx!.fillStyle = '#0a0a0a';
    ctx!.fill();

    // Glowing sunset limb arc
    const arcAngle = -Math.PI * 0.78 + Math.sin(tick * 0.008) * 0.08;
    ctx!.beginPath();
    ctx!.arc(cx, cy, radius * 0.685, arcAngle, arcAngle + Math.PI * 0.68);
    ctx!.strokeStyle = 'rgba(255, 194, 133, 0.85)';
    ctx!.lineWidth = 1.6;
    ctx!.stroke();

    // Orbiting local agent satellites
    const satellites = [
      { ring: 0.92, speed: 0.0055, offset: 0.4, color: '#ffffff' },
      { ring: 1.18, speed: -0.0038, offset: 2.3, color: '#ff7a17' },
      { ring: 1.48, speed: 0.0026, offset: 4.1, color: '#a0c3ec' },
    ];

    for (const sat of satellites) {
      const a = sat.offset + tick * sat.speed;
      const px = cx + Math.cos(a) * radius * sat.ring;
      const py = cy + Math.sin(a) * radius * sat.ring;
      ctx!.beginPath();
      ctx!.arc(px, py, 2.6, 0, Math.PI * 2);
      ctx!.fillStyle = sat.color;
      ctx!.fill();
    }

    // Minimalist hairline axis reticle
    ctx!.strokeStyle = 'rgba(33, 35, 39, 0.85)';
    ctx!.lineWidth = 1;
    ctx!.beginPath();
    ctx!.moveTo(cx - radius * 1.65, cy);
    ctx!.lineTo(cx + radius * 1.65, cy);
    ctx!.moveTo(cx, cy - radius * 1.65);
    ctx!.lineTo(cx, cy + radius * 1.65);
    ctx!.stroke();

    if (!isStatic) {
      tick += 1;
    }
  }

  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic), { onResize: resize });
}

/* ─── 2. PolyStrata MoE + BasinKV Interactive Router ─── */
interface PolyTier {
  id: string;
  stageLabel: string;
  speed: number;
  speedRange: string;
  hw: string;
  model: string;
  ctx: string;
  split: string;
  kvSave: string;
  hot: number;
  warm: number;
  cold: number;
  hasDflash?: boolean;
  dflashSpeed?: number;
  dflashRange?: string;
}

const POLY_TIERS: Record<string, PolyTier> = {
  vram8: {
    id: 'vram8',
    stageLabel: 'STRATA ORBIT // Qwen4-35B-A3B · 128K BASINKV',
    speed: 88.0,
    speedRange: '实测区间 82–94 tok/s @ 128K 上下文',
    hw: '消费级 8 GB VRAM GPU',
    model: 'Qwen4-35B-A3B',
    ctx: '128K (BasinKV 稀疏卸载)',
    split: 'Hot 62% VRAM · Warm 28% RAM · Cold 10% NVMe',
    kvSave: 'KV Cache 显存占用压缩 74% · 无长程掉速',
    hot: 62,
    warm: 28,
    cold: 10,
  },
  vram12: {
    id: 'vram12',
    stageLabel: 'STRATA ORBIT // Qwen3.8-Flash-Next 125B · RTX 3060',
    speed: 45.5,
    speedRange: 'RTX 3060 12 GB + 64 GB RAM 协同实测 45.5 tok/s',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    ctx: '128K 异构专家分页',
    split: 'Hot 26% VRAM · Warm 54% RAM · Cold 20% NVMe',
    kvSave: '热/温/冷专家零阻塞调度 · 12 GB 显卡跑 Claude 级 125B',
    hot: 26,
    warm: 54,
    cold: 20,
  },
  vram24: {
    id: 'vram24',
    stageLabel: 'STRATA ORBIT // RTX 4090 D 24 GB · 256K + DFLASH2',
    speed: 164.0,
    speedRange: '标准 131–191 tok/s @ 256K（开启 DFlash2 峰值 399 tok/s）',
    hw: 'NVIDIA RTX 4090 D 24 GB',
    model: 'Qwen4-35B-A3B + DFlash2',
    ctx: '256K (BasinKV 满窗稳定)',
    split: 'Hot 82% VRAM · Warm 14% RAM · Cold 4% NVMe',
    kvSave: 'DFlash2 投机解码加速 2.4x · 256K 零显存溢出',
    hot: 82,
    warm: 14,
    cold: 4,
    hasDflash: true,
    dflashSpeed: 399.0,
    dflashRange: 'DFlash2 投机解码开启 · 峰值吞吐 399 tok/s @ 256K',
  },
  m5ultra: {
    id: 'm5ultra',
    stageLabel: 'STRATA ORBIT // APPLE M5 ULTRA · 256K UNIFIED',
    speed: 105.0,
    speedRange: 'Apple M5 Ultra 统一内存稳定 105 tok/s @ 256K',
    hw: 'Apple M5 Ultra Unified Memory',
    model: 'Qwen3.8-Flash-Next / BasinKV',
    ctx: '256K 统一内存零拷贝',
    split: 'Hot 76% GPU · Warm 22% Unified · Cold 2% SSD',
    kvSave: '统一内存零 PCIe 拷贝 · 满载静音运行',
    hot: 76,
    warm: 22,
    cold: 2,
  },
};

function initPolyStrata(): void {
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]'));
  const dflashBtn = document.getElementById('dflash-toggle') as HTMLButtonElement | null;
  const speedEl = document.getElementById('poly-speed-val');
  const rangeEl = document.getElementById('poly-speed-range');
  const hwEl = document.getElementById('poly-hw');
  const modelEl = document.getElementById('poly-model');
  const ctxEl = document.getElementById('poly-ctx');
  const splitEl = document.getElementById('poly-split');
  const kvSaveEl = document.getElementById('poly-kv-save');
  const stageLabelEl = document.getElementById('poly-stage-label');
  const barHot = document.getElementById('bar-hot');
  const barWarm = document.getElementById('bar-warm');
  const barCold = document.getElementById('bar-cold');
  const barHotPct = document.getElementById('bar-hot-pct');
  const barWarmPct = document.getElementById('bar-warm-pct');
  const barColdPct = document.getElementById('bar-cold-pct');
  const canvas = document.getElementById('poly-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') ?? null;

  let currentKey = 'vram8';
  let dflashOn = true;
  const animState = { speed: 88.0, hot: 62, warm: 28, cold: 10 };

  function updateUI(key: string) {
    currentKey = key;
    const tier = POLY_TIERS[key];
    if (!tier) return;

    buttons.forEach((b) => {
      const active = b.dataset.polyTier === key;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });

    if (dflashBtn) {
      dflashBtn.hidden = !tier.hasDflash;
      dflashBtn.classList.toggle('is-on', dflashOn);
      dflashBtn.setAttribute('aria-pressed', String(dflashOn));
      dflashBtn.textContent = `DFlash2 投机解码: ${dflashOn ? 'ON' : 'OFF'}`;
    }

    const targetSpeed = tier.hasDflash && dflashOn && tier.dflashSpeed ? tier.dflashSpeed : tier.speed;
    const targetRange = tier.hasDflash && dflashOn && tier.dflashRange ? tier.dflashRange : tier.speedRange;

    if (stageLabelEl) stageLabelEl.textContent = tier.stageLabel;
    if (rangeEl) rangeEl.textContent = targetRange;
    if (hwEl) hwEl.textContent = tier.hw;
    if (modelEl) modelEl.textContent = tier.model;
    if (ctxEl) ctxEl.textContent = tier.ctx;
    if (splitEl) splitEl.textContent = tier.split;
    if (kvSaveEl) kvSaveEl.textContent = tier.kvSave;

    if (barHot) barHot.style.width = `${tier.hot}%`;
    if (barWarm) barWarm.style.width = `${tier.warm}%`;
    if (barCold) barCold.style.width = `${tier.cold}%`;
    if (barHotPct) barHotPct.textContent = `${tier.hot}%`;
    if (barWarmPct) barWarmPct.textContent = `${tier.warm}%`;
    if (barColdPct) barColdPct.textContent = `${tier.cold}%`;

    if (prefersReduced) {
      animState.speed = targetSpeed;
      animState.hot = tier.hot;
      animState.warm = tier.warm;
      animState.cold = tier.cold;
      if (speedEl) speedEl.textContent = animState.speed.toFixed(1);
    } else {
      gsap.to(animState, {
        speed: targetSpeed,
        hot: tier.hot,
        warm: tier.warm,
        cold: tier.cold,
        duration: 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          if (speedEl) speedEl.textContent = animState.speed.toFixed(1);
        },
      });
    }
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.polyTier) updateUI(btn.dataset.polyTier);
    });
  });

  dflashBtn?.addEventListener('click', () => {
    dflashOn = !dflashOn;
    updateUI(currentKey);
  });

  updateUI('vram8');

  // Canvas 2D Orbital MoE Expert Router + BasinKV Curve
  if (canvas && ctx) {
    let t = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resizePoly() {
      const rect = canvas!.getBoundingClientRect();
      const w = Math.max(300, rect.width);
      const h = Math.max(260, rect.height);
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizePoly();

    function drawPoly(isStatic = true) {
      const w = canvas!.width / dpr;
      const h = canvas!.height / dpr;
      ctx!.clearRect(0, 0, w, h);

      // Left half: Concentric Strata Orbital Expert Rings
      const cx = w * 0.29;
      const cy = h * 0.5;
      const maxR = Math.min(w * 0.22, h * 0.4);

      const rings = [
        { r: maxR * 0.42, count: Math.max(6, Math.round(animState.hot / 6)), color: '#ff7a17', speed: 0.022, label: 'VRAM' },
        { r: maxR * 0.72, count: Math.max(5, Math.round(animState.warm / 5)), color: '#ffc285', speed: -0.013, label: 'RAM' },
        { r: maxR * 1.0, count: Math.max(4, Math.round(animState.cold / 4)), color: '#a0c3ec', speed: 0.008, label: 'NVME' },
      ];

      rings.forEach((ring) => {
        ctx!.beginPath();
        ctx!.arc(cx, cy, ring.r, 0, Math.PI * 2);
        ctx!.strokeStyle = '#212327';
        ctx!.lineWidth = 1;
        ctx!.stroke();

        for (let i = 0; i < ring.count; i++) {
          const ang = (Math.PI * 2 * i) / ring.count + t * ring.speed;
          const x = cx + Math.cos(ang) * ring.r;
          const y = cy + Math.sin(ang) * ring.r;

          if (i % 3 === 0) {
            ctx!.beginPath();
            ctx!.moveTo(cx, cy);
            ctx!.lineTo(x, y);
            ctx!.strokeStyle = 'rgba(255, 255, 255, 0.07)';
            ctx!.stroke();
          }

          ctx!.beginPath();
          ctx!.arc(x, y, 2.8, 0, Math.PI * 2);
          ctx!.fillStyle = ring.color;
          ctx!.fill();
        }
      });

      // Core node
      ctx!.beginPath();
      ctx!.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx!.fillStyle = '#191919';
      ctx!.fill();
      ctx!.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx!.stroke();

      // Divider
      const splitX = w * 0.54;
      ctx!.beginPath();
      ctx!.moveTo(splitX, 20);
      ctx!.lineTo(splitX, h - 20);
      ctx!.strokeStyle = '#212327';
      ctx!.stroke();

      // Right half: BasinKV Sparse KV Cache Curve (128K - 256K)
      const gx = splitX + 24;
      const gw = w - gx - 20;
      const gy = 48;
      const gh = h - 96;

      ctx!.font = '11px "Geist Mono", monospace';
      ctx!.fillStyle = '#7d8187';
      ctx!.fillText('BASINKV SPARSE CURVE · 128K–256K', gx, 30);

      // Grid lines
      for (let i = 0; i <= 4; i++) {
        const ly = gy + (gh / 4) * i;
        ctx!.beginPath();
        ctx!.moveTo(gx, ly);
        ctx!.lineTo(gx + gw, ly);
        ctx!.strokeStyle = '#212327';
        ctx!.stroke();
      }

      // Standard Dense KV (linear explosion, muted dashed)
      ctx!.beginPath();
      ctx!.setLineDash([4, 4]);
      ctx!.moveTo(gx, gy + gh - 8);
      ctx!.lineTo(gx + gw, gy + 12);
      ctx!.strokeStyle = '#7d8187';
      ctx!.lineWidth = 1.2;
      ctx!.stroke();
      ctx!.setLineDash([]);

      // BasinKV Flat Sparse Curve (Twilight violet + pulse)
      ctx!.beginPath();
      const steps = 40;
      const speedFactor = Math.min(1, animState.speed / 400);
      for (let i = 0; i <= steps; i++) {
        const p = i / steps;
        const px = gx + p * gw;
        const basin = gh * (0.72 - 0.14 * Math.log1p(p * 3.5)) + Math.sin(p * 8 + t * (0.04 + speedFactor * 0.06)) * 3;
        const py = gy + basin;
        if (i === 0) ctx!.moveTo(px, py);
        else ctx!.lineTo(px, py);
      }
      ctx!.strokeStyle = '#c4b5fd';
      ctx!.lineWidth = 2;
      ctx!.stroke();

      // Labels
      ctx!.fillStyle = '#7d8187';
      ctx!.fillText('DENSE KV (OOM)', gx + gw - 98, gy + 24);
      ctx!.fillStyle = '#c4b5fd';
      ctx!.fillText(`BASINKV FLAT · ${animState.speed.toFixed(0)} TOK/S`, gx + 8, gy + gh - 12);

      ctx!.fillStyle = '#7d8187';
      ctx!.fillText('0K', gx, h - 18);
      ctx!.fillText('128K', gx + gw * 0.5 - 12, h - 18);
      ctx!.fillText('256K', gx + gw - 28, h - 18);

      if (!isStatic) {
        t += 1;
      }
    }

    mountCanvasLoop(canvas, ({ isStatic }) => drawPoly(isStatic), { onResize: resizePoly });
  }
}

/* ─── 3. Privacy Airlock + Air-Gap 0 B Sandbox ─── */
interface AirlockScene {
  rawHtml: string;
  maskedHtml: string;
  restored: string;
  egressBytes: string;
  tokens: string[];
}

const AIRLOCK_SCENES: AirlockScene[] = [
  {
    rawHtml: `部署发布流水线，使用密钥 <span class="x-mark-secret">sk-live-lx98a4f02d91c7</span> 签发制品并写入生产仓库。`,
    maskedHtml: `部署发布流水线，使用密钥 <span class="x-mark-token">[AIRLOCK_SECRET_KEY_01]</span> 签发制品并写入生产仓库。`,
    restored: `SSE 原位还原：已为密钥 sk-live-lx98a4f02d91c7 生成隔离签名配置（原值仅留存易失 RAM，未离开本机）。`,
    egressBytes: '184 B (REDACTED)',
    tokens: ['API_KEY → [AIRLOCK_SECRET_KEY_01]', 'VOLATILE RAM TTL: 120ms'],
  },
  {
    rawHtml: `连接内网数据库主机 <span class="x-mark-secret">10.24.8.19</span> 排查慢查询，将诊断结果输出至本地报告。`,
    maskedHtml: `连接内网数据库主机 <span class="x-mark-token">[AIRLOCK_LAN_IP_04]</span> 排查慢查询，将诊断结果输出至本地报告。`,
    restored: `SSE 原位还原：已生成 10.24.8.19 索引诊断命令（公网请求零暴露私网拓扑）。`,
    egressBytes: '162 B (REDACTED)',
    tokens: ['PRIVATE_IP → [AIRLOCK_LAN_IP_04]', 'ZERO LAN TOPOLOGY LEAK'],
  },
  {
    rawHtml: `汇总 <span class="x-mark-secret">Project-Helios-Q4</span> 并购尽调纪要，并同步至本地 Memory Wiki。`,
    maskedHtml: `汇总 <span class="x-mark-token">[AIRLOCK_CODENAME_09]</span> 并购尽调纪要，并同步至本地 Memory Wiki。`,
    restored: `SSE 原位还原：Project-Helios-Q4 纪要已归档至 ~/.lingerx/wiki/helios.md，云端仅见匿名占位符。`,
    egressBytes: '176 B (REDACTED)',
    tokens: ['CODENAME → [AIRLOCK_CODENAME_09]', 'MARKDOWN LOCAL VAULT'],
  },
];

function initAirlock(): void {
  const sceneBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-airlock-scene]'));
  const airgapBtn = document.getElementById('airgap-toggle') as HTMLButtonElement | null;
  const airgapLabel = document.getElementById('airgap-label');
  const pipeline = document.getElementById('airlock-pipeline');
  const rawEl = document.getElementById('airlock-raw');
  const maskedEl = document.getElementById('airlock-masked');
  const restoredEl = document.getElementById('airlock-restored');
  const detectedEl = document.getElementById('airlock-detected');
  const egressTitle = document.getElementById('airlock-egress-title');
  const egressBytes = document.getElementById('airlock-egress-bytes');
  const bridgeStatus = document.getElementById('bridge-status');
  const flowPath = document.getElementById('bridge-flow-path');
  const returnPath = document.getElementById('bridge-return-path');
  const pulseOut = document.getElementById('bridge-pulse-out');
  const pulseIn = document.getElementById('bridge-pulse-in');
  const lockMark = document.getElementById('bridge-lock-mark');
  const auditBadge = document.getElementById('audit-mode-badge');
  const wanCells = Array.from(document.querySelectorAll<HTMLElement>('[data-net-wan]'));

  let sceneIdx = 0;
  let airgapLocked = false;

  const pulseOutTween = pulseOut
    ? manageInfiniteTween(
        pulseOut,
        gsap.to(pulseOut, { attr: { cx: 100 }, duration: 1.4, repeat: -1, ease: 'none' })
      )
    : null;
  const pulseInTween = pulseIn
    ? manageInfiniteTween(
        pulseIn,
        gsap.to(pulseIn, { attr: { cx: 20 }, duration: 1.4, repeat: -1, ease: 'none' })
      )
    : null;

  function renderAirlock() {
    const s = AIRLOCK_SCENES[sceneIdx];
    sceneBtns.forEach((b, i) => {
      b.classList.toggle('is-active', i === sceneIdx);
      b.setAttribute('aria-selected', String(i === sceneIdx));
    });

    if (rawEl) rawEl.innerHTML = s.rawHtml;
    if (detectedEl) {
      detectedEl.innerHTML = s.tokens.map((t) => `<span class="x-token-chip">${t}</span>`).join('');
    }

    airgapBtn?.classList.toggle('is-locked', airgapLocked);
    airgapBtn?.setAttribute('aria-pressed', String(airgapLocked));
    pipeline?.classList.toggle('is-locked', airgapLocked);

    if (airgapLocked) {
      if (airgapLabel) airgapLabel.textContent = 'AIR-GAP 0 B 纯本地硬锁：已锁定';
      if (egressTitle) egressTitle.textContent = 'STAGE 02 // AIR-GAP 4-PROCESS LOCAL LOCK';
      if (egressBytes) {
        egressBytes.textContent = 'OUTBOUND: 0 B (HARD BLOCKED)';
        egressBytes.classList.add('x-accent-sunset');
      }
      if (maskedEl) {
        maskedEl.textContent =
          '[AIR-GAP HARD LOCK ACTIVE]\n所有公网出站已硬阻断 (0 B)。\n推理路由已自动切换至本机 PolyStrata (127.0.0.1:11435)。';
      }
      if (restoredEl) {
        restoredEl.textContent = '四进程纯本地执行完成：原词全程未触碰任何外部网卡，审计出口字节数为 0 B。';
      }
      if (bridgeStatus) bridgeStatus.textContent = '0 B HARD LOCK';
      flowPath?.setAttribute('stroke', '#ff7a17');
      returnPath?.setAttribute('stroke', '#212327');
      pulseOut?.setAttribute('opacity', '0');
      pulseIn?.setAttribute('opacity', '0');
      pulseOutTween?.setPaused(true);
      pulseInTween?.setPaused(true);
      lockMark?.setAttribute('opacity', '1');
      if (auditBadge) {
        auditBadge.textContent = 'AIR-GAP 0 B LOCKED';
        auditBadge.classList.add('x-accent-sunset');
      }
      wanCells.forEach((cell) => {
        cell.textContent = '0 B BLOCKED';
        cell.classList.add('x-accent-sunset');
      });
    } else {
      if (airgapLabel) airgapLabel.textContent = 'AIR-GAP 0 B 纯本地硬锁：关闭';
      if (egressTitle) egressTitle.textContent = 'STAGE 02 // CLOUD EGRESS PAYLOAD';
      if (egressBytes) {
        egressBytes.textContent = `EGRESS: ${s.egressBytes}`;
        egressBytes.classList.remove('x-accent-sunset');
      }
      if (maskedEl) maskedEl.innerHTML = s.maskedHtml;
      if (restoredEl) restoredEl.textContent = s.restored;
      if (bridgeStatus) bridgeStatus.textContent = 'RAM MASK ↔ SSE';
      flowPath?.setAttribute('stroke', '#ffffff');
      returnPath?.setAttribute('stroke', '#a0c3ec');
      pulseOut?.setAttribute('opacity', '1');
      pulseIn?.setAttribute('opacity', '1');
      pulseOutTween?.setPaused(false);
      pulseInTween?.setPaused(false);
      lockMark?.setAttribute('opacity', '0');
      if (auditBadge) {
        auditBadge.textContent = 'HYBRID REDACTED';
        auditBadge.classList.remove('x-accent-sunset');
      }
      if (wanCells[0]) {
        wanCells[0].textContent = s.egressBytes;
        wanCells[0].classList.remove('x-accent-sunset');
      }
      if (wanCells[1]) {
        wanCells[1].textContent = '64 B SIG';
        wanCells[1].classList.remove('x-accent-sunset');
      }
    }
  }

  sceneBtns.forEach((b) => {
    b.addEventListener('click', () => {
      sceneIdx = Number(b.dataset.airlockScene || 0);
      renderAirlock();
    });
  });

  airgapBtn?.addEventListener('click', () => {
    airgapLocked = !airgapLocked;
    renderAirlock();
  });

  renderAirlock();
}

/* ─── 4. Benchmarks (6 Real Tiers + LoCoMo 95.0% + Linger Benchmark) ─── */
interface HardwareRow {
  hw: string;
  platform: 'mac' | 'nvidia';
  model: string;
  toks: number;
  simplex: number;
  tier: string;
}

const HARDWARE_ROWS: HardwareRow[] = [
  { hw: 'Mac 16 GB', platform: 'mac', model: 'Spark-X2.6-4B Q4_K_M', toks: 41, simplex: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { hw: 'Mac 24 GB', platform: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', toks: 29.9, simplex: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'Mac 32 GB', platform: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', toks: 30, simplex: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 8 GB + 32 GB', platform: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', toks: 50, simplex: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 12 GB + 32 GB', platform: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', toks: 68, simplex: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 24 GB + 64 GB', platform: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', toks: 128.5, simplex: 58.8, tier: '≈ Claude Opus 4.6' },
];

const LOCOMO_DATA = [
  { name: 'LingerX Memory Wiki', score: 95.0, leader: true },
  { name: 'Zep', score: 94.7, leader: false },
  { name: 'Mem0', score: 92.5, leader: false },
  { name: 'Hindsight', score: 92.0, leader: false },
  { name: 'GPT-4o-mini', score: 72.9, leader: false },
  { name: 'OpenAI Memory', score: 52.9, leader: false },
];

const LINGER_BENCH_DATA = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', label: '55.6% (20/36)', pct: 55.6, leader: true },
  { name: 'GPT-5.6-Sol', label: '41.7%', pct: 41.7, leader: false },
  { name: 'GPT-5.6-Luna', label: '22.2%', pct: 22.2, leader: false },
];

function initBenchmarks(): void {
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-bench-filter]'));
  const rowsHost = document.getElementById('bench-rows');
  const locomoHost = document.getElementById('locomo-chart');
  const lingerHost = document.getElementById('linger-bench-chart');

  function renderHardware(filter: string) {
    if (!rowsHost) return;
    filterBtns.forEach((b) => {
      const active = b.dataset.benchFilter === filter;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });

    const filtered = HARDWARE_ROWS.filter((r) => filter === 'all' || r.platform === filter);
    rowsHost.innerHTML = filtered
      .map((r) => {
        const barPct = Math.round((r.toks / 130) * 100);
        return `<div class="x-bench-row">
          <div class="x-bench-hw">${r.hw}</div>
          <div class="x-bench-model">
            <code>${r.model}</code>
            <div class="x-bar-track"><div class="x-bar-fill x-bar-fill--hot" style="width:${barPct}%"></div></div>
          </div>
          <div class="x-bench-num">${r.toks} tok/s</div>
          <div class="x-bench-num">Simplex ${r.simplex}</div>
          <div class="x-bench-tier">${r.tier}</div>
        </div>`;
      })
      .join('');
  }

  filterBtns.forEach((b) => {
    b.addEventListener('click', () => renderHardware(b.dataset.benchFilter || 'all'));
  });
  renderHardware('all');

  if (locomoHost) {
    locomoHost.innerHTML = LOCOMO_DATA.map(
      (item) => `<div class="x-chart-item ${item.leader ? 'is-leader' : ''}">
        <div class="x-chart-meta"><span>${item.name}</span><span>${item.score.toFixed(1)}%</span></div>
        <div class="x-chart-track"><div class="x-chart-bar" style="width:${item.score}%"></div></div>
      </div>`
    ).join('');
  }

  if (lingerHost) {
    lingerHost.innerHTML = LINGER_BENCH_DATA.map(
      (item) => `<div class="x-chart-item ${item.leader ? 'is-leader' : ''}">
        <div class="x-chart-meta"><span>${item.name}</span><span>${item.label}</span></div>
        <div class="x-chart-track"><div class="x-chart-bar" style="width:${Math.round((item.pct / 65) * 100)}%"></div></div>
      </div>`
    ).join('');
  }
}

/* ─── 5. Install Deck, Dry-Run Ed25519 & SHA-256 Hash-Lock Card ─── */
const INSTALL_PLATFORMS: Record<string, { cmd: string; note: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'Apple Silicon 原生安装包 (.dmg) · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，无需 WSL · 免 UAC',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'Linux x64 (.tar.gz / Docker Compose) · 零 root 权限 · 自动保留 ~/.lingerx 知识图谱',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/#mobile  # Android .apk / iOS TestFlight',
    note: 'Android 原生 (.apk) + iOS TestFlight · 通过局域网加密通道直连你的桌面 LingerX 节点',
  },
};

function initInstallAndApproval(): void {
  const osBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-os]'));
  const cmdEl = document.getElementById('install-cmd');
  const noteEl = document.getElementById('install-pkg-note');
  const copyBtn = document.getElementById('copy-cmd-btn') as HTMLButtonElement | null;
  const dryrunBtn = document.getElementById('run-dryrun-btn') as HTMLButtonElement | null;
  const dryrunLog = document.getElementById('dryrun-log');

  let currentCmd = INSTALL_PLATFORMS.macos.cmd;

  osBtns.forEach((b) => {
    b.addEventListener('click', () => {
      const os = b.dataset.os || 'macos';
      const info = INSTALL_PLATFORMS[os];
      if (!info) return;
      osBtns.forEach((btn) => {
        const active = btn.dataset.os === os;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      currentCmd = info.cmd;
      if (cmdEl) cmdEl.textContent = info.cmd;
      if (noteEl) noteEl.textContent = info.note;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(currentCmd);
    } catch {
      // Fallback when clipboard API unavailable in headless context
    }
    copyBtn.textContent = '已复制';
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1500);
  });

  const dryrunSteps = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[1/5] Fetching release manifest from Cloudflare Worker edge...',
    '[2/5] Pinned Ed25519 pubkey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
    '[3/5] Signature verification: VALID (Fail-Closed Gate PASSED)',
    '[4/5] Artifact SHA-256 checksum match: OK · ~/.lingerx preserved',
    '[5/5] DRY_RUN complete: 0 files modified · ready for live install.',
  ];

  let dryrunTimer: number | null = null;
  dryrunBtn?.addEventListener('click', () => {
    if (!dryrunLog) return;
    if (dryrunTimer) window.clearInterval(dryrunTimer);
    let idx = 0;
    dryrunLog.textContent = '';
    dryrunTimer = window.setInterval(() => {
      dryrunLog.textContent += (idx === 0 ? '' : '\n') + dryrunSteps[idx];
      idx += 1;
      if (idx >= dryrunSteps.length && dryrunTimer) {
        window.clearInterval(dryrunTimer);
        dryrunTimer = null;
      }
    }, prefersReduced ? 10 : 210);
  });

  // SHA-256 Payload Hash-Lock Card
  const card = document.getElementById('approval-card');
  const badge = document.getElementById('approval-status-badge');
  const payloadEl = document.getElementById('approval-payload');
  const liveHashEl = document.getElementById('hash-live');
  const feedbackEl = document.getElementById('approval-feedback');
  const btnApprove = document.getElementById('btn-approve');
  const btnTamper = document.getElementById('btn-tamper');
  const btnReset = document.getElementById('btn-reset-hash');

  const CLEAN_PAYLOAD =
    'POST https://api.github.com/repos/oldwinter/linger/releases\nartifact: lingerx-v0.13.0-arm64.dmg\ned25519_sig: verified\nairlock_scrub: 0 secrets leaked';
  const TAMPERED_PAYLOAD =
    'POST https://api.github.com/repos/oldwinter/linger/releases\nartifact: lingerx-v0.13.0-arm64.dmg\ned25519_sig: verified\nairlock_scrub: 1 secrets leaked  <-- [1-BYTE MUTATION]';
  const EXPECTED_HASH = '8f4e91c7d20b6a3c51f0a8e274b9d1c34a62f810e9c5d3b71a20f48e6c19b302';
  const TAMPERED_HASH = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

  let isTampered = false;

  function resetApproval() {
    isTampered = false;
    card?.classList.remove('is-approved', 'is-tampered');
    if (badge) {
      badge.textContent = 'AWAITING SIGNATURE';
      badge.classList.remove('x-accent-sunset');
    }
    if (payloadEl) payloadEl.textContent = CLEAN_PAYLOAD;
    if (liveHashEl) liveHashEl.textContent = EXPECTED_HASH;
    if (feedbackEl) {
      feedbackEl.textContent =
        '状态就绪：载荷摘要匹配，点击「批准放行」或测试「1-Byte 篡改」触发 Fail-Closed 熔断。';
    }
  }

  btnTamper?.addEventListener('click', () => {
    isTampered = true;
    card?.classList.remove('is-approved');
    card?.classList.add('is-tampered');
    if (badge) {
      badge.textContent = 'FAIL-CLOSED TRIPPED';
      badge.classList.add('x-accent-sunset');
    }
    if (payloadEl) payloadEl.textContent = TAMPERED_PAYLOAD;
    if (liveHashEl) liveHashEl.textContent = TAMPERED_HASH;
    if (feedbackEl) {
      feedbackEl.textContent =
        '熔断触发：检测到 1 字节载荷篡改，SHA-256 摘要不匹配，已自动撤销审批并阻断外发。';
    }
  });

  btnApprove?.addEventListener('click', () => {
    if (isTampered) {
      if (feedbackEl) {
        feedbackEl.textContent =
          '拒绝放行（Fail-Closed）：当前载荷哈希失配，必须先重置载荷并重新核验。';
      }
      return;
    }
    card?.classList.remove('is-tampered');
    card?.classList.add('is-approved');
    if (badge) {
      badge.textContent = 'APPROVED · HASH LOCKED';
      badge.classList.remove('x-accent-sunset');
    }
    if (feedbackEl) {
      feedbackEl.textContent =
        '放行成功：SHA-256 载荷哈希锁核验一致，已单次放行该外发请求并写入本机不可变审计日志。';
    }
  });

  btnReset?.addEventListener('click', resetApproval);
}

/* ─── 6. GSAP ScrollTrigger Choreography (No opacity:0 trap!) ─── */
function initMotion(): void {
  if (prefersReduced) return;

  // Gentle entrance for cards on scroll using y-translation + subtle opacity from 0.72 -> 1
  // so no section ever gets stuck invisible even on instant scroll jumps.
  const cards = gsap.utils.toArray<HTMLElement>('.x-card');
  cards.forEach((card) => {
    gsap.fromTo(
      card,
      { y: 18, opacity: 0.75 },
      {
        y: 0,
        opacity: 1,
        duration: 0.55,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 92%',
          once: true,
        },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroCosmos();
  initPolyStrata();
  initAirlock();
  initBenchmarks();
  initInstallAndApproval();
  initMotion();
});

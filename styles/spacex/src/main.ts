import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1. Overlay Nav Scroll & Mobile Toggle ---------- */
function initNav(): void {
  const nav = document.getElementById('topNav');
  const burger = document.getElementById('navBurger');
  const menu = document.getElementById('mobileMenu');

  if (nav) {
    const onScroll = () => {
      nav.classList.toggle('is-scrolled', window.scrollY > 36);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (burger && menu) {
    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!open));
      menu.hidden = open;
    });
    menu.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        burger.setAttribute('aria-expanded', 'false');
        menu.hidden = true;
      });
    });
  }
}

/* ---------- 2. Full-Bleed Orbital Horizon & Trajectory Hero Canvas ---------- */
function initOrbitalHeroCanvas(): void {
  const canvas = document.getElementById('orbitalHeroCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let tick = 0;

  interface Star {
    x: number;
    y: number;
    r: number;
    a: number;
    phase: number;
  }

  const stars: Star[] = Array.from({ length: 140 }, (_, i) => ({
    x: ((i * 197.3) % 1000) / 1000,
    y: ((i * 353.7) % 1000) / 1000,
    r: i % 9 === 0 ? 1.6 : 0.9,
    a: 0.2 + (i % 7) * 0.1,
    phase: i * 0.43,
  }));

  function resize(): void {
    const rect = canvas!.getBoundingClientRect();
    w = Math.max(320, rect.width);
    h = Math.max(500, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas!.width = Math.round(w * dpr);
    canvas!.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function render(isStatic = true): void {
    ctx!.fillStyle = '#000000';
    ctx!.fillRect(0, 0, w, h);

    // Crisp deep-space starfield
    for (const s of stars) {
      const twinkle = 0.7 + 0.3 * Math.sin(tick * 1.4 + s.phase);
      ctx!.fillStyle = `rgba(240, 240, 250, ${(s.a * twinkle).toFixed(3)})`;
      ctx!.fillRect(s.x * w, s.y * h * 0.82, s.r, s.r);
    }

    // Photographic Planetary Horizon Limb (stark monochrome atmospheric rim on right-lower frame)
    const cx = w * 0.78;
    const radius = Math.max(w, h) * 0.88;
    const cy = h + radius * 0.74;

    // Outer thin atmospheric rim glow (monochrome silver-white)
    const rimGrad = ctx!.createRadialGradient(cx, cy, radius * 0.96, cx, cy, radius * 1.07);
    rimGrad.addColorStop(0, 'rgba(0, 0, 0, 1)');
    rimGrad.addColorStop(0.55, 'rgba(240, 240, 250, 0.38)');
    rimGrad.addColorStop(0.72, 'rgba(255, 255, 255, 0.14)');
    rimGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx!.beginPath();
    ctx!.arc(cx, cy, radius * 1.07, Math.PI, Math.PI * 2);
    ctx!.fillStyle = rimGrad;
    ctx!.fill();

    // Solid dark planet curvature occluding stars below limb
    ctx!.beginPath();
    ctx!.arc(cx, cy, radius * 0.992, Math.PI, Math.PI * 2);
    ctx!.fillStyle = '#000000';
    ctx!.fill();

    // Fine horizon stroke
    ctx!.beginPath();
    ctx!.arc(cx, cy, radius * 0.996, Math.PI * 1.06, Math.PI * 1.94);
    ctx!.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx!.lineWidth = 1.3;
    ctx!.stroke();

    // Ascending Orbital Trajectory Curve (upper right aerospace composition)
    const startX = w * 0.52;
    const startY = h * 0.78;
    const ctrlX = w * 0.66;
    const ctrlY = h * 0.24;
    const endX = w * 0.96;
    const endY = h * 0.16;

    ctx!.save();
    ctx!.beginPath();
    ctx!.moveTo(startX, startY);
    ctx!.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
    ctx!.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx!.lineWidth = 1;
    ctx!.setLineDash([4, 6]);
    ctx!.stroke();
    ctx!.restore();

    // Active Spacecraft Beacon gliding along orbital arc
    const p = (tick * 0.085) % 1;
    const inv = 1 - p;
    const vx = inv * inv * startX + 2 * inv * p * ctrlX + p * p * endX;
    const vy = inv * inv * startY + 2 * inv * p * ctrlY + p * p * endY;

    // Exhaust trail segment behind beacon
    ctx!.beginPath();
    const trailSteps = 18;
    for (let i = 0; i <= trailSteps; i++) {
      const tp = Math.max(0, p - i * 0.012);
      const ti = 1 - tp;
      const tx = ti * ti * startX + 2 * ti * tp * ctrlX + tp * tp * endX;
      const ty = ti * ti * startY + 2 * ti * tp * ctrlY + tp * tp * endY;
      if (i === 0) ctx!.moveTo(tx, ty);
      else ctx!.lineTo(tx, ty);
    }
    ctx!.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx!.lineWidth = 1.8;
    ctx!.stroke();

    // Spacecraft Crosshair Marker + Telemetry Tag (visible on wide screens)
    ctx!.strokeStyle = '#ffffff';
    ctx!.lineWidth = 1;
    ctx!.beginPath();
    ctx!.arc(vx, vy, 6, 0, Math.PI * 2);
    ctx!.stroke();
    ctx!.fillStyle = '#ffffff';
    ctx!.fillRect(vx - 1.5, vy - 1.5, 3, 3);

    if (w >= 720) {
      ctx!.font = '700 11px "Barlow", Arial, sans-serif';
      ctx!.fillStyle = 'rgba(240, 240, 250, 0.78)';
      ctx!.fillText('LINGERX-013 // APOGEE 256K', Math.min(w - 190, vx + 14), Math.max(88, vy - 10));

      // Subtle aerospace altitude ticks on far right edge
      ctx!.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      for (let i = 0; i < 8; i++) {
        const ty = h * 0.2 + i * 44;
        ctx!.beginPath();
        ctx!.moveTo(w - 28, ty);
        ctx!.lineTo(w - 14, ty);
        ctx!.stroke();
      }
    }

    if (!isStatic) {
      tick += 0.016;
    }
  }

  resize();
  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic), { onResize: resize });
}

/* ---------- 3. PolyStrata Propulsion Deck (#polystrata) ---------- */
interface SxTier {
  code: string;
  title: string;
  desc: string;
  speed: number;
  model: string;
  ctx: string;
  vram: string;
  hot: number;
  warm: number;
  cold: number;
  canDflash: boolean;
  dflashSpeed: number;
  reach: number;
}

const SX_TIERS: Record<string, SxTier> = {
  'tier-8gb': {
    code: 'STAGE 01 · CONSUMER 8 GB VRAM + 32 GB RAM',
    title: '8 GB 显存突破 128K 长上下文边界',
    desc: 'Qwen4-35B-A3B 搭配 BasinKV 稀疏卸载，在消费级 8 GB 显卡稳定飙出 82–94 tok/s @ 128K。',
    speed: 94.0,
    model: 'Qwen4-35B-A3B',
    ctx: 'BASINKV 128K',
    vram: '7.4 / 8.0 GB · 82–94 TOK/S',
    hot: 58,
    warm: 32,
    cold: 10,
    canDflash: false,
    dflashSpeed: 94.0,
    reach: 0.56,
  },
  'tier-12gb': {
    code: 'STAGE 02 · RTX 3060 12 GB + 64 GB RAM',
    title: '12 GB 消费级显存稳跑 125B CLAUDE 级模型',
    desc: 'Qwen3.8-Flash-Next 125B 借助 PolyStrata 热/温/冷三级无阻塞调度，在 RTX 3060 12 GB + 64 GB RAM 达成 45.5 tok/s。',
    speed: 45.5,
    model: 'Qwen3.8-Flash-Next (125B)',
    ctx: 'BASINKV 128K–256K',
    vram: '11.4 / 12.0 GB · 0 OOM',
    hot: 42,
    warm: 44,
    cold: 14,
    canDflash: false,
    dflashSpeed: 45.5,
    reach: 0.72,
  },
  'tier-24gb': {
    code: 'STAGE 03 · RTX 4090 D 24 GB + 64 GB RAM',
    title: 'RTX 4090 D 256K 满载 + DFLASH2 399 TOK/S',
    desc: '常规模式 131–191 tok/s @ 256K；启用 DFlash2 投机解码后吞吐瞬时推进至 399 tok/s 峰值。',
    speed: 191.0,
    model: 'Qwen4-35B-A3B / 125B',
    ctx: 'BASINKV 256K',
    vram: '21.8 / 24.0 GB · 131–191 TOK/S',
    hot: 76,
    warm: 19,
    cold: 5,
    canDflash: true,
    dflashSpeed: 399.0,
    reach: 0.96,
  },
  'tier-m5': {
    code: 'STAGE 04 · APPLE M5 ULTRA UNIFIED MEMORY',
    title: 'APPLE M5 ULTRA 统一内存稳态 105 TOK/S @ 256K',
    desc: '高带宽统一内存配合 BasinKV 稀疏检索，256K 仓库全量入窗保持零抖动百字级输出。',
    speed: 105.0,
    model: 'Qwen3.8-Flash-Next / Inkling',
    ctx: 'BASINKV 256K',
    vram: 'UNIFIED 68 GB · 105 TOK/S',
    hot: 68,
    warm: 28,
    cold: 4,
    canDflash: false,
    dflashSpeed: 105.0,
    reach: 0.92,
  },
};

function initPolyStrata(): void {
  const tabs = document.querySelectorAll<HTMLButtonElement>('#polystrata [data-tier]');
  const codeEl = document.getElementById('sxPolyCode');
  const speedEl = document.getElementById('sxPolySpeed');
  const titleEl = document.getElementById('sxPolyTitle');
  const descEl = document.getElementById('sxPolyDesc');
  const modelEl = document.getElementById('sxPolyModel');
  const ctxEl = document.getElementById('sxPolyCtx');
  const vramEl = document.getElementById('sxPolyVram');
  const dflashBtn = document.getElementById('sxDflashBtn') as HTMLButtonElement | null;
  const dflashHint = document.getElementById('sxDflashHint');
  const hotVal = document.getElementById('sxHotVal');
  const warmVal = document.getElementById('sxWarmVal');
  const coldVal = document.getElementById('sxColdVal');
  const hotBar = document.getElementById('sxHotBar') as HTMLElement | null;
  const warmBar = document.getElementById('sxWarmBar') as HTMLElement | null;
  const coldBar = document.getElementById('sxColdBar') as HTMLElement | null;
  const liveStatus = document.getElementById('sxLiveStatus');

  let current = SX_TIERS['tier-12gb'];
  let dflashOn = false;
  const counter = { v: current.speed };

  function updateUI(): void {
    const target = current.canDflash && dflashOn ? current.dflashSpeed : current.speed;
    if (codeEl) codeEl.textContent = current.code;
    if (titleEl) titleEl.textContent = current.title;
    if (descEl) descEl.textContent = current.desc;
    if (modelEl) modelEl.textContent = current.model;
    if (ctxEl) ctxEl.textContent = current.ctx;
    if (vramEl) {
      vramEl.textContent = current.canDflash && dflashOn
        ? '22.4 / 24.0 GB · DFLASH2 399 TOK/S'
        : current.vram;
    }
    if (liveStatus) {
      liveStatus.textContent = current.canDflash && dflashOn ? 'AFTERBURNER · 399 TOK/S' : 'NOMINAL · 60 FPS';
    }

    if (hotVal) hotVal.textContent = `${current.hot}%`;
    if (warmVal) warmVal.textContent = `${current.warm}%`;
    if (coldVal) coldVal.textContent = `${current.cold}%`;
    if (hotBar) hotBar.style.width = `${current.hot}%`;
    if (warmBar) warmBar.style.width = `${current.warm}%`;
    if (coldBar) coldBar.style.width = `${current.cold}%`;

    if (dflashBtn) {
      dflashBtn.disabled = !current.canDflash;
      dflashBtn.setAttribute('aria-pressed', String(current.canDflash && dflashOn));
      dflashBtn.textContent = current.canDflash
        ? dflashOn
          ? 'DFLASH2 ACTIVE (399)'
          : 'ENGAGE DFLASH2 (399)'
        : 'STAGE 03 ONLY';
    }
    if (dflashHint) {
      dflashHint.textContent = current.canDflash
        ? dflashOn
          ? 'DFlash2 投机解码已激活：RTX 4090 D 24 GB 达到 399 tok/s 峰值。'
          : 'RTX 4090 D 就绪：点击启动 DFlash2，将 131–191 tok/s 推至 399 tok/s。'
        : '切换至 STAGE 03 (RTX 4090 D 24 GB) 可启动 399 tok/s 投机解码峰值。';
    }

    if (speedEl) {
      if (reducedMotion) {
        counter.v = target;
        speedEl.textContent = target >= 100 ? target.toFixed(0) : target.toFixed(1);
      } else {
        gsap.to(counter, {
          v: target,
          duration: 0.5,
          ease: 'power2.out',
          onUpdate: () => {
            speedEl.textContent = counter.v >= 100 ? counter.v.toFixed(0) : counter.v.toFixed(1);
          },
        });
      }
    }
  }

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.tier || 'tier-12gb';
      if (!SX_TIERS[id]) return;
      current = SX_TIERS[id];
      if (!current.canDflash) dflashOn = false;
      tabs.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      updateUI();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    if (!current.canDflash) return;
    dflashOn = !dflashOn;
    updateUI();
  });

  updateUI();

  // Monochrome Aerospace Telemetry Canvas
  const canvas = document.getElementById('sxPolyCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let t = 0;

  function resize(): void {
    const rect = canvas!.getBoundingClientRect();
    w = Math.max(260, rect.width);
    h = Math.max(300, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas!.width = Math.round(w * dpr);
    canvas!.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(isStatic = true): void {
    ctx!.fillStyle = '#000000';
    ctx!.fillRect(0, 0, w, h);

    const pad = 22;

    // Fine aerospace grid
    ctx!.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx!.lineWidth = 1;
    for (let x = pad; x < w - pad; x += 36) {
      ctx!.beginPath();
      ctx!.moveTo(x, pad);
      ctx!.lineTo(x, h - pad);
      ctx!.stroke();
    }
    for (let y = pad; y < h - pad; y += 36) {
      ctx!.beginPath();
      ctx!.moveTo(pad, y);
      ctx!.lineTo(w - pad, y);
      ctx!.stroke();
    }

    // Top Half: 3-Stage Expert Channels
    const stages = [
      { label: 'S1 VRAM', pct: current.hot, alpha: 1 },
      { label: 'S2 RAM ', pct: current.warm, alpha: 0.65 },
      { label: 'S3 NVME', pct: current.cold, alpha: 0.38 },
    ];
    const slots = 10;
    stages.forEach((st, idx) => {
      const y = 22 + idx * 34;
      ctx!.font = '700 10px "Barlow", Arial, sans-serif';
      ctx!.fillStyle = '#c8c8d4';
      ctx!.textAlign = 'left';
      ctx!.fillText(st.label, pad, y + 11);

      const startX = pad + 56;
      const cellW = Math.max(10, (w - startX - pad - (slots - 1) * 6) / slots);
      const lit = Math.max(1, Math.round((st.pct / 100) * slots));
      for (let i = 0; i < slots; i++) {
        const x = startX + i * (cellW + 6);
        const active = i < lit;
        const pulse = 0.6 + 0.4 * Math.sin(t * (dflashOn ? 5.5 : 2.5) + i * 0.6 + idx * 1.4);
        ctx!.fillStyle = active
          ? `rgba(255, 255, 255, ${(st.alpha * pulse).toFixed(3)})`
          : 'rgba(255, 255, 255, 0.08)';
        ctx!.fillRect(x, y, cellW, 13);
      }
    });

    // Bottom Half: Flight Envelope BasinKV Curve
    const chartTop = 140;
    const chartBottom = Math.min(h - 28, 326);
    const chartLeft = pad + 26;
    const chartRight = w - pad;
    const chartW = Math.max(100, chartRight - chartLeft);
    const chartH = Math.max(70, chartBottom - chartTop - 16);

    ctx!.strokeStyle = '#3a3a3f';
    ctx!.beginPath();
    ctx!.moveTo(chartLeft, chartTop + 12);
    ctx!.lineTo(chartLeft, chartBottom);
    ctx!.lineTo(chartRight, chartBottom);
    ctx!.stroke();

    // Dense KV OOM Ceiling (dashed grey-white)
    ctx!.save();
    ctx!.strokeStyle = 'rgba(240, 240, 250, 0.45)';
    ctx!.setLineDash([5, 5]);
    ctx!.beginPath();
    ctx!.moveTo(chartLeft, chartBottom - 6);
    ctx!.lineTo(chartLeft + chartW * 0.46, chartTop + 18);
    ctx!.lineTo(chartRight, chartTop + 16);
    ctx!.stroke();
    ctx!.restore();

    // BasinKV Sparse Flight Profile (solid crisp white)
    ctx!.strokeStyle = '#ffffff';
    ctx!.lineWidth = 2;
    ctx!.beginPath();
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = chartLeft + u * chartW * current.reach;
      const yNorm = 0.14 + 0.34 * Math.pow(u, 0.52) + Math.sin(u * 7 + t) * 0.012;
      const y = chartBottom - yNorm * chartH;
      if (i === 0) ctx!.moveTo(x, y);
      else ctx!.lineTo(x, y);
    }
    ctx!.stroke();

    // Moving Telemetry Cursor
    const cu = (t * (dflashOn ? 0.2 : 0.1)) % 1;
    const cx = chartLeft + cu * chartW * current.reach;
    const cy = chartBottom - (0.14 + 0.34 * Math.pow(cu, 0.52)) * chartH;
    ctx!.strokeStyle = '#ffffff';
    ctx!.lineWidth = 1.2;
    ctx!.beginPath();
    ctx!.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx!.stroke();

    ctx!.font = '400 10px "Barlow", Arial, sans-serif';
    ctx!.fillStyle = '#9a9aa4';
    ctx!.textAlign = 'left';
    ctx!.fillText('0K', chartLeft, chartBottom + 16);
    ctx!.textAlign = 'center';
    ctx!.fillText('128K', chartLeft + chartW * 0.5, chartBottom + 16);
    ctx!.textAlign = 'right';
    ctx!.fillText('256K', chartRight, chartBottom + 16);

    if (!isStatic) {
      t += 0.022;
    }
  }

  resize();
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* ---------- 4. Privacy Airlock Chamber (#airlock) ---------- */
interface SxScenario {
  local: string;
  cloud: string;
  restored: string;
  bytes: string;
}

const SX_SCENARIOS: Record<string, SxScenario> = {
  apikey: {
    local:
      '轮换部署流水线凭据：<br/><code>API_KEY=<span class="tok-raw">sk-live-98f2a4c7e19b4d0a</span></code><br/>以及签发令牌 <span class="tok-raw">ghp_LingerXProd9912</span>。',
    cloud:
      '轮换部署流水线凭据：<br/><code>API_KEY=<span class="tok-masked">[AIRLOCK_KEY_01]</span></code><br/>以及签发令牌 <span class="tok-masked">[AIRLOCK_TOKEN_02]</span>。',
    restored:
      '已生成轮换脚本：吊销 <span class="tok-restored">sk-live-98f2a4c7e19b4d0a</span> 并由 <code>Fill-Not-Reveal</code> 凭据金库注入 <span class="tok-restored">ghp_LingerXProd9912</span>。',
    bytes: '142 B',
  },
  intranet: {
    local:
      '诊断内网遥测库延迟：核查主节点 <span class="tok-raw">10.24.8.19:5432</span> 与热备节点 <span class="tok-raw">10.24.8.22:5432</span> 的复制队列。',
    cloud:
      '诊断内网遥测库延迟：核查主节点 <span class="tok-masked">[NODE_ALPHA]:5432</span> 与热备节点 <span class="tok-masked">[NODE_BETA]:5432</span> 的复制队列。',
    restored:
      '定位完毕：<span class="tok-restored">10.24.8.19:5432</span> 的 WAL 缓冲饱和，已输出针对 <span class="tok-restored">10.24.8.22:5432</span> 的平滑扩容配置。',
    bytes: '128 B',
  },
  codename: {
    local:
      '归档绝密任务 <span class="tok-raw">Project-Valkyrie-7</span> 的 <span class="tok-raw">Q4-Merger-Valuation</span> 审阅结论并写入本地 Memory Wiki。',
    cloud:
      '归档绝密任务 <span class="tok-masked">[MISSION_CODENAME_01]</span> 的 <span class="tok-masked">[FIN_REPORT_02]</span> 审阅结论并写入本地 Memory Wiki。',
    restored:
      '已同步至纯文本图谱：<code>wiki/missions/<span class="tok-restored">Project-Valkyrie-7</span>.md</code> 已收录 <span class="tok-restored">Q4-Merger-Valuation</span> 全部 4 项要点。',
    bytes: '156 B',
  },
};

function initAirlock(): void {
  const tabs = document.querySelectorAll<HTMLButtonElement>('#airlock [data-sc]');
  const localEl = document.getElementById('sxLocalPayload');
  const cloudEl = document.getElementById('sxCloudPayload');
  const restoreEl = document.getElementById('sxRestorePayload');
  const cloudHead = document.getElementById('sxCloudHead');
  const cloudState = document.getElementById('sxCloudState');
  const cloudFoot = document.getElementById('sxCloudFoot');
  const restoreHead = document.getElementById('sxRestoreHead');
  const restoreState = document.getElementById('sxRestoreState');
  const bulkheadBox = document.getElementById('sxBulkheadBox');
  const chamberWrap = document.getElementById('sxChamberWrapper');
  const airgapBtn = document.getElementById('sxAirgapBtn');
  const airgapLabel = document.getElementById('sxAirgapLabel');
  const egressCounter = document.getElementById('sxEgressCounter');
  const bulkheadNote = document.getElementById('sxBulkheadNote');
  const proxyState = document.getElementById('sxProxyState');
  const auditEgress = document.getElementById('sxAuditEgress');
  const replayBtn = document.getElementById('sxAirlockReplay');

  let activeSc = 'apikey';
  let sealed = false;

  function render(pulse = false): void {
    const sc = SX_SCENARIOS[activeSc];
    if (localEl) localEl.innerHTML = sc.local;

    bulkheadBox?.classList.toggle('is-sealed', sealed);
    chamberWrap?.classList.toggle('is-sealed', sealed);
    airgapBtn?.setAttribute('aria-pressed', String(sealed));

    if (sealed) {
      if (airgapLabel) airgapLabel.textContent = 'AIR-GAP SEALED · 0 B (RELEASE)';
      if (egressCounter) egressCounter.textContent = 'EGRESS: 0 B · SEALED';
      if (bulkheadNote) bulkheadNote.textContent = '四进程全部公网套接字硬锁断开（0 B）。全部请求由本机 PolyStrata 独立完成。';
      if (proxyState) proxyState.textContent = '0 B SEALED';
      if (auditEgress) auditEgress.textContent = '0 B HARD SEALED';
      if (cloudHead) cloudHead.textContent = 'CHAMBER 02 · BULKHEAD SEALED';
      if (cloudState) cloudState.textContent = '0 B BLOCKED';
      if (cloudEl) {
        cloudEl.innerHTML =
          '<strong>[AIR-GAP BULKHEAD SEALED]</strong><br/>四进程公网出站已物理阻断。<br/><code>OUTBOUND_BYTES = 0 B · STATUS = EACCES</code><br/>已自动切换至本机 PolyStrata 125B 闭环执行。';
      }
      if (cloudFoot) cloudFoot.textContent = 'DESKTOP-SHELL / POLYSTRATA-D / MEMORY-WIKI / AIRLOCK-PROXY 全部 0 B 公网流量。';
      if (restoreHead) restoreHead.textContent = 'CHAMBER 03 · LOCAL POLYSTRATA OUTPUT';
      if (restoreState) restoreState.textContent = '100% LOCAL';
      if (restoreEl) restoreEl.innerHTML = sc.restored;
    } else {
      if (airgapLabel) airgapLabel.textContent = 'ENGAGE AIR-GAP 0 B LOCK';
      if (egressCounter) egressCounter.textContent = `EGRESS: ${sc.bytes} MASKED`;
      if (bulkheadNote) bulkheadNote.textContent = '当前：易失内存双向气闸模式（0 原词外泄）。点击可物理封死四进程全部公网出站。';
      if (proxyState) proxyState.textContent = 'RAM MASK';
      if (auditEgress) auditEgress.textContent = `${sc.bytes} MASKED`;
      if (cloudHead) cloudHead.textContent = 'CHAMBER 02 · SANITIZED EGRESS';
      if (cloudState) cloudState.textContent = 'MASKED';
      if (cloudEl) cloudEl.innerHTML = sc.cloud;
      if (cloudFoot) cloudFoot.textContent = '敏感词已被替换为会话级随机占位符，云端无法反推原文。';
      if (restoreHead) restoreHead.textContent = 'CHAMBER 03 · SSE STREAM RESTORE';
      if (restoreState) restoreState.textContent = 'SUB-MS';
      if (restoreEl) restoreEl.innerHTML = sc.restored;
    }

    if (pulse && !reducedMotion) {
      gsap.fromTo(
        [localEl, cloudEl, restoreEl],
        { opacity: 0.65, y: 6 },
        { opacity: 1, y: 0, duration: 0.3, stagger: 0.08, ease: 'power2.out' }
      );
    }
  }

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.sc || 'apikey';
      if (!SX_SCENARIOS[key]) return;
      activeSc = key;
      tabs.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      render(true);
    });
  });

  airgapBtn?.addEventListener('click', () => {
    sealed = !sealed;
    render(true);
  });

  replayBtn?.addEventListener('click', () => render(true));

  render(false);
}

/* ---------- 5. 6-Tier Consumer Hardware Matrix (#benchmarks) ---------- */
interface HwEntry {
  vendor: 'mac' | 'nvidia';
  name: string;
  model: string;
  speed: number;
  simplex: number;
  equiv: string;
  flagship?: boolean;
}

const HW_MATRIX: HwEntry[] = [
  { vendor: 'mac', name: 'MAC 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, simplex: 31.5, equiv: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', name: 'MAC 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, simplex: 53.4, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', name: 'MAC 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, simplex: 54.2, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, simplex: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, simplex: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, simplex: 58.8, equiv: '≈ Claude Opus 4.6', flagship: true },
];

function initBenchmarks(): void {
  const listEl = document.getElementById('sxHwMatrix');
  const btns = document.querySelectorAll<HTMLButtonElement>('#benchmarks [data-hw]');
  if (!listEl) return;

  function draw(filter: string): void {
    const rows = filter === 'all' ? HW_MATRIX : HW_MATRIX.filter((r) => r.vendor === filter);
    listEl!.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, Math.round((r.speed / 128.5) * 100));
        return `
          <article class="sx-hw-card ${r.flagship ? 'is-flagship' : ''}">
            <div class="sx-hw-head">
              <h4 class="sx-hw-name">${r.name}</h4>
              <span class="micro-cap">${r.vendor === 'mac' ? 'APPLE' : 'CUDA'}</span>
            </div>
            <div class="sx-hw-model">${r.model}</div>
            <div class="sx-hw-nums">
              <div>
                <span class="sx-hw-big">${r.speed}</span>
                <span class="sx-hw-label">TOK/S</span>
              </div>
              <div style="text-align:right">
                <span class="sx-hw-big">${r.simplex.toFixed(1)}</span>
                <span class="sx-hw-label">SIMPLEXAI</span>
              </div>
            </div>
            <div class="sx-hw-bar"><div class="sx-hw-bar-fill" style="width:${pct}%"></div></div>
            <div class="sx-hw-equiv">CAPABILITY: <strong>${r.equiv}</strong></div>
          </article>
        `;
      })
      .join('');

    if (!reducedMotion) {
      gsap.fromTo(
        listEl!.querySelectorAll('.sx-hw-card'),
        { y: 12, opacity: 0.72 },
        { y: 0, opacity: 1, duration: 0.34, stagger: 0.05, ease: 'power2.out' }
      );
    }
  }

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.hw || 'all';
      btns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      draw(f);
    });
  });

  draw('all');
}

/* ---------- 6. Deploy, Ed25519 Dry-Run & SHA-256 Interlock (#install) ---------- */
const SX_OS: Record<string, { cmd: string; meta: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'macOS Apple Silicon (.dmg) · 自动校验 SHA-256 · 免 sudo · 保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    meta: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，无需 WSL · 免 UAC',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 校验 · 支持 LINGERX_DRY_RUN=1',
  },
  mobile: {
    cmd: 'open https://lingerx.oldwinter.top/#mobile-companion',
    meta: 'Android (.apk) + iOS TestFlight · 局域网端到端审批与 Memory Wiki 随身查阅',
  },
};

async function sha256Hex(str: string): Promise<string> {
  if (window.crypto?.subtle) {
    const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let a = 0x6a09e667;
  let b = 0xbb67ae85;
  for (let i = 0; i < str.length; i++) {
    a = Math.imul(a ^ str.charCodeAt(i), 2654435761);
    b = Math.imul(b ^ str.charCodeAt(i), 1597334677);
  }
  return ((a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0')).repeat(4).slice(0, 64);
}

function initInstall(): void {
  const osBtns = document.querySelectorAll<HTMLButtonElement>('#install [data-os]');
  const cmdEl = document.getElementById('sxCmdText');
  const metaEl = document.getElementById('sxOsMeta');
  const copyBtn = document.getElementById('sxCopyBtn');
  const dryBtn = document.getElementById('sxDryRunBtn');
  const term = document.getElementById('sxDryRunTerm');

  let curOs = 'macos';
  osBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const os = btn.dataset.os || 'macos';
      if (!SX_OS[os]) return;
      curOs = os;
      osBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      if (cmdEl) cmdEl.textContent = SX_OS[os].cmd;
      if (metaEl) metaEl.textContent = SX_OS[os].meta;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(SX_OS[curOs].cmd);
    } catch {
      // ignore
    }
    copyBtn.textContent = 'COPIED';
    setTimeout(() => {
      copyBtn.textContent = 'COPY';
    }, 1400);
  });

  let timers: number[] = [];
  dryBtn?.addEventListener('click', () => {
    if (!term) return;
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    term.innerHTML = '';
    const steps = [
      { cls: '', text: `$ LINGERX_DRY_RUN=1 ${SX_OS[curOs].cmd}` },
      { cls: 't-dim', text: '[T-00:04] PREFLIGHT MODE: ZERO WRITE · PRESERVING ~/.lingerx' },
      { cls: 't-dim', text: '[T-00:03] CLOUDFLARE EDGE MANIFEST + DETACHED ED25519 SIGNATURE RECEIVED' },
      { cls: 't-ok', text: '[T-00:02] PINNED PUBKEY: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: 't-ok', text: '[T-00:01] ED25519 FAIL-CLOSED VERIFICATION: PASS · SHA-256 MATCH' },
      { cls: 't-ok', text: '[T-00:00] GO FOR LAUNCH — READY FOR NO-SUDO / NO-UAC INSTALL' },
    ];
    steps.forEach((s, idx) => {
      const id = window.setTimeout(() => {
        const div = document.createElement('div');
        div.className = `t-line ${s.cls}`;
        div.textContent = s.text;
        term.appendChild(div);
      }, reducedMotion ? 0 : idx * 170);
      timers.push(id);
    });
  });

  // SHA-256 Payload Interlock
  const CLEAN = '{"mission":"lingerx-v0.13.0","channel":"release","signed":true,"transferCents":0}';
  const TAMPERED = '{"mission":"lingerx-v0.13.0","channel":"release","signed":true,"transferCents":1}';

  const card = document.getElementById('sxApprovalCard');
  const badge = document.getElementById('sxLockBadge');
  const payloadEl = document.getElementById('sxPayloadView');
  const expectedEl = document.getElementById('sxExpectedHash');
  const liveEl = document.getElementById('sxLiveHash');
  const verdictEl = document.getElementById('sxHashVerdict');
  const approveBtn = document.getElementById('sxApproveBtn');
  const tamperBtn = document.getElementById('sxTamperBtn');
  const resetBtn = document.getElementById('sxResetBtn');

  let cleanHash = '';
  let status: 'pending' | 'approved' | 'aborted' = 'pending';

  async function syncLock(): Promise<void> {
    if (!cleanHash) cleanHash = await sha256Hex(CLEAN);
    const liveHash = status === 'aborted' ? await sha256Hex(TAMPERED) : cleanHash;
    if (expectedEl) expectedEl.textContent = cleanHash;
    if (liveEl) liveEl.textContent = liveHash;
    card?.classList.toggle('is-aborted', status === 'aborted');

    if (payloadEl) {
      if (status === 'aborted') {
        payloadEl.innerHTML =
          '{"mission":"lingerx-v0.13.0","channel":"release","signed":true,"transferCents":<span class="tamper-byte">1</span>}';
      } else {
        payloadEl.textContent = CLEAN;
      }
    }

    if (badge) {
      badge.className = 'status-tag';
      if (status === 'approved') {
        badge.classList.add('is-approved');
        badge.textContent = 'HASH LOCKED · GO';
      } else if (status === 'aborted') {
        badge.classList.add('is-aborted');
        badge.textContent = 'ABORTED · 1-BYTE TAMPER';
      } else {
        badge.textContent = 'AWAITING APPROVAL';
      }
    }

    if (verdictEl) {
      if (status === 'pending') {
        verdictEl.textContent = 'NOMINAL · BYTE STREAM MATCHES LOCKED BASIS';
      } else if (status === 'approved') {
        verdictEl.textContent = 'CONFIRMED · SHA-256 VERIFIED AND DISPATCHED';
      } else {
        verdictEl.textContent = 'LAUNCH ABORTED · 1-BYTE MUTATION (0→1) DETECTED — EGRESS BLOCKED';
      }
    }
  }

  approveBtn?.addEventListener('click', () => {
    if (status === 'aborted') return;
    status = 'approved';
    void syncLock();
  });
  tamperBtn?.addEventListener('click', () => {
    status = 'aborted';
    void syncLock();
  });
  resetBtn?.addEventListener('click', () => {
    status = 'pending';
    void syncLock();
  });

  void syncLock();
}

/* ---------- 7. GSAP Scroll Choreography ---------- */
function initScroll(): void {
  if (reducedMotion) return;
  gsap.utils
    .toArray<HTMLElement>('.flight-deck-specs, .flight-deck-canvas-pane, .vehicle-card, .bench-panel, .deploy-card')
    .forEach((el) => {
      gsap.fromTo(
        el,
        { y: 18, opacity: 0.9 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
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
  initNav();
  initOrbitalHeroCanvas();
  initPolyStrata();
  initAirlock();
  initBenchmarks();
  initInstall();
  initScroll();
});

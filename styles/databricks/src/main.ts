import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1. Top Scroll Progress & Mobile Drawer ---------- */
function initChrome(): void {
  const railFill = document.getElementById('scrollRailFill');
  if (railFill) {
    const updateRail = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      railFill.style.width = `${pct.toFixed(2)}%`;
    };
    window.addEventListener('scroll', updateRail, { passive: true });
    updateRail();
  }

  const toggle = document.getElementById('navMenuToggle');
  const drawer = document.getElementById('mobileNavDrawer');
  if (toggle && drawer) {
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      drawer.hidden = expanded;
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        toggle.setAttribute('aria-expanded', 'false');
        drawer.hidden = true;
      });
    });
  }
}

/* ---------- 2. Hero Isometric Strata Canvas (60fps, Databricks Coral/Navy) ---------- */
function initHeroStrataCanvas(): void {
  const canvas = document.getElementById('heroStrataCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let t = 0;

  interface Packet {
    lane: number;
    progress: number;
    speed: number;
    color: string;
  }

  const packets: Packet[] = Array.from({ length: 18 }, (_, i) => ({
    lane: i % 3,
    progress: (i * 0.17) % 1,
    speed: 0.0035 + (i % 4) * 0.0012,
    color: i % 3 === 0 ? '#eb1600' : i % 3 === 1 ? '#ff5f46' : '#00875c',
  }));

  function resize(): void {
    const rect = canvas!.getBoundingClientRect();
    width = Math.max(280, rect.width);
    height = Math.max(260, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas!.width = Math.round(width * dpr);
    canvas!.height = Math.round(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawIsoPlane(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    fill: string,
    stroke: string,
    label: string,
    metric: string
  ): void {
    ctx!.save();
    ctx!.beginPath();
    ctx!.moveTo(cx, cy - ry);
    ctx!.lineTo(cx + rx, cy);
    ctx!.lineTo(cx, cy + ry);
    ctx!.lineTo(cx - rx, cy);
    ctx!.closePath();
    ctx!.fillStyle = fill;
    ctx!.fill();
    ctx!.lineWidth = 1.4;
    ctx!.strokeStyle = stroke;
    ctx!.stroke();

    // Inner precision grid lines
    ctx!.strokeStyle = 'rgba(27, 49, 57, 0.1)';
    ctx!.lineWidth = 1;
    for (let i = -2; i <= 2; i++) {
      const f = i * 0.25;
      ctx!.beginPath();
      ctx!.moveTo(cx + rx * f, cy - ry * (1 - Math.abs(f)));
      ctx!.lineTo(cx + rx * (f + (f < 0 ? 1 : -1) * 0) - rx * (1 - Math.abs(f)) * 0, cy);
      ctx!.stroke();
    }

    // Sub-tile nodes
    const cols = 4;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < cols; c++) {
        const u = (c + 0.5) / cols - 0.5;
        const v = (r + 0.5) / 2 - 0.5;
        const px = cx + (u - v) * rx * 0.72;
        const py = cy + (u + v) * ry * 0.72;
        const pulse = Math.sin(t * 2.2 + c * 0.9 + r * 1.4 + cy * 0.03) * 0.5 + 0.5;
        ctx!.fillStyle = stroke === '#eb1600'
          ? `rgba(235, 22, 0, ${0.28 + pulse * 0.65})`
          : stroke === '#1b5162'
            ? `rgba(27, 81, 98, ${0.22 + pulse * 0.55})`
            : `rgba(27, 49, 57, ${0.2 + pulse * 0.4})`;
        ctx!.fillRect(px - 6, py - 3, 12, 6);
      }
    }

    // Architectural callout line to right edge
    const callX = Math.min(width - 14, cx + rx + 18);
    ctx!.beginPath();
    ctx!.moveTo(cx + rx, cy);
    ctx!.lineTo(callX - 6, cy);
    ctx!.strokeStyle = stroke;
    ctx!.lineWidth = 1;
    ctx!.stroke();

    ctx!.font = '500 11px "DM Mono", monospace';
    ctx!.fillStyle = stroke;
    ctx!.textAlign = 'left';
    ctx!.fillText(label, cx - rx, cy - ry + 12);

    ctx!.font = '500 11px "DM Mono", monospace';
    ctx!.fillStyle = '#1b3139';
    ctx!.textAlign = 'right';
    ctx!.fillText(metric, width - 16, cy - 6);
    ctx!.restore();
  }

  function render(isStatic = true): void {
    ctx!.clearRect(0, 0, width, height);

    // Subtle architectural dot grid
    ctx!.fillStyle = 'rgba(27, 49, 57, 0.08)';
    for (let x = 20; x < width; x += 24) {
      for (let y = 20; y < height; y += 24) {
        ctx!.fillRect(x, y, 1.5, 1.5);
      }
    }

    const cx = width * 0.44;
    const rx = Math.min(152, width * 0.31);
    const ry = Math.min(48, height * 0.13);
    const y1 = height * 0.25 + Math.sin(t * 1.1) * 3;
    const y2 = height * 0.52 + Math.sin(t * 1.1 + 1.2) * 2.5;
    const y3 = height * 0.78 + Math.sin(t * 1.1 + 2.4) * 2;

    // Vertical routing pillars connecting strata
    const pillars = [-0.45, 0, 0.45];
    ctx!.strokeStyle = 'rgba(27, 81, 98, 0.28)';
    ctx!.lineWidth = 1.2;
    ctx!.setLineDash([4, 4]);
    for (const f of pillars) {
      const x = cx + rx * f;
      ctx!.beginPath();
      ctx!.moveTo(x, y1);
      ctx!.lineTo(x, y3);
      ctx!.stroke();
    }
    ctx!.setLineDash([]);

    // Draw planes bottom to top
    drawIsoPlane(cx, y3, rx, ry, 'rgba(238, 237, 233, 0.92)', '#5a6f77', 'L3 · NVME BASIN', 'ZERO-STALL COLD');
    drawIsoPlane(cx, y2, rx, ry, 'rgba(237, 242, 248, 0.94)', '#1b5162', 'L2 · 64 GB RAM', 'BASINKV 256K');
    drawIsoPlane(cx, y1, rx, ry, 'rgba(255, 244, 242, 0.96)', '#eb1600', 'L1 · GPU VRAM', '45.5–399 TOK/S');

    // Animated square token packets climbing between strata
    for (const p of packets) {
      if (!prefersReducedMotion) {
        p.progress = (p.progress + p.speed) % 1;
      }
      const x = cx + rx * pillars[p.lane];
      const y = y3 - (y3 - y1) * p.progress;
      ctx!.fillStyle = p.color;
      ctx!.fillRect(x - 3.5, y - 3.5, 7, 7);
    }

    // Top-right badge readout
    ctx!.fillStyle = '#0b2026';
    ctx!.fillRect(width - 148, 16, 132, 46);
    ctx!.fillStyle = '#ff9e94';
    ctx!.font = '400 10px "DM Mono", monospace';
    ctx!.textAlign = 'left';
    ctx!.fillText('CLOUD EGRESS', width - 138, 32);
    ctx!.fillStyle = '#9ed6c4';
    ctx!.font = '500 14px "DM Mono", monospace';
    ctx!.fillText('0 B · LOCAL', width - 138, 52);

    if (!isStatic) {
      t += 0.018;
    }
  }

  resize();
  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic), { onResize: resize });
}

/* ---------- 3. PolyStrata MoE + BasinKV Interactive Router (#polystrata) ---------- */
interface PolyTier {
  id: string;
  code: string;
  badge: string;
  title: string;
  subtitle: string;
  speed: number;
  speedRange?: string;
  model: string;
  context: string;
  vramLabel: string;
  hot: number;
  warm: number;
  cold: number;
  canDflash: boolean;
  dflashSpeed: number;
  contextScale: number;
}

const POLY_TIERS: Record<string, PolyTier> = {
  'tier-8gb': {
    id: 'tier-8gb',
    code: 'TIER 01 · CONSUMER 8 GB VRAM + 32 GB RAM',
    badge: '♥ 8 GB · 128K',
    title: '消费级 8 GB 显存飙出 82–94 tok/s @ 128K',
    subtitle: 'Qwen4-35B-A3B 稀疏激活配合 BasinKV 长上下文卸载，打破 8 GB 显存的 16K 上下文天花板。',
    speed: 94.0,
    model: 'Qwen4-35B-A3B',
    context: 'BasinKV 128K',
    vramLabel: 'VRAM: 7.4 / 8.0 GB · 82–94 tok/s',
    hot: 58,
    warm: 32,
    cold: 10,
    canDflash: false,
    dflashSpeed: 94,
    contextScale: 0.55,
  },
  'tier-12gb': {
    id: 'tier-12gb',
    code: 'TIER 02 · RTX 3060 12 GB + 64 GB RAM',
    badge: '♥ 125B LOCAL',
    title: 'RTX 3060 12 GB 协同 64 GB RAM 稳跑 125B',
    subtitle: 'Qwen3.8-Flash-Next 125B 旗舰 MoE 架构，热专家锁定显存、温专家常驻系统内存、冷专家零阻塞流式预取。',
    speed: 45.5,
    model: 'Qwen3.8-Flash-Next (125B)',
    context: 'BasinKV 128K–256K',
    vramLabel: 'VRAM: 11.4 / 12.0 GB · 45.5 tok/s',
    hot: 42,
    warm: 44,
    cold: 14,
    canDflash: false,
    dflashSpeed: 45.5,
    contextScale: 0.72,
  },
  'tier-24gb': {
    id: 'tier-24gb',
    code: 'TIER 03 · RTX 4090 D 24 GB + 64 GB RAM',
    badge: '♥ DFLASH2 399',
    title: 'RTX 4090 D 24 GB 256K 满血 + DFlash2 399 tok/s',
    subtitle: '基础档位即达 131–191 tok/s @ 256K；开启 DFlash2 投机解码后吞吐峰值冲上 399 tok/s，媲美云端专线。',
    speed: 191.0,
    model: 'Qwen4-35B-A3B / 125B',
    context: 'BasinKV 256K',
    vramLabel: 'VRAM: 21.8 / 24.0 GB · 131–191 tok/s',
    hot: 76,
    warm: 19,
    cold: 5,
    canDflash: true,
    dflashSpeed: 399.0,
    contextScale: 0.96,
  },
  'tier-m5': {
    id: 'tier-m5',
    code: 'TIER 04 · APPLE M5 ULTRA UNIFIED MEMORY',
    badge: '♥ 256K STEADY',
    title: 'Apple M5 Ultra 统一内存稳定 105 tok/s @ 256K',
    subtitle: '零拷贝统一内存总线叠加 BasinKV 稀疏检索，超长代码库全量入窗仍保持百字级稳定输出。',
    speed: 105.0,
    model: 'Qwen3.8-Flash-Next / Inkling',
    context: 'BasinKV 256K',
    vramLabel: 'UNIFIED: 68 GB ACTIVE · 105 tok/s',
    hot: 68,
    warm: 28,
    cold: 4,
    canDflash: false,
    dflashSpeed: 105.0,
    contextScale: 0.92,
  },
};

function initPolyStrataSection(): void {
  const tabs = document.querySelectorAll<HTMLButtonElement>('#polystrata [data-tier]');
  const tierCodeEl = document.getElementById('polyTierCode');
  const badgeEl = document.getElementById('polyBadge');
  const titleEl = document.getElementById('polyTitle');
  const subEl = document.getElementById('polySubtitle');
  const speedEl = document.getElementById('polySpeedVal');
  const modelEl = document.getElementById('polyModelName');
  const ctxEl = document.getElementById('polyContextWin');
  const vramEl = document.getElementById('polyVramReadout');
  const hotPct = document.getElementById('barHotPct');
  const warmPct = document.getElementById('barWarmPct');
  const coldPct = document.getElementById('barColdPct');
  const hotFill = document.getElementById('barHotFill') as HTMLElement | null;
  const warmFill = document.getElementById('barWarmFill') as HTMLElement | null;
  const coldFill = document.getElementById('barColdFill') as HTMLElement | null;
  const dflashToggle = document.getElementById('dflashToggle') as HTMLButtonElement | null;
  const dflashDesc = document.getElementById('dflashDesc');

  let activeTier = POLY_TIERS['tier-12gb'];
  let dflashOn = false;
  const animState = { speed: activeTier.speed };

  function renderTierUI(): void {
    const targetSpeed = activeTier.canDflash && dflashOn ? activeTier.dflashSpeed : activeTier.speed;
    if (tierCodeEl) tierCodeEl.textContent = activeTier.code;
    if (badgeEl) badgeEl.textContent = activeTier.canDflash && dflashOn ? '♥ DFLASH2 PEAK' : activeTier.badge;
    if (titleEl) titleEl.textContent = activeTier.title;
    if (subEl) subEl.textContent = activeTier.subtitle;
    if (modelEl) modelEl.textContent = activeTier.model;
    if (ctxEl) ctxEl.textContent = activeTier.context;
    if (vramEl) {
      vramEl.textContent = activeTier.canDflash && dflashOn
        ? 'VRAM: 22.4 / 24.0 GB · DFLASH2 399 tok/s'
        : activeTier.vramLabel;
    }

    if (hotPct) hotPct.textContent = `${activeTier.hot}%`;
    if (warmPct) warmPct.textContent = `${activeTier.warm}%`;
    if (coldPct) coldPct.textContent = `${activeTier.cold}%`;
    if (hotFill) hotFill.style.width = `${activeTier.hot}%`;
    if (warmFill) warmFill.style.width = `${activeTier.warm}%`;
    if (coldFill) coldFill.style.width = `${activeTier.cold}%`;

    if (dflashToggle) {
      dflashToggle.disabled = !activeTier.canDflash;
      dflashToggle.setAttribute('aria-pressed', String(activeTier.canDflash && dflashOn));
      dflashToggle.textContent = activeTier.canDflash
        ? dflashOn
          ? 'DFlash2 已开启 (399 tok/s)'
          : '开启 DFlash2 (399 tok/s)'
        : '切换至 24 GB 4090 D 启用';
    }
    if (dflashDesc) {
      dflashDesc.textContent = activeTier.canDflash
        ? dflashOn
          ? 'DFlash2 投机解码运行中：并行草稿验证将 256K 吞吐推至 399 tok/s 峰值。'
          : '当前 RTX 4090 D 24 GB 就绪：点击一键开启 DFlash2，将 131–191 tok/s 推至 399 tok/s。'
        : '提示：切换上方「24 GB · 4090 D (256K)」标签可体验 DFlash2 399 tok/s 投机加速。';
    }

    if (speedEl) {
      if (prefersReducedMotion) {
        animState.speed = targetSpeed;
        speedEl.textContent = Number.isInteger(targetSpeed) ? String(targetSpeed) : targetSpeed.toFixed(1);
      } else {
        gsap.to(animState, {
          speed: targetSpeed,
          duration: 0.55,
          ease: 'power2.out',
          onUpdate: () => {
            speedEl.textContent = animState.speed >= 100
              ? animState.speed.toFixed(0)
              : animState.speed.toFixed(1);
          },
        });
      }
    }
  }

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.tier || 'tier-12gb';
      if (!POLY_TIERS[id]) return;
      activeTier = POLY_TIERS[id];
      if (!activeTier.canDflash) dflashOn = false;
      tabs.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle('tab-pill-active', isCurrent);
        b.setAttribute('aria-selected', String(isCurrent));
      });
      renderTierUI();
    });
  });

  dflashToggle?.addEventListener('click', () => {
    if (!activeTier.canDflash) return;
    dflashOn = !dflashOn;
    renderTierUI();
  });

  renderTierUI();

  // Interactive Canvas 2D Router + BasinKV Curve
  const canvas = document.getElementById('polyRouterCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let phase = 0;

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
    ctx!.clearRect(0, 0, w, h);

    // Top Half: 16 MoE Expert Slots across 3 Strata Rows
    const padX = 20;
    const strataLabels = [
      { name: 'HOT VRAM', color: '#ff3621', pct: activeTier.hot },
      { name: 'WARM RAM', color: '#9ed6c4', pct: activeTier.warm },
      { name: 'COLD NVME', color: '#90a5b1', pct: activeTier.cold },
    ];

    const slotCount = 8;
    const rowGap = 38;

    strataLabels.forEach((st, rowIdx) => {
      const y = 20 + rowIdx * rowGap;
      ctx!.font = '400 10px "DM Mono", monospace';
      ctx!.fillStyle = '#c4ccd6';
      ctx!.textAlign = 'left';
      ctx!.fillText(st.name, padX, y + 12);

      const gridLeft = padX + 74;
      const gridW = w - gridLeft - padX;
      const cellW = Math.max(14, (gridW - (slotCount - 1) * 6) / slotCount);
      const activeCount = Math.max(1, Math.round((st.pct / 100) * slotCount));

      for (let i = 0; i < slotCount; i++) {
        const x = gridLeft + i * (cellW + 6);
        const isActive = i < activeCount;
        const pulse = Math.sin(phase * (dflashOn ? 5.2 : 2.6) + i * 0.7 + rowIdx * 1.5) * 0.5 + 0.5;
        ctx!.fillStyle = isActive
          ? st.color
          : 'rgba(20, 61, 74, 0.55)';
        ctx!.globalAlpha = isActive ? 0.55 + pulse * 0.45 : 1;
        ctx!.fillRect(x, y, cellW, 16);
        ctx!.globalAlpha = 1;
      }
    });

    // Divider
    const chartTop = 148;
    ctx!.strokeStyle = '#143d4a';
    ctx!.lineWidth = 1;
    ctx!.beginPath();
    ctx!.moveTo(padX, chartTop - 10);
    ctx!.lineTo(w - padX, chartTop - 10);
    ctx!.stroke();

    // Bottom Half: BasinKV Sparse Memory Curve vs Dense KV OOM
    const chartLeft = padX + 36;
    const chartRight = w - padX - 10;
    const chartBottom = Math.min(h - 28, 336);
    const chartW = Math.max(120, chartRight - chartLeft);
    const chartH = Math.max(90, chartBottom - chartTop - 18);

    ctx!.font = '400 10px "DM Mono", monospace';
    ctx!.fillStyle = '#ff9e94';
    ctx!.textAlign = 'left';
    ctx!.fillText('BASINKV SPARSE MEMORY CURVE (0 → 256K)', padX, chartTop + 6);

    // Axes
    ctx!.strokeStyle = '#21353b';
    ctx!.beginPath();
    ctx!.moveTo(chartLeft, chartTop + 16);
    ctx!.lineTo(chartLeft, chartBottom);
    ctx!.lineTo(chartRight, chartBottom);
    ctx!.stroke();

    // Dense KV OOM line (dashed coral, climbs steep)
    ctx!.save();
    ctx!.strokeStyle = '#ff5f46';
    ctx!.lineWidth = 1.5;
    ctx!.setLineDash([5, 4]);
    ctx!.beginPath();
    ctx!.moveTo(chartLeft, chartBottom - 8);
    ctx!.lineTo(chartLeft + chartW * 0.48, chartTop + 22);
    ctx!.lineTo(chartRight, chartTop + 20);
    ctx!.stroke();
    ctx!.restore();

    // BasinKV Sparse Curve (mint, stays flat and bounded well below OOM)
    ctx!.strokeStyle = '#9ed6c4';
    ctx!.lineWidth = 2.4;
    ctx!.beginPath();
    const steps = 40;
    const reach = activeTier.contextScale;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = chartLeft + u * chartW * reach;
      const yNorm = 0.12 + 0.34 * Math.pow(u, 0.55) + Math.sin(u * 8 + phase) * 0.015;
      const y = chartBottom - yNorm * chartH;
      if (s === 0) ctx!.moveTo(x, y);
      else ctx!.lineTo(x, y);
    }
    ctx!.stroke();

    // Moving live cursor on BasinKV curve
    const cursorU = ((phase * (dflashOn ? 0.22 : 0.12)) % 1);
    const cx = chartLeft + cursorU * chartW * reach;
    const cy = chartBottom - (0.12 + 0.34 * Math.pow(cursorU, 0.55)) * chartH;
    ctx!.fillStyle = '#ff3621';
    ctx!.fillRect(cx - 4, cy - 4, 8, 8);

    // Axis ticks
    ctx!.fillStyle = '#90a5b1';
    ctx!.font = '400 10px "DM Mono", monospace';
    ctx!.textAlign = 'left';
    ctx!.fillText('0K', chartLeft, chartBottom + 16);
    ctx!.textAlign = 'center';
    ctx!.fillText('128K', chartLeft + chartW * 0.5, chartBottom + 16);
    ctx!.textAlign = 'right';
    ctx!.fillText('256K', chartRight, chartBottom + 16);

    if (!isStatic) {
      phase += 0.025;
    }
  }

  resize();
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* ---------- 4. Privacy Airlock Sandbox & Air-Gap 0 B Hard Lock (#airlock) ---------- */
interface AirlockScenario {
  localHtml: string;
  cloudHtml: string;
  restoredHtml: string;
  bytes: string;
}

const AIRLOCK_SCENARIOS: Record<string, AirlockScenario> = {
  apikey: {
    localHtml:
      '分析 CI 失败日志并轮换密钥：<br/><code>OPENAI_API_KEY=<span class="tok-secret">sk-live-98f2a4c7e19b4d0a</span></code><br/>以及生产发布凭据 <span class="tok-secret">ghp_LingerXProd9912</span>。',
    cloudHtml:
      '分析 CI 失败日志并轮换密钥：<br/><code>OPENAI_API_KEY=<span class="tok-mask">[AIRLOCK_KEY_01]</span></code><br/>以及生产发布凭据 <span class="tok-mask">[AIRLOCK_TOKEN_02]</span>。',
    restoredHtml:
      '已完成诊断：建议吊销 <span class="tok-restored">sk-live-98f2a4c7e19b4d0a</span>，并通过凭据金库 <code>Fill-Not-Reveal</code> 重签 <span class="tok-restored">ghp_LingerXProd9912</span>。',
    bytes: '142 B',
  },
  intranet: {
    localHtml:
      '排查内网主库复制延迟：检查 <span class="tok-secret">10.24.8.19:5432</span> 到备库 <span class="tok-secret">10.24.8.22:5432</span> 的 WAL 归档吞吐与堡垒机路由。',
    cloudHtml:
      '排查内网主库复制延迟：检查 <span class="tok-mask">[INTRA_NODE_A]:5432</span> 到备库 <span class="tok-mask">[INTRA_NODE_B]:5432</span> 的 WAL 归档吞吐与堡垒机路由。',
    restoredHtml:
      '根因定位：<span class="tok-restored">10.24.8.19:5432</span> 的 <code>max_wal_senders</code> 接近上限，已生成针对 <span class="tok-restored">10.24.8.22:5432</span> 的调优补丁。',
    bytes: '128 B',
  },
  codename: {
    localHtml:
      '根据昨日会议纪要，整理绝密项目 <span class="tok-secret">Project-Valkyrie-7</span> 的 <span class="tok-secret">Q4-Merger-Valuation</span> 风险清单并同步到 Memory Wiki。',
    cloudHtml:
      '根据昨日会议纪要，整理绝密项目 <span class="tok-mask">[PROJECT_ALPHA_01]</span> 的 <span class="tok-mask">[DOC_FIN_02]</span> 风险清单并同步到 Memory Wiki。',
    restoredHtml:
      '已写入本地 Markdown 图谱：<code>wiki/projects/<span class="tok-restored">Project-Valkyrie-7</span>.md</code> 已关联 <span class="tok-restored">Q4-Merger-Valuation</span> 全部 4 项合规审阅点。',
    bytes: '156 B',
  },
};

function initAirlockSection(): void {
  const tabs = document.querySelectorAll<HTMLButtonElement>('#airlock [data-scenario]');
  const localBox = document.getElementById('airlockLocalBox');
  const cloudBox = document.getElementById('airlockCloudBox');
  const restoreBox = document.getElementById('airlockRestoreBox');
  const cloudLabel = document.getElementById('airlockCloudLabel');
  const cloudTag = document.getElementById('airlockCloudTag');
  const cloudNote = document.getElementById('airlockCloudNote');
  const restoreLabel = document.getElementById('airlockRestoreLabel');
  const restoreTag = document.getElementById('airlockRestoreTag');
  const restoreNote = document.getElementById('airlockRestoreNote');
  const conduitBadge = document.getElementById('conduitBadge');
  const stage = document.getElementById('airlockStage');
  const controlBox = document.getElementById('airgapControlBox');
  const toggleBtn = document.getElementById('airgapToggleBtn');
  const btnText = document.getElementById('airgapBtnText');
  const bytesBadge = document.getElementById('airgapBytesBadge');
  const hintEl = document.getElementById('airgapHint');
  const procStateEl = document.getElementById('airlockProcState');
  const auditCloudVal = document.getElementById('auditCloudVal');
  const replayBtn = document.getElementById('airlockReplayBtn');

  let currentKey = 'apikey';
  let airgapLocked = false;

  function renderAirlock(animatePulse = false): void {
    const sc = AIRLOCK_SCENARIOS[currentKey];
    if (localBox) localBox.innerHTML = sc.localHtml;

    stage?.classList.toggle('is-airgap', airgapLocked);
    controlBox?.classList.toggle('is-locked', airgapLocked);
    toggleBtn?.setAttribute('aria-pressed', String(airgapLocked));

    if (airgapLocked) {
      if (btnText) btnText.textContent = '已锁死 Air-Gap 0 B（点击解除）';
      if (bytesBadge) bytesBadge.textContent = 'AIR-GAPPED · 0 B EGRESS';
      if (hintEl) hintEl.textContent = '四进程全部公网套接字已硬断开：云端请求 0 B，全部推理强制路由至本机 PolyStrata。';
      if (procStateEl) procStateEl.textContent = 'HARD BLOCKED (0 B)';
      if (auditCloudVal) auditCloudVal.textContent = '0 B (Air-Gap Lock)';
      if (conduitBadge) conduitBadge.textContent = '0 B ✕ BLOCKED';
      if (cloudLabel) cloudLabel.textContent = '02 · 公网出站通道（已硬阻断）';
      if (cloudTag) cloudTag.textContent = '0 B BLOCKED';
      if (cloudBox) {
        cloudBox.innerHTML =
          '<strong>[AIR-GAP HARD LOCK ACTIVE]</strong><br/>所有公网出站已被 LingerX 内核硬拦截。<br/><code>egress_bytes = 0 B · socket = EACCES</code><br/>任务已自动切换至本机 PolyStrata 125B 执行。';
      }
      if (cloudNote) cloudNote.textContent = 'desktop-shell / polystrata-d / memory-wiki / airlock-proxy 四进程零公网流量。';
      if (restoreLabel) restoreLabel.textContent = '03 · 本机 PolyStrata 直出结果';
      if (restoreTag) restoreTag.textContent = '100% 本地完成';
      if (restoreBox) restoreBox.innerHTML = sc.restoredHtml;
      if (restoreNote) restoreNote.textContent = '全程未离开本机内存与显卡，敏感上下文与推理结果完全自治。';
    } else {
      if (btnText) btnText.textContent = '切换 Air-Gap 0 B 纯本地硬锁';
      if (bytesBadge) bytesBadge.textContent = `CLOUD SANITIZED · ${sc.bytes}`;
      if (hintEl) hintEl.textContent = '当前：易失 RAM 双向脱敏中（原词 0 字节外泄）。点击可硬断开全部公网连接。';
      if (procStateEl) procStateEl.textContent = 'RAM MASK';
      if (auditCloudVal) auditCloudVal.textContent = `${sc.bytes} (Masked)`;
      if (conduitBadge) conduitBadge.textContent = 'RAM ⇄ SSE';
      if (cloudLabel) cloudLabel.textContent = '02 · 出站脱敏载荷（云端可见）';
      if (cloudTag) cloudTag.textContent = '占位符替换';
      if (cloudBox) cloudBox.innerHTML = sc.cloudHtml;
      if (cloudNote) cloudNote.textContent = '敏感实体已替换为会话级随机占位符，云端无法反推原始凭据或内网拓扑。';
      if (restoreLabel) restoreLabel.textContent = '03 · SSE 流式原位还原（本机视图）';
      if (restoreTag) restoreTag.textContent = '毫秒级还原';
      if (restoreBox) restoreBox.innerHTML = sc.restoredHtml;
      if (restoreNote) restoreNote.textContent = '支持 Fill-Not-Reveal 凭据代填与 Browser Open Kitchen 实时旁观 / 一键 Take Over。';
    }

    if (animatePulse && !prefersReducedMotion) {
      gsap.fromTo(
        [localBox, cloudBox, restoreBox],
        { y: 6, opacity: 0.72 },
        { y: 0, opacity: 1, duration: 0.32, stagger: 0.08, ease: 'power2.out' }
      );
    }
  }

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.scenario || 'apikey';
      if (!AIRLOCK_SCENARIOS[key]) return;
      currentKey = key;
      tabs.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle('logo-tab-active', isCurrent);
        b.setAttribute('aria-selected', String(isCurrent));
      });
      renderAirlock(true);
    });
  });

  toggleBtn?.addEventListener('click', () => {
    airgapLocked = !airgapLocked;
    renderAirlock(true);
  });

  replayBtn?.addEventListener('click', () => {
    renderAirlock(true);
  });

  renderAirlock(false);
}

/* ---------- 5. 6-Tier Consumer Hardware Benchmark Filter (#benchmarks) ---------- */
interface HwRow {
  platform: 'mac' | 'nvidia';
  name: string;
  model: string;
  speed: number;
  simplex: number;
  equiv: string;
  flagship?: boolean;
}

const HW_ROWS: HwRow[] = [
  {
    platform: 'mac',
    name: 'Mac 16 GB',
    model: 'Spark-X2.6-4B Q4_K_M',
    speed: 41,
    simplex: 31.5,
    equiv: '≈ Gemini 2.5 Pro',
  },
  {
    platform: 'mac',
    name: 'Mac 24 GB',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    speed: 29.9,
    simplex: 53.4,
    equiv: '≈ Claude Sonnet 4.6',
  },
  {
    platform: 'mac',
    name: 'Mac 32 GB',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    speed: 30,
    simplex: 54.2,
    equiv: '≈ Claude Sonnet 4.6',
  },
  {
    platform: 'nvidia',
    name: 'NVIDIA 8 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    speed: 50,
    simplex: 53.9,
    equiv: '≈ Claude Sonnet 4.6',
  },
  {
    platform: 'nvidia',
    name: 'NVIDIA 12 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    speed: 68,
    simplex: 53.9,
    equiv: '≈ Claude Sonnet 4.6',
  },
  {
    platform: 'nvidia',
    name: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    speed: 128.5,
    simplex: 58.8,
    equiv: '≈ Claude Opus 4.6',
    flagship: true,
  },
];

function initBenchmarksSection(): void {
  const grid = document.getElementById('hwCardsGrid');
  const filterBtns = document.querySelectorAll<HTMLButtonElement>('#benchmarks [data-hw-filter]');
  if (!grid) return;

  function renderCards(filter: string): void {
    const list = filter === 'all' ? HW_ROWS : HW_ROWS.filter((r) => r.platform === filter);
    grid!.innerHTML = list
      .map((r) => {
        const speedPct = Math.min(100, Math.round((r.speed / 128.5) * 100));
        return `
          <article class="hw-card ${r.flagship ? 'is-flagship' : ''}">
            <div class="hw-card-top">
              <h4 class="hw-name">${r.name}</h4>
              <span class="hw-tier-tag">${r.platform === 'mac' ? 'APPLE SILICON' : 'NVIDIA CUDA'}</span>
            </div>
            <div class="hw-model">${r.model}</div>
            <div class="hw-metrics-pair">
              <div>
                <span class="hw-metric-num">${r.speed}</span>
                <span class="hw-metric-label">tok/s 实测吞吐</span>
              </div>
              <div>
                <span class="hw-metric-num">${r.simplex.toFixed(1)}</span>
                <span class="hw-metric-label">SimplexAI 评分</span>
              </div>
            </div>
            <div class="hw-speed-bar"><div class="hw-speed-fill" style="width:${speedPct}%"></div></div>
            <div class="hw-bench-equiv">能力对标：<strong>${r.equiv}</strong></div>
          </article>
        `;
      })
      .join('');

    if (!prefersReducedMotion) {
      gsap.fromTo(
        grid!.querySelectorAll('.hw-card'),
        { y: 12, opacity: 0.7 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.05, ease: 'power2.out' }
      );
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.hwFilter || 'all';
      filterBtns.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle('tab-pill-active', isCurrent);
        b.setAttribute('aria-selected', String(isCurrent));
      });
      renderCards(f);
    });
  });

  renderCards('all');
}

/* ---------- 6. One-Line Install, Ed25519 Dry-Run & SHA-256 Approval Card (#install) ---------- */
interface OsInstallInfo {
  cmd: string;
  metaHtml: string;
}

const OS_INSTALLS: Record<string, OsInstallInfo> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    metaHtml: '原生包：macOS Apple Silicon (<code>.dmg</code>) · 免 sudo · 保留 <code>~/.lingerx</code>',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    metaHtml: '原生包：Windows x64 (<code>setup.exe</code> / <code>portable.zip</code>) · 内置 PowerShell &amp; Git Bash，无需 WSL · 免 UAC',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    metaHtml: '原生包：Linux x64 (<code>.tar.gz</code> / Docker Compose) · 强制 SHA-256 校验 · 支持 <code>LINGERX_DRY_RUN=1</code>',
  },
  mobile: {
    cmd: 'open https://lingerx.oldwinter.top/#mobile-companion',
    metaHtml: '移动端随身审批与记忆查阅：Android (<code>.apk</code>) + iOS TestFlight，端到端局域网加密配对',
  },
};

async function computeSha256Hex(text: string): Promise<string> {
  if (window.crypto?.subtle) {
    const buf = new TextEncoder().encode(text);
    const digest = await window.crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback if SubtleCrypto unavailable in non-secure context
  let h1 = 0x6a09e667;
  let h2 = 0xbb67ae85;
  for (let i = 0; i < text.length; i++) {
    h1 = Math.imul(h1 ^ text.charCodeAt(i), 2654435761);
    h2 = Math.imul(h2 ^ text.charCodeAt(i), 1597334677);
  }
  const part = ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0')).repeat(4);
  return part.slice(0, 64);
}

function initInstallSection(): void {
  const osTabs = document.querySelectorAll<HTMLButtonElement>('#install [data-os]');
  const cmdText = document.getElementById('installCmdText');
  const pkgMeta = document.getElementById('nativePkgMeta');
  const copyBtn = document.getElementById('copyCmdBtn');
  const dryRunBtn = document.getElementById('runDryRunBtn') as HTMLButtonElement | null;
  const terminal = document.getElementById('dryRunTerminal');

  let currentOs = 'macos';

  osTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const os = tab.dataset.os || 'macos';
      if (!OS_INSTALLS[os]) return;
      currentOs = os;
      osTabs.forEach((b) => {
        const isCurrent = b === tab;
        b.classList.toggle('plat-tab-active', isCurrent);
        b.setAttribute('aria-selected', String(isCurrent));
      });
      if (cmdText) cmdText.textContent = OS_INSTALLS[os].cmd;
      if (pkgMeta) pkgMeta.innerHTML = OS_INSTALLS[os].metaHtml;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    const text = OS_INSTALLS[currentOs].cmd;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback ignored cleanly
    }
    const prev = copyBtn.textContent;
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => {
      copyBtn.textContent = prev || '复制命令';
    }, 1500);
  });

  // LINGERX_DRY_RUN=1 Ed25519 Fail-Closed Preflight Animation
  let dryRunTimer: number[] = [];
  dryRunBtn?.addEventListener('click', () => {
    if (!terminal) return;
    dryRunTimer.forEach((id) => window.clearTimeout(id));
    dryRunTimer = [];
    terminal.innerHTML = '';

    const lines = [
      { cls: 'term-cmd', text: `$ LINGERX_DRY_RUN=1 ${OS_INSTALLS[currentOs].cmd}` },
      { cls: 'term-muted', text: '[preflight] mode=DRY_RUN (zero filesystem mutations, ~/.lingerx preserved)' },
      { cls: 'term-muted', text: '[edge] fetching manifest + detached .sig from Cloudflare Worker...' },
      { cls: 'term-ok', text: '[ed25519] pinned pubkey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: 'term-ok', text: '[ed25519] signature VALID (Fail-Closed gate passed · 0 anomalies)' },
      { cls: 'term-ok', text: '[sha256] archive digest verified: lingerx-v0.13.0-signed.pkg MATCH' },
      { cls: 'term-ok', text: '[dry-run] PASS · ready for live install without sudo / UAC.' },
    ];

    lines.forEach((line, idx) => {
      const delay = prefersReducedMotion ? 0 : idx * 180;
      const id = window.setTimeout(() => {
        const div = document.createElement('div');
        div.className = `term-line ${line.cls}`;
        div.textContent = line.text;
        terminal.appendChild(div);
        terminal.scrollTop = terminal.scrollHeight;
      }, delay);
      dryRunTimer.push(id);
    });
  });

  // SHA-256 Payload Hash Lock Approval Card
  const BASE_PAYLOAD = '{"release":"v0.13.0","target":"staging-cn","dryRun":false,"amountCents":0}';
  const TAMPERED_PAYLOAD = '{"release":"v0.13.0","target":"staging-cn","dryRun":false,"amountCents":9}';

  const card = document.getElementById('approvalCard');
  const statusBadge = document.getElementById('approvalStatusBadge');
  const payloadView = document.getElementById('payloadJsonView');
  const expectedHexEl = document.getElementById('expectedHashHex');
  const liveHexEl = document.getElementById('liveHashHex');
  const verdictText = document.getElementById('hashVerdictText');
  const approveBtn = document.getElementById('approveActionBtn');
  const tamperBtn = document.getElementById('tamperActionBtn');
  const resetBtn = document.getElementById('resetApprovalBtn');

  let baseHash = '';
  let state: 'pending' | 'approved' | 'tripped' = 'pending';

  async function refreshApproval(): Promise<void> {
    if (!baseHash) {
      baseHash = await computeSha256Hex(BASE_PAYLOAD);
    }
    const activePayload = state === 'tripped' ? TAMPERED_PAYLOAD : BASE_PAYLOAD;
    const liveHash = state === 'tripped' ? await computeSha256Hex(TAMPERED_PAYLOAD) : baseHash;

    if (expectedHexEl) expectedHexEl.textContent = baseHash;
    if (liveHexEl) liveHexEl.textContent = liveHash;

    card?.classList.toggle('is-tripped', state === 'tripped');

    if (payloadView) {
      if (state === 'tripped') {
        payloadView.innerHTML =
          '{"release":"v0.13.0","target":"staging-cn","dryRun":false,"amountCents":<span class="tampered-byte">9</span>}';
      } else {
        payloadView.textContent = activePayload;
      }
    }

    if (statusBadge) {
      statusBadge.className = 'approval-status-badge';
      if (state === 'pending') {
        statusBadge.classList.add('status-pending');
        statusBadge.textContent = '待人工审批';
      } else if (state === 'approved') {
        statusBadge.classList.add('status-approved');
        statusBadge.textContent = '已锁哈希放行 ✓';
      } else {
        statusBadge.classList.add('status-tripped');
        statusBadge.textContent = '1-BYTE 篡改熔断 ✕';
      }
    }

    if (verdictText) {
      if (state === 'pending') {
        verdictText.textContent = '字节流一致 · 等待主理人点击批准放行';
      } else if (state === 'approved') {
        verdictText.textContent = 'SHA-256 校验通过 · 载荷已按锁定摘要原样放行执行';
      } else {
        verdictText.textContent = 'CIRCUIT TRIPPED · 检测到 amountCents 0→9（1-Byte 篡改），外发已物理熔断！';
      }
    }
  }

  approveBtn?.addEventListener('click', () => {
    if (state === 'tripped') return;
    state = 'approved';
    void refreshApproval();
  });

  tamperBtn?.addEventListener('click', () => {
    state = 'tripped';
    void refreshApproval();
  });

  resetBtn?.addEventListener('click', () => {
    state = 'pending';
    void refreshApproval();
  });

  void refreshApproval();
}

/* ---------- 7. GSAP ScrollTrigger Choreography (Safe, never sticks at opacity:0) ---------- */
function initScrollChoreography(): void {
  if (prefersReducedMotion) return;

  const revealTargets = gsap.utils.toArray<HTMLElement>(
    '.product-card-dark, .award-card, .award-card-dark, .form-card, .explainer-card, .cta-panel'
  );

  revealTargets.forEach((el) => {
    gsap.fromTo(
      el,
      { y: 20, opacity: 0.92 },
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
  initChrome();
  initHeroStrataCanvas();
  initPolyStrataSection();
  initAirlockSection();
  initBenchmarksSection();
  initInstallSection();
  initScrollChoreography();
});

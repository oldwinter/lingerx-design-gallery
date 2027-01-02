import './styles.css';
import { mountCanvasLoop } from '@shared/motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. Navigation & Search Pill Prompt Bar
   ========================================================================== */
function initNavAndPrompt(): void {
  const menuBtn = document.getElementById('mobileMenuBtn');
  const closeBtn = document.getElementById('mobileMenuClose');
  const modal = document.getElementById('mobileModal');

  const setOpen = (open: boolean) => {
    if (!modal || !menuBtn) return;
    modal.classList.toggle('is-open', open);
    modal.setAttribute('aria-hidden', open ? 'false' : 'true');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  };

  menuBtn?.addEventListener('click', () => setOpen(true));
  closeBtn?.addEventListener('click', () => setOpen(false));
  modal?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  // Search Pill & Quick Category Chips
  const form = document.getElementById('heroPromptForm') as HTMLFormElement | null;
  const input = document.getElementById('heroPromptInput') as HTMLInputElement | null;

  const jumpToTarget = (selector: string) => {
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  document.querySelectorAll<HTMLButtonElement>('.category-chip[data-jump]').forEach((chip) => {
    chip.addEventListener('click', () => {
      if (input && chip.dataset.prompt) {
        input.value = chip.dataset.prompt;
      }
      if (chip.dataset.jump) jumpToTarget(chip.dataset.jump);
    });
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = (input?.value || '').toLowerCase();
    if (q.includes('air') || q.includes('隐私') || q.includes('脱敏') || q.includes('0 b')) {
      jumpToTarget('#airlock');
    } else if (q.includes('locomo') || q.includes('记忆') || q.includes('基准') || q.includes('55.6')) {
      jumpToTarget('#benchmarks');
    } else if (q.includes('安装') || q.includes('ed25519') || q.includes('sha') || q.includes('部署')) {
      jumpToTarget('#install');
    } else {
      jumpToTarget('#polystrata');
    }
  });
}

/* ==========================================================================
   2. Hero 60fps Solar Gradient-Mesh Canvas (OpenAI Imagery Palette ONLY)
   Marigold #ffea8f · Honey #ffe15b · Coral #ff9365 · Ember #c93b00 · Plum #8a3a6f
   ========================================================================== */
function initHeroMeshCanvas(): void {
  const canvas = document.getElementById('heroMeshCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const orbs = [
    { x: 0.18, y: 0.25, r: 0.62, color: '#ffea8f', vx: 0.14, vy: 0.11 },
    { x: 0.45, y: 0.18, r: 0.56, color: '#ffe15b', vx: -0.12, vy: 0.15 },
    { x: 0.72, y: 0.42, r: 0.65, color: '#ff9365', vx: 0.1, vy: -0.13 },
    { x: 0.86, y: 0.78, r: 0.58, color: '#c93b00', vx: -0.15, vy: -0.09 },
    { x: 0.28, y: 0.86, r: 0.64, color: '#8a3a6f', vx: 0.11, vy: -0.14 },
  ];

  const drawFrame = (timeMs: number) => {
    const t = timeMs * 0.00055;
    ctx.clearRect(0, 0, width, height);

    // Base warm cream-marigold wash
    const base = ctx.createLinearGradient(0, 0, width, height);
    base.addColorStop(0, '#ffea8f');
    base.addColorStop(0.5, '#ff9365');
    base.addColorStop(1, '#8a3a6f');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, width, height);

    // Smooth atmospheric gradient-mesh blobs
    for (let i = 0; i < orbs.length; i++) {
      const o = orbs[i];
      const cx = (o.x + Math.sin(t * (1 + i * 0.17) + i * 1.4) * 0.16) * width;
      const cy = (o.y + Math.cos(t * (1.1 + i * 0.13) + i * 2.1) * 0.18) * height;
      const rad = Math.max(width, height) * o.r;
      const g = ctx.createRadialGradient(cx, cy, rad * 0.05, cx, cy, rad);
      g.addColorStop(0, o.color);
      g.addColorStop(0.58, o.color + '88');
      g.addColorStop(1, o.color + '00');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    }

    // Subtle editorial contour waves (evoking local MoE token flow)
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 1.1;
    for (let w = 0; w < 5; w++) {
      ctx.beginPath();
      const baseY = height * (0.28 + w * 0.13);
      for (let x = 0; x <= width; x += 12) {
        const y =
          baseY +
          Math.sin(x * 0.006 + t * 2.2 + w * 0.9) * 16 +
          Math.cos(x * 0.011 - t * 1.4 + w) * 8;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Minimalist floating concentric node rings
    const nx = width * (0.76 + Math.sin(t * 1.2) * 0.02);
    const ny = height * (0.52 + Math.cos(t * 1.1) * 0.03);
    [26, 52, 86].forEach((r, idx) => {
      ctx.beginPath();
      ctx.arc(nx, ny, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,255,255,${0.32 - idx * 0.08})`;
      ctx.stroke();
    });
    ctx.restore();
  };

  mountCanvasLoop(canvas, ({ elapsedMs }) => drawFrame(elapsedMs), { onResize: resize });
}

/* ==========================================================================
   3. Interactive Module 1: PolyStrata MoE + BasinKV Live Routing Canvas
   ========================================================================== */
interface PolyTier {
  id: string;
  hw: string;
  speed: number;
  speedLabel: string;
  dflashSpeed?: number;
  model: string;
  ctx: string;
  split: string;
  vram: string;
  hotRatio: number;
  warmRatio: number;
  coldRatio: number;
  note: string;
}

const POLY_TIERS: Record<string, PolyTier> = {
  rtx8: {
    id: 'rtx8',
    hw: '消费级 8 GB 显卡 + 32 GB RAM',
    speed: 88,
    speedLabel: '82–94',
    model: 'Qwen4-35B-A3B · BasinKV 稀疏长上下文卸载',
    ctx: '128K 上下文无损滑动',
    split: '32% VRAM · 50% RAM · 18% NVMe',
    vram: '7.4 / 8.0 GB（稳定零溢出）',
    hotRatio: 0.32,
    warmRatio: 0.5,
    coldRatio: 0.18,
    note: '8 GB 入门独显即可满载 128K 长上下文，BasinKV 稀疏卸载避免 KV 显存爆炸。',
  },
  rtx12: {
    id: 'rtx12',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    speed: 45.5,
    speedLabel: '45.5',
    model: 'Qwen3.8-Flash-Next (125B MoE) · Claude 级本地大脑',
    ctx: '128K BasinKV 稀疏卸载',
    split: '18% VRAM · 56% RAM · 26% NVMe',
    vram: '11.4 / 12.0 GB（零阻塞预取）',
    hotRatio: 0.18,
    warmRatio: 0.56,
    coldRatio: 0.26,
    note: '热专家常驻 12 GB 显存、温专家协同 64 GB 系统内存、冷专家零阻塞异步调入 NVMe。',
  },
  rtx24: {
    id: 'rtx24',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    speed: 191,
    speedLabel: '131–191',
    dflashSpeed: 399,
    model: 'Qwen4-35B-A3B · 256K 稀疏上下文 + DFlash2 投机解码',
    ctx: '256K 全工程级上下文',
    split: '64% VRAM · 28% RAM · 8% NVMe',
    vram: '21.8 / 24.0 GB（满速吞吐）',
    hotRatio: 0.64,
    warmRatio: 0.28,
    coldRatio: 0.08,
    note: '开启右侧「DFlash2 投机解码」开关，RTX 4090 D 峰值实测飙升至 399 tok/s。',
  },
  m5: {
    id: 'm5',
    hw: 'Apple M5 Ultra 统一内存',
    speed: 105,
    speedLabel: '105',
    model: 'Qwen4-35B-A3B · 统一内存零拷贝通道',
    ctx: '256K 恒定长上下文',
    split: '78% Unified Hot · 22% Warm Pool',
    vram: '统一内存零 PCIe 往返延迟',
    hotRatio: 0.78,
    warmRatio: 0.2,
    coldRatio: 0.02,
    note: 'Apple Silicon 统一内存架构配合 BasinKV，在 256K 超长上下文下持续稳定 105 tok/s。',
  },
};

function initPolyStrata(): void {
  const canvas = document.getElementById('polyCanvas') as HTMLCanvasElement | null;
  const speedEl = document.getElementById('polySpeedValue');
  const hwEl = document.getElementById('polyHardwareName');
  const modelEl = document.getElementById('polyModelDesc');
  const ctxEl = document.getElementById('polyCtxValue');
  const splitEl = document.getElementById('polySplitValue');
  const vramEl = document.getElementById('polyVramValue');
  const noteEl = document.getElementById('polyNote');
  const dflashBtn = document.getElementById('dflashToggle') as HTMLButtonElement | null;
  const dflashLabel = document.getElementById('dflashLabel');
  const tabs = document.querySelectorAll<HTMLButtonElement>('#polystrata [data-tier]');

  let currentKey = 'rtx12';
  let dflashOn = false;
  let animState = {
    hot: POLY_TIERS.rtx12.hotRatio,
    warm: POLY_TIERS.rtx12.warmRatio,
    cold: POLY_TIERS.rtx12.coldRatio,
    speedFactor: 1,
  };

  const renderMeta = () => {
    const tier = POLY_TIERS[currentKey];
    const effectiveDflash = currentKey === 'rtx24' && dflashOn;
    const targetSpeedText = effectiveDflash ? '399' : tier.speedLabel;

    if (hwEl) hwEl.textContent = tier.hw;
    if (modelEl) modelEl.textContent = tier.model;
    if (ctxEl) ctxEl.textContent = tier.ctx;
    if (splitEl) splitEl.textContent = tier.split;
    if (vramEl) vramEl.textContent = tier.vram;
    if (noteEl) {
      noteEl.textContent = effectiveDflash
        ? '已激活 DFlash2 投机解码：RTX 4090 D 24 GB 实测峰值 399 tok/s @ 256K。'
        : tier.note;
    }

    if (dflashBtn && dflashLabel) {
      const enabled = currentKey === 'rtx24';
      dflashBtn.setAttribute('aria-pressed', effectiveDflash ? 'true' : 'false');
      dflashLabel.textContent = effectiveDflash ? '已开启 (399 tok/s)' : enabled ? '点击开启' : '仅 4090 D 可用';
    }

    if (speedEl) {
      if (prefersReducedMotion || targetSpeedText.includes('–')) {
        speedEl.textContent = targetSpeedText;
      } else {
        const numericTarget = parseFloat(targetSpeedText);
        const startVal = parseFloat(speedEl.textContent || '40') || 40;
        const tween = { v: startVal };
        gsap.to(tween, {
          v: numericTarget,
          duration: 0.55,
          ease: 'power2.out',
          onUpdate: () => {
            speedEl.textContent = Number.isInteger(numericTarget)
              ? Math.round(tween.v).toString()
              : tween.v.toFixed(1);
          },
        });
      }
    }

    const nextSpeedFactor = effectiveDflash ? 2.4 : currentKey === 'rtx24' ? 1.6 : currentKey === 'm5' ? 1.3 : 1;
    if (prefersReducedMotion) {
      animState.hot = tier.hotRatio;
      animState.warm = tier.warmRatio;
      animState.cold = tier.coldRatio;
      animState.speedFactor = nextSpeedFactor;
      redrawPoly?.();
    } else {
      gsap.to(animState, {
        hot: tier.hotRatio,
        warm: tier.warmRatio,
        cold: tier.coldRatio,
        speedFactor: nextSpeedFactor,
        duration: 0.6,
        ease: 'power2.out',
      });
    }
  };

  let redrawPoly: (() => void) | null = null;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.tier || 'rtx12';
      currentKey = key;
      if (key !== 'rtx24') dflashOn = false;
      tabs.forEach((b) => {
        const active = b === tab;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      renderMeta();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    if (currentKey !== 'rtx24') {
      currentKey = 'rtx24';
      tabs.forEach((b) => {
        const active = b.dataset.tier === 'rtx24';
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      dflashOn = true;
    } else {
      dflashOn = !dflashOn;
    }
    renderMeta();
  });

  renderMeta();

  // Canvas 2D Strata & BasinKV Curve Visualization (OpenAI Imagery Gradient inside content window)
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let cw = 0;
  let ch = 0;

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    cw = Math.max(1, r.width);
    ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const particles = Array.from({ length: 28 }, (_, i) => ({
    x: (i / 28) * 1.0,
    lane: i % 3,
    speed: 0.0018 + (i % 5) * 0.0005,
    size: 2.6 + (i % 3) * 0.9,
  }));

  const drawPoly = (ms: number) => {
    const t = ms * 0.001;
    ctx.clearRect(0, 0, cw, ch);

    // Paper white backdrop with hairline grid
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cw, ch);

    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    for (let gx = 48; gx < cw; gx += 64) {
      ctx.beginPath();
      ctx.moveTo(gx, 16);
      ctx.lineTo(gx, ch - 16);
      ctx.stroke();
    }

    const padX = 24;
    const usableW = cw - padX * 2;
    const lanes = [
      { label: 'Hot VRAM', ratio: animState.hot, y: 54, c1: '#ffea8f', c2: '#ff9365' },
      { label: 'Warm RAM', ratio: animState.warm, y: 126, c1: '#ff9365', c2: '#c93b00' },
      { label: 'Cold NVMe', ratio: animState.cold, y: 198, c1: '#c93b00', c2: '#8a3a6f' },
    ];

    lanes.forEach((lane, idx) => {
      const barW = Math.max(44, usableW * lane.ratio);
      // Track
      ctx.fillStyle = '#f1f1f1';
      ctx.beginPath();
      ctx.roundRect(padX, lane.y, usableW, 30, 6);
      ctx.fill();

      // Gradient strata fill (OpenAI imagery palette)
      const g = ctx.createLinearGradient(padX, lane.y, padX + barW, lane.y);
      g.addColorStop(0, lane.c1);
      g.addColorStop(1, lane.c2);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(padX, lane.y, barW, 30, 6);
      ctx.fill();

      // Labels
      ctx.fillStyle = '#000000';
      ctx.font = '500 12px Inter, sans-serif';
      ctx.fillText(`${lane.label} · ${Math.round(lane.ratio * 100)}%`, padX, lane.y - 8);

      // Moving routing tokens
      particles.forEach((p) => {
        if (p.lane !== idx) return;
        const progress = (p.x + t * p.speed * 140 * animState.speedFactor) % 1;
        const px = padX + 8 + progress * (barW - 16);
        const py = lane.y + 15 + Math.sin(t * 4 + p.x * 18) * 4;
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    // BasinKV Sparse KV-Cache curve at bottom
    const curveTop = 248;
    const curveH = ch - curveTop - 16;
    ctx.fillStyle = '#767881';
    ctx.font = '500 11px Inter, sans-serif';
    ctx.fillText('BasinKV Sparse Attention Curve (128K–256K Flat VRAM Footprint)', padX, curveTop - 4);

    ctx.beginPath();
    ctx.moveTo(padX, curveTop + curveH);
    for (let x = 0; x <= usableW; x += 6) {
      const norm = x / usableW;
      // Basin shape: high sink tokens at left & recent window at right, low sparse basin in middle
      const sink = Math.exp(-norm * 9) * 0.82;
      const recent = Math.exp(-(1 - norm) * 7.5) * 0.9;
      const ripple = (Math.sin(norm * 18 - t * 2.4 * animState.speedFactor) * 0.04 + 0.16);
      const val = Math.min(1, sink + recent + ripple);
      const py = curveTop + curveH * (1 - val);
      ctx.lineTo(padX + x, py);
    }
    ctx.lineTo(padX + usableW, curveTop + curveH);
    ctx.closePath();
    const cg = ctx.createLinearGradient(padX, curveTop, padX + usableW, curveTop);
    cg.addColorStop(0, 'rgba(255, 225, 91, 0.35)');
    cg.addColorStop(0.5, 'rgba(255, 147, 101, 0.25)');
    cg.addColorStop(1, 'rgba(138, 58, 111, 0.35)');
    ctx.fillStyle = cg;
    ctx.fill();

    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  };

  const polyLoop = mountCanvasLoop(canvas, ({ elapsedMs }) => drawPoly(elapsedMs), {
    onResize: resize,
  });
  redrawPoly = () => polyLoop.redraw();
}

/* ==========================================================================
   4. Interactive Module 2: Privacy Airlock + Air-Gap 0 B
   ========================================================================== */
interface AirlockScenario {
  rawHtml: string;
  maskedHtml: string;
  restoredHtml: string;
  bytes: string;
}

const AIRLOCK_SCENARIOS: Record<string, AirlockScenario> = {
  apikey: {
    rawHtml:
      '检查账单并轮换生产密钥 <span class="token-mark">sk-prod-9f8e2c7a41b0d55e</span>，同步更新部署清单。',
    maskedHtml:
      '检查账单并轮换生产密钥 <span class="token-placeholder">{{RAM_SECRET_KEY_01}}</span>，同步更新部署清单。',
    restoredHtml:
      '已完成配置草稿校验：本机 SSE 毫秒级原位还原 <span class="token-mark">sk-prod-9f8e2c7a41b0d55e</span>，密钥从未离开易失 RAM。',
    bytes: '384 B (仅占位符)',
  },
  intranet: {
    rawHtml:
      '排查内网核心数据库节点 <span class="token-mark">10.24.8.19:5432</span> 的慢查询日志并生成索引建议。',
    maskedHtml:
      '排查内网核心数据库节点 <span class="token-placeholder">{{RAM_HOST_INTERNAL_02}}</span> 的慢查询日志并生成索引建议。',
    restoredHtml:
      '索引脚本已在本地原位绑定至 <span class="token-mark">10.24.8.19:5432</span>，内网拓扑结构对外部完全不可见。',
    bytes: '412 B (仅占位符)',
  },
  codename: {
    rawHtml:
      '汇总机密代号 <span class="token-mark">Project-Aether-Q4</span> 的合并进度与研发预算偏差分析。',
    maskedHtml:
      '汇总机密代号 <span class="token-placeholder">{{RAM_CODENAME_03}}</span> 的合并进度与研发预算偏差分析。',
    restoredHtml:
      '已输出 Markdown 简报至本地 Memory Wiki，原位恢复代号 <span class="token-mark">Project-Aether-Q4</span>，外发前受 SHA-256 哈希锁保护。',
    bytes: '356 B (仅占位符)',
  },
};

function initAirlock(): void {
  const shell = document.getElementById('airlockShell');
  const rawEl = document.getElementById('airlockRaw');
  const maskedEl = document.getElementById('airlockMasked');
  const restoredEl = document.getElementById('airlockRestored');
  const bytesEl = document.getElementById('airlockBytes');
  const midTitle = document.getElementById('airlockMidTitle');
  const midBadge = document.getElementById('airlockMidBadge');
  const midNote = document.getElementById('airlockMidNote');
  const restoreBadge = document.getElementById('airlockRestoreBadge');
  const auditCloudBytes = document.getElementById('auditCloudBytes');
  const toggleBtn = document.getElementById('airgapToggle') as HTMLButtonElement | null;
  const toggleText = document.getElementById('airgapBtnText');
  const tabs = document.querySelectorAll<HTMLButtonElement>('#airlock [data-scenario]');

  let scenarioKey = 'apikey';
  let airgapOn = false;

  const update = () => {
    const s = AIRLOCK_SCENARIOS[scenarioKey];
    if (rawEl) rawEl.innerHTML = s.rawHtml;
    if (restoredEl) restoredEl.innerHTML = s.restoredHtml;

    shell?.classList.toggle('is-airgap', airgapOn);
    toggleBtn?.setAttribute('aria-pressed', airgapOn ? 'true' : 'false');

    if (airgapOn) {
      if (toggleText) toggleText.textContent = 'Air-Gap 0 B 硬锁已激活（点击解除）';
      if (bytesEl) bytesEl.textContent = '0 B · 公网硬阻断';
      if (midTitle) midTitle.textContent = '02 · 公网通道已熔断（0 B 出站）';
      if (midBadge) midBadge.textContent = 'AIR-GAP 0 B';
      if (maskedEl) {
        maskedEl.innerHTML =
          '四进程纯本地硬锁生效：所有公网 TCP/DNS 出站请求已被内核级阻断，当前任务交由本机 PolyStrata 100% 离线执行。';
      }
      if (midNote) midNote.textContent = '出站字节数：0 B · 零云端依赖';
      if (restoreBadge) restoreBadge.textContent = '纯本地推理 · 0 B';
      if (auditCloudBytes) auditCloudBytes.textContent = '0 B · 已硬阻断';
      document.querySelectorAll('.proc-state').forEach((el) => {
        el.textContent = 'Air-Gap 离线硬锁 · 0 B';
      });
    } else {
      if (toggleText) toggleText.textContent = '启用 Air-Gap 0 B 纯本地硬锁';
      if (bytesEl) bytesEl.textContent = s.bytes;
      if (midTitle) midTitle.textContent = '02 · 出站脱敏载荷（经气闸替换）';
      if (midBadge) midBadge.textContent = '双向映射';
      if (maskedEl) maskedEl.innerHTML = s.maskedHtml;
      if (midNote) midNote.textContent = '云端仅见无意义占位符 · 零密钥与拓扑泄露';
      if (restoreBadge) restoreBadge.textContent = 'SSE 还原 · 1.2 ms';
      if (auditCloudBytes) auditCloudBytes.textContent = `${s.bytes.split(' ')[0]} B · 已脱敏`;
      document.querySelectorAll('.proc-state').forEach((el, idx) => {
        el.textContent = idx === 0 ? '气闸托管 · 仅占位符' : '受控审计 · 可接管';
      });
    }
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      scenarioKey = tab.dataset.scenario || 'apikey';
      tabs.forEach((b) => {
        const active = b === tab;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      update();
    });
  });

  toggleBtn?.addEventListener('click', () => {
    airgapOn = !airgapOn;
    update();
  });

  update();
}

/* ==========================================================================
   5. Interactive Module 3: 6 Hardware Tiers + LoCoMo 95.0% + Linger Benchmark
   ========================================================================== */
interface HwRow {
  vendor: 'mac' | 'nvidia';
  tier: string;
  model: string;
  speed: number;
  score: number;
  equivalent: string;
}

const HW_ROWS: HwRow[] = [
  { vendor: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: 31.5, equivalent: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: 53.4, equivalent: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: 54.2, equivalent: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: 53.9, equivalent: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: 53.9, equivalent: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: 58.8, equivalent: '≈ Claude Opus 4.6' },
];

const LOCOMO_DATA = [
  { name: 'LingerX Memory Wiki', val: 95.0, leader: true },
  { name: 'Zep', val: 94.7, leader: false },
  { name: 'Mem0', val: 92.5, leader: false },
  { name: 'Hindsight', val: 92.0, leader: false },
  { name: 'GPT-4o-mini', val: 72.9, leader: false },
  { name: 'OpenAI Memory', val: 52.9, leader: false },
];

const LINGER_BENCH_DATA = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, label: '55.6% (20/36)', leader: true },
  { name: 'GPT-5.6-Sol', val: 41.7, label: '41.7%', leader: false },
  { name: 'GPT-5.6-Luna', val: 22.2, label: '22.2%', leader: false },
];

function initBenchmarks(): void {
  const body = document.getElementById('hwBenchBody');
  const filterBtns = document.querySelectorAll<HTMLButtonElement>('#benchmarks [data-hw-filter]');

  const renderRows = (filter: string) => {
    if (!body) return;
    const rows = filter === 'all' ? HW_ROWS : HW_ROWS.filter((r) => r.vendor === filter);
    const maxSpeed = 128.5;

    body.innerHTML = rows
      .map(
        (r) => `
      <div class="hw-table-row">
        <div class="hw-name">${r.tier}</div>
        <div>${r.model}</div>
        <div class="hw-speed-cell">
          <span class="hw-speed-label">${r.speed} tok/s</span>
          <div class="hw-bar-track">
            <div class="hw-bar-fill" data-width="${((r.speed / maxSpeed) * 100).toFixed(1)}%"></div>
          </div>
        </div>
        <div class="tabular"><strong>${r.score.toFixed(1)}</strong></div>
        <div><span class="hw-tier-tag">${r.equivalent}</span></div>
      </div>`
      )
      .join('');

    body.querySelectorAll<HTMLElement>('.hw-bar-fill').forEach((bar) => {
      const targetW = bar.dataset.width || '0%';
      if (prefersReducedMotion) {
        bar.style.width = targetW;
      } else {
        gsap.to(bar, { width: targetW, duration: 0.65, ease: 'power2.out' });
      }
    });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      renderRows(btn.dataset.hwFilter || 'all');
    });
  });

  renderRows('all');

  // Render LoCoMo & Linger Benchmark bars
  const locomoEl = document.getElementById('locomoBars');
  if (locomoEl) {
    locomoEl.innerHTML = LOCOMO_DATA.map(
      (d) => `
      <div class="bar-item ${d.leader ? 'is-leader' : ''}">
        <div class="bar-item-meta">
          <span>${d.name}</span>
          <span class="tabular">${d.val.toFixed(1)}%</span>
        </div>
        <div class="bar-track-white">
          <div class="bar-fill-mono" style="width:${d.val}%"></div>
        </div>
      </div>`
    ).join('');
  }

  const lingerEl = document.getElementById('lingerBenchBars');
  if (lingerEl) {
    lingerEl.innerHTML = LINGER_BENCH_DATA.map(
      (d) => `
      <div class="bar-item ${d.leader ? 'is-leader' : ''}">
        <div class="bar-item-meta">
          <span>${d.name}</span>
          <span class="tabular">${d.label}</span>
        </div>
        <div class="bar-track-white">
          <div class="bar-fill-mono" style="width:${Math.min(100, d.val * 1.45).toFixed(1)}%"></div>
        </div>
      </div>`
    ).join('');
  }
}

/* ==========================================================================
   6. Interactive Module 4: 4-Platform Installer + Ed25519 + SHA-256 Approval
   ========================================================================== */
const OS_COMMANDS: Record<string, { note: string; cmd: string }> = {
  macos: {
    note: 'macOS Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 · 升级保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    note: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 内置 PowerShell & Git Bash，无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    note: 'Linux x64 (.tar.gz / Docker Compose) · 支持 LINGERX_DRY_RUN=1 预检',
    cmd: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    note: 'Android (.apk) + iOS TestFlight · 局域网端到端配对本机 LingerX 实例',
    cmd: 'https://lingerx.oldwinter.top/#mobile-downloads  (Android APK / iOS TestFlight)',
  },
};

function initInstallAndApproval(): void {
  const osBtns = document.querySelectorAll<HTMLButtonElement>('#install [data-os]');
  const noteEl = document.getElementById('osPackageNote');
  const cmdEl = document.getElementById('installCmdText');
  const copyBtn = document.getElementById('copyCmdBtn');
  const dryRunBtn = document.getElementById('runDryRunBtn') as HTMLButtonElement | null;
  const dryRunLog = document.getElementById('dryRunLog');

  let currentOs = 'macos';

  const setOs = (os: string) => {
    currentOs = os;
    const item = OS_COMMANDS[os] || OS_COMMANDS.macos;
    if (noteEl) noteEl.textContent = item.note;
    if (cmdEl) cmdEl.textContent = item.cmd;
  };

  osBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      osBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      setOs(btn.dataset.os || 'macos');
    });
  });

  copyBtn?.addEventListener('click', async () => {
    const text = OS_COMMANDS[currentOs].cmd;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored gracefully in headless/non-HTTPS environments
    }
    copyBtn.textContent = '已复制';
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1600);
  });

  // LINGERX_DRY_RUN=1 Ed25519 Fail-Closed Playback
  let dryRunTimer: number[] = [];
  dryRunBtn?.addEventListener('click', () => {
    dryRunTimer.forEach((id) => window.clearTimeout(id));
    dryRunTimer = [];
    if (!dryRunLog) return;
    dryRunLog.innerHTML = '';

    const steps = [
      `[dry-run] LINGERX_DRY_RUN=1 启动零副作用预检 (${currentOs})...`,
      '[edge] 请求 Cloudflare Worker 签名清单 (Fail-Closed)...',
      '[ed25519] 校验固定公钥指纹 a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[sha256] 安装包摘要一致 · 现有 ~/.lingerx 配置目录将被完整保留',
      '[PASS] Ed25519 签名验证通过，无任何系统文件被修改，可安全执行安装。',
    ];

    steps.forEach((line, idx) => {
      const delay = prefersReducedMotion ? 0 : idx * 240;
      const tid = window.setTimeout(() => {
        const div = document.createElement('div');
        div.className = idx === steps.length - 1 ? 'log-row-ok' : 'log-row';
        div.textContent = line;
        dryRunLog.appendChild(div);
      }, delay);
      dryRunTimer.push(tid);
    });
  });

  // SHA-256 Payload Hash Lock Approval Card
  const card = document.getElementById('approvalCard');
  const pill = document.getElementById('approvalStatusPill');
  const actualHash = document.getElementById('actualHash');
  const preview = document.getElementById('payloadPreview');
  const feedback = document.getElementById('approvalFeedback');
  const approveBtn = document.getElementById('approvePayloadBtn');
  const tamperBtn = document.getElementById('tamperPayloadBtn');
  const resetBtn = document.getElementById('resetPayloadBtn');

  let tampered = false;

  const resetCard = () => {
    tampered = false;
    card?.classList.remove('is-approved', 'is-tripped');
    if (pill) pill.textContent = '等待审批';
    if (actualHash) actualHash.textContent = '8f4c2b91e7a0...3d5c9a12b4e8';
    if (preview) preview.textContent = '{"action":"dispatch_summary","bytes":142,"secrets":0}';
    if (feedback) feedback.textContent = '校验一致：载荷与审批时完全匹配，等待你的最终点击授权。';
  };

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      if (feedback) {
        feedback.textContent = '拒绝放行：检测到 1 字节哈希不匹配，SHA-256 哈希锁已强制熔断该次外发。请先重置并重新审核载荷。';
      }
      return;
    }
    card?.classList.remove('is-tripped');
    card?.classList.add('is-approved');
    if (pill) pill.textContent = '已签名放行';
    if (feedback) feedback.textContent = '放行成功：SHA-256 摘要完全一致，已执行单次授权动作并记录审计日志。';
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    card?.classList.remove('is-approved');
    card?.classList.add('is-tripped');
    if (pill) pill.textContent = '已熔断拦截';
    if (actualHash) actualHash.textContent = 'e19d7a04c3bb...901f2c77aa01 (不匹配)';
    if (preview) preview.textContent = '{"action":"dispatch_summary","bytes":143,"secrets":1}';
    if (feedback) {
      feedback.textContent = '安全熔断触发：载荷发生 1 字节篡改导致 SHA-256 哈希突变，外发通道已立即切断。';
    }
  });

  resetBtn?.addEventListener('click', resetCard);
}

/* ==========================================================================
   7. GSAP Scroll Choreography (Hero 0s visible, never trapped at opacity: 0)
   ========================================================================== */
function initChoreography(): void {
  if (prefersReducedMotion) return;

  // Hero subtle upward settle (starts visible: no opacity: 0 trap)
  gsap.from('.hero-stagger', {
    y: 16,
    duration: 0.65,
    stagger: 0.06,
    ease: 'power3.out',
    clearProps: 'transform',
  });

  // Below-the-fold scroll reveals (transform-only or guarded once-trigger)
  document.querySelectorAll<HTMLElement>('.reveal-up').forEach((el) => {
    gsap.from(el, {
      y: 22,
      duration: 0.6,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: el,
        start: 'top 90%',
        once: true,
      },
    });
  });
}

initNavAndPrompt();
initHeroMeshCanvas();
initPolyStrata();
initAirlock();
initBenchmarks();
initInstallAndApproval();
initChoreography();

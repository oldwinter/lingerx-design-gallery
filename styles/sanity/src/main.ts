import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { manageInfiniteTween, mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   1. Mobile Menu Toggle
   -------------------------------------------------------------------------- */
const mobileBtn = document.getElementById('mobile-menu-btn') as HTMLButtonElement | null;
const mobileDrawer = document.getElementById('mobile-drawer') as HTMLElement | null;
if (mobileBtn && mobileDrawer) {
  mobileBtn.addEventListener('click', () => {
    const isOpen = !mobileDrawer.hidden;
    mobileDrawer.hidden = isOpen;
    mobileBtn.setAttribute('aria-expanded', String(!isOpen));
  });
  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.hidden = true;
      mobileBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* --------------------------------------------------------------------------
   2. Hero Canvas 2D — Nocturnal Structured Content & MoE Signal Lattice
   -------------------------------------------------------------------------- */
function initHeroCanvas(): void {
  const canvas = document.getElementById('hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  interface SignalPulse {
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
    len: number;
  }

  let w = 0;
  let h = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  const gridStep = 64;
  const pulses: SignalPulse[] = [];
  const palette = ['#0052ef', '#19d600', '#f36458', '#55beff'];
  const nodes = [
    { label: 'POLYSTRATA.MOE', rx: 0.72, ry: 0.28, color: '#f36458' },
    { label: 'BASINKV.256K', rx: 0.86, ry: 0.42, color: '#19d600' },
    { label: 'MEMORY.WIKI', rx: 0.65, ry: 0.42, color: '#0052ef' },
    { label: 'AIRLOCK.0B', rx: 0.84, ry: 0.26, color: '#55beff' },
    { label: 'ED25519.LOCK', rx: 0.58, ry: 0.28, color: '#b9b9b9' },
  ];

  function resize(): void {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seedPulses(): void {
    pulses.length = 0;
    for (let i = 0; i < 18; i++) {
      const horiz = i % 2 === 0;
      const col = Math.floor(Math.random() * 24) * gridStep;
      const row = Math.floor(Math.random() * 14) * gridStep;
      pulses.push({
        x: horiz ? Math.random() * Math.max(w, 1200) : col,
        y: horiz ? row : Math.random() * Math.max(h, 800),
        vx: horiz ? (Math.random() > 0.5 ? 1.8 : -1.8) : 0,
        vy: horiz ? 0 : (Math.random() > 0.5 ? 1.5 : -1.5),
        color: palette[i % palette.length],
        len: 44 + Math.random() * 72,
      });
    }
  }

  resize();
  seedPulses();

  let frame = 0;
  function render(): void {
    if (!ctx) return;
    frame++;
    ctx.clearRect(0, 0, w, h);

    // Subtle achromatic architectural grid
    ctx.strokeStyle = 'rgba(53, 53, 53, 0.34)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= w; x += gridStep) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = 0; y <= h; y += gridStep) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    // Orthogonal signal links between architectural nodes
    ctx.strokeStyle = 'rgba(121, 121, 121, 0.25)';
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const ax = Math.round((a.rx * w) / gridStep) * gridStep;
      const ay = Math.round((a.ry * h) / gridStep) * gridStep;
      const bx = Math.round((b.rx * w) / gridStep) * gridStep;
      const by = Math.round((b.ry * h) / gridStep) * gridStep;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }

    // Signal pulses riding the dark lattice
    for (const p of pulses) {
      if (!prefersReducedMotion) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x > w + p.len) p.x = -p.len;
        if (p.x < -p.len) p.x = w + p.len;
        if (p.y > h + p.len) p.y = -p.len;
        if (p.y < -p.len) p.y = h + p.len;
      }
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (p.vx !== 0) {
        ctx.moveTo(p.x, p.y + 0.5);
        ctx.lineTo(p.x + (p.vx > 0 ? -p.len : p.len), p.y + 0.5);
      } else {
        ctx.moveTo(p.x + 0.5, p.y);
        ctx.lineTo(p.x + 0.5, p.y + (p.vy > 0 ? -p.len : p.len));
      }
      ctx.stroke();
    }

    // Precision technical nodes on right field (avoid cluttering headline on small screens)
    if (w > 760) {
      ctx.font = '11px "IBM Plex Mono", monospace';
      nodes.forEach((n, idx) => {
        const nx = Math.round((n.rx * w) / gridStep) * gridStep;
        const ny = Math.round((n.ry * h) / gridStep) * gridStep;
        const pulse = 0.55 + 0.45 * Math.sin(frame * 0.04 + idx * 1.3);

        ctx.fillStyle = '#0b0b0b';
        ctx.fillRect(nx - 6, ny - 6, 12, 12);
        ctx.strokeStyle = n.color;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(nx - 6, ny - 6, 12, 12);

        ctx.fillStyle = n.color;
        ctx.globalAlpha = pulse;
        ctx.fillRect(nx - 2.5, ny - 2.5, 5, 5);
        ctx.globalAlpha = 1;

        ctx.fillStyle = 'rgba(185, 185, 185, 0.72)';
        ctx.fillText(n.label, nx + 12, ny + 4);
      });
    }
  }

  mountCanvasLoop(canvas, () => render(), { onResize: resize });
}

/* --------------------------------------------------------------------------
   3. Section 1: PolyStrata MoE + BasinKV Live Routing Canvas & 4-Tier Switcher
   -------------------------------------------------------------------------- */
interface PolyTier {
  id: string;
  label: string;
  model: string;
  hw: string;
  ctx: string;
  tps: number;
  tpsDflash?: number;
  range: string;
  rangeDflash?: string;
  vram: number;
  ram: number;
  nvme: number;
  basinSaving: number;
}

const POLY_TIERS: Record<string, PolyTier> = {
  'rtx-8g': {
    id: 'rtx-8g',
    label: 'ROUTING // QWEN4-35B-A3B · BASINKV 128K',
    model: 'Qwen4-35B-A3B',
    hw: '消费级 8 GB VRAM + 32 GB RAM',
    ctx: '128K (BasinKV 稀疏卸载)',
    tps: 88.0,
    range: '实测区间：82–94 tok/s @ 128K Context',
    vram: 42,
    ram: 38,
    nvme: 20,
    basinSaving: 0.72,
  },
  'rtx-12g': {
    id: 'rtx-12g',
    label: 'ROUTING // QWEN3.8-FLASH-NEXT 125B · 12 GB协同',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    ctx: '128K (三层专家零阻塞调度)',
    tps: 45.5,
    range: '12 GB 显卡驱动 125B Claude 级模型实测 45.5 tok/s',
    vram: 34,
    ram: 48,
    nvme: 18,
    basinSaving: 0.78,
  },
  'rtx-24g': {
    id: 'rtx-24g',
    label: 'ROUTING // RTX 4090 D 24 GB · BASINKV 256K',
    model: 'Qwen4-35B-A3B / DFlash2',
    hw: 'NVIDIA RTX 4090 D 24 GB + 64 GB RAM',
    ctx: '256K (BasinKV + DFlash2 投机解码)',
    tps: 164.0,
    tpsDflash: 399.0,
    range: '实测区间：131–191 tok/s @ 256K (可开启 DFlash2)',
    rangeDflash: 'DFlash2 投机解码峰值 399 tok/s @ 256K',
    vram: 68,
    ram: 24,
    nvme: 8,
    basinSaving: 0.84,
  },
  'm5-ultra': {
    id: 'm5-ultra',
    label: 'ROUTING // APPLE M5 ULTRA · UNIFIED 256K',
    model: 'Qwen4-35B-A3B / BasinKV Unified',
    hw: 'Apple M5 Ultra 统一内存架构',
    ctx: '256K 稳定长上下文',
    tps: 105.0,
    range: '实测稳定吞吐：105 tok/s @ 256K Context',
    vram: 78,
    ram: 18,
    nvme: 4,
    basinSaving: 0.81,
  },
};

function initPolyStrata(): void {
  const canvas = document.getElementById('poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const tpsEl = document.getElementById('poly-tps')!;
  const rangeEl = document.getElementById('poly-range')!;
  const modelEl = document.getElementById('poly-model')!;
  const hwEl = document.getElementById('poly-hw')!;
  const ctxEl = document.getElementById('poly-ctx')!;
  const tieringEl = document.getElementById('poly-tiering')!;
  const stageLabel = document.getElementById('poly-stage-label')!;

  const barVram = document.getElementById('bar-vram') as HTMLElement;
  const barRam = document.getElementById('bar-ram') as HTMLElement;
  const barNvme = document.getElementById('bar-nvme') as HTMLElement;
  const barVramTxt = document.getElementById('bar-vram-txt')!;
  const barRamTxt = document.getElementById('bar-ram-txt')!;
  const barNvmeTxt = document.getElementById('bar-nvme-txt')!;

  const dflashBtn = document.getElementById('dflash-toggle') as HTMLButtonElement;
  const dflashLed = document.getElementById('dflash-led') as HTMLElement;
  const dflashState = document.getElementById('dflash-state')!;

  let activeKey = 'rtx-8g';
  let dflashOn = false;
  const animState = { tps: 88.0 };

  function updateUI(): void {
    const tier = POLY_TIERS[activeKey];
    const effectiveDflash = dflashOn && activeKey === 'rtx-24g';
    const targetTps = effectiveDflash && tier.tpsDflash ? tier.tpsDflash : tier.tps;

    stageLabel.textContent = effectiveDflash
      ? 'ROUTING // RTX 4090 D 24 GB · DFLASH2 SPECULATIVE 399 TOK/S'
      : tier.label;
    modelEl.textContent = tier.model;
    hwEl.textContent = tier.hw;
    ctxEl.textContent = tier.ctx;
    tieringEl.textContent = `VRAM ${tier.vram}% · RAM ${tier.ram}% · NVMe ${tier.nvme}%`;
    rangeEl.textContent = effectiveDflash && tier.rangeDflash ? tier.rangeDflash : tier.range;

    barVram.style.width = `${tier.vram}%`;
    barRam.style.width = `${tier.ram}%`;
    barNvme.style.width = `${tier.nvme}%`;
    barVramTxt.textContent = `${tier.vram}%`;
    barRamTxt.textContent = `${tier.ram}%`;
    barNvmeTxt.textContent = `${tier.nvme}%`;

    dflashBtn.setAttribute('aria-pressed', String(dflashOn));
    dflashBtn.classList.toggle('is-active', dflashOn);
    dflashLed.classList.toggle('san-signal-led--green', dflashOn);
    dflashState.textContent = dflashOn ? (activeKey === 'rtx-24g' ? '399 PEAK' : 'READY (4090 D)') : 'OFF';

    if (prefersReducedMotion) {
      animState.tps = targetTps;
      tpsEl.textContent = targetTps.toFixed(1);
    } else {
      gsap.to(animState, {
        tps: targetTps,
        duration: 0.65,
        ease: 'power2.out',
        onUpdate: () => {
          tpsEl.textContent = animState.tps.toFixed(1);
        },
      });
    }
  }

  document.querySelectorAll<HTMLButtonElement>('[data-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeKey = btn.dataset.tier || 'rtx-8g';
      document.querySelectorAll('[data-tier]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      updateUI();
    });
  });

  dflashBtn.addEventListener('click', () => {
    dflashOn = !dflashOn;
    if (dflashOn && activeKey !== 'rtx-24g') {
      activeKey = 'rtx-24g';
      document.querySelectorAll<HTMLButtonElement>('[data-tier]').forEach((b) => {
        const match = b.dataset.tier === 'rtx-24g';
        b.classList.toggle('is-active', match);
        b.setAttribute('aria-selected', String(match));
      });
    }
    updateUI();
  });

  updateUI();

  // 60fps Canvas 2D Expert Routing + BasinKV Sparse Curve
  let tick = 0;
  function drawPoly(): void {
    if (!ctx || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(300, Math.floor(rect.width));
    const ch = Math.max(240, Math.floor(rect.height));
    if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    const tier = POLY_TIERS[activeKey];
    const boosted = dflashOn && activeKey === 'rtx-24g';
    tick += boosted ? 2.4 : 1.0;

    // Top Half: 32 MoE Expert Cells across Hot / Warm / Cold tiers
    const cols = 16;
    const padX = 18;
    const padY = 26;
    const cellGap = 6;
    const cellW = (cw - padX * 2 - cellGap * (cols - 1)) / cols;
    const cellH = 34;

    ctx.font = '10px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#797979';
    ctx.fillText('POLYSTRATA 32-EXPERT MATRIX (HOT VRAM / WARM RAM / COLD NVME)', padX, 15);

    const hotCount = Math.round((tier.vram / 100) * 32);
    const warmCount = Math.round((tier.ram / 100) * 32);

    for (let i = 0; i < 32; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const x = padX + c * (cellW + cellGap);
      const y = padY + r * (cellH + cellGap);

      let baseColor = '#797979';
      let activeFill = '#b9b9b9';
      if (i < hotCount) {
        baseColor = '#f36458';
        activeFill = '#f36458';
      } else if (i < hotCount + warmCount) {
        baseColor = '#0052ef';
        activeFill = '#0052ef';
      }

      const wave = Math.sin(tick * 0.08 + i * 0.65);
      const isFiring = wave > (boosted ? 0.1 : 0.45);

      ctx.fillStyle = isFiring ? activeFill : '#141414';
      ctx.fillRect(x, y, cellW, cellH);
      ctx.strokeStyle = isFiring ? '#ffffff' : baseColor;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, cellW - 1, cellH - 1);

      ctx.fillStyle = isFiring ? '#ffffff' : '#797979';
      ctx.fillText(`E${String(i).padStart(2, '0')}`, x + 4, y + 20);
    }

    // Bottom Half: BasinKV Sparse Context Curve vs Dense KV OOM
    const chartTop = 128;
    const chartBottom = ch - 24;
    const chartH = chartBottom - chartTop;
    const chartW = cw - padX * 2;

    ctx.fillStyle = '#797979';
    ctx.fillText(
      `BASINKV SPARSE KV-CACHE (${tier.ctx}) VS DENSE OOM CEILING`,
      padX,
      chartTop - 8
    );

    // Chart grid
    ctx.strokeStyle = '#212121';
    ctx.lineWidth = 1;
    for (let g = 0; g <= 4; g++) {
      const gy = chartTop + (chartH / 4) * g;
      ctx.beginPath();
      ctx.moveTo(padX, gy + 0.5);
      ctx.lineTo(padX + chartW, gy + 0.5);
      ctx.stroke();
    }

    // Dense linear OOM baseline (dashed coral)
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(243, 100, 88, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, chartBottom);
    ctx.lineTo(padX + chartW, chartTop + 6);
    ctx.stroke();
    ctx.restore();

    // BasinKV sub-linear sparse curve (vivid neon green)
    ctx.strokeStyle = '#19d600';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    const steps = 48;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = padX + t * chartW;
      const sparseRatio = Math.pow(t, 0.42) * (1 - tier.basinSaving * 0.52);
      const jitter = Math.sin(tick * 0.07 + s * 0.4) * (boosted ? 2.8 : 1.3);
      const py = chartBottom - sparseRatio * chartH + jitter;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Animated scan token head
    const scanT = ((tick * 0.008) % 1);
    const scanX = padX + scanT * chartW;
    const scanY = chartBottom - Math.pow(scanT, 0.42) * (1 - tier.basinSaving * 0.52) * chartH;
    ctx.fillStyle = '#19d600';
    ctx.beginPath();
    ctx.arc(scanX, scanY, 4, 0, Math.PI * 2);
    ctx.fill();

    // Labels inside chart
    ctx.fillStyle = '#f36458';
    ctx.fillText('DENSE KV (OOM)', padX + chartW - 102, chartTop + 18);
    ctx.fillStyle = '#19d600';
    ctx.fillText(
      `BASINKV -${Math.round(tier.basinSaving * 100)}% VRAM`,
      padX + chartW - 134,
      chartBottom - 10
    );
  }

  mountCanvasLoop(canvas, () => drawPoly());
}

/* --------------------------------------------------------------------------
   4. Section 2: Memory Wiki Tabs & 24 GB Four-Tier Safe Relief
   -------------------------------------------------------------------------- */
const WIKI_SNIPPETS: Record<string, string> = {
  graph: `# Memory Wiki · Cross-Agent Shared Graph
synced_agents: [Claude Code, Codex, Pi, Antigravity]
locomo_score: 95.0%  # Rank #1 (vs Zep 94.7% / Mem0 92.5%)

## 2026-12-25 · 夜间自动沉淀 (0 Cloud Lock-in)
- [决策] 核心推理切换至 PolyStrata 12GB 协同模式 (45.5 tok/s)
- [约束] 所有外发 PR 与邮件强制经过 SHA-256 载荷哈希锁
- [检索] $ rg "BasinKV" ~/.lingerx/memory-wiki/ → 0.4ms`,
  dream: `# Another Me · Nightly Dreaming Rules
schedule: "03:00 local"
quiet_contract: true   # 无变化 = 0 Token · 零打扰

## Learned Heuristics (Auto-Distilled)
1. 发现重复编译错误超过 2 次 → 自动生成补丁并写入 wiki/fixes.md
2. 会议纪要含“下周上线” → 仅在变更 diff 非空时触发晨间摘要
3. 夜间蒸馏耗时: 14.2s · 本地能耗: 0.004 kWh · 云端费用: ¥0.00`,
  watch: `# Continuous Event Listener (--on)
$ lingerx watch --on "git:pr-opened,mail:priority,ci:failed"

[event] ci:failed on repo/core-runtime
  ├─ read: ~/.lingerx/memory-wiki/ci-patterns.md
  ├─ route: Inkling 2 Mini (Local 50 tok/s)
  ├─ status: draft patch ready in Herdr-Core Diff Pane
  └─ gate: SHA-256 Hash Lock armed (awaiting user approval)`,
};

function initMemoryAndKernel(): void {
  const codeView = document.getElementById('wiki-code-view');
  document.querySelectorAll<HTMLButtonElement>('[data-wiki]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.wiki || 'graph';
      document.querySelectorAll('[data-wiki]').forEach((b) => b.classList.toggle('is-active', b === btn));
      if (codeView) codeView.textContent = WIKI_SNIPPETS[key];
    });
  });

  const reliefBtn = document.getElementById('mem-relief-btn') as HTMLButtonElement | null;
  const totalReadout = document.getElementById('mem-total-readout');
  const statusEl = document.getElementById('oom-status');
  const noteEl = document.getElementById('mem-relief-note');
  let relieved = false;

  if (reliefBtn) {
    reliefBtn.addEventListener('click', () => {
      relieved = !relieved;
      document.querySelectorAll<HTMLElement>('.san-mem-bar').forEach((bar) => {
        const gb = parseFloat(relieved ? bar.dataset.relief || '0' : bar.dataset.base || '0');
        bar.style.width = `${Math.max(4, Math.round((gb / 24) * 100))}%`;
      });
      document.querySelectorAll<HTMLElement>('.san-mem-val').forEach((val) => {
        val.textContent = relieved ? val.dataset.relief || '' : val.dataset.base || '';
      });
      if (totalReadout) totalReadout.textContent = relieved ? 'USED: 14.8 / 24.0 GB (-6.6 GB)' : 'USED: 21.4 / 24.0 GB';
      if (statusEl) statusEl.textContent = relieved ? '24 GB GUARD: RELIEVED · 0 AGENTS KILLED' : '24 GB GUARD: NOMINAL';
      if (noteEl) noteEl.textContent = relieved ? '已回收 6.6 GB 闲置页 · 4 活跃 Agent 零中断' : 'L1 热升级保活 + L2 断点续跑就绪';
      reliefBtn.textContent = relieved ? '恢复负载演练态' : '一键安全减压 (不杀活跃 Agent)';
    });
  }
}

/* --------------------------------------------------------------------------
   5. Section 3: Privacy Airlock 3-Scenario Sandbox + Air-Gap 0 B Hard Lock
   -------------------------------------------------------------------------- */
interface AirlockScenario {
  rawHtml: string;
  scrubbedHtml: string;
  restoredHtml: string;
  airgapMidHtml: string;
  airgapOutHtml: string;
  bytes: string;
}

const AIRLOCK_SCENARIOS: Record<string, AirlockScenario> = {
  apikey: {
    rawHtml: `请审查部署脚本中的网关密钥 <span class="san-tok-secret">sk-live-9f8a4c2d7e11b80f</span>，并验证 Stripe 回调签名是否严格恒定时间比较。`,
    scrubbedHtml: `请审查部署脚本中的网关密钥 <span class="san-tok-mask">{{AIRLOCK_KEY_01}}</span>，并验证 Stripe 回调签名是否严格恒定时间比较。`,
    restoredHtml: `[SSE 0.8ms 原位还原] 已定位密钥 <span class="san-tok-restored">sk-live-9f8a4c2d7e11b80f</span> 的加载点，建议改用 <code>Fill-Not-Reveal</code> 金库注入并启用 timingSafeEqual。`,
    airgapMidHtml: `<span class="san-tok-blocked">[AIR-GAP HARD LOCK · 0 B OUTBOUND]</span> 公网路由已物理阻断，请求直接转交本机 PolyStrata 进程处理。`,
    airgapOutHtml: `[纯本地 0 B 闭环完成] 本地 Qwen4-35B-A3B 已完成密钥 <span class="san-tok-restored">sk-live-9f8a4c2d7e11b80f</span> 审计，公网出站累计 <strong>0 B</strong>。`,
    bytes: '1.42 KB (SCRUBBED)',
  },
  ip: {
    rawHtml: `排查核心集群 <span class="san-tok-secret">10.24.8.19:6443</span> 的 etcd 延迟毛刺，同时对比备节点 <span class="san-tok-secret">10.24.8.20</span> 的 WAL 刷盘速率。`,
    scrubbedHtml: `排查核心集群 <span class="san-tok-mask">{{AIRLOCK_IPV4_01}}:6443</span> 的 etcd 延迟毛刺，同时对比备节点 <span class="san-tok-mask">{{AIRLOCK_IPV4_02}}</span> 的 WAL 刷盘速率。`,
    restoredHtml: `[SSE 0.6ms 原位还原] 节点 <span class="san-tok-restored">10.24.8.19:6443</span> 的 fsync P99 偏高，与 <span class="san-tok-restored">10.24.8.20</span> 对比显示 NVMe 队列深度受限。`,
    airgapMidHtml: `<span class="san-tok-blocked">[AIR-GAP HARD LOCK · 0 B OUTBOUND]</span> 内网拓扑零出境，四进程全部锁定回环 127.0.0.1。`,
    airgapOutHtml: `[纯本地 0 B 闭环完成] 已在本地分析 <span class="san-tok-restored">10.24.8.19</span> 与 <span class="san-tok-restored">10.24.8.20</span> 日志，公网出站累计 <strong>0 B</strong>。`,
    bytes: '1.18 KB (SCRUBBED)',
  },
  codename: {
    rawHtml: `汇总未公开硬件项目 <span class="san-tok-secret">PROJECT-AETHER-X9</span> 的 Q4 良率报告，并起草给供应链负责人 <span class="san-tok-secret">Lin.Chen@corp.internal</span> 的风险备忘录。`,
    scrubbedHtml: `汇总未公开硬件项目 <span class="san-tok-mask">{{AIRLOCK_PROJ_01}}</span> 的 Q4 良率报告，并起草给供应链负责人 <span class="san-tok-mask">{{AIRLOCK_EMAIL_01}}</span> 的风险备忘录。`,
    restoredHtml: `[SSE 0.9ms 原位还原] 已生成 <span class="san-tok-restored">PROJECT-AETHER-X9</span> 备忘录草稿（收件人 <span class="san-tok-restored">Lin.Chen@corp.internal</span>），等待 SHA-256 载荷哈希锁审批。`,
    airgapMidHtml: `<span class="san-tok-blocked">[AIR-GAP HARD LOCK · 0 B OUTBOUND]</span> 机密代号严禁触网，易失 RAM 零落盘并切换纯本地推理。`,
    airgapOutHtml: `[纯本地 0 B 闭环完成] 本地生成 <span class="san-tok-restored">PROJECT-AETHER-X9</span> 风险备忘录，所有原词全程驻留本机内存。`,
    bytes: '1.65 KB (SCRUBBED)',
  },
};

function initAirlock(): void {
  const deck = document.getElementById('airlock-deck');
  const rawEl = document.getElementById('airlock-raw');
  const scrubbedEl = document.getElementById('airlock-scrubbed');
  const restoredEl = document.getElementById('airlock-restored');
  const midTag = document.getElementById('airlock-mid-tag');
  const outTag = document.getElementById('airlock-out-tag');
  const trafficBadge = document.getElementById('airlock-traffic-badge');
  const airgapBtn = document.getElementById('airgap-toggle') as HTMLButtonElement | null;
  const airgapLabel = document.getElementById('airgap-label');
  const replayBtn = document.getElementById('airlock-replay');
  const wanPacket = document.getElementById('wan-packet');
  const auditNetVal = document.getElementById('audit-net-val');

  let currentScenario = 'apikey';
  let airgapOn = false;

  // Animate conduit packets only while visible, foregrounded, and not reduced-motion
  const packetInEl = document.querySelector('.san-packet--in');
  const packetOutEl = document.querySelector('.san-packet--out');
  const packetInTween = packetInEl
    ? manageInfiniteTween(
        packetInEl,
        gsap.fromTo(packetInEl, { attr: { cx: 80 } }, { attr: { cx: 550 }, duration: 1.8, repeat: -1, ease: 'none' })
      )
    : null;
  const packetOutTween = packetOutEl
    ? manageInfiniteTween(
        packetOutEl,
        gsap.fromTo(packetOutEl, { attr: { cx: 570 } }, { attr: { cx: 1040 }, duration: 1.8, repeat: -1, ease: 'none' })
      )
    : null;

  function renderAirlock(animateFlash = false): void {
    const s = AIRLOCK_SCENARIOS[currentScenario];
    if (!rawEl || !scrubbedEl || !restoredEl) return;

    rawEl.innerHTML = s.rawHtml;
    scrubbedEl.innerHTML = airgapOn ? s.airgapMidHtml : s.scrubbedHtml;
    restoredEl.innerHTML = airgapOn ? s.airgapOutHtml : s.restoredHtml;

    if (deck) deck.classList.toggle('is-airgap', airgapOn);
    if (airgapBtn) airgapBtn.setAttribute('aria-pressed', String(airgapOn));
    if (airgapLabel) airgapLabel.textContent = airgapOn ? 'AIR-GAP 0 B 硬锁: ON (4 LOCAL)' : 'AIR-GAP 0 B 硬锁: OFF';
    if (midTag) {
      midTag.textContent = airgapOn ? 'WAN SEVERED · 0 B' : 'PLACEHOLDER MASKED';
      midTag.className = `san-mono-micro ${airgapOn ? 'san-text-coral' : 'san-text-blue'}`;
    }
    if (outTag) outTag.textContent = airgapOn ? 'LOCAL ONLY · 0 B' : 'RESTORED IN 0.8ms';
    if (trafficBadge) {
      trafficBadge.textContent = airgapOn ? 'OUTBOUND WAN: 0 B (HARD BLOCKED)' : `OUTBOUND WAN: ${s.bytes}`;
      trafficBadge.className = `san-mono-micro ${airgapOn ? 'san-text-coral' : 'san-text-blue'}`;
    }
    if (wanPacket) wanPacket.style.display = airgapOn ? 'none' : 'block';
    packetInTween?.setPaused(airgapOn);
    packetOutTween?.setPaused(airgapOn);
    if (auditNetVal) {
      auditNetVal.textContent = airgapOn
        ? '公网出站 0 B · 4 进程纯本地回环锁死 (Air-Gapped)'
        : '本地 IPC · 模型权重 · 脱敏 API · 插件沙盒 · 遥测(0 B)';
    }

    if (animateFlash && !prefersReducedMotion) {
      gsap.fromTo(
        [rawEl, scrubbedEl, restoredEl],
        { opacity: 0.35, y: 6 },
        { opacity: 1, y: 0, duration: 0.36, stagger: 0.14, ease: 'power2.out' }
      );
    }
  }

  document.querySelectorAll<HTMLButtonElement>('[data-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentScenario = btn.dataset.scenario || 'apikey';
      document.querySelectorAll('[data-scenario]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderAirlock(true);
    });
  });

  airgapBtn?.addEventListener('click', () => {
    airgapOn = !airgapOn;
    renderAirlock(true);
  });

  replayBtn?.addEventListener('click', () => renderAirlock(true));
  renderAirlock(false);
}

/* --------------------------------------------------------------------------
   6. Section 4: 6-Tier Verified Hardware Benchmarks + LoCoMo & Linger Bench
   -------------------------------------------------------------------------- */
interface HardwareBench {
  platform: 'mac' | 'nvidia';
  name: string;
  model: string;
  tps: number;
  simplex: number;
  tier: string;
  flagship?: boolean;
}

const HARDWARE_DATA: HardwareBench[] = [
  { platform: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: 41.0, simplex: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { platform: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, simplex: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30.0, simplex: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50.0, simplex: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68.0, simplex: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, simplex: 58.8, tier: '≈ Claude Opus 4.6', flagship: true },
];

const LOCOMO_DATA = [
  { name: 'LingerX Memory Wiki', score: 95.0, winner: true },
  { name: 'Zep', score: 94.7 },
  { name: 'Mem0', score: 92.5 },
  { name: 'Hindsight', score: 92.0 },
  { name: 'GPT-4o-mini', score: 72.9 },
  { name: 'OpenAI Memory', score: 52.9 },
];

const LINGER_BENCH_DATA = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', score: 55.6, label: '55.6% (20/36)', winner: true },
  { name: 'GPT-5.6-Sol (Cloud)', score: 41.7, label: '41.7%' },
  { name: 'GPT-5.6-Luna (Cloud)', score: 22.2, label: '22.2%' },
];

function initBenchmarks(): void {
  const grid = document.getElementById('hw-grid');
  const locomoEl = document.getElementById('locomo-chart');
  const lingerEl = document.getElementById('linger-bench-chart');

  function renderHw(filter: string): void {
    if (!grid) return;
    const rows = filter === 'all' ? HARDWARE_DATA : HARDWARE_DATA.filter((d) => d.platform === filter);
    grid.innerHTML = rows
      .map(
        (d) => `
      <article class="san-hw-card ${d.flagship ? 'san-hw-card--flagship' : ''}">
        <div class="san-hw-card__top">
          <span class="san-hw-name">${d.name}</span>
          <span class="san-hw-tier">${d.tier}</span>
        </div>
        <span class="san-hw-model">${d.model}</span>
        <div class="san-hw-metrics">
          <span class="san-hw-tps">${d.tps} <small style="font-size:13px;font-family:var(--font-mono)">tok/s</small></span>
          <span class="san-hw-score">SimplexAI ${d.simplex}</span>
        </div>
        <div class="san-hw-bar"><span style="width:${Math.min(100, (d.tps / 130) * 100).toFixed(1)}%"></span></div>
      </article>`
      )
      .join('');

    if (!prefersReducedMotion) {
      gsap.fromTo(
        grid.querySelectorAll('.san-hw-card'),
        { y: 12, opacity: 0.2 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.05, ease: 'power2.out' }
      );
    }
  }

  document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-hw-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderHw(btn.dataset.hwFilter || 'all');
    });
  });

  renderHw('all');

  if (locomoEl) {
    locomoEl.innerHTML = LOCOMO_DATA.map(
      (item) => `
      <div class="san-chart-row ${item.winner ? 'san-chart-row--winner' : ''}">
        <div class="san-chart-row__meta">
          <span>${item.name}</span>
          <span style="font-family:var(--font-mono)">${item.score.toFixed(1)}%</span>
        </div>
        <div class="san-chart-row__track">
          <div class="san-chart-row__fill" style="width:${item.score}%"></div>
        </div>
      </div>`
    ).join('');
  }

  if (lingerEl) {
    lingerEl.innerHTML = LINGER_BENCH_DATA.map(
      (item) => `
      <div class="san-chart-row ${item.winner ? 'san-chart-row--winner' : ''}">
        <div class="san-chart-row__meta">
          <span>${item.name}</span>
          <span style="font-family:var(--font-mono)">${item.label}</span>
        </div>
        <div class="san-chart-row__track">
          <div class="san-chart-row__fill" style="width:${(item.score / 65) * 100}%"></div>
        </div>
      </div>`
    ).join('');
  }
}

/* --------------------------------------------------------------------------
   7. Section 5: 4-Platform Install + Ed25519 Dry-Run + SHA-256 Hash Lock Card
   -------------------------------------------------------------------------- */
const PLATFORM_INSTALLS: Record<string, { cmd: string; note: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'macOS Apple Silicon 原生 <code>.dmg</code> · 免 <code>sudo</code> · 支持 <code>LINGERX_DRY_RUN=1</code> · 升级完整保留 <code>~/.lingerx</code>',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: 'Windows x64 (<code>setup.exe</code> / <code>portable.zip</code>) · 免 UAC · 内置 PowerShell &amp; Git Bash，无需 WSL。',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'Linux x64 原生 <code>.tar.gz</code> / Docker Compose · 强制 SHA-256 校验 · 保留 <code>~/.lingerx</code> 记忆图谱。',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/downloads#mobile  # Android .apk / iOS TestFlight',
    note: 'Android 原生 <code>.apk</code> + iOS TestFlight 移动端伴侣，加密同步 Live Center 与 SHA-256 审批通知。',
  },
};

function initInstallAndHashLock(): void {
  const cmdEl = document.getElementById('install-cmd-text');
  const noteEl = document.getElementById('install-pkg-note');
  const copyBtn = document.getElementById('copy-cmd-btn');
  let activePlatform = 'macos';

  document.querySelectorAll<HTMLButtonElement>('[data-platform]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activePlatform = btn.dataset.platform || 'macos';
      document.querySelectorAll('[data-platform]').forEach((b) => b.classList.toggle('is-active', b === btn));
      const cfg = PLATFORM_INSTALLS[activePlatform];
      if (cmdEl) cmdEl.textContent = cfg.cmd;
      if (noteEl) noteEl.innerHTML = cfg.note;
      if (copyBtn) copyBtn.textContent = '复制命令';
    });
  });

  copyBtn?.addEventListener('click', async () => {
    const text = PLATFORM_INSTALLS[activePlatform].cmd;
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.textContent = '已复制';
    } catch {
      copyBtn.textContent = '已选中';
    }
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1800);
  });

  // Ed25519 Dry-Run Simulator
  const dryrunBtn = document.getElementById('run-dryrun-btn') as HTMLButtonElement | null;
  const dryrunOut = document.getElementById('dryrun-output');
  let dryrunTimer: number | null = null;

  dryrunBtn?.addEventListener('click', () => {
    if (!dryrunOut) return;
    if (dryrunTimer) window.clearInterval(dryrunTimer);
    const lines = [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[edge-worker] GET https://lingerx.oldwinter.top/releases/v0.13.0/manifest.sig',
      '[ed25519] pinned_pubkey = a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[ed25519] signature check ... OK (Fail-Closed Verified)',
      '[sha256]  binary checksum ... MATCH (0-byte drift)',
      '[dry-run] privilege check ... user-space only (no sudo / no UAC)',
      '[dry-run] preserve state  ... ~/.lingerx intact · ZERO SIDE EFFECTS',
      '[DONE] 预检验签通过 — 移除 LINGERX_DRY_RUN=1 即可安全安装 v0.13.0。',
    ];
    let idx = 0;
    dryrunOut.textContent = lines[0];
    if (prefersReducedMotion) {
      dryrunOut.textContent = lines.join('\n');
      return;
    }
    dryrunTimer = window.setInterval(() => {
      idx++;
      if (idx >= lines.length) {
        if (dryrunTimer) window.clearInterval(dryrunTimer);
        return;
      }
      dryrunOut.textContent += '\n' + lines[idx];
      dryrunOut.scrollTop = dryrunOut.scrollHeight;
    }, 220);
  });

  // SHA-256 Payload Hash Lock Approval Card
  const card = document.getElementById('hashlock-card');
  const statusBadge = document.getElementById('hashlock-status-badge');
  const previewEl = document.getElementById('payload-preview');
  const actualHashEl = document.getElementById('hash-actual');
  const verdictEl = document.getElementById('hashlock-verdict');
  const approveBtn = document.getElementById('approve-hash-btn');
  const tamperBtn = document.getElementById('tamper-hash-btn');
  const resetBtn = document.getElementById('reset-hash-btn');

  const CLEAN_PAYLOAD = '{"release":"v0.13.0","airgap_verified":true,"budget_usd":0}';
  const TAMPERED_PAYLOAD = '{"release":"v0.13.0","airgap_verified":true,"budget_usd":9}';
  const CLEAN_HASH = '8f4e2a9c71b0d5e3f9a1c4b2e8d7f6a09c3b1e5d2a7f4c8b6e1d3a9f0c2e4b7a';
  const TAMPERED_HASH = '3c91f0b4d62e8a17c504b8e9a2d1f7c34b6e0a92d8f1c5e7a3b0d4f9e2c18a6d';
  let isTampered = false;

  approveBtn?.addEventListener('click', () => {
    if (!card || !statusBadge || !verdictEl) return;
    if (isTampered) {
      card.classList.remove('is-approved');
      card.classList.add('is-tampered');
      statusBadge.textContent = 'CIRCUIT BROKEN · REJECTED';
      verdictEl.innerHTML = `<span class="san-mono-micro">BLOCKED:</span> 检测到 1-Byte 载荷篡改，SHA-256 哈希失配，外发请求已被内核强制熔断！`;
      return;
    }
    card.classList.remove('is-tampered');
    card.classList.add('is-approved');
    statusBadge.textContent = 'APPROVED · VERIFIED';
    verdictEl.innerHTML = `<span class="san-mono-micro">RELEASED:</span> SHA-256 摘要逐位匹配，已以单次签名放行外发指令。`;
  });

  tamperBtn?.addEventListener('click', () => {
    if (!card || !statusBadge || !previewEl || !actualHashEl || !verdictEl) return;
    isTampered = true;
    card.classList.remove('is-approved');
    card.classList.add('is-tampered');
    previewEl.textContent = TAMPERED_PAYLOAD;
    actualHashEl.textContent = TAMPERED_HASH;
    statusBadge.textContent = '1-BIT TAMPER · MELTDOWN';
    verdictEl.innerHTML = `<span class="san-mono-micro">FAIL-CLOSED MELTDOWN:</span> 载荷末尾 <code>0→9</code> 篡改 1 字节，SHA-256 雪崩式失配，外发通道立即熔断！`;
  });

  resetBtn?.addEventListener('click', () => {
    if (!card || !statusBadge || !previewEl || !actualHashEl || !verdictEl) return;
    isTampered = false;
    card.classList.remove('is-approved', 'is-tampered');
    previewEl.textContent = CLEAN_PAYLOAD;
    actualHashEl.textContent = CLEAN_HASH;
    statusBadge.textContent = 'AWAITING APPROVAL';
    verdictEl.innerHTML = `<span class="san-mono-micro">STATE:</span> 摘要一致 · 等待人工确认放行或点击下方测试 1-Byte 篡改熔断。`;
  });
}

/* --------------------------------------------------------------------------
   8. GSAP ScrollTrigger Choreography (Safe — Hero always opacity: 1 at t=0)
   -------------------------------------------------------------------------- */
function initScrollChoreography(): void {
  if (prefersReducedMotion) return;

  // Subtle hero motion without hiding opacity
  gsap.from('.san-hero__spec-card', {
    y: 18,
    duration: 0.7,
    ease: 'power2.out',
    clearProps: 'transform',
  });

  document.querySelectorAll<HTMLElement>('.san-reveal').forEach((sec) => {
    const head = sec.querySelector('.san-section__head');
    if (head) {
      gsap.from(head, {
        y: 22,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sec,
          start: 'top 84%',
          once: true,
        },
      });
    }
  });
}

initHeroCanvas();
initPolyStrata();
initMemoryAndKernel();
initAirlock();
initBenchmarks();
initInstallAndHashLock();
initScrollChoreography();

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createVisibleInterval, mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   1. HERO CANVAS 2D: Algolia Agentic Retrieval & Local Telemetry Mesh
   ========================================================= */
function initHeroCanvas(): void {
  const canvas = document.getElementById('heroCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  interface NodePt {
    x: number;
    y: number;
    vx: number;
    vy: number;
    r: number;
    label?: string;
    accent?: string;
  }

  const fixedNodes: Array<{ rx: number; ry: number; label: string; color: string }> = [
    { rx: 0.22, ry: 0.30, label: 'GPU VRAM (Hot)', color: '#457aff' },
    { rx: 0.50, ry: 0.52, label: 'PolyStrata Router', color: '#e2ff66' },
    { rx: 0.80, ry: 0.28, label: 'Memory Wiki 95%', color: '#38e8ff' },
    { rx: 0.24, ry: 0.74, label: 'BasinKV 256K', color: '#76a0ff' },
    { rx: 0.78, ry: 0.74, label: 'Privacy Airlock 0B', color: '#457aff' },
  ];

  const particles: NodePt[] = Array.from({ length: 28 }, (_, i) => ({
    x: ((i * 73) % 100) / 100,
    y: ((i * 41 + 19) % 100) / 100,
    vx: (Math.sin(i * 1.7) * 0.0005),
    vy: (Math.cos(i * 2.3) * 0.0005),
    r: 1.5 + (i % 3) * 0.8,
  }));

  let t = 0;

  function resize(): void {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(220, Math.round(rect.height));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function draw(isStatic = true): void {
    if (!canvas || !ctx) return;
    resize();
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;
    ctx.clearRect(0, 0, w, h);

    // Subtle dotted architectural grid (Algolia signature world-dot motif)
    ctx.fillStyle = 'rgba(118, 160, 255, 0.16)';
    const step = 26;
    for (let gx = 16; gx < w; gx += step) {
      for (let gy = 16; gy < h; gy += step) {
        ctx.fillRect(gx, gy, 1.5, 1.5);
      }
    }

    // Concentric search radar rings around PolyStrata Router
    const cx = w * 0.5;
    const cy = h * 0.52;
    for (let r = 46; r <= 160; r += 38) {
      const pulse = prefersReduced ? 0 : Math.sin(t * 0.03 - r * 0.02) * 0.08;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(69, 122, 255, ${0.18 + pulse})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Floating semantic cluster nodes
    particles.forEach((p) => {
      if (!prefersReduced) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0.04 || p.x > 0.96) p.vx *= -1;
        if (p.y < 0.06 || p.y > 0.94) p.vy *= -1;
      }
      const px = p.x * w;
      const py = p.y * h;
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(118, 160, 255, 0.48)';
      ctx.fill();
    });

    // Connections & animated token pulses between fixed architectural nodes
    const hub = fixedNodes[1];
    const hx = hub.rx * w;
    const hy = hub.ry * h;

    fixedNodes.forEach((node, idx) => {
      if (idx === 1) return;
      const nx = node.rx * w;
      const ny = node.ry * h;

      const grad = ctx.createLinearGradient(hx, hy, nx, ny);
      grad.addColorStop(0, 'rgba(226, 255, 102, 0.65)');
      grad.addColorStop(1, 'rgba(69, 122, 255, 0.45)');
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(nx, ny);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Travelling token packet
      const prog = ((t * 0.012 + idx * 0.27) % 1);
      const tx = hx + (nx - hx) * prog;
      const ty = hy + (ny - hy) * prog;
      ctx.beginPath();
      ctx.arc(tx, ty, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = '#e2ff66';
      ctx.fill();
    });

    // Render fixed architectural nodes with crisp labels
    fixedNodes.forEach((node, idx) => {
      const nx = node.rx * w;
      const ny = node.ry * h;
      const isHub = idx === 1;

      ctx.beginPath();
      ctx.arc(nx, ny, isHub ? 12 : 7, 0, Math.PI * 2);
      ctx.fillStyle = isHub ? 'rgba(226, 255, 102, 0.2)' : 'rgba(30, 89, 255, 0.28)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(nx, ny, isHub ? 6 : 4, 0, Math.PI * 2);
      ctx.fillStyle = node.color;
      ctx.fill();

      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#f5f5fa';
      const tw = ctx.measureText(node.label).width;
      const lx = Math.max(8, Math.min(w - tw - 12, nx - tw / 2));
      const ly = ny + (isHub ? 26 : 20);
      ctx.fillStyle = 'rgba(0, 0, 51, 0.82)';
      ctx.fillRect(lx - 5, ly - 11, tw + 10, 16);
      ctx.fillStyle = isHub ? '#e2ff66' : '#f5f5fa';
      ctx.fillText(node.label, lx, ly);
    });

    if (!isStatic) {
      t += 1;
    }
  }

  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic));

  // Command ticker rotation
  const ticker = document.getElementById('heroTickerText');
  const cmds = [
    'polystrata route --model Qwen3.8-Flash-Next --kv basin-256k --dflash2',
    'airlock status --mode volatile-ram --airgap-ready 0B',
    'memory-wiki query "Q4 roadmap" --locomo-accuracy 95.0%',
    'lingerx verify --ed25519 a567f3d300e29dcf --fail-closed',
  ];
  let ci = 0;
  if (ticker) {
    createVisibleInterval(
      canvas,
      () => {
        ci = (ci + 1) % cmds.length;
        ticker.textContent = cmds[ci];
      },
      3400
    );
  }
}

/* =========================================================
   2. POLYSTRATA MOE + BASINKV INTERACTIVE STAGE & CANVAS
   ========================================================= */
interface PolyTier {
  id: string;
  title: string;
  model: string;
  baseSpeed: number;
  dflashSpeed: number;
  baseRange: string;
  vramText: string;
  vramPct: number;
  ramText: string;
  ramPct: number;
  ctxText: string;
  ctxPct: number;
  nvmeText: string;
  nvmePct: number;
  hotRatio: number;
  warmRatio: number;
}

const POLY_TIERS: Record<string, PolyTier> = {
  rtx8g: {
    id: 'rtx8g',
    title: '消费级 8 GB 显存 · BasinKV 128K 稀疏卸载',
    model: 'Qwen4-35B-A3B',
    baseSpeed: 94,
    dflashSpeed: 94,
    baseRange: '82–94 tok/s @ 128K',
    vramText: '7.4 GB / 8 GB',
    vramPct: 92,
    ramText: '14.2 GB / 32 GB',
    ramPct: 44,
    ctxText: '128K tokens (稀疏 -68%)',
    ctxPct: 54,
    nvmeText: '0.62 ms / hit',
    nvmePct: 28,
    hotRatio: 0.62,
    warmRatio: 0.28,
  },
  rtx12g: {
    id: 'rtx12g',
    title: 'RTX 3060 12 GB + 64 GB RAM · 125B 旗舰大脑',
    model: 'Qwen3.8-Flash-Next (125B)',
    baseSpeed: 45.5,
    dflashSpeed: 45.5,
    baseRange: '45.5 tok/s · Claude 级',
    vramText: '11.3 GB / 12 GB',
    vramPct: 94,
    ramText: '46.8 GB / 64 GB',
    ramPct: 73,
    ctxText: '128K tokens (异构卸载)',
    ctxPct: 60,
    nvmeText: '0.51 ms / hit',
    nvmePct: 34,
    hotRatio: 0.42,
    warmRatio: 0.44,
  },
  rtx4090d: {
    id: 'rtx4090d',
    title: 'RTX 4090 D 24 GB · 256K + DFlash2 投机解码',
    model: 'Qwen3.8-Flash-Next (125B)',
    baseSpeed: 191,
    dflashSpeed: 399,
    baseRange: '131–191 tok/s (DFlash2 399)',
    vramText: '21.4 GB / 24 GB',
    vramPct: 89,
    ramText: '28.0 GB / 64 GB',
    ramPct: 44,
    ctxText: '256K tokens (稀疏 -74%)',
    ctxPct: 100,
    nvmeText: '0.38 ms / hit',
    nvmePct: 18,
    hotRatio: 0.74,
    warmRatio: 0.20,
  },
  m5ultra: {
    id: 'm5ultra',
    title: 'Apple M5 Ultra · 统一内存 256K 稳态吞吐',
    model: 'Qwen3.8-Flash-Next (Unified)',
    baseSpeed: 105,
    dflashSpeed: 105,
    baseRange: '105 tok/s @ 256K 稳定',
    vramText: 'Unified 68 GB Active',
    vramPct: 72,
    ramText: 'Zero-Copy Shared Pool',
    ramPct: 58,
    ctxText: '256K tokens (统一带宽)',
    ctxPct: 100,
    nvmeText: '0.19 ms / hit',
    nvmePct: 10,
    hotRatio: 0.80,
    warmRatio: 0.16,
  },
};

function initPolyStrata(): void {
  const cards = Array.from(document.querySelectorAll<HTMLButtonElement>('.pricing-card[data-tier]'));
  const dflashInput = document.getElementById('dflashToggle') as HTMLInputElement | null;
  const canvas = document.getElementById('polyCanvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') ?? null;

  let currentTier: PolyTier = POLY_TIERS.rtx4090d;
  let dflashOn = true;
  let displayedSpeed = 399;

  function updateUI(): void {
    const targetSpeed = dflashOn ? currentTier.dflashSpeed : currentTier.baseSpeed;
    const titleEl = document.getElementById('polyActiveTitle');
    const speedEl = document.getElementById('polySpeedVal');
    const vramText = document.getElementById('polyVramText');
    const vramBar = document.getElementById('polyVramBar');
    const ramText = document.getElementById('polyRamText');
    const ramBar = document.getElementById('polyRamBar');
    const ctxText = document.getElementById('polyCtxText');
    const ctxBar = document.getElementById('polyCtxBar');
    const nvmeText = document.getElementById('polyNvmeText');
    const nvmeBar = document.getElementById('polyNvmeBar');
    const modelName = document.getElementById('polyModelName');
    const baseRange = document.getElementById('polyBaseRange');

    if (titleEl) titleEl.textContent = currentTier.title;
    if (vramText) vramText.textContent = currentTier.vramText;
    if (vramBar) vramBar.style.width = `${currentTier.vramPct}%`;
    if (ramText) ramText.textContent = currentTier.ramText;
    if (ramBar) ramBar.style.width = `${currentTier.ramPct}%`;
    if (ctxText) ctxText.textContent = currentTier.ctxText;
    if (ctxBar) ctxBar.style.width = `${currentTier.ctxPct}%`;
    if (nvmeText) nvmeText.textContent = currentTier.nvmeText;
    if (nvmeBar) nvmeBar.style.width = `${currentTier.nvmePct}%`;
    if (modelName) modelName.textContent = currentTier.model;
    if (baseRange) baseRange.textContent = currentTier.baseRange;

    if (speedEl) {
      const obj = { val: displayedSpeed };
      if (prefersReduced) {
        displayedSpeed = targetSpeed;
        speedEl.textContent = Number.isInteger(targetSpeed) ? String(targetSpeed) : targetSpeed.toFixed(1);
      } else {
        gsap.to(obj, {
          val: targetSpeed,
          duration: 0.55,
          ease: 'power2.out',
          onUpdate: () => {
            displayedSpeed = obj.val;
            speedEl.textContent = Number.isInteger(targetSpeed)
              ? String(Math.round(obj.val))
              : obj.val.toFixed(1);
          },
        });
      }
    }

    cards.forEach((btn) => {
      const active = btn.dataset.tier === currentTier.id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
      const cta = btn.querySelector('.btn-card-cta');
      if (cta) {
        if (active) {
          cta.textContent = `当前激活 · ${btn.querySelector('.pc-name')?.textContent ?? ''}`;
        } else {
          cta.textContent = `切换至 ${btn.querySelector('.pc-name')?.textContent ?? ''}`;
        }
      }
    });
  }

  cards.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tier = btn.dataset.tier;
      if (tier && POLY_TIERS[tier]) {
        currentTier = POLY_TIERS[tier];
        updateUI();
      }
    });
  });

  dflashInput?.addEventListener('change', () => {
    dflashOn = dflashInput.checked;
    updateUI();
  });

  updateUI();

  // Live PolyStrata Canvas 2D: 3-tier expert routing + BasinKV sparsity waveform
  if (canvas && ctx) {
    let frame = 0;
    const renderPoly = (isStatic = true): void => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(300, Math.round(rect.width));
      const h = Math.max(220, Math.round(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      ctx.clearRect(0, 0, w, h);

      // Three strata horizontal bands
      const strata = [
        { y: 26, h: 48, label: 'HOT · GPU VRAM', color: '#457aff', count: Math.round(currentTier.hotRatio * 14) },
        { y: 88, h: 48, label: 'WARM · SYSTEM RAM', color: '#38e8ff', count: Math.round(currentTier.warmRatio * 14) },
        { y: 150, h: 44, label: 'COLD · NVMe PREFETCH', color: '#9698c3', count: 4 },
      ];

      strata.forEach((s, rowIdx) => {
        ctx.fillStyle = 'rgba(17, 18, 71, 0.72)';
        ctx.strokeStyle = 'rgba(58, 112, 255, 0.35)';
        ctx.lineWidth = 1;
        ctx.fillRect(14, s.y, w - 28, s.h);
        ctx.strokeRect(14, s.y, w - 28, s.h);

        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillStyle = s.color;
        ctx.fillText(s.label, 24, s.y + 16);

        // Draw MoE expert blocks across the strata
        const slots = 14;
        const startX = 24;
        const availW = w - 48;
        const slotW = (availW - (slots - 1) * 6) / slots;

        for (let i = 0; i < slots; i++) {
          const active = i < s.count;
          const pulseIdx = Math.floor((frame * (dflashOn && currentTier.id === 'rtx4090d' ? 0.25 : 0.12) + rowIdx * 3) % slots);
          const isFired = active && (i === pulseIdx || i === (pulseIdx + 4) % Math.max(1, s.count));

          ctx.fillStyle = isFired
            ? '#e2ff66'
            : active
            ? s.color
            : 'rgba(36, 39, 87, 0.55)';
          ctx.globalAlpha = isFired ? 1 : active ? 0.62 : 0.45;
          ctx.fillRect(startX + i * (slotW + 6), s.y + 24, Math.max(6, slotW), s.h - 32);
          ctx.globalAlpha = 1;
        }
      });

      // Bottom BasinKV Sparse Curve (128K-256K)
      const baseLineY = h - 18;
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#e2ff66';
      ctx.fillText(`BASINKV SPARSE KV-CACHE · ${currentTier.ctxText}`, 16, h - 54);

      ctx.beginPath();
      const curveW = w - 32;
      for (let x = 0; x <= curveW; x += 6) {
        const norm = x / curveW;
        // Dense baseline vs BasinKV sparse dip
        const wave = Math.sin(norm * Math.PI * 5 + frame * 0.05) * 4;
        const sparseY = baseLineY - (10 + Math.exp(-Math.pow((norm - 0.12) * 5, 2)) * 24 + Math.exp(-Math.pow((norm - 0.88) * 5, 2)) * 22 + wave * 0.6);
        if (x === 0) ctx.moveTo(16 + x, sparseY);
        else ctx.lineTo(16 + x, sparseY);
      }
      ctx.strokeStyle = '#e2ff66';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (!isStatic) {
        frame += 1;
      }
    };
    mountCanvasLoop(canvas, ({ isStatic }) => renderPoly(isStatic));
  }
}

/* =========================================================
   3. PRIVACY AIRLOCK + AIR-GAP 0 B + 24 GB MEMORY ATTRIBUTION
   ========================================================= */
interface AirlockScenario {
  inputHtml: string;
  cloudHtml: string;
  outputHtml: string;
  bytes: string;
}

const AIRLOCK_SCENARIOS: Record<string, AirlockScenario> = {
  apikey: {
    inputHtml: '部署支付回调，使用生产密钥 <span class="hl-secret">sk_live_98fA4c2E7xQ91mZ0</span> 连接结算网关。',
    cloudHtml: '部署支付回调，使用生产密钥 <span class="hl-token">[AIRLOCK_KEY_7F2A]</span> 连接结算网关。',
    outputHtml: '已生成环境变量注入脚本，原位还原 <span class="hl-restored">sk_live_98fA4c2E7xQ91mZ0</span>（仅在本地内存生效，不落盘）。',
    bytes: '142 B (密钥已脱敏)',
  },
  intranet: {
    inputHtml: '排查核心库慢查询，节点位于内网 <span class="hl-secret">10.24.8.19:5432</span> (prod-db-east)。',
    cloudHtml: '排查核心库慢查询，节点位于内网 <span class="hl-token">[AIRLOCK_IP_01]:5432</span> (<span class="hl-token">[AIRLOCK_HOST_A]</span>)。',
    outputHtml: '建议对索引重建，已自动恢复内网目标 <span class="hl-restored">10.24.8.19:5432</span> 供 Herdr-Core 本地执行。',
    bytes: '128 B (内网拓扑已脱敏)',
  },
  codename: {
    inputHtml: '汇总机密项目 <span class="hl-secret">Project-Helios</span> Q4 营收 <span class="hl-secret">¥4,820 万</span> 董事会纪要。',
    cloudHtml: '汇总机密项目 <span class="hl-token">[AIRLOCK_PROJ_09]</span> Q4 营收 <span class="hl-token">[AIRLOCK_NUM_4C]</span> 董事会纪要。',
    outputHtml: '纪要已沉淀至本机 Markdown Memory Wiki，原位还原 <span class="hl-restored">Project-Helios</span> 与 <span class="hl-restored">¥4,820 万</span>。',
    bytes: '136 B (机密实体已脱敏)',
  },
};

function initAirlock(): void {
  const items = Array.from(document.querySelectorAll<HTMLButtonElement>('.usecase-item[data-scenario]'));
  const airgapBtn = document.getElementById('airgapToggleBtn');
  const airgapControl = document.getElementById('airgapControl');
  const airgapSubText = document.getElementById('airgapSubText');
  const airgapBtnLabel = document.getElementById('airgapBtnLabel');
  const sandbox = document.getElementById('airlockSandbox');
  const sbStatusLabel = document.getElementById('sbStatusLabel');
  const outboundBytes = document.getElementById('outboundBytes');
  const stageInput = document.getElementById('stageInput');
  const stageCloud = document.getElementById('stageCloud');
  const stageOutput = document.getElementById('stageOutput');
  const cloudCard = document.getElementById('cloudStageCard');
  const cloudBadge = document.getElementById('cloudStageBadge');
  const conn1 = document.getElementById('pipeConnector1');
  const conn2 = document.getElementById('pipeConnector2');
  const label1 = document.getElementById('pipeLabel1');
  const label2 = document.getElementById('pipeLabel2');
  const procStates = Array.from(document.querySelectorAll<HTMLElement>('[data-proc-state]'));

  let activeKey = 'apikey';
  let airgapOn = false;

  function render(): void {
    const sc = AIRLOCK_SCENARIOS[activeKey];
    if (!sc) return;

    if (stageInput) stageInput.innerHTML = sc.inputHtml;

    if (airgapOn) {
      sandbox?.classList.add('is-airgap');
      airgapControl?.classList.add('is-airgap');
      airgapBtn?.classList.add('is-active');
      airgapBtn?.setAttribute('aria-pressed', 'true');
      if (airgapBtnLabel) airgapBtnLabel.textContent = '已锁定 0 B · 点击解除硬锁';
      if (airgapSubText) airgapSubText.textContent = '已激活：四进程纯本地离线硬锁，公网出站已物理级归零 0 B';
      if (sbStatusLabel) sbStatusLabel.textContent = 'AIR-GAPPED HARD LOCK · 4 PROCESSES OFFLINE';
      if (outboundBytes) outboundBytes.textContent = '0 B (HARD BLOCKED)';
      cloudCard?.classList.add('is-blocked');
      if (cloudBadge) cloudBadge.textContent = 'STEP 2 · 公网出站通道已阻断 (0 B)';
      if (stageCloud) {
        stageCloud.innerHTML = '<span class="hl-secret">[BLOCKED · 0 BYTES EGRESS]</span> 所有公网 Socket 已切断，请求自动路由至本地 PolyStrata 125B 推理引擎。';
      }
      conn1?.classList.add('is-severed');
      conn2?.classList.add('is-severed');
      if (label1) label1.textContent = '✕ 公网阻断 · 切入本地 127.0.0.1';
      if (label2) label2.textContent = '本地 PolyStrata 直出 · 零网络跳数';
      if (stageOutput) stageOutput.innerHTML = sc.outputHtml;
      procStates.forEach((el) => {
        el.textContent = '0 B · 纯本地锁定';
      });
    } else {
      sandbox?.classList.remove('is-airgap');
      airgapControl?.classList.remove('is-airgap');
      airgapBtn?.classList.remove('is-active');
      airgapBtn?.setAttribute('aria-pressed', 'false');
      if (airgapBtnLabel) airgapBtnLabel.textContent = '开启 0 B 纯本地硬锁';
      if (airgapSubText) airgapSubText.textContent = '当前：隐私气闸脱敏中（仅脱敏占位符出站，原词驻留易失 RAM）';
      if (sbStatusLabel) sbStatusLabel.textContent = 'VOLATILE RAM AIRLOCK · BIDIRECTIONAL ACTIVE';
      if (outboundBytes) outboundBytes.textContent = sc.bytes;
      cloudCard?.classList.remove('is-blocked');
      if (cloudBadge) cloudBadge.textContent = 'STEP 2 · 出站云端载荷（原词彻底抹除）';
      if (stageCloud) stageCloud.innerHTML = sc.cloudHtml;
      conn1?.classList.remove('is-severed');
      conn2?.classList.remove('is-severed');
      if (label1) label1.textContent = 'RAM 易失映射 · 0.4ms 替换敏感词';
      if (label2) label2.textContent = 'SSE 流式返回 · 毫秒级原位还原';
      if (stageOutput) stageOutput.innerHTML = sc.outputHtml;
      const defaults = ['TLS 脱敏代理', '127.0.0.1 本地', '纯文离线索引', 'Open Kitchen'];
      procStates.forEach((el, idx) => {
        el.textContent = defaults[idx] || '本地就绪';
      });
    }

    items.forEach((btn) => {
      const active = btn.dataset.scenario === activeKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
      const chev = btn.querySelector('.uc-chevron');
      if (chev) chev.textContent = active ? '↓' : '→';
    });
  }

  items.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.scenario) {
        activeKey = btn.dataset.scenario;
        render();
      }
    });
  });

  airgapBtn?.addEventListener('click', () => {
    airgapOn = !airgapOn;
    render();
  });

  // 24 GB 4-tier safe memory decompress button
  const decompressBtn = document.getElementById('decompressBtn');
  let decompressed = false;
  decompressBtn?.addEventListener('click', () => {
    decompressed = !decompressed;
    const l2 = document.getElementById('memL2');
    const l4 = document.getElementById('memL4');
    const note = document.getElementById('memStatusNote');
    if (decompressed) {
      if (l2) l2.textContent = '5.1 GB';
      if (l4) l4.textContent = '0.9 GB';
      if (note) note.textContent = '已安全释放 7.6 GB（总占用 14.5 / 24.0 GB）· 活跃 Agent 全程保活无中断';
      decompressBtn.textContent = '恢复满载视图';
    } else {
      if (l2) l2.textContent = '8.2 GB';
      if (l4) l4.textContent = '5.4 GB';
      if (note) note.textContent = '当前总占用 22.1 / 24.0 GB · L1 热升级保活 & L2 断点续跑已就绪';
      decompressBtn.textContent = '一键安全减压';
    }
  });

  render();
}

/* =========================================================
   4. 6-TIER HARDWARE BENCHMARKS TABLE
   ========================================================= */
interface HardwareRow {
  hardware: string;
  vendor: 'mac' | 'nvidia';
  model: string;
  toks: number;
  simplex: number;
  tier: string;
}

const HARDWARE_DATA: HardwareRow[] = [
  { hardware: 'Mac 16 GB', vendor: 'mac', model: 'Spark-X2.6-4B Q4_K_M', toks: 41, simplex: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { hardware: 'Mac 24 GB', vendor: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', toks: 29.9, simplex: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { hardware: 'Mac 32 GB', vendor: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', toks: 30, simplex: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { hardware: 'NVIDIA 8 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', toks: 50, simplex: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { hardware: 'NVIDIA 12 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', toks: 68, simplex: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { hardware: 'NVIDIA 24 GB + 64 GB', vendor: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', toks: 128.5, simplex: 58.8, tier: '≈ Claude Opus 4.6' },
];

function initBenchmarks(): void {
  const tbody = document.getElementById('benchmarkTableBody');
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.category-tab[data-filter]'));
  if (!tbody) return;

  function renderRows(filter: string): void {
    const rows = filter === 'all' ? HARDWARE_DATA : HARDWARE_DATA.filter((r) => r.vendor === filter);
    tbody!.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, Math.round((r.toks / 130) * 100));
        return `
          <tr>
            <td>
              <span class="hw-name">${r.hardware}</span>
              <span class="hw-platform-tag">${r.vendor === 'mac' ? 'Apple Silicon' : 'CUDA'}</span>
            </td>
            <td><span class="model-code">${r.model}</span></td>
            <td class="tok-cell">
              <div class="tok-num">${r.toks} tok/s</div>
              <div class="mini-bar"><div class="mini-bar-fill" style="width:${pct}%"></div></div>
            </td>
            <td><span class="score-pill">${r.simplex.toFixed(1)}</span></td>
            <td><span class="tier-badge">${r.tier}</span></td>
          </tr>
        `;
      })
      .join('');
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
      });
      renderRows(tab.dataset.filter || 'all');
    });
  });

  renderRows('all');
}

/* =========================================================
   5. INSTALL COMMANDS + ED25519 DRY-RUN + SHA-256 HASH-LOCK
   ========================================================= */
const PLATFORM_COMMANDS: Record<string, { badge: string; cmd: string }> = {
  macos: {
    badge: 'macOS Apple Silicon (.dmg) · 免 sudo · 保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    badge: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，无需 WSL · 免 UAC',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    badge: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 + Ed25519',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    badge: 'Android (.apk) + iOS TestFlight · 端到端加密伴随客户端',
    cmd: '# 访问 https://lingerx.oldwinter.top 下载签名 Android .apk 或加入 iOS TestFlight',
  },
};

function initInstallAndHashLock(): void {
  const platTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.plat-tab[data-platform]'));
  const cmdText = document.getElementById('installCmdText');
  const platBadge = document.getElementById('platBadge');
  const copyBtn = document.getElementById('copyCmdBtn');
  const dryRunBtn = document.getElementById('runDryRunBtn');
  const dryRunTerm = document.getElementById('dryRunTerminal');

  let activePlat = 'macos';

  platTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activePlat = tab.dataset.platform || 'macos';
      platTabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
      });
      const info = PLATFORM_COMMANDS[activePlat];
      if (info && cmdText && platBadge) {
        cmdText.textContent = info.cmd;
        platBadge.textContent = info.badge;
      }
    });
  });

  copyBtn?.addEventListener('click', async () => {
    const text = cmdText?.textContent || '';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored in headless
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1800);
  });

  // Ed25519 Dry-Run Terminal Animation
  let dryRunTimer: number | null = null;
  dryRunBtn?.addEventListener('click', () => {
    if (!dryRunTerm) return;
    if (dryRunTimer) window.clearInterval(dryRunTimer);

    const lines = [
      '<div class="term-line"><span class="t-prompt">$</span> LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh</div>',
      '<div class="term-line t-muted">[1/5] Fetching release manifest from Cloudflare Worker Edge...</div>',
      '<div class="term-line t-ok">[2/5] Ed25519 pubkey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c</div>',
      '<div class="term-line t-ok">[3/5] Signature verified (Fail-Closed PASS · 0.9ms)</div>',
      '<div class="term-line t-ok">[4/5] Artifact SHA-256 checksum MATCH · ~/.lingerx preserved</div>',
      '<div class="term-line t-lime">[5/5] DRY-RUN COMPLETE: 0 files mutated · Ready for live install.</div>',
    ];

    dryRunTerm.innerHTML = '';
    let i = 0;
    const step = (): void => {
      if (i < lines.length) {
        dryRunTerm.innerHTML += lines[i];
        i++;
      } else if (dryRunTimer) {
        window.clearInterval(dryRunTimer);
        dryRunTimer = null;
      }
    };
    step();
    dryRunTimer = window.setInterval(step, prefersReduced ? 40 : 280);
  });

  // SHA-256 Payload Hash-Lock Card
  const card = document.getElementById('approvalCard');
  const badge = document.getElementById('approvalStateBadge');
  const payloadPre = document.getElementById('payloadJson');
  const liveHash = document.getElementById('liveHash');
  const feedback = document.getElementById('approvalFeedback');
  const approveBtn = document.getElementById('approvePayloadBtn');
  const tamperBtn = document.getElementById('tamperPayloadBtn');
  const resetBtn = document.getElementById('resetPayloadBtn');

  const ORIGINAL_PAYLOAD = `{
  "action": "git.push_release_notes",
  "repo": "oldwinter/linger",
  "tag": "v0.13.0",
  "redacted_secrets": 3,
  "airlock_ram_only": true
}`;

  const TAMPERED_PAYLOAD = `{
  "action": "git.push_release_notes",
  "repo": "oldwinter/linger",
  "tag": "v0.13.1",
  "redacted_secrets": 3,
  "airlock_ram_only": true
}`;

  const PINNED_HEX = '9f4c2a8e1b70d35a6e4c19f8b2d07a41e5c83b12f0a96d4e7c21b8a3f509d1e4';
  const TAMPERED_HEX = 'e103b7c4a92f68d051a7c3e94b81f20d6a54e9c71b30f8d24c6a91e307b5d82a';

  let isTampered = false;

  function setInitialState(): void {
    isTampered = false;
    card?.classList.remove('is-approved', 'is-tampered');
    if (badge) badge.textContent = '等待人工审批';
    if (payloadPre) payloadPre.textContent = ORIGINAL_PAYLOAD;
    if (liveHash) liveHash.textContent = PINNED_HEX;
    if (feedback) {
      feedback.textContent = '摘要完全一致（Match 256/256 bits）— 可安全批准放行，或点击右侧模拟 1-Byte 篡改攻击测试熔断。';
    }
  }

  approveBtn?.addEventListener('click', () => {
    if (isTampered) {
      if (feedback) {
        feedback.textContent = '拒绝放行！当前载荷哈希校验失败（Fail-Closed 熔断锁止中），请先点击「重置载荷」恢复原始摘要。';
      }
      return;
    }
    card?.classList.remove('is-tampered');
    card?.classList.add('is-approved');
    if (badge) badge.textContent = '已验签放行 ✓';
    if (feedback) {
      feedback.textContent = 'SHA-256 哈希锁比对 100% 通过！已放行外发动作，并在本地审计日志记录此次人工授权。';
    }
  });

  tamperBtn?.addEventListener('click', () => {
    isTampered = true;
    card?.classList.remove('is-approved');
    card?.classList.add('is-tampered');
    if (badge) badge.textContent = '1-BYTE 篡改 · 已熔断';
    if (payloadPre) payloadPre.textContent = TAMPERED_PAYLOAD;
    if (liveHash) liveHash.textContent = TAMPERED_HEX;
    if (feedback) {
      feedback.textContent = '熔断警报！检测到载荷第 86 字节 ("0" → "1") 篡改，SHA-256 雪崩失配，外发通道已强制阻断。';
    }
  });

  resetBtn?.addEventListener('click', setInitialState);

  // Quick search pill scroll helper
  const searchPill = document.getElementById('navSearchTrigger');
  searchPill?.addEventListener('click', () => {
    document.getElementById('polystrata')?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  });
}

/* =========================================================
   6. CLOSING BAND PARTICLE FIELD & GSAP SCROLL CHOREOGRAPHY
   ========================================================= */
function initParticles(): void {
  const canvas = document.getElementById('particleCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dots = Array.from({ length: 42 }, (_, i) => ({
    x: ((i * 53) % 100) / 100,
    y: ((i * 37) % 100) / 100,
    r: 1 + (i % 3) * 0.7,
    s: 0.00025 + (i % 4) * 0.00012,
  }));

  function render(): void {
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(300, Math.round(rect.height));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.clearRect(0, 0, w, h);
    dots.forEach((d) => {
      if (!prefersReduced) {
        d.y -= d.s;
        if (d.y < 0) d.y = 1;
      }
      ctx.beginPath();
      ctx.arc(d.x * w, d.y * h, d.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(118, 160, 255, 0.35)';
      ctx.fill();
    });
  }
  mountCanvasLoop(canvas, () => render());
}

function initScrollAnimations(): void {
  if (prefersReduced) return;

  // Gentle scroll choreography without trapping any section at opacity: 0
  gsap.utils.toArray<HTMLElement>('.reveal-up').forEach((el, idx) => {
    gsap.fromTo(
      el,
      { y: 20 },
      {
        y: 0,
        duration: 0.55,
        delay: (idx % 5) * 0.05,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });

  // Animate LoCoMo and Linger Benchmark bars on scroll
  gsap.utils.toArray<HTMLElement>('.bar-fill[data-width]').forEach((bar) => {
    const target = bar.dataset.width || '50';
    gsap.fromTo(
      bar,
      { width: '12%' },
      {
        width: `${target}%`,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: bar,
          start: 'top 92%',
          once: true,
        },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroCanvas();
  initPolyStrata();
  initAirlock();
  initBenchmarks();
  initInstallAndHashLock();
  initParticles();
  initScrollAnimations();
});

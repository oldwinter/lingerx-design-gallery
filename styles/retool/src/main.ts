import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   1. HERO IRIDESCENT GLASS & DASHBOARD TINT CANVAS (60fps)
   ========================================================= */
function initHeroCanvas(): void {
  const canvas = document.getElementById('hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let paused = prefersReducedMotion;
  let t = 0;
  let rafId = 0;
  let width = 0;
  let height = 0;

  const pauseBtn = document.getElementById('hero-pause-btn');
  if (pauseBtn && paused) {
    pauseBtn.classList.add('is-paused');
    pauseBtn.setAttribute('aria-pressed', 'true');
  }
  pauseBtn?.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.classList.toggle('is-paused', paused);
    pauseBtn.setAttribute('aria-pressed', String(paused));
    if (!paused) loop();
  });

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawFrame(t);
  };

  const slabs = [
    { x: 0.16, y: 0.32, w: 0.28, h: 0.44, hue: 'rgba(130, 58, 44, 0.34)', speed: 0.4 },
    { x: 0.72, y: 0.28, w: 0.3, h: 0.48, hue: 'rgba(34, 58, 102, 0.42)', speed: 0.55 },
    { x: 0.5, y: 0.68, w: 0.42, h: 0.36, hue: 'rgba(84, 52, 92, 0.32)', speed: 0.35 },
  ];

  const drawFrame = (time: number) => {
    // Warm charcoal base
    ctx.fillStyle = '#151515';
    ctx.fillRect(0, 0, width, height);

    // Subtle navy-to-brick ambient washes (Retool hero film tint)
    const g1 = ctx.createRadialGradient(
      width * (0.2 + Math.sin(time * 0.25) * 0.05),
      height * 0.26,
      20,
      width * 0.2,
      height * 0.3,
      width * 0.55
    );
    g1.addColorStop(0, 'rgba(142, 62, 46, 0.42)');
    g1.addColorStop(1, 'rgba(21, 21, 21, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, width, height);

    const g2 = ctx.createRadialGradient(
      width * (0.8 + Math.cos(time * 0.22) * 0.05),
      height * 0.42,
      20,
      width * 0.8,
      height * 0.42,
      width * 0.55
    );
    g2.addColorStop(0, 'rgba(36, 62, 108, 0.48)');
    g2.addColorStop(1, 'rgba(21, 21, 21, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, width, height);

    // Architectural hairline dashboard grid
    const gridGap = 48;
    ctx.strokeStyle = 'rgba(233, 235, 223, 0.055)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = (time * 12) % gridGap; x < width; x += gridGap) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = 0; y < height; y += gridGap) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    // Iridescent glass slabs drifting gently
    slabs.forEach((s, idx) => {
      const cx = width * s.x + Math.sin(time * s.speed + idx * 1.7) * 28;
      const cy = height * s.y + Math.cos(time * s.speed * 0.8 + idx) * 18;
      const sw = width * s.w;
      const sh = height * s.h;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.sin(time * 0.2 + idx) * 0.06);
      const grad = ctx.createLinearGradient(-sw / 2, -sh / 2, sw / 2, sh / 2);
      grad.addColorStop(0, s.hue);
      grad.addColorStop(0.5, 'rgba(216, 230, 243, 0.09)');
      grad.addColorStop(1, 'rgba(233, 235, 223, 0.03)');
      ctx.fillStyle = grad;
      ctx.strokeStyle = 'rgba(233, 235, 223, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-sw / 2, -sh / 2, sw, sh, 16);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Live token pulse trajectories across the hero stage
    for (let i = 0; i < 6; i++) {
      const yBase = height * (0.18 + i * 0.14);
      const progress = (time * (0.22 + i * 0.04) + i * 0.31) % 1;
      const px = progress * width;
      ctx.strokeStyle = 'rgba(233, 235, 223, 0.14)';
      ctx.beginPath();
      ctx.moveTo(Math.max(0, px - 120), yBase);
      ctx.lineTo(px, yBase);
      ctx.stroke();

      ctx.fillStyle = '#e9ebdf';
      ctx.beginPath();
      ctx.arc(px, yBase, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const loop = () => {
    if (paused) return;
    t += 0.016;
    drawFrame(t);
    rafId = requestAnimationFrame(loop);
  };

  window.addEventListener('resize', resize);
  resize();
  if (!paused) loop();
  window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
}

/* =========================================================
   2. HERO BONE PROMPT BOX INTERACTIVITY
   ========================================================= */
interface PromptPreset {
  mode: string;
  text: string;
  target: string;
}

const PROMPT_PRESETS: PromptPreset[] = [
  {
    mode: 'PolyStrata 125B',
    text: '在 RTX 3060 12 GB + 64 GB RAM 上以 PolyStrata 启动 Qwen3.8-Flash-Next 125B，开启 BasinKV 与零云端 Token 费路由。',
    target: '#polystrata',
  },
  {
    mode: 'Air-Gap 0 B',
    text: '立即启用 Privacy Airlock 四进程纯本地硬锁（0 B 出站），拦截内网 IP 10.24.8.19 与 sk-live 生产密钥。',
    target: '#airlock',
  },
  {
    mode: 'Memory Wiki 95%',
    text: '扫描昨夜邮件与会议纪要并写入本机 Markdown Memory Wiki，同步给 Claude Code、Codex 与 Antigravity。',
    target: '#benchmarks',
  },
  {
    mode: 'Ed25519 Dry-Run',
    text: '以 LINGERX_DRY_RUN=1 校验 Ed25519 公钥指纹 a567f3d3...1f2c，并审阅 SHA-256 载荷哈希锁审批卡。',
    target: '#install',
  },
];

function initHeroPrompt(): void {
  const input = document.getElementById('hero-prompt-input') as HTMLTextAreaElement | null;
  const badge = document.getElementById('prompt-mode-badge');
  const sendBtn = document.getElementById('hero-send-btn');
  const chips = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-prompt-idx]'));
  let activeIdx = 0;

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const idx = Number(chip.dataset.promptIdx || 0);
      activeIdx = idx;
      const preset = PROMPT_PRESETS[idx];
      chips.forEach((c) => c.classList.toggle('is-active', c === chip));
      if (input && preset) input.value = preset.text;
      if (badge && preset) badge.textContent = preset.mode;
    });
  });

  sendBtn?.addEventListener('click', () => {
    const preset = PROMPT_PRESETS[activeIdx] || PROMPT_PRESETS[0];
    const targetEl = document.querySelector(preset.target);
    targetEl?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
  });
}

/* =========================================================
   3. POLYSTRATA + BASINKV LIVE ROUTER CANVAS & 4 TIERS
   ========================================================= */
interface PolyTier {
  id: string;
  wash: string;
  modelBadge: string;
  hwTitle: string;
  tps: number;
  tpsDflash: number;
  hotLabel: string;
  warmLabel: string;
  ctxLabel: string;
  hotRatio: number;
  warmRatio: number;
  coldRatio: number;
  kvSparsity: number;
}

const POLY_TIERS: Record<string, PolyTier> = {
  '8gb': {
    id: '8gb',
    wash: 'peach',
    modelBadge: 'QWEN4-35B-A3B · BASINKV 128K',
    hwTitle: '消费级 8 GB 显存 + BasinKV 稀疏卸载',
    tps: 88.4,
    tpsDflash: 88.4,
    hotLabel: '62% · 8 GB VRAM',
    warmLabel: '30% · 系统 RAM',
    ctxLabel: '128K 稀疏',
    hotRatio: 0.62,
    warmRatio: 0.3,
    coldRatio: 0.08,
    kvSparsity: 0.24,
  },
  '12gb': {
    id: '12gb',
    wash: 'sky',
    modelBadge: 'QWEN3.8-FLASH-NEXT · 125B MOE',
    hwTitle: 'RTX 3060 12 GB + 64 GB RAM',
    tps: 45.5,
    tpsDflash: 45.5,
    hotLabel: '28% · 12 GB VRAM',
    warmLabel: '54% · 64 GB RAM',
    ctxLabel: '128K 稀疏',
    hotRatio: 0.28,
    warmRatio: 0.54,
    coldRatio: 0.18,
    kvSparsity: 0.31,
  },
  '24gb': {
    id: '24gb',
    wash: 'mint',
    modelBadge: 'RTX 4090 D 24 GB · BASINKV 256K + DFLASH2',
    hwTitle: 'NVIDIA RTX 4090 D 24 GB + 64 GB RAM',
    tps: 191.0,
    tpsDflash: 399.0,
    hotLabel: '74% · 24 GB VRAM',
    warmLabel: '22% · 64 GB RAM',
    ctxLabel: '256K 稀疏',
    hotRatio: 0.74,
    warmRatio: 0.22,
    coldRatio: 0.04,
    kvSparsity: 0.18,
  },
  m5: {
    id: 'm5',
    wash: 'lilac',
    modelBadge: 'APPLE M5 ULTRA · UNIFIED MEMORY 256K',
    hwTitle: 'Apple M5 Ultra 统一内存架构',
    tps: 105.0,
    tpsDflash: 105.0,
    hotLabel: '88% · 统一内存直连',
    warmLabel: '12% · 共享缓存池',
    ctxLabel: '256K 稳态',
    hotRatio: 0.88,
    warmRatio: 0.12,
    coldRatio: 0.0,
    kvSparsity: 0.21,
  },
};

function initPolyStrata(): void {
  const canvas = document.getElementById('poly-canvas') as HTMLCanvasElement | null;
  const frame = document.getElementById('poly-media-frame');
  const modelBadge = document.getElementById('poly-model-badge');
  const hwTitle = document.getElementById('poly-hw-title');
  const tpsEl = document.getElementById('poly-tps-num');
  const hotEl = document.getElementById('poly-hot-val');
  const warmEl = document.getElementById('poly-warm-val');
  const ctxEl = document.getElementById('poly-ctx-val');
  const dflashToggle = document.getElementById('dflash-toggle') as HTMLInputElement | null;
  const tierButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]'));

  let currentTier = POLY_TIERS['12gb'];
  const animState = { tps: currentTier.tps };

  const applyTier = (tierKey: string) => {
    const next = POLY_TIERS[tierKey] || POLY_TIERS['12gb'];
    currentTier = next;
    tierButtons.forEach((btn) => {
      const active = btn.dataset.polyTier === tierKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (frame) frame.dataset.wash = next.wash;
    if (modelBadge) modelBadge.textContent = next.modelBadge;
    if (hwTitle) hwTitle.textContent = next.hwTitle;
    if (hotEl) hotEl.textContent = next.hotLabel;
    if (warmEl) warmEl.textContent = next.warmLabel;
    if (ctxEl) ctxEl.textContent = next.ctxLabel;

    const targetTps = dflashToggle?.checked ? next.tpsDflash : next.tps;
    if (prefersReducedMotion) {
      animState.tps = targetTps;
      if (tpsEl) tpsEl.textContent = targetTps.toFixed(1).replace(/\.0$/, '');
    } else {
      gsap.to(animState, {
        tps: targetTps,
        duration: 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          if (tpsEl) {
            tpsEl.textContent =
              animState.tps >= 100 ? Math.round(animState.tps).toString() : animState.tps.toFixed(1);
          }
        },
      });
    }
  };

  tierButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyTier(btn.dataset.polyTier || '12gb'));
  });
  dflashToggle?.addEventListener('change', () => applyTier(currentTier.id));

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let tick = 0;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const draw = () => {
    ctx.fillStyle = '#151515';
    ctx.fillRect(0, 0, w, h);

    // Subtle hairline grid
    ctx.strokeStyle = 'rgba(233, 235, 223, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Top half: 3-tier PolyStrata Hot / Warm / Cold MoE Expert Matrix
    const lanes = [
      { label: 'HOT · GPU VRAM', ratio: currentTier.hotRatio, color: '#e9ebdf', y: 42 },
      { label: 'WARM · SYSTEM RAM', ratio: currentTier.warmRatio, color: '#a8c3df', y: 98 },
      { label: 'COLD · NVME ZERO-BLOCK', ratio: currentTier.coldRatio, color: '#8b867f', y: 154 },
    ];

    const startX = Math.min(182, Math.max(150, w * 0.28));
    const cellCount = 16;
    const availW = Math.max(120, w - startX - 20);
    const cellW = availW / cellCount - 4;

    ctx.font = '10.5px "Space Grotesk", monospace';
    lanes.forEach((lane, li) => {
      ctx.fillStyle = '#b6b8af';
      ctx.fillText(lane.label, 14, lane.y + 15);

      const activeSlots = Math.max(lane.ratio > 0 ? 1 : 0, Math.round(lane.ratio * cellCount));
      for (let i = 0; i < cellCount; i++) {
        const cx = startX + i * (cellW + 4);
        const pulse = Math.sin(tick * 0.08 + i * 0.6 + li * 1.4) * 0.5 + 0.5;
        const isLoaded = i < activeSlots;
        ctx.fillStyle = isLoaded ? lane.color : 'rgba(233, 235, 223, 0.08)';
        ctx.globalAlpha = isLoaded ? 0.5 + pulse * 0.5 : 1;
        ctx.fillRect(cx, lane.y, Math.max(4, cellW), 22);
      }
      ctx.globalAlpha = 1;
    });

    // Bottom half: BasinKV Sparse Context Curve vs Dense Baseline
    const graphTop = 200;
    const graphH = h - graphTop - 22;
    ctx.strokeStyle = 'rgba(233, 235, 223, 0.16)';
    ctx.beginPath();
    ctx.moveTo(16, graphTop + graphH);
    ctx.lineTo(w - 16, graphTop + graphH);
    ctx.stroke();

    ctx.fillStyle = '#b6b8af';
    ctx.fillText('BASINKV SPARSE KV FOOTPRINT (128K–256K) VS DENSE BASELINE', 16, graphTop - 6);

    // Dense linear baseline (dashed)
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(233, 235, 223, 0.28)';
    ctx.beginPath();
    ctx.moveTo(16, graphTop + graphH - 4);
    ctx.lineTo(w - 16, graphTop + 8);
    ctx.stroke();
    ctx.restore();

    // BasinKV sparse bounded curve
    ctx.strokeStyle = '#e9ebdf';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const steps = 40;
    for (let s = 0; s <= steps; s++) {
      const p = s / steps;
      const x = 16 + p * (w - 32);
      const bounded = 1 - Math.exp(-p * 3.5);
      const wave = Math.sin(p * 10 - tick * 0.07) * 2.5;
      const y = graphTop + graphH - bounded * graphH * (currentTier.kvSparsity + 0.26) + wave;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.lineWidth = 1;

    if (!prefersReducedMotion) {
      tick += 1;
      requestAnimationFrame(draw);
    }
  };

  window.addEventListener('resize', resize);
  resize();
  draw();
}

/* =========================================================
   4. PRIVACY AIRLOCK 3 SCENARIOS + AIR-GAP 0 B HARD LOCK
   ========================================================= */
interface AirlockScenario {
  rawHtml: string;
  wireHtml: string;
  restoredHtml: string;
  bytes: string;
}

const AIRLOCK_SCENARIOS: Record<string, AirlockScenario> = {
  apikey: {
    rawHtml: `curl -H "Authorization: Bearer <span class="hl-secret">sk-live-94f8a2c7e1b09d44</span>" \\\n  https://api.payments.internal/v2/ledger`,
    wireHtml: `curl -H "Authorization: Bearer <span class="hl-token">{{SECRET_KEY_01}}</span>" \\\n  https://api.payments.internal/v2/ledger`,
    restoredHtml: `# SSE 流式输出已在易失 RAM 原位还原\nheaders = {"Authorization": "Bearer <span class="hl-restored">sk-live-94f8a2c7e1b09d44</span>"}`,
    bytes: '412 B (REDACTED)',
  },
  ip: {
    rawHtml: `ssh deploy@<span class="hl-secret">10.24.8.19</span> -p 2222 \\\n  "pg_dump -h <span class="hl-secret">10.24.8.19</span> prod_core > snapshot.sql"`,
    wireHtml: `ssh deploy@<span class="hl-token">{{INTRANET_HOST_01}}</span> -p 2222 \\\n  "pg_dump -h <span class="hl-token">{{INTRANET_HOST_01}}</span> prod_core > snapshot.sql"`,
    restoredHtml: `# 内网拓扑零泄露 · 本机执行脚本已自动回填\nTARGET_HOST="<span class="hl-restored">10.24.8.19</span>" # 仅驻留本机内存`,
    bytes: '368 B (REDACTED)',
  },
  codename: {
    rawHtml: `整理 <span class="hl-secret">Project-Obsidian-Q4</span> 芯片流片排期与 <span class="hl-secret">CN-FAB-07</span> 良率风险清单`,
    wireHtml: `整理 <span class="hl-token">{{PROJECT_ALPHA}}</span> 芯片流片排期与 <span class="hl-token">{{SITE_CODE_02}}</span> 良率风险清单`,
    restoredHtml: `# Memory Wiki 同步写入本机纯文本\n- <span class="hl-restored">Project-Obsidian-Q4</span>（<span class="hl-restored">CN-FAB-07</span>）：良率跟踪规则已注册`,
    bytes: '296 B (REDACTED)',
  },
};

function initAirlock(): void {
  const rawEl = document.getElementById('airlock-raw');
  const wireEl = document.getElementById('airlock-wire');
  const restoredEl = document.getElementById('airlock-restored');
  const airgapToggle = document.getElementById('airgap-toggle') as HTMLInputElement | null;
  const airgapCard = document.getElementById('airgap-card');
  const statusBadge = document.getElementById('airgap-status-badge');
  const egressBytes = document.getElementById('airgap-egress-bytes');
  const midStage = document.getElementById('airlock-mid-stage');
  const midStep = document.getElementById('airlock-mid-step');
  const midBadge = document.getElementById('airlock-mid-badge');
  const midTitle = document.getElementById('airlock-mid-title');
  const midFoot = document.getElementById('airlock-mid-foot');
  const auditCloud = document.getElementById('audit-cloud-val');
  const replayBtn = document.getElementById('airlock-replay-btn');
  const sceneBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-airlock-scene]'));

  let activeScene = 'apikey';

  const render = (animate = false) => {
    const sc = AIRLOCK_SCENARIOS[activeScene] || AIRLOCK_SCENARIOS.apikey;
    const locked = Boolean(airgapToggle?.checked);

    sceneBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.airlockScene === activeScene));
    if (rawEl) rawEl.innerHTML = sc.rawHtml;

    airgapCard?.classList.toggle('is-locked', locked);
    midStage?.classList.toggle('is-airgap', locked);

    if (locked) {
      if (statusBadge) statusBadge.textContent = 'AIR-GAP 0 B LOCKED';
      if (egressBytes) egressBytes.textContent = 'EGRESS: 0 B (HARD BLOCK)';
      if (midStep) midStep.textContent = '02 · AIR-GAP 0 B HARD LOCK';
      if (midBadge) midBadge.textContent = '公网已硬阻断';
      if (midTitle) midTitle.textContent = '四进程纯本地推理通道';
      if (wireEl) {
        wireEl.innerHTML = `<span class="hl-secret">[BLOCKED]</span> ALL EXTERNAL SOCKETS SEVERED\nEGRESS BYTES  : 0 B\nACTIVE ROUTER : PolyStrata Local (127.0.0.1)\nPROCESSES     : UI / Daemon / Airlock / Local-LLM`;
      }
      if (midFoot) midFoot.textContent = '任何公网出站请求在系统边界直接熔断归零';
      if (auditCloud) auditCloud.textContent = '0 B · AIR-GAP 硬阻断';
    } else {
      if (statusBadge) statusBadge.textContent = 'CLOUD SANITIZED';
      if (egressBytes) egressBytes.textContent = `EGRESS: ${sc.bytes}`;
      if (midStep) midStep.textContent = '02 · OUTBOUND WIRE PAYLOAD';
      if (midBadge) midBadge.textContent = '已替换为占位符';
      if (midTitle) midTitle.textContent = '出站脱敏载荷';
      if (wireEl) wireEl.innerHTML = sc.wireHtml;
      if (midFoot) midFoot.textContent = '云端仅见不可逆占位符，零明文泄露';
      if (auditCloud) auditCloud.textContent = sc.bytes;
    }

    if (restoredEl) restoredEl.innerHTML = sc.restoredHtml;

    if (animate && !prefersReducedMotion) {
      gsap.fromTo(
        '.airlock-stage',
        { y: 6, opacity: 0.65 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.08, ease: 'power2.out' }
      );
    }
  };

  sceneBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeScene = btn.dataset.airlockScene || 'apikey';
      render(true);
    });
  });
  airgapToggle?.addEventListener('change', () => render(true));
  replayBtn?.addEventListener('click', () => render(true));
  render(false);
}

/* =========================================================
   5. 24 GB 4-TIER MEMORY RELIEF INTERACTION
   ========================================================= */
function initMemoryRelief(): void {
  const btn = document.getElementById('mem-relief-btn');
  const cacheSeg = document.getElementById('mem-seg-cache');
  const statusText = document.getElementById('mem-status-text');
  let relieved = false;

  btn?.addEventListener('click', () => {
    relieved = !relieved;
    if (relieved) {
      if (cacheSeg) {
        cacheSeg.style.width = '4%';
        cacheSeg.textContent = '0.8 GB';
      }
      if (statusText) {
        statusText.textContent = '已安全回收 3.5 GB 闲置缓存 · 当前 15.1 / 24.0 GB · 4 个活跃 Agent 全程保活零中断';
      }
      btn.textContent = '恢复高负载状态';
    } else {
      if (cacheSeg) {
        cacheSeg.style.width = '18%';
        cacheSeg.textContent = '可回收缓存 4.3 GB';
      }
      if (statusText) {
        statusText.textContent = '当前已用 18.6 / 24.0 GB · 检测到 4.3 GB 闲置浏览器与冷索引缓存可安全释放';
      }
      btn.textContent = '一键安全减压（不杀活跃 Agent）';
    }
  });
}

/* =========================================================
   6. HARDWARE BENCHMARKS + LOCOMO 95% + LINGER BENCHMARK
   ========================================================= */
interface HardwareRow {
  platform: 'mac' | 'nvidia';
  hw: string;
  model: string;
  tps: number;
  simplex: number;
  tier: string;
}

const HARDWARE_ROWS: HardwareRow[] = [
  { platform: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: 41.0, simplex: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { platform: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, simplex: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30.0, simplex: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50.0, simplex: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68.0, simplex: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, simplex: 58.8, tier: '≈ Claude Opus 4.6' },
];

const LOCOMO_SCORES = [
  { name: 'LingerX Memory Wiki', score: 95.0, top: true },
  { name: 'Zep', score: 94.7, top: false },
  { name: 'Mem0', score: 92.5, top: false },
  { name: 'Hindsight', score: 92.0, top: false },
  { name: 'GPT-4o-mini', score: 72.9, top: false },
  { name: 'OpenAI Memory', score: 52.9, top: false },
];

const LINGER_BENCH = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', score: 55.6, label: '55.6% (20/36)', top: true },
  { name: 'GPT-5.6-Sol', score: 41.7, label: '41.7%', top: false },
  { name: 'GPT-5.6-Luna', score: 22.2, label: '22.2%', top: false },
];

function initBenchmarks(): void {
  const tbody = document.getElementById('bench-table-body');
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]'));

  const renderTable = (filter: string) => {
    if (!tbody) return;
    const rows =
      filter === 'all' ? HARDWARE_ROWS : HARDWARE_ROWS.filter((r) => r.platform === filter);
    tbody.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, Math.round((r.tps / 130) * 100));
        return `<tr>
          <td class="hw-name">${r.hw}</td>
          <td><code>${r.model}</code></td>
          <td>
            <div class="tps-cell-wrap">
              <div class="tps-bar-bg"><div class="tps-bar-fill" style="width:${pct}%"></div></div>
              <span class="tps-num">${r.tps} tok/s</span>
            </div>
          </td>
          <td><strong>${r.simplex.toFixed(1)}</strong></td>
          <td><span class="tier-pill">${r.tier}</span></td>
        </tr>`;
      })
      .join('');
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.hwFilter || 'all';
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      renderTable(f);
    });
  });

  renderTable('all');

  const locomoEl = document.getElementById('locomo-bars');
  if (locomoEl) {
    locomoEl.innerHTML = LOCOMO_SCORES.map(
      (item) => `<div class="bar-item ${item.top ? 'is-top' : ''}">
        <div class="bar-item-head">
          <span class="bar-item-name">${item.name}</span>
          <span class="bar-item-score">${item.score.toFixed(1)}%</span>
        </div>
        <div class="bar-track"><div class="bar-fill" style="width:${item.score}%"></div></div>
      </div>`
    ).join('');
  }

  const lingerEl = document.getElementById('linger-bench-bars');
  if (lingerEl) {
    lingerEl.innerHTML = LINGER_BENCH.map(
      (item) => `<div class="bar-item ${item.top ? 'is-top' : ''}">
        <div class="bar-item-head">
          <span class="bar-item-name">${item.name}</span>
          <span class="bar-item-score">${item.label}</span>
        </div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.round((item.score / 65) * 100)}%"></div></div>
      </div>`
    ).join('');
  }
}

/* =========================================================
   7. INSTALL COMMANDER + ED25519 DRY-RUN + SHA-256 LOCK
   ========================================================= */
const PLATFORM_COMMANDS: Record<string, { meta: string; cmd: string; dryrun: string[] }> = {
  macos: {
    meta: 'macOS Apple Silicon (.dmg) · 免 sudo · 保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dryrun: [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[edge]  Cloudflare Worker Ed25519 Fail-Closed gate connected',
      '[key]   pinned: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[sig]   lingerx-v0.13.0-darwin-arm64.dmg.sig -> VERIFIED (Ed25519 OK)',
      '[sha]   SHA-256 checksum MATCHED · ~/.lingerx preserved · no sudo required',
      '[ready] dry-run complete (0 side effects)',
    ],
  },
  windows: {
    meta: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash · 免 WSL / 免 UAC',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    dryrun: [
      'PS> $env:LINGERX_DRY_RUN="1"; irm https://lingerx.oldwinter.top/install.ps1 | iex',
      '[edge]  Cloudflare Worker Ed25519 Fail-Closed gate connected',
      '[key]   pinned: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[sig]   lingerx-v0.13.0-win64-setup.exe.sig -> VERIFIED (Ed25519 OK)',
      '[env]   bundled PowerShell + Git Bash verified · WSL not required · UAC bypass-free',
      '[ready] dry-run complete (0 side effects)',
    ],
  },
  linux: {
    meta: 'Linux x64 (.tar.gz / Docker Compose) · 免 root · 强制 SHA-256 校验',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dryrun: [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[edge]  Cloudflare Worker Ed25519 Fail-Closed gate connected',
      '[key]   pinned: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[sig]   lingerx-v0.13.0-linux-x86_64.tar.gz.sig -> VERIFIED (Ed25519 OK)',
      '[sha]   SHA-256 digest MATCHED · systemd user daemon ready',
      '[ready] dry-run complete (0 side effects)',
    ],
  },
  mobile: {
    meta: 'Android (.apk) + iOS TestFlight · 局域网端到端加密配对本机 LingerX',
    cmd: 'https://lingerx.oldwinter.top/mobile  # Android APK & iOS TestFlight',
    dryrun: [
      '$ lingerx mobile verify --version v0.13.0',
      '[edge]  Cloudflare Worker Ed25519 Fail-Closed gate connected',
      '[key]   pinned: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[sig]   lingerx-v0.13.0-android.apk.sig -> VERIFIED (Ed25519 OK)',
      '[pair]  LAN mTLS pairing ready · 0 cloud relay required',
      '[ready] mobile companion integrity verified',
    ],
  },
};

function initInstallAndShaLock(): void {
  const platBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-platform]'));
  const metaEl = document.getElementById('platform-artifact-meta');
  const cmdEl = document.getElementById('install-cmd-text');
  const copyBtn = document.getElementById('copy-cmd-btn');
  const dryBtn = document.getElementById('run-dryrun-btn');
  const dryOut = document.getElementById('dryrun-output');

  let activePlat = 'macos';
  let timerIds: number[] = [];

  const selectPlatform = (key: string) => {
    activePlat = key;
    const cfg = PLATFORM_COMMANDS[key] || PLATFORM_COMMANDS.macos;
    platBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.platform === key));
    if (metaEl) metaEl.textContent = cfg.meta;
    if (cmdEl) cmdEl.textContent = cfg.cmd;
    if (dryOut) dryOut.textContent = cfg.dryrun.join('\n');
  };

  platBtns.forEach((b) => {
    b.addEventListener('click', () => selectPlatform(b.dataset.platform || 'macos'));
  });

  copyBtn?.addEventListener('click', async () => {
    const cfg = PLATFORM_COMMANDS[activePlat];
    try {
      await navigator.clipboard.writeText(cfg.cmd);
    } catch {
      // Clipboard fallback ignored in headless context
    }
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1600);
  });

  dryBtn?.addEventListener('click', () => {
    timerIds.forEach((id) => clearTimeout(id));
    timerIds = [];
    const lines = PLATFORM_COMMANDS[activePlat].dryrun;
    if (!dryOut) return;
    if (prefersReducedMotion) {
      dryOut.textContent = lines.join('\n');
      return;
    }
    dryOut.textContent = '';
    lines.forEach((line, idx) => {
      const id = window.setTimeout(() => {
        dryOut.textContent += (idx === 0 ? '' : '\n') + line;
      }, idx * 210);
      timerIds.push(id);
    });
  });

  // SHA-256 Payload Hash-Lock Approval Card
  const card = document.getElementById('sha-approval-card');
  const statusPill = document.getElementById('sha-status-pill');
  const payloadEl = document.getElementById('sha-payload-text');
  const currentHashEl = document.getElementById('sha-current');
  const logEl = document.getElementById('sha-log');
  const approveBtn = document.getElementById('sha-approve-btn');
  const tamperBtn = document.getElementById('sha-tamper-btn');
  const resetBtn = document.getElementById('sha-reset-btn');

  const CLEAN_PAYLOAD =
    '{"to":"ops-release@corp.internal","action":"publish_report","redacted":true,"egress_bytes":0,"version":"v0.13.0"}';
  const TAMPERED_PAYLOAD =
    '{"to":"ops-release@corp.external","action":"publish_report","redacted":true,"egress_bytes":0,"version":"v0.13.0"}';
  const CLEAN_HASH = '9f4c2b8e110a7d6c53ef201b8942a1d7c0b4e38f62a9d1c584e0f2a713b6c904';
  const TAMPERED_HASH = 'e18d704a93fb22c4a017b5e63d901f8452c7ab39e14f60d82c5b19a473e08f12';

  let tampered = false;

  const setReset = () => {
    tampered = false;
    card?.classList.remove('is-approved', 'is-tripped');
    if (statusPill) statusPill.textContent = 'WAITING APPROVAL';
    if (payloadEl) payloadEl.textContent = CLEAN_PAYLOAD;
    if (currentHashEl) currentHashEl.textContent = CLEAN_HASH;
    if (logEl) logEl.textContent = '状态：等待人工确认 · 1-bit 偏差即触发 Fail-Closed 熔断';
  };

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      card?.classList.remove('is-approved');
      card?.classList.add('is-tripped');
      if (statusPill) statusPill.textContent = 'FAIL-CLOSED TRIPPED';
      if (logEl) logEl.textContent = '熔断拦截：实时 SHA-256 与审批锁定摘要不匹配，禁止放行！';
      return;
    }
    card?.classList.remove('is-tripped');
    card?.classList.add('is-approved');
    if (statusPill) statusPill.textContent = 'APPROVED & DISPATCHED';
    if (logEl) logEl.textContent = '校验通过：SHA-256 哈希锁精确一致，已附带本机签名安全放行。';
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    card?.classList.remove('is-approved');
    card?.classList.add('is-tripped');
    if (statusPill) statusPill.textContent = '1-BYTE TAMPER TRIPPED';
    if (payloadEl) payloadEl.textContent = TAMPERED_PAYLOAD;
    if (currentHashEl) currentHashEl.textContent = TAMPERED_HASH;
    if (logEl) {
      logEl.textContent = '熔断触发：检测到 internal -> external 字节篡改，SHA-256 雪崩变更，外发已永久阻断。';
    }
  });

  resetBtn?.addEventListener('click', setReset);
}

/* =========================================================
   8. GSAP SCROLL CHOREOGRAPHY (NEVER HIDES HERO OR SECTIONS)
   ========================================================= */
function initScrollAnimations(): void {
  if (prefersReducedMotion) return;

  gsap.from('.kpi-cell', {
    y: 18,
    duration: 0.55,
    stagger: 0.08,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.kpi-cross-grid',
      start: 'top 90%',
      once: true,
    },
  });

  gsap.from('.feature-col', {
    y: 22,
    duration: 0.6,
    stagger: 0.1,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.feature-columns',
      start: 'top 86%',
      once: true,
    },
  });

  gsap.from('.inset-panel', {
    y: 24,
    duration: 0.65,
    stagger: 0.12,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.score-panels-grid',
      start: 'top 88%',
      once: true,
    },
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroCanvas();
  initHeroPrompt();
  initPolyStrata();
  initAirlock();
  initMemoryRelief();
  initBenchmarks();
  initInstallAndShaLock();
  initScrollAnimations();
});

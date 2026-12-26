import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. Hero 60fps Fintech Orbital Glow Canvas (on pure #000000 mockup stage)
   ========================================================================== */
function initHeroCanvas(): void {
  const canvas = document.getElementById('rev-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(280, rect.width);
    h = Math.max(320, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let t = 0;
  const draw = () => {
    t += 0.014;
    ctx.clearRect(0, 0, w, h);

    // Subtle atmospheric device glows using Revolut accent palette strictly inside mockup
    const g1 = ctx.createRadialGradient(w * 0.25 + Math.cos(t) * 24, h * 0.22, 8, w * 0.25, h * 0.22, w * 0.65);
    g1.addColorStop(0, 'rgba(73, 79, 223, 0.34)');
    g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(w * 0.8 + Math.sin(t * 0.8) * 20, h * 0.78, 8, w * 0.8, h * 0.78, w * 0.55);
    g2.addColorStop(0, 'rgba(0, 168, 126, 0.24)');
    g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    // Precision fintech telemetry arcs
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      const r = 70 + i * 48;
      ctx.strokeStyle = i === 1 ? 'rgba(73, 79, 223, 0.28)' : 'rgba(255, 255, 255, 0.06)';
      ctx.beginPath();
      ctx.arc(w * 0.52, h * 0.45, r, t * (0.4 + i * 0.12), t * (0.4 + i * 0.12) + Math.PI * 1.15);
      ctx.stroke();
    }

    if (!reducedMotion) {
      requestAnimationFrame(draw);
    }
  };
  draw();
}

/* ==========================================================================
   2. PolyStrata 4-Up Plan Cards + Spectrum Canvas (#polystrata)
   ========================================================================== */
interface RevTier {
  id: string;
  title: string;
  tps: number;
  tpsText: string;
  dflashTps?: number;
  dflashText?: string;
  hot: number;
  warm: number;
  cold: number;
  ctx: string;
  equiv: string;
  basinFloor: number;
}

const REV_TIERS: Record<string, RevTier> = {
  '8gb': {
    id: '8gb',
    title: '消费级 8 GB 显存 · Qwen4-35B-A3B @ 128K',
    tps: 88,
    tpsText: '82–94',
    hot: 44,
    warm: 40,
    cold: 16,
    ctx: '128K BasinKV',
    equiv: '8 GB 零爆显存',
    basinFloor: 0.22,
  },
  '12gb': {
    id: '12gb',
    title: 'RTX 3060 12 GB + 64 GB RAM · Qwen3.8-Flash-Next 125B',
    tps: 45.5,
    tpsText: '45.5',
    hot: 38,
    warm: 46,
    cold: 16,
    ctx: '128K BasinKV',
    equiv: 'Claude 级 125B',
    basinFloor: 0.26,
  },
  '24gb': {
    id: '24gb',
    title: 'RTX 4090 D 24 GB · Qwen4-35B-A3B @ 256K',
    tps: 168,
    tpsText: '131–191',
    dflashTps: 399,
    dflashText: '399',
    hot: 76,
    warm: 20,
    cold: 4,
    ctx: '256K 超长窗口',
    equiv: 'DFlash2 399 峰值',
    basinFloor: 0.18,
  },
  m5: {
    id: 'm5',
    title: 'Apple M5 Ultra 统一内存 · 256K 静音旗舰',
    tps: 105,
    tpsText: '105',
    hot: 82,
    warm: 15,
    cold: 3,
    ctx: '256K 稳定长窗',
    equiv: '统一内存零拷贝',
    basinFloor: 0.16,
  },
};

function initPolyStrata(): void {
  const planBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('#polystrata .plan-card'));
  const titleEl = document.getElementById('rev-poly-title');
  const tpsEl = document.getElementById('rev-poly-tps');
  const dflashBtn = document.getElementById('rev-dflash-btn') as HTMLButtonElement | null;
  const hotPct = document.getElementById('rev-hot-pct');
  const warmPct = document.getElementById('rev-warm-pct');
  const coldPct = document.getElementById('rev-cold-pct');
  const hotBar = document.getElementById('rev-hot-bar');
  const warmBar = document.getElementById('rev-warm-bar');
  const coldBar = document.getElementById('rev-cold-bar');
  const ctxVal = document.getElementById('rev-ctx-val');
  const equivVal = document.getElementById('rev-equiv-val');
  const canvas = document.getElementById('rev-poly-canvas') as HTMLCanvasElement | null;

  let activeTier = REV_TIERS['12gb'];
  let dflashOn = false;

  const updateTier = (key: string) => {
    const tier = REV_TIERS[key] || REV_TIERS['12gb'];
    activeTier = tier;

    planBtns.forEach((b) => {
      const isAct = b.dataset.tier === tier.id;
      b.classList.toggle('is-active', isAct);
      b.setAttribute('aria-selected', String(isAct));
    });

    const hasDflash = Boolean(tier.dflashTps);
    if (dflashBtn) {
      dflashBtn.disabled = !hasDflash;
      if (!hasDflash) {
        dflashOn = false;
        dflashBtn.setAttribute('aria-pressed', 'false');
        dflashBtn.textContent = 'DFlash2 投机解码（4090 D 专属）';
      } else {
        dflashBtn.setAttribute('aria-pressed', String(dflashOn));
        dflashBtn.textContent = dflashOn ? 'DFlash2 已激活 · 399 tok/s 峰值' : '开启 DFlash2 投机解码 (399 tok/s)';
      }
    }

    const useDflash = hasDflash && dflashOn;
    if (titleEl) {
      titleEl.textContent = useDflash
        ? 'RTX 4090 D 24 GB · DFlash2 投机解码 399 tok/s @ 256K'
        : tier.title;
    }
    if (tpsEl) {
      const targetStr = useDflash && tier.dflashText ? tier.dflashText : tier.tpsText;
      const targetVal = useDflash && tier.dflashTps ? tier.dflashTps : tier.tps;
      if (reducedMotion || targetStr.includes('–')) {
        tpsEl.textContent = targetStr;
      } else {
        const obj = { v: parseFloat(tpsEl.textContent || '0') || targetVal * 0.6 };
        gsap.to(obj, {
          v: targetVal,
          duration: 0.5,
          ease: 'power2.out',
          onUpdate: () => {
            tpsEl.textContent = Number.isInteger(targetVal) ? String(Math.round(obj.v)) : obj.v.toFixed(1);
          },
          onComplete: () => {
            tpsEl.textContent = targetStr;
          },
        });
      }
    }

    if (hotPct) hotPct.textContent = `${tier.hot}%`;
    if (warmPct) warmPct.textContent = `${tier.warm}%`;
    if (coldPct) coldPct.textContent = `${tier.cold}%`;
    if (hotBar) hotBar.style.width = `${tier.hot}%`;
    if (warmBar) warmBar.style.width = `${tier.warm}%`;
    if (coldBar) coldBar.style.width = `${tier.cold}%`;
    if (ctxVal) ctxVal.textContent = tier.ctx;
    if (equivVal) equivVal.textContent = tier.equiv;
  };

  planBtns.forEach((b) => {
    b.addEventListener('click', () => {
      if (b.dataset.tier) updateTier(b.dataset.tier);
    });
  });

  dflashBtn?.addEventListener('click', () => {
    if (dflashBtn.disabled) return;
    dflashOn = !dflashOn;
    updateTier(activeTier.id);
  });

  updateTier('12gb');

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(260, rect.width);
    h = Math.max(240, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let phase = 0;
  const draw = () => {
    phase += dflashOn && activeTier.id === '24gb' ? 0.065 : 0.03;
    ctx.clearRect(0, 0, w, h);

    // Subtle horizontal fintech price-chart grid
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let y = 32; y < h; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // 3-Tier stacked expert pulse bars (Revolut multi-accent telemetry)
    const cols = 22;
    const barGap = (w - 36) / cols;
    const barBaseY = h * 0.56;
    const maxH = h * 0.42;

    for (let i = 0; i < cols; i++) {
      const x = 18 + i * barGap;
      const bw = Math.max(4, barGap * 0.54);
      const pulse = 0.72 + 0.28 * Math.sin(phase + i * 0.55);

      const hotH = (activeTier.hot / 100) * maxH * pulse;
      const warmH = (activeTier.warm / 100) * maxH * (0.85 + 0.15 * Math.cos(phase + i));
      const coldH = (activeTier.cold / 100) * maxH * 0.9;

      // Hot GPU VRAM (#00a87e)
      ctx.fillStyle = '#00a87e';
      ctx.fillRect(x, barBaseY - hotH, bw, hotH);

      // Warm RAM (#007bc2)
      ctx.fillStyle = '#007bc2';
      ctx.fillRect(x, barBaseY - hotH - warmH - 2, bw, warmH);

      // Cold NVMe (#ec7e00)
      ctx.fillStyle = '#ec7e00';
      ctx.fillRect(x, barBaseY - hotH - warmH - coldH - 4, bw, Math.max(2, coldH));
    }

    // BasinKV Sparse Curve in bottom half
    const curveTop = h * 0.65;
    const curveBot = h - 18;
    const ch = curveBot - curveTop;

    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText('BASINKV SPARSE MEMORY FLOOR', 14, curveTop - 4);

    // Dense baseline
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(230,30,73,0.48)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(14, curveBot);
    ctx.lineTo(w - 14, curveTop + 4);
    ctx.stroke();
    ctx.setLineDash([]);

    // BasinKV curve
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 14; x <= w - 14; x += 6) {
      const r = (x - 14) / Math.max(1, w - 28);
      const val = Math.exp(-r * 6.5) * 0.52 + activeTier.basinFloor + Math.exp(-(1 - r) * 7) * 0.34 + Math.sin(r * 10 + phase) * 0.03;
      const y = curveBot - Math.min(0.95, val) * ch;
      if (x === 14) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    if (!reducedMotion) {
      requestAnimationFrame(draw);
    }
  };
  draw();
}

/* ==========================================================================
   3. Privacy Airlock Vault + Air-Gap 0 B Switch (#airlock)
   ========================================================================== */
const REV_AIRLOCK: Record<string, { inHtml: string; wireHtml: string; outHtml: string; bytes: string }> = {
  apikey: {
    inHtml:
      '排查支付网关签名异常，密钥 <span class="tok-secret">sk_live_98c4f2a1e7b09d31</span> 在并发回调中出现 401，请生成幂等校验补丁。',
    wireHtml:
      '排查支付网关签名异常，密钥 <span class="tok-mask">[VAULT_SECRET_01]</span> 在并发回调中出现 401，请生成幂等校验补丁。',
    outHtml:
      '已为 <span class="tok-restore">sk_live_98c4f2a1e7b09d31</span> 生成 HMAC-SHA256 防重放补丁，原密钥全程零离机、零写盘。',
    bytes: '1.4 KB · 已脱敏',
  },
  ip: {
    inHtml:
      '检查清算数据库内网节点 <span class="tok-secret">10.24.8.19:5432</span> 的长事务锁等待，输出只读诊断 SQL。',
    wireHtml:
      '检查清算数据库内网节点 <span class="tok-mask">[VAULT_INT_IP_01]:5432</span> 的长事务锁等待，输出只读诊断 SQL。',
    outHtml:
      '请连接 <span class="tok-restore">10.24.8.19:5432</span> 执行 <code>SELECT pid, wait_event FROM pg_stat_activity</code> 定位阻塞会话。',
    bytes: '1.1 KB · 已脱敏',
  },
  codename: {
    inHtml:
      '整理机密项目 <span class="tok-secret">Project-Helios-Q4</span> 的跨境风控架构评审纪要，生成本地 Markdown 行动项。',
    wireHtml:
      '整理机密项目 <span class="tok-mask">[VAULT_CODENAME_01]</span> 的跨境风控架构评审纪要，生成本地 Markdown 行动项。',
    outHtml:
      '已归档 <span class="tok-restore">Project-Helios-Q4</span> 行动项至本机 Memory Wiki，无任何项目代号发送至外部服务器。',
    bytes: '1.6 KB · 已脱敏',
  },
};

function initAirlock(): void {
  const pills = Array.from(document.querySelectorAll<HTMLButtonElement>('#airlock .sub-nav-pill'));
  const airgapBtn = document.getElementById('rev-airgap-btn');
  const airgapCard = document.getElementById('rev-airgap-card');
  const egressMeter = document.getElementById('rev-egress-meter');
  const airgapHint = document.getElementById('rev-airgap-hint');
  const wireCard = document.getElementById('rev-wire-card');
  const wireBadge = document.getElementById('rev-wire-badge');
  const restoreBadge = document.getElementById('rev-restore-badge');
  const inEl = document.getElementById('rev-al-in');
  const wireEl = document.getElementById('rev-al-wire');
  const outEl = document.getElementById('rev-al-out');
  const ledger = document.getElementById('rev-egress-ledger');

  let scKey = 'apikey';
  let airgap = false;

  const render = () => {
    const sc = REV_AIRLOCK[scKey] || REV_AIRLOCK.apikey;
    if (inEl) inEl.innerHTML = sc.inHtml;

    if (airgap) {
      if (wireEl) {
        wireEl.innerHTML = '<span class="tok-secret">AIR-GAP 0 B · EGRESS HARD-LOCKED</span><br/>四进程公网出站已硬锁切断，推理自动无缝路由至本地 PolyStrata 权重。';
      }
      if (outEl) {
        outEl.innerHTML = `${sc.outHtml}<br/><br/><span class="tok-restore">✓ 纯本地离线闭环 · 0 B 公网流量</span>`;
      }
      if (wireBadge) {
        wireBadge.textContent = '公网硬阻断 · 0 B';
        wireBadge.className = 'stage-pill pill-danger';
      }
      if (restoreBadge) restoreBadge.textContent = '纯本地闭环完成';
      if (egressMeter) egressMeter.textContent = '0 B · AIR-GAP 硬锁生效';
      if (airgapHint) airgapHint.textContent = '四进程全部公网出站已归零，所有任务由本机模型独立执行。';
      if (airgapBtn) airgapBtn.textContent = '解除 Air-Gap 0 B 硬锁';
    } else {
      if (wireEl) wireEl.innerHTML = sc.wireHtml;
      if (outEl) outEl.innerHTML = sc.outHtml;
      if (wireBadge) {
        wireBadge.textContent = '脱敏占位符外发';
        wireBadge.className = 'stage-pill pill-blue';
      }
      if (restoreBadge) restoreBadge.textContent = '毫秒级原位还原';
      if (egressMeter) egressMeter.textContent = sc.bytes;
      if (airgapHint) airgapHint.textContent = '当前处于纯易失 RAM 双向脱敏模式，仅发送随机占位符。';
      if (airgapBtn) airgapBtn.textContent = '一键切换 Air-Gap 0 B 纯本地硬锁';
    }

    airgapBtn?.setAttribute('aria-pressed', String(airgap));
    airgapCard?.classList.toggle('is-airgap', airgap);
    wireCard?.classList.toggle('is-airgap', airgap);
    ledger?.classList.toggle('is-airgap', airgap);
    ledger?.querySelectorAll<HTMLElement>('.egress-val').forEach((el) => {
      el.textContent = airgap ? el.dataset.airgap || '0 B · LOCKED' : el.dataset.normal || '0 B';
    });
  };

  pills.forEach((p) => {
    p.addEventListener('click', () => {
      scKey = p.dataset.scenario || 'apikey';
      pills.forEach((x) => {
        const act = x === p;
        x.classList.toggle('is-active', act);
        x.setAttribute('aria-selected', String(act));
      });
      render();
    });
  });

  airgapBtn?.addEventListener('click', () => {
    airgap = !airgap;
    render();
  });

  render();
}

/* ==========================================================================
   4. Benchmarks (6 Verified Tiers + LoCoMo 95.0% + Linger Benchmark 55.6%)
   ========================================================================== */
const HW_LIST = [
  { vendor: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, score: '31.5', equiv: '≈ Gemini 2.5 Pro', top: false },
  { vendor: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: '53.4', equiv: '≈ Claude Sonnet 4.6', top: false },
  { vendor: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, score: '54.2', equiv: '≈ Claude Sonnet 4.6', top: false },
  { vendor: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, score: '53.9', equiv: '≈ Claude Sonnet 4.6', top: false },
  { vendor: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, score: '53.9', equiv: '≈ Claude Sonnet 4.6', top: false },
  { vendor: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: '58.8', equiv: '≈ Claude Opus 4.6', top: true },
];

const LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, leader: true },
  { name: 'Zep', val: 94.7, leader: false },
  { name: 'Mem0', val: 92.5, leader: false },
  { name: 'Hindsight', val: 92.0, leader: false },
  { name: 'GPT-4o-mini', val: 72.9, leader: false },
  { name: 'OpenAI Memory', val: 52.9, leader: false },
];

const LINGER_B = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, txt: '55.6% (20/36)', leader: true },
  { name: 'GPT-5.6-Sol', val: 41.7, txt: '41.7%', leader: false },
  { name: 'GPT-5.6-Luna', val: 22.2, txt: '22.2%', leader: false },
];

function initBenchmarks(): void {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('#benchmarks .btn-pill-sm'));
  const rowsWrap = document.getElementById('rev-hw-rows');
  const locomoWrap = document.getElementById('rev-locomo-list');
  const lingerWrap = document.getElementById('rev-linger-list');

  const drawHw = (f: string) => {
    if (!rowsWrap) return;
    const items = f === 'all' ? HW_LIST : HW_LIST.filter((i) => i.vendor === f);
    rowsWrap.innerHTML = items
      .map((i) => {
        const w = Math.min(100, Math.round((i.tps / 135) * 100));
        return `
          <div class="rev-hw-row ${i.top ? 'is-top' : ''}">
            <span class="rev-hw-tier">${i.tier}</span>
            <span class="rev-hw-model">${i.model}</span>
            <div class="rev-tps-wrap">
              <div class="rev-tps-track"><div class="rev-tps-fill" style="width:${w}%"></div></div>
              <span class="rev-tps-num">${i.tps} tok/s</span>
            </div>
            <span class="rev-score">${i.score}</span>
            <span class="rev-equiv">${i.equiv}</span>
          </div>
        `;
      })
      .join('');
  };

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      const f = b.dataset.filter || 'all';
      btns.forEach((x) => {
        const act = x === b;
        x.classList.toggle('is-active', act);
        x.setAttribute('aria-selected', String(act));
      });
      drawHw(f);
    });
  });
  drawHw('all');

  if (locomoWrap) {
    locomoWrap.innerHTML = LOCOMO.map(
      (x) => `
        <div class="rev-bar-item ${x.leader ? 'is-leader' : ''}">
          <div class="rev-bar-head"><span>${x.name}</span><strong>${x.val.toFixed(1)}%</strong></div>
          <div class="rev-bar-track"><div class="rev-bar-fill" style="width:${x.val}%"></div></div>
        </div>
      `
    ).join('');
  }

  if (lingerWrap) {
    lingerWrap.innerHTML = LINGER_B.map(
      (x) => `
        <div class="rev-bar-item ${x.leader ? 'is-leader' : ''}">
          <div class="rev-bar-head"><span>${x.name}</span><strong>${x.txt}</strong></div>
          <div class="rev-bar-track"><div class="rev-bar-fill" style="width:${Math.round((x.val / 65) * 100)}%"></div></div>
        </div>
      `
    ).join('');
  }
}

/* ==========================================================================
   5. Install Commander + Ed25519 Dry-Run + 3DS SHA-256 Approval Card
   ========================================================================== */
const PLAT_MAP: Record<string, { meta: string; cmd: string }> = {
  macos: {
    meta: 'MACOS APPLE SILICON (.DMG) · 免 SUDO · 保留 ~/.LINGERX',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    meta: 'WINDOWS X64 (SETUP.EXE / PORTABLE.ZIP) · 内置 POWERSHELL & GIT BASH · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    meta: 'LINUX X64 (.TAR.GZ / DOCKER COMPOSE) · 强制 SHA-256 校验',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    meta: 'ANDROID (.APK) + IOS TESTFLIGHT · 移动审批与 LIVE CENTER',
    cmd: 'https://lingerx.oldwinter.top/download#mobile',
  },
};

function initInstall(): void {
  const tiles = Array.from(document.querySelectorAll<HTMLButtonElement>('#install .download-tile'));
  const metaEl = document.getElementById('rev-plat-meta');
  const codeEl = document.getElementById('rev-cmd-code');
  const copyBtn = document.getElementById('rev-copy-btn');
  const dryBtn = document.getElementById('rev-dryrun-btn');
  const term = document.getElementById('rev-dryrun-term');

  let curPlat = 'macos';
  const selectPlat = (p: string) => {
    curPlat = p;
    const data = PLAT_MAP[p] || PLAT_MAP.macos;
    tiles.forEach((t) => {
      const act = t.dataset.platform === p;
      t.classList.toggle('is-active', act);
      t.setAttribute('aria-selected', String(act));
    });
    if (metaEl) metaEl.textContent = data.meta;
    if (codeEl) codeEl.textContent = data.cmd;
  };

  tiles.forEach((t) => {
    t.addEventListener('click', () => {
      if (t.dataset.platform) selectPlat(t.dataset.platform);
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PLAT_MAP[curPlat]?.cmd || '');
    } catch {
      // ignore in restricted headless context
    }
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1600);
  });

  let timers: number[] = [];
  dryBtn?.addEventListener('click', () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    if (!term) return;
    const steps = [
      { cls: 't-muted', txt: '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh' },
      { cls: '', txt: '[EDGE] Cloudflare Worker Fail-Closed 验签通道已握手' },
      { cls: '', txt: '[KEY ] 核对固定 Ed25519 公钥: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: 't-ok', txt: '[SIGN] Ed25519 签名与二进制 SHA-256 校验全部通过 ✓' },
      { cls: 't-accent', txt: '[DONE] DRY_RUN 预检完成：0 文件修改 · 保留 ~/.lingerx。' },
    ];
    term.innerHTML = '';
    steps.forEach((s, i) => {
      const id = window.setTimeout(() => {
        const div = document.createElement('div');
        div.className = s.cls;
        div.textContent = s.txt;
        term.appendChild(div);
      }, reducedMotion ? 0 : i * 300);
      timers.push(id);
    });
  });

  // 3DS SHA-256 Approval Card
  const statusEl = document.getElementById('rev-auth-status');
  const payloadEl = document.getElementById('rev-payload-text');
  const actualEl = document.getElementById('rev-actual-sha');
  const bannerEl = document.getElementById('rev-auth-banner');
  const approveBtn = document.getElementById('rev-approve-btn');
  const tamperBtn = document.getElementById('rev-tamper-btn');
  const resetBtn = document.getElementById('rev-reset-btn');

  const OK_PAYLOAD = '{"op":"publish_release","ver":"v0.13.0","signed":true,"bytes":512}';
  const BAD_PAYLOAD = '{"op":"publish_release","ver":"v0.13.0","signed":true,"bytes":513}';
  const OK_SHA = '4c9a71d2e8f05b3a612d9c4f7a8b0e12d3f4a5c6b7e8d9f0a1b2c3d4e5f6a708';
  const BAD_SHA = '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08';

  let tampered = false;

  const reset = () => {
    tampered = false;
    if (payloadEl) payloadEl.textContent = OK_PAYLOAD;
    if (actualEl) {
      actualEl.textContent = OK_SHA;
      actualEl.classList.remove('is-bad');
    }
    if (statusEl) {
      statusEl.textContent = '待授权审批';
      statusEl.className = 'auth-status status-wait';
    }
    if (bannerEl) {
      bannerEl.textContent = '256-bit 载荷摘要完全一致，可安全批准放行；或点击下方按钮测试 1-Byte 篡改自动熔断。';
      bannerEl.className = 'auth-banner';
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      if (bannerEl) {
        bannerEl.textContent = '拦截拒绝：载荷已篡改且 SHA-256 失配，Fail-Closed 熔断器禁止任何放行操作！';
        bannerEl.className = 'auth-banner is-frozen';
      }
      return;
    }
    if (statusEl) {
      statusEl.textContent = '已授权放行 ✓';
      statusEl.className = 'auth-status status-ok';
    }
    if (bannerEl) {
      bannerEl.textContent = '签名校验与人工授权双通过，一次性外发令牌已签发执行。';
      bannerEl.className = 'auth-banner is-ok';
    }
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    if (payloadEl) payloadEl.textContent = BAD_PAYLOAD;
    if (actualEl) {
      actualEl.textContent = BAD_SHA;
      actualEl.classList.add('is-bad');
    }
    if (statusEl) {
      statusEl.textContent = '1-BYTE 篡改 · 已冻结';
      statusEl.className = 'auth-status status-frozen';
    }
    if (bannerEl) {
      bannerEl.textContent = 'Fail-Closed 熔断触发：载荷字节 512 → 513 变动导致 SHA-256 雪崩失配，通道已立即冻结！';
      bannerEl.className = 'auth-banner is-frozen';
    }
  });

  resetBtn?.addEventListener('click', reset);
  selectPlat('macos');
}

/* ==========================================================================
   6. GSAP ScrollTrigger Choreography
   ========================================================================== */
function initMotion(): void {
  if (reducedMotion) return;

  gsap.utils.toArray<HTMLElement>('.plan-card, .feature-card-light, .vault-stage-card, .rev-chart-card, .install-elevated-card').forEach((el, idx) => {
    gsap.from(el, {
      y: 24,
      duration: 0.6,
      delay: (idx % 4) * 0.05,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: el,
        start: 'top 90%',
        once: true,
      },
    });
  });

  const heroTps = document.getElementById('rev-hero-tps');
  if (heroTps) {
    const samples = ['45.5 tok/s', '45.7 tok/s', '45.4 tok/s', '45.6 tok/s'];
    let i = 0;
    window.setInterval(() => {
      i = (i + 1) % samples.length;
      heroTps.textContent = samples[i];
    }, 2200);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroCanvas();
  initPolyStrata();
  initAirlock();
  initBenchmarks();
  initInstall();
  initMotion();
});

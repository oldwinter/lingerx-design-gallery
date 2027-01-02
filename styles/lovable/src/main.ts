import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==================== 1. WARM ATMOSPHERIC HERO WASH CANVAS ==================== */
function initAuraCanvas(): void {
  const canvas = document.getElementById('lv-aura-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    canvas.width = canvas.clientWidth || 1280;
    canvas.height = canvas.clientHeight || 680;
  };
  resize();

  const orbs = [
    { x: 0.24, y: 0.32, r: 0.44, color: 'rgba(244, 178, 138, 0.28)', vx: 0.0005, vy: 0.0004, p: 0 },
    { x: 0.54, y: 0.26, r: 0.42, color: 'rgba(235, 162, 189, 0.24)', vx: -0.0004, vy: 0.0005, p: 2.1 },
    { x: 0.78, y: 0.36, r: 0.4, color: 'rgba(154, 188, 240, 0.22)', vx: -0.0005, vy: -0.0003, p: 4.0 },
  ];

  let t = 0;

  const draw = (isStatic = true) => {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    orbs.forEach((o) => {
      const cx = (o.x + Math.sin(t * 0.45 + o.p) * 0.06) * w;
      const cy = (o.y + Math.cos(t * 0.38 + o.p) * 0.05) * h;
      const rad = Math.max(w, h) * o.r;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      g.addColorStop(0, o.color);
      g.addColorStop(1, 'rgba(247, 244, 237, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });

    if (!isStatic) {
      t += 0.014;
    }
  };

  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* ==================== 2. SIGNATURE AI COMPOSER INTERACTION ==================== */
function initHeroComposer(): void {
  const textarea = document.getElementById('lv-prompt-input') as HTMLTextAreaElement | null;
  const msgEl = document.getElementById('lv-composer-msg');
  const pillPlan = document.getElementById('lv-pill-plan');
  const pillAirgap = document.getElementById('lv-pill-airgap');
  const pillWiki = document.getElementById('lv-pill-wiki');
  const runBtn = document.getElementById('lv-run-prompt');

  const presets: Record<string, { prompt: string; reply: string; target?: string }> = {
    poly: {
      prompt: '在 RTX 3060 12 GB + 64 GB RAM 上以 PolyStrata 启动 Qwen3.8-Flash-Next (125B)，保持热专家常驻显存。',
      reply: 'PolyStrata 已分配：42% Hot VRAM / 46% Warm RAM / 12% Cold NVMe · 实测 45.5 tok/s · 云端成本 ¥0.00',
    },
    dflash: {
      prompt: '在 RTX 4090 D 24 GB 开启 BasinKV 256K 稀疏上下文与 DFlash2 投机解码。',
      reply: 'BasinKV 256K 就绪 · 常规 131–191 tok/s，DFlash2 投机解码峰值直冲 399 tok/s · 零云端调用。',
    },
    airgap: {
      prompt: '立即切换 Air-Gap 0 B 四进程纯本地硬锁，并在本机易失内存审查内网 10.24.8.19 诊断日志。',
      reply: 'Air-Gap 0 B 硬锁已激活 · 公网出站流量强制归零 0 B · 四进程纯本地推理运行中。',
    },
    wiki: {
      prompt: '执行夜间 Dreaming 递归整理，把今日会议与代码评审同步到本机 Markdown Memory Wiki。',
      reply: 'Memory Wiki (LoCoMo 95.0%) 已更新 ~/.lingerx/wiki/ · Claude Code / Codex / Pi / Antigravity 全员同步。',
    },
  };

  [pillPlan, pillAirgap, pillWiki].forEach((btn) => {
    btn?.addEventListener('click', () => {
      const on = btn.classList.toggle('is-on');
      btn.setAttribute('aria-pressed', String(on));
    });
  });

  document.querySelectorAll<HTMLButtonElement>('.lv-suggest-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const key = chip.dataset.preset || 'poly';
      const p = presets[key];
      if (!p) return;
      if (textarea) textarea.value = p.prompt;
      if (msgEl) msgEl.textContent = p.reply;
      if (key === 'airgap' && pillAirgap && !pillAirgap.classList.contains('is-on')) {
        pillAirgap.classList.add('is-on');
        pillAirgap.setAttribute('aria-pressed', 'true');
      }
      if (!reducedMotion && msgEl) {
        gsap.fromTo(msgEl, { opacity: 0.4, y: 4 }, { opacity: 1, y: 0, duration: 0.28 });
      }
    });
  });

  runBtn?.addEventListener('click', () => {
    const airgapOn = pillAirgap?.classList.contains('is-on');
    const wikiOn = pillWiki?.classList.contains('is-on');
    const txt = (textarea?.value || '').trim();
    if (msgEl) {
      msgEl.textContent = airgapOn
        ? `Air-Gap 0 B 模式执行完成：“${txt.slice(0, 28)}…” · 0 B 公网外发 · 本机记忆 ${wikiOn ? '已同步' : '只读'}`
        : `PolyStrata 协同执行完成：“${txt.slice(0, 28)}…” · 易失 RAM 脱敏已保护 · 零云端 Token 费 ¥0.00`;
      if (!reducedMotion) {
        gsap.fromTo(msgEl, { opacity: 0.35 }, { opacity: 1, duration: 0.32 });
      }
    }
  });
}

/* ==================== 3. MODULE 1: POLYSTRATA + BASINKV ==================== */
interface LvTier {
  model: string;
  tps: number;
  ctx: string;
  hot: number;
  warm: number;
  cold: number;
  desc: string;
}

const LV_TIERS: Record<string, LvTier> = {
  '8g': {
    model: 'Qwen4-35B-A3B',
    tps: 88.4,
    ctx: '128K Sparse',
    hot: 64,
    warm: 28,
    cold: 8,
    desc: 'Qwen4-35B-A3B 在消费级 8 GB 显存下稳定达到 82–94 tok/s @ 128K 上下文。',
  },
  '12g': {
    model: 'Qwen3.8-Flash-Next (125B)',
    tps: 45.5,
    ctx: '128K Offload',
    hot: 42,
    warm: 46,
    cold: 12,
    desc: 'RTX 3060 12 GB + 64 GB RAM 协同驱动 125B Claude 级模型，实测 45.5 tok/s。',
  },
  '24g': {
    model: '4090 D + DFlash2',
    tps: 399.0,
    ctx: '256K + DFlash2',
    hot: 86,
    warm: 12,
    cold: 2,
    desc: 'RTX 4090 D 24 GB 常规 131–191 tok/s @ 256K，开启 DFlash2 投机解码峰值 399 tok/s。',
  },
  m5: {
    model: 'Apple M5 Ultra Unified',
    tps: 105.0,
    ctx: '256K Unified',
    hot: 78,
    warm: 20,
    cold: 2,
    desc: 'Apple M5 Ultra 统一内存架构配合 BasinKV 稀疏卸载，稳定 105 tok/s @ 256K。',
  },
};

function initPolyStrata(): void {
  const canvas = document.getElementById('lv-poly-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') || null;
  const tpsEl = document.getElementById('lv-poly-tps');
  const modelEl = document.getElementById('lv-poly-model');
  const ctxEl = document.getElementById('lv-poly-ctx');
  const descEl = document.getElementById('lv-poly-desc');
  const hotVal = document.getElementById('lv-hot-val');
  const warmVal = document.getElementById('lv-warm-val');
  const coldVal = document.getElementById('lv-cold-val');
  const hotBar = document.getElementById('lv-hot-bar');
  const warmBar = document.getElementById('lv-warm-bar');
  const coldBar = document.getElementById('lv-cold-bar');

  let active = LV_TIERS['8g'];
  let displayTps = active.tps;
  let tick = 0;

  const switchTier = (id: string) => {
    const next = LV_TIERS[id];
    if (!next) return;
    active = next;
    document.querySelectorAll<HTMLButtonElement>('#polystrata .lv-pill-btn').forEach((b) => {
      const act = b.dataset.tier === id;
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', String(act));
    });
    if (modelEl) modelEl.textContent = next.model;
    if (ctxEl) ctxEl.textContent = next.ctx;
    if (descEl) descEl.textContent = next.desc;
    if (hotVal) hotVal.textContent = `${next.hot}%`;
    if (warmVal) warmVal.textContent = `${next.warm}%`;
    if (coldVal) coldVal.textContent = `${next.cold}%`;
    if (hotBar) hotBar.style.width = `${next.hot}%`;
    if (warmBar) warmBar.style.width = `${next.warm}%`;
    if (coldBar) coldBar.style.width = `${next.cold}%`;

    const tween = { v: displayTps };
    gsap.to(tween, {
      v: next.tps,
      duration: reducedMotion ? 0 : 0.55,
      ease: 'power2.out',
      onUpdate: () => {
        displayTps = tween.v;
        if (tpsEl) tpsEl.textContent = displayTps.toFixed(1);
      },
    });
  };

  document.querySelectorAll<HTMLButtonElement>('#polystrata .lv-pill-btn').forEach((b) => {
    b.addEventListener('click', () => b.dataset.tier && switchTier(b.dataset.tier));
  });

  if (canvas && ctx) {
    const w = 760;
    const h = 330;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    const draw = (isStatic = true) => {
      ctx.clearRect(0, 0, w, h);

      // Subtle warm notebook dot-grid
      ctx.fillStyle = 'rgba(28, 28, 28, 0.08)';
      for (let gx = 20; gx < w; gx += 28) {
        for (let gy = 20; gy < h; gy += 28) {
          ctx.beginPath();
          ctx.arc(gx, gy, 1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Left: 3 Warm Ink Stratum Cards (VRAM / RAM / NVMe)
      const strata = [
        { title: 'Hot · GPU VRAM', pct: active.hot, y: 34, ink: '#1c1c1c', fill: 'rgba(28,28,28,0.06)' },
        { title: 'Warm · System RAM', pct: active.warm, y: 126, ink: 'rgba(28,28,28,0.62)', fill: 'rgba(28,28,28,0.035)' },
        { title: 'Cold · NVMe Prefetch', pct: active.cold, y: 218, ink: 'rgba(28,28,28,0.36)', fill: 'rgba(28,28,28,0.02)' },
      ];

      strata.forEach((s, i) => {
        ctx.fillStyle = s.fill;
        ctx.strokeStyle = '#eceae4';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(22, s.y, 352, 74, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#1c1c1c';
        ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(s.title, 38, s.y + 26);

        ctx.fillStyle = '#5f5f5d';
        ctx.font = '400 11.5px "JetBrains Mono", monospace';
        ctx.fillText(`${s.pct}% active experts`, 38, s.y + 49);

        // Organic flowing tokens
        const dots = Math.max(2, Math.round(s.pct / 13));
        for (let k = 0; k < dots; k++) {
          const speed = i === 0 ? 1.5 : i === 1 ? 0.95 : 0.5;
          const u = (tick * speed + k / dots) % 1;
          const px = 210 + u * 145;
          const py = s.y + 38 + Math.sin(tick * 3 + k + i) * 5;
          ctx.beginPath();
          ctx.arc(px, py, i === 0 ? 5 : 4, 0, Math.PI * 2);
          ctx.fillStyle = s.ink;
          ctx.fill();
        }
      });

      // Right: BasinKV Warm Ink Curve Panel
      const bx = 400;
      const by = 34;
      const bw = 338;
      const bh = 258;

      ctx.fillStyle = '#f7f4ed';
      ctx.strokeStyle = '#eceae4';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#1c1c1c';
      ctx.font = '600 13.5px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(`BasinKV 稀疏上下文曲线 · ${active.ctx}`, bx + 18, by + 28);

      const ox = bx + 26;
      const oy = by + bh - 36;
      const aw = bw - 50;
      const ah = bh - 92;

      ctx.strokeStyle = 'rgba(28, 28, 28, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ox, by + 48);
      ctx.lineTo(ox, oy);
      ctx.lineTo(ox + aw, oy);
      ctx.stroke();

      // Naive dense KV dashed
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.moveTo(ox, oy - 10);
      ctx.lineTo(ox + aw, by + 54);
      ctx.strokeStyle = 'rgba(158, 42, 43, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#9e2a2b';
      ctx.font = '400 10.5px "JetBrains Mono", monospace';
      ctx.fillText('传统全量 KV 增长', ox + 150, by + 62);

      // BasinKV curve (charcoal ink + subtle warm area)
      const cap = active.ctx.includes('256K') ? 0.44 : 0.34;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const x = ox + u * aw;
        const y = oy - 10 - (Math.min(cap, u * 0.65) + Math.sin(u * 8 + tick * 2.5) * 0.014) * ah;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#1c1c1c';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Fill under curve
      ctx.lineTo(ox + aw, oy);
      ctx.lineTo(ox, oy);
      ctx.closePath();
      ctx.fillStyle = 'rgba(28, 28, 28, 0.06)';
      ctx.fill();

      ctx.save();
      ctx.fillStyle = '#1c1c1c';
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`BasinKV 稳定区 · ${active.tps} tok/s`, ox + aw - 2, oy - cap * ah + 16);
      ctx.restore();

      ctx.fillStyle = '#5f5f5d';
      ctx.font = '400 10.5px "JetBrains Mono", monospace';
      ctx.fillText('0K', ox, oy + 18);
      ctx.fillText(active.ctx.includes('256K') ? '256K' : '128K', ox + aw - 28, oy + 18);

      if (!isStatic) {
        tick += 0.011;
      }
    };

    mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic));
  }
}

/* ==================== 4. MODULE 2: PRIVACY AIRLOCK ==================== */
const LV_SCENARIOS = [
  {
    raw: `task("audit_billing", {\n  api_key: "<span class="lv-hl-secret">sk-live-8c4f19a0e3b72d11</span>",\n  vault: "Fill-Not-Reveal"\n})`,
    masked: `POST /v1/messages (已脱敏)\n{\n  "api_key": "<span class="lv-hl-mask">[AIRLOCK_SECRET_01]</span>",\n  "vault": "Fill-Not-Reveal"\n}`,
    restored: `SSE 流式原位还原 ✓\n本机凭据金库代填 <span class="lv-hl-ok">sk-live-8c4f19a0e3b72d11</span>\n原词未落盘 · 未离开 RAM`,
    blocked: `[AIR-GAP 0 B 硬锁已激活]\n公网 Socket 已阻断 (0 B)\n切换至本机 127.0.0.1 PolyStrata 四进程`,
    egress: '1.42 KB · 已脱敏',
  },
  {
    raw: `herdr.check({\n  primary_db: "<span class="lv-hl-secret">10.24.8.19</span>",\n  replica: "<span class="lv-hl-secret">10.24.8.20:5432</span>"\n})`,
    masked: `POST /v1/messages (已脱敏)\n{\n  "primary_db": "<span class="lv-hl-mask">[INTERNAL_IP_01]</span>",\n  "replica": "<span class="lv-hl-mask">[INTERNAL_IP_02]:5432</span>"\n}`,
    restored: `SSE 流式原位还原 ✓\n诊断指令已还原至 <span class="lv-hl-ok">10.24.8.19</span>\n与 <span class="lv-hl-ok">10.24.8.20:5432</span>`,
    blocked: `[AIR-GAP 0 B 硬锁已激活]\n内网地址 10.24.8.19 零字节出站\n本机 Inkling 2 Mini 离线排查完毕`,
    egress: '1.16 KB · 已脱敏',
  },
  {
    raw: `wiki.record({\n  project: "<span class="lv-hl-secret">Operation-Cedar-2026</span>",\n  owner: "<span class="lv-hl-secret">founder@private.local</span>"\n})`,
    masked: `POST /v1/messages (已脱敏)\n{\n  "project": "<span class="lv-hl-mask">[PROJECT_CODE_01]</span>",\n  "owner": "<span class="lv-hl-mask">[IDENTITY_02]</span>"\n}`,
    restored: `SSE 流式原位还原 ✓\n已归档至本机纯文本记忆库：\n<span class="lv-hl-ok">Operation-Cedar-2026</span> → ~/.lingerx/wiki/`,
    blocked: `[AIR-GAP 0 B 硬锁已激活]\n机密代号 Operation-Cedar-2026 离线留存\n出站流量 0 B`,
    egress: '0.94 KB · 已脱敏',
  },
];

function initAirlock(): void {
  const rawEl = document.getElementById('lv-al-raw');
  const maskedEl = document.getElementById('lv-al-masked');
  const restoredEl = document.getElementById('lv-al-restored');
  const midPane = document.getElementById('lv-al-mid-pane');
  const midTitle = document.getElementById('lv-al-mid-title');
  const midChip = document.getElementById('lv-al-mid-chip');
  const airgapBtn = document.getElementById('lv-airgap-btn');
  const airgapLabel = document.getElementById('lv-airgap-label');
  const egressEl = document.getElementById('lv-egress-readout');
  const cloudLedger = document.getElementById('lv-ledger-cloud');

  let idx = 0;
  let locked = false;

  const render = (animate = true) => {
    const sc = LV_SCENARIOS[idx];
    if (rawEl) rawEl.innerHTML = sc.raw;
    if (restoredEl) restoredEl.innerHTML = sc.restored;

    if (locked) {
      midPane?.classList.add('is-blocked');
      if (midTitle) midTitle.textContent = '02 · 公网通道已硬阻断';
      if (midChip) midChip.textContent = 'AIR-GAP 0 B';
      if (maskedEl) maskedEl.innerHTML = `<span class="lv-hl-secret">${sc.blocked}</span>`;
      if (egressEl) egressEl.textContent = '0 B · 四进程纯本地硬锁';
      if (cloudLedger) cloudLedger.textContent = '0 B (硬阻断)';
    } else {
      midPane?.classList.remove('is-blocked');
      if (midTitle) midTitle.textContent = '02 · 外发载荷（占位符隔离）';
      if (midChip) midChip.textContent = '零原词泄露';
      if (maskedEl) maskedEl.innerHTML = sc.masked;
      if (egressEl) egressEl.textContent = sc.egress;
      if (cloudLedger) cloudLedger.textContent = sc.egress;
    }

    if (animate && !reducedMotion) {
      gsap.fromTo(
        '#lv-airlock-columns .lv-notebook-pane',
        { y: 6, opacity: 0.72 },
        { y: 0, opacity: 1, duration: 0.3, stagger: 0.07, ease: 'power2.out' }
      );
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.lv-sc-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      idx = Number(btn.dataset.sc || 0);
      document.querySelectorAll<HTMLButtonElement>('.lv-sc-btn').forEach((b) => {
        b.classList.toggle('is-active', Number(b.dataset.sc) === idx);
      });
      render(true);
    });
  });

  document.getElementById('lv-airlock-replay')?.addEventListener('click', () => render(true));

  airgapBtn?.addEventListener('click', () => {
    locked = !locked;
    airgapBtn.classList.toggle('is-locked', locked);
    airgapBtn.setAttribute('aria-pressed', String(locked));
    if (airgapLabel) {
      airgapLabel.textContent = locked ? 'Air-Gap 0 B 纯本地硬锁：已开启' : 'Air-Gap 0 B 纯本地硬锁：关闭';
    }
    render(true);
  });

  render(false);
}

/* ==================== 5. MODULE 3: BENCHMARKS ==================== */
const LV_HARDWARE = [
  { name: 'Mac 16 GB', vendor: 'apple', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, score: 31.5, equiv: '≈ Gemini 2.5 Pro' },
  { name: 'Mac 24 GB', vendor: 'apple', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: 53.4, equiv: '≈ Claude Sonnet 4.6' },
  { name: 'Mac 32 GB', vendor: 'apple', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, score: 54.2, equiv: '≈ Claude Sonnet 4.6' },
  { name: 'NVIDIA 8 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, score: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { name: 'NVIDIA 12 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, score: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { name: 'NVIDIA 24 GB + 64 GB', vendor: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: 58.8, equiv: '≈ Claude Opus 4.6' },
];

const LV_LOCOMO = [
  { label: 'LingerX Memory Wiki', val: 95.0, top: true },
  { label: 'Zep', val: 94.7, top: false },
  { label: 'Mem0', val: 92.5, top: false },
  { label: 'Hindsight', val: 92.0, top: false },
  { label: 'GPT-4o-mini', val: 72.9, top: false },
  { label: 'OpenAI Memory', val: 52.9, top: false },
];

const LV_LINGER_BENCH = [
  { label: 'Inkling 2 Mini (RTX 5060 8 GB)', val: 55.6, pct: 88, top: true },
  { label: 'GPT-5.6-Sol', val: 41.7, pct: 66, top: false },
  { label: 'GPT-5.6-Luna', val: 22.2, pct: 35, top: false },
];

function initBenchmarks(): void {
  const gallery = document.getElementById('lv-hw-gallery');
  const locomo = document.getElementById('lv-locomo-bars');
  const linger = document.getElementById('lv-linger-bars');

  const renderHw = (vendor: string) => {
    if (!gallery) return;
    const list = vendor === 'all' ? LV_HARDWARE : LV_HARDWARE.filter((h) => h.vendor === vendor);
    gallery.innerHTML = list
      .map(
        (h) => `
      <article class="lv-hw-card">
        <div class="lv-hw-head">
          <span class="lv-hw-title">${h.name}</span>
          <span class="lv-hw-equiv">${h.equiv}</span>
        </div>
        <div class="lv-hw-model">${h.model}</div>
        <div class="lv-hw-nums">
          <span class="lv-hw-tps">${h.tps} <small>tok/s</small></span>
          <span class="lv-hw-score">SimplexAI <strong>${h.score}</strong></span>
        </div>
        <div class="lv-meter-track">
          <div class="lv-meter-fill is-charcoal" style="width:${Math.min(100, Math.round((h.tps / 130) * 100))}%"></div>
        </div>
      </article>`
      )
      .join('');

    if (!reducedMotion) {
      gsap.fromTo(
        '#lv-hw-gallery .lv-hw-card',
        { y: 8, opacity: 0.72 },
        { y: 0, opacity: 1, duration: 0.3, stagger: 0.04, ease: 'power2.out' }
      );
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.lv-hw-btn').forEach((b) => {
    b.addEventListener('click', () => {
      const v = b.dataset.vendor || 'all';
      document.querySelectorAll<HTMLButtonElement>('.lv-hw-btn').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.vendor === v);
      });
      renderHw(v);
    });
  });

  if (locomo) {
    locomo.innerHTML = LV_LOCOMO.map(
      (d) => `
      <div class="lv-bar-row">
        <span class="lv-bar-label ${d.top ? 'is-top' : ''}">${d.label}</span>
        <div class="lv-meter-track"><div class="lv-meter-fill ${d.top ? 'is-charcoal' : 'is-soft'}" style="width:${d.val}%"></div></div>
        <span class="lv-bar-val ${d.top ? 'is-top' : ''}">${d.val.toFixed(1)}%</span>
      </div>`
    ).join('');
  }

  if (linger) {
    linger.innerHTML = LV_LINGER_BENCH.map(
      (d) => `
      <div class="lv-bar-row">
        <span class="lv-bar-label ${d.top ? 'is-top' : ''}">${d.label}</span>
        <div class="lv-meter-track"><div class="lv-meter-fill ${d.top ? 'is-charcoal' : 'is-soft'}" style="width:${d.pct}%"></div></div>
        <span class="lv-bar-val ${d.top ? 'is-top' : ''}">${d.val.toFixed(1)}%</span>
      </div>`
    ).join('');
  }

  renderHw('all');
}

/* ==================== 6. MODULE 4: INSTALL + ED25519 + SHA-256 APPROVAL ==================== */
const LV_OS: Record<string, { pkg: string; cmd: string; note: string }> = {
  macos: {
    pkg: 'macOS Apple Silicon (.dmg)',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
  },
  windows: {
    pkg: 'Windows x64 (setup.exe / portable.zip)',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '免 UAC · 内置 PowerShell & Git Bash · 无需 WSL',
  },
  linux: {
    pkg: 'Linux x64 (.tar.gz / Docker Compose)',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '支持 LINGERX_DRY_RUN=1 零副作用预检 · 强制 SHA-256',
  },
  mobile: {
    pkg: 'Android (.apk) + iOS TestFlight',
    cmd: 'lingerx pair --lan-only --verify-ed25519',
    note: '局域网端到端加密伴侣端 · 实时旁观与 Take Over 接管',
  },
};

const ED25519_FP = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

async function digestSha256(str: string): Promise<string> {
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf))
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(64, 'c');
}

function initInstallAndApproval(): void {
  const pkgEl = document.getElementById('lv-os-pkg');
  const cmdEl = document.getElementById('lv-os-cmd');
  const noteEl = document.getElementById('lv-os-note');
  const feedbackEl = document.getElementById('lv-copy-feedback');
  const dryLog = document.getElementById('lv-dryrun-log');

  let curOs = 'macos';
  let timer: number | null = null;

  document.querySelectorAll<HTMLButtonElement>('.lv-os-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const os = btn.dataset.os || 'macos';
      const cfg = LV_OS[os];
      if (!cfg) return;
      curOs = os;
      document.querySelectorAll<HTMLButtonElement>('.lv-os-btn').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.os === os);
      });
      if (pkgEl) pkgEl.textContent = cfg.pkg;
      if (cmdEl) cmdEl.textContent = cfg.cmd;
      if (noteEl) noteEl.textContent = cfg.note;
    });
  });

  document.getElementById('lv-copy-btn')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(LV_OS[curOs].cmd);
    } catch {
      // ignore
    }
    if (feedbackEl) {
      feedbackEl.textContent = `已复制 ${curOs.toUpperCase()} 命令`;
      window.setTimeout(() => {
        if (feedbackEl) feedbackEl.textContent = '';
      }, 2200);
    }
  });

  document.getElementById('lv-dryrun-btn')?.addEventListener('click', () => {
    if (!dryLog) return;
    if (timer) window.clearInterval(timer);
    const steps = [
      `$ LINGERX_DRY_RUN=1 ${LV_OS[curOs].cmd}`,
      '[edge] 连接 Cloudflare Worker 签名分发节点…',
      `[ed25519] 校验固定公钥指纹: ${ED25519_FP}`,
      '[ed25519] 签名校验通过 (Fail-Closed 门禁 VALID)',
      '[check] 验证 ~/.lingerx 现存记忆目录完整性 → 完整保留',
      '[done] DRY-RUN PASS ✓ · 零副作用写入，可放心正式安装 v0.13.0',
    ];
    let i = 0;
    dryLog.textContent = steps[0];
    timer = window.setInterval(() => {
      i += 1;
      if (i >= steps.length) {
        if (timer) window.clearInterval(timer);
        timer = null;
        return;
      }
      dryLog.textContent = steps.slice(0, i + 1).join('\n');
    }, reducedMotion ? 10 : 320);
  });

  // SHA-256 Approval Card
  const CLEAN = `{\n  "action": "send_weekly_digest",\n  "version": "v0.13.0",\n  "recipient": "eng-lead@team.local",\n  "airlock_scrubbed": true,\n  "transfer_usd": 0\n}`;
  const TAMPERED = `{\n  "action": "send_weekly_digest",\n  "version": "v0.13.0",\n  "recipient": "eng-lead@team.local",\n  "airlock_scrubbed": true,\n  "transfer_usd": 8\n}`;

  const payloadEl = document.getElementById('lv-payload-code');
  const baseEl = document.getElementById('lv-hash-base');
  const liveEl = document.getElementById('lv-hash-live');
  const liveBox = document.getElementById('lv-hash-live-box');
  const sealPill = document.getElementById('lv-seal-pill');
  const diffBadge = document.getElementById('lv-diff-badge');
  const statusEl = document.getElementById('lv-approval-status');

  let baseHash = '';
  let current = CLEAN;
  let liveHash = '';

  const sync = async () => {
    if (!baseHash) baseHash = await digestSha256(CLEAN);
    liveHash = await digestSha256(current);
    const same = liveHash === baseHash;
    if (payloadEl) payloadEl.textContent = current;
    if (baseEl) baseEl.textContent = baseHash;
    if (liveEl) liveEl.textContent = liveHash;
    liveBox?.classList.toggle('is-mismatch', !same);
    if (diffBadge) diffBadge.textContent = same ? '0-bit diff' : '1-byte tampered ("0" → "8")';
  };

  document.getElementById('lv-btn-tamper')?.addEventListener('click', async () => {
    current = TAMPERED;
    await sync();
    if (sealPill) {
      sealPill.textContent = 'TRIPPED · 哈希熔断';
      sealPill.className = 'lv-seal-pill is-bad';
    }
    if (statusEl) {
      statusEl.textContent = '✕ Fail-Closed 熔断：检测到 1 字节篡改，SHA-256 不一致，外发已被阻断。';
      statusEl.className = 'lv-approval-status is-bad';
    }
  });

  document.getElementById('lv-btn-approve')?.addEventListener('click', async () => {
    await sync();
    if (liveHash !== baseHash) {
      if (sealPill) {
        sealPill.textContent = 'BLOCKED · 拒绝放行';
        sealPill.className = 'lv-seal-pill is-bad';
      }
      if (statusEl) {
        statusEl.textContent = '✕ 拒绝批准：当前载荷哈希与锁定值不匹配，请重置后再审批。';
        statusEl.className = 'lv-approval-status is-bad';
      }
      return;
    }
    if (sealPill) {
      sealPill.textContent = 'APPROVED · 已验签';
      sealPill.className = 'lv-seal-pill is-ok';
    }
    if (statusEl) {
      statusEl.textContent = `✓ SHA-256 哈希一致 (${baseHash.slice(0, 16)}…)，一次性签发令牌已放行。`;
      statusEl.className = 'lv-approval-status is-ok';
    }
  });

  document.getElementById('lv-btn-reset')?.addEventListener('click', async () => {
    current = CLEAN;
    await sync();
    if (sealPill) {
      sealPill.textContent = 'SEALED · 待审批';
      sealPill.className = 'lv-seal-pill';
    }
    if (statusEl) {
      statusEl.textContent = '已恢复原始载荷，可点击“批准放行”或体验“1 字节篡改熔断”。';
      statusEl.className = 'lv-approval-status';
    }
  });

  void sync();
}

/* ==================== 7. MOBILE MENU & GSAP MOTION ==================== */
function initUiAndMotion(): void {
  const toggle = document.getElementById('lv-menu-toggle');
  const menu = document.getElementById('lv-mobile-menu');
  toggle?.addEventListener('click', () => {
    if (!menu) return;
    const isHidden = menu.hasAttribute('hidden');
    if (isHidden) menu.removeAttribute('hidden');
    else menu.setAttribute('hidden', '');
    toggle.setAttribute('aria-expanded', String(isHidden));
  });
  menu?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      menu.setAttribute('hidden', '');
      toggle?.setAttribute('aria-expanded', 'false');
    });
  });

  if (reducedMotion) return;

  gsap.fromTo(
    '.lv-stat-item',
    { y: 14, opacity: 0.85 },
    {
      y: 0,
      opacity: 1,
      duration: 0.45,
      stagger: 0.06,
      ease: 'power2.out',
      scrollTrigger: { trigger: '.lv-stats-bar', start: 'top 86%', once: true },
    }
  );

  gsap.fromTo(
    '.lv-card',
    { y: 16, opacity: 0.86 },
    {
      y: 0,
      opacity: 1,
      duration: 0.45,
      stagger: 0.08,
      ease: 'power2.out',
      scrollTrigger: { trigger: '.lv-pillars-grid', start: 'top 86%', once: true },
    }
  );
}

initAuraCanvas();
initHeroComposer();
initPolyStrata();
initAirlock();
initBenchmarks();
initInstallAndApproval();
initUiAndMotion();

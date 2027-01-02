import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (str: string) => str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* =========================================================
   1. STICKY NAV HAIRLINE ON SCROLL
   ========================================================= */
function initNavHairline() {
  const nav = document.getElementById('top-nav');
  if (!nav) return;
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* =========================================================
   2. HERO PROMPT COMPOSER + 60FPS LIVE GENERATIVE PREVIEW
   ========================================================= */
interface HeroPreset {
  prompt: string;
  model: string;
  title: string;
  tps: string;
  egress: string;
  accent: string;
  nodes: string[];
}

const HERO_PRESETS: Record<string, HeroPreset> = {
  poly: {
    prompt: '用 RTX 3060 12 GB 挂载 Qwen3.8-Flash-Next (125B)，挂载 Memory Wiki 并开启 Air-Gap 0 B 纯本地模式。',
    model: 'Qwen3.8-Flash-Next · 125B',
    title: 'Live Center · PolyStrata 125B 本地推理流',
    tps: '45.5 tok/s',
    egress: '0 B 公网',
    accent: '#2563eb',
    nodes: ['Prompt', 'PolyStrata VRAM', 'BasinKV 128K', 'Local Output'],
  },
  dflash: {
    prompt: '在 RTX 4090 D 24 GB 上启用 BasinKV 256K + DFlash2 投机解码，以 399 tok/s 并发审查全部 PR Diff。',
    model: 'Qwen4-35B-A3B · DFlash2',
    title: 'Live Center · RTX 4090 D + DFlash2 投机加速',
    tps: '399 tok/s',
    egress: '0 B 公网',
    accent: '#0d9488',
    nodes: ['PR Diff', '4090 D 24GB', 'DFlash2 Draft', '399 tok/s'],
  },
  airlock: {
    prompt: '扫描生产日志 10.24.8.19 与 sk-live-* 密钥，经易失 RAM Privacy Airlock 脱敏后流式还原。',
    model: 'Privacy Airlock · Volatile RAM',
    title: 'Live Center · Privacy Airlock 易失内存边界',
    tps: '0.3 ms scrub',
    egress: 'Air-Gap 0 B',
    accent: '#d97706',
    nodes: ['Raw Secret', 'Volatile RAM', 'Airlock Gate', 'SSE Restore'],
  },
  wiki: {
    prompt: '将今日邮件与会议沉淀至 ~/lingerx/wiki/*.md，跨 Claude Code / Codex / Pi 同步 95.0% LoCoMo 记忆。',
    model: 'Memory Wiki · Local Markdown',
    title: 'Live Center · 本机纯文本 Memory Wiki 知识图谱',
    tps: '95.0% LoCoMo',
    egress: '纯本地 Markdown',
    accent: '#4f46e5',
    nodes: ['Mail & Notes', 'Night Dreaming', 'Markdown Wiki', 'All Agents'],
  },
};

function initHeroComposer() {
  const input = document.getElementById('hero-prompt-input') as HTMLTextAreaElement | null;
  const modelBtn = document.getElementById('hero-model-cycle');
  const modelName = document.getElementById('hero-model-name');
  const runBtn = document.getElementById('hero-prompt-run');
  const chipBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-preset]'));
  const titleEl = document.getElementById('hero-preview-title');
  const tpsEl = document.getElementById('hero-preview-tps');
  const egressEl = document.getElementById('hero-preview-egress');
  const canvas = document.getElementById('hero-v0-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const models = [
    'Qwen3.8-Flash-Next · 125B',
    'Qwen4-35B-A3B · BasinKV',
    'Inkling 2 Mini · 8 GB',
  ];
  let modelIdx = 0;
  let activePreset = HERO_PRESETS.poly;
  let burst = 0;

  const applyPreset = (key: string) => {
    const p = HERO_PRESETS[key] || HERO_PRESETS.poly;
    activePreset = p;
    if (input) input.value = p.prompt;
    if (modelName) modelName.textContent = p.model;
    if (titleEl) titleEl.textContent = p.title;
    if (tpsEl) tpsEl.textContent = p.tps;
    if (egressEl) egressEl.textContent = p.egress;
    chipBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.preset === key));
    burst = 1;
  };

  chipBtns.forEach((b) => b.addEventListener('click', () => applyPreset(b.dataset.preset || 'poly')));

  modelBtn?.addEventListener('click', () => {
    modelIdx = (modelIdx + 1) % models.length;
    if (modelName) modelName.textContent = models[modelIdx];
    burst = 1;
  });

  runBtn?.addEventListener('click', () => {
    burst = 1;
    if (!REDUCED_MOTION && canvas) {
      gsap.fromTo(canvas, { opacity: 0.72 }, { opacity: 1, duration: 0.35, ease: 'power2.out' });
    }
  });

  let w = 940;
  let h = 256;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    w = rect.width;
    h = rect.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let tick = 0;
  const draw = (isStatic = true) => {
    ctx.clearRect(0, 0, w, h);

    // Subtle hairline architectural grid inside preview well
    ctx.strokeStyle = '#ebebeb';
    ctx.lineWidth = 1;
    const step = 32;
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = step; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Smooth generative waveform across background (color lives strictly inside preview well)
    const midY = h * 0.56;
    for (let layer = 0; layer < 2; layer++) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 10) {
        const u = x / w;
        const amp = (18 + layer * 8 + burst * 12) * Math.sin(u * Math.PI);
        const phase = REDUCED_MOTION ? layer : tick * 0.03 + layer * 1.4;
        const y = midY + Math.sin(u * 9 + phase) * amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = layer === 0 ? activePreset.accent : 'rgba(23,23,23,0.18)';
      ctx.lineWidth = layer === 0 ? 1.8 : 1.1;
      ctx.stroke();
    }

    // 4 clean runtime stage cards connected by hairline rails
    const count = activePreset.nodes.length;
    const marginX = Math.min(84, w * 0.1);
    const usable = w - marginX * 2;
    const cardW = Math.min(156, Math.max(82, (usable - (count - 1) * 20) / count));
    const cardH = 54;
    const cy = h * 0.48;

    const centers = activePreset.nodes.map((label, idx) => ({
      label,
      x: marginX + cardW / 2 + (idx / (count - 1)) * (usable - cardW),
      y: cy,
    }));

    // Connecting lines & moving pulses
    for (let i = 0; i < centers.length - 1; i++) {
      const a = centers[i];
      const b = centers[i + 1];
      ctx.strokeStyle = '#c9c9c9';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(a.x + cardW / 2, a.y);
      ctx.lineTo(b.x - cardW / 2, b.y);
      ctx.stroke();

      const t = REDUCED_MOTION ? 0.5 : ((tick * 0.018 + i * 0.31) % 1);
      const px = a.x + cardW / 2 + t * (b.x - cardW / 2 - (a.x + cardW / 2));
      ctx.beginPath();
      ctx.arc(px, a.y, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = activePreset.accent;
      ctx.fill();
    }

    // Render cards
    centers.forEach((c, idx) => {
      const isLast = idx === centers.length - 1;
      ctx.fillStyle = isLast ? '#171717' : '#ffffff';
      ctx.strokeStyle = isLast ? '#171717' : '#e4e4e7';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(c.x - cardW / 2, c.y - cardH / 2, cardW, cardH, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isLast ? '#a3a3a3' : '#737373';
      ctx.font = '500 9.5px "Geist Mono", monospace';
      ctx.fillText(`0${idx + 1}`, c.x - cardW / 2 + 10, c.y - 7);

      ctx.fillStyle = isLast ? '#ffffff' : '#171717';
      ctx.font = '600 11px Geist, Inter, sans-serif';
      ctx.fillText(c.label, c.x - cardW / 2 + 10, c.y + 11);
    });

    burst = Math.max(0, burst * 0.94);
    if (!isStatic) {
      tick += 1;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* =========================================================
   3. POLYSTRATA + BASINKV ROUTER
   ========================================================= */
interface PolyConfig {
  id: string;
  model: string;
  hw: string;
  tps: string;
  dflashTps?: string;
  note: string;
  hotVal: string;
  hotPct: number;
  warmVal: string;
  warmPct: number;
  coldVal: string;
  coldPct: number;
  kvNote: string;
  speedMul: number;
  sparseRatio: number;
}

const POLY_CONFIGS: Record<string, PolyConfig> = {
  '8gb': {
    id: '8gb',
    model: 'Qwen4-35B-A3B · BasinKV',
    hw: '消费级 8 GB VRAM · 128K',
    tps: '82–94',
    note: '8 GB 显存跑 35B MoE + 128K 长上下文 · 云端费 ¥0.00',
    hotVal: '7.4 / 8 GB',
    hotPct: 92,
    warmVal: '18.6 / 32 GB',
    warmPct: 58,
    coldVal: '0.6 ms 零阻塞',
    coldPct: 24,
    kvNote: 'BasinKV 128K 稀疏卸载 · 显存压缩 71% · 零 OOM',
    speedMul: 1.3,
    sparseRatio: 0.28,
  },
  '12gb': {
    id: '12gb',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    tps: '45.5',
    note: '消费级 12 GB 显卡驱动 125B Claude 级模型 · 云端费 ¥0.00',
    hotVal: '11.4 / 12 GB',
    hotPct: 95,
    warmVal: '46.2 / 64 GB',
    warmPct: 72,
    coldVal: '0.4 ms 零阻塞',
    coldPct: 30,
    kvNote: 'BasinKV 128K 稀疏卸载 · 显存压缩 68% · 零 OOM',
    speedMul: 1.0,
    sparseRatio: 0.32,
  },
  '24gb': {
    id: '24gb',
    model: 'Qwen4-35B-A3B · BasinKV 256K',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    tps: '131–191',
    dflashTps: '399',
    note: 'RTX 4090 D 24 GB 飙至 256K；开启 DFlash2 峰值 399 tok/s',
    hotVal: '21.8 / 24 GB',
    hotPct: 91,
    warmVal: '24.0 / 64 GB',
    warmPct: 38,
    coldVal: '0.1 ms 全热预取',
    coldPct: 12,
    kvNote: 'BasinKV 256K 超长窗口 · DFlash2 投机解码最高 399 tok/s',
    speedMul: 1.8,
    sparseRatio: 0.24,
  },
  m5: {
    id: 'm5',
    model: 'Qwen4-35B-A3B · Unified Metal',
    hw: 'Apple M5 Ultra · 256K',
    tps: '105',
    note: '统一高带宽内存 256K 全程稳定 105 tok/s · 云端费 ¥0.00',
    hotVal: 'Unified Hot · 64%',
    hotPct: 64,
    warmVal: 'Unified Warm · 26%',
    warmPct: 26,
    coldVal: '0.0 ms 零拷贝',
    coldPct: 8,
    kvNote: 'Apple M5 Ultra 256K 统一内存零拷贝 · 稳定 105 tok/s',
    speedMul: 1.45,
    sparseRatio: 0.22,
  },
};

function initPolyStrata() {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]'));
  const modelEl = document.getElementById('poly-model-name')!;
  const hwEl = document.getElementById('poly-hw-meta')!;
  const tpsEl = document.getElementById('poly-tps-value')!;
  const noteEl = document.getElementById('poly-tps-note')!;
  const hotVal = document.getElementById('poly-hot-val')!;
  const hotBar = document.getElementById('poly-hot-bar')!;
  const warmVal = document.getElementById('poly-warm-val')!;
  const warmBar = document.getElementById('poly-warm-bar')!;
  const coldVal = document.getElementById('poly-cold-val')!;
  const coldBar = document.getElementById('poly-cold-bar')!;
  const kvNote = document.getElementById('poly-kv-note')!;
  const dflashWrap = document.getElementById('dflash-wrap')!;
  const dflashCheck = document.getElementById('dflash-checkbox') as HTMLInputElement;
  const canvas = document.getElementById('poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let cur = POLY_CONFIGS['12gb'];
  let dflashOn = false;

  const update = () => {
    const is24 = cur.id === '24gb';
    dflashWrap.classList.toggle('is-visible', is24);
    if (!is24) {
      dflashOn = false;
      dflashCheck.checked = false;
    }
    modelEl.textContent = cur.model;
    hwEl.textContent = cur.hw;
    tpsEl.textContent = is24 && dflashOn && cur.dflashTps ? cur.dflashTps : cur.tps;
    noteEl.textContent =
      is24 && dflashOn ? 'DFlash2 投机解码已激活：RTX 4090 D 24 GB 峰值 399 tok/s @ 256K' : cur.note;
    hotVal.textContent = cur.hotVal;
    hotBar.style.width = `${cur.hotPct}%`;
    warmVal.textContent = cur.warmVal;
    warmBar.style.width = `${cur.warmPct}%`;
    coldVal.textContent = cur.coldVal;
    coldBar.style.width = `${cur.coldPct}%`;
    kvNote.textContent = cur.kvNote;
    btns.forEach((b) => b.classList.toggle('is-active', b.dataset.polyTier === cur.id));
  };

  btns.forEach((b) =>
    b.addEventListener('click', () => {
      cur = POLY_CONFIGS[b.dataset.polyTier || '12gb'] || POLY_CONFIGS['12gb'];
      update();
    })
  );

  dflashCheck.addEventListener('change', () => {
    dflashOn = dflashCheck.checked;
    update();
  });

  update();

  let w = 580;
  let h = 256;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    w = rect.width;
    h = rect.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const dots = Array.from({ length: 18 }, (_, i) => ({ t: i / 18, lane: i % 3, spd: 0.004 + (i % 4) * 0.0012 }));
  let f = 0;

  const draw = (isStatic = true) => {
    ctx.clearRect(0, 0, w, h);
    const pad = 14;
    const splitY = h * 0.56;
    const lanes = [
      { y: 30, name: 'HOT · VRAM', color: '#171717' },
      { y: 74, name: 'WARM · RAM', color: '#525252' },
      { y: 118, name: 'COLD · NVMe', color: '#a3a3a3' },
    ];
    const mul = cur.speedMul * (dflashOn ? 1.6 : 1);
    const sx = Math.min(112, w * 0.28);
    const ex = w - pad;

    lanes.forEach((ln, idx) => {
      ctx.fillStyle = '#4d4d4d';
      ctx.font = '500 10px "Geist Mono", monospace';
      ctx.fillText(ln.name, pad, ln.y + 3);

      ctx.strokeStyle = '#e4e4e7';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(sx, ln.y);
      ctx.lineTo(ex, ln.y);
      ctx.stroke();

      for (let c = 0; c < 6; c++) {
        const cx = sx + ((c + 0.5) / 6) * (ex - sx);
        const on = Math.sin(f * 0.06 * mul + c * 1.1 + idx) > 0.35;
        ctx.fillStyle = on ? ln.color : '#ffffff';
        ctx.strokeStyle = on ? ln.color : '#d4d4d8';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(cx - 10, ln.y - 8, 20, 16, 4);
        ctx.fill();
        ctx.stroke();
      }
    });

    dots.forEach((d) => {
      if (!REDUCED_MOTION) d.t = (d.t + d.spd * mul) % 1;
      const ln = lanes[d.lane];
      ctx.beginPath();
      ctx.arc(sx + d.t * (ex - sx), ln.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#171717';
      ctx.fill();
    });

    // Divider
    ctx.strokeStyle = '#ebebeb';
    ctx.beginPath();
    ctx.moveTo(pad, splitY);
    ctx.lineTo(w - pad, splitY);
    ctx.stroke();

    // BasinKV Curve
    const top = splitY + 24;
    const bot = h - 18;
    ctx.fillStyle = '#171717';
    ctx.font = '500 10px "Geist Mono", monospace';
    ctx.fillText('BASINKV SPARSE RETENTION (128K–256K)', pad, splitY + 14);

    ctx.save();
    ctx.strokeStyle = '#c9c9c9';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pad, bot);
    ctx.lineTo(w - pad, top);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(pad, bot);
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      const x = pad + u * (w - pad * 2);
      const wave = REDUCED_MOTION ? 0 : Math.sin(u * 8 + f * 0.04) * 2;
      const y = bot - Math.pow(u, 0.35) * cur.sparseRatio * 1.9 * (bot - top) + wave;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#171717';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.lineTo(w - pad, bot);
    ctx.closePath();
    ctx.fillStyle = 'rgba(23, 23, 23, 0.08)';
    ctx.fill();

    if (!isStatic) {
      f += 1;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* =========================================================
   4. PRIVACY AIRLOCK + AIR-GAP 0 B
   ========================================================= */
const SCENES: Record<
  string,
  { bytes: number; raw: string; wire: string; sse: string; maps: Array<{ raw: string; token: string }> }
> = {
  apikey: {
    bytes: 148,
    raw: `排查发布流水线 401 错误，密钥 <span class="mark-secret">sk-live-9f8e7d6c5b4a3210</span>，并验证回调签名。`,
    wire: `排查发布流水线 401 错误，密钥 <span class="mark-token">&lt;LX_SECRET_KEY_01&gt;</span>，并验证回调签名。`,
    sse: `定位完成：Header 缺少 Bearer 前缀。已在易失 RAM 原位回填 <span class="mark-secret">sk-live-9f8e7d6c5b4a3210</span>。`,
    maps: [
      { raw: 'sk-live-9f8e7d6c5b4a3210', token: '<LX_SECRET_KEY_01>' },
      { raw: 'webhook_hmac_prod', token: '<LX_VAULT_REF_02>' },
    ],
  },
  intranet: {
    bytes: 162,
    raw: `分析内网网关 <span class="mark-secret">10.24.8.19:8443</span> TLS 超时，并核对备节点 <span class="mark-secret">10.24.8.20</span> 路由。`,
    wire: `分析内网网关 <span class="mark-token">&lt;LX_IPV4_01&gt;:8443</span> TLS 超时，并核对备节点 <span class="mark-token">&lt;LX_IPV4_02&gt;</span> 路由。`,
    sse: `已定位 MTU 分片丢包，生成针对 <span class="mark-secret">10.24.8.19:8443</span> 与 <span class="mark-secret">10.24.8.20</span> 的本机补丁。`,
    maps: [
      { raw: '10.24.8.19', token: '<LX_IPV4_01>' },
      { raw: '10.24.8.20', token: '<LX_IPV4_02>' },
    ],
  },
  codename: {
    bytes: 154,
    raw: `汇总 <span class="mark-secret">Project-Phoenix</span> 芯片流片排期，并同步至 <span class="mark-secret">Q4-Tapeout-Spec.md</span>。`,
    wire: `汇总 <span class="mark-token">&lt;LX_CODENAME_01&gt;</span> 芯片流片排期，并同步至 <span class="mark-token">&lt;LX_DOC_02&gt;</span>。`,
    sse: `已完成 <span class="mark-secret">Project-Phoenix</span> 里程碑核对，并写入本机 <span class="mark-secret">Q4-Tapeout-Spec.md</span> Memory Wiki。`,
    maps: [
      { raw: 'Project-Phoenix', token: '<LX_CODENAME_01>' },
      { raw: 'Q4-Tapeout-Spec.md', token: '<LX_DOC_02>' },
    ],
  },
};

function initAirlock() {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-scene]'));
  const toggleBtn = document.getElementById('airgap-toggle') as HTMLButtonElement | null;
  const toggleLabel = document.getElementById('airgap-label');
  const replayBtn = document.getElementById('airlock-replay');
  const frameEl = document.getElementById('airlock-frame');
  const modeTag = document.getElementById('airlock-mode-tag');
  const badgeEl = document.getElementById('airlock-badge');
  const egressStatus = document.getElementById('airlock-egress-status');
  const rawEl = document.getElementById('airlock-raw');
  const mapEl = document.getElementById('airlock-maps');
  const wireEl = document.getElementById('airlock-wire');
  const sseEl = document.getElementById('airlock-sse');
  const auditCell = document.getElementById('audit-egress-cell');
  const auditVal = document.getElementById('audit-egress-val');

  if (!toggleBtn || !rawEl || !mapEl || !wireEl || !sseEl) return;

  let curScene = 'apikey';
  let airgap = false;

  const render = (animate = false) => {
    const sc = SCENES[curScene] || SCENES.apikey;
    tabs.forEach((t) => {
      const act = t.dataset.scene === curScene;
      t.classList.toggle('is-active', act);
      t.setAttribute('aria-selected', String(act));
    });

    rawEl.innerHTML = sc.raw;
    mapEl.innerHTML = sc.maps
      .map((m) => `<div class="map-item"><span>${esc(m.raw)}</span><strong>⇄ ${esc(m.token)}</strong></div>`)
      .join('');

    toggleBtn.setAttribute('aria-checked', String(airgap));
    frameEl?.classList.toggle('is-airgap', airgap);
    auditCell?.classList.toggle('is-locked', airgap);

    if (airgap) {
      if (toggleLabel) toggleLabel.textContent = 'Air-Gap 0 B 纯本地硬锁：已启用';
      if (modeTag) modeTag.textContent = 'AIR-GAP HARDLOCK · 4 LOCAL PROCESSES';
      if (badgeEl) badgeEl.textContent = '0 B EGRESS';
      if (egressStatus) egressStatus.textContent = '当前公网出站：0 B（四进程纯本地硬锁）';
      if (auditVal) auditVal.textContent = '0 B (硬阻断)';
      wireEl.innerHTML = `<span class="mark-secret">AIR-GAP 0 B</span> 公网出站套接字已硬阻断，请求自动切换至本机 PolyStrata 推理。`;
      sseEl.innerHTML = `<span class="mark-token">LOCAL ONLY</span> 四进程纯本地闭环完成回答，全程 0 B 离开本机。`;
    } else {
      if (toggleLabel) toggleLabel.textContent = '开启 Air-Gap 0 B 纯本地硬锁';
      if (modeTag) modeTag.textContent = 'VOLATILE RAM AIRLOCK · ACTIVE';
      if (badgeEl) badgeEl.textContent = 'SSE 0.3ms 还原';
      if (egressStatus) egressStatus.textContent = `当前公网出站：${sc.bytes} B (仅占位符)`;
      if (auditVal) auditVal.textContent = `${sc.bytes} B (脱敏占位)`;
      wireEl.innerHTML = sc.wire;
      sseEl.innerHTML = sc.sse;
    }

    if (animate && !REDUCED_MOTION) {
      gsap.fromTo([wireEl, sseEl], { opacity: 0.35, y: 5 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.1 });
    }
  };

  tabs.forEach((t) =>
    t.addEventListener('click', () => {
      curScene = t.dataset.scene || 'apikey';
      render(true);
    })
  );
  toggleBtn.addEventListener('click', () => {
    airgap = !airgap;
    render(true);
  });
  replayBtn?.addEventListener('click', () => render(true));
  render(false);
}

/* =========================================================
   5. BENCHMARKS TABLE + LOCOMO + LINGER BENCHMARK
   ========================================================= */
const HW_TIERS = [
  { platform: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, score: 31.5, equiv: '≈ Gemini 2.5 Pro' },
  { platform: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: 53.4, equiv: '≈ Claude Sonnet 4.6' },
  { platform: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, score: 54.2, equiv: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, score: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, score: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: 58.8, equiv: '≈ Claude Opus 4.6' },
];

const LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, leader: true },
  { name: 'Zep', val: 94.7, leader: false },
  { name: 'Mem0', val: 92.5, leader: false },
  { name: 'Hindsight', val: 92.0, leader: false },
  { name: 'GPT-4o-mini', val: 72.9, leader: false },
  { name: 'OpenAI Memory', val: 52.9, leader: false },
];

const LINGER_BENCH = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, label: '55.6% (20/36)', leader: true },
  { name: 'GPT-5.6-Sol', val: 41.7, label: '41.7%', leader: false },
  { name: 'GPT-5.6-Luna', val: 22.2, label: '22.2%', leader: false },
];

function initBenchmarks() {
  const tbody = document.getElementById('hw-table-body');
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]'));
  const locomoEl = document.getElementById('locomo-bars');
  const lingerEl = document.getElementById('linger-bars');

  const renderRows = (filter: string) => {
    if (!tbody) return;
    const rows = filter === 'all' ? HW_TIERS : HW_TIERS.filter((r) => r.platform === filter);
    tbody.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, Math.round((r.tps / 130) * 100));
        return `
          <tr>
            <td class="td-hw">${r.tier}</td>
            <td class="td-model">${r.model}</td>
            <td>
              <div class="td-tps-wrap">
                <span>${r.tps} tok/s</span>
                <div class="td-bar"><div class="td-bar__fill" style="width:${pct}%"></div></div>
              </div>
            </td>
            <td class="mono-sm">${r.score}</td>
            <td><span class="badge-popular">${r.equiv}</span></td>
          </tr>
        `;
      })
      .join('');
    filterBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.hwFilter === filter));
  };

  filterBtns.forEach((b) => b.addEventListener('click', () => renderRows(b.dataset.hwFilter || 'all')));
  renderRows('all');

  if (locomoEl) {
    locomoEl.innerHTML = LOCOMO.map(
      (d) => `
        <div class="t-bar">
          <div class="t-bar__head">
            <span>${d.name}</span>
            <span class="mono-sm">${d.val.toFixed(1)}%</span>
          </div>
          <div class="t-bar__track">
            <div class="t-bar__fill ${d.leader ? 'is-leader' : ''}" style="width:${d.val}%"></div>
          </div>
        </div>
      `
    ).join('');
  }

  if (lingerEl) {
    lingerEl.innerHTML = LINGER_BENCH.map(
      (d) => `
        <div class="t-bar">
          <div class="t-bar__head">
            <span>${d.name}</span>
            <span class="mono-sm">${d.label}</span>
          </div>
          <div class="t-bar__track">
            <div class="t-bar__fill ${d.leader ? 'is-leader' : ''}" style="width:${(d.val / 60) * 100}%"></div>
          </div>
        </div>
      `
    ).join('');
  }
}

/* =========================================================
   6. INSTALL + DRY-RUN + SHA-256 PAYLOAD LOCK
   ========================================================= */
const OS_INFO: Record<string, { cmd: string; meta: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'Apple Silicon 原生 .dmg · 免 sudo · 强制 SHA-256 校验 · 升级完整保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    meta: 'Windows x64 setup.exe / portable.zip · 内置 PowerShell & Git Bash（无需 WSL）· 免 UAC',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'Linux x64 原生 .tar.gz / Docker Compose · 免 sudo · 支持 LINGERX_DRY_RUN=1',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/#downloads (Android .apk / iOS TestFlight)',
    meta: 'Android .apk + iOS TestFlight · 局域网端到端加密直连你的桌面 LingerX 节点',
  },
};

const DRYRUN_STEPS = [
  '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  '[1/4] Edge verification via Cloudflare Worker (Fail-Closed)...',
  '[2/4] Pinned Ed25519 key: a567f3d300e29dcfae274629...151f2c ✓ MATCH',
  '[3/4] v0.13.0 manifest signature & SHA-256 checksum OK (0.16 ms)',
  '[4/4] DRY_RUN=1 passed: 0 writes · ~/.lingerx intact · READY',
];

async function sha256Hex(text: string): Promise<string> {
  try {
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // fallback
  }
  let h1 = 0xdeadbeef ^ text.length;
  let h2 = 0x41c6ce57 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  const p = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  return (p(h1) + p(h2) + p(h1 ^ h2) + p(h1 + h2)).repeat(2).slice(0, 64);
}

function initInstallAndApproval() {
  const osBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-os]'));
  const cmdEl = document.getElementById('install-cmd');
  const metaEl = document.getElementById('install-meta');
  const copyBtn = document.getElementById('copy-cmd-btn');
  const dryBtn = document.getElementById('run-dryrun-btn');
  const dryPre = document.getElementById('dryrun-pre');

  let osKey = 'macos';
  const selectOs = (os: string) => {
    osKey = os;
    const item = OS_INFO[os] || OS_INFO.macos;
    if (cmdEl) cmdEl.textContent = item.cmd;
    if (metaEl) metaEl.textContent = item.meta;
    osBtns.forEach((b) => {
      const act = b.dataset.os === os;
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', String(act));
    });
  };
  osBtns.forEach((b) => b.addEventListener('click', () => selectOs(b.dataset.os || 'macos')));
  selectOs('macos');

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(OS_INFO[osKey]?.cmd || '');
    } catch {
      // ignore
    }
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => (copyBtn.textContent = '复制命令'), 1500);
  });

  let timer: number | null = null;
  const playDryRun = (instant = false) => {
    if (!dryPre) return;
    if (timer) window.clearInterval(timer);
    if (instant || REDUCED_MOTION) {
      dryPre.textContent = DRYRUN_STEPS.join('\n');
      return;
    }
    dryPre.textContent = '';
    let i = 0;
    timer = window.setInterval(() => {
      dryPre.textContent = DRYRUN_STEPS.slice(0, i + 1).join('\n');
      i += 1;
      if (i >= DRYRUN_STEPS.length && timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }, 240);
  };
  dryBtn?.addEventListener('click', () => playDryRun(false));
  playDryRun(true);

  const CLEAN = `{\n  "action": "git.push_signed_release",\n  "remote": "origin/main",\n  "airlock_verified": true,\n  "secrets_exposed": 0\n}`;
  const TAMPERED = `{\n  "action": "git.push_signed_release",\n  "remote": "origin/evil",\n  "airlock_verified": true,\n  "secrets_exposed": 0\n}`;

  const card = document.getElementById('approval-card');
  const badge = document.getElementById('approval-badge');
  const metaCount = document.getElementById('payload-meta');
  const payloadEl = document.getElementById('approval-payload');
  const expectedEl = document.getElementById('expected-hash');
  const liveEl = document.getElementById('live-hash');
  const statusEl = document.getElementById('hash-status');
  const approveBtn = document.getElementById('approve-btn');
  const tamperBtn = document.getElementById('tamper-btn');
  const noteEl = document.getElementById('approval-note');

  if (!card || !badge || !payloadEl || !expectedEl || !liveEl || !statusEl || !approveBtn || !tamperBtn || !noteEl) {
    return;
  }

  let expectedHash = '';
  let tampered = false;

  const sync = async () => {
    const active = tampered ? TAMPERED : CLEAN;
    payloadEl.textContent = active;
    if (!expectedHash) expectedHash = await sha256Hex(CLEAN);
    const liveHash = await sha256Hex(active);
    expectedEl.textContent = expectedHash;
    liveEl.textContent = liveHash;

    const ok = expectedHash === liveHash;
    if (metaCount) metaCount.textContent = ok ? `${active.length} bytes · intact` : `${active.length} bytes · 1-byte tampered`;
    card.classList.toggle('is-tampered', !ok);
    payloadEl.classList.toggle('is-tampered', !ok);
    liveEl.classList.toggle('is-mismatch', !ok);
    statusEl.textContent = ok ? 'HASH MATCH' : 'MISMATCH · FAIL-CLOSED';

    if (!ok) {
      badge.textContent = '已熔断 · FAIL-CLOSED';
      tamperBtn.textContent = '恢复原始载荷';
      noteEl.className = 'approval-note is-blocked';
      noteEl.textContent = '[FAIL-CLOSED] 检测到 1-Byte 篡改，SHA-256 校验失败，外发动作已被熔断阻断。';
    } else {
      badge.textContent = '待人工审批';
      tamperBtn.textContent = '模拟 1-Byte 篡改熔断';
      noteEl.className = 'approval-note';
      noteEl.textContent = '校验一致：Expected 与 Live SHA-256 完全匹配，可安全批准放行。';
    }
  };

  approveBtn.addEventListener('click', () => {
    if (tampered) {
      noteEl.className = 'approval-note is-blocked';
      noteEl.textContent = '[DENIED] 拒绝放行：当前载荷 SHA-256 摘要不匹配，请先恢复原始载荷。';
      return;
    }
    badge.textContent = '已批准 · 签发放行';
    noteEl.className = 'approval-note is-approved';
    noteEl.textContent = `[APPROVED] SHA-256 (${expectedHash.slice(0, 16)}…) 核验通过，已一次性签发执行令牌。`;
  });

  tamperBtn.addEventListener('click', () => {
    tampered = !tampered;
    sync();
  });

  sync();
}

function initScrollMotion() {
  if (REDUCED_MOTION) return;
  gsap.utils.toArray<HTMLElement>('.feature-card, .video-frame, .pricing-grid').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 16 },
      {
        y: 0,
        duration: 0.5,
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
  initNavHairline();
  initHeroComposer();
  initPolyStrata();
  initAirlock();
  initBenchmarks();
  initInstallAndApproval();
  initScrollMotion();
});

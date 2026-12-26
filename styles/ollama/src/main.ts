import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------------------------------
 * 1. HERO MONOCHROME INK MATRIX CANVAS (Zero gradients, pure README ink)
 * --------------------------------------------------------- */
function initHeroInkCanvas(): void {
  const canvas = document.getElementById('hero-ink-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let rafId = 0;
  const packets: Array<{ lane: number; x: number; speed: number; len: number; dir: number }> = [];

  function resize() {
    const rect = canvas!.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(300, rect.width);
    height = Math.max(100, rect.height);
    canvas!.width = Math.round(width * dpr);
    canvas!.height = Math.round(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

    packets.length = 0;
    const lanes = 5;
    for (let i = 0; i < 16; i++) {
      packets.push({
        lane: i % lanes,
        x: Math.random() * width,
        speed: 0.45 + (i % 4) * 0.25,
        len: 18 + (i % 3) * 14,
        dir: i % 2 === 0 ? 1 : -1,
      });
    }
  }

  function draw(t: number) {
    ctx!.clearRect(0, 0, width, height);
    const lanes = 5;
    const padY = 18;
    const stepY = (height - padY * 2) / (lanes - 1);

    // Subtle monochrome dot grid + horizontal hairline tracks
    for (let l = 0; l < lanes; l++) {
      const y = padY + l * stepY;
      ctx!.strokeStyle = '#efefef';
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.moveTo(0, y);
      ctx!.lineTo(width, y);
      ctx!.stroke();

      ctx!.fillStyle = '#d4d4d4';
      for (let x = 14; x < width; x += 28) {
        if (Math.abs(x - width / 2) < 58) continue;
        ctx!.fillRect(x, y - 1, 2, 2);
      }
    }

    // Traveling monochrome token dashes
    for (const p of packets) {
      if (!prefersReducedMotion) {
        p.x += p.speed * p.dir;
        if (p.x > width + 30) p.x = -30;
        if (p.x < -30) p.x = width + 30;
      }
      const y = padY + p.lane * stepY;
      const distCenter = Math.abs(p.x - width / 2);
      if (distCenter < 52) continue;
      const alpha = Math.min(1, (distCenter - 52) / 140);
      ctx!.strokeStyle = `rgba(0,0,0,${(0.18 + 0.42 * alpha).toFixed(2)})`;
      ctx!.lineWidth = 1.6;
      ctx!.beginPath();
      ctx!.moveTo(p.x, y);
      ctx!.lineTo(p.x + p.len, y);
      ctx!.stroke();

      ctx!.fillStyle = '#000000';
      ctx!.fillRect(p.dir > 0 ? p.x + p.len : p.x, y - 1.5, 3, 3);
    }

    // Center quiet pulse ring around mascot
    const pulse = prefersReducedMotion ? 0 : (Math.sin(t * 0.0022) + 1) * 0.5;
    ctx!.strokeStyle = '#e5e5e5';
    ctx!.lineWidth = 1;
    ctx!.beginPath();
    ctx!.arc(width / 2, height / 2, 47 + pulse * 4, 0, Math.PI * 2);
    ctx!.stroke();

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(draw);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  if (prefersReducedMotion) {
    draw(0);
  } else {
    rafId = requestAnimationFrame(draw);
  }
  window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
}

/* ---------------------------------------------------------
 * 2. HERO TERMINAL PRESETS & SEARCH PILL
 * --------------------------------------------------------- */
const TERM_PRESETS: Record<string, { title: string; html: string }> = {
  polystrata: {
    title: 'lingerx — polystrata (rtx 3060 12 gb + 64 gb ram)',
    html: `<span class="term-mute"># 消费级 12 GB 显卡协同 64 GB 内存直跑 125B Claude 级模型</span>
$ lingerx launch --model Qwen3.8-Flash-Next --polystrata --basinkv 128k
<span class="term-strong">[polystrata]</span> hot-experts: GPU VRAM 11.4 GB · warm: RAM 42.8 GB · cold: NVMe 0-block
<span class="term-strong">[basinkv]</span>    sparse offload active · context=128K · cost=¥0.00 / 1M tokens
<span class="term-strong">[ready]</span>      streaming at 45.5 tok/s · agents linked: claude-code, codex, pi`,
  },
  airgap: {
    title: 'lingerx — privacy airlock (air-gap 0 b mode)',
    html: `<span class="term-mute"># 四进程纯本地硬锁，所有公网出站流量归零 0 B</span>
$ lingerx airlock --mode air-gap --verify-egress
<span class="term-strong">[airlock]</span>    volatile RAM scrubber armed · disk-write=DISABLED
<span class="term-strong">[firewall]</span>   egress blocked: herdr-core (0 B), wiki (0 B), vault (0 B), proxy (0 B)
<span class="term-strong">[vault]</span>      Fill-Not-Reveal active · SHA-256 hash lock enforced on outbound`,
  },
  wiki: {
    title: 'lingerx — memory wiki & another me (locomo 95.0%)',
    html: `<span class="term-mute"># 告诉一个助手，全员都知道 · 纯文本 Markdown 知识图谱</span>
$ lingerx wiki sync --dream --quiet-contract
<span class="term-strong">[wiki]</span>       indexed 1,428 markdown nodes · grep-ready · zero vendor lock-in
<span class="term-strong">[locomo]</span>     recall score 95.0% (vs Zep 94.7% · Mem0 92.5% · OpenAI Memory 52.9%)
<span class="term-strong">[dreaming]</span>   quiet automation contract: no delta detected → 0 tokens spent`,
  },
};

function initHeroTerminal(): void {
  const out = document.getElementById('hero-term-output');
  const title = document.getElementById('hero-term-title');
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-term-preset]'));
  if (!out || !title) return;

  const setPreset = (key: string) => {
    const preset = TERM_PRESETS[key] || TERM_PRESETS.polystrata;
    title.textContent = preset.title;
    out.innerHTML = preset.html;
    buttons.forEach((btn) => {
      const active = btn.dataset.termPreset === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => setPreset(btn.dataset.termPreset || 'polystrata'));
  });
  setPreset('polystrata');
}

function initSearchPill(): void {
  const input = document.getElementById('model-search') as HTMLInputElement | null;
  const dropdown = document.getElementById('search-dropdown');
  if (!input || !dropdown) return;

  const items = [
    { label: 'Qwen3.8-Flash-Next (125B · 12 GB 45.5 tok/s)', meta: '#polystrata', target: '#polystrata' },
    { label: 'Qwen4-35B-A3B (8 GB 82-94 tok/s @ 128K)', meta: '#polystrata', target: '#polystrata' },
    { label: 'RTX 4090 D 24 GB + DFlash2 (399 tok/s)', meta: '#polystrata', target: '#polystrata' },
    { label: 'Privacy Airlock · Air-Gap 0 B 纯本地硬锁', meta: '#airlock', target: '#airlock' },
    { label: 'LoCoMo 95.0% 个人记忆 Wiki', meta: '#benchmarks', target: '#benchmarks' },
    { label: 'Inkling 2 Mini · Linger Benchmark 55.6% (20/36)', meta: '#benchmarks', target: '#benchmarks' },
    { label: 'LINGERX_DRY_RUN=1 · Ed25519 Fail-Closed 验签', meta: '#install', target: '#install' },
    { label: 'SHA-256 载荷哈希锁审批卡', meta: '#install', target: '#install' },
  ];

  const render = (q: string) => {
    const term = q.trim().toLowerCase();
    const matches = term ? items.filter((it) => it.label.toLowerCase().includes(term)) : items.slice(0, 5);
    dropdown.innerHTML = '';
    if (!matches.length) {
      dropdown.innerHTML = `<div class="search-result-item"><span>未找到匹配项</span><span class="search-result-meta">ESC</span></div>`;
      return;
    }
    matches.forEach((m) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'search-result-item';
      btn.innerHTML = `<span>${m.label}</span><span class="search-result-meta">${m.meta}</span>`;
      btn.addEventListener('click', () => {
        dropdown.hidden = true;
        input.value = '';
        document.querySelector(m.target)?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
      dropdown.appendChild(btn);
    });
  };

  input.addEventListener('focus', () => {
    render(input.value);
    dropdown.hidden = false;
  });
  input.addEventListener('input', () => {
    render(input.value);
    dropdown.hidden = false;
  });
  document.addEventListener('click', (e) => {
    if (!input.closest('.nav-search-wrap')?.contains(e.target as Node)) {
      dropdown.hidden = true;
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== input && !(document.activeElement instanceof HTMLInputElement)) {
      e.preventDefault();
      input.focus();
    } else if (e.key === 'Escape') {
      dropdown.hidden = true;
      input.blur();
    }
  });
}

/* ---------------------------------------------------------
 * 3. MODULE 1: POLYSTRATA MoE + BASINKV ROUTER (#polystrata)
 * --------------------------------------------------------- */
interface PolyTier {
  id: string;
  cmd: string;
  tps: string;
  tpsBoost?: string;
  tpsNum: number;
  tpsBoostNum?: number;
  model: string;
  ctx: string;
  vram: string;
  ram: string;
  nvme: string;
  hotRatio: number;
  warmRatio: number;
  coldRatio: number;
  kvCompression: number;
}

const POLY_TIERS: Record<string, PolyTier> = {
  gpu8: {
    id: 'gpu8',
    cmd: 'polystrata-router --model Qwen4-35B-A3B --vram 8gb --basinkv 128k',
    tps: '82–94 tok/s',
    tpsNum: 88,
    model: 'Qwen4-35B-A3B',
    ctx: '128K 稀疏卸载',
    vram: '7.6 / 8 GB · 4 路激活热专家驻留',
    ram: '32 GB 协同 · 温专家低延迟预取',
    nvme: '冷专家按需零阻塞调入 · KV 节省 76%',
    hotRatio: 0.62,
    warmRatio: 0.28,
    coldRatio: 0.1,
    kvCompression: 0.24,
  },
  gpu12: {
    id: 'gpu12',
    cmd: 'polystrata-router --model Qwen3.8-Flash-Next --tier rtx3060-12g --ram 64g',
    tps: '45.5 tok/s',
    tpsNum: 45.5,
    model: 'Qwen3.8-Flash-Next (125B)',
    ctx: '128K 稀疏卸载',
    vram: '11.4 / 12 GB · 路由热专家常驻',
    ram: '64 GB 协同 · 温专家异步预取',
    nvme: '冷专家零阻塞调入 · KV 节省 78%',
    hotRatio: 0.44,
    warmRatio: 0.41,
    coldRatio: 0.15,
    kvCompression: 0.22,
  },
  gpu24: {
    id: 'gpu24',
    cmd: 'polystrata-router --model Qwen4-35B-A3B --tier rtx4090d-24g --basinkv 256k',
    tps: '131–191 tok/s',
    tpsBoost: '399 tok/s (DFlash2)',
    tpsNum: 168,
    tpsBoostNum: 399,
    model: 'Qwen4-35B-A3B · RTX 4090 D',
    ctx: '256K 稀疏卸载',
    vram: '22.1 / 24 GB · 全热专家高速驻留',
    ram: '64 GB 协同 · DFlash2 投机草稿缓冲',
    nvme: '256K BasinKV 稀疏压降 · 峰值 399 tok/s',
    hotRatio: 0.78,
    warmRatio: 0.17,
    coldRatio: 0.05,
    kvCompression: 0.19,
  },
  m5: {
    id: 'm5',
    cmd: 'polystrata-router --model Qwen4-35B-A3B --apple-silicon m5-ultra --basinkv 256k',
    tps: '105 tok/s',
    tpsNum: 105,
    model: 'Apple M5 Ultra Unified',
    ctx: '256K 稳定长上下文',
    vram: '统一高带宽内存 · 零 PCIe 拷贝开销',
    ram: 'Metal 稀疏注意力内核直连',
    nvme: '冷层几乎零换入 · 256K 恒定 105 tok/s',
    hotRatio: 0.84,
    warmRatio: 0.14,
    coldRatio: 0.02,
    kvCompression: 0.21,
  },
};

function initPolyStrata(): void {
  const canvas = document.getElementById('poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const cmdEl = document.getElementById('poly-cmd-line')!;
  const tpsEl = document.getElementById('poly-tps')!;
  const modelEl = document.getElementById('poly-model')!;
  const ctxEl = document.getElementById('poly-ctx')!;
  const vramEl = document.getElementById('poly-vram')!;
  const ramEl = document.getElementById('poly-ram')!;
  const nvmeEl = document.getElementById('poly-nvme')!;
  const dflashBtn = document.getElementById('dflash-toggle') as HTMLButtonElement;
  const tierButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]'));

  let activeTier: PolyTier = POLY_TIERS.gpu12;
  let dflashOn = false;
  let width = 0;
  let height = 0;
  let rafId = 0;
  const pulses = Array.from({ length: 24 }, (_, i) => ({
    track: i % 3,
    t: Math.random(),
    speed: 0.004 + (i % 5) * 0.0014,
  }));

  function updateUI() {
    const isBoost = activeTier.id === 'gpu24' && dflashOn;
    cmdEl.textContent = isBoost ? `${activeTier.cmd} --dflash2` : activeTier.cmd;
    tpsEl.textContent = isBoost && activeTier.tpsBoost ? activeTier.tpsBoost : activeTier.tps;
    modelEl.textContent = activeTier.model;
    ctxEl.textContent = activeTier.ctx;
    vramEl.textContent = activeTier.vram;
    ramEl.textContent = activeTier.ram;
    nvmeEl.textContent = activeTier.nvme;

    dflashBtn.hidden = activeTier.id !== 'gpu24';
    dflashBtn.classList.toggle('is-active', dflashOn);
    dflashBtn.setAttribute('aria-pressed', String(dflashOn));
    dflashBtn.textContent = dflashOn ? 'DFlash2 投机解码：开启 (399 tok/s)' : 'DFlash2 投机解码：关闭';

    tierButtons.forEach((b) => {
      const active = b.dataset.polyTier === activeTier.id;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
  }

  tierButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.polyTier || 'gpu12';
      activeTier = POLY_TIERS[id] || POLY_TIERS.gpu12;
      if (id !== 'gpu24') dflashOn = false;
      updateUI();
    });
  });

  dflashBtn.addEventListener('click', () => {
    dflashOn = !dflashOn;
    updateUI();
  });

  function resize() {
    const rect = canvas!.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(300, rect.width);
    height = Math.max(220, rect.height);
    canvas!.width = Math.round(width * dpr);
    canvas!.height = Math.round(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function render(now: number) {
    ctx!.clearRect(0, 0, width, height);
    const splitX = width > 620 ? width * 0.57 : width - 20;
    const pad = 20;

    // Left Zone: 3 Expert Routing Tracks (Hot / Warm / Cold)
    const tracks = [
      { label: 'HOT · GPU VRAM', ratio: activeTier.hotRatio, y: 54 },
      { label: 'WARM · SYSTEM RAM', ratio: activeTier.warmRatio, y: 124 },
      { label: 'COLD · NVMe 0-BLOCK', ratio: activeTier.coldRatio, y: 194 },
    ];

    ctx!.font = '500 11px ui-monospace, Menlo, Consolas, monospace';
    ctx!.fillStyle = '#737373';
    ctx!.fillText('POLYSTRATA MoE EXPERT ROUTING', pad, 24);

    const speedMult = activeTier.id === 'gpu24' && dflashOn ? 2.4 : activeTier.tpsNum / 55;

    tracks.forEach((tr, idx) => {
      const x0 = pad;
      const x1 = splitX - 24;
      const trackW = Math.max(120, x1 - x0);

      // Label + percentage
      ctx!.fillStyle = idx === 0 ? '#000000' : '#525252';
      ctx!.fillText(`${tr.label}`, x0, tr.y - 10);
      ctx!.fillStyle = '#737373';
      const pctText = `${Math.round(tr.ratio * 100)}%`;
      ctx!.fillText(pctText, x1 - 30, tr.y - 10);

      // Base hairline track
      ctx!.strokeStyle = '#d4d4d4';
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.moveTo(x0, tr.y + 8);
      ctx!.lineTo(x1, tr.y + 8);
      ctx!.stroke();

      // Utilization bar (flat monochrome)
      ctx!.fillStyle = idx === 0 ? '#000000' : idx === 1 ? '#525252' : '#a3a3a3';
      ctx!.fillRect(x0, tr.y + 5, trackW * tr.ratio, 6);

      // Expert slot ticks
      for (let s = 0; s < 8; s++) {
        const sx = x0 + (trackW / 8) * s;
        ctx!.fillStyle = '#e5e5e5';
        ctx!.fillRect(sx, tr.y + 15, Math.max(6, trackW / 8 - 6), 3);
      }
    });

    // Animated token pulses along tracks
    for (const p of pulses) {
      if (!prefersReducedMotion) {
        p.t = (p.t + p.speed * speedMult) % 1;
      }
      const tr = tracks[p.track];
      const x0 = pad;
      const x1 = splitX - 24;
      const px = x0 + (x1 - x0) * p.t;
      ctx!.fillStyle = p.track === 0 ? '#000000' : '#525252';
      ctx!.beginPath();
      ctx!.arc(px, tr.y + 8, p.track === 0 ? 3.5 : 2.5, 0, Math.PI * 2);
      ctx!.fill();
    }

    // Right Zone: BasinKV Sparse Context Curve (on desktop/tablet widths)
    if (width > 620) {
      const gx = splitX + 8;
      const gw = width - gx - pad;
      const gy = 48;
      const gh = height - 86;

      ctx!.strokeStyle = '#e5e5e5';
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.moveTo(splitX - 6, 16);
      ctx!.lineTo(splitX - 6, height - 16);
      ctx!.stroke();

      ctx!.fillStyle = '#737373';
      ctx!.fillText('BASINKV SPARSE KV CURVE', gx, 24);

      // Axes
      ctx!.strokeStyle = '#d4d4d4';
      ctx!.beginPath();
      ctx!.moveTo(gx, gy);
      ctx!.lineTo(gx, gy + gh);
      ctx!.lineTo(gx + gw, gy + gh);
      ctx!.stroke();

      // Dense KV baseline (dashed gray)
      ctx!.save();
      ctx!.setLineDash([4, 4]);
      ctx!.strokeStyle = '#a3a3a3';
      ctx!.lineWidth = 1.4;
      ctx!.beginPath();
      ctx!.moveTo(gx, gy + gh - 8);
      ctx!.lineTo(gx + gw, gy + 12);
      ctx!.stroke();
      ctx!.restore();

      // BasinKV sparse curve (solid pure black)
      ctx!.strokeStyle = '#000000';
      ctx!.lineWidth = 2;
      ctx!.beginPath();
      const wave = prefersReducedMotion ? 0 : Math.sin(now * 0.003) * 2.5;
      const steps = 28;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = gx + gw * u;
        const sparseY = gy + gh - 12 - Math.pow(u, 0.55) * gh * activeTier.kvCompression * 2.1 + wave * u;
        if (i === 0) ctx!.moveTo(x, sparseY);
        else ctx!.lineTo(x, sparseY);
      }
      ctx!.stroke();

      // Labels
      ctx!.fillStyle = '#a3a3a3';
      ctx!.fillText('Dense KV (OOM)', gx + gw - 102, gy + 10);
      ctx!.fillStyle = '#000000';
      ctx!.fillText('BasinKV Sparse', gx + gw - 98, gy + gh - gh * activeTier.kvCompression * 2.1 - 18);
      ctx!.fillStyle = '#737373';
      ctx!.fillText('0K', gx, gy + gh + 16);
      ctx!.fillText(activeTier.ctx.includes('256K') ? '256K' : '128K', gx + gw - 30, gy + gh + 16);
    }

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(render);
    }
  }

  updateUI();
  resize();
  window.addEventListener('resize', resize);
  if (prefersReducedMotion) render(0);
  else rafId = requestAnimationFrame(render);
  window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
}

/* ---------------------------------------------------------
 * 4. MODULE 2: PRIVACY AIRLOCK + AIR-GAP 0 B (#airlock)
 * --------------------------------------------------------- */
interface AirlockScene {
  rawHtml: string;
  maskedHtml: string;
  restoredHtml: string;
  egress: string;
}

const AIRLOCK_SCENES: Record<string, AirlockScene> = {
  apikey: {
    rawHtml:
      'curl -H "Authorization: Bearer <span class="tok-secret">sk-live-9f8a2c7b1e44d09a</span>" https://api.internal/v1/deploy',
    maskedHtml:
      'curl -H "Authorization: Bearer <span class="tok-placeholder">«AIRLOCK_KEY_01»</span>" https://api.internal/v1/deploy',
    restoredHtml:
      '已生成部署脚本并校验鉴权头：<span class="tok-secret">sk-live-9f8a2c7b1e44d09a</span>（SSE 流式原位还原，云端未接触明文）',
    egress: '412 B',
  },
  ip: {
    rawHtml:
      '检查核心数据库主节点 <span class="tok-secret">10.24.8.19</span>:5432 的 WAL 归档延迟并输出修复命令。',
    maskedHtml:
      '检查核心数据库主节点 <span class="tok-placeholder">«AIRLOCK_IP_01»</span>:5432 的 WAL 归档延迟并输出修复命令。',
    restoredHtml:
      '建议在 <span class="tok-secret">10.24.8.19</span> 上执行 <code>pg_stat_archiver</code> 检查，并设置 <code>archive_timeout=60s</code>。',
    egress: '368 B',
  },
  codename: {
    rawHtml:
      '总结机密项目 <span class="tok-secret">PROJECT-HELIOS-Q4</span> 的并购尽调风险清单并起草纪要。',
    maskedHtml:
      '总结机密项目 <span class="tok-placeholder">«AIRLOCK_PROJ_01»</span> 的并购尽调风险清单并起草纪要。',
    restoredHtml:
      '<span class="tok-secret">PROJECT-HELIOS-Q4</span> 尽调纪要已生成：3 项法务条款与 2 项财务对赌已在本机 Markdown Wiki 归档。',
    egress: '486 B',
  },
};

function initAirlock(): void {
  const card = document.getElementById('airlock-card')!;
  const rawEl = document.getElementById('airlock-raw')!;
  const maskedEl = document.getElementById('airlock-masked')!;
  const restoredEl = document.getElementById('airlock-restored')!;
  const egressEl = document.getElementById('egress-bytes')!;
  const midTitle = document.getElementById('airlock-mid-title')!;
  const midTag = document.getElementById('airlock-mid-tag')!;
  const outTitle = document.getElementById('airlock-out-title')!;
  const latencyEl = document.getElementById('airlock-latency')!;
  const wireOut = document.getElementById('wire-badge-out')!;
  const wireIn = document.getElementById('wire-badge-in')!;
  const toggleBtn = document.getElementById('airgap-toggle') as HTMLButtonElement;
  const toggleText = document.getElementById('airgap-btn-text')!;
  const auditNote = document.getElementById('audit-mode-note')!;
  const auditBytesEls = Array.from(document.querySelectorAll<HTMLElement>('.audit-bytes'));
  const sceneButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-airlock-scene]'));

  let currentScene = 'apikey';
  let airGap = false;

  const render = () => {
    const s = AIRLOCK_SCENES[currentScene] || AIRLOCK_SCENES.apikey;
    rawEl.innerHTML = s.rawHtml;

    if (airGap) {
      card.classList.add('is-airgap');
      toggleBtn.classList.add('is-locked');
      toggleBtn.setAttribute('aria-pressed', 'true');
      toggleText.textContent = 'Air-Gap 0 B 硬锁已开启（点击解除）';
      egressEl.textContent = '0 B';
      wireOut.textContent = '公网已熔断';
      wireIn.textContent = '纯本地路由';
      midTitle.textContent = '02 · 公网出站通道（硬阻断）';
      midTag.textContent = '0 B Egress';
      maskedEl.innerHTML =
        '<span class="tok-placeholder">[AIR-GAP LOCKED]</span> 所有公网出站 Socket 已切断，请求 100% 路由至本机 PolyStrata 推理内核。';
      outTitle.textContent = '03 · 纯本地推理结果（零出站）';
      latencyEl.textContent = '本机直出 · 0 B 公网流量 · 四进程纯离线';
      restoredEl.innerHTML = s.restoredHtml.replace('云端未接触明文', '四进程纯本地推理，零字节公网出站');
      auditNote.textContent = 'Air-Gap 0 B 纯本地硬锁已启用 · 所有公网出站连接硬阻断';
      auditBytesEls.forEach((el) => {
        el.textContent = el.dataset.airgap || '0 B';
      });
    } else {
      card.classList.remove('is-airgap');
      toggleBtn.classList.remove('is-locked');
      toggleBtn.setAttribute('aria-pressed', 'false');
      toggleText.textContent = '开启 Air-Gap 0 B 纯本地硬锁';
      egressEl.textContent = s.egress;
      wireOut.textContent = 'RAM 脱敏';
      wireIn.textContent = 'SSE 还原';
      midTitle.textContent = '02 · 脱敏出站载荷';
      midTag.textContent = '仅见占位符';
      maskedEl.innerHTML = s.maskedHtml;
      outTitle.textContent = '03 · 本机 SSE 毫秒还原结果';
      latencyEl.textContent = '原位还原 · 0.4 ms · 易失映射表阅后即焚';
      restoredEl.innerHTML = s.restoredHtml;
      auditNote.textContent = '混合脱敏模式 · 仅授权出站经 Privacy Airlock 过滤';
      auditBytesEls.forEach((el) => {
        el.textContent = el.dataset.base || '0 B';
      });
    }

    sceneButtons.forEach((b) => {
      const active = b.dataset.airlockScene === currentScene;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
  };

  sceneButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentScene = btn.dataset.airlockScene || 'apikey';
      render();
    });
  });

  toggleBtn.addEventListener('click', () => {
    airGap = !airGap;
    render();
  });

  render();
}

/* ---------------------------------------------------------
 * 5. MODULE 3: 6-TIER HARDWARE BENCHMARKS + LOCOMO 95% (#benchmarks)
 * --------------------------------------------------------- */
interface HwTier {
  vendor: 'mac' | 'nvidia';
  vendorLabel: string;
  tier: string;
  model: string;
  tps: string;
  simplex: string;
  parity: string;
  flagship?: boolean;
}

const HW_TIERS: HwTier[] = [
  {
    vendor: 'mac',
    vendorLabel: 'Apple Mac',
    tier: 'Mac 16 GB',
    model: 'Spark-X2.6-4B Q4_K_M',
    tps: '41 tok/s',
    simplex: '31.5',
    parity: '≈ Gemini 2.5 Pro',
  },
  {
    vendor: 'mac',
    vendorLabel: 'Apple Mac',
    tier: 'Mac 24 GB',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    tps: '29.9 tok/s',
    simplex: '53.4',
    parity: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'mac',
    vendorLabel: 'Apple Mac',
    tier: 'Mac 32 GB',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    tps: '30 tok/s',
    simplex: '54.2',
    parity: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    vendorLabel: 'NVIDIA',
    tier: 'NVIDIA 8 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tps: '50 tok/s',
    simplex: '53.9',
    parity: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    vendorLabel: 'NVIDIA',
    tier: 'NVIDIA 12 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tps: '68 tok/s',
    simplex: '53.9',
    parity: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    vendorLabel: 'NVIDIA · 旗舰反色卡',
    tier: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    tps: '128.5 tok/s',
    simplex: '58.8',
    parity: '≈ Claude Opus 4.6',
    flagship: true,
  },
];

const LOCOMO_DATA = [
  { label: 'LingerX Memory Wiki', score: 95.0, text: '95.0%', leader: true },
  { label: 'Zep', score: 94.7, text: '94.7%' },
  { label: 'Mem0', score: 92.5, text: '92.5%' },
  { label: 'Hindsight', score: 92.0, text: '92.0%' },
  { label: 'GPT-4o-mini', score: 72.9, text: '72.9%' },
  { label: 'OpenAI Memory', score: 52.9, text: '52.9%' },
];

const LINGER_BENCH_DATA = [
  { label: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', score: 55.6, text: '55.6% (20/36)', leader: true },
  { label: 'GPT-5.6-Sol', score: 41.7, text: '41.7%' },
  { label: 'GPT-5.6-Luna', score: 22.2, text: '22.2%' },
];

function initBenchmarks(): void {
  const grid = document.getElementById('hw-grid')!;
  const filterButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]'));

  const renderGrid = (filter: string) => {
    const list = filter === 'all' ? HW_TIERS : HW_TIERS.filter((h) => h.vendor === filter);
    grid.innerHTML = list
      .map(
        (h) => `
      <article class="hw-card ${h.flagship ? 'is-dark-flagship' : ''}">
        <div class="hw-card-top">
          <span class="hw-vendor-chip">${h.vendorLabel}</span>
          <span class="caption-sm">SimplexAI ${h.simplex}</span>
        </div>
        <h3 class="hw-tier-name">${h.tier}</h3>
        <div class="hw-tps">${h.tps}</div>
        <div class="hw-model-line">${h.model}</div>
        <ul class="hw-features">
          <li>能力对标：${h.parity}</li>
          <li>SimplexAI 实测评分：${h.simplex}</li>
          <li>零云端 Token 费（¥0.00）</li>
        </ul>
      </article>`
      )
      .join('');

    filterButtons.forEach((b) => {
      const active = b.dataset.hwFilter === filter;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => renderGrid(btn.dataset.hwFilter || 'all'));
  });
  renderGrid('all');

  const renderBars = (elId: string, rows: typeof LOCOMO_DATA) => {
    const el = document.getElementById(elId);
    if (!el) return;
    el.innerHTML = rows
      .map(
        (r) => `
      <div class="bar-item ${r.leader ? 'is-leader' : ''}">
        <div class="bar-row-meta">
          <span class="bar-label">${r.label}</span>
          <span class="bar-score">${r.text}</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width: ${r.score}%"></div>
        </div>
      </div>`
      )
      .join('');
  };

  renderBars('locomo-bars', LOCOMO_DATA);
  renderBars('linger-bars', LINGER_BENCH_DATA);
}

/* ---------------------------------------------------------
 * 6. MODULE 4: INSTALL + DRY_RUN ED25519 + SHA-256 HASH LOCK (#install)
 * --------------------------------------------------------- */
const PLATFORM_DATA: Record<string, { prompt: string; cmd: string; meta: string }> = {
  macos: {
    prompt: '$',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: '原生包：Apple Silicon (<code>.dmg</code>) · 免 <code>sudo</code> · 支持 <code>LINGERX_DRY_RUN=1</code> 预检 · 升级保留 <code>~/.lingerx</code>',
  },
  windows: {
    prompt: 'PS>',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    meta: '原生包：Windows x64 (<code>setup.exe</code> / <code>portable.zip</code>) · 内置 PowerShell & Git Bash，无需 WSL · 免 UAC',
  },
  linux: {
    prompt: '$',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: '原生包：Linux x64 (<code>.tar.gz</code> / Docker Compose) · 强制 SHA-256 校验 · 支持 <code>LINGERX_DRY_RUN=1</code>',
  },
  mobile: {
    prompt: '↗',
    cmd: 'https://lingerx.oldwinter.top/#mobile  # Android .apk · iOS TestFlight',
    meta: '移动伴侣端：Android (<code>.apk</code>) + iOS TestFlight · 局域网端到端加密直连本机 LingerX 内核',
  },
};

function copyText(text: string, btn: HTMLButtonElement, labelEl: HTMLElement, defaultText: string) {
  const finish = () => {
    btn.classList.add('is-copied');
    labelEl.textContent = '已复制';
    setTimeout(() => {
      btn.classList.remove('is-copied');
      labelEl.textContent = defaultText;
    }, 1600);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(finish).catch(finish);
  } else {
    finish();
  }
}

async function computeSha256Hex(message: string): Promise<string> {
  if (window.crypto && window.crypto.subtle) {
    const enc = new TextEncoder().encode(message);
    const buf = await window.crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hex if subtle unavailable
  let h1 = 0xdeadbeef ^ message.length;
  let h2 = 0x41c6ce57 ^ message.length;
  for (let i = 0; i < message.length; i++) {
    const ch = message.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part = ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0')).repeat(4);
  return part.slice(0, 64);
}

function initInstallAndSecurity(): void {
  // Hero copy button
  const heroCopyBtn = document.getElementById('hero-copy-btn') as HTMLButtonElement | null;
  const heroCopyLabel = document.getElementById('hero-copy-label');
  const heroCmd = document.getElementById('hero-install-cmd');
  if (heroCopyBtn && heroCopyLabel && heroCmd) {
    heroCopyBtn.addEventListener('click', () =>
      copyText(heroCmd.textContent || '', heroCopyBtn, heroCopyLabel, '复制')
    );
  }

  // Platform switcher
  const promptEl = document.getElementById('platform-prompt')!;
  const cmdEl = document.getElementById('platform-cmd')!;
  const metaEl = document.getElementById('platform-meta')!;
  const copyBtn = document.getElementById('platform-copy-btn') as HTMLButtonElement;
  const copyLabel = document.getElementById('platform-copy-label')!;
  const platButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-platform]'));

  const setPlatform = (key: string) => {
    const p = PLATFORM_DATA[key] || PLATFORM_DATA.macos;
    promptEl.textContent = p.prompt;
    cmdEl.textContent = p.cmd;
    metaEl.innerHTML = p.meta;
    platButtons.forEach((b) => {
      const active = b.dataset.platform === key;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
  };

  platButtons.forEach((b) => b.addEventListener('click', () => setPlatform(b.dataset.platform || 'macos')));
  copyBtn.addEventListener('click', () => copyText(cmdEl.textContent || '', copyBtn, copyLabel, '复制命令'));
  setPlatform('macos');

  // LINGERX_DRY_RUN=1 Ed25519 Fail-Closed Simulator
  const dryOut = document.getElementById('dryrun-output')!;
  const dryBtn = document.getElementById('dryrun-btn') as HTMLButtonElement;
  const dryLines = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '<span class="term-mute">[dry-run]</span> 零副作用预检已启用，不写入磁盘、不请求 sudo/UAC',
    '<span class="term-strong">[edge]</span>    Cloudflare Worker 拉取 v0.13.0 manifest.json.sig',
    '<span class="term-strong">[ed25519]</span> 核验固定公钥指纹 a567f3d300e29dcf...fb151f2c',
    '<span class="term-strong">[ed25519]</span> 签名有效 (Fail-Closed PASS)',
    '<span class="term-strong">[sha256]</span>  二进制包完整性校验通过 · ~/.lingerx 将完整保留',
    '<span class="term-mute">[done]</span>    DRY_RUN 结束：供应链验证通过，可安全移除环境变量正式安装。',
  ];

  let dryTimer: number | null = null;
  const runDrySim = (instant = false) => {
    if (dryTimer !== null) window.clearInterval(dryTimer);
    if (instant || prefersReducedMotion) {
      dryOut.innerHTML = dryLines.join('\n');
      return;
    }
    let idx = 1;
    dryOut.innerHTML = dryLines[0];
    dryTimer = window.setInterval(() => {
      idx++;
      dryOut.innerHTML = dryLines.slice(0, idx).join('\n');
      if (idx >= dryLines.length && dryTimer !== null) {
        window.clearInterval(dryTimer);
        dryTimer = null;
      }
    }, 220);
  };
  dryBtn.addEventListener('click', () => runDrySim(false));
  runDrySim(true);

  // SHA-256 Payload Hash Lock Approval Card
  const basePayload = JSON.stringify(
    {
      action: 'git.push_release_tag',
      target: 'origin/v0.13.0',
      agent: 'claude-code',
      airlock_verified: true,
      secrets_detected: 0,
    },
    null,
    2
  );
  const tamperedPayload = basePayload.replace('"secrets_detected": 0', '"secrets_detected": 1');

  const card = document.getElementById('approval-card')!;
  const statusEl = document.getElementById('approval-status')!;
  const payloadEl = document.getElementById('approval-payload')!;
  const expectedEl = document.getElementById('hash-expected')!;
  const actualEl = document.getElementById('hash-actual')!;
  const feedbackEl = document.getElementById('approval-feedback')!;
  const approveBtn = document.getElementById('btn-approve') as HTMLButtonElement;
  const tamperBtn = document.getElementById('btn-tamper') as HTMLButtonElement;
  const resetBtn = document.getElementById('btn-reset-hash') as HTMLButtonElement;

  let expectedHash = '';
  let currentPayload = basePayload;
  let state: 'pending' | 'approved' | 'tampered' = 'pending';

  const syncHashCard = async () => {
    if (!expectedHash) expectedHash = await computeSha256Hex(basePayload);
    const actualHash = await computeSha256Hex(currentPayload);
    payloadEl.textContent = currentPayload;
    expectedEl.textContent = expectedHash;
    actualEl.textContent = actualHash;

    const mismatch = actualHash !== expectedHash;
    actualEl.classList.toggle('is-mismatch', mismatch);
    card.classList.toggle('is-tampered', mismatch);

    if (mismatch) {
      state = 'tampered';
      statusEl.textContent = '哈希不匹配 · 已熔断';
      statusEl.classList.remove('is-approved');
      feedbackEl.textContent =
        '检测到 1-byte 载荷篡改（0 → 1），SHA-256 摘要立即失配！内核已执行 Fail-Closed 熔断，拒绝外发。';
      approveBtn.disabled = true;
      tamperBtn.hidden = true;
      resetBtn.hidden = false;
    } else if (state === 'approved') {
      statusEl.textContent = 'SHA-256 核验通过 · 已放行';
      statusEl.classList.add('is-approved');
      feedbackEl.textContent =
        '实机重算 SHA-256 与审批锁定摘要 100% 一致，载荷已安全放行执行，审计日志已记入本机。';
      approveBtn.disabled = false;
      tamperBtn.hidden = false;
      resetBtn.hidden = true;
    } else {
      statusEl.textContent = '待人工审批';
      statusEl.classList.remove('is-approved');
      feedbackEl.textContent =
        '外发动作必须先锁死载荷的 SHA-256 摘要；执行前若检测到哪怕 1 字节篡改，内核立即 Fail-Closed 熔断。';
      approveBtn.disabled = false;
      tamperBtn.hidden = false;
      resetBtn.hidden = true;
    }
  };

  approveBtn.addEventListener('click', () => {
    if (currentPayload !== basePayload) return;
    state = 'approved';
    void syncHashCard();
  });

  tamperBtn.addEventListener('click', () => {
    currentPayload = tamperedPayload;
    state = 'tampered';
    void syncHashCard();
  });

  resetBtn.addEventListener('click', () => {
    currentPayload = basePayload;
    state = 'pending';
    void syncHashCard();
  });

  void syncHashCard();
}

/* ---------------------------------------------------------
 * 7. GSAP + SCROLLTRIGGER MOTION (0-second hero visible, no opacity:0 traps)
 * --------------------------------------------------------- */
function initMotion(): void {
  if (prefersReducedMotion) return;

  // Gentle micro-entrance on hero terminal without hiding h1 or hero section
  gsap.from('.hero-terminal', {
    y: 12,
    duration: 0.55,
    ease: 'power2.out',
    clearProps: 'transform',
  });

  // Animate cards/headers gently with y-only + ScrollTrigger (keeping opacity visible so sections never get stuck)
  gsap.utils.toArray<HTMLElement>('.doc-section').forEach((sec) => {
    const inner = sec.querySelector('.section-head');
    if (inner) {
      gsap.from(inner, {
        y: 18,
        duration: 0.55,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: sec,
          start: 'top 86%',
          once: true,
        },
      });
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroInkCanvas();
  initHeroTerminal();
  initSearchPill();
  initPolyStrata();
  initAirlock();
  initBenchmarks();
  initInstallAndSecurity();
  initMotion();
});

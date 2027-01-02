import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createVisibleInterval, mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   Pure JS SHA-256 (works reliably over HTTP, HTTPS & file:// without CDN)
   ========================================================================== */
function sha256Hex(ascii: string): string {
  const bytes = new TextEncoder().encode(ascii);
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const H = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];

  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const W = new Uint32Array(64);
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      W[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, W[i - 15]) ^ rotr(18, W[i - 15]) ^ (W[i - 15] >>> 3);
      const s1 = rotr(17, W[i - 2]) ^ rotr(19, W[i - 2]) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  return H.map((v) => v.toString(16).padStart(8, '0')).join('');
}

/* ==========================================================================
   1. Quick Jump Palette (Ctrl K)
   ========================================================================== */
function initCommandPalette() {
  const trigger = document.getElementById('search-trigger');
  const backdrop = document.getElementById('palette-backdrop');
  const closeBtn = document.getElementById('palette-close');
  const input = document.getElementById('palette-input') as HTMLInputElement | null;
  const items = Array.from(document.querySelectorAll<HTMLButtonElement>('.hf-palette-item'));

  const open = () => {
    if (!backdrop) return;
    backdrop.hidden = false;
    input?.focus();
  };

  const close = () => {
    if (!backdrop) return;
    backdrop.hidden = true;
    if (input) {
      input.value = '';
      items.forEach((it) => (it.style.display = 'flex'));
    }
  };

  trigger?.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);
  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      open();
    } else if (e.key === 'Escape' && backdrop && !backdrop.hidden) {
      close();
    }
  });

  input?.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    items.forEach((it) => {
      const txt = (it.textContent || '').toLowerCase();
      it.style.display = !q || txt.includes(q) ? 'flex' : 'none';
    });
  });

  items.forEach((it) => {
    it.addEventListener('click', () => {
      const target = it.dataset.target;
      close();
      if (target) {
        document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

/* ==========================================================================
   2. Hero Night Canvas (Subtle Developer Constellation + MoE Pulses)
   ========================================================================== */
function initHeroCanvas() {
  const canvas = document.getElementById('hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  interface Node {
    x: number;
    y: number;
    vx: number;
    vy: number;
    r: number;
    color: string;
  }

  let width = 0;
  let height = 0;
  let nodes: Node[] = [];
  const colors = ['#5ee9b5', '#fda5d5', '#ffd230', '#60a5fa', '#e5e7eb'];

  const resize = () => {
    const rect = canvas.parentElement?.getBoundingClientRect();
    if (!rect) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.max(24, Math.min(44, Math.floor(width / 32)));
    nodes = Array.from({ length: count }, (_, i) => ({
      x: (Math.sin(i * 19.3) * 0.5 + 0.5) * width,
      y: (Math.cos(i * 7.7) * 0.5 + 0.5) * height,
      vx: (Math.sin(i * 3.1) * 0.25),
      vy: (Math.cos(i * 5.2) * 0.22),
      r: i % 5 === 0 ? 2.4 : 1.5,
      color: colors[i % colors.length],
    }));
  };

  resize();

  let frame = 0;
  const draw = (isStatic = true) => {
    ctx.clearRect(0, 0, width, height);

    // Subtle blueprint grid on hero night
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
    ctx.lineWidth = 1;
    const step = 48;
    ctx.beginPath();
    for (let x = 0; x < width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = 0; y < height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    // Radial soft glow behind right browser mock
    const grad = ctx.createRadialGradient(width * 0.78, height * 0.45, 20, width * 0.78, height * 0.45, width * 0.42);
    grad.addColorStop(0, 'rgba(94, 233, 181, 0.12)');
    grad.addColorStop(0.5, 'rgba(21, 93, 252, 0.08)');
    grad.addColorStop(1, 'rgba(11, 15, 25, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Connections & nodes
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (!prefersReducedMotion) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dx = n.x - m.x;
        const dy = n.y - m.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 140) {
          ctx.strokeStyle = `rgba(148, 163, 184, ${(1 - dist / 140) * 0.16})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = n.color;
      ctx.globalAlpha = 0.6 + 0.3 * Math.sin(frame * 0.03 + i);
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    if (!isStatic) {
      frame++;
    }
  };

  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* ==========================================================================
   3. Hero Live Hub Browser Tabs & Telemetry Tick
   ========================================================================== */
function initHeroBrowser() {
  const listEl = document.getElementById('hero-browser-list');
  const rateEl = document.getElementById('hero-live-rate');
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-hero-tab]'));

  const datasets: Record<string, Array<{ dot: string; repo: string; meta: string; pill: string }>> = {
    models: [
      { dot: 'hf-dot-blue', repo: 'lingerx/Qwen3.8-Flash-Next-125B', meta: 'RTX 4090 D · 128.5 tok/s', pill: '≈ Opus 4.6' },
      { dot: 'hf-dot-mint', repo: 'lingerx/Qwen4-35B-A3B-BasinKV', meta: '8 GB VRAM · 82–94 tok/s @128K', pill: 'DFlash2 399' },
      { dot: 'hf-dot-amber', repo: 'lingerx/Inkling-2-Mini-UD-Q3_K_XL', meta: 'RTX 5060 8 GB · 55.6% (20/36)', pill: '≈ Sonnet 4.6' },
      { dot: 'hf-dot-pink', repo: 'lingerx/Spark-X2.6-4B-Q4_K_M', meta: 'Mac 16 GB · 41 tok/s · 31.5', pill: '≈ Gemini 2.5' },
    ],
    agents: [
      { dot: 'hf-dot-mint', repo: 'agents/Claude-Code-Herdr-PTY', meta: 'L1 热升级保活 · 断点续跑', pill: 'ACTIVE' },
      { dot: 'hf-dot-blue', repo: 'agents/Codex-Diff-Reviewer', meta: 'SHA-256 载荷审批 · 0 泄漏', pill: 'LOCKED' },
      { dot: 'hf-dot-amber', repo: 'agents/Another-Me-Dreaming', meta: '--on 事件监听 · 无变化 0 Token', pill: 'QUIET' },
      { dot: 'hf-dot-pink', repo: 'agents/Antigravity-Open-Kitchen', meta: '实时旁观 · 一键 Take Over', pill: 'READY' },
    ],
    memory: [
      { dot: 'hf-dot-mint', repo: 'wiki/Memory-Wiki-Markdown-Graph', meta: 'LoCoMo 95.0% · 排名第一', pill: '#1 SOTA' },
      { dot: 'hf-dot-blue', repo: 'wiki/nightly-dreaming-rules.md', meta: '邮件/会议夜间递归自学习', pill: 'LOCAL MD' },
      { dot: 'hf-dot-amber', repo: 'wiki/shared-agent-context.index', meta: '告诉一个助手，全员都知道', pill: 'GREPABLE' },
      { dot: 'hf-dot-pink', repo: 'wiki/privacy-airlock-boundary', meta: '原词纯易失 RAM · 永不落盘', pill: '0 B LEAK' },
    ],
  };

  const render = (key: string) => {
    if (!listEl) return;
    const rows = datasets[key] || datasets.models;
    listEl.innerHTML = rows
      .map(
        (r) => `
      <div class="hf-browser-row">
        <div class="hf-browser-row-main">
          <span class="hf-repo-dot ${r.dot}"></span>
          <span class="hf-mono hf-browser-repo">${r.repo}</span>
        </div>
        <div class="hf-browser-row-meta">
          <span class="hf-mono">${r.meta}</span>
          <span class="hf-browser-pill">${r.pill}</span>
        </div>
      </div>`
      )
      .join('');
  };

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      render(btn.dataset.heroTab || 'models');
    });
  });

  if (rateEl) {
    let tick = 0;
    createVisibleInterval(
      rateEl,
      () => {
        tick++;
        const jitter = (Math.sin(tick * 0.7) * 2.1).toFixed(1);
        const val = (189.3 + parseFloat(jitter)).toFixed(1);
        rateEl.textContent = `LIVE ${val} tok/s · VRAM 18.2/24 GB`;
      },
      1400
    );
  }
}

/* ==========================================================================
   4. Module #1: PolyStrata MoE + BasinKV Real-Time Router (#polystrata)
   ========================================================================== */
interface PolyTier {
  id: string;
  model: string;
  hw: string;
  desc: string;
  tokBase: number;
  tokDflash: number;
  ctx: string;
  kvSave: string;
  bench: string;
  hotPct: number;
  warmPct: number;
  coldPct: number;
  vramPct: number;
  vramText: string;
  ramPct: number;
  ramText: string;
  kvPct: number;
  kvText: string;
  supportsDflash: boolean;
}

const POLY_TIERS: Record<string, PolyTier> = {
  gpu8: {
    id: 'gpu8',
    model: 'Qwen4-35B-A3B-BasinKV',
    hw: 'NVIDIA 8 GB VRAM + 32 GB RAM',
    desc: '消费级 8 GB 显存下开启 BasinKV 稀疏长上下文卸载，128K 上下文依然飙至 82–94 tok/s，不爆显存。',
    tokBase: 88.4,
    tokDflash: 94.0,
    ctx: '128K',
    kvSave: '-79%',
    bench: '82–94 tok/s',
    hotPct: 32,
    warmPct: 48,
    coldPct: 20,
    vramPct: 86,
    vramText: '6.9 / 8 GB',
    ramPct: 58,
    ramText: '18.5 / 32 GB',
    kvPct: 19,
    kvText: '0.9 GB 稀疏',
    supportsDflash: false,
  },
  gpu12: {
    id: 'gpu12',
    model: 'Qwen3.8-Flash-Next-125B',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    desc: 'RTX 3060 12 GB + 64 GB RAM 协同调度 125B Claude 级 MoE 模型，热/温/冷三层专家零阻塞流水线，实测 45.5 tok/s。',
    tokBase: 45.5,
    tokDflash: 45.5,
    ctx: '128K',
    kvSave: '-76%',
    bench: '≈ Claude 级',
    hotPct: 38,
    warmPct: 44,
    coldPct: 18,
    vramPct: 90,
    vramText: '10.8 / 12 GB',
    ramPct: 67,
    ramText: '42.6 / 64 GB',
    kvPct: 24,
    kvText: '1.4 GB 稀疏',
    supportsDflash: false,
  },
  gpu24: {
    id: 'gpu24',
    model: 'Qwen4-35B-A3B + DFlash2',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    desc: '24 GB 显存下 256K 超长上下文直飙 131–191 tok/s；激活 DFlash2 投机解码后峰值冲至 399 tok/s！',
    tokBase: 191.0,
    tokDflash: 399.0,
    ctx: '256K',
    kvSave: '-82%',
    bench: '≈ Opus 4.6',
    hotPct: 68,
    warmPct: 24,
    coldPct: 8,
    vramPct: 78,
    vramText: '18.7 / 24 GB',
    ramPct: 34,
    ramText: '21.8 / 64 GB',
    kvPct: 21,
    kvText: '2.1 GB 稀疏',
    supportsDflash: true,
  },
  m5ultra: {
    id: 'm5ultra',
    model: 'Qwen4-35B-A3B · Unified Mem',
    hw: 'Apple M5 Ultra (Unified Memory)',
    desc: '统一内存架构零拷贝直通热/温专家层，256K 长上下文全程稳定 105 tok/s，静音高能效持续运行。',
    tokBase: 105.0,
    tokDflash: 105.0,
    ctx: '256K',
    kvSave: '-80%',
    bench: '稳定 105 tok/s',
    hotPct: 76,
    warmPct: 20,
    coldPct: 4,
    vramPct: 64,
    vramText: 'Unified Pool',
    ramPct: 52,
    ramText: '零拷贝统一池',
    kvPct: 18,
    kvText: '1.9 GB 稀疏',
    supportsDflash: false,
  },
};

function initPolyStrata() {
  const canvas = document.getElementById('polystrata-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');
  const tierButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]'));
  const dflashBtn = document.getElementById('dflash-toggle') as HTMLButtonElement | null;
  const likeBtn = document.getElementById('poly-like-btn');
  const likeCount = document.getElementById('poly-like-count');

  const modelEl = document.getElementById('poly-model-id');
  const descEl = document.getElementById('poly-tier-desc');
  const tokEl = document.getElementById('poly-tok-val');
  const hwEl = document.getElementById('poly-hw-name');
  const ctxEl = document.getElementById('poly-ctx-val');
  const kvSaveEl = document.getElementById('poly-kv-save');
  const benchEl = document.getElementById('poly-tier-bench');
  const hotPctEl = document.getElementById('poly-hot-pct');
  const warmPctEl = document.getElementById('poly-warm-pct');
  const coldPctEl = document.getElementById('poly-cold-pct');
  const vramBar = document.getElementById('poly-bar-vram');
  const ramBar = document.getElementById('poly-bar-ram');
  const kvBar = document.getElementById('poly-bar-kv');
  const vramText = document.getElementById('poly-vram-text');
  const ramText = document.getElementById('poly-ram-text');
  const kvText = document.getElementById('poly-kv-text');
  const dflashNote = document.getElementById('poly-dflash-note');

  let currentTier: PolyTier = POLY_TIERS.gpu12;
  let dflashEnabled = false;
  const displayState = { tok: 45.5 };

  const applyTier = (tierKey: string, autoDflash = false) => {
    currentTier = POLY_TIERS[tierKey] || POLY_TIERS.gpu12;
    if (autoDflash) {
      dflashEnabled = currentTier.supportsDflash;
    } else if (!currentTier.supportsDflash) {
      dflashEnabled = false;
    }

    tierButtons.forEach((b) => {
      const active = b.dataset.polyTier === currentTier.id;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });

    if (dflashBtn) {
      dflashBtn.classList.toggle('is-active', dflashEnabled);
      dflashBtn.setAttribute('aria-pressed', String(dflashEnabled));
    }

    const targetTok = dflashEnabled && currentTier.supportsDflash ? currentTier.tokDflash : currentTier.tokBase;

    if (modelEl) modelEl.textContent = currentTier.model;
    if (descEl) descEl.textContent = currentTier.desc;
    if (hwEl) hwEl.textContent = currentTier.hw;
    if (ctxEl) ctxEl.textContent = currentTier.ctx;
    if (kvSaveEl) kvSaveEl.textContent = currentTier.kvSave;
    if (benchEl) benchEl.textContent = currentTier.bench;
    if (hotPctEl) hotPctEl.textContent = `${currentTier.hotPct}%`;
    if (warmPctEl) warmPctEl.textContent = `${currentTier.warmPct}%`;
    if (coldPctEl) coldPctEl.textContent = `${currentTier.coldPct}%`;
    if (vramBar) vramBar.style.width = `${currentTier.vramPct}%`;
    if (ramBar) ramBar.style.width = `${currentTier.ramPct}%`;
    if (kvBar) kvBar.style.width = `${currentTier.kvPct}%`;
    if (vramText) vramText.textContent = currentTier.vramText;
    if (ramText) ramText.textContent = currentTier.ramText;
    if (kvText) kvText.textContent = currentTier.kvText;

    if (dflashNote) {
      if (dflashEnabled && currentTier.supportsDflash) {
        dflashNote.innerHTML = '<strong>DFlash2 投机解码已激活！</strong> 24 GB 4090 D 峰值冲刺至 <strong>399 tok/s</strong>。';
      } else if (currentTier.supportsDflash) {
        dflashNote.innerHTML = '点击上方 <strong>DFlash2 投机解码</strong> 开关，即可在 4090 D 上拉满至 <strong>399 tok/s</strong>。';
      } else {
        dflashNote.innerHTML = '切换到 <strong>24 GB 4090 D</strong> 并启用 <strong>DFlash2</strong>，可体验 <strong>399 tok/s</strong> 峰值投机解码。';
      }
    }

    if (prefersReducedMotion) {
      displayState.tok = targetTok;
      if (tokEl) tokEl.textContent = targetTok.toFixed(1);
    } else {
      gsap.to(displayState, {
        tok: targetTok,
        duration: 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          if (tokEl) tokEl.textContent = displayState.tok.toFixed(1);
        },
      });
    }
  };

  tierButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyTier(btn.dataset.polyTier || 'gpu12'));
  });

  dflashBtn?.addEventListener('click', () => {
    if (currentTier.id !== 'gpu24') {
      applyTier('gpu24', true);
    } else {
      dflashEnabled = !dflashEnabled;
      applyTier('gpu24', false);
      if (dflashBtn) {
        dflashBtn.classList.toggle('is-active', dflashEnabled);
        dflashBtn.setAttribute('aria-pressed', String(dflashEnabled));
      }
    }
  });

  let liked = false;
  likeBtn?.addEventListener('click', () => {
    liked = !liked;
    likeBtn.classList.toggle('is-liked', liked);
    if (likeCount) likeCount.textContent = liked ? '12.6k' : '12.5k';
  });

  applyTier('gpu12');

  // Canvas 2D: 3-Tier Expert Matrix + BasinKV Sparse Curve
  if (!canvas || !ctx) return;

  interface Packet {
    lane: number;
    t: number;
    speed: number;
    color: string;
  }

  const packets: Packet[] = Array.from({ length: 18 }, (_, i) => ({
    lane: i % 3,
    t: (i * 0.17) % 1,
    speed: 0.006 + (i % 4) * 0.0025,
    color: i % 3 === 0 ? '#101828' : i % 3 === 1 ? '#155dfc' : '#6a7282',
  }));

  let w = 760;
  let h = 310;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(320, rect.width);
    h = 310;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let phase = 0;
  const draw = (isStatic = true) => {
    ctx.clearRect(0, 0, w, h);

    // Subtle blueprint grid
    ctx.strokeStyle = '#edeef1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x < w; x += 38) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 0; y < h; y += 38) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    const leftX = 24;
    const routerX = Math.max(130, w * 0.19);
    const tierX = Math.max(245, w * 0.43);
    const curveX = Math.max(430, w * 0.67);
    const curveW = Math.max(110, w - curveX - 20);

    // 1. Router Node
    ctx.fillStyle = '#0b0f19';
    ctx.beginPath();
    ctx.roundRect(leftX, h * 0.34, routerX - leftX - 22, 92, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 12px "IBM Plex Mono", monospace';
    ctx.fillText('MoE GATE', leftX + 12, h * 0.34 + 34);
    ctx.fillStyle = '#5ee9b5';
    ctx.font = '500 11px "IBM Plex Mono", monospace';
    ctx.fillText(dflashEnabled ? 'DFlash2 x2.1' : 'Top-K Route', leftX + 12, h * 0.34 + 56);
    ctx.fillStyle = '#a9adb5';
    ctx.fillText(currentTier.ctx, leftX + 12, h * 0.34 + 74);

    // 2. Three Expert Tiers (Hot VRAM / Warm RAM / Cold NVMe)
    const lanes = [
      { y: 58, label: 'HOT · GPU VRAM', pct: currentTier.hotPct, color: '#101828', bg: '#f3f4f6' },
      { y: 155, label: 'WARM · SYS RAM', pct: currentTier.warmPct, color: '#155dfc', bg: '#eff6ff' },
      { y: 252, label: 'COLD · NVMe', pct: currentTier.coldPct, color: '#6a7282', bg: '#f9fafb' },
    ];

    const startX = routerX - 22;
    const startY = h * 0.34 + 46;

    lanes.forEach((lane, idx) => {
      // Bezier path from router to tier
      ctx.strokeStyle = lane.color;
      ctx.globalAlpha = 0.24;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.bezierCurveTo(startX + 46, startY, tierX - 46, lane.y, tierX, lane.y);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Tier box
      const boxW = Math.max(120, curveX - tierX - 24);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(tierX, lane.y - 30, boxW, 60, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = lane.color;
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText(lane.label, tierX + 10, lane.y - 11);

      // Active expert cells inside tier box
      const cells = 10;
      const cellGap = 4;
      const cellW = Math.max(6, (boxW - 20 - cellGap * (cells - 1)) / cells);
      const activeCount = Math.max(1, Math.round((lane.pct / 100) * cells));
      for (let c = 0; c < cells; c++) {
        const pulse = Math.sin(phase * 0.08 + idx * 1.9 + c * 0.6) > 0.2;
        ctx.fillStyle = c < activeCount ? lane.color : '#e5e7eb';
        ctx.globalAlpha = c < activeCount ? (pulse ? 1 : 0.72) : 0.6;
        ctx.beginPath();
        ctx.roundRect(tierX + 10 + c * (cellW + cellGap), lane.y + 2, cellW, 16, 3);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });

    // Moving token packets along Bezier curves
    const speedBoost = dflashEnabled ? 2.1 : currentTier.tokBase / 65;
    packets.forEach((p) => {
      if (!prefersReducedMotion) {
        p.t = (p.t + p.speed * Math.max(0.75, Math.min(2.6, speedBoost))) % 1;
      }
      const lane = lanes[p.lane];
      const t = p.t;
      const mt = 1 - t;
      const cx1 = startX + 46;
      const cy1 = startY;
      const cx2 = tierX - 46;
      const cy2 = lane.y;
      const px = mt * mt * mt * startX + 3 * mt * mt * t * cx1 + 3 * mt * t * t * cx2 + t * t * t * tierX;
      const py = mt * mt * mt * startY + 3 * mt * mt * t * cy1 + 3 * mt * t * t * cy2 + t * t * t * lane.y;

      ctx.fillStyle = dflashEnabled && p.lane === 0 ? '#007a55' : lane.color;
      ctx.beginPath();
      ctx.arc(px, py, dflashEnabled ? 3.8 : 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. BasinKV Sparse Memory Curve panel (Right side)
    if (curveW > 95) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(curveX, 28, curveW, 254, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#101828';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText('BasinKV 稀疏曲线', curveX + 12, 50);

      const gx = curveX + 14;
      const gy = 248;
      const gw = curveW - 28;
      const gh = 166;

      // Axes
      ctx.strokeStyle = '#d1d5db';
      ctx.beginPath();
      ctx.moveTo(gx, gy - gh);
      ctx.lineTo(gx, gy);
      ctx.lineTo(gx + gw, gy);
      ctx.stroke();

      // Dense KV (Red dashed linear explosion)
      ctx.strokeStyle = '#ef4444';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(gx, gy - 8);
      ctx.lineTo(gx + gw, gy - gh + 10);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#dc2626';
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillText('Dense OOM', gx + gw - 58, gy - gh + 24);

      // BasinKV Sparse curve (Flat green basin)
      ctx.strokeStyle = '#007a55';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const x = gx + u * gw;
        const y = gy - 14 - Math.log1p(u * 6) * 24 - Math.sin(phase * 0.05 + u * 5) * 1.5;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.fillStyle = '#007a55';
      ctx.fillText(`BasinKV ${currentTier.kvSave}`, gx + 8, gy - 68);

      ctx.fillStyle = '#6a7282';
      ctx.fillText('0K', gx, gy + 16);
      ctx.fillText(currentTier.ctx, gx + gw - 28, gy + 16);
    }

    if (!isStatic) {
      phase++;
    }
  };

  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* ==========================================================================
   5. Module #2: Privacy Airlock & Air-Gap 0 B Hard Lock (#airlock)
   ========================================================================== */
function initAirlock() {
  const panel = document.getElementById('airlock-panel');
  const rawEl = document.getElementById('airlock-raw');
  const redactedEl = document.getElementById('airlock-redacted');
  const restoredEl = document.getElementById('airlock-restored');
  const cloudCard = document.getElementById('airlock-cloud-card');
  const midTitle = document.getElementById('airlock-mid-title');
  const midTag = document.getElementById('airlock-mid-tag');
  const midFoot = document.getElementById('airlock-mid-foot');
  const wireStatus = document.getElementById('airlock-wire-status');
  const wireRestore = document.getElementById('airlock-wire-restore');
  const restoreLatency = document.getElementById('airlock-restore-latency');
  const outboundBytes = document.getElementById('airlock-outbound-bytes');
  const outboundMode = document.getElementById('airlock-outbound-mode');

  const airgapBtn = document.getElementById('airgap-toggle');
  const airgapBadge = document.getElementById('airgap-badge');
  const replayBtn = document.getElementById('airlock-replay-btn');
  const scenarioBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-scenario]'));

  const procStates = [1, 2, 3, 4].map((n) => document.getElementById(`proc-st-${n}`));
  const procBytes = [1, 2, 3, 4].map((n) => document.getElementById(`proc-b-${n}`));

  const scenarios: Record<string, { raw: string; redacted: string; restored: string }> = {
    apikey: {
      raw: `部署边缘网关到 prod-ap-sg1，\n使用密钥 <span class="hf-tok-secret">sk-live-9f8a7c4e2b11d03x</span>\n并写入 Vault 路径 /sec/gateway。`,
      redacted: `部署边缘网关到 prod-ap-sg1，\n使用密钥 <span class="hf-tok-redacted">[AIRLOCK_KEY_01]</span>\n并写入 Vault 路径 /sec/gateway。`,
      restored: `✓ 已生成部署脚本，SSE 实时还原：\nexport API_KEY="<span class="hf-tok-restored">sk-live-9f8a7c4e2b11d03x</span>"\n# Fill-Not-Reveal 已直接注入本机进程`,
    },
    intranet: {
      raw: `检查内网核心库 <span class="hf-tok-secret">10.24.8.19:5432</span> 慢查询日志，\n关联跳板机 <span class="hf-tok-secret">10.24.0.4</span> 连接池配置。`,
      redacted: `检查内网核心库 <span class="hf-tok-redacted">[INT_IP_01]:5432</span> 慢查询日志，\n关联跳板机 <span class="hf-tok-redacted">[INT_IP_02]</span> 连接池配置。`,
      restored: `✓ 定位到索引缺失，已还原可执行 SQL：\npsql -h <span class="hf-tok-restored">10.24.8.19</span> -p 5432 -c "EXPLAIN ANALYZE..."\n# 跳板路由 <span class="hf-tok-restored">10.24.0.4</span> 延迟正常`,
    },
    codename: {
      raw: `汇总 <span class="hf-tok-secret">Project-Helios-V4</span> 芯片流片报价单，\n对比 <span class="hf-tok-secret">Wafer-Slot-Q3-SH</span> 良率风险。`,
      redacted: `汇总 <span class="hf-tok-redacted">[CODENAME_ALPHA]</span> 芯片流片报价单，\n对比 <span class="hf-tok-redacted">[SCHEDULE_TOKEN_02]</span> 良率风险。`,
      restored: `✓ 已输出风险评估并写回 Memory Wiki：\n- <span class="hf-tok-restored">Project-Helios-V4</span> 成本偏差 +3.2%\n- <span class="hf-tok-restored">Wafer-Slot-Q3-SH</span> 建议锁定备选产线`,
    },
  };

  let currentScenario = 'apikey';
  let airgapOn = false;

  const renderAirlock = (animate = false) => {
    const sc = scenarios[currentScenario] || scenarios.apikey;
    if (rawEl) rawEl.innerHTML = sc.raw;

    if (airgapOn) {
      panel?.classList.add('is-airgap');
      airgapBtn?.classList.add('is-on');
      airgapBtn?.setAttribute('aria-pressed', 'true');
      if (airgapBadge) airgapBadge.textContent = 'AIR-GAP 0 B 已锁死';
      cloudCard?.classList.add('is-blocked');
      if (midTitle) midTitle.textContent = '02 · 公网出站通道 (HARD BLOCKED)';
      if (midTag) {
        midTag.textContent = '0 B 阻断';
        midTag.className = 'hf-mono hf-pipe-tag tag-blocked';
      }
      if (redactedEl) {
        redactedEl.innerHTML = `<span class="hf-tok-secret">[AIR-GAP HARD LOCK ACTIVE]</span>\n所有外部 TCP/HTTPS 套接字已由内核拒绝。\n推理已无缝路由至本地 PolyStrata (127.0.0.1)。`;
      }
      if (midFoot) midFoot.textContent = '四进程全部运行于纯本地回路，0 字节触达公网。';
      if (wireStatus) wireStatus.textContent = '✕ 公网阻断';
      if (wireRestore) wireRestore.textContent = '本地直出 →';
      if (restoreLatency) restoreLatency.textContent = 'LOCAL 0 B';
      if (restoredEl) restoredEl.innerHTML = sc.restored;
      if (outboundBytes) outboundBytes.textContent = '0 B';
      if (outboundMode) outboundMode.textContent = '四进程纯本地离线 · 0 B 出站';

      procStates.forEach((el) => {
        if (el) el.textContent = 'AIR-GAP · 0 B';
      });
      procBytes.forEach((el) => {
        if (el) el.textContent = '0 B';
      });
    } else {
      panel?.classList.remove('is-airgap');
      airgapBtn?.classList.remove('is-on');
      airgapBtn?.setAttribute('aria-pressed', 'false');
      if (airgapBadge) airgapBadge.textContent = 'AIRLOCK 脱敏中';
      cloudCard?.classList.remove('is-blocked');
      if (midTitle) midTitle.textContent = '02 · 云端可见载荷 (Redacted)';
      if (midTag) {
        midTag.textContent = '0 明文泄漏';
        midTag.className = 'hf-mono hf-pipe-tag tag-safe';
      }
      if (redactedEl) redactedEl.innerHTML = sc.redacted;
      if (midFoot) midFoot.textContent = '外部端点仅收到匿名占位符，无法反推真实凭据与拓扑。';
      if (wireStatus) wireStatus.textContent = 'RAM 实时脱敏 →';
      if (wireRestore) wireRestore.textContent = 'SSE 毫秒还原 →';
      if (restoreLatency) restoreLatency.textContent = '0.4 ms 还原';
      if (restoredEl) restoredEl.innerHTML = sc.restored;
      if (outboundBytes) outboundBytes.textContent = '2.0 KB';
      if (outboundMode) outboundMode.textContent = '仅脱敏占位符 · 原词 0 B';

      if (procStates[0]) procStates[0].textContent = 'LOCAL + AIRLOCK';
      if (procStates[1]) procStates[1].textContent = 'LOCAL ONLY';
      if (procStates[2]) procStates[2].textContent = 'LOCAL + AIRLOCK';
      if (procStates[3]) procStates[3].textContent = 'LOCAL ONLY';
      if (procBytes[0]) procBytes[0].textContent = '1.2 KB (脱敏)';
      if (procBytes[1]) procBytes[1].textContent = '0 B';
      if (procBytes[2]) procBytes[2].textContent = '0.8 KB (脱敏)';
      if (procBytes[3]) procBytes[3].textContent = '0 B';
    }

    if (animate && !prefersReducedMotion) {
      gsap.fromTo(
        '.hf-pipe-card',
        { y: 6, opacity: 0.72 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.08, ease: 'power2.out' }
      );
    }
  };

  scenarioBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      scenarioBtns.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      currentScenario = btn.dataset.scenario || 'apikey';
      renderAirlock(true);
    });
  });

  airgapBtn?.addEventListener('click', () => {
    airgapOn = !airgapOn;
    renderAirlock(true);
  });

  replayBtn?.addEventListener('click', () => renderAirlock(true));
  renderAirlock(false);

  // Subtle floating 3D wireframe geometric shapes behind enterprise panel (faithful to HF DESIGN.md)
  const bgCanvas = document.getElementById('airlock-bg-canvas') as HTMLCanvasElement | null;
  const bCtx = bgCanvas?.getContext('2d');
  if (!bgCanvas || !bCtx) return;

  let bw = 0;
  let bh = 0;
  const resizeBg = () => {
    const rect = bgCanvas.parentElement?.getBoundingClientRect();
    if (!rect) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    bw = rect.width;
    bh = rect.height;
    bgCanvas.width = Math.floor(bw * dpr);
    bgCanvas.height = Math.floor(bh * dpr);
    bCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resizeBg();

  let angle = 0;
  const drawShapes = (isStatic = true) => {
    bCtx.clearRect(0, 0, bw, bh);
    const shapes = [
      { cx: bw * 0.86, cy: bh * 0.22, size: 38, speed: 0.008 },
      { cx: bw * 0.92, cy: bh * 0.76, size: 28, speed: -0.011 },
      { cx: bw * 0.12, cy: bh * 0.84, size: 24, speed: 0.006 },
    ];

    shapes.forEach((s, idx) => {
      const a = angle * s.speed + idx;
      bCtx.save();
      bCtx.translate(s.cx, s.cy);
      bCtx.rotate(a);
      bCtx.strokeStyle = airgapOn ? 'rgba(239, 68, 68, 0.22)' : 'rgba(148, 163, 184, 0.18)';
      bCtx.lineWidth = 1.2;
      bCtx.strokeRect(-s.size, -s.size, s.size * 2, s.size * 2);
      bCtx.rotate(0.45);
      bCtx.strokeRect(-s.size * 0.7, -s.size * 0.7, s.size * 1.4, s.size * 1.4);
      bCtx.restore();
    });

    if (!isStatic) {
      angle++;
    }
  };
  mountCanvasLoop(bgCanvas, ({ isStatic }) => drawShapes(isStatic), { onResize: resizeBg });
}

/* ==========================================================================
   6. 24 GB 4-Tier Memory Attribution Safe Relief Demo
   ========================================================================== */
function initMemoryRelief() {
  const btn = document.getElementById('mem-relief-btn');
  const totalEl = document.getElementById('mem-total-readout');
  const t2Val = document.getElementById('mem-t2-val');
  const t3Val = document.getElementById('mem-t3-val');
  const t4Val = document.getElementById('mem-t4-val');
  const t2Bar = document.getElementById('mem-t2-bar');
  const t3Bar = document.getElementById('mem-t3-bar');
  const t4Bar = document.getElementById('mem-t4-bar');

  let relieved = false;
  btn?.addEventListener('click', () => {
    relieved = !relieved;
    if (relieved) {
      if (totalEl) {
        totalEl.textContent = '已安全减压至 13.8 / 24.0 GB (释放 7.6 GB · Agent 零中断)';
        totalEl.classList.add('is-relieved');
      }
      if (t2Val) t2Val.textContent = '5.4 GB';
      if (t3Val) t3Val.textContent = '1.6 GB';
      if (t4Val) t4Val.textContent = '0.6 GB';
      if (t2Bar) t2Bar.style.width = '22.5%';
      if (t3Bar) t3Bar.style.width = '6.7%';
      if (t4Bar) t4Bar.style.width = '2.5%';
      if (btn) btn.textContent = '恢复高负载快照';
    } else {
      if (totalEl) {
        totalEl.textContent = '当前占用 21.4 / 24.0 GB (压力偏高)';
        totalEl.classList.remove('is-relieved');
      }
      if (t2Val) t2Val.textContent = '7.8 GB';
      if (t3Val) t3Val.textContent = '4.9 GB';
      if (t4Val) t4Val.textContent = '2.5 GB';
      if (t2Bar) t2Bar.style.width = '32.5%';
      if (t3Bar) t3Bar.style.width = '20.4%';
      if (t4Bar) t4Bar.style.width = '10.4%';
      if (btn) btn.textContent = '一键安全减压 (保活 Agent)';
    }
  });
}

/* ==========================================================================
   7. Module #3: Hardware Benchmarks Filter + Animated Eval Bars (#benchmarks)
   ========================================================================== */
interface HwRow {
  vendor: 'mac' | 'nvidia';
  hw: string;
  model: string;
  speed: number;
  speedLabel: string;
  score: string;
  tier: string;
  isOpus?: boolean;
}

const HW_ROWS: HwRow[] = [
  { vendor: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, speedLabel: '41 tok/s', score: '31.5', tier: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, speedLabel: '29.9 tok/s', score: '53.4', tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, speedLabel: '30 tok/s', score: '54.2', tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, speedLabel: '50 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, speedLabel: '68 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, speedLabel: '128.5 tok/s', score: '58.8', tier: '≈ Claude Opus 4.6', isOpus: true },
];

function initBenchmarks() {
  const tbody = document.getElementById('hw-table-body');
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]'));

  const renderRows = (filter: string) => {
    if (!tbody) return;
    const rows = filter === 'all' ? HW_ROWS : HW_ROWS.filter((r) => r.vendor === filter);
    tbody.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, Math.round((r.speed / 128.5) * 100));
        return `
        <tr>
          <td><strong>${r.hw}</strong></td>
          <td>${r.model}</td>
          <td>
            <div class="hf-speed-cell">
              <div class="hf-speed-bar"><div class="hf-speed-fill ${r.isOpus ? 'is-top' : ''}" style="width: ${pct}%"></div></div>
              <strong>${r.speedLabel}</strong>
            </div>
          </td>
          <td><strong>${r.score}</strong></td>
          <td><span class="hf-bench-badge ${r.isOpus ? 'is-opus' : ''}">${r.tier}</span></td>
        </tr>`;
      })
      .join('');
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      renderRows(btn.dataset.hwFilter || 'all');
    });
  });

  renderRows('all');

  // Animate LoCoMo & Linger Benchmark bars
  const fills = Array.from(document.querySelectorAll<HTMLElement>('.hf-eval-fill'));
  if (prefersReducedMotion) {
    fills.forEach((el) => {
      el.style.width = `${el.dataset.width || '0'}%`;
    });
  } else {
    ScrollTrigger.create({
      trigger: '#benchmarks',
      start: 'top 78%',
      once: true,
      onEnter: () => {
        fills.forEach((el, idx) => {
          gsap.to(el, {
            width: `${el.dataset.width || '0'}%`,
            duration: 0.75,
            delay: idx * 0.06,
            ease: 'power3.out',
          });
        });
      },
    });
  }
}

/* ==========================================================================
   8. Module #4: One-Line Install + Dry-Run Ed25519 + SHA-256 Approval Card
   ========================================================================== */
function initInstallAndApproval() {
  const platformTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-platform]'));
  const cmdEl = document.getElementById('install-cmd');
  const pkgMetaEl = document.getElementById('install-pkg-meta');
  const copyBtn = document.getElementById('copy-cmd-btn');
  const dryRunBtn = document.getElementById('dry-run-btn');
  const dryRunOut = document.getElementById('dryrun-output');

  const platforms: Record<string, { cmd: string; tags: string[] }> = {
    macos: {
      cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      tags: ['macOS Apple Silicon (.dmg)', '免 sudo', '保留 ~/.lingerx', '强制 SHA-256'],
    },
    windows: {
      cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
      tags: ['Windows x64 (setup.exe / portable.zip)', '内置 PowerShell & Git Bash', '无需 WSL', '免 UAC'],
    },
    linux: {
      cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      tags: ['Linux x64 (.tar.gz / Docker Compose)', '免 sudo', 'Systemd 用户态守护'],
    },
    mobile: {
      cmd: 'https://lingerx.oldwinter.top/downloads#mobile',
      tags: ['Android (.apk)', 'iOS TestFlight', '局域网直连本机 Live Center'],
    },
  };

  let currentCmd = platforms.macos.cmd;

  platformTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      platformTabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      const key = btn.dataset.platform || 'macos';
      const info = platforms[key] || platforms.macos;
      currentCmd = info.cmd;
      if (cmdEl) cmdEl.textContent = info.cmd;
      if (pkgMetaEl) {
        pkgMetaEl.innerHTML = info.tags.map((t) => `<span class="hf-tag-chip">${t}</span>`).join('');
      }
      if (copyBtn) copyBtn.textContent = '复制命令';
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(currentCmd);
    } catch {
      // Fallback silent
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1800);
  });

  // LINGERX_DRY_RUN=1 Ed25519 Fail-Closed Simulator
  let dryRunTimer: number | null = null;
  dryRunBtn?.addEventListener('click', () => {
    if (!dryRunOut) return;
    if (dryRunTimer) window.clearTimeout(dryRunTimer);
    dryRunOut.innerHTML = '';

    const steps = [
      { cls: 'hf-term-muted', text: '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh' },
      { cls: '', text: '[1/4] 连接 Cloudflare Worker 边缘验签节点 (Fail-Closed Mode)...' },
      { cls: '', text: '[2/4] 校验固定 Ed25519 公钥指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: 'hf-term-ok', text: '[3/4] ✓ Ed25519 签名验证通过 · Release v0.13.0 SHA-256 摘要一致' },
      { cls: 'hf-term-ok', text: '[4/4] ✓ DRY_RUN 完成（零文件写入 / 保留 ~/.lingerx / 可安全执行正式安装）' },
    ];

    let idx = 0;
    const appendNext = () => {
      if (idx >= steps.length) return;
      const line = document.createElement('div');
      line.className = `hf-term-line ${steps[idx].cls}`;
      line.textContent = steps[idx].text;
      dryRunOut.appendChild(line);
      dryRunOut.scrollTop = dryRunOut.scrollHeight;
      idx++;
      if (idx < steps.length) {
        dryRunTimer = window.setTimeout(appendNext, prefersReducedMotion ? 10 : 320);
      }
    };
    appendNext();
  });

  // SHA-256 Payload Hash-Lock Approval Card
  const originalPayload = `{
  "action": "git.push_signed_release",
  "repo": "oldwinter/linger",
  "ref": "refs/tags/v0.13.0",
  "target": "origin",
  "airlock_redacted": true,
  "max_bytes": 1024
}`;
  const tamperedPayload = `{
  "action": "git.push_signed_release",
  "repo": "oldwinter/linger",
  "ref": "refs/tags/v0.13.0",
  "target": "origin",
  "airlock_redacted": true,
  "max_bytes": 1025
}`;

  const lockedDigest = sha256Hex(originalPayload);
  const tamperedDigest = sha256Hex(tamperedPayload);

  const card = document.getElementById('approval-card');
  const payloadEl = document.getElementById('approval-payload-text');
  const hashLockedEl = document.getElementById('hash-locked');
  const hashCurrentEl = document.getElementById('hash-current');
  const statusBadge = document.getElementById('approval-status-badge');
  const alertEl = document.getElementById('approval-alert');
  const approveBtn = document.getElementById('approve-btn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('tamper-btn');
  const resetBtn = document.getElementById('reset-approval-btn');

  let state: 'pending' | 'approved' | 'tampered' = 'pending';

  const renderApproval = () => {
    if (hashLockedEl) hashLockedEl.textContent = lockedDigest;
    card?.classList.remove('is-tampered', 'is-approved');

    if (state === 'tampered') {
      card?.classList.add('is-tampered');
      if (payloadEl) {
        payloadEl.innerHTML = tamperedPayload.replace(
          '1025',
          '<span class="hf-tamper-highlight">1025</span>'
        );
      }
      if (hashCurrentEl) {
        hashCurrentEl.textContent = tamperedDigest;
        hashCurrentEl.className = 'hf-hash-val is-mismatch';
      }
      if (statusBadge) {
        statusBadge.textContent = '哈希失配 · 已熔断';
        statusBadge.className = 'hf-approval-status is-tampered';
      }
      if (alertEl) alertEl.hidden = false;
      if (approveBtn) {
        approveBtn.disabled = true;
        approveBtn.textContent = '已熔断：禁止放行 (SHA-256 失配)';
      }
    } else if (state === 'approved') {
      card?.classList.add('is-approved');
      if (payloadEl) payloadEl.textContent = originalPayload;
      if (hashCurrentEl) {
        hashCurrentEl.textContent = lockedDigest;
        hashCurrentEl.className = 'hf-hash-val is-match';
      }
      if (statusBadge) {
        statusBadge.textContent = '已签名放行 ✓';
        statusBadge.className = 'hf-approval-status is-approved';
      }
      if (alertEl) alertEl.hidden = true;
      if (approveBtn) {
        approveBtn.disabled = false;
        approveBtn.textContent = 'SHA-256 验签通过 · 已放行 ✓';
      }
    } else {
      if (payloadEl) payloadEl.textContent = originalPayload;
      if (hashCurrentEl) {
        hashCurrentEl.textContent = lockedDigest;
        hashCurrentEl.className = 'hf-hash-val is-match';
      }
      if (statusBadge) {
        statusBadge.textContent = '待签名审批';
        statusBadge.className = 'hf-approval-status is-pending';
      }
      if (alertEl) alertEl.hidden = true;
      if (approveBtn) {
        approveBtn.disabled = false;
        approveBtn.textContent = '验证哈希并批准放行';
      }
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (state !== 'tampered') {
      state = 'approved';
      renderApproval();
    }
  });

  tamperBtn?.addEventListener('click', () => {
    state = 'tampered';
    renderApproval();
  });

  resetBtn?.addEventListener('click', () => {
    state = 'pending';
    renderApproval();
  });

  renderApproval();
}

/* ==========================================================================
   9. GSAP ScrollTrigger Choreography (Zero Hero Opacity Stall)
   ========================================================================== */
function initScrollChoreography() {
  if (prefersReducedMotion) return;

  // Gentle entrance for below-the-fold cards only (never hide hero or whole sections at opacity: 0)
  const revealGroups = [
    '.hf-trending-panel',
    '.hf-feature-card',
    '.hf-library-card',
    '.hf-install-card, .hf-approval-card',
  ];

  revealGroups.forEach((selector) => {
    const els = gsap.utils.toArray<HTMLElement>(selector);
    if (!els.length) return;
    gsap.fromTo(
      els,
      { y: 18, opacity: 0.92 },
      {
        y: 0,
        opacity: 1,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: els[0],
          start: 'top 88%',
          once: true,
        },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initCommandPalette();
  initHeroCanvas();
  initHeroBrowser();
  initPolyStrata();
  initAirlock();
  initMemoryRelief();
  initBenchmarks();
  initInstallAndApproval();
  initScrollChoreography();
});

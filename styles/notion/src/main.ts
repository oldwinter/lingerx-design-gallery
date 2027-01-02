import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Pure JS SHA-256 for real cryptographic verification even over file:// */
function sha256Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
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
    for (let i = 0; i < 16; i++) W[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, W[i - 15]) ^ rotr(18, W[i - 15]) ^ (W[i - 15] >>> 3);
      const s1 = rotr(17, W[i - 2]) ^ rotr(19, W[i - 2]) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return H.map((v) => v.toString(16).padStart(8, '0')).join('');
}

/* ==========================================================================
   1. Deep Navy Hero Canvas: Scattered Brand Sticky-Note Dots + Mesh Wires
   ========================================================================== */
function initHeroStickyMesh() {
  const canvas = document.getElementById('nt-hero-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;

  const palette = ['#dd5b00', '#ff64c8', '#7b3ff2', '#2a9d99', '#1aae39', '#f5d75e'];
  interface StickyDot {
    rx: number;
    ry: number;
    size: number;
    color: string;
    phase: number;
    kind: 'dot' | 'note';
  }

  const dots: StickyDot[] = [
    { rx: 0.08, ry: 0.16, size: 12, color: palette[0], phase: 0.2, kind: 'note' },
    { rx: 0.14, ry: 0.42, size: 7, color: palette[1], phase: 1.4, kind: 'dot' },
    { rx: 0.06, ry: 0.65, size: 10, color: palette[5], phase: 2.3, kind: 'note' },
    { rx: 0.21, ry: 0.24, size: 6, color: palette[3], phase: 3.1, kind: 'dot' },
    { rx: 0.88, ry: 0.15, size: 12, color: palette[5], phase: 0.9, kind: 'note' },
    { rx: 0.93, ry: 0.38, size: 8, color: palette[2], phase: 2.1, kind: 'dot' },
    { rx: 0.84, ry: 0.54, size: 11, color: palette[4], phase: 4.0, kind: 'note' },
    { rx: 0.78, ry: 0.22, size: 7, color: palette[1], phase: 1.7, kind: 'dot' },
    { rx: 0.18, ry: 0.74, size: 8, color: palette[2], phase: 3.6, kind: 'dot' },
    { rx: 0.90, ry: 0.72, size: 10, color: palette[0], phase: 0.5, kind: 'note' },
  ];

  let w = 0;
  let h = 0;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let t = 0;
  const draw = (isStatic = true) => {
    ctx.clearRect(0, 0, w, h);

    // Subtle curved mesh wire arcs on left & right margins (Notion night shift motif)
    ctx.strokeStyle = 'rgba(214, 182, 246, 0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      const offset = i * 28 + Math.sin(t * 0.015 + i) * 6;
      ctx.beginPath();
      ctx.moveTo(-20, 60 + offset);
      ctx.bezierCurveTo(w * 0.14, 20 + offset, w * 0.22, 180 + offset, w * 0.34, 80 + offset);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(w + 20, 50 + offset);
      ctx.bezierCurveTo(w * 0.86, 160 + offset, w * 0.76, 30 + offset, w * 0.66, 130 + offset);
      ctx.stroke();
    }

    // Floating sticky notes and brand dots (desktop/tablet margins only; keep mobile copy 100% unobstructed)
    if (w >= 640) {
      dots.forEach((d) => {
        const x = d.rx * w;
        const y = d.ry * h + (prefersReducedMotion ? 0 : Math.sin(t * 0.025 + d.phase) * 7);
        ctx.save();
        ctx.translate(x, y);
        if (d.kind === 'note') {
          ctx.rotate(Math.sin(d.phase) * 0.16);
          ctx.fillStyle = d.color;
          ctx.beginPath();
          ctx.roundRect(-d.size, -d.size, d.size * 2, d.size * 2, 4);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          ctx.fillRect(-d.size + 3, -d.size + 4, d.size * 1.1, 2);
        } else {
          ctx.fillStyle = d.color;
          ctx.beginPath();
          ctx.arc(0, 0, d.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
    }

    if (!isStatic) {
      t++;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* ==========================================================================
   2. Hero Embedded Workspace Interactive Views
   ========================================================================== */
function initWorkspaceMockup() {
  const navBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-ws-view]'));
  const titleEl = document.getElementById('nt-mock-title');
  const boardEl = document.getElementById('nt-mock-board');

  const views: Record<string, { title: string; html: string }> = {
    kanban: {
      title: '夜间代理与本地推理看板',
      html: `
        <div class="nt-kanban-col">
          <div class="nt-kanban-head"><span class="nt-tag-orange">进行中 · Local GPU</span><span class="nt-kanban-cnt">2</span></div>
          <div class="nt-kanban-card">
            <div class="nt-k-title">Qwen3.8-Flash-Next 125B 架构评审</div>
            <div class="nt-k-props"><span class="nt-tag-purple">RTX 3060 12 GB</span><span class="nt-mono nt-k-num">45.5 tok/s</span></div>
          </div>
          <div class="nt-kanban-card">
            <div class="nt-k-title">Qwen4-35B-A3B 256K 稀疏检索</div>
            <div class="nt-k-props"><span class="nt-tag-green">DFlash2</span><span class="nt-mono nt-k-num">399 tok/s</span></div>
          </div>
        </div>
        <div class="nt-kanban-col">
          <div class="nt-kanban-head"><span class="nt-tag-purple">夜间 Dreaming</span><span class="nt-kanban-cnt">2</span></div>
          <div class="nt-kanban-card">
            <div class="nt-k-title">沉淀会议与邮件至 Markdown 图谱</div>
            <div class="nt-k-props"><span class="nt-tag-green">LoCoMo 95.0%</span><span class="nt-mono nt-k-num">可 grep</span></div>
          </div>
          <div class="nt-kanban-card">
            <div class="nt-k-title">安静自动化契约巡检</div>
            <div class="nt-k-props"><span class="nt-tag-orange">无变化 0 Token</span><span class="nt-mono nt-k-num">--on</span></div>
          </div>
        </div>
        <div class="nt-kanban-col">
          <div class="nt-kanban-head"><span class="nt-tag-green">已通过安全门禁</span><span class="nt-kanban-cnt">2</span></div>
          <div class="nt-kanban-card">
            <div class="nt-k-title">Privacy Airlock 易失 RAM 脱敏</div>
            <div class="nt-k-props"><span class="nt-tag-green">0 B 原词出站</span><span class="nt-mono nt-k-num">SSE 还原</span></div>
          </div>
          <div class="nt-kanban-card">
            <div class="nt-k-title">SHA-256 载荷哈希锁审批</div>
            <div class="nt-k-props"><span class="nt-tag-purple">1-bit 熔断</span><span class="nt-mono nt-k-num">Verified</span></div>
          </div>
        </div>`,
    },
    wiki: {
      title: 'Memory Wiki · 纯文本本机图谱 (95.0% LoCoMo)',
      html: `
        <div class="nt-kanban-col">
          <div class="nt-kanban-head"><span class="nt-tag-purple">项目决策</span><span class="nt-kanban-cnt">14 篇</span></div>
          <div class="nt-kanban-card">
            <div class="nt-k-title">polystrata-basinkv-config.md</div>
            <div class="nt-k-props"><span class="nt-tag-green">已同步 4 代理</span><span class="nt-mono nt-k-num">Git Tracked</span></div>
          </div>
          <div class="nt-kanban-card">
            <div class="nt-k-title">release-v0.13-ed25519.md</div>
            <div class="nt-k-props"><span class="nt-tag-purple">Fail-Closed</span><span class="nt-mono nt-k-num">Verified</span></div>
          </div>
        </div>
        <div class="nt-kanban-col">
          <div class="nt-kanban-head"><span class="nt-tag-orange">会议与邮件摘要</span><span class="nt-kanban-cnt">38 篇</span></div>
          <div class="nt-kanban-card">
            <div class="nt-k-title">每夜 03:00 Dreaming 自动提炼</div>
            <div class="nt-k-props"><span class="nt-tag-orange">纯本地 MD</span><span class="nt-mono nt-k-num">可 grep</span></div>
          </div>
          <div class="nt-kanban-card">
            <div class="nt-k-title">无变化 0 Token 安静契约</div>
            <div class="nt-k-props"><span class="nt-tag-green">零打扰</span><span class="nt-mono nt-k-num">Active</span></div>
          </div>
        </div>
        <div class="nt-kanban-col">
          <div class="nt-kanban-head"><span class="nt-tag-green">跨代理共享图谱</span><span class="nt-kanban-cnt">95.0%</span></div>
          <div class="nt-kanban-card">
            <div class="nt-k-title">Claude Code / Codex / Pi 统一读取</div>
            <div class="nt-k-props"><span class="nt-tag-purple">超越 Zep 94.7%</span><span class="nt-mono nt-k-num">#1 SOTA</span></div>
          </div>
        </div>`,
    },
    airlock: {
      title: 'Network Activity · 五类边界实时审计',
      html: `
        <div class="nt-kanban-col">
          <div class="nt-kanban-head"><span class="nt-tag-green">易失 RAM 脱敏</span><span class="nt-kanban-cnt">ACTIVE</span></div>
          <div class="nt-kanban-card">
            <div class="nt-k-title">API Key &amp; 10.24.8.19 自动替换</div>
            <div class="nt-k-props"><span class="nt-tag-green">0 B 原词外发</span><span class="nt-mono nt-k-num">0.4 ms</span></div>
          </div>
        </div>
        <div class="nt-kanban-col">
          <div class="nt-kanban-head"><span class="nt-tag-purple">Fill-Not-Reveal</span><span class="nt-kanban-cnt">VAULT</span></div>
          <div class="nt-kanban-card">
            <div class="nt-k-title">凭据金库代填，模型不见明文</div>
            <div class="nt-k-props"><span class="nt-tag-purple">Zero-Trust</span><span class="nt-mono nt-k-num">Locked</span></div>
          </div>
        </div>
        <div class="nt-kanban-col">
          <div class="nt-kanban-head"><span class="nt-tag-orange">Air-Gap 硬锁</span><span class="nt-kanban-cnt">READY</span></div>
          <div class="nt-kanban-card">
            <div class="nt-k-title">四进程一键切断公网归零 0 B</div>
            <div class="nt-k-props"><span class="nt-tag-orange">Offline 100%</span><span class="nt-mono nt-k-num">0 B</span></div>
          </div>
        </div>`,
    },
  };

  navBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      navBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const v = views[btn.dataset.wsView || 'kanban'];
      if (v && titleEl && boardEl) {
        titleEl.textContent = v.title;
        boardEl.innerHTML = v.html;
      }
    });
  });
}

/* ==========================================================================
   3. Module #1: PolyStrata + BasinKV Interactive Canvas inside Yellow Banner
   ========================================================================== */
interface NtTier {
  id: string;
  model: string;
  hw: string;
  desc: string;
  ctx: string;
  kvSave: string;
  tokBase: number;
  tokDflash: number;
  hot: number;
  warm: number;
  cold: number;
  canDflash: boolean;
}

const NT_TIERS: Record<string, NtTier> = {
  gpu8: {
    id: 'gpu8',
    model: 'Qwen4-35B-A3B (BasinKV)',
    hw: 'NVIDIA 8 GB VRAM + 32 GB RAM',
    desc: '8 GB 消费级显存开启 BasinKV 稀疏长上下文卸载，128K 上下文实测 82–94 tok/s，彻底告别显存爆炸。',
    ctx: '128K · 显存压降 -79%',
    kvSave: '-79%',
    tokBase: 88.0,
    tokDflash: 94.0,
    hot: 32,
    warm: 48,
    cold: 20,
    canDflash: false,
  },
  gpu12: {
    id: 'gpu12',
    model: 'Qwen3.8-Flash-Next 125B',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    desc: 'RTX 3060 12 GB + 64 GB RAM 协同调度 125B Claude 级模型，热/温/冷专家三层零阻塞接力，稳跑 45.5 tok/s。',
    ctx: '128K · 显存压降 -76%',
    kvSave: '-76%',
    tokBase: 45.5,
    tokDflash: 45.5,
    hot: 38,
    warm: 44,
    cold: 18,
    canDflash: false,
  },
  gpu24: {
    id: 'gpu24',
    model: 'Qwen4-35B-A3B + DFlash2',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    desc: '24 GB 4090 D 在 256K 超长上下文下直飙 131–191 tok/s，开启 DFlash2 投机解码峰值达到惊人的 399 tok/s！',
    ctx: '256K · 显存压降 -82%',
    kvSave: '-82%',
    tokBase: 191.0,
    tokDflash: 399.0,
    hot: 68,
    warm: 24,
    cold: 8,
    canDflash: true,
  },
  m5ultra: {
    id: 'm5ultra',
    model: 'Qwen4-35B-A3B (Unified)',
    hw: 'Apple M5 Ultra Unified Memory',
    desc: 'Apple M5 Ultra 统一内存零拷贝直通专家权重池，256K 长上下文全程稳定 105 tok/s，桌面静音高效运行。',
    ctx: '256K · 显存压降 -80%',
    kvSave: '-80%',
    tokBase: 105.0,
    tokDflash: 105.0,
    hot: 76,
    warm: 20,
    cold: 4,
    canDflash: false,
  },
};

function initPolyStrata() {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-nt-tier]'));
  const dflashBtn = document.getElementById('nt-dflash-btn');
  const descEl = document.getElementById('nt-poly-desc');
  const tokEl = document.getElementById('nt-poly-tok');
  const modelEl = document.getElementById('nt-spec-model');
  const hwEl = document.getElementById('nt-spec-hw');
  const ctxEl = document.getElementById('nt-spec-ctx');
  const splitEl = document.getElementById('nt-spec-split');
  const canvas = document.getElementById('nt-poly-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');

  let cur = NT_TIERS.gpu12;
  let dflash = false;
  const anim = { tok: 45.5 };

  const selectTier = (key: string, forceDflash?: boolean) => {
    cur = NT_TIERS[key] || NT_TIERS.gpu12;
    if (typeof forceDflash === 'boolean') {
      dflash = cur.canDflash && forceDflash;
    } else if (!cur.canDflash) {
      dflash = false;
    }

    tabs.forEach((b) => {
      const on = b.dataset.ntTier === cur.id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });

    if (dflashBtn) {
      dflashBtn.classList.toggle('is-active', dflash);
      dflashBtn.setAttribute('aria-pressed', String(dflash));
      dflashBtn.textContent = dflash
        ? 'DFlash2 已开启 (399 tok/s 峰值!)'
        : '开启 DFlash2 投机解码 (399 tok/s)';
    }

    if (descEl) descEl.textContent = cur.desc;
    if (modelEl) modelEl.textContent = cur.model;
    if (hwEl) hwEl.textContent = cur.hw;
    if (ctxEl) ctxEl.textContent = cur.ctx;
    if (splitEl) splitEl.textContent = `${cur.hot}% VRAM · ${cur.warm}% RAM · ${cur.cold}% NVMe`;

    const target = dflash && cur.canDflash ? cur.tokDflash : cur.tokBase;
    if (prefersReducedMotion) {
      anim.tok = target;
      if (tokEl) tokEl.textContent = target.toFixed(1);
    } else {
      gsap.to(anim, {
        tok: target,
        duration: 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          if (tokEl) tokEl.textContent = anim.tok.toFixed(1);
        },
      });
    }
  };

  tabs.forEach((btn) => btn.addEventListener('click', () => selectTier(btn.dataset.ntTier || 'gpu12')));
  dflashBtn?.addEventListener('click', () => {
    if (cur.id !== 'gpu24') {
      selectTier('gpu24', true);
    } else {
      selectTier('gpu24', !dflash);
    }
  });

  selectTier('gpu12');

  if (!canvas || !ctx) return;
  let w = 780;
  let h = 290;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(300, rect.width);
    h = 290;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const tokens = Array.from({ length: 16 }, (_, i) => ({
    lane: i % 3,
    t: (i * 0.19) % 1,
    speed: 0.0065 + (i % 3) * 0.0022,
  }));

  let tick = 0;
  const draw = (isStatic = true) => {
    ctx.clearRect(0, 0, w, h);

    // Warm Notion dot-paper background
    ctx.fillStyle = '#e5e3df';
    for (let x = 16; x < w; x += 24) {
      for (let y = 16; y < h; y += 24) {
        ctx.fillRect(x, y, 2, 2);
      }
    }

    const leftX = 18;
    const routerW = Math.min(116, w * 0.2);
    const laneX = leftX + routerW + Math.max(36, w * 0.08);
    const curveX = Math.max(laneX + 140, w * 0.68);
    const laneW = Math.max(115, curveX - laneX - 18);
    const curveW = Math.max(96, w - curveX - 16);

    // Router card (Notion purple)
    ctx.fillStyle = '#5645d4';
    ctx.beginPath();
    ctx.roundRect(leftX, 92, routerW, 104, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 12px "Inter", sans-serif';
    ctx.fillText('PolyStrata', leftX + 12, 126);
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillStyle = '#e6e0f5';
    ctx.fillText(dflash ? 'DFlash2 ON' : 'MoE Router', leftX + 12, 148);
    ctx.fillText(cur.ctx.split(' ')[0], leftX + 12, 170);

    const lanes = [
      { y: 54, name: 'HOT · VRAM', pct: cur.hot, bg: '#e6e0f5', accent: '#5645d4' },
      { y: 145, name: 'WARM · RAM', pct: cur.warm, bg: '#dcecfa', accent: '#0075de' },
      { y: 236, name: 'COLD · NVMe', pct: cur.cold, bg: '#ffe8d4', accent: '#dd5b00' },
    ];

    const sx = leftX + routerW;
    const sy = 144;

    lanes.forEach((ln, idx) => {
      ctx.strokeStyle = ln.accent;
      ctx.globalAlpha = 0.3;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(sx + 28, sy, laneX - 28, ln.y, laneX, ln.y);
      ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.fillStyle = ln.bg;
      ctx.strokeStyle = '#e5e3df';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(laneX, ln.y - 28, laneW, 56, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#37352f';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(`${ln.name} (${ln.pct}%)`, laneX + 10, ln.y - 9);

      const blocks = 8;
      const gap = 4;
      const bw = Math.max(6, (laneW - 20 - gap * (blocks - 1)) / blocks);
      const active = Math.max(1, Math.round((ln.pct / 100) * blocks));
      for (let b = 0; b < blocks; b++) {
        const glow = Math.sin(tick * 0.08 + idx * 1.4 + b * 0.7) > 0.1;
        ctx.fillStyle = b < active ? ln.accent : '#ffffff';
        ctx.globalAlpha = b < active ? (glow ? 1 : 0.72) : 0.85;
        ctx.beginPath();
        ctx.roundRect(laneX + 10 + b * (bw + gap), ln.y + 3, bw, 15, 4);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });

    const mult = dflash ? 2.2 : cur.tokBase / 70;
    tokens.forEach((tk) => {
      if (!prefersReducedMotion) tk.t = (tk.t + tk.speed * Math.max(0.7, Math.min(2.5, mult))) % 1;
      const ln = lanes[tk.lane];
      const u = tk.t;
      const mu = 1 - u;
      const px = mu * mu * mu * sx + 3 * mu * mu * u * (sx + 28) + 3 * mu * u * u * (laneX - 28) + u * u * u * laneX;
      const py = mu * mu * mu * sy + 3 * mu * mu * u * sy + 3 * mu * u * u * ln.y + u * u * u * ln.y;
      ctx.fillStyle = dflash && tk.lane === 0 ? '#1aae39' : ln.accent;
      ctx.beginPath();
      ctx.arc(px, py, dflash ? 4.2 : 3.4, 0, Math.PI * 2);
      ctx.fill();
    });

    // BasinKV Curve Card on Right
    if (curveW > 88) {
      ctx.fillStyle = '#f6f5f4';
      ctx.strokeStyle = '#e5e3df';
      ctx.beginPath();
      ctx.roundRect(curveX, 24, curveW, 242, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#1a1a1a';
      ctx.font = '600 11px "Inter", sans-serif';
      ctx.fillText('BasinKV 稀疏压降', curveX + 10, 46);

      const gx = curveX + 12;
      const gy = 238;
      const gw = curveW - 24;
      const gh = 160;

      ctx.strokeStyle = '#c8c4be';
      ctx.beginPath();
      ctx.moveTo(gx, gy - gh);
      ctx.lineTo(gx, gy);
      ctx.lineTo(gx + gw, gy);
      ctx.stroke();

      // Dense red line
      ctx.strokeStyle = '#e03131';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(gx, gy - 8);
      ctx.lineTo(gx + gw, gy - gh + 10);
      ctx.stroke();
      ctx.setLineDash([]);

      // BasinKV green curve
      ctx.strokeStyle = '#1aae39';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const u = i / 20;
        const x = gx + u * gw;
        const y = gy - 14 - Math.log1p(u * 5.5) * 22 - Math.sin(tick * 0.05 + u * 4) * 1.5;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.fillStyle = '#117a29';
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.fillText(`BasinKV ${cur.kvSave}`, gx + 6, gy - 62);
    }

    if (!isStatic) {
      tick++;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* ==========================================================================
   4. 24 GB Safe Memory Relief Interaction
   ========================================================================== */
function initMemoryRelief() {
  const btn = document.getElementById('nt-relief-btn');
  const status = document.getElementById('nt-relief-status');
  const m2 = document.getElementById('nt-m2');
  const m3 = document.getElementById('nt-m3');
  const m4 = document.getElementById('nt-m4');
  const b2 = document.getElementById('nt-b2');
  const b3 = document.getElementById('nt-b3');
  const b4 = document.getElementById('nt-b4');

  let done = false;
  btn?.addEventListener('click', () => {
    done = !done;
    if (done) {
      if (status) {
        status.textContent = '13.8 / 24.0 GB · 已释放 7.6 GB (Agent 零中断)';
        status.classList.add('is-relieved');
      }
      if (m2) m2.textContent = '5.4 GB';
      if (m3) m3.textContent = '1.6 GB';
      if (m4) m4.textContent = '0.6 GB';
      if (b2) b2.style.width = '22.5%';
      if (b3) b3.style.width = '6.7%';
      if (b4) b4.style.width = '2.5%';
      if (btn) btn.textContent = '还原高负载状态';
    } else {
      if (status) {
        status.textContent = '21.4 / 24.0 GB · 建议释放冷缓存';
        status.classList.remove('is-relieved');
      }
      if (m2) m2.textContent = '7.8 GB';
      if (m3) m3.textContent = '4.9 GB';
      if (m4) m4.textContent = '2.5 GB';
      if (b2) b2.style.width = '32.5%';
      if (b3) b3.style.width = '20.4%';
      if (b4) b4.style.width = '10.4%';
      if (btn) btn.textContent = '一键安全减压 (不杀活跃 Agent)';
    }
  });
}

/* ==========================================================================
   5. Module #2: Privacy Airlock Sandbox + Air-Gap 0 B (#airlock)
   ========================================================================== */
function initAirlock() {
  const doc = document.getElementById('nt-airlock-doc');
  const rawEl = document.getElementById('nt-scene-raw');
  const cloudEl = document.getElementById('nt-scene-cloud');
  const restoredEl = document.getElementById('nt-scene-restored');
  const cloudCard = document.getElementById('nt-stage-cloud');
  const cloudTitle = document.getElementById('nt-cloud-title');
  const cloudTag = document.getElementById('nt-cloud-tag');
  const cloudNote = document.getElementById('nt-cloud-note');
  const restoreTag = document.getElementById('nt-restore-tag');
  const outVal = document.getElementById('nt-outbound-val');
  const outBadge = document.getElementById('nt-outbound-badge');
  const airgapBtn = document.getElementById('nt-airgap-btn');
  const airgapLabel = document.getElementById('nt-airgap-label');
  const segBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-nt-scene]'));
  const procs = [1, 2, 3, 4].map((n) => document.getElementById(`nt-p${n}`));

  const scenes: Record<string, { raw: string; cloud: string; restored: string }> = {
    apikey: {
      raw: `发布边缘函数并注入密钥 <span class="nt-hi-secret">sk-live-9f8a7c4e2b11d03x</span>\n写入区域集群 ap-southeast-1。`,
      cloud: `发布边缘函数并注入密钥 <span class="nt-hi-token">[AIRLOCK_KEY_01]</span>\n写入区域集群 ap-southeast-1。`,
      restored: `✓ SSE 还原并由 Fill-Not-Reveal 金库代填：\nexport API_KEY="<span class="nt-hi-restored">sk-live-9f8a7c4e2b11d03x</span>"`,
    },
    ip: {
      raw: `连接内网主库 <span class="nt-hi-secret">10.24.8.19:5432</span> 排查死锁，\n检查跳板节点 <span class="nt-hi-secret">10.24.0.4</span> 连接池。`,
      cloud: `连接内网主库 <span class="nt-hi-token">[INT_IP_01]:5432</span> 排查死锁，\n检查跳板节点 <span class="nt-hi-token">[INT_IP_02]</span> 连接池。`,
      restored: `✓ 已生成本机排查命令：\npsql -h <span class="nt-hi-restored">10.24.8.19</span> -p 5432 -c "SELECT * FROM pg_locks;"`,
    },
    codename: {
      raw: `整理 <span class="nt-hi-secret">Project-Helios-V4</span> 本周良率纪要，\n对比 <span class="nt-hi-secret">Wafer-Slot-Q3-SH</span> 排期风险。`,
      cloud: `整理 <span class="nt-hi-token">[CODENAME_ALPHA]</span> 本周良率纪要，\n对比 <span class="nt-hi-token">[SCHEDULE_02]</span> 排期风险。`,
      restored: `✓ 已写回本机 Memory Wiki：\n- <span class="nt-hi-restored">Project-Helios-V4</span> 关键风险 2 项\n- <span class="nt-hi-restored">Wafer-Slot-Q3-SH</span> 建议提前锁定`,
    },
  };

  let curScene = 'apikey';
  let airgap = false;

  const render = () => {
    const s = scenes[curScene] || scenes.apikey;
    if (rawEl) rawEl.innerHTML = s.raw;
    if (restoredEl) restoredEl.innerHTML = s.restored;

    if (airgap) {
      doc?.classList.add('is-airgap');
      airgapBtn?.classList.add('is-on');
      airgapBtn?.setAttribute('aria-pressed', 'true');
      if (airgapLabel) airgapLabel.textContent = 'Air-Gap 0 B 已锁死 (点击恢复)';
      cloudCard?.classList.add('is-blocked');
      if (cloudTitle) cloudTitle.textContent = '2. 公网出站通道 (已硬阻断)';
      if (cloudTag) {
        cloudTag.textContent = '0 B BLOCKED';
        cloudTag.className = 'nt-tag-orange';
      }
      if (cloudEl) {
        cloudEl.innerHTML = `<span class="nt-hi-secret">[AIR-GAP 0 B HARD LOCK]</span>\n四进程所有公网请求已被硬拦截归零。\n任务已自动切换至本机 PolyStrata 推理。`;
      }
      if (cloudNote) cloudNote.textContent = '纯本地离线回路运行，0 字节触达外部网络。';
      if (restoreTag) restoreTag.textContent = '纯本地直出';
      if (outVal) outVal.textContent = '0 B';
      if (outBadge) outBadge.textContent = '四进程纯本地离线 · 0 B 出站';
      procs.forEach((p) => {
        if (p) p.textContent = '0 B';
      });
    } else {
      doc?.classList.remove('is-airgap');
      airgapBtn?.classList.remove('is-on');
      airgapBtn?.setAttribute('aria-pressed', 'false');
      if (airgapLabel) airgapLabel.textContent = '开启 Air-Gap 0 B 纯本地硬锁';
      cloudCard?.classList.remove('is-blocked');
      if (cloudTitle) cloudTitle.textContent = '2. 云端所见载荷 (脱敏占位符)';
      if (cloudTag) {
        cloudTag.textContent = '0 明文泄漏';
        cloudTag.className = 'nt-tag-purple';
      }
      if (cloudEl) cloudEl.innerHTML = s.cloud;
      if (cloudNote) cloudNote.textContent = '云端模型仅处理脱敏后的安全占位符，无法触达真实凭据。';
      if (restoreTag) restoreTag.textContent = '0.4 ms 还原';
      if (outVal) outVal.textContent = '2.0 KB';
      if (outBadge) outBadge.textContent = '仅脱敏占位符 · 原词 0 B';
      if (procs[0]) procs[0].textContent = '1.2 KB';
      if (procs[1]) procs[1].textContent = '0 B';
      if (procs[2]) procs[2].textContent = '0.8 KB';
      if (procs[3]) procs[3].textContent = '0 B';
    }
  };

  segBtns.forEach((b) => {
    b.addEventListener('click', () => {
      segBtns.forEach((x) => {
        x.classList.remove('is-active');
        x.setAttribute('aria-selected', 'false');
      });
      b.classList.add('is-active');
      b.setAttribute('aria-selected', 'true');
      curScene = b.dataset.ntScene || 'apikey';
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
   6. Module #3: Hardware Comparison Table + LoCoMo / Linger Benchmark Bars
   ========================================================================== */
const HW_DATA = [
  { vendor: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, speedText: '41 tok/s', score: '31.5', tier: '≈ Gemini 2.5 Pro', tag: 'nt-tag-orange' },
  { vendor: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, speedText: '29.9 tok/s', score: '53.4', tier: '≈ Claude Sonnet 4.6', tag: 'nt-tag-green' },
  { vendor: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, speedText: '30 tok/s', score: '54.2', tier: '≈ Claude Sonnet 4.6', tag: 'nt-tag-green' },
  { vendor: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, speedText: '50 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6', tag: 'nt-tag-green' },
  { vendor: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, speedText: '68 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6', tag: 'nt-tag-green' },
  { vendor: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, speedText: '128.5 tok/s', score: '58.8', tier: '≈ Claude Opus 4.6', tag: 'nt-tag-purple' },
];

function initBenchmarks() {
  const tbody = document.getElementById('nt-hw-tbody');
  const filters = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-nt-hw]'));

  const render = (v: string) => {
    if (!tbody) return;
    const rows = v === 'all' ? HW_DATA : HW_DATA.filter((r) => r.vendor === v);
    tbody.innerHTML = rows
      .map((r) => {
        const w = Math.min(100, Math.round((r.speed / 128.5) * 100));
        return `
          <tr>
            <td><strong>${r.hw}</strong></td>
            <td class="nt-mono">${r.model}</td>
            <td>
              <div class="nt-speed-inline">
                <div class="nt-speed-mini"><div class="nt-speed-mini-fill" style="width:${w}%"></div></div>
                <strong class="nt-mono">${r.speedText}</strong>
              </div>
            </td>
            <td class="nt-mono"><strong>${r.score}</strong></td>
            <td><span class="${r.tag}">${r.tier}</span></td>
          </tr>`;
      })
      .join('');
  };

  filters.forEach((b) => {
    b.addEventListener('click', () => {
      filters.forEach((x) => {
        x.classList.remove('is-active');
        x.setAttribute('aria-selected', 'false');
      });
      b.classList.add('is-active');
      b.setAttribute('aria-selected', 'true');
      render(b.dataset.ntHw || 'all');
    });
  });

  render('all');

  const bars = Array.from(document.querySelectorAll<HTMLElement>('.nt-bar-progress'));
  if (prefersReducedMotion) {
    bars.forEach((b) => (b.style.width = `${b.dataset.w || '0'}%`));
  } else {
    ScrollTrigger.create({
      trigger: '#benchmarks',
      start: 'top 76%',
      once: true,
      onEnter: () => {
        bars.forEach((b, i) => {
          gsap.to(b, { width: `${b.dataset.w || '0'}%`, duration: 0.75, delay: i * 0.05, ease: 'power3.out' });
        });
      },
    });
  }
}

/* ==========================================================================
   7. Module #4: Install + Ed25519 Dry-Run + SHA-256 Approval Card (#install)
   ========================================================================== */
function initInstall() {
  const osBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-nt-os]'));
  const cmdEl = document.getElementById('nt-install-cmd');
  const tagsEl = document.getElementById('nt-pkg-tags');
  const copyBtn = document.getElementById('nt-copy-btn');
  const dryBtn = document.getElementById('nt-dryrun-btn');
  const term = document.getElementById('nt-dryrun-term');

  const osMap: Record<string, { cmd: string; tags: Array<{ text: string; cls: string }> }> = {
    macos: {
      cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      tags: [
        { text: 'macOS Apple Silicon (.dmg)', cls: 'nt-tag-purple' },
        { text: '免 sudo', cls: 'nt-tag-green' },
        { text: '保留 ~/.lingerx', cls: 'nt-tag-orange' },
      ],
    },
    windows: {
      cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
      tags: [
        { text: 'Windows x64 (setup.exe / portable.zip)', cls: 'nt-tag-purple' },
        { text: '内置 PowerShell & Git Bash · 无需 WSL', cls: 'nt-tag-green' },
        { text: '免 UAC', cls: 'nt-tag-orange' },
      ],
    },
    linux: {
      cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      tags: [
        { text: 'Linux x64 (.tar.gz / Docker Compose)', cls: 'nt-tag-purple' },
        { text: '免 sudo', cls: 'nt-tag-green' },
        { text: '强制 SHA-256', cls: 'nt-tag-orange' },
      ],
    },
    mobile: {
      cmd: 'https://lingerx.oldwinter.top/downloads#mobile',
      tags: [
        { text: 'Android (.apk)', cls: 'nt-tag-purple' },
        { text: 'iOS TestFlight', cls: 'nt-tag-green' },
        { text: '直连本机 Live Center', cls: 'nt-tag-orange' },
      ],
    },
  };

  let curCmd = osMap.macos.cmd;
  osBtns.forEach((b) => {
    b.addEventListener('click', () => {
      osBtns.forEach((x) => {
        x.classList.remove('is-active');
        x.setAttribute('aria-selected', 'false');
      });
      b.classList.add('is-active');
      b.setAttribute('aria-selected', 'true');
      const d = osMap[b.dataset.ntOs || 'macos'] || osMap.macos;
      curCmd = d.cmd;
      if (cmdEl) cmdEl.textContent = d.cmd;
      if (tagsEl) tagsEl.innerHTML = d.tags.map((t) => `<span class="${t.cls}">${t.text}</span>`).join('');
      if (copyBtn) copyBtn.textContent = '复制';
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(curCmd);
    } catch {
      // ignore
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => (copyBtn.textContent = '复制'), 1800);
  });

  let timer: number | null = null;
  dryBtn?.addEventListener('click', () => {
    if (!term) return;
    if (timer) window.clearTimeout(timer);
    term.innerHTML = '';
    const lines = [
      { cls: 'nt-term-muted', txt: '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh' },
      { cls: '', txt: '[1/4] Cloudflare Worker 边缘节点 Fail-Closed 验签握手...' },
      { cls: '', txt: '[2/4] 校验固定 Ed25519 指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: 'nt-term-ok', txt: '[3/4] ✓ Ed25519 签名有效 · 二进制 SHA-256 校验一致' },
      { cls: 'nt-term-ok', txt: '[4/4] ✓ DRY_RUN 预检通过（零文件写入 / 完整保留 ~/.lingerx）' },
    ];
    let i = 0;
    const step = () => {
      if (i >= lines.length) return;
      const div = document.createElement('div');
      div.className = lines[i].cls;
      div.textContent = lines[i].txt;
      term.appendChild(div);
      i++;
      if (i < lines.length) timer = window.setTimeout(step, prefersReducedMotion ? 10 : 300);
    };
    step();
  });

  // SHA-256 Payload Hash-Lock Approval Card
  const basePayload = `{
  "workspace": "LingerX HQ",
  "action": "webhook.dispatch_report",
  "endpoint": "https://ops.internal/release-v0.13",
  "airlock_redacted": true,
  "checksum_mode": "fail-closed",
  "batch_limit": 36
}`;
  const badPayload = `{
  "workspace": "LingerX HQ",
  "action": "webhook.dispatch_report",
  "endpoint": "https://ops.internal/release-v0.13",
  "airlock_redacted": true,
  "checksum_mode": "fail-closed",
  "batch_limit": 37
}`;

  const lockHash = sha256Hex(basePayload);
  const badHash = sha256Hex(badPayload);

  const box = document.getElementById('nt-approval-box');
  const statusEl = document.getElementById('nt-ap-status');
  const lockEl = document.getElementById('nt-hash-lock');
  const nowEl = document.getElementById('nt-hash-now');
  const payloadView = document.getElementById('nt-payload-view');
  const banner = document.getElementById('nt-tamper-banner');
  const approveBtn = document.getElementById('nt-approve-btn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('nt-tamper-btn');
  const resetBtn = document.getElementById('nt-reset-btn');

  let state: 'pending' | 'approved' | 'tampered' = 'pending';

  const drawState = () => {
    if (lockEl) lockEl.textContent = lockHash;
    box?.classList.remove('is-approved', 'is-tampered');

    if (state === 'tampered') {
      box?.classList.add('is-tampered');
      if (statusEl) {
        statusEl.textContent = '哈希失配 · 已熔断';
        statusEl.className = 'nt-badge-orange';
      }
      if (nowEl) {
        nowEl.textContent = badHash;
        nowEl.className = 'nt-prop-val nt-mono nt-hash-sm is-bad';
      }
      if (payloadView) {
        payloadView.innerHTML = badPayload.replace('37', '<span class="nt-tamper-byte">37</span>');
      }
      if (banner) banner.hidden = false;
      if (approveBtn) {
        approveBtn.disabled = true;
        approveBtn.textContent = '已熔断：禁止放行 (SHA-256 失配)';
      }
    } else if (state === 'approved') {
      box?.classList.add('is-approved');
      if (statusEl) {
        statusEl.textContent = '已签名放行 ✓';
        statusEl.className = 'nt-tag-green';
      }
      if (nowEl) {
        nowEl.textContent = lockHash;
        nowEl.className = 'nt-prop-val nt-mono nt-hash-sm is-ok';
      }
      if (payloadView) payloadView.textContent = basePayload;
      if (banner) banner.hidden = true;
      if (approveBtn) {
        approveBtn.disabled = false;
        approveBtn.textContent = 'SHA-256 验签一致 · 已放行 ✓';
      }
    } else {
      if (statusEl) {
        statusEl.textContent = '待审批';
        statusEl.className = 'nt-tag-orange';
      }
      if (nowEl) {
        nowEl.textContent = lockHash;
        nowEl.className = 'nt-prop-val nt-mono nt-hash-sm is-ok';
      }
      if (payloadView) payloadView.textContent = basePayload;
      if (banner) banner.hidden = true;
      if (approveBtn) {
        approveBtn.disabled = false;
        approveBtn.textContent = '验证 SHA-256 并批准放行';
      }
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (state !== 'tampered') {
      state = 'approved';
      drawState();
    }
  });
  tamperBtn?.addEventListener('click', () => {
    state = 'tampered';
    drawState();
  });
  resetBtn?.addEventListener('click', () => {
    state = 'pending';
    drawState();
  });
  drawState();
}

function initScrollAnimations() {
  if (prefersReducedMotion) return;
  const groups = ['.nt-pastel-trio > article', '.nt-bento-grid > article', '.nt-tier-row > div'];
  groups.forEach((sel) => {
    const els = gsap.utils.toArray<HTMLElement>(sel);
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
        scrollTrigger: { trigger: els[0], start: 'top 88%', once: true },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroStickyMesh();
  initWorkspaceMockup();
  initPolyStrata();
  initMemoryRelief();
  initAirlock();
  initBenchmarks();
  initInstall();
  initScrollAnimations();
});

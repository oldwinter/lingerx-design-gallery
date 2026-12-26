import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. Mobile Drawer Navigation
   ========================================================================== */
const mobileMenuBtn = document.getElementById('mobileMenuBtn') as HTMLButtonElement | null;
const mobileDrawer = document.getElementById('mobileDrawer') as HTMLDivElement | null;

if (mobileMenuBtn && mobileDrawer) {
  mobileMenuBtn.addEventListener('click', () => {
    const expanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
    mobileMenuBtn.setAttribute('aria-expanded', String(!expanded));
    mobileDrawer.hidden = expanded;
  });

  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
      mobileDrawer.hidden = true;
    });
  });
}

/* ==========================================================================
   2. Hero 60fps Figma Multiplayer Vector Canvas
   ========================================================================== */
type HeroMode = 'orchestrate' | 'memory' | 'airlock';

interface BoardCard {
  id: string;
  label: string;
  sub: string;
  fill: string;
  rx: number;
  ry: number;
  rw: number;
  rh: number;
  angle: number;
}

interface AgentCursor {
  name: string;
  color: string;
  textColor: string;
  x: number;
  y: number;
  tx: number;
  ty: number;
  phase: number;
}

function initHeroCanvas(): void {
  const canvas = document.getElementById('figmaHeroCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const coordEl = document.getElementById('heroCanvasCoord');
  let mode: HeroMode = 'orchestrate';
  let width = 1000;
  let height = 410;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let pointer = { x: -1, y: -1, active: false };

  const cardsByMode: Record<HeroMode, BoardCard[]> = {
    orchestrate: [
      { id: 'c1', label: 'PolyStrata 125B', sub: 'RTX 3060 12 GB · 45.5 tok/s', fill: '#dceeb1', rx: 0.08, ry: 0.14, rw: 0.25, rh: 0.30, angle: -0.018 },
      { id: 'c2', label: 'BasinKV 256K', sub: '4090 D + DFlash2 · 399 tok/s', fill: '#c5b0f4', rx: 0.40, ry: 0.12, rw: 0.26, rh: 0.30, angle: 0.012 },
      { id: 'c3', label: 'Herdr-Core L1/L2', sub: '热升级保活 · 断点续跑', fill: '#f3c9b6', rx: 0.71, ry: 0.22, rw: 0.23, rh: 0.30, angle: -0.012 },
      { id: 'c4', label: 'Memory Wiki', sub: 'LoCoMo 95.0% · 本机 Markdown', fill: '#f4ecd6', rx: 0.24, ry: 0.54, rw: 0.25, rh: 0.26, angle: 0.015 },
      { id: 'c5', label: 'Privacy Airlock', sub: '易失 RAM 脱敏 · Air-Gap 0 B', fill: '#c8e6cd', rx: 0.56, ry: 0.56, rw: 0.25, rh: 0.26, angle: -0.01 }
    ],
    memory: [
      { id: 'm1', label: 'Claude Code', sub: '读取 ~/.lingerx/wiki', fill: '#dceeb1', rx: 0.07, ry: 0.18, rw: 0.22, rh: 0.26, angle: -0.02 },
      { id: 'm2', label: 'Memory Wiki Core', sub: '95.0% LoCoMo · 纯文本图谱', fill: '#f4ecd6', rx: 0.38, ry: 0.22, rw: 0.26, rh: 0.34, angle: 0 },
      { id: 'm3', label: 'Codex & Pi', sub: '零重复上下文注入', fill: '#c5b0f4', rx: 0.72, ry: 0.16, rw: 0.22, rh: 0.26, angle: 0.018 },
      { id: 'm4', label: 'Dreaming 03:00', sub: '夜间递归归纳 · 0 Token 静默', fill: '#efd4d4', rx: 0.12, ry: 0.56, rw: 0.24, rh: 0.24, angle: 0.01 },
      { id: 'm5', label: 'Antigravity', sub: '实时共享 --on 事件流', fill: '#c8e6cd', rx: 0.68, ry: 0.54, rw: 0.24, rh: 0.24, angle: -0.014 }
    ],
    airlock: [
      { id: 'a1', label: '本机明文 RAM', sub: 'sk-live-98f2… · 10.24.8.19', fill: '#efd4d4', rx: 0.08, ry: 0.20, rw: 0.24, rh: 0.32, angle: -0.01 },
      { id: 'a2', label: 'Airlock 气闸核心', sub: '纯易失内存双向映射表', fill: '#1f1d3d', rx: 0.38, ry: 0.16, rw: 0.25, rh: 0.38, angle: 0 },
      { id: 'a3', label: 'SSE 毫秒还原', sub: '原词回填 · 0 字节落盘', fill: '#c8e6cd', rx: 0.70, ry: 0.20, rw: 0.24, rh: 0.32, angle: 0.012 },
      { id: 'a4', label: 'Air-Gap 0 B 硬锁', sub: '四进程纯本地离线模式', fill: '#dceeb1', rx: 0.37, ry: 0.62, rw: 0.27, rh: 0.22, angle: 0 }
    ]
  };

  const cursors: AgentCursor[] = [
    { name: 'Claude Code', color: '#000000', textColor: '#ffffff', x: 180, y: 120, tx: 320, ty: 180, phase: 0 },
    { name: 'Another Me', color: '#ff3d8b', textColor: '#ffffff', x: 640, y: 150, tx: 520, ty: 240, phase: 1.7 },
    { name: 'PolyStrata', color: '#1ea64a', textColor: '#ffffff', x: 420, y: 290, tx: 760, ty: 160, phase: 3.1 }
  ];

  function resize(): void {
    const rect = canvas!.getBoundingClientRect();
    width = Math.max(320, Math.round(rect.width));
    height = Math.max(260, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas!.width = width * dpr;
    canvas!.height = height * dpr;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize);

  canvas.addEventListener('pointermove', (ev) => {
    const rect = canvas.getBoundingClientRect();
    pointer = { x: ev.clientX - rect.left, y: ev.clientY - rect.top, active: true };
    if (coordEl) {
      coordEl.textContent = `X: ${Math.round(pointer.x)} · Y: ${Math.round(pointer.y)} · 100%`;
    }
  });

  canvas.addEventListener('pointerleave', () => {
    pointer.active = false;
  });

  document.querySelectorAll<HTMLButtonElement>('[data-hero-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-hero-mode]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      mode = (btn.dataset.heroMode as HeroMode) || 'orchestrate';
    });
  });

  function drawRoundedRect(x: number, y: number, w: number, h: number, r: number): void {
    ctx!.beginPath();
    ctx!.moveTo(x + r, y);
    ctx!.lineTo(x + w - r, y);
    ctx!.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx!.lineTo(x + w, y + h - r);
    ctx!.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx!.lineTo(x + r, y + h);
    ctx!.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx!.lineTo(x, y + r);
    ctx!.quadraticCurveTo(x, y, x + r, y);
    ctx!.closePath();
  }

  function drawCursor(x: number, y: number, name: string, color: string, textColor: string): void {
    ctx!.save();
    ctx!.translate(x, y);
    ctx!.beginPath();
    ctx!.moveTo(0, 0);
    ctx!.lineTo(0, 16);
    ctx!.lineTo(5, 12);
    ctx!.lineTo(12, 11);
    ctx!.closePath();
    ctx!.fillStyle = color;
    ctx!.fill();
    ctx!.strokeStyle = '#ffffff';
    ctx!.lineWidth = 1.5;
    ctx!.stroke();

    ctx!.font = '500 11px "JetBrains Mono", monospace';
    const tw = ctx!.measureText(name).width + 14;
    drawRoundedRect(10, 12, tw, 22, 11);
    ctx!.fillStyle = color;
    ctx!.fill();
    ctx!.fillStyle = textColor;
    ctx!.fillText(name, 17, 27);
    ctx!.restore();
  }

  function render(now: number): void {
    const t = now * 0.001;
    ctx!.clearRect(0, 0, width, height);

    const cards = cardsByMode[mode];
    const centers: { x: number; y: number }[] = [];

    // Compute card geometry (responsive non-overlapping mobile grid below 560px)
    const isNarrow = width < 560;
    const activeCards = isNarrow ? cards.slice(0, 4) : cards;
    const boxes = activeCards.map((c, idx) => {
      let w: number;
      let h: number;
      let x: number;
      let y: number;
      if (isNarrow) {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const padX = 14;
        const gapX = 12;
        w = Math.floor((width - padX * 2 - gapX) / 2);
        h = 92;
        x = padX + col * (w + gapX);
        y = 18 + row * (h + 18);
      } else {
        w = Math.max(150, Math.min(265, width * c.rw));
        h = Math.max(76, Math.min(112, height * c.rh));
        x = Math.min(width - w - 16, Math.max(16, width * c.rx));
        y = Math.min(height - h - 76, Math.max(16, height * c.ry));
      }
      centers.push({ x: x + w * 0.5, y: y + h * 0.5 });
      return { ...c, x, y, w, h, angle: isNarrow ? 0 : c.angle };
    });

    // Draw Figma Bezier connector noodles + animated pulse dots
    for (let i = 0; i < centers.length - 1; i++) {
      const a = centers[i];
      const b = centers[i + 1];
      const midX = (a.x + b.x) * 0.5;
      ctx!.beginPath();
      ctx!.moveTo(a.x, a.y);
      ctx!.bezierCurveTo(midX, a.y, midX, b.y, b.x, b.y);
      ctx!.strokeStyle = '#000000';
      ctx!.lineWidth = 1.5;
      ctx!.setLineDash([5, 5]);
      ctx!.stroke();
      ctx!.setLineDash([]);

      // Moving pulse token along curve
      const u = prefersReducedMotion ? 0.5 : (t * 0.45 + i * 0.27) % 1;
      const inv = 1 - u;
      const px = inv * inv * inv * a.x + 3 * inv * inv * u * midX + 3 * inv * u * u * midX + u * u * u * b.x;
      const py = inv * inv * inv * a.y + 3 * inv * inv * u * a.y + 3 * inv * u * u * b.y + u * u * u * b.y;
      ctx!.beginPath();
      ctx!.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx!.fillStyle = i % 2 === 0 ? '#ff3d8b' : '#000000';
      ctx!.fill();
    }

    // Draw smart-guide redline measurement on active hover or center card
    if (boxes.length >= 2) {
      const b0 = boxes[0];
      const b1 = boxes[1];
      const gy = Math.min(b0.y + b0.h * 0.5, b1.y + b1.h * 0.5);
      if (b1.x > b0.x + b0.w + 18) {
        ctx!.strokeStyle = '#ff3d8b';
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.moveTo(b0.x + b0.w, gy);
        ctx!.lineTo(b1.x, gy);
        ctx!.stroke();

        const gapPx = Math.round(b1.x - (b0.x + b0.w));
        ctx!.fillStyle = '#ff3d8b';
        const gx = (b0.x + b0.w + b1.x) * 0.5 - 18;
        drawRoundedRect(gx, gy - 10, 36, 18, 4);
        ctx!.fill();
        ctx!.fillStyle = '#ffffff';
        ctx!.font = '500 10px "JetBrains Mono", monospace';
        ctx!.fillText(`${gapPx}px`, gx + 5, gy + 2);
      }
    }

    // Draw Figma Artboard Cards with selection handles
    boxes.forEach((b, idx) => {
      const bob = prefersReducedMotion ? 0 : Math.sin(t * 1.4 + idx * 1.3) * 2.5;
      ctx!.save();
      ctx!.translate(b.x + b.w * 0.5, b.y + b.h * 0.5 + bob);
      ctx!.rotate(b.angle);
      ctx!.translate(-b.w * 0.5, -b.h * 0.5);

      drawRoundedRect(0, 0, b.w, b.h, 12);
      ctx!.fillStyle = b.fill;
      ctx!.fill();
      ctx!.strokeStyle = idx === 1 ? '#000000' : 'rgba(0,0,0,0.28)';
      ctx!.lineWidth = idx === 1 ? 2 : 1;
      ctx!.stroke();

      // Figma corner resize handles on highlighted artboard
      if (idx === 1) {
        const hs = 6;
        const pts = [[0, 0], [b.w, 0], [0, b.h], [b.w, b.h]];
        pts.forEach(([cx, cy]) => {
          ctx!.fillStyle = '#ffffff';
          ctx!.strokeStyle = '#000000';
          ctx!.lineWidth = 1.5;
          ctx!.fillRect(cx - hs / 2, cy - hs / 2, hs, hs);
          ctx!.strokeRect(cx - hs / 2, cy - hs / 2, hs, hs);
        });
      }

      const isDark = b.fill === '#1f1d3d';
      ctx!.fillStyle = isDark ? '#ffffff' : '#000000';
      ctx!.font = '700 14px "Inter", sans-serif';
      ctx!.fillText(b.label, 14, 28, b.w - 28);

      ctx!.font = '400 11px "JetBrains Mono", monospace';
      ctx!.fillStyle = isDark ? '#dceeb1' : '#000000';
      ctx!.fillText(b.sub, 14, 52, b.w - 28);

      ctx!.fillStyle = isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)';
      ctx!.fillRect(14, b.h - 18, b.w - 28, 4);
      ctx!.fillStyle = isDark ? '#dceeb1' : '#000000';
      const prog = 0.45 + 0.4 * Math.abs(Math.sin(t * 0.7 + idx));
      ctx!.fillRect(14, b.h - 18, (b.w - 28) * (prefersReducedMotion ? 0.72 : prog), 4);

      ctx!.restore();
    });

    // Draw Multiplayer Agent Cursors
    cursors.forEach((cur, idx) => {
      const targetBox = boxes[idx % boxes.length];
      const orbitX = targetBox.x + targetBox.w * 0.6 + Math.cos(t * 0.9 + cur.phase) * 38;
      const orbitY = targetBox.y + targetBox.h * 0.55 + Math.sin(t * 1.1 + cur.phase) * 24;
      if (prefersReducedMotion) {
        cur.x = targetBox.x + targetBox.w * 0.7;
        cur.y = targetBox.y + targetBox.h * 0.7;
      } else {
        cur.x += (orbitX - cur.x) * 0.04;
        cur.y += (orbitY - cur.y) * 0.04;
      }
      drawCursor(cur.x, cur.y, cur.name, cur.color, cur.textColor);
    });

    if (pointer.active) {
      drawCursor(pointer.x, pointer.y, 'You (Local)', '#000000', '#dceeb1');
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(render);
    }
  }

  requestAnimationFrame(render);
}

/* ==========================================================================
   3. PolyStrata MoE + BasinKV Interactive Router (#polystrata)
   ========================================================================== */
interface PolyTier {
  hw: string;
  model: string;
  tokBase: number;
  tokDflash?: number;
  ctx: string;
  split: string;
  kv: string;
  note: string;
  vramPct: number;
  ramPct: number;
  kvPct: number;
  hotCount: number;
  warmCount: number;
  coldCount: number;
}

const POLY_TIERS: Record<string, PolyTier> = {
  '8gb': {
    hw: 'NVIDIA 8 GB VRAM + 32 GB RAM',
    model: 'Qwen4-35B-A3B · BasinKV 128K',
    tokBase: 88.0,
    ctx: '128K',
    split: '12 / 14 / 6 专家',
    kv: 'BasinKV 5.1× 压缩',
    note: '消费级 8 GB 显存下飙至 82–94 tok/s @ 128K',
    vramPct: 68,
    ramPct: 44,
    kvPct: 19,
    hotCount: 12,
    warmCount: 14,
    coldCount: 6
  },
  '12gb': {
    hw: 'RTX 3060 12 GB VRAM + 64 GB RAM + NVMe',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    tokBase: 45.5,
    ctx: '128K',
    split: '18 / 34 / 12 专家',
    kv: 'BasinKV 4.2× 压缩',
    note: '消费级 12 GB 显卡跑 125B Claude 级模型达 45.5 tok/s',
    vramPct: 78,
    ramPct: 62,
    kvPct: 24,
    hotCount: 18,
    warmCount: 22,
    coldCount: 10
  },
  '24gb': {
    hw: 'RTX 4090 D 24 GB VRAM + 64 GB RAM',
    model: 'Qwen4-35B-A3B · BasinKV 256K',
    tokBase: 191.0,
    tokDflash: 399.0,
    ctx: '256K',
    split: '28 / 12 / 4 专家',
    kv: 'BasinKV 6.0× 稀疏',
    note: '256K 上下文达 131–191 tok/s，开启 DFlash2 投机解码峰值 399 tok/s',
    vramPct: 86,
    ramPct: 32,
    kvPct: 21,
    hotCount: 28,
    warmCount: 12,
    coldCount: 4
  },
  m5: {
    hw: 'Apple M5 Ultra Unified Memory',
    model: 'Qwen4-35B-A3B · Metal Unified',
    tokBase: 105.0,
    ctx: '256K',
    split: '32 统一热池 / 0 换出',
    kv: 'BasinKV 4.8× 统一内存',
    note: 'Apple M5 Ultra 稳定输出 105 tok/s @ 256K，静音无风扇咆哮',
    vramPct: 64,
    ramPct: 64,
    kvPct: 18,
    hotCount: 30,
    warmCount: 8,
    coldCount: 2
  }
};

function initPolyStrata(): void {
  const canvas = document.getElementById('polyCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let activeKey = '12gb';
  let dflashOn = true;
  let width = 620;
  let height = 290;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const hwLabel = document.getElementById('polyHwLabel')!;
  const modelLabel = document.getElementById('polyModelLabel')!;
  const tokVal = document.getElementById('polyTokVal')!;
  const ctxVal = document.getElementById('polyCtxVal')!;
  const splitVal = document.getElementById('polySplitVal')!;
  const kvVal = document.getElementById('polyKvVal')!;
  const noteEl = document.getElementById('polyNote')!;
  const barVramPct = document.getElementById('barVramPct')!;
  const barRamPct = document.getElementById('barRamPct')!;
  const barKvPct = document.getElementById('barKvPct')!;
  const barVramFill = document.getElementById('barVramFill') as HTMLDivElement;
  const barRamFill = document.getElementById('barRamFill') as HTMLDivElement;
  const barKvFill = document.getElementById('barKvFill') as HTMLDivElement;
  const dflashWrap = document.getElementById('polyDflashWrap') as HTMLDivElement;
  const dflashToggle = document.getElementById('dflashToggle') as HTMLButtonElement;
  const dflashState = document.getElementById('dflashState')!;

  function resize(): void {
    const rect = canvas!.getBoundingClientRect();
    width = Math.max(280, Math.round(rect.width));
    height = Math.max(220, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas!.width = width * dpr;
    canvas!.height = height * dpr;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  const numObj = { val: 45.5 };

  function applyTier(key: string): void {
    activeKey = key;
    const t = POLY_TIERS[key];
    const targetTok = t.tokDflash && dflashOn ? t.tokDflash : t.tokBase;

    hwLabel.textContent = t.hw;
    modelLabel.textContent = t.model;
    ctxVal.textContent = t.ctx;
    splitVal.textContent = t.split;
    kvVal.textContent = t.kv;
    noteEl.textContent = t.note;

    dflashWrap.style.visibility = t.tokDflash ? 'visible' : 'hidden';

    barVramPct.textContent = `${t.vramPct}%`;
    barRamPct.textContent = `${t.ramPct}%`;
    barKvPct.textContent = `${t.kvPct}%`;
    barVramFill.style.width = `${t.vramPct}%`;
    barRamFill.style.width = `${t.ramPct}%`;
    barKvFill.style.width = `${t.kvPct}%`;

    if (prefersReducedMotion) {
      numObj.val = targetTok;
      tokVal.textContent = targetTok.toFixed(1).replace(/\.0$/, '');
    } else {
      gsap.to(numObj, {
        val: targetTok,
        duration: 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          tokVal.textContent = numObj.val >= 100 ? Math.round(numObj.val).toString() : numObj.val.toFixed(1);
        }
      });
    }
  }

  document.querySelectorAll<HTMLButtonElement>('[data-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll<HTMLButtonElement>('[data-tier]').forEach((b) => {
        b.classList.remove('is-selected');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-selected');
      btn.setAttribute('aria-selected', 'true');
      applyTier(btn.dataset.tier || '12gb');
    });
  });

  dflashToggle.addEventListener('click', () => {
    dflashOn = !dflashOn;
    dflashToggle.setAttribute('aria-pressed', String(dflashOn));
    dflashState.textContent = dflashOn ? 'ON' : 'OFF';
    applyTier(activeKey);
  });

  applyTier('12gb');

  function drawPoly(now: number): void {
    const t = now * 0.001;
    const tier = POLY_TIERS[activeKey];
    ctx!.clearRect(0, 0, width, height);

    const lanes = [
      { label: 'HOT · VRAM', y: 58, count: tier.hotCount, fill: '#000000', text: '#ffffff' },
      { label: 'WARM · RAM', y: 128, count: tier.warmCount, fill: '#c5b0f4', text: '#000000' },
      { label: 'COLD · NVMe', y: 198, count: tier.coldCount, fill: '#f3c9b6', text: '#000000' }
    ];

    const leftPad = 104;
    const usableW = Math.max(120, width - leftPad - 24);

    lanes.forEach((lane, li) => {
      // Lane label
      ctx!.fillStyle = '#000000';
      ctx!.font = '500 11px "JetBrains Mono", monospace';
      ctx!.fillText(lane.label, 14, lane.y + 4);

      // Baseline rail
      ctx!.strokeStyle = '#e6e6e6';
      ctx!.lineWidth = 2;
      ctx!.beginPath();
      ctx!.moveTo(leftPad, lane.y);
      ctx!.lineTo(leftPad + usableW, lane.y);
      ctx!.stroke();

      // Expert pills
      const shown = Math.min(lane.count, 16);
      const step = usableW / Math.max(shown, 1);
      for (let i = 0; i < shown; i++) {
        const cx = leftPad + step * (i + 0.5);
        const pulse = prefersReducedMotion ? 0 : Math.sin(t * (3.2 - li * 0.7) + i * 0.85);
        const active = pulse > 0.45;
        const r = active ? 8.5 : 6;
        ctx!.beginPath();
        ctx!.arc(cx, lane.y, r, 0, Math.PI * 2);
        ctx!.fillStyle = active ? (li === 0 ? '#1ea64a' : lane.fill) : lane.fill;
        ctx!.fill();
        ctx!.strokeStyle = '#000000';
        ctx!.lineWidth = active ? 1.8 : 1;
        ctx!.stroke();
      }
    });

    // BasinKV Sparse Context Curve at Bottom
    const baseY = height - 24;
    ctx!.fillStyle = '#000000';
    ctx!.font = '500 11px "JetBrains Mono", monospace';
    ctx!.fillText(`BASINKV ${tier.ctx}`, 14, baseY - 6);

    ctx!.beginPath();
    ctx!.moveTo(leftPad, baseY);
    const steps = 40;
    for (let s = 0; s <= steps; s++) {
      const ratio = s / steps;
      const x = leftPad + ratio * usableW;
      // Basin shape: high sink tokens at start + high recent window at end, deep sparse basin in middle
      const sink = Math.exp(-ratio * 10) * 32;
      const recent = Math.exp(-(1 - ratio) * 9) * 34;
      const wave = prefersReducedMotion ? 0 : Math.sin(t * 2.5 + ratio * 12) * 2.2;
      const h = 6 + sink + recent + wave;
      ctx!.lineTo(x, baseY - h);
    }
    ctx!.lineTo(leftPad + usableW, baseY);
    ctx!.closePath();
    ctx!.fillStyle = 'rgba(30, 166, 74, 0.22)';
    ctx!.fill();
    ctx!.strokeStyle = '#1ea64a';
    ctx!.lineWidth = 2;
    ctx!.stroke();

    if (!prefersReducedMotion) {
      requestAnimationFrame(drawPoly);
    }
  }

  requestAnimationFrame(drawPoly);
}

/* ==========================================================================
   4. Privacy Airlock Sandbox & Air-Gap 0 B Switch (#airlock)
   ========================================================================== */
interface AirlockScenario {
  localHtml: string;
  cloudHtml: string;
  restoredHtml: string;
  bytes: string;
}

const AIRLOCK_SCENARIOS: Record<string, AirlockScenario> = {
  apikey: {
    localHtml:
      '请检查生产网关配置并用密钥\n<span class="tok-secret">sk-prod-98f2a7c4e1b09d44</span>\n验证 Webhook 签名是否生效。',
    cloudHtml:
      '请检查生产网关配置并用密钥\n<span class="tok-mask">[RAM_SECRET_KEY_01]</span>\n验证 Webhook 签名是否生效。',
    restoredHtml:
      '已验证：使用 <span class="tok-restored">sk-prod-98f2a7c4e1b09d44</span>\n计算的 HMAC-SHA256 签名有效，原密钥未离机。',
    bytes: '1.42 KB'
  },
  intranet: {
    localHtml:
      '排查内网核心数据库节点\n<span class="tok-secret">10.24.8.19:5432</span>\n在昨晚备份后的连接池抖动。',
    cloudHtml:
      '排查内网核心数据库节点\n<span class="tok-mask">[RAM_INTRANET_HOST_02]</span>\n在昨晚备份后的连接池抖动。',
    restoredHtml:
      '建议将 <span class="tok-restored">10.24.8.19:5432</span> 的\nmax_connections 调整至 240 并开启连接复用。',
    bytes: '1.18 KB'
  },
  codename: {
    localHtml:
      '汇总代号 <span class="tok-secret">Project-Helios-Q4</span> 的\n并购尽调要点与核心专利清单。',
    cloudHtml:
      '汇总代号 <span class="tok-mask">[RAM_CODENAME_03]</span> 的\n并购尽调要点与核心专利清单。',
    restoredHtml:
      '已生成 <span class="tok-restored">Project-Helios-Q4</span>\n执行摘要（共 4 项专利风险，SSE 毫秒还原）。',
    bytes: '1.65 KB'
  }
};

function initAirlock(): void {
  const localEl = document.getElementById('airlockLocal');
  const cloudEl = document.getElementById('airlockCloud');
  const restoredEl = document.getElementById('airlockRestored');
  const wirePane = document.getElementById('airlockWirePane');
  const wireTitle = document.getElementById('airlockWireTitle');
  const wireBadge = document.getElementById('airlockWireBadge');
  const restoreBadge = document.getElementById('airlockRestoreBadge');
  const airgapToggle = document.getElementById('airgapToggle') as HTMLButtonElement | null;
  const airgapControl = document.getElementById('airgapControl');
  const airgapBytes = document.getElementById('airgapBytes');
  const airgapSwitchLabel = document.getElementById('airgapSwitchLabel');

  if (!localEl || !cloudEl || !restoredEl || !airgapToggle) return;

  let currentScenario = 'apikey';
  let airGapLocked = false;

  function renderAirlock(): void {
    const s = AIRLOCK_SCENARIOS[currentScenario];
    localEl!.innerHTML = s.localHtml;

    if (airGapLocked) {
      wirePane?.classList.add('is-blocked');
      if (wireTitle) wireTitle.textContent = 'STAGE 2 · 公网出站通道（已硬锁阻断）';
      if (wireBadge) {
        wireBadge.textContent = 'AIR-GAP 0 B';
        wireBadge.className = 'pane-badge pane-badge--blocked';
      }
      if (restoreBadge) restoreBadge.textContent = 'PolyStrata 本地直出';
      cloudEl!.textContent =
        '[BLOCKED] AIR-GAP 0 B HARD LOCK ACTIVE\nAll 4 processes isolated to localhost.\nPublic egress dropped: 0 Bytes sent.';
      restoredEl!.innerHTML = s.restoredHtml + '\n<span class="tok-restored">[由本机 PolyStrata 离线直算完成]</span>';
      if (airgapBytes) airgapBytes.textContent = '出站：0 B（四进程纯本地离线）';
      if (airgapSwitchLabel) airgapSwitchLabel.textContent = '已锁定 Air-Gap 0 B（点击解除）';
      airgapControl?.classList.add('is-locked');
    } else {
      wirePane?.classList.remove('is-blocked');
      if (wireTitle) wireTitle.textContent = 'STAGE 2 · 出站占位符载荷（云端所见）';
      if (wireBadge) {
        wireBadge.textContent = 'RAM 实时脱敏';
        wireBadge.className = 'pane-badge pane-badge--lilac';
      }
      if (restoreBadge) restoreBadge.textContent = '1.2 ms 还原';
      cloudEl!.innerHTML = s.cloudHtml;
      restoredEl!.innerHTML = s.restoredHtml;
      if (airgapBytes) airgapBytes.textContent = `出站：${s.bytes} (已脱敏)`;
      if (airgapSwitchLabel) airgapSwitchLabel.textContent = '开启纯本地 0 B 硬锁';
      airgapControl?.classList.remove('is-locked');
    }

    document.querySelectorAll<HTMLElement>('#processGrid .proc-item').forEach((item) => {
      const dest = item.querySelector<HTMLElement>('.proc-dest');
      const egress = item.querySelector<HTMLElement>('.proc-egress');
      if (airGapLocked) {
        item.classList.add('is-blocked');
        if (dest?.dataset.offline) dest.textContent = dest.dataset.offline;
        if (egress?.dataset.offline) egress.textContent = egress.dataset.offline;
      } else {
        item.classList.remove('is-blocked');
        if (dest?.dataset.online) dest.textContent = dest.dataset.online;
        if (egress?.dataset.online) {
          egress.textContent = item.dataset.proc === 'airlock' ? s.bytes : egress.dataset.online;
        }
      }
    });
  }

  document.querySelectorAll<HTMLButtonElement>('[data-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll<HTMLButtonElement>('[data-scenario]').forEach((b) => {
        b.classList.remove('is-selected');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-selected');
      btn.setAttribute('aria-selected', 'true');
      currentScenario = btn.dataset.scenario || 'apikey';
      renderAirlock();
    });
  });

  airgapToggle.addEventListener('click', () => {
    airGapLocked = !airGapLocked;
    airgapToggle.setAttribute('aria-checked', String(airGapLocked));
    renderAirlock();
  });

  renderAirlock();
}

/* ==========================================================================
   5. 6-Tier Consumer Hardware Benchmarks Filter (#benchmarks)
   ========================================================================== */
interface HardwareRow {
  vendor: 'mac' | 'nvidia';
  vendorLabel: string;
  tier: string;
  model: string;
  tok: number;
  simplex: number;
  equiv: string;
  isOpus?: boolean;
}

const HARDWARE_TIERS: HardwareRow[] = [
  { vendor: 'mac', vendorLabel: 'APPLE SILICON', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tok: 41, simplex: 31.5, equiv: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', vendorLabel: 'APPLE SILICON', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: 29.9, simplex: 53.4, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', vendorLabel: 'APPLE SILICON', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tok: 30, simplex: 54.2, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', vendorLabel: 'NVIDIA RTX', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 50, simplex: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', vendorLabel: 'NVIDIA RTX', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 68, simplex: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', vendorLabel: 'NVIDIA RTX', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: 128.5, simplex: 58.8, equiv: '≈ Claude Opus 4.6', isOpus: true }
];

function initBenchmarks(): void {
  const grid = document.getElementById('hwGrid');
  if (!grid) return;

  function renderCards(filter: string): void {
    const rows = filter === 'all' ? HARDWARE_TIERS : HARDWARE_TIERS.filter((r) => r.vendor === filter);
    grid!.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, Math.round((r.tok / 128.5) * 100));
        return `
          <article class="hw-card">
            <div class="hw-card__top">
              <span class="hw-vendor">${r.vendorLabel}</span>
              <span class="hw-tier-tag ${r.isOpus ? 'hw-tier-tag--opus' : ''}">${r.equiv}</span>
            </div>
            <h3 class="card-title">${r.tier}</h3>
            <div class="hw-model">${r.model}</div>
            <div class="hw-metrics">
              <div>
                <div class="caption-mono">吞吐速度</div>
                <div class="hw-metric-val">${r.tok} <small style="font-size:13px;font-weight:400;">tok/s</small></div>
              </div>
              <div>
                <div class="caption-mono">SIMPLEXAI 评分</div>
                <div class="hw-metric-val">${r.simplex}</div>
              </div>
            </div>
            <div class="hw-bar"><div class="hw-bar__fill" style="width:${pct}%"></div></div>
          </article>
        `;
      })
      .join('');

    if (!prefersReducedMotion) {
      gsap.fromTo(
        grid!.querySelectorAll('.hw-card'),
        { y: 12, opacity: 0.25 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.05, ease: 'power2.out' }
      );
    }
  }

  document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]').forEach((b) => {
        b.classList.remove('is-selected');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-selected');
      btn.setAttribute('aria-selected', 'true');
      renderCards(btn.dataset.hwFilter || 'all');
    });
  });

  renderCards('all');
}

/* ==========================================================================
   6. 24 GB 4-Tier Memory Attribution Relief (#runtime)
   ========================================================================== */
function initMemoryRelief(): void {
  const btn = document.getElementById('reliefBtn') as HTMLButtonElement | null;
  const totalEl = document.getElementById('memTotalVal');
  const tier3Val = document.getElementById('tier3Val');
  const tier4Val = document.getElementById('tier4Val');
  const tier3Fill = document.getElementById('tier3Fill') as HTMLDivElement | null;
  const tier4Fill = document.getElementById('tier4Fill') as HTMLDivElement | null;
  const statusEl = document.getElementById('reliefStatus');
  if (!btn || !totalEl || !tier3Val || !tier4Val || !tier3Fill || !tier4Fill || !statusEl) return;

  let relieved = false;
  btn.addEventListener('click', () => {
    relieved = !relieved;
    if (relieved) {
      totalEl.textContent = '14.2 / 24.0 GB';
      tier3Val.textContent = '0.5 GB · 已安全回收';
      tier4Val.textContent = '0.1 GB · 已换出至冷盘';
      tier3Fill.style.width = '4%';
      tier4Fill.style.width = '1%';
      btn.textContent = '恢复高负载演示';
      statusEl.textContent = '已安全释放 5.6 GB 缓存！Tier 1 活跃 Claude Code / Codex 与 Tier 2 模型热池 0 中断。';
    } else {
      totalEl.textContent = '19.8 / 24.0 GB';
      tier3Val.textContent = '4.6 GB · 可安全释放';
      tier4Val.textContent = '1.6 GB · 可换出';
      tier3Fill.style.width = '23%';
      tier4Fill.style.width = '8%';
      btn.textContent = '一键安全减压';
      statusEl.textContent = '点击「一键安全减压」立即释放 Tier 3–4 冗余缓存，绝不终止活跃 Agent。';
    }
  });
}

/* ==========================================================================
   7. Install Deck + LINGERX_DRY_RUN=1 Ed25519 + SHA-256 Hash-Lock (#install)
   ========================================================================== */
interface PlatformSpec {
  pkg: string;
  meta: string;
  cmd: string;
  dryPrefix: string;
}

const PLATFORMS: Record<string, PlatformSpec> = {
  macos: {
    pkg: 'APPLE SILICON · .DMG + ONE-LINER',
    meta: '免 sudo · 保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dryPrefix: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh'
  },
  windows: {
    pkg: 'WINDOWS X64 · SETUP.EXE / PORTABLE.ZIP',
    meta: '免 UAC · 内置 PowerShell & Git Bash · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    dryPrefix: '$env:LINGERX_DRY_RUN=1; irm https://lingerx.oldwinter.top/install.ps1 | iex'
  },
  linux: {
    pkg: 'LINUX X64 · .TAR.GZ / DOCKER COMPOSE',
    meta: '免 sudo · 强制 SHA-256 校验',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dryPrefix: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh'
  },
  mobile: {
    pkg: 'ANDROID .APK + IOS TESTFLIGHT',
    meta: '局域网直连本机 Live Center · 0 云中转',
    cmd: '# 访问 https://lingerx.oldwinter.top/mobile 下载签名 APK 或加入 TestFlight',
    dryPrefix: 'lingerx-cli verify --target mobile-v0.13.0.apk --dry-run'
  }
};

const ED25519_FP = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

async function sha256Hex(text: string): Promise<string> {
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback if non-secure context
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return (h1 >>> 0).toString(16).padStart(8, '0').repeat(4) + (h2 >>> 0).toString(16).padStart(8, '0').repeat(4);
}

function initInstallAndHashLock(): void {
  let currentPlatform = 'macos';
  let dryRunTimer: number | null = null;

  const pkgLabel = document.getElementById('platformPkgLabel')!;
  const metaLabel = document.getElementById('platformMeta')!;
  const cmdEl = document.getElementById('installCmdText')!;
  const copyBtn = document.getElementById('copyCmdBtn') as HTMLButtonElement;
  const dryRunBtn = document.getElementById('dryRunBtn') as HTMLButtonElement;
  const dryRunLog = document.getElementById('dryRunLog')!;

  document.querySelectorAll<HTMLButtonElement>('[data-platform]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll<HTMLButtonElement>('[data-platform]').forEach((b) => {
        b.classList.remove('is-selected');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-selected');
      btn.setAttribute('aria-selected', 'true');
      currentPlatform = btn.dataset.platform || 'macos';
      const spec = PLATFORMS[currentPlatform];
      pkgLabel.textContent = spec.pkg;
      metaLabel.textContent = spec.meta;
      cmdEl.textContent = spec.cmd;
    });
  });

  copyBtn.addEventListener('click', async () => {
    const text = PLATFORMS[currentPlatform].cmd;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback ignored cleanly
    }
    copyBtn.textContent = '已复制命令 ✓';
    window.setTimeout(() => {
      copyBtn.textContent = '复制安装命令';
    }, 1800);
  });

  dryRunBtn.addEventListener('click', () => {
    if (dryRunTimer) window.clearInterval(dryRunTimer);
    const spec = PLATFORMS[currentPlatform];
    const lines = [
      `$ ${spec.dryPrefix}`,
      `[1/4] Fetching release manifest from Cloudflare Worker edge...`,
      `[2/4] Verifying Ed25519 signature (Fail-Closed mode)...`,
      `      Pinned pubkey: ${ED25519_FP}`,
      `[3/4] SHA-256 archive checksum MATCH · ~/.lingerx preserved`,
      `[4/4] DRY_RUN PASS — 0 files modified, ready for clean install.`
    ];
    let idx = 0;
    dryRunLog.textContent = '';
    if (prefersReducedMotion) {
      dryRunLog.textContent = lines.join('\n');
      return;
    }
    dryRunTimer = window.setInterval(() => {
      dryRunLog.textContent += (idx === 0 ? '' : '\n') + lines[idx];
      idx++;
      if (idx >= lines.length && dryRunTimer) {
        window.clearInterval(dryRunTimer);
        dryRunTimer = null;
      }
    }, 240);
  });

  // SHA-256 Payload Hash-Lock Approval Card
  const CLEAN_PAYLOAD = `{
  "action": "release.publish",
  "version": "v0.13.0",
  "channel": "stable",
  "target": "lingerx.oldwinter.top",
  "egress_bytes": 0
}`;
  const TAMPERED_PAYLOAD = `{
  "action": "release.publish",
  "version": "v0.13.0",
  "channel": "stable",
  "target": "lingerx.oldwinter.top",
  "egress_bytes": 1
}`;

  const approvalCard = document.getElementById('approvalCard')!;
  const approvalStatus = document.getElementById('approvalStatus')!;
  const payloadEl = document.getElementById('payloadText')!;
  const lockedHashEl = document.getElementById('lockedHash')!;
  const liveHashEl = document.getElementById('liveHash')!;
  const feedbackEl = document.getElementById('approvalFeedback')!;
  const approveBtn = document.getElementById('approveBtn') as HTMLButtonElement;
  const tamperBtn = document.getElementById('tamperBtn') as HTMLButtonElement;
  const resetBtn = document.getElementById('resetHashBtn') as HTMLButtonElement;

  let lockedDigest = '';
  let isTampered = false;

  async function refreshHashes(): Promise<void> {
    if (!lockedDigest) {
      lockedDigest = await sha256Hex(CLEAN_PAYLOAD);
    }
    const activePayload = isTampered ? TAMPERED_PAYLOAD : CLEAN_PAYLOAD;
    payloadEl.textContent = activePayload;
    const liveDigest = await sha256Hex(activePayload);
    lockedHashEl.textContent = lockedDigest;
    liveHashEl.textContent = liveDigest;

    if (liveDigest !== lockedDigest) {
      approvalCard.classList.add('is-tripped');
      approvalStatus.className = 'approval-status is-tripped';
      approvalStatus.textContent = '1-BIT 篡改 · 已熔断';
      feedbackEl.textContent = '熔断拦截：载荷发生 1 字节变化（egress_bytes: 0 → 1），SHA-256 哈希失配，已拒绝外发！';
    } else {
      approvalCard.classList.remove('is-tripped');
      approvalStatus.className = 'approval-status';
      approvalStatus.textContent = '待人工审批';
      feedbackEl.textContent = '状态：载荷完整，SHA-256 哈希一致，等待你的签名确认。';
    }
  }

  approveBtn.addEventListener('click', () => {
    if (isTampered) {
      feedbackEl.textContent = '拒绝放行：当前载荷哈希锁已熔断，必须先重置载荷并重新核验。';
      return;
    }
    approvalStatus.className = 'approval-status is-approved';
    approvalStatus.textContent = '已验签放行 ✓';
    feedbackEl.textContent = '已放行：SHA-256 哈希锁校验通过，指令已安全提交执行。';
  });

  tamperBtn.addEventListener('click', () => {
    isTampered = true;
    void refreshHashes();
  });

  resetBtn.addEventListener('click', () => {
    isTampered = false;
    void refreshHashes();
  });

  void refreshHashes();
}

/* ==========================================================================
   8. GSAP ScrollTrigger Reveals (Never traps hero or sections at opacity 0)
   ========================================================================== */
function initScrollChoreography(): void {
  if (prefersReducedMotion) return;

  gsap.utils.toArray<HTMLElement>('.reveal-up').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 24, opacity: 0.92 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 92%',
          once: true
        }
      }
    );
  });
}

initHeroCanvas();
initPolyStrata();
initAirlock();
initBenchmarks();
initMemoryRelief();
initInstallAndHashLock();
initScrollChoreography();

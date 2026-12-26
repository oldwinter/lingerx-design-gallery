import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================================
   1. WARPED CRT ASCII-ART WORDMARK HERO CANVAS (Midjourney Signature)
   ============================================================================ */
function initAsciiHero(): void {
  const canvas = document.getElementById('asciiCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Giant outlined block bitmap for "LINGERX"
  const WORDMARK: string[] = [
    '##      ######  ##   ##  ######  ######  ######  ##   ##',
    '##        ##    ###  ## ##       ##      ##   ##  ## ## ',
    '##        ##    #### ## ##  ###  #####   ######    ###  ',
    '##        ##    ## #### ##   ##  ##      ##  ##   ## ## ',
    '######  ######  ##   ##  ######  ######  ##   ## ##   ##',
  ];

  const GLYPHS = ' .,:;i1tfLCG08@#*+=-';
  let w = 0;
  let h = 0;
  let mouseX = 0.5;
  let mouseY = 0.35;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(320, Math.floor(rect.width));
    h = Math.max(420, Math.floor(rect.height));
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize);

  canvas.parentElement?.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = (e.clientX - rect.left) / Math.max(1, rect.width);
    mouseY = (e.clientY - rect.top) / Math.max(1, rect.height);
  });

  const renderFrame = (timeMs: number) => {
    const t = timeMs * 0.001;
    ctx.fillStyle = '#06051d';
    ctx.fillRect(0, 0, w, h);

    // Subtle CRT indigo-cobalt lens glow
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.28, 10, w * 0.5, h * 0.32, Math.max(w, h) * 0.62);
    grad.addColorStop(0, 'rgba(49, 130, 206, 0.22)');
    grad.addColorStop(0.55, 'rgba(15, 28, 54, 0.14)');
    grad.addColorStop(1, 'rgba(6, 5, 29, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const cellW = w < 640 ? 9 : 12;
    const cellH = w < 640 ? 13 : 16;
    const cols = Math.ceil(w / cellW);
    const rows = Math.ceil(h / cellH);

    ctx.font = `${w < 640 ? 10 : 12}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const wmCols = WORDMARK[0].length;
    const wmRows = WORDMARK.length;
    const wmScaleX = Math.max(0.65, Math.min(1.65, (w * 0.78) / (wmCols * cellW)));
    const wmScaleY = Math.max(1.2, Math.min(2.1, wmScaleX * 1.3));
    const wmStartCol = (cols - wmCols * wmScaleX) * 0.5;
    const wmStartRow = Math.max(2.2, (rows * 0.16) - (wmRows * wmScaleY) * 0.15);

    for (let r = 0; r < rows; r++) {
      const ny = (r / rows) * 2 - 1;
      for (let c = 0; c < cols; c++) {
        const nx = (c / cols) * 2 - 1;
        const distSq = nx * nx * 0.72 + ny * ny * 1.1;
        if (distSq > 1.38) continue;

        // CRT barrel lens warp
        const warp = 1 + distSq * 0.12;
        const x = w * 0.5 + (nx * w * 0.5) / warp;
        const y = h * 0.5 + (ny * h * 0.5) / warp;

        // Check wordmark outline hit
        const wc = Math.floor((c - wmStartCol) / wmScaleX);
        const wr = Math.floor((r - wmStartRow) / wmScaleY);
        const inWordmark =
          wr >= 0 && wr < wmRows && wc >= 0 && wc < wmCols && WORDMARK[wr][wc] === '#';

        const dx = x / w - mouseX;
        const dy = y / h - mouseY;
        const mDist = Math.hypot(dx, dy);
        const ripple = Math.sin(nx * 5.2 + t * 1.6) * Math.cos(ny * 4.4 - t * 1.1) + Math.exp(-mDist * 6.5) * 0.85;

        if (inWordmark) {
          const glyphIdx = Math.floor(((Math.sin(c * 0.6 + r * 0.9 + t * 3.1) + 1) * 0.5) * 6) + 13;
          ctx.fillStyle = mDist < 0.18 ? '#ffffff' : '#93c5fd';
          ctx.fillText(GLYPHS[Math.min(GLYPHS.length - 1, glyphIdx)], x, y);
        } else {
          const edgeFade = Math.max(0, 1 - distSq * 0.72);
          const intensity = (ripple + 1.35) * 0.34 * edgeFade;
          if (intensity < 0.08) continue;
          const idx = Math.min(GLYPHS.length - 1, Math.max(1, Math.floor(intensity * GLYPHS.length)));
          const alpha = Math.min(0.62, intensity * 0.85);
          ctx.fillStyle = `rgba(99, 179, 237, ${alpha.toFixed(2)})`;
          ctx.fillText(GLYPHS[idx], x, y);
        }
      }
    }
  };

  renderFrame(0);
  if (!prefersReducedMotion) {
    let rafId = 0;
    const loop = (ts: number) => {
      renderFrame(ts);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
  }
}

/* ============================================================================
   2. HEADER GLASS REVEAL & LANGUAGE/VIEW DROPDOWN
   ============================================================================ */
function initHeaderAndDropdown(): void {
  const header = document.getElementById('headerGlass');
  const hero = document.getElementById('hero');
  const langBtn = document.getElementById('langBtn');
  const langMenu = document.getElementById('langMenu');

  if (header && hero) {
    const updateHeader = () => {
      const threshold = hero.offsetHeight * 0.52;
      header.classList.toggle('is-visible', window.scrollY > threshold);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  if (langBtn && langMenu) {
    langBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = langMenu.hasAttribute('hidden');
      if (willOpen) {
        langMenu.removeAttribute('hidden');
        langBtn.setAttribute('aria-expanded', 'true');
      } else {
        langMenu.setAttribute('hidden', '');
        langBtn.setAttribute('aria-expanded', 'false');
      }
    });

    langMenu.querySelectorAll<HTMLButtonElement>('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.jump;
        if (target) {
          document.querySelector(target)?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
        langMenu.setAttribute('hidden', '');
        langBtn.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', () => {
      langMenu.setAttribute('hidden', '');
      langBtn.setAttribute('aria-expanded', 'false');
    });
  }

  // Manifesto inline sky link expand
  const expandBtn = document.getElementById('expandManifestoBtn');
  const expandBox = document.getElementById('manifestoExpand');
  if (expandBtn && expandBox) {
    expandBtn.addEventListener('click', () => {
      const open = expandBox.hasAttribute('hidden');
      if (open) {
        expandBox.removeAttribute('hidden');
        expandBtn.setAttribute('aria-expanded', 'true');
        expandBtn.textContent = '收起架构备忘录：L1/L2 永不断电与 Herdr-Core 终端 ↑';
      } else {
        expandBox.setAttribute('hidden', '');
        expandBtn.setAttribute('aria-expanded', 'false');
        expandBtn.textContent = '展开架构备忘录：L1/L2 永不断电与 Herdr-Core 终端 ↗';
      }
    });
  }
}

/* ============================================================================
   3. EIGHT STIPPLED BLUE PROJECT TILES (Midjourney 4x2 Signature Grid)
   ============================================================================ */
interface ProjectItem {
  code: string;
  name: string;
  desc: string;
  shape: 'strata' | 'basin' | 'airlock' | 'wiki' | 'anotherme' | 'herdr' | 'keepalive' | 'ed25519';
}

const PROJECTS: ProjectItem[] = [
  {
    code: '01 / POLYSTRATA',
    name: 'PolyStrata 125B',
    desc: '12 GB 显存 + 64 GB RAM 协同跑通 125B Qwen3.8-Flash-Next，热/温/冷专家三级零阻塞调度，达 45.5 tok/s。',
    shape: 'strata',
  },
  {
    code: '02 / BASINKV',
    name: 'BasinKV 256K',
    desc: '稀疏长上下文卸载：8 GB 显存跑 128K 达 82–94 tok/s，RTX 4090 D + DFlash2 256K 峰值 399 tok/s。',
    shape: 'basin',
  },
  {
    code: '03 / AIRLOCK',
    name: 'Privacy Airlock',
    desc: '纯易失内存双向脱敏 API Key、内网 IP 与代号，SSE 毫秒还原；一键 Air-Gap 0 B 四进程硬锁。',
    shape: 'airlock',
  },
  {
    code: '04 / WIKI',
    name: 'Memory Wiki 95%',
    desc: 'LoCoMo 长程记忆基准 95.0% 第一。每夜沉淀为本机纯文本 Markdown 知识图谱，跨全员智能体共享。',
    shape: 'wiki',
  },
  {
    code: '05 / ANOTHER ME',
    name: 'Another Me',
    desc: '夜间 Dreaming 递归自学习规则，配合安静自动化契约（无变化 0 Token 零打扰）与 --on 持续事件监听。',
    shape: 'anotherme',
  },
  {
    code: '06 / HERDR-CORE',
    name: 'Herdr-Core',
    desc: '内置 WebGL 分屏终端、结构化代码 Diff 对话视图，以及 24 GB 内存四级进程归因与一键安全减压。',
    shape: 'herdr',
  },
  {
    code: '07 / KEEP-ALIVE',
    name: 'L1 / L2 保活',
    desc: 'L1 桌面壳热升级不杀正在运行的 Agent；L2 意外重启断点续跑，保障长任务零中断。',
    shape: 'keepalive',
  },
  {
    code: '08 / ED25519',
    name: 'Ed25519 验真',
    desc: 'Cloudflare Worker 边缘 Fail-Closed 固定公钥验签 + 外发前 SHA-256 载荷哈希锁，1-bit 篡改即熔断。',
    shape: 'ed25519',
  },
];

function drawStippledTile(canvas: HTMLCanvasElement, shape: ProjectItem['shape']): void {
  const size = 196;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#070824';
  ctx.fillRect(0, 0, size, size);

  const step = 6;
  for (let y = 10; y < size - 10; y += step) {
    for (let x = 10; x < size - 10; x += step) {
      const nx = (x - size / 2) / (size * 0.42);
      const ny = (y - size / 2) / (size * 0.42);
      const r = Math.hypot(nx, ny);
      let v = 0;

      switch (shape) {
        case 'strata':
          v = Math.abs(ny - Math.sin(nx * 2.4) * 0.22) < 0.14 || Math.abs(ny + 0.45) < 0.1 || Math.abs(ny - 0.45) < 0.1 ? 0.95 : 0.14;
          break;
        case 'basin':
          v = Math.abs(ny - (nx * nx * 0.75 - 0.35)) < 0.18 ? 0.96 : 0.12;
          break;
        case 'airlock':
          v = (Math.abs(r - 0.66) < 0.12 || (Math.abs(nx) < 0.12 && Math.abs(ny) < 0.55)) ? 0.95 : 0.12;
          break;
        case 'wiki':
          v = (Math.hypot(nx - 0.42, ny + 0.35) < 0.22 || Math.hypot(nx + 0.42, ny + 0.2) < 0.22 || Math.hypot(nx, ny - 0.4) < 0.24 || Math.abs(nx * 0.7 - ny * 0.3) < 0.08) ? 0.92 : 0.12;
          break;
        case 'anotherme':
          v = (Math.abs(r - 0.55) < 0.14 && nx < 0.3) || Math.hypot(nx - 0.18, ny + 0.08) < 0.22 ? 0.95 : 0.12;
          break;
        case 'herdr':
          v = (Math.abs(nx) < 0.08 || Math.abs(ny) < 0.08 || (Math.abs(nx) < 0.74 && Math.abs(ny) < 0.62 && (Math.abs(nx) > 0.64 || Math.abs(ny) > 0.52))) ? 0.92 : 0.13;
          break;
        case 'keepalive':
          v = Math.abs(ny - Math.sin(nx * 4.5) * Math.exp(-nx * nx * 1.4) * 0.68) < 0.14 ? 0.96 : 0.12;
          break;
        case 'ed25519':
          v = (Math.abs(nx) + Math.abs(ny) < 0.82 && Math.abs(nx) + Math.abs(ny) > 0.56) || r < 0.22 ? 0.95 : 0.12;
          break;
      }

      const dither = ((x * 13 + y * 29) % 17) / 17;
      if (v + dither * 0.2 > 0.45) {
        const radius = v > 0.7 ? 1.85 : 1.05;
        ctx.fillStyle = v > 0.7 ? 'rgba(99, 179, 237, 0.92)' : 'rgba(49, 130, 206, 0.36)';
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function initProjectTiles(): void {
  const grid = document.getElementById('projectGrid');
  const tagEl = document.getElementById('tileReadoutTag');
  const textEl = document.getElementById('tileReadoutText');
  if (!grid || !tagEl || !textEl) return;

  PROJECTS.forEach((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `project-tile${idx === 0 ? ' is-active' : ''}`;
    btn.setAttribute('role', 'listitem');
    btn.innerHTML = `<canvas aria-hidden="true"></canvas><div class="project-tile-caption">${item.name}</div>`;
    const c = btn.querySelector('canvas')!;
    drawStippledTile(c, item.shape);

    const activate = () => {
      grid.querySelectorAll('.project-tile').forEach((el) => el.classList.remove('is-active'));
      btn.classList.add('is-active');
      tagEl.textContent = `[${item.code}]`;
      textEl.textContent = item.desc;
    };
    btn.addEventListener('mouseenter', activate);
    btn.addEventListener('click', activate);
    grid.appendChild(btn);
  });
}

/* ============================================================================
   4. MODULE 1: POLYSTRATA MoE + BASINKV ROUTER (#polystrata)
   ============================================================================ */
interface PolyTier {
  id: '8gb' | '12gb' | '24gb' | 'm5';
  model: string;
  speed: number;
  range: string;
  hardware: string;
  archNote: string;
  vram: number;
  ram: number;
  nvme: number;
  ctxK: number;
  accent: string;
}

const POLY_TIERS: Record<PolyTier['id'], PolyTier> = {
  '8gb': {
    id: '8gb',
    model: 'Qwen4-35B-A3B · BasinKV 128K',
    speed: 94.0,
    range: '实测区间 82–94 tok/s @ 128K',
    hardware: '消费级 8 GB 显存 + 32 GB RAM',
    archNote: 'BasinKV 稀疏卸载，消费卡畅跑 128K 上下文',
    vram: 68,
    ram: 24,
    nvme: 8,
    ctxK: 128,
    accent: '#00bc7d',
  },
  '12gb': {
    id: '12gb',
    model: 'Qwen3.8-Flash-Next (125B) · Claude 级',
    speed: 45.5,
    range: '稳定输出 45.5 tok/s · 125B 参数',
    hardware: 'RTX 3060 12 GB + 64 GB RAM + NVMe',
    archNote: '热专家驻留 VRAM / 温专家协同 RAM / 冷专家按需零阻塞',
    vram: 42,
    ram: 44,
    nvme: 14,
    ctxK: 128,
    accent: '#f0b100',
  },
  '24gb': {
    id: '24gb',
    model: 'Qwen4-35B-A3B + DFlash2 投机解码',
    speed: 399.0,
    range: '基线 131–191 tok/s @ 256K · DFlash2 峰值 399 tok/s',
    hardware: 'RTX 4090 D 24 GB + 64 GB RAM',
    archNote: '开启 DFlash2 投机解码 + BasinKV 256K 全速吞吐',
    vram: 84,
    ram: 13,
    nvme: 3,
    ctxK: 256,
    accent: '#ff2056',
  },
  m5: {
    id: 'm5',
    model: 'Qwen4-35B-A3B · 统一内存零拷贝',
    speed: 105.0,
    range: '稳定 105 tok/s @ 256K 长上下文',
    hardware: 'Apple M5 Ultra 统一内存架构',
    archNote: '高带宽统一内存 + BasinKV 256K 静音长程推理',
    vram: 78,
    ram: 20,
    nvme: 2,
    ctxK: 256,
    accent: '#63b3ed',
  },
};

function initPolyStrata(): void {
  const canvas = document.getElementById('polyCanvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');
  const modelEl = document.getElementById('polyModelName');
  const speedEl = document.getElementById('polySpeed');
  const rangeEl = document.getElementById('polyRange');
  const hwEl = document.getElementById('polyHardware');
  const noteEl = document.getElementById('polyArchNote');
  const barVram = document.getElementById('barVram') as HTMLElement | null;
  const barRam = document.getElementById('barRam') as HTMLElement | null;
  const barNvme = document.getElementById('barNvme') as HTMLElement | null;
  const pctVram = document.getElementById('pctVram');
  const pctRam = document.getElementById('pctRam');
  const pctNvme = document.getElementById('pctNvme');

  let activeTier: PolyTier = POLY_TIERS['8gb'];
  const speedCounter = { val: activeTier.speed };

  const applyTier = (id: PolyTier['id']) => {
    activeTier = POLY_TIERS[id];
    if (modelEl) modelEl.textContent = activeTier.model;
    if (rangeEl) rangeEl.textContent = activeTier.range;
    if (hwEl) hwEl.textContent = activeTier.hardware;
    if (noteEl) noteEl.textContent = activeTier.archNote;
    if (barVram) barVram.style.width = `${activeTier.vram}%`;
    if (barRam) barRam.style.width = `${activeTier.ram}%`;
    if (barNvme) barNvme.style.width = `${activeTier.nvme}%`;
    if (pctVram) pctVram.textContent = `${activeTier.vram}%`;
    if (pctRam) pctRam.textContent = `${activeTier.ram}%`;
    if (pctNvme) pctNvme.textContent = `${activeTier.nvme}%`;

    if (speedEl) {
      if (prefersReducedMotion) {
        speedCounter.val = activeTier.speed;
        speedEl.textContent = activeTier.speed.toFixed(1);
      } else {
        gsap.to(speedCounter, {
          val: activeTier.speed,
          duration: 0.65,
          ease: 'power2.out',
          onUpdate: () => {
            speedEl.textContent = speedCounter.val.toFixed(1);
          },
        });
      }
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.poly-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.poly-pill').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      const id = (btn.dataset.tier || '8gb') as PolyTier['id'];
      applyTier(id);
    });
  });

  // 24 GB 4-Tier Safe Decompress Button
  const decompressBtn = document.getElementById('decompressBtn');
  const ramUsedLabel = document.getElementById('ramUsedLabel');
  const ramSegments = document.getElementById('ramSegments');
  let decompressed = false;
  if (decompressBtn && ramUsedLabel && ramSegments) {
    decompressBtn.addEventListener('click', () => {
      decompressed = !decompressed;
      const spans = ramSegments.querySelectorAll<HTMLElement>('span');
      if (decompressed) {
        ramUsedLabel.textContent = '已安全减压 13.8 / 24.0 GB (0 个活跃 Agent 被杀)';
        decompressBtn.textContent = '恢复高负载演示';
        if (spans[1]) spans[1].style.width = '14%';
        if (spans[3]) spans[3].style.width = '3%';
      } else {
        ramUsedLabel.textContent = '已用 18.4 / 24.0 GB (Agent 保活)';
        decompressBtn.textContent = '一键安全减压';
        if (spans[1]) spans[1].style.width = '24%';
        if (spans[3]) spans[3].style.width = '12%';
      }
    });
  }

  // Canvas 2D PolyStrata + BasinKV CRT Visualizer
  if (canvas && ctx) {
    const particles = Array.from({ length: 34 }, (_, i) => ({
      t: (i / 34) + Math.random() * 0.1,
      lane: i % 3,
      speed: 0.18 + (i % 5) * 0.04,
    }));

    const drawPoly = (ts: number) => {
      const time = ts * 0.001;
      const cw = canvas.width;
      const ch = canvas.height;
      ctx.fillStyle = '#06051d';
      ctx.fillRect(0, 0, cw, ch);

      // Subtle monospace grid
      ctx.strokeStyle = 'rgba(35, 36, 56, 0.85)';
      ctx.lineWidth = 1;
      for (let x = 40; x < cw; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, ch);
        ctx.stroke();
      }
      for (let y = 32; y < ch; y += 52) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(cw, y);
        ctx.stroke();
      }

      // Three horizontal strata lanes
      const lanes = [
        { y: 66, label: `HOT · GPU VRAM (${activeTier.vram}%)`, color: '#00bc7d', weight: activeTier.vram / 100 },
        { y: 126, label: `WARM · SYS RAM (${activeTier.ram}%)`, color: '#63b3ed', weight: activeTier.ram / 100 },
        { y: 186, label: `COLD · NVME (${activeTier.nvme}%)`, color: '#f0b100', weight: activeTier.nvme / 100 },
      ];

      ctx.font = '11px "JetBrains Mono", monospace';
      lanes.forEach((lane) => {
        ctx.strokeStyle = 'rgba(202, 213, 226, 0.16)';
        ctx.beginPath();
        ctx.moveTo(24, lane.y);
        ctx.lineTo(cw - 24, lane.y);
        ctx.stroke();

        // Active expert blocks along the lane
        const blockCount = Math.max(2, Math.round(lane.weight * 14));
        for (let b = 0; b < blockCount; b++) {
          const bx = 210 + b * 36;
          if (bx > cw - 48) break;
          const pulse = 0.55 + 0.45 * Math.sin(time * 3.5 + b * 0.7 + lane.y);
          ctx.fillStyle = lane.color;
          ctx.globalAlpha = 0.22 + pulse * 0.55;
          ctx.fillRect(bx, lane.y - 10, 22, 20);
          ctx.globalAlpha = 1;
          ctx.strokeStyle = lane.color;
          ctx.strokeRect(bx, lane.y - 10, 22, 20);
        }

        ctx.fillStyle = '#cad5e2';
        ctx.fillText(lane.label, 24, lane.y - 15);
      });

      // Flowing token routing pulses
      const speedMult = Math.max(0.6, activeTier.speed / 95);
      particles.forEach((p) => {
        if (!prefersReducedMotion) {
          p.t = (p.t + 0.004 * speedMult * p.speed * 3) % 1;
        }
        const lane = lanes[p.lane];
        const px = 200 + p.t * (cw - 236);
        ctx.fillStyle = lane.color;
        ctx.beginPath();
        ctx.arc(px, lane.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });

      // BasinKV Sparse Context Curve at bottom
      const baseY = 278;
      ctx.fillStyle = '#a7afbb';
      ctx.fillText(`BASINKV SPARSE KV-CACHE (${activeTier.ctxK}K CTX · ZERO OOM)`, 24, 228);

      ctx.strokeStyle = '#ff2056';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const u = i / 60;
        const x = 24 + u * (cw - 48);
        // Classic U-shaped BasinKV sink + recent attention preservation curve
        const sink = Math.exp(-u * 9.5);
        const recent = Math.exp(-(1 - u) * 8.0);
        const midRipple = 0.12 + 0.07 * Math.sin(u * 20 - time * 2.4);
        const hVal = Math.min(1, sink * 0.92 + recent * 0.95 + midRipple);
        const y = baseY - hVal * 42;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    drawPoly(0);
    if (!prefersReducedMotion) {
      let raf = 0;
      const tick = (ts: number) => {
        drawPoly(ts);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      window.addEventListener('beforeunload', () => cancelAnimationFrame(raf));
    }
  }
}

/* ============================================================================
   5. MODULE 2: PRIVACY AIRLOCK SANDBOX + AIR-GAP 0 B LOCK (#airlock)
   ============================================================================ */
interface AirlockScenario {
  promptRaw: string;
  localHtml: string;
  cloudHtml: string;
  restoredHtml: string;
  bytes: string;
}

const SCENARIOS: Record<'apikey' | 'ip' | 'codename', AirlockScenario> = {
  apikey: {
    promptRaw: '请用 API Key sk-proj-9f8a42c1e7b0d4 检查账单接口并生成异常摘要。',
    localHtml: '请用 API Key <span class="hl-secret">sk-proj-9f8a42c1e7b0d4</span> 检查账单接口并生成异常摘要。',
    cloudHtml: '请用 API Key <span class="hl-mask">&lt;&lt;API_KEY_01&gt;&gt;</span> 检查账单接口并生成异常摘要。',
    restoredHtml: '已完成排查：密钥 <span class="hl-restored">sk-proj-9f8a42c1e7b0d4</span> 仅在本地易失 RAM 还原，上游无 429 报错。',
    bytes: '142 B',
  },
  ip: {
    promptRaw: '分析内网节点 10.24.8.19 的 PostgreSQL 慢查询日志并给出索引方案。',
    localHtml: '分析内网节点 <span class="hl-secret">10.24.8.19</span> 的 PostgreSQL 慢查询日志并给出索引方案。',
    cloudHtml: '分析内网节点 <span class="hl-mask">&lt;&lt;PRIVATE_IP_01&gt;&gt;</span> 的 PostgreSQL 慢查询日志并给出索引方案。',
    restoredHtml: '建议在 <span class="hl-restored">10.24.8.19</span> 上为 <code>idx_events_ts</code> 添加组合索引，预计延迟下降 71%。',
    bytes: '128 B',
  },
  codename: {
    promptRaw: '整理机密项目 Project-Obsidian Q4 硬件流片时间线并起草周报。',
    localHtml: '整理机密项目 <span class="hl-secret">Project-Obsidian</span> Q4 硬件流片时间线并起草周报。',
    cloudHtml: '整理机密项目 <span class="hl-mask">&lt;&lt;CODENAME_01&gt;&gt;</span> Q4 硬件流片时间线并起草周报。',
    restoredHtml: '已生成 <span class="hl-restored">Project-Obsidian</span> Q4 流片周报草稿，代号原词未离机、未写入任何磁盘日志。',
    bytes: '136 B',
  },
};

function initAirlock(): void {
  const preview = document.getElementById('airlockPromptPreview');
  const stageLocal = document.getElementById('stageLocal');
  const stageCloud = document.getElementById('stageCloud');
  const stageRestored = document.getElementById('stageRestored');
  const stageCloudCard = document.getElementById('stageCloudCard');
  const stageCloudLabel = document.getElementById('stageCloudLabel');
  const stageCloudChip = document.getElementById('stageCloudChip');
  const arrow1 = document.getElementById('airlockArrow1');
  const arrow2 = document.getElementById('airlockArrow2');
  const airgapToggle = document.getElementById('airgapToggle');
  const airgapBtnText = document.getElementById('airgapBtnText');
  const airgapBytes = document.getElementById('airgapBytes');
  const airgapModeChip = document.getElementById('airgapModeChip');
  const sidebarEgress = document.getElementById('sidebarEgress');
  const auditSummary = document.getElementById('auditSummary');
  const runBtn = document.getElementById('airlockRunBtn');

  let currentKey: 'apikey' | 'ip' | 'codename' = 'apikey';
  let airgapLocked = false;

  const render = () => {
    const s = SCENARIOS[currentKey];
    if (preview) preview.textContent = s.promptRaw;
    if (stageLocal) stageLocal.innerHTML = s.localHtml;

    if (airgapLocked) {
      if (stageCloudCard) stageCloudCard.classList.add('is-airgap-blocked');
      if (stageCloudLabel) stageCloudLabel.textContent = '02 · 公网链路已硬熔断 (0 B)';
      if (stageCloudChip) stageCloudChip.textContent = 'AIR-GAP 0 B';
      if (stageCloud) {
        stageCloud.innerHTML = '<span class="hl-secret">EGRESS SEVERED · 0 B</span> 全部云端调用已物理阻断，请求自动转交本机 PolyStrata 推理。';
      }
      if (stageRestored) {
        stageRestored.innerHTML = s.restoredHtml + ' <strong>（100% 本地完成）</strong>';
      }
      if (arrow1) { arrow1.textContent = '✕'; arrow1.classList.add('is-severed'); }
      if (arrow2) { arrow2.textContent = '↺'; arrow2.classList.add('is-severed'); }
      if (airgapBytes) airgapBytes.textContent = '0 B';
      if (sidebarEgress) sidebarEgress.textContent = '0 B (LOCKED)';
      if (airgapModeChip) airgapModeChip.textContent = 'AIR-GAP 0 B';
      if (auditSummary) auditSummary.textContent = 'Air-Gap 纯本地硬锁已激活 · 四进程公网出站全部强制归零 0 B';
    } else {
      if (stageCloudCard) stageCloudCard.classList.remove('is-airgap-blocked');
      if (stageCloudLabel) stageCloudLabel.textContent = '02 · 气闸脱敏后云端可见';
      if (stageCloudChip) stageCloudChip.textContent = 'REDACTED';
      if (stageCloud) stageCloud.innerHTML = s.cloudHtml;
      if (stageRestored) stageRestored.innerHTML = s.restoredHtml;
      if (arrow1) { arrow1.textContent = '→'; arrow1.classList.remove('is-severed'); }
      if (arrow2) { arrow2.textContent = '→'; arrow2.classList.remove('is-severed'); }
      if (airgapBytes) airgapBytes.textContent = s.bytes;
      if (sidebarEgress) sidebarEgress.textContent = s.bytes;
      if (airgapModeChip) airgapModeChip.textContent = 'RAM-REDACT';
      if (auditSummary) auditSummary.textContent = '当前处于易失内存脱敏模式 · 原词仅驻留 RAM，SSE 毫秒还原';
    }

    document.querySelectorAll<HTMLElement>('.proc-tile').forEach((tile) => {
      tile.classList.toggle('is-airgap', airgapLocked);
      const dest = tile.querySelector<HTMLElement>('.proc-dest');
      const bytes = tile.querySelector<HTMLElement>('.proc-bytes');
      if (dest) dest.textContent = airgapLocked ? dest.dataset.airgap || '' : dest.dataset.normal || '';
      if (bytes) bytes.textContent = airgapLocked ? bytes.dataset.airgap || '' : bytes.dataset.normal || '';
    });

    if (!prefersReducedMotion) {
      gsap.fromTo('.airlock-stage', { y: 6, opacity: 0.78 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.06 });
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.segment-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.segment-pill').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      currentKey = (btn.dataset.scenario || 'apikey') as 'apikey' | 'ip' | 'codename';
      render();
    });
  });

  if (airgapToggle && airgapBtnText) {
    airgapToggle.addEventListener('click', () => {
      airgapLocked = !airgapLocked;
      airgapToggle.classList.toggle('is-locked', airgapLocked);
      airgapToggle.setAttribute('aria-pressed', String(airgapLocked));
      airgapBtnText.textContent = airgapLocked ? '已锁定 Air-Gap 0 B（点击解除）' : '开启 Air-Gap 0 B 硬锁';
      render();
    });
  }

  runBtn?.addEventListener('click', render);
  render();
}

/* ============================================================================
   6. MODULE 3: 6-TIER HARDWARE BENCHMARKS + LOCOMO 95% + LINGER BENCHMARK
   ============================================================================ */
interface HwRow {
  vendor: 'mac' | 'nvidia';
  name: string;
  model: string;
  tps: number;
  score: number;
  tier: string;
  flagship?: boolean;
}

const HW_DATA: HwRow[] = [
  { vendor: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, score: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, score: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6', flagship: true },
];

const LOCOMO_DATA = [
  { name: 'LingerX Memory Wiki', val: 95.0, label: '95.0%', winner: true },
  { name: 'Zep', val: 94.7, label: '94.7%' },
  { name: 'Mem0', val: 92.5, label: '92.5%' },
  { name: 'Hindsight', val: 92.0, label: '92.0%' },
  { name: 'GPT-4o-mini', val: 72.9, label: '72.9%' },
  { name: 'OpenAI Memory', val: 52.9, label: '52.9%' },
];

const LINGER_BENCH_DATA = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, label: '55.6% (20/36)', winner: true },
  { name: 'GPT-5.6-Sol', val: 41.7, label: '41.7%' },
  { name: 'GPT-5.6-Luna', val: 22.2, label: '22.2%' },
];

function initBenchmarks(): void {
  const grid = document.getElementById('hwGrid');
  const locomoEl = document.getElementById('locomoChart');
  const lingerEl = document.getElementById('lingerBenchChart');

  const renderHw = (filter: 'all' | 'mac' | 'nvidia') => {
    if (!grid) return;
    const rows = filter === 'all' ? HW_DATA : HW_DATA.filter((r) => r.vendor === filter);
    grid.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, (r.tps / 135) * 100);
        return `
          <div class="hw-tile${r.flagship ? ' is-flagship' : ''}">
            <div class="hw-tile-top">
              <div class="hw-name">${r.name}</div>
              <span class="hw-tier-badge">${r.tier}</span>
            </div>
            <div class="hw-model">${r.model}</div>
            <div class="hw-metrics">
              <div class="hw-tps">${r.tps} <small>tok/s</small></div>
              <div class="hw-score">SimplexAI <strong>${r.score}</strong></div>
            </div>
            <div class="hw-bar-track">
              <div class="hw-bar-fill" style="width:${pct.toFixed(1)}%"></div>
            </div>
          </div>
        `;
      })
      .join('');

    if (!prefersReducedMotion) {
      gsap.fromTo(
        grid.querySelectorAll('.hw-bar-fill'),
        { scaleX: 0, transformOrigin: 'left center' },
        { scaleX: 1, duration: 0.55, stagger: 0.05, ease: 'power2.out' }
      );
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.filter-tab').forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      renderHw((tab.dataset.hwFilter || 'all') as 'all' | 'mac' | 'nvidia');
    });
  });

  renderHw('all');

  const renderChart = (container: HTMLElement | null, items: typeof LOCOMO_DATA, maxVal: number) => {
    if (!container) return;
    container.innerHTML = items
      .map(
        (item) => `
          <div class="chart-row${item.winner ? ' is-winner' : ''}">
            <div class="chart-label" title="${item.name}">${item.name}</div>
            <div class="chart-track"><div class="chart-fill" style="width:${((item.val / maxVal) * 100).toFixed(1)}%"></div></div>
            <div class="chart-val">${item.label}</div>
          </div>
        `
      )
      .join('');
  };

  renderChart(locomoEl, LOCOMO_DATA, 100);
  renderChart(lingerEl, LINGER_BENCH_DATA, 65);
}

/* ============================================================================
   7. MODULE 4: INSTALL COMMANDER + ED25519 DRY-RUN + SHA-256 HASH-LOCK CARD
   ============================================================================ */
const PLATFORMS: Record<'macos' | 'windows' | 'linux' | 'mobile', { label: string; meta: string; cmd: string }> = {
  macos: {
    label: 'MACOS APPLE SILICON · .DMG / SHELL',
    meta: '免 sudo · 强制 SHA-256 · 保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    label: 'WINDOWS X64 · SETUP.EXE / PORTABLE.ZIP',
    meta: '免 UAC · 内置 PowerShell & Git Bash · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    label: 'LINUX X64 · .TAR.GZ / DOCKER COMPOSE',
    meta: '免 root · 支持 LINGERX_DRY_RUN=1 零副作用预检',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    label: 'MOBILE · ANDROID APK + IOS TESTFLIGHT',
    meta: '局域网直连本机 Another Me 与 Live Center 审批流',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/mobile-manifest.json',
  },
};

const PUBKEY = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

async function sha256Hex(text: string): Promise<string> {
  if (window.crypto?.subtle) {
    const data = new TextEncoder().encode(text);
    const buf = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Pure JS fallback if non-secure context
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0').repeat(8);
}

function initInstallAndApproval(): void {
  const platLabel = document.getElementById('platLabel');
  const platMeta = document.getElementById('platMeta');
  const installCmd = document.getElementById('installCmd');
  const copyBtn = document.getElementById('copyCmdBtn');
  const copyText = document.getElementById('copyCmdText');
  const dryRunBtn = document.getElementById('dryRunBtn');
  const verifyTerm = document.getElementById('verifyTerm');

  let activePlatform: keyof typeof PLATFORMS = 'macos';

  document.querySelectorAll<HTMLButtonElement>('.plat-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.plat-pill').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      activePlatform = (btn.dataset.platform || 'macos') as keyof typeof PLATFORMS;
      const p = PLATFORMS[activePlatform];
      if (platLabel) platLabel.textContent = p.label;
      if (platMeta) platMeta.textContent = p.meta;
      if (installCmd) installCmd.textContent = p.cmd;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    const cmd = PLATFORMS[activePlatform].cmd;
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      // ignore clipboard errors in headless mode
    }
    if (copyText) {
      copyText.textContent = '已复制到剪贴板 ✓';
      setTimeout(() => {
        copyText.textContent = '复制安装命令';
      }, 1800);
    }
  });

  let dryRunTimers: number[] = [];
  dryRunBtn?.addEventListener('click', () => {
    if (!verifyTerm) return;
    dryRunTimers.forEach((id) => window.clearTimeout(id));
    dryRunTimers = [];
    verifyTerm.innerHTML = '';

    const lines = [
      { cls: 'dim', text: `$ LINGERX_DRY_RUN=1 ${PLATFORMS[activePlatform].cmd}` },
      { cls: '', text: '[edge-worker] fetching release manifest v0.13.0 (fail-closed mode)...' },
      { cls: '', text: `[ed25519] pinned pubkey: ${PUBKEY}` },
      { cls: 'ok', text: '[ed25519] signature verified ✓ (0-trust edge attestation passed)' },
      { cls: 'ok', text: '[sha256] archive checksum verified ✓ · existing ~/.lingerx preserved' },
      { cls: 'warn', text: '[dry-run] 零副作用预检完成：未写入系统文件，可安全执行正式安装。' },
    ];

    lines.forEach((line, idx) => {
      const delay = prefersReducedMotion ? 0 : idx * 210;
      const tid = window.setTimeout(() => {
        const div = document.createElement('div');
        div.className = `term-line ${line.cls}`;
        div.textContent = line.text;
        verifyTerm.appendChild(div);
      }, delay);
      dryRunTimers.push(tid);
    });
  });

  // SHA-256 Payload Hash-Lock Approval Card
  const ORIGINAL_PAYLOAD = '{"release":"v0.13.0","artifacts":4,"secrets_redacted":true,"egress":"approved-only"}';
  const TAMPERED_PAYLOAD = '{"release":"v0.13.0","artifacts":4,"secrets_redacted":false,"egress":"approved-only"}';

  const payloadBox = document.getElementById('payloadBox');
  const lockedHashEl = document.getElementById('lockedHash');
  const liveHashEl = document.getElementById('liveHash');
  const stateEl = document.getElementById('approvalState');
  const logEl = document.getElementById('approvalLog');
  const approveBtn = document.getElementById('approveBtn');
  const tamperBtn = document.getElementById('tamperBtn');
  const resetBtn = document.getElementById('resetApprovalBtn');

  let lockedDigest = '';
  let currentPayload = ORIGINAL_PAYLOAD;

  const syncHashes = async () => {
    if (!lockedDigest) lockedDigest = await sha256Hex(ORIGINAL_PAYLOAD);
    const liveDigest = await sha256Hex(currentPayload);
    if (payloadBox) payloadBox.textContent = currentPayload;
    if (lockedHashEl) lockedHashEl.textContent = lockedDigest;
    if (liveHashEl) {
      liveHashEl.textContent = liveDigest;
      liveHashEl.classList.toggle('is-mismatch', liveDigest !== lockedDigest);
    }
    return liveDigest === lockedDigest;
  };

  void syncHashes();

  approveBtn?.addEventListener('click', async () => {
    const ok = await syncHashes();
    if (!stateEl || !logEl) return;
    if (ok) {
      stateEl.className = 'approval-state state-approved';
      stateEl.textContent = '已核验放行 ✓';
      logEl.textContent = 'SHA-256 摘要完全一致，本次外发已签名放行并记录审计日志。';
    } else {
      stateEl.className = 'approval-state state-tripped';
      stateEl.textContent = '拒绝放行 · 哈希失配';
      logEl.textContent = '熔断生效：实时载荷与锁定 SHA-256 不一致，禁止放行！请重置后再审批。';
    }
  });

  tamperBtn?.addEventListener('click', async () => {
    currentPayload = TAMPERED_PAYLOAD;
    payloadBox?.classList.add('is-tampered');
    await syncHashes();
    if (stateEl && logEl) {
      stateEl.className = 'approval-state state-tripped';
      stateEl.textContent = '1-BYTE 篡改熔断';
      logEl.textContent = '检测到 secrets_redacted 被篡改 1 字节，SHA-256 哈希锁立即熔断并阻断外发通道！';
    }
  });

  resetBtn?.addEventListener('click', async () => {
    currentPayload = ORIGINAL_PAYLOAD;
    payloadBox?.classList.remove('is-tampered');
    await syncHashes();
    if (stateEl && logEl) {
      stateEl.className = 'approval-state state-pending';
      stateEl.textContent = '待人工审批';
      logEl.textContent = '审批锁已重置并重新锁定原始载荷 SHA-256 摘要。';
    }
  });
}

/* ============================================================================
   8. GSAP SCROLL ORCHESTRATION (Never leaves sections stuck at opacity: 0)
   ============================================================================ */
function initScrollChoreography(): void {
  if (prefersReducedMotion) return;

  gsap.utils.toArray<HTMLElement>('.dark-section .manifesto-col, .app-block').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 18 },
      {
        y: 0,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initAsciiHero();
  initHeaderAndDropdown();
  initProjectTiles();
  initPolyStrata();
  initAirlock();
  initBenchmarks();
  initInstallAndApproval();
  initScrollChoreography();
});

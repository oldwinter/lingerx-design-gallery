import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { manageInfiniteTween, mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. MOBILE DRAWER
   ========================================================================== */
const menuBtn = document.getElementById('mobile-menu-toggle');
const mobileDrawer = document.getElementById('mobile-drawer');
if (menuBtn && mobileDrawer) {
  menuBtn.addEventListener('click', () => {
    const isHidden = mobileDrawer.hasAttribute('hidden');
    if (isHidden) {
      mobileDrawer.removeAttribute('hidden');
      menuBtn.setAttribute('aria-expanded', 'true');
    } else {
      mobileDrawer.setAttribute('hidden', '');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });
  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.setAttribute('hidden', '');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ==========================================================================
   2. HERO 60FPS SKETCH VECTOR ARTBOARD CANVAS
   Interactive Bézier craft artboard connecting 4 local agents to Memory Wiki,
   PolyStrata MoE, and Privacy Airlock with Sketch smart-guide measurement lines.
   ========================================================================== */
function initHeroArtboard() {
  const canvas = document.getElementById('hero-artboard-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 360;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let focusLayer: 'all' | 'moe' | 'wiki' | 'airlock' = 'all';
  let pointer = { x: -999, y: -999, active: false };
  let time = 0;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(300, Math.floor(rect.width));
    height = 360;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
  });
  canvas.addEventListener('pointerleave', () => {
    pointer.active = false;
  });

  // Focus pills & sidebar rows synchronization
  const inspEngine = document.getElementById('insp-engine');
  const inspSub = document.getElementById('insp-sub');
  const layerPills = document.querySelectorAll<HTMLButtonElement>('.layer-pill');
  layerPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      layerPills.forEach((p) => {
        p.classList.remove('is-active');
        p.setAttribute('aria-selected', 'false');
      });
      pill.classList.add('is-active');
      pill.setAttribute('aria-selected', 'true');
      focusLayer = (pill.dataset.focus as typeof focusLayer) || 'all';
      if (inspEngine && inspSub) {
        if (focusLayer === 'moe') {
          inspEngine.textContent = 'PolyStrata + DFlash2';
          inspSub.textContent = 'Hot VRAM · Warm RAM · 399 tok/s Peak';
        } else if (focusLayer === 'wiki') {
          inspEngine.textContent = 'Memory Wiki (95.0%)';
          inspSub.textContent = 'Plaintext Markdown · Cross-Agent Sync';
        } else if (focusLayer === 'airlock') {
          inspEngine.textContent = 'Privacy Airlock';
          inspSub.textContent = 'Volatile RAM Scrub · Air-Gap 0 B';
        } else {
          inspEngine.textContent = 'Qwen3.8-Flash-Next';
          inspSub.textContent = '125B MoE · 12 GB VRAM + 64 GB RAM';
        }
      }
    });
  });

  const agentRows = document.querySelectorAll<HTMLElement>('.layer-row');
  const selectAgentRow = (row: HTMLElement) => {
    agentRows.forEach((r) => {
      const active = r === row;
      r.classList.toggle('is-selected', active);
      r.setAttribute('aria-pressed', String(active));
    });
  };
  agentRows.forEach((row) => {
    row.addEventListener('click', () => selectAgentRow(row));
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectAgentRow(row);
      }
    });
  });

  const drawRoundedRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  const render = () => {
    time += prefersReducedMotion ? 0 : 0.016;
    ctx.clearRect(0, 0, width, height);

    // 1. Subtle Sketch Mac artboard dot-grid
    ctx.fillStyle = '#e5e5e7';
    const step = 20;
    for (let gx = 16; gx < width; gx += step) {
      for (let gy = 16; gy < height; gy += step) {
        ctx.fillRect(gx, gy, 1.2, 1.2);
      }
    }

    const cx = width * 0.5;
    const cy = height * 0.48;
    const leftX = Math.max(82, width * 0.16);
    const rightX = Math.min(width - 82, width * 0.84);

    // 2. Artboard bounding box + Sketch smart guides (pink/violet craft lines)
    ctx.save();
    ctx.strokeStyle = 'rgba(252, 122, 155, 0.45)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(cx, 18);
    ctx.lineTo(cx, height - 24);
    ctx.moveTo(24, cy);
    ctx.lineTo(width - 24, cy);
    ctx.stroke();
    ctx.restore();

    const agents = [
      { label: 'Claude Code', sub: 'L1 保活', y: cy - 92, color: '#f8a57e' },
      { label: 'Codex', sub: 'Diff 视图', y: cy - 30, color: '#3bb69f' },
      { label: 'Pi', sub: '256K KV', y: cy + 32, color: '#5a9cf8' },
      { label: 'Antigravity', sub: 'Wiki 共享', y: cy + 94, color: '#b47eee' },
    ];

    const targets = [
      { id: 'moe', label: 'PolyStrata MoE', sub: '125B · 45.5 tok/s', y: cy - 82, fill: '#f7e5c6', stroke: '#d5910c' },
      { id: 'wiki', label: 'Memory Wiki', sub: 'LoCoMo 95.0%', y: cy, fill: '#dceefe', stroke: '#4a80e8' },
      { id: 'airlock', label: 'Privacy Airlock', sub: 'RAM 脱敏 · 0 B', y: cy + 82, fill: '#b9e8de', stroke: '#15803d' },
    ];

    // 3. Vector Bézier curves from agents -> central LingerX Core -> targets
    agents.forEach((ag, i) => {
      const pullX = pointer.active ? (pointer.x - cx) * 0.08 : Math.sin(time + i) * 8;
      const pullY = pointer.active ? (pointer.y - cy) * 0.08 : Math.cos(time * 0.9 + i) * 5;
      ctx.beginPath();
      ctx.moveTo(leftX + 54, ag.y);
      ctx.bezierCurveTo(
        leftX + (cx - leftX) * 0.55 + pullX,
        ag.y,
        cx - 88,
        cy + pullY,
        cx - 58,
        cy
      );
      ctx.strokeStyle = focusLayer === 'all' ? 'rgba(33, 33, 35, 0.2)' : 'rgba(33, 33, 35, 0.09)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Animated vector token bead
      const t = (time * 0.36 + i * 0.24) % 1;
      const u = 1 - t;
      const p0x = leftX + 54;
      const p0y = ag.y;
      const p1x = leftX + (cx - leftX) * 0.55 + pullX;
      const p1y = ag.y;
      const p2x = cx - 88;
      const p2y = cy + pullY;
      const p3x = cx - 58;
      const p3y = cy;
      const bx = u * u * u * p0x + 3 * u * u * t * p1x + 3 * u * t * t * p2x + t * t * t * p3x;
      const by = u * u * u * p0y + 3 * u * u * t * p1y + 3 * u * t * t * p2y + t * t * t * p3y;

      ctx.beginPath();
      ctx.arc(bx, by, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = ag.color;
      ctx.fill();
    });

    targets.forEach((tg, i) => {
      const active = focusLayer === 'all' || focusLayer === tg.id;
      ctx.beginPath();
      ctx.moveTo(cx + 58, cy);
      ctx.bezierCurveTo(cx + 98, cy, rightX - 108, tg.y, rightX - 66, tg.y);
      ctx.strokeStyle = active ? tg.stroke : 'rgba(33, 33, 35, 0.1)';
      ctx.lineWidth = active ? 2 : 1.2;
      ctx.stroke();

      const t = (time * 0.42 + i * 0.33) % 1;
      const u = 1 - t;
      const bx = u * u * u * (cx + 58) + 3 * u * u * t * (cx + 98) + 3 * u * t * t * (rightX - 108) + t * t * t * (rightX - 66);
      const by = u * u * u * cy + 3 * u * u * t * cy + 3 * u * t * t * tg.y + t * t * t * tg.y;

      if (active) {
        ctx.beginPath();
        ctx.arc(bx, by, 4, 0, Math.PI * 2);
        ctx.fillStyle = tg.stroke;
        ctx.fill();
      }
    });

    // 4. Center LingerX Core Artboard Diamond Node with Selection Handles (classic Sketch vector handles!)
    const coreW = 116;
    const coreH = 88;
    const coreX = cx - coreW / 2;
    const coreY = cy - coreH / 2;

    const haloGrad = ctx.createLinearGradient(coreX, coreY, coreX + coreW, coreY + coreH);
    haloGrad.addColorStop(0, '#fc7a9b');
    haloGrad.addColorStop(0.5, '#f7bd2f');
    haloGrad.addColorStop(1, '#b47eee');

    drawRoundedRect(coreX - 3, coreY - 3, coreW + 6, coreH + 6, 21);
    ctx.fillStyle = haloGrad;
    ctx.fill();

    drawRoundedRect(coreX, coreY, coreW, coreH, 18);
    ctx.fillStyle = '#151515';
    ctx.fill();

    // 4 corner vector selection handles
    const corners = [
      [coreX - 6, coreY - 6],
      [coreX + coreW + 6, coreY - 6],
      [coreX - 6, coreY + coreH + 6],
      [coreX + coreW + 6, coreY + coreH + 6],
    ];
    ctx.strokeStyle = 'rgba(180, 126, 238, 0.7)';
    ctx.lineWidth = 1;
    ctx.strokeRect(coreX - 6, coreY - 6, coreW + 12, coreH + 12);
    corners.forEach(([hx, hy]) => {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#b47eee';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(hx, hy, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    ctx.fillStyle = '#ffffff';
    ctx.font = '600 13px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LingerX Core', cx, cy - 4);
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    ctx.fillText('L1/L2 · v0.13.0', cx, cy + 14);

    // 5. Left Agent Pill Nodes
    agents.forEach((ag) => {
      const w = 108;
      const h = 42;
      const x = leftX - w / 2;
      const y = ag.y - h / 2;
      drawRoundedRect(x, y, w, h, 12);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#e6e6e6';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x + 14, ag.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = ag.color;
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#212123';
      ctx.font = '600 11.5px Inter, sans-serif';
      ctx.fillText(ag.label, x + 24, ag.y - 2);
      ctx.fillStyle = '#5c5c5c';
      ctx.font = '400 10px Inter, sans-serif';
      ctx.fillText(ag.sub, x + 24, ag.y + 11);
    });

    // 6. Right Subsystem Pastel Cards
    targets.forEach((tg) => {
      const active = focusLayer === 'all' || focusLayer === tg.id;
      const w = 132;
      const h = 54;
      const x = rightX - w / 2;
      const y = tg.y - h / 2;

      ctx.save();
      ctx.globalAlpha = active ? 1 : 0.35;
      drawRoundedRect(x, y, w, h, 14);
      ctx.fillStyle = tg.fill;
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#212123';
      ctx.font = '600 12px Inter, sans-serif';
      ctx.fillText(tg.label, x + 13, tg.y - 3);
      ctx.fillStyle = '#4a4a4a';
      ctx.font = '500 10.5px "JetBrains Mono", monospace';
      ctx.fillText(tg.sub, x + 13, tg.y + 13);
      ctx.restore();
    });
  };

  mountCanvasLoop(canvas, () => render(), { onResize: resize });
}

/* ==========================================================================
   3. POLYSTRATA + BASINKV INTERACTIVE ROUTING WORKBENCH
   ========================================================================== */
interface PolyTier {
  id: string;
  model: string;
  badge: string;
  tps: number;
  dflashTps: number;
  ctx: string;
  vram: number;
  ram: number;
  nvme: number;
  parity: string;
  narrative: string;
}

const POLY_TIERS: Record<string, PolyTier> = {
  '8gb': {
    id: '8gb',
    model: 'Qwen4-35B-A3B',
    badge: 'Qwen4-35B-A3B · 消费级 8 GB 显存 · BasinKV 128K',
    tps: 94.0,
    dflashTps: 142.0,
    ctx: '128K',
    vram: 64,
    ram: 28,
    nvme: 8,
    parity: '≈ Claude Sonnet 4.6 速度档',
    narrative: '在消费级 8 GB 显存上借助 BasinKV 稀疏长上下文卸载，Qwen4-35B-A3B 飙至 82–94 tok/s @ 128K，零显存溢出。',
  },
  '12gb': {
    id: '12gb',
    model: 'Qwen3.8-Flash-Next (125B)',
    badge: 'Qwen3.8-Flash-Next (125B) · RTX 3060 12 GB + 64 GB RAM',
    tps: 45.5,
    dflashTps: 74.2,
    ctx: '128K',
    vram: 78,
    ram: 18,
    nvme: 4,
    parity: '≈ Claude 级 125B 旗舰',
    narrative: '热专家常驻 RTX 3060 12 GB 显存，温专家驻留 64 GB 系统内存异步预取，冷专家按需从 NVMe 零阻塞调入，稳定输出 45.5 tok/s。',
  },
  '24gb': {
    id: '24gb',
    model: 'Qwen4-35B-A3B / Qwen3.8-Flash-Next',
    badge: 'RTX 4090 D 24 GB · 256K + DFlash2 峰值 399 tok/s',
    tps: 191.0,
    dflashTps: 399.0,
    ctx: '256K',
    vram: 92,
    ram: 7,
    nvme: 1,
    parity: '≈ Claude Opus 4.6 旗舰',
    narrative: 'RTX 4090 D 24 GB 显存原生飙至 131–191 tok/s @ 256K，开启 DFlash2 投机解码后瞬间突破 399 tok/s 极限峰值。',
  },
  m5: {
    id: 'm5',
    model: 'Qwen4-35B-A3B Unified',
    badge: 'Apple M5 Ultra · 统一内存高带宽 · 256K 稳定 105 tok/s',
    tps: 105.0,
    dflashTps: 158.0,
    ctx: '256K',
    vram: 88,
    ram: 12,
    nvme: 0,
    parity: '≈ Claude Opus 4.6 静音工作站',
    narrative: 'Apple M5 Ultra 高带宽统一内存免 PCIe 搬运，BasinKV 256K 长上下文全程稳定 105 tok/s，风扇几乎无声。',
  },
};

function initPolyStrata() {
  const canvas = document.getElementById('polystrata-canvas') as HTMLCanvasElement | null;
  const tpsEl = document.getElementById('poly-tps-val');
  const ctxLabel = document.getElementById('poly-ctx-label');
  const badgeEl = document.getElementById('poly-model-badge');
  const narrativeEl = document.getElementById('poly-narrative');
  const parityEl = document.getElementById('poly-tier-parity');
  const vramVal = document.getElementById('m-vram-val');
  const ramVal = document.getElementById('m-ram-val');
  const nvmeVal = document.getElementById('m-nvme-val');
  const vramBar = document.getElementById('m-vram-bar');
  const ramBar = document.getElementById('m-ram-bar');
  const nvmeBar = document.getElementById('m-nvme-bar');
  const dflashBtn = document.getElementById('dflash-toggle-btn');
  const dflashLabel = document.getElementById('dflash-btn-label');
  const kvBlocks = document.getElementById('kv-blocks');
  const kvWindowBadge = document.getElementById('kv-window-badge');

  let activeTier = POLY_TIERS['12gb'];
  let dflashOn = false;
  let displayTps = { v: activeTier.tps };

  // Build BasinKV 24-cell strip
  const renderKvBlocks = (is256k: boolean) => {
    if (!kvBlocks) return;
    kvBlocks.innerHTML = '';
    for (let i = 0; i < 24; i++) {
      const cell = document.createElement('div');
      let cls = 'kv-sparse';
      if (i < 3) cls = 'kv-sink';
      else if (i >= 18 || (is256k && i % 5 === 0)) cls = 'kv-hot';
      cell.className = `kv-cell ${cls}`;
      kvBlocks.appendChild(cell);
    }
    if (kvWindowBadge) {
      kvWindowBadge.textContent = is256k ? '256K Tokens · 稀疏省 72% 显存' : '128K Tokens · 稀疏省 64% 显存';
    }
  };

  const applyTier = (tierKey: string) => {
    activeTier = POLY_TIERS[tierKey] || POLY_TIERS['12gb'];
    const targetTps = dflashOn ? activeTier.dflashTps : activeTier.tps;

    if (badgeEl) badgeEl.textContent = activeTier.badge;
    if (narrativeEl) narrativeEl.textContent = activeTier.narrative;
    if (parityEl) parityEl.textContent = activeTier.parity;
    if (ctxLabel) {
      ctxLabel.textContent = `上下文 ${activeTier.ctx}${dflashOn ? ' · DFlash2 已加速' : ''} · 云端费用 ¥0.00`;
    }
    if (vramVal) vramVal.textContent = `${activeTier.vram}%`;
    if (ramVal) ramVal.textContent = `${activeTier.ram}%`;
    if (nvmeVal) nvmeVal.textContent = `${activeTier.nvme}%`;
    if (vramBar) vramBar.style.width = `${activeTier.vram}%`;
    if (ramBar) ramBar.style.width = `${activeTier.ram}%`;
    if (nvmeBar) nvmeBar.style.width = `${activeTier.nvme}%`;

    renderKvBlocks(activeTier.ctx === '256K');

    if (tpsEl) {
      gsap.to(displayTps, {
        v: targetTps,
        duration: prefersReducedMotion ? 0 : 0.65,
        ease: 'power2.out',
        onUpdate: () => {
          tpsEl.textContent = displayTps.v >= 100 ? displayTps.v.toFixed(0) : displayTps.v.toFixed(1);
        },
      });
    }
  };

  document.querySelectorAll<HTMLButtonElement>('#polystrata .toggle-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#polystrata .toggle-opt').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      applyTier(btn.dataset.tier || '12gb');
    });
  });

  if (dflashBtn && dflashLabel) {
    dflashBtn.addEventListener('click', () => {
      dflashOn = !dflashOn;
      dflashLabel.textContent = dflashOn ? 'DFlash2 投机解码：已开启' : '开启 DFlash2 投机解码';
      applyTier(activeTier.id);
    });
  }

  applyTier('12gb');

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 640;
  let h = 268;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(280, Math.floor(rect.width));
    h = 268;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let phase = 0;
  const drawPoly = () => {
    const speedFactor = (dflashOn ? activeTier.dflashTps : activeTier.tps) / 90;
    phase += prefersReducedMotion ? 0 : 0.018 * Math.max(0.6, Math.min(2.6, speedFactor));

    ctx.clearRect(0, 0, w, h);

    // Three horizontal architectural routing lanes: Hot VRAM, Warm RAM, Cold NVMe
    const lanes = [
      { label: 'HOT · GPU VRAM', y: 66, share: activeTier.vram, color: '#fc7a9b', bg: 'rgba(252,122,155,0.12)' },
      { label: 'WARM · SYS RAM', y: 138, share: activeTier.ram, color: '#b47eee', bg: 'rgba(180,126,238,0.12)' },
      { label: 'COLD · NVMe SSD', y: 210, share: activeTier.nvme, color: '#d5910c', bg: 'rgba(213,145,12,0.12)' },
    ];

    const startX = 132;
    const endX = w - 28;
    const span = Math.max(80, endX - startX);

    lanes.forEach((lane, idx) => {
      // Lane rail
      ctx.fillStyle = lane.bg;
      ctx.beginPath();
      ctx.roundRect(startX, lane.y - 16, span, 32, 10);
      ctx.fill();

      // Label pill on left
      ctx.fillStyle = '#212123';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(lane.label, 18, lane.y + 4);

      // Expert capsules gliding along the lane
      const count = Math.max(1, Math.round(lane.share / 16));
      for (let i = 0; i < count; i++) {
        const progress = (phase * (idx === 0 ? 1.0 : idx === 1 ? 0.65 : 0.35) + i / count) % 1;
        const px = startX + 12 + progress * (span - 44);
        ctx.fillStyle = lane.color;
        ctx.beginPath();
        ctx.roundRect(px, lane.y - 9, 28, 18, 9);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = '600 9.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`E${idx * 8 + i + 1}`, px + 14, lane.y + 3);
      }
    });

    // BasinKV Smooth Spline Curve overlay along bottom
    ctx.beginPath();
    for (let x = startX; x <= endX; x += 6) {
      const norm = (x - startX) / span;
      const wave = Math.sin(norm * 8 - phase * 2.2) * 8 + Math.cos(norm * 3) * 4;
      const py = h - 18 - (1 - norm * 0.45) * 22 + wave * 0.45;
      if (x === startX) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    }
    ctx.strokeStyle = 'rgba(33, 33, 35, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  };
  mountCanvasLoop(canvas, () => drawPoly(), { onResize: resize });
}

/* ==========================================================================
   4. PRIVACY AIRLOCK INTERACTIVE SANDBOX + AIR-GAP 0 B SWITCH
   ========================================================================== */
interface AirlockScene {
  rawHtml: string;
  maskedHtml: string;
  restoredHtml: string;
  mappings: Array<[string, string]>;
  audit: string;
}

const AIRLOCK_SCENES: Record<string, AirlockScene> = {
  apikey: {
    rawHtml:
      '请检查生产支付网关超时：\nOPENAI_KEY=<span class="tok-secret">sk-live-9f8a2c44e1b09d</span>\nSTRIPE_SECRET=<span class="tok-secret">rk_prod_77xK90pLm2</span>\n并生成重试补丁。',
    maskedHtml:
      '请检查生产支付网关超时：\nOPENAI_KEY=<span class="tok-mask">{{AIRLOCK_KEY_01}}</span>\nSTRIPE_SECRET=<span class="tok-mask">{{AIRLOCK_KEY_02}}</span>\n并生成重试补丁。',
    restoredHtml:
      '已定位超时原因。请在配置中为 <span class="tok-restored">sk-live-9f8a2c44e1b09d</span> 与 <span class="tok-restored">rk_prod_77xK90pLm2</span> 启用指数退避与熔断。',
    mappings: [
      ['sk-live-9f8a…', '{{AIRLOCK_KEY_01}}'],
      ['rk_prod_77xK…', '{{AIRLOCK_KEY_02}}'],
    ],
    audit: 'Network Activity 审计：2 个 API Key 已被纯易失内存拦截，云端 0 字节明文泄露。',
  },
  ip: {
    rawHtml:
      '分析内网数据库主节点慢查询：\nHOST=<span class="tok-secret">10.24.8.19</span>:5432\nREPLICA=<span class="tok-secret">10.24.8.22</span>\n输出索引优化 SQL。',
    maskedHtml:
      '分析内网数据库主节点慢查询：\nHOST=<span class="tok-mask">{{INTERNAL_IP_01}}</span>:5432\nREPLICA=<span class="tok-mask">{{INTERNAL_IP_02}}</span>\n输出索引优化 SQL。',
    restoredHtml:
      '建议在主节点 <span class="tok-restored">10.24.8.19</span> 建联合索引 CONCURRENTLY，并验证只读副本 <span class="tok-restored">10.24.8.22</span> 复制延迟。',
    mappings: [
      ['10.24.8.19', '{{INTERNAL_IP_01}}'],
      ['10.24.8.22', '{{INTERNAL_IP_02}}'],
    ],
    audit: 'Network Activity 审计：内网拓扑与私网 IP 仅驻留本机易失内存，重启即销毁。',
  },
  codename: {
    rawHtml:
      '起草 <span class="tok-secret">Project-Helios-Q4</span> 并购尽调摘要，目标主体 <span class="tok-secret">Northstar-Labs</span>，预算上限 ¥4,800 万。',
    maskedHtml:
      '起草 <span class="tok-mask">{{CODENAME_ALPHA}}</span> 并购尽调摘要，目标主体 <span class="tok-mask">{{ENTITY_BETA}}</span>，预算上限 <span class="tok-mask">{{BUDGET_01}}</span>。',
    restoredHtml:
      '已完成 <span class="tok-restored">Project-Helios-Q4</span> 尽调框架，涵盖 <span class="tok-restored">Northstar-Labs</span> 核心 IP 核查与财务敏感项。',
    mappings: [
      ['Project-Helios-Q4', '{{CODENAME_ALPHA}}'],
      ['Northstar-Labs', '{{ENTITY_BETA}}'],
    ],
    audit: 'Network Activity 审计：机密项目代号与实体名已双向替换，本机零落盘日志。',
  },
};

function initAirlock() {
  const workbench = document.getElementById('airlock-workbench');
  const rawEl = document.getElementById('airlock-raw');
  const maskedEl = document.getElementById('airlock-masked');
  const restoredEl = document.getElementById('airlock-restored');
  const mapEl = document.getElementById('airlock-map');
  const auditEl = document.getElementById('airlock-audit-note');
  const airgapBtn = document.getElementById('airgap-toggle');
  const airgapLabel = document.getElementById('airgap-label');
  const destTag = document.getElementById('conduit-dest-tag');
  const destSub = document.getElementById('conduit-dest-sub');
  const cloudTitle = document.getElementById('cloud-pane-title');
  const cloudBadge = document.getElementById('cloud-pane-badge');
  const ssePill = document.getElementById('sse-status-pill');
  const egressCounter = document.getElementById('egress-counter');
  const replayBtn = document.getElementById('replay-sse-btn');

  let currentScene = 'apikey';
  let airGapOn = false;
  let replayTimer: number | null = null;

  const renderScene = (animate = false) => {
    const sc = AIRLOCK_SCENES[currentScene];
    if (!sc || !rawEl || !maskedEl || !restoredEl || !mapEl || !auditEl) return;

    if (replayTimer) {
      window.clearTimeout(replayTimer);
      replayTimer = null;
    }

    rawEl.innerHTML = sc.rawHtml;
    mapEl.innerHTML = sc.mappings
      .map(([k, v]) => `<span class="ram-chip">${k} ⇄ ${v}</span>`)
      .join('');

    if (airGapOn) {
      maskedEl.innerHTML =
        '[AIR-GAP 0 B 硬锁已激活]\n公网出站套接字已阻断 (0 Bytes)。\n全部推理路由至本机 PolyStrata MoE 四进程闭环。';
      auditEl.textContent = '四进程纯本地离线模式：所有公网出站强制归零 0 B。';
      if (cloudTitle) cloudTitle.textContent = '公网出站已硬阻断';
      if (cloudBadge) cloudBadge.textContent = 'BLOCKED · 0 B';
      if (destTag) destTag.textContent = 'AIR-GAP SEVERED';
      if (destSub) destSub.textContent = '公网断开 · 0 B 出站';
      if (egressCounter) egressCounter.innerHTML = '公网出站总计：<strong>0 B (硬锁)</strong>';
    } else {
      maskedEl.innerHTML = sc.maskedHtml;
      auditEl.textContent = sc.audit;
      if (cloudTitle) cloudTitle.textContent = '出站脱敏载荷';
      if (cloudBadge) cloudBadge.textContent = '已脱敏';
      if (destTag) destTag.textContent = 'CLOUD ENDPOINT';
      if (destSub) destSub.textContent = '仅见占位符 · 零原文';
      if (egressCounter) egressCounter.innerHTML = '公网出站明文：<strong>0 B</strong>';
    }

    if (animate && !prefersReducedMotion) {
      if (ssePill) ssePill.textContent = 'SSE 还原中…';
      restoredEl.innerHTML = '<span style="opacity:0.55">正在从易失 RAM 查表还原流式分片…</span>';
      replayTimer = window.setTimeout(() => {
        restoredEl.innerHTML = sc.restoredHtml;
        if (ssePill) ssePill.textContent = airGapOn ? '本地直出完成' : '毫秒级已还原';
      }, 360);
    } else {
      restoredEl.innerHTML = sc.restoredHtml;
      if (ssePill) ssePill.textContent = airGapOn ? '本地直出完成' : '已还原';
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.scenario-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.scenario-btn').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      currentScene = btn.dataset.scene || 'apikey';
      renderScene(true);
    });
  });

  // Animate conduit pulses with GSAP (paused offscreen, hidden, reduced-motion, or air-gapped)
  const conduitPulses = document.querySelectorAll('.conduit-pulse');
  const conduitTween =
    conduitPulses.length > 0
      ? manageInfiniteTween(
          workbench || conduitPulses[0],
          gsap.to(conduitPulses, {
            attr: { cx: 404 },
            duration: 2.2,
            stagger: 0.72,
            repeat: -1,
            ease: 'none',
          })
        )
      : null;

  if (airgapBtn && airgapLabel && workbench) {
    airgapBtn.addEventListener('click', () => {
      airGapOn = !airGapOn;
      airgapBtn.classList.toggle('is-locked', airGapOn);
      airgapBtn.setAttribute('aria-pressed', String(airGapOn));
      workbench.classList.toggle('is-airgap', airGapOn);
      airgapLabel.textContent = airGapOn ? 'Air-Gap 0 B 纯本地硬锁：已锁死' : 'Air-Gap 0 B 纯本地硬锁：关闭';
      conduitTween?.setPaused(airGapOn);
      renderScene(true);
    });
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', () => renderScene(true));
  }

  renderScene(false);
}

/* ==========================================================================
   5. BENCHMARKS: 6-TIER CONSUMER HARDWARE + LOCOMO 95.0% + LINGER BENCHMARK
   ========================================================================== */
const HARDWARE_TIERS = [
  { hw: 'Mac 16 GB', vendor: 'mac', model: 'Spark-X2.6-4B Q4_K_M', tps: 41.0, score: 31.5, parity: '≈ Gemini 2.5 Pro' },
  { hw: 'Mac 24 GB', vendor: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: 53.4, parity: '≈ Claude Sonnet 4.6' },
  { hw: 'Mac 32 GB', vendor: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30.0, score: 54.2, parity: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 8 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50.0, score: 53.9, parity: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 12 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68.0, score: 53.9, parity: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 24 GB + 64 GB', vendor: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: 58.8, parity: '≈ Claude Opus 4.6' },
];

const LOCOMO_DATA = [
  { name: 'LingerX Memory Wiki', val: 95.0, winner: true },
  { name: 'Zep', val: 94.7, winner: false },
  { name: 'Mem0', val: 92.5, winner: false },
  { name: 'Hindsight', val: 92.0, winner: false },
  { name: 'GPT-4o-mini', val: 72.9, winner: false },
  { name: 'OpenAI Memory', val: 52.9, winner: false },
];

const LINGER_BENCH_DATA = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, label: '55.6% (20/36)', winner: true },
  { name: 'GPT-5.6-Sol', val: 41.7, label: '41.7%', winner: false },
  { name: 'GPT-5.6-Luna', val: 22.2, label: '22.2%', winner: false },
];

function initBenchmarks() {
  const rowsHost = document.getElementById('bench-rows');
  const locomoHost = document.getElementById('locomo-bars');
  const lingerHost = document.getElementById('linger-bars');

  const renderHardware = (filter: string) => {
    if (!rowsHost) return;
    const list = HARDWARE_TIERS.filter((t) => filter === 'all' || t.vendor === filter);
    rowsHost.innerHTML = list
      .map((item) => {
        const pct = Math.min(100, Math.round((item.tps / 135) * 100));
        const isTop = item.tps >= 120;
        return `
          <div class="bench-row">
            <div class="bench-hw">${item.hw}</div>
            <div class="bench-model">${item.model}</div>
            <div class="bench-bar-cell">
              <div class="bench-bar-top"><span>${item.tps} tok/s</span></div>
              <div class="bench-track"><div class="bench-fill ${isTop ? 'bench-fill-top' : ''}" style="width: ${pct}%"></div></div>
            </div>
            <div class="bench-score">${item.score.toFixed(1)}</div>
            <div class="bench-parity">${item.parity}</div>
          </div>
        `;
      })
      .join('');
  };

  document.querySelectorAll<HTMLButtonElement>('.bench-filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.bench-filter').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      renderHardware(btn.dataset.filter || 'all');
    });
  });

  renderHardware('all');

  if (locomoHost) {
    locomoHost.innerHTML = LOCOMO_DATA.map(
      (d) => `
      <div class="hbar-item ${d.winner ? 'is-winner' : ''}">
        <div class="hbar-label-row"><span>${d.name}</span><span>${d.val.toFixed(1)}%</span></div>
        <div class="hbar-track"><div class="hbar-fill" style="width:${d.val}%"></div></div>
      </div>`
    ).join('');
  }

  if (lingerHost) {
    lingerHost.innerHTML = LINGER_BENCH_DATA.map(
      (d) => `
      <div class="hbar-item ${d.winner ? 'is-winner' : ''}">
        <div class="hbar-label-row"><span>${d.name}</span><span>${d.label}</span></div>
        <div class="hbar-track"><div class="hbar-fill" style="width:${Math.round((d.val / 65) * 100)}%"></div></div>
      </div>`
    ).join('');
  }
}

/* ==========================================================================
   6. INSTALL COMMAND CENTER + LINGERX_DRY_RUN=1 + SHA-256 APPROVAL CARD
   ========================================================================== */
const OS_COMMANDS: Record<string, { cmd: string; meta: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'macOS Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    meta: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 内置 PowerShell & Git Bash，无需 WSL',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'Linux x64 (.tar.gz / Docker Compose) · 免 root · Ed25519 Fail-Closed 边缘验签',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/#mobile  # Android .apk & iOS TestFlight',
    meta: 'Android 原生 .apk + iOS TestFlight · 随时随地查看 Live Center 与审批 SHA-256 载荷锁',
  },
};

async function sha256Hex(input: string): Promise<string> {
  if (window.crypto && window.crypto.subtle) {
    const data = new TextEncoder().encode(input);
    const buf = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback if non-secure context lacks crypto.subtle
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part = ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0')).repeat(4);
  return part.slice(0, 64);
}

function initInstallAndApproval() {
  const cmdEl = document.getElementById('install-cmd');
  const metaEl = document.getElementById('os-meta');
  const copyBtn = document.getElementById('copy-cmd-btn');
  const dryBtn = document.getElementById('run-dryrun-btn');
  const termEl = document.getElementById('dryrun-terminal');

  let currentOs = 'macos';

  const setOs = (os: string) => {
    currentOs = os;
    const item = OS_COMMANDS[os] || OS_COMMANDS.macos;
    if (cmdEl) cmdEl.textContent = item.cmd;
    if (metaEl) metaEl.textContent = item.meta;
  };

  document.querySelectorAll<HTMLButtonElement>('.plat-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.plat-tab').forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      setOs(tab.dataset.os || 'macos');
    });
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const txt = (OS_COMMANDS[currentOs] || OS_COMMANDS.macos).cmd;
      try {
        await navigator.clipboard.writeText(txt);
      } catch {
        // ignore clipboard denial in headless QA
      }
      const prev = copyBtn.textContent;
      copyBtn.textContent = '已复制 ✓';
      window.setTimeout(() => {
        copyBtn.textContent = prev || '复制命令';
      }, 1600);
    });
  }

  const dryRunLines = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[edge]  Cloudflare Worker Ed25519 manifest fetched (v0.13.0)',
    '[verify] Pinned pubkey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
    '[verify] Signature valid (Ed25519 Fail-Closed: PASS)',
    '[sha256] Binary digest matched · ~/.lingerx preserved · 0 writes (dry-run)',
  ];

  let dryTimers: number[] = [];
  const playDryRun = (instant = false) => {
    if (!termEl) return;
    dryTimers.forEach((id) => window.clearTimeout(id));
    dryTimers = [];
    if (instant || prefersReducedMotion) {
      termEl.textContent = dryRunLines.join('\n');
      return;
    }
    termEl.textContent = dryRunLines[0];
    dryRunLines.slice(1).forEach((line, idx) => {
      const id = window.setTimeout(() => {
        termEl.textContent += '\n' + line;
      }, (idx + 1) * 260);
      dryTimers.push(id);
    });
  };

  if (dryBtn) {
    dryBtn.addEventListener('click', () => playDryRun(false));
  }
  playDryRun(true);

  // SHA-256 Payload Hash-Lock Approval Card
  const payloadView = document.getElementById('sha-payload-view');
  const expectedEl = document.getElementById('sha-expected');
  const actualEl = document.getElementById('sha-actual');
  const badgeEl = document.getElementById('approval-badge');
  const msgEl = document.getElementById('approval-status-msg');
  const approveBtn = document.getElementById('btn-approve');
  const tamperBtn = document.getElementById('btn-tamper');
  const resetBtn = document.getElementById('btn-reset-sha');

  const originalPayload = JSON.stringify(
    {
      action: 'github.create_release_comment',
      repo: 'oldwinter/linger',
      version: 'v0.13.0',
      amount_usd: 0,
      airlock_verified: true,
    },
    null,
    2
  );

  const tamperedPayload = originalPayload.replace('"amount_usd": 0', '"amount_usd": 9');
  let expectedHash = '';
  let currentPayload = originalPayload;

  const syncSha = async (mode: 'pending' | 'approved' | 'tampered') => {
    if (!expectedHash) expectedHash = await sha256Hex(originalPayload);
    const actualHash = await sha256Hex(currentPayload);
    const matched = actualHash === expectedHash;

    if (payloadView) payloadView.textContent = currentPayload;
    if (expectedEl) expectedEl.textContent = expectedHash;
    if (actualEl) {
      actualEl.textContent = actualHash;
      actualEl.classList.toggle('is-mismatch', !matched);
    }

    if (badgeEl && msgEl) {
      badgeEl.classList.remove('state-pending', 'state-approved', 'state-tripped');
      if (!matched || mode === 'tampered') {
        badgeEl.classList.add('state-tripped');
        badgeEl.textContent = '1-BYTE 篡改 · 已熔断';
        msgEl.textContent =
          'FAIL-CLOSED 熔断触发：检测到载荷发生 1 字节变更 (0 -> 9)，SHA-256 哈希失配，已拒绝本次外发执行。';
      } else if (mode === 'approved') {
        badgeEl.classList.add('state-approved');
        badgeEl.textContent = '哈希一致 · 已批准放行';
        msgEl.textContent =
          'SHA-256 载荷哈希锁核验一致，已放行本次操作并写入本地只读审计轨迹。';
      } else {
        badgeEl.classList.add('state-pending');
        badgeEl.textContent = '待人工审批';
        msgEl.textContent =
          '载荷校验一致，等待你点击“批准放行”或触发“模拟 1 字节篡改”测试防 TOCTOU 熔断。';
      }
    }
  };

  approveBtn?.addEventListener('click', () => {
    void syncSha(currentPayload === originalPayload ? 'approved' : 'tampered');
  });

  tamperBtn?.addEventListener('click', () => {
    currentPayload = tamperedPayload;
    void syncSha('tampered');
  });

  resetBtn?.addEventListener('click', () => {
    currentPayload = originalPayload;
    void syncSha('pending');
  });

  void syncSha('pending');
}

/* ==========================================================================
   7. GSAP SCROLLTRIGGER CHOREOGRAPHY (Hero stays 100% visible at 0ms!)
   ========================================================================== */
function initScrollChoreography() {
  if (prefersReducedMotion) return;

  gsap.from('.bento-card, .feature-cell, .plan-card, .offer-card', {
    y: 22,
    duration: 0.6,
    stagger: 0.06,
    ease: 'power2.out',
    clearProps: 'transform',
    scrollTrigger: {
      trigger: '#polystrata',
      start: 'top 86%',
      once: true,
    },
  });
}

/* ==========================================================================
   BOOTSTRAP
   ========================================================================== */
initHeroArtboard();
initPolyStrata();
initAirlock();
initBenchmarks();
initInstallAndApproval();
initScrollChoreography();

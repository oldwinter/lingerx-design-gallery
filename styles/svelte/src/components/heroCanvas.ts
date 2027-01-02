import { mountCanvasLoop } from '@shared/motion';

/**
 * Hero Mechanical MoE Routing & Compiler Schematic Canvas
 * Drawn in Svelte editorial blueprint aesthetic on misty paper (#ebf3f9 -> #d6dee4)
 * with graphite hairlines and burnt-orange (#ff3e00 / #d43008) routing beams.
 */

interface TokenPacket {
  fromLayer: number;
  fromSlot: number;
  toLayer: number;
  toSlot: number;
  t: number;
  speed: number;
  color: string;
  radius: number;
}

export function initHeroCanvas(): void {
  const canvas = document.getElementById('hero-moe-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const toksEl = document.getElementById('hero-live-toks');
  const strataEl = document.getElementById('hero-live-strata');
  const pulseBtn = document.getElementById('hero-pulse-btn');

  const logicalW = 540;
  const logicalH = 380;

  function setupDpr() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setupDpr();

  // Three physical strata tracks (inspired by Svelte's conveyor-belt engineering manual)
  const layers = [
    { name: 'GPU VRAM · HOT EXPERTS (12 GB)', y: 78, slots: 6, fill: '#ffffff', stroke: '#d43008' },
    { name: 'SYSTEM RAM · BASINKV SPARSE POOL (64 GB)', y: 192, slots: 6, fill: '#fdfdfd', stroke: '#666666' },
    { name: 'NVMe SSD · COLD WEIGHTS (125B STRATA)', y: 304, slots: 6, fill: '#fafafa', stroke: '#b8c0c8' },
  ];

  const slotWidth = 60;
  const slotHeight = 32;
  const startX = 48;
  const gapX = 16;

  function getSlotCenter(layerIdx: number, slotIdx: number) {
    return {
      x: startX + slotIdx * (slotWidth + gapX) + slotWidth / 2,
      y: layers[layerIdx].y + slotHeight / 2,
    };
  }

  const hotSlots = new Set<string>(['0-0', '0-2', '0-4', '1-1', '1-3', '1-5']);
  const packets: TokenPacket[] = [];
  let pointer = { x: -100, y: -100, active: false };
  let burstEnergy = 0;
  let frameTick = 0;

  function spawnPacket(burst = false) {
    const routes: Array<[number, number, number, number]> = [
      [2, Math.floor(Math.random() * 6), 1, Math.floor(Math.random() * 6)],
      [1, Math.floor(Math.random() * 6), 0, Math.floor(Math.random() * 6)],
      [0, Math.floor(Math.random() * 6), 0, Math.floor(Math.random() * 6)],
    ];
    const [fl, fs, tl, ts] = routes[Math.floor(Math.random() * routes.length)];
    if (fl === tl && fs === ts) return;
    packets.push({
      fromLayer: fl,
      fromSlot: fs,
      toLayer: tl,
      toSlot: ts,
      t: 0,
      speed: (burst ? 0.026 : 0.014) + Math.random() * 0.01,
      color: tl === 0 ? '#ff3e00' : '#d43008',
      radius: burst ? 3.8 : 2.8,
    });
  }

  // Seed initial packets so the very first rendered frame is alive
  for (let i = 0; i < 8; i++) {
    spawnPacket(false);
    if (packets[i]) packets[i].t = Math.random() * 0.85;
  }

  let redrawHero: (() => void) | null = null;

  function triggerBurst() {
    burstEnergy = 1;
    for (let i = 0; i < 10; i++) spawnPacket(true);
    redrawHero?.();
    if (toksEl) toksEl.textContent = '131.4 tok/s (BURST)';
    if (strataEl) strataEl.textContent = 'DFlash2 + BasinKV ACTIVE';
    window.setTimeout(() => {
      if (toksEl) toksEl.textContent = '45.5 tok/s';
      if (strataEl) strataEl.textContent = 'VRAM → RAM → NVMe';
    }, 1800);
  }

  pulseBtn?.addEventListener('click', triggerBurst);

  canvas.addEventListener('pointerleave', () => {
    pointer.active = false;
  });

  canvas.addEventListener('click', triggerBurst);

  function drawFrame(isStatic: boolean) {
    if (!ctx) return;
    if (!isStatic) {
      frameTick += 1;
      burstEnergy = Math.max(0, burstEnergy - 0.016);
    }

    ctx.clearRect(0, 0, logicalW, logicalH);

    // 1. Subtle architectural blueprint drafting grid
    ctx.strokeStyle = 'rgba(108, 108, 108, 0.11)';
    ctx.lineWidth = 1;
    for (let x = 24; x < logicalW; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, logicalH);
      ctx.stroke();
    }
    for (let y = 24; y < logicalH; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(logicalW, y + 0.5);
      ctx.stroke();
    }

    // 2. Vertical routing bus hairlines
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = 'rgba(128, 128, 128, 0.35)';
    for (let s = 0; s < 6; s++) {
      const top = getSlotCenter(0, s);
      const bot = getSlotCenter(2, s);
      ctx.beginPath();
      ctx.moveTo(top.x, top.y);
      ctx.lineTo(bot.x, bot.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // 3. Draw active Bezier routing filaments for packets
    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      const a = getSlotCenter(p.fromLayer, p.fromSlot);
      const b = getSlotCenter(p.toLayer, p.toSlot);
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2 - (p.fromLayer === p.toLayer ? 28 : 14);

      // Filament trace
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(midX, midY, b.x, b.y);
      ctx.strokeStyle = p.toLayer === 0 ? 'rgba(212, 48, 8, 0.36)' : 'rgba(255, 62, 0, 0.22)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Current quadratic Bezier coordinate
      const u = 1 - p.t;
      const px = u * u * a.x + 2 * u * p.t * midX + p.t * p.t * b.x;
      const py = u * u * a.y + 2 * u * p.t * midY + p.t * p.t * b.y;

      // Halo + core spark
      ctx.beginPath();
      ctx.arc(px, py, p.radius + 3.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 62, 0, 0.16)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(px, py, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();

      if (!isStatic) {
        p.t += p.speed;
        if (p.t >= 1) {
          hotSlots.add(`${p.toLayer}-${p.toSlot}`);
          if (hotSlots.size > 7) {
            const first = hotSlots.values().next().value;
            if (first) hotSlots.delete(first);
          }
          packets.splice(i, 1);
        }
      }
    }

    // Keep continuous ambient routing alive
    if (!isStatic && frameTick % 16 === 0 && packets.length < 14) {
      spawnPacket(false);
    }

    // 4. Draw the 3 physical strata conveyor rails & tactile expert chips
    layers.forEach((layer, lIdx) => {
      // Layer caption
      ctx.font = '500 10.5px "Fira Sans", sans-serif';
      ctx.fillStyle = lIdx === 0 ? '#d43008' : '#666666';
      ctx.fillText(layer.name, startX, layer.y - 10);

      // Conveyor hairline rail
      ctx.strokeStyle = '#d6dee4';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(startX - 14, layer.y + slotHeight / 2);
      ctx.lineTo(logicalW - 22, layer.y + slotHeight / 2);
      ctx.stroke();

      // Slots (drawn like Svelte raised chips with 2px bottom-right edge)
      for (let s = 0; s < layer.slots; s++) {
        const x = startX + s * (slotWidth + gapX);
        const y = layer.y;
        const key = `${lIdx}-${s}`;
        const isHot = hotSlots.has(key);
        const cx = x + slotWidth / 2;
        const cy = y + slotHeight / 2;
        const hovered =
          pointer.active && Math.hypot(pointer.x - cx, pointer.y - cy) < 36;

        // Bottom-right tactile bevel edge
        ctx.fillStyle = isHot || hovered ? '#d43008' : '#dcdcdc';
        ctx.fillRect(x + 2, y + 2, slotWidth, slotHeight);

        // Chip body
        ctx.fillStyle = hovered ? '#fff6f3' : layer.fill;
        ctx.fillRect(x, y, slotWidth, slotHeight);

        // 1px crisp border
        ctx.strokeStyle = isHot || hovered ? '#d43008' : '#e2e2e2';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, slotWidth - 1, slotHeight - 1);

        // Expert ID label
        ctx.font = '500 11px "Fira Mono", monospace';
        ctx.fillStyle = isHot || hovered ? '#d43008' : '#262626';
        const label = `E${String(lIdx * 6 + s + 1).padStart(2, '0')}`;
        ctx.fillText(label, x + 10, y + 20);

        // Tiny status tick
        ctx.fillStyle = isHot ? '#ff3e00' : '#c4c4c4';
        ctx.fillRect(x + slotWidth - 12, y + 13, 5, 5);
      }
    });

    // 5. Right-side Airlock zero-leak shield marker
    ctx.font = '400 10px "Fira Mono", monospace';
    ctx.fillStyle = '#808080';
    ctx.fillText('LOCAL LOOPBACK · 127.0.0.1', 354, 24);
  }

  const heroLoop = mountCanvasLoop(
    canvas,
    ({ isStatic }) => drawFrame(isStatic),
    { onResize: setupDpr }
  );
  redrawHero = () => heroLoop.redraw();

  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!heroLoop.isRunning()) return;
      const rect = canvas.getBoundingClientRect();
      pointer = {
        x: ((e.clientX - rect.left) / rect.width) * logicalW,
        y: ((e.clientY - rect.top) / rect.height) * logicalH,
        active: true,
      };
    },
    { passive: true },
  );
}

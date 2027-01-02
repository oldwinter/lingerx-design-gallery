import { mountCanvasLoop } from '@shared/motion';

/**
 * Ambient Warm-Charcoal Film Micro-Particles & Cursor Precision Studio Light
 * Strictly adheres to Warp DESIGN.md: zero neon, zero chromatic glow,
 * warm ivory (#f7f5f0) and parchment (#dad2c1) micro-motes on #2b2622 obsidian.
 */
export function initAmbientField(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  let width = 0;
  let height = 0;
  let dpr = 1;

  const pointer = { x: -9999, y: -9999, active: false };

  interface Mote {
    x: number;
    y: number;
    vx: number;
    vy: number;
    r: number;
    alpha: number;
    phase: number;
  }

  let motes: Mote[] = [];

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(54, Math.max(22, Math.floor((width * height) / 28000)));
    motes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.16,
      vy: -0.06 - Math.random() * 0.14,
      r: 0.7 + Math.random() * 1.1,
      alpha: 0.04 + Math.random() * 0.08,
      phase: Math.random() * Math.PI * 2,
    }));
  };

  const onPointerMove = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  };

  const onPointerLeave = () => {
    pointer.active = false;
  };

  resize();

  const renderFrame = (time: number, isStatic: boolean) => {
    ctx.clearRect(0, 0, width, height);

    // Whisper-soft warm studio pointer lamp (strictly monochrome warm parchment, max 4.5% alpha)
    if (pointer.active && !isStatic) {
      const grad = ctx.createRadialGradient(
        pointer.x,
        pointer.y,
        0,
        pointer.x,
        pointer.y,
        280
      );
      grad.addColorStop(0, 'rgba(218, 210, 193, 0.045)');
      grad.addColorStop(0.55, 'rgba(218, 210, 193, 0.015)');
      grad.addColorStop(1, 'rgba(43, 38, 34, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    // Subtle architectural hairline ticks across viewport
    ctx.fillStyle = 'rgba(247, 245, 240, 0.045)';
    const gridStep = 120;
    for (let gx = gridStep; gx < width; gx += gridStep) {
      for (let gy = gridStep; gy < height; gy += gridStep) {
        ctx.fillRect(gx - 2, gy, 5, 1);
        ctx.fillRect(gx, gy - 2, 1, 5);
      }
    }

    // Microscopic warm ivory dust motes
    for (const m of motes) {
      if (!isStatic) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -8) m.y = height + 8;
        if (m.x < -8) m.x = width + 8;
        if (m.x > width + 8) m.x = -8;
      }

      const flicker = isStatic
        ? m.alpha
        : m.alpha * (0.7 + 0.3 * Math.sin(time * 0.0012 + m.phase));

      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(247, 245, 240, ${flicker.toFixed(3)})`;
      ctx.fill();
    }
  };

  const ambientLoop = mountCanvasLoop(
    canvas,
    ({ elapsedMs, isStatic }) => renderFrame(elapsedMs, isStatic),
    { onResize: resize, observeViewport: false, interactiveRoot: false }
  );

  const guardedPointerMove = (e: PointerEvent) => {
    if (!ambientLoop.isRunning()) return;
    onPointerMove(e);
  };
  window.addEventListener('pointermove', guardedPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave, { passive: true });

  return () => {
    ambientLoop.destroy();
    window.removeEventListener('pointermove', guardedPointerMove);
    window.removeEventListener('pointerleave', onPointerLeave);
  };
}

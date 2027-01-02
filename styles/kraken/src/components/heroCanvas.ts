import { createVisibleInterval, mountCanvasLoop } from '@shared/motion';

export function initHeroCanvas(): void {
  const canvas = document.getElementById('hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let pointerX = 0.65;
  let pointerY = 0.4;
  let targetX = 0.65;
  let targetY = 0.4;

  const resize = () => {
    const rect = canvas.parentElement?.getBoundingClientRect();
    width = Math.max(320, Math.floor(rect?.width ?? window.innerWidth));
    height = Math.max(400, Math.floor(rect?.height ?? 640));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();

  interface TelemetryPulse {
    x: number;
    y: number;
    speed: number;
    lane: number;
    isGreen: boolean;
  }

  const pulses: TelemetryPulse[] = Array.from({ length: 14 }, (_, i) => ({
    x: ((i * 137) % 100) / 100,
    y: 0,
    speed: 0.0018 + (i % 4) * 0.00055,
    lane: i % 3,
    isGreen: i % 4 === 0,
  }));

  const waveY = (xNorm: number, t: number, lane: number): number => {
    const base = height * (0.28 + lane * 0.19);
    const amp1 = 22 + lane * 8;
    const amp2 = 12;
    const pointerInfluence = Math.exp(-Math.pow((xNorm - pointerX) * 3.2, 2)) * (pointerY - 0.5) * 44;
    return (
      base +
      Math.sin(xNorm * 6.2 + t * (0.9 + lane * 0.18) + lane * 1.3) * amp1 +
      Math.cos(xNorm * 11.5 - t * 0.6 + lane) * amp2 +
      pointerInfluence
    );
  };

  const drawFrame = (timeMs: number, isStatic: boolean) => {
    const t = timeMs * 0.001;
    if (!isStatic) {
      pointerX += (targetX - pointerX) * 0.05;
      pointerY += (targetY - pointerY) * 0.05;
    }

    ctx.clearRect(0, 0, width, height);

    // 1. Crisp Pure-White Institutional Aurora Wash (strictly Kraken Purple 16% scale)
    const grad1 = ctx.createRadialGradient(
      width * (0.76 + (pointerX - 0.5) * 0.08),
      height * 0.24,
      10,
      width * 0.76,
      height * 0.24,
      width * 0.48,
    );
    grad1.addColorStop(0, 'rgba(133, 91, 251, 0.15)');
    grad1.addColorStop(0.55, 'rgba(113, 50, 245, 0.05)');
    grad1.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad1;
    ctx.fillRect(0, 0, width, height);

    const grad2 = ctx.createRadialGradient(width * 0.18, height * 0.78, 10, width * 0.18, height * 0.78, width * 0.36);
    grad2.addColorStop(0, 'rgba(20, 158, 97, 0.07)');
    grad2.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad2;
    ctx.fillRect(0, 0, width, height);

    // 2. Subtle Precision Exchange Grid (#dedee5 / cool gray hairlines)
    const gridGap = 48;
    ctx.strokeStyle = 'rgba(222, 222, 229, 0.58)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= width; x += gridGap) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }
    for (let y = 0; y <= height; y += gridGap) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();

    // 3. Fluid Kraken Purple Compute Waveforms (3 precision ribbons)
    const waveConfigs = [
      { stroke: 'rgba(113, 50, 245, 0.32)', fill: 'rgba(133, 91, 251, 0.07)', width: 1.8 },
      { stroke: 'rgba(87, 65, 216, 0.24)', fill: 'rgba(133, 91, 251, 0.04)', width: 1.4 },
      { stroke: 'rgba(91, 30, 207, 0.18)', fill: 'rgba(20, 158, 97, 0.025)', width: 1.2 },
    ];

    waveConfigs.forEach((cfg, lane) => {
      const steps = 64;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const xn = i / steps;
        const x = xn * width;
        const y = waveY(xn, t, lane);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = cfg.stroke;
      ctx.lineWidth = cfg.width;
      ctx.stroke();

      // Subtle translucent area ribbon underneath
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fillStyle = cfg.fill;
      ctx.fill();
    });

    // 4. Streaming Token & Ed25519 Verification Nodes along the waveforms
    for (const p of pulses) {
      if (!isStatic) {
        p.x = (p.x + p.speed) % 1;
      }
      const px = p.x * width;
      const py = waveY(p.x, t, p.lane);

      ctx.beginPath();
      ctx.arc(px, py, p.isGreen ? 4.5 : 3.2, 0, Math.PI * 2);
      ctx.fillStyle = p.isGreen ? 'rgba(20, 158, 97, 0.22)' : 'rgba(113, 50, 245, 0.2)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(px, py, p.isGreen ? 2.4 : 1.8, 0, Math.PI * 2);
      ctx.fillStyle = p.isGreen ? '#149e61' : '#7132f5';
      ctx.fill();
    }
  };

  const heroLoop = mountCanvasLoop(
    canvas,
    ({ elapsedMs, isStatic }) => drawFrame(elapsedMs, isStatic),
    { onResize: resize }
  );

  window.addEventListener(
    'pointermove',
    (ev) => {
      if (!heroLoop.isRunning()) return;
      targetX = ev.clientX / Math.max(1, window.innerWidth);
      targetY = Math.min(1, ev.clientY / Math.max(1, height));
    },
    { passive: true },
  );

  // Animate the live Hero Telemetry Sparkline readout subtly (anchored on 399 tok/s DFlash2 Peak)
  const liveTpsEl = document.getElementById('hero-live-tps');
  const sparkDot = document.getElementById('hero-spark-dot');
  if (liveTpsEl) {
    const seq = [399, 399, 398, 399, 396, 399];
    let idx = 0;
    createVisibleInterval(
      canvas,
      () => {
        idx = (idx + 1) % seq.length;
        liveTpsEl.textContent = String(seq[idx]);
        if (sparkDot) {
          sparkDot.setAttribute('cy', String(11 + (399 - seq[idx]) * 1.4));
        }
      },
      2400
    );
  }
}

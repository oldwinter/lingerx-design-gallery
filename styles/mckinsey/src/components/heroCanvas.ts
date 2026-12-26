interface PulseNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tier: 0 | 1 | 2;
  size: number;
  alpha: number;
}

export function initHeroCanvas(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = 0;
  let isVisible = true;
  let pointerX = 0.65;
  let pointerY = 0.45;
  let smoothX = 0.65;
  let smoothY = 0.45;
  let time = 0;

  const pulses: PulseNode[] = [];

  const seedPulses = () => {
    pulses.length = 0;
    const count = Math.max(18, Math.min(38, Math.floor((width * height) / 38000)));
    for (let i = 0; i < count; i++) {
      const horizontal = i % 2 === 0;
      pulses.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: horizontal ? (0.45 + Math.random() * 0.85) * (i % 4 === 0 ? -1 : 1) : 0,
        vy: horizontal ? 0 : (0.35 + Math.random() * 0.65) * (i % 3 === 0 ? -1 : 1),
        tier: (i % 3) as 0 | 1 | 2,
        size: i % 3 === 0 ? 4 : 3,
        alpha: 0.45 + Math.random() * 0.5,
      });
    }
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(320, Math.floor(rect.width));
    height = Math.max(420, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedPulses();
  };

  const drawFrame = (t: number) => {
    ctx.clearRect(0, 0, width, height);

    smoothX += (pointerX - smoothX) * 0.05;
    smoothY += (pointerY - smoothY) * 0.05;
    const shiftX = (smoothX - 0.5) * 28;
    const shiftY = (smoothY - 0.5) * 18;

    // 1. Architectural Precision Grid (64px modular lattice)
    const grid = 64;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = (shiftX * 0.25) % grid; x < width; x += grid) {
      ctx.moveTo(Math.round(x) + 0.5, 0);
      ctx.lineTo(Math.round(x) + 0.5, height);
    }
    for (let y = (shiftY * 0.25) % grid; y < height; y += grid) {
      ctx.moveTo(0, Math.round(y) + 0.5);
      ctx.lineTo(width, Math.round(y) + 0.5);
    }
    ctx.stroke();

    // 2. McKinsey Architectural Topographic Iso-Contours (Electric Blue & Cyan)
    const contourCount = 16;
    const originX = width * 0.62 + shiftX;
    for (let i = 0; i < contourCount; i++) {
      const ratio = i / (contourCount - 1);
      const baseY = height * (0.14 + ratio * 0.78) + shiftY * (0.4 + ratio * 0.5);
      ctx.beginPath();
      const step = 28;
      for (let x = -40; x <= width + 40; x += step) {
        const dx = (x - originX) / Math.max(width * 0.42, 320);
        const ridge = Math.exp(-dx * dx * 1.6) * (76 - Math.abs(ratio - 0.48) * 90);
        const wave =
          Math.sin(x * 0.0052 + t * 0.65 + i * 0.42) * 16 +
          Math.cos(x * 0.0026 - t * 0.35 + i * 0.28) * 10;
        const y = baseY - ridge + wave;
        if (x === -40) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      if (i % 4 === 0) {
        ctx.strokeStyle = 'rgba(0, 169, 244, 0.48)';
        ctx.lineWidth = 1.5;
      } else if (i % 2 === 0) {
        ctx.strokeStyle = 'rgba(34, 81, 255, 0.56)';
        ctx.lineWidth = 1.25;
      } else {
        ctx.strokeStyle = 'rgba(170, 230, 240, 0.18)';
        ctx.lineWidth = 0.9;
      }
      ctx.stroke();
    }

    // 3. Precision Architectural Crosshairs & Strata Columns (Right Field)
    const colStart = Math.floor(width * 0.54);
    for (let c = 0; c < 5; c++) {
      const cx = colStart + c * 92 + shiftX * 0.35;
      if (cx > width - 20) continue;
      ctx.strokeStyle = 'rgba(34, 81, 255, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, height * 0.12);
      ctx.lineTo(cx, height * 0.88);
      ctx.stroke();

      const markerY =
        height * (0.24 + ((Math.sin(t * 0.7 + c * 1.1) + 1) * 0.5) * 0.52);
      ctx.fillStyle = c % 2 === 0 ? '#2251ff' : '#00a9f4';
      ctx.fillRect(cx - 3, markerY - 3, 6, 6);
    }

    // 4. Orthogonal Token Flow Pulses (Zero-radius geometric telemetry nodes)
    for (const p of pulses) {
      if (!prefersReduced) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x > width + 10) p.x = -10;
        if (p.x < -10) p.x = width + 10;
        if (p.y > height + 10) p.y = -10;
        if (p.y < -10) p.y = height + 10;
      }

      const color =
        p.tier === 0
          ? `rgba(34, 81, 255, ${p.alpha})`
          : p.tier === 1
            ? `rgba(0, 169, 244, ${p.alpha})`
            : `rgba(170, 230, 240, ${p.alpha * 0.75})`;

      ctx.fillStyle = color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);

      // Sharp trailing vector tail
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.x + p.size * 0.5, p.y + p.size * 0.5);
      ctx.lineTo(p.x - p.vx * 18, p.y - p.vy * 18);
      ctx.stroke();
    }
  };

  const loop = () => {
    if (!isVisible) return;
    time += 0.016;
    drawFrame(time);
    rafId = requestAnimationFrame(loop);
  };

  resize();
  drawFrame(0.8);

  if (!prefersReduced) {
    const heroEl = canvas.closest('section');
    if (heroEl) {
      heroEl.addEventListener('pointermove', (e: Event) => {
        const pe = e as PointerEvent;
        const rect = heroEl.getBoundingClientRect();
        pointerX = (pe.clientX - rect.left) / Math.max(rect.width, 1);
        pointerY = (pe.clientY - rect.top) / Math.max(rect.height, 1);
      });

      const io = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
          if (isVisible) {
            cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(loop);
          } else {
            cancelAnimationFrame(rafId);
          }
        },
        { threshold: 0.05 },
      );
      io.observe(heroEl);
    }
    rafId = requestAnimationFrame(loop);
  }

  const ro = new ResizeObserver(() => {
    resize();
    drawFrame(time || 0.8);
  });
  ro.observe(canvas);
}

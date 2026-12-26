import type { HardwareProfile } from '../data';

/**
 * Hero Live tok/s Oscilloscope Waveform (Canvas 2D)
 */
export function initHeroWaveform(
  canvas: HTMLCanvasElement,
  readoutEl: HTMLElement | null
): { setTargetSpeed: (tok: number) => void; destroy: () => void } {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { setTargetSpeed: () => {}, destroy: () => {} };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let targetSpeed = 128.5;
  let currentSpeed = 128.5;
  let rafId = 0;
  let tick = 0;
  const samples: number[] = Array.from({ length: 72 }, (_, i) =>
    128.5 + Math.sin(i * 0.3) * 3.8
  );

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(200, Math.floor(rect.width));
    const h = Math.max(70, Math.floor(rect.height || 82));
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });

  const draw = () => {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(200, rect.width);
    const h = Math.max(70, rect.height || 82);
    tick++;

    currentSpeed += (targetSpeed - currentSpeed) * 0.08;
    const jitter =
      Math.sin(tick * 0.14) * (targetSpeed * 0.025) +
      Math.cos(tick * 0.31) * (targetSpeed * 0.015);
    const val = Math.max(12, currentSpeed + jitter);

    if (tick % 3 === 0) {
      samples.shift();
      samples.push(val);
      if (readoutEl && tick % 12 === 0) {
        readoutEl.textContent = val.toFixed(1);
      }
    }

    ctx.clearRect(0, 0, w, h);

    // Horizontal warm hairline grid
    ctx.strokeStyle = 'rgba(63, 58, 54, 0.9)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const y = Math.round((h / 4) * i) + 0.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Determine Y range cleanly
    const maxVal = Math.max(targetSpeed * 1.25, 160);
    const minVal = 0;

    // Area fill (whisper-subtle warm parchment tint, no neon)
    ctx.beginPath();
    samples.forEach((s, idx) => {
      const x = (idx / (samples.length - 1)) * w;
      const y = h - 8 - ((s - minVal) / (maxVal - minVal)) * (h - 18);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = 'rgba(247, 245, 240, 0.06)';
    ctx.fill();

    // Waveform crisp stroke
    ctx.beginPath();
    samples.forEach((s, idx) => {
      const x = (idx / (samples.length - 1)) * w;
      const y = h - 8 - ((s - minVal) / (maxVal - minVal)) * (h - 18);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#f7f5f0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Live cursor head dot
    const last = samples[samples.length - 1];
    const lastY = h - 8 - ((last - minVal) / (maxVal - minVal)) * (h - 18);
    ctx.beginPath();
    ctx.arc(w - 3, lastY, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#9ec294';
    ctx.fill();

    if (!reducedMotion) {
      rafId = requestAnimationFrame(draw);
    }
  };

  draw();

  return {
    setTargetSpeed(tok: number) {
      targetSpeed = tok;
      if (readoutEl) readoutEl.textContent = tok.toFixed(1);
    },
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    },
  };
}

/**
 * Module #1: PolyStrata 64-Expert MoE + BasinKV Sparse Context Topology Visualizer
 */
export function initMoeTopologyCanvas(
  canvas: HTMLCanvasElement,
  initialProfile: HardwareProfile
): {
  update: (profile: HardwareProfile, dflashEnabled: boolean) => void;
  destroy: () => void;
} {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { update: () => {}, destroy: () => {} };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let profile = initialProfile;
  let dflash = false;
  let rafId = 0;
  let frame = 0;

  interface TransferPacket {
    progress: number;
    speed: number;
    lane: number;
    kind: 'prefetch' | 'kv';
  }

  const packets: TransferPacket[] = Array.from({ length: 14 }, (_, i) => ({
    progress: Math.random(),
    speed: 0.008 + Math.random() * 0.012,
    lane: i % 4,
    kind: i % 3 === 0 ? 'kv' : 'prefetch',
  }));

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(280, Math.floor(rect.width));
    const h = 310;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });

  const render = () => {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, rect.width);
    const h = 310;
    frame++;

    ctx.clearRect(0, 0, w, h);

    // Subtle warm charcoal background
    ctx.fillStyle = '#231f1c';
    ctx.fillRect(0, 0, w, h);

    const pad = 18;
    const isNarrow = w < 520;

    // Layout zones: Left = 64 MoE Experts Grid (VRAM/RAM), Right = BasinKV Context & Prefetch Bus
    const gridW = isNarrow ? w - pad * 2 : Math.floor(w * 0.56);
    const rightX = pad + gridW + 18;
    const rightW = w - rightX - pad;

    // Section Label Left
    ctx.font = '11px "DM Mono", monospace';
    ctx.fillStyle = '#aea69c';
    ctx.fillText(
      `MOE EXPERT MATRIX (64) · HOT=${profile.hotExperts} VRAM · WARM=${profile.warmExperts} PREFETCH`,
      pad,
      24
    );

    // Draw 8x8 Expert Grid
    const cols = 8;
    const rows = 8;
    const cellGap = 5;
    const availW = gridW;
    const availH = isNarrow ? 150 : h - 68;
    const cellW = Math.floor((availW - cellGap * (cols - 1)) / cols);
    const cellH = Math.floor((availH - cellGap * (rows - 1)) / rows);

    const activeTokenStep = Math.floor(frame / (dflash ? 6 : 14));

    for (let idx = 0; idx < 64; idx++) {
      const c = idx % cols;
      const r = Math.floor(idx / cols);
      const x = pad + c * (cellW + cellGap);
      const y = 38 + r * (cellH + cellGap);

      const isHot = idx < profile.hotExperts;
      const isWarm = !isHot && idx < profile.hotExperts + profile.warmExperts;
      const isFiring =
        (idx === (activeTokenStep * 7) % profile.hotExperts ||
          idx === (activeTokenStep * 13 + 3) % Math.max(1, profile.hotExperts) ||
          (dflash && idx === (activeTokenStep * 19 + 5) % profile.hotExperts)) &&
        !reducedMotion;

      if (isFiring) {
        ctx.fillStyle = '#f7f5f0';
        ctx.strokeStyle = '#f7f5f0';
      } else if (isHot) {
        ctx.fillStyle = 'rgba(158, 194, 148, 0.22)';
        ctx.strokeStyle = 'rgba(158, 194, 148, 0.55)';
      } else if (isWarm) {
        ctx.fillStyle = 'rgba(217, 181, 124, 0.14)';
        ctx.strokeStyle = 'rgba(217, 181, 124, 0.38)';
      } else {
        ctx.fillStyle = '#2b2622';
        ctx.strokeStyle = '#3f3a36';
      }

      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x, y, cellW, cellH, 2);
      ctx.fill();
      ctx.stroke();

      if (cellW >= 26 && cellH >= 18) {
        ctx.font = '10px "DM Mono", monospace';
        ctx.fillStyle = isFiring
          ? '#2b2622'
          : isHot
            ? '#dad2c1'
            : isWarm
              ? '#c9c0ad'
              : '#6f6860';
        ctx.fillText(`E${String(idx).padStart(2, '0')}`, x + 4, y + cellH - 5);
      }
    }

    // Right column (on desktop/tablet) or bottom strip (on narrow mobile)
    if (!isNarrow && rightW > 130) {
      // Box 1: VRAM + BasinKV Sparse Sink
      ctx.font = '11px "DM Mono", monospace';
      ctx.fillStyle = '#aea69c';
      ctx.fillText(`BASINKV SPARSE POOL · ${profile.contextK}K CTX`, rightX, 24);

      const kvBoxY = 38;
      const kvBoxH = 112;
      ctx.fillStyle = '#2b2622';
      ctx.strokeStyle = '#3f3a36';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(rightX, kvBoxY, rightW, kvBoxH, 3);
      ctx.fill();
      ctx.stroke();

      // Draw sparse attention blocks inside BasinKV
      const barCount = 22;
      const barW = Math.max(4, (rightW - 28 - (barCount - 1) * 3) / barCount);
      for (let b = 0; b < barCount; b++) {
        const isSink = b < 3 || b > barCount - 5;
        const isRetained = isSink || (b + Math.floor(frame / 18)) % 4 === 0;
        const bh = isSink ? 54 : isRetained ? 32 + ((b * 13) % 18) : 10;
        const bx = rightX + 14 + b * (barW + 3);
        const by = kvBoxY + kvBoxH - 22 - bh;
        ctx.fillStyle = isSink
          ? '#f7f5f0'
          : isRetained
            ? '#9cb6c7'
            : 'rgba(63, 58, 54, 0.8)';
        ctx.fillRect(bx, by, barW, bh);
      }

      ctx.font = '10px "DM Mono", monospace';
      ctx.fillStyle = '#c9c0ad';
      ctx.fillText('Attention Sinks + Sparse Recall', rightX + 14, kvBoxY + kvBoxH - 7);

      // Box 2: DMA / Prefetch Bus & Speculative Decode Rail
      const busY = 172;
      const busH = 118;
      ctx.font = '11px "DM Mono", monospace';
      ctx.fillStyle = '#aea69c';
      ctx.fillText(
        profile.ramPrefetchGb > 0
          ? `PCIE ASYNC PREFETCH · ${profile.ramPrefetchGb} GB RAM`
          : 'METAL 4 UNIFIED ZERO-COPY BUS',
        rightX,
        busY - 6
      );

      ctx.fillStyle = '#2b2622';
      ctx.strokeStyle = '#3f3a36';
      ctx.beginPath();
      ctx.roundRect(rightX, busY, rightW, busH, 3);
      ctx.fill();
      ctx.stroke();

      // 4 animated transfer rails
      for (let lane = 0; lane < 4; lane++) {
        const ly = busY + 22 + lane * 22;
        ctx.strokeStyle = '#3f3a36';
        ctx.beginPath();
        ctx.moveTo(rightX + 14, ly);
        ctx.lineTo(rightX + rightW - 14, ly);
        ctx.stroke();
      }

      const speedMult = dflash ? 2.4 : 1;
      for (const p of packets) {
        if (!reducedMotion) {
          p.progress += p.speed * speedMult;
          if (p.progress > 1) p.progress = 0;
        }
        const ly = busY + 22 + p.lane * 22;
        const px = rightX + 14 + p.progress * (rightW - 28);
        ctx.fillStyle = dflash
          ? '#f7f5f0'
          : p.kind === 'kv'
            ? '#9cb6c7'
            : '#d9b57c';
        ctx.fillRect(px - 6, ly - 2.5, 12, 5);
      }

      ctx.font = '10px "DM Mono", monospace';
      ctx.fillStyle = dflash ? '#9ec294' : '#aea69c';
      ctx.fillText(
        dflash
          ? 'DFlash2 DRAFT: 399 TOK/S PEAK'
          : `VRAM FOOTPRINT: ${profile.vramUsedGb} / ${profile.vramTotalGb} GB`,
        rightX + 14,
        busY + busH - 9
      );
    } else {
      // Narrow mobile compact legend & bus
      const bottomY = 204;
      ctx.fillStyle = '#2b2622';
      ctx.strokeStyle = '#3f3a36';
      ctx.beginPath();
      ctx.roundRect(pad, bottomY, w - pad * 2, 86, 3);
      ctx.fill();
      ctx.stroke();

      ctx.font = '11px "DM Mono", monospace';
      ctx.fillStyle = '#dad2c1';
      ctx.fillText(
        `BasinKV ${profile.contextK}K · VRAM ${profile.vramUsedGb}/${profile.vramTotalGb} GB`,
        pad + 12,
        bottomY + 24
      );
      ctx.fillStyle = '#9ec294';
      ctx.fillText(
        dflash
          ? 'DFlash2 Peak: 399 tok/s ACTIVE'
          : `Decode: ${profile.tokBase}${profile.tokMax > profile.tokBase ? `–${profile.tokMax}` : ''} tok/s · $0.00 Cloud`,
        pad + 12,
        bottomY + 46
      );

      // Single bus rail
      const ly = bottomY + 68;
      ctx.strokeStyle = '#3f3a36';
      ctx.beginPath();
      ctx.moveTo(pad + 12, ly);
      ctx.lineTo(w - pad - 12, ly);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const p = packets[i];
        if (!reducedMotion) {
          p.progress += p.speed * (dflash ? 2.4 : 1);
          if (p.progress > 1) p.progress = 0;
        }
        const px = pad + 12 + p.progress * (w - pad * 2 - 24);
        ctx.fillStyle = '#f7f5f0';
        ctx.fillRect(px - 6, ly - 2.5, 12, 5);
      }
    }

    if (!reducedMotion) {
      rafId = requestAnimationFrame(render);
    }
  };

  render();

  return {
    update(nextProfile: HardwareProfile, dflashEnabled: boolean) {
      profile = nextProfile;
      dflash = dflashEnabled;
      if (reducedMotion) render();
    },
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    },
  };
}

import { mountCanvasLoop } from '@shared/motion';
import { POLYSTRATA_PRESETS, type PolyStrataPreset } from '../data/lingerxData';

interface ExpertParticle {
  lane: 0 | 1 | 2; // 0: GPU VRAM, 1: System RAM, 2: NVMe SSD
  progress: number;
  speed: number;
  size: number;
  offsetY: number;
  color: string;
}

export function renderPolyStrataSection(): string {
  const first = POLYSTRATA_PRESETS[0];
  return `
    <section id="polystrata" class="section-light">
      <div class="container">
        <div class="section-header">
          <div class="section-kicker">
            <span class="hero-kpi-dot"></span>
            01 · POLYSTRATA + BASINKV WORKBENCH
          </div>
          <h2 class="t-display">12 GB 显卡跑 125B 旗舰大脑，256K 上下文零云端费。</h2>
          <p class="t-subtitle section-lead">
            在 Mintlify 标志性三栏开发者工作台中实时切换你的硬件档位，观测 <code class="code-inline">PolyStrata</code> 三级专家路由粒子流与 <code class="code-inline">BasinKV</code> 稀疏长上下文曲线。
          </p>
        </div>

        <div class="docs-workbench" data-polystrata-root>
          <!-- Left Mintlify Documentation Sidebar -->
          <aside class="docs-sidebar" aria-label="硬件预设导航">
            <div class="sidebar-section-header">HARDWARE PROFILES</div>
            <div style="display:flex;flex-direction:column;gap:4px;">
              ${POLYSTRATA_PRESETS.map(
                (p, idx) => `
                <button
                  type="button"
                  class="sidebar-nav-btn ${idx === 0 ? 'is-active' : ''}"
                  data-ps-preset="${p.id}"
                >
                  <span>${p.sidebarLabel}</span>
                  <span class="active-indicator"></span>
                </button>`
              ).join('')}
            </div>

            <div class="sidebar-divider"></div>
            <div class="sidebar-section-header">ROUTING ARCHITECTURE</div>
            <div style="padding:4px 12px;font-size:12px;color:var(--color-steel);line-height:1.55;">
              <div style="margin-bottom:6px;"><strong style="color:var(--color-ink);">L1 GPU VRAM</strong>：热专家与激活层零拷贝常驻</div>
              <div style="margin-bottom:6px;"><strong style="color:var(--color-ink);">L2 System RAM</strong>：BasinKV 稀疏缓存池异步预取</div>
              <div><strong style="color:var(--color-ink);">L3 NVMe SSD</strong>：冷权重分片按需无阻塞唤醒</div>
            </div>
          </aside>

          <!-- Center Interactive Stage -->
          <div class="docs-stage">
            <div class="segmented-tabs" role="tablist" aria-label="PolyStrata 硬件切换">
              ${POLYSTRATA_PRESETS.map(
                (p, idx) => `
                <button
                  type="button"
                  role="tab"
                  aria-selected="${idx === 0 ? 'true' : 'false'}"
                  class="segmented-tab ${idx === 0 ? 'is-active' : ''}"
                  data-ps-preset="${p.id}"
                >${p.tabLabel}</button>`
              ).join('')}
            </div>

            <div class="workbench-body">
              <div class="workbench-headline-row">
                <div>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                    <h3 class="t-h3" data-ps-hardware>${first.hardware}</h3>
                    <span class="badge-mint" data-ps-badge>${first.badge}</span>
                  </div>
                  <p class="t-body-sm" style="color:var(--color-steel);max-width:640px;" data-ps-desc>
                    ${first.description}
                  </p>
                </div>
                <div style="text-align:right;">
                  <div class="t-micro-upper" style="color:var(--color-stone);">实测输出吞吐</div>
                  <div class="mono" style="font-size:24px;font-weight:600;color:var(--color-brand-green-deep);" data-ps-throughput>${first.throughputText}</div>
                </div>
              </div>

              <!-- Real-time Canvas Particle Routing Visualizer -->
              <div class="routing-canvas-wrap">
                <div class="routing-canvas-bar">
                  <span data-ps-canvas-label>${first.engine} · ${first.model}</span>
                  <span style="color:var(--color-brand-green-soft);" data-ps-canvas-status>LIVE EXPERT STREAM · ${first.contextWindow} CTX</span>
                </div>
                <canvas class="routing-canvas" data-ps-canvas aria-label="GPU RAM SSD 三级专家路由实时粒子动画"></canvas>
              </div>

              <!-- Dynamic SVG 128K-256K BasinKV Context Curve -->
              <div class="curve-card">
                <div class="curve-header">
                  <div>
                    <div class="t-h5" style="font-size:15px;">BasinKV 长上下文吞吐保持曲线（8K → 256K）</div>
                    <div style="font-size:12px;color:var(--color-steel);">稀疏淘汰低权重注意力头，防止传统 KV Cache 在长对话中触发显存悬崖 OOM</div>
                  </div>
                  <div class="curve-legend">
                    <span class="legend-swatch"><i style="background:var(--color-brand-green);"></i>LingerX BasinKV</span>
                    <span class="legend-swatch"><i style="background:var(--color-brand-error);"></i>传统全量 KV (OOM)</span>
                  </div>
                </div>
                <div data-ps-curve-svg></div>
              </div>

              <!-- Mintlify Code Block -->
              <div class="code-block-shell">
                <div class="code-block-header">
                  <span>terminal · local-runtime</span>
                  <button type="button" class="copy-code-btn" data-ps-copy>复制命令</button>
                </div>
                <pre class="code-block-pre" data-ps-cli>${first.cliPreview}</pre>
              </div>

              <!-- Mintlify API Property Spec Rows -->
              <div class="property-list">
                <div class="property-row">
                  <div class="property-row-top">
                    <code class="code-inline">routing.engine</code>
                    <span class="badge-type" data-ps-prop-engine>${first.engine}</span>
                    <span class="badge-tag">&lt;ZeroCloudFee /&gt;</span>
                  </div>
                  <div class="property-row-desc">
                    自动识别消费级 GPU 显存与系统内存拓扑，动态编排 MoE 专家常驻策略与异步预取窗口。
                  </div>
                </div>
                <div class="property-row">
                  <div class="property-row-top">
                    <code class="code-inline">context.window</code>
                    <span class="badge-type" data-ps-prop-ctx>${first.contextWindow}</span>
                    <span class="badge-mint-soft">稀疏 KV 卸载已启用</span>
                  </div>
                  <div class="property-row-desc">
                    支持 128K–256K 全仓库代码与跨月会议纪要上下文，RTX 4090 D 搭配 DFlash2 峰值可达 399 tok/s。
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Sticky Telemetry TOC -->
          <aside class="docs-toc" aria-label="实时遥测指标">
            <div class="toc-panel">
              <div class="t-micro-upper" style="color:var(--color-stone);">LIVE TELEMETRY</div>
              <div class="toc-metric">
                <div class="toc-metric-label">模型配置</div>
                <div class="toc-metric-value" style="font-size:14px;" data-ps-toc-model>${first.model}</div>
              </div>
              <div class="toc-metric">
                <div class="toc-metric-label">吞吐 / 峰值</div>
                <div class="toc-metric-value is-mint" data-ps-toc-peak>${first.peakText}</div>
              </div>
              <div class="toc-metric">
                <div class="toc-metric-label">显存占用 / 预算</div>
                <div class="toc-metric-value" data-ps-toc-vram>${first.vramUsedGb} / ${first.vramTotalGb} GB</div>
              </div>
              <div class="toc-metric">
                <div class="toc-metric-label">RAM 卸载协同</div>
                <div class="toc-metric-value" data-ps-toc-ram>${first.ramOffloadGb} GB</div>
              </div>
              <div class="toc-metric">
                <div class="toc-metric-label">云端 Token 账单</div>
                <div class="toc-metric-value is-mint">$0.00</div>
              </div>
            </div>

            <div class="toc-links">
              <div class="t-micro-upper" style="color:var(--color-stone);margin-bottom:4px;">ON THIS PAGE</div>
              <a href="#polystrata" class="doc-toc-item is-active">PolyStrata 路由台</a>
              <a href="#airlock" class="doc-toc-item">Privacy Airlock 气闸</a>
              <a href="#memory-wiki" class="doc-toc-item">95% LoCoMo 记忆 Wiki</a>
              <a href="#kernel" class="doc-toc-item">L1/L2 永不断电内核</a>
              <a href="#benchmarks" class="doc-toc-item">全硬件实测基准</a>
              <a href="#install" class="doc-toc-item">Ed25519 验签安装</a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  `;
}

function buildCurveSvg(preset: PolyStrataPreset): string {
  const labels = ['8K', '32K', '64K', '128K', '192K', '256K'];
  const W = 620;
  const H = 148;
  const padL = 44;
  const padR = 20;
  const padT = 18;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = Math.max(...preset.curvePoints) * 1.12;

  const toX = (idx: number) => padL + (idx / (labels.length - 1)) * plotW;
  const toY = (v: number) => padT + plotH - (v / maxVal) * plotH;

  const points = preset.curvePoints.map((v, i) => `${toX(i).toFixed(1)},${toY(v).toFixed(1)}`);
  const areaPoints = `${toX(0).toFixed(1)},${(padT + plotH).toFixed(1)} ${points.join(' ')} ${toX(labels.length - 1).toFixed(1)},${(padT + plotH).toFixed(1)}`;

  // Standard KV OOM drop line
  const oomIdx = preset.standardOomIndex;
  const stdPts: string[] = [];
  for (let i = 0; i <= oomIdx; i++) {
    const val = preset.curvePoints[0] * (1 - i * 0.24);
    stdPts.push(`${toX(i).toFixed(1)},${toY(Math.max(val, 6)).toFixed(1)}`);
  }
  const oomDropX = toX(Math.min(oomIdx + 0.45, labels.length - 1));
  stdPts.push(`${oomDropX.toFixed(1)},${(padT + plotH).toFixed(1)}`);

  return `
    <svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="BasinKV 上下文吞吐曲线">
      <defs>
        <linearGradient id="basinGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#00d4a4" stop-opacity="0.28" />
          <stop offset="100%" stop-color="#00d4a4" stop-opacity="0.01" />
        </linearGradient>
      </defs>
      <!-- Horizontal grid lines -->
      ${[0, 0.5, 1]
        .map((ratio) => {
          const y = padT + plotH * (1 - ratio);
          const v = Math.round(maxVal * ratio);
          return `
            <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#e5e5e5" stroke-dasharray="3 3" />
            <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#888888" font-size="10" font-family="Geist Mono, monospace">${v}</text>
          `;
        })
        .join('')}
      <!-- X axis labels -->
      ${labels
        .map(
          (lb, i) => `
          <text x="${toX(i).toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="#5a5a5c" font-size="11" font-family="Geist Mono, monospace">${lb}</text>
        `
        )
        .join('')}
      <!-- Standard KV OOM curve -->
      <polyline points="${stdPts.join(' ')}" fill="none" stroke="#d45656" stroke-width="2" stroke-dasharray="5 4" />
      <text x="${(oomDropX + 6).toFixed(1)}" y="${(padT + plotH - 6).toFixed(1)}" fill="#d45656" font-size="10" font-weight="600" font-family="Geist Mono, monospace">OOM CLIFF</text>
      <!-- BasinKV area & curve -->
      <polygon points="${areaPoints}" fill="url(#basinGrad)" />
      <polyline points="${points.join(' ')}" fill="none" stroke="#00d4a4" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
      ${preset.curvePoints
        .map(
          (v, i) => `
          <circle cx="${toX(i).toFixed(1)}" cy="${toY(v).toFixed(1)}" r="4" fill="#0a0a0a" stroke="#00d4a4" stroke-width="2" />
          <text x="${toX(i).toFixed(1)}" y="${(toY(v) - 9).toFixed(1)}" text-anchor="middle" fill="#0a0a0a" font-size="10" font-weight="600" font-family="Geist Mono, monospace">${v}</text>
        `
        )
        .join('')}
    </svg>
  `;
}

export function initPolyStrataWorkbench(container: HTMLElement): () => void {
  const root = container.querySelector<HTMLElement>('[data-polystrata-root]');
  if (!root) return () => {};

  const canvas = root.querySelector<HTMLCanvasElement>('[data-ps-canvas]');
  const ctx = canvas?.getContext('2d') ?? null;

  let currentPreset: PolyStrataPreset = POLYSTRATA_PRESETS[0];
  let width = 640;
  let height = 250;
  let redrawPoly: (() => void) | null = null;

  const particles: ExpertParticle[] = Array.from({ length: 42 }, (_, i) => ({
    lane: (i % 3) as 0 | 1 | 2,
    progress: (i / 42) % 1,
    speed: 0.0025 + (i % 5) * 0.0007,
    size: 2.2 + (i % 3) * 0.9,
    offsetY: ((i % 5) - 2) * 3.5,
    color: i % 3 === 0 ? '#00d4a4' : i % 3 === 1 ? '#7cebcb' : '#6ea8fe',
  }));

  const syncDom = (preset: PolyStrataPreset) => {
    currentPreset = preset;

    root.querySelectorAll<HTMLButtonElement>('[data-ps-preset]').forEach((btn) => {
      const isMatch = btn.dataset.psPreset === preset.id;
      btn.classList.toggle('is-active', isMatch);
      if (btn.getAttribute('role') === 'tab') {
        btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      }
    });

    const setText = (sel: string, val: string) => {
      const el = root.querySelector<HTMLElement>(sel);
      if (el) el.textContent = val;
    };

    setText('[data-ps-hardware]', preset.hardware);
    setText('[data-ps-badge]', preset.badge);
    setText('[data-ps-desc]', preset.description);
    setText('[data-ps-throughput]', preset.throughputText);
    setText('[data-ps-canvas-label]', `${preset.engine} · ${preset.model}`);
    setText('[data-ps-canvas-status]', `LIVE EXPERT STREAM · ${preset.contextWindow} CTX`);
    setText('[data-ps-cli]', preset.cliPreview);
    setText('[data-ps-prop-engine]', preset.engine);
    setText('[data-ps-prop-ctx]', preset.contextWindow);
    setText('[data-ps-toc-model]', preset.model);
    setText('[data-ps-toc-peak]', preset.peakText);
    setText('[data-ps-toc-vram]', `${preset.vramUsedGb} / ${preset.vramTotalGb} GB`);
    setText('[data-ps-toc-ram]', `${preset.ramOffloadGb} GB`);

    const curveHost = root.querySelector<HTMLElement>('[data-ps-curve-svg]');
    if (curveHost) {
      curveHost.innerHTML = buildCurveSvg(preset);
    }
    redrawPoly?.();
  };

  const resize = () => {
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    width = Math.max(rect.width, 300);
    height = 250;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const drawCanvas = (time: number, isStatic: boolean) => {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    // Subtle dark developer grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    const leftX = Math.max(18, width * 0.04);
    const nodeW = Math.min(168, width * 0.25);
    const rightNodeW = Math.min(164, width * 0.24);
    const rightX = width - rightNodeW - leftX;
    const lanes = [
      {
        y: 48,
        label: 'L1 GPU VRAM',
        sub: `${currentPreset.vramUsedGb} / ${currentPreset.vramTotalGb} GB`,
        share: currentPreset.gpuShare,
        color: '#00d4a4',
      },
      {
        y: 125,
        label: 'L2 SYSTEM RAM',
        sub: `${currentPreset.ramOffloadGb} GB BasinKV`,
        share: currentPreset.ramShare,
        color: '#7cebcb',
      },
      {
        y: 202,
        label: 'L3 NVME SSD',
        sub: currentPreset.ssdColdGb > 0 ? `${currentPreset.ssdColdGb} GB Cold` : '0 GB (全内存命中)',
        share: currentPreset.ssdShare,
        color: '#6ea8fe',
      },
    ];

    const outCenterY = 125;
    const startX = leftX + nodeW;
    const endX = rightX;

    // Draw bezier routing pipes
    lanes.forEach((lane) => {
      const active = lane.share > 0;
      ctx.beginPath();
      ctx.moveTo(startX, lane.y);
      ctx.bezierCurveTo(
        startX + (endX - startX) * 0.45,
        lane.y,
        startX + (endX - startX) * 0.55,
        outCenterY,
        endX,
        outCenterY
      );
      ctx.strokeStyle = active ? `${lane.color}44` : 'rgba(255,255,255,0.08)';
      ctx.lineWidth = active ? 2 + lane.share * 4 : 1.2;
      ctx.stroke();

      // Left tier card
      ctx.fillStyle = '#111113';
      ctx.strokeStyle = active ? `${lane.color}88` : '#2a2a2d';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(leftX, lane.y - 26, nodeW, 52, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '600 11px "Geist Mono", monospace';
      ctx.fillText(lane.label, leftX + 10, lane.y - 7);

      ctx.fillStyle = active ? lane.color : '#888888';
      ctx.font = '500 11px "Geist Mono", monospace';
      ctx.fillText(lane.sub, leftX + 10, lane.y + 11);

      // Utilization bar
      ctx.fillStyle = '#252528';
      ctx.fillRect(leftX + 10, lane.y + 18, nodeW - 20, 3);
      ctx.fillStyle = lane.color;
      ctx.fillRect(leftX + 10, lane.y + 18, (nodeW - 20) * Math.max(lane.share, 0.04), 3);
    });

    // Particles travelling along bezier curves
    for (const p of particles) {
      const lane = lanes[p.lane];
      if (lane.share <= 0) continue;
      if (!isStatic) {
        p.progress = (p.progress + p.speed * currentPreset.particleSpeed) % 1;
      }
      const t = p.progress;
      const inv = 1 - t;
      const x0 = startX;
      const y0 = lane.y;
      const x1 = startX + (endX - startX) * 0.45;
      const y1 = lane.y;
      const x2 = startX + (endX - startX) * 0.55;
      const y2 = outCenterY;
      const x3 = endX;
      const y3 = outCenterY;

      const px =
        inv * inv * inv * x0 +
        3 * inv * inv * t * x1 +
        3 * inv * t * t * x2 +
        t * t * t * x3;
      const py =
        inv * inv * inv * y0 +
        3 * inv * inv * t * y1 +
        3 * inv * t * t * y2 +
        t * t * t * y3 +
        p.offsetY * (1 - t);

      ctx.beginPath();
      ctx.arc(px, py, p.size, 0, Math.PI * 2);
      ctx.fillStyle = lane.color;
      ctx.shadowColor = lane.color;
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Right Output Token Decoder Core
    const pulse = 0.5 + 0.5 * Math.sin(time * 0.004);
    ctx.fillStyle = '#0e1716';
    ctx.strokeStyle = `rgba(0, 212, 164, ${(0.55 + pulse * 0.35).toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(rightX, outCenterY - 48, rightNodeW, 96, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#7cebcb';
    ctx.font = '600 10px "Geist Mono", monospace';
    ctx.fillText('LOCAL DECODER', rightX + 12, outCenterY - 24);

    ctx.fillStyle = '#ffffff';
    ctx.font = '600 16px "Geist Mono", monospace';
    ctx.fillText(currentPreset.throughputText, rightX + 12, outCenterY + 2);

    ctx.fillStyle = '#00d4a4';
    ctx.font = '500 11px "Geist Mono", monospace';
    ctx.fillText(`${currentPreset.contextWindow} · $0 Cloud`, rightX + 12, outCenterY + 26);
  };

  // Wire preset buttons
  const offs: Array<() => void> = [];
  root.querySelectorAll<HTMLButtonElement>('[data-ps-preset]').forEach((btn) => {
    const fn = () => {
      const found = POLYSTRATA_PRESETS.find((p) => p.id === btn.dataset.psPreset);
      if (found) syncDom(found);
    };
    btn.addEventListener('click', fn);
    offs.push(() => btn.removeEventListener('click', fn));
  });

  // Wire copy CLI button
  const copyBtn = root.querySelector<HTMLButtonElement>('[data-ps-copy]');
  if (copyBtn) {
    const copyFn = () => {
      navigator.clipboard?.writeText(currentPreset.cliPreview).catch(() => {});
      copyBtn.textContent = '已复制 ✓';
      copyBtn.classList.add('is-copied');
      window.setTimeout(() => {
        copyBtn.textContent = '复制命令';
        copyBtn.classList.remove('is-copied');
      }, 1600);
    };
    copyBtn.addEventListener('click', copyFn);
    offs.push(() => copyBtn.removeEventListener('click', copyFn));
  }

  syncDom(POLYSTRATA_PRESETS[0]);
  const polyLoop = canvas
    ? mountCanvasLoop(
        canvas,
        ({ elapsedMs, isStatic }) => drawCanvas(elapsedMs, isStatic),
        { onResize: resize }
      )
    : null;
  redrawPoly = polyLoop ? () => polyLoop.redraw() : null;

  return () => {
    polyLoop?.destroy();
    offs.forEach((off) => off());
  };
}

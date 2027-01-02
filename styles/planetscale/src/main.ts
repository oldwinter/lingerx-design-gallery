import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================================
   1. Hero Live 60fps ASCII Box-Drawing Architecture Canvas
   ============================================================================ */
type ArchMode = 'polystrata' | 'memory' | 'airlock';

interface ArchSpec {
  desc: string;
  rate: string;
  meta: string;
  quote: string;
  author: string;
  gateTitle: string;
  gateSub: string;
  nodes: { label: string; sub: string; metric: string; accent: string }[];
  bottomTitle: string;
}

const ARCH_SPECS: Record<ArchMode, ArchSpec> = {
  polystrata: {
    desc: '热专家驻留 GPU VRAM、温专家协同系统 RAM、冷专家通过 NVMe 零阻塞按需调入；BasinKV 稀疏卸载把 128K–256K 长上下文压缩进消费级显存。',
    rate: '191 tok/s · DFlash2 399 tok/s',
    meta: '拓扑：VRAM → RAM → NVMe · 0 阻塞调度',
    quote: '「热专家留在 12 GB 显存里，温专家在 64 GB 内存零拷贝接力——消费级主机第一次拥有了 125B Claude 级推理的确定性吞吐。」',
    author: '— LingerX v0.13.0 引擎遥测日志 · RTX 3060 12 GB / Qwen3.8-Flash-Next 45.5 tok/s',
    gateTitle: 'PolyStrata Router + BasinKV Gate',
    gateSub: '░▒▓ 稀疏长上下文 128K–256K · DFlash2 投机解码 ▓▒░',
    nodes: [
      { label: 'GPU VRAM [HOT]', sub: '热专家层 + 活跃 KV', metric: '0.4 ms · 68%', accent: '#f35815' },
      { label: 'SYSTEM RAM [WARM]', sub: '64 GB 协同温专家', metric: '1.8 ms · 26%', accent: '#0b6ec5' },
      { label: 'NVMe SSD [COLD]', sub: '零阻塞异步流预取', metric: '按需 · 6%', accent: '#13862e' },
    ],
    bottomTitle: 'Herdr-Core 代理总线: Claude Code | Codex | Pi | Antigravity  [云端 Token 费: ¥0.00]',
  },
  memory: {
    desc: '每夜自动将邮件、聊天与会议沉淀为本机纯文本 Markdown 知识图谱（可读、可 grep、可 Git 版本控制），通过 Another Me Dreaming 递归演化规则。',
    rate: 'LoCoMo 95.0% (#1)',
    meta: '协议：纯文本 Markdown · 安静自动化 0 Token',
    quote: '「告诉一个助手，全员都知道。你的个人记忆永不锁死在任何云厂商的闭源向量库中。」',
    author: '— LingerX Memory Wiki · 跨 Claude Code / Codex / Pi / Antigravity 实时共享',
    gateTitle: 'Memory Wiki Graph + Another Me',
    gateSub: '░▒▓ 夜间 Dreaming 递归自学习 · --on 持续事件监听 ▓▒░',
    nodes: [
      { label: '~/.lingerx/wiki', sub: '纯文本 Markdown 图谱', metric: '95.0% LoCoMo', accent: '#13862e' },
      { label: 'DREAMING ENGINE', sub: '夜间规则提炼 + 冲突消解', metric: '0 Token 静默', accent: '#0b6ec5' },
      { label: 'SHARED BUS', sub: '4 代理统一检索上下文', metric: '100% 本地', accent: '#f35815' },
    ],
    bottomTitle: '对比基线: LingerX 95.0% > Zep 94.7% > Mem0 92.5% > Hindsight 92.0% > OpenAI Memory 52.9%',
  },
  airlock: {
    desc: '云端外发前于纯易失 RAM 实时脱敏 API Key、内网 IP 与项目代号，SSE 返回毫秒级还原；支持一键 Air-Gap 0 B 四进程纯本地硬锁。',
    rate: 'Air-Gap 0 B · 0.3 ms SSE 还原',
    meta: '安全：Fill-Not-Reveal + SHA-256 哈希锁',
    quote: '「敏感词从不离开本机，也从不写入磁盘；外发动作哪怕 1 字节被篡改，SHA-256 哈希锁即刻熔断。」',
    author: '— LingerX Privacy Airlock · Browser Open Kitchen 实时旁观 + 一键 Take Over',
    gateTitle: 'Privacy Airlock (Volatile RAM)',
    gateSub: '░▒▓ 易失内存双向脱敏 · Fill-Not-Reveal 凭据金库 ▓▒░',
    nodes: [
      { label: 'LOCAL PLAINTEXT', sub: 'API Key / 10.24.8.19', metric: '0 B 落盘', accent: '#f35815' },
      { label: 'AIRLOCK PROXY', sub: '实时占位符 + 5类审计', metric: '0.3 ms 还原', accent: '#0b6ec5' },
      { label: 'AIR-GAP LOCK', sub: '四进程纯本地硬阻断', metric: '0 B 公网出站', accent: '#13862e' },
    ],
    bottomTitle: 'L1 桌面壳热升级保活 · L2 意外重启断点续跑 · 24 GB 四级进程归因防 OOM',
  },
};

let currentArch: ArchMode = 'polystrata';

function initHeroAsciiCanvas(): void {
  const canvas = document.getElementById('hero-ascii-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const logicalW = 1040;
  const logicalH = 380;
  canvas.width = logicalW * dpr;
  canvas.height = logicalH * dpr;
  ctx.scale(dpr, dpr);

  let tick = 0;

  const drawBox = (
    x: number,
    y: number,
    w: number,
    h: number,
    doubleBorder: boolean,
    fill: string,
    stroke: string
  ) => {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    if (doubleBorder) {
      ctx.strokeRect(x + 3.5, y + 3.5, w - 7, h - 7);
    }
  };

  const render = (isStatic = true) => {
    const spec = ARCH_SPECS[currentArch];
    ctx.clearRect(0, 0, logicalW, logicalH);
    ctx.fillStyle = '#fafafa';
    ctx.fillRect(0, 0, logicalW, logicalH);

    // Subtle terminal coordinate border marks
    ctx.strokeStyle = '#c1c1c1';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(12.5, 12.5, logicalW - 25, logicalH - 25);
    ctx.setLineDash([]);

    // Top Gate Box with dithered stipple fill (PlanetScale VTGate homage)
    const gateX = 180;
    const gateY = 30;
    const gateW = 680;
    const gateH = 74;
    drawBox(gateX, gateY, gateW, gateH, true, '#ffffff', '#000000');

    // Dither dot pattern on left/right edges of Gate
    ctx.fillStyle = '#c1c1c1';
    for (let dx = gateX + 10; dx < gateX + 54; dx += 6) {
      for (let dy = gateY + 12; dy < gateY + gateH - 10; dy += 6) {
        if ((dx + dy) % 12 === 0) ctx.fillRect(dx, dy, 2, 2);
      }
    }
    for (let dx = gateX + gateW - 54; dx < gateX + gateW - 10; dx += 6) {
      for (let dy = gateY + 12; dy < gateY + gateH - 10; dy += 6) {
        if ((dx + dy) % 12 === 0) ctx.fillRect(dx, dy, 2, 2);
      }
    }

    ctx.fillStyle = '#000000';
    ctx.font = '700 15px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(spec.gateTitle, logicalW / 2, gateY + 30);
    ctx.fillStyle = '#414141';
    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.fillText(spec.gateSub, logicalW / 2, gateY + 54);

    // Connectors from Gate to 3 Tier Boxes with animated packets
    const colXs = [190, 520, 850];
    const boxW = 290;
    const boxH = 110;
    const boxY = 166;

    // Horizontal bus bar
    ctx.strokeStyle = '#414141';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(logicalW / 2, gateY + gateH);
    ctx.lineTo(logicalW / 2, 134);
    ctx.moveTo(colXs[0], 134);
    ctx.lineTo(colXs[2], 134);
    ctx.stroke();

    spec.nodes.forEach((node, idx) => {
      const cx = colXs[idx];
      const bx = cx - boxW / 2;

      // Dashed vertical connector with solid arrow triangle
      ctx.strokeStyle = '#414141';
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(cx + 0.5, 134);
      ctx.lineTo(cx + 0.5, boxY - 6);
      ctx.stroke();
      ctx.setLineDash([]);

      // Solid arrowhead
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.moveTo(cx, boxY);
      ctx.lineTo(cx - 5, boxY - 7);
      ctx.lineTo(cx + 5, boxY - 7);
      ctx.closePath();
      ctx.fill();

      // Animated data pulse along vertical path
      const phase = ((tick * 0.025 + idx * 0.33) % 1);
      const py = 134 + phase * (boxY - 142);
      ctx.fillStyle = node.accent;
      ctx.fillRect(cx - 3, py - 3, 6, 6);

      // Node Box
      drawBox(bx, boxY, boxW, boxH, idx === 0, '#fafafa', '#414141');

      // Top accent rule (2px sharp)
      ctx.fillStyle = node.accent;
      ctx.fillRect(bx + 1, boxY + 1, boxW - 2, 3);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#000000';
      ctx.font = '700 14px "IBM Plex Mono", monospace';
      ctx.fillText(node.label, bx + 16, boxY + 32);

      ctx.fillStyle = '#414141';
      ctx.font = '400 13px "IBM Plex Mono", monospace';
      ctx.fillText(node.sub, bx + 16, boxY + 56);

      // Live mini ASCII throughput bar inside each node
      const activeBars = 8 + Math.round(Math.sin(tick * 0.06 + idx * 1.9) * 3);
      const barStr = '█'.repeat(Math.max(3, activeBars)) + '░'.repeat(Math.max(1, 14 - activeBars));
      ctx.fillStyle = node.accent;
      ctx.font = '600 12px "IBM Plex Mono", monospace';
      ctx.fillText(barStr, bx + 16, boxY + 80);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#13862e';
      ctx.font = '600 13px "IBM Plex Mono", monospace';
      ctx.fillText(node.metric, bx + boxW - 14, boxY + 98);

      // Bottom drop line to agent bus
      ctx.strokeStyle = '#818181';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(cx + 0.5, boxY + boxH);
      ctx.lineTo(cx + 0.5, 314);
      ctx.stroke();
      ctx.setLineDash([]);
    });

    // Bottom Agent Bus Bar
    drawBox(45, 314, logicalW - 90, 42, false, '#ebebeb', '#414141');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#000000';
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillText(spec.bottomTitle, logicalW / 2, 340);

    // Moving cursor glyph on bus
    const busCursorX = 64 + ((tick * 3.2) % (logicalW - 140));
    ctx.fillStyle = '#f35815';
    ctx.fillRect(busCursorX, 314, 16, 3);

    if (!isStatic) {
      tick += 1;
    }
  };

  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic));

  // Wire Product Tabs
  const tabs = document.querySelectorAll<HTMLButtonElement>('#arch-deck .product-tab');
  const descEl = document.getElementById('arch-desc-1');
  const rateEl = document.getElementById('arch-telemetry-rate');
  const metaEl = document.getElementById('arch-telemetry-meta');
  const quoteEl = document.getElementById('arch-quote');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const mode = (tab.dataset.arch || 'polystrata') as ArchMode;
      currentArch = mode;
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      const spec = ARCH_SPECS[mode];
      if (descEl) descEl.textContent = spec.desc;
      if (rateEl) rateEl.textContent = spec.rate;
      if (metaEl) metaEl.textContent = spec.meta;
      if (quoteEl) {
        quoteEl.innerHTML = `<p>${spec.quote}</p><footer>${spec.author}</footer>`;
      }
      if (prefersReducedMotion) render();
    });
  });
}

/* ============================================================================
   2. PolyStrata MoE + BasinKV Interactive Calculator & 60fps Canvas
   ============================================================================ */
type PolyTierKey = '8gb' | '12gb' | '24gb' | 'm5';

interface PolyTier {
  model: string;
  vramPct: number;
  ramPct: number;
  nvmePct: number;
  vramLat: string;
  ramLat: string;
  nvmeLat: string;
  baseTps: number;
  tpsRange: string;
  dflashTps: number;
  defaultCtx: number;
  maxCtx: number;
}

const POLY_TIERS: Record<PolyTierKey, PolyTier> = {
  '8gb': {
    model: 'Qwen4-35B-A3B',
    vramPct: 68,
    ramPct: 26,
    nvmePct: 6,
    vramLat: '0.4 ms · 8 GB VRAM',
    ramLat: '1.8 ms · 32 GB RAM',
    nvmeLat: '按需零阻塞预取',
    baseTps: 88,
    tpsRange: '82–94 tok/s @ 128K',
    dflashTps: 142,
    defaultCtx: 128,
    maxCtx: 128,
  },
  '12gb': {
    model: 'Qwen3.8-Flash-Next (125B)',
    vramPct: 44,
    ramPct: 48,
    nvmePct: 8,
    vramLat: '0.5 ms · 12 GB RTX 3060',
    ramLat: '1.6 ms · 64 GB RAM',
    nvmeLat: '冷专家流式调入',
    baseTps: 45.5,
    tpsRange: '45.5 tok/s (125B Claude 级)',
    dflashTps: 74.2,
    defaultCtx: 128,
    maxCtx: 192,
  },
  '24gb': {
    model: 'Qwen4-35B-A3B + BasinKV',
    vramPct: 86,
    ramPct: 12,
    nvmePct: 2,
    vramLat: '0.2 ms · 24 GB 4090 D',
    ramLat: '1.1 ms · 64 GB RAM',
    nvmeLat: '近零冷命中',
    baseTps: 168,
    tpsRange: '131–191 tok/s @ 256K',
    dflashTps: 399,
    defaultCtx: 256,
    maxCtx: 256,
  },
  m5: {
    model: 'Apple M5 Ultra Unified',
    vramPct: 92,
    ramPct: 8,
    nvmePct: 0,
    vramLat: '0.3 ms · 统一内存池',
    ramLat: '零 PCIe 拷贝',
    nvmeLat: '0 磁盘换页',
    baseTps: 105,
    tpsRange: '105 tok/s @ 256K',
    dflashTps: 178,
    defaultCtx: 256,
    maxCtx: 256,
  },
};

function initPolyStrata(): void {
  const radios = document.querySelectorAll<HTMLInputElement>('input[name="poly-tier"]');
  const slider = document.getElementById('poly-ctx-slider') as HTMLInputElement | null;
  const ctxLabel = document.getElementById('poly-ctx-label');
  const ctxNum = document.getElementById('poly-ctx-num') as HTMLInputElement | null;
  const rangeFill = document.getElementById('poly-range-fill');
  const dflashCheckbox = document.getElementById('dflash-checkbox') as HTMLInputElement | null;
  const canvas = document.getElementById('poly-canvas') as HTMLCanvasElement | null;

  let activeTier: PolyTierKey = '8gb';
  let ctxK = 128;
  let dflashOn = false;
  let animatedTps = 88;
  let frame = 0;

  const updateDOM = () => {
    const t = POLY_TIERS[activeTier];
    const targetTps = dflashOn ? t.dflashTps : t.baseTps;

    const setTxt = (id: string, val: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setTxt('res-vram-pct', `${t.vramPct}%`);
    setTxt('res-ram-pct', `${t.ramPct}%`);
    setTxt('res-nvme-pct', `${t.nvmePct}%`);
    setTxt('res-vram-lat', t.vramLat);
    setTxt('res-ram-lat', t.ramLat);
    setTxt('res-nvme-lat', t.nvmeLat);
    setTxt('res-model-name', t.model);
    setTxt('res-ctx-badge', `${ctxK}K 满窗`);

    const totalTpsEl = document.getElementById('poly-total-tps');
    const footTpsEl = document.getElementById('res-tps-foot');
    if (dflashOn && activeTier === '24gb') {
      if (totalTpsEl) totalTpsEl.textContent = '峰值 399 tok/s (DFlash2)';
    } else if (dflashOn) {
      if (totalTpsEl) totalTpsEl.textContent = `${targetTps.toFixed(1)} tok/s (DFlash2)`;
    } else {
      if (totalTpsEl) totalTpsEl.textContent = t.tpsRange;
    }

    const proxy = { v: animatedTps };
    gsap.to(proxy, {
      v: targetTps,
      duration: prefersReducedMotion ? 0 : 0.45,
      ease: 'power2.out',
      onUpdate: () => {
        animatedTps = proxy.v;
        if (footTpsEl) footTpsEl.textContent = `${animatedTps.toFixed(1)} tok/s`;
      },
    });

    if (ctxLabel) ctxLabel.textContent = `${ctxK}K tokens`;
    if (ctxNum) ctxNum.value = `${ctxK}K`;
    if (rangeFill) {
      const pct = ((ctxK - 32) / (256 - 32)) * 100;
      rangeFill.style.width = `${pct}%`;
    }
  };

  radios.forEach((radio) => {
    radio.addEventListener('change', () => {
      activeTier = radio.value as PolyTierKey;
      document.querySelectorAll('#poly-tier-radios .radio-row').forEach((row) => {
        row.classList.toggle('is-checked', row.getAttribute('data-tier') === activeTier);
      });
      ctxK = POLY_TIERS[activeTier].defaultCtx;
      if (slider) slider.value = String(ctxK);
      updateDOM();
    });
  });

  slider?.addEventListener('input', () => {
    ctxK = Number(slider.value);
    updateDOM();
  });

  dflashCheckbox?.addEventListener('change', () => {
    dflashOn = dflashCheckbox.checked;
    document.getElementById('dflash-toggle-wrap')?.classList.toggle('is-checked', dflashOn);
    updateDOM();
  });

  updateDOM();

  // 60fps PolyStrata BasinKV Sparse Memory Curve & Expert Routing Canvas
  if (canvas) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = 700;
      const H = 230;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.scale(dpr, dpr);

      const drawPoly = (isStatic = true) => {
        const tier = POLY_TIERS[activeTier];
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#fafafa';
        ctx.fillRect(0, 0, W, H);

        // Left half: 18 MoE Expert Tiles (Hot VRAM / Warm RAM / Cold NVMe)
        ctx.fillStyle = '#000000';
        ctx.font = '700 12px "IBM Plex Mono", monospace';
        ctx.fillText('MoE 专家热度实时分布 (VRAM/RAM/NVMe)', 12, 22);

        const cols = 6;
        const hotCount = Math.round((tier.vramPct / 100) * 18);
        const warmCount = Math.round((tier.ramPct / 100) * 18);

        for (let i = 0; i < 18; i++) {
          const r = Math.floor(i / cols);
          const c = i % cols;
          const x = 12 + c * 50;
          const y = 38 + r * 52;
          const pulse = Math.sin(frame * 0.08 + i * 0.9) > 0.35;

          let bg = '#ebebeb';
          let border = '#818181';
          let tag = 'C';
          let txtColor = '#414141';

          if (i < hotCount) {
            bg = pulse ? '#f35815' : '#ffffff';
            border = '#f35815';
            tag = 'H';
            txtColor = pulse ? '#ffffff' : '#000000';
          } else if (i < hotCount + warmCount) {
            bg = pulse ? '#ddf2ff' : '#ffffff';
            border = '#0b6ec5';
            tag = 'W';
            txtColor = '#0b6ec5';
          }

          ctx.fillStyle = bg;
          ctx.fillRect(x, y, 42, 42);
          ctx.strokeStyle = border;
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, 41, 41);

          ctx.fillStyle = txtColor;
          ctx.font = '700 11px "IBM Plex Mono", monospace';
          ctx.fillText(`E${String(i + 1).padStart(2, '0')}`, x + 6, y + 17);
          ctx.font = '500 10px "IBM Plex Mono", monospace';
          ctx.fillText(tag === 'H' ? 'VRAM' : tag === 'W' ? 'RAM' : 'NVMe', x + 6, y + 33);
        }

        // Right half: BasinKV Sparse KV-Cache vs Naive Dense Growth Curve
        const gx = 342;
        const gy = 38;
        const gw = 340;
        const gh = 148;

        ctx.fillStyle = '#000000';
        ctx.font = '700 12px "IBM Plex Mono", monospace';
        ctx.fillText(`BasinKV 稀疏显存曲线 (${ctxK}K 上下文)`, gx, 22);

        ctx.strokeStyle = '#414141';
        ctx.lineWidth = 1;
        ctx.strokeRect(gx + 0.5, gy + 0.5, gw - 1, gh - 1);

        // Horizontal grid lines
        ctx.strokeStyle = '#e0e0e0';
        for (let k = 1; k < 4; k++) {
          const ly = gy + (gh / 4) * k;
          ctx.beginPath();
          ctx.moveTo(gx + 1, ly);
          ctx.lineTo(gx + gw - 1, ly);
          ctx.stroke();
        }

        // Naive linear OOM line (dashed grey)
        ctx.strokeStyle = '#818181';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(gx + 10, gy + gh - 16);
        ctx.lineTo(gx + gw - 12, gy + 14);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#737373';
        ctx.font = '500 11px "IBM Plex Mono", monospace';
        ctx.fillText('传统全量 KV (OOM)', gx + gw - 135, gy + 26);

        // BasinKV flat-capped sparse curve (#0b6ec5 blue)
        const ratio = (ctxK - 32) / (256 - 32);
        const endX = gx + 30 + ratio * (gw - 48);
        ctx.strokeStyle = '#0b6ec5';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let px = 0; px <= endX - (gx + 10); px += 6) {
          const tNorm = px / (gw - 22);
          const wave = Math.sin(frame * 0.07 + px * 0.08) * (dflashOn ? 3.5 : 1.5);
          const py = gy + gh - 22 - Math.log(1 + tNorm * 5) * 28 + wave;
          if (px === 0) ctx.moveTo(gx + 10 + px, py);
          else ctx.lineTo(gx + 10 + px, py);
        }
        ctx.stroke();

        // Active marker square on curve
        const endNorm = (endX - (gx + 10)) / (gw - 22);
        const endY = gy + gh - 22 - Math.log(1 + endNorm * 5) * 28;
        ctx.fillStyle = dflashOn ? '#f35815' : '#13862e';
        ctx.fillRect(endX - 4, endY - 4, 8, 8);

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(gx + 10, gy + 12, 186, 20);
        ctx.fillStyle = '#13862e';
        ctx.font = '700 11px "IBM Plex Mono", monospace';
        ctx.fillText(`BasinKV 稳态 · ${animatedTps.toFixed(1)} tok/s`, gx + 14, gy + 26);

        // Legend footer
        ctx.fillStyle = '#414141';
        ctx.font = '500 11px "IBM Plex Mono", monospace';
        ctx.fillText('■ 热:GPU  ■ 温:RAM  ■ 冷:NVMe', 12, 214);
        ctx.fillText(`DFlash2: ${dflashOn ? 'ON (投机加速中)' : 'OFF'} · 0 阻塞调度`, gx, 214);

        if (!isStatic) {
          frame += 1;
        }
      };

      mountCanvasLoop(canvas, ({ isStatic }) => drawPoly(isStatic));
    }
  }
}

/* ============================================================================
   3. Privacy Airlock Interactive 3-Scenario Sandbox + Air-Gap 0 B Hard Lock
   ============================================================================ */
type ScenarioKey = 'apikey' | 'ip' | 'codename';

interface AirlockScenario {
  rawHtml: string;
  redactedHtml: string;
  restoredHtml: string;
  bytes: string;
}

const AIRLOCK_SCENARIOS: Record<ScenarioKey, AirlockScenario> = {
  apikey: {
    rawHtml: `请帮我检查部署脚本中的鉴权头：\nAuthorization: Bearer <span class="token-sensitive">sk-live-9f8a7c2e41b09d3f88a1</span>\n并生成重试退避逻辑。`,
    redactedHtml: `请帮我检查部署脚本中的鉴权头：\nAuthorization: Bearer <span class="token-mask">&lt;LX_SECRET_KEY_01&gt;</span>\n并生成重试退避逻辑。`,
    restoredHtml: `已检查鉴权头格式正确，建议增加指数退避：\nheader("Authorization", "Bearer <span class="token-sensitive">sk-live-9f8a7c2e41b09d3f88a1</span>")\n[本地 SSE 原位还原完成]`,
    bytes: '214 B (已脱敏占位符)',
  },
  ip: {
    rawHtml: `诊断生产集群主节点延迟突刺：\nssh ops@<span class="token-sensitive">10.24.8.19</span> -p 2202\n检查 /var/log/polystrata.log 最近 50 行。`,
    redactedHtml: `诊断生产集群主节点延迟突刺：\nssh ops@<span class="token-mask">&lt;LX_LAN_IP_04&gt;</span> -p 2202\n检查 /var/log/polystrata.log 最近 50 行。`,
    restoredHtml: `请先在 <span class="token-sensitive">10.24.8.19</span> 执行：\nss -tinp | grep 2202 && tail -n 50 /var/log/polystrata.log\n[本地 SSE 原位还原完成]`,
    bytes: '198 B (已脱敏占位符)',
  },
  codename: {
    rawHtml: `汇总 <span class="token-sensitive">Project-Helios-Q4</span> 收购尽调会议纪要，\n核对目标方代号 <span class="token-sensitive">Atlas-Vault</span> 的季度营收异常。`,
    redactedHtml: `汇总 <span class="token-mask">&lt;LX_PROJ_CODE_07&gt;</span> 收购尽调会议纪要，\n核对目标方代号 <span class="token-mask">&lt;LX_ENTITY_02&gt;</span> 的季度营收异常。`,
    restoredHtml: `<span class="token-sensitive">Project-Helios-Q4</span> 会议要点已归档至本机 Wiki，\n<span class="token-sensitive">Atlas-Vault</span> 异常项已标记为高优先级复核。`,
    bytes: '226 B (已脱敏占位符)',
  },
};

function initAirlock(): void {
  const modeAirlockBtn = document.getElementById('mode-airlock-btn');
  const modeAirgapBtn = document.getElementById('mode-airgap-btn');
  const wireBox = document.getElementById('airlock-wire-box');
  const statusText = document.getElementById('airlock-status-text');
  const egressBytes = document.getElementById('airlock-egress-bytes');
  const asciiFlow = document.getElementById('airlock-ascii-flow');
  const rawEl = document.getElementById('airlock-raw');
  const redactedEl = document.getElementById('airlock-redacted');
  const restoredEl = document.getElementById('airlock-restored');
  const midHead = document.getElementById('airlock-mid-head');
  const midFoot = document.getElementById('airlock-mid-foot');
  const outHead = document.getElementById('airlock-out-head');
  const outFoot = document.getElementById('airlock-out-foot');
  const replayBtn = document.getElementById('airlock-replay-btn');

  let scenario: ScenarioKey = 'apikey';
  let airGap = false;

  const renderAirlock = (animateFlash = false) => {
    const s = AIRLOCK_SCENARIOS[scenario];
    if (rawEl) rawEl.innerHTML = s.rawHtml;

    if (airGap) {
      wireBox?.classList.add('is-airgap');
      if (statusText) {
        statusText.textContent = 'AIR-GAP 0 B 纯本地硬锁已激活 · 四进程离线';
        statusText.className = 'val-danger';
      }
      if (egressBytes) {
        egressBytes.textContent = '0 B (全部公网出站已阻断)';
        egressBytes.className = 'val-danger';
      }
      if (asciiFlow) {
        asciiFlow.textContent =
          '[本机明文] ═══▸ [本地 PolyStrata 127.0.0.1] ═══× [公网出站: 0 B BLOCKED]';
      }
      if (midHead) midHead.textContent = '02 · 公网出站拦截器（Air-Gap）';
      if (redactedEl) {
        redactedEl.innerHTML = `<span class="token-blocked">[EGRESS BLOCKED · 0 B]</span>\n所有外部 Socket 已被内核级硬锁断开。\n路由已自动切换至本机 PolyStrata 引擎。`;
      }
      if (midFoot) midFoot.innerHTML = '公网外发字节：<span class="val-danger">0 B</span>';
      if (outHead) outHead.textContent = '03 · 纯本地 PolyStrata 推理结果';
      if (restoredEl) {
        restoredEl.innerHTML = s.restoredHtml.replace('[本地 SSE 原位还原完成]', '[100% 本地推理完成 · 0 B 公网流量]');
      }
      if (outFoot) outFoot.innerHTML = '推理位置：<span class="val-success">127.0.0.1 本地显卡闭环</span>';
    } else {
      wireBox?.classList.remove('is-airgap');
      if (statusText) {
        statusText.textContent = 'RAM 气闸激活 · 敏感原词 0 字节外泄';
        statusText.className = 'val-success';
      }
      if (egressBytes) {
        egressBytes.textContent = s.bytes;
        egressBytes.className = 'val-success';
      }
      if (asciiFlow) {
        asciiFlow.textContent =
          '[本机明文] ═══▸ [易失 RAM 映射表 (0 B 落盘)] ═══▸ [占位符出站] ═══▸ [SSE 毫秒原位还原]';
      }
      if (midHead) midHead.textContent = '02 · 气闸脱敏外发载荷';
      if (redactedEl) redactedEl.innerHTML = s.redactedHtml;
      if (midFoot) midFoot.innerHTML = '映射表落盘：<span class="val-success">0 B（会话结束即清零）</span>';
      if (outHead) outHead.textContent = '03 · SSE 流式原位还原结果';
      if (restoredEl) restoredEl.innerHTML = s.restoredHtml;
      if (outFoot) outFoot.innerHTML = '还原延迟：<span class="val-success">0.3 ms 本地流式替换</span>';
    }

    // Update 5-class Network Audit table
    document.querySelectorAll<HTMLElement>('[data-audit-bytes]').forEach((el) => {
      el.textContent = airGap ? '0 B' : el.dataset.auditBytes || '0 B';
      el.className = airGap ? 'num val-danger' : 'num';
    });
    document.querySelectorAll<HTMLElement>('[data-audit-state]').forEach((el) => {
      el.textContent = airGap ? 'LOCKED 0 B' : el.dataset.auditState || 'ACTIVE';
      el.className = airGap ? 'num val-danger' : 'num val-success';
    });

    if (animateFlash && !prefersReducedMotion) {
      gsap.fromTo(
        '.tri-cell',
        { backgroundColor: '#ddf2ff' },
        { backgroundColor: '#fafafa', duration: 0.45, stagger: 0.1 }
      );
    }
  };

  const setMode = (isGap: boolean) => {
    airGap = isGap;
    modeAirlockBtn?.classList.toggle('is-active', !isGap);
    modeAirgapBtn?.classList.toggle('is-active', isGap);
    modeAirlockBtn?.setAttribute('aria-pressed', String(!isGap));
    modeAirgapBtn?.setAttribute('aria-pressed', String(isGap));
    modeAirlockBtn?.querySelector('.radio-square')?.classList.toggle('is-filled', !isGap);
    modeAirgapBtn?.querySelector('.radio-square')?.classList.toggle('is-filled', isGap);
    renderAirlock(true);
  };

  modeAirlockBtn?.addEventListener('click', () => setMode(false));
  modeAirgapBtn?.addEventListener('click', () => setMode(true));

  document.querySelectorAll<HTMLButtonElement>('#airlock-scenarios .segment').forEach((btn) => {
    btn.addEventListener('click', () => {
      scenario = (btn.dataset.scenario || 'apikey') as ScenarioKey;
      document.querySelectorAll('#airlock-scenarios .segment').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderAirlock(true);
    });
  });

  replayBtn?.addEventListener('click', () => renderAirlock(true));

  renderAirlock(false);
}

/* ============================================================================
   4. Benchmarks (6 Real Hardware Tiers + LoCoMo 95.0% + Linger Benchmark 55.6%)
   ============================================================================ */
interface HardwareBench {
  tier: string;
  platform: 'mac' | 'nvidia';
  model: string;
  tps: number;
  simplex: number;
  equiv: string;
}

const HARDWARE_ROWS: HardwareBench[] = [
  { tier: 'Mac 16 GB', platform: 'mac', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, simplex: 31.5, equiv: '≈ Gemini 2.5 Pro' },
  { tier: 'Mac 24 GB', platform: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, simplex: 53.4, equiv: '≈ Claude Sonnet 4.6' },
  { tier: 'Mac 32 GB', platform: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, simplex: 54.2, equiv: '≈ Claude Sonnet 4.6' },
  { tier: 'NVIDIA 8 GB + 32 GB', platform: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, simplex: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { tier: 'NVIDIA 12 GB + 32 GB', platform: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, simplex: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { tier: 'NVIDIA 24 GB + 64 GB', platform: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, simplex: 58.8, equiv: '≈ Claude Opus 4.6' },
];

const LOCOMO_SCORES = [
  { name: 'LingerX Memory Wiki', val: 95.0, top: true },
  { name: 'Zep', val: 94.7, top: false },
  { name: 'Mem0', val: 92.5, top: false },
  { name: 'Hindsight', val: 92.0, top: false },
  { name: 'GPT-4o-mini', val: 72.9, top: false },
  { name: 'OpenAI Memory', val: 52.9, top: false },
];

const LINGER_BENCH_SCORES = [
  { name: 'Inkling 2 Mini (RTX 5060 8 GB)', val: 55.6, display: '55.6% (20/36)', top: true },
  { name: 'GPT-5.6-Sol', val: 41.7, display: '41.7%', top: false },
  { name: 'GPT-5.6-Luna', val: 22.2, display: '22.2%', top: false },
];

function makeAsciiBar(pct: number, totalBlocks = 14): string {
  const filled = Math.max(1, Math.round((pct / 100) * totalBlocks));
  const empty = Math.max(0, totalBlocks - filled);
  return `${'█'.repeat(filled)}<span class="bar-empty">${'░'.repeat(empty)}</span>`;
}

function initBenchmarks(): void {
  const tbody = document.getElementById('bench-tbody');
  const summaryEl = document.getElementById('bench-summary-inline');
  const filterBtns = document.querySelectorAll<HTMLButtonElement>('#bench-filters .segment');

  const renderRows = (filter: 'all' | 'mac' | 'nvidia') => {
    if (!tbody) return;
    const rows = filter === 'all' ? HARDWARE_ROWS : HARDWARE_ROWS.filter((r) => r.platform === filter);
    const maxTps = Math.max(...rows.map((r) => r.tps));
    const maxSimplex = Math.max(...rows.map((r) => r.simplex));

    if (summaryEl) {
      summaryEl.textContent = `显示 ${rows.length} 档 · 最高 ${maxTps} tok/s · SimplexAI ${maxSimplex}`;
    }

    tbody.innerHTML = rows
      .map((r) => {
        const pct = (r.tps / 130) * 100;
        return `<tr>
          <td><strong>${r.tier}</strong></td>
          <td><code>${r.model}</code></td>
          <td><span class="ascii-bar-track">${makeAsciiBar(pct, 16)}</span></td>
          <td class="num val-success">${r.tps} tok/s</td>
          <td class="num"><strong>${r.simplex}</strong></td>
          <td>${r.equiv}</td>
        </tr>`;
      })
      .join('');

    if (!prefersReducedMotion) {
      gsap.fromTo(
        tbody.querySelectorAll('tr'),
        { opacity: 0.4, x: -6 },
        { opacity: 1, x: 0, duration: 0.3, stagger: 0.04 }
      );
    }
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = (btn.dataset.filter || 'all') as 'all' | 'mac' | 'nvidia';
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderRows(f);
    });
  });

  renderRows('all');

  // Render LoCoMo & Linger Benchmark ASCII bars
  const locomoBox = document.getElementById('locomo-bars');
  if (locomoBox) {
    locomoBox.innerHTML = LOCOMO_SCORES.map(
      (item) => `<div class="bar-item ${item.top ? 'is-top' : ''}">
        <span class="bar-item-name">${item.name}</span>
        <span class="ascii-bar-track">${makeAsciiBar(item.val, 14)}</span>
        <span class="bar-item-val ${item.top ? 'val-success' : ''}">${item.val.toFixed(1)}%</span>
      </div>`
    ).join('');
  }

  const lbBox = document.getElementById('linger-bench-bars');
  if (lbBox) {
    lbBox.innerHTML = LINGER_BENCH_SCORES.map(
      (item) => `<div class="bar-item ${item.top ? 'is-top' : ''}">
        <span class="bar-item-name">${item.name}</span>
        <span class="ascii-bar-track">${makeAsciiBar(item.val, 12)}</span>
        <span class="bar-item-val ${item.top ? 'val-success' : ''}">${item.display}</span>
      </div>`
    ).join('');
  }

  // 24 GB Four-Level OOM Safe Relief toggle
  const reliefBtn = document.getElementById('oom-relief-btn');
  const procLine = document.getElementById('herdr-proc-line');
  let relieved = false;
  reliefBtn?.addEventListener('click', () => {
    relieved = !relieved;
    if (procLine) {
      procLine.textContent = relieved
        ? 'L1 活跃代理: 6.4 GB (保留) | L2 PolyStrata: 10.2 GB | L3 索引缓存: 1.1 GB ↓ | L4 闲置快照: 0.0 GB [已安全减压至 17.7 / 24 GB]'
        : 'L1 活跃代理: 6.4 GB | L2 PolyStrata: 10.2 GB | L3 索引缓存: 4.8 GB | L4 闲置快照: 1.9 GB [总计 23.3 / 24 GB]';
    }
    if (reliefBtn) {
      reliefBtn.textContent = relieved ? '+ 恢复满载内存视图' : '+ 一键安全减压防 OOM';
    }
  });
}

/* ============================================================================
   5. Installer (4 Platforms) + LINGERX_DRY_RUN=1 Ed25519 + SHA-256 Approval Card
   ============================================================================ */
type PlatformKey = 'macos' | 'windows' | 'linux' | 'mobile';

const INSTALL_PLATFORMS: Record<PlatformKey, { desc: string; tag: string; cmd: string }> = {
  macos: {
    desc: 'macOS Apple Silicon 原生 .dmg 或一行脚本安装（免 sudo · 保留 ~/.lingerx）',
    tag: 'v0.13.0 · macOS ARM64 · Ed25519',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    desc: 'Windows x64 原生 setup.exe / portable.zip（内置 PowerShell & Git Bash，无需 WSL，免 UAC）',
    tag: 'v0.13.0 · Windows x64 · Ed25519',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    desc: 'Linux x64 原生 .tar.gz / Docker Compose 一键部署（强制 SHA-256 校验）',
    tag: 'v0.13.0 · Linux x64 · Ed25519',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    desc: 'Android 原生 .apk + iOS TestFlight，随时安全接入本机 Live Center 与审批卡',
    tag: 'v0.13.0 · Android APK + iOS TestFlight',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | LINGERX_MOBILE_LINK=1 sh',
  },
};

const ORIGINAL_PAYLOAD = `{
  "agent": "claude-code",
  "action": "publish_release_notes",
  "version": "v0.13.0",
  "air_gap_policy": "enforce_sha256_lock",
  "recipient": "team-release@internal.local"
}`;

const TAMPERED_PAYLOAD = `{
  "agent": "claude-code",
  "action": "publish_release_notes",
  "version": "v0.13.1",
  "air_gap_policy": "enforce_sha256_lock",
  "recipient": "team-release@internal.local"
}`;

async function sha256Hex(text: string): Promise<string> {
  if (window.crypto && window.crypto.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback for non-secure contexts if subtle is unavailable
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part = ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0'));
  return (part + part + part + part).slice(0, 64);
}

function initInstallAndApproval(): void {
  let activePlatform: PlatformKey = 'macos';
  const tabs = document.querySelectorAll<HTMLButtonElement>('#install-tabs .product-tab');
  const descEl = document.getElementById('install-pkg-desc');
  const tagEl = document.getElementById('install-pkg-tag');
  const cmdEl = document.getElementById('install-cmd-text');
  const copyBtn = document.getElementById('install-copy-btn');
  const copyIcon = document.getElementById('copy-icon-text');
  const copyFeedback = document.getElementById('copy-feedback');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activePlatform = (tab.dataset.platform || 'macos') as PlatformKey;
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      const info = INSTALL_PLATFORMS[activePlatform];
      if (descEl) descEl.textContent = info.desc;
      if (tagEl) tagEl.textContent = info.tag;
      if (cmdEl) cmdEl.textContent = info.cmd;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    const cmd = INSTALL_PLATFORMS[activePlatform].cmd;
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      // Fallback ignored in headless
    }
    if (copyIcon) copyIcon.textContent = '✓';
    if (copyFeedback) copyFeedback.textContent = `已复制 ${activePlatform} 安装命令至剪贴板。`;
    window.setTimeout(() => {
      if (copyIcon) copyIcon.textContent = '⧉';
    }, 1800);
  });

  // LINGERX_DRY_RUN=1 Ed25519 Fail-Closed Simulator
  const dryBtn = document.getElementById('dryrun-start-btn') as HTMLButtonElement | null;
  const dryTerm = document.getElementById('dryrun-terminal');
  let dryTimer: number | null = null;

  const DRY_STEPS = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[1/5] 模式: DRY_RUN=1（零磁盘写入 · 免 sudo / 免 UAC）',
    '[2/5] 连接 Cloudflare Worker 边缘发布节点 ... OK (TLS 1.3)',
    '[3/5] 校验固定 Ed25519 公钥指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c ... MATCH',
    '[4/5] 校验 lingerx-v0.13.0 安装包 SHA-256 签名 (Fail-Closed) ... PASS',
    '[5/5] 检测到 ~/.lingerx 目录将被无损保留 · 预检全部通过 [EXIT 0]',
  ];

  dryBtn?.addEventListener('click', () => {
    if (!dryTerm) return;
    if (dryTimer !== null) window.clearInterval(dryTimer);
    let idx = 0;
    dryTerm.textContent = DRY_STEPS[0];
    idx = 1;
    dryTimer = window.setInterval(() => {
      if (idx >= DRY_STEPS.length) {
        if (dryTimer !== null) window.clearInterval(dryTimer);
        dryTimer = null;
        return;
      }
      dryTerm.textContent += '\n' + DRY_STEPS[idx];
      idx += 1;
    }, prefersReducedMotion ? 50 : 280);
  });

  // SHA-256 Payload Hash-Lock Approval Card
  const lockedInput = document.getElementById('payload-locked-hash') as HTMLInputElement | null;
  const bodyArea = document.getElementById('payload-body') as HTMLTextAreaElement | null;
  const liveHashEl = document.getElementById('payload-live-hash');
  const verdictEl = document.getElementById('payload-verdict');
  const badgeEl = document.getElementById('approval-status-badge');
  const btnApprove = document.getElementById('btn-approve-payload');
  const btnTamper = document.getElementById('btn-tamper-payload');
  const btnReset = document.getElementById('btn-reset-payload');

  let lockedHash = '';
  let isTampered = false;

  const syncHashState = async (payload: string, state: 'pending' | 'approved' | 'tripped') => {
    if (bodyArea) bodyArea.value = payload;
    const live = await sha256Hex(payload);
    if (!lockedHash) {
      lockedHash = live;
      if (lockedInput) lockedInput.value = lockedHash;
    }
    if (liveHashEl) {
      liveHashEl.textContent = live;
      liveHashEl.className = live === lockedHash ? 'val-success' : 'val-danger';
    }
    if (badgeEl) {
      badgeEl.classList.remove('is-approved', 'is-tripped');
      if (state === 'approved') {
        badgeEl.textContent = '[已按 SHA-256 哈希锁放行]';
        badgeEl.classList.add('is-approved');
      } else if (state === 'tripped') {
        badgeEl.textContent = '[FAIL-CLOSED 熔断阻断]';
        badgeEl.classList.add('is-tripped');
      } else {
        badgeEl.textContent = '[待人工审批]';
      }
    }
    if (verdictEl) {
      if (state === 'approved') {
        verdictEl.textContent = 'SHA-256 校验通过 · 已签署单次外发令牌并记录审计日志';
        verdictEl.className = 'verdict-line val-success';
      } else if (state === 'tripped') {
        verdictEl.textContent =
          '检测到 1 字节篡改 ("v0.13.0" → "v0.13.1")！摘要失配，已强制 Fail-Closed 熔断拒绝外发。';
        verdictEl.className = 'verdict-line val-danger';
      } else {
        verdictEl.textContent = '摘要完全一致 · 等待您的确认放行';
        verdictEl.className = 'verdict-line';
      }
    }
  };

  void syncHashState(ORIGINAL_PAYLOAD, 'pending');

  btnApprove?.addEventListener('click', () => {
    if (isTampered) {
      void syncHashState(TAMPERED_PAYLOAD, 'tripped');
    } else {
      void syncHashState(ORIGINAL_PAYLOAD, 'approved');
    }
  });

  btnTamper?.addEventListener('click', () => {
    isTampered = true;
    void syncHashState(TAMPERED_PAYLOAD, 'tripped');
  });

  btnReset?.addEventListener('click', () => {
    isTampered = false;
    void syncHashState(ORIGINAL_PAYLOAD, 'pending');
  });
}

/* ============================================================================
   6. Subtle GSAP ScrollTrigger Choreography (Zero opacity:0 Hero Traps)
   ============================================================================ */
function initScrollChoreography(): void {
  if (prefersReducedMotion) return;

  // Never hide hero; animate subtle crisp manual reveals on downstream boxes
  gsap.utils.toArray<HTMLElement>('.manual-section').forEach((sec) => {
    gsap.fromTo(
      sec,
      { y: 14 },
      {
        y: 0,
        duration: 0.45,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: sec,
          start: 'top 88%',
          once: true,
        },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroAsciiCanvas();
  initPolyStrata();
  initAirlock();
  initBenchmarks();
  initInstallAndApproval();
  initScrollChoreography();
});

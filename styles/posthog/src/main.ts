import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================================
   1. HERO 60FPS CANVAS 2D — POSTHOG SKETCHBOOK TELEMETRY NOTEBOOK
   ============================================================================ */
type HeroMode = 'moe' | 'wiki' | 'airgap';

function initHeroCanvas() {
  const canvas = document.getElementById('hero-sketch-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let mode: HeroMode = 'moe';
  let t = 0;

  const modeBadge = document.getElementById('hero-mode-badge');
  const telemetryReadout = document.getElementById('hero-telemetry-readout');
  const codeLines = document.getElementById('hero-code-lines');

  const modeMeta: Record<HeroMode, { badge: string; readout: string; html: string }> = {
    moe: {
      badge: 'LOCAL VRAM · 0 CLOUD FEES',
      readout: 'VRAM 11.4/12 GB · 45.5 tok/s · Airlock ARMED',
      html: `<span class="ck">$</span> lingerx up --engine polystrata --kv basinkv-256k
<span class="cs">✓</span> Loaded Qwen3.8-Flash-Next (125B MoE) → VRAM hot + RAM warm + NVMe cold
<span class="cp">⚡</span> Shared Memory Wiki mounted (LoCoMo 95.0%) · 4 Agents synced · ¥0.00/tok`,
    },
    wiki: {
      badge: 'LOCOMO 95.0% · MARKDOWN GRAPH',
      readout: '4 Agents Synced · ~/.lingerx/wiki/ · Dreaming 03:00',
      html: `<span class="ck">$</span> lingerx wiki sync --agents claude,codex,pi,antigravity
<span class="cs">✓</span> Indexed 1,284 Markdown nodes · 0 vendor lock-in · greppable plain text
<span class="cp">⚡</span> Quiet Contract active: 0 changes = 0 tokens spent · LoCoMo 95.0%`,
    },
    airgap: {
      badge: 'AIR-GAP HARD LOCK · 0 BYTES',
      readout: 'Outbound 0 B · 4 Processes Local-Only · RAM Volatile',
      html: `<span class="ck">$</span> lingerx airlock lock --mode air-gap-0b
<span class="cr">⛔</span> Public egress severed: 0 B outbound across all 4 local processes
<span class="cs">✓</span> Sensitive keys &amp; 10.24.8.19 pinned to volatile RAM · Ed25519 OK`,
    },
  };

  document.querySelectorAll<HTMLButtonElement>('[data-hero-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.heroMode as HeroMode;
      if (!next) return;
      mode = next;
      document.querySelectorAll<HTMLButtonElement>('[data-hero-mode]').forEach((b) => {
        b.classList.toggle('pill-tab-active', b === btn);
      });
      if (modeBadge) modeBadge.textContent = modeMeta[mode].badge;
      if (telemetryReadout) telemetryReadout.textContent = modeMeta[mode].readout;
      if (codeLines) codeLines.innerHTML = modeMeta[mode].html;
    });
  });

  const drawNotebookGrid = (w: number, h: number) => {
    ctx.fillStyle = '#fcfcfa';
    ctx.fillRect(0, 0, w, h);

    // Subtle sketchbook dot grid
    ctx.fillStyle = '#dcdfd2';
    for (let x = 20; x < w; x += 24) {
      for (let y = 20; y < h; y += 24) {
        ctx.fillRect(x, y, 2, 2);
      }
    }
  };

  const drawBox = (
    x: number,
    y: number,
    w: number,
    h: number,
    fill: string,
    stroke: string,
    title: string,
    sub: string
  ) => {
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#23251d';
    ctx.font = '700 12px "IBM Plex Sans", sans-serif';
    ctx.fillText(title, x + 10, y + 20);
    ctx.fillStyle = '#4d4f46';
    ctx.font = '500 11px "Source Code Pro", monospace';
    ctx.fillText(sub, x + 10, y + 37);
  };

  const renderFrame = (isStatic = true) => {
    const w = canvas.width;
    const h = canvas.height;
    drawNotebookGrid(w, h);

    if (mode === 'moe') {
      // Three-tier PolyStrata routing schematic
      drawBox(24, 34, 150, 52, '#fef3c7', '#b17816', 'GPU VRAM 热专家', '12 GB · 45.5 tok/s');
      drawBox(24, 118, 150, 52, '#dceaf6', '#2c84e0', 'RAM 温专家协同', '64 GB · PCIe 预取');
      drawBox(24, 202, 150, 52, '#d9eddf', '#2c8c66', 'NVMe 冷专家按需', '零阻塞异步流式');

      // Right synthesis card
      drawBox(388, 62, 168, 70, '#ffffff', '#23251d', 'Qwen3.8-Flash-Next', '125B MoE · ¥0.00');
      drawBox(388, 158, 168, 70, '#e7d8ee', '#7c44a6', 'BasinKV 稀疏卸载', '128K–256K 上下文');

      // Animated curved connectors + yellow/blue/green packets
      const lanes = [
        { y1: 60, y2: 92, color: '#f7a501', speed: 1.8 },
        { y1: 144, y2: 110, color: '#2c84e0', speed: 1.3 },
        { y1: 228, y2: 194, color: '#2c8c66', speed: 0.9 },
      ];
      lanes.forEach((lane, idx) => {
        ctx.strokeStyle = '#bfc1b7';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(174, lane.y1);
        ctx.bezierCurveTo(270, lane.y1, 290, lane.y2, 388, lane.y2);
        ctx.stroke();

        for (let p = 0; p < 3; p++) {
          const u = ((t * 0.012 * lane.speed + p / 3 + idx * 0.17) % 1);
          const inv = 1 - u;
          const px = inv * inv * inv * 174 + 3 * inv * inv * u * 270 + 3 * inv * u * u * 290 + u * u * u * 388;
          const py = inv * inv * inv * lane.y1 + 3 * inv * inv * u * lane.y1 + 3 * inv * u * u * lane.y2 + u * u * u * lane.y2;
          ctx.fillStyle = lane.color;
          ctx.strokeStyle = '#23251d';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(px, py, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      });

      // Live throughput mini chart at center bottom
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#bfc1b7';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(210, 198, 152, 62, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#23251d';
      ctx.font = '700 10px "IBM Plex Sans", sans-serif';
      ctx.fillText('TOKEN/S 波形 (LIVE)', 220, 214);
      ctx.strokeStyle = '#f7a501';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 26; i++) {
        const bx = 220 + i * 5;
        const by = 244 - Math.sin(t * 0.08 + i * 0.45) * 9 - Math.cos(i * 0.25) * 4;
        if (i === 0) ctx.moveTo(bx, by);
        else ctx.lineTo(bx, by);
      }
      ctx.stroke();
    } else if (mode === 'wiki') {
      // Center Memory Wiki node + 4 orbiting Agents
      const cx = 290;
      const cy = 145;
      const agents = [
        { name: 'Claude Code', x: 96, y: 66, fill: '#fef3c7', stroke: '#b17816' },
        { name: 'Codex', x: 484, y: 66, fill: '#dceaf6', stroke: '#2c84e0' },
        { name: 'Pi Agent', x: 96, y: 224, fill: '#d9eddf', stroke: '#2c8c66' },
        { name: 'Antigravity', x: 484, y: 224, fill: '#e7d8ee', stroke: '#7c44a6' },
      ];
      agents.forEach((ag, i) => {
        ctx.strokeStyle = '#23251d';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(ag.x, ag.y);
        ctx.stroke();
        ctx.setLineDash([]);

        const u = (t * 0.015 + i * 0.25) % 1;
        const px = cx + (ag.x - cx) * u;
        const py = cy + (ag.y - cy) * u;
        ctx.fillStyle = '#f7a501';
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#23251d';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        drawBox(ag.x - 68, ag.y - 24, 136, 48, ag.fill, ag.stroke, ag.name, 'shared-wiki.md');
      });

      drawBox(cx - 84, cy - 34, 168, 68, '#23251d', '#23251d', '', '');
      ctx.fillStyle = '#f7a501';
      ctx.font = '700 13px "IBM Plex Sans", sans-serif';
      ctx.fillText('Memory Wiki', cx - 64, cy - 6);
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 11px "Source Code Pro", monospace';
      ctx.fillText('LoCoMo 95.0% · Plain MD', cx - 64, cy + 14);
    } else {
      // Air-Gap 0 B Hard Lock schematic
      drawBox(28, 56, 172, 178, '#d9eddf', '#2c8c66', '本机四进程隔离舱', 'VRAM + Wiki + Vault');
      ctx.fillStyle = '#23251d';
      ctx.font = '500 11px "Source Code Pro", monospace';
      ctx.fillText('1. lingerx-core', 40, 120);
      ctx.fillText('2. polystrata-rt', 40, 144);
      ctx.fillText('3. memory-wiki', 40, 168);
      ctx.fillText('4. airlock-ram', 40, 192);

      // Red barrier wall
      const pulse = 0.7 + 0.3 * Math.sin(t * 0.1);
      ctx.strokeStyle = `rgba(205, 66, 57, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(300, 26);
      ctx.lineTo(300, 264);
      ctx.stroke();
      ctx.setLineDash([]);

      drawBox(242, 118, 116, 54, '#f7d6d3', '#cd4239', 'AIR-GAP 0 B', '公网出站归零');
      drawBox(394, 88, 162, 110, '#e5e7e0', '#9b9c92', '公网 / 云端 API', 'BLOCKED · 0 Bytes');
    }

    if (!isStatic) {
      t += 1;
    }
  };

  mountCanvasLoop(canvas, ({ isStatic }) => renderFrame(isStatic));
}

/* ============================================================================
   2. MODULE #polystrata — POLYSTRATA MOE + BASINKV REAL-TIME ROUTING DEMO
   ============================================================================ */
interface PolyTierSpec {
  key: string;
  label: string;
  model: string;
  ctx: string;
  baseTok: number;
  boostTok?: number;
  vram: number;
  ram: number;
  nvme: number;
  note: string;
  tip: string;
  supportsDFlash: boolean;
}

const POLY_TIERS: Record<string, PolyTierSpec> = {
  '8gb': {
    key: '8gb',
    label: '消费级 8 GB 显存 · Qwen4-35B-A3B @ 128K',
    model: 'Qwen4-35B-A3B',
    ctx: '128K BasinKV',
    baseTok: 88,
    vram: 52,
    ram: 38,
    nvme: 10,
    note: '消费级 8 GB 显存实测 82–94 tok/s @ 128K',
    tip: 'BasinKV 稀疏卸载仅保留高注意力槽位在 8 GB 显存中，Qwen4-35B-A3B 在 128K 长上下文下依然维持 82–94 tok/s。',
    supportsDFlash: false,
  },
  '12gb': {
    key: '12gb',
    label: 'RTX 3060 12 GB + 64 GB RAM · Qwen3.8-Flash-Next (125B)',
    model: 'Qwen3.8-Flash-Next',
    ctx: '128K BasinKV',
    baseTok: 45.5,
    vram: 42,
    ram: 46,
    nvme: 12,
    note: '125B Claude 级 MoE · 消费级 12 GB 显卡达 45.5 tok/s',
    tip: 'RTX 3060 12 GB + 64 GB RAM 协同运行时，热专家常驻显存、温专家经 PCIe 预取，125B 参数规模仍稳定跑出 45.5 tok/s。',
    supportsDFlash: false,
  },
  '24gb': {
    key: '24gb',
    label: 'RTX 4090 D 24 GB · BasinKV 256K (+ DFlash2 峰值 399 tok/s)',
    model: 'Qwen3.8-Flash-Next',
    ctx: '256K BasinKV',
    baseTok: 191,
    boostTok: 399,
    vram: 78,
    ram: 18,
    nvme: 4,
    note: '常规 131–191 tok/s @ 256K · 开启 DFlash2 峰值 399 tok/s',
    tip: 'RTX 4090 D 24 GB 下绝大多数热专家直接命中显存，256K 上下文达 131–191 tok/s；勾选 DFlash2 投机解码即可飙至 399 tok/s 峰值。',
    supportsDFlash: true,
  },
  m5: {
    key: 'm5',
    label: 'Apple M5 Ultra 统一内存 · 105 tok/s @ 256K',
    model: 'Qwen3.8-Flash-Next',
    ctx: '256K Unified BasinKV',
    baseTok: 105,
    vram: 84,
    ram: 14,
    nvme: 2,
    note: 'Apple M5 Ultra 统一内存架构稳定 105 tok/s @ 256K',
    tip: '在 Apple M5 Ultra 统一内存带宽加持下，热/温专家零拷贝共享内存池，256K 超长上下文全程稳定输出 105 tok/s。',
    supportsDFlash: false,
  },
};

function initPolyStrata() {
  const canvas = document.getElementById('poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let activeTier = POLY_TIERS['12gb'];
  let dflashOn = false;
  let tick = 0;

  const tierLabel = document.getElementById('poly-tier-label');
  const tokVal = document.getElementById('poly-tok-value');
  const ctxNote = document.getElementById('poly-context-note');
  const vramPct = document.getElementById('poly-vram-pct');
  const ramPct = document.getElementById('poly-ram-pct');
  const nvmePct = document.getElementById('poly-nvme-pct');
  const vramBar = document.getElementById('poly-vram-bar');
  const ramBar = document.getElementById('poly-ram-bar');
  const nvmeBar = document.getElementById('poly-nvme-bar');
  const modelName = document.getElementById('poly-model-name');
  const ctxLen = document.getElementById('poly-ctx-len');
  const tipCopy = document.getElementById('poly-tip-copy');
  const dflashToggle = document.getElementById('dflash-toggle') as HTMLInputElement | null;
  const dflashWrap = document.getElementById('dflash-wrap');

  const displayTok = { value: activeTier.baseTok };

  const syncTierUI = () => {
    const targetTok = dflashOn && activeTier.boostTok ? activeTier.boostTok : activeTier.baseTok;
    if (tierLabel) tierLabel.textContent = activeTier.label;
    if (ctxNote) ctxNote.textContent = activeTier.note;
    if (vramPct) vramPct.textContent = `${activeTier.vram}%`;
    if (ramPct) ramPct.textContent = `${activeTier.ram}%`;
    if (nvmePct) nvmePct.textContent = `${activeTier.nvme}%`;
    if (vramBar) vramBar.style.width = `${activeTier.vram}%`;
    if (ramBar) ramBar.style.width = `${activeTier.ram}%`;
    if (nvmeBar) nvmeBar.style.width = `${activeTier.nvme}%`;
    if (modelName) modelName.textContent = activeTier.model;
    if (ctxLen) ctxLen.textContent = activeTier.ctx;
    if (tipCopy) tipCopy.textContent = activeTier.tip;

    if (dflashToggle && dflashWrap) {
      dflashToggle.disabled = !activeTier.supportsDFlash;
      dflashWrap.classList.toggle('is-disabled', !activeTier.supportsDFlash);
      if (!activeTier.supportsDFlash) {
        dflashToggle.checked = false;
        dflashOn = false;
      }
    }

    if (prefersReducedMotion) {
      displayTok.value = targetTok;
      if (tokVal) tokVal.innerHTML = `${targetTok} <small>tok/s</small>`;
    } else {
      gsap.to(displayTok, {
        value: targetTok,
        duration: 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          if (tokVal) {
            const formatted = targetTok % 1 === 0 ? Math.round(displayTok.value).toString() : displayTok.value.toFixed(1);
            tokVal.innerHTML = `${formatted} <small>tok/s</small>`;
          }
        },
      });
    }
  };

  document.querySelectorAll<HTMLButtonElement>('[data-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.tier;
      if (!k || !POLY_TIERS[k]) return;
      activeTier = POLY_TIERS[k];
      if (k === '24gb' && dflashToggle) {
        dflashOn = dflashToggle.checked;
      } else {
        dflashOn = false;
      }
      document.querySelectorAll<HTMLButtonElement>('[data-tier]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('product-tab-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      syncTierUI();
    });
  });

  dflashToggle?.addEventListener('change', () => {
    dflashOn = dflashToggle.checked;
    syncTierUI();
  });

  syncTierUI();

  const drawPolyCanvas = (isStatic = true) => {
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    // Engineering horizontal gridlines
    ctx.strokeStyle = '#eeefe9';
    ctx.lineWidth = 1;
    for (let y = 32; y < h; y += 36) {
      ctx.beginPath();
      ctx.moveTo(16, y);
      ctx.lineTo(w - 16, y);
      ctx.stroke();
    }

    // Left: 18 MoE Expert blocks colored by hot/warm/cold ratio
    const totalBlocks = 18;
    const hotCount = Math.max(2, Math.round((activeTier.vram / 100) * totalBlocks));
    const warmCount = Math.max(1, Math.round((activeTier.ram / 100) * totalBlocks));

    ctx.fillStyle = '#23251d';
    ctx.font = '700 11px "IBM Plex Sans", sans-serif';
    ctx.fillText('MOE EXPERT MATRIX (热 / 温 / 冷 实时调度)', 20, 22);

    for (let i = 0; i < totalBlocks; i++) {
      const col = i % 6;
      const row = Math.floor(i / 6);
      const bx = 20 + col * 44;
      const by = 36 + row * 40;
      const isHot = i < hotCount;
      const isWarm = !isHot && i < hotCount + warmCount;
      const pulse = Math.sin(tick * 0.08 + i * 0.7) > 0.55;

      ctx.fillStyle = isHot ? (pulse ? '#f7a501' : '#fef3c7') : isWarm ? (pulse ? '#2c84e0' : '#dceaf6') : (pulse ? '#2c8c66' : '#d9eddf');
      ctx.strokeStyle = isHot ? '#b17816' : isWarm ? '#2c84e0' : '#2c8c66';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(bx, by, 36, 30, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = pulse && !isHot ? '#ffffff' : '#23251d';
      ctx.font = '700 10px "Source Code Pro", monospace';
      ctx.fillText(`E${String(i + 1).padStart(2, '0')}`, bx + 7, by + 19);
    }

    // Right: BasinKV Sparse Context Curve
    const gx = 310;
    const gy = 36;
    const gw = 270;
    const gh = 114;
    ctx.fillStyle = '#fcfcfa';
    ctx.strokeStyle = '#bfc1b7';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(gx, gy, gw, gh, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#23251d';
    ctx.font = '700 11px "IBM Plex Sans", sans-serif';
    ctx.fillText(`BASINKV 显存占用曲线 (${activeTier.ctx})`, gx + 10, gy + 18);

    // Dense KV (naive) dashed red reference line
    ctx.strokeStyle = '#cd4239';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(gx + 14, gy + gh - 16);
    ctx.lineTo(gx + gw - 16, gy + 30);
    ctx.stroke();
    ctx.setLineDash([]);

    // BasinKV flat purple sparse curve
    ctx.strokeStyle = '#7c44a6';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 30; i++) {
      const px = gx + 14 + (i / 30) * (gw - 30);
      const py = gy + gh - 22 - Math.log(1 + i * 0.25) * 14 - Math.sin(tick * 0.06 + i * 0.3) * 1.8;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.fillStyle = '#cd4239';
    ctx.font = '600 10px "Source Code Pro", monospace';
    ctx.fillText('传统全量 KV (OOM)', gx + 16, gy + 38);
    ctx.fillStyle = '#7c44a6';
    ctx.fillText('BasinKV 稀疏卸载', gx + 148, gy + 100);

    // Bottom Token Throughput Ribbon
    const speedFactor = dflashOn && activeTier.boostTok ? 2.4 : activeTier.baseTok / 80;
    ctx.fillStyle = '#23251d';
    ctx.beginPath();
    ctx.roundRect(20, 174, w - 40, 76, 6);
    ctx.fill();

    ctx.fillStyle = '#eeefe9';
    ctx.font = '600 11px "Source Code Pro", monospace';
    const boostLabel = dflashOn && activeTier.boostTok ? ' · DFLASH2 SPECULATIVE 2.1x' : '';
    ctx.fillText(`PIPELINE BUS · ${activeTier.model}${boostLabel}`, 34, 196);

    // Flowing token bars
    for (let i = 0; i < 16; i++) {
      const xPos = 34 + ((i * 34 + tick * 2.2 * speedFactor) % (w - 86));
      ctx.fillStyle = i % 3 === 0 ? '#f7a501' : i % 3 === 1 ? '#2c84e0' : '#2c8c66';
      ctx.beginPath();
      ctx.roundRect(xPos, 212, 22, 22, 3);
      ctx.fill();
    }

    if (!isStatic) {
      tick += 1;
    }
  };

  mountCanvasLoop(canvas, ({ isStatic }) => drawPolyCanvas(isStatic));
}

/* ============================================================================
   3. MODULE #airlock — PRIVACY AIRLOCK SANDBOX + AIR-GAP 0 B HARD LOCK
   ============================================================================ */
interface AirlockScene {
  rawHtml: string;
  wireHtml: string;
  restoredHtml: string;
  bytes: number;
}

const AIRLOCK_SCENES: Record<string, AirlockScene> = {
  apikey: {
    rawHtml: `<span class="ck">prompt:</span> 用 <span class="cr">sk-prod-9f8a7c2e41b09d</span> 调用结算接口检查对账单`,
    wireHtml: `<span class="ck">wire:</span> 用 <span class="cy">«LX_SECRET_KEY_01»</span> 调用结算接口检查对账单`,
    restoredHtml: `<span class="cs">sse-out:</span> 已为 <span class="cs">sk-prod-9f8a7c2e41b09d</span> 生成对账修复脚本（原词仅在本地恢复）`,
    bytes: 142,
  },
  intranet: {
    rawHtml: `<span class="ck">prompt:</span> 排查核心库 <span class="cr">10.24.8.19:5432</span> 慢查询与锁等待`,
    wireHtml: `<span class="ck">wire:</span> 排查核心库 <span class="cy">«LX_LAN_IP_04»:5432</span> 慢查询与锁等待`,
    restoredHtml: `<span class="cs">sse-out:</span> 建议在 <span class="cs">10.24.8.19:5432</span> 为 orders_idx 建立并发索引`,
    bytes: 128,
  },
  codename: {
    rawHtml: `<span class="ck">prompt:</span> 汇总 <span class="cr">Project Helios-Q4</span> 并购尽调风险清单`,
    wireHtml: `<span class="ck">wire:</span> 汇总 <span class="cy">«LX_CODENAME_09»</span> 并购尽调风险清单`,
    restoredHtml: `<span class="cs">sse-out:</span> <span class="cs">Project Helios-Q4</span> 尽调 4 项核心条款风险已整理完毕`,
    bytes: 136,
  },
};

function initAirlock() {
  let currentScene = 'apikey';
  let airGapLocked = false;

  const rawView = document.getElementById('airlock-raw-view');
  const wireView = document.getElementById('airlock-wire-view');
  const restoredView = document.getElementById('airlock-restored-view');
  const bytesBadge = document.getElementById('airgap-bytes-badge');
  const toggleBtn = document.getElementById('airgap-toggle-btn');
  const btnLabel = document.getElementById('airgap-btn-label');
  const conn1 = document.getElementById('airlock-connector');
  const conn2 = document.getElementById('airlock-connector-2');
  const bridgeLabel = document.getElementById('airlock-bridge-label');
  const sseLabel = document.getElementById('airlock-sse-label');
  const midTitle = document.getElementById('airlock-mid-title');
  const midTag = document.getElementById('airlock-mid-tag');
  const statusBanner = document.getElementById('airlock-status-banner');
  const bannerEmoji = document.getElementById('airlock-banner-emoji');
  const bannerText = document.getElementById('airlock-banner-text');
  const auditCloud = document.getElementById('audit-cloud');

  const renderAirlock = () => {
    const sc = AIRLOCK_SCENES[currentScene];
    if (!sc) return;

    if (rawView) rawView.innerHTML = `<pre><code>${sc.rawHtml}</code></pre>`;

    if (airGapLocked) {
      if (wireView) {
        wireView.innerHTML = `<pre><code><span class="cr">[EGRESS BLOCKED · 0 BYTES]</span>\n四进程纯本地硬锁生效：\n所有云端外呼已断开 → 转由本地 PolyStrata 引擎直接推理。</code></pre>`;
      }
      if (restoredView) {
        restoredView.innerHTML = `<pre><code>${sc.restoredHtml}\n<span class="cy">▸ 全程 127.0.0.1 本地完成，0 B 公网流量</span></code></pre>`;
      }
      if (bytesBadge) bytesBadge.innerHTML = `出站审计数：<strong style="color:#cd4239">0 B (硬锁归零)</strong>`;
      if (btnLabel) btnLabel.textContent = '已锁定 Air-Gap 0 B（点击解除）';
      toggleBtn?.classList.add('is-locked');
      toggleBtn?.setAttribute('aria-pressed', 'true');
      conn1?.classList.add('is-blocked');
      conn2?.classList.add('is-blocked');
      if (bridgeLabel) bridgeLabel.textContent = '公网硬阻断 ✕';
      if (sseLabel) sseLabel.textContent = '本地 127.0.0.1 →';
      if (midTitle) midTitle.textContent = 'STEP 2 · 公网出口（已硬断开）';
      if (midTag) {
        midTag.textContent = '0 B EGRESS';
        midTag.className = 'stage-tag tag-warn';
      }
      if (statusBanner) statusBanner.className = 'banner-tip-red mt-16';
      if (bannerEmoji) bannerEmoji.textContent = '⚠️';
      if (bannerText) {
        bannerText.innerHTML = `<strong>Air-Gap 0 B 四进程纯本地硬锁已启动：</strong>所有云端 API、外部检索与遥测出站连接被内核级硬阻断归零（<strong>0 B</strong>），仅允许本机 PolyStrata 推理与本地 Memory Wiki 访问。`;
      }
      if (auditCloud) {
        auditCloud.textContent = '已硬阻断 · 0 B';
        auditCloud.style.color = '#cd4239';
      }
    } else {
      if (wireView) wireView.innerHTML = `<pre><code>${sc.wireHtml}</code></pre>`;
      if (restoredView) restoredView.innerHTML = `<pre><code>${sc.restoredHtml}</code></pre>`;
      if (bytesBadge) bytesBadge.innerHTML = `出站审计数：<strong>${sc.bytes} B (已脱敏)</strong>`;
      if (btnLabel) btnLabel.textContent = '开启 Air-Gap 0 B 硬锁';
      toggleBtn?.classList.remove('is-locked');
      toggleBtn?.setAttribute('aria-pressed', 'false');
      conn1?.classList.remove('is-blocked');
      conn2?.classList.remove('is-blocked');
      if (bridgeLabel) bridgeLabel.textContent = 'RAM 双向脱敏 →';
      if (sseLabel) sseLabel.textContent = 'SSE 毫秒还原 →';
      if (midTitle) midTitle.textContent = 'STEP 2 · 离开本机载荷（占位符替换）';
      if (midTag) {
        midTag.textContent = '0 原词泄露';
        midTag.className = 'stage-tag tag-ok';
      }
      if (statusBanner) statusBanner.className = 'banner-tip-green mt-16';
      if (bannerEmoji) bannerEmoji.textContent = '✅';
      if (bannerText) {
        bannerText.innerHTML = `<strong>易失 RAM 双向脱敏已激活：</strong>敏感词映射表仅存于进程易失内存，永不落盘。配合 <code>Fill-Not-Reveal</code> 凭据金库与 <code>Browser Open Kitchen</code> 实时旁观 + 一键 <code>Take Over</code>，人机边界完全透明。`;
      }
      if (auditCloud) {
        auditCloud.textContent = `脱敏通道 · ${sc.bytes} B`;
        auditCloud.style.color = '';
      }
    }
  };

  document.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.scene;
      if (!next) return;
      currentScene = next;
      document.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach((b) => {
        b.classList.toggle('pill-tab-active', b === btn);
      });
      renderAirlock();
    });
  });

  toggleBtn?.addEventListener('click', () => {
    airGapLocked = !airGapLocked;
    renderAirlock();
  });

  renderAirlock();
}

/* ============================================================================
   4. PILLAR 4 — 24 GB RAM SAFE DECOMPRESS INTERACTION
   ============================================================================ */
function initRamDecompress() {
  const btn = document.getElementById('ram-decompress-btn') as HTMLButtonElement | null;
  if (!btn) return;
  let decompressed = false;

  const v3 = document.getElementById('ram-v3');
  const v4 = document.getElementById('ram-v4');
  const b3 = document.getElementById('ram-b3');
  const b4 = document.getElementById('ram-b4');
  const note = document.getElementById('ram-status-note');

  btn.addEventListener('click', () => {
    decompressed = !decompressed;
    if (decompressed) {
      if (v3) v3.textContent = '1.9 GB';
      if (v4) v4.textContent = '0.7 GB';
      if (b3) b3.style.width = '8%';
      if (b4) b4.style.width = '3%';
      if (note) note.textContent = '已安全释放 5.8 GB 冷页与渲染缓存（当前 15.9 / 24.0 GB），4 个活跃 Agent 全程零中断。';
      btn.textContent = '恢复高负载预览';
    } else {
      if (v3) v3.textContent = '5.8 GB';
      if (v4) v4.textContent = '2.6 GB';
      if (b3) b3.style.width = '24%';
      if (b4) b4.style.width = '11%';
      if (note) note.textContent = '当前总占用 21.7 / 24.0 GB（健康）。点击“一键安全减压”可回收 L3/L4 缓存防 OOM，绝不中断活跃 Agent。';
      btn.textContent = '一键安全减压';
    }
  });
}

/* ============================================================================
   5. MODULE #benchmarks — 6-TIER HARDWARE BENCHMARK FILTER
   ============================================================================ */
interface HwRow {
  vendor: 'mac' | 'nvidia';
  tier: string;
  model: string;
  tok: number;
  simplex: number;
  equiv: string;
}

const HW_DATA: HwRow[] = [
  { vendor: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tok: 41, simplex: 31.5, equiv: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: 29.9, simplex: 53.4, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tok: 30, simplex: 54.2, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 50, simplex: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 68, simplex: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: 128.5, simplex: 58.8, equiv: '≈ Claude Opus 4.6' },
];

function initBenchmarks() {
  const container = document.getElementById('hw-bench-rows');
  const countEl = document.getElementById('bench-summary-count');
  if (!container) return;

  const renderRows = (filter: 'all' | 'mac' | 'nvidia') => {
    const items = filter === 'all' ? HW_DATA : HW_DATA.filter((d) => d.vendor === filter);
    const maxTok = 128.5;

    const headHtml = `
      <div class="hw-row hw-head">
        <span>硬件档位</span>
        <span>实测模型与量化</span>
        <span>吞吐速度</span>
        <span>SimplexAI</span>
        <span>能力对标</span>
      </div>`;

    const bodyHtml = items
      .map((item) => {
        const pct = Math.min(100, Math.round((item.tok / maxTok) * 100));
        return `
          <div class="hw-row hw-data-row">
            <span class="hw-name">${item.tier}</span>
            <span><code class="inline-code">${item.model}</code></span>
            <div class="hw-tok-cell">
              <span class="hw-tok-val">${item.tok} tok/s</span>
              <div class="tier-track"><div class="tier-fill ${item.tok >= 100 ? 'fill-amber' : 'fill-blue'}" style="width:${pct}%"></div></div>
            </div>
            <span class="hw-score">${item.simplex}</span>
            <span class="hw-equiv">${item.equiv}</span>
          </div>`;
      })
      .join('');

    container.innerHTML = headHtml + bodyHtml;

    if (countEl) {
      const top = items.reduce((a, b) => (b.tok > a.tok ? b : a), items[0]);
      countEl.textContent = `已显示 ${items.length} 档 · 最高 ${top.tok} tok/s (${top.equiv})`;
    }

    if (!prefersReducedMotion) {
      gsap.fromTo(
        container.querySelectorAll('.hw-data-row'),
        { y: 6, opacity: 0.35 },
        { y: 0, opacity: 1, duration: 0.28, stagger: 0.04, ease: 'power2.out' }
      );
    }
  };

  document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.hwFilter as 'all' | 'mac' | 'nvidia';
      if (!f) return;
      document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]').forEach((b) => {
        b.classList.toggle('pill-tab-active', b === btn);
      });
      renderRows(f);
    });
  });

  renderRows('all');
}

/* ============================================================================
   6. MODULE #install — PLATFORM INSTALLER + DRY_RUN ED25519 + SHA-256 LOCK
   ============================================================================ */
const PLATFORM_COMMANDS: Record<string, { pkg: string; cmd: string; extra: string }> = {
  macos: {
    pkg: 'macOS Apple Silicon (.dmg) · 免 sudo',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    extra: '支持原生 Apple Silicon .dmg 与一行脚本；自动校验 SHA-256 并保留 ~/.lingerx 本地记忆库。',
  },
  windows: {
    pkg: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    extra: '内置 PowerShell & Git Bash 工具链，开箱即用无需安装 WSL；支持 portable.zip 绿色解压。',
  },
  linux: {
    pkg: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    extra: '同时提供无 root 依赖 .tar.gz 与生产级 Docker Compose 模板，支持 CUDA / Vulkan 加速。',
  },
  mobile: {
    pkg: 'Android (.apk) + iOS TestFlight · 局域网端到端加密配对',
    cmd: 'lingerx pair --mobile --verify-ed25519',
    extra: '通过 Ed25519 扫码与本机 LingerX 桌面内核建立端到端加密通道，随时随地审批 SHA-256 外发卡。',
  },
};

const ORIGINAL_PAYLOAD = `{
  "agent": "claude-code-worker-02",
  "action": "publish_release_notes",
  "recipient": "team@company.internal",
  "secrets_redacted": true,
  "amount_cloud_usd": 0.00
}`;

const TAMPERED_PAYLOAD = `{
  "agent": "claude-code-worker-02",
  "action": "publish_release_notes",
  "recipient": "team@company.externa1",
  "secrets_redacted": true,
  "amount_cloud_usd": 0.00
}`;

const HASH_ORIGINAL = '8b4e9c7a1f302d5e6c8a4b9012f7e5d3a4b6c8e90123456789abcdef412c9e07';
const HASH_TAMPERED = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

function initInstallAndApproval() {
  let currentPlatform = 'macos';

  const pkgNote = document.getElementById('install-pkg-note');
  const cmdText = document.getElementById('install-cmd-text');
  const extraNote = document.getElementById('install-extra-note');
  const copyBtn = document.getElementById('copy-install-btn');

  document.querySelectorAll<HTMLButtonElement>('[data-platform]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.platform;
      if (!p || !PLATFORM_COMMANDS[p]) return;
      currentPlatform = p;
      document.querySelectorAll<HTMLButtonElement>('[data-platform]').forEach((b) => {
        b.classList.toggle('product-tab-active', b === btn);
      });
      const info = PLATFORM_COMMANDS[p];
      if (pkgNote) pkgNote.textContent = info.pkg;
      if (cmdText) cmdText.textContent = info.cmd;
      if (extraNote) extraNote.textContent = info.extra;
    });
  });

  copyBtn?.addEventListener('click', () => {
    const cmd = PLATFORM_COMMANDS[currentPlatform]?.cmd || '';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(cmd).catch(() => {});
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1500);
  });

  // LINGERX_DRY_RUN=1 Ed25519 Fail-Closed Simulator
  const dryRunBtn = document.getElementById('run-dryrun-btn') as HTMLButtonElement | null;
  const dryRunOut = document.getElementById('dryrun-output');
  let dryRunTimer: number[] = [];

  dryRunBtn?.addEventListener('click', () => {
    dryRunTimer.forEach((id) => window.clearTimeout(id));
    dryRunTimer = [];
    if (!dryRunOut) return;

    const steps = [
      `<span class="ck">$</span> LINGERX_DRY_RUN=1 ${PLATFORM_COMMANDS[currentPlatform].cmd}`,
      `<span class="cy">→</span> Connecting Cloudflare Worker Edge (Fail-Closed mode)...`,
      `<span class="cp">🔑</span> Verifying Ed25519 pubkey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c`,
      `<span class="cs">✓</span> Signature VALID · SHA-256 release manifest verified`,
      `<span class="cs">✓</span> Existing ~/.lingerx preserved · 0 files modified (DRY_RUN PASS)`,
    ];

    dryRunOut.innerHTML = steps[0];
    steps.slice(1).forEach((line, idx) => {
      const id = window.setTimeout(() => {
        dryRunOut.innerHTML += `\n${line}`;
      }, prefersReducedMotion ? 10 : (idx + 1) * 260);
      dryRunTimer.push(id);
    });
  });

  // SHA-256 Payload Hash-Lock Approval Card
  const payloadEl = document.getElementById('approval-payload-code');
  const lockedHashEl = document.getElementById('hash-locked-val');
  const liveHashEl = document.getElementById('hash-live-val');
  const statePill = document.getElementById('approval-state-pill');
  const feedbackBox = document.getElementById('approval-feedback');
  const feedbackEmoji = document.getElementById('approval-feedback-emoji');
  const feedbackText = document.getElementById('approval-feedback-text');
  const approveBtn = document.getElementById('btn-approve-payload');
  const tamperBtn = document.getElementById('btn-tamper-payload');
  const resetBtn = document.getElementById('btn-reset-payload');

  let isTampered = false;

  const setPendingState = () => {
    isTampered = false;
    if (payloadEl) payloadEl.textContent = ORIGINAL_PAYLOAD;
    if (lockedHashEl) lockedHashEl.textContent = HASH_ORIGINAL;
    if (liveHashEl) {
      liveHashEl.textContent = HASH_ORIGINAL;
      liveHashEl.classList.remove('is-mismatch');
    }
    if (statePill) {
      statePill.textContent = '待人工审批';
      statePill.className = 'approval-pill is-pending';
    }
    if (feedbackBox) feedbackBox.className = 'banner-tip-blue mt-12';
    if (feedbackEmoji) feedbackEmoji.textContent = '💡';
    if (feedbackText) {
      feedbackText.innerHTML = '<strong>哈希一致：</strong>点击“批准并锁定哈希放行”模拟正常签发，或点击“模拟 1 字节篡改”触发即时熔断。';
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (isTampered) {
      if (statePill) {
        statePill.textContent = '已熔断拒发';
        statePill.className = 'approval-pill is-tripped';
      }
      if (feedbackBox) feedbackBox.className = 'banner-tip-red mt-12';
      if (feedbackEmoji) feedbackEmoji.textContent = '⚠️';
      if (feedbackText) {
        feedbackText.innerHTML = '<strong>拒绝放行（HASH MISMATCH）：</strong>载荷已被篡改 1 字节，SHA-256 哈希锁强制拦截外发。请先点击“重置”恢复可信载荷。';
      }
      return;
    }
    if (statePill) {
      statePill.textContent = '已批准 · 哈希锁放行';
      statePill.className = 'approval-pill is-approved';
    }
    if (feedbackBox) feedbackBox.className = 'banner-tip-green mt-12';
    if (feedbackEmoji) feedbackEmoji.textContent = '✅';
    if (feedbackText) {
      feedbackText.innerHTML = '<strong>SHA-256 校验通过并放行：</strong>传输载荷与人工审批快照完全一致（0 字节漂移），外发审计日志已写入本机。';
    }
  });

  tamperBtn?.addEventListener('click', () => {
    isTampered = true;
    if (payloadEl) {
      payloadEl.innerHTML = TAMPERED_PAYLOAD.replace(
        'team@company.externa1',
        '<span class="cr">team@company.externa1</span>'
      );
    }
    if (liveHashEl) {
      liveHashEl.textContent = HASH_TAMPERED;
      liveHashEl.classList.add('is-mismatch');
    }
    if (statePill) {
      statePill.textContent = '1-BYTE 篡改熔断';
      statePill.className = 'approval-pill is-tripped';
    }
    if (feedbackBox) feedbackBox.className = 'banner-tip-red mt-12';
    if (feedbackEmoji) feedbackEmoji.textContent = '⚠️';
    if (feedbackText) {
      feedbackText.innerHTML = '<strong>TOCTOU 熔断触发：</strong>检测到收件域 <code>internal → externa1</code> 仅 1 字节漂移，SHA-256 摘要彻底改变，LingerX 气闸立即切断发送！';
    }
  });

  resetBtn?.addEventListener('click', setPendingState);
  setPendingState();
}

/* ============================================================================
   7. DOC SIDEBAR NAVIGATION, LIVE SEARCH & MOBILE ACCORDION
   ============================================================================ */
function initNavigationAndScroll() {
  // Mobile nav drawer
  const navToggle = document.getElementById('mobile-nav-toggle');
  const navDrawer = document.getElementById('mobile-nav-drawer');
  navToggle?.addEventListener('click', () => {
    if (!navDrawer) return;
    const isHidden = navDrawer.hasAttribute('hidden');
    if (isHidden) {
      navDrawer.removeAttribute('hidden');
      navToggle.setAttribute('aria-expanded', 'true');
    } else {
      navDrawer.setAttribute('hidden', '');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });

  navDrawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navDrawer.setAttribute('hidden', '');
      navToggle?.setAttribute('aria-expanded', 'false');
    });
  });

  // Tablet/mobile sidebar accordion
  const accBtn = document.getElementById('sidebar-accordion-btn');
  const sideBody = document.getElementById('sidebar-body');
  accBtn?.addEventListener('click', () => {
    if (!sideBody) return;
    const open = sideBody.classList.toggle('is-open');
    accBtn.setAttribute('aria-expanded', String(open));
  });

  // Live sidebar filter
  const searchInput = document.getElementById('doc-search-input') as HTMLInputElement | null;
  searchInput?.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    document.querySelectorAll<HTMLElement>('.chapter-section').forEach((sec) => {
      const hay = `${sec.dataset.search || ''} ${sec.textContent || ''}`.toLowerCase();
      sec.classList.toggle('is-search-dimmed', q.length > 0 && !hay.includes(q));
    });
  });

  // ScrollSpy + GSAP subtle card entrance (never locks section opacity to 0)
  const sidebarItems = Array.from(document.querySelectorAll<HTMLAnchorElement>('.sidebar-item'));
  const sections = Array.from(document.querySelectorAll<HTMLElement>('.chapter-section'));

  sections.forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 35%',
      end: 'bottom 35%',
      onEnter: () => setActiveSidebar(sec.id),
      onEnterBack: () => setActiveSidebar(sec.id),
    });

    if (!prefersReducedMotion) {
      const innerCards = sec.querySelectorAll('.doc-card, .product-card, .hedgehog-mascot-card');
      gsap.from(innerCards, {
        y: 16,
        duration: 0.45,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: sec,
          start: 'top 88%',
          once: true,
        },
      });
    }
  });

  function setActiveSidebar(id: string) {
    sidebarItems.forEach((item) => {
      item.classList.toggle('is-active', item.dataset.target === id);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroCanvas();
  initPolyStrata();
  initAirlock();
  initRamDecompress();
  initBenchmarks();
  initInstallAndApproval();
  initNavigationAndScroll();
});

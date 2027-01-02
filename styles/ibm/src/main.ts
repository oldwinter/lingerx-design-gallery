import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================================
   1. HERO 60FPS CANVAS — IBM CARBON ORTHOGONAL ARCHITECTURE MATRIX
   ============================================================================ */
type HeroView = 'fabric' | 'airlock' | 'wiki';

function initHeroMatrix() {
  const canvas = document.getElementById('ibm-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let view: HeroView = 'fabric';
  let frame = 0;
  let heroLoop: ReturnType<typeof mountCanvasLoop> | null = null;

  const statusEl = document.getElementById('ibm-hero-status');
  const statusMap: Record<HeroView, string> = {
    fabric: 'ACTIVE: Qwen3.8-Flash-Next (125B) · RTX 3060 12 GB + 64 GB RAM · 45.5 tok/s · ¥0.00',
    airlock: 'AIRLOCK: RAM Volatile Masking ON · 0 raw secrets leave host · Air-Gap 0 B ready',
    wiki: 'MEMORY WIKI: ~/.lingerx/wiki/ · LoCoMo 95.0% · 4 Agents synced · Plain Markdown',
  };

  document.querySelectorAll<HTMLButtonElement>('[data-hero-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.heroView as HeroView;
      if (!next) return;
      view = next;
      document.querySelectorAll<HTMLButtonElement>('[data-hero-view]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      if (statusEl) statusEl.textContent = statusMap[view];
      heroLoop?.redraw();
    });
  });

  const drawCarbonGrid = (w: number, h: number) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    // 16-column Carbon hairline grid
    ctx.strokeStyle = '#f4f4f4';
    ctx.lineWidth = 1;
    const stepX = w / 16;
    for (let i = 1; i < 16; i++) {
      ctx.beginPath();
      ctx.moveTo(i * stepX, 0);
      ctx.lineTo(i * stepX, h);
      ctx.stroke();
    }
    for (let y = 30; y < h; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  };

  const drawSquareNode = (
    x: number,
    y: number,
    w: number,
    h: number,
    fill: string,
    border: string,
    accent: string,
    title: string,
    sub: string
  ) => {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.fillStyle = accent;
    ctx.fillRect(x, y, 4, h);

    ctx.fillStyle = fill === '#161616' ? '#ffffff' : '#161616';
    ctx.font = '600 12px "IBM Plex Sans", sans-serif';
    ctx.fillText(title, x + 12, y + 22);
    ctx.fillStyle = fill === '#161616' ? '#c6c6c6' : '#525252';
    ctx.font = '400 11px "IBM Plex Mono", monospace';
    ctx.fillText(sub, x + 12, y + 40);
  };

  heroLoop = mountCanvasLoop(canvas, ({ isStatic }) => {
    const w = canvas.width;
    const h = canvas.height;
    drawCarbonGrid(w, h);

    if (view === 'fabric') {
      // Top header bar
      ctx.fillStyle = '#161616';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText('POLYSTRATA ORTHOGONAL ROUTING FABRIC · 16-COL CARBON SPEC', 20, 22);

      // Left hardware strata
      drawSquareNode(24, 48, 172, 56, '#f4f4f4', '#e0e0e0', '#0f62fe', 'Tier 1 · GPU VRAM', 'Hot Experts · 12–24 GB');
      drawSquareNode(24, 134, 172, 56, '#f4f4f4', '#e0e0e0', '#161616', 'Tier 2 · System RAM', 'Warm Experts · 32–64 GB');
      drawSquareNode(24, 220, 172, 56, '#f4f4f4', '#e0e0e0', '#8c8c8c', 'Tier 3 · NVMe Cold', 'Zero-stall streaming');

      // Right runtime output
      drawSquareNode(388, 66, 188, 72, '#161616', '#161616', '#0f62fe', 'Qwen3.8-Flash-Next', '125B · 45.5–399 tok/s');
      drawSquareNode(388, 168, 188, 72, '#f4f4f4', '#e0e0e0', '#24a148', 'BasinKV Sparse KV', '128K–256K · ¥0.00');

      // Orthogonal IBM Blue bus lines + square signal packets
      const routes = [
        { y1: 76, y2: 102, midX: 280, color: '#0f62fe', spd: 1.7 },
        { y1: 162, y2: 118, midX: 306, color: '#161616', spd: 1.2 },
        { y1: 248, y2: 204, midX: 332, color: '#24a148', spd: 0.9 },
      ];

      routes.forEach((r, idx) => {
        ctx.strokeStyle = '#c6c6c6';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(196, r.y1);
        ctx.lineTo(r.midX, r.y1);
        ctx.lineTo(r.midX, r.y2);
        ctx.lineTo(388, r.y2);
        ctx.stroke();

        // Moving square packet along orthogonal path
        const seg1 = Math.abs(r.midX - 196);
        const seg2 = Math.abs(r.y2 - r.y1);
        const seg3 = Math.abs(388 - r.midX);
        const total = seg1 + seg2 + seg3;
        const pos = ((frame * 2.2 * r.spd + idx * 95) % total);
        let px = 196;
        let py = r.y1;
        if (pos < seg1) {
          px = 196 + pos;
        } else if (pos < seg1 + seg2) {
          px = r.midX;
          py = r.y1 + (r.y2 > r.y1 ? pos - seg1 : -(pos - seg1));
        } else {
          px = r.midX + (pos - seg1 - seg2);
          py = r.y2;
        }
        ctx.fillStyle = r.color;
        ctx.fillRect(px - 4, py - 4, 8, 8);
      });

      // Bottom Carbon telemetry bar chart
      ctx.fillStyle = '#f4f4f4';
      ctx.fillRect(24, 300, w - 48, 42);
      ctx.strokeStyle = '#e0e0e0';
      ctx.strokeRect(24.5, 300.5, w - 49, 41);
      ctx.fillStyle = '#161616';
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.fillText('LIVE TOKEN DISPATCH', 36, 325);
      for (let i = 0; i < 24; i++) {
        const bh = 8 + Math.round(Math.abs(Math.sin(frame * 0.06 + i * 0.4)) * 22);
        ctx.fillStyle = i % 5 === 0 ? '#0f62fe' : '#161616';
        ctx.fillRect(190 + i * 16, 336 - bh, 10, bh);
      }
    } else if (view === 'airlock') {
      ctx.fillStyle = '#161616';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText('PRIVACY AIRLOCK · VOLATILE RAM BOUNDARY & AIR-GAP 0 B', 20, 22);

      drawSquareNode(24, 72, 168, 210, '#f4f4f4', '#e0e0e0', '#24a148', '本机易失 RAM 隔离区', 'Secrets never hit disk');
      ctx.fillStyle = '#161616';
      ctx.font = '400 11px "IBM Plex Mono", monospace';
      ctx.fillText('• API Key -> Masked', 38, 150);
      ctx.fillText('• 10.24.8.19 -> Masked', 38, 178);
      ctx.fillText('• Vault -> Fill-Not-Reveal', 38, 206);
      ctx.fillText('• SHA-256 -> Hash Lock', 38, 234);

      // Center vertical Airlock gate
      const scanY = 68 + ((frame * 2.5) % 216);
      ctx.fillStyle = '#edf5ff';
      ctx.fillRect(248, 68, 104, 218);
      ctx.strokeStyle = '#0f62fe';
      ctx.lineWidth = 2;
      ctx.strokeRect(248, 68, 104, 218);
      ctx.fillStyle = '#0f62fe';
      ctx.fillRect(248, scanY, 104, 3);
      ctx.fillStyle = '#161616';
      ctx.font = '600 12px "IBM Plex Mono", monospace';
      ctx.fillText('AIRLOCK', 274, 170);
      ctx.fillStyle = '#0f62fe';
      ctx.fillText('0 RAW LEAK', 264, 192);

      drawSquareNode(408, 72, 168, 92, '#f4f4f4', '#e0e0e0', '#0f62fe', '脱敏云端通道', 'Placeholders + SSE');
      drawSquareNode(408, 190, 168, 92, '#161616', '#161616', '#da1e28', 'Air-Gap 0 B 硬锁', 'Egress = 0 Bytes');
    } else {
      ctx.fillStyle = '#161616';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText('MEMORY WIKI · 95.0% LOCOMO SHARED MARKDOWN GRAPH', 20, 22);

      const cx = 300;
      const cy = 180;
      const peers = [
        { name: 'Claude Code', x: 30, y: 66 },
        { name: 'Codex', x: 430, y: 66 },
        { name: 'Pi Agent', x: 30, y: 246 },
        { name: 'Antigravity', x: 430, y: 246 },
      ];

      peers.forEach((p, idx) => {
        const px = p.x < cx ? p.x + 140 : p.x;
        const py = p.y + 28;
        ctx.strokeStyle = '#0f62fe';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(px, cy);
        ctx.lineTo(px, py);
        ctx.stroke();

        const u = ((frame * 0.014 + idx * 0.25) % 1);
        const mx = cx + (px - cx) * Math.min(1, u * 1.6);
        const my = u > 0.625 ? cy + (py - cy) * ((u - 0.625) / 0.375) : cy;
        ctx.fillStyle = '#0f62fe';
        ctx.fillRect(mx - 4, my - 4, 8, 8);

        drawSquareNode(p.x, p.y, 140, 56, '#f4f4f4', '#e0e0e0', '#0f62fe', p.name, '~/.lingerx/wiki');
      });

      drawSquareNode(cx - 86, cy - 34, 172, 68, '#161616', '#161616', '#0f62fe', 'Memory Wiki', 'LoCoMo 95.0% · MD');
    }

    if (!isStatic) {
      frame += 1;
    }
  });
}

/* ============================================================================
   2. MODULE #polystrata — POLYSTRATA MOE + BASINKV INTERACTIVE DEMO
   ============================================================================ */
interface IbmPolyTier {
  title: string;
  model: string;
  ctx: string;
  baseTok: number;
  boostTok?: number;
  vram: number;
  ram: number;
  nvme: number;
  desc: string;
  supportsDFlash: boolean;
}

const IBM_POLY_TIERS: Record<string, IbmPolyTier> = {
  '8gb': {
    title: '消费级 8 GB 显存 · Qwen4-35B-A3B @ 128K',
    model: 'Qwen4-35B-A3B',
    ctx: '128K BasinKV',
    baseTok: 88,
    vram: 52,
    ram: 38,
    nvme: 10,
    desc: '消费级 8 GB 显存运行 Qwen4-35B-A3B 实测 82–94 tok/s @ 128K，稀疏卸载避免 OOM。',
    supportsDFlash: false,
  },
  '12gb': {
    title: 'RTX 3060 12 GB + 64 GB RAM · Qwen3.8-Flash-Next (125B)',
    model: 'Qwen3.8-Flash-Next',
    ctx: '128K BasinKV',
    baseTok: 45.5,
    vram: 42,
    ram: 46,
    nvme: 12,
    desc: 'Qwen3.8-Flash-Next 125B 在 RTX 3060 12 GB + 64 GB RAM 协同下实测 45.5 tok/s。',
    supportsDFlash: false,
  },
  '24gb': {
    title: 'RTX 4090 D 24 GB · BasinKV 256K (+ DFlash2 峰值 399 tok/s)',
    model: 'Qwen3.8-Flash-Next',
    ctx: '256K BasinKV',
    baseTok: 191,
    boostTok: 399,
    vram: 78,
    ram: 18,
    nvme: 4,
    desc: 'RTX 4090 D 24 GB 常规达 131–191 tok/s @ 256K；启用 DFlash2 投机解码峰值飙至 399 tok/s。',
    supportsDFlash: true,
  },
  m5: {
    title: 'Apple M5 Ultra 统一内存 · 105 tok/s @ 256K',
    model: 'Qwen3.8-Flash-Next',
    ctx: '256K Unified BasinKV',
    baseTok: 105,
    vram: 84,
    ram: 14,
    nvme: 2,
    desc: 'Apple M5 Ultra 统一高带宽内存下，256K 超长上下文全程稳定输出 105 tok/s。',
    supportsDFlash: false,
  },
};

function initPolyStrata() {
  const canvas = document.getElementById('ibm-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let tier = IBM_POLY_TIERS['12gb'];
  let dflash = false;
  let tick = 0;
  let polyLoop: ReturnType<typeof mountCanvasLoop> | null = null;
  const counter = { val: tier.baseTok };

  const titleEl = document.getElementById('ibm-poly-title');
  const tokEl = document.getElementById('ibm-poly-tok');
  const descEl = document.getElementById('ibm-poly-desc');
  const modelEl = document.getElementById('ibm-poly-model');
  const ctxEl = document.getElementById('ibm-poly-ctx');
  const vramVal = document.getElementById('ibm-vram-val');
  const ramVal = document.getElementById('ibm-ram-val');
  const nvmeVal = document.getElementById('ibm-nvme-val');
  const vramBar = document.getElementById('ibm-vram-bar');
  const ramBar = document.getElementById('ibm-ram-bar');
  const nvmeBar = document.getElementById('ibm-nvme-bar');
  const dflashToggle = document.getElementById('ibm-dflash-toggle') as HTMLInputElement | null;
  const dflashLabel = document.getElementById('ibm-dflash-label');

  const updateUI = () => {
    const target = dflash && tier.boostTok ? tier.boostTok : tier.baseTok;
    if (titleEl) titleEl.textContent = tier.title;
    if (descEl) descEl.textContent = tier.desc;
    if (modelEl) modelEl.textContent = tier.model;
    if (ctxEl) ctxEl.textContent = tier.ctx;
    if (vramVal) vramVal.textContent = `${tier.vram}%`;
    if (ramVal) ramVal.textContent = `${tier.ram}%`;
    if (nvmeVal) nvmeVal.textContent = `${tier.nvme}%`;
    if (vramBar) vramBar.style.width = `${tier.vram}%`;
    if (ramBar) ramBar.style.width = `${tier.ram}%`;
    if (nvmeBar) nvmeBar.style.width = `${tier.nvme}%`;

    if (dflashToggle && dflashLabel) {
      dflashToggle.disabled = !tier.supportsDFlash;
      dflashLabel.classList.toggle('is-disabled', !tier.supportsDFlash);
      if (!tier.supportsDFlash) {
        dflashToggle.checked = false;
        dflash = false;
      }
    }

    if (prefersReducedMotion) {
      counter.val = target;
      if (tokEl) tokEl.innerHTML = `${target} <span>tok/s</span>`;
    } else {
      gsap.to(counter, {
        val: target,
        duration: 0.5,
        ease: 'power2.out',
        onUpdate: () => {
          if (tokEl) {
            const out = target % 1 === 0 ? Math.round(counter.val).toString() : counter.val.toFixed(1);
            tokEl.innerHTML = `${out} <span>tok/s</span>`;
          }
        },
      });
    }
    polyLoop?.redraw();
  };

  document.querySelectorAll<HTMLButtonElement>('[data-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.tier;
      if (!k || !IBM_POLY_TIERS[k]) return;
      tier = IBM_POLY_TIERS[k];
      dflash = k === '24gb' && Boolean(dflashToggle?.checked);
      document.querySelectorAll<HTMLButtonElement>('[data-tier]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('product-tab-selected', active);
        b.setAttribute('aria-selected', String(active));
      });
      updateUI();
    });
  });

  dflashToggle?.addEventListener('change', () => {
    dflash = dflashToggle.checked;
    updateUI();
  });

  updateUI();

  polyLoop = mountCanvasLoop(canvas, ({ isStatic }) => {
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    // Carbon hairline rows
    ctx.strokeStyle = '#f4f4f4';
    ctx.lineWidth = 1;
    for (let y = 36; y < h; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Left: 24 Square Expert Cells (Carbon Grid)
    const cells = 24;
    const hot = Math.max(3, Math.round((tier.vram / 100) * cells));
    const warm = Math.max(2, Math.round((tier.ram / 100) * cells));

    ctx.fillStyle = '#161616';
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.fillText('EXPERT ALLOCATION MATRIX (24 ACTIVE SLOTS)', 20, 24);

    for (let i = 0; i < cells; i++) {
      const col = i % 6;
      const row = Math.floor(i / 6);
      const x = 20 + col * 50;
      const y = 38 + row * 40;
      const isHot = i < hot;
      const isWarm = !isHot && i < hot + warm;
      const activePulse = Math.sin(tick * 0.08 + i * 0.6) > 0.65;

      ctx.fillStyle = isHot
        ? activePulse ? '#0043ce' : '#0f62fe'
        : isWarm
          ? activePulse ? '#393939' : '#161616'
          : activePulse ? '#6f6f6f' : '#c6c6c6';
      ctx.fillRect(x, y, 42, 32);

      ctx.fillStyle = isHot || isWarm ? '#ffffff' : '#161616';
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillText(`X${String(i + 1).padStart(2, '0')}`, x + 10, y + 20);
    }

    // Right: BasinKV Step Comparison Graph
    const gx = 342;
    const gy = 38;
    const gw = 318;
    const gh = 152;
    ctx.fillStyle = '#f4f4f4';
    ctx.fillRect(gx, gy, gw, gh);
    ctx.strokeStyle = '#e0e0e0';
    ctx.strokeRect(gx + 0.5, gy + 0.5, gw - 1, gh - 1);

    ctx.fillStyle = '#161616';
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.fillText(`BASINKV SPARSE PROFILE · ${tier.ctx}`, gx + 12, gy + 20);

    // Dense baseline (red dashed)
    ctx.strokeStyle = '#da1e28';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(gx + 16, gy + gh - 20);
    ctx.lineTo(gx + gw - 18, gy + 36);
    ctx.stroke();
    ctx.setLineDash([]);

    // BasinKV green stepped curve
    ctx.strokeStyle = '#24a148';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 28; i++) {
      const px = gx + 16 + (i / 28) * (gw - 34);
      const py = gy + gh - 24 - Math.log(1 + i * 0.22) * 18 - Math.sin(tick * 0.05 + i * 0.3) * 1.5;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.fillStyle = '#da1e28';
    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.fillText('Dense KV (OOM)', gx + 20, gy + 46);
    ctx.fillStyle = '#24a148';
    ctx.fillText('BasinKV Sparse', gx + 196, gy + 132);

    // Bottom Throughput Telemetry Stream
    const spd = dflash && tier.boostTok ? 2.6 : tier.baseTok / 75;
    ctx.fillStyle = '#f4f4f4';
    ctx.fillRect(20, 212, w - 40, 68);
    ctx.strokeStyle = '#e0e0e0';
    ctx.strokeRect(20.5, 212.5, w - 41, 67);

    ctx.fillStyle = '#161616';
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    const boostStr = dflash && tier.boostTok ? ' · DFLASH2 399 TOK/S PEAK' : '';
    ctx.fillText(`TOKEN STREAM BUS · ${tier.model}${boostStr}`, 34, 232);

    for (let i = 0; i < 18; i++) {
      const px = 34 + ((i * 34 + tick * 2.1 * spd) % (w - 88));
      ctx.fillStyle = i % 3 === 0 ? '#0f62fe' : i % 3 === 1 ? '#161616' : '#24a148';
      ctx.fillRect(px, 246, 20, 20);
    }

    if (!isStatic) {
      tick += 1;
    }
  });
}

/* ============================================================================
   3. RAM ATTRIBUTION SAFE DECOMPRESS
   ============================================================================ */
function initRamDecompress() {
  const btn = document.getElementById('ibm-ram-btn');
  const btnText = document.getElementById('ibm-ram-btn-text');
  const t3 = document.getElementById('ibm-ram-t3');
  const t4 = document.getElementById('ibm-ram-t4');
  const b3 = document.getElementById('ibm-ram-b3');
  const b4 = document.getElementById('ibm-ram-b4');
  const note = document.getElementById('ibm-ram-note');
  if (!btn) return;

  let relieved = false;
  btn.addEventListener('click', () => {
    relieved = !relieved;
    if (relieved) {
      if (t3) t3.textContent = '1.9 GB';
      if (t4) t4.textContent = '0.7 GB';
      if (b3) b3.style.width = '8%';
      if (b4) b4.style.width = '3%';
      if (note) note.textContent = '安全减压完成：已释放 5.8 GB 缓存页（当前 15.9 / 24.0 GB），Claude Code / Codex / Pi / Antigravity 全程不断联。';
      if (btnText) btnText.textContent = '恢复高负载状态';
    } else {
      if (t3) t3.textContent = '5.8 GB';
      if (t4) t4.textContent = '2.6 GB';
      if (b3) b3.style.width = '24%';
      if (b4) b4.style.width = '11%';
      if (note) note.textContent = '总计已分配 21.7 GB / 24.0 GB。点击右侧“一键安全减压”可回收 Tier 3/4 非关键缓存，4 个活跃 Agent 零断联。';
      if (btnText) btnText.textContent = '一键安全减压（不杀活跃 Agent）';
    }
  });
}

/* ============================================================================
   4. MODULE #airlock — PRIVACY AIRLOCK SANDBOX + AIR-GAP 0 B HARD LOCK
   ============================================================================ */
const IBM_AIRLOCK_SCENES: Record<string, { raw: string; wire: string; out: string; bytes: number }> = {
  apikey: {
    raw: `POST /agent/task\n使用 <span class="hl-red">sk-prod-9f8a7c2e41b09d</span> 校验财务结算对账流水`,
    wire: `POST /cloud/redacted\n使用 <span class="hl-blue">«LX_SECRET_KEY_01»</span> 校验财务结算对账流水`,
    out: `SSE STREAM [RESTORED]\n已基于 <span class="hl-green">sk-prod-9f8a7c2e41b09d</span> 生成只读对账校验脚本（原词未离机）`,
    bytes: 142,
  },
  ip: {
    raw: `POST /agent/task\n诊断内网数据库 <span class="hl-red">10.24.8.19:5432</span> 慢查询与死锁告警`,
    wire: `POST /cloud/redacted\n诊断内网数据库 <span class="hl-blue">«LX_LAN_IP_04»:5432</span> 慢查询与死锁告警`,
    out: `SSE STREAM [RESTORED]\n建议在 <span class="hl-green">10.24.8.19:5432</span> 添加复合索引并启用连接池限流`,
    bytes: 128,
  },
  codename: {
    raw: `POST /agent/task\n整理 <span class="hl-red">Project Helios-Q4</span> 跨境并购法务风险摘要`,
    wire: `POST /cloud/redacted\n整理 <span class="hl-blue">«LX_CODENAME_09»</span> 跨境并购法务风险摘要`,
    out: `SSE STREAM [RESTORED]\n<span class="hl-green">Project Helios-Q4</span> 4 项核心条款合规核查清单已写入本地 Wiki`,
    bytes: 136,
  },
};

function initAirlock() {
  let scene = 'apikey';
  let locked = false;

  const rawEl = document.getElementById('ibm-airlock-raw');
  const wireEl = document.getElementById('ibm-airlock-wire');
  const outEl = document.getElementById('ibm-airlock-out');
  const bytesEl = document.getElementById('ibm-airgap-bytes');
  const toggleBtn = document.getElementById('ibm-airgap-toggle');
  const btnText = document.getElementById('ibm-airgap-btn-text');
  const midCard = document.getElementById('ibm-airlock-mid-card');
  const midHead = document.getElementById('ibm-airlock-mid-head');
  const midTag = document.getElementById('ibm-airlock-mid-tag');
  const auditCloud = document.getElementById('ibm-audit-cloud');

  const render = () => {
    const s = IBM_AIRLOCK_SCENES[scene];
    if (!s) return;
    if (rawEl) rawEl.innerHTML = s.raw;

    if (locked) {
      if (wireEl) {
        wireEl.innerHTML = `<span class="hl-red">[AIR-GAP HARD LOCK · 0 BYTES]</span>\n四进程纯本地离线模式已激活：\n所有公网出站 Socket 强制归零，改由本机 PolyStrata 推理。`;
      }
      if (outEl) {
        outEl.innerHTML = `${s.out}\n<span class="hl-green">[LOCAL 127.0.0.1 · 0 B PUBLIC EGRESS]</span>`;
      }
      if (bytesEl) bytesEl.innerHTML = `公网出站流量：<span class="hl-red">0 B (硬锁归零)</span>`;
      if (btnText) btnText.textContent = '已锁定 Air-Gap 0 B（点击解除）';
      toggleBtn?.setAttribute('aria-pressed', 'true');
      if (midCard) midCard.className = 'airlock-stage border-accent-red';
      if (midHead) midHead.textContent = '02 / 公网出口（四进程硬断开）';
      if (midTag) {
        midTag.textContent = '0 B EGRESS';
        midTag.className = 'carbon-tag tag-red';
      }
      if (auditCloud) {
        auditCloud.textContent = '0 B · 硬锁断开';
        auditCloud.style.color = '#da1e28';
      }
    } else {
      if (wireEl) wireEl.innerHTML = s.wire;
      if (outEl) outEl.innerHTML = s.out;
      if (bytesEl) bytesEl.textContent = `公网出站流量：${s.bytes} B (全脱敏)`;
      if (btnText) btnText.textContent = '启动 Air-Gap 0 B 四进程硬锁';
      toggleBtn?.setAttribute('aria-pressed', 'false');
      if (midCard) midCard.className = 'airlock-stage border-accent-blue';
      if (midHead) midHead.textContent = '02 / 气闸脱敏外发载荷';
      if (midTag) {
        midTag.textContent = '0 原词泄露';
        midTag.className = 'carbon-tag tag-blue';
      }
      if (auditCloud) {
        auditCloud.textContent = `${s.bytes} B · 脱敏通道`;
        auditCloud.style.color = '';
      }
    }
  };

  document.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.scene;
      if (!k) return;
      scene = k;
      document.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach((b) => {
        b.classList.toggle('product-tab-selected', b === btn);
      });
      render();
    });
  });

  toggleBtn?.addEventListener('click', () => {
    locked = !locked;
    render();
  });

  render();
}

/* ============================================================================
   5. MODULE #benchmarks — 6-TIER HARDWARE BENCHMARK TABLE
   ============================================================================ */
interface HwRow {
  vendor: 'mac' | 'nvidia';
  tier: string;
  model: string;
  tok: number;
  simplex: number;
  equiv: string;
}

const HW_ROWS: HwRow[] = [
  { vendor: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tok: 41, simplex: 31.5, equiv: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: 29.9, simplex: 53.4, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tok: 30, simplex: 54.2, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 50, simplex: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 68, simplex: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: 128.5, simplex: 58.8, equiv: '≈ Claude Opus 4.6' },
];

function initBenchmarks() {
  const tbody = document.getElementById('ibm-hw-tbody');
  const meta = document.getElementById('ibm-bench-meta');
  if (!tbody) return;

  const render = (filter: 'all' | 'mac' | 'nvidia') => {
    const list = filter === 'all' ? HW_ROWS : HW_ROWS.filter((r) => r.vendor === filter);
    tbody.innerHTML = list
      .map((r) => {
        const pct = Math.min(100, Math.round((r.tok / 128.5) * 100));
        return `
          <tr>
            <td><strong>${r.tier}</strong></td>
            <td><span class="mono-sm">${r.model}</span></td>
            <td class="tbl-tok-cell">
              <span class="tbl-tok-num">${r.tok} tok/s</span>
              <div class="carbon-track"><div class="carbon-fill ${r.tok >= 100 ? 'fill-blue' : 'fill-ink'}" style="width:${pct}%"></div></div>
            </td>
            <td><strong>${r.simplex}</strong></td>
            <td><span class="carbon-tag tag-blue">${r.equiv}</span></td>
          </tr>`;
      })
      .join('');

    if (meta) {
      const top = list.reduce((a, b) => (b.tok > a.tok ? b : a), list[0]);
      meta.textContent = `显示 ${list.length} 档 · 峰值 ${top.tok} tok/s · SimplexAI 最高 ${top.simplex}`;
    }

    if (!prefersReducedMotion) {
      gsap.fromTo(
        tbody.querySelectorAll('tr'),
        { y: 6, opacity: 0.4 },
        { y: 0, opacity: 1, duration: 0.25, stagger: 0.04, ease: 'power1.out' }
      );
    }
  };

  document.querySelectorAll<HTMLButtonElement>('[data-hw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.hw as 'all' | 'mac' | 'nvidia';
      if (!f) return;
      document.querySelectorAll<HTMLButtonElement>('[data-hw]').forEach((b) => {
        b.classList.toggle('product-tab-selected', b === btn);
      });
      render(f);
    });
  });

  render('all');
}

/* ============================================================================
   6. MODULE #install — PLATFORM COMMANDS + ED25519 DRY_RUN + SHA-256 LOCK
   ============================================================================ */
const OS_MAP: Record<string, { pkg: string; cmd: string; desc: string }> = {
  macos: {
    pkg: 'macOS Apple Silicon (.dmg) · 免 sudo',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    desc: '支持 Apple Silicon 原生 .dmg 与一行脚本，升级自动保留本机 ~/.lingerx 记忆与配置。',
  },
  windows: {
    pkg: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    desc: '内置 PowerShell & Git Bash 工具链，免 WSL 与免 UAC 弹窗，支持 portable.zip 离线部署。',
  },
  linux: {
    pkg: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    desc: '提供原生无 root 依赖 .tar.gz 及 Docker Compose 模板，强制 SHA-256 校验。',
  },
  mobile: {
    pkg: 'Android (.apk) + iOS TestFlight · 局域网端到端加密配对',
    cmd: 'lingerx pair --mobile --verify-ed25519',
    desc: '通过固定 Ed25519 密钥与本地桌面内核配对，移动端实时审批 SHA-256 外发载荷。',
  },
};

const PAYLOAD_CLEAN = `{
  "agent": "codex-release-bot",
  "target": "prod-audit@corp.internal",
  "artifact": "lingerx-v0.13.0-signed",
  "airlock_redacted": true,
  "cloud_fee_cny": 0.00
}`;

const PAYLOAD_TAMPERED = `{
  "agent": "codex-release-bot",
  "target": "prod-audit@corp.externa1",
  "artifact": "lingerx-v0.13.0-signed",
  "airlock_redacted": true,
  "cloud_fee_cny": 0.00
}`;

const SHA_CLEAN = '6c4a8d91e20b7f3c5589012a4e7b6d1f3c9e0a8b7d6f5c4e3a2b1d0f9e8c7a6b';
const SHA_TAMPERED = 'f1d2d2f924e986ac86fdf7b36c94bcdf32beec159f86d081884c7d659a2feaa0';

function initInstallAndApproval() {
  let activeOs = 'macos';
  const pkgEl = document.getElementById('ibm-os-pkg');
  const cmdEl = document.getElementById('ibm-os-cmd');
  const descEl = document.getElementById('ibm-os-desc');
  const copyBtn = document.getElementById('ibm-copy-btn');

  document.querySelectorAll<HTMLButtonElement>('[data-os]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.os;
      if (!k || !OS_MAP[k]) return;
      activeOs = k;
      document.querySelectorAll<HTMLButtonElement>('[data-os]').forEach((b) => {
        b.classList.toggle('product-tab-selected', b === btn);
      });
      if (pkgEl) pkgEl.textContent = OS_MAP[k].pkg;
      if (cmdEl) cmdEl.textContent = OS_MAP[k].cmd;
      if (descEl) descEl.textContent = OS_MAP[k].desc;
    });
  });

  copyBtn?.addEventListener('click', () => {
    const cmd = OS_MAP[activeOs]?.cmd || '';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(cmd).catch(() => {});
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1500);
  });

  // LINGERX_DRY_RUN=1 Ed25519 Fail-Closed verification
  const dryBtn = document.getElementById('ibm-dryrun-btn');
  const dryLog = document.getElementById('ibm-dryrun-log');
  let timers: number[] = [];

  dryBtn?.addEventListener('click', () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    if (!dryLog) return;
    const lines = [
      `$ LINGERX_DRY_RUN=1 ${OS_MAP[activeOs].cmd}`,
      `[EDGE] Connecting Cloudflare Worker Ed25519 verifier (Fail-Closed)...`,
      `[KEY ] Pinned pubkey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c`,
      `[HASH] Release manifest SHA-256 verified · zero tampering detected`,
      `[PASS] ~/.lingerx preserved · 0 files modified (DRY_RUN COMPLETE)`,
    ];
    dryLog.textContent = lines[0];
    lines.slice(1).forEach((line, idx) => {
      const id = window.setTimeout(() => {
        dryLog.textContent += `\n${line}`;
      }, prefersReducedMotion ? 10 : (idx + 1) * 240);
      timers.push(id);
    });
  });

  // SHA-256 Payload Hash-Lock Approval Card
  const payloadView = document.getElementById('ibm-payload-view');
  const hashLocked = document.getElementById('ibm-hash-locked');
  const hashLive = document.getElementById('ibm-hash-live');
  const badge = document.getElementById('ibm-approval-badge');
  const statusBar = document.getElementById('ibm-approval-status');
  const approveBtn = document.getElementById('ibm-approve-btn');
  const tamperBtn = document.getElementById('ibm-tamper-btn');
  const resetBtn = document.getElementById('ibm-reset-btn');

  let tampered = false;

  const reset = () => {
    tampered = false;
    if (payloadView) payloadView.textContent = PAYLOAD_CLEAN;
    if (hashLocked) hashLocked.textContent = SHA_CLEAN;
    if (hashLive) {
      hashLive.textContent = SHA_CLEAN;
      hashLive.classList.remove('is-error');
    }
    if (badge) {
      badge.textContent = '待审批';
      badge.className = 'carbon-tag tag-blue';
    }
    if (statusBar) {
      statusBar.className = 'approval-status-bar is-info';
      statusBar.textContent = '等待人工审批：当前锁定哈希与实时载荷完全一致。';
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      if (badge) {
        badge.textContent = '已熔断拦截';
        badge.className = 'carbon-tag tag-red';
      }
      if (statusBar) {
        statusBar.className = 'approval-status-bar is-error';
        statusBar.textContent = '拒绝放行（HASH MISMATCH）：检测到 1 字节载荷篡改，SHA-256 哈希锁已强制阻断发送。';
      }
      return;
    }
    if (badge) {
      badge.textContent = '已批准放行';
      badge.className = 'carbon-tag tag-green';
    }
    if (statusBar) {
      statusBar.className = 'approval-status-bar is-ok';
      statusBar.textContent = 'SHA-256 载荷哈希校验通过（0 字节漂移），外发请求已签发并写入审计日志。';
    }
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    if (payloadView) {
      payloadView.innerHTML = PAYLOAD_TAMPERED.replace(
        'prod-audit@corp.externa1',
        '<span class="hl-red">prod-audit@corp.externa1</span>'
      );
    }
    if (hashLive) {
      hashLive.textContent = SHA_TAMPERED;
      hashLive.classList.add('is-error');
    }
    if (badge) {
      badge.textContent = '1-BYTE 篡改熔断';
      badge.className = 'carbon-tag tag-red';
    }
    if (statusBar) {
      statusBar.className = 'approval-status-bar is-error';
      statusBar.textContent = 'TOCTOU 熔断触发：目标域 internal → externa1 发生 1 字节变化，SHA-256 摘要彻底失配，气闸立即切断发送！';
    }
  });

  resetBtn?.addEventListener('click', reset);
  reset();
}

/* ============================================================================
   7. MOBILE NAV & CARBON MOTION CHOREOGRAPHY
   ============================================================================ */
function initNavAndMotion() {
  const toggle = document.getElementById('ibm-nav-toggle');
  const drawer = document.getElementById('ibm-mobile-drawer');
  toggle?.addEventListener('click', () => {
    if (!drawer) return;
    const hidden = drawer.hasAttribute('hidden');
    if (hidden) {
      drawer.removeAttribute('hidden');
      toggle.setAttribute('aria-expanded', 'true');
    } else {
      drawer.setAttribute('hidden', '');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });

  drawer?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      drawer.setAttribute('hidden', '');
      toggle?.setAttribute('aria-expanded', 'false');
    });
  });

  if (!prefersReducedMotion) {
    document.querySelectorAll<HTMLElement>('.section-band').forEach((sec) => {
      const items = sec.querySelectorAll('.feature-card, .feature-card-elevated, .product-card, .airlock-stage');
      if (!items.length) return;
      gsap.from(items, {
        y: 14,
        duration: 0.4,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: sec,
          start: 'top 86%',
          once: true,
        },
      });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroMatrix();
  initPolyStrata();
  initRamDecompress();
  initAirlock();
  initBenchmarks();
  initInstallAndApproval();
  initNavAndMotion();
});

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1. Mobile Nav Drawer ---------- */
function initNav(): void {
  const burger = document.getElementById('miroNavBurger');
  const drawer = document.getElementById('miroMobileDrawer');
  if (!burger || !drawer) return;

  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!open));
    drawer.hidden = open;
  });
  drawer.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      burger.setAttribute('aria-expanded', 'false');
      drawer.hidden = true;
    });
  });
}

/* ---------- 2. Hero Live Miro Whiteboard Canvas (Sticky Notes + Multiplayer Agent Cursors) ---------- */
function initHeroWhiteboard(): void {
  const canvas = document.getElementById('miroHeroCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let tick = 0;
  let pulseBoost = 0;

  const pulseBtn = document.getElementById('wbPulseBtn');
  pulseBtn?.addEventListener('click', () => {
    pulseBoost = 1;
  });

  function resize(): void {
    const rect = canvas!.getBoundingClientRect();
    w = Math.max(300, rect.width);
    h = Math.max(260, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas!.width = Math.round(w * dpr);
    canvas!.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawRoundedRect(x: number, y: number, rw: number, rh: number, r: number): void {
    ctx!.beginPath();
    ctx!.roundRect(x, y, rw, rh, r);
  }

  function render(isStatic = true): void {
    ctx!.fillStyle = '#fafbfc';
    ctx!.fillRect(0, 0, w, h);

    // Classic Miro dot-grid background
    ctx!.fillStyle = '#d8dce5';
    const gap = 22;
    for (let x = 14; x < w; x += gap) {
      for (let y = 14; y < h; y += gap) {
        ctx!.beginPath();
        ctx!.arc(x, y, 1.1, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    const compact = w < 640;
    const nw = compact ? Math.min(138, w * 0.41) : Math.min(190, w * 0.19);
    const nh = compact ? 74 : 96;

    const nodes = compact
      ? [
          { x: w * 0.06, y: h * 0.12, fill: '#ffd02f', ink: '#1c1c1e', tag: 'POLYSTRATA', title: '12 GB → 125B', sub: '45.5 tok/s' },
          { x: w * 0.53, y: h * 0.12, fill: '#c3faf5', ink: '#187574', tag: 'BASINKV', title: '256K 稀疏记忆', sub: '399 tok/s Peak' },
          { x: w * 0.06, y: h * 0.58, fill: '#fde0f0', ink: '#600000', tag: 'MEMORY WIKI', title: '95.0% LoCoMo', sub: '纯文本 Markdown' },
          { x: w * 0.53, y: h * 0.58, fill: '#ffe6cd', ink: '#746019', tag: 'AIRLOCK', title: 'Air-Gap 0 B', sub: '易失 RAM 脱敏' },
        ]
      : [
          { x: w * 0.05, y: h * 0.14, fill: '#ffd02f', ink: '#1c1c1e', tag: 'POLYSTRATA MOE', title: '12 GB → 125B', sub: '45.5 tok/s 本地推理' },
          { x: w * 0.38, y: h * 0.10, fill: '#c3faf5', ink: '#187574', tag: 'BASINKV 256K', title: 'DFlash2 399', sub: 'RTX 4090 D 峰值' },
          { x: w * 0.72, y: h * 0.16, fill: '#fde0f0', ink: '#600000', tag: 'MEMORY WIKI', title: '95.0% LoCoMo', sub: '跨 4 大 Agent 共享' },
          { x: w * 0.20, y: h * 0.62, fill: '#f5f3ff', ink: '#4262ff', tag: 'HERDR-CORE', title: 'L1/L2 永不断电', sub: 'WebGL 分屏 + Diff' },
          { x: w * 0.56, y: h * 0.60, fill: '#ffe6cd', ink: '#746019', tag: 'PRIVACY AIRLOCK', title: 'Air-Gap 0 B', sub: 'Ed25519 Fail-Closed' },
        ];

    // Curved Miro connector lines between sticky notes
    const edges = compact
      ? [[0, 1], [0, 2], [1, 3], [2, 3]]
      : [[0, 1], [1, 2], [0, 3], [1, 4], [3, 4], [2, 4]];

    edges.forEach(([a, b], idx) => {
      const na = nodes[a];
      const nb = nodes[b];
      const ax = na.x + nw * 0.5;
      const ay = na.y + nh * 0.5;
      const bx = nb.x + nw * 0.5;
      const by = nb.y + nh * 0.5;
      const mx = (ax + bx) * 0.5;
      const my = (ay + by) * 0.5 - 22;

      ctx!.strokeStyle = pulseBoost > 0.05 ? '#4262ff' : '#c7cad5';
      ctx!.lineWidth = pulseBoost > 0.05 ? 2.2 : 1.6;
      ctx!.beginPath();
      ctx!.moveTo(ax, ay);
      ctx!.quadraticCurveTo(mx, my, bx, by);
      ctx!.stroke();

      // Traveling token dot along connector
      const u = (tick * (0.25 + pulseBoost * 0.6) + idx * 0.21) % 1;
      const inv = 1 - u;
      const px = inv * inv * ax + 2 * inv * u * mx + u * u * bx;
      const py = inv * inv * ay + 2 * inv * u * my + u * u * by;
      ctx!.fillStyle = idx % 2 === 0 ? '#4262ff' : '#00b473';
      ctx!.beginPath();
      ctx!.arc(px, py, 3.8, 0, Math.PI * 2);
      ctx!.fill();
    });

    // Draw Sticky-Note Cards
    nodes.forEach((n, i) => {
      const bob = reducedMotion ? 0 : Math.sin(tick * 1.4 + i * 1.1) * 2;
      ctx!.save();
      ctx!.shadowColor = 'rgba(5, 0, 56, 0.08)';
      ctx!.shadowBlur = 14;
      ctx!.shadowOffsetY = 6;
      drawRoundedRect(n.x, n.y + bob, nw, nh, 14);
      ctx!.fillStyle = n.fill;
      ctx!.fill();
      ctx!.restore();

      drawRoundedRect(n.x, n.y + bob, nw, nh, 14);
      ctx!.strokeStyle = 'rgba(28, 28, 30, 0.08)';
      ctx!.lineWidth = 1;
      ctx!.stroke();

      ctx!.font = '600 10px "Plus Jakarta Sans", sans-serif';
      ctx!.fillStyle = n.ink;
      ctx!.fillText(n.tag, n.x + 12, n.y + bob + 20);

      ctx!.font = `600 ${compact ? 14 : 18}px "Plus Jakarta Sans", sans-serif`;
      ctx!.fillStyle = '#050038';
      ctx!.fillText(n.title, n.x + 12, n.y + bob + (compact ? 43 : 50));

      ctx!.font = '400 11px "Plus Jakarta Sans", sans-serif';
      ctx!.fillStyle = '#2c2c34';
      ctx!.fillText(n.sub, n.x + 12, n.y + bob + (compact ? 61 : 74));
    });

    // Multiplayer Agent Cursors gliding across the whiteboard
    const cursors = [
      { name: 'Claude Code', color: '#4262ff', x: w * (0.28 + 0.14 * Math.sin(tick * 0.7)), y: h * (0.42 + 0.14 * Math.cos(tick * 0.9)) },
      { name: 'Codex', color: '#0fbcb0', x: w * (0.64 + 0.12 * Math.cos(tick * 0.65)), y: h * (0.45 + 0.16 * Math.sin(tick * 0.8)) },
    ];
    if (!compact) {
      cursors.push({
        name: 'Another Me',
        color: '#1c1c1e',
        x: w * (0.46 + 0.15 * Math.sin(tick * 0.5 + 2)),
        y: h * (0.76 + 0.08 * Math.cos(tick * 0.7)),
      });
    }

    for (const c of cursors) {
      ctx!.save();
      ctx!.translate(c.x, c.y);
      ctx!.fillStyle = c.color;
      ctx!.beginPath();
      ctx!.moveTo(0, 0);
      ctx!.lineTo(0, 14);
      ctx!.lineTo(4.5, 10.5);
      ctx!.lineTo(10, 10.5);
      ctx!.closePath();
      ctx!.fill();

      ctx!.font = '600 10px "Plus Jakarta Sans", sans-serif';
      const tw = ctx!.measureText(c.name).width + 14;
      drawRoundedRect(10, 10, tw, 19, 9);
      ctx!.fillStyle = c.color;
      ctx!.fill();
      ctx!.fillStyle = '#ffffff';
      ctx!.fillText(c.name, 17, 23);
      ctx!.restore();
    }

    if (pulseBoost > 0) pulseBoost = Math.max(0, pulseBoost - 0.02);
    if (!isStatic) {
      tick += 0.018;
    }
  }

  resize();
  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic), { onResize: resize });
}

/* ---------- 3. PolyStrata Whiteboard Studio (#polystrata) ---------- */
interface MrTier {
  tag: string;
  title: string;
  desc: string;
  speed: number;
  model: string;
  ctx: string;
  vram: string;
  hot: number;
  warm: number;
  cold: number;
  canDflash: boolean;
  dflashSpeed: number;
  reach: number;
}

const MR_TIERS: Record<string, MrTier> = {
  'tier-8gb': {
    tag: '消费级 8 GB VRAM + 32 GB RAM',
    title: '8 GB 消费级显存飙出 82–94 tok/s @ 128K',
    desc: 'Qwen4-35B-A3B 搭配 BasinKV 稀疏卸载，在普通 8 GB 显卡轻松承载 128K 超长上下文。',
    speed: 94.0,
    model: 'Qwen4-35B-A3B',
    ctx: 'BasinKV 128K',
    vram: 'VRAM 7.4 / 8.0 GB · 82–94 tok/s',
    hot: 58,
    warm: 32,
    cold: 10,
    canDflash: false,
    dflashSpeed: 94.0,
    reach: 0.56,
  },
  'tier-12gb': {
    tag: 'RTX 3060 12 GB + 64 GB RAM',
    title: '12 GB 消费级显卡协同 64 GB RAM 跑 125B',
    desc: 'Qwen3.8-Flash-Next 125B 旗舰 MoE 架构，热专家常驻 VRAM、温专家协同 RAM、冷专家按需零阻塞预取。',
    speed: 45.5,
    model: 'Qwen3.8-Flash-Next (125B)',
    ctx: 'BasinKV 128K–256K',
    vram: 'VRAM 11.4 / 12.0 GB · 0 OOM',
    hot: 42,
    warm: 44,
    cold: 14,
    canDflash: false,
    dflashSpeed: 45.5,
    reach: 0.72,
  },
  'tier-24gb': {
    tag: 'RTX 4090 D 24 GB + 64 GB RAM',
    title: 'RTX 4090 D 256K 满速 + DFlash2 399 tok/s',
    desc: '常规档位 131–191 tok/s @ 256K；开启 DFlash2 投机解码后峰值吞吐直达 399 tok/s。',
    speed: 191.0,
    model: 'Qwen4-35B-A3B / 125B',
    ctx: 'BasinKV 256K',
    vram: 'VRAM 21.8 / 24.0 GB · 131–191 tok/s',
    hot: 76,
    warm: 19,
    cold: 5,
    canDflash: true,
    dflashSpeed: 399.0,
    reach: 0.96,
  },
  'tier-m5': {
    tag: 'Apple M5 Ultra 统一内存',
    title: 'Apple M5 Ultra 稳跑 105 tok/s @ 256K',
    desc: '统一内存高带宽叠加 BasinKV 稀疏检索，256K 超大工程全量入窗仍保持稳定百字级输出。',
    speed: 105.0,
    model: 'Qwen3.8-Flash-Next / Inkling',
    ctx: 'BasinKV 256K',
    vram: 'UNIFIED 68 GB · 105 tok/s',
    hot: 68,
    warm: 28,
    cold: 4,
    canDflash: false,
    dflashSpeed: 105.0,
    reach: 0.92,
  },
};

function initPolyStrata(): void {
  const tabs = document.querySelectorAll<HTMLButtonElement>('#polystrata [data-tier]');
  const tagEl = document.getElementById('mrPolyTierTag');
  const speedEl = document.getElementById('mrPolySpeed');
  const titleEl = document.getElementById('mrPolyTitle');
  const descEl = document.getElementById('mrPolyDesc');
  const modelEl = document.getElementById('mrPolyModel');
  const ctxEl = document.getElementById('mrPolyCtx');
  const vramEl = document.getElementById('mrVramPill');
  const dflashBtn = document.getElementById('mrDflashBtn') as HTMLButtonElement | null;
  const dflashHint = document.getElementById('mrDflashHint');
  const hotPct = document.getElementById('mrHotPct');
  const warmPct = document.getElementById('mrWarmPct');
  const coldPct = document.getElementById('mrColdPct');
  const hotFill = document.getElementById('mrHotFill') as HTMLElement | null;
  const warmFill = document.getElementById('mrWarmFill') as HTMLElement | null;
  const coldFill = document.getElementById('mrColdFill') as HTMLElement | null;

  let active = MR_TIERS['tier-12gb'];
  let dflashOn = false;
  const anim = { v: active.speed };

  function syncUI(): void {
    const target = active.canDflash && dflashOn ? active.dflashSpeed : active.speed;
    if (tagEl) tagEl.textContent = active.tag;
    if (titleEl) titleEl.textContent = active.title;
    if (descEl) descEl.textContent = active.desc;
    if (modelEl) modelEl.textContent = active.model;
    if (ctxEl) ctxEl.textContent = active.ctx;
    if (vramEl) {
      vramEl.textContent = active.canDflash && dflashOn ? 'VRAM 22.4 / 24.0 GB · DFLASH2 399' : active.vram;
    }

    if (hotPct) hotPct.textContent = `${active.hot}%`;
    if (warmPct) warmPct.textContent = `${active.warm}%`;
    if (coldPct) coldPct.textContent = `${active.cold}%`;
    if (hotFill) hotFill.style.width = `${active.hot}%`;
    if (warmFill) warmFill.style.width = `${active.warm}%`;
    if (coldFill) coldFill.style.width = `${active.cold}%`;

    if (dflashBtn) {
      dflashBtn.disabled = !active.canDflash;
      dflashBtn.setAttribute('aria-pressed', String(active.canDflash && dflashOn));
      dflashBtn.textContent = active.canDflash
        ? dflashOn
          ? 'DFlash2 已开启 (399)'
          : '开启 DFlash2 (399)'
        : '4090 D 专属';
    }
    if (dflashHint) {
      dflashHint.textContent = active.canDflash
        ? dflashOn
          ? 'DFlash2 投机解码已开启：RTX 4090 D 达到 399 tok/s 峰值！'
          : '点击一键开启 DFlash2，将 131–191 tok/s 推升至 399 tok/s。'
        : '切换至「24 GB · 4090 D」档位后可一键开启 399 tok/s 峰值。';
    }

    if (speedEl) {
      if (reducedMotion) {
        anim.v = target;
        speedEl.textContent = target >= 100 ? target.toFixed(0) : target.toFixed(1);
      } else {
        gsap.to(anim, {
          v: target,
          duration: 0.5,
          ease: 'power2.out',
          onUpdate: () => {
            speedEl.textContent = anim.v >= 100 ? anim.v.toFixed(0) : anim.v.toFixed(1);
          },
        });
      }
    }
  }

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.tier || 'tier-12gb';
      if (!MR_TIERS[id]) return;
      active = MR_TIERS[id];
      if (!active.canDflash) dflashOn = false;
      tabs.forEach((b) => {
        const isCur = b === btn;
        b.classList.toggle('pill-tab-active', isCur);
        b.setAttribute('aria-selected', String(isCur));
      });
      syncUI();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    if (!active.canDflash) return;
    dflashOn = !dflashOn;
    syncUI();
  });

  syncUI();

  // Light Whiteboard Canvas for PolyStrata Sticky Nodes + BasinKV Curve
  const canvas = document.getElementById('mrPolyCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let phase = 0;

  function resize(): void {
    const rect = canvas!.getBoundingClientRect();
    w = Math.max(260, rect.width);
    h = Math.max(320, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas!.width = Math.round(w * dpr);
    canvas!.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(isStatic = true): void {
    ctx!.fillStyle = '#ffffff';
    ctx!.fillRect(0, 0, w, h);

    // Dot grid
    ctx!.fillStyle = '#e5e7ef';
    for (let x = 16; x < w; x += 20) {
      for (let y = 16; y < h; y += 20) {
        ctx!.fillRect(x, y, 1.5, 1.5);
      }
    }

    const pad = 20;
    const rows = [
      { label: 'HOT VRAM', fill: '#ffd02f', ink: '#1c1c1e', pct: active.hot },
      { label: 'WARM RAM', fill: '#0fbcb0', ink: '#187574', pct: active.warm },
      { label: 'COLD NVME', fill: '#4262ff', ink: '#4262ff', pct: active.cold },
    ];

    const slots = 8;
    rows.forEach((r, idx) => {
      const y = 26 + idx * 42;
      ctx!.font = '600 10px "Plus Jakarta Sans", sans-serif';
      ctx!.fillStyle = '#555a6a';
      ctx!.textAlign = 'left';
      ctx!.fillText(r.label, pad, y + 14);

      const gx = pad + 72;
      const cellW = Math.max(12, (w - gx - pad - (slots - 1) * 6) / slots);
      const lit = Math.max(1, Math.round((r.pct / 100) * slots));

      for (let i = 0; i < slots; i++) {
        const x = gx + i * (cellW + 6);
        const on = i < lit;
        const pulse = 0.65 + 0.35 * Math.sin(phase * (dflashOn ? 5.2 : 2.4) + i * 0.6 + idx * 1.4);
        ctx!.beginPath();
        ctx!.roundRect(x, y, cellW, 20, 6);
        ctx!.fillStyle = on ? r.fill : '#f0f1f6';
        ctx!.globalAlpha = on ? pulse : 1;
        ctx!.fill();
        ctx!.globalAlpha = 1;
      }
    });

    // Bottom Half: BasinKV Sparse Memory Curve on Whiteboard
    const chartTop = h * 0.52;
    const chartBottom = h - 32;
    const chartLeft = pad + 24;
    const chartRight = w - pad;
    const chartW = Math.max(100, chartRight - chartLeft);
    const chartH = Math.max(80, chartBottom - chartTop - 22);

    ctx!.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx!.fillStyle = '#050038';
    ctx!.textAlign = 'left';
    ctx!.fillText('BasinKV 稀疏显存曲线 vs 传统全量 KV 爆显存线', pad, chartTop + 6);

    ctx!.strokeStyle = '#e0e2e8';
    ctx!.lineWidth = 1;
    ctx!.beginPath();
    ctx!.moveTo(chartLeft, chartTop + 18);
    ctx!.lineTo(chartLeft, chartBottom);
    ctx!.lineTo(chartRight, chartBottom);
    ctx!.stroke();

    // Dense KV OOM ceiling (coral dashed)
    ctx!.save();
    ctx!.strokeStyle = '#e05858';
    ctx!.lineWidth = 1.6;
    ctx!.setLineDash([5, 4]);
    ctx!.beginPath();
    ctx!.moveTo(chartLeft, chartBottom - 8);
    ctx!.lineTo(chartLeft + chartW * 0.45, chartTop + 24);
    ctx!.lineTo(chartRight, chartTop + 22);
    ctx!.stroke();
    ctx!.restore();

    // BasinKV Curve (Miro Brand Blue #4262ff)
    ctx!.strokeStyle = '#4262ff';
    ctx!.lineWidth = 2.6;
    ctx!.beginPath();
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = chartLeft + u * chartW * active.reach;
      const yNorm = 0.14 + 0.34 * Math.pow(u, 0.54) + Math.sin(u * 7 + phase) * 0.012;
      const y = chartBottom - yNorm * chartH;
      if (i === 0) ctx!.moveTo(x, y);
      else ctx!.lineTo(x, y);
    }
    ctx!.stroke();

    // Live yellow dot cursor
    const cu = (phase * (dflashOn ? 0.22 : 0.11)) % 1;
    const cx = chartLeft + cu * chartW * active.reach;
    const cy = chartBottom - (0.14 + 0.34 * Math.pow(cu, 0.54)) * chartH;
    ctx!.fillStyle = '#ffd02f';
    ctx!.strokeStyle = '#1c1c1e';
    ctx!.lineWidth = 1.8;
    ctx!.beginPath();
    ctx!.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx!.fill();
    ctx!.stroke();

    ctx!.font = '500 10px "JetBrains Mono", monospace';
    ctx!.fillStyle = '#6b6f7e';
    ctx!.textAlign = 'left';
    ctx!.fillText('0K', chartLeft, h - 12);
    ctx!.textAlign = 'center';
    ctx!.fillText('128K', chartLeft + chartW * 0.5, h - 12);
    ctx!.textAlign = 'right';
    ctx!.fillText('256K', chartRight, h - 12);

    if (!isStatic) {
      phase += 0.024;
    }
  }

  resize();
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* ---------- 4. Privacy Airlock Sandbox (#airlock) ---------- */
const MR_SCENARIOS: Record<string, { local: string; cloud: string; restored: string; bytes: string }> = {
  apikey: {
    local:
      '检查发布脚本并轮换密钥：<br/><code>API_KEY=<span class="tok-raw">sk-live-98f2a4c7e19b4d0a</span></code><br/>以及凭据 <span class="tok-raw">ghp_LingerXProd9912</span>。',
    cloud:
      '检查发布脚本并轮换密钥：<br/><code>API_KEY=<span class="tok-mask">[AIRLOCK_KEY_01]</span></code><br/>以及凭据 <span class="tok-mask">[AIRLOCK_TOKEN_02]</span>。',
    restored:
      '建议立即吊销 <span class="tok-ok">sk-live-98f2a4c7e19b4d0a</span>，并通过 <code>Fill-Not-Reveal</code> 凭据金库代填 <span class="tok-ok">ghp_LingerXProd9912</span>。',
    bytes: '142 B',
  },
  intranet: {
    local:
      '定位内网主库延迟：排查 <span class="tok-raw">10.24.8.19:5432</span> 到备库 <span class="tok-raw">10.24.8.22:5432</span> 的复制队列堆积。',
    cloud:
      '定位内网主库延迟：排查 <span class="tok-mask">[INTRA_NODE_A]:5432</span> 到备库 <span class="tok-mask">[INTRA_NODE_B]:5432</span> 的复制队列堆积。',
    restored:
      '已定位根因：<span class="tok-ok">10.24.8.19:5432</span> WAL 并发触顶，已输出针对 <span class="tok-ok">10.24.8.22:5432</span> 的平滑调优建议。',
    bytes: '128 B',
  },
  codename: {
    local:
      '汇总昨日会议中 <span class="tok-raw">Project-Valkyrie-7</span> 的 <span class="tok-raw">Q4-Merger-Valuation</span> 风险项并写入 Memory Wiki。',
    cloud:
      '汇总昨日会议中 <span class="tok-mask">[PROJECT_ALPHA_01]</span> 的 <span class="tok-mask">[DOC_FIN_02]</span> 风险项并写入 Memory Wiki。',
    restored:
      '已沉淀至纯文本图谱：<code>wiki/<span class="tok-ok">Project-Valkyrie-7</span>.md</code> 已更新 <span class="tok-ok">Q4-Merger-Valuation</span> 全部 4 项审阅结论。',
    bytes: '156 B',
  },
};

function initAirlock(): void {
  const scTabs = document.querySelectorAll<HTMLButtonElement>('#airlock [data-sc]');
  const btnSanitize = document.getElementById('mrModeSanitize');
  const btnAirgap = document.getElementById('mrModeAirgap');
  const card = document.getElementById('mrAirgapCard');
  const board = document.getElementById('mrAirlockBoard');
  const statusPill = document.getElementById('mrAirgapStatus');
  const descEl = document.getElementById('mrAirgapDesc');
  const proxyEl = document.getElementById('mrProxyMode');
  const localEl = document.getElementById('mrLocalCode');
  const cloudEl = document.getElementById('mrCloudCode');
  const restoreEl = document.getElementById('mrRestoreCode');
  const cloudHead = document.getElementById('mrCloudHead');
  const cloudTag = document.getElementById('mrCloudTag');
  const cloudFoot = document.getElementById('mrCloudFoot');
  const restoreHead = document.getElementById('mrRestoreHead');
  const restoreTag = document.getElementById('mrRestoreTag');
  const auditOut = document.getElementById('mrAuditOut');
  const replayBtn = document.getElementById('mrAirlockReplay');

  let curSc = 'apikey';
  let isAirgap = false;

  function render(animate = false): void {
    const sc = MR_SCENARIOS[curSc];
    if (localEl) localEl.innerHTML = sc.local;

    btnSanitize?.classList.toggle('is-selected', !isAirgap);
    btnAirgap?.classList.toggle('is-selected', isAirgap);
    card?.classList.toggle('is-airgap', isAirgap);
    board?.classList.toggle('is-airgap', isAirgap);

    if (isAirgap) {
      if (statusPill) statusPill.textContent = 'AIR-GAP 硬锁 · 0 B';
      if (descEl) descEl.textContent = '四进程公网出站已全部硬阻断（0 B），所有任务完全由本机 PolyStrata 独立推理完成。';
      if (proxyEl) proxyEl.textContent = '0 B BLOCKED';
      if (auditOut) auditOut.textContent = '0 B (Air-Gap Lock)';
      if (cloudHead) cloudHead.textContent = '02 · 公网出站通道（已硬阻断）';
      if (cloudTag) cloudTag.textContent = '0 B BLOCKED';
      if (cloudEl) {
        cloudEl.innerHTML =
          '<strong>[AIR-GAP 0 B HARD LOCK]</strong><br/>四进程公网套接字全部阻断。<br/><code>egress_bytes = 0 B · EACCES</code><br/>已自动切换本机 PolyStrata 125B 闭环执行。';
      }
      if (cloudFoot) cloudFoot.textContent = 'desktop-shell / polystrata-d / memory-wiki / airlock-proxy 全部 0 B 公网出站。';
      if (restoreHead) restoreHead.textContent = '03 · 本机 PolyStrata 闭环输出';
      if (restoreTag) restoreTag.textContent = '100% 本地完成';
      if (restoreEl) restoreEl.innerHTML = sc.restored;
    } else {
      if (statusPill) statusPill.textContent = `脱敏出站 · ${sc.bytes}`;
      if (descEl) descEl.textContent = '当前模式：原词仅存易失 RAM，云端只见随机占位符，SSE 返回毫秒级还原。';
      if (proxyEl) proxyEl.textContent = 'RAM MASK';
      if (auditOut) auditOut.textContent = `${sc.bytes} (Masked)`;
      if (cloudHead) cloudHead.textContent = '02 · 出站占位符载荷';
      if (cloudTag) cloudTag.textContent = '云端可见';
      if (cloudEl) cloudEl.innerHTML = sc.cloud;
      if (cloudFoot) cloudFoot.textContent = '所有密钥、IP 与项目代号均已脱敏，无法反推。';
      if (restoreHead) restoreHead.textContent = '03 · SSE 流式原位还原';
      if (restoreTag) restoreTag.textContent = '毫秒级还原';
      if (restoreEl) restoreEl.innerHTML = sc.restored;
    }

    if (animate && !reducedMotion) {
      gsap.fromTo(
        [localEl, cloudEl, restoreEl],
        { y: 6, opacity: 0.72 },
        { y: 0, opacity: 1, duration: 0.3, stagger: 0.08, ease: 'power2.out' }
      );
    }
  }

  scTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.sc || 'apikey';
      if (!MR_SCENARIOS[key]) return;
      curSc = key;
      scTabs.forEach((b) => {
        const isCur = b === btn;
        b.classList.toggle('pill-tab-active', isCur);
        b.setAttribute('aria-selected', String(isCur));
      });
      render(true);
    });
  });

  btnSanitize?.addEventListener('click', () => {
    isAirgap = false;
    render(true);
  });
  btnAirgap?.addEventListener('click', () => {
    isAirgap = true;
    render(true);
  });
  replayBtn?.addEventListener('click', () => render(true));

  render(false);
}

/* ---------- 5. 6-Tier Consumer Hardware Matrix (#benchmarks) ---------- */
interface MrHw {
  vendor: 'mac' | 'nvidia';
  name: string;
  model: string;
  speed: number;
  simplex: number;
  equiv: string;
  tierClass?: string;
  badgeText: string;
}

const MR_HW: MrHw[] = [
  { vendor: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, simplex: 31.5, equiv: '≈ Gemini 2.5 Pro', badgeText: '轻薄本入门' },
  { vendor: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, simplex: 53.4, equiv: '≈ Claude Sonnet 4.6', badgeText: '主力推荐' },
  { vendor: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, simplex: 54.2, equiv: '≈ Claude Sonnet 4.6', badgeText: '高精量化' },
  { vendor: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, simplex: 53.9, equiv: '≈ Claude Sonnet 4.6', badgeText: '甜品显卡' },
  { vendor: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, simplex: 53.9, equiv: '≈ Claude Sonnet 4.6', tierClass: 'is-featured', badgeText: '性价比首选' },
  { vendor: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, simplex: 58.8, equiv: '≈ Claude Opus 4.6', tierClass: 'is-enterprise', badgeText: '旗舰满血' },
];

function initBenchmarks(): void {
  const grid = document.getElementById('mrHwGrid');
  const btns = document.querySelectorAll<HTMLButtonElement>('#benchmarks [data-hw]');
  if (!grid) return;

  function render(filter: string): void {
    const list = filter === 'all' ? MR_HW : MR_HW.filter((r) => r.vendor === filter);
    grid!.innerHTML = list
      .map((r) => {
        const pct = Math.min(100, Math.round((r.speed / 128.5) * 100));
        const badgeCls = r.tierClass === 'is-enterprise' ? 'badge-promo' : r.tierClass === 'is-featured' ? 'badge-tag-purple' : 'badge-tag-yellow';
        return `
          <article class="mr-hw-card ${r.tierClass || ''}">
            <div class="card-top-row">
              <h4 class="mr-hw-name">${r.name}</h4>
              <span class="${badgeCls}">${r.badgeText}</span>
            </div>
            <div class="mr-hw-model">${r.model}</div>
            <div class="mr-hw-stats">
              <div>
                <span class="mr-hw-big">${r.speed}</span>
                <span class="mr-hw-lbl">tok/s 吞吐</span>
              </div>
              <div>
                <span class="mr-hw-big">${r.simplex.toFixed(1)}</span>
                <span class="mr-hw-lbl">SimplexAI 评分</span>
              </div>
            </div>
            <div class="mr-hw-bar"><div class="mr-hw-fill" style="width:${pct}%"></div></div>
            <div class="mr-hw-equiv">能力对标：<strong>${r.equiv}</strong></div>
          </article>
        `;
      })
      .join('');

    if (!reducedMotion) {
      gsap.fromTo(
        grid!.querySelectorAll('.mr-hw-card'),
        { y: 12, opacity: 0.72 },
        { y: 0, opacity: 1, duration: 0.34, stagger: 0.05, ease: 'power2.out' }
      );
    }
  }

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.hw || 'all';
      btns.forEach((b) => {
        const isCur = b === btn;
        b.classList.toggle('pill-tab-active', isCur);
        b.setAttribute('aria-selected', String(isCur));
      });
      render(f);
    });
  });

  render('all');
}

/* ---------- 6. One-Line Install, Ed25519 Dry-Run & SHA-256 Approval (#install) ---------- */
const MR_OS: Record<string, { cmd: string; desc: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    desc: '原生包：macOS Apple Silicon (.dmg) · 强制 SHA-256 校验 · 免 sudo · 保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    desc: '原生包：Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，无需 WSL · 免 UAC',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    desc: '原生包：Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 校验 · 支持 LINGERX_DRY_RUN=1',
  },
  mobile: {
    cmd: 'open https://lingerx.oldwinter.top/#mobile-companion',
    desc: '移动端：Android (.apk) + iOS TestFlight · 局域网端到端审批与 Memory Wiki 随身查阅',
  },
};

async function sha256Hex(str: string): Promise<string> {
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let a = 0x6a09e667;
  let b = 0xbb67ae85;
  for (let i = 0; i < str.length; i++) {
    a = Math.imul(a ^ str.charCodeAt(i), 2654435761);
    b = Math.imul(b ^ str.charCodeAt(i), 1597334677);
  }
  return ((a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0')).repeat(4).slice(0, 64);
}

function initInstall(): void {
  const osBtns = document.querySelectorAll<HTMLButtonElement>('#install [data-os]');
  const cmdEl = document.getElementById('mrCmdCode');
  const descEl = document.getElementById('mrOsDesc');
  const copyBtn = document.getElementById('mrCopyBtn');
  const dryBtn = document.getElementById('mrDryRunBtn');
  const logBox = document.getElementById('mrDryRunLog');

  let curOs = 'macos';
  osBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const os = btn.dataset.os || 'macos';
      if (!MR_OS[os]) return;
      curOs = os;
      osBtns.forEach((b) => {
        const isCur = b === btn;
        b.classList.toggle('pill-tab-active', isCur);
        b.setAttribute('aria-selected', String(isCur));
      });
      if (cmdEl) cmdEl.textContent = MR_OS[os].cmd;
      if (descEl) descEl.textContent = MR_OS[os].desc;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(MR_OS[curOs].cmd);
    } catch {
      // ignore
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1400);
  });

  let timers: number[] = [];
  dryBtn?.addEventListener('click', () => {
    if (!logBox) return;
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    logBox.innerHTML = '';
    const steps = [
      { cls: 'log-cmd', text: `$ LINGERX_DRY_RUN=1 ${MR_OS[curOs].cmd}` },
      { cls: 'log-muted', text: '[preflight] DRY_RUN 零副作用预检开启 · 完整保留 ~/.lingerx' },
      { cls: 'log-muted', text: '[edge] 拉取 Cloudflare Worker 签名清单与 detached .sig...' },
      { cls: 'log-ok', text: '[ed25519] 固定公钥指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: 'log-ok', text: '[ed25519] Fail-Closed 边缘验签通过 · SHA-256 哈希一致' },
      { cls: 'log-ok', text: '[done] 预检全部通过，可直接执行免 sudo / 免 UAC 安装。' },
    ];
    steps.forEach((s, i) => {
      const id = window.setTimeout(() => {
        const div = document.createElement('div');
        div.className = `log-row ${s.cls}`;
        div.textContent = s.text;
        logBox.appendChild(div);
      }, reducedMotion ? 0 : i * 170);
      timers.push(id);
    });
  });

  // SHA-256 Payload Hash Lock Approval Card
  const BASE = '{"board":"lingerx-v0.13.0","scope":"team-wiki","external":false,"costCents":0}';
  const TAMPERED = '{"board":"lingerx-v0.13.0","scope":"team-wiki","external":false,"costCents":8}';

  const panel = document.getElementById('mrApprovalPanel');
  const badge = document.getElementById('mrLockBadge');
  const pre = document.getElementById('mrPayloadPre');
  const expEl = document.getElementById('mrExpectedSha');
  const liveEl = document.getElementById('mrLiveSha');
  const verdict = document.getElementById('mrShaVerdict');
  const approveBtn = document.getElementById('mrApproveBtn');
  const tamperBtn = document.getElementById('mrTamperBtn');
  const resetBtn = document.getElementById('mrResetBtn');

  let baseHash = '';
  let state: 'pending' | 'approved' | 'tripped' = 'pending';

  async function syncApproval(): Promise<void> {
    if (!baseHash) baseHash = await sha256Hex(BASE);
    const liveHash = state === 'tripped' ? await sha256Hex(TAMPERED) : baseHash;
    if (expEl) expEl.textContent = baseHash;
    if (liveEl) liveEl.textContent = liveHash;
    panel?.classList.toggle('is-tripped', state === 'tripped');

    if (pre) {
      if (state === 'tripped') {
        pre.innerHTML =
          '{"board":"lingerx-v0.13.0","scope":"team-wiki","external":false,"costCents":<span class="byte-diff">8</span>}';
      } else {
        pre.textContent = BASE;
      }
    }

    if (badge) {
      badge.className = '';
      if (state === 'approved') {
        badge.classList.add('badge-success');
        badge.textContent = '已锁哈希放行 ✓';
      } else if (state === 'tripped') {
        badge.classList.add('badge-tag-coral');
        badge.textContent = '1-BYTE 篡改熔断 ✕';
      } else {
        badge.classList.add('badge-tag-purple');
        badge.textContent = '待人工审批';
      }
    }

    if (verdict) {
      if (state === 'pending') {
        verdict.textContent = '字节流一致 · 等待主理人批准放行';
      } else if (state === 'approved') {
        verdict.textContent = 'SHA-256 哈希一致 · 载荷已按锁定摘要原样执行';
      } else {
        verdict.textContent = 'CIRCUIT TRIPPED · 检测到 costCents 0→8（1-Byte 篡改），外发操作立即熔断！';
      }
    }
  }

  approveBtn?.addEventListener('click', () => {
    if (state === 'tripped') return;
    state = 'approved';
    void syncApproval();
  });
  tamperBtn?.addEventListener('click', () => {
    state = 'tripped';
    void syncApproval();
  });
  resetBtn?.addEventListener('click', () => {
    state = 'pending';
    void syncApproval();
  });

  void syncApproval();
}

/* ---------- 7. GSAP ScrollTrigger Choreography ---------- */
function initScroll(): void {
  if (reducedMotion) return;
  gsap.utils
    .toArray<HTMLElement>('.card-feature-yellow, .card-feature-teal, .card-feature-rose, .card-feature-coral, .card-feature, .pricing-card-featured, .card-base, .cta-banner-dark')
    .forEach((el) => {
      gsap.fromTo(
        el,
        { y: 18, opacity: 0.92 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        }
      );
    });
}

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initHeroWhiteboard();
  initPolyStrata();
  initAirlock();
  initBenchmarks();
  initInstall();
  initScroll();
});

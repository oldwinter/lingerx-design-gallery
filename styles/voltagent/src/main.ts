import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. Hero Live Multi-Agent Topology Canvas & Code Tab Switcher               */
/* -------------------------------------------------------------------------- */
function initHeroIde() {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.va-ide-tab'));
  const graphPanel = document.getElementById('hero-panel-graph');
  const codePanel = document.getElementById('hero-panel-code');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const view = tab.dataset.view;
      tabs.forEach((t) => {
        t.classList.toggle('is-active', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });
      graphPanel?.classList.toggle('is-active', view === 'graph');
      codePanel?.classList.toggle('is-active', view === 'code');
    });
  });

  const cliCopy = document.getElementById('hero-cli-copy');
  const cliText = document.getElementById('hero-cli-text');
  cliCopy?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(cliText?.textContent || '');
    } catch {
      // ignore
    }
    cliCopy.textContent = 'Copied';
    setTimeout(() => (cliCopy.textContent = 'Copy'), 1400);
  });

  const snippetCopy = document.getElementById('copy-hero-snippet');
  snippetCopy?.addEventListener('click', async () => {
    const code = document.querySelector('#hero-panel-code code')?.textContent || '';
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // ignore
    }
    snippetCopy.textContent = 'Copied';
    setTimeout(() => (snippetCopy.textContent = 'Copy TS'), 1400);
  });

  const canvas = document.getElementById('va-hero-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;

  const agents = [
    { name: 'Claude Code', x: 96, y: 74 },
    { name: 'Codex', x: 96, y: 144 },
    { name: 'Pi', x: 96, y: 214 },
    { name: 'Antigravity', x: 96, y: 284 },
  ];
  const core = { name: 'HERDR-CORE', sub: 'L1/L2 LIVE', x: 300, y: 176 };
  const services = [
    { name: 'PolyStrata 125B', sub: '45.5–399 tok/s', x: 498, y: 92 },
    { name: 'Memory Wiki', sub: '95.0% LoCoMo', x: 498, y: 176 },
    { name: 'Privacy Airlock', sub: '0 B Air-Gap', x: 498, y: 260 },
  ];

  function draw(elapsedMs: number) {
    const t = elapsedMs / 1000;
    const w = canvas!.width;
    const h = canvas!.height;
    ctx!.clearRect(0, 0, w, h);

    // Subtle dark engineering dot grid
    ctx!.fillStyle = '#252423';
    for (let gx = 20; gx < w; gx += 24) {
      for (let gy = 20; gy < h; gy += 24) {
        ctx!.fillRect(gx, gy, 1.5, 1.5);
      }
    }

    // Links: Agents -> Core
    agents.forEach((ag, i) => {
      ctx!.beginPath();
      ctx!.moveTo(ag.x + 62, ag.y);
      ctx!.bezierCurveTo(ag.x + 112, ag.y, core.x - 102, core.y, core.x - 62, core.y);
      ctx!.strokeStyle = '#3d3a39';
      ctx!.lineWidth = 1.4;
      ctx!.stroke();

      // Electric-green packet pulse
      const u = (t * 0.52 + i * 0.23) % 1;
      const inv = 1 - u;
      const px =
        inv * inv * inv * (ag.x + 62) +
        3 * inv * inv * u * (ag.x + 112) +
        3 * inv * u * u * (core.x - 102) +
        u * u * u * (core.x - 62);
      const py =
        inv * inv * inv * ag.y +
        3 * inv * inv * u * ag.y +
        3 * inv * u * u * core.y +
        u * u * u * core.y;

      ctx!.beginPath();
      ctx!.arc(px, py, 3.6, 0, Math.PI * 2);
      ctx!.fillStyle = '#00d992';
      ctx!.fill();
    });

    // Links: Core -> Services
    services.forEach((sv, i) => {
      ctx!.beginPath();
      ctx!.moveTo(core.x + 62, core.y);
      ctx!.bezierCurveTo(core.x + 104, core.y, sv.x - 108, sv.y, sv.x - 68, sv.y);
      ctx!.strokeStyle = 'rgba(0, 217, 146, 0.35)';
      ctx!.lineWidth = 1.5;
      ctx!.stroke();

      const u = (t * 0.65 + i * 0.31) % 1;
      const inv = 1 - u;
      const px =
        inv * inv * inv * (core.x + 62) +
        3 * inv * inv * u * (core.x + 104) +
        3 * inv * u * u * (sv.x - 108) +
        u * u * u * (sv.x - 68);
      const py =
        inv * inv * inv * core.y +
        3 * inv * inv * u * core.y +
        3 * inv * u * u * sv.y +
        u * u * u * sv.y;

      ctx!.beginPath();
      ctx!.arc(px, py, 3.8, 0, Math.PI * 2);
      ctx!.fillStyle = '#2fd6a1';
      ctx!.fill();
    });

    // Draw Agent Nodes
    agents.forEach((ag) => {
      ctx!.fillStyle = '#1a1a1a';
      ctx!.strokeStyle = '#3d3a39';
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.roundRect(ag.x - 62, ag.y - 19, 124, 38, 6);
      ctx!.fill();
      ctx!.stroke();

      ctx!.fillStyle = '#00d992';
      ctx!.beginPath();
      ctx!.arc(ag.x - 48, ag.y, 3, 0, Math.PI * 2);
      ctx!.fill();

      ctx!.fillStyle = '#f2f2f2';
      ctx!.font = '500 12px "JetBrains Mono", monospace';
      ctx!.fillText(ag.name, ag.x - 38, ag.y + 4);
    });

    // Draw Center Core Node (2px electric green border)
    ctx!.fillStyle = '#101010';
    ctx!.strokeStyle = '#00d992';
    ctx!.lineWidth = 2;
    ctx!.beginPath();
    ctx!.roundRect(core.x - 62, core.y - 34, 124, 68, 8);
    ctx!.fill();
    ctx!.stroke();

    ctx!.fillStyle = '#ffffff';
    ctx!.font = '700 12px "JetBrains Mono", monospace';
    ctx!.textAlign = 'center';
    ctx!.fillText(core.name, core.x, core.y - 4);
    ctx!.fillStyle = '#00d992';
    ctx!.font = '500 10.5px "JetBrains Mono", monospace';
    ctx!.fillText(core.sub, core.x, core.y + 16);
    ctx!.textAlign = 'left';

    // Draw Service Nodes
    services.forEach((sv) => {
      ctx!.fillStyle = '#1a1a1a';
      ctx!.strokeStyle = '#3d3a39';
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.roundRect(sv.x - 68, sv.y - 25, 136, 50, 6);
      ctx!.fill();
      ctx!.stroke();

      ctx!.fillStyle = '#ffffff';
      ctx!.font = '600 11.5px "JetBrains Mono", monospace';
      ctx!.fillText(sv.name, sv.x - 56, sv.y - 3);
      ctx!.fillStyle = '#2fd6a1';
      ctx!.font = '400 10.5px "JetBrains Mono", monospace';
      ctx!.fillText(sv.sub, sv.x - 56, sv.y + 14);
    });
  }

  mountCanvasLoop(canvas, ({ elapsedMs }) => draw(elapsedMs), { initialTimeMs: 1100 });
}

/* -------------------------------------------------------------------------- */
/* 2. PolyStrata MoE + BasinKV Telemetry Deck                                 */
/* -------------------------------------------------------------------------- */
interface VaTier {
  title: string;
  speed: number;
  dflashSpeed?: number;
  note: string;
  dflashNote?: string;
  ctx: string;
  vram: string;
  ram: string;
  hotCount: number;
  warmCount: number;
  log: string;
}

const VA_TIERS: Record<string, VaTier> = {
  '8gb': {
    title: 'Qwen4-35B-A3B · 消费级 8 GB 显存 + BasinKV 128K',
    speed: 94.0,
    note: '8 GB 显存实测 82–94 tok/s @ 128K 上下文',
    ctx: '128K',
    vram: '7.4 GB',
    ram: '14.6 GB',
    hotCount: 28,
    warmCount: 24,
    log: '[polystrata] 8GB tier · BasinKV sparse=74% · 82-94 tok/s sustained',
  },
  '12gb': {
    title: 'Qwen3.8-Flash-Next (125B) · RTX 3060 12 GB + 64 GB RAM',
    speed: 45.5,
    note: 'RTX 3060 12 GB + 64 GB RAM 稳态实测 45.5 tok/s',
    ctx: '128K',
    vram: '11.4 GB',
    ram: '48.2 GB',
    hotCount: 22,
    warmCount: 30,
    log: '[polystrata] 125B MoE · hot=VRAM(22) warm=RAM(30) cold=NVMe(12) · zero stall',
  },
  '24gb': {
    title: 'Qwen4-35B-A3B · RTX 4090 D 24 GB + BasinKV 256K',
    speed: 191.0,
    dflashSpeed: 399.0,
    note: 'RTX 4090 D 24 GB · 131–191 tok/s @ 256K',
    dflashNote: 'DFlash2 投机解码已激活 · 峰值 399 tok/s @ 256K',
    ctx: '256K',
    vram: '21.8 GB',
    ram: '18.0 GB',
    hotCount: 44,
    warmCount: 15,
    log: '[polystrata] 4090D 24GB · DFlash2 speculative draft ready · 256K BasinKV',
  },
  m5: {
    title: 'Qwen4-35B-A3B · Apple M5 Ultra 统一内存',
    speed: 105.0,
    note: 'Apple M5 Ultra 256K 上下文稳态 105 tok/s',
    ctx: '256K',
    vram: '统一内存池',
    ram: '零拷贝直通',
    hotCount: 48,
    warmCount: 14,
    log: '[polystrata] Apple M5 Ultra · unified memory bandwidth locked at 105 tok/s',
  },
};

function initPolyStrata() {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('#polystrata .va-tab-btn'));
  const dflashBtn = document.getElementById('va-dflash-btn') as HTMLButtonElement | null;
  const dflashState = document.getElementById('va-dflash-state');
  const titleEl = document.getElementById('va-poly-title');
  const speedEl = document.getElementById('va-poly-speed');
  const noteEl = document.getElementById('va-poly-note');
  const ctxEl = document.getElementById('va-poly-ctx');
  const vramEl = document.getElementById('va-poly-vram');
  const ramEl = document.getElementById('va-poly-ram');
  const logEl = document.getElementById('va-poly-log');
  const canvas = document.getElementById('va-poly-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');

  let activeTier = '12gb';
  let dflashOn = false;
  let currentSpeed = 45.5;

  function sync() {
    const tier = VA_TIERS[activeTier];
    const hasDflash = Boolean(tier.dflashSpeed);
    if (!hasDflash) dflashOn = false;

    if (dflashBtn && dflashState) {
      dflashBtn.disabled = !hasDflash;
      dflashBtn.classList.toggle('is-on', dflashOn);
      dflashBtn.setAttribute('aria-pressed', String(dflashOn));
      dflashState.textContent = dflashOn ? 'ON · 399' : hasDflash ? 'OFF' : 'N/A';
    }

    const targetSpeed = dflashOn && tier.dflashSpeed ? tier.dflashSpeed : tier.speed;
    if (titleEl) titleEl.textContent = tier.title;
    if (noteEl) noteEl.textContent = dflashOn && tier.dflashNote ? tier.dflashNote : tier.note;
    if (ctxEl) ctxEl.textContent = tier.ctx;
    if (vramEl) vramEl.textContent = tier.vram;
    if (ramEl) ramEl.textContent = tier.ram;
    if (logEl) logEl.textContent = dflashOn ? '[dflash2] speculative accept=92.4% · 399 tok/s @ 256K' : tier.log;

    if (speedEl) {
      if (prefersReduced) {
        currentSpeed = targetSpeed;
        speedEl.textContent = targetSpeed % 1 === 0 ? targetSpeed.toFixed(0) : targetSpeed.toFixed(1);
      } else {
        const obj = { v: currentSpeed };
        gsap.to(obj, {
          v: targetSpeed,
          duration: 0.5,
          ease: 'power2.out',
          onUpdate: () => {
            currentSpeed = obj.v;
            speedEl.textContent = obj.v % 1 === 0 ? obj.v.toFixed(0) : obj.v.toFixed(1);
          },
        });
      }
    }
  }

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTier = btn.dataset.tier || '12gb';
      btns.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      if (activeTier === '24gb') dflashOn = true;
      sync();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    if (!VA_TIERS[activeTier].dflashSpeed) return;
    dflashOn = !dflashOn;
    sync();
  });

  sync();

  if (!canvas || !ctx) return;

  function renderCanvas(elapsedMs: number) {
    const t = elapsedMs / 1000;
    const tier = VA_TIERS[activeTier];
    const w = canvas!.width;
    const h = canvas!.height;
    ctx!.clearRect(0, 0, w, h);

    // Background grid
    ctx!.strokeStyle = '#1f1e1d';
    ctx!.lineWidth = 1;
    for (let x = 24; x < w; x += 40) {
      ctx!.beginPath();
      ctx!.moveTo(x, 12);
      ctx!.lineTo(x, h - 12);
      ctx!.stroke();
    }
    for (let y = 24; y < h; y += 36) {
      ctx!.beginPath();
      ctx!.moveTo(12, y);
      ctx!.lineTo(w - 12, y);
      ctx!.stroke();
    }

    // Left 64-Expert Allocation Matrix (8x8)
    ctx!.fillStyle = '#8b949e';
    ctx!.font = '600 11px "JetBrains Mono", monospace';
    ctx!.fillText('64-EXPERT POLYSTRATA MATRIX', 24, 30);

    const speedMult = dflashOn ? 2.5 : 1.0;
    const cellW = 36;
    const cellH = 26;
    for (let i = 0; i < 64; i++) {
      const col = i % 8;
      const row = Math.floor(i / 8);
      const cx = 24 + col * (cellW + 6);
      const cy = 44 + row * (cellH + 6);
      const wave = 0.55 + 0.45 * Math.sin(t * 3.6 * speedMult + i * 0.45);

      if (i < tier.hotCount) {
        ctx!.fillStyle = `rgba(0, 217, 146, ${(0.45 + 0.55 * wave).toFixed(2)})`;
      } else if (i < tier.hotCount + tier.warmCount) {
        ctx!.fillStyle = `rgba(16, 185, 129, ${(0.18 + 0.25 * wave).toFixed(2)})`;
      } else {
        ctx!.fillStyle = '#242322';
      }

      ctx!.beginPath();
      ctx!.roundRect(cx, cy, cellW, cellH, 4);
      ctx!.fill();

      ctx!.fillStyle = i < tier.hotCount ? '#101010' : '#8b949e';
      ctx!.font = '500 9.5px "JetBrains Mono", monospace';
      ctx!.fillText(`E${String(i + 1).padStart(2, '0')}`, cx + 8, cy + 16);
    }

    // Right BasinKV Oscilloscope Curve
    const bx = 384;
    const by = 44;
    const bw = 332;
    const bh = 246;
    ctx!.fillStyle = '#151515';
    ctx!.strokeStyle = '#3d3a39';
    ctx!.lineWidth = 1;
    ctx!.beginPath();
    ctx!.roundRect(bx, by, bw, bh, 6);
    ctx!.fill();
    ctx!.stroke();

    ctx!.fillStyle = '#00d992';
    ctx!.font = '600 11px "JetBrains Mono", monospace';
    ctx!.fillText(`BASINKV SPARSE RETENTION (${tier.ctx})`, bx + 16, by + 24);

    // Draw Dense KV reference line
    ctx!.strokeStyle = '#3d3a39';
    ctx!.setLineDash([4, 4]);
    ctx!.beginPath();
    ctx!.moveTo(bx + 18, by + 64);
    ctx!.lineTo(bx + bw - 18, by + 64);
    ctx!.stroke();
    ctx!.setLineDash([]);
    ctx!.fillStyle = '#8b949e';
    ctx!.font = '400 10px "JetBrains Mono", monospace';
    ctx!.fillText('DENSE KV (OOM RISK)', bx + 18, by + 56);

    // Draw BasinKV Sparse U-Curve
    ctx!.beginPath();
    for (let s = 0; s <= 60; s++) {
      const u = s / 60;
      const px = bx + 18 + u * (bw - 36);
      const uShape = 0.14 + 0.72 * Math.exp(-u * 6.5) + 0.76 * Math.exp(-(1 - u) * 5.6);
      const pulse = Math.sin(u * 18 + t * 2.5 * speedMult) * 0.025;
      const py = by + bh - 34 - Math.min(0.95, uShape + pulse) * 140;
      if (s === 0) ctx!.moveTo(px, py);
      else ctx!.lineTo(px, py);
    }
    ctx!.strokeStyle = '#00d992';
    ctx!.lineWidth = 2.4;
    ctx!.stroke();

    ctx!.lineTo(bx + bw - 18, by + bh - 32);
    ctx!.lineTo(bx + 18, by + bh - 32);
    ctx!.closePath();
    ctx!.fillStyle = 'rgba(0, 217, 146, 0.12)';
    ctx!.fill();

    ctx!.fillStyle = '#bdbdbd';
    ctx!.font = '500 10px "JetBrains Mono", monospace';
    ctx!.fillText('SINK TOKENS', bx + 18, by + bh - 14);
    ctx!.fillText('EVICTED COLD', bx + 124, by + bh - 14);
    ctx!.fillText('RECENT WINDOW', bx + 226, by + bh - 14);
  }

  mountCanvasLoop(canvas, ({ elapsedMs }) => renderCanvas(elapsedMs), { initialTimeMs: 1000 });
}

/* -------------------------------------------------------------------------- */
/* 3. Privacy Airlock + Air-Gap 0 B                                           */
/* -------------------------------------------------------------------------- */
const VA_SCENARIOS: Record<string, { input: string; masked: string; out: string; gap: string }> = {
  apikey: {
    input: `curl -H "Authorization: Bearer <span class="va-hl-secret">sk-live-88f4c19a7e20d5b1</span>" https://billing.internal/v2/usage`,
    masked: `curl -H "Authorization: Bearer <span class="va-hl-mask">[VAULT_KEY_01]</span>" https://billing.internal/v2/usage`,
    out: `SSE 原位还原完成：<span class="va-hl-secret">sk-live-88f4c19a7e20d5b1</span> 仅存于易失 RAM，零落盘。`,
    gap: `[AIR-GAP 0 B] 四进程公网硬阻断：由本地 PolyStrata 125B 直接响应，外发字节 = 0 B。`,
  },
  ip: {
    input: `诊断数据库主节点 <span class="va-hl-secret">10.24.8.19</span> 连接池耗尽原因，并生成热修复迁移脚本。`,
    masked: `诊断数据库主节点 <span class="va-hl-mask">[INTERNAL_IP_01]</span> 连接池耗尽原因，并生成热修复迁移脚本。`,
    out: `已为 <span class="va-hl-secret">10.24.8.19</span> 还原连接串与 SQL 补丁，通过 Herdr-Core Diff 预览。`,
    gap: `[AIR-GAP 0 B] 内网 IP 10.24.8.19 零离机：纯本地引擎完成诊断，公网流量 = 0 B。`,
  },
  codename: {
    input: `汇总 <span class="va-hl-secret">Project-Kestrel-2026</span> 架构评审，并触发 <span class="va-hl-secret">Fill-Not-Reveal</span> 代填 CI 令牌。`,
    masked: `汇总 <span class="va-hl-mask">[SECRET_PROJ_07]</span> 架构评审，并触发 <span class="va-hl-mask">[CRED_PROXY_FILL]</span> 代填 CI 令牌。`,
    out: `已还原 <span class="va-hl-secret">Project-Kestrel-2026</span> 写入 Memory Wiki；模型从未接触明文凭据。`,
    gap: `[AIR-GAP 0 B] 全流程本地闭环执行，凭据金库零暴露，公网出站 = 0 B。`,
  },
};

function initAirlock() {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('#airlock .va-tab-btn'));
  const gapBtn = document.getElementById('va-airgap-btn');
  const gapText = document.getElementById('va-airgap-text');
  const gapBytes = document.getElementById('va-airgap-bytes');
  const pipe = document.getElementById('va-airlock-pipeline');
  const inEl = document.getElementById('va-air-in');
  const midEl = document.getElementById('va-air-mid');
  const outEl = document.getElementById('va-air-out');
  const midEyebrow = document.getElementById('va-mid-eyebrow');
  const midPill = document.getElementById('va-mid-pill');
  const midTitle = document.getElementById('va-mid-title');
  const b1 = document.getElementById('va-bridge-1');
  const b2 = document.getElementById('va-bridge-2');
  const auditBytes = Array.from(document.querySelectorAll<HTMLElement>('.va-audit-b'));
  const auditStats = Array.from(document.querySelectorAll<HTMLElement>('.va-audit-s'));

  let active = 'apikey';
  let locked = false;

  function render() {
    const sc = VA_SCENARIOS[active];
    if (inEl) inEl.innerHTML = sc.input;
    if (midEl) midEl.innerHTML = locked ? sc.gap : sc.masked;
    if (outEl) outEl.innerHTML = sc.out;

    pipe?.classList.toggle('is-locked', locked);
    gapBtn?.classList.toggle('is-locked', locked);
    gapBtn?.setAttribute('aria-pressed', String(locked));

    if (gapText) gapText.textContent = locked ? 'Air-Gap 0 B 四进程硬锁：LOCKED' : 'Air-Gap 0 B 四进程硬锁：OFF';
    if (gapBytes) gapBytes.textContent = locked ? 'OUTBOUND: 0 B' : 'OUTBOUND: 1.4 KB';
    if (midEyebrow) midEyebrow.textContent = locked ? '02 // AIR-GAP 0 B SHIELD' : '02 // CLOUD WIRE PAYLOAD';
    if (midPill) midPill.textContent = locked ? '0 B BLOCKED' : 'MASKED';
    if (midTitle) midTitle.textContent = locked ? '四进程公网出站已归零切断' : '公网出站占位符载荷';
    if (b1) b1.textContent = locked ? '0 B CUT' : 'SCRUB →';
    if (b2) b2.textContent = locked ? 'LOCAL OK' : '← SSE';

    auditBytes.forEach((el) => {
      el.textContent = locked ? el.dataset.gap || '0 B' : el.dataset.norm || '0 B';
    });
    auditStats.forEach((el) => {
      const label = locked ? el.dataset.gap || '0 B LOCKED' : el.dataset.norm || 'OK';
      el.innerHTML = `<span class="va-status-green">${label}</span>`;
    });
  }

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      active = b.dataset.sc || 'apikey';
      btns.forEach((x) => {
        x.classList.toggle('is-active', x === b);
        x.setAttribute('aria-selected', String(x === b));
      });
      render();
    });
  });

  gapBtn?.addEventListener('click', () => {
    locked = !locked;
    render();
  });

  render();
}

/* -------------------------------------------------------------------------- */
/* 4. 6 Verified Hardware Tiers                                               */
/* -------------------------------------------------------------------------- */
const VA_HW = [
  { vendor: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: '31.5', equiv: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: '53.4', equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: '54.2', equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: '53.9', equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: '53.9', equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: '58.8', equiv: '≈ Claude Opus 4.6', featured: true },
];

function initBenchmarks() {
  const grid = document.getElementById('va-hw-grid');
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('#benchmarks .va-tab-btn'));
  if (!grid) return;

  function render(filter: string) {
    const rows = filter === 'all' ? VA_HW : VA_HW.filter((r) => r.vendor === filter);
    grid!.innerHTML = rows
      .map((r) => {
        const pct = Math.round((r.speed / 128.5) * 100);
        return `
          <article class="va-hw-card ${r.featured ? 'is-featured' : ''}">
            <div class="va-hw-top">
              <div class="va-hw-name">${r.name}</div>
              <span class="va-hw-badge">${r.featured ? 'OPUS TIER' : r.vendor.toUpperCase()}</span>
            </div>
            <div class="va-hw-model">${r.model}</div>
            <div class="va-hw-speed">${r.speed} <small>tok/s</small></div>
            <div class="va-hw-bar"><div class="va-hw-bar-fill" style="width:${pct}%"></div></div>
            <div class="va-hw-foot">
              <span>SimplexAI ${r.score}</span>
              <strong>${r.equiv}</strong>
            </div>
          </article>
        `;
      })
      .join('');
  }

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      btns.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      render(btn.dataset.hw || 'all');
    });
  });

  render('all');
}

/* -------------------------------------------------------------------------- */
/* 5. Install Console + Ed25519 Dry-Run + SHA-256 Hash-Lock Approval          */
/* -------------------------------------------------------------------------- */
const VA_OS: Record<string, { meta: string; cmd: string; desc: string }> = {
  macos: {
    meta: 'MACOS APPLE SILICON (.DMG) · 免 sudo · 保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    desc: '支持 LINGERX_DRY_RUN=1 零副作用预检 · 强制 SHA-256 校验 · 升级完整保留 ~/.lingerx',
  },
  windows: {
    meta: 'WINDOWS X64 (SETUP.EXE / PORTABLE.ZIP) · 内置 PowerShell & Git Bash',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    desc: '无需 WSL · 免 UAC 管理员弹窗 · Ed25519 Fail-Closed 验签 · 保留 ~/.lingerx',
  },
  linux: {
    meta: 'LINUX X64 (.TAR.GZ / DOCKER COMPOSE) · 免 sudo',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    desc: '原生二进制 + Docker Compose 模板 · 支持 LINGERX_DRY_RUN=1 与 SHA-256 强校验',
  },
  mobile: {
    meta: 'ANDROID (.APK) + IOS TESTFLIGHT 伴侣端',
    cmd: 'lingerx pair --mobile --ed25519 --sha256-lock',
    desc: '手机端实时接收任务推送、远程审批 SHA-256 载荷哈希锁，并在 Browser Open Kitchen 接管。',
  },
};

async function sha256Hex(str: string): Promise<string> {
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0').repeat(8);
}

function initInstall() {
  const osBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('#install .va-tab-btn'));
  const metaEl = document.getElementById('va-os-meta');
  const cmdEl = document.getElementById('va-os-cmd');
  const descEl = document.getElementById('va-os-desc');
  const copyBtn = document.getElementById('va-copy-install');
  const dryBtn = document.getElementById('va-dryrun-btn');
  const dryOut = document.getElementById('va-dryrun-out');

  let curCmd = VA_OS.macos.cmd;

  osBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.os || 'macos';
      const d = VA_OS[k];
      osBtns.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      curCmd = d.cmd;
      if (metaEl) metaEl.textContent = d.meta;
      if (cmdEl) cmdEl.textContent = d.cmd;
      if (descEl) descEl.textContent = d.desc;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(curCmd);
    } catch {
      // ignore
    }
    copyBtn.textContent = 'Copied';
    setTimeout(() => (copyBtn.textContent = 'Copy'), 1400);
  });

  let timer: number | null = null;
  dryBtn?.addEventListener('click', () => {
    if (!dryOut) return;
    if (timer) window.clearInterval(timer);
    const lines = [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[worker] Cloudflare Edge Ed25519 Fail-Closed 验签通道已连接',
      '[pubkey] a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[verify] Ed25519 signature VALID · release=v0.13.0',
      '[sha256] archive checksum MATCH · no-sudo / no-uac',
      '[result] DRY_RUN=1 PASSED — 0 bytes modified on disk, ~/.lingerx preserved ✓',
    ];
    if (prefersReduced) {
      dryOut.textContent = lines.join('\n');
      return;
    }
    dryOut.textContent = lines[0];
    let i = 1;
    timer = window.setInterval(() => {
      if (i >= lines.length) {
        if (timer) window.clearInterval(timer);
        return;
      }
      dryOut.textContent += '\n' + lines[i++];
    }, 240);
  });

  // SHA-256 Approval Lock
  const basePayload = JSON.stringify(
    {
      op: 'outbound.webhook.dispatch',
      agent: 'claude-code',
      repo: 'oldwinter/linger',
      release: 'v0.13.0',
      bytes: 512,
    },
    null,
    2
  );
  const badPayload = basePayload.replace('512', '513');

  const card = document.getElementById('va-approval-card');
  const area = document.getElementById('va-payload-area') as HTMLTextAreaElement | null;
  const lockedEl = document.getElementById('va-hash-locked');
  const liveEl = document.getElementById('va-hash-live');
  const pill = document.getElementById('va-approval-pill');
  const msg = document.getElementById('va-approval-msg');
  const approveBtn = document.getElementById('va-approve-btn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('va-tamper-btn');
  const resetBtn = document.getElementById('va-reset-btn');

  let expected = '';
  let current = basePayload;

  async function update(approved = false) {
    if (!expected) expected = await sha256Hex(basePayload);
    const live = await sha256Hex(current);
    const tampered = live !== expected;

    if (area) area.value = current;
    if (lockedEl) lockedEl.textContent = expected;
    if (liveEl) liveEl.textContent = live;
    card?.classList.toggle('is-tampered', tampered);

    if (tampered) {
      if (pill) pill.textContent = 'TAMPERED · TRIPPED';
      if (msg) msg.textContent = '熔断阻断！检测到 1 字节篡改（512 → 513），SHA-256 哈希不匹配，已立即中止外发。';
      if (approveBtn) {
        approveBtn.disabled = true;
        approveBtn.textContent = '已熔断禁止放行';
      }
    } else if (approved) {
      if (pill) pill.textContent = 'APPROVED ✓';
      if (msg) msg.textContent = 'SHA-256 哈希核验一致，已完成一次性 Ed25519 审批签署放行。';
      if (approveBtn) {
        approveBtn.disabled = false;
        approveBtn.textContent = '已签署放行 ✓';
      }
    } else {
      if (pill) pill.textContent = 'PENDING';
      if (msg) msg.textContent = '哈希一致：可执行一次性签名放行，或测试 1 字节篡改熔断。';
      if (approveBtn) {
        approveBtn.disabled = false;
        approveBtn.textContent = '批准并签署外发';
      }
    }
  }

  approveBtn?.addEventListener('click', () => update(true));
  tamperBtn?.addEventListener('click', () => {
    current = badPayload;
    update(false);
  });
  resetBtn?.addEventListener('click', () => {
    current = basePayload;
    update(false);
  });

  update(false);
}

/* -------------------------------------------------------------------------- */
/* 6. GSAP ScrollTrigger Subtle Engineering Reveals                           */
/* -------------------------------------------------------------------------- */
function initScroll() {
  if (prefersReduced) return;

  gsap.utils.toArray<HTMLElement>('.va-card-feature, .va-metric-strip-item').forEach((el, idx) => {
    gsap.fromTo(
      el,
      { y: 14 },
      {
        y: 0,
        duration: 0.45,
        delay: (idx % 3) * 0.05,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      }
    );
  });

  gsap.utils.toArray<HTMLElement>('.va-meter-fill').forEach((bar) => {
    const w = bar.dataset.w || '50';
    gsap.fromTo(
      bar,
      { width: '0%' },
      {
        width: `${w}%`,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: { trigger: bar, start: 'top 92%', once: true },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroIde();
  initPolyStrata();
  initAirlock();
  initBenchmarks();
  initInstall();
  initScroll();
});

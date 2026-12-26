import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================================
   1. MONOCHROME CHIAROSCURO STUDIO CAMPAIGN CANVAS (Pure B&W Couture)
   ========================================================================= */
function initYslCampaignCanvas(): void {
  const canvas = document.getElementById('yslCampaignCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let t = 0;
  let raf = 0;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const render = () => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    // Architectural studio rim-light beams (strict monochrome grayscale)
    const beamX = w * 0.5 + Math.sin(t * 0.45) * w * 0.16;
    const beam = ctx.createLinearGradient(beamX - 180, 0, beamX + 180, h);
    beam.addColorStop(0, 'rgba(255, 255, 255, 0)');
    beam.addColorStop(0.46, 'rgba(255, 255, 255, 0.08)');
    beam.addColorStop(0.5, 'rgba(255, 255, 255, 0.22)');
    beam.addColorStop(0.54, 'rgba(255, 255, 255, 0.08)');
    beam.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, w, h);

    // Sculptural vertical couture pleats / obsidian prism ribs
    const ribs = 14;
    for (let i = 0; i < ribs; i++) {
      const frac = i / (ribs - 1);
      const x = w * 0.1 + frac * w * 0.8 + Math.sin(t * 0.6 + i * 0.45) * 6;
      const dist = Math.abs(x - beamX) / (w * 0.35);
      const alpha = Math.max(0.05, 0.36 - dist * 0.3);
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.lineWidth = i % 3 === 0 ? 1.2 : 0.6;
      ctx.beginPath();
      ctx.moveTo(x, h * 0.14);
      ctx.lineTo(x, h * 0.86);
      ctx.stroke();
    }

    // Precision architectural crosshair frame
    const padX = w * 0.12;
    const padY = h * 0.18;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1;
    ctx.strokeRect(padX, padY, w - padX * 2, h - padY * 2);

    // Horizontal laser scan hairline
    const scanY = padY + ((Math.sin(t * 0.7) + 1) / 2) * (h - padY * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.beginPath();
    ctx.moveTo(padX, scanY);
    ctx.lineTo(w - padX, scanY);
    ctx.stroke();

    if (!prefersReduced) {
      t += 0.014;
      raf = requestAnimationFrame(render);
    }
  };

  resize();
  render();
  window.addEventListener('resize', resize);
  window.addEventListener('pagehide', () => cancelAnimationFrame(raf));
}

/* =========================================================================
   2. POLYSTRATA MOE + BASINKV (MONOCHROME ARCHITECTURAL LOOM)
   ========================================================================= */
interface YslTier {
  id: string;
  label: string;
  hw: string;
  model: string;
  tok: string;
  ctx: string;
  vram: string;
  cap: string;
  hot: number;
  warm: number;
  cold: number;
  note: string;
  basin: number[];
  full: number[];
  maxGb: number;
}

const YSL_TIERS: YslTier[] = [
  {
    id: 'gpu8',
    label: '8 GB · 128K',
    hw: '8 GB VRAM + 32 GB RAM',
    model: 'QWEN4-35B-A3B · BASINKV',
    tok: '82–94 TOK/S',
    ctx: 'CONTEXT 128K',
    vram: '7.4 GB',
    cap: 'LIMIT 8 GB · CLOUD ¥0.00',
    hot: 46,
    warm: 42,
    cold: 12,
    note: '消费级 8 GB 显存启用 BASINKV 稀疏长上下文卸载，128K 吞吐稳定飙至 82–94 TOK/S，零云端 TOKEN 费。',
    basin: [4.2, 5.1, 5.9, 6.6, 7.1, 7.4],
    full: [4.4, 7.4, 11.0, 15.2, 19.8, 24.0],
    maxGb: 24,
  },
  {
    id: 'gpu12',
    label: '12 GB · 125B',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'QWEN3.8-FLASH-NEXT (125B)',
    tok: '45.5 TOK/S',
    ctx: '125B CLAUDE-TIER LOCAL',
    vram: '11.2 GB',
    cap: 'LIMIT 12 GB · CLOUD ¥0.00',
    hot: 34,
    warm: 54,
    cold: 12,
    note: 'RTX 3060 12 GB 协同 64 GB RAM，热专家驻留显存、温专家协同内存、冷专家零阻塞调入，125B 达 45.5 TOK/S。',
    basin: [7.8, 8.9, 9.8, 10.4, 10.9, 11.2],
    full: [8.0, 12.8, 18.8, 25.0, 31.8, 38.0],
    maxGb: 38,
  },
  {
    id: 'gpu24',
    label: '24 GB · 4090 D',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    model: 'QWEN4-35B-A3B + DFLASH2',
    tok: '399 TOK/S',
    ctx: '131–191 @ 256K / DFLASH2 PEAK',
    vram: '21.8 GB',
    cap: 'LIMIT 24 GB · DFLASH2',
    hot: 74,
    warm: 22,
    cold: 4,
    note: 'RTX 4090 D 24 GB 在 256K 上下文常规 131–191 TOK/S，开启 DFLASH2 投机解码峰值 399 TOK/S。',
    basin: [11.5, 14.2, 16.8, 18.9, 20.6, 21.8],
    full: [12.0, 21.5, 33.0, 45.0, 58.5, 72.0],
    maxGb: 72,
  },
  {
    id: 'm5ultra',
    label: 'APPLE M5 ULTRA',
    hw: 'APPLE M5 ULTRA UNIFIED',
    model: 'BASINKV 256K UNIFIED',
    tok: '105 TOK/S',
    ctx: 'STABLE @ 256K WINDOW',
    vram: '38.0 GB',
    cap: 'UNIFIED MEMORY · ¥0.00',
    hot: 68,
    warm: 30,
    cold: 2,
    note: 'APPLE M5 ULTRA 统一内存零拷贝直通，在 256K 超长上下文窗口下稳定维持 105 TOK/S。',
    basin: [22.0, 26.5, 30.2, 33.4, 36.1, 38.0],
    full: [23.0, 36.5, 52.5, 69.5, 88.5, 108.0],
    maxGb: 110,
  },
];

function initPolyStrata(): void {
  const bar = document.getElementById('polySelectorBar');
  const canvas = document.getElementById('yslPolyCanvas') as HTMLCanvasElement | null;
  if (!bar || !canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let active = YSL_TIERS[0];
  let w = 0;
  let h = 0;

  const pulses = Array.from({ length: 18 }, (_, i) => ({
    lane: i % 3,
    u: Math.random(),
    speed: 0.005 + Math.random() * 0.006,
  }));

  const drawBasin = (t: YslTier) => {
    const svg = document.getElementById('yslBasinSvg');
    if (!svg) return;
    const W = 420;
    const H = 176;
    const padL = 38;
    const padR = 14;
    const padT = 14;
    const padB = 26;
    const pw = W - padL - padR;
    const ph = H - padT - padB;
    const ticks = ['8K', '32K', '64K', '128K', '192K', '256K'];

    const mapPts = (arr: number[]) =>
      arr
        .map((v, idx) => {
          const x = padL + (idx / (arr.length - 1)) * pw;
          const y = padT + ph - Math.min(1, v / t.maxGb) * ph;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

    let grid = '';
    for (let i = 0; i <= 3; i++) {
      const y = padT + (i / 3) * ph;
      const gVal = Math.round(t.maxGb * (1 - i / 3));
      grid += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e5e5e5" stroke-width="1"/>`;
      grid += `<text x="${padL - 6}" y="${y + 4}" text-anchor="end" fill="#999999" font-size="9" font-family="JetBrains Mono, monospace">${gVal}G</text>`;
    }

    let xLbl = '';
    ticks.forEach((lbl, i) => {
      const x = padL + (i / (ticks.length - 1)) * pw;
      xLbl += `<text x="${x}" y="${H - 6}" text-anchor="middle" fill="#000000" font-size="9" font-family="JetBrains Mono, monospace">${lbl}</text>`;
    });

    svg.innerHTML = `
      ${grid}
      ${xLbl}
      <polyline points="${mapPts(t.full)}" fill="none" stroke="#999999" stroke-width="1.4" stroke-dasharray="4 4"/>
      <polyline points="${mapPts(t.basin)}" fill="none" stroke="#000000" stroke-width="2.2"/>
    `;
  };

  const selectTier = (tier: YslTier) => {
    active = tier;
    bar.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
      const on = b.dataset.tid === tier.id;
      b.className = on ? 'button-primary' : 'button-outline-square';
      b.setAttribute('aria-selected', String(on));
    });

    const setT = (id: string, val: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    const setW = (id: string, pct: number) => {
      const el = document.getElementById(id) as HTMLElement | null;
      if (el) el.style.width = `${pct}%`;
    };

    setT('polyHwSpec', tier.hw);
    setT('polyModelSpec', tier.model);
    setW('yslHotBar', tier.hot);
    setW('yslWarmBar', tier.warm);
    setW('yslColdBar', tier.cold);
    setT('yslHotPct', `${tier.hot}%`);
    setT('yslWarmPct', `${tier.warm}%`);
    setT('yslColdPct', `${tier.cold}%`);
    setT('yslTokVal', tier.tok);
    setT('yslCtxVal', tier.ctx);
    setT('yslVramVal', tier.vram);
    setT('yslCapVal', tier.cap);
    setT('yslPolyNote', tier.note);
    drawBasin(tier);
  };

  YSL_TIERS.forEach((tier) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.role = 'tab';
    btn.dataset.tid = tier.id;
    btn.textContent = tier.label;
    btn.addEventListener('click', () => selectTier(tier));
    bar.appendChild(btn);
  });

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const render = () => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    const sx = 42;
    const ex = w - 42;
    const midY = h * 0.5;
    const ys = [h * 0.22, h * 0.5, h * 0.78];
    const tags = [`GPU HOT ${active.hot}%`, `RAM WARM ${active.warm}%`, `NVME COLD ${active.cold}%`];
    const strokes = ['#ffffff', '#999999', '#555555'];

    // Architectural right-angle orthogonal bus routing (pure YSL geometry)
    ys.forEach((ly, i) => {
      ctx.strokeStyle = strokes[i];
      ctx.lineWidth = i === 0 ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(sx, midY);
      ctx.lineTo(w * 0.25, midY);
      ctx.lineTo(w * 0.25, ly);
      ctx.lineTo(w * 0.75, ly);
      ctx.lineTo(w * 0.75, midY);
      ctx.lineTo(ex, midY);
      ctx.stroke();
    });

    // Crisp square monochrome token pulses (drawn behind center label boxes)
    pulses.forEach((p) => {
      if (!prefersReduced) {
        const mult = p.lane === 0 ? 1.4 : p.lane === 1 ? 1.0 : 0.6;
        p.u = (p.u + p.speed * mult) % 1;
      }
      const ly = ys[p.lane];
      const px = w * 0.25 + p.u * (w * 0.5);
      ctx.fillStyle = p.lane === 0 ? '#ffffff' : p.lane === 1 ? '#bbbbbb' : '#777777';
      ctx.fillRect(px - 3, ly - 3, 6, 6);
    });

    // Square center label boxes on top of pulses so typography is always razor-sharp
    ys.forEach((ly, i) => {
      const bw = 124;
      const bh = 24;
      ctx.fillStyle = '#000000';
      ctx.fillRect(w * 0.5 - bw / 2, ly - bh / 2, bw, bh);
      ctx.strokeStyle = strokes[i];
      ctx.strokeRect(w * 0.5 - bw / 2, ly - bh / 2, bw, bh);
      ctx.fillStyle = '#ffffff';
      ctx.font = '400 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(tags[i], w * 0.5, ly + 3.5);
    });

    // Square Gate & Out blocks
    const drawSq = (x: number, y: number, txt: string) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 28, y - 14, 56, 28);
      ctx.fillStyle = '#000000';
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(txt, x, y + 3);
    };

    drawSq(sx, midY, 'MOE');
    drawSq(ex, midY, 'OUT');

    if (!prefersReduced) {
      requestAnimationFrame(render);
    }
  };

  selectTier(YSL_TIERS[0]);
  resize();
  render();
  window.addEventListener('resize', resize);
}

/* =========================================================================
   3. PRIVACY AIRLOCK SANDBOX + AIR-GAP 0 B LOCK
   ========================================================================= */
const YSL_SCENARIOS = [
  {
    id: 'key',
    label: '01 · API KEY',
    desc: '生产支付网关排障 · 包含真实 API KEY 密钥。',
    ms: '0.35 MS',
    raw: '排查结算网关超时，凭证 <span class="redact-raw">sk-live-9f8a7c2e41b09d55e1</span>，请生成重试补丁。',
    cloud: '排查结算网关超时，凭证 <span class="redact-mask">[MASK_KEY_01]</span>，请生成重试补丁。',
    restored: '已生成重试补丁并原位还原 <span class="redact-raw">sk-live-9f8a7c2e41b09d55e1</span>（原词零离机）。',
    local: '【AIR-GAP 0 B 纯本地模式】四进程纯离线完成补丁生成，公网出站字节严格归零。',
  },
  {
    id: 'ip',
    label: '02 · IP 10.24.8.19',
    desc: '核心数据库主从延迟诊断 · 涉及私网拓扑 IP。',
    ms: '0.28 MS',
    raw: '核查 <span class="redact-raw">10.24.8.19:5432</span> WAL 同步积压并比对 <span class="redact-raw">10.24.8.22</span> 备库。',
    cloud: '核查 <span class="redact-mask">[MASK_IP_A]:5432</span> WAL 同步积压并比对 <span class="redact-mask">[MASK_IP_B]</span> 备库。',
    restored: '请在 <span class="redact-raw">10.24.8.19:5432</span> 调优 WAL 并发并校验 <span class="redact-raw">10.24.8.22</span> LSN。',
    local: '【AIR-GAP 0 B 纯本地模式】已于本机完成 10.24.8.19 诊断建议，无任何公网出站。',
  },
  {
    id: 'proj',
    label: '03 · CODENAME',
    desc: '未公开收购与架构评审纪要 · 自动屏蔽项目代号。',
    ms: '0.40 MS',
    raw: '整理 <span class="redact-raw">Project-Helios-M4</span> 与 <span class="redact-raw">Northstar-Labs</span> Q4 保密条款。',
    cloud: '整理 <span class="redact-mask">[MASK_PROJ_01]</span> 与 <span class="redact-mask">[MASK_ORG_02]</span> Q4 保密条款。',
    restored: '已完成 <span class="redact-raw">Project-Helios-M4</span> 与 <span class="redact-raw">Northstar-Labs</span> 条款核验，待哈希审批。',
    local: '【AIR-GAP 0 B 纯本地模式】机密纪要仅存本地纯文本 WIKI，0 B 流出本机。',
  },
];

function initAirlock(): void {
  const tabs = document.getElementById('yslAirlockTabs');
  const lockBtn = document.getElementById('yslAirgapBtn');
  const replayBtn = document.getElementById('yslReplayBtn');
  const auditEl = document.getElementById('yslAuditList');
  const takeoverBtn = document.getElementById('yslTakeoverBtn');
  const takeoverCopy = document.getElementById('yslTakeoverCopy');
  if (!tabs || !lockBtn || !auditEl) return;

  let active = YSL_SCENARIOS[0];
  let locked = false;
  let takeover = false;

  const drawSvg = () => {
    const svg = document.getElementById('yslAirlockSvg');
    if (!svg) return;
    if (locked) {
      svg.innerHTML = `
        <rect x="8" y="28" width="78" height="100" fill="none" stroke="#ffffff" stroke-width="1.2"/>
        <text x="47" y="70" text-anchor="middle" fill="#ffffff" font-size="9" font-family="JetBrains Mono, monospace">LOCAL RAM</text>
        <text x="47" y="88" text-anchor="middle" fill="#cccccc" font-size="9" font-family="JetBrains Mono, monospace">4 PROCS</text>
        <line x1="86" y1="78" x2="118" y2="78" stroke="#ffffff" stroke-width="1" stroke-dasharray="3 3"/>
        <rect x="118" y="48" width="44" height="60" fill="#ffffff"/>
        <text x="140" y="76" text-anchor="middle" fill="#000000" font-size="10" font-weight="700" font-family="JetBrains Mono, monospace">0 B</text>
        <text x="140" y="90" text-anchor="middle" fill="#000000" font-size="8" font-family="JetBrains Mono, monospace">LOCK</text>
        <line x1="162" y1="78" x2="194" y2="78" stroke="#666666" stroke-width="1" stroke-dasharray="2 4"/>
        <rect x="194" y="38" width="78" height="80" fill="none" stroke="#666666" stroke-dasharray="3 3"/>
        <text x="233" y="75" text-anchor="middle" fill="#777777" font-size="9" font-family="JetBrains Mono, monospace">CLOUD</text>
        <text x="233" y="90" text-anchor="middle" fill="#999999" font-size="8" font-family="JetBrains Mono, monospace">SEVERED</text>
      `;
    } else {
      svg.innerHTML = `
        <rect x="8" y="28" width="76" height="100" fill="none" stroke="#ffffff" stroke-width="1.2"/>
        <text x="46" y="72" text-anchor="middle" fill="#ffffff" font-size="9" font-family="JetBrains Mono, monospace">VOLATILE</text>
        <text x="46" y="88" text-anchor="middle" fill="#cccccc" font-size="9" font-family="JetBrains Mono, monospace">RAM MAP</text>
        <line x1="84" y1="62" x2="196" y2="62" stroke="#ffffff" stroke-width="1.4"/>
        <line x1="196" y1="96" x2="84" y2="96" stroke="#999999" stroke-width="1.4"/>
        <text x="140" y="54" text-anchor="middle" fill="#ffffff" font-size="8.5" font-family="JetBrains Mono, monospace">[MASK_*] ONLY</text>
        <text x="140" y="110" text-anchor="middle" fill="#cccccc" font-size="8.5" font-family="JetBrains Mono, monospace">SSE RESTORE</text>
        <rect x="196" y="34" width="76" height="88" fill="none" stroke="#999999"/>
        <text x="234" y="74" text-anchor="middle" fill="#ffffff" font-size="9" font-family="JetBrains Mono, monospace">CLOUD API</text>
        <text x="234" y="90" text-anchor="middle" fill="#999999" font-size="8" font-family="JetBrains Mono, monospace">0 B RAW</text>
      `;
    }
  };

  const renderAudit = () => {
    const rows: [string, string][] = locked
      ? [
          ['LOCAL POLYSTRATA', '127.0.0.1 · ALLOW'],
          ['CLOUD MODEL API', '0 B · BLOCKED'],
          ['WEBHOOK / MAIL', '0 B · BLOCKED'],
          ['ED25519 UPDATE', '0 B · FROZEN'],
          ['TELEMETRY', '0 B · DISABLED'],
        ]
      : [
          ['LOCAL POLYSTRATA', '127.0.0.1 · PRIMARY'],
          ['MASKED CLOUD PAYLOAD', 'RAW 0 B'],
          ['WEBHOOK / MAIL', 'SHA-256 GATED'],
          ['ED25519 VERIFY', 'PINNED WORKER KEY'],
          ['TELEMETRY', '0 B · OFF'],
        ];
    auditEl.innerHTML = rows
      .map(([k, v]) => `<div class="audit-item"><span>${k}</span><span class="mono">${v}</span></div>`)
      .join('');
  };

  const sync = () => {
    tabs.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
      const on = b.dataset.sid === active.id;
      b.className = on ? 'button-primary' : 'button-text';
      b.setAttribute('aria-selected', String(on));
    });

    const setT = (id: string, val: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    const setH = (id: string, val: string) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = val;
    };

    setT('yslAirMs', locked ? '0.00 MS OUT' : active.ms);
    setT('yslAirDesc', active.desc);
    setH('yslRawBox', active.raw);

    if (locked) {
      setT('yslOutBytes', 'PUBLIC OUT 0 B');
      setT('yslCol3Head', '03 · AIR-GAP LOCAL OUTPUT');
      setT('yslCol3Tag', '0 B LOCKED');
      setT('yslCloudLbl', 'PUBLIC NETWORK GATE');
      setH('yslCloudBox', '<span class="redact-mask">BLOCKED · 0 BYTES SENT</span>');
      setT('yslFinalLbl', 'LOCAL 4-PROCESS REPLY');
      setH('yslRestoredBox', active.local);
    } else {
      setT('yslOutBytes', 'RAW OUT 0 B');
      setT('yslCol3Head', '03 · CLOUD → SSE RESTORE');
      setT('yslCol3Tag', 'REVERSIBLE');
      setT('yslCloudLbl', 'CLOUD PAYLOAD · 云端载荷');
      setH('yslCloudBox', active.cloud);
      setT('yslFinalLbl', 'SSE RESTORED · 本机还原');
      setH('yslRestoredBox', active.restored);
    }

    lockBtn.classList.toggle('is-locked', locked);
    lockBtn.setAttribute('aria-pressed', String(locked));
    lockBtn.textContent = locked ? 'AIR-GAP 0 B LOCK : ON' : 'AIR-GAP 0 B LOCK : OFF';
    setT('yslGateState', locked ? 'AIR-GAP 0 B ENGAGED · 4 PROCS LOCAL ONLY' : 'HYBRID AIRLOCK · MASKED TOKENS ONLY');
    drawSvg();
    renderAudit();
  };

  YSL_SCENARIOS.forEach((sc) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.role = 'tab';
    b.dataset.sid = sc.id;
    b.textContent = sc.label;
    b.addEventListener('click', () => {
      active = sc;
      sync();
    });
    tabs.appendChild(b);
  });

  lockBtn.addEventListener('click', () => {
    locked = !locked;
    sync();
  });

  replayBtn?.addEventListener('click', () => {
    const els = ['yslRawBox', 'yslCloudBox', 'yslRestoredBox']
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    if (!prefersReduced) {
      gsap.fromTo(els, { opacity: 0.35 }, { opacity: 1, duration: 0.3, stagger: 0.1 });
    }
  });

  takeoverBtn?.addEventListener('click', () => {
    takeover = !takeover;
    if (takeoverCopy) {
      takeoverCopy.textContent = takeover
        ? '【HUMAN CONTROL ACTIVE】代理已暂停键盘鼠标输入，你正在直接操作内置浏览器，完成后点击交还。'
        : '浏览器代理全程可见；高敏步骤支持一键 TAKE OVER 人工接管，处理完毕无缝交还。';
    }
    takeoverBtn.textContent = takeover ? 'RETURN TO AGENT · 交还代理' : 'TAKE OVER · 模拟人工接管';
  });

  sync();
}

/* =========================================================================
   4. BENCHMARKS TABLE + LOCOMO 95% + LINGER BENCHMARK
   ========================================================================= */
const ROWS = [
  { p: 'mac', hw: 'MAC 16 GB', model: 'SPARK-X2.6-4B Q4_K_M', tok: 41, score: 31.5, tier: '≈ GEMINI 2.5 PRO' },
  { p: 'mac', hw: 'MAC 24 GB', model: 'INKLING 2 MINI UD-IQ3_XXS', tok: 29.9, score: 53.4, tier: '≈ CLAUDE SONNET 4.6' },
  { p: 'mac', hw: 'MAC 32 GB', model: 'INKLING 2 MINI UD-Q4_K_M', tok: 30, score: 54.2, tier: '≈ CLAUDE SONNET 4.6' },
  { p: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'INKLING 2 MINI UD-Q3_K_XL', tok: 50, score: 53.9, tier: '≈ CLAUDE SONNET 4.6' },
  { p: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'INKLING 2 MINI UD-Q3_K_XL', tok: 68, score: 53.9, tier: '≈ CLAUDE SONNET 4.6' },
  { p: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'QWEN3.8-FLASH-NEXT GSQ-RCO IQ2_XS', tok: 128.5, score: 58.8, tier: '≈ CLAUDE OPUS 4.6' },
];

const LOCOMO = [
  { name: 'LINGERX MEMORY WIKI (LOCAL)', val: 95.0, top: true },
  { name: 'ZEP', val: 94.7, top: false },
  { name: 'MEM0', val: 92.5, top: false },
  { name: 'HINDSIGHT', val: 92.0, top: false },
  { name: 'GPT-4O-MINI', val: 72.9, top: false },
  { name: 'OPENAI MEMORY', val: 52.9, top: false },
];

const WORKFLOW = [
  { name: 'INKLING 2 MINI (RTX 5060 8 GB)', val: 55.6, extra: '20/36', top: true },
  { name: 'GPT-5.6-SOL', val: 41.7, extra: '15/36', top: false },
  { name: 'GPT-5.6-LUNA', val: 22.2, extra: '8/36', top: false },
];

function initBenchmarks(): void {
  const tbody = document.getElementById('yslBenchBody');
  const filterBar = document.getElementById('yslBenchFilter');
  const summary = document.getElementById('yslBenchSummary');
  const locomoEl = document.getElementById('yslLocomoBars');
  const wfEl = document.getElementById('yslWorkflowBars');
  if (!tbody || !filterBar) return;

  const render = (plat: string) => {
    const items = plat === 'all' ? ROWS : ROWS.filter((r) => r.p === plat);
    tbody.innerHTML = items
      .map(
        (r) => `
      <tr>
        <td class="label-bold">${r.hw}</td>
        <td class="mono">${r.model}</td>
        <td>
          <div class="ysl-bar-cell">
            <span class="mono" style="min-width:74px">${r.tok} TOK/S</span>
            <div class="ysl-bar-track"><div class="ysl-bar-fill" style="width:${Math.round((r.tok / 128.5) * 100)}%"></div></div>
          </div>
        </td>
        <td class="mono">${r.score}</td>
        <td>${r.tier}</td>
      </tr>`
      )
      .join('');

    const peak = Math.max(...items.map((i) => i.tok));
    const maxS = Math.max(...items.map((i) => i.score));
    if (summary) summary.textContent = `${items.length} TIERS · PEAK ${peak} TOK/S · SIMPLEXAI ${maxS}`;

    filterBar.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
      b.className = b.dataset.plat === plat ? 'button-primary' : 'button-text';
    });
  };

  filterBar.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
    b.addEventListener('click', () => render(b.dataset.plat || 'all'));
  });

  if (locomoEl) {
    locomoEl.innerHTML = LOCOMO.map(
      (d) => `
      <div>
        <div class="ysl-chart-head ${d.top ? 'label-bold' : 'label-reg'}">
          <span>${d.name}</span>
          <span class="mono">${d.val.toFixed(1)}%</span>
        </div>
        <div class="ysl-chart-track"><div class="ysl-chart-fill ${d.top ? 'is-top' : ''}" style="width:${d.val}%"></div></div>
      </div>`
    ).join('');
  }

  if (wfEl) {
    wfEl.innerHTML = WORKFLOW.map(
      (d) => `
      <div>
        <div class="ysl-chart-head ${d.top ? 'label-bold' : 'label-reg'}">
          <span>${d.name}</span>
          <span class="mono">${d.val.toFixed(1)}% (${d.extra})</span>
        </div>
        <div class="ysl-chart-track"><div class="ysl-chart-fill ${d.top ? 'is-top' : ''}" style="width:${Math.round((d.val / 65) * 100)}%"></div></div>
      </div>`
    ).join('');
  }

  render('all');
}

/* =========================================================================
   5. INSTALL FORM + DRY-RUN + SHA-256 APPROVAL SLIP
   ========================================================================= */
const PLATFORMS = [
  {
    id: 'macos',
    label: 'MACOS',
    shell: 'MACOS APPLE SILICON · ZSH / BASH · NO SUDO *',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'NATIVE .DMG · APPLE SILICON UNIFIED MEMORY · UPGRADE PRESERVES ~/.LINGERX',
  },
  {
    id: 'windows',
    label: 'WINDOWS',
    shell: 'WINDOWS X64 · POWERSHELL · NO UAC / NO WSL *',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: 'SETUP.EXE / PORTABLE.ZIP · BUILT-IN POWERSHELL & GIT BASH · NO WSL REQUIRED',
  },
  {
    id: 'linux',
    label: 'LINUX',
    shell: 'LINUX X64 · SH / DOCKER COMPOSE · NO SUDO *',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'NATIVE .TAR.GZ / DOCKER COMPOSE · MANDATORY SHA-256 VERIFICATION',
  },
  {
    id: 'mobile',
    label: 'MOBILE',
    shell: 'ANDROID .APK & IOS TESTFLIGHT · REMOTE APPROVAL *',
    cmd: 'https://lingerx.oldwinter.top (Android .apk / iOS TestFlight)',
    note: 'END-TO-END PAIRED WITH DESKTOP LIVE CENTER FOR REMOTE SHA-256 HASH APPROVAL',
  },
];

const ED25519_FP = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';
const GOOD_HASH = '9f4e2a18c7d3b60e551a89c4d2e7b10f63c8a912e4b7d019c5f28e64a8c1f02b';
const BAD_HASH = '9f4e2a18c7d3b60e551a89c4d2e7b10f63c8a912e4b7d019c5f28e64a8c1f02c';

function initInstallAndSlip(): void {
  const tabs = document.getElementById('yslInstallTabs');
  const shellLbl = document.getElementById('yslShellLabel');
  const cmdInput = document.getElementById('yslCmdInput') as HTMLInputElement | null;
  const pkgNotes = document.getElementById('yslPkgNotes');
  const copyBtn = document.getElementById('yslCopyCmdBtn');
  const dryBtn = document.getElementById('yslDryRunBtn');
  const dryBox = document.getElementById('yslDryRunBox');
  const fpCopyBtn = document.getElementById('yslCopyFpBtn');

  let active = PLATFORMS[0];
  let timer: number | null = null;

  const setP = (p: (typeof PLATFORMS)[number]) => {
    active = p;
    tabs?.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
      const on = b.dataset.pid === p.id;
      b.className = on ? 'button-primary' : 'button-outline-square';
      b.setAttribute('aria-selected', String(on));
    });
    if (shellLbl) shellLbl.textContent = p.shell;
    if (cmdInput) cmdInput.value = p.cmd;
    if (pkgNotes) pkgNotes.textContent = p.note;
  };

  if (tabs) {
    PLATFORMS.forEach((p) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.role = 'tab';
      b.dataset.pid = p.id;
      b.textContent = p.label;
      b.addEventListener('click', () => setP(p));
      tabs.appendChild(b);
    });
    setP(PLATFORMS[0]);
  }

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(active.cmd);
    } catch {
      // noop
    }
    copyBtn.textContent = 'COPIED · 已复制';
    window.setTimeout(() => {
      copyBtn.textContent = 'COPY COMMAND · 复制命令';
    }, 1800);
  });

  fpCopyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(ED25519_FP);
    } catch {
      // noop
    }
    fpCopyBtn.textContent = 'COPIED';
    window.setTimeout(() => {
      fpCopyBtn.textContent = 'COPY';
    }, 1800);
  });

  dryBtn?.addEventListener('click', () => {
    if (!dryBox) return;
    if (timer) window.clearInterval(timer);
    const lines = [
      `$ LINGERX_DRY_RUN=1 ${active.id === 'windows' ? 'irm install.ps1 | iex' : 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh'}`,
      `[DRY-RUN] ZERO SIDE-EFFECT PREFLIGHT · NO SUDO / NO UAC`,
      `[EDGE] CLOUDFLARE WORKER ED25519 FAIL-CLOSED VERIFICATION...`,
      `[OK] FINGERPRINT MATCH: ${ED25519_FP}`,
      `[OK] SHA-256 BINARY INTEGRITY VERIFIED · ~/.lingerx PRESERVED`,
      `[DONE] EXIT 0 · READY FOR PRODUCTION INSTALL`,
    ];
    dryBox.innerHTML = '';
    let i = 0;
    const step = () => {
      if (i < lines.length) {
        const div = document.createElement('div');
        div.textContent = lines[i];
        dryBox.appendChild(div);
        i++;
      } else if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    };
    step();
    timer = window.setInterval(step, prefersReduced ? 40 : 190);
  });

  // SHA-256 Approval Slip
  const slip = document.getElementById('yslApprovalSlip');
  const status = document.getElementById('yslApprovalStatus');
  const list = document.getElementById('yslPayloadList');
  const digest = document.getElementById('yslHashDigest');
  const feedback = document.getElementById('yslApprovalFeedback');
  const approveBtn = document.getElementById('yslApproveBtn');
  const tamperBtn = document.getElementById('yslTamperBtn');
  const resetBtn = document.getElementById('yslResetBtn');

  let tampered = false;

  const reset = () => {
    tampered = false;
    slip?.classList.remove('is-fused');
    if (status) {
      status.className = 'mono slip-status';
      status.textContent = 'PENDING · 0 B SENT';
    }
    if (list) {
      list.innerHTML = `
        <div class="ruled-spec-row"><span class="label-bold">ACTION</span><span class="mono">POST /MAIL/DISPATCH</span></div>
        <div class="ruled-spec-row"><span class="label-bold">RECIPIENT</span><span class="mono">ATELIER-CLIENT@MAISON.FR</span></div>
        <div class="ruled-spec-row"><span class="label-bold">PAYLOAD</span><span class="label-reg">Q4 本地算力压测摘要（0 条敏感密钥）</span></div>`;
    }
    if (digest) digest.textContent = GOOD_HASH;
    if (feedback) {
      feedback.className = 'slip-feedback';
      feedback.textContent = 'AWAITING OWNER VERIFICATION — 等待所有者核验 SHA-256 载荷摘要。';
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      if (feedback) {
        feedback.className = 'slip-feedback is-fused';
        feedback.textContent = 'FUSED · REJECTED — 载荷摘要末尾发生偏移（2B → 2C），拒绝放行。';
      }
      return;
    }
    if (status) {
      status.className = 'mono slip-status is-invert';
      status.textContent = 'APPROVED · HASH MATCH';
    }
    if (feedback) {
      feedback.className = 'slip-feedback';
      feedback.textContent = 'VERIFIED & DISPATCHED — SHA-256 逐位吻合，已批准放行并写入本机审计日志。';
    }
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    slip?.classList.add('is-fused');
    if (status) {
      status.className = 'mono slip-status is-invert';
      status.textContent = 'FUSED · 1-BYTE MISMATCH';
    }
    if (list) {
      list.innerHTML = `
        <div class="ruled-spec-row"><span class="label-bold">ACTION</span><span class="mono">POST /MAIL/DISPATCH</span></div>
        <div class="ruled-spec-row"><span class="label-bold">RECIPIENT</span><span class="mono">ATELIER-CLIENT@MAISON.RU [TAMPERED]</span></div>
        <div class="ruled-spec-row"><span class="label-bold">PAYLOAD</span><span class="label-reg">Q4 本地算力压测摘要（0 条敏感密钥）</span></div>`;
    }
    if (digest) digest.textContent = `${BAD_HASH} != LOCKED`;
    if (feedback) {
      feedback.className = 'slip-feedback is-fused';
      feedback.textContent = 'CIRCUIT BROKEN · 0 B SENT — 检测到 1 字节载荷篡改，SHA-256 哈希锁即刻熔断拦停。';
    }
  });

  resetBtn?.addEventListener('click', reset);
  reset();
}

/* =========================================================================
   6. MOBILE NAV & MINIMALIST GSAP SCROLL REVEALS
   ========================================================================= */
function initNavAndMotion(): void {
  const btn = document.getElementById('yslMenuBtn');
  const nav = document.getElementById('yslMobileNav');
  btn?.addEventListener('click', () => {
    const open = nav?.classList.toggle('is-open') ?? false;
    btn.setAttribute('aria-expanded', String(open));
  });
  nav?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      nav.classList.remove('is-open');
      btn?.setAttribute('aria-expanded', 'false');
    });
  });

  if (prefersReduced) return;

  gsap.utils.toArray<HTMLElement>('.gs-reveal').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 14, opacity: 0.94 },
      {
        y: 0,
        opacity: 1,
        duration: 0.55,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initYslCampaignCanvas();
  initPolyStrata();
  initAirlock();
  initBenchmarks();
  initInstallAndSlip();
  initNavAndMotion();
});

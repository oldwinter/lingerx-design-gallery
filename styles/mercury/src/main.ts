import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================================
   1. MERCURY LUMINOUS ORBITAL & FINGERPRINT LIGHT-TRAIL CANVAS
   ========================================================================= */
function initMercuryOrbCanvas(): void {
  const canvas = document.getElementById('mercuryOrbCanvas') as HTMLCanvasElement | null;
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

  const draw = () => {
    ctx.fillStyle = '#171721';
    ctx.fillRect(0, 0, w, h);

    // Soft nocturnal indigo & periwinkle atmospheric orbs
    const orb1X = w * 0.24 + Math.sin(t * 0.6) * 28;
    const orb1Y = h * 0.36 + Math.cos(t * 0.45) * 16;
    const g1 = ctx.createRadialGradient(orb1X, orb1Y, 10, orb1X, orb1Y, w * 0.38);
    g1.addColorStop(0, 'rgba(82, 102, 235, 0.34)');
    g1.addColorStop(0.5, 'rgba(156, 180, 232, 0.10)');
    g1.addColorStop(1, 'rgba(23, 23, 33, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const orb2X = w * 0.78 + Math.cos(t * 0.5) * 24;
    const orb2Y = h * 0.54 + Math.sin(t * 0.38) * 18;
    const g2 = ctx.createRadialGradient(orb2X, orb2Y, 8, orb2X, orb2Y, w * 0.34);
    g2.addColorStop(0, 'rgba(156, 180, 232, 0.28)');
    g2.addColorStop(0.55, 'rgba(82, 102, 235, 0.10)');
    g2.addColorStop(1, 'rgba(23, 23, 33, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    // Delicate concentric fingerprint/orbital ellipses
    const cx = w * 0.56;
    const cy = h * 0.48;
    for (let i = 0; i < 7; i++) {
      const rx = 90 + i * 54;
      const ry = 34 + i * 21;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, -0.14 + Math.sin(t * 0.25 + i * 0.2) * 0.03, 0, Math.PI * 2);
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(156, 180, 232, 0.14)' : 'rgba(82, 102, 235, 0.18)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Traveling luminous node along each ellipse
      const angle = t * (0.42 - i * 0.04) + i * 1.1;
      const px = cx + Math.cos(angle) * rx;
      const py = cy + Math.sin(angle) * ry;
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? '#9cb4e8' : '#5266eb';
      ctx.fill();
    }

    if (!prefersReduced) {
      t += 0.014;
      raf = requestAnimationFrame(draw);
    }
  };

  resize();
  draw();
  window.addEventListener('resize', resize);
  window.addEventListener('pagehide', () => cancelAnimationFrame(raf));
}

/* =========================================================================
   2. HERO QUICK COPY + ACCORDION
   ========================================================================= */
function initHeroAndAccordions(): void {
  const copyBtn = document.getElementById('heroCopyBtn');
  const cmdInput = document.getElementById('heroQuickCmd') as HTMLInputElement | null;
  copyBtn?.addEventListener('click', async () => {
    if (cmdInput) {
      try {
        await navigator.clipboard.writeText(cmdInput.value);
      } catch {
        // noop
      }
    }
    copyBtn.textContent = '已复制命令';
    window.setTimeout(() => {
      copyBtn.textContent = '复制一行命令';
    }, 1800);
  });

  const accRows = document.querySelectorAll<HTMLButtonElement>('#kernelAccordion .accordion-row');
  accRows.forEach((row) => {
    row.addEventListener('click', () => {
      const key = row.dataset.acc;
      accRows.forEach((r) => r.classList.remove('is-open'));
      document.querySelectorAll('#kernelAccordion .accordion-body').forEach((b) => b.classList.remove('is-open'));
      row.classList.add('is-open');
      const panel = document.querySelector(`[data-acc-panel="${key}"]`);
      panel?.classList.add('is-open');
    });
  });
}

/* =========================================================================
   3. POLYSTRATA MOE + BASINKV
   ========================================================================= */
interface TierSpec {
  id: string;
  label: string;
  hw: string;
  model: string;
  tok: string;
  tokSub: string;
  vram: string;
  vramSub: string;
  hot: number;
  warm: number;
  cold: number;
  desc: string;
  basin: number[];
  naive: number[];
  maxGb: number;
}

const TIERS: TierSpec[] = [
  {
    id: 'gpu8',
    label: '8 GB · 128K',
    hw: '消费级 8 GB VRAM + 32 GB RAM',
    model: 'Qwen4-35B-A3B · BasinKV',
    tok: '82–94',
    tokSub: 'tok/s @ 128K',
    vram: '7.4 GB',
    vramSub: '限额 8 GB · 云端费 ¥0.00',
    hot: 46,
    warm: 42,
    cold: 12,
    desc: '在 8 GB 消费级显存上开启 BasinKV 稀疏长上下文卸载，128K 对话吞吐稳定维持 82–94 tok/s，平滑避免显存溢出。',
    basin: [4.2, 5.1, 5.9, 6.6, 7.1, 7.4],
    naive: [4.4, 7.5, 11.2, 15.6, 20.1, 24.0],
    maxGb: 24,
  },
  {
    id: 'gpu12',
    label: '12 GB · 125B',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B)',
    tok: '45.5',
    tokSub: 'tok/s · 125B 旗舰大脑',
    vram: '11.2 GB',
    vramSub: '限额 12 GB · 云端费 ¥0.00',
    hot: 34,
    warm: 54,
    cold: 12,
    desc: '12 GB 显卡与 64 GB 内存协同，将高频热专家锁定在显存、温专家置入系统内存、冷专家零阻塞预取，实测 45.5 tok/s。',
    basin: [7.8, 8.9, 9.8, 10.4, 10.9, 11.2],
    naive: [8.0, 13.0, 19.0, 25.5, 32.0, 38.0],
    maxGb: 38,
  },
  {
    id: 'gpu24',
    label: '24 GB · 4090 D',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    model: 'Qwen4-35B-A3B + DFlash2',
    tok: '399',
    tokSub: 'tok/s 峰值 (常规 131–191 @ 256K)',
    vram: '21.8 GB',
    vramSub: '限额 24 GB · DFlash2 投机解码',
    hot: 74,
    warm: 22,
    cold: 4,
    desc: 'RTX 4090 D 24 GB 在 256K 上下文常规飙至 131–191 tok/s，启用 DFlash2 投机解码后峰值达 399 tok/s。',
    basin: [11.5, 14.2, 16.8, 18.9, 20.6, 21.8],
    naive: [12.0, 22.0, 34.0, 46.0, 59.0, 72.0],
    maxGb: 72,
  },
  {
    id: 'm5ultra',
    label: 'Apple M5 Ultra',
    hw: 'Apple Silicon M5 Ultra 统一内存',
    model: 'BasinKV 256K 统一内存协同',
    tok: '105',
    tokSub: 'tok/s @ 256K 持续输出',
    vram: '38.0 GB',
    vramSub: '统一内存零拷贝 · 全本地 ¥0.00',
    hot: 68,
    warm: 30,
    cold: 2,
    desc: 'Apple M5 Ultra 高带宽统一内存免去跨总线拷贝，在 256K 超长上下文窗口中稳态输出 105 tok/s。',
    basin: [22.0, 26.5, 30.2, 33.4, 36.1, 38.0],
    naive: [23.0, 37.0, 53.0, 70.0, 88.0, 108.0],
    maxGb: 110,
  },
];

function initPolyStrata(): void {
  const bar = document.getElementById('polyPillBar');
  const canvas = document.getElementById('polyFlowCanvas') as HTMLCanvasElement | null;
  if (!bar || !canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let active = TIERS[0];
  let w = 0;
  let h = 0;
  let phase = 0;

  const particles = Array.from({ length: 24 }, (_, idx) => ({
    lane: idx % 3,
    u: Math.random(),
    v: 0.004 + Math.random() * 0.005,
  }));

  const drawSvg = (tier: TierSpec) => {
    const svg = document.getElementById('basinChartSvg');
    if (!svg) return;
    const W = 460;
    const H = 184;
    const padL = 40;
    const padR = 14;
    const padT = 16;
    const padB = 28;
    const pw = W - padL - padR;
    const ph = H - padT - padB;
    const xTicks = ['8K', '32K', '64K', '128K', '192K', '256K'];

    const pts = (arr: number[]) =>
      arr
        .map((v, i) => {
          const x = padL + (i / (arr.length - 1)) * pw;
          const y = padT + ph - Math.min(1, v / tier.maxGb) * ph;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

    const basinPts = pts(tier.basin);
    const naivePts = pts(tier.naive);
    const areaPts = `${padL},${padT + ph} ${basinPts} ${padL + pw},${padT + ph}`;

    let grid = '';
    for (let i = 0; i <= 3; i++) {
      const y = padT + (i / 3) * ph;
      const gVal = Math.round(tier.maxGb * (1 - i / 3));
      grid += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(195,195,204,0.45)" stroke-width="1"/>`;
      grid += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="#554e7b" font-size="10" font-family="JetBrains Mono, monospace">${gVal}G</text>`;
    }

    let labels = '';
    xTicks.forEach((lbl, i) => {
      const x = padL + (i / (xTicks.length - 1)) * pw;
      labels += `<text x="${x}" y="${H - 8}" text-anchor="middle" fill="#554e7b" font-size="10" font-family="JetBrains Mono, monospace">${lbl}</text>`;
    });

    svg.innerHTML = `
      <defs>
        <linearGradient id="mercBasinGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#5266eb" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#9cb4e8" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      ${grid}
      ${labels}
      <polyline points="${naivePts}" fill="none" stroke="#9cb4e8" stroke-width="1.8" stroke-dasharray="5 4"/>
      <polygon points="${areaPts}" fill="url(#mercBasinGrad)"/>
      <polyline points="${basinPts}" fill="none" stroke="#5266eb" stroke-width="2.4" stroke-linejoin="round"/>
    `;
  };

  const applyTier = (tier: TierSpec) => {
    active = tier;
    bar.querySelectorAll<HTMLButtonElement>('button').forEach((btn) => {
      const on = btn.dataset.tid === tier.id;
      btn.className = on ? 'btn-primary' : 'btn-tint-light';
      btn.setAttribute('aria-selected', String(on));
    });

    const setT = (id: string, text: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };
    const setW = (id: string, pct: number) => {
      const el = document.getElementById(id) as HTMLElement | null;
      if (el) el.style.width = `${pct}%`;
    };

    setT('polyHwName', tier.hw);
    setT('polyModelLabel', tier.model);
    setT('hotPctText', `${tier.hot}%`);
    setT('warmPctText', `${tier.warm}%`);
    setT('coldPctText', `${tier.cold}%`);
    setW('hotBar', tier.hot);
    setW('warmBar', tier.warm);
    setW('coldBar', tier.cold);
    setT('polyTokNum', tier.tok);
    setT('polyTokSub', tier.tokSub);
    setT('polyVramNum', tier.vram);
    setT('polyVramSub', tier.vramSub);
    setT('polyTierDesc', tier.desc);
    drawSvg(tier);
  };

  TIERS.forEach((tier) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.role = 'tab';
    btn.dataset.tid = tier.id;
    btn.textContent = tier.label;
    btn.addEventListener('click', () => applyTier(tier));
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
    ctx.fillStyle = '#171721';
    ctx.fillRect(0, 0, w, h);

    const sx = Math.max(46, w * 0.12);
    const ex = w - Math.max(54, w * 0.14);
    const cy = h * 0.5;
    const ys = [h * 0.22, h * 0.5, h * 0.78];
    const cols = ['#5266eb', '#9cb4e8', '#c3c3cc'];
    const names = ['GPU HOT', 'RAM WARM', 'NVME COLD'];
    const pcts = [active.hot, active.warm, active.cold];

    ys.forEach((ly, i) => {
      ctx.beginPath();
      ctx.moveTo(sx, cy);
      ctx.bezierCurveTo(w * 0.32, cy, w * 0.36, ly, w * 0.5, ly);
      ctx.bezierCurveTo(w * 0.64, ly, w * 0.68, cy, ex, cy);
      ctx.strokeStyle = i === 0 ? 'rgba(82, 102, 235, 0.42)' : i === 1 ? 'rgba(156, 180, 232, 0.34)' : 'rgba(195, 195, 204, 0.22)';
      ctx.lineWidth = 1.6 + (pcts[i] / 100) * 3.5;
      ctx.stroke();

      // Pill badge in middle
      const bw = 114;
      const bh = 28;
      ctx.fillStyle = '#1e1e2a';
      ctx.strokeStyle = cols[i];
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(w * 0.5 - bw / 2, ly - bh / 2, bw, bh, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ededf3';
      ctx.font = '400 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${names[i]} ${pcts[i]}%`, w * 0.5, ly + 4);
    });

    particles.forEach((p) => {
      if (!prefersReduced) {
        const mult = p.lane === 0 ? 1.35 : p.lane === 1 ? 1.0 : 0.65;
        p.u = (p.u + p.v * mult) % 1;
      }
      const ly = ys[p.lane];
      let px: number;
      let py: number;
      if (p.u < 0.5) {
        const s = p.u * 2;
        px = sx + (w * 0.5 - sx) * s;
        py = cy + (ly - cy) * (s * s * (3 - 2 * s));
      } else {
        const s = (p.u - 0.5) * 2;
        px = w * 0.5 + (ex - w * 0.5) * s;
        py = ly + (cy - ly) * (s * s * (3 - 2 * s));
      }
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = cols[p.lane];
      ctx.fill();
    });

    // Endpoint circles
    const drawOrbNode = (x: number, y: number, title: string, sub: string) => {
      ctx.beginPath();
      ctx.arc(x, y, 26, 0, Math.PI * 2);
      ctx.fillStyle = '#1e1e2a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(156, 180, 232, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#ededf3';
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(title, x, y - 2);
      ctx.fillStyle = '#9cb4e8';
      ctx.font = '400 9px "JetBrains Mono", monospace';
      ctx.fillText(sub, x, y + 11);
    };

    drawOrbNode(sx, cy, 'MOE', 'GATE');
    drawOrbNode(ex, cy, active.tok, 'TOK/S');

    if (!prefersReduced) {
      phase += 0.02;
      void phase;
      requestAnimationFrame(render);
    }
  };

  applyTier(TIERS[0]);
  resize();
  render();
  window.addEventListener('resize', resize);
}

/* =========================================================================
   4. PRIVACY AIRLOCK NIGHT VAULT
   ========================================================================= */
interface VaultScenario {
  id: string;
  label: string;
  desc: string;
  ms: string;
  raw: string;
  cloud: string;
  restored: string;
  airgapReply: string;
}

const VAULT_SCENARIOS: VaultScenario[] = [
  {
    id: 'key',
    label: '场景 1 · API 密钥',
    desc: '支付清算接口调试，包含真实生产 API Key 凭证。',
    ms: '0.36 ms',
    raw: '核对清算回调失败，密钥 <span class="hl-secret">sk-live-9f8a7c2e41b09d55e1</span>，请生成幂等重试代码。',
    cloud: '核对清算回调失败，密钥 <span class="hl-mask">[MASK_KEY_01]</span>，请生成幂等重试代码。',
    restored: '已生成幂等重试模块并原位注入 <span class="hl-restored">sk-live-9f8a7c2e41b09d55e1</span>（原词零离机）。',
    airgapReply: '【Air-Gap 0 B 纯本地推理】四进程纯离线完成代码生成，公网出站字节严格归零。',
  },
  {
    id: 'ip',
    label: '场景 2 · 内网 IP 10.24.8.19',
    desc: '核心账务数据库主从排障，含私网内网拓扑地址。',
    ms: '0.29 ms',
    raw: '分析 <span class="hl-secret">10.24.8.19:5432</span> 复制延迟，并与备库 <span class="hl-secret">10.24.8.22</span> 校验 WAL 位点。',
    cloud: '分析 <span class="hl-mask">[MASK_IP_A]:5432</span> 复制延迟，并与备库 <span class="hl-mask">[MASK_IP_B]</span> 校验 WAL 位点。',
    restored: '请在 <span class="hl-restored">10.24.8.19:5432</span> 调整 max_wal_senders，并比对 <span class="hl-restored">10.24.8.22</span> LSN。',
    airgapReply: '【Air-Gap 0 B 纯本地推理】已在本机直接完成 10.24.8.19 诊断建议，无任何公网连接。',
  },
  {
    id: 'project',
    label: '场景 3 · 机密项目代号',
    desc: '并购尽调与核心产品路线图起草，自动隐藏机密代号。',
    ms: '0.41 ms',
    raw: '整理 <span class="hl-secret">Project-Helios-M4</span> 与 <span class="hl-secret">Northstar-Labs</span> 的保密条款要点。',
    cloud: '整理 <span class="hl-mask">[MASK_PROJ_01]</span> 与 <span class="hl-mask">[MASK_ORG_02]</span> 的保密条款要点。',
    restored: '已生成 <span class="hl-restored">Project-Helios-M4</span> 与 <span class="hl-restored">Northstar-Labs</span> 审阅清单并进入 SHA-256 审批。',
    airgapReply: '【Air-Gap 0 B 纯本地推理】机密文档全程留在本地纯文本 Wiki，0 B 流出本机。',
  },
];

function initAirlockVault(): void {
  const pillWrap = document.getElementById('airlockScenarios');
  const toggleBtn = document.getElementById('airgapSwitch');
  const toggleText = document.getElementById('airgapSwitchText');
  const replayBtn = document.getElementById('replayAirlockBtn');
  const auditList = document.getElementById('nightAuditList');
  const kitchenBtn = document.getElementById('kitchenToggleBtn');
  const kitchenText = document.getElementById('kitchenText');
  if (!pillWrap || !toggleBtn || !auditList) return;

  let active = VAULT_SCENARIOS[0];
  let locked = false;
  let takenOver = false;

  const renderSvg = () => {
    const svg = document.getElementById('airlockVaultSvg');
    if (!svg) return;
    if (locked) {
      svg.innerHTML = `
        <rect x="12" y="24" width="94" height="106" rx="12" fill="#171721" stroke="#5266eb" stroke-width="1.5"/>
        <text x="59" y="58" text-anchor="middle" fill="#9cb4e8" font-size="10" font-family="JetBrains Mono, monospace">LOCAL RAM</text>
        <text x="59" y="78" text-anchor="middle" fill="#ededf3" font-size="11" font-family="JetBrains Mono, monospace">4 PROCS</text>
        <text x="59" y="98" text-anchor="middle" fill="#5266eb" font-size="10" font-family="JetBrains Mono, monospace">ISOLATED</text>
        <line x1="106" y1="77" x2="146" y2="77" stroke="#70707d" stroke-width="1.5" stroke-dasharray="4 4"/>
        <rect x="146" y="48" width="58" height="58" rx="12" fill="#5266eb"/>
        <text x="175" y="74" text-anchor="middle" fill="#fff" font-size="11" font-family="JetBrains Mono, monospace">0 B</text>
        <text x="175" y="90" text-anchor="middle" fill="#edecfb" font-size="9" font-family="JetBrains Mono, monospace">AIR-GAP</text>
        <line x1="204" y1="77" x2="232" y2="77" stroke="#70707d" stroke-width="1.2" stroke-dasharray="3 4"/>
        <rect x="232" y="38" width="76" height="78" rx="12" fill="#171721" stroke="#70707d" stroke-dasharray="4 3"/>
        <text x="270" y="73" text-anchor="middle" fill="#70707d" font-size="10" font-family="JetBrains Mono, monospace">PUBLIC</text>
        <text x="270" y="90" text-anchor="middle" fill="#c3c3cc" font-size="9" font-family="JetBrains Mono, monospace">SEVERED</text>
      `;
    } else {
      svg.innerHTML = `
        <rect x="12" y="24" width="90" height="106" rx="12" fill="#171721" stroke="#9cb4e8" stroke-width="1.3"/>
        <text x="57" y="58" text-anchor="middle" fill="#9cb4e8" font-size="10" font-family="JetBrains Mono, monospace">VOLATILE</text>
        <text x="57" y="78" text-anchor="middle" fill="#ededf3" font-size="11" font-family="JetBrains Mono, monospace">RAM MAP</text>
        <text x="57" y="98" text-anchor="middle" fill="#70707d" font-size="9" font-family="JetBrains Mono, monospace">0 DISK I/O</text>
        <line x1="102" y1="58" x2="218" y2="58" stroke="#5266eb" stroke-width="2"/>
        <line x1="218" y1="96" x2="102" y2="96" stroke="#9cb4e8" stroke-width="2"/>
        <rect x="118" y="42" width="84" height="16" rx="8" fill="#171721"/>
        <text x="160" y="53" text-anchor="middle" fill="#9cb4e8" font-size="9" font-family="JetBrains Mono, monospace">[MASK_*] ONLY</text>
        <rect x="118" y="100" width="84" height="16" rx="8" fill="#171721"/>
        <text x="160" y="111" text-anchor="middle" fill="#ededf3" font-size="9" font-family="JetBrains Mono, monospace">SSE RESTORE</text>
        <rect x="218" y="32" width="90" height="90" rx="12" fill="#171721" stroke="#70707d"/>
        <text x="263" y="72" text-anchor="middle" fill="#ededf3" font-size="10" font-family="JetBrains Mono, monospace">CLOUD API</text>
        <text x="263" y="90" text-anchor="middle" fill="#c3c3cc" font-size="9" font-family="JetBrains Mono, monospace">ZERO RAW</text>
      `;
    }
  };

  const renderAudit = () => {
    const rows: [string, string][] = locked
      ? [
          ['本地 PolyStrata 推理', '127.0.0.1 · 放行'],
          ['云端模型 API 出站', '0 B · 硬阻断'],
          ['外发邮件 / Webhook', '0 B · 硬阻断'],
          ['Ed25519 更新通道', '0 B · 离线冻结'],
          ['遥测数据上报', '0 B · 永久静默'],
        ]
      : [
          ['本地 PolyStrata 推理', '127.0.0.1 · 优先'],
          ['脱敏云端占位载荷', '原词 0 B 离机'],
          ['外发邮件 / Webhook', 'SHA-256 哈希审批'],
          ['Ed25519 边缘验签', '固定公钥锁定'],
          ['遥测数据上报', '0 B · 默认静默'],
        ];
    auditList.innerHTML = rows
      .map(([k, v]) => `<div class="night-audit-row"><span>${k}</span><span class="mono" style="color:var(--periwinkle)">${v}</span></div>`)
      .join('');
  };

  const update = () => {
    pillWrap.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
      const on = b.dataset.vid === active.id;
      b.classList.toggle('is-active', on);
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

    setT('airlockMs', locked ? '0.00 ms 外发' : active.ms);
    setT('airlockScenarioDesc', active.desc);
    setH('airlockRawBox', active.raw);

    if (locked) {
      setT('airlockByteTag', '公网出站 0 B');
      setT('airlockCol3Head', '03 · Air-Gap 纯本地四进程结果');
      setT('airlockCol3Tag', '0 B 硬锁');
      setT('airlockCloudLbl', '公网出站通道状态');
      setH('airlockCloudBox', '<span class="hl-mask">AIR-GAP LOCKED · 0 BYTES TO PUBLIC NETWORK</span>');
      setT('airlockFinalLbl', '本地 PolyStrata 离线输出');
      setH('airlockRestoredBox', active.airgapReply);
    } else {
      setT('airlockByteTag', '原词离机 0 B');
      setT('airlockCol3Head', '03 · 云端视角 → SSE 原位还原');
      setT('airlockCol3Tag', '双向可逆');
      setT('airlockCloudLbl', '云端模型接收的脱敏载荷');
      setH('airlockCloudBox', active.cloud);
      setT('airlockFinalLbl', 'SSE 返回本机实时还原结果');
      setH('airlockRestoredBox', active.restored);
    }

    toggleBtn.classList.toggle('is-on', locked);
    toggleBtn.setAttribute('aria-checked', String(locked));
    if (toggleText) toggleText.textContent = locked ? 'Air-Gap 0 B 纯本地硬锁（已启用）' : 'Air-Gap 0 B 纯本地硬锁';

    const statePill = document.getElementById('airlockVaultState');
    if (statePill) {
      statePill.classList.toggle('is-locked', locked);
      statePill.textContent = locked
        ? 'AIR-GAP 0 B LOCKED · 四进程纯本地隔离'
        : 'AIRLOCK ACTIVE · 仅发送占位符，原词留在 RAM';
    }

    renderSvg();
    renderAudit();
  };

  VAULT_SCENARIOS.forEach((sc) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-tint-dark';
    btn.role = 'tab';
    btn.dataset.vid = sc.id;
    btn.textContent = sc.label;
    btn.addEventListener('click', () => {
      active = sc;
      update();
    });
    pillWrap.appendChild(btn);
  });

  toggleBtn.addEventListener('click', () => {
    locked = !locked;
    update();
  });

  replayBtn?.addEventListener('click', () => {
    const targets = ['airlockRawBox', 'airlockCloudBox', 'airlockRestoredBox']
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    if (!prefersReduced) {
      gsap.fromTo(targets, { opacity: 0.35, y: 5 }, { opacity: 1, y: 0, duration: 0.32, stagger: 0.1 });
    }
  });

  kitchenBtn?.addEventListener('click', () => {
    takenOver = !takenOver;
    if (kitchenText) {
      kitchenText.textContent = takenOver
        ? '【人工接管中 · HUMAN CONTROL】Agent 已暂停交互输入，你可以安全完成高敏确认，完成后点击交还代理。'
        : '代理操作浏览器全程实时可见；遇到验证码、支付或高敏操作，随时点击接管键鼠，处理完毕再交还继续。';
    }
    kitchenBtn.textContent = takenOver ? '交还 Agent 继续执行' : '模拟一键 Take Over 接管';
  });

  update();
}

/* =========================================================================
   5. BENCHMARKS TABLE + LOCOMO 95% + LINGER BENCHMARK
   ========================================================================= */
const HW_BENCH = [
  { p: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tok: 41, score: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { p: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { p: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tok: 30, score: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 50, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 68, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6' },
];

const LOCOMO = [
  { name: 'LingerX Memory Wiki (本机纯文本)', val: 95.0, top: true },
  { name: 'Zep', val: 94.7, top: false },
  { name: 'Mem0', val: 92.5, top: false },
  { name: 'Hindsight', val: 92.0, top: false },
  { name: 'GPT-4o-mini', val: 72.9, top: false },
  { name: 'OpenAI Memory', val: 52.9, top: false },
];

const WORKFLOWS = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, extra: '20/36', top: true },
  { name: 'GPT-5.6-Sol', val: 41.7, extra: '15/36', top: false },
  { name: 'GPT-5.6-Luna', val: 22.2, extra: '8/36', top: false },
];

function initBenchmarks(): void {
  const tbody = document.getElementById('mercuryBenchTbody');
  const filterBar = document.getElementById('benchFilterBar');
  const summaryLine = document.getElementById('benchSummaryLine');
  const locomoList = document.getElementById('locomoBarList');
  const wfList = document.getElementById('workflowBarList');
  if (!tbody || !filterBar) return;

  const renderRows = (filter: string) => {
    const rows = filter === 'all' ? HW_BENCH : HW_BENCH.filter((r) => r.p === filter);
    tbody.innerHTML = rows
      .map(
        (r) => `
        <tr>
          <td>${r.hw}</td>
          <td class="mono" style="font-size:13px;color:var(--ink-secondary)">${r.model}</td>
          <td>
            <div class="m-bar-cell">
              <span class="mono" style="min-width:74px">${r.tok} tok/s</span>
              <div class="m-bar-track"><div class="m-bar-fill" style="width:${Math.round((r.tok / 128.5) * 100)}%"></div></div>
            </div>
          </td>
          <td class="mono">${r.score}</td>
          <td><span class="tier-pill">${r.tier}</span></td>
        </tr>`
      )
      .join('');

    const peak = Math.max(...rows.map((r) => r.tok));
    const topS = Math.max(...rows.map((r) => r.score));
    if (summaryLine) {
      summaryLine.textContent = `当前筛选 ${rows.length} 档实测 · 最高 ${peak} tok/s · SimplexAI ${topS}`;
    }

    filterBar.querySelectorAll<HTMLButtonElement>('.btn-filter').forEach((btn) => {
      const on = btn.dataset.hw === filter;
      btn.className = on ? 'btn-primary btn-filter is-active' : 'btn-tint-light btn-filter';
    });
  };

  filterBar.querySelectorAll<HTMLButtonElement>('.btn-filter').forEach((btn) => {
    btn.addEventListener('click', () => renderRows(btn.dataset.hw || 'all'));
  });

  if (locomoList) {
    locomoList.innerHTML = LOCOMO.map(
      (d) => `
      <div>
        <div class="m-chart-row-head ${d.top ? 'is-top' : ''}">
          <span>${d.name}</span>
          <span class="mono">${d.val.toFixed(1)}%</span>
        </div>
        <div class="m-chart-track"><div class="m-chart-fill ${d.top ? 'is-top' : ''}" style="width:${d.val}%"></div></div>
      </div>`
    ).join('');
  }

  if (wfList) {
    wfList.innerHTML = WORKFLOWS.map(
      (d) => `
      <div>
        <div class="m-chart-row-head ${d.top ? 'is-top' : ''}">
          <span>${d.name}</span>
          <span class="mono">${d.val.toFixed(1)}% (${d.extra})</span>
        </div>
        <div class="m-chart-track"><div class="m-chart-fill ${d.top ? 'is-top' : ''}" style="width:${Math.round((d.val / 65) * 100)}%"></div></div>
      </div>`
    ).join('');
  }

  renderRows('all');
}

/* =========================================================================
   6. INSTALL CONSOLE + DRY-RUN + SHA-256 TREASURY APPROVAL
   ========================================================================= */
const PLATFORMS = [
  {
    id: 'macos',
    label: 'macOS',
    meta: 'macOS Apple Silicon · ZSH / BASH · 免 sudo',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    pkgs: ['Apple Silicon (.dmg)', '免 sudo', '保留 ~/.lingerx'],
    note: '原生 Metal 统一内存加速，覆盖 M1–M5 Ultra；升级过程自动保留本机纯文本知识图谱与配置。',
  },
  {
    id: 'windows',
    label: 'Windows',
    meta: 'Windows x64 · PowerShell · 免 UAC / 免 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    pkgs: ['setup.exe', 'portable.zip', '内置 PowerShell & Git Bash'],
    note: '免安装 WSL，内置双终端与 CUDA 异构推理适配，一键识别 8 GB / 12 GB / 24 GB NVIDIA 显卡。',
  },
  {
    id: 'linux',
    label: 'Linux',
    meta: 'Linux x64 · SH / Docker Compose · 免 sudo',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    pkgs: ['.tar.gz 原生包', 'Docker Compose', 'LINGERX_DRY_RUN=1'],
    note: '纯用户态目录安装，支持 systemd 用户守护进程与强制 SHA-256 包校验。',
  },
  {
    id: 'mobile',
    label: 'Mobile',
    meta: 'Android APK & iOS TestFlight · 移动审批终端',
    cmd: '# 前往 https://lingerx.oldwinter.top 下载 Android .apk 或加入 iOS TestFlight',
    pkgs: ['Android (.apk)', 'iOS TestFlight', '远程 SHA-256 哈希审批'],
    note: '与本地桌面端安全配对，在移动端随时查收外发哈希锁审批卡与 Live Center 运行状态。',
  },
];

const ED25519_KEY = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';
const GOOD_DIGEST = '9f4e2a18c7d3b60e551a89c4d2e7b10f63c8a912e4b7d019c5f28e64a8c1f02b';
const TAMPERED_DIGEST = '9f4e2a18c7d3b60e551a89c4d2e7b10f63c8a912e4b7d019c5f28e64a8c1f02c';

function initInstallAndTreasury(): void {
  const pillsEl = document.getElementById('platformPills');
  const metaEl = document.getElementById('platformMeta');
  const cmdEl = document.getElementById('platformCmdText');
  const pkgsEl = document.getElementById('pkgPillList');
  const noteEl = document.getElementById('platformNoteText');
  const copyBtn = document.getElementById('copyPlatformCmd');
  const dryBtn = document.getElementById('runDryRunBtn');
  const ledgerEl = document.getElementById('dryRunLedger');
  const fpBtn = document.getElementById('copyFpBtn');

  let activeP = PLATFORMS[0];
  let timer: number | null = null;

  const setPlatform = (p: (typeof PLATFORMS)[number]) => {
    activeP = p;
    pillsEl?.querySelectorAll<HTMLButtonElement>('button').forEach((b) => {
      const on = b.dataset.pid === p.id;
      b.className = on ? 'btn-primary' : 'btn-tint-light';
      b.setAttribute('aria-selected', String(on));
    });
    if (metaEl) metaEl.textContent = p.meta;
    if (cmdEl) cmdEl.textContent = p.cmd;
    if (noteEl) noteEl.textContent = p.note;
    if (pkgsEl) {
      pkgsEl.innerHTML = p.pkgs.map((k) => `<span class="tier-pill">${k}</span>`).join('');
    }
  };

  if (pillsEl) {
    PLATFORMS.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      btn.dataset.pid = p.id;
      btn.textContent = p.label;
      btn.addEventListener('click', () => setPlatform(p));
      pillsEl.appendChild(btn);
    });
    setPlatform(PLATFORMS[0]);
  }

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(activeP.cmd);
    } catch {
      // noop
    }
    copyBtn.textContent = '已复制';
    window.setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1800);
  });

  fpBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(ED25519_KEY);
    } catch {
      // noop
    }
    fpBtn.textContent = '已复制指纹';
    window.setTimeout(() => {
      fpBtn.textContent = '复制指纹';
    }, 1800);
  });

  dryBtn?.addEventListener('click', () => {
    if (!ledgerEl) return;
    if (timer) window.clearInterval(timer);
    const lines = [
      `<div style="color:#9cb4e8">$ LINGERX_DRY_RUN=1 ${activeP.id === 'windows' ? 'irm install.ps1 | iex' : 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh'}</div>`,
      `<div>[dry-run] 零副作用预检 · 免 sudo / 免 UAC · 不改动本机状态</div>`,
      `<div>[edge] Cloudflare Worker Ed25519 Fail-Closed 验签中...</div>`,
      `<div style="color:#9cb4e8">[verified] 公钥指纹完全一致: ${ED25519_KEY}</div>`,
      `<div>[verified] SHA-256 发行包完整性通过 · 现有 ~/.lingerx 将完整保留</div>`,
      `<div style="color:#ededf3">[ready] 预检通过（exit 0），可直接执行正式安装。</div>`,
    ];
    ledgerEl.innerHTML = '';
    let idx = 0;
    const push = () => {
      if (idx < lines.length) {
        ledgerEl.insertAdjacentHTML('beforeend', lines[idx]);
        idx++;
      } else if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    };
    push();
    timer = window.setInterval(push, prefersReduced ? 40 : 200);
  });

  // SHA-256 Approval Card
  const statusPill = document.getElementById('hashStatusPill');
  const payloadBox = document.getElementById('payloadBox');
  const digestVal = document.getElementById('digestValue');
  const notice = document.getElementById('approvalNotice');
  const approveBtn = document.getElementById('approveHashBtn');
  const tamperBtn = document.getElementById('tamperHashBtn');
  const resetBtn = document.getElementById('resetHashBtn');

  let tampered = false;

  const reset = () => {
    tampered = false;
    if (statusPill) {
      statusPill.className = 'status-capsule mono';
      statusPill.textContent = 'PENDING · 0 B SENT';
    }
    if (payloadBox) {
      payloadBox.classList.remove('is-tampered');
      payloadBox.innerHTML = `
        <div class="payload-row"><span>操作类型</span><strong class="mono">POST /mail/dispatch</strong></div>
        <div class="payload-row"><span>收件目标</span><strong class="mono">treasury-ops@acme.io</strong></div>
        <div class="payload-row"><span>审计摘要</span><span>Q4 本地推理降本复盘（0 条密钥）</span></div>`;
    }
    if (digestVal) digestVal.textContent = GOOD_DIGEST;
    if (notice) {
      notice.className = 'approval-notice';
      notice.textContent = '等待所有者核验摘要后决定放行。';
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      if (notice) {
        notice.className = 'approval-notice is-fused';
        notice.textContent = '熔断拦截：载荷摘要末尾已偏移（2b → 2c），拒绝放行该次外发。';
      }
      return;
    }
    if (statusPill) {
      statusPill.className = 'status-capsule mono is-approved';
      statusPill.textContent = 'APPROVED · HASH MATCH';
    }
    if (notice) {
      notice.className = 'approval-notice is-approved';
      notice.textContent = 'SHA-256 哈希核验通过，本次外发已签名放行并记入审计台账。';
    }
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    if (statusPill) {
      statusPill.className = 'status-capsule mono is-fused';
      statusPill.textContent = 'FUSED · 1-BYTE MISMATCH';
    }
    if (payloadBox) {
      payloadBox.classList.add('is-tampered');
      payloadBox.innerHTML = `
        <div class="payload-row"><span>操作类型</span><strong class="mono">POST /mail/dispatch</strong></div>
        <div class="payload-row"><span>收件目标</span><strong class="mono">treasury-ops@acme.co [1-BYTE TAMPERED]</strong></div>
        <div class="payload-row"><span>审计摘要</span><span>Q4 本地推理降本复盘（0 条密钥）</span></div>`;
    }
    if (digestVal) digestVal.textContent = `${TAMPERED_DIGEST}  ≠ LOCKED`;
    if (notice) {
      notice.className = 'approval-notice is-fused';
      notice.textContent = '检测到 1 字节载荷篡改！SHA-256 哈希锁自动熔断，出站流量归零拦截（0 B）。';
    }
  });

  resetBtn?.addEventListener('click', reset);
  reset();
}

/* =========================================================================
   7. MOBILE NAV & SUBTLE GSAP CHOREOGRAPHY
   ========================================================================= */
function initNavAndMotion(): void {
  const btn = document.getElementById('mobileNavBtn');
  const drawer = document.getElementById('mobileNavDrawer');
  btn?.addEventListener('click', () => {
    const open = drawer?.classList.toggle('is-open') ?? false;
    btn.setAttribute('aria-expanded', String(open));
  });
  drawer?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      drawer.classList.remove('is-open');
      btn?.setAttribute('aria-expanded', 'false');
    });
  });

  if (prefersReduced) return;

  gsap.from('.hero-vault-frame', {
    y: 16,
    duration: 0.7,
    ease: 'power2.out',
    clearProps: 'transform',
  });

  gsap.utils.toArray<HTMLElement>('.gs-up').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 18, opacity: 0.92 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initMercuryOrbCanvas();
  initHeroAndAccordions();
  initPolyStrata();
  initAirlockVault();
  initBenchmarks();
  initInstallAndTreasury();
  initNavAndMotion();
});

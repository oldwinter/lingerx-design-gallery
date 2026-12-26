import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================================
 * 1. MOBILE NAV TOGGLE
 * ========================================================================= */
function initNav(): void {
  const btn = document.getElementById('wfMenuBtn');
  const menu = document.getElementById('wfMobileMenu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    const open = !menu.hidden;
    menu.hidden = open;
    btn.setAttribute('aria-expanded', String(!open));
  });
  menu.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      menu.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* =========================================================================
 * 2. HERO WEBFLOW DESIGNER-CANVAS INTERACTIVE STAGE (Canvas 2D)
 * ========================================================================= */
interface DesignerNode {
  id: string;
  label: string;
  sub: string;
  color: string;
  inkDark?: boolean;
  rx: number; // normalized 0..1
  ry: number;
  title: string;
  desc: string;
  metric: string;
  tier: string;
  cost: string;
  href: string;
}

const DESIGNER_NODES: DesignerNode[] = [
  {
    id: 'poly',
    label: 'PolyStrata MoE',
    sub: '45.5 — 399 tok/s',
    color: '#7a3dff',
    rx: 0.22,
    ry: 0.28,
    title: 'PolyStrata + BasinKV 本地大脑',
    desc: 'RTX 3060 12 GB + 64 GB RAM 协同驱动 125B Qwen3.8-Flash-Next 达 45.5 tok/s；RTX 4090 D 开启 DFlash2 峰值 399 tok/s @ 256K。',
    metric: '45.5 — 399 tok/s',
    tier: 'VRAM + RAM + NVMe',
    cost: '¥0.00 / Token',
    href: '#polystrata',
  },
  {
    id: 'wiki',
    label: 'Memory Wiki',
    sub: '95.0% LoCoMo #1',
    color: '#ed52cb',
    rx: 0.76,
    ry: 0.26,
    title: '个人记忆 Wiki & Another Me',
    desc: '告诉一个助手，全员都知道。每夜自动将邮件、聊天与会议沉淀为本机纯文本 Markdown 知识图谱，跨 Claude Code / Codex / Pi / Antigravity 共享。',
    metric: '95.0% LoCoMo 第一',
    tier: 'Plain Markdown',
    cost: '安静自动化 0 Token',
    href: '#benchmarks',
  },
  {
    id: 'airlock',
    label: 'Privacy Airlock',
    sub: '0 B Air-Gap',
    color: '#3b89ff',
    rx: 0.5,
    ry: 0.52,
    title: 'Privacy Airlock 隐私气闸',
    desc: '云端调用前在纯易失 RAM 实时脱敏密钥、内网 IP（10.24.8.19）与项目代号，SSE 毫秒还原；支持一键 Air-Gap 0 B 四进程纯本地硬锁。',
    metric: '0 B 公网出站硬锁',
    tier: 'Volatile RAM Only',
    cost: '原词永不落盘',
    href: '#airlock',
  },
  {
    id: 'herdr',
    label: 'Herdr-Core',
    sub: 'L1/L2 永不断电',
    color: '#ff6b00',
    rx: 0.24,
    ry: 0.78,
    title: 'L1/L2 永不断电内核 & Herdr-Core',
    desc: 'L1 桌面壳热升级不杀活跃 Agent，L2 意外重启断点续跑；内置 WebGL 分屏终端与 24 GB 消费级内存四级进程归因防 OOM。',
    metric: 'L1 热升级 + L2 续跑',
    tier: '4-Tier RAM Audit',
    cost: '0 中断会话',
    href: '#pillars',
  },
  {
    id: 'supply',
    label: 'Ed25519 Signed',
    sub: 'SHA-256 哈希锁',
    color: '#00d722',
    inkDark: true,
    rx: 0.76,
    ry: 0.78,
    title: '全端原生供应链 & Ed25519 Fail-Closed',
    desc: 'macOS / Windows（免 WSL）/ Linux / Android / iOS 全端原生；Cloudflare Worker 边缘 Ed25519 验签与外发前 SHA-256 载荷哈希锁审批。',
    metric: 'Fail-Closed 验签',
    tier: 'macOS/Win/Linux/Mob',
    cost: '免 sudo / 免 UAC',
    href: '#install',
  },
];

function initDesignerHeroStage(): void {
  const canvas = document.getElementById('wfDesignerCanvas') as HTMLCanvasElement | null;
  const chips = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-node]'));
  const swatch = document.getElementById('inspectorSwatch');
  const titleEl = document.getElementById('inspectorTitle');
  const descEl = document.getElementById('inspectorDesc');
  const metricEl = document.getElementById('inspectorMetric');
  const tierEl = document.getElementById('inspectorTier');
  const costEl = document.getElementById('inspectorCost');
  const ctaEl = document.getElementById('inspectorCta') as HTMLAnchorElement | null;

  let activeId = 'poly';

  const selectNode = (id: string) => {
    const node = DESIGNER_NODES.find((n) => n.id === id) || DESIGNER_NODES[0];
    activeId = node.id;
    chips.forEach((c) => c.classList.toggle('is-active', c.dataset.node === node.id));
    if (swatch) swatch.style.background = node.color;
    if (titleEl) titleEl.textContent = node.title;
    if (descEl) descEl.textContent = node.desc;
    if (metricEl) metricEl.textContent = node.metric;
    if (tierEl) tierEl.textContent = node.tier;
    if (costEl) costEl.textContent = node.cost;
    if (ctaEl) ctaEl.href = node.href;
  };

  chips.forEach((chip) => {
    chip.addEventListener('click', () => selectNode(chip.dataset.node || 'poly'));
  });
  selectNode('poly');

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  // Click directly on canvas nodes
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    for (const n of DESIGNER_NODES) {
      const nx = n.rx * w;
      const ny = n.ry * h;
      if (Math.abs(mx - nx) < 82 && Math.abs(my - ny) < 32) {
        selectNode(n.id);
        break;
      }
    }
  });

  const links: Array<[number, number]> = [
    [0, 2],
    [1, 2],
    [3, 2],
    [4, 2],
    [0, 1],
    [3, 4],
  ];

  let tick = 0;
  const draw = () => {
    ctx.clearRect(0, 0, w, h);

    // Subtle Webflow Designer canvas dot-grid
    ctx.fillStyle = '#dcdcdc';
    const gap = 24;
    for (let x = 16; x < w; x += gap) {
      for (let y = 16; y < h; y += gap) {
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    }

    // Bezier data links + traveling signals
    links.forEach(([ai, bi], idx) => {
      const a = DESIGNER_NODES[ai];
      const b = DESIGNER_NODES[bi];
      const ax = a.rx * w;
      const ay = a.ry * h;
      const bx = b.rx * w;
      const by = b.ry * h;
      const cx = (ax + bx) / 2;
      const cy = (ay + by) / 2 + (idx % 2 === 0 ? -18 : 18);

      const highlighted = a.id === activeId || b.id === activeId;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(cx, cy, bx, by);
      ctx.strokeStyle = highlighted ? '#080808' : '#d0d0d0';
      ctx.lineWidth = highlighted ? 2 : 1.25;
      ctx.stroke();

      // Pulse dot along curve
      const t = ((tick * 0.008 + idx * 0.19) % 1);
      const inv = 1 - t;
      const px = inv * inv * ax + 2 * inv * t * cx + t * t * bx;
      const py = inv * inv * ay + 2 * inv * t * cy + t * t * by;
      ctx.beginPath();
      ctx.arc(px, py, highlighted ? 4 : 2.8, 0, Math.PI * 2);
      ctx.fillStyle = highlighted ? a.color : '#898989';
      ctx.fill();
    });

    // Draw chromatic Webflow nodes with selection guides
    const boxW = Math.min(160, Math.max(118, w * 0.22));
    const boxH = 58;

    DESIGNER_NODES.forEach((n) => {
      const x = n.rx * w - boxW / 2;
      const y = n.ry * h - boxH / 2;
      const isAct = n.id === activeId;

      if (isAct) {
        // Webflow Designer selection outline + corner handles
        ctx.strokeStyle = '#146ef5';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x - 5, y - 5, boxW + 10, boxH + 10);
        const hs = 5;
        ctx.fillStyle = '#ffffff';
        [
          [x - 5, y - 5],
          [x + boxW + 5, y - 5],
          [x - 5, y + boxH + 5],
          [x + boxW + 5, y + boxH + 5],
        ].forEach(([hx, hy]) => {
          ctx.fillRect(hx - hs / 2, hy - hs / 2, hs, hs);
          ctx.strokeRect(hx - hs / 2, hy - hs / 2, hs, hs);
        });
      }

      // Rounded 8px chromatic card
      const r = 8;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + boxW - r, y);
      ctx.quadraticCurveTo(x + boxW, y, x + boxW, y + r);
      ctx.lineTo(x + boxW, y + boxH - r);
      ctx.quadraticCurveTo(x + boxW, y + boxH, x + boxW - r, y + boxH);
      ctx.lineTo(x + r, y + boxH);
      ctx.quadraticCurveTo(x, y + boxH, x, y + boxH - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();

      ctx.fillStyle = n.color;
      ctx.fill();

      ctx.fillStyle = n.inkDark ? '#080808' : '#ffffff';
      ctx.font = '600 13px Inter, sans-serif';
      ctx.fillText(n.label, x + 12, y + 24);
      ctx.font = '400 11px "DM Mono", monospace';
      ctx.fillStyle = n.inkDark ? 'rgba(8,8,8,0.78)' : 'rgba(255,255,255,0.88)';
      ctx.fillText(n.sub, x + 12, y + 43);
    });
  };

  draw();
  if (!prefersReducedMotion) {
    const loop = () => {
      tick += 1;
      draw();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}

/* =========================================================================
 * 3. MODULE 1: POLYSTRATA MOE + BASINKV WORKBENCH (#polystrata)
 * ========================================================================= */
const WF_POLY_TIERS: Record<
  string,
  {
    model: string;
    base: number;
    boost?: number;
    caption: string;
    boostCaption?: string;
    vram: [number, string];
    ram: [number, string];
    nvme: [number, string];
    ctx: string;
    dflash: boolean;
  }
> = {
  '8gb': {
    model: 'QWEN4-35B-A3B · BASINKV 128K SPARSE',
    base: 88.0,
    caption: '消费级 8 GB 显存跑 Qwen4-35B-A3B 飙至 82–94 tok/s @ 128K。',
    vram: [72, '72% · 6.8 GB'],
    ram: [22, '22% · 14.4 GB'],
    nvme: [6, '6% · 零阻塞'],
    ctx: '128K BasinKV',
    dflash: false,
  },
  '12gb': {
    model: 'QWEN3.8-FLASH-NEXT 125B · RTX 3060 12 GB + 64 GB RAM',
    base: 45.5,
    caption: '12 GB 显卡 + 64 GB RAM 协同稳跑 125B Claude 级模型，实测 45.5 tok/s。',
    vram: [48, '48% · 11.4 GB'],
    ram: [38, '38% · 46.2 GB'],
    nvme: [14, '14% · 按需调入'],
    ctx: '128K 125B MoE',
    dflash: false,
  },
  '24gb': {
    model: 'RTX 4090 D 24 GB · BASINKV 256K + DFLASH2',
    base: 191.0,
    boost: 399.0,
    caption: 'RTX 4090 D 24 GB 稳跑 131–191 tok/s @ 256K，可一键开启 DFlash2。',
    boostCaption: '已开启 DFlash2 投机解码：RTX 4090 D 24 GB @ 256K 峰值达 399 tok/s。',
    vram: [86, '86% · 22.4 GB'],
    ram: [11, '11% · 18.6 GB'],
    nvme: [3, '3% · 归档层'],
    ctx: '256K + DFlash2',
    dflash: true,
  },
  'm5': {
    model: 'APPLE M5 ULTRA · UNIFIED MEMORY @ 256K',
    base: 105.0,
    caption: 'Apple M5 Ultra 统一内存架构下稳定输出 105 tok/s @ 256K 长上下文。',
    vram: [80, '80% · 统一 GPU 池'],
    ram: [18, '18% · Metal 温层'],
    nvme: [2, '2% · APFS 映射'],
    ctx: '256K Unified',
    dflash: false,
  },
};

function initWfPoly(): void {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]'));
  const toggle = document.getElementById('wfDflashToggle') as HTMLInputElement | null;
  const wrap = document.getElementById('wfDflashWrap');
  const modelEl = document.getElementById('wfPolyModel');
  const tokEl = document.getElementById('wfTokNum');
  const capEl = document.getElementById('wfTokCaption');
  const vramTxt = document.getElementById('wfVramTxt');
  const ramTxt = document.getElementById('wfRamTxt');
  const nvmeTxt = document.getElementById('wfNvmeTxt');
  const vramFill = document.getElementById('wfVramFill');
  const ramFill = document.getElementById('wfRamFill');
  const nvmeFill = document.getElementById('wfNvmeFill');
  const ctxEl = document.getElementById('wfCtxVal');
  const canvas = document.getElementById('wfPolyCanvas') as HTMLCanvasElement | null;

  let activeKey = '8gb';
  let dflashOn = false;
  const counter = { v: 88.0 };

  const apply = (key: string) => {
    activeKey = key;
    const d = WF_POLY_TIERS[key] || WF_POLY_TIERS['8gb'];
    tabs.forEach((t) => {
      const act = t.dataset.polyTier === key;
      t.classList.toggle('is-active', act);
      t.setAttribute('aria-selected', String(act));
    });

    if (toggle && wrap) {
      toggle.disabled = !d.dflash;
      wrap.classList.toggle('is-disabled', !d.dflash);
      if (!d.dflash) {
        toggle.checked = false;
        dflashOn = false;
      } else {
        toggle.checked = dflashOn;
      }
    }

    const target = d.dflash && dflashOn && d.boost ? d.boost : d.base;
    if (modelEl) modelEl.textContent = d.model;
    if (capEl) capEl.textContent = d.dflash && dflashOn && d.boostCaption ? d.boostCaption : d.caption;
    if (vramTxt) vramTxt.textContent = d.vram[1];
    if (ramTxt) ramTxt.textContent = d.ram[1];
    if (nvmeTxt) nvmeTxt.textContent = d.nvme[1];
    if (vramFill) vramFill.style.width = `${d.vram[0]}%`;
    if (ramFill) ramFill.style.width = `${d.ram[0]}%`;
    if (nvmeFill) nvmeFill.style.width = `${d.nvme[0]}%`;
    if (ctxEl) ctxEl.textContent = d.ctx;

    if (tokEl) {
      if (prefersReducedMotion) {
        counter.v = target;
        tokEl.textContent = target.toFixed(1);
      } else {
        gsap.to(counter, {
          v: target,
          duration: 0.5,
          ease: 'power2.out',
          onUpdate: () => {
            tokEl.textContent = counter.v.toFixed(1);
          },
        });
      }
    }
  };

  tabs.forEach((t) => {
    t.addEventListener('click', () => {
      const k = t.dataset.polyTier || '8gb';
      if (k === '24gb') dflashOn = true;
      apply(k);
    });
  });

  toggle?.addEventListener('change', () => {
    dflashOn = toggle.checked;
    apply(activeKey);
  });

  apply('8gb');

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, r.width);
    h = Math.max(1, r.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let tick = 0;
  const draw = () => {
    const d = WF_POLY_TIERS[activeKey];
    ctx.clearRect(0, 0, w, h);

    // Light grid lines
    ctx.strokeStyle = '#efefef';
    ctx.lineWidth = 1;
    for (let x = 40; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    const bars = [
      { y: h * 0.22, pct: d.vram[0], color: '#7a3dff', label: 'HOT VRAM' },
      { y: h * 0.44, pct: d.ram[0], color: '#ed52cb', label: 'WARM RAM' },
      { y: h * 0.66, pct: d.nvme[0], color: '#3b89ff', label: 'COLD NVME' },
    ];

    bars.forEach((b, idx) => {
      ctx.fillStyle = '#5a5a5a';
      ctx.font = '500 10px "DM Mono", monospace';
      ctx.fillText(b.label, 14, b.y - 10);

      ctx.strokeStyle = '#e4e4e4';
      ctx.beginPath();
      ctx.moveTo(14, b.y);
      ctx.lineTo(w - 14, b.y);
      ctx.stroke();

      const count = Math.max(2, Math.round(b.pct / 15));
      const spd = dflashOn && idx === 0 ? 2.4 : 1.1 - idx * 0.25;
      for (let i = 0; i < count; i++) {
        const u = (tick * 0.009 * spd + i / count + idx * 0.21) % 1;
        const bx = 18 + u * (w - 68);
        ctx.fillStyle = b.color;
        ctx.fillRect(bx, b.y - 7, 30, 14);
        ctx.fillStyle = '#ffffff';
        ctx.font = '500 9px "DM Mono", monospace';
        ctx.fillText(`M${i + 1}`, bx + 8, b.y + 3);
      }
    });

    // BasinKV green sparse retention curve
    const baseY = h * 0.92;
    const amp = h * 0.16;
    ctx.beginPath();
    for (let i = 0; i <= 44; i++) {
      const u = i / 44;
      const x = 14 + u * (w - 28);
      const uShape = Math.pow(Math.abs(u - 0.5) * 2, 2.1);
      const wave = Math.sin(u * 12 + tick * 0.06) * 0.06;
      const y = baseY - (0.14 + uShape * 0.8 + wave) * amp;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#00d722';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = '#080808';
    ctx.font = '500 10px "DM Mono", monospace';
    ctx.fillText(`BASINKV SPARSE RETENTION · ${d.ctx.toUpperCase()}`, 14, h - 6);
  };

  draw();
  if (!prefersReducedMotion) {
    const loop = () => {
      tick += 1;
      draw();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}

/* =========================================================================
 * 4. MODULE 2: PRIVACY AIRLOCK SANDBOX + AIR-GAP 0 B LOCK (#airlock)
 * ========================================================================= */
const WF_SCENARIOS: Record<
  string,
  {
    raw: string;
    pairs: Array<[string, string]>;
    masked: string;
    sse: string;
    local: string;
    bytes: string;
  }
> = {
  apikey: {
    raw: '帮我轮换支付回调服务密钥 <span class="wf-hi-secret">sk_live_lx98f2a4c7d019e3</span>，并核对最新 Webhook 验签逻辑。',
    pairs: [['sk_live_lx98f2a4c7d019e3', '{{RAM_KEY_01}}']],
    masked: '帮我轮换支付回调服务密钥 <span class="wf-hi-token">{{RAM_KEY_01}}</span>，并核对最新 Webhook 验签逻辑。',
    sse: 'SSE 0.4ms 原位还原：已生成轮换脚本，请通过 Fill-Not-Reveal 金库安全注入 sk_live_lx98f2a4c7d019e3 并启用 HMAC-SHA256 校验。',
    local: 'Air-Gap 本地执行（0 B 公网）：PolyStrata 本地引擎已完成 sk_live_lx98f2a4c7d019e3 轮换方案，四进程全程离线。',
    bytes: '1.42 KB',
  },
  ip: {
    raw: '分析核心集群节点 <span class="wf-hi-secret">10.24.8.19</span> 到备份节点 <span class="wf-hi-secret">10.24.8.23</span> 的连接超时日志。',
    pairs: [
      ['10.24.8.19', '{{RAM_IP_01}}'],
      ['10.24.8.23', '{{RAM_IP_02}}'],
    ],
    masked: '分析核心集群节点 <span class="wf-hi-token">{{RAM_IP_01}}</span> 到备份节点 <span class="wf-hi-token">{{RAM_IP_02}}</span> 的连接超时日志。',
    sse: 'SSE 0.3ms 原位还原：已定位 10.24.8.19 → 10.24.8.23 间 SYN 重传尖峰，建议调优内核 tcp_tw_reuse 与连接池保活。',
    local: 'Air-Gap 本地执行（0 B 公网）：已在纯本地生成 10.24.8.19 拓扑诊断报告，零字节发往公网。',
    bytes: '1.16 KB',
  },
  codename: {
    raw: '汇总 <span class="wf-hi-secret">Project-Helios-Q4</span> 全部会议纪要并更新至本机 Memory Wiki 风险清单。',
    pairs: [['Project-Helios-Q4', '{{RAM_PROJ_01}}']],
    masked: '汇总 <span class="wf-hi-token">{{RAM_PROJ_01}}</span> 全部会议纪要并更新至本机 Memory Wiki 风险清单。',
    sse: 'SSE 0.5ms 原位还原：已提取 Project-Helios-Q4 的 3 项核心阻塞点并写入本机 Markdown 知识图谱。',
    local: 'Air-Gap 本地执行（0 B 公网）：已在纯本地完成 Project-Helios-Q4 纪要归档，所有公网连接保持硬切断。',
    bytes: '1.28 KB',
  },
};

function initWfAirlock(): void {
  const panel = document.getElementById('wfAirlockPanel');
  const scenBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-wf-scen]'));
  const airgapBtn = document.getElementById('wfAirgapBtn');
  const airgapTxt = document.getElementById('wfAirgapBtnText');
  const outboundStat = document.getElementById('wfOutboundStat');
  const rawEl = document.getElementById('wfRawText');
  const mapEl = document.getElementById('wfTokenMap');
  const maskedEl = document.getElementById('wfMaskedText');
  const sseEl = document.getElementById('wfSseText');
  const replayBtn = document.getElementById('wfReplaySse');
  const gateTitle = document.getElementById('wfGateTitle');
  const gateIcon = document.getElementById('wfGateIcon');
  const gateSub = document.getElementById('wfGateSub');
  const egressTitle = document.getElementById('wfEgressTitle');
  const egressTag = document.getElementById('wfEgressTag');
  const sseLabel = document.getElementById('wfSseLabel');
  const proxyStat = document.getElementById('wfProxyStat');

  let curKey = 'apikey';
  let airgap = false;
  let timer: number | null = null;

  const typeSse = (text: string) => {
    if (!sseEl) return;
    if (timer) window.clearInterval(timer);
    if (prefersReducedMotion) {
      sseEl.textContent = text;
      return;
    }
    sseEl.textContent = '';
    let i = 0;
    timer = window.setInterval(() => {
      i += 3;
      sseEl.textContent = text.slice(0, i);
      if (i >= text.length && timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }, 18);
  };

  const render = () => {
    const s = WF_SCENARIOS[curKey];
    scenBtns.forEach((b) => {
      const act = b.dataset.wfScen === curKey;
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', String(act));
    });

    if (panel) panel.setAttribute('data-airgap', String(airgap));
    if (airgapBtn) airgapBtn.setAttribute('aria-pressed', String(airgap));
    if (airgapTxt) airgapTxt.textContent = airgap ? '已锁定：Air-Gap 0 B 纯本地' : '开启 Air-Gap 0 B 硬锁';
    if (outboundStat) outboundStat.textContent = airgap ? 'OUTBOUND: 0 B (ALL PUBLIC BLOCKED)' : `OUTBOUND: ${s.bytes} (REDACTED ONLY)`;
    if (rawEl) rawEl.innerHTML = s.raw;
    if (mapEl) {
      mapEl.innerHTML = s.pairs
        .map(([k, v]) => `<div class="wf-map-row"><span class="wf-hi-secret">${k}</span><span>→</span><span class="wf-hi-token">${v}</span></div>`)
        .join('');
    }
    if (gateTitle) gateTitle.textContent = airgap ? 'HARD LOCK 0 B' : 'AIRLOCK ACTIVE';
    if (gateIcon) gateIcon.textContent = airgap ? '✕' : '⇄';
    if (gateSub) gateSub.textContent = airgap ? 'PUBLIC SEVERED' : 'REDACT / RESTORE';
    if (egressTitle) egressTitle.textContent = airgap ? '02 · 公网出站已硬阻断' : '02 · CLOUD WIRE (仅占位符)';
    if (egressTag) {
      egressTag.textContent = airgap ? '0 B BLOCKED' : 'ZERO LEAK';
      egressTag.className = `wf-status-tag ${airgap ? 'wf-status-tag--red' : 'wf-status-tag--green'}`;
    }
    if (sseLabel) sseLabel.textContent = airgap ? '03 · 四进程纯本地推理输出' : '03 · SSE STREAM 毫秒级原位还原';
    if (proxyStat) proxyStat.textContent = airgap ? '公网硬阻断 · 0 B' : `易失脱敏代理 · ${s.bytes}`;
    if (maskedEl) {
      maskedEl.innerHTML = airgap
        ? '<span class="wf-hi-secret">AIRGAP_LOCKED</span> 已切断全部公网 Socket（0 B 出站），当前推理完全在本机 PolyStrata 闭环完成。'
        : s.masked;
    }

    typeSse(airgap ? s.local : s.sse);
  };

  scenBtns.forEach((b) => {
    b.addEventListener('click', () => {
      curKey = b.dataset.wfScen || 'apikey';
      render();
    });
  });

  airgapBtn?.addEventListener('click', () => {
    airgap = !airgap;
    render();
  });

  replayBtn?.addEventListener('click', () => {
    const s = WF_SCENARIOS[curKey];
    typeSse(airgap ? s.local : s.sse);
  });

  render();
}

/* =========================================================================
 * 5. MODULE 3: 6-TIER HARDWARE TABLE + LOCOMO 95.0% & LINGER BENCHMARK
 * ========================================================================= */
const WF_HW_ROWS = [
  { p: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tok: 41, score: '31.5', eq: '≈ Gemini 2.5 Pro' },
  { p: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: 29.9, score: '53.4', eq: '≈ Claude Sonnet 4.6' },
  { p: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tok: 30, score: '54.2', eq: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 50, score: '53.9', eq: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 68, score: '53.9', eq: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: 128.5, score: '58.8', eq: '≈ Claude Opus 4.6' },
];

const WF_LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, text: '95.0%', top: true },
  { name: 'Zep', val: 94.7, text: '94.7%', top: false },
  { name: 'Mem0', val: 92.5, text: '92.5%', top: false },
  { name: 'Hindsight', val: 92.0, text: '92.0%', top: false },
  { name: 'GPT-4o-mini', val: 72.9, text: '72.9%', top: false },
  { name: 'OpenAI Memory', val: 52.9, text: '52.9%', top: false },
];

const WF_LINGER = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, text: '55.6% (20/36)', top: true },
  { name: 'GPT-5.6-Sol', val: 41.7, text: '41.7%', top: false },
  { name: 'GPT-5.6-Luna', val: 22.2, text: '22.2%', top: false },
];

function initWfBenchmarks(): void {
  const tbody = document.getElementById('wfBenchBody');
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-wf-filter]'));
  const locomoEl = document.getElementById('wfLocomoBars');
  const lingerEl = document.getElementById('wfLingerBars');

  const renderRows = (filter: string) => {
    if (!tbody) return;
    const list = filter === 'all' ? WF_HW_ROWS : WF_HW_ROWS.filter((r) => r.p === filter);
    tbody.innerHTML = list
      .map((r) => {
        const pct = Math.round((r.tok / 128.5) * 100);
        return `
          <tr>
            <td class="wf-td-hw">${r.tier}</td>
            <td class="wf-td-model">${r.model}</td>
            <td>
              <div class="wf-tok-cell">
                <span>${r.tok} tok/s</span>
                <div class="wf-tok-track"><div class="wf-tok-fill" style="width:${pct}%"></div></div>
              </div>
            </td>
            <td><strong>${r.score}</strong></td>
            <td><span class="${r.eq.includes('Opus') ? 'wf-badge-info' : 'wf-badge-info-soft'}">${r.eq}</span></td>
          </tr>
        `;
      })
      .join('');
  };

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      const f = b.dataset.wfFilter || 'all';
      btns.forEach((x) => {
        const act = x.dataset.wfFilter === f;
        x.classList.toggle('is-active', act);
        x.setAttribute('aria-selected', String(act));
      });
      renderRows(f);
    });
  });

  renderRows('all');

  if (locomoEl) {
    locomoEl.innerHTML = WF_LOCOMO.map(
      (i) => `
      <div class="wf-bar-item ${i.top ? 'is-top' : ''}">
        <div class="wf-bar-item__top"><span>${i.name}</span><span class="wf-mono-caption">${i.text}</span></div>
        <div class="wf-bar-track"><div class="wf-bar-fill wf-bar-fill--purple" style="width:${i.val}%"></div></div>
      </div>`
    ).join('');
  }

  if (lingerEl) {
    lingerEl.innerHTML = WF_LINGER.map(
      (i) => `
      <div class="wf-bar-item ${i.top ? 'is-top' : ''}">
        <div class="wf-bar-item__top"><span>${i.name}</span><span class="wf-mono-caption">${i.text}</span></div>
        <div class="wf-bar-track"><div class="wf-bar-fill wf-bar-fill--green" style="width:${i.val}%"></div></div>
      </div>`
    ).join('');
  }
}

/* =========================================================================
 * 6. MODULE 4: INSTALL COMMANDER + ED25519 DRY-RUN + SHA-256 APPROVAL CARD
 * ========================================================================= */
const WF_PLATS: Record<string, { desc: string; cmd: string }> = {
  macos: {
    desc: 'macOS Apple Silicon (.dmg) · 免 sudo · 升级完整保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    desc: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    desc: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 与 Ed25519 验签',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    desc: 'Android (.apk) + iOS TestFlight · 移动端审批本机 Live Center 任务',
    cmd: 'lingerx pair --mobile --verify-ed25519 # Android APK / iOS TestFlight',
  },
};

function initWfInstall(): void {
  const platBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-wf-plat]'));
  const descEl = document.getElementById('wfPlatDesc');
  const codeEl = document.getElementById('wfCmdCode');
  const copyBtn = document.getElementById('wfCopyBtn');
  const dryBtn = document.getElementById('wfDryRunBtn');
  const dryOut = document.getElementById('wfDryRunOut');

  let curPlat = 'macos';
  const setPlat = (p: string) => {
    curPlat = p;
    const data = WF_PLATS[p] || WF_PLATS.macos;
    platBtns.forEach((b) => {
      const act = b.dataset.wfPlat === p;
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', String(act));
    });
    if (descEl) descEl.textContent = data.desc;
    if (codeEl) codeEl.textContent = data.cmd;
  };
  platBtns.forEach((b) => b.addEventListener('click', () => setPlat(b.dataset.wfPlat || 'macos')));
  setPlat('macos');

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(WF_PLATS[curPlat].cmd);
    } catch {
      // ignore
    }
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1500);
  });

  const lines = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[dry-run] 零副作用预检开启，将保留现有 ~/.lingerx 配置与 Memory Wiki',
    '[edge]    连接 Cloudflare Worker 获取 v0.13.0 清单与 Ed25519 签名...',
    '[pubkey]  a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
    '[verify]  Ed25519 Fail-Closed 签名校验通过 ✓',
    '[sha256]  安装包完整性摘要 100% 匹配 ✓',
    '[done]    免 sudo / 免 UAC 原生部署就绪。',
  ];

  let dryTimer: number | null = null;
  const runDry = () => {
    if (!dryOut) return;
    if (dryTimer) window.clearInterval(dryTimer);
    if (prefersReducedMotion) {
      dryOut.textContent = lines.join('\n');
      return;
    }
    dryOut.textContent = '';
    let idx = 0;
    dryTimer = window.setInterval(() => {
      dryOut.textContent += (idx === 0 ? '' : '\n') + lines[idx];
      idx += 1;
      if (idx >= lines.length && dryTimer) {
        window.clearInterval(dryTimer);
        dryTimer = null;
      }
    }, 180);
  };
  if (dryOut) dryOut.textContent = lines.join('\n');
  dryBtn?.addEventListener('click', runDry);

  // SHA-256 Approval Card
  const card = document.getElementById('wfApprovalCard');
  const badge = document.getElementById('wfApprovalBadge');
  const payload = document.getElementById('wfPayloadBytes');
  const actual = document.getElementById('wfHashActual');
  const msg = document.getElementById('wfApprovalMsg');
  const approveBtn = document.getElementById('wfApproveBtn');
  const tamperBtn = document.getElementById('wfTamperBtn');
  const resetBtn = document.getElementById('wfResetBtn');

  const OK_PAYLOAD = '{"agent":"another-me","version":"v0.13.0","airlock":"0B"}';
  const BAD_PAYLOAD = '{"agent":"another-me","version":"v0.13.0","airlock":"0b"}';
  const OK_HASH = '7c41b9e02f8a61d34c90e1b2f7a58d31e6c2409f8b1a7d3e50c2f1a894d6b301';
  const BAD_HASH = 'e309f51c48b207da91e6c4f82301a7b5d9420e61c8f3b27a15d09e4c6218a7f0';

  const setState = (st: 'pending' | 'approved' | 'tampered') => {
    if (!card || !badge || !payload || !actual || !msg) return;
    card.setAttribute('data-state', st);
    if (st === 'pending') {
      badge.textContent = '待人工审批';
      payload.textContent = OK_PAYLOAD;
      actual.textContent = OK_HASH;
      msg.textContent = 'SHA-256 校验一致，等待你的确认指令。';
    } else if (st === 'approved') {
      badge.textContent = '已签发 · 哈希锁定 ✓';
      payload.textContent = OK_PAYLOAD;
      actual.textContent = OK_HASH;
      msg.textContent = '审批通过：载荷 SHA-256 字节级一致，经 Fill-Not-Reveal 金库代填凭据后安全外发。';
    } else {
      badge.textContent = '1-BYTE 篡改熔断 ✕';
      payload.textContent = BAD_PAYLOAD;
      actual.textContent = BAD_HASH;
      msg.textContent = 'Fail-Closed 熔断：检测到载荷 1 字节变化（"0B" → "0b"），SHA-256 失配，外发已强制阻断！';
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (card?.getAttribute('data-state') === 'tampered') {
      if (msg) msg.textContent = '拒绝放行：载荷已触发 SHA-256 篡改熔断，请先重置为洁净载荷。';
      return;
    }
    setState('approved');
  });
  tamperBtn?.addEventListener('click', () => setState('tampered'));
  resetBtn?.addEventListener('click', () => setState('pending'));
}

/* =========================================================================
 * 7. GSAP + SCROLLTRIGGER CHOREOGRAPHY
 * ========================================================================= */
function initScroll(): void {
  if (prefersReducedMotion) return;
  gsap.utils.toArray<HTMLElement>('.wf-reveal').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 22, opacity: 0.96 },
      {
        y: 0,
        opacity: 1,
        duration: 0.6,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initDesignerHeroStage();
  initWfPoly();
  initWfAirlock();
  initWfBenchmarks();
  initWfInstall();
  initScroll();
});

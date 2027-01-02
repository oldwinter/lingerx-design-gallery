import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. Mobile Navigation Drawer                                                */
/* -------------------------------------------------------------------------- */
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileDrawer = document.getElementById('mobileDrawer');
if (mobileMenuBtn && mobileDrawer) {
  mobileMenuBtn.addEventListener('click', () => {
    const isHidden = mobileDrawer.hasAttribute('hidden');
    if (isHidden) {
      mobileDrawer.removeAttribute('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', 'true');
    } else {
      mobileDrawer.setAttribute('hidden', '');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    }
  });
  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.setAttribute('hidden', '');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* -------------------------------------------------------------------------- */
/* 2. Hero Signature Three-Diagonal-Red-Stripe Canvas (Raycast Launch Motif)  */
/* -------------------------------------------------------------------------- */
function initHeroStripeCanvas() {
  const canvas = document.getElementById('heroStripeCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = rect.width || window.innerWidth;
    height = rect.height || 720;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  };
  resize();

  const particles = Array.from({ length: 34 }, (_, i) => ({
    x: (i * 97) % 1000 / 1000,
    y: (i * 53) % 1000 / 1000,
    r: 1 + (i % 3) * 0.55,
    speed: 0.00018 + (i % 5) * 0.00006,
  }));

  let t = 0;
  const draw = (isStatic = true) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // Three signature diagonal Raycast red stripes across the top of Hero
    ctx.save();
    const stripeBaseY = Math.min(height * 0.34, 270);
    const stripes = [
      { offset: -110, thick: 56, alpha: 0.32, drift: 16 },
      { offset: 0, thick: 72, alpha: 0.42, drift: -18 },
      { offset: 118, thick: 46, alpha: 0.24, drift: 12 },
    ];

    stripes.forEach((s, idx) => {
      const wave = prefersReducedMotion ? 0 : Math.sin(t * 0.7 + idx * 1.4) * s.drift;
      ctx.save();
      ctx.translate(width * 0.5 + s.offset + wave, stripeBaseY - 90);
      ctx.rotate(-0.34);

      const grad = ctx.createLinearGradient(-width * 0.65, 0, width * 0.65, 0);
      grad.addColorStop(0, 'rgba(161, 19, 26, 0)');
      grad.addColorStop(0.22, `rgba(161, 19, 26, ${s.alpha * 0.85})`);
      grad.addColorStop(0.5, `rgba(255, 87, 87, ${s.alpha})`);
      grad.addColorStop(0.78, `rgba(161, 19, 26, ${s.alpha * 0.75})`);
      grad.addColorStop(1, 'rgba(7, 8, 10, 0)');

      ctx.fillStyle = grad;
      ctx.fillRect(-width * 0.75, -s.thick / 2, width * 1.5, s.thick);
      ctx.restore();
    });

    // Subtle top ambient crimson glow fading seamlessly into #07080a
    const glow = ctx.createRadialGradient(width * 0.5, 40, 20, width * 0.5, 60, width * 0.55);
    glow.addColorStop(0, 'rgba(255, 87, 87, 0.14)');
    glow.addColorStop(0.55, 'rgba(161, 19, 26, 0.05)');
    glow.addColorStop(1, 'rgba(7, 8, 10, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Subtle precision dust particles along the stripe band
    particles.forEach((p) => {
      if (!prefersReducedMotion) {
        p.x = (p.x + p.speed) % 1;
      }
      const px = p.x * width;
      const py = p.y * Math.min(height * 0.55, 400);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();

    if (!isStatic) {
      t += 0.014;
    }
  };

  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* -------------------------------------------------------------------------- */
/* 3. Interactive Hero Command Palette                                        */
/* -------------------------------------------------------------------------- */
interface PaletteCommand {
  tag: string;
  metric: string;
  title: string;
  desc: string;
  href: string;
  cta: string;
  kvs: Array<{ k: string; v: string }>;
}

const PALETTE_COMMANDS: Record<string, PaletteCommand> = {
  polystrata: {
    tag: 'POLYSTRATA · MOE ROUTER',
    metric: '399 tok/s',
    title: '12 GB 显卡直跑 125B Claude 级模型',
    desc: '热专家驻留 GPU VRAM、温专家协同系统 RAM、冷专家按需零阻塞调入 NVMe；叠加 BasinKV 稀疏卸载，RTX 4090 D 开启 DFlash2 峰值达 399 tok/s，全程 ¥0.00 Token 费。',
    href: '#polystrata',
    cta: '打开 PolyStrata 路由演练台 →',
    kvs: [
      { k: 'RTX 3060 12 GB + 64 GB', v: '45.5 tok/s · 125B' },
      { k: '8 GB 显存 @ 128K', v: '82–94 tok/s' },
      { k: 'Apple M5 Ultra @ 256K', v: '105 tok/s' },
      { k: '云端推理成本', v: '¥0.00 / token' },
    ],
  },
  wiki: {
    tag: 'MEMORY WIKI · ANOTHER ME',
    metric: '95.0% LoCoMo',
    title: '告诉一个助手，全员都知道的本机纯文本知识图谱',
    desc: '每夜自动将邮件、聊天与会议沉淀为本机纯文本 Markdown 知识图谱（可读、可 grep、可 Git 版本控制），跨 Claude Code / Codex / Pi / Antigravity 共享，安静自动化无变化 0 Token。',
    href: '#benchmarks',
    cta: '查看 LoCoMo 95.0% 基准对比 →',
    kvs: [
      { k: 'LingerX Memory Wiki', v: '95.0% (行业第一)' },
      { k: '对比 Zep / Mem0', v: '94.7% / 92.5%' },
      { k: '对比 OpenAI Memory', v: '52.9% (+42.1%)' },
      { k: '主动式监听', v: 'Dreaming + --on' },
    ],
  },
  airlock: {
    tag: 'PRIVACY AIRLOCK · ZERO TRUST',
    metric: '0 B Air-Gap',
    title: '纯易失 RAM 双向脱敏与四进程纯本地离线硬锁',
    desc: '云端调用前在易失内存中脱敏密钥、内网 IP (10.24.8.19) 与机密代号，原词永不离机、永不落盘；SSE 返回毫秒级还原，支持一键切入 Air-Gap 0 B 硬锁。',
    href: '#airlock',
    cta: '进入 Privacy Airlock 实时沙盒 →',
    kvs: [
      { k: '脱敏介质', v: '纯易失 RAM (不落盘)' },
      { k: 'Air-Gap 出站', v: '0 B · 四进程纯本地' },
      { k: '凭据金库', v: 'Fill-Not-Reveal' },
      { k: '浏览器旁观', v: 'Open Kitchen + Take Over' },
    ],
  },
  kernel: {
    tag: 'HERDR-CORE · L1/L2 KERNEL',
    metric: '24 GB 4-Tier',
    title: '桌面壳热升级不杀 Agent，意外重启无缝断点续跑',
    desc: 'L1 热升级保活确保更新界面不打断后台运行的编程助手；内置 WebGL 分屏终端与结构化 Diff 对话，并针对 24 GB 消费级内存提供四级进程归因与一键安全减压。',
    href: '#architecture',
    cta: '体验 24 GB 四级进程安全减压 →',
    kvs: [
      { k: 'L1 保活机制', v: '桌面壳热升级不断电' },
      { k: 'L2 容灾恢复', v: '异常重启断点续跑' },
      { k: 'Herdr-Core', v: 'WebGL 分屏 + Diff' },
      { k: '内存防 OOM', v: '四级归因一键减压' },
    ],
  },
  install: {
    tag: 'SUPPLY CHAIN · ED25519',
    metric: 'Fail-Closed',
    title: '一行命令全端部署，Cloudflare Worker 边缘 Ed25519 验签',
    desc: '支持 LINGERX_DRY_RUN=1 零副作用预检、免 sudo/UAC、强制 SHA-256 校验并保留 ~/.lingerx；外发前附带 SHA-256 载荷哈希锁审批，1 字节篡改即熔断。',
    href: '#install',
    cta: '进入安装指挥台与哈希锁审批 →',
    kvs: [
      { k: '预检模式', v: 'LINGERX_DRY_RUN=1' },
      { k: '全端原生包', v: 'macOS/Win/Linux/Mobile' },
      { k: '边缘验签', v: 'Ed25519 Fail-Closed' },
      { k: '外发熔断', v: 'SHA-256 1-bit 锁' },
    ],
  },
};

function initCommandPalette() {
  const rows = Array.from(document.querySelectorAll<HTMLButtonElement>('#paletteList .palette-row'));
  const searchInput = document.getElementById('paletteSearch') as HTMLInputElement | null;
  const tagEl = document.getElementById('previewTag');
  const metricEl = document.getElementById('previewMetric');
  const titleEl = document.getElementById('previewTitle');
  const descEl = document.getElementById('previewDesc');
  const kvGrid = document.getElementById('previewKvGrid');
  const actionLink = document.getElementById('previewActionLink') as HTMLAnchorElement | null;

  const selectCommand = (key: string) => {
    const data = PALETTE_COMMANDS[key];
    if (!data) return;
    rows.forEach((r) => {
      const active = r.dataset.cmd === key;
      r.classList.toggle('is-active', active);
      r.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (tagEl) tagEl.textContent = data.tag;
    if (metricEl) metricEl.textContent = data.metric;
    if (titleEl) titleEl.textContent = data.title;
    if (descEl) descEl.textContent = data.desc;
    if (actionLink) {
      actionLink.href = data.href;
      actionLink.textContent = data.cta;
    }
    if (kvGrid) {
      kvGrid.innerHTML = data.kvs
        .map(
          (item) =>
            `<div class="preview-kv"><span class="caption-sm">${item.k}</span><strong class="body-sm-strong">${item.v}</strong></div>`
        )
        .join('');
    }
  };

  rows.forEach((row) => {
    row.addEventListener('click', () => {
      if (row.dataset.cmd) selectCommand(row.dataset.cmd);
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      let firstVisible: HTMLButtonElement | null = null;
      rows.forEach((row) => {
        const text = (row.textContent || '').toLowerCase() + ' ' + (row.dataset.cmd || '');
        const match = !q || text.includes(q);
        row.hidden = !match;
        if (match && !firstVisible) firstVisible = row;
      });
      if (firstVisible && (firstVisible as HTMLButtonElement).dataset.cmd) {
        selectCommand((firstVisible as HTMLButtonElement).dataset.cmd!);
      }
    });
  }

  // Keyboard navigation when focused inside palette or shortcut ⌘K
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      searchInput?.focus();
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'i') {
      e.preventDefault();
      document.getElementById('install')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 4. PolyStrata MoE + BasinKV Real-Time Routing Canvas & 4-Tier Switcher     */
/* -------------------------------------------------------------------------- */
interface PolyPreset {
  model: string;
  context: string;
  tokBase: number;
  tokDflash: number;
  canDflash: boolean;
  note: string;
  noteDflash: string;
  vramText: string;
  vramPct: number;
  ramText: string;
  ramPct: number;
  nvmeText: string;
  nvmePct: number;
  basinText: string;
  basinPct: number;
  hotCount: number;
  warmCount: number;
}

const POLY_PRESETS: Record<string, PolyPreset> = {
  gb8: {
    model: 'Qwen4-35B-A3B · 消费级 8 GB 显存',
    context: 'BasinKV 128K Active',
    tokBase: 89.4,
    tokDflash: 94.0,
    canDflash: false,
    note: '消费级 8 GB 显存飙至 82–94 tok/s @ 128K · 零显存溢出',
    noteDflash: '消费级 8 GB 显存飙至 82–94 tok/s @ 128K · 零显存溢出',
    vramText: '6.8 / 8 GB',
    vramPct: 85,
    ramText: '18.4 / 32 GB',
    ramPct: 58,
    nvmeText: '冷专家按需 3.2 GB/s',
    nvmePct: 18,
    basinText: '128K · 稀疏卸载 76%',
    basinPct: 76,
    hotCount: 6,
    warmCount: 4,
  },
  gb12: {
    model: 'Qwen3.8-Flash-Next (125B) · RTX 3060 12 GB + 64 GB RAM',
    context: 'BasinKV 128K Active',
    tokBase: 45.5,
    tokDflash: 45.5,
    canDflash: false,
    note: 'Claude 级 125B 模型 · 12 GB 消费卡 + 64 GB RAM 稳跑 45.5 tok/s',
    noteDflash: 'Claude 级 125B 模型 · 12 GB 消费卡 + 64 GB RAM 稳跑 45.5 tok/s',
    vramText: '10.8 / 12 GB',
    vramPct: 90,
    ramText: '42.0 / 64 GB',
    ramPct: 66,
    nvmeText: '冷专家零阻塞调入',
    nvmePct: 24,
    basinText: '128K · 稀疏卸载 78%',
    basinPct: 78,
    hotCount: 5,
    warmCount: 6,
  },
  gb24: {
    model: 'Qwen4-35B-A3B / Qwen3.8 · RTX 4090 D 24 GB',
    context: 'BasinKV 256K Active',
    tokBase: 191.0,
    tokDflash: 399.0,
    canDflash: true,
    note: 'RTX 4090 D 24 GB 达 131–191 tok/s @ 256K（可开启 DFlash2 提速至 399）',
    noteDflash: 'DFlash2 投机解码已激活 · RTX 4090 D 24 GB 峰值冲至 399 tok/s @ 256K',
    vramText: '21.4 / 24 GB',
    vramPct: 89,
    ramText: '24.6 / 64 GB',
    ramPct: 38,
    nvmeText: '极速缓存命中 99.2%',
    nvmePct: 8,
    basinText: '256K · 稀疏卸载 84%',
    basinPct: 84,
    hotCount: 9,
    warmCount: 3,
  },
  m5: {
    model: 'Apple M5 Ultra · 统一内存架构',
    context: 'BasinKV 256K Active',
    tokBase: 105.0,
    tokDflash: 105.0,
    canDflash: false,
    note: 'Apple M5 Ultra 统一内存稳定 105 tok/s @ 256K · 零 PCIe 拷贝开销',
    noteDflash: 'Apple M5 Ultra 统一内存稳定 105 tok/s @ 256K · 零 PCIe 拷贝开销',
    vramText: 'Unified · 零拷贝共享',
    vramPct: 74,
    ramText: '统一池协同 512 GB/s+',
    ramPct: 74,
    nvmeText: 'NVMe 冷归档待命',
    nvmePct: 10,
    basinText: '256K · 稀疏卸载 82%',
    basinPct: 82,
    hotCount: 8,
    warmCount: 4,
  },
};

function initPolyStrata() {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#polyPresetTabs .pill-tab'));
  const dflashInput = document.getElementById('dflashToggle') as HTMLInputElement | null;
  const dflashBadge = document.getElementById('dflashBadge');
  const modelLabel = document.getElementById('polyModelLabel');
  const contextBadge = document.getElementById('polyContextBadge');
  const tokValEl = document.getElementById('polyTokVal');
  const noteEl = document.getElementById('polyTierNote');
  const vramText = document.getElementById('polyVramText');
  const vramBar = document.getElementById('polyVramBar');
  const ramText = document.getElementById('polyRamText');
  const ramBar = document.getElementById('polyRamBar');
  const nvmeText = document.getElementById('polyNvmeText');
  const nvmeBar = document.getElementById('polyNvmeBar');
  const basinText = document.getElementById('polyBasinText');
  const basinBar = document.getElementById('polyBasinBar');
  const canvas = document.getElementById('polyCanvas') as HTMLCanvasElement | null;

  let currentKey = 'gb12';
  let displayTok = 45.5;
  let targetTok = 45.5;
  let dflashOn = false;

  const applyPreset = (key: string) => {
    currentKey = key;
    const p = POLY_PRESETS[key];
    if (!p) return;

    tabs.forEach((btn) => {
      const active = btn.dataset.preset === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (dflashInput) {
      if (key === 'gb24') {
        dflashInput.disabled = false;
      } else {
        dflashOn = false;
        dflashInput.checked = false;
        dflashInput.disabled = false;
      }
    }

    const useDflash = key === 'gb24' && dflashOn;
    targetTok = useDflash ? p.tokDflash : p.tokBase;

    if (dflashBadge) {
      dflashBadge.textContent = useDflash ? '399 PEAK' : key === 'gb24' ? 'READY' : '4090 D 专属';
      dflashBadge.style.color = useDflash ? '#59d499' : '';
    }
    if (modelLabel) modelLabel.textContent = p.model;
    if (contextBadge) contextBadge.textContent = p.context;
    if (noteEl) noteEl.textContent = useDflash ? p.noteDflash : p.note;
    if (vramText) vramText.textContent = p.vramText;
    if (vramBar) vramBar.style.width = `${p.vramPct}%`;
    if (ramText) ramText.textContent = p.ramText;
    if (ramBar) ramBar.style.width = `${p.ramPct}%`;
    if (nvmeText) nvmeText.textContent = p.nvmeText;
    if (nvmeBar) nvmeBar.style.width = `${p.nvmePct}%`;
    if (basinText) basinText.textContent = p.basinText;
    if (basinBar) basinBar.style.width = `${p.basinPct}%`;

    if (prefersReducedMotion && tokValEl) {
      displayTok = targetTok;
      tokValEl.textContent = targetTok.toFixed(1);
    }
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      if (tab.dataset.preset) applyPreset(tab.dataset.preset);
    });
  });

  if (dflashInput) {
    dflashInput.addEventListener('change', () => {
      dflashOn = dflashInput.checked;
      if (dflashOn && currentKey !== 'gb24') {
        applyPreset('gb24');
        dflashInput.checked = true;
        dflashOn = true;
      }
      applyPreset(currentKey);
    });
  }

  applyPreset('gb12');

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let frame = 0;
  const packets = Array.from({ length: 18 }, (_, i) => ({
    lane: i % 3,
    progress: (i * 0.17) % 1,
    speed: 0.008 + (i % 4) * 0.003,
  }));

  const render = (isStatic = true) => {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, rect.width || 720);
    const h = 310;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#07080a';
    ctx.fillRect(0, 0, w, h);

    const p = POLY_PRESETS[currentKey];
    const speedBoost = currentKey === 'gb24' && dflashOn ? 2.1 : currentKey === 'gb24' ? 1.45 : 1;

    // Subtle hairline grid
    ctx.strokeStyle = '#18191a';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 24; y < h; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // 3 MoE Strata Lanes (Hot VRAM, Warm RAM, Cold NVMe)
    const lanes = [
      { y: 54, label: 'HOT · GPU VRAM', color: '#ffc533', fill: 'rgba(255,197,51,0.14)', nodes: p.hotCount },
      { y: 120, label: 'WARM · SYS RAM', color: '#57c1ff', fill: 'rgba(87,193,255,0.14)', nodes: p.warmCount },
      { y: 186, label: 'COLD · NVMe', color: '#9c9c9d', fill: 'rgba(156,156,157,0.12)', nodes: 3 },
    ];

    const leftPad = 18;
    const laneLeft = Math.min(138, w * 0.28);
    const laneRight = w - 20;

    lanes.forEach((lane, laneIdx) => {
      ctx.fillStyle = '#9c9c9d';
      ctx.font = '500 11px Inter, system-ui, sans-serif';
      ctx.fillText(lane.label, leftPad, lane.y + 4);

      // Lane rail
      ctx.strokeStyle = '#242728';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(laneLeft, lane.y);
      ctx.lineTo(laneRight, lane.y);
      ctx.stroke();

      // Expert cells
      const count = Math.min(lane.nodes, w < 420 ? 5 : 9);
      const span = laneRight - laneLeft - 24;
      const step = count > 1 ? span / (count - 1) : 0;
      for (let i = 0; i < count; i++) {
        const cx = laneLeft + 12 + i * step;
        const pulse = prefersReducedMotion ? 0 : Math.sin(frame * 0.08 * speedBoost + i * 0.9 + laneIdx) * 0.5 + 0.5;
        ctx.fillStyle = lane.fill;
        ctx.strokeStyle = lane.color;
        ctx.globalAlpha = 0.45 + pulse * 0.55;
        ctx.beginPath();
        ctx.roundRect(cx - 11, lane.y - 10, 22, 20, 4);
        ctx.fill();
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    });

    // Moving routing packets
    packets.forEach((pkt) => {
      if (!prefersReducedMotion) {
        pkt.progress = (pkt.progress + pkt.speed * speedBoost) % 1;
      }
      const lane = lanes[pkt.lane];
      const px = laneLeft + pkt.progress * (laneRight - laneLeft);
      ctx.fillStyle = lane.color;
      ctx.beginPath();
      ctx.arc(px, lane.y, 2.8, 0, Math.PI * 2);
      ctx.fill();
    });

    // Bottom BasinKV Sparse Curve vs Dense Baseline
    const chartTop = 228;
    const chartBottom = h - 18;
    ctx.strokeStyle = '#242728';
    ctx.beginPath();
    ctx.moveTo(leftPad, chartTop - 10);
    ctx.lineTo(w - 18, chartTop - 10);
    ctx.stroke();

    ctx.fillStyle = '#9c9c9d';
    ctx.font = '500 11px Inter, system-ui, sans-serif';
    ctx.fillText('BasinKV 稀疏上下文显存曲线 (对比传统全量 KV 暴涨)', leftPad, chartTop + 6);

    // Traditional linear OOM line (dashed red)
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(255, 97, 97, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(leftPad, chartBottom);
    ctx.lineTo(w - 20, chartTop + 14);
    ctx.stroke();
    ctx.restore();

    // BasinKV compressed flat-logarithmic curve (green)
    ctx.strokeStyle = '#59d499';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const ratio = i / steps;
      const x = leftPad + ratio * (w - 20 - leftPad);
      const ripple = prefersReducedMotion ? 0 : Math.sin(ratio * 8 + frame * 0.06) * 2.2;
      const y = chartBottom - Math.log1p(ratio * 3.5) * 14 + ripple;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Smooth ticking tok/s readout
    if (!prefersReducedMotion && tokValEl) {
      displayTok += (targetTok - displayTok) * 0.14;
      const jitter = Math.sin(frame * 0.09) * (targetTok > 100 ? 0.6 : 0.15);
      tokValEl.textContent = (displayTok + jitter).toFixed(1);
    }

    if (!isStatic) {
      frame += 1;
    }
  };

  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic));
}

/* -------------------------------------------------------------------------- */
/* 5. Privacy Airlock Sandbox + Air-Gap 0 B Four-Process Lock                 */
/* -------------------------------------------------------------------------- */
interface AirlockScenario {
  localHtml: string;
  cloudHtml: string;
  restoreHtml: string;
  bytes: string;
}

const AIRLOCK_SCENARIOS: Record<string, AirlockScenario> = {
  apikey: {
    localHtml: `> 排查支付网关超时并自动轮换凭证\nAPI_KEY = <span class="tok-secret">sk-live-9f8a7c2d1e4b6091f3a8</span>\nENDPOINT = https://pay.internal.corp/v2`,
    cloudHtml: `> 排查支付网关超时并自动轮换凭证\nAPI_KEY = <span class="tok-mask">[AIRLOCK_SECRET_01]</span>\nENDPOINT = https://pay.internal.corp/v2`,
    restoreHtml: `✓ SSE 流式响应已在本机 RAM 毫秒级还原：\n已为 <span class="tok-restored">sk-live-9f8a7c2d1e4b6091f3a8</span> 生成新令牌并写入 Fill-Not-Reveal 金库。`,
    bytes: '312 B (已脱敏)',
  },
  ip: {
    localHtml: `> 诊断内网核心数据库主从同步延迟\nPRIMARY_HOST = <span class="tok-secret">10.24.8.19</span>:5432\nREPLICA_HOST = <span class="tok-secret">10.24.8.22</span>:5432`,
    cloudHtml: `> 诊断内网核心数据库主从同步延迟\nPRIMARY_HOST = <span class="tok-mask">[AIRLOCK_LAN_IP_01]</span>:5432\nREPLICA_HOST = <span class="tok-mask">[AIRLOCK_LAN_IP_02]</span>:5432`,
    restoreHtml: `✓ SSE 流式响应已在本机 RAM 毫秒级还原：\n建议在 <span class="tok-restored">10.24.8.19</span> 调整 wal_sender_timeout 并校验 <span class="tok-restored">10.24.8.22</span> 槽位。`,
    bytes: '284 B (已脱敏)',
  },
  project: {
    localHtml: `> 起草 Q4 架构评审纪要并同步核心里程碑\nCODENAME = <span class="tok-secret">Project-Helios-9</span>\nTARGET_REVENUE = <span class="tok-secret">¥48,000,000</span>`,
    cloudHtml: `> 起草 Q4 架构评审纪要并同步核心里程碑\nCODENAME = <span class="tok-mask">[AIRLOCK_PROJ_01]</span>\nTARGET_REVENUE = <span class="tok-mask">[AIRLOCK_METRIC_02]</span>`,
    restoreHtml: `✓ SSE 流式响应已在本机 RAM 毫秒级还原：\n已将 <span class="tok-restored">Project-Helios-9</span> 的 <span class="tok-restored">¥48,000,000</span> 里程碑写入本机 Memory Wiki。`,
    bytes: '338 B (已脱敏)',
  },
};

function initPrivacyAirlock() {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#airlockScenarioTabs .pill-tab'));
  const localPane = document.getElementById('airlockLocalPane');
  const cloudPane = document.getElementById('airlockCloudPane');
  const restorePane = document.getElementById('airlockRestorePane');
  const outboundEl = document.getElementById('airlockOutboundBytes');
  const midTitle = document.getElementById('airlockMidTitle');
  const midBadge = document.getElementById('airlockMidBadge');
  const airgapBtn = document.getElementById('airgapToggle');
  const airgapLabel = document.getElementById('airgapLabel');
  const replayBtn = document.getElementById('replayAirlockBtn');
  const auditStatus = document.getElementById('auditModeStatus');
  const auditNetEls = Array.from(document.querySelectorAll<HTMLElement>('.audit-net'));
  const canvas = document.getElementById('airlockCanvas') as HTMLCanvasElement | null;

  let sceneKey = 'apikey';
  let airgapOn = false;
  let pulseBoost = 0;

  const updateView = () => {
    const s = AIRLOCK_SCENARIOS[sceneKey];
    if (!s) return;

    tabs.forEach((btn) => {
      const active = btn.dataset.scene === sceneKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (localPane) localPane.innerHTML = s.localHtml;

    if (airgapOn) {
      if (midTitle) midTitle.textContent = '02 · 公网链路状态（四进程已硬锁）';
      if (midBadge) midBadge.textContent = '0 B 公网阻断';
      if (cloudPane) {
        cloudPane.innerHTML = `<span class="tok-secret">[AIR-GAP 0 B 硬锁已生效]</span>\n所有外部 TCP/HTTPS 套接字已切断。\n当前指令已自动路由至本机 PolyStrata (127.0.0.1)，公网流量严格归零 0 B。`;
      }
      if (restorePane) {
        restorePane.innerHTML = s.restoreHtml.replace('SSE 流式响应已在本机 RAM 毫秒级还原', '纯本地 PolyStrata 离线推理完成（0 字节离机）');
      }
      if (outboundEl) {
        outboundEl.textContent = '0 B (Air-Gap 硬锁)';
        outboundEl.style.color = '#ff6161';
      }
      if (auditStatus) auditStatus.textContent = 'Air-Gap 0 B 离线硬锁 · 全公网阻断';
      auditNetEls.forEach((el) => {
        el.textContent = el.dataset.airgap || '0 B · 硬阻断';
        el.classList.add('audit-blocked');
      });
    } else {
      if (midTitle) midTitle.textContent = '02 · 云端可见载荷（全占位符）';
      if (midBadge) midBadge.textContent = '0 敏感字节泄露';
      if (cloudPane) cloudPane.innerHTML = s.cloudHtml;
      if (restorePane) restorePane.innerHTML = s.restoreHtml;
      if (outboundEl) {
        outboundEl.textContent = s.bytes;
        outboundEl.style.color = '#59d499';
      }
      if (auditStatus) auditStatus.textContent = '标准气闸模式 · 实时抓包审计';
      auditNetEls.forEach((el) => {
        el.textContent = el.dataset.normal || '已脱敏';
        el.classList.remove('audit-blocked');
      });
    }
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      if (tab.dataset.scene) {
        sceneKey = tab.dataset.scene;
        pulseBoost = 1;
        updateView();
      }
    });
  });

  if (airgapBtn && airgapLabel) {
    airgapBtn.addEventListener('click', () => {
      airgapOn = !airgapOn;
      airgapBtn.classList.toggle('is-airgap', airgapOn);
      airgapBtn.setAttribute('aria-pressed', airgapOn ? 'true' : 'false');
      airgapLabel.textContent = airgapOn ? 'Air-Gap 0 B 硬锁：已开启' : 'Air-Gap 0 B 硬锁：关闭';
      updateView();
    });
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      pulseBoost = 1.5;
      if (!prefersReducedMotion && cloudPane && restorePane) {
        gsap.fromTo([cloudPane, restorePane], { borderColor: '#57c1ff' }, { borderColor: '#242728', duration: 0.7 });
      }
      updateView();
    });
  }

  updateView();

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let t = 0;
  const drawBridge = (isStatic = true) => {
    const w = 200;
    const h = 180;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Top line: Outbound (Local -> Cloud)
    // Bottom line: Inbound SSE (Cloud -> Local)
    const yOut = 58;
    const yIn = 122;
    const cx = w / 2;

    if (airgapOn) {
      // Severed red lines + Air-Gap shield wall
      ctx.strokeStyle = 'rgba(255, 97, 97, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(14, yOut);
      ctx.lineTo(cx - 18, yOut);
      ctx.moveTo(cx + 18, yOut);
      ctx.lineTo(w - 14, yOut);
      ctx.moveTo(14, yIn);
      ctx.lineTo(cx - 18, yIn);
      ctx.moveTo(cx + 18, yIn);
      ctx.lineTo(w - 14, yIn);
      ctx.stroke();
      ctx.setLineDash([]);

      // Red barrier gate
      ctx.fillStyle = 'rgba(255, 97, 97, 0.16)';
      ctx.strokeStyle = '#ff6161';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(cx - 32, 34, 64, 112, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ff6161';
      ctx.font = '600 12px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('0 B', cx, 86);
      ctx.font = '500 10px Inter, sans-serif';
      ctx.fillText('AIR-GAP', cx, 104);
    } else {
      ctx.strokeStyle = '#242728';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(12, yOut);
      ctx.lineTo(w - 12, yOut);
      ctx.moveTo(12, yIn);
      ctx.lineTo(w - 12, yIn);
      ctx.stroke();

      // Central Volatile RAM Gate
      ctx.fillStyle = '#121212';
      ctx.strokeStyle = '#57c1ff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(cx - 34, 34, 68, 112, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f4f4f6';
      ctx.font = '600 10px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('RAM GATE', cx, 84);
      ctx.fillStyle = '#57c1ff';
      ctx.font = '500 10px Inter, sans-serif';
      ctx.fillText('双向脱敏', cx, 102);

      // Animated outbound (red -> yellow after gate) & inbound (yellow -> green after gate) packets
      const p1 = prefersReducedMotion ? 0.3 : (t * (0.015 + pulseBoost * 0.01)) % 1;
      const x1 = 14 + p1 * (w - 28);
      ctx.fillStyle = x1 < cx ? '#ff6161' : '#ffc533';
      ctx.beginPath();
      ctx.arc(x1, yOut, 4, 0, Math.PI * 2);
      ctx.fill();

      const p2 = prefersReducedMotion ? 0.7 : (t * (0.015 + pulseBoost * 0.01) + 0.5) % 1;
      const x2 = w - 14 - p2 * (w - 28);
      ctx.fillStyle = x2 > cx ? '#ffc533' : '#59d499';
      ctx.beginPath();
      ctx.arc(x2, yIn, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.textAlign = 'left';
    pulseBoost = Math.max(0, pulseBoost - 0.02);
    if (!isStatic) {
      t += 1;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => drawBridge(isStatic));
}

/* -------------------------------------------------------------------------- */
/* 6. 6-Tier Verified Hardware Benchmarks Filter                              */
/* -------------------------------------------------------------------------- */
interface HardwareRow {
  vendor: 'mac' | 'nvidia';
  name: string;
  model: string;
  tok: number;
  simplex: number;
  tier: string;
}

const HARDWARE_ROWS: HardwareRow[] = [
  { vendor: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tok: 41, simplex: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: 29.9, simplex: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tok: 30, simplex: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 50, simplex: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 68, simplex: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: 128.5, simplex: 58.8, tier: '≈ Claude Opus 4.6' },
];

function initBenchmarks() {
  const container = document.getElementById('hwList');
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#hwFilterTabs .pill-tab'));
  if (!container) return;

  const renderRows = (filter: string) => {
    tabs.forEach((btn) => {
      const active = btn.dataset.hw === filter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    const filtered = HARDWARE_ROWS.filter((r) => filter === 'all' || r.vendor === filter);
    container.innerHTML = filtered
      .map((row) => {
        const tokPct = Math.min(100, Math.round((row.tok / 135) * 100));
        const scorePct = Math.min(100, Math.round((row.simplex / 65) * 100));
        const barColor = row.vendor === 'nvidia' ? 'fill-green' : 'fill-blue';
        return `
          <div class="hw-row-card">
            <div class="hw-row-top">
              <div>
                <div class="hw-name">${row.name}</div>
                <div class="hw-model">${row.model}</div>
              </div>
              <span class="hw-tier-pill">${row.tier}</span>
            </div>
            <div class="hw-metrics-grid">
              <div class="hw-metric-box">
                <div class="hw-metric-head"><span>吞吐速度</span><strong>${row.tok} tok/s</strong></div>
                <div class="meter-track"><div class="meter-fill ${barColor}" style="width: ${tokPct}%"></div></div>
              </div>
              <div class="hw-metric-box">
                <div class="hw-metric-head"><span>SimplexAI 评分</span><strong>${row.simplex}</strong></div>
                <div class="meter-track"><div class="meter-fill fill-yellow" style="width: ${scorePct}%"></div></div>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    if (!prefersReducedMotion) {
      gsap.fromTo(
        container.querySelectorAll('.hw-row-card'),
        { y: 10 },
        { y: 0, duration: 0.28, stagger: 0.04, ease: 'power2.out' }
      );
    }
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      if (tab.dataset.hw) renderRows(tab.dataset.hw);
    });
  });

  renderRows('all');
}

/* -------------------------------------------------------------------------- */
/* 7. 24 GB Safe Memory Relief Mini-Interaction                               */
/* -------------------------------------------------------------------------- */
function initMemoryRelief() {
  const btn = document.getElementById('memRelieveBtn');
  const seg = document.getElementById('memIdleSeg');
  const status = document.getElementById('memStatusText');
  if (!btn || !seg || !status) return;

  let relieved = false;
  btn.addEventListener('click', () => {
    relieved = !relieved;
    if (relieved) {
      seg.style.width = '5%';
      status.textContent = '已安全释放 5.5 GB 冷缓存 · 当前 15.1 / 24.0 GB（0 Agent 中断）';
      btn.textContent = '恢复模拟负载';
    } else {
      seg.style.width = '28%';
      status.textContent = '当前占用 20.6 / 24.0 GB（含 6.7 GB 可回收）';
      btn.textContent = '一键安全减压';
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 8. Install Hub (4 Platforms + Dry-Run Ed25519 + SHA-256 Hash Lock)         */
/* -------------------------------------------------------------------------- */
const PLATFORM_INSTALL: Record<string, { badge: string; cmd: string; note: string }> = {
  macos: {
    badge: 'Apple Silicon .dmg',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '支持 LINGERX_DRY_RUN=1 零副作用预检 · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
  },
  windows: {
    badge: 'x64 setup.exe / portable.zip',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '内置 PowerShell & Git Bash，无需 WSL · 免 UAC 提权 · 强制 SHA-256 与 Ed25519 验签',
  },
  linux: {
    badge: 'x64 .tar.gz / Docker Compose',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '支持原生 systemd 用户服务与 Docker Compose · 免 root · 升级保留 ~/.lingerx',
  },
  mobile: {
    badge: 'Android .apk · iOS TestFlight',
    cmd: 'https://lingerx.oldwinter.top/#mobile-releases',
    note: 'Android 官方签名 .apk 与 iOS TestFlight 远程协同客户端，通过端到端加密直连本机桌面节点',
  },
};

function initInstallAndApproval() {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#platformTabs .pill-tab'));
  const badgeEl = document.getElementById('platformArtifactBadge');
  const cmdEl = document.getElementById('installCmdCode');
  const noteEl = document.getElementById('platformNote');
  const copyBtn = document.getElementById('copyCmdBtn');
  const dryRunBtn = document.getElementById('runDryRunBtn');
  const dryRunOut = document.getElementById('dryRunOutput');

  let currentPlatform = 'macos';

  const setPlatform = (key: string) => {
    const p = PLATFORM_INSTALL[key];
    if (!p) return;
    currentPlatform = key;
    tabs.forEach((b) => {
      const active = b.dataset.platform === key;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (badgeEl) badgeEl.textContent = p.badge;
    if (cmdEl) cmdEl.textContent = p.cmd;
    if (noteEl) noteEl.textContent = p.note;
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      if (tab.dataset.platform) setPlatform(tab.dataset.platform);
    });
  });

  if (copyBtn && cmdEl) {
    copyBtn.addEventListener('click', async () => {
      const text = cmdEl.textContent || '';
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // Fallback no-op in headless/restricted contexts
      }
      copyBtn.textContent = '已复制 ✓';
      setTimeout(() => {
        copyBtn.textContent = '复制命令';
      }, 1600);
    });
  }

  let dryRunTimer: number | null = null;
  if (dryRunBtn && dryRunOut) {
    dryRunBtn.addEventListener('click', () => {
      if (dryRunTimer) window.clearInterval(dryRunTimer);
      const isWin = currentPlatform === 'windows';
      const lines = [
        isWin
          ? 'PS> $env:LINGERX_DRY_RUN="1"; irm https://lingerx.oldwinter.top/install.ps1 | iex'
          : '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
        `[preflight] Platform=${currentPlatform} · Dry-run active (0 files modified, ~/.lingerx preserved)`,
        '[edge]      Fetching release manifest from Cloudflare Worker (Fail-Closed)...',
        '[ed25519]   Pinned pubkey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
        '[ed25519]   Signature verification: VALID (Ed25519 · 0.4ms)',
        '[sha256]    Artifact checksum match: 100% VERIFIED',
        '[result]    PASS — 移除 LINGERX_DRY_RUN=1 即可免 sudo / 免 UAC 完成安装。',
      ];
      dryRunOut.textContent = '';
      let idx = 0;
      if (prefersReducedMotion) {
        dryRunOut.textContent = lines.join('\n');
        return;
      }
      dryRunTimer = window.setInterval(() => {
        dryRunOut.textContent += (idx > 0 ? '\n' : '') + lines[idx];
        idx += 1;
        if (idx >= lines.length && dryRunTimer) {
          window.clearInterval(dryRunTimer);
          dryRunTimer = null;
        }
      }, 240);
    });
  }

  // SHA-256 Payload Hash Lock Approval Card
  const payloadEl = document.getElementById('payloadContent');
  const lockedHashEl = document.getElementById('lockedHashVal');
  const liveHashEl = document.getElementById('liveHashVal');
  const statusBadge = document.getElementById('approvalStatusBadge');
  const verdictEl = document.getElementById('approvalVerdict');
  const approveBtn = document.getElementById('approveBtn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('tamperBtn');
  const resetBtn = document.getElementById('resetApprovalBtn');

  const CLEAN_PAYLOAD = '{"action":"publish","ver":"0.13.0","dry_run":false,"airlock":"verified"}';
  const TAMPERED_PAYLOAD = '{"action":"publish","ver":"0.13.1","dry_run":false,"airlock":"verified"}';
  const CLEAN_HASH = '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08';
  const TAMPERED_HASH = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

  let tampered = false;

  const resetApproval = () => {
    tampered = false;
    if (payloadEl) payloadEl.textContent = CLEAN_PAYLOAD;
    if (lockedHashEl) lockedHashEl.textContent = CLEAN_HASH;
    if (liveHashEl) {
      liveHashEl.textContent = CLEAN_HASH;
      liveHashEl.classList.remove('is-mismatch', 'is-match');
    }
    if (statusBadge) {
      statusBadge.textContent = '待人工审批';
      statusBadge.className = 'approval-status is-pending';
    }
    if (verdictEl) {
      verdictEl.textContent = '哈希一致 · 等待你点击“批准放行”，或点击“模拟 1 字节篡改”检验 Fail-Closed 熔断机制。';
    }
    if (approveBtn) approveBtn.disabled = false;
  };

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      if (verdictEl) {
        verdictEl.textContent = '拒绝放行：检测到 1 字节篡改，SHA-256 哈希锁已硬熔断该次外发操作。';
      }
      return;
    }
    if (liveHashEl) {
      liveHashEl.classList.remove('is-mismatch');
      liveHashEl.classList.add('is-match');
    }
    if (statusBadge) {
      statusBadge.textContent = '已验签放行 ✓';
      statusBadge.className = 'approval-status is-approved';
    }
    if (verdictEl) {
      verdictEl.textContent = 'SHA-256 载荷哈希锁核验通过，操作已按原文精确放行并记入本地不可变审计日志。';
    }
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    if (payloadEl) payloadEl.textContent = TAMPERED_PAYLOAD;
    if (liveHashEl) {
      liveHashEl.textContent = TAMPERED_HASH;
      liveHashEl.classList.remove('is-match');
      liveHashEl.classList.add('is-mismatch');
    }
    if (statusBadge) {
      statusBadge.textContent = '1-bit 篡改熔断';
      statusBadge.className = 'approval-status is-tripped';
    }
    if (verdictEl) {
      verdictEl.textContent = 'FAIL-CLOSED 熔断触发！版本号被静默篡改 1 字节 (0.13.0 → 0.13.1)，复算哈希失配，外发通道已即时阻断。';
    }
    if (approveBtn) approveBtn.disabled = true;
  });

  resetBtn?.addEventListener('click', resetApproval);
  resetApproval();
}

/* -------------------------------------------------------------------------- */
/* 9. GSAP ScrollTrigger Choreography (Never hides <section> opacity!)        */
/* -------------------------------------------------------------------------- */
function initScrollChoreography() {
  if (prefersReducedMotion) return;

  gsap.utils.toArray<HTMLElement>('.feature-card-dark, .feature-card-elevated').forEach((card) => {
    gsap.fromTo(
      card,
      { y: 18 },
      {
        y: 0,
        duration: 0.55,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });

  gsap.utils.toArray<HTMLElement>('.bar-fill').forEach((bar) => {
    const pct = bar.dataset.pct;
    if (!pct) return;
    gsap.fromTo(
      bar,
      { width: '0%' },
      {
        width: `${pct}%`,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: bar,
          start: 'top 92%',
          once: true,
        },
      }
    );
  });
}

/* -------------------------------------------------------------------------- */
/* Boot                                                                       */
/* -------------------------------------------------------------------------- */
initHeroStripeCanvas();
initCommandPalette();
initPolyStrata();
initPrivacyAirlock();
initBenchmarks();
initMemoryRelief();
initInstallAndApproval();
initScrollChoreography();

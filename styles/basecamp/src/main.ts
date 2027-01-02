import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. PAPER STOCK TINT SWITCHER + FIRST-CLASS DARK MODE (#ffdc74 -> #5d4186)  */
/* -------------------------------------------------------------------------- */
const basecampCanvasRedraws: Array<() => void> = [];

function notifyBasecampThemeChange(): void {
  for (const fn of basecampCanvasRedraws) fn();
}

function initPaperAndTheme(): void {
  const html = document.documentElement;
  const paperBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-paper-btn]'));
  const darkBtn = document.getElementById('darkModeToggle') as HTMLButtonElement | null;

  paperBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.paperBtn || 'mint';
      html.setAttribute('data-paper', p);
      html.setAttribute('data-theme', 'light');
      darkBtn?.setAttribute('aria-pressed', 'false');
      if (darkBtn) darkBtn.textContent = '深色';
      paperBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      notifyBasecampThemeChange();
    });
  });

  darkBtn?.addEventListener('click', () => {
    const nextDark = html.getAttribute('data-theme') !== 'dark';
    html.setAttribute('data-theme', nextDark ? 'dark' : 'light');
    darkBtn.setAttribute('aria-pressed', nextDark ? 'true' : 'false');
    darkBtn.textContent = nextDark ? '浅色' : '深色';
    notifyBasecampThemeChange();
  });
}

/* -------------------------------------------------------------------------- */
/* 2. HERO DOTTED MEANDER CANVAS (Basecamp Paths Sheet Paper Diagram, 60fps)  */
/* -------------------------------------------------------------------------- */
function initMeanderCanvas(): void {
  const canvas = document.getElementById('meanderCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 500;
  let h = 360;
  let t = 0;

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    w = Math.max(260, r.width || 500);
    h = Math.max(240, r.height || 360);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const nodes = [
    { rx: 0.22, ry: 0.2, title: 'Agents', sub: 'Claude / Codex / Pi', fill: '#eff5fc', tag: '#2377d2' },
    { rx: 0.77, ry: 0.2, title: 'PolyStrata', sub: '12 GB → 125B · 45.5 t/s', fill: '#ffdc74', tag: '#29353c' },
    { rx: 0.77, ry: 0.56, title: 'Memory Wiki', sub: 'LoCoMo 95.0% · .md', fill: '#f5faf6', tag: '#29353c' },
    { rx: 0.23, ry: 0.56, title: 'Privacy Airlock', sub: 'RAM 脱敏 · Air-Gap 0 B', fill: '#fef3f3', tag: '#dd5942' },
    { rx: 0.5, ry: 0.86, title: 'SHA-256 审批锁', sub: 'Ed25519 Fail-Closed', fill: '#e4eef9', tag: '#2377d2' },
  ];

  const getPathPoints = () => [
    { x: w * 0.17, y: h * 0.2 },
    { x: w * 0.78, y: h * 0.2 },
    { x: w * 0.78, y: h * 0.56 },
    { x: w * 0.22, y: h * 0.56 },
    { x: w * 0.22, y: h * 0.86 },
    { x: w * 0.5, y: h * 0.86 },
  ];

  const render = (isStatic = true) => {
    ctx.clearRect(0, 0, w, h);

    // Subtle paper notebook ruled lines
    ctx.strokeStyle = 'rgba(41, 53, 60, 0.05)';
    ctx.lineWidth = 1;
    for (let y = 26; y < h; y += 26) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const pts = getPathPoints();

    // Basecamp dotted meander stroke connecting the local subsystems
    ctx.save();
    ctx.strokeStyle = '#29353c';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 6]);
    ctx.lineDashOffset = prefersReduced() ? 0 : -t * 24;
    ctx.beginPath();
    pts.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    ctx.restore();

    // Compute traveling pulse dot along the meander path
    const segLengths: number[] = [];
    let totalLen = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      segLengths.push(len);
      totalLen += len;
    }

    const pulseCount = 3;
    for (let p = 0; p < pulseCount; p++) {
      let dist = ((t * 95 + (p * totalLen) / pulseCount) % totalLen);
      for (let i = 0; i < segLengths.length; i++) {
        if (dist <= segLengths[i]) {
          const r = dist / segLengths[i];
          const px = pts[i].x + (pts[i + 1].x - pts[i].x) * r;
          const py = pts[i].y + (pts[i + 1].y - pts[i].y) * r;
          ctx.fillStyle = '#2377d2';
          ctx.beginPath();
          ctx.arc(px, py, 4.5, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        dist -= segLengths[i];
      }
    }

    // Draw each crisp Basecamp paper node card
    const cardW = Math.min(182, w * 0.41);
    const cardH = 56;
    nodes.forEach((n) => {
      const cx = w * n.rx;
      const cy = h * n.ry;
      const x = Math.max(8, Math.min(w - cardW - 8, cx - cardW / 2));
      const y = Math.max(8, Math.min(h - cardH - 8, cy - cardH / 2));

      ctx.fillStyle = n.fill;
      ctx.strokeStyle = 'rgba(41, 53, 60, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x, y, cardW, cardH, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#29353c';
      ctx.font = '600 13px Inter, sans-serif';
      ctx.fillText(n.title, x + 12, y + 23);

      ctx.fillStyle = n.tag;
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.fillText(n.sub, x + 12, y + 41);
    });

    if (!isStatic) {
      t += 0.016;
    }
  };
  const meanderLoop = mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic), {
    onResize: resize,
  });
  basecampCanvasRedraws.push(() => meanderLoop.redraw());
}

/* -------------------------------------------------------------------------- */
/* 3. MODULE 1: POLYSTRATA SPLIT SELECTOR + LIVE BASINKV CANVAS               */
/* -------------------------------------------------------------------------- */
interface BcPolyConfig {
  hw: string;
  model: string;
  speed: number;
  dflashSpeed?: number;
  note: string;
  dflashNote?: string;
  hot: number;
  warm: number;
  cold: number;
  ctx: string;
  kvSave: string;
}

const BC_POLY_DATA: Record<string, BcPolyConfig> = {
  rtx8: {
    hw: '8 GB VRAM 消费级显卡',
    model: 'Qwen4-35B-A3B · BasinKV',
    speed: 88,
    note: '实测 82–94 tok/s @ 128K · 零云端 Token 费（¥0.00）',
    hot: 72,
    warm: 22,
    cold: 6,
    ctx: '128K',
    kvSave: '稀疏卸载 −71%',
  },
  rtx12: {
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    speed: 45.5,
    note: 'Claude 级 125B 协同吞吐 · 零云端 Token 费（¥0.00）',
    hot: 64,
    warm: 28,
    cold: 8,
    ctx: '128K',
    kvSave: '稀疏卸载 −74%',
  },
  rtx24: {
    hw: 'RTX 4090 D 24 GB',
    model: 'Qwen4-35B-A3B + BasinKV 256K',
    speed: 191,
    dflashSpeed: 399,
    note: '实测 131–191 tok/s @ 256K（勾选右侧开启 DFlash2）',
    dflashNote: 'DFlash2 投机解码开启：实测峰值 399 tok/s @ 256K',
    hot: 88,
    warm: 10,
    cold: 2,
    ctx: '256K',
    kvSave: '稀疏卸载 −81%',
  },
  m5ultra: {
    hw: 'Apple M5 Ultra 统一内存',
    model: 'Qwen3.8-Flash-Next (Unified)',
    speed: 105,
    note: '256K 上下文稳定 105 tok/s · 静音低功耗桌面',
    hot: 82,
    warm: 16,
    cold: 2,
    ctx: '256K',
    kvSave: '稀疏卸载 −78%',
  },
};

function initBcPolyStrata(): void {
  const rows = Array.from(document.querySelectorAll<HTMLLabelElement>('.bc-plan-row'));
  const hwEl = document.getElementById('bcPolyHw');
  const modelEl = document.getElementById('bcPolyModel');
  const speedEl = document.getElementById('bcPolySpeed');
  const noteEl = document.getElementById('bcPolyNote');
  const dflashWrap = document.getElementById('bcDflashWrap');
  const dflashInput = document.getElementById('bcDflashInput') as HTMLInputElement | null;
  const hotVal = document.getElementById('bcHotVal');
  const warmVal = document.getElementById('bcWarmVal');
  const coldVal = document.getElementById('bcColdVal');
  const hotBar = document.getElementById('bcHotBar');
  const warmBar = document.getElementById('bcWarmBar');
  const coldBar = document.getElementById('bcColdBar');
  const ctxVal = document.getElementById('bcCtxVal');
  const kvSave = document.getElementById('bcKvSave');

  let activeKey = 'rtx12';
  let shownSpeed = 45.5;
  let animT = 0;

  const updateTier = (key: string) => {
    activeKey = key;
    const cfg = BC_POLY_DATA[key] || BC_POLY_DATA.rtx12;

    rows.forEach((row) => {
      const match = row.dataset.polyTier === key;
      row.classList.toggle('is-selected', match);
      const radio = row.querySelector<HTMLInputElement>('input[type="radio"]');
      if (radio) radio.checked = match;
    });

    const hasDflash = typeof cfg.dflashSpeed === 'number';
    if (dflashInput && dflashWrap) {
      dflashInput.disabled = !hasDflash;
      if (!hasDflash) dflashInput.checked = false;
      dflashWrap.classList.toggle('is-disabled', !hasDflash);
    }

    const useDflash = Boolean(hasDflash && dflashInput?.checked);
    const targetSpeed = useDflash && cfg.dflashSpeed ? cfg.dflashSpeed : cfg.speed;

    if (hwEl) hwEl.textContent = cfg.hw;
    if (modelEl) modelEl.textContent = cfg.model;
    if (noteEl) noteEl.textContent = useDflash && cfg.dflashNote ? cfg.dflashNote : cfg.note;
    if (hotVal) hotVal.textContent = `${cfg.hot}%`;
    if (warmVal) warmVal.textContent = `${cfg.warm}%`;
    if (coldVal) coldVal.textContent = `${cfg.cold}%`;
    if (hotBar) hotBar.style.width = `${cfg.hot}%`;
    if (warmBar) warmBar.style.width = `${cfg.warm}%`;
    if (coldBar) coldBar.style.width = `${cfg.cold}%`;
    if (ctxVal) ctxVal.textContent = cfg.ctx;
    if (kvSave) kvSave.textContent = cfg.kvSave;

    if (prefersReduced()) {
      shownSpeed = targetSpeed;
      if (speedEl) speedEl.textContent = targetSpeed % 1 === 0 ? `${targetSpeed}` : targetSpeed.toFixed(1);
    } else {
      const o = { v: shownSpeed };
      gsap.to(o, {
        v: targetSpeed,
        duration: 0.5,
        ease: 'power2.out',
        onUpdate: () => {
          shownSpeed = o.v;
          if (speedEl) speedEl.textContent = targetSpeed % 1 === 0 ? `${Math.round(o.v)}` : o.v.toFixed(1);
        },
      });
    }
  };

  rows.forEach((row) => {
    const radio = row.querySelector<HTMLInputElement>('input[type="radio"]');
    radio?.addEventListener('change', () => {
      if (radio.checked) updateTier(row.dataset.polyTier || 'rtx12');
    });
  });
  dflashInput?.addEventListener('change', () => updateTier(activeKey));

  updateTier('rtx12');

  const canvas = document.getElementById('bcPolyCanvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;

  let w = 560;
  let h = 220;
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    w = Math.max(240, r.width || 560);
    h = Math.max(180, r.height || 220);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const draw = (isStatic = true) => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const ink = isDark ? '#e1e5e8' : '#29353c';
    const muted = isDark ? '#9aa7b0' : '#6d767b';
    const mark = isDark ? '#5d4186' : '#ffdc74';
    const cfg = BC_POLY_DATA[activeKey] || BC_POLY_DATA.rtx12;

    ctx.clearRect(0, 0, w, h);

    // Top: Expert routing dots flowing into Active Token output
    const layers = [
      { label: 'HOT VRAM', pct: cfg.hot, color: '#2377d2', y: 34 },
      { label: 'WARM RAM', pct: cfg.warm, color: ink, y: 74 },
      { label: 'COLD NVME', pct: cfg.cold, color: muted, y: 114 },
    ];

    layers.forEach((l, li) => {
      ctx.fillStyle = muted;
      ctx.font = '500 10.5px "IBM Plex Mono", monospace';
      ctx.fillText(l.label, 8, l.y + 4);

      const startX = 96;
      const trackW = w - startX - 14;
      const dots = 16;
      const litCount = Math.max(1, Math.round((l.pct / 100) * dots));

      for (let d = 0; d < dots; d++) {
        const x = startX + (d / (dots - 1)) * trackW;
        const active = d < litCount;
        const pulse = prefersReduced() ? 1 : 0.55 + 0.45 * Math.sin(animT * 3 + d * 0.6 + li * 1.4);
        ctx.fillStyle = active ? l.color : 'rgba(109, 118, 123, 0.22)';
        ctx.globalAlpha = active ? pulse : 1;
        ctx.beginPath();
        ctx.roundRect(x - 6, l.y - 8, 12, 16, 3);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });

    // Bottom: BasinKV yellow/purple marker band + curve
    const baseY = h - 18;
    const topY = 142;

    ctx.fillStyle = mark;
    ctx.globalAlpha = isDark ? 0.35 : 0.45;
    ctx.fillRect(96, topY + 24, w - 110, baseY - (topY + 24));
    ctx.globalAlpha = 1;

    ctx.fillStyle = muted;
    ctx.font = '500 10.5px "IBM Plex Mono", monospace';
    ctx.fillText(`BASINKV ${cfg.ctx}`, 8, baseY - 12);

    // Naive full-KV dashed line
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = muted;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(96, baseY);
    ctx.lineTo(w - 14, topY);
    ctx.stroke();
    ctx.restore();

    // BasinKV blue sparse curve
    ctx.strokeStyle = '#2377d2';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let s = 0; s <= 40; s++) {
      const r = s / 40;
      const x = 96 + r * (w - 110);
      const wave = prefersReduced() ? 0 : Math.sin(animT * 2.4 + r * 6) * 1.5;
      const y = baseY - (Math.log1p(r * 3) / Math.log1p(3)) * (baseY - topY - 26) + wave;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    if (!isStatic) {
      animT += 0.018;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* -------------------------------------------------------------------------- */
/* 4. MODULE 2: PRIVACY AIRLOCK + AIR-GAP 0 B LOCK                            */
/* -------------------------------------------------------------------------- */
const BC_SCENARIOS = [
  {
    raw: '帮我检查线上支付网关密钥 <span class="bc-mark-secret">sk-live-94f2a8c1e7b03d99</span> 是否已开启只读白名单，不要写入任何日志。',
    wire: '帮我检查线上支付网关密钥 <span class="bc-mark-placeholder">[RAM_SECRET_KEY_1]</span> 是否已开启只读白名单，不要写入任何日志。',
    restored: '检查完毕：<span class="bc-mark-secret">sk-live-94f2a8c1e7b03d99</span> 已绑定最小权限策略，无需人工修改，全程零落盘。',
    bytes: '出站：1.38 KB（0 明文）',
  },
  {
    raw: '分析内网核心节点 <span class="bc-mark-secret">10.24.8.19</span> 的 PostgreSQL 连接池抖动原因，给出调优建议。',
    wire: '分析内网核心节点 <span class="bc-mark-placeholder">[INTERNAL_IP_1]</span> 的 PostgreSQL 连接池抖动原因，给出调优建议。',
    restored: '已定位 <span class="bc-mark-secret">10.24.8.19</span> 抖动源：建议将 max_pool_size 从 120 调整至 64 并开启事务复用。',
    bytes: '出站：1.14 KB（0 明文）',
  },
  {
    raw: '起草 <span class="bc-mark-secret">Project Helios-9</span> 内部复盘备忘录，注明本季硬件成本下降 <span class="bc-mark-secret">¥1,260 万</span>。',
    wire: '起草 <span class="bc-mark-placeholder">[PROJECT_CODE_1]</span> 内部复盘备忘录，注明本季硬件成本下降 <span class="bc-mark-placeholder">[AMOUNT_2]</span>。',
    restored: '备忘录草稿已生成：<span class="bc-mark-secret">Project Helios-9</span> 本季节省 <span class="bc-mark-secret">¥1,260 万</span>，已归档至本机 Memory Wiki。',
    bytes: '出站：1.52 KB（0 明文）',
  },
];

function initBcAirlock(): void {
  const thumbs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-bc-sc]'));
  const prevBtn = document.getElementById('bcPrevScenario');
  const nextBtn = document.getElementById('bcNextScenario');
  const rawEl = document.getElementById('bcRawText');
  const wireEl = document.getElementById('bcWireText');
  const restoredEl = document.getElementById('bcRestoredText');
  const wireCol = document.getElementById('bcWireCol');
  const wireTitle = document.getElementById('bcWireTitle');
  const wireTag = document.getElementById('bcWireTag');
  const airgapBox = document.getElementById('bcAirgapBox');
  const airgapTag = document.getElementById('bcAirgapTag');
  const airgapBytes = document.getElementById('bcAirgapBytes');
  const airgapToggle = document.getElementById('bcAirgapToggle');
  const procStrip = document.getElementById('bcProcStrip');
  const procLabels = Array.from(document.querySelectorAll<HTMLElement>('[data-bc-proc]'));

  let idx = 0;
  let airgapped = false;

  const render = (animate: boolean) => {
    const sc = BC_SCENARIOS[idx];
    thumbs.forEach((b, i) => {
      b.classList.toggle('is-active', i === idx);
      b.setAttribute('aria-selected', i === idx ? 'true' : 'false');
    });

    if (rawEl) rawEl.innerHTML = sc.raw;
    if (restoredEl) restoredEl.innerHTML = sc.restored;

    if (airgapped) {
      if (wireEl) {
        wireEl.innerHTML =
          '<span class="bc-mark-blocked">Air-Gap 0 B 硬锁已开启：四进程全部公网连接已阻断（0 Bytes 出站），本次推理已自动交由本机 PolyStrata 125B 离线完成。</span>';
      }
      if (wireTitle) wireTitle.textContent = '2. 公网外发已切断（0 B）';
      if (wireTag) wireTag.textContent = 'FOUR-PROCESS LOCAL HARD LOCK';
      if (airgapTag) airgapTag.textContent = 'AIR-GAP 0 B · 纯本地离线';
      if (airgapBytes) airgapBytes.textContent = '出站：0 B（公网硬阻断）';
      if (airgapToggle) {
        airgapToggle.textContent = '关闭 Air-Gap（恢复混合气闸）';
        airgapToggle.setAttribute('aria-pressed', 'true');
      }
      procLabels.forEach((el) => (el.textContent = '127.0.0.1 · 0 B 出站'));
    } else {
      if (wireEl) wireEl.innerHTML = sc.wire;
      if (wireTitle) wireTitle.textContent = '2. 外发脱敏载荷（云端所见）';
      if (wireTag) wireTag.textContent = 'NETWORK ACTIVITY · 5 CLASS AUDIT';
      if (airgapTag) airgapTag.textContent = 'HYBRID AIRLOCK · RAM 脱敏中';
      if (airgapBytes) airgapBytes.textContent = sc.bytes;
      if (airgapToggle) {
        airgapToggle.textContent = '开启 Air-Gap 0 B 四进程硬锁';
        airgapToggle.setAttribute('aria-pressed', 'false');
      }
      const defaults = ['RAM 脱敏代理', '127.0.0.1 本地推理', '本地 Markdown 图谱', 'Open Kitchen · 一键 Take Over'];
      procLabels.forEach((el, i) => (el.textContent = defaults[i] || '本地通道'));
    }

    wireCol?.classList.toggle('is-airgapped', airgapped);
    airgapBox?.classList.toggle('is-airgapped', airgapped);
    procStrip?.classList.toggle('is-airgapped', airgapped);

    if (animate && !prefersReduced()) {
      gsap.fromTo(
        '#bcAirlockSheet .bc-airlock-col',
        { y: 6 },
        { y: 0, duration: 0.3, stagger: 0.06, ease: 'power2.out', clearProps: 'transform' },
      );
    }
  };

  thumbs.forEach((b, i) => {
    b.addEventListener('click', () => {
      idx = i;
      render(true);
    });
  });
  prevBtn?.addEventListener('click', () => {
    idx = (idx + BC_SCENARIOS.length - 1) % BC_SCENARIOS.length;
    render(true);
  });
  nextBtn?.addEventListener('click', () => {
    idx = (idx + 1) % BC_SCENARIOS.length;
    render(true);
  });
  airgapToggle?.addEventListener('click', () => {
    airgapped = !airgapped;
    render(true);
  });

  render(false);
}

/* -------------------------------------------------------------------------- */
/* 5. OOM SAFE RELIEF + BENCHMARKS + INSTALL / SHA-256 APPROVAL               */
/* -------------------------------------------------------------------------- */
function initBcOom(): void {
  const btn = document.getElementById('bcOomBtn') as HTMLButtonElement | null;
  const summary = document.getElementById('bcOomSummary');
  const b3 = document.getElementById('bcOomBar3');
  const b4 = document.getElementById('bcOomBar4');
  const v3 = document.getElementById('bcOomVal3');
  const v4 = document.getElementById('bcOomVal4');
  let clean = false;

  btn?.addEventListener('click', () => {
    clean = !clean;
    if (clean) {
      if (b3) b3.style.width = '4%';
      if (b4) b4.style.width = '2%';
      if (v3) v3.textContent = '0.9 GB';
      if (v4) v4.textContent = '0.4 GB';
      if (summary) summary.textContent = '减压完成：18.1 / 24.0 GB（已安全释放 5.1 GB，L1 活跃 Agent 零中断）';
      btn.textContent = '还原压力状态';
    } else {
      if (b3) b3.style.width = '18%';
      if (b4) b4.style.width = '9%';
      if (v3) v3.textContent = '4.3 GB';
      if (v4) v4.textContent = '2.1 GB';
      if (summary) summary.textContent = '当前内存占用：23.2 / 24.0 GB（可安全回收 5.1 GB 闲置缓存）';
      btn.textContent = '一键安全减压';
    }
  });
}

const BC_HW_ROWS = [
  { hw: 'Mac 16 GB', plat: 'mac', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: 31.5, equiv: '≈ Gemini 2.5 Pro' },
  { hw: 'Mac 24 GB', plat: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: 53.4, equiv: '≈ Claude Sonnet 4.6' },
  { hw: 'Mac 32 GB', plat: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: 54.2, equiv: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 8 GB + 32 GB', plat: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 12 GB + 32 GB', plat: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 24 GB + 64 GB', plat: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: 58.8, equiv: '≈ Claude Opus 4.6' },
];

function initBcBenchmarks(): void {
  const tbody = document.getElementById('bcBenchBody');
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-bc-hw]'));

  const render = (filter: string) => {
    if (!tbody) return;
    const list = filter === 'all' ? BC_HW_ROWS : BC_HW_ROWS.filter((r) => r.plat === filter);
    tbody.innerHTML = list
      .map((r) => {
        const w = Math.min(100, Math.round((r.speed / 130) * 100));
        return `
          <tr>
            <td><strong>${r.hw}</strong></td>
            <td><code>${r.model}</code></td>
            <td>
              <div class="bc-speed-inline">
                <strong>${r.speed} tok/s</strong>
                <span class="bc-speed-bar-sm"><span style="width:${w}%"></span></span>
              </div>
            </td>
            <td><strong>${r.score.toFixed(1)}</strong></td>
            <td><mark class="bc-highlight">${r.equiv}</mark></td>
          </tr>
        `;
      })
      .join('');
  };

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => {
        x.classList.toggle('is-active', x === b);
        x.setAttribute('aria-selected', x === b ? 'true' : 'false');
      });
      render(b.dataset.bcHw || 'all');
    });
  });
  render('all');
}

const BC_OS_MAP: Record<string, { desc: string; cmd: string }> = {
  macos: {
    desc: 'macOS Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 校验 · 保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    desc: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 内置 PowerShell & Git Bash，无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    desc: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo · 强制 SHA-256 校验',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    desc: 'Android (.apk) + iOS TestFlight · 局域网端到端配对你的电脑',
    cmd: 'https://lingerx.oldwinter.top/mobile  # Android .apk & iOS TestFlight',
  },
};

function initBcInstallAndApproval(): void {
  const osBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-bc-os]'));
  const descEl = document.getElementById('bcOsDesc');
  const cmdEl = document.getElementById('bcCmdText');
  const copyBtn = document.getElementById('bcCopyBtn');
  const dryRunBtn = document.getElementById('bcDryRunBtn');
  const dryRunTape = document.getElementById('bcDryRunTape');

  let activeCmd = BC_OS_MAP.macos.cmd;

  osBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.bcOs || 'macos';
      const item = BC_OS_MAP[k] || BC_OS_MAP.macos;
      activeCmd = item.cmd;
      osBtns.forEach((x) => {
        x.classList.toggle('is-active', x === btn);
        x.setAttribute('aria-selected', x === btn ? 'true' : 'false');
      });
      if (descEl) descEl.textContent = item.desc;
      if (cmdEl) cmdEl.textContent = item.cmd;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(activeCmd);
    } catch {
      // ignore
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制';
    }, 1500);
  });

  let timer: number | null = null;
  dryRunBtn?.addEventListener('click', () => {
    if (!dryRunTape) return;
    if (timer) window.clearTimeout(timer);
    const lines = [
      { cls: '', txt: '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh' },
      { cls: 'bc-tape-muted', txt: '[1/4] 连接 Cloudflare Worker 边缘验签网关 (Fail-Closed)...' },
      { cls: 'bc-tape-ok', txt: '[2/4] Ed25519 公钥匹配: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: 'bc-tape-ok', txt: '[3/4] 签名有效 · 二进制 SHA-256 核对一致 · 保留 ~/.lingerx' },
      { cls: 'bc-tape-ok', txt: '[4/4] DRY_RUN 预检通过：未修改任何本机文件。' },
    ];
    dryRunTape.innerHTML = '';
    if (prefersReduced()) {
      lines.forEach((l) => {
        const d = document.createElement('div');
        d.className = l.cls;
        d.textContent = l.txt;
        dryRunTape.appendChild(d);
      });
      return;
    }
    let i = 0;
    const step = () => {
      if (i >= lines.length) return;
      const d = document.createElement('div');
      d.className = lines[i].cls;
      d.textContent = lines[i].txt;
      dryRunTape.appendChild(d);
      i++;
      if (i < lines.length) timer = window.setTimeout(step, 240);
    };
    step();
  });

  // SHA-256 Approval Card
  const card = document.getElementById('bcApprovalCard');
  const badge = document.getElementById('bcApprovalBadge');
  const payloadEl = document.getElementById('bcPayloadCode');
  const liveHashEl = document.getElementById('bcLiveHash');
  const msgEl = document.getElementById('bcApprovalMsg');
  const approveBtn = document.getElementById('bcApproveBtn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('bcTamperBtn');
  const resetBtn = document.getElementById('bcResetBtn');

  const BASE_PAYLOAD = '{"release":"v0.13.0","notify_all":false,"budget_usd":0}';
  const BAD_PAYLOAD = '{"release":"v0.13.0","notify_all":true,"budget_usd":0}';
  const BASE_HASH = '3a7bd3e2360a3d29eea436fcfb7e44c735d117c42d1c1835420b6b9942dd4f1b';
  const BAD_HASH = '8c14e45fceea167a5a36dedd4bea2543e21c07b9a4f83d661b7042f91e08a3d5';
  let tampered = false;

  const setMode = (m: 'pending' | 'approved' | 'tampered') => {
    card?.classList.remove('is-approved', 'is-tampered');
    if (m === 'pending') {
      tampered = false;
      if (badge) badge.textContent = '待确认';
      if (payloadEl) payloadEl.textContent = BASE_PAYLOAD;
      if (liveHashEl) liveHashEl.textContent = BASE_HASH;
      if (msgEl) msgEl.textContent = '校验一致 · 载荷已锁定，等待你确认放行。';
      if (approveBtn) approveBtn.disabled = false;
    } else if (m === 'approved') {
      card?.classList.add('is-approved');
      if (badge) badge.textContent = '已放行 ✓';
      if (msgEl) msgEl.textContent = 'SHA-256 载荷哈希锁核验通过，已原子放行本次外发请求。';
    } else {
      tampered = true;
      card?.classList.add('is-tampered');
      if (badge) badge.textContent = '篡改熔断';
      if (payloadEl) payloadEl.textContent = BAD_PAYLOAD;
      if (liveHashEl) liveHashEl.textContent = BAD_HASH;
      if (msgEl) msgEl.textContent = 'Fail-Closed 熔断：检测到载荷发生 1 字节变动，SHA-256 失配，拒绝外发！';
      if (approveBtn) approveBtn.disabled = true;
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (!tampered) setMode('approved');
  });
  tamperBtn?.addEventListener('click', () => setMode('tampered'));
  resetBtn?.addEventListener('click', () => setMode('pending'));
}

/* -------------------------------------------------------------------------- */
/* 6. GSAP CHOREOGRAPHY (NEVER HIDES SECTIONS AT OPACITY 0)                   */
/* -------------------------------------------------------------------------- */
function initBcChoreography(): void {
  if (prefersReduced()) return;

  gsap.from('.bc-hero-memo > *', {
    y: 14,
    duration: 0.55,
    stagger: 0.05,
    ease: 'power2.out',
    clearProps: 'transform',
  });

  gsap.utils.toArray<HTMLElement>('.bc-sheet-card, .bc-split-selector, .bc-airlock-stack').forEach((el) => {
    gsap.from(el, {
      y: 20,
      duration: 0.5,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: el,
        start: 'top 90%',
        once: true,
      },
    });
  });

  gsap.utils.toArray<HTMLElement>('[data-bc-bar]').forEach((bar) => {
    const target = bar.dataset.bcBar || '50';
    gsap.fromTo(
      bar,
      { width: '8%' },
      {
        width: `${target}%`,
        duration: 0.75,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: bar,
          start: 'top 92%',
          once: true,
        },
      },
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initPaperAndTheme();
  initMeanderCanvas();
  initBcPolyStrata();
  initBcAirlock();
  initBcOom();
  initBcBenchmarks();
  initBcInstallAndApproval();
  initBcChoreography();
});

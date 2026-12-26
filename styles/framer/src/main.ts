import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. HERO WORKING ARTBOARD CANVAS (Framer Selection Frame + Live Node Graph)
   ========================================================================== */
function initHeroArtboard(): void {
  const canvas = document.getElementById('framer-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const focusTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-art-focus]'));
  const elDim = document.getElementById('artboard-dim-badge');
  const elTag = document.getElementById('insp-tag');
  const elCoord = document.getElementById('insp-coord');
  const elTitle = document.getElementById('insp-title');
  const elDesc = document.getElementById('insp-desc');

  const focusMeta: Record<string, { dim: string; tag: string; coord: string; title: string; desc: string }> = {
    topology: {
      dim: '125B × 45.5 tok/s',
      tag: 'SELECTED · POLYSTRATA',
      coord: 'VRAM 12 GB · RAM 64 GB',
      title: '跨 4 大 Agent 共享本机算力与记忆',
      desc: 'Claude Code / Codex / Pi / Antigravity 统一接入本机 PolyStrata 路由与纯文本 Markdown 记忆库，零云端 Token 费（¥0.00）。',
    },
    memory: {
      dim: 'LoCoMo 95.0% · #1',
      tag: 'SELECTED · MEMORY WIKI',
      coord: 'MARKDOWN · GIT READY',
      title: '告诉一个助手，全员都知道',
      desc: '每夜自动将邮件、聊天与会议沉淀为本机纯文本知识图谱；Dreaming 递归自学习，无变化 0 Token 零打扰。',
    },
    airgap: {
      dim: 'EGRESS 0 B · 4 DAEMONS',
      tag: 'SELECTED · AIR-GAP LOCK',
      coord: '127.0.0.1 · HARD LOCK',
      title: 'Privacy Airlock 与 Air-Gap 0 B 硬锁',
      desc: '纯易失 RAM 双向脱敏原词永不离机；一键切换四进程纯本地离线硬锁，外发前强制 SHA-256 哈希锁审批。',
    },
  };

  let activeFocus: 'topology' | 'memory' | 'airgap' = 'topology';

  focusTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFocus = (btn.dataset.artFocus as 'topology' | 'memory' | 'airgap') || 'topology';
      focusTabs.forEach((b) => {
        const sel = b === btn;
        b.classList.toggle('is-selected', sel);
        b.setAttribute('aria-selected', String(sel));
      });
      const m = focusMeta[activeFocus];
      if (elDim) elDim.textContent = m.dim;
      if (elTag) elTag.textContent = m.tag;
      if (elCoord) elCoord.textContent = m.coord;
      if (elTitle) elTitle.textContent = m.title;
      if (elDesc) elDesc.textContent = m.desc;
    });
  });

  const drawSelectionBox = (x: number, y: number, w: number, h: number, label: string) => {
    ctx.strokeStyle = '#0099ff';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(x, y, w, h);

    // 4 Framer corner handles
    const hs = 6;
    ctx.fillStyle = '#090909';
    ctx.strokeStyle = '#0099ff';
    const corners = [
      [x - hs / 2, y - hs / 2],
      [x + w - hs / 2, y - hs / 2],
      [x - hs / 2, y + h - hs / 2],
      [x + w - hs / 2, y + h - hs / 2],
    ];
    for (const [cx, cy] of corners) {
      ctx.fillRect(cx, cy, hs, hs);
      ctx.strokeRect(cx, cy, hs, hs);
    }

    // Blue Framer label tag above selection frame
    ctx.fillStyle = '#0099ff';
    ctx.beginPath();
    ctx.roundRect(x, y - 22, Math.max(88, label.length * 6.8 + 14), 18, 4);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 7, y - 13);
  };

  const render = (t: number) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width));
    const h = Math.max(220, Math.round(rect.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const sec = t * 0.001;
    const compact = w < 640;

    // 4 Agent source cards on left
    const agents = ['Claude Code', 'Codex', 'Pi', 'Antigravity'];
    const leftX = compact ? 14 : 42;
    const cardW = compact ? 96 : 138;
    const cardH = compact ? 34 : 42;
    const startY = (h - (agents.length * cardH + (agents.length - 1) * 14)) / 2;

    // Core Node (Center-Left)
    const coreW = compact ? Math.max(146, w - leftX - cardW - 44) : 210;
    const coreH = compact ? 114 : 144;
    const coreX = compact ? leftX + cardW + 26 : w * 0.36;
    const coreY = h * 0.5 - coreH / 2;

    // Right-Top Output Node (Memory Wiki or Air-Gap)
    const outW = compact ? 0 : 206;
    const outH = 104;
    const outX = w * 0.67;
    const outY = h * 0.16;

    // Connecting curves from Agents -> PolyStrata Core
    agents.forEach((name, idx) => {
      const ay = startY + idx * (cardH + 14);
      const midY = ay + cardH / 2;
      const targetY = coreY + coreH * (0.2 + idx * 0.2);

      ctx.beginPath();
      ctx.moveTo(leftX + cardW, midY);
      ctx.bezierCurveTo(leftX + cardW + 36, midY, coreX - 36, targetY, coreX, targetY);
      ctx.strokeStyle = activeFocus === 'topology' ? 'rgba(0, 153, 255, 0.42)' : 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Animated pulse dot
      const p = prefersReducedMotion ? 0.5 : (sec * (0.42 + idx * 0.06) + idx * 0.25) % 1;
      const x1 = leftX + cardW;
      const cx1 = x1 + 36;
      const cx2 = coreX - 36;
      const bx = (1 - p) ** 3 * x1 + 3 * (1 - p) ** 2 * p * cx1 + 3 * (1 - p) * p ** 2 * cx2 + p ** 3 * coreX;
      const by = (1 - p) ** 3 * midY + 3 * (1 - p) ** 2 * p * midY + 3 * (1 - p) * p ** 2 * targetY + p ** 3 * targetY;

      ctx.beginPath();
      ctx.arc(bx, by, 3, 0, Math.PI * 2);
      ctx.fillStyle = activeFocus === 'topology' ? '#0099ff' : '#ffffff';
      ctx.fill();

      // Agent pill card
      ctx.fillStyle = '#141414';
      ctx.strokeStyle = '#262626';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(leftX, ay, cardW, cardH, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = compact ? '500 11px Inter, sans-serif' : '500 13px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(name, leftX + 14, midY);
    });

    // Draw Central PolyStrata Core Artboard Tile with subtle atmospheric gradient inside
    const grad = ctx.createLinearGradient(coreX, coreY, coreX + coreW, coreY + coreH);
    grad.addColorStop(0, '#1c1c1c');
    grad.addColorStop(1, '#141414');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(coreX, coreY, coreW, coreH, 16);
    ctx.fill();
    ctx.stroke();

    // Mini inner gradient bar (violet/magenta accent inside artboard mockup)
    const barGrad = ctx.createLinearGradient(coreX + 14, coreY, coreX + coreW - 14, coreY);
    barGrad.addColorStop(0, '#6a4cf5');
    barGrad.addColorStop(0.55, '#d44df0');
    barGrad.addColorStop(1, '#ff7a3d');
    ctx.fillStyle = barGrad;
    ctx.beginPath();
    ctx.roundRect(coreX + 14, coreY + 14, coreW - 28, 6, 3);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = compact ? '600 13px "Mona Sans", Inter, sans-serif' : '600 16px "Mona Sans", Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(compact ? 'PolyStrata Core' : 'PolyStrata + BasinKV', coreX + 14, coreY + 46);

    ctx.fillStyle = '#999999';
    ctx.font = '400 11px "JetBrains Mono", monospace';
    ctx.fillText('HOT VRAM · WARM RAM', coreX + 14, coreY + 70);
    ctx.fillText(activeFocus === 'airgap' ? 'AIR-GAP 0 B LOCKED' : '45.5 – 399 tok/s', coreX + 14, coreY + 90);

    // Draw Right Output Tile on desktop
    if (!compact && outW > 0) {
      // Link Core -> Out
      ctx.beginPath();
      ctx.moveTo(coreX + coreW, coreY + coreH * 0.42);
      ctx.bezierCurveTo(coreX + coreW + 44, coreY + coreH * 0.42, outX - 44, outY + outH * 0.5, outX, outY + outH * 0.5);
      ctx.strokeStyle = activeFocus === 'memory' ? 'rgba(0, 153, 255, 0.55)' : 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#141414';
      ctx.strokeStyle = '#262626';
      ctx.beginPath();
      ctx.roundRect(outX, outY, outW, outH, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '600 14px "Mona Sans", Inter, sans-serif';
      ctx.fillText(activeFocus === 'airgap' ? 'Privacy Airlock 0 B' : 'Memory Wiki 95.0%', outX + 16, outY + 32);

      ctx.fillStyle = '#999999';
      ctx.font = '400 11px "JetBrains Mono", monospace';
      ctx.fillText(activeFocus === 'airgap' ? '4 LOCAL DAEMONS' : 'LOCOMO RANK #1', outX + 16, outY + 58);
      ctx.fillText(activeFocus === 'airgap' ? 'SHA-256 HASH LOCK' : 'MARKDOWN GRAPH', outX + 16, outY + 78);
    }

    // Framer #0099ff active selection frame around focused node
    if (activeFocus === 'memory' && !compact) {
      drawSelectionBox(outX - 4, outY - 4, outW + 8, outH + 8, 'Memory Wiki · 95.0%');
    } else if (activeFocus === 'airgap' && !compact) {
      drawSelectionBox(outX - 4, outY - 4, outW + 8, outH + 8, 'Air-Gap · 0 B');
    } else {
      drawSelectionBox(coreX - 4, coreY - 4, coreW + 8, coreH + 8, 'PolyStrata Core · 125B');
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(render);
    }
  };

  render(0);
}

/* ==========================================================================
   2. MODULE 1: POLYSTRATA MOE + BASINKV
   ========================================================================== */
interface FrPolyTier {
  winTitle: string;
  ctx: string;
  kicker: string;
  speed: number;
  speedDflash?: number;
  summary: string;
  hw: string;
  model: string;
  range: string;
  rangeDflash?: string;
  hot: number;
  warm: number;
  cold: number;
}

const FR_POLY: Record<string, FrPolyTier> = {
  t8: {
    winTitle: 'POLYSTRATA ROUTER · QWEN4-35B-A3B',
    ctx: '128K SPARSE',
    kicker: 'CONSUMER 8 GB · BASINKV',
    speed: 88.4,
    summary: 'Qwen4-35B-A3B 在消费级 8 GB 显存上飙至 82–94 tok/s @ 128K，BasinKV 稀疏卸载稳住显存红线。',
    hw: '消费级 8 GB VRAM',
    model: 'Qwen4-35B-A3B',
    range: '82–94 tok/s @ 128K',
    hot: 72,
    warm: 24,
    cold: 4,
  },
  t12: {
    winTitle: 'POLYSTRATA ROUTER · QWEN3.8-FLASH-NEXT 125B',
    ctx: '125B MOE',
    kicker: 'RTX 3060 12 GB + 64 GB RAM',
    speed: 45.5,
    summary: '消费级 12 GB 显卡协同 64 GB RAM 驾驭 125B Claude 级模型，热/温/冷专家零阻塞调度达 45.5 tok/s。',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B)',
    range: '45.5 tok/s（Claude 级本地）',
    hot: 46,
    warm: 44,
    cold: 10,
  },
  t24: {
    winTitle: 'POLYSTRATA ROUTER · RTX 4090 D 24 GB',
    ctx: '256K BASINKV',
    kicker: 'RTX 4090 D 24 GB · DFLASH2',
    speed: 168.0,
    speedDflash: 399.0,
    summary: 'RTX 4090 D 24 GB 稳跑 256K 达 131–191 tok/s，开启 DFlash2 投机解码后瞬间拉升至 399 tok/s 峰值。',
    hw: 'RTX 4090 D 24 GB',
    model: 'Qwen4-35B-A3B / Qwen3.8-Flash-Next',
    range: '131–191 tok/s @ 256K',
    rangeDflash: '峰值 399 tok/s（DFlash2 已启）',
    hot: 86,
    warm: 12,
    cold: 2,
  },
  tm5: {
    winTitle: 'POLYSTRATA ROUTER · APPLE M5 ULTRA',
    ctx: '256K UNIFIED',
    kicker: 'APPLE M5 ULTRA · UNIFIED',
    speed: 105.0,
    summary: 'Apple M5 Ultra 统一内存免除 PCIe 拷贝延迟，配合 BasinKV 在 256K 长上下文下持续稳定 105 tok/s。',
    hw: 'Apple M5 Ultra',
    model: 'Qwen4-35B-A3B / 256K 长上下文',
    range: '稳定 105 tok/s @ 256K',
    hot: 92,
    warm: 8,
    cold: 0,
  },
};

function initFrPolyStrata(): void {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]'));
  const dflashBtn = document.getElementById('fr-dflash-btn') as HTMLButtonElement | null;
  const canvas = document.getElementById('fr-poly-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') || null;

  let activeKey = 't8';
  let dflashOn = false;
  const counter = { v: FR_POLY.t8.speed };

  const sync = () => {
    const t = FR_POLY[activeKey];
    const target = activeKey === 't24' && dflashOn && t.speedDflash ? t.speedDflash : t.speed;

    if (dflashBtn) {
      dflashBtn.hidden = activeKey !== 't24';
      dflashBtn.setAttribute('aria-pressed', String(dflashOn));
      dflashBtn.textContent = dflashOn ? 'DFlash2 已开启 · 399 tok/s' : '开启 DFlash2 投机解码 · 399 tok/s';
    }

    const set = (id: string, val: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    set('fr-poly-win-title', t.winTitle);
    set('fr-poly-ctx-badge', activeKey === 't24' && dflashOn ? 'DFLASH2 · 399' : t.ctx);
    set('fr-spot-kicker', t.kicker);
    set('fr-poly-summary', t.summary);
    set('fr-poly-hw', t.hw);
    set('fr-poly-model', t.model);
    set('fr-poly-range', activeKey === 't24' && dflashOn && t.rangeDflash ? t.rangeDflash : t.range);
    set('fr-hot-val', `${t.hot}%`);
    set('fr-warm-val', `${t.warm}%`);
    set('fr-cold-val', `${t.cold}%`);

    const numEl = document.getElementById('fr-poly-speed');
    if (prefersReducedMotion) {
      counter.v = target;
      if (numEl) numEl.textContent = target.toFixed(1);
    } else {
      gsap.to(counter, {
        v: target,
        duration: 0.65,
        ease: 'power2.out',
        onUpdate: () => {
          if (numEl) numEl.textContent = counter.v.toFixed(1);
        },
      });
    }
  };

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      activeKey = b.dataset.polyTier || 't8';
      if (activeKey !== 't24') dflashOn = false;
      btns.forEach((x) => {
        const sel = x === b;
        x.classList.toggle('is-selected', sel);
        x.setAttribute('aria-selected', String(sel));
      });
      sync();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    dflashOn = !dflashOn;
    sync();
  });

  sync();

  if (!canvas || !ctx) return;

  const draw = (time: number) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width));
    const h = Math.max(200, Math.round(rect.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const t = FR_POLY[activeKey];
    const sec = time * 0.001;
    const boost = activeKey === 't24' && dflashOn ? 2.5 : 1.0;

    // Dark artboard subtle grid
    ctx.strokeStyle = '#161616';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    const rows = [
      { name: 'HOT · GPU VRAM', pct: t.hot, y: 46, color: '#0099ff' },
      { name: 'WARM · SYS RAM', pct: t.warm, y: 104, color: '#ffffff' },
      { name: 'COLD · NVME', pct: t.cold, y: 162, color: '#666666' },
    ];

    const barX = 136;
    const barMaxW = w - barX - 26;

    rows.forEach((r, i) => {
      ctx.fillStyle = i === 0 ? '#ffffff' : '#999999';
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(r.name, 18, r.y);

      ctx.fillStyle = '#141414';
      ctx.beginPath();
      ctx.roundRect(barX, r.y - 12, barMaxW, 24, 8);
      ctx.fill();

      const fillW = Math.max(6, (r.pct / 100) * barMaxW);
      ctx.fillStyle = i === 0 ? 'rgba(0, 153, 255, 0.22)' : '#1c1c1c';
      ctx.beginPath();
      ctx.roundRect(barX, r.y - 12, fillW, 24, 8);
      ctx.fill();

      if (i === 0) {
        ctx.strokeStyle = '#0099ff';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Token pulses streaming along active tier
      if (r.pct > 0) {
        const count = i === 0 ? 4 : 2;
        for (let k = 0; k < count; k++) {
          const p = prefersReducedMotion ? 0.5 : (sec * (0.45 + i * 0.08) * boost + k / count) % 1;
          const px = barX + 6 + p * Math.max(12, fillW - 12);
          ctx.beginPath();
          ctx.arc(px, r.y, i === 0 ? 3.2 : 2.3, 0, Math.PI * 2);
          ctx.fillStyle = r.color;
          ctx.fill();
        }
      }
    });

    // BasinKV Sparse Curve at bottom
    const baseY = h - 28;
    ctx.strokeStyle = '#262626';
    ctx.beginPath();
    ctx.moveTo(18, baseY);
    ctx.lineTo(w - 18, baseY);
    ctx.stroke();

    ctx.beginPath();
    for (let x = 18; x <= w - 18; x += 6) {
      const n = (x - 18) / (w - 36);
      const sink = Math.exp(-n * 7.5) * 32;
      const tail = Math.exp(-(1 - n) * 7.5) * 36;
      const wave = prefersReducedMotion ? 0 : Math.sin(n * 16 - sec * 2.4 * boost) * 2.2;
      const y = baseY - (sink + tail + 4 + wave);
      if (x === 18) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#0099ff';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = '#999999';
    ctx.font = '400 10px "JetBrains Mono", monospace';
    ctx.fillText('BASINKV SPARSE KV FOOTPRINT (128K – 256K)', 18, h - 10);

    if (!prefersReducedMotion) {
      requestAnimationFrame(draw);
    }
  };

  draw(0);
}

/* ==========================================================================
   3. MODULE 2: PRIVACY AIRLOCK + AIR-GAP 0 B
   ========================================================================== */
const FR_SCENES: Record<string, { raw: string; wire: string; restore: string; bytes: string }> = {
  apikey: {
    raw: '使用密钥 <mark>sk-prod-84e2f90c71ab3d12</mark> 验证账单 webhook 签名。',
    wire: '使用密钥 <mark>[AIRLOCK_KEY_01]</mark> 验证账单 webhook 签名。',
    restore: '验签通过：<mark>sk-prod-84e2f90c71ab3d12</mark> 对应端点状态 200 OK。',
    bytes: '142 B',
  },
  intranet: {
    raw: '检查内网主库 <mark>10.24.8.19</mark> 过去 6 小时慢查询并输出索引 SQL。',
    wire: '检查内网主库 <mark>[INTERNAL_IP_02]</mark> 过去 6 小时慢查询并输出索引 SQL。',
    restore: '已生成 <mark>10.24.8.19</mark> 复合索引方案，预计查询耗时下降 78%。',
    bytes: '168 B',
  },
  codename: {
    raw: '整理机密项目 <mark>Project Helios-Q4</mark> 路线图与核心芯片报价。',
    wire: '整理机密项目 <mark>[PROJECT_MASK_03]</mark> 路线图与核心芯片报价。',
    restore: '<mark>Project Helios-Q4</mark> 摘要已原位还原并写入本地 Memory Wiki。',
    bytes: '154 B',
  },
};

function initFrAirlock(): void {
  const sceneBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-fr-scene]'));
  const airgapBtn = document.getElementById('fr-airgap-btn') as HTMLButtonElement | null;
  const airgapLbl = document.getElementById('fr-airgap-label');
  const tile = document.getElementById('fr-airlock-tile');
  const canvas = document.getElementById('fr-airlock-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') || null;

  let scene = 'apikey';
  let airgap = false;

  const update = () => {
    const s = FR_SCENES[scene];
    const setHtml = (id: string, html: string) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = html;
    };
    const setText = (id: string, txt: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };

    setHtml('fr-raw-code', s.raw);
    setHtml('fr-restore-code', s.restore);

    if (airgap) {
      setText('fr-wire-title', '02 · OUTBOUND SEVERED（AIR-GAP 0 B 硬锁已切断公网）');
      setHtml('fr-wire-code', '<mark>0 B EGRESS · BLOCKED</mark> 公网出站已归零，全部推理改由本机 PolyStrata 离线闭环。');
      setText('fr-airlock-egress', 'AIR-GAP · 0 B');
      setText('fr-airlock-sub', '四进程纯本地离线硬锁生效 · 公网流量 0 B');
      setText('fr-insp-heading', 'Air-Gap 0 B 四进程纯本地硬锁');
      setText('fr-insp-mode', 'OFFLINE HARD LOCK');
      setText('fr-proc-core', '离线硬锁 · 0 B');
      if (airgapLbl) airgapLbl.textContent = '已开启 Air-Gap 0 B 硬锁（点击解除）';
      airgapBtn?.setAttribute('aria-pressed', 'true');
      tile?.classList.add('is-airgap');
    } else {
      setText('fr-wire-title', '02 · SCRUBBED WIRE PAYLOAD（发往云端占位符）');
      setHtml('fr-wire-code', s.wire);
      setText('fr-airlock-egress', `EGRESS ${s.bytes}`);
      setText('fr-airlock-sub', '实时脱敏隧道 · SSE 流式原位还原');
      setText('fr-insp-heading', '实时易失 RAM 双向脱敏演练');
      setText('fr-insp-mode', 'ZERO DISK WRITE');
      setText('fr-proc-core', 'Airlock 脱敏中');
      if (airgapLbl) airgapLbl.textContent = '开启 Air-Gap 0 B 纯本地硬锁';
      airgapBtn?.setAttribute('aria-pressed', 'false');
      tile?.classList.remove('is-airgap');
    }
  };

  sceneBtns.forEach((b) => {
    b.addEventListener('click', () => {
      scene = b.dataset.frScene || 'apikey';
      sceneBtns.forEach((x) => {
        const sel = x === b;
        x.classList.toggle('is-selected', sel);
        x.setAttribute('aria-selected', String(sel));
      });
      update();
    });
  });

  airgapBtn?.addEventListener('click', () => {
    airgap = !airgap;
    update();
  });

  update();

  if (!canvas || !ctx) return;

  const draw = (time: number) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width));
    const h = Math.max(200, Math.round(rect.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const sec = time * 0.001;
    const cy = h * 0.46;
    const x1 = w * 0.16;
    const x2 = w * 0.5;
    const x3 = w * 0.84;

    const drawNode = (cx: number, title: string, sub: string, active: boolean) => {
      ctx.fillStyle = active ? '#1c1c1c' : '#141414';
      ctx.strokeStyle = active ? '#0099ff' : '#262626';
      ctx.lineWidth = active ? 1.5 : 1;
      ctx.beginPath();
      ctx.roundRect(cx - 52, cy - 40, 104, 80, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(title, cx, cy - 8);
      ctx.fillStyle = '#999999';
      ctx.font = '400 10px Inter, sans-serif';
      ctx.fillText(sub, cx, cy + 14);
    };

    drawNode(x1, 'VOLATILE RAM', '明文仅驻内存', false);
    drawNode(x2, 'AIRLOCK', airgap ? '0 B 硬锁' : '脱敏 / SSE', true);
    drawNode(x3, 'CLOUD API', airgap ? '已物理切断' : '仅见占位符', false);

    // Local link
    ctx.strokeStyle = '#0099ff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x1 + 52, cy);
    ctx.lineTo(x2 - 52, cy);
    ctx.stroke();

    const pLoc = prefersReducedMotion ? 0.5 : (sec * 0.7) % 1;
    ctx.fillStyle = '#0099ff';
    ctx.beginPath();
    ctx.arc(x1 + 52 + (x2 - 52 - (x1 + 52)) * pLoc, cy, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Outbound link
    if (airgap) {
      const cutX = (x2 + 52 + x3 - 52) / 2;
      ctx.strokeStyle = '#ff5577';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x2 + 52, cy);
      ctx.lineTo(x3 - 52, cy);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = '#ff5577';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cutX - 9, cy - 9);
      ctx.lineTo(cutX + 9, cy + 9);
      ctx.moveTo(cutX + 9, cy - 9);
      ctx.lineTo(cutX - 9, cy + 9);
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#444444';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x2 + 52, cy - 8);
      ctx.lineTo(x3 - 52, cy - 8);
      ctx.moveTo(x3 - 52, cy + 8);
      ctx.lineTo(x2 + 52, cy + 8);
      ctx.stroke();

      const pOut = prefersReducedMotion ? 0.5 : (sec * 0.55) % 1;
      const pIn = prefersReducedMotion ? 0.5 : (sec * 0.55 + 0.5) % 1;
      const span = x3 - 52 - (x2 + 52);

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x2 + 52 + span * pOut, cy - 8, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0099ff';
      ctx.beginPath();
      ctx.arc(x3 - 52 - span * pIn, cy + 8, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#999999';
    ctx.font = '400 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      airgap ? 'NETWORK ACTIVITY: 0 B EGRESS · 4 LOCAL PROCESSES VERIFIED' : 'NETWORK ACTIVITY: PLAINTEXT BLOCKED · SSE RESTORE ACTIVE',
      18,
      h - 14
    );

    if (!prefersReducedMotion) {
      requestAnimationFrame(draw);
    }
  };

  draw(0);
}

/* ==========================================================================
   4. MODULE 3: 6 HARDWARE TIERS + LOCOMO 95.0% + LINGER BENCHMARK 55.6%
   ========================================================================== */
const FR_HW = [
  { hw: 'Mac 16 GB', vendor: 'mac', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { hw: 'Mac 24 GB', vendor: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'Mac 32 GB', vendor: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 8 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 12 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 24 GB + 64 GB', vendor: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6' },
];

const FR_LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, text: '95.0%', top: true },
  { name: 'Zep', val: 94.7, text: '94.7%', top: false },
  { name: 'Mem0', val: 92.5, text: '92.5%', top: false },
  { name: 'Hindsight', val: 92.0, text: '92.0%', top: false },
  { name: 'GPT-4o-mini', val: 72.9, text: '72.9%', top: false },
  { name: 'OpenAI Memory', val: 52.9, text: '52.9%', top: false },
];

const FR_LINGER = [
  { name: 'Inkling 2 Mini（本地 RTX 5060 8 GB）', val: 55.6, text: '55.6% (20/36)', top: true },
  { name: 'GPT-5.6-Sol', val: 41.7, text: '41.7%', top: false },
  { name: 'GPT-5.6-Luna', val: 22.2, text: '22.2%', top: false },
];

function initFrBenchmarks(): void {
  const tableEl = document.getElementById('fr-hw-table');
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-fr-hw]'));

  const renderRows = (filter: string) => {
    if (!tableEl) return;
    const rows = filter === 'all' ? FR_HW : FR_HW.filter((r) => r.vendor === filter);
    tableEl.innerHTML = rows
      .map(
        (r) => `
      <div class="comparison-row">
        <span class="cmp-hw">
          <svg class="cmp-check" width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3.2 8.4l3 3 6.6-6.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          ${r.hw}
        </span>
        <span class="cmp-model">${r.model}</span>
        <div class="cmp-speed-wrap">
          <span class="cmp-speed">${r.speed} tok/s</span>
          <div class="cmp-track"><div class="cmp-fill" style="width:${Math.round((r.speed / 128.5) * 100)}%"></div></div>
        </div>
        <span class="cmp-score">${r.score}</span>
        <span class="cmp-tier">${r.tier}</span>
      </div>`
      )
      .join('');
  };

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => {
        const sel = x === b;
        x.classList.toggle('is-selected', sel);
        x.setAttribute('aria-selected', String(sel));
      });
      renderRows(b.dataset.frHw || 'all');
    });
  });

  renderRows('all');

  const locomoEl = document.getElementById('fr-locomo-chart');
  if (locomoEl) {
    locomoEl.innerHTML = FR_LOCOMO.map(
      (i) => `
      <div class="fr-bar-row ${i.top ? 'is-top' : ''}">
        <div class="fr-bar-top"><span>${i.name}</span><span>${i.text}</span></div>
        <div class="fr-bar-track"><div class="fr-bar-fill" style="width:${i.val}%"></div></div>
      </div>`
    ).join('');
  }

  const lingerEl = document.getElementById('fr-linger-chart');
  if (lingerEl) {
    lingerEl.innerHTML = FR_LINGER.map(
      (i) => `
      <div class="sp-bar-row ${i.top ? 'is-top' : ''}">
        <div class="sp-bar-top"><span>${i.name}</span><span>${i.text}</span></div>
        <div class="sp-bar-track"><div class="sp-bar-fill" style="width:${i.val}%"></div></div>
      </div>`
    ).join('');
  }
}

/* ==========================================================================
   5. MODULE 4: INSTALL + ED25519 DRY RUN + SHA-256 HASH LOCK
   ========================================================================== */
const FR_PLATS: Record<string, { eyebrow: string; cmd: string; note: string }> = {
  macos: {
    eyebrow: 'MACOS APPLE SILICON (.DMG / ONE-LINER)',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '原生提供 macOS Apple Silicon (.dmg) 与一行安装命令，支持 LINGERX_DRY_RUN=1 预检，免 sudo，升级完整保留 ~/.lingerx。',
  },
  windows: {
    eyebrow: 'WINDOWS X64 (SETUP.EXE / PORTABLE.ZIP · NO WSL)',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '原生 x64 安装包内置 PowerShell & Git Bash，无需 WSL，免 UAC 提权，强制 SHA-256 与 Ed25519 验签。',
  },
  linux: {
    eyebrow: 'LINUX X64 (.TAR.GZ / DOCKER COMPOSE)',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '提供原生 .tar.gz 与 Docker Compose 编排，免 sudo，升级完整保留 ~/.lingerx 配置与本地知识图谱。',
  },
  mobile: {
    eyebrow: 'MOBILE (ANDROID .APK & IOS TESTFLIGHT)',
    cmd: 'lingerx pair --mobile --airlock-ed25519 # Android .apk & iOS TestFlight',
    note: 'Android (.apk) 与 iOS TestFlight 伴侣客户端，支持局域网 Ed25519 配对、SHA-256 外发审批与 Live Center 监控。',
  },
};

function initFrInstall(): void {
  const platBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-fr-plat]'));
  const copyBtn = document.getElementById('fr-copy-btn');
  const dryBtn = document.getElementById('fr-dryrun-btn');
  const dryLog = document.getElementById('fr-dryrun-log');
  const dryBadge = document.getElementById('fr-dryrun-badge');

  let plat = 'macos';
  let timer: number | null = null;

  platBtns.forEach((b) => {
    b.addEventListener('click', () => {
      plat = b.dataset.frPlat || 'macos';
      platBtns.forEach((x) => {
        const sel = x === b;
        x.classList.toggle('is-selected', sel);
        x.setAttribute('aria-selected', String(sel));
      });
      const p = FR_PLATS[plat];
      const e1 = document.getElementById('fr-plat-eyebrow');
      const e2 = document.getElementById('fr-cmd-code');
      const e3 = document.getElementById('fr-plat-note');
      if (e1) e1.textContent = p.eyebrow;
      if (e2) e2.textContent = p.cmd;
      if (e3) e3.textContent = p.note;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(FR_PLATS[plat].cmd);
    } catch {
      // ignore
    }
    copyBtn.textContent = '已复制到剪贴板';
    window.setTimeout(() => {
      copyBtn.textContent = '复制安装命令';
    }, 1800);
  });

  dryBtn?.addEventListener('click', () => {
    if (timer) window.clearInterval(timer);
    const lines = [
      `$ LINGERX_DRY_RUN=1 ${FR_PLATS[plat].cmd}`,
      '[preflight] dry-run=1 (zero mutation · no sudo / no UAC)',
      '[edge] Cloudflare Worker Fail-Closed manifest loaded (v0.13.0)',
      '[ed25519] pinned pubkey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[ed25519] signature status: VERIFIED',
      '[sha256] binary checksum: MATCHED · ~/.lingerx preserved',
      '[ok] Fail-Closed preflight complete.',
    ];
    if (dryBadge) dryBadge.textContent = 'VERIFYING…';
    if (!dryLog) return;

    if (prefersReducedMotion) {
      dryLog.textContent = lines.join('\n');
      if (dryBadge) dryBadge.textContent = 'ED25519 VERIFIED';
      return;
    }

    let i = 0;
    dryLog.textContent = '';
    timer = window.setInterval(() => {
      i += 1;
      dryLog.textContent = lines.slice(0, i).join('\n');
      if (i >= lines.length) {
        if (timer) window.clearInterval(timer);
        if (dryBadge) dryBadge.textContent = 'ED25519 VERIFIED';
      }
    }, 220);
  });

  // SHA-256 Hash Lock Card
  const origStr = '{"action":"send_release_note","version":"v0.13.0","target":"ops@internal.local","signed":true}';
  const evilStr = '{"action":"send_release_note","version":"v0.13.0","target":"ops@internal.evil","signed":true}';
  const origHash = '9c7a41e8b20f34d17a6b9e2c5f08d4a1...7b2e';
  const evilHash = 'f18d03b9a44c20e71982b6d5e03a91c4...0a9d';

  const card = document.getElementById('fr-approval-card');
  const elPayload = document.getElementById('fr-payload-str');
  const elAct = document.getElementById('fr-hash-act');
  const elActRow = document.getElementById('fr-hash-act-row');
  const elBadge = document.getElementById('fr-hash-badge');
  const elMsg = document.getElementById('fr-hash-msg');
  const approveBtn = document.getElementById('fr-approve-btn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('fr-tamper-btn') as HTMLButtonElement | null;
  const resetBtn = document.getElementById('fr-reset-btn') as HTMLButtonElement | null;

  let tampered = false;

  approveBtn?.addEventListener('click', () => {
    if (tampered) return;
    card?.classList.remove('is-halted');
    card?.classList.add('is-approved');
    if (elBadge) elBadge.textContent = '已放行 · APPROVED';
    if (elMsg) {
      elMsg.textContent = 'SHA-256 哈希锁验证一致，外发指令已签署放行并写入本机透明审计日志。';
      elMsg.classList.remove('is-halted');
    }
    if (resetBtn) resetBtn.hidden = false;
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    card?.classList.remove('is-approved');
    card?.classList.add('is-halted');
    elActRow?.classList.add('is-mismatch');
    if (elPayload) elPayload.textContent = evilStr;
    if (elAct) elAct.textContent = evilHash;
    if (elBadge) elBadge.textContent = '熔断阻断 · HALTED';
    if (elMsg) {
      elMsg.textContent = '1 字节篡改检测（local → evil）！SHA-256 摘要不匹配，外发通道已瞬时熔断。';
      elMsg.classList.add('is-halted');
    }
    if (approveBtn) approveBtn.disabled = true;
    if (resetBtn) resetBtn.hidden = false;
  });

  resetBtn?.addEventListener('click', () => {
    tampered = false;
    card?.classList.remove('is-halted', 'is-approved');
    elActRow?.classList.remove('is-mismatch');
    if (elPayload) elPayload.textContent = origStr;
    if (elAct) elAct.textContent = origHash;
    if (elBadge) elBadge.textContent = '待审批';
    if (elMsg) {
      elMsg.textContent = '摘要匹配：点击「批准放行」执行外发，或点击「模拟 1 字节篡改」触发即时熔断。';
      elMsg.classList.remove('is-halted');
    }
    if (approveBtn) approveBtn.disabled = false;
    resetBtn.hidden = true;
  });
}

/* ==========================================================================
   6. GSAP SCROLL CHOREOGRAPHY
   ========================================================================== */
function initScroll(): void {
  if (prefersReducedMotion) return;
  const targets = document.querySelectorAll<HTMLElement>('.product-mockup-tile, .gradient-spotlight-card, .pricing-card, .pricing-card-featured');
  targets.forEach((el) => {
    gsap.fromTo(
      el,
      { y: 20, opacity: 0.92 },
      {
        y: 0,
        opacity: 1,
        duration: 0.6,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      }
    );
  });
}

initHeroArtboard();
initFrPolyStrata();
initFrAirlock();
initFrBenchmarks();
initFrInstall();
initScroll();

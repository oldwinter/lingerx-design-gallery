import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   1. HERO PIN CANVAS: 60FPS EDITORIAL POSTER ART (PIN #1)
   ========================================================= */
function initHeroPinCanvas(): void {
  const canvas = document.getElementById('heroPinCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize(): void {
    const rect = canvas!.getBoundingClientRect();
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas!.width = Math.round(w * dpr);
    canvas!.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  const orbs = Array.from({ length: 14 }, (_, i) => ({
    angle: (i / 14) * Math.PI * 2,
    radius: 56 + (i % 3) * 32,
    speed: (i % 2 === 0 ? 1 : -1) * (0.28 + (i % 4) * 0.12),
    size: 4 + (i % 3) * 2.5,
    color: i % 3 === 0 ? '#e60023' : i % 3 === 1 ? '#ffffff' : '#c7f0da',
  }));

  function render(now: number): void {
    const t = now * 0.001;
    ctx!.clearRect(0, 0, w, h);

    // Warm editorial charcoal background
    ctx!.fillStyle = '#262622';
    ctx!.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.44;

    // Concentric editorial poster rings
    [56, 88, 120].forEach((r, idx) => {
      ctx!.beginPath();
      ctx!.arc(cx, cy, r, 0, Math.PI * 2);
      ctx!.strokeStyle = idx === 0 ? 'rgba(230, 0, 35, 0.55)' : 'rgba(255, 255, 255, 0.14)';
      ctx!.lineWidth = idx === 0 ? 2 : 1.2;
      ctx!.stroke();
    });

    // Center GPU die pill
    ctx!.fillStyle = '#e60023';
    ctx!.beginPath();
    ctx!.arc(cx, cy, 38 + Math.sin(t * 2) * 2, 0, Math.PI * 2);
    ctx!.fill();

    ctx!.fillStyle = '#ffffff';
    ctx!.font = '700 18px Inter, sans-serif';
    ctx!.textAlign = 'center';
    ctx!.fillText('125B', cx, cy + 2);
    ctx!.font = '600 10px Inter, sans-serif';
    ctx!.fillText('12 GB VRAM', cx, cy + 18);
    ctx!.textAlign = 'start';

    // Orbiting MoE expert nodes
    for (const o of orbs) {
      const a = o.angle + (prefersReducedMotion ? 0 : t * o.speed);
      const x = cx + Math.cos(a) * o.radius;
      const y = cy + Math.sin(a) * o.radius;
      ctx!.fillStyle = o.color;
      ctx!.beginPath();
      ctx!.arc(x, y, o.size, 0, Math.PI * 2);
      ctx!.fill();
    }

    if (!prefersReducedMotion) requestAnimationFrame(render);
  }

  if (prefersReducedMotion) render(0);
  else requestAnimationFrame(render);
}

/* =========================================================
   2. HERO SEARCH BAR + FILTER CHIPS + 32px PIN DETAIL MODAL
   ========================================================= */
function initMasonryAndModal(): void {
  const searchInput = document.getElementById('pinSearchInput') as HTMLInputElement | null;
  const chips = Array.from(document.querySelectorAll<HTMLButtonElement>('#pinFilterStrip .filter-chip'));
  const pins = Array.from(document.querySelectorAll<HTMLElement>('#masonryGrid .pin-card'));

  let activeCat = 'all';

  function applyFilter(): void {
    const q = (searchInput?.value || '').trim().toLowerCase();
    pins.forEach((pin) => {
      const cat = pin.dataset.cat || '';
      const keys = (pin.dataset.keywords || '').toLowerCase() + ' ' + (pin.textContent || '').toLowerCase();
      const matchCat = activeCat === 'all' || cat === activeCat;
      const matchQ = !q || keys.includes(q);
      pin.classList.toggle('is-hidden', !(matchCat && matchQ));
    });
  }

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      activeCat = chip.dataset.cat || 'all';
      chips.forEach((c) => {
        const on = c === chip;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-selected', String(on));
      });
      applyFilter();
    });
  });

  searchInput?.addEventListener('input', applyFilter);

  // Pin Detail Modal (32px radius, ONLY ambient shadow in Pinterest system)
  const scrim = document.getElementById('pinModalScrim');
  const tagEl = document.getElementById('modalTag');
  const titleEl = document.getElementById('modalTitle');
  const descEl = document.getElementById('modalDesc');
  const jumpBtn = document.getElementById('modalJumpBtn') as HTMLAnchorElement | null;
  const closeBtn = document.getElementById('modalCloseBtn');
  const dismissBtn = document.getElementById('modalDismissBtn');

  const DETAILS: Record<string, { tag: string; title: string; desc: string; href: string }> = {
    poly125b: {
      tag: 'PolyStrata MoE',
      title: '12 GB 消费级显卡直跑 125B 旗舰模型',
      desc: 'Qwen3.8-Flash-Next 在 RTX 3060 12 GB + 64 GB RAM 协同下实测 45.5 tok/s。热专家驻留 VRAM、温专家协同 RAM、冷专家按需零阻塞调入 NVMe，全程 ¥0.00 云端费。',
      href: '#polystrata',
    },
    basinkv: {
      tag: 'BasinKV · DFlash2',
      title: '256K 稀疏长上下文，4090 D 飙至 399 tok/s',
      desc: 'Qwen4-35B-A3B 在 8 GB 显存下飙至 82–94 tok/s @ 128K；RTX 4090 D 24 GB 常规 131–191 tok/s @ 256K，开启 DFlash2 投机解码峰值 399 tok/s；Apple M5 Ultra 稳定 105 tok/s。',
      href: '#polystrata',
    },
    wiki: {
      tag: 'Memory Wiki · 95.0%',
      title: '告诉一个助手，全员都知道',
      desc: 'LoCoMo 长程记忆基准 95.0% 第一（超越 Zep 94.7% / Mem0 92.5%）。每夜自动沉淀为本机纯文本 Markdown 图谱，跨 Claude Code / Codex / Pi / Antigravity 共享，夜间 Dreaming 遵循无变更 0 Token 安静契约。',
      href: '#memory-kernel',
    },
    airlock: {
      tag: 'Privacy Airlock',
      title: '易失 RAM 双向脱敏 & Air-Gap 0 B 硬锁',
      desc: '云端调用前在纯易失内存替换密钥、内网 IP（10.24.8.19）与项目代号，原词永不离机、永不落盘，SSE 返回时原位还原；一键切换四进程纯本地硬锁，公网出站归零 0 B。',
      href: '#airlock',
    },
    bench: {
      tag: 'Linger Benchmark',
      title: '36 项真实端到端工作流 55.6% (20/36)',
      desc: '本地 RTX 5060 8 GB 运行 Inkling 2 Mini 拿下 55.6% (20/36)，显著领先 GPT-5.6-Sol (41.7%) 与 GPT-5.6-Luna (22.2%)。',
      href: '#benchmarks',
    },
    herdr: {
      tag: 'L1/L2 永不断电内核',
      title: '热升级保活 · 断点续跑 · 24 GB 四级归因',
      desc: 'L1 桌面壳热升级绝不杀活跃 Agent，L2 意外重启断点续跑；内置 Herdr-Core WebGL 分屏终端与代码 Diff 视图，精确归因 24 GB 内存四级进程并支持一键安全减压。',
      href: '#memory-kernel',
    },
    install: {
      tag: 'Ed25519 Fail-Closed',
      title: '固定公钥边缘验签与 SHA-256 载荷哈希锁',
      desc: '一行命令免 sudo / 免 UAC 安装，支持 LINGERX_DRY_RUN=1 零副作用预检与 Cloudflare Worker 边缘 Ed25519 验签（固定公钥 a567f3d3...151f2c），外发前强制 SHA-256 哈希锁审批。',
      href: '#install',
    },
  };

  function closeModal(): void {
    if (!scrim) return;
    scrim.hidden = true;
    scrim.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll<HTMLButtonElement>('.pin-save-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const d = DETAILS[btn.dataset.pinId || 'poly125b'];
      if (!d || !scrim) return;
      if (tagEl) tagEl.textContent = d.tag;
      if (titleEl) titleEl.textContent = d.title;
      if (descEl) descEl.textContent = d.desc;
      if (jumpBtn) jumpBtn.href = d.href;
      scrim.hidden = false;
      scrim.setAttribute('aria-hidden', 'false');
    });
  });

  closeBtn?.addEventListener('click', closeModal);
  dismissBtn?.addEventListener('click', closeModal);
  jumpBtn?.addEventListener('click', closeModal);
  scrim?.addEventListener('click', (e) => {
    if (e.target === scrim) closeModal();
  });
}

/* =========================================================
   3. SECTION 1: POLYSTRATA + BASINKV LIVE POSTER CANVAS
   ========================================================= */
interface PolyTier {
  model: string;
  hw: string;
  speedNum: number;
  speedStr: string;
  ctx: string;
  vramMeta: string;
  note: string;
  hot: number;
  warm: number;
}

const POLY_TIERS: Record<string, PolyTier> = {
  tier8: {
    model: 'Qwen4-35B-A3B · BasinKV',
    hw: '消费级 8 GB 显存 + 32 GB RAM',
    speedNum: 94,
    speedStr: '82–94 tok/s',
    ctx: '128K 稀疏卸载',
    vramMeta: 'BasinKV 稀疏保留 62% 热 KV',
    note: '消费级 8 GB 显卡即可承载 128K 长上下文并跑出 82–94 tok/s，彻底摆脱云端按量付费。',
    hot: 0.44,
    warm: 0.36,
  },
  tier12: {
    model: 'Qwen3.8-Flash-Next · 125B',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    speedNum: 45.5,
    speedStr: '45.5 tok/s',
    ctx: '128K – 256K',
    vramMeta: '热温层协同命中 74%',
    note: 'Qwen3.8-Flash-Next 在消费级 12 GB 显存下即可稳定输出 45.5 tok/s，达到 Claude 级推理水准，云端账单始终 ¥0.00。',
    hot: 0.54,
    warm: 0.32,
  },
  tier24: {
    model: 'Qwen4-35B-A3B + DFlash2',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    speedNum: 399,
    speedStr: '131–191 / 峰值 399',
    ctx: '256K 满载窗口',
    vramMeta: 'DFlash2 投机解码峰值 399 tok/s',
    note: 'RTX 4090 D 24 GB 在 256K 超长窗口下常规 131–191 tok/s，开启 DFlash2 投机解码瞬间飙至 399 tok/s。',
    hot: 0.78,
    warm: 0.16,
  },
  tierM5: {
    model: 'Apple M5 Ultra 统一内存',
    hw: 'Apple Silicon 高带宽统一内存',
    speedNum: 105,
    speedStr: '105 tok/s',
    ctx: '256K 稳定窗口',
    vramMeta: '统一内存零拷贝 82%',
    note: 'Apple M5 Ultra 全本地稳定 105 tok/s @ 256K，静音低功耗全天候驱动多 Agent 协同。',
    hot: 0.68,
    warm: 0.24,
  },
};

function initPolyStrata(): void {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#polyTabs .filter-chip'));
  const speedDisplay = document.getElementById('polySpeedDisplay');
  const hwSub = document.getElementById('polyHwSub');
  const ctxDisplay = document.getElementById('polyCtxDisplay');
  const vramMeta = document.getElementById('polyVramMeta');
  const noteText = document.getElementById('polyNoteText');
  const modelPill = document.getElementById('polyModelPill');
  const canvas = document.getElementById('polyCanvas') as HTMLCanvasElement | null;

  let active = POLY_TIERS.tier12;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.tier || 'tier12';
      const t = POLY_TIERS[key];
      if (!t) return;
      active = t;
      tabs.forEach((b) => {
        const on = b === tab;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      if (speedDisplay) speedDisplay.textContent = t.speedStr;
      if (hwSub) hwSub.textContent = t.hw;
      if (ctxDisplay) ctxDisplay.textContent = t.ctx;
      if (vramMeta) vramMeta.textContent = t.vramMeta;
      if (noteText) noteText.textContent = t.note;
      if (modelPill) modelPill.textContent = t.model;
    });
  });

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize(): void {
    const rect = canvas!.getBoundingClientRect();
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas!.width = Math.round(w * dpr);
    canvas!.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  const sparks = Array.from({ length: 15 }, (_, i) => ({
    lane: i % 3,
    t: (i * 0.19) % 1,
    spd: 0.0042 + (i % 4) * 0.0014,
  }));

  function frame(now: number): void {
    const time = now * 0.001;
    ctx!.clearRect(0, 0, w, h);

    ctx!.fillStyle = '#262622';
    ctx!.fillRect(0, 0, w, h);

    const pad = 22;
    const bw = w - pad * 2;
    const lanes = [
      { name: 'HOT · GPU VRAM', y: 60, ratio: active.hot, color: '#e60023' },
      { name: 'WARM · SYSTEM RAM', y: 126, ratio: active.warm, color: '#c7f0da' },
      { name: 'COLD · NVMe STREAM', y: 192, ratio: Math.max(0.06, 1 - active.hot - active.warm), color: '#91918c' },
    ];

    lanes.forEach((lane, idx) => {
      roundRect(ctx!, pad, lane.y, bw, 52, 14);
      ctx!.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx!.fill();

      ctx!.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx!.font = '600 11px Inter, sans-serif';
      ctx!.fillText(lane.name, pad + 14, lane.y + 18);

      const slots = 10;
      const sx = pad + 14;
      const sw = bw - 28;
      const gap = 6;
      const cw = (sw - gap * (slots - 1)) / slots;
      const lit = Math.max(1, Math.round(lane.ratio * slots));

      for (let i = 0; i < slots; i++) {
        const cx = sx + i * (cw + gap);
        const cy = lane.y + 28;
        roundRect(ctx!, cx, cy, cw, 14, 7);
        if (i < lit) {
          ctx!.globalAlpha = 0.72 + 0.28 * Math.sin(time * 3 + i * 0.6 + idx);
          ctx!.fillStyle = lane.color;
          ctx!.fill();
          ctx!.globalAlpha = 1;
        } else {
          ctx!.fillStyle = 'rgba(255, 255, 255, 0.1)';
          ctx!.fill();
        }
      }
    });

    const mult = Math.min(2.2, Math.max(0.7, active.speedNum / 90));
    for (const s of sparks) {
      if (!prefersReducedMotion) s.t = (s.t + s.spd * mult) % 1;
      const l = lanes[s.lane];
      const px = pad + 18 + s.t * (bw - 36);
      const py = l.y + 35;
      ctx!.fillStyle = '#ffffff';
      ctx!.beginPath();
      ctx!.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx!.fill();
    }

    // BasinKV Curve
    const base = 304;
    ctx!.fillStyle = 'rgba(255, 255, 255, 0.68)';
    ctx!.font = '600 11px Inter, sans-serif';
    ctx!.fillText('BASINKV 稀疏上下文曲线 (128K–256K)', pad + 4, 266);

    ctx!.beginPath();
    ctx!.moveTo(pad + 4, base);
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = pad + 4 + u * (bw - 8);
      const sink = Math.exp(-u * 8) * 24;
      const recent = Math.exp(-(1 - u) * 7) * 26;
      const wave = Math.sin(u * 12 - time * 2.2) * 3;
      ctx!.lineTo(x, base - (sink + recent + 6 + wave));
    }
    ctx!.strokeStyle = '#e60023';
    ctx!.lineWidth = 2.4;
    ctx!.stroke();

    if (!prefersReducedMotion) requestAnimationFrame(frame);
  }

  if (prefersReducedMotion) frame(0);
  else requestAnimationFrame(frame);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/* =========================================================
   4. SECTION 2: 24 GB 4-TIER RAM RELIEF
   ========================================================= */
function initRamRelief(): void {
  const btn = document.getElementById('ramRelieveBtn');
  const note = document.getElementById('ramNote');
  const fills = Array.from(document.querySelectorAll<HTMLElement>('#ramBars .ram-track i'));
  const nums = Array.from(document.querySelectorAll<HTMLElement>('#ramBars strong'));
  let relieved = false;

  btn?.addEventListener('click', () => {
    relieved = !relieved;
    fills.forEach((f) => {
      const v = relieved ? f.dataset.safe : f.dataset.base;
      if (v) f.style.width = `${v}%`;
    });
    nums.forEach((n) => {
      const v = relieved ? n.dataset.safeT : n.dataset.baseT;
      if (v) n.textContent = v;
    });
    if (btn) btn.textContent = relieved ? '恢复满载状态' : '一键安全减压';
    if (note) {
      note.textContent = relieved
        ? '安全减压完成：释放 4.7 GB 温冷缓存 → 总占用降至 17.9 / 24.0 GB，活跃 Agent 0 中断。'
        : '当前 22.6 / 24.0 GB · 安全减压仅回收 L3/L4 温冷缓存，活跃 Agent 零中断防 OOM。';
    }
  });
}

/* =========================================================
   5. SECTION 3: PRIVACY AIRLOCK + AIR-GAP 0 B LOCK
   ========================================================= */
interface AirScene {
  raw: string;
  masked: string;
  restored: string;
  bytes: string;
}

const AIR_SCENES: Record<string, AirScene> = {
  apikey: {
    raw: '检查部署流水线并轮换生产密钥 <span class="tok-secret">sk-live-9f8a7c6d5e4b3a21</span>，不要写入任何日志。',
    masked: '检查部署流水线并轮换生产密钥 <span class="tok-mask">[AIRLOCK_SECRET_01]</span>，不要写入任何日志。',
    restored: '已定位 <span class="tok-restored">sk-live-9f8a7c6d5e4b3a21</span> 并迁入 Fill-Not-Reveal 凭据金库，明文从未离机。',
    bytes: '1.4 KB（仅脱敏占位符）',
  },
  ip: {
    raw: '诊断内网核心存储节点 <span class="tok-secret">10.24.8.19</span> 的连接池超时并生成最小补丁。',
    masked: '诊断内网核心存储节点 <span class="tok-mask">[AIRLOCK_LAN_IP_01]</span> 的连接池超时并生成最小补丁。',
    restored: '已针对 <span class="tok-restored">10.24.8.19</span> 生成最小连接池补丁，内网拓扑全程 0 落盘泄露。',
    bytes: '1.1 KB（仅脱敏占位符）',
  },
  codename: {
    raw: '汇总机密项目 <span class="tok-secret">Project-Helios-Q4</span> 的核心里程碑并归档至本地 Memory Wiki。',
    masked: '汇总机密项目 <span class="tok-mask">[AIRLOCK_PROJECT_01]</span> 的核心里程碑并归档至本地 Memory Wiki。',
    restored: '已完成 <span class="tok-restored">Project-Helios-Q4</span> 里程碑摘要并写入本机 Markdown 图谱。',
    bytes: '1.5 KB（仅脱敏占位符）',
  },
};

function initAirlock(): void {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#airlockTabs .filter-chip'));
  const btn = document.getElementById('airgapBtn');
  const btnLabel = document.getElementById('airgapBtnLabel');
  const panel = document.getElementById('airlockPanel');
  const badge = document.getElementById('airlockBadge');
  const bytesEl = document.getElementById('airlockBytes');
  const midLabel = document.getElementById('airlockMidLabel');
  const rawEl = document.getElementById('airlockRaw');
  const maskedEl = document.getElementById('airlockMasked');
  const restoredEl = document.getElementById('airlockRestored');
  const arr1 = document.getElementById('stageArrow1');
  const arr2 = document.getElementById('stageArrow2');
  const auditVals = Array.from(document.querySelectorAll<HTMLElement>('#auditCards .audit-val'));

  let curr = 'apikey';
  let locked = false;

  function render(): void {
    const s = AIR_SCENES[curr];
    if (!s) return;
    if (rawEl) rawEl.innerHTML = s.raw;
    if (restoredEl) restoredEl.innerHTML = s.restored;

    panel?.classList.toggle('is-airgap', locked);
    btn?.classList.toggle('is-locked', locked);
    btn?.setAttribute('aria-pressed', String(locked));

    if (badge) {
      badge.className = locked ? 'red-pill' : 'success-pill';
      badge.textContent = locked ? 'AIR-GAP 0 B 硬锁生效' : '易失 RAM 脱敏中 · 0 落盘';
    }
    if (btnLabel) {
      btnLabel.textContent = locked ? '已硬锁 Air-Gap 0 B（点击恢复）' : '开启 Air-Gap 0 B 纯本地硬锁';
    }
    if (bytesEl) {
      bytesEl.textContent = locked ? '0 B（四进程公网出站已硬阻断）' : s.bytes;
    }
    if (midLabel) {
      midLabel.textContent = locked
        ? '2. 公网出站通道（已硬断开 · 转本机闭环）'
        : '2. 脱敏外发载荷（原词永不离机）';
    }
    if (maskedEl) {
      maskedEl.innerHTML = locked
        ? '<strong>[AIR-GAP 0 B 硬锁生效]</strong> 所有公网出站流量已被硬阻断归零，本机 PolyStrata 与 Memory Wiki 离线闭环处理。'
        : s.masked;
    }
    if (arr1) arr1.textContent = locked ? '公网已切断 ×' : 'RAM 替换 →';
    if (arr2) arr2.textContent = locked ? '本机直出 →' : 'SSE 还原 →';

    auditVals.forEach((v) => {
      v.textContent = locked ? v.dataset.locked || '0 B · 硬阻断' : v.dataset.open || '0 B';
    });
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      curr = tab.dataset.scene || 'apikey';
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
      });
      render();
    });
  });

  btn?.addEventListener('click', () => {
    locked = !locked;
    render();
  });

  render();
}

/* =========================================================
   6. SECTION 4: 6-TIER REAL CONSUMER HARDWARE BENCHMARKS
   ========================================================= */
interface HwPin {
  vendor: 'mac' | 'nvidia';
  tier: string;
  model: string;
  speed: number;
  speedTxt: string;
  score: string;
  equiv: string;
}

const HW_PINS: HwPin[] = [
  { vendor: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, speedTxt: '41 tok/s', score: 'SimplexAI 31.5', equiv: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, speedTxt: '29.9 tok/s', score: 'SimplexAI 53.4', equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, speedTxt: '30 tok/s', score: 'SimplexAI 54.2', equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, speedTxt: '50 tok/s', score: 'SimplexAI 53.9', equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, speedTxt: '68 tok/s', score: 'SimplexAI 53.9', equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, speedTxt: '128.5 tok/s', score: 'SimplexAI 58.8', equiv: '≈ Claude Opus 4.6' },
];

function initBenchmarks(): void {
  const grid = document.getElementById('hwGrid');
  const chips = Array.from(document.querySelectorAll<HTMLButtonElement>('#benchFilterStrip .filter-chip'));

  function draw(vendor: string): void {
    if (!grid) return;
    const rows = vendor === 'all' ? HW_PINS : HW_PINS.filter((r) => r.vendor === vendor);
    grid.innerHTML = rows
      .map((r) => {
        const pct = Math.max(20, Math.round((r.speed / 128.5) * 100));
        return `
          <div class="hw-pin">
            <div class="hw-pin-top">
              <span class="hw-tier">${r.tier}</span>
              <span class="hw-speed">${r.speedTxt}</span>
            </div>
            <span class="hw-model">${r.model}</span>
            <div class="hw-bar"><i style="width:${pct}%"></i></div>
            <div class="hw-foot">
              <span>${r.score}</span>
              <strong>${r.equiv}</strong>
            </div>
          </div>
        `;
      })
      .join('');

    if (!prefersReducedMotion) {
      gsap.fromTo(
        grid.querySelectorAll('.hw-pin'),
        { y: 8, opacity: 0.45 },
        { y: 0, opacity: 1, duration: 0.28, stagger: 0.04, ease: 'power2.out' }
      );
    }
  }

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => {
        const on = c === chip;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-selected', String(on));
      });
      draw(chip.dataset.vendor || 'all');
    });
  });

  draw('all');
}

/* =========================================================
   7. SECTION 5: INSTALL COMMANDER & SHA-256 APPROVAL CARD
   ========================================================= */
function initInstallAndApproval(): void {
  const osTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#osTabs .filter-chip'));
  const osNote = document.getElementById('osNote');
  const cmdCode = document.getElementById('cmdCode');
  const copyBtn = document.getElementById('copyCmdBtn');
  const dryBtn = document.getElementById('dryRunBtn');
  const dryTerm = document.getElementById('dryTerminal');

  const OS_DATA: Record<string, { note: string; cmd: string; dry: string }> = {
    macos: {
      note: 'macOS Apple Silicon 原生 .dmg · 免 sudo · 升级保留 ~/.lingerx',
      cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      dry: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    },
    windows: {
      note: 'Windows x64 原生 setup.exe / portable.zip · 内置 PowerShell & Git Bash · 无需 WSL · 免 UAC',
      cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
      dry: '$env:LINGERX_DRY_RUN=1; irm https://lingerx.oldwinter.top/install.ps1 | iex',
    },
    linux: {
      note: 'Linux x64 原生 .tar.gz / Docker Compose · 免 root · 强制 SHA-256 校验',
      cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      dry: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    },
    mobile: {
      note: 'Android (.apk) + iOS TestFlight 原生伴侣端 · 局域网端到端加密直连本机',
      cmd: 'https://lingerx.oldwinter.top/download#mobile',
      dry: 'lingerx-cli verify --platform mobile --ed25519-pin',
    },
  };

  let currOs = 'macos';

  osTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      currOs = tab.dataset.os || 'macos';
      osTabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
      });
      const cfg = OS_DATA[currOs];
      if (osNote) osNote.textContent = cfg.note;
      if (cmdCode) cmdCode.textContent = cfg.cmd;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(cmdCode?.textContent || '');
      copyBtn.textContent = '已复制';
    } catch {
      copyBtn.textContent = '已复制';
    }
    setTimeout(() => {
      if (copyBtn) copyBtn.textContent = '复制命令';
    }, 1800);
  });

  let timer: number | null = null;
  dryBtn?.addEventListener('click', () => {
    if (!dryTerm) return;
    if (timer) window.clearTimeout(timer);
    const cfg = OS_DATA[currOs];
    const lines = [
      `$ ${cfg.dry}`,
      '[1/4] 连接 Cloudflare Worker 边缘校验节点 (Fail-Closed)...',
      '[2/4] 固定公钥指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[3/4] LingerX v0.13.0 Release Manifest Ed25519 验签 -> VALID',
      '[4/4] SHA-256 产物一致 · 零副作用 · ~/.lingerx 完好保留 [PASS]',
    ];
    dryTerm.textContent = lines[0];
    let i = 1;
    const step = () => {
      if (i < lines.length) {
        dryTerm.textContent += '\n' + lines[i];
        i += 1;
        timer = window.setTimeout(step, prefersReducedMotion ? 10 : 250);
      }
    };
    timer = window.setTimeout(step, prefersReducedMotion ? 10 : 200);
  });

  // SHA-256 Approval Card
  const box = document.getElementById('approvalBox');
  const pill = document.getElementById('approvalPill');
  const payloadEl = document.getElementById('apprPayload');
  const liveHash = document.getElementById('apprLiveHash');
  const verdict = document.getElementById('apprVerdict');
  const approveBtn = document.getElementById('approveBtn');
  const tamperBtn = document.getElementById('tamperBtn');
  const resetBtn = document.getElementById('resetBtn');

  const OK_PAYLOAD = '{"action":"APPROVE","version":"v0.13.0","airlock":"clean"}';
  const BAD_PAYLOAD = '{"action":"APPROVE","version":"v0.13.0","airlock":"cleaN"}';
  const OK_HASH = '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a';
  const BAD_HASH = 'f19c8e20ab4417de9012f3c4e6b1a998120c4f87de210b3a4c912e7780f12c91';
  let tampered = false;

  function reset(): void {
    tampered = false;
    box?.classList.remove('is-approved', 'is-tripped');
    if (pill) {
      pill.className = 'success-pill';
      pill.textContent = '0-bit 偏差 · 待审批';
    }
    if (payloadEl) payloadEl.textContent = OK_PAYLOAD;
    if (liveHash) liveHash.textContent = OK_HASH;
    if (verdict) verdict.textContent = '载荷哈希完全匹配。你可以批准放行，或点击“模拟 1 字节篡改熔断”触发 Fail-Closed 阻断。';
  }

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      box?.classList.remove('is-approved');
      box?.classList.add('is-tripped');
      if (pill) {
        pill.className = 'red-pill';
        pill.textContent = '熔断拦截 · 禁止外发';
      }
      if (verdict) verdict.textContent = 'Fail-Closed 阻断生效：检测到 1 字节篡改导致 SHA-256 哈希失配，外发请求已被拦截，请先重置载荷。';
      return;
    }
    box?.classList.remove('is-tripped');
    box?.classList.add('is-approved');
    if (pill) {
      pill.className = 'success-pill';
      pill.textContent = '已验签放行';
    }
    if (verdict) verdict.textContent = 'SHA-256 载荷哈希核验通过（100% 匹配）。外发请求已附带审批签名安全投递。';
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    box?.classList.remove('is-approved');
    box?.classList.add('is-tripped');
    if (pill) {
      pill.className = 'red-pill';
      pill.textContent = '1-bit 篡改熔断';
    }
    if (payloadEl) payloadEl.textContent = BAD_PAYLOAD;
    if (liveHash) liveHash.textContent = BAD_HASH;
    if (verdict) verdict.textContent = '熔断警报！仅 1 字节改动（clean → cleaN）即引发 SHA-256 雪崩失配，Privacy Airlock 已立即锁死外发通道。';
  });

  resetBtn?.addEventListener('click', reset);
}

/* =========================================================
   8. SUBTLE GSAP SCROLL REVEALS (Hero always opacity: 1)
   ========================================================= */
function initScrollMotion(): void {
  if (prefersReducedMotion) return;
  document.querySelectorAll<HTMLElement>('.reveal-section').forEach((sec) => {
    gsap.fromTo(
      sec,
      { y: 18, opacity: 0.94 },
      {
        y: 0,
        opacity: 1,
        duration: 0.55,
        ease: 'power2.out',
        scrollTrigger: { trigger: sec, start: 'top 88%', once: true },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroPinCanvas();
  initMasonryAndModal();
  initPolyStrata();
  initRamRelief();
  initAirlock();
  initBenchmarks();
  initInstallAndApproval();
  initScrollMotion();
});

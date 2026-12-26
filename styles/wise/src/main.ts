import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   1. MOBILE NAV TOGGLE
   ========================================================= */
function initNav(): void {
  const btn = document.getElementById('mobileMenuBtn');
  const nav = document.getElementById('mobileNav');
  if (!btn || !nav) return;

  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(open));
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* =========================================================
   2. HERO CANVAS: SCANDINAVIAN GEOMETRIC LIME/SAGE FLOW FIELD
   ========================================================= */
function initHeroFlowCanvas(): void {
  const canvas = document.getElementById('heroFlowCanvas') as HTMLCanvasElement | null;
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

  const ribbons = [
    { yFrac: 0.14, amp: 18, freq: 0.0045, speed: 0.52, color: 'rgba(159, 232, 112, 0.28)', width: 2.5 },
    { yFrac: 0.86, amp: 20, freq: 0.0038, speed: 0.42, color: 'rgba(159, 232, 112, 0.34)', width: 2.5 },
    { yFrac: 0.93, amp: 14, freq: 0.0052, speed: 0.64, color: 'rgba(22, 51, 0, 0.07)', width: 1.5 },
  ];

  function draw(now: number): void {
    const t = now * 0.001;
    ctx!.clearRect(0, 0, w, h);

    // Subtle Nordic grid ticks
    ctx!.fillStyle = 'rgba(14, 15, 12, 0.045)';
    const step = 48;
    for (let x = 24; x < w; x += step) {
      for (let y = 24; y < h; y += step) {
        ctx!.fillRect(x, y, 2, 2);
      }
    }

    // Flowing exchange ribbons positioned away from main copy center
    for (const r of ribbons) {
      ctx!.beginPath();
      const baseY = h * r.yFrac;
      for (let x = 0; x <= w; x += 18) {
        const y = baseY + Math.sin(x * r.freq + t * r.speed) * r.amp;
        if (x === 0) ctx!.moveTo(x, y);
        else ctx!.lineTo(x, y);
      }
      ctx!.strokeStyle = r.color;
      ctx!.lineWidth = r.width;
      ctx!.stroke();

      // Soft translucent node bead along ribbon
      const bx = ((t * 90 * r.speed) % (w + 60)) - 30;
      const by = baseY + Math.sin(bx * r.freq + t * r.speed) * r.amp;
      ctx!.fillStyle = 'rgba(159, 232, 112, 0.72)';
      ctx!.beginPath();
      ctx!.arc(bx, by, 4.5, 0, Math.PI * 2);
      ctx!.fill();
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(draw);
    }
  }

  if (prefersReducedMotion) draw(0);
  else requestAnimationFrame(draw);
}

/* =========================================================
   3. HERO SIGNATURE CONVERTER CARD (CLOUD BILL -> ¥0.00 LOCAL)
   ========================================================= */
function initHeroConverter(): void {
  const input = document.getElementById('tokenVolumeInput') as HTMLInputElement | null;
  const presets = Array.from(document.querySelectorAll<HTMLButtonElement>('#volumePresets .chip-btn'));
  const cloudBill = document.getElementById('cloudBillVal');
  const annualSave = document.getElementById('annualSaveVal');
  const tierSelect = document.getElementById('heroTierSelect') as HTMLSelectElement | null;
  const speedOut = document.getElementById('heroConverterSpeed');

  const tierSpeeds: Record<string, string> = {
    '12gb': '45.5 tok/s',
    '8gb': '82–94 tok/s',
    '24gb': '峰值 399 tok/s',
    m5: '105 tok/s',
  };

  function updateCalc(): void {
    const millions = Math.max(1, Number(input?.value) || 60);
    // Reference blended flagship cloud API estimate ~ ¥54 per 1M tokens
    const monthly = Math.round(millions * 54);
    const annual = monthly * 12;
    if (cloudBill) cloudBill.textContent = `¥${monthly.toLocaleString('zh-CN')} / 月`;
    if (annualSave) annualSave.textContent = `¥${annual.toLocaleString('zh-CN')} / 年`;
  }

  input?.addEventListener('input', () => {
    presets.forEach((p) => p.classList.toggle('is-active', p.dataset.vol === input.value));
    updateCalc();
  });

  presets.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (input && btn.dataset.vol) {
        input.value = btn.dataset.vol;
      }
      presets.forEach((p) => p.classList.toggle('is-active', p === btn));
      updateCalc();
    });
  });

  tierSelect?.addEventListener('change', () => {
    if (speedOut) {
      speedOut.textContent = tierSpeeds[tierSelect.value] || '45.5 tok/s';
    }
  });

  updateCalc();
}

/* =========================================================
   4. SECTION 1: POLYSTRATA MoE + BASINKV LIVE CANVAS
   ========================================================= */
interface PolySpec {
  model: string;
  hw: string;
  speedNum: number;
  speedText: string;
  ctx: string;
  barPct: number;
  barLabel: string;
  note: string;
  hot: number;
  warm: number;
}

const POLY_SPECS: Record<string, PolySpec> = {
  tier8: {
    model: 'Qwen4-35B-A3B · BasinKV',
    hw: '消费级 8 GB 显存 + 32 GB RAM',
    speedNum: 94,
    speedText: '82–94 tok/s',
    ctx: '128K 稀疏卸载',
    barPct: 62,
    barLabel: 'BasinKV 稀疏保留 62% 热 KV',
    note: '8 GB 消费级显存稳定跑满 128K 上下文，彻底释放本地长文档与代码仓分析。',
    hot: 0.44,
    warm: 0.36,
  },
  tier12: {
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    hw: 'RTX 3060 12 GB + 64 GB RAM 协同',
    speedNum: 45.5,
    speedText: '45.5 tok/s',
    ctx: '128K – 256K',
    barPct: 74,
    barLabel: '热/温专家协同命中率 74%',
    note: '12 GB 消费级显卡直跑 125B Claude 级大模型，热专家驻留 VRAM、温专家协同 RAM、冷专家零阻塞调入 NVMe。',
    hot: 0.54,
    warm: 0.32,
  },
  tier24: {
    model: 'Qwen4-35B-A3B + DFlash2',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    speedNum: 399,
    speedText: '131–191 / 峰值 399 tok/s',
    ctx: '256K 满载长上下文',
    barPct: 88,
    barLabel: 'BasinKV 256K + DFlash2 加速',
    note: 'RTX 4090 D 24 GB 常规 131–191 tok/s @ 256K，开启 DFlash2 投机解码峰值飙至 399 tok/s。',
    hot: 0.78,
    warm: 0.16,
  },
  tierM5: {
    model: 'Apple M5 Ultra 统一内存',
    hw: 'Apple Silicon 高带宽统一内存',
    speedNum: 105,
    speedText: '105 tok/s @ 256K',
    ctx: '256K 稳定输出',
    barPct: 82,
    barLabel: '统一内存零拷贝直通 82%',
    note: 'Apple M5 Ultra 在 256K 超长窗口下持续输出 105 tok/s，安静低功耗全天候工作。',
    hot: 0.68,
    warm: 0.24,
  },
};

function initPolyStrata(): void {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('#polyTabs .tier-btn'));
  const modelEl = document.getElementById('polyModelName');
  const hwEl = document.getElementById('polyHwText');
  const speedBig = document.getElementById('polySpeedBig');
  const speedHeadline = document.getElementById('polySpeedHeadline');
  const noteCopy = document.getElementById('polyNoteCopy');
  const ctxHeadline = document.getElementById('polyCtxHeadline');
  const barFill = document.getElementById('polyBarFill');
  const barLabel = document.getElementById('polyBarLabel');
  const canvas = document.getElementById('polyCanvas') as HTMLCanvasElement | null;

  let active = POLY_SPECS.tier12;
  const counter = { v: active.speedNum };

  function setTier(key: string): void {
    const spec = POLY_SPECS[key];
    if (!spec) return;
    active = spec;
    btns.forEach((b) => {
      const on = b.dataset.tier === key;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    if (modelEl) modelEl.textContent = spec.model;
    if (hwEl) hwEl.textContent = spec.hw;
    if (speedHeadline) speedHeadline.textContent = spec.speedText;
    if (noteCopy) noteCopy.textContent = spec.note;
    if (ctxHeadline) ctxHeadline.textContent = spec.ctx;
    if (barFill) barFill.style.width = `${spec.barPct}%`;
    if (barLabel) barLabel.textContent = spec.barLabel;

    if (prefersReducedMotion) {
      counter.v = spec.speedNum;
      if (speedBig) speedBig.textContent = spec.speedNum % 1 ? spec.speedNum.toFixed(1) : String(spec.speedNum);
    } else {
      gsap.to(counter, {
        v: spec.speedNum,
        duration: 0.6,
        ease: 'power2.out',
        onUpdate: () => {
          if (!speedBig) return;
          speedBig.textContent = spec.speedNum % 1 ? counter.v.toFixed(1) : Math.round(counter.v).toString();
        },
      });
    }
  }

  btns.forEach((b) => b.addEventListener('click', () => setTier(b.dataset.tier || 'tier12')));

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

  const packets = Array.from({ length: 16 }, (_, i) => ({
    lane: i % 3,
    t: (i * 0.17) % 1,
    spd: 0.0045 + (i % 3) * 0.0016,
  }));

  function frame(now: number): void {
    const t = now * 0.001;
    ctx!.clearRect(0, 0, w, h);

    const pad = 18;
    const bw = w - pad * 2;
    const rows = [
      { title: 'HOT · GPU VRAM', y: 20, ratio: active.hot, fill: '#0e0f0c', bg: '#e8ebe6' },
      { title: 'WARM · SYSTEM RAM', y: 86, ratio: active.warm, fill: '#9fe870', bg: '#f2f6ef' },
      { title: 'COLD · NVMe STREAM', y: 152, ratio: Math.max(0.06, 1 - active.hot - active.warm), fill: '#38c8ff', bg: '#f4f6f8' },
    ];

    rows.forEach((row, rIdx) => {
      roundedRect(ctx!, pad, row.y, bw, 52, 14);
      ctx!.fillStyle = row.bg;
      ctx!.fill();

      ctx!.fillStyle = '#0e0f0c';
      ctx!.font = '600 11px Inter, sans-serif';
      ctx!.fillText(row.title, pad + 12, row.y + 18);

      const slots = 12;
      const sx = pad + 12;
      const sw = bw - 24;
      const gap = 5;
      const cellW = (sw - gap * (slots - 1)) / slots;
      const lit = Math.max(1, Math.round(row.ratio * slots));

      for (let i = 0; i < slots; i++) {
        const cx = sx + i * (cellW + gap);
        const cy = row.y + 27;
        const on = i < lit;
        roundedRect(ctx!, cx, cy, cellW, 15, 6);
        if (on) {
          ctx!.globalAlpha = 0.72 + 0.28 * Math.sin(t * 3 + i * 0.6 + rIdx);
          ctx!.fillStyle = row.fill;
          ctx!.fill();
          ctx!.globalAlpha = 1;
        } else {
          ctx!.fillStyle = '#ffffff';
          ctx!.fill();
        }
      }
    });

    const mult = Math.min(2.3, Math.max(0.7, active.speedNum / 90));
    for (const p of packets) {
      if (!prefersReducedMotion) p.t = (p.t + p.spd * mult) % 1;
      const row = rows[p.lane];
      const px = pad + 16 + p.t * (bw - 32);
      const py = row.y + 34.5;
      ctx!.fillStyle = p.lane === 0 ? '#9fe870' : p.lane === 1 ? '#0e0f0c' : '#054d28';
      ctx!.beginPath();
      ctx!.arc(px, py, 3.6, 0, Math.PI * 2);
      ctx!.fill();
    }

    // BasinKV Curve at bottom
    const base = 266;
    ctx!.fillStyle = '#454745';
    ctx!.font = '600 11px Inter, sans-serif';
    ctx!.fillText('BASINKV 稀疏上下文显存水位 (128K–256K)', pad + 4, 224);

    ctx!.beginPath();
    ctx!.moveTo(pad + 4, base);
    const steps = 44;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = pad + 4 + u * (bw - 8);
      const sink = Math.exp(-u * 8) * 24;
      const recent = Math.exp(-(1 - u) * 7) * 28;
      const wave = Math.sin(u * 12 - t * 2.4) * 3;
      ctx!.lineTo(x, base - (sink + recent + 6 + wave));
    }
    ctx!.lineTo(pad + bw - 4, base + 10);
    ctx!.lineTo(pad + 4, base + 10);
    ctx!.closePath();
    ctx!.fillStyle = 'rgba(159, 232, 112, 0.42)';
    ctx!.fill();

    ctx!.beginPath();
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = pad + 4 + u * (bw - 8);
      const sink = Math.exp(-u * 8) * 24;
      const recent = Math.exp(-(1 - u) * 7) * 28;
      const wave = Math.sin(u * 12 - t * 2.4) * 3;
      if (i === 0) ctx!.moveTo(x, base - (sink + recent + 6 + wave));
      else ctx!.lineTo(x, base - (sink + recent + 6 + wave));
    }
    ctx!.strokeStyle = '#054d28';
    ctx!.lineWidth = 2.2;
    ctx!.stroke();

    if (!prefersReducedMotion) requestAnimationFrame(frame);
  }

  if (prefersReducedMotion) frame(0);
  else requestAnimationFrame(frame);
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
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
   5. SECTION 2: 24 GB 4-TIER RAM RELIEF
   ========================================================= */
function initRamRelief(): void {
  const btn = document.getElementById('ramRelieveBtn');
  const copy = document.getElementById('ramStatusCopy');
  const bars = Array.from(document.querySelectorAll<HTMLElement>('#ramRows .ram-bar i'));
  const vals = Array.from(document.querySelectorAll<HTMLElement>('#ramRows strong'));
  let safe = false;

  btn?.addEventListener('click', () => {
    safe = !safe;
    bars.forEach((b) => {
      const pct = safe ? b.dataset.safe : b.dataset.base;
      if (pct) b.style.width = `${pct}%`;
    });
    vals.forEach((v) => {
      const txt = safe ? v.dataset.safeT : v.dataset.baseT;
      if (txt) v.textContent = txt;
    });
    if (btn) btn.textContent = safe ? '恢复满载视图' : '一键安全减压';
    if (copy) {
      copy.textContent = safe
        ? '已安全释放 5.1 GB 温冷缓存 → 当前 17.7 / 24.0 GB，活跃 Agent 与 Herdr-Core 0 中断。'
        : '总占用 22.8 / 24.0 GB · 安全减压只清理 L3/L4 缓存，活跃任务 0 中断防 OOM。';
    }
  });
}

/* =========================================================
   6. SECTION 3: PRIVACY AIRLOCK + AIR-GAP 0 B LOCK
   ========================================================= */
interface AirlockScene {
  raw: string;
  masked: string;
  restored: string;
  bytes: string;
}

const SCENES: Record<string, AirlockScene> = {
  apikey: {
    raw: '校验发布流水线并安全替换生产密钥 <span class="tok-raw">sk-live-9f8a7c6d5e4b3a21</span>，严禁明文入库。',
    masked: '校验发布流水线并安全替换生产密钥 <span class="tok-masked">[AIRLOCK_KEY_01]</span>，严禁明文入库。',
    restored: '已将 <span class="tok-ok">sk-live-9f8a7c6d5e4b3a21</span> 迁入 Fill-Not-Reveal 本机凭据金库，明文从未出境。',
    bytes: '1.3 KB（仅占位符）',
  },
  ip: {
    raw: '诊断内网核心账本集群 <span class="tok-raw">10.24.8.19</span> 的慢查询并输出索引优化方案。',
    masked: '诊断内网核心账本集群 <span class="tok-masked">[AIRLOCK_LAN_IP_01]</span> 的慢查询并输出索引优化方案。',
    restored: '已为内网节点 <span class="tok-ok">10.24.8.19</span> 生成最小索引迁移 SQL，原 IP 全程仅驻留易失内存。',
    bytes: '1.1 KB（仅占位符）',
  },
  codename: {
    raw: '整理机密并购项目 <span class="tok-raw">Project-Helios-Q4</span> 的条款风险表并写入本地 Wiki。',
    masked: '整理机密并购项目 <span class="tok-masked">[AIRLOCK_PROJECT_01]</span> 的条款风险表并写入本地 Wiki。',
    restored: '已输出 <span class="tok-ok">Project-Helios-Q4</span> 风险矩阵并保存为本机 Markdown，0 落盘泄露。',
    bytes: '1.5 KB（仅占位符）',
  },
};

function initAirlock(): void {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#airlockTabs .tier-btn'));
  const lockBtn = document.getElementById('airgapLockBtn');
  const lockText = document.getElementById('airgapBtnText');
  const board = document.getElementById('airlockBoard');
  const badge = document.getElementById('airlockStateBadge');
  const outReadout = document.getElementById('outboundReadout');
  const midTitle = document.getElementById('airlockMidTitle');
  const rawEl = document.getElementById('airlockRaw');
  const maskedEl = document.getElementById('airlockMasked');
  const restoredEl = document.getElementById('airlockRestored');
  const a1 = document.getElementById('arrowLabel1');
  const a2 = document.getElementById('arrowLabel2');
  const auditVals = Array.from(document.querySelectorAll<HTMLElement>('#auditTable .audit-val'));

  let activeScene = 'apikey';
  let locked = false;

  function render(): void {
    const s = SCENES[activeScene];
    if (!s) return;
    if (rawEl) rawEl.innerHTML = s.raw;
    if (restoredEl) restoredEl.innerHTML = s.restored;

    board?.classList.toggle('is-airgap', locked);
    lockBtn?.classList.toggle('is-locked', locked);
    lockBtn?.setAttribute('aria-pressed', String(locked));

    if (badge) {
      badge.className = locked ? 'badge-negative' : 'badge-positive';
      badge.textContent = locked ? 'AIR-GAP 0 B 硬锁已激活' : '易失 RAM 双向脱敏 · 0 落盘';
    }
    if (lockText) {
      lockText.textContent = locked ? '已硬锁 Air-Gap 0 B（点击恢复）' : '切换 Air-Gap 0 B 四进程硬锁';
    }
    if (outReadout) {
      outReadout.textContent = locked ? '0 B（四进程公网出站已硬阻断）' : s.bytes;
    }
    if (midTitle) {
      midTitle.textContent = locked
        ? 'STEP 2 · 公网通道已熔断（100% 本地推理）'
        : 'STEP 2 · 外发载荷（原词永不离机）';
    }
    if (maskedEl) {
      maskedEl.innerHTML = locked
        ? '<strong>[AIR-GAP 0 B 硬锁生效]</strong> 所有公网出站包归零，任务由本机 PolyStrata 推理核与 Memory Wiki 离线完成。'
        : s.masked;
    }
    if (a1) a1.textContent = locked ? '公网已切断 ×' : 'RAM 脱敏 →';
    if (a2) a2.textContent = locked ? '本机闭环 →' : 'SSE 还原 →';

    auditVals.forEach((v) => {
      v.textContent = locked ? v.dataset.locked || '0 B · 硬阻断' : v.dataset.open || '0 B';
    });
  }

  tabs.forEach((t) => {
    t.addEventListener('click', () => {
      activeScene = t.dataset.scene || 'apikey';
      tabs.forEach((b) => {
        const on = b === t;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      render();
    });
  });

  lockBtn?.addEventListener('click', () => {
    locked = !locked;
    render();
  });

  render();
}

/* =========================================================
   7. SECTION 4: 6-TIER REAL HARDWARE BENCHMARKS
   ========================================================= */
interface HwRow {
  vendor: 'mac' | 'nvidia';
  name: string;
  model: string;
  toks: number;
  toksText: string;
  score: string;
  equiv: string;
}

const HW_DATA: HwRow[] = [
  { vendor: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', toks: 41, toksText: '41 tok/s', score: 'SimplexAI 31.5', equiv: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', toks: 29.9, toksText: '29.9 tok/s', score: 'SimplexAI 53.4', equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', toks: 30, toksText: '30 tok/s', score: 'SimplexAI 54.2', equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', toks: 50, toksText: '50 tok/s', score: 'SimplexAI 53.9', equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', toks: 68, toksText: '68 tok/s', score: 'SimplexAI 53.9', equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', toks: 128.5, toksText: '128.5 tok/s', score: 'SimplexAI 58.8', equiv: '≈ Claude Opus 4.6' },
];

function initBenchmarks(): void {
  const tableEl = document.getElementById('hwTable');
  const filters = Array.from(document.querySelectorAll<HTMLButtonElement>('#benchFilters .tier-btn'));

  function draw(vendor: string): void {
    if (!tableEl) return;
    const rows = vendor === 'all' ? HW_DATA : HW_DATA.filter((r) => r.vendor === vendor);
    tableEl.innerHTML = rows
      .map((r) => {
        const pct = Math.max(20, Math.round((r.toks / 128.5) * 100));
        return `
          <div class="hw-row">
            <div class="hw-row-top">
              <span class="hw-name">${r.name}</span>
              <span class="hw-model">${r.model}</span>
            </div>
            <div class="hw-row-mid">
              <span class="hw-speed">${r.toksText}</span>
              <span class="hw-meta">${r.score}</span>
              <span class="hw-eq">${r.equiv}</span>
            </div>
            <div class="hw-track"><i style="width:${pct}%"></i></div>
          </div>
        `;
      })
      .join('');

    if (!prefersReducedMotion) {
      gsap.fromTo(
        tableEl.querySelectorAll('.hw-row'),
        { y: 8, opacity: 0.45 },
        { y: 0, opacity: 1, duration: 0.3, stagger: 0.04, ease: 'power2.out' }
      );
    }
  }

  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      filters.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      draw(btn.dataset.vendor || 'all');
    });
  });

  draw('all');
}

/* =========================================================
   8. SECTION 5: INSTALL COMMANDER & SHA-256 APPROVAL CARD
   ========================================================= */
function initInstallAndApproval(): void {
  const osBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('#osSwitcher .tier-btn'));
  const osMeta = document.getElementById('osMetaText');
  const cmdText = document.getElementById('cmdText');
  const copyBtn = document.getElementById('copyBtn');
  const dryBtn = document.getElementById('dryRunBtn');
  const dryLog = document.getElementById('dryRunLog');

  const osMap: Record<string, { meta: string; cmd: string; dry: string }> = {
    macos: {
      meta: 'macOS Apple Silicon 原生 .dmg · 免 sudo · 升级保留 ~/.lingerx',
      cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      dry: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    },
    windows: {
      meta: 'Windows x64 原生 setup.exe / portable.zip · 内置 PowerShell & Git Bash · 无需 WSL · 免 UAC',
      cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
      dry: '$env:LINGERX_DRY_RUN=1; irm https://lingerx.oldwinter.top/install.ps1 | iex',
    },
    linux: {
      meta: 'Linux x64 原生 .tar.gz / Docker Compose · 免 root · 强制 SHA-256 校验',
      cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      dry: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    },
    mobile: {
      meta: 'Android (.apk) + iOS TestFlight 原生伴侣端 · 局域网端到端加密直连本机',
      cmd: 'https://lingerx.oldwinter.top/download#mobile',
      dry: 'lingerx-cli verify --platform mobile --ed25519-pin',
    },
  };

  let currOs = 'macos';

  osBtns.forEach((b) => {
    b.addEventListener('click', () => {
      currOs = b.dataset.os || 'macos';
      osBtns.forEach((btn) => {
        const on = btn === b;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', String(on));
      });
      const cfg = osMap[currOs];
      if (osMeta) osMeta.textContent = cfg.meta;
      if (cmdText) cmdText.textContent = cfg.cmd;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(cmdText?.textContent || '');
      copyBtn.textContent = '已复制';
    } catch {
      copyBtn.textContent = '已就绪';
    }
    setTimeout(() => {
      if (copyBtn) copyBtn.textContent = '复制命令';
    }, 1800);
  });

  let timer: number | null = null;
  dryBtn?.addEventListener('click', () => {
    if (!dryLog) return;
    if (timer) window.clearTimeout(timer);
    const cfg = osMap[currOs];
    const steps = [
      `$ ${cfg.dry}`,
      '[1/4] 连接 Cloudflare Worker 边缘 Fail-Closed 验签节点...',
      '[2/4] 固定公钥指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[3/4] LingerX v0.13.0 Release Manifest Ed25519 签名 -> VALID',
      '[4/4] SHA-256 哈希核验通过 · 零磁盘副作用 · ~/.lingerx 配置完好 [PASS]',
    ];
    dryLog.textContent = steps[0];
    let i = 1;
    const tick = () => {
      if (i < steps.length) {
        dryLog.textContent += '\n' + steps[i];
        i += 1;
        timer = window.setTimeout(tick, prefersReducedMotion ? 10 : 260);
      }
    };
    timer = window.setTimeout(tick, prefersReducedMotion ? 10 : 200);
  });

  // SHA-256 Approval Card
  const card = document.getElementById('approvalCard');
  const badge = document.getElementById('approvalBadge');
  const payloadEl = document.getElementById('payloadDisplay');
  const liveHash = document.getElementById('liveHashBox');
  const notice = document.getElementById('approvalNotice');
  const approveBtn = document.getElementById('approveBtn');
  const tamperBtn = document.getElementById('tamperBtn');
  const resetBtn = document.getElementById('resetBtn');

  const OK_PAYLOAD = '{"action":"APPROVE","release":"v0.13.0","airlock_clean":true}';
  const BAD_PAYLOAD = '{"action":"APPROVE","release":"v0.13.0","airlock_clean":truE}';
  const OK_HASH = '7c4a8d09ca3762af61e59520943dc26494f8941b091c8f2b5a1e72d3c44b9012';
  const BAD_HASH = 'd91b2f604e8810aa347c029f15bc8e4110f92a384cc1e77389012a5d661e4b90';
  let tampered = false;

  function reset(): void {
    tampered = false;
    card?.classList.remove('is-tripped');
    if (badge) {
      badge.className = 'badge-positive';
      badge.textContent = '哈希完整 · 待审批';
    }
    if (payloadEl) payloadEl.textContent = OK_PAYLOAD;
    if (liveHash) liveHash.textContent = OK_HASH;
    if (notice) notice.textContent = '字节比对 100% 一致。点击批准即可放行；若中间被篡改哪怕 1 字节，哈希锁将立即熔断拦截。';
  }

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      if (badge) {
        badge.className = 'badge-negative';
        badge.textContent = '熔断拦截 · 拒绝放行';
      }
      if (notice) notice.textContent = 'Fail-Closed 阻断生效：载荷已被篡改，SHA-256 哈希失配，无法放行。请先重置载荷。';
      return;
    }
    if (badge) {
      badge.className = 'badge-positive';
      badge.textContent = '已签发 · 0-bit 偏差';
    }
    if (notice) notice.textContent = '核验通过！SHA-256 载荷哈希与审批瞬间完全一致，请求已签名安全外发。';
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    card?.classList.add('is-tripped');
    if (badge) {
      badge.className = 'badge-negative';
      badge.textContent = '1-bit 篡改熔断';
    }
    if (payloadEl) payloadEl.textContent = BAD_PAYLOAD;
    if (liveHash) liveHash.textContent = BAD_HASH;
    if (notice) notice.textContent = '熔断警报！仅 1 字节篡改（true → truE）即触发 SHA-256 雪崩失配，外发通道已立即锁死。';
  });

  resetBtn?.addEventListener('click', reset);
}

/* =========================================================
   9. SCROLL MOTION (Hero always opacity: 1)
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
        duration: 0.6,
        ease: 'power2.out',
        scrollTrigger: { trigger: sec, start: 'top 88%', once: true },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initHeroFlowCanvas();
  initHeroConverter();
  initPolyStrata();
  initRamRelief();
  initAirlock();
  initBenchmarks();
  initInstallAndApproval();
  initScrollMotion();
});

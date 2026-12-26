import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   1. Mobile Navigation Sheet
   -------------------------------------------------------------------------- */
const calMenuBtn = document.getElementById('cal-menu-toggle') as HTMLButtonElement | null;
const calMobileSheet = document.getElementById('cal-mobile-sheet') as HTMLElement | null;

if (calMenuBtn && calMobileSheet) {
  calMenuBtn.addEventListener('click', () => {
    const isOpen = !calMobileSheet.hidden;
    calMobileSheet.hidden = isOpen;
    calMenuBtn.setAttribute('aria-expanded', String(!isOpen));
  });
  calMobileSheet.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      calMobileSheet.hidden = true;
      calMenuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* --------------------------------------------------------------------------
   2. Hero Embedded Live Center Scheduler Chrome + 60fps Sparkline Canvas
   -------------------------------------------------------------------------- */
function initHeroMockup(): void {
  const dayBtns = document.querySelectorAll<HTMLButtonElement>('#cal-hero-days .day-cell');
  const slotBtns = document.querySelectorAll<HTMLButtonElement>('#cal-slot-list .slot-btn');
  const dateLabel = document.getElementById('cal-selected-date');
  const slotStatus = document.getElementById('cal-slot-status');
  const toksLabel = document.getElementById('cal-hero-toks');
  const canvas = document.getElementById('cal-hero-canvas') as HTMLCanvasElement | null;

  let activeSpeed = 45.5;
  let activeColor = '#111111';

  const slotInfo: Record<string, { title: string; detail: string; speed: number; label: string; color: string }> = {
    dream: {
      title: '已选中：夜间 Dreaming 递归自学习',
      detail: '无新增事件时 0 Token 零打扰 · 纯文本 Markdown 写入 ~/.lingerx/wiki',
      speed: 45.5,
      label: '45.5 tok/s',
      color: '#111111',
    },
    moe: {
      title: '已选中：PolyStrata 125B 本地协同推理',
      detail: 'RTX 3060 12 GB + 64 GB RAM 零云费运行 Qwen3.8-Flash-Next',
      speed: 45.5,
      label: '45.5 tok/s',
      color: '#3b82f6',
    },
    dflash: {
      title: '已选中：RTX 4090 D 256K + DFlash2 峰值',
      detail: 'BasinKV 稀疏长上下文叠加投机解码，本机吞吐峰值 399 tok/s',
      speed: 399,
      label: '399 tok/s',
      color: '#10b981',
    },
    airgap: {
      title: '已选中：Air-Gap 0 B 四进程纯本地硬锁',
      detail: '所有公网出站硬阻断归零 0 B，完全离线运行本机模型与 Wiki',
      speed: 88,
      label: '0 B Egress',
      color: '#ef4444',
    },
  };

  dayBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      dayBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const d = btn.dataset.day || '26';
      if (dateLabel) dateLabel.textContent = `12 月 ${d} 日 · 本机任务`;
    });
  });

  slotBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.slot || 'dream';
      const info = slotInfo[k];
      if (!info) return;
      slotBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      activeSpeed = info.speed;
      activeColor = info.color;
      if (toksLabel) toksLabel.textContent = info.label;
      if (slotStatus) {
        slotStatus.innerHTML = `<strong>${info.title}</strong><span>${info.detail}</span>`;
      }
    });
  });

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0;
  let h = 0;

  const resize = () => {
    w = canvas.clientWidth || 240;
    h = canvas.clientHeight || 54;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let phase = 0;
  const drawSpark = () => {
    if (!reducedMotion) phase += activeSpeed > 200 ? 0.14 : 0.055;
    ctx.clearRect(0, 0, w, h);

    // Light hairline reference grid
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.5);
    ctx.lineTo(w, h * 0.5);
    ctx.stroke();

    // Waveform
    ctx.strokeStyle = activeColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    const pts = 48;
    const amp = activeSpeed > 200 ? h * 0.34 : h * 0.22;
    for (let i = 0; i <= pts; i++) {
      const x = (i / pts) * w;
      const y =
        h * 0.52 +
        Math.sin(i * 0.35 + phase) * amp * 0.7 +
        Math.cos(i * 0.7 - phase * 0.8) * amp * 0.3;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    if (!reducedMotion) requestAnimationFrame(drawSpark);
  };

  drawSpark();
}

/* --------------------------------------------------------------------------
   3. MODULE 1: PolyStrata MoE + BasinKV Light-Mode Precision Canvas
   -------------------------------------------------------------------------- */
interface CalPolyCfg {
  title: string;
  badge: string;
  speed: number;
  range?: string;
  dflash?: number;
  desc: string;
  hot: number;
  warm: number;
  cold: number;
  vram: string;
  ram: string;
  nvme: string;
  ctx: string;
  hasDflash: boolean;
}

const CAL_POLY: Record<string, CalPolyCfg> = {
  '8gb': {
    title: '消费级 8 GB 显存 · Qwen4-35B-A3B',
    badge: 'BasinKV 128K',
    speed: 88,
    range: '82–94',
    desc: 'Qwen4-35B-A3B 在 8 GB 消费级显存下飙至 82–94 tok/s @ 128K，BasinKV 稀疏卸载稳控显存水位。',
    hot: 74,
    warm: 22,
    cold: 4,
    vram: '7.4 / 8 GB (74%)',
    ram: '18.2 / 32 GB (22%)',
    nvme: '零阻塞预取 (4%)',
    ctx: '128K Tokens',
    hasDflash: false,
  },
  '12gb': {
    title: 'RTX 3060 12 GB + 64 GB RAM · Qwen3.8-Flash-Next (125B)',
    badge: 'BasinKV 128K',
    speed: 45.5,
    desc: '消费级 RTX 3060 12 GB 显卡协同 64 GB 系统 RAM 跑 125B Claude 级模型，零阻塞冷热调度。',
    hot: 62,
    warm: 31,
    cold: 7,
    vram: '11.2 / 12 GB (62%)',
    ram: '44.6 / 64 GB (31%)',
    nvme: '按需预取 (7%)',
    ctx: '128K Tokens',
    hasDflash: false,
  },
  '24gb': {
    title: 'RTX 4090 D 24 GB · BasinKV 256K',
    badge: 'BasinKV 256K',
    speed: 191,
    range: '131–191',
    dflash: 399,
    desc: 'RTX 4090 D 24 GB 常规 131–191 tok/s @ 256K；开启 DFlash2 投机解码峰值直冲 399 tok/s。',
    hot: 86,
    warm: 12,
    cold: 2,
    vram: '22.4 / 24 GB (86%)',
    ram: '28.0 / 64 GB (12%)',
    nvme: '超低频冷备 (2%)',
    ctx: '256K Tokens',
    hasDflash: true,
  },
  m5: {
    title: 'Apple M5 Ultra · Unified Memory 256K',
    badge: 'Unified 256K',
    speed: 105,
    desc: 'Apple M5 Ultra 统一内存直连 PolyStrata 路由核心，256K 超长上下文全程稳定 105 tok/s。',
    hot: 91,
    warm: 8,
    cold: 1,
    vram: 'Unified GPU (91%)',
    ram: 'Unified Pool (8%)',
    nvme: 'SSD 归档层 (1%)',
    ctx: '256K Tokens',
    hasDflash: false,
  },
};

function initCalPoly(): void {
  const tabs = document.querySelectorAll<HTMLButtonElement>('[data-cal-poly]');
  const dflashWrap = document.getElementById('cal-dflash-wrap');
  const dflashInput = document.getElementById('cal-dflash-toggle') as HTMLInputElement | null;
  const titleEl = document.getElementById('cal-poly-title');
  const badgeEl = document.getElementById('cal-poly-badge');
  const speedEl = document.getElementById('cal-poly-speed');
  const descEl = document.getElementById('cal-poly-desc');
  const vramTxt = document.getElementById('cal-vram-txt');
  const ramTxt = document.getElementById('cal-ram-txt');
  const nvmeTxt = document.getElementById('cal-nvme-txt');
  const vramBar = document.getElementById('cal-vram-bar');
  const ramBar = document.getElementById('cal-ram-bar');
  const nvmeBar = document.getElementById('cal-nvme-bar');
  const ctxTxt = document.getElementById('cal-ctx-txt');
  const canvas = document.getElementById('cal-poly-canvas') as HTMLCanvasElement | null;

  let active = CAL_POLY['12gb'];
  let boost = false;
  let shownVal = active.speed;

  const update = () => {
    const isBoost = active.hasDflash && boost && active.dflash;
    const target = isBoost ? (active.dflash as number) : active.speed;

    if (titleEl) titleEl.textContent = isBoost ? 'RTX 4090 D 24 GB · DFlash2 投机解码峰值' : active.title;
    if (badgeEl) badgeEl.textContent = isBoost ? 'DFlash2 · 399 tok/s' : active.badge;
    if (descEl) descEl.textContent = active.desc;
    if (vramTxt) vramTxt.textContent = active.vram;
    if (ramTxt) ramTxt.textContent = active.ram;
    if (nvmeTxt) nvmeTxt.textContent = active.nvme;
    if (vramBar) vramBar.style.width = `${active.hot}%`;
    if (ramBar) ramBar.style.width = `${active.warm}%`;
    if (nvmeBar) nvmeBar.style.width = `${Math.max(active.cold, 4)}%`;
    if (ctxTxt) ctxTxt.textContent = active.ctx;

    if (dflashWrap) dflashWrap.style.opacity = active.hasDflash ? '1' : '0.45';
    if (dflashInput) {
      dflashInput.disabled = !active.hasDflash;
      if (!active.hasDflash) {
        dflashInput.checked = false;
        boost = false;
      }
    }

    if (speedEl) {
      if (reducedMotion) {
        speedEl.textContent = isBoost ? String(target) : active.range || String(target);
      } else {
        const counter = { v: shownVal };
        gsap.to(counter, {
          v: target,
          duration: 0.42,
          ease: 'power2.out',
          onUpdate: () => {
            shownVal = counter.v;
            speedEl.textContent = target % 1 === 0 ? Math.round(counter.v).toString() : counter.v.toFixed(1);
          },
          onComplete: () => {
            if (!isBoost && active.range) speedEl.textContent = active.range;
          },
        });
      }
    }
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const k = tab.dataset.calPoly || '12gb';
      if (!CAL_POLY[k]) return;
      active = CAL_POLY[k];
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
      });
      update();
    });
  });

  dflashInput?.addEventListener('change', () => {
    boost = dflashInput.checked;
    update();
  });

  update();

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0;
  let h = 0;

  const resize = () => {
    w = canvas.clientWidth || 620;
    h = canvas.clientHeight || 290;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const tokens = Array.from({ length: 24 }, (_, i) => ({
    t: (i / 24) % 1,
    lane: (i % 10 < 6 ? 0 : i % 10 < 9 ? 1 : 2) as 0 | 1 | 2,
    v: 0.006 + (i % 4) * 0.0018,
  }));

  let tick = 0;

  const draw = () => {
    if (!reducedMotion) tick += 0.02;
    ctx.clearRect(0, 0, w, h);

    const isBoost = active.hasDflash && boost;
    const mult = isBoost ? 2.2 : Math.max(0.8, active.speed / 95);

    // Subtle SaaS calendar-grid background
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    for (let x = 48; x < w; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
      ctx.stroke();
    }
    for (let y = 44; y < h; y += 54) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
      ctx.stroke();
    }

    const srcX = 52;
    const srcY = h * 0.42;
    const destX = w * 0.64;
    const lanes = [
      { y: h * 0.2, color: '#111111', label: `VRAM ${active.hot}%` },
      { y: h * 0.44, color: '#3b82f6', label: `RAM ${active.warm}%` },
      { y: h * 0.68, color: '#8b5cf6', label: `NVMe ${active.cold}%` },
    ];

    lanes.forEach((lane) => {
      ctx.strokeStyle = '#d1d5db';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(srcX, srcY);
      ctx.bezierCurveTo(srcX + 100, srcY, destX - 100, lane.y, destX, lane.y);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#d1d5db';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(destX, lane.y - 14, 118, 28, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = lane.color;
      ctx.beginPath();
      ctx.arc(destX + 14, lane.y, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#111111';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(lane.label, destX + 24, lane.y + 4);
    });

    // Source node
    ctx.fillStyle = '#111111';
    ctx.beginPath();
    ctx.arc(srcX, srcY, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText('MoE', srcX - 10, srcY + 3.5);

    tokens.forEach((tok) => {
      if (!reducedMotion) tok.t = (tok.t + tok.v * mult) % 1;
      const lane = lanes[tok.lane];
      const u = 1 - tok.t;
      const x1 = srcX + 100;
      const x2 = destX - 100;
      const px =
        u * u * u * srcX +
        3 * u * u * tok.t * x1 +
        3 * u * tok.t * tok.t * x2 +
        tok.t * tok.t * tok.t * destX;
      const py =
        u * u * u * srcY +
        3 * u * u * tok.t * srcY +
        3 * u * tok.t * tok.t * lane.y +
        tok.t * tok.t * tok.t * lane.y;

      ctx.fillStyle = lane.color;
      ctx.beginPath();
      ctx.arc(px, py, isBoost ? 3.8 : 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Bottom BasinKV Sparse Curve (emerald green) vs Dense KV dashed baseline
    const left = 24;
    const right = w - 24;
    const base = h - 20;

    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(left, base);
    ctx.lineTo(right, base - 42);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 36; i++) {
      const r = i / 36;
      const x = left + (right - left) * r;
      const y = base - 13 * Math.pow(r, 0.45) + Math.sin(r * 8 + tick) * 1.4;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#047857';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText(`BasinKV Sparse Curve (${active.ctx})`, left, base - 20);

    if (!reducedMotion) requestAnimationFrame(draw);
  };

  draw();
}

/* --------------------------------------------------------------------------
   4. MODULE 2: Privacy Airlock Workflow Sandbox + Air-Gap 0 B Lock
   -------------------------------------------------------------------------- */
const CAL_SCENES: Record<string, { raw: string; out: string; res: string; bytes: number }> = {
  apikey: {
    raw: '验证支付密钥 <span class="al-secret">sk-live-9f8a4c7e2b1d</span> 对应账单主体 <span class="al-secret">AC-88412</span> 的自动对账结果。',
    out: '验证支付密钥 <span class="al-mask">&lt;API_KEY_01&gt;</span> 对应账单主体 <span class="al-mask">&lt;ACCT_ID_02&gt;</span> 的自动对账结果。',
    res: '已核对完成：建议轮换 <span class="al-restore">sk-live-9f8a4c7e2b1d</span> 并对 <span class="al-restore">AC-88412</span> 启用只读权限。',
    bytes: 184,
  },
  intranet: {
    raw: '读取内网数据库 <span class="al-secret">10.24.8.19</span> 慢查询日志，并把巡检报告同步至 <span class="al-secret">ops-gw-03.corp.local</span>。',
    out: '读取内网数据库 <span class="al-mask">&lt;INT_IP_01&gt;</span> 慢查询日志，并把巡检报告同步至 <span class="al-mask">&lt;HOST_02&gt;</span>。',
    res: '已生成诊断脚本，直连 <span class="al-restore">10.24.8.19</span> 检查索引命中率并回传 <span class="al-restore">ops-gw-03.corp.local</span>。',
    bytes: 162,
  },
  codename: {
    raw: '整理未公开项目 <span class="al-secret">Project-Helios-v4</span> 的发布日程，并抄送 <span class="al-secret">lin.chen@acme-core.io</span>。',
    out: '整理未公开项目 <span class="al-mask">&lt;CODENAME_01&gt;</span> 的发布日程，并抄送 <span class="al-mask">&lt;EMAIL_02&gt;</span>。',
    res: '已排定 <span class="al-restore">Project-Helios-v4</span> 里程碑清单，审批通过后通知 <span class="al-restore">lin.chen@acme-core.io</span>。',
    bytes: 176,
  },
};

function initCalAirlock(): void {
  const card = document.getElementById('cal-airlock-card');
  const midCard = document.getElementById('cal-al-mid-card');
  const sceneBtns = document.querySelectorAll<HTMLButtonElement>('[data-cal-scene]');
  const airgapBtn = document.getElementById('cal-airgap-btn');
  const airgapTxt = document.getElementById('cal-airgap-txt');
  const rawEl = document.getElementById('cal-al-raw');
  const outEl = document.getElementById('cal-al-out');
  const resEl = document.getElementById('cal-al-res');
  const midTitle = document.getElementById('cal-al-mid-title');
  const midBadge = document.getElementById('cal-al-mid-badge');
  const outFoot = document.getElementById('cal-al-out-foot');
  const resTitle = document.getElementById('cal-al-res-title');
  const auditSummary = document.getElementById('cal-audit-summary');
  const auditVals = document.querySelectorAll<HTMLElement>('.cal-audit-val');

  let scene = 'apikey';
  let locked = false;

  const render = () => {
    const s = CAL_SCENES[scene];
    if (!s) return;

    if (rawEl) rawEl.innerHTML = s.raw;
    if (resEl) resEl.innerHTML = s.res;
    card?.classList.toggle('is-airgap', locked);
    midCard?.classList.toggle('is-blocked', locked);
    airgapBtn?.classList.toggle('is-locked', locked);
    airgapBtn?.setAttribute('aria-pressed', String(locked));

    if (locked) {
      if (airgapTxt) airgapTxt.textContent = 'Air-Gap 0 B 四进程硬锁：已锁定';
      if (midTitle) midTitle.textContent = '公网出站已切断（0 B）';
      if (midBadge) {
        midBadge.textContent = '0 B 硬阻断';
        midBadge.className = 'cal-status-chip is-danger';
      }
      if (outEl) {
        outEl.innerHTML =
          '<span class="text-error">[AIR-GAP HARD LOCK]</span><br/>四进程公网出站已归零 0 B，请求自动切换至本机 127.0.0.1 PolyStrata MoE 离线执行。';
      }
      if (outFoot) outFoot.textContent = '公网出站：0 B · 四进程纯本地硬锁生效';
      if (resTitle) resTitle.textContent = '本机模型直出响应';
      if (auditSummary) auditSummary.textContent = '公网出站累计：0 B（Air-Gap 离线硬锁生效）';
    } else {
      if (airgapTxt) airgapTxt.textContent = 'Air-Gap 0 B 四进程硬锁：关闭';
      if (midTitle) midTitle.textContent = '云端出站脱敏载荷';
      if (midBadge) {
        midBadge.textContent = '已脱敏';
        midBadge.className = 'cal-status-chip';
      }
      if (outEl) outEl.innerHTML = s.out;
      if (outFoot) outFoot.textContent = `出站仅含无害占位符 · ${s.bytes} B · 明文泄露 0 B`;
      if (resTitle) resTitle.textContent = 'SSE 流式原位还原';
      if (auditSummary) auditSummary.textContent = `公网出站累计：${s.bytes} B（原词全量脱敏）`;
    }

    auditVals.forEach((el) => {
      const next = locked ? el.dataset.locked : el.dataset.normal;
      if (next) el.textContent = next;
      if (!el.classList.contains('is-local')) {
        el.classList.toggle('text-error', locked);
      }
    });
  };

  sceneBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      scene = btn.dataset.calScene || 'apikey';
      sceneBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      render();
    });
  });

  airgapBtn?.addEventListener('click', () => {
    locked = !locked;
    render();
  });

  render();
}

/* --------------------------------------------------------------------------
   5. MODULE 3: 6-Tier Consumer Hardware Benchmarks (Featured #101010 Flagship)
   -------------------------------------------------------------------------- */
const CAL_HW = [
  { id: 1, plat: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: 31.5, tier: '≈ Gemini 2.5 Pro', featured: false },
  { id: 2, plat: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6', featured: false },
  { id: 3, plat: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: 54.2, tier: '≈ Claude Sonnet 4.6', featured: false },
  { id: 4, plat: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: 53.9, tier: '≈ Claude Sonnet 4.6', featured: false },
  { id: 5, plat: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: 53.9, tier: '≈ Claude Sonnet 4.6', featured: false },
  { id: 6, plat: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6', featured: true },
];

function initCalBenchmarks(): void {
  const grid = document.getElementById('cal-hw-grid');
  const hwBtns = document.querySelectorAll<HTMLButtonElement>('[data-cal-hw]');
  const sortBtns = document.querySelectorAll<HTMLButtonElement>('[data-cal-sort]');

  let plat = 'all';
  let sort: 'default' | 'speed' | 'score' = 'default';

  const render = () => {
    if (!grid) return;
    const rows = CAL_HW.filter((r) => (plat === 'all' ? true : r.plat === plat)).sort((a, b) => {
      if (sort === 'speed') return b.speed - a.speed;
      if (sort === 'score') return b.score - a.score;
      return a.id - b.id;
    });

    grid.innerHTML = rows
      .map((item) => {
        const pct = Math.min(100, Math.round((item.speed / 128.5) * 100));
        const cardCls = item.featured ? 'pricing-tier-card-featured' : 'pricing-tier-card';
        const railBg = item.featured ? 'rgba(255,255,255,0.16)' : 'var(--cal-surface-card)';
        const fillBg = item.featured ? '#ffffff' : 'var(--cal-ink)';
        return `
          <article class="${cardCls}">
            <div class="hw-head-row">
              <span class="cal-badge-pill">${item.plat === 'mac' ? 'Apple Mac' : 'NVIDIA'}</span>
              <span class="hw-tier-note">${item.tier}</span>
            </div>
            <h3 class="cal-title-lg">${item.name}</h3>
            <div class="hw-model-txt mono">${item.model}</div>
            <div class="hw-metric-pair">
              <span class="hw-speed-big">${item.speed} <small style="font-size:14px">tok/s</small></span>
              <span class="hw-score-pill mono">SimplexAI ${item.score}</span>
            </div>
            <div class="cal-bar-rail" style="background:${railBg}">
              <div class="cal-bar-fill" style="width:${pct}%;background:${fillBg}"></div>
            </div>
          </article>
        `;
      })
      .join('');
  };

  hwBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      plat = btn.dataset.calHw || 'all';
      hwBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      render();
    });
  });

  sortBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sort = (btn.dataset.calSort as 'default' | 'speed' | 'score') || 'default';
      sortBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      render();
    });
  });

  render();
}

/* --------------------------------------------------------------------------
   6. MODULE 4: Installer + Ed25519 Dry-Run + SHA-256 Approval Sheet
   -------------------------------------------------------------------------- */
const CAL_OS: Record<string, { pkg: string; cmd: string; desc: string }> = {
  macos: {
    pkg: 'macOS Apple Silicon (.dmg) · 免 sudo · 升级保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    desc: '支持 LINGERX_DRY_RUN=1 零副作用预检，Cloudflare Worker 边缘强制 Ed25519 验签（Fail-Closed）。',
  },
  windows: {
    pkg: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    desc: '内置 PowerShell & Git Bash 运行时，免 UAC 提权，升级自动保留 ~/.lingerx。',
  },
  linux: {
    pkg: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    desc: '原生压缩包与 Docker Compose 编排并存，严格校验 SHA-256 与边缘 Ed25519 签名。',
  },
  mobile: {
    pkg: 'Android (.apk) + iOS TestFlight · 移动审批伴侣',
    cmd: 'lingerx pair --mobile --verify-ed25519',
    desc: '配对本机 Live Center，随时审批 SHA-256 哈希锁并查看实时进程状态。',
  },
};

function initCalInstall(): void {
  const osBtns = document.querySelectorAll<HTMLButtonElement>('[data-cal-os]');
  const pkgEl = document.getElementById('cal-os-pkg');
  const cmdEl = document.getElementById('cal-os-cmd');
  const descEl = document.getElementById('cal-os-desc');
  const copyBtn = document.getElementById('cal-copy-btn');
  const dryBtn = document.getElementById('cal-dryrun-btn');
  const dryPre = document.getElementById('cal-dryrun-pre');

  let cmd = CAL_OS.macos.cmd;

  osBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.calOs || 'macos';
      const cfg = CAL_OS[k];
      if (!cfg) return;
      cmd = cfg.cmd;
      osBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      if (pkgEl) pkgEl.textContent = cfg.pkg;
      if (cmdEl) cmdEl.textContent = cfg.cmd;
      if (descEl) descEl.textContent = cfg.desc;
      if (copyBtn) copyBtn.textContent = '复制命令';
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(cmd);
      copyBtn.textContent = '已复制 ✓';
    } catch {
      copyBtn.textContent = '命令已就绪';
    }
    window.setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1800);
  });

  let timer: number | null = null;
  dryBtn?.addEventListener('click', () => {
    if (!dryPre) return;
    if (timer) window.clearTimeout(timer);
    const lines = [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[1/4] Cloudflare Worker 边缘拉取签名清单 (Fail-Closed)',
      '[2/4] 固定 Ed25519 公钥匹配: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[3/4] SHA-256 校验通过 · ~/.lingerx 用户配置已保护',
      '[4/4] DRY-RUN PASS ✓ 零副作用预检完成。',
    ];
    dryPre.innerHTML = '<code></code>';
    const code = dryPre.querySelector('code');
    if (!code) return;
    let i = 0;
    const step = () => {
      code.textContent += (i === 0 ? '' : '\n') + lines[i];
      i += 1;
      if (i < lines.length) timer = window.setTimeout(step, reducedMotion ? 10 : 210);
    };
    step();
  });

  // SHA-256 Payload Hash Lock Card
  const hashCard = document.getElementById('cal-hash-card');
  const badgeEl = document.getElementById('cal-hash-badge');
  const payloadEl = document.getElementById('cal-hash-payload');
  const actualEl = document.getElementById('cal-hash-actual');
  const fbEl = document.getElementById('cal-hash-feedback');
  const approveBtn = document.getElementById('cal-approve-btn');
  const tamperBtn = document.getElementById('cal-tamper-btn');
  const resetBtn = document.getElementById('cal-reset-btn');

  const OK_HASH = '4a9f12c8e3d706b5192f8a4c0e7d631b5a90c42e8f17d3b6a2049e5c1f8b7d31';
  const BAD_HASH = 'f18c4d902b7e53a16d0c89f4e2a71b50c3d9e6a814f2b709c5a1d8e346b2f09c';
  const OK_JSON = `{
  "app": "lingerx-v0.13.0",
  "channel": "ed25519-signed",
  "outbound_secret": false,
  "budget_cap": 0
}`;
  const BAD_JSON = `{
  "app": "lingerx-v0.13.0",
  "channel": "ed25519-signed",
  "outbound_secret": true,   // ← 1-BIT TAMPERED
  "budget_cap": 0
}`;

  let tampered = false;

  const setState = (s: 'wait' | 'ok' | 'bad') => {
    if (!hashCard) return;
    hashCard.classList.remove('is-approved', 'is-tampered');
    if (s === 'wait') {
      tampered = false;
      if (badgeEl) {
        badgeEl.textContent = '待审批';
        badgeEl.className = 'cal-status-chip';
      }
      if (payloadEl) payloadEl.innerHTML = `<code>${OK_JSON}</code>`;
      if (actualEl) {
        actualEl.textContent = OK_HASH;
        actualEl.className = '';
      }
      if (fbEl) fbEl.textContent = '哈希一致。可点击「批准放行」签署放行令牌，或点击「模拟 1-bit 篡改熔断」测试 Fail-Closed 保护。';
    } else if (s === 'ok') {
      if (tampered) {
        hashCard.classList.add('is-tampered');
        if (fbEl) fbEl.textContent = '拒绝放行：载荷已遭 1-bit 篡改，SHA-256 哈希锁 Fail-Closed 强制拦截！请先重置载荷。';
        return;
      }
      hashCard.classList.add('is-approved');
      if (badgeEl) {
        badgeEl.textContent = '已放行 ✓';
        badgeEl.className = 'cal-status-chip is-success';
      }
      if (fbEl) fbEl.textContent = '审批通过：SHA-256 载荷哈希一致，Fill-Not-Reveal 金库已完成代填（明文凭据从未暴露给模型）。';
    } else {
      tampered = true;
      hashCard.classList.add('is-tampered');
      if (badgeEl) {
        badgeEl.textContent = '熔断拦截';
        badgeEl.className = 'cal-status-chip is-danger';
      }
      if (payloadEl) payloadEl.innerHTML = `<code>${BAD_JSON}</code>`;
      if (actualEl) {
        actualEl.textContent = BAD_HASH;
        actualEl.className = 'text-error';
      }
      if (fbEl) fbEl.textContent = '熔断触发！检测到 1 字节篡改导致 SHA-256 摘要彻底失配，外发动作已立即中止。';
    }
  };

  approveBtn?.addEventListener('click', () => setState('ok'));
  tamperBtn?.addEventListener('click', () => setState('bad'));
  resetBtn?.addEventListener('click', () => setState('wait'));
}

/* --------------------------------------------------------------------------
   7. GSAP + ScrollTrigger Motion (Hero visible at 0s)
   -------------------------------------------------------------------------- */
function initMotion(): void {
  if (reducedMotion) return;

  gsap.utils.toArray<HTMLElement>('.cal-reveal').forEach((el, idx) => {
    gsap.fromTo(
      el,
      { y: 16 },
      {
        y: 0,
        duration: 0.48,
        delay: idx * 0.06,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });

  document.querySelectorAll<HTMLElement>('#cal-locomo-bars .cal-bar-fill, #cal-linger-bars .cal-bar-fill').forEach((bar) => {
    gsap.fromTo(
      bar,
      { scaleX: 0.15, transformOrigin: 'left center' },
      {
        scaleX: 1,
        duration: 0.6,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: bar.closest('.cal-compare-card') || bar,
          start: 'top 88%',
          once: true,
        },
      }
    );
  });
}

initHeroMockup();
initCalPoly();
initCalAirlock();
initCalBenchmarks();
initCalInstall();
initMotion();

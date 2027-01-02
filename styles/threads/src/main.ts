import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. Hero Canvas 2D — Monochrome Agent Thread-Loop Visualizer                */
/* -------------------------------------------------------------------------- */
function initThreadsHeroCanvas() {
  const canvas = document.getElementById('threads-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const agents = [
    { label: '@ClaudeCode', xRatio: 0.17, yRatio: 0.3 },
    { label: '@Codex', xRatio: 0.83, yRatio: 0.3 },
    { label: '@Pi', xRatio: 0.2, yRatio: 0.74 },
    { label: '@Antigravity', xRatio: 0.8, yRatio: 0.74 },
  ];

  const pulses = Array.from({ length: 12 }, (_, i) => ({
    agentIdx: i % 4,
    t: (i / 12) % 1,
    dir: i % 2 === 0 ? 1 : -1,
    blue: i % 3 === 0,
  }));

  function render(now: number) {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 540;
    const h = canvas.clientHeight || 218;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Subtle hairline horizontal feed rhythm inside media frame
    ctx.fillStyle = '#fafafa';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ececec';
    ctx.lineWidth = 1;
    for (let y = 36; y < h; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const cx = w * 0.5;
    const cy = h * 0.52;

    // Connecting thread curves to central local hub
    agents.forEach((a, idx) => {
      const ax = w * a.xRatio;
      const ay = h * a.yRatio;
      const ctrlX = (ax + cx) * 0.5;
      const ctrlY = idx < 2 ? cy - 42 : cy + 42;

      ctx.strokeStyle = '#d5d5d5';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(ctrlX, ctrlY, cx, cy);
      ctx.stroke();
    });

    // Animated thread pulses
    pulses.forEach((p) => {
      if (!prefersReducedMotion) {
        p.t = (p.t + 0.0045) % 1;
      }
      const a = agents[p.agentIdx];
      const ax = w * a.xRatio;
      const ay = h * a.yRatio;
      const ctrlX = (ax + cx) * 0.5;
      const ctrlY = p.agentIdx < 2 ? cy - 42 : cy + 42;
      const u = p.dir > 0 ? p.t : 1 - p.t;
      const x = (1 - u) * (1 - u) * ax + 2 * (1 - u) * u * ctrlX + u * u * cx;
      const y = (1 - u) * (1 - u) * ay + 2 * (1 - u) * u * ctrlY + u * u * cy;

      ctx.fillStyle = p.blue ? '#0095f6' : '#000000';
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Central Local Hub Node
    const pulseR = prefersReducedMotion ? 41 : 41 + Math.sin(now * 0.003) * 3;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(cx, cy, 32, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 11px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LingerX', cx, cy - 2);
    ctx.font = '600 9.5px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('95.0% Wiki', cx, cy + 12);

    // Agent Pills (clean monochrome bordered)
    agents.forEach((a) => {
      const ax = w * a.xRatio;
      const ay = h * a.yRatio;
      const boxW = Math.min(104, w * 0.28);
      const boxH = 28;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#d9d9d9';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(ax - boxW * 0.5, ay - boxH * 0.5, boxW, boxH, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#000000';
      ctx.font = '600 11px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(a.label, ax, ay + 4);
    });

    ctx.textAlign = 'left';
  }

  mountCanvasLoop(canvas, ({ elapsedMs }) => render(elapsedMs));
}

/* -------------------------------------------------------------------------- */
/* 2. Search Filter & Interactive Post Actions                                */
/* -------------------------------------------------------------------------- */
function initFeedInteractions() {
  const searchInput = document.getElementById('thread-search-input') as HTMLInputElement | null;
  const searchStatus = document.getElementById('thread-search-status');
  const searchablePosts = Array.from(document.querySelectorAll<HTMLElement>('.post-row[data-keywords]'));

  searchInput?.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    let visible = 1; // hero always visible
    searchablePosts.forEach((post) => {
      const text = (post.dataset.keywords + ' ' + (post.textContent || '')).toLowerCase();
      const match = !q || text.includes(q);
      post.classList.toggle('is-search-hidden', !match);
      if (match) visible += 1;
    });
    if (searchStatus) {
      searchStatus.textContent = q ? `命中 ${visible} 条串` : '6 条核心串';
    }
  });

  // Like button toggle
  document.querySelectorAll<HTMLButtonElement>('[data-like-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const liked = btn.classList.toggle('is-liked');
      const base = Number(btn.dataset.count || 0);
      const countEl = btn.querySelector('.action-count');
      if (countEl) {
        countEl.textContent = (liked ? base + 1 : base).toLocaleString();
      }
    });
  });

  // Overflow quick jump
  document.querySelectorAll<HTMLButtonElement>('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.jump;
      if (target) {
        document.querySelector(target)?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  // Quiet Automation Contract toggle
  const quietBtn = document.getElementById('quiet-contract-btn');
  const wikiPre = document.getElementById('wiki-md-preview');
  quietBtn?.addEventListener('click', () => {
    const on = quietBtn.getAttribute('aria-pressed') === 'true';
    const next = !on;
    quietBtn.setAttribute('aria-pressed', String(next));
    quietBtn.classList.toggle('is-on', next);
    quietBtn.textContent = next ? '安静契约：无变化 0 Token' : '事件触发：检测到 1 条新提交';
    if (wikiPre) {
      wikiPre.textContent = next
        ? '# 2026-12-26 · Dreaming 夜间沉淀摘要\n- 同步对象：@ClaudeCode · @Codex · @Pi · @Antigravity\n- 规则更新：发版前强制触发 SHA-256 载荷哈希锁审批\n- 监听状态：lingerx watch --on mail,calendar,git (当前变更 0 → 消耗 0 Token)'
        : '# 2026-12-26 · 实时增量事件唤醒\n- 事件来源：git push origin main (commit 9b21e4a)\n- 自动动作：更新 Memory Wiki 变更索引并通知 @Codex 复核\n- 监听状态：单次增量唤醒完成，完毕后回归 0 Token 静默';
    }
  });

  // 24 GB Kernel Relief interactive button in right panel
  const relieveBtn = document.getElementById('panel-relieve-btn');
  const memVal = document.getElementById('panel-mem-val');
  const cacheVal = document.getElementById('panel-cache-val');
  let relieved = false;
  relieveBtn?.addEventListener('click', () => {
    relieved = !relieved;
    if (memVal) memVal.textContent = relieved ? '14.6 / 24 GB' : '16.8 / 24 GB';
    if (cacheVal) cacheVal.textContent = relieved ? '0.0 GB (已安全释放)' : '2.2 GB';
    if (relieveBtn) {
      relieveBtn.textContent = relieved ? '✓ 已释放 2.2 GB（活跃 Agent 0 中断）' : '一键安全减压防 OOM（不杀活跃 Agent）';
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 3. PolyStrata MoE + BasinKV Real-Time Routing Canvas                       */
/* -------------------------------------------------------------------------- */
interface PolySpec {
  id: string;
  model: string;
  sub: string;
  base: number;
  dflash: number;
  mem: string;
  hot: number;
  warm: number;
  cold: number;
  ctx: string;
}

const POLY_SPECS: Record<string, PolySpec> = {
  rtx8: {
    id: 'rtx8',
    model: 'Qwen4-35B-A3B · 8 GB VRAM',
    sub: 'BasinKV 稀疏卸载 · 实测 82–94 tok/s @ 128K',
    base: 88.4,
    dflash: 132.0,
    mem: 'VRAM 7.4/8 GB · RAM 32 GB · 停顿 0.0 ms',
    hot: 0.56,
    warm: 0.32,
    cold: 0.12,
    ctx: '128K',
  },
  rtx12: {
    id: 'rtx12',
    model: 'Qwen3.8-Flash-Next (125B Claude 级)',
    sub: 'RTX 3060 12 GB + 64 GB RAM 协同实测 45.5 tok/s',
    base: 45.5,
    dflash: 74.2,
    mem: 'VRAM 11.4/12 GB · RAM 64 GB + NVMe · 停顿 0.0 ms',
    hot: 0.42,
    warm: 0.38,
    cold: 0.2,
    ctx: '128K',
  },
  rtx24: {
    id: 'rtx24',
    model: 'Qwen4-35B-A3B · RTX 4090 D 24 GB',
    sub: '256K 常规 131–191 tok/s · DFlash2 投机峰值 399 tok/s',
    base: 176.5,
    dflash: 399.0,
    mem: 'VRAM 22.8/24 GB · RAM 64 GB · BasinKV -79%',
    hot: 0.72,
    warm: 0.22,
    cold: 0.06,
    ctx: '256K',
  },
  m5: {
    id: 'm5',
    model: 'Qwen4-35B-A3B · Apple M5 Ultra',
    sub: '高带宽统一内存 · 256K 稳定 105 tok/s',
    base: 105.0,
    dflash: 158.0,
    mem: 'Unified Memory · BasinKV 256K · 停顿 0.0 ms',
    hot: 0.68,
    warm: 0.28,
    cold: 0.04,
    ctx: '256K',
  },
};

function initThreadsPolyStrata() {
  const canvas = document.getElementById('t-poly-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') || null;
  const modelEl = document.getElementById('t-poly-model');
  const subEl = document.getElementById('t-poly-sub');
  const speedEl = document.getElementById('t-poly-speed');
  const memEl = document.getElementById('t-poly-mem');
  const dflashBtn = document.getElementById('t-dflash-btn');
  const dflashLabel = document.getElementById('t-dflash-label');
  const tierBtns = document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]');

  let active = 'rtx8';
  let dflashOn = false;
  const numObj = { v: 88.4 };

  function updateTier(id: string) {
    const spec = POLY_SPECS[id] || POLY_SPECS.rtx8;
    active = spec.id;
    tierBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.polyTier === active));
    if (modelEl) modelEl.textContent = spec.model;
    if (subEl) subEl.textContent = spec.sub;
    if (memEl) memEl.textContent = spec.mem;

    const target = dflashOn ? spec.dflash : spec.base;
    if (prefersReducedMotion) {
      numObj.v = target;
      if (speedEl) speedEl.textContent = target.toFixed(1);
    } else {
      gsap.to(numObj, {
        v: target,
        duration: 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          if (speedEl) speedEl.textContent = numObj.v.toFixed(1);
        },
      });
    }
  }

  tierBtns.forEach((b) => {
    b.addEventListener('click', () => {
      const k = b.dataset.polyTier || 'rtx8';
      if (k === 'rtx24') {
        dflashOn = true;
        dflashBtn?.setAttribute('aria-pressed', 'true');
        if (dflashLabel) dflashLabel.textContent = '已开启 (399)';
      }
      updateTier(k);
    });
  });

  dflashBtn?.addEventListener('click', () => {
    dflashOn = !dflashOn;
    dflashBtn.setAttribute('aria-pressed', String(dflashOn));
    if (dflashLabel) dflashLabel.textContent = dflashOn ? '已开启' : '关闭';
    updateTier(active);
  });

  updateTier('rtx8');

  if (!canvas || !ctx) return;

  const dots = Array.from({ length: 24 }, (_, i) => ({
    lane: i % 3,
    t: (i / 24) % 1,
    speed: 0.0032 + (i % 3) * 0.001,
  }));

  function render(now: number) {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 532;
    const h = canvas.clientHeight || 206;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#fafafa';
    ctx.fillRect(0, 0, w, h);

    const spec = POLY_SPECS[active];
    const lanes = [
      { y: 44, name: '热专家 · GPU VRAM', ratio: spec.hot, fill: '#000000' },
      { y: 98, name: '温专家 · 系统 RAM', ratio: spec.warm, fill: '#424242' },
      { y: 152, name: '冷专家 · NVMe 预取', ratio: spec.cold, fill: '#0095f6' },
    ];

    const startX = 20;
    const endX = w - 20;
    const barW = Math.min(200, w * 0.42);
    const barX = (w - barW) * 0.5;

    lanes.forEach((lane) => {
      ctx.strokeStyle = '#d9d9d9';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(startX, 98);
      ctx.quadraticCurveTo(barX - 24, lane.y, barX, lane.y);
      ctx.moveTo(barX + barW, lane.y);
      ctx.quadraticCurveTo(endX - 24, lane.y, endX, 98);
      ctx.stroke();
    });

    // Draw moving dots BEHIND the lane pills so text stays crisp
    const mult = dflashOn ? 1.85 : 1;
    dots.forEach((d) => {
      if (!prefersReducedMotion) d.t = (d.t + d.speed * mult) % 1;
      const lane = lanes[d.lane];
      const t = d.t;
      const x = startX + (endX - startX) * t;
      const arch = Math.sin(t * Math.PI);
      const y = 98 + (lane.y - 98) * arch;
      ctx.fillStyle = lane.fill;
      ctx.beginPath();
      ctx.arc(x, y, 2.8, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw monochrome lane pills on top of curves & particles
    lanes.forEach((lane) => {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#d5d5d5';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(barX, lane.y - 16, barW, 32, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = lane.fill;
      ctx.globalAlpha = 0.12;
      ctx.beginPath();
      ctx.roundRect(barX + 2, lane.y - 14, Math.max(12, (barW - 4) * lane.ratio), 28, 6);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = '#000000';
      ctx.font = '600 11px system-ui, -apple-system, sans-serif';
      ctx.fillText(`${lane.name} · ${Math.round(lane.ratio * 100)}%`, barX + 10, lane.y + 4);
    });

    // Sparse BasinKV bottom baseline curve
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let x = 20; x <= w - 20; x += 10) {
      const p = prefersReducedMotion ? 0 : now * 0.0025;
      const y = h - 14 - Math.sin(x * 0.03 + p) * (dflashOn ? 6 : 3.5);
      if (x === 20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  mountCanvasLoop(canvas, ({ elapsedMs }) => render(elapsedMs));
}

/* -------------------------------------------------------------------------- */
/* 4. Privacy Airlock Sandbox                                                 */
/* -------------------------------------------------------------------------- */
const T_AIRLOCK_SCENES = [
  {
    raw: 'Bearer <span class="t-secret">sk-live-lx98F4a7c2e190B3</span>\n查询账单并修复超时 Webhook',
    masked: 'Bearer <span class="t-mask">{{AIRLOCK_KEY_01}}</span>\n查询账单并修复超时 Webhook',
    restored: 'SSE 原位还原 (1.1 ms) → <span class="t-ok">sk-live-lx98F4a7c2e190B3</span> 已仅写入本机终端',
    egress: '412 B',
  },
  {
    raw: 'ssh root@<span class="t-secret">10.24.8.19</span> "tail -n 50 /var/log/pg.log"\n分析主库慢查询',
    masked: 'ssh root@<span class="t-mask">{{AIRLOCK_IPV4_02}}</span> "tail -n 50 /var/log/pg.log"\n分析主库慢查询',
    restored: 'SSE 原位还原 (0.8 ms) → 针对 <span class="t-ok">10.24.8.19</span> 生成只读索引诊断',
    egress: '296 B',
  },
  {
    raw: '汇总 <span class="t-secret">Project-Kestrel-X</span> 芯片良率并发送周报草稿',
    masked: '汇总 <span class="t-mask">{{AIRLOCK_CODENAME_03}}</span> 芯片良率并发送周报草稿',
    restored: 'SSE 原位还原 (1.0 ms) → <span class="t-ok">Project-Kestrel-X</span> 已沉淀至本地 Memory Wiki',
    egress: '348 B',
  },
];

function initThreadsAirlock() {
  const frame = document.getElementById('t-airlock-frame');
  const rawEl = document.getElementById('t-airlock-raw');
  const maskedEl = document.getElementById('t-airlock-masked');
  const restoredEl = document.getElementById('t-airlock-restored');
  const wire1 = document.getElementById('t-airlock-wire');
  const wire2 = document.getElementById('t-airlock-wire-2');
  const cloudTitle = document.getElementById('t-airlock-cloud-title');
  const egressMeta = document.getElementById('t-airlock-egress');
  const procProxy = document.getElementById('t-proc-proxy');
  const lockBtn = document.getElementById('t-airgap-toggle');
  const sceneBtns = document.querySelectorAll<HTMLButtonElement>('[data-t-scene]');

  let idx = 0;
  let locked = false;

  function render() {
    const s = T_AIRLOCK_SCENES[idx];
    sceneBtns.forEach((b, i) => b.classList.toggle('is-active', i === idx));
    if (rawEl) rawEl.innerHTML = s.raw;

    if (locked) {
      frame?.classList.add('is-airgapped');
      wire1?.classList.add('is-blocked');
      wire2?.classList.add('is-blocked');
      if (wire1) wire1.textContent = '⛔ Air-Gap 硬锁已切断公网出站 (0 B)';
      if (wire2) wire2.textContent = '↓ 本机 PolyStrata 125B 纯本地直出';
      if (cloudTitle) cloudTitle.textContent = '2. 公网通道已断开（0 B 外发）';
      if (maskedEl) maskedEl.textContent = 'BLOCKED · 所有公网 TCP/TLS 出站归零 0 B，四进程全本地闭环。';
      if (restoredEl) restoredEl.innerHTML = '本机离线执行完成（0 B 外发）→ ' + s.restored.replace(/SSE 原位还原[^→]+→ /, '');
      if (egressMeta) egressMeta.textContent = 'Air-Gap 0 B';
      if (procProxy) procProxy.textContent = '0 B';
      if (lockBtn) {
        lockBtn.setAttribute('aria-pressed', 'true');
        lockBtn.textContent = 'Air-Gap 0 B 硬锁：开';
      }
    } else {
      frame?.classList.remove('is-airgapped');
      wire1?.classList.remove('is-blocked');
      wire2?.classList.remove('is-blocked');
      if (wire1) wire1.textContent = '↓ RAM 实时替换为占位符';
      if (wire2) wire2.textContent = '↓ SSE 流式毫秒级原位还原';
      if (cloudTitle) cloudTitle.textContent = '2. 云端模型所见（零敏感词）';
      if (maskedEl) maskedEl.innerHTML = s.masked;
      if (restoredEl) restoredEl.innerHTML = s.restored;
      if (egressMeta) egressMeta.textContent = `公网出站 ${s.egress}`;
      if (procProxy) procProxy.textContent = s.egress;
      if (lockBtn) {
        lockBtn.setAttribute('aria-pressed', 'false');
        lockBtn.textContent = 'Air-Gap 0 B 硬锁：关';
      }
    }
  }

  sceneBtns.forEach((b) => {
    b.addEventListener('click', () => {
      idx = Number(b.dataset.tScene || 0);
      render();
    });
  });

  lockBtn?.addEventListener('click', () => {
    locked = !locked;
    render();
  });

  render();
}

/* -------------------------------------------------------------------------- */
/* 5. Benchmarks                                                              */
/* -------------------------------------------------------------------------- */
const T_HW = [
  { v: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: '31.5', match: '≈ Gemini 2.5 Pro' },
  { v: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: '53.4', match: '≈ Claude Sonnet 4.6' },
  { v: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: '54.2', match: '≈ Claude Sonnet 4.6' },
  { v: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: '53.9', match: '≈ Claude Sonnet 4.6' },
  { v: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: '53.9', match: '≈ Claude Sonnet 4.6' },
  { v: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: '58.8', match: '≈ Claude Opus 4.6' },
];

const T_LOCOMO = [
  { label: 'LingerX Memory Wiki', val: 95.0, text: '95.0%', lead: true },
  { label: 'Zep', val: 94.7, text: '94.7%' },
  { label: 'Mem0', val: 92.5, text: '92.5%' },
  { label: 'Hindsight', val: 92.0, text: '92.0%' },
  { label: 'GPT-4o-mini', val: 72.9, text: '72.9%' },
  { label: 'OpenAI Memory', val: 52.9, text: '52.9%' },
];

const T_LINGER = [
  { label: 'Inkling 2 Mini (RTX 5060 8 GB)', val: 55.6, text: '55.6% (20/36)', lead: true },
  { label: 'GPT-5.6-Sol', val: 41.7, text: '41.7%' },
  { label: 'GPT-5.6-Luna', val: 22.2, text: '22.2%' },
];

function initThreadsBenchmarks() {
  const listEl = document.getElementById('t-hw-list');
  const btns = document.querySelectorAll<HTMLButtonElement>('[data-t-hw]');

  function renderHw(filter: string) {
    if (!listEl) return;
    const rows = T_HW.filter((r) => filter === 'all' || r.v === filter);
    listEl.innerHTML = rows
      .map((r) => {
        const w = Math.min(100, Math.round((r.speed / 128.5) * 100));
        return `
          <div class="hw-row">
            <div class="hw-row__top">
              <span class="hw-row__name">${r.name}</span>
              <span class="hw-row__speed">${r.speed} tok/s</span>
            </div>
            <div class="hw-bar-track"><div class="hw-bar-fill" style="width:${w}%"></div></div>
            <div class="hw-row__sub">
              <span>${r.model}</span>
              <span>SimplexAI ${r.score} · ${r.match}</span>
            </div>
          </div>
        `;
      })
      .join('');
  }

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      const f = b.dataset.tHw || 'all';
      btns.forEach((x) => x.classList.toggle('is-active', x === b));
      renderHw(f);
    });
  });

  renderHw('all');

  const locEl = document.getElementById('t-locomo-bars');
  if (locEl) {
    locEl.innerHTML = T_LOCOMO.map(
      (d) => `
      <div class="mini-bar-item ${d.lead ? 'is-lead' : ''}">
        <div class="mini-bar-item__meta"><span>${d.label}</span><span>${d.text}</span></div>
        <div class="mini-bar-track"><div class="mini-bar-fill" style="width:${d.val}%"></div></div>
      </div>
    `
    ).join('');
  }

  const linEl = document.getElementById('t-linger-bars');
  if (linEl) {
    linEl.innerHTML = T_LINGER.map(
      (d) => `
      <div class="mini-bar-item ${d.lead ? 'is-lead' : ''}">
        <div class="mini-bar-item__meta"><span>${d.label}</span><span>${d.text}</span></div>
        <div class="mini-bar-track"><div class="mini-bar-fill" style="width:${Math.min(100, d.val * 1.45)}%"></div></div>
      </div>
    `
    ).join('');
  }
}

/* -------------------------------------------------------------------------- */
/* 6. Install + Ed25519 Dry-Run + SHA-256 Approval + Optional Dialog          */
/* -------------------------------------------------------------------------- */
const T_OS: Record<string, { cmd: string; note: string; hint: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'Apple Silicon 原生 .dmg 与 CLI 一体安装，免 sudo，强制 SHA-256 校验，升级保留 ~/.lingerx。',
    hint: 'macOS · curl | sh',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: 'Windows x64 (setup.exe / portable.zip)，内置 PowerShell & Git Bash，无需 WSL，免 UAC。',
    hint: 'Windows x64 · irm | iex',
  },
  linux: {
    cmd: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'Linux x64 (.tar.gz / Docker Compose)，支持 LINGERX_DRY_RUN=1 零副作用预检。',
    hint: 'Linux x64 · DRY_RUN',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top  # Android .apk + iOS TestFlight',
    note: 'Android .apk 与 iOS TestFlight，直连你自己的电脑查看 Live Center 与审批队列。',
    hint: 'Android & iOS',
  },
};

const T_DRYRUN_LINES = [
  '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  '[edge   ] Cloudflare Worker Fail-Closed Ed25519 验签中...',
  '[ed25519] 固定公钥指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
  '[verify ] v0.13.0 manifest 签名与 SHA-256 校验通过 (OK)',
  '[dry-run] 零文件改动，移除 LINGERX_DRY_RUN=1 即可正式安装。',
];

function initThreadsInstallAndDialog() {
  const cmdEl = document.getElementById('t-install-cmd');
  const noteEl = document.getElementById('t-install-note');
  const copyBtn = document.getElementById('t-copy-cmd');
  const panelCopyBtn = document.getElementById('panel-copy-install');
  const panelHint = document.getElementById('panel-copy-hint');
  const heroShareBtn = document.getElementById('share-hero-cmd');
  const osBtns = document.querySelectorAll<HTMLButtonElement>('[data-t-os]');
  const dryOut = document.getElementById('t-dryrun-out');
  const playDryBtn = document.getElementById('t-play-dryrun');

  let activeOs = 'macos';
  let timer: number | null = null;

  function setOs(os: string) {
    activeOs = T_OS[os] ? os : 'macos';
    osBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.tOs === activeOs));
    if (cmdEl) cmdEl.textContent = T_OS[activeOs].cmd;
    if (noteEl) noteEl.textContent = T_OS[activeOs].note;
    if (panelHint) panelHint.textContent = T_OS[activeOs].hint;
  }

  osBtns.forEach((b) => b.addEventListener('click', () => setOs(b.dataset.tOs || 'macos')));

  function copyCurrent(feedbackEl: HTMLElement | null, doneText: string) {
    navigator.clipboard?.writeText(T_OS[activeOs].cmd).catch(() => {});
    if (feedbackEl) {
      const prev = feedbackEl.textContent;
      feedbackEl.textContent = doneText;
      setTimeout(() => {
        feedbackEl.textContent = prev;
      }, 1500);
    }
  }

  copyBtn?.addEventListener('click', () => copyCurrent(copyBtn, '已复制'));
  panelCopyBtn?.addEventListener('click', () => copyCurrent(panelHint, '✓ 已复制当前平台安装命令'));
  heroShareBtn?.addEventListener('click', () => {
    const label = heroShareBtn.querySelector<HTMLElement>('.action-count');
    copyCurrent(label, '已复制');
  });

  function playDry(animate: boolean) {
    if (!dryOut) return;
    if (timer) window.clearInterval(timer);
    if (!animate || prefersReducedMotion) {
      dryOut.textContent = T_DRYRUN_LINES.join('\n');
      return;
    }
    dryOut.textContent = '';
    let i = 0;
    timer = window.setInterval(() => {
      dryOut.textContent += (i > 0 ? '\n' : '') + T_DRYRUN_LINES[i];
      i += 1;
      if (i >= T_DRYRUN_LINES.length && timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }, 240);
  }

  playDryBtn?.addEventListener('click', () => playDry(true));
  setOs('macos');
  playDry(false);

  // SHA-256 Approval Choice Tiles
  const approveTile = document.getElementById('t-btn-approve');
  const tamperTile = document.getElementById('t-btn-tamper');
  const badge = document.getElementById('t-approval-badge');
  const payloadEl = document.getElementById('t-payload-text');
  const hashEl = document.getElementById('t-actual-hash');
  const msgEl = document.getElementById('t-approval-msg');

  const CLEAN_P = '{"action":"send_release_mail","version":"v0.13.0","dryRun":false}';
  const BAD_P = '{"action":"send_release_mail","version":"v0.13.0","dryRun":true }';
  const CLEAN_H = '8c4f19a7e2b0d3156a9e74b1c80f32e4d91a56b7c2e0f8134a6b90c5d1e2f3a8';
  const BAD_H = 'f19d04c2a77381b9e4c02116a9f3e7b80192d5c4e6f7a8b90c1d2e3f4a5b6c7d';

  approveTile?.addEventListener('click', () => {
    approveTile.classList.add('is-focused');
    tamperTile?.classList.remove('is-focused');
    if (payloadEl) payloadEl.textContent = CLEAN_P;
    if (hashEl) {
      hashEl.textContent = CLEAN_H;
      hashEl.classList.remove('is-mismatch');
    }
    if (badge) {
      badge.textContent = '✓ 已签名放行';
      badge.classList.remove('is-tripped');
    }
    if (msgEl) {
      msgEl.classList.remove('is-tripped');
      msgEl.textContent = '✓ SHA-256 哈希锁核验完全一致，已按你的授权单次放行外发。';
    }
  });

  tamperTile?.addEventListener('click', () => {
    tamperTile.classList.add('is-focused');
    approveTile?.classList.remove('is-focused');
    if (payloadEl) payloadEl.textContent = BAD_P;
    if (hashEl) {
      hashEl.textContent = BAD_H;
      hashEl.classList.add('is-mismatch');
    }
    if (badge) {
      badge.textContent = '⛔ 1-bit 篡改熔断';
      badge.classList.add('is-tripped');
    }
    if (msgEl) {
      msgEl.classList.add('is-tripped');
      msgEl.textContent = '⛔ 检测到 1 字节载荷篡改，SHA-256 摘要失配，内核已即时熔断外发动作！点击左侧卡片可恢复干净载荷。';
    }
  });

  // Optional About / Fingerprint Dialog (Closed on load)
  const scrim = document.getElementById('about-dialog-scrim');
  const openMore = document.getElementById('open-release-dialog');
  const openPanel = document.getElementById('panel-open-about');
  const closeBtn = document.getElementById('dialog-close-btn');
  const copyFpBtn = document.getElementById('dialog-copy-fp');
  const copyFpLabel = document.getElementById('dialog-copy-label');

  const openDialog = () => scrim?.removeAttribute('hidden');
  const closeDialog = () => scrim?.setAttribute('hidden', '');

  openMore?.addEventListener('click', openDialog);
  openPanel?.addEventListener('click', openDialog);
  closeBtn?.addEventListener('click', closeDialog);
  scrim?.addEventListener('click', (e) => {
    if (e.target === scrim) closeDialog();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDialog();
  });
  copyFpBtn?.addEventListener('click', () => {
    navigator.clipboard
      ?.writeText('a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c')
      .catch(() => {});
    if (copyFpLabel) copyFpLabel.textContent = '✓ 已复制 Ed25519 公钥指纹';
    setTimeout(() => {
      if (copyFpLabel) copyFpLabel.textContent = '复制固定公钥指纹并关闭';
      closeDialog();
    }, 800);
  });
}

/* -------------------------------------------------------------------------- */
/* 7. ScrollTrigger Active Rail Sync & Subtle Feed Motion                     */
/* -------------------------------------------------------------------------- */
function initScrollSync() {
  const titleEl = document.getElementById('active-page-title');
  const sections: Array<{ id: string; title: string }> = [
    { id: 'hero', title: 'LingerX v0.13.0 实时动态' },
    { id: 'polystrata', title: 'PolyStrata MoE + BasinKV' },
    { id: 'memory', title: 'Memory Wiki · 95.0% LoCoMo' },
    { id: 'airlock', title: 'Privacy Airlock 隐私气闸' },
    { id: 'benchmarks', title: '6 档消费级硬件实测' },
    { id: 'install', title: '安装、验签与 SHA-256 审批' },
  ];

  const navTargets = document.querySelectorAll<HTMLElement>('[data-nav-target]');

  sections.forEach((sec) => {
    const el = document.getElementById(sec.id);
    if (!el) return;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 40%',
      end: 'bottom 40%',
      onEnter: () => activate(sec),
      onEnterBack: () => activate(sec),
    });
  });

  function activate(sec: { id: string; title: string }) {
    if (titleEl) titleEl.textContent = sec.title;
    navTargets.forEach((n) => n.classList.toggle('is-active', n.dataset.navTarget === sec.id));
  }

  if (!prefersReducedMotion) {
    gsap.utils.toArray<HTMLElement>('.post-row:not(.post-row--first)').forEach((row) => {
      gsap.from(row, {
        y: 16,
        duration: 0.45,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: row,
          start: 'top 92%',
          once: true,
        },
      });
    });
  }
}

initThreadsHeroCanvas();
initFeedInteractions();
initThreadsPolyStrata();
initThreadsAirlock();
initThreadsBenchmarks();
initThreadsInstallAndDialog();
initScrollSync();

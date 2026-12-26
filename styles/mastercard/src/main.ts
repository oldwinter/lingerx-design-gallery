import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   1. Floating Pill Mobile Navigation
   -------------------------------------------------------------------------- */
const menuBtn = document.getElementById('mc-menu-toggle') as HTMLButtonElement | null;
const mobileOverlay = document.getElementById('mc-mobile-overlay') as HTMLElement | null;

if (menuBtn && mobileOverlay) {
  menuBtn.addEventListener('click', () => {
    const open = !mobileOverlay.hidden;
    mobileOverlay.hidden = open;
    menuBtn.setAttribute('aria-expanded', String(!open));
  });
  mobileOverlay.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileOverlay.hidden = true;
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* --------------------------------------------------------------------------
   2. Hero 40px Stadium Orbital Constellation Canvas (60fps)
   -------------------------------------------------------------------------- */
function initHeroOrbitCanvas(): void {
  const canvas = document.getElementById('mc-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0;
  let h = 0;
  let activeMode: '125b' | 'dflash' | 'airgap' = '125b';

  const resize = () => {
    w = canvas.clientWidth || 1200;
    h = canvas.clientHeight || 460;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const kickerEl = document.getElementById('hero-orbit-kicker');
  const metricEl = document.getElementById('hero-orbit-metric');
  const descEl = document.getElementById('hero-orbit-desc');
  const stageButtons = document.querySelectorAll<HTMLButtonElement>('[data-orbit-mode]');

  const modeCopy = {
    '125b': {
      kicker: 'ORBITAL TELEMETRY · 12 GB + 64 GB RAM',
      metric: '45.5 tok/s',
      desc: 'RTX 3060 12 GB + 64 GB RAM 协同路由 Qwen3.8-Flash-Next 125B，热温冷三层零阻塞。',
    },
    dflash: {
      kicker: 'SPECULATIVE BOOST · RTX 4090 D 24 GB',
      metric: '399 tok/s',
      desc: 'BasinKV 256K 稀疏卸载叠加 DFlash2 投机解码，本机峰值飙升至 399 tok/s。',
    },
    airgap: {
      kicker: 'COMPLIANCE SEAL · 4 PROCESSES LOCKED',
      metric: '0 B 出站',
      desc: 'Air-Gap 四进程纯本地硬锁生效，所有公网连接切断，仅保留 127.0.0.1 本机闭环。',
    },
  };

  stageButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = (btn.dataset.orbitMode as '125b' | 'dflash' | 'airgap') || '125b';
      activeMode = m;
      stageButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      const c = modeCopy[m];
      if (kickerEl) kickerEl.textContent = c.kicker;
      if (metricEl) metricEl.textContent = c.metric;
      if (descEl) descEl.textContent = c.desc;
    });
  });

  let angle = 0;

  const draw = () => {
    const speed = activeMode === 'dflash' ? 0.022 : activeMode === 'airgap' ? 0.004 : 0.01;
    if (!prefersReduced) angle += speed;

    ctx.clearRect(0, 0, w, h);

    // Subtle warm ink gradient canvas
    const bg = ctx.createRadialGradient(w * 0.65, h * 0.42, 20, w * 0.65, h * 0.42, w * 0.65);
    bg.addColorStop(0, activeMode === 'airgap' ? '#2c1710' : '#2c221b');
    bg.addColorStop(1, '#141413');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.66;
    const cy = h * 0.48;
    const rings = [
      { rx: 105, ry: 54, tilt: -0.22, color: '#F37338', nodes: 2 },
      { rx: 195, ry: 96, tilt: -0.18, color: 'rgba(243, 240, 238, 0.35)', nodes: 3 },
      { rx: 295, ry: 142, tilt: -0.14, color: 'rgba(243, 115, 56, 0.48)', nodes: 4 },
    ];

    // Core sun circle
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fillStyle = activeMode === 'airgap' ? '#CF4500' : '#F37338';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx + 16, cy, 22, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(247, 158, 27, 0.55)';
    ctx.fill();

    rings.forEach((r, idx) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(r.tilt);

      ctx.strokeStyle = activeMode === 'airgap' && idx === 2 ? 'rgba(207, 69, 0, 0.55)' : r.color;
      ctx.lineWidth = idx === 0 ? 1.8 : 1.2;
      if (activeMode === 'airgap' && idx === 2) {
        ctx.setLineDash([6, 6]);
      }
      ctx.beginPath();
      ctx.ellipse(0, 0, r.rx, r.ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let n = 0; n < r.nodes; n++) {
        const theta = angle * (idx % 2 === 0 ? 1 : -0.75) + (n * Math.PI * 2) / r.nodes;
        const px = Math.cos(theta) * r.rx;
        const py = Math.sin(theta) * r.ry;

        ctx.beginPath();
        ctx.arc(px, py, idx === 0 ? 6 : 4.5, 0, Math.PI * 2);
        ctx.fillStyle = idx === 1 ? '#F3F0EE' : '#F37338';
        ctx.fill();

        // Satellite white ring
        ctx.beginPath();
        ctx.arc(px, py, idx === 0 ? 10 : 8, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.restore();
    });

    if (!prefersReduced) requestAnimationFrame(draw);
  };

  draw();
}

/* --------------------------------------------------------------------------
   3. MODULE 1: PolyStrata MoE + BasinKV Concentric Orbit Visualizer
   -------------------------------------------------------------------------- */
interface McPolyTier {
  speed: number;
  range?: string;
  boostSpeed?: number;
  modelBadge: string;
  ctxBadge: string;
  kvMetric: string;
  summary: string;
  hot: number;
  warm: number;
  cold: number;
  vramLabel: string;
  ramLabel: string;
  nvmeLabel: string;
  canBoost: boolean;
}

const MC_POLY_DATA: Record<string, McPolyTier> = {
  '8gb': {
    speed: 88,
    range: '82–94',
    modelBadge: 'Qwen4-35B-A3B · 8 GB 消费级显存',
    ctxBadge: 'BasinKV 128K',
    kvMetric: '128K 稀疏卸载',
    summary: '8 GB 消费级显存结合 BasinKV 稀疏卸载，Qwen4-35B-A3B 在 128K 长上下文下依然飙至 82–94 tok/s。',
    hot: 74,
    warm: 22,
    cold: 4,
    vramLabel: '7.4 / 8 GB (74%)',
    ramLabel: '18.2 / 32 GB (22%)',
    nvmeLabel: '零阻塞预取 (4%)',
    canBoost: false,
  },
  '12gb': {
    speed: 45.5,
    modelBadge: 'Qwen3.8-Flash-Next (125B) · RTX 3060 12 GB + 64 GB RAM',
    ctxBadge: 'BasinKV 128K',
    kvMetric: '128K 显存压缩 −78%',
    summary: '消费级 RTX 3060 12 GB 显卡协同 64 GB 系统内存，无云端 Token 费跑出 125B Claude 级本地体验。',
    hot: 62,
    warm: 31,
    cold: 7,
    vramLabel: '11.2 / 12 GB (62%)',
    ramLabel: '44.6 / 64 GB (31%)',
    nvmeLabel: '按需预取 (7%)',
    canBoost: false,
  },
  '24gb': {
    speed: 191,
    range: '131–191',
    boostSpeed: 399,
    modelBadge: 'RTX 4090 D 24 GB · BasinKV 256K',
    ctxBadge: 'BasinKV 256K',
    kvMetric: '256K + DFlash2',
    summary: 'RTX 4090 D 24 GB 在 256K 超长上下文飙至 131–191 tok/s，开启 DFlash2 投机解码峰值直冲 399 tok/s。',
    hot: 86,
    warm: 12,
    cold: 2,
    vramLabel: '22.4 / 24 GB (86%)',
    ramLabel: '28.0 / 64 GB (12%)',
    nvmeLabel: '超低频冷备 (2%)',
    canBoost: true,
  },
  m5: {
    speed: 105,
    modelBadge: 'Apple M5 Ultra · Unified Memory 256K',
    ctxBadge: 'Unified 256K',
    kvMetric: '256K 统一内存零拷贝',
    summary: 'Apple M5 Ultra 高带宽统一内存直连 PolyStrata 路由核心，256K 长上下文全程稳跑 105 tok/s。',
    hot: 91,
    warm: 8,
    cold: 1,
    vramLabel: 'Unified GPU (91%)',
    ramLabel: 'Unified Pool (8%)',
    nvmeLabel: 'SSD 归档层 (1%)',
    canBoost: false,
  },
};

function initMcPolyStrata(): void {
  const tabs = document.querySelectorAll<HTMLButtonElement>('[data-mc-poly]');
  const boostBtn = document.getElementById('mc-dflash-btn') as HTMLButtonElement | null;
  const speedEl = document.getElementById('mc-poly-speed');
  const summaryEl = document.getElementById('mc-poly-summary');
  const modelBadgeEl = document.getElementById('mc-poly-model-badge');
  const ctxBadgeEl = document.getElementById('mc-poly-ctx-badge');
  const kvMetricEl = document.getElementById('mc-kv-metric');
  const vramVal = document.getElementById('mc-vram-val');
  const ramVal = document.getElementById('mc-ram-val');
  const nvmeVal = document.getElementById('mc-nvme-val');
  const vramFill = document.getElementById('mc-vram-fill');
  const ramFill = document.getElementById('mc-ram-fill');
  const nvmeFill = document.getElementById('mc-nvme-fill');
  const canvas = document.getElementById('mc-poly-canvas') as HTMLCanvasElement | null;

  let active = MC_POLY_DATA['12gb'];
  let boosted = false;
  let currentNum = active.speed;

  const sync = () => {
    const isBoost = active.canBoost && boosted && active.boostSpeed;
    const target = isBoost ? (active.boostSpeed as number) : active.speed;

    if (modelBadgeEl) {
      modelBadgeEl.textContent = isBoost
        ? 'RTX 4090 D 24 GB · DFlash2 投机解码峰值激活'
        : active.modelBadge;
    }
    if (ctxBadgeEl) ctxBadgeEl.textContent = isBoost ? 'DFlash2 · 399 tok/s' : active.ctxBadge;
    if (kvMetricEl) kvMetricEl.textContent = active.kvMetric;
    if (summaryEl) summaryEl.textContent = active.summary;
    if (vramVal) vramVal.textContent = active.vramLabel;
    if (ramVal) ramVal.textContent = active.ramLabel;
    if (nvmeVal) nvmeVal.textContent = active.nvmeLabel;
    if (vramFill) vramFill.style.width = `${active.hot}%`;
    if (ramFill) ramFill.style.width = `${active.warm}%`;
    if (nvmeFill) nvmeFill.style.width = `${Math.max(active.cold, 4)}%`;

    if (boostBtn) {
      boostBtn.disabled = !active.canBoost;
      if (!active.canBoost) boosted = false;
      boostBtn.classList.toggle('is-boost', Boolean(isBoost));
      boostBtn.setAttribute('aria-pressed', String(Boolean(isBoost)));
    }

    if (speedEl) {
      if (prefersReduced) {
        speedEl.textContent = isBoost ? String(target) : active.range || String(target);
      } else {
        const obj = { v: currentNum };
        gsap.to(obj, {
          v: target,
          duration: 0.45,
          ease: 'power2.out',
          onUpdate: () => {
            currentNum = obj.v;
            speedEl.textContent = target % 1 === 0 ? Math.round(obj.v).toString() : obj.v.toFixed(1);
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
      const key = tab.dataset.mcPoly || '12gb';
      if (!MC_POLY_DATA[key]) return;
      active = MC_POLY_DATA[key];
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
      });
      sync();
    });
  });

  boostBtn?.addEventListener('click', () => {
    if (!active.canBoost) return;
    boosted = !boosted;
    sync();
  });

  sync();

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let cw = 0;
  let ch = 0;

  const resize = () => {
    cw = canvas.clientWidth || 640;
    ch = canvas.clientHeight || 310;
    canvas.width = Math.floor(cw * dpr);
    canvas.height = Math.floor(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let phase = 0;

  const renderOrbit = () => {
    const isBoost = active.canBoost && boosted;
    if (!prefersReduced) phase += isBoost ? 0.036 : 0.014;

    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = '#141413';
    ctx.fillRect(0, 0, cw, ch);

    const cx = cw * 0.34;
    const cy = ch * 0.5;
    const orbitData = [
      { r: 44, pct: active.hot, color: '#F37338', label: `HOT VRAM ${active.hot}%` },
      { r: 80, pct: active.warm, color: '#F3F0EE', label: `WARM RAM ${active.warm}%` },
      { r: 114, pct: active.cold, color: '#8A847D', label: `COLD NVMe ${active.cold}%` },
    ];

    // Core router circle
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#F37338';
    ctx.fill();
    ctx.fillStyle = '#141413';
    ctx.font = '700 10px "Sofia Sans", Arial, sans-serif';
    ctx.fillText('MoE', cx - 10, cy + 3.5);

    orbitData.forEach((o, i) => {
      // Base circle
      ctx.beginPath();
      ctx.arc(cx, cy, o.r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(243, 240, 238, 0.14)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Active arc representing allocation share
      const arcSpan = Math.max(0.35, (o.pct / 100) * Math.PI * 1.9);
      ctx.beginPath();
      ctx.arc(cx, cy, o.r, phase * (i === 0 ? 1 : -0.65), phase * (i === 0 ? 1 : -0.65) + arcSpan);
      ctx.strokeStyle = o.color;
      ctx.lineWidth = i === 0 ? 4 : 3;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Orbiting satellite dot
      const endAngle = phase * (i === 0 ? 1 : -0.65) + arcSpan;
      const sx = cx + Math.cos(endAngle) * o.r;
      const sy = cy + Math.sin(endAngle) * o.r;
      ctx.beginPath();
      ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      // Callout label on right side
      const lx = cw * 0.62;
      const ly = ch * (0.28 + i * 0.22);
      ctx.fillStyle = o.color;
      ctx.beginPath();
      ctx.arc(lx, ly - 4, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#F3F0EE';
      ctx.font = '500 13px "Sofia Sans", Arial, sans-serif';
      ctx.fillText(o.label, lx + 12, ly);
    });

    // BasinKV sparse arc indicator at bottom right
    const bx = cw * 0.62;
    const by = ch * 0.86;
    ctx.fillStyle = '#F37338';
    ctx.font = '700 11px "Sofia Sans", Arial, sans-serif';
    ctx.fillText(`BASINKV SPARSE · ${active.ctxBadge}`, bx, by);

    if (!prefersReduced) requestAnimationFrame(renderOrbit);
  };

  renderOrbit();
}

/* --------------------------------------------------------------------------
   4. MODULE 2: Privacy Airlock & Signal-Orange Air-Gap Compliance Switch
   -------------------------------------------------------------------------- */
const MC_SCENES: Record<string, { raw: string; out: string; res: string; bytes: number }> = {
  apikey: {
    raw: '调用结算网关密钥 <span class="tok-secret">sk-live-9f8a4c7e2b1d</span> 核对商户账户 <span class="tok-secret">AC-88412</span> 的账单。',
    out: '调用结算网关密钥 <span class="tok-mask">&lt;API_KEY_01&gt;</span> 核对商户账户 <span class="tok-mask">&lt;ACCT_ID_02&gt;</span> 的账单。',
    res: '已完成核对：建议为 <span class="tok-restored">sk-live-9f8a4c7e2b1d</span> 启用短期轮换，并对 <span class="tok-restored">AC-88412</span> 开启只读审计。',
    bytes: 184,
  },
  intranet: {
    raw: '排查内网 Redis 节点 <span class="tok-secret">10.24.8.19</span> 慢查询，并同步至堡垒机 <span class="tok-secret">ops-gw-03.corp.local</span>。',
    out: '排查内网 Redis 节点 <span class="tok-mask">&lt;INT_IP_01&gt;</span> 慢查询，并同步至堡垒机 <span class="tok-mask">&lt;HOST_02&gt;</span>。',
    res: '已输出只读诊断命令，指向 <span class="tok-restored">10.24.8.19</span> 与 <span class="tok-restored">ops-gw-03.corp.local</span> 执行安全巡检。',
    bytes: 162,
  },
  codename: {
    raw: '起草未公开项目 <span class="tok-secret">Project-Helios-v4</span> 的风控复盘，抄送 <span class="tok-secret">lin.chen@acme-core.io</span>。',
    out: '起草未公开项目 <span class="tok-mask">&lt;CODENAME_01&gt;</span> 的风控复盘，抄送 <span class="tok-mask">&lt;EMAIL_02&gt;</span>。',
    res: '已生成 <span class="tok-restored">Project-Helios-v4</span> 复盘纪要草稿，待审批后发送给 <span class="tok-restored">lin.chen@acme-core.io</span>。',
    bytes: 176,
  },
};

function initMcAirlock(): void {
  const box = document.getElementById('mc-airlock-box');
  const midStage = document.getElementById('mc-stage-middle');
  const sceneBtns = document.querySelectorAll<HTMLButtonElement>('[data-mc-scene]');
  const airgapBtn = document.getElementById('mc-airgap-btn');
  const airgapBtnTxt = document.getElementById('mc-airgap-btn-txt');
  const egressPill = document.getElementById('mc-egress-pill');
  const rawBox = document.getElementById('mc-raw-box');
  const outBox = document.getElementById('mc-out-box');
  const resBox = document.getElementById('mc-res-box');
  const midTitle = document.getElementById('mc-mid-title');
  const outFoot = document.getElementById('mc-out-foot');
  const resTitle = document.getElementById('mc-res-title');
  const auditStates = document.querySelectorAll<HTMLElement>('.mc-audit-state');

  let sceneKey = 'apikey';
  let locked = false;

  const render = () => {
    const s = MC_SCENES[sceneKey];
    if (!s) return;

    if (rawBox) rawBox.innerHTML = s.raw;
    if (resBox) resBox.innerHTML = s.res;
    if (box) box.classList.toggle('is-airgap', locked);
    if (midStage) midStage.classList.toggle('is-blocked', locked);
    if (airgapBtn) airgapBtn.setAttribute('aria-pressed', String(locked));

    if (locked) {
      if (airgapBtnTxt) airgapBtnTxt.textContent = '解除 Air-Gap 0 B 合规硬锁';
      if (egressPill) egressPill.textContent = 'Air-Gap 已锁定 · 四进程公网出站 0 B';
      if (midTitle) midTitle.textContent = '公网出站已阻断（0 B）';
      if (outBox) {
        outBox.innerHTML =
          '[AIR-GAP 0 B HARD LOCK]<br/>四进程公网连接已全部切断，本次任务已无缝移交本机 127.0.0.1 PolyStrata MoE 离线执行。';
      }
      if (outFoot) outFoot.textContent = '公网出站字节：0 B · 绝对离线闭环';
      if (resTitle) resTitle.textContent = '本机模型离线直出';
    } else {
      if (airgapBtnTxt) airgapBtnTxt.textContent = '启用 Air-Gap 0 B 合规硬锁';
      if (egressPill) egressPill.textContent = `公网明文泄露：0 B · 脱敏出站 ${s.bytes} B`;
      if (midTitle) midTitle.textContent = '云端出站占位符载荷';
      if (outBox) outBox.innerHTML = s.out;
      if (outFoot) outFoot.textContent = `出站仅含无害占位符 · ${s.bytes} B`;
      if (resTitle) resTitle.textContent = 'SSE 流式原位还原';
    }

    auditStates.forEach((el) => {
      const txt = locked ? el.dataset.locked : el.dataset.normal;
      if (txt) el.textContent = txt;
      if (!el.classList.contains('is-local')) {
        el.classList.toggle('is-alert', locked);
      }
    });
  };

  sceneBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sceneKey = btn.dataset.mcScene || 'apikey';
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
   5. MODULE 3: 6-Tier Consumer Hardware Benchmarks
   -------------------------------------------------------------------------- */
const MC_HW_DATA = [
  { id: 1, plat: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: 31.5, tier: '≈ Gemini 2.5 Pro', top: false },
  { id: 2, plat: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6', top: false },
  { id: 3, plat: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: 54.2, tier: '≈ Claude Sonnet 4.6', top: false },
  { id: 4, plat: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: 53.9, tier: '≈ Claude Sonnet 4.6', top: false },
  { id: 5, plat: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: 53.9, tier: '≈ Claude Sonnet 4.6', top: false },
  { id: 6, plat: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6', top: true },
];

function initMcBenchmarks(): void {
  const grid = document.getElementById('mc-hw-grid');
  const hwBtns = document.querySelectorAll<HTMLButtonElement>('[data-mc-hw]');
  const metricBtns = document.querySelectorAll<HTMLButtonElement>('[data-mc-metric]');

  let filter = 'all';
  let sortBy: 'speed' | 'score' = 'speed';

  const render = () => {
    if (!grid) return;
    const list = MC_HW_DATA.filter((d) => (filter === 'all' ? true : d.plat === filter)).sort(
      (a, b) => (sortBy === 'speed' ? b.speed - a.speed : b.score - a.score)
    );

    grid.innerHTML = list
      .map((item) => {
        const pct = sortBy === 'speed' ? Math.round((item.speed / 128.5) * 100) : Math.round((item.score / 60) * 100);
        return `
          <article class="mc-hw-card ${item.top ? 'is-top' : ''}">
            <div class="mc-hw-top">
              <span class="mc-hw-badge">${item.plat === 'mac' ? 'Apple Mac' : 'NVIDIA'}</span>
              <span class="mc-hw-tier">${item.tier}</span>
            </div>
            <h3 class="mc-h3" style="color:inherit">${item.name}</h3>
            <div class="mc-hw-model">${item.model}</div>
            <div class="mc-hw-nums">
              <span class="mc-hw-speed">${item.speed} <small style="font-size:15px">tok/s</small></span>
              <span class="mc-hw-score">SimplexAI ${item.score}</span>
            </div>
            <div class="mc-bar-rail" style="background:${item.top ? 'rgba(255,255,255,0.16)' : 'var(--mc-canvas)'}">
              <span class="mc-bar-val mc-fill-orange" style="width:${pct}%"></span>
            </div>
          </article>
        `;
      })
      .join('');
  };

  hwBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filter = btn.dataset.mcHw || 'all';
      hwBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      render();
    });
  });

  metricBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sortBy = (btn.dataset.mcMetric as 'speed' | 'score') || 'speed';
      metricBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      render();
    });
  });

  render();
}

/* --------------------------------------------------------------------------
   6. MODULE 4: Installer + Ed25519 Dry-Run + SHA-256 Compliance Approval Card
   -------------------------------------------------------------------------- */
const MC_OS_MAP: Record<string, { pkg: string; cmd: string; desc: string }> = {
  macos: {
    pkg: 'macOS Apple Silicon (.dmg) · 免 sudo · 升级保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    desc: '支持 LINGERX_DRY_RUN=1 零副作用预检，Cloudflare Worker 边缘强制 Ed25519 验签（Fail-Closed）。',
  },
  windows: {
    pkg: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    desc: '内置 PowerShell & Git Bash 环境，免 UAC 提权，强制 SHA-256 校验且保留用户目录。',
  },
  linux: {
    pkg: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    desc: '单命令原生解压或 Docker Compose 部署，边缘 Ed25519 Fail-Closed 验签守护。',
  },
  mobile: {
    pkg: 'Android (.apk) + iOS TestFlight · 本机审批伴侣',
    cmd: 'lingerx pair --mobile --verify-ed25519',
    desc: '使用移动伴侣端随时审批 SHA-256 外发哈希锁与查看 Live Center 进度。',
  },
};

function initMcInstall(): void {
  const osBtns = document.querySelectorAll<HTMLButtonElement>('[data-mc-os]');
  const pkgEl = document.getElementById('mc-os-pkg');
  const cmdEl = document.getElementById('mc-os-cmd');
  const descEl = document.getElementById('mc-os-desc');
  const copyBtn = document.getElementById('mc-copy-btn');
  const dryBtn = document.getElementById('mc-dryrun-btn');
  const dryLog = document.getElementById('mc-dryrun-log');

  let currentCmd = MC_OS_MAP.macos.cmd;

  osBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.mcOs || 'macos';
      const cfg = MC_OS_MAP[k];
      if (!cfg) return;
      currentCmd = cfg.cmd;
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
      await navigator.clipboard.writeText(currentCmd);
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
    if (!dryLog) return;
    if (timer) window.clearTimeout(timer);
    const steps = [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[1/4] 连接 Cloudflare Worker 边缘验签网关 (Fail-Closed)...',
      '[2/4] 核对固定 Ed25519 公钥：a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[3/4] 安装包 SHA-256 校验通过 · ~/.lingerx 保留策略确认',
      '[4/4] DRY-RUN PASS ✓ 零副作用预检完成，未修改本机文件。',
    ];
    dryLog.innerHTML = '<code></code>';
    const code = dryLog.querySelector('code');
    if (!code) return;
    let i = 0;
    const next = () => {
      code.textContent += (i === 0 ? '' : '\n') + steps[i];
      i += 1;
      if (i < steps.length) timer = window.setTimeout(next, prefersReduced ? 10 : 210);
    };
    next();
  });

  // SHA-256 Compliance Approval Card
  const hashCard = document.getElementById('mc-hash-card');
  const statusEl = document.getElementById('mc-hash-status');
  const payloadEl = document.getElementById('mc-hash-payload');
  const actualEl = document.getElementById('mc-hash-actual');
  const msgEl = document.getElementById('mc-hash-msg');
  const approveBtn = document.getElementById('mc-approve-btn');
  const tamperBtn = document.getElementById('mc-tamper-btn');
  const resetBtn = document.getElementById('mc-reset-btn');

  const CLEAN_HASH = '7c3a91e4b8d025f612a984c0e7d5318f6a20b491c8e73d552f09a6c1d4b8e203';
  const MUTATED_HASH = 'd914e2b8f031a6c758e49b2017d3f8a64c2e19b07d5a83f62c1e904b7a3d61f8';
  const CLEAN_JSON = `{
  "version": "v0.13.0",
  "cluster": "local-vault-01",
  "external_transfer": false,
  "max_budget": 0
}`;
  const MUTATED_JSON = `{
  "version": "v0.13.0",
  "cluster": "local-vault-01",
  "external_transfer": true,   // ← 1-BIT TAMPERED
  "max_budget": 0
}`;

  let tampered = false;

  const setMode = (mode: 'wait' | 'ok' | 'bad') => {
    if (!hashCard) return;
    hashCard.classList.remove('is-approved', 'is-tampered');
    if (mode === 'wait') {
      tampered = false;
      if (statusEl) statusEl.textContent = '待人工审批';
      if (payloadEl) payloadEl.innerHTML = `<code>${CLEAN_JSON}</code>`;
      if (actualEl) actualEl.textContent = CLEAN_HASH;
      if (msgEl) msgEl.textContent = '载荷字节完整。点击「批准放行」完成本地验签放行，或触发「模拟 1-bit 篡改熔断」验证合规阻断。';
    } else if (mode === 'ok') {
      if (tampered) {
        hashCard.classList.add('is-tampered');
        if (msgEl) msgEl.textContent = '合规拦截：载荷存在 1-bit 篡改，SHA-256 哈希锁 Fail-Closed 拒绝放行，请先重置载荷。';
        return;
      }
      hashCard.classList.add('is-approved');
      if (statusEl) statusEl.textContent = '已验签放行 ✓';
      if (msgEl) msgEl.textContent = '批准成功：SHA-256 哈希一致，Fill-Not-Reveal 金库已完成代填且模型未接触明文凭据。';
    } else {
      tampered = true;
      hashCard.classList.add('is-tampered');
      if (statusEl) statusEl.textContent = '熔断阻断 · 1-BIT 篡改';
      if (payloadEl) payloadEl.innerHTML = `<code>${MUTATED_JSON}</code>`;
      if (actualEl) actualEl.textContent = MUTATED_HASH;
      if (msgEl) msgEl.textContent = '合规熔断触发！检测到 1 字节载荷篡改，SHA-256 摘要彻底失配，外发动作已被硬阻断。';
    }
  };

  approveBtn?.addEventListener('click', () => setMode('ok'));
  tamperBtn?.addEventListener('click', () => setMode('bad'));
  resetBtn?.addEventListener('click', () => setMode('wait'));
}

/* --------------------------------------------------------------------------
   7. GSAP + ScrollTrigger Motion (Hero 0s visible, gentle orbital choreography)
   -------------------------------------------------------------------------- */
function initMotion(): void {
  if (prefersReduced) return;

  gsap.utils.toArray<HTMLElement>('.reveal-orbit').forEach((card, i) => {
    gsap.fromTo(
      card,
      { y: 22 },
      {
        y: 0,
        duration: 0.6,
        delay: (i % 4) * 0.07,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: card,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });

  document.querySelectorAll<HTMLElement>('#mc-locomo-stack .mc-bar-val, #mc-linger-stack .mc-bar-val').forEach((bar) => {
    gsap.fromTo(
      bar,
      { scaleX: 0.15, transformOrigin: 'left center' },
      {
        scaleX: 1,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: bar.closest('.mc-lifted-card') || bar,
          start: 'top 88%',
          once: true,
        },
      }
    );
  });
}

initHeroOrbitCanvas();
initMcPolyStrata();
initMcAirlock();
initMcBenchmarks();
initMcInstall();
initMotion();

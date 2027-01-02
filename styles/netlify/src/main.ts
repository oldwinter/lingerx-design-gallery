import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. Mobile Navigation Drawer                                                */
/* -------------------------------------------------------------------------- */
const nfMenuBtn = document.getElementById('nf-mobile-btn');
const nfDrawer = document.getElementById('nf-mobile-drawer');
if (nfMenuBtn && nfDrawer) {
  nfMenuBtn.addEventListener('click', () => {
    const hidden = nfDrawer.hasAttribute('hidden');
    if (hidden) {
      nfDrawer.removeAttribute('hidden');
      nfMenuBtn.setAttribute('aria-expanded', 'true');
    } else {
      nfDrawer.setAttribute('hidden', '');
      nfMenuBtn.setAttribute('aria-expanded', 'false');
    }
  });
  nfDrawer.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      nfDrawer.setAttribute('hidden', '');
      nfMenuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* -------------------------------------------------------------------------- */
/* 2. Hero Pastel Illustrated Studio Canvas (60fps Layered Waves + Tiles)     */
/* -------------------------------------------------------------------------- */
function initNetlifyHeroCanvas() {
  const canvas = document.getElementById('nf-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  function render(now: number) {
    if (!canvas || !ctx) return;
    const w = canvas.clientWidth || 1280;
    const h = canvas.clientHeight || 520;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const t = prefersReducedMotion ? 0 : now * 0.00055;

    // Luminous Netlify studio pastel clouds (teal, cyan, violet)
    const blobs = [
      { x: w * 0.14 + Math.sin(t) * 28, y: h * 0.2, r: 260, color: 'rgba(16, 221, 196, 0.16)' },
      { x: w * 0.84 + Math.cos(t * 0.9) * 32, y: h * 0.28, r: 290, color: 'rgba(6, 94, 255, 0.12)' },
      { x: w * 0.62 + Math.sin(t * 1.1) * 22, y: h * 0.84, r: 270, color: 'rgba(78, 73, 255, 0.13)' },
      { x: w * 0.32 + Math.cos(t * 0.7) * 20, y: h * 0.86, r: 220, color: 'rgba(1, 212, 229, 0.12)' },
    ];

    for (const b of blobs) {
      const grad = ctx.createRadialGradient(b.x, b.y, 12, b.x, b.y, b.r);
      grad.addColorStop(0, b.color);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle geometric studio contour waves across bottom edge
    for (let layer = 0; layer < 3; layer++) {
      ctx.strokeStyle =
        layer === 0
          ? 'rgba(1, 212, 229, 0.22)'
          : layer === 1
          ? 'rgba(6, 94, 255, 0.14)'
          : 'rgba(78, 73, 255, 0.12)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 24) {
        const y =
          h * (0.72 + layer * 0.08) +
          Math.sin(x * 0.0045 + t * (1.2 + layer * 0.3) + layer) * 18;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  mountCanvasLoop(canvas, ({ elapsedMs }) => render(elapsedMs));
}

/* -------------------------------------------------------------------------- */
/* 3. Interactive Hero Prompt Composer                                        */
/* -------------------------------------------------------------------------- */
function initHeroComposer() {
  const input = document.getElementById('nf-composer-input') as HTMLTextAreaElement | null;
  const routeEl = document.getElementById('nf-composer-route');
  const statusEl = document.getElementById('nf-composer-status');
  const runBtn = document.getElementById('nf-composer-run');
  const presetBtns = document.querySelectorAll<HTMLButtonElement>('[data-prompt]');

  let activeRoute = 'PolyStrata 12 GB (45.5 tok/s) → Memory Wiki (LoCoMo 95.0%)';

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (input && btn.dataset.prompt) input.value = btn.dataset.prompt;
      activeRoute = btn.dataset.route || activeRoute;
      if (routeEl) routeEl.textContent = `路由预览：${activeRoute}`;
      if (statusEl) statusEl.textContent = 'PRESET LOADED';
    });
  });

  runBtn?.addEventListener('click', () => {
    const val = (input?.value || '').toLowerCase();
    if (statusEl) statusEl.textContent = 'EXECUTING LOCALLY · 0 B CLOUD';
    if (val.includes('air-gap') || val.includes('10.24')) {
      document.getElementById('airlock')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    } else if (val.includes('ed25519') || val.includes('dry_run')) {
      document.getElementById('install')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    } else {
      document.getElementById('polystrata')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 4. PolyStrata MoE + BasinKV Product Stage & 60fps Canvas                   */
/* -------------------------------------------------------------------------- */
interface NfTier {
  id: string;
  title: string;
  desc: string;
  range: string;
  mem: string;
  ctx: string;
  base: number;
  dflash: number;
  hot: number;
  warm: number;
  cold: number;
}

const NF_TIERS: Record<string, NfTier> = {
  rtx8: {
    id: 'rtx8',
    title: 'Qwen4-35B-A3B · 8 GB 128K',
    desc: '在消费级 8 GB 显存下开启 BasinKV 稀疏卸载，稳健维持 128K 长上下文窗口，实测吞吐 82–94 tok/s。',
    range: '82–94 tok/s',
    mem: '7.4 / 8 GB VRAM + 32 GB RAM',
    ctx: '128K 稀疏卸载 · ¥0.00',
    base: 88.4,
    dflash: 132.0,
    hot: 0.56,
    warm: 0.32,
    cold: 0.12,
  },
  rtx12: {
    id: 'rtx12',
    title: 'Qwen3.8-Flash-Next (125B Claude 级)',
    desc: 'RTX 3060 12 GB + 64 GB RAM 协同：热专家常驻显存、温专家协同内存、冷专家 NVMe 零阻塞调入，实测 45.5 tok/s。',
    range: '45.5 tok/s 实测',
    mem: '11.4 / 12 GB VRAM + 64 GB RAM + NVMe',
    ctx: '128K 分层调度 · ¥0.00',
    base: 45.5,
    dflash: 74.2,
    hot: 0.42,
    warm: 0.38,
    cold: 0.2,
  },
  rtx24: {
    id: 'rtx24',
    title: 'Qwen4-35B-A3B · RTX 4090 D 256K',
    desc: 'RTX 4090 D 24 GB 常规 256K 长上下文飙至 131–191 tok/s；开启 DFlash2 投机解码峰值直达 399 tok/s。',
    range: '131–191 / 399 tok/s',
    mem: '22.8 / 24 GB VRAM + 64 GB RAM',
    ctx: '256K + DFlash2 · ¥0.00',
    base: 176.5,
    dflash: 399.0,
    hot: 0.72,
    warm: 0.22,
    cold: 0.06,
  },
  m5: {
    id: 'm5',
    title: 'Qwen4-35B-A3B · Apple M5 Ultra',
    desc: 'Apple M5 Ultra 高带宽统一内存直连热/温专家池，256K 长上下文下持续稳定 105 tok/s。',
    range: '105 tok/s @ 256K',
    mem: 'Unified Memory 高带宽共享池',
    ctx: '256K 零拷贝 · ¥0.00',
    base: 105.0,
    dflash: 158.0,
    hot: 0.68,
    warm: 0.28,
    cold: 0.04,
  },
};

function initNetlifyPolyStrata() {
  const canvas = document.getElementById('nf-poly-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') || null;
  const titleEl = document.getElementById('nf-poly-title');
  const descEl = document.getElementById('nf-poly-desc');
  const rangeEl = document.getElementById('nf-poly-range');
  const memEl = document.getElementById('nf-poly-mem');
  const ctxEl = document.getElementById('nf-poly-ctx');
  const speedEl = document.getElementById('nf-poly-speed');
  const dflashBtn = document.getElementById('nf-dflash-btn');
  const dflashState = document.getElementById('nf-dflash-state');
  const tabBtns = document.querySelectorAll<HTMLButtonElement>('[data-nf-tier]');

  let current = 'rtx8';
  let dflashOn = false;
  const numObj = { v: 88.4 };

  function apply(id: string) {
    const spec = NF_TIERS[id] || NF_TIERS.rtx8;
    current = spec.id;
    tabBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.nfTier === current));
    if (titleEl) titleEl.textContent = spec.title;
    if (descEl) descEl.textContent = spec.desc;
    if (rangeEl) rangeEl.textContent = spec.range;
    if (memEl) memEl.textContent = spec.mem;
    if (ctxEl) ctxEl.textContent = spec.ctx;

    const target = dflashOn ? spec.dflash : spec.base;
    if (prefersReducedMotion) {
      numObj.v = target;
      if (speedEl) speedEl.textContent = target.toFixed(1);
    } else {
      gsap.to(numObj, {
        v: target,
        duration: 0.6,
        ease: 'power2.out',
        onUpdate: () => {
          if (speedEl) speedEl.textContent = numObj.v.toFixed(1);
        },
      });
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.nfTier || 'rtx8';
      if (k === 'rtx24') {
        dflashOn = true;
        dflashBtn?.setAttribute('aria-pressed', 'true');
        if (dflashState) dflashState.textContent = '已开启 (399 tok/s)';
      }
      apply(k);
    });
  });

  dflashBtn?.addEventListener('click', () => {
    dflashOn = !dflashOn;
    dflashBtn.setAttribute('aria-pressed', String(dflashOn));
    if (dflashState) dflashState.textContent = dflashOn ? '已开启' : '关闭';
    apply(current);
  });

  apply('rtx8');

  if (!canvas || !ctx) return;

  const packets = Array.from({ length: 28 }, (_, i) => ({
    lane: i % 3,
    t: (i / 28) % 1,
    speed: 0.003 + (i % 4) * 0.0009,
  }));

  function render(now: number) {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 580;
    const h = canvas.clientHeight || 256;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#f7f6f4';
    ctx.fillRect(0, 0, w, h);

    const spec = NF_TIERS[current];
    const leftX = 28;
    const rightX = w - 28;
    const pillW = Math.min(216, w * 0.42);
    const pillX = (w - pillW) * 0.5;

    const lanes = [
      { y: 54, label: 'HOT · GPU VRAM', color: '#01d4e5', ratio: spec.hot },
      { y: 120, label: 'WARM · SYSTEM RAM', color: '#065eff', ratio: spec.warm },
      { y: 186, label: 'COLD · NVMe PREFETCH', color: '#4e49ff', ratio: spec.cold },
    ];

    // Draw paths first
    lanes.forEach((lane) => {
      ctx.strokeStyle = '#e0ddd6';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(leftX, 120);
      ctx.bezierCurveTo(pillX - 46, 120, pillX - 36, lane.y, pillX, lane.y);
      ctx.moveTo(pillX + pillW, lane.y);
      ctx.bezierCurveTo(pillX + pillW + 36, lane.y, rightX - 46, 120, rightX, 120);
      ctx.stroke();
    });

    // Draw moving packets BEHIND pill nodes so typography stays crisp
    const speedMult = dflashOn ? 1.85 : 1 + spec.hot * 0.35;
    packets.forEach((p) => {
      if (!prefersReducedMotion) p.t = (p.t + p.speed * speedMult) % 1;
      const lane = lanes[p.lane];
      const u = p.t;
      const x = leftX + (rightX - leftX) * u;
      const y = 120 + (lane.y - 120) * Math.sin(u * Math.PI);
      ctx.fillStyle = lane.color;
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw white studio pill boxes on top
    lanes.forEach((lane) => {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#e7e5e0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(pillX, lane.y - 18, pillW, 36, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = lane.color;
      ctx.globalAlpha = 0.16;
      ctx.beginPath();
      ctx.roundRect(pillX + 2, lane.y - 16, Math.max(20, (pillW - 4) * lane.ratio), 32, 16);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = lane.color;
      ctx.beginPath();
      ctx.arc(pillX + 15, lane.y, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#131619';
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.fillText(`${lane.label} ${Math.round(lane.ratio * 100)}%`, pillX + 25, lane.y + 4);
    });

    // BasinKV sparse context curve at bottom
    ctx.strokeStyle = '#10ddc4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 20; x <= w - 20; x += 10) {
      const phase = prefersReducedMotion ? 0 : now * 0.0024;
      const y = h - 18 - Math.sin(x * 0.025 + phase) * (dflashOn ? 7 : 4);
      if (x === 20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  mountCanvasLoop(canvas, ({ elapsedMs }) => render(elapsedMs));
}

/* -------------------------------------------------------------------------- */
/* 5. Privacy Airlock Split Card + Accordion + Air-Gap 0 B                    */
/* -------------------------------------------------------------------------- */
const NF_SCENES = [
  {
    raw: 'Authorization: Bearer <span class="nf-secret">sk-live-lx98F4a7c2e190B3</span>\n排查结算接口 502 并生成修复补丁',
    masked: 'Authorization: Bearer <span class="nf-mask">{{AIRLOCK_KEY_01}}</span>\n排查结算接口 502 并生成修复补丁',
    restored: 'SSE 原位还原 (1.1 ms) → <span class="nf-restored">sk-live-lx98F4a7c2e190B3</span> 仅保留于本机易失内存',
    egress: '412 B',
  },
  {
    raw: 'ssh ops@<span class="nf-secret">10.24.8.19</span> "psql -c \'SELECT * FROM pg_locks;\'"\n定位主库阻塞事务',
    masked: 'ssh ops@<span class="nf-mask">{{AIRLOCK_IPV4_02}}</span> "psql -c \'SELECT * FROM pg_locks;\'"\n定位主库阻塞事务',
    restored: 'SSE 原位还原 (0.9 ms) → 已针对 <span class="nf-restored">10.24.8.19</span> 输出安全解锁步骤',
    egress: '296 B',
  },
  {
    raw: '汇总 <span class="nf-secret">Project-Kestrel-X</span> 芯片良率报告并同步至 <span class="nf-secret">shenzhen-fab-04</span>',
    masked: '汇总 <span class="nf-mask">{{AIRLOCK_CODENAME_03}}</span> 芯片良率报告并同步至 <span class="nf-mask">{{AIRLOCK_SITE_04}}</span>',
    restored: 'SSE 原位还原 (1.0 ms) → <span class="nf-restored">Project-Kestrel-X</span> 已写入本机纯文本 Memory Wiki',
    egress: '348 B',
  },
];

function initNetlifyAirlock() {
  const accBtns = document.querySelectorAll<HTMLButtonElement>('[data-nf-scene]');
  const rawEl = document.getElementById('nf-air-raw');
  const maskedEl = document.getElementById('nf-air-masked');
  const restoredEl = document.getElementById('nf-air-restored');
  const wire1 = document.getElementById('nf-air-wire');
  const wire2 = document.getElementById('nf-air-wire-2');
  const cloudBox = document.getElementById('nf-air-cloud-box');
  const cloudKicker = document.getElementById('nf-air-cloud-kicker');
  const egressPill = document.getElementById('nf-egress-pill');
  const procProxy = document.getElementById('nf-proc-proxy');
  const lockBtn = document.getElementById('nf-airgap-btn');
  const replayBtn = document.getElementById('nf-airlock-replay');

  let scene = 0;
  let airgapped = false;

  function render() {
    const s = NF_SCENES[scene];
    accBtns.forEach((b, i) => b.classList.toggle('is-active', i === scene));
    if (rawEl) rawEl.innerHTML = s.raw;

    if (airgapped) {
      cloudBox?.classList.add('is-severed');
      wire1?.classList.add('is-blocked');
      wire2?.classList.add('is-blocked');
      if (wire1) wire1.textContent = '⛔ AIR-GAP 0 B 硬锁已切断全部公网连接';
      if (wire2) wire2.textContent = '↓ 本机 POLYSTRATA 125B 纯本地直出';
      if (cloudKicker) cloudKicker.textContent = '02 · OUTBOUND BLOCKED (0 B)';
      if (maskedEl) maskedEl.textContent = 'HARD LOCK ACTIVE · 所有外网 TLS/HTTP 出站已归零 0 B。';
      if (restoredEl) {
        restoredEl.innerHTML = '本机离线直出 (0 B 外发) → ' + s.restored.replace(/SSE 原位还原[^→]+→ /, '');
      }
      if (egressPill) egressPill.textContent = 'AIR-GAP · 0 B';
      if (procProxy) procProxy.textContent = '0 B';
      if (lockBtn) {
        lockBtn.setAttribute('aria-pressed', 'true');
        lockBtn.textContent = 'Air-Gap 0 B 已锁定（点击恢复）';
      }
    } else {
      cloudBox?.classList.remove('is-severed');
      wire1?.classList.remove('is-blocked');
      wire2?.classList.remove('is-blocked');
      if (wire1) wire1.textContent = '↓ RAM 双向映射 · ZERO SECRET';
      if (wire2) wire2.textContent = '↓ SSE 毫秒原位还原';
      if (cloudKicker) cloudKicker.textContent = '02 · CLOUD MODEL PAYLOAD';
      if (maskedEl) maskedEl.innerHTML = s.masked;
      if (restoredEl) restoredEl.innerHTML = s.restored;
      if (egressPill) egressPill.textContent = `EGRESS ${s.egress}`;
      if (procProxy) procProxy.textContent = s.egress;
      if (lockBtn) {
        lockBtn.setAttribute('aria-pressed', 'false');
        lockBtn.textContent = '开启 Air-Gap 0 B 硬锁';
      }
    }
  }

  accBtns.forEach((b) => {
    b.addEventListener('click', () => {
      scene = Number(b.dataset.nfScene || 0);
      render();
    });
  });

  lockBtn?.addEventListener('click', () => {
    airgapped = !airgapped;
    render();
  });

  replayBtn?.addEventListener('click', () => {
    if (!prefersReducedMotion) {
      gsap.fromTo(
        '.term-block',
        { y: 6, opacity: 0.6 },
        { y: 0, opacity: 1, duration: 0.36, stagger: 0.09, ease: 'power2.out' }
      );
    }
    render();
  });

  render();
}

/* -------------------------------------------------------------------------- */
/* 6. Benchmarks Comparison Table + LoCoMo & Linger Benchmark                 */
/* -------------------------------------------------------------------------- */
const NF_HW = [
  { v: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: '31.5', match: '≈ Gemini 2.5 Pro' },
  { v: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: '53.4', match: '≈ Claude Sonnet 4.6' },
  { v: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: '54.2', match: '≈ Claude Sonnet 4.6' },
  { v: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: '53.9', match: '≈ Claude Sonnet 4.6' },
  { v: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: '53.9', match: '≈ Claude Sonnet 4.6' },
  { v: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: '58.8', match: '≈ Claude Opus 4.6', peak: true },
];

const NF_LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, text: '95.0%', top: true },
  { name: 'Zep', val: 94.7, text: '94.7%' },
  { name: 'Mem0', val: 92.5, text: '92.5%' },
  { name: 'Hindsight', val: 92.0, text: '92.0%' },
  { name: 'GPT-4o-mini', val: 72.9, text: '72.9%' },
  { name: 'OpenAI Memory', val: 52.9, text: '52.9%' },
];

const NF_LINGER = [
  { name: 'Inkling 2 Mini (8 GB 本地)', val: 55.6, text: '55.6% (20/36)', top: true },
  { name: 'GPT-5.6-Sol', val: 41.7, text: '41.7%' },
  { name: 'GPT-5.6-Luna', val: 22.2, text: '22.2%' },
];

function initNetlifyBenchmarks() {
  const tbody = document.getElementById('nf-hw-tbody');
  const filterBtns = document.querySelectorAll<HTMLButtonElement>('[data-nf-hw]');

  function renderTable(f: string) {
    if (!tbody) return;
    const rows = NF_HW.filter((r) => f === 'all' || r.v === f);
    tbody.innerHTML = rows
      .map((r) => {
        const w = Math.min(100, Math.round((r.speed / 128.5) * 100));
        return `
          <tr>
            <td class="comp-hw-name">${r.tier}</td>
            <td class="col-stripe"><code>${r.model}</code></td>
            <td>
              <div class="comp-speed-wrap">
                <div class="comp-bar-track">
                  <div class="comp-bar-fill ${r.peak ? 'comp-bar-fill--cyan' : ''}" style="width:${w}%"></div>
                </div>
                <strong style="color:#131619">${r.speed} tok/s</strong>
              </div>
            </td>
            <td class="col-stripe"><strong style="color:#131619">${r.score}</strong></td>
            <td>${r.match}</td>
          </tr>
        `;
      })
      .join('');
  }

  filterBtns.forEach((b) => {
    b.addEventListener('click', () => {
      const f = b.dataset.nfHw || 'all';
      filterBtns.forEach((x) => x.classList.toggle('is-active', x === b));
      renderTable(f);
    });
  });

  renderTable('all');

  const locEl = document.getElementById('nf-locomo-bars');
  if (locEl) {
    locEl.innerHTML = NF_LOCOMO.map(
      (d) => `
      <div class="nf-bar-row ${d.top ? 'is-top' : ''}">
        <span class="nf-bar-label">${d.name}</span>
        <div class="nf-bar-track"><div class="nf-bar-fill" style="width:${d.val}%"></div></div>
        <span class="nf-bar-val">${d.text}</span>
      </div>
    `
    ).join('');
  }

  const linEl = document.getElementById('nf-linger-bars');
  if (linEl) {
    linEl.innerHTML = NF_LINGER.map(
      (d) => `
      <div class="nf-bar-row ${d.top ? 'is-top' : ''}">
        <span class="nf-bar-label">${d.name}</span>
        <div class="nf-bar-track"><div class="nf-bar-fill" style="width:${Math.min(100, d.val * 1.45)}%"></div></div>
        <span class="nf-bar-val">${d.text}</span>
      </div>
    `
    ).join('');
  }
}

/* -------------------------------------------------------------------------- */
/* 7. Install Deck + Ed25519 Dry-Run + SHA-256 Approval Card                  */
/* -------------------------------------------------------------------------- */
const NF_OS: Record<string, { cmd: string; note: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'macOS Apple Silicon 原生 .dmg 与 CLI 一体安装，免 sudo，强制 SHA-256 校验，升级保留 ~/.lingerx。',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: 'Windows x64 (setup.exe / portable.zip)，内置 PowerShell & Git Bash，无需 WSL，免 UAC。',
  },
  linux: {
    cmd: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'Linux x64 (.tar.gz / Docker Compose)，支持 LINGERX_DRY_RUN=1 零副作用预检与热升级。',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top  # Android .apk & iOS TestFlight',
    note: 'Android .apk 与 iOS TestFlight，直连你自己的电脑查看 Live Center 与外发哈希审批。',
  },
};

const NF_DRYRUN = [
  '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  '[edge   ] Cloudflare Worker Fail-Closed Ed25519 验签请求已发出...',
  '[ed25519] 固定公钥指纹一致: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
  '[sha256 ] v0.13.0 安装包摘要校验通过 · 免 sudo / 免 UAC · 保留 ~/.lingerx',
  '[dry-run] 预检完成（零写入）。移除 LINGERX_DRY_RUN=1 即可正式安装。',
];

function initNetlifyInstall() {
  const osBtns = document.querySelectorAll<HTMLButtonElement>('[data-nf-os]');
  const cmdEl = document.getElementById('nf-install-cmd');
  const noteEl = document.getElementById('nf-install-note');
  const copyBtn = document.getElementById('nf-copy-cmd');
  const dryOut = document.getElementById('nf-dryrun-out');
  const playBtn = document.getElementById('nf-play-dryrun');

  let osKey = 'macos';
  let timer: number | null = null;

  function setOs(k: string) {
    osKey = NF_OS[k] ? k : 'macos';
    osBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.nfOs === osKey));
    if (cmdEl) cmdEl.textContent = NF_OS[osKey].cmd;
    if (noteEl) noteEl.textContent = NF_OS[osKey].note;
  }

  osBtns.forEach((b) => b.addEventListener('click', () => setOs(b.dataset.nfOs || 'macos')));

  copyBtn?.addEventListener('click', () => {
    navigator.clipboard?.writeText(NF_OS[osKey].cmd).catch(() => {});
    const prev = copyBtn.textContent;
    copyBtn.textContent = '✓ 已复制';
    setTimeout(() => {
      copyBtn.textContent = prev;
    }, 1500);
  });

  function playDry(animate: boolean) {
    if (!dryOut) return;
    if (timer) window.clearInterval(timer);
    if (!animate || prefersReducedMotion) {
      dryOut.textContent = NF_DRYRUN.join('\n');
      return;
    }
    dryOut.textContent = '';
    let i = 0;
    timer = window.setInterval(() => {
      dryOut.textContent += (i > 0 ? '\n' : '') + NF_DRYRUN[i];
      i += 1;
      if (i >= NF_DRYRUN.length && timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }, 240);
  }

  playBtn?.addEventListener('click', () => playDry(true));
  setOs('macos');
  playDry(false);

  // SHA-256 Approval Card
  const payloadEl = document.getElementById('nf-payload-text');
  const hashEl = document.getElementById('nf-actual-hash');
  const badgeEl = document.getElementById('nf-approval-badge');
  const msgEl = document.getElementById('nf-approval-msg');
  const approveBtn = document.getElementById('nf-btn-approve');
  const tamperBtn = document.getElementById('nf-btn-tamper');
  const resetBtn = document.getElementById('nf-btn-reset');

  const CLEAN_P = '{"release":"v0.13.0","ed25519":"verified","dryRun":false}';
  const BAD_P = '{"release":"v0.13.0","ed25519":"verified","dryRun":true }';
  const CLEAN_H = '8c4f19a7e2b0d3156a9e74b1c80f32e4d91a56b7c2e0f8134a6b90c5d1e2f3a8';
  const BAD_H = 'f19d04c2a77381b9e4c02116a9f3e7b80192d5c4e6f7a8b90c1d2e3f4a5b6c7d';

  let tampered = false;

  function reset() {
    tampered = false;
    if (payloadEl) payloadEl.textContent = CLEAN_P;
    if (hashEl) {
      hashEl.textContent = CLEAN_H;
      hashEl.classList.remove('is-mismatch');
    }
    if (badgeEl) badgeEl.textContent = 'PENDING';
    if (msgEl) {
      msgEl.className = 'approval-banner';
      msgEl.textContent = '载荷摘要完全一致，等待单次签名放行或触发 1-bit 篡改熔断演练。';
    }
  }

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      if (msgEl) {
        msgEl.className = 'approval-banner is-tripped';
        msgEl.textContent = '⛔ 熔断阻断中：载荷已发生 1-bit 篡改，SHA-256 哈希锁拒绝放行，请先点击重置。';
      }
      return;
    }
    if (badgeEl) badgeEl.textContent = 'APPROVED';
    if (msgEl) {
      msgEl.className = 'approval-banner is-approved';
      msgEl.textContent = '✓ SHA-256 摘要完全匹配，已按你的单次授权安全放行该笔外发请求。';
    }
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    if (payloadEl) payloadEl.textContent = BAD_P;
    if (hashEl) {
      hashEl.textContent = BAD_H;
      hashEl.classList.add('is-mismatch');
    }
    if (badgeEl) badgeEl.textContent = 'TRIPPED · 1-BIT';
    if (msgEl) {
      msgEl.className = 'approval-banner is-tripped';
      msgEl.textContent = '⛔ 检测到 1 字节载荷篡改（false → true），SHA-256 摘要失配，外发通道已即时熔断！';
    }
  });

  resetBtn?.addEventListener('click', reset);
}

/* -------------------------------------------------------------------------- */
/* 8. GSAP Scroll Motion (Never stuck opacity: 0)                             */
/* -------------------------------------------------------------------------- */
function initMotion() {
  if (prefersReducedMotion) return;

  gsap.utils.toArray<HTMLElement>('.stat-card, .pricing-tier, .conic-ring-wrap, .bench-sub-card').forEach((el) => {
    gsap.from(el, {
      y: 18,
      duration: 0.55,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: el,
        start: 'top 90%',
        once: true,
      },
    });
  });
}

initNetlifyHeroCanvas();
initHeroComposer();
initNetlifyPolyStrata();
initNetlifyAirlock();
initNetlifyBenchmarks();
initNetlifyInstall();
initMotion();

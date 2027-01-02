import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==================== 1. HERO CANVAS: E-TECH INTERLOCKING RHOMBUS POWERTRAIN ==================== */
function initHeroCanvas(): void {
  const canvas = document.getElementById('rn-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = 600;
  const h = 440;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);

  const cx = w / 2;
  const cy = h / 2;
  let t = 0;

  const drawDiamond = (rx: number, ry: number, stroke: string, lw: number) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx - rx, cy);
    ctx.closePath();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  };

  const draw = (isStatic = true) => {
    ctx.clearRect(0, 0, w, h);

    // Subtle precision coordinate grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 40; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 40; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Aerodynamic horizontal telemetry stream lines
    for (let i = 0; i < 7; i++) {
      const y = 78 + i * 48;
      ctx.beginPath();
      for (let x = 24; x <= w - 24; x += 12) {
        const dist = Math.abs(x - cx) / 260;
        const lift = Math.exp(-dist * dist * 3.5) * (i - 3) * 10;
        const wave = Math.sin(x * 0.025 - t * 2.6 + i) * 3.2;
        if (x === 24) ctx.moveTo(x, y + lift + wave);
        else ctx.lineTo(x, y + lift + wave);
      }
      ctx.strokeStyle = i === 3 ? 'rgba(255, 237, 0, 0.55)' : 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = i === 3 ? 1.8 : 1;
      ctx.stroke();
    }

    // Interlocking Flat-Line Diamonds (Nouvel'R architectural turbine)
    const pulse = Math.sin(t * 2.1) * 5;
    drawDiamond(146 + pulse * 0.4, 178 + pulse * 0.5, 'rgba(255, 255, 255, 0.2)', 1.5);
    drawDiamond(112, 140, '#ffffff', 2.4);
    drawDiamond(82, 104, '#ffed00', 2.6);
    drawDiamond(52 - pulse * 0.3, 66 - pulse * 0.4, 'rgba(255, 255, 255, 0.7)', 1.8);

    // Orbiting telemetry nodes along outer rhombus perimeter
    const perimeterPts = [
      [cx, cy - 140],
      [cx + 112, cy],
      [cx, cy + 140],
      [cx - 112, cy],
    ];
    for (let k = 0; k < 4; k++) {
      const u = ((t * 0.35 + k * 0.25) % 1) * 4;
      const seg = Math.floor(u);
      const frac = u - seg;
      const p1 = perimeterPts[seg % 4];
      const p2 = perimeterPts[(seg + 1) % 4];
      const px = p1[0] + (p2[0] - p1[0]) * frac;
      const py = p1[1] + (p2[1] - p1[1]) * frac;
      ctx.fillStyle = k % 2 === 0 ? '#ffed00' : '#ffffff';
      ctx.fillRect(px - 4, py - 4, 8, 8);
    }

    // Center E-TECH Local Readout
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 26px "Inter Tight", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('E-TECH', cx, cy - 10);

    ctx.fillStyle = '#ffed00';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText('LOCAL 125B · 0 B', cx, cy + 16);

    // Corner engineering callouts
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText('POLYSTRATA MOE // 3-TIER', 24, 30);
    ctx.fillText('BASINKV // 256K SPARSE', 24, h - 22);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffed00';
    ctx.fillText('ED25519 VERIFIED', w - 24, 30);
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    ctx.fillText('DFLASH2 PEAK 399 TOK/S', w - 24, h - 22);

    if (!isStatic) {
      t += 0.016;
    }
  };

  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic));
}

/* ==================== 2. MODULE 1: POLYSTRATA 60/40 AUTOMOTIVE CONFIGURATOR ==================== */
interface RnTier {
  badge: string;
  name: string;
  tps: number;
  ctx: string;
  hot: number;
  warm: number;
  cold: number;
  desc: string;
}

const RN_TIERS: Record<string, RnTier> = {
  '8g': {
    badge: 'TRIM 01 · 8 GB VRAM / 128K',
    name: '8 GB 显存 · Qwen4-35B-A3B',
    tps: 88.4,
    ctx: '128K',
    hot: 64,
    warm: 28,
    cold: 8,
    desc: 'Qwen4-35B-A3B 在消费级 8 GB 显存下实测 82–94 tok/s @ 128K；热专家驻留 VRAM，温专家协同 RAM，冷专家零阻塞预取 NVMe。',
  },
  '12g': {
    badge: 'TRIM 02 · 12 GB + 64 GB / 125B',
    name: 'RTX 3060 12 GB · Qwen3.8-Flash-Next (125B)',
    tps: 45.5,
    ctx: '128K',
    hot: 42,
    warm: 46,
    cold: 12,
    desc: '消费级 12 GB 显卡协同 64 GB 系统内存直跑 125B Claude 级旗舰模型，稳定输出 45.5 tok/s，零云端 Token 成本。',
  },
  '24g': {
    badge: 'TRIM 03 · 24 GB 4090 D + DFLASH2',
    name: 'RTX 4090 D 24 GB · BasinKV 256K + DFlash2',
    tps: 399.0,
    ctx: '256K',
    hot: 86,
    warm: 12,
    cold: 2,
    desc: 'RTX 4090 D 24 GB 常规 131–191 tok/s @ 256K，开启 DFlash2 投机解码峰值狂飙至 399 tok/s。',
  },
  m5: {
    badge: 'TRIM 04 · APPLE M5 ULTRA / 256K',
    name: 'Apple M5 Ultra · 统一内存 256K',
    tps: 105.0,
    ctx: '256K',
    hot: 78,
    warm: 20,
    cold: 2,
    desc: 'Apple M5 Ultra 统一内存带宽配合 BasinKV 稀疏卸载，稳定保持 105 tok/s @ 256K 长上下文。',
  },
};

function initPolyConfigurator(): void {
  const canvas = document.getElementById('rn-poly-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') || null;
  const badgeEl = document.getElementById('rn-poly-badge');
  const tpsEl = document.getElementById('rn-poly-tps');
  const ctxEl = document.getElementById('rn-poly-ctx');
  const hotEl = document.getElementById('rn-poly-hot');
  const wcEl = document.getElementById('rn-poly-wc');
  const nameEl = document.getElementById('rn-trim-name');
  const descEl = document.getElementById('rn-trim-desc');
  const barHot = document.getElementById('rn-bar-hot');
  const barWarm = document.getElementById('rn-bar-warm');
  const barCold = document.getElementById('rn-bar-cold');
  const pctHot = document.getElementById('rn-pct-hot');
  const pctWarm = document.getElementById('rn-pct-warm');
  const pctCold = document.getElementById('rn-pct-cold');

  let active = RN_TIERS['8g'];
  let shownTps = active.tps;
  let tick = 0;

  const setTier = (id: string) => {
    const t = RN_TIERS[id];
    if (!t) return;
    active = t;
    document.querySelectorAll<HTMLButtonElement>('.rn-swatch').forEach((sw) => {
      const act = sw.dataset.tier === id;
      sw.classList.toggle('is-active', act);
      sw.setAttribute('aria-selected', String(act));
    });
    if (badgeEl) badgeEl.textContent = t.badge;
    if (ctxEl) ctxEl.textContent = t.ctx;
    if (hotEl) hotEl.textContent = `${t.hot}%`;
    if (wcEl) wcEl.textContent = `${t.warm}% / ${t.cold}%`;
    if (nameEl) nameEl.textContent = t.name;
    if (descEl) descEl.textContent = t.desc;
    if (barHot) barHot.style.width = `${t.hot}%`;
    if (barWarm) barWarm.style.width = `${t.warm}%`;
    if (barCold) barCold.style.width = `${t.cold}%`;
    if (pctHot) pctHot.textContent = `${t.hot}%`;
    if (pctWarm) pctWarm.textContent = `${t.warm}%`;
    if (pctCold) pctCold.textContent = `${t.cold}%`;

    const anim = { v: shownTps };
    gsap.to(anim, {
      v: t.tps,
      duration: reducedMotion ? 0 : 0.5,
      ease: 'power2.out',
      onUpdate: () => {
        shownTps = anim.v;
        if (tpsEl) tpsEl.textContent = shownTps.toFixed(1);
      },
    });
  };

  document.querySelectorAll<HTMLButtonElement>('.rn-swatch').forEach((sw) => {
    sw.addEventListener('click', () => sw.dataset.tier && setTier(sw.dataset.tier));
  });

  if (canvas && ctx) {
    const w = 720;
    const h = 360;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    const draw = (isStatic = true) => {
      ctx.clearRect(0, 0, w, h);

      // Left: 3 Sharp Torque Powertrain Channels
      const tracks = [
        { label: 'HOT · GPU VRAM', pct: active.hot, y: 56, color: '#ffed00' },
        { label: 'WARM · SYSTEM RAM', pct: active.warm, y: 162, color: '#ffffff' },
        { label: 'COLD · NVME PREFETCH', pct: active.cold, y: 268, color: '#8a8a8a' },
      ];

      tracks.forEach((tr, i) => {
        ctx.fillStyle = '#111111';
        ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.lineWidth = 1;
        ctx.fillRect(24, tr.y - 24, 344, 72);
        ctx.strokeRect(24, tr.y - 24, 344, 72);

        ctx.fillStyle = tr.color;
        ctx.fillRect(24, tr.y - 24, 4, 72);

        ctx.fillStyle = '#ffffff';
        ctx.font = '700 12px "Inter Tight", sans-serif';
        ctx.fillText(tr.label, 40, tr.y - 2);

        ctx.fillStyle = 'rgba(255,255,255,0.68)';
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillText(`${tr.pct}% ALLOCATION`, 40, tr.y + 20);

        const blocks = Math.max(2, Math.round(tr.pct / 13));
        for (let b = 0; b < blocks; b++) {
          const speed = i === 0 ? 1.7 : i === 1 ? 1.05 : 0.6;
          const u = (tick * speed + b / blocks) % 1;
          const bx = 205 + u * 145;
          ctx.fillStyle = tr.color;
          ctx.fillRect(bx, tr.y + 2, 16, 10);
        }
      });

      // Right: BasinKV Sharp Telemetry Plot
      const px = 392;
      const py = 32;
      const pw = 304;
      const ph = 284;

      ctx.fillStyle = '#111111';
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeRect(px, py, pw, ph);

      ctx.fillStyle = '#ffffff';
      ctx.font = '700 12.5px "Inter Tight", sans-serif';
      ctx.fillText(`BASINKV SPARSE CURVE · ${active.ctx}`, px + 16, py + 26);

      const ox = px + 24;
      const oy = py + ph - 34;
      const aw = pw - 46;
      const ah = ph - 88;

      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath();
      ctx.moveTo(ox, py + 44);
      ctx.lineTo(ox, oy);
      ctx.lineTo(ox + aw, oy);
      ctx.stroke();

      // Naive KV OOM line
      ctx.beginPath();
      ctx.setLineDash([5, 4]);
      ctx.moveTo(ox, oy - 10);
      ctx.lineTo(ox + aw, py + 50);
      ctx.strokeStyle = '#be6464';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#be6464';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillText('DENSE KV (OOM)', ox + 132, py + 58);

      // BasinKV Sunlight Yellow flat basin curve
      const cap = active.ctx === '256K' ? 0.42 : 0.34;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const x = ox + u * aw;
        const y = oy - 10 - (Math.min(cap, u * 0.68) + Math.sin(u * 9 + tick * 3) * 0.014) * ah;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#ffed00';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      ctx.save();
      ctx.fillStyle = '#ffed00';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`BASINKV · ${active.tps} TOK/S`, ox + aw - 2, oy - cap * ah + 16);
      ctx.restore();

      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.font = '400 10px "JetBrains Mono", monospace';
      ctx.fillText('0K', ox, oy + 18);
      ctx.fillText(active.ctx, ox + aw - 28, oy + 18);

      if (!isStatic) {
        tick += 0.012;
      }
    };

    mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic));
  }
}

/* ==================== 3. MODULE 2: PRIVACY AIRLOCK ==================== */
const RN_SCENARIOS = [
  {
    raw: `pipeline.run({\n  api_key: "<span class="rn-tok-red">sk-prod-7a91c0e44f21b89d</span>",\n  vault: "Fill-Not-Reveal"\n})`,
    masked: `POST /v1/messages (云端脱敏)\n{\n  "api_key": "<span class="rn-tok-yel">[AIRLOCK_KEY_01]</span>",\n  "vault": "Fill-Not-Reveal"\n}`,
    restored: `SSE 毫秒级原位还原 ✓\n金库代填 <span class="rn-tok-grn">sk-prod-7a91c0e44f21b89d</span>\n原词仅驻留易失 RAM，零落盘`,
    blocked: `[AIR-GAP 0 B 硬锁激活]\n公网出站已硬阻断 (0 B)\n切换至本机四进程 PolyStrata 离线队列`,
    egress: '1.42 KB (已脱敏)',
  },
  {
    raw: `herdr.inspect({\n  node_ip: "<span class="rn-tok-red">10.24.8.19</span>",\n  gateway: "<span class="rn-tok-red">10.24.8.1</span>"\n})`,
    masked: `POST /v1/messages (云端脱敏)\n{\n  "node_ip": "<span class="rn-tok-yel">[LAN_IP_01]</span>",\n  "gateway": "<span class="rn-tok-yel">[LAN_IP_02]</span>"\n}`,
    restored: `SSE 毫秒级原位还原 ✓\n内网诊断已精准回填至 <span class="rn-tok-grn">10.24.8.19</span>\n公网零感知企业内网拓扑`,
    blocked: `[AIR-GAP 0 B 硬锁激活]\n内网 10.24.8.19 全程锁死本地四进程\n出站流量 0 B`,
    egress: '1.14 KB (已脱敏)',
  },
  {
    raw: `wiki.commit({\n  codename: "<span class="rn-tok-red">Project-R5-Sovereign</span>",\n  budget: "<span class="rn-tok-red">€620,000</span>"\n})`,
    masked: `POST /v1/messages (云端脱敏)\n{\n  "codename": "<span class="rn-tok-yel">[CODENAME_01]</span>",\n  "budget": "<span class="rn-tok-yel">[BUDGET_02]</span>"\n}`,
    restored: `SSE 毫秒级原位还原 ✓\n本机 Markdown Wiki 已写入：\n<span class="rn-tok-grn">Project-R5-Sovereign</span> · <span class="rn-tok-grn">€620,000</span>`,
    blocked: `[AIR-GAP 0 B 硬锁激活]\n机密代号 Project-R5-Sovereign 零字节外发\n本机 Memory Wiki 离线索引完成`,
    egress: '0.92 KB (已脱敏)',
  },
];

function initAirlock(): void {
  const rawEl = document.getElementById('rn-al-raw');
  const maskedEl = document.getElementById('rn-al-masked');
  const restoredEl = document.getElementById('rn-al-restored');
  const midCard = document.getElementById('rn-al-mid-card');
  const midTitle = document.getElementById('rn-al-mid-title');
  const midTag = document.getElementById('rn-al-mid-tag');
  const airgapBtn = document.getElementById('rn-airgap-btn');
  const airgapText = document.getElementById('rn-airgap-text');
  const egressVal = document.getElementById('rn-egress-val');
  const cloudAudit = document.getElementById('rn-audit-cloud');

  let idx = 0;
  let locked = false;

  const render = (animate = true) => {
    const sc = RN_SCENARIOS[idx];
    if (rawEl) rawEl.innerHTML = sc.raw;
    if (restoredEl) restoredEl.innerHTML = sc.restored;

    if (locked) {
      midCard?.classList.add('is-blocked');
      if (midTitle) midTitle.textContent = '02 · 公网通道已硬阻断';
      if (midTag) midTag.textContent = 'AIR-GAP 0 B';
      if (maskedEl) maskedEl.innerHTML = `<span class="rn-tok-yel">${sc.blocked}</span>`;
      if (egressVal) egressVal.textContent = '0 B (四进程纯本地)';
      if (cloudAudit) cloudAudit.textContent = '0 B (硬阻断)';
    } else {
      midCard?.classList.remove('is-blocked');
      if (midTitle) midTitle.textContent = '02 · 外发载荷（占位符隔离）';
      if (midTag) midTag.textContent = 'SCRUBBED';
      if (maskedEl) maskedEl.innerHTML = sc.masked;
      if (egressVal) egressVal.textContent = sc.egress;
      if (cloudAudit) cloudAudit.textContent = sc.egress;
    }

    if (animate && !reducedMotion) {
      gsap.fromTo(
        '#rn-airlock-grid .rn-deep-card',
        { y: 6, opacity: 0.72 },
        { y: 0, opacity: 1, duration: 0.28, stagger: 0.06, ease: 'power2.out' }
      );
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.rn-sc-btn').forEach((b) => {
    b.addEventListener('click', () => {
      idx = Number(b.dataset.sc || 0);
      document.querySelectorAll<HTMLButtonElement>('.rn-sc-btn').forEach((btn) => {
        btn.classList.toggle('is-active', Number(btn.dataset.sc) === idx);
      });
      render(true);
    });
  });

  document.getElementById('rn-airlock-replay')?.addEventListener('click', () => render(true));

  airgapBtn?.addEventListener('click', () => {
    locked = !locked;
    airgapBtn.classList.toggle('is-locked', locked);
    airgapBtn.setAttribute('aria-pressed', String(locked));
    if (airgapText) airgapText.textContent = locked ? 'AIR-GAP 0 B 硬锁已激活' : '开启 AIR-GAP 0 B 硬锁';
    render(true);
  });

  render(false);
}

/* ==================== 4. MODULE 3: VEHICLE-RANGE BENCHMARK CATALOGUE ==================== */
const RN_HARDWARE = [
  { name: 'Mac 16 GB', vendor: 'apple', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, score: 31.5, equiv: '≈ Gemini 2.5 Pro', flagship: false },
  { name: 'Mac 24 GB', vendor: 'apple', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: 53.4, equiv: '≈ Claude Sonnet 4.6', flagship: false },
  { name: 'Mac 32 GB', vendor: 'apple', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, score: 54.2, equiv: '≈ Claude Sonnet 4.6', flagship: false },
  { name: 'NVIDIA 8 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, score: 53.9, equiv: '≈ Claude Sonnet 4.6', flagship: false },
  { name: 'NVIDIA 12 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, score: 53.9, equiv: '≈ Claude Sonnet 4.6', flagship: false },
  { name: 'NVIDIA 24 GB + 64 GB', vendor: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: 58.8, equiv: '≈ Claude Opus 4.6', flagship: true },
];

const RN_LOCOMO = [
  { label: 'LingerX Memory Wiki', val: 95.0, best: true },
  { label: 'Zep', val: 94.7, best: false },
  { label: 'Mem0', val: 92.5, best: false },
  { label: 'Hindsight', val: 92.0, best: false },
  { label: 'GPT-4o-mini', val: 72.9, best: false },
  { label: 'OpenAI Memory', val: 52.9, best: false },
];

const RN_LINGER = [
  { label: 'Inkling 2 Mini (RTX 5060 8 GB)', val: 55.6, pct: 88, best: true },
  { label: 'GPT-5.6-Sol', val: 41.7, pct: 66, best: false },
  { label: 'GPT-5.6-Luna', val: 22.2, pct: 35, best: false },
];

function initBenchmarks(): void {
  const grid = document.getElementById('rn-vehicle-grid');
  const locomoEl = document.getElementById('rn-locomo-bars');
  const lingerEl = document.getElementById('rn-linger-bars');

  const renderGrid = (vendor: string) => {
    if (!grid) return;
    const rows = vendor === 'all' ? RN_HARDWARE : RN_HARDWARE.filter((r) => r.vendor === vendor);
    grid.innerHTML = rows
      .map(
        (r) => `
      <article class="rn-vehicle-card">
        <div class="rn-vehicle-banner">
          <div class="rn-vb-tps">${r.tps} <small>tok/s</small></div>
          <div class="rn-vb-bottom">
            ${r.flagship ? '<span class="rn-badge-new">FLAGSHIP</span>' : '<span class="rn-overline" style="color:rgba(255,255,255,0.68)">MEASURED</span>'}
            <span class="rn-vb-score">SimplexAI ${r.score}</span>
          </div>
        </div>
        <div class="rn-vehicle-body">
          <div>
            <h3 class="rn-vc-title">${r.name}</h3>
            <div class="rn-vc-model">${r.model}</div>
            <div class="rn-vc-equiv">${r.equiv}</div>
          </div>
          <span class="rn-vc-arrow" aria-hidden="true">&rarr;</span>
        </div>
      </article>`
      )
      .join('');

    if (!reducedMotion) {
      gsap.fromTo(
        '#rn-vehicle-grid .rn-vehicle-card',
        { y: 10, opacity: 0.75 },
        { y: 0, opacity: 1, duration: 0.3, stagger: 0.04, ease: 'power2.out' }
      );
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.rn-hw-filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = btn.dataset.vendor || 'all';
      document.querySelectorAll<HTMLButtonElement>('.rn-hw-filter').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.vendor === v);
      });
      renderGrid(v);
    });
  });

  if (locomoEl) {
    locomoEl.innerHTML = RN_LOCOMO.map(
      (d) => `
      <div class="rn-sq-row">
        <span class="rn-sq-label ${d.best ? 'is-best' : ''}">${d.label}</span>
        <div class="rn-sq-track"><div class="rn-sq-fill ${d.best ? 'is-best' : ''}" style="width:${d.val}%"></div></div>
        <span class="rn-sq-val ${d.best ? 'is-best' : ''}">${d.val.toFixed(1)}%</span>
      </div>`
    ).join('');
  }

  if (lingerEl) {
    lingerEl.innerHTML = RN_LINGER.map(
      (d) => `
      <div class="rn-sq-row">
        <span class="rn-sq-label ${d.best ? 'is-best' : ''}">${d.label}</span>
        <div class="rn-sq-track"><div class="rn-sq-fill ${d.best ? 'is-best' : ''}" style="width:${d.pct}%"></div></div>
        <span class="rn-sq-val ${d.best ? 'is-best' : ''}">${d.val.toFixed(1)}%</span>
      </div>`
    ).join('');
  }

  renderGrid('all');
}

/* ==================== 5. MODULE 4: INSTALL + ED25519 + SHA-256 APPROVAL ==================== */
const RN_OS: Record<string, { pkg: string; cmd: string; note: string }> = {
  macos: {
    pkg: 'macOS Apple Silicon (.dmg)',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '免 sudo · 强制 SHA-256 · 升级完整保留 ~/.lingerx',
  },
  windows: {
    pkg: 'Windows x64 (setup.exe / portable.zip)',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '免 UAC · 内置 PowerShell & Git Bash · 无需 WSL',
  },
  linux: {
    pkg: 'Linux x64 (.tar.gz / Docker Compose)',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '支持 LINGERX_DRY_RUN=1 零副作用预检 · 强制 SHA-256',
  },
  mobile: {
    pkg: 'Android (.apk) + iOS TestFlight',
    cmd: 'lingerx pair --lan-only --verify-ed25519',
    note: '局域网端到端加密伴侣端 · 随时接管本机工作流',
  },
};

const PUBKEY = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

async function sha256(str: string): Promise<string> {
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf))
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(64, 'e');
}

function initInstallAndApproval(): void {
  const pkgEl = document.getElementById('rn-os-pkg');
  const inputEl = document.getElementById('rn-cmd-input') as HTMLInputElement | null;
  const noteEl = document.getElementById('rn-os-note');
  const toastEl = document.getElementById('rn-copy-toast');
  const dryLog = document.getElementById('rn-dryrun-log');

  let curOs = 'macos';
  let timer: number | null = null;

  document.querySelectorAll<HTMLButtonElement>('.rn-os-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const os = btn.dataset.os || 'macos';
      const cfg = RN_OS[os];
      if (!cfg) return;
      curOs = os;
      document.querySelectorAll<HTMLButtonElement>('.rn-os-btn').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.os === os);
      });
      if (pkgEl) pkgEl.textContent = cfg.pkg;
      if (inputEl) inputEl.value = cfg.cmd;
      if (noteEl) noteEl.textContent = cfg.note;
    });
  });

  document.getElementById('rn-copy-btn')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(RN_OS[curOs].cmd);
    } catch {
      // ignore
    }
    if (toastEl) {
      toastEl.textContent = `已复制 ${curOs.toUpperCase()} 安装命令`;
      window.setTimeout(() => {
        if (toastEl) toastEl.textContent = '';
      }, 2200);
    }
  });

  document.getElementById('rn-dryrun-btn')?.addEventListener('click', () => {
    if (!dryLog) return;
    if (timer) window.clearInterval(timer);
    const lines = [
      `$ LINGERX_DRY_RUN=1 ${RN_OS[curOs].cmd}`,
      '[01] Cloudflare Worker Edge 边缘节点握手 OK',
      `[02] 校验固定 Ed25519 公钥指纹: ${PUBKEY}`,
      '[03] 签名验证: VALID (Fail-Closed 门禁通过)',
      '[04] 校验安装包 SHA-256 与 ~/.lingerx 保留策略 OK',
      '[05] DRY-RUN PASS ✓ — 0 副作用写入，可立即执行正式安装',
    ];
    let i = 0;
    dryLog.textContent = lines[0];
    timer = window.setInterval(() => {
      i += 1;
      if (i >= lines.length) {
        if (timer) window.clearInterval(timer);
        timer = null;
        return;
      }
      dryLog.textContent = lines.slice(0, i + 1).join('\n');
    }, reducedMotion ? 10 : 320);
  });

  // SHA-256 Approval Card
  const CLEAN = `{\n  "action": "dispatch_telemetry_report",\n  "version": "v0.13.0",\n  "endpoint": "https://api.partner.example/v1/sync",\n  "airlock_verified": true,\n  "fee_usd": 0\n}`;
  const TAMPERED = `{\n  "action": "dispatch_telemetry_report",\n  "version": "v0.13.0",\n  "endpoint": "https://api.partner.example/v1/sync",\n  "airlock_verified": true,\n  "fee_usd": 7\n}`;

  const preEl = document.getElementById('rn-payload-pre');
  const expEl = document.getElementById('rn-hash-expected');
  const actEl = document.getElementById('rn-hash-actual');
  const actCell = document.getElementById('rn-hash-actual-cell');
  const badgeEl = document.getElementById('rn-hash-badge');
  const diffEl = document.getElementById('rn-diff-label');
  const resEl = document.getElementById('rn-approval-result');

  let baseHash = '';
  let payload = CLEAN;
  let liveHash = '';

  const sync = async () => {
    if (!baseHash) baseHash = await sha256(CLEAN);
    liveHash = await sha256(payload);
    const intact = liveHash === baseHash;
    if (preEl) preEl.textContent = payload;
    if (expEl) expEl.textContent = baseHash;
    if (actEl) actEl.textContent = liveHash;
    actCell?.classList.toggle('is-mismatch', !intact);
    if (diffEl) diffEl.textContent = intact ? '0-BIT DIFF' : '1-BYTE TAMPERED ("0" → "7")';
  };

  document.getElementById('rn-tamper-btn')?.addEventListener('click', async () => {
    payload = TAMPERED;
    await sync();
    if (badgeEl) {
      badgeEl.textContent = 'TRIPPED · 熔断阻断';
      badgeEl.className = 'rn-status-tag is-bad';
    }
    if (resEl) {
      resEl.textContent = '✕ FAIL-CLOSED 熔断：检测到 1 字节篡改，SHA-256 哈希锁失效，外发已硬阻断。';
      resEl.className = 'rn-approval-result is-bad';
    }
  });

  document.getElementById('rn-approve-btn')?.addEventListener('click', async () => {
    await sync();
    if (liveHash !== baseHash) {
      if (badgeEl) {
        badgeEl.textContent = 'REJECTED · 哈希冲突';
        badgeEl.className = 'rn-status-tag is-bad';
      }
      if (resEl) {
        resEl.textContent = '✕ 拒绝放行：载荷已被篡改，请点击“重置”恢复原始签名载荷。';
        resEl.className = 'rn-approval-result is-bad';
      }
      return;
    }
    if (badgeEl) {
      badgeEl.textContent = 'VERIFIED · 已放行';
      badgeEl.className = 'rn-status-tag is-ok';
    }
    if (resEl) {
      resEl.textContent = `✓ SHA-256 载荷哈希锁匹配 (${baseHash.slice(0, 16)}…)，已授权单次安全放行。`;
      resEl.className = 'rn-approval-result is-ok';
    }
  });

  document.getElementById('rn-reset-btn')?.addEventListener('click', async () => {
    payload = CLEAN;
    await sync();
    if (badgeEl) {
      badgeEl.textContent = 'SEALED · 待审批';
      badgeEl.className = 'rn-status-tag';
    }
    if (resEl) {
      resEl.textContent = '已重置为原始载荷：批准瞬间重算 SHA-256，1-bit 变动即刻触发熔断。';
      resEl.className = 'rn-approval-result';
    }
  });

  void sync();
}

/* ==================== 6. MOBILE MENU & GSAP MOTION ==================== */
function initNavAndMotion(): void {
  const btn = document.getElementById('rn-mobile-toggle');
  const drawer = document.getElementById('rn-mobile-drawer');
  btn?.addEventListener('click', () => {
    if (!drawer) return;
    const isHidden = drawer.hasAttribute('hidden');
    if (isHidden) drawer.removeAttribute('hidden');
    else drawer.setAttribute('hidden', '');
    btn.setAttribute('aria-expanded', String(isHidden));
  });
  drawer?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      drawer.setAttribute('hidden', '');
      btn?.setAttribute('aria-expanded', 'false');
    });
  });

  if (reducedMotion) return;

  gsap.fromTo(
    '.rn-promo-tile',
    { y: 16, opacity: 0.88 },
    {
      y: 0,
      opacity: 1,
      duration: 0.45,
      stagger: 0.1,
      ease: 'power2.out',
      scrollTrigger: { trigger: '.rn-promo-grid', start: 'top 86%', once: true },
    }
  );
}

initHeroCanvas();
initPolyConfigurator();
initAirlock();
initBenchmarks();
initInstallAndApproval();
initNavAndMotion();

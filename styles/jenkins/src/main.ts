import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop, createVisibleInterval } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==================== 1. HERO CANVAS: JENKINS RED MEDALLION × POLYSTRATA ENGINE ==================== */
function initHeroCanvas(): void {
  const canvas = document.getElementById('jk-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const size = 400;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  ctx.scale(dpr, dpr);

  const cx = size / 2;
  const cy = size / 2;

  interface OrbitToken {
    ring: number;
    angle: number;
    speed: number;
    color: string;
    r: number;
  }

  const tokens: OrbitToken[] = [
    { ring: 118, angle: 0.2, speed: 0.011, color: '#006cf6', r: 5.5 },
    { ring: 118, angle: 2.3, speed: 0.011, color: '#168bb9', r: 4.5 },
    { ring: 118, angle: 4.4, speed: 0.011, color: '#ffffff', r: 4.2 },
    { ring: 152, angle: 1.0, speed: -0.008, color: '#006cf6', r: 5 },
    { ring: 152, angle: 3.1, speed: -0.008, color: '#d33833', r: 5.5 },
    { ring: 152, angle: 5.2, speed: -0.008, color: '#168bb9', r: 4.5 },
    { ring: 178, angle: 0.7, speed: 0.005, color: '#476485', r: 3.8 },
    { ring: 178, angle: 3.8, speed: 0.005, color: '#006cf6', r: 4 },
  ];

  const stages = [
    { label: 'VRAM', angle: -Math.PI / 2 },
    { label: 'RAM', angle: -Math.PI / 2 + (Math.PI * 2) / 3 },
    { label: 'NVMe', angle: -Math.PI / 2 + (Math.PI * 4) / 3 },
  ];

  let t = 0;

  mountCanvasLoop(canvas, ({ isStatic }) => {
    ctx.clearRect(0, 0, size, size);

    // Subtle blueprint concentric ticks
    ctx.save();
    ctx.strokeStyle = '#e5e6e8';
    ctx.lineWidth = 1;
    [118, 152, 178].forEach((radius, idx) => {
      ctx.beginPath();
      ctx.setLineDash(idx === 1 ? [6, 5] : [2, 5]);
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.restore();

    // Signature Jenkins crimson mascot disc
    const discR = 86;
    const grad = ctx.createRadialGradient(cx - 24, cy - 26, 12, cx, cy, discR);
    grad.addColorStop(0, '#e34c42');
    grad.addColorStop(1, '#c72c27');
    ctx.beginPath();
    ctx.arc(cx, cy, discR, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Inner precision white dashed ring
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.18);
    ctx.beginPath();
    ctx.arc(0, 0, 72, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([8, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Central butler-badge monogram & live heartbeat bar
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LX', cx, cy - 10);

    // Live pipeline wave inside medallion
    ctx.beginPath();
    for (let i = -36; i <= 36; i += 3) {
      const yOff = Math.sin(i * 0.18 + t * 3.2) * 5.5 + 28;
      if (i === -36) ctx.moveTo(cx + i, cy + yOff);
      else ctx.lineTo(cx + i, cy + yOff);
    }
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Three tier stage nodes (VRAM / RAM / NVMe)
    stages.forEach((st, idx) => {
      const a = st.angle + Math.sin(t * 0.6 + idx) * 0.04;
      const sx = cx + Math.cos(a) * 152;
      const sy = cy + Math.sin(a) * 152;

      // Connector beam to central disc
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * discR, cy + Math.sin(a) * discR);
      ctx.lineTo(sx, sy);
      ctx.strokeStyle = 'rgba(0, 108, 246, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Node capsule
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#d4dbe4';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(sx, sy, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#000c1a';
      ctx.font = '600 10.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(st.label, sx, sy);
    });

    // Orbiting routing tokens
    tokens.forEach((tok) => {
      if (!isStatic) tok.angle += tok.speed;
      const tx = cx + Math.cos(tok.angle) * tok.ring;
      const ty = cy + Math.sin(tok.angle) * tok.ring;
      ctx.beginPath();
      ctx.arc(tx, ty, tok.r, 0, Math.PI * 2);
      ctx.fillStyle = tok.color;
      ctx.fill();
      if (tok.color === '#ffffff') {
        ctx.strokeStyle = '#006cf6';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    });

    if (!isStatic) {
      t += 0.016;
    }
  });

  // Telemetry ticker
  const readout = document.getElementById('jk-hero-telemetry');
  const lines = [
    'BUILD #0.13.0 · 125B LOCAL · 0 B CLOUD LEAK',
    'POLYSTRATA · RTX 3060 12 GB · 45.5 TOK/S',
    'LOCOMO WIKI · 95.0% MEMORY ACCURACY',
    'ED25519 EDGE · FAIL-CLOSED VERIFIED',
  ];
  let idx = 0;
  if (readout) {
    createVisibleInterval(
      readout,
      () => {
        idx = (idx + 1) % lines.length;
        readout.textContent = lines[idx];
      },
      3400
    );
  }
}

/* ==================== 2. CAROUSEL BAND (Orange-Red Mesh + 3 Slides) ==================== */
function initCarousel(): void {
  const bg = document.getElementById('jk-carousel-bg') as HTMLCanvasElement | null;
  if (bg) {
    const ctx = bg.getContext('2d');
    if (ctx) {
      const resize = () => {
        bg.width = bg.clientWidth || 1200;
        bg.height = bg.clientHeight || 432;
      };

      let frame = 0;
      mountCanvasLoop(
        bg,
        ({ isStatic }) => {
          const w = bg.width;
          const h = bg.height;
          ctx.clearRect(0, 0, w, h);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
          ctx.lineWidth = 1;
          const cols = 10;
          const rows = 5;
          for (let r = 0; r <= rows; r++) {
            ctx.beginPath();
            for (let c = 0; c <= cols; c++) {
              const x = (w / cols) * c;
              const y = (h / rows) * r + Math.sin(c * 0.7 + r * 0.9 + frame * 0.015) * 14;
              if (c === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }
          if (!isStatic) {
            frame += 1;
          }
        },
        { onResize: resize }
      );
    }
  }

  const slides = Array.from(document.querySelectorAll<HTMLElement>('.jk-slide'));
  const indicators = Array.from(document.querySelectorAll<HTMLButtonElement>('.jk-indicator'));
  const prevBtn = document.getElementById('jk-slide-prev');
  const nextBtn = document.getElementById('jk-slide-next');
  let current = 0;

  const goTo = (index: number) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('is-active', i === current));
    indicators.forEach((btn, i) => btn.classList.toggle('is-active', i === current));
  };

  prevBtn?.addEventListener('click', () => goTo(current - 1));
  nextBtn?.addEventListener('click', () => goTo(current + 1));
  indicators.forEach((btn) => {
    btn.addEventListener('click', () => goTo(Number(btn.dataset.goto || 0)));
  });

  const carouselEl = bg?.closest('section') ?? bg ?? slides[0] ?? null;
  createVisibleInterval(carouselEl, () => goTo(current + 1), 7200);
}

/* ==================== 3. MODULE 1: POLYSTRATA + BASINKV ROUTING WORKBENCH ==================== */
interface PolyTier {
  id: string;
  label: string;
  model: string;
  tps: number;
  tpsRange: string;
  ctx: string;
  hot: number;
  warm: number;
  cold: number;
  vramSpec: string;
  kvMode: string;
}

const POLY_TIERS: Record<string, PolyTier> = {
  'tier-8g': {
    id: 'tier-8g',
    label: 'Qwen4-35B-A3B · 消费级 8 GB VRAM',
    model: 'Qwen4-35B-A3B',
    tps: 88.4,
    tpsRange: '82–94 tok/s @ 128K',
    ctx: '128K',
    hot: 64,
    warm: 28,
    cold: 8,
    vramSpec: '8 GB VRAM',
    kvMode: 'BasinKV-Sparse (128K)',
  },
  'tier-12g': {
    id: 'tier-12g',
    label: 'Qwen3.8-Flash-Next (125B) · RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B)',
    tps: 45.5,
    tpsRange: '45.5 tok/s · 125B Claude 级模型',
    ctx: '128K',
    hot: 42,
    warm: 46,
    cold: 12,
    vramSpec: 'RTX 3060 12 GB + 64 GB RAM',
    kvMode: 'PolyStrata 3-Tier Offload',
  },
  'tier-24g': {
    id: 'tier-24g',
    label: 'RTX 4090 D 24 GB · BasinKV 256K + DFlash2 投机解码',
    model: 'Qwen4 / Flash-Next + DFlash2',
    tps: 399.0,
    tpsRange: '131–191 tok/s @ 256K · DFlash2 峰值 399 tok/s',
    ctx: '256K',
    hot: 86,
    warm: 12,
    cold: 2,
    vramSpec: 'RTX 4090 D 24 GB',
    kvMode: 'BasinKV 256K + DFlash2 Speculative',
  },
  'tier-m5': {
    id: 'tier-m5',
    label: 'Apple M5 Ultra · 统一内存 256K 长上下文',
    model: 'Qwen4-35B-A3B / 125B Unified',
    tps: 105.0,
    tpsRange: '稳定 105 tok/s @ 256K',
    ctx: '256K',
    hot: 78,
    warm: 20,
    cold: 2,
    vramSpec: 'Apple M5 Ultra Unified',
    kvMode: 'BasinKV Unified 256K',
  },
};

function initPolyStrata(): void {
  const canvas = document.getElementById('jk-poly-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') || null;
  const modelEl = document.getElementById('poly-model-name');
  const tpsEl = document.getElementById('poly-tps');
  const ctxEl = document.getElementById('poly-ctx');
  const hotPct = document.getElementById('poly-hot-pct');
  const warmPct = document.getElementById('poly-warm-pct');
  const coldPct = document.getElementById('poly-cold-pct');
  const hotBar = document.getElementById('poly-hot-bar');
  const warmBar = document.getElementById('poly-warm-bar');
  const coldBar = document.getElementById('poly-cold-bar');
  const lingerfileEl = document.getElementById('poly-lingerfile');

  let activeTier = POLY_TIERS['tier-8g'];
  let displayedTps = activeTier.tps;
  let phase = 0;
  let polyLoop: ReturnType<typeof mountCanvasLoop> | null = null;

  const setTier = (tierId: string) => {
    const tier = POLY_TIERS[tierId];
    if (!tier) return;
    activeTier = tier;

    document.querySelectorAll<HTMLButtonElement>('.jk-tier-btn').forEach((btn) => {
      const isAct = btn.dataset.tier === tierId;
      btn.classList.toggle('is-active', isAct);
      btn.classList.toggle('jk-btn-primary', isAct);
      btn.classList.toggle('jk-btn-secondary', !isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });

    document.querySelectorAll<HTMLButtonElement>('.jk-toc-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tier === tierId);
    });

    if (modelEl) modelEl.textContent = tier.label;
    if (ctxEl) ctxEl.textContent = tier.ctx;
    if (hotPct) hotPct.textContent = `${tier.hot}%`;
    if (warmPct) warmPct.textContent = `${tier.warm}%`;
    if (coldPct) coldPct.textContent = `${tier.cold}%`;
    if (hotBar) hotBar.style.width = `${tier.hot}%`;
    if (warmBar) warmBar.style.width = `${tier.warm}%`;
    if (coldBar) coldBar.style.width = `${tier.cold}%`;

    if (lingerfileEl) {
      lingerfileEl.innerHTML = `pipeline {\n  runtime <span class="jk-str">'PolyStrata v0.13.0'</span>  <span class="jk-callout-inline">1</span>\n  model   <span class="jk-str">'${tier.model}'</span>\n  hardware { device: <span class="jk-str">'${tier.vramSpec}'</span>; context: <span class="jk-str">'${tier.ctx}'</span>; kv: <span class="jk-str">'${tier.kvMode}'</span> }  <span class="jk-callout-inline">2</span>\n  throughput <span class="jk-str">'${tier.tpsRange} · ¥0.00 cloud fee'</span>  <span class="jk-callout-inline">3</span>\n}`;
    }

    const counterObj = { val: displayedTps };
    gsap.to(counterObj, {
      val: tier.tps,
      duration: reducedMotion ? 0 : 0.6,
      ease: 'power2.out',
      onUpdate: () => {
        displayedTps = counterObj.val;
        if (tpsEl) tpsEl.textContent = displayedTps.toFixed(1);
      },
    });
    polyLoop?.redraw();
  };

  document.querySelectorAll<HTMLButtonElement>('.jk-tier-btn, .jk-toc-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.tier) setTier(btn.dataset.tier);
    });
  });

  if (canvas && ctx) {
    const w = 840;
    const h = 320;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    polyLoop = mountCanvasLoop(canvas, ({ isStatic }) => {
      ctx.clearRect(0, 0, w, h);

      // Left half: 3-tier MoE Expert Pipeline (Hot VRAM / Warm RAM / Cold NVMe)
      const lanes = [
        { name: 'Hot Experts · GPU VRAM', y: 64, pct: activeTier.hot, color: '#006cf6', tint: '#e5f0fe' },
        { name: 'Warm Experts · System RAM', y: 154, pct: activeTier.warm, color: '#476485', tint: '#eceff3' },
        { name: 'Cold Experts · NVMe Prefetch', y: 244, pct: activeTier.cold, color: '#969faf', tint: '#f2f3f3' },
      ];

      // Subtle vertical grid lines
      ctx.strokeStyle = '#eceff3';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < 470; gx += 54) {
        ctx.beginPath();
        ctx.moveTo(gx, 24);
        ctx.lineTo(gx, 294);
        ctx.stroke();
      }

      lanes.forEach((lane, idx) => {
        // Lane box
        ctx.fillStyle = lane.tint;
        ctx.fillRect(24, lane.y - 22, 430, 56);
        ctx.fillStyle = lane.color;
        ctx.fillRect(24, lane.y - 22, 4, 56);

        ctx.fillStyle = '#000c1a';
        ctx.font = '600 12.5px system-ui, sans-serif';
        ctx.fillText(lane.name, 38, lane.y - 4);

        ctx.fillStyle = '#476485';
        ctx.font = '500 11.5px SFMono-Regular, monospace';
        ctx.fillText(`${lane.pct}% active routing`, 38, lane.y + 16);

        // Moving expert packets proportional to lane percentage
        const count = Math.max(2, Math.round(lane.pct / 12));
        for (let p = 0; p < count; p++) {
          const speed = idx === 0 ? 1.8 : idx === 1 ? 1.15 : 0.65;
          const progress = ((phase * speed + p / count) % 1);
          const px = 215 + progress * 222;
          const py = lane.y + 5 + Math.sin(phase * 4 + p + idx) * 3;
          ctx.beginPath();
          ctx.roundRect(px, py - 7, 18, 14, 4);
          ctx.fillStyle = lane.color;
          ctx.fill();
        }
      });

      // Right half: BasinKV Sparse Context Offload Curve
      const chartX = 492;
      const chartY = 34;
      const chartW = 324;
      const chartH = 252;

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#e5e6e8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(chartX, chartY, chartW, chartH, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#000c1a';
      ctx.font = '650 13px system-ui, sans-serif';
      ctx.fillText(`BasinKV 稀疏显存占用曲线 (${activeTier.ctx})`, chartX + 16, chartY + 26);

      // Axes
      const ox = chartX + 34;
      const oy = chartY + chartH - 34;
      const aw = chartW - 56;
      const ah = chartH - 86;

      ctx.strokeStyle = '#d4dbe4';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ox, chartY + 46);
      ctx.lineTo(ox, oy);
      ctx.lineTo(ox + aw, oy);
      ctx.stroke();

      // Dense KV (naive OOM red dashed line)
      ctx.beginPath();
      ctx.setLineDash([5, 4]);
      ctx.moveTo(ox, oy - 12);
      ctx.lineTo(ox + aw, chartY + 52);
      ctx.strokeStyle = '#fd003c';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#fd003c';
      ctx.font = '500 10.5px SFMono-Regular, monospace';
      ctx.fillText('传统全量 KV (易 OOM)', ox + 116, chartY + 62);

      // BasinKV sparse flat basin curve (blue)
      ctx.beginPath();
      const ceiling = activeTier.ctx === '256K' ? 0.42 : 0.34;
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const x = ox + u * aw;
        const basin = Math.min(ceiling, u * 0.65) + Math.sin(u * 10 + phase * 3) * 0.015;
        const y = oy - 12 - basin * ah;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#006cf6';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      ctx.save();
      ctx.fillStyle = '#006cf6';
      ctx.font = '600 11px SFMono-Regular, monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`BasinKV 稳定驻留 · ${activeTier.tps} tok/s`, ox + aw - 2, oy - ceiling * ah + 14);
      ctx.restore();

      // X-axis context labels
      ctx.fillStyle = '#476485';
      ctx.font = '450 10.5px SFMono-Regular, monospace';
      ctx.fillText('0K', ox - 4, oy + 16);
      ctx.fillText(activeTier.ctx === '256K' ? '128K' : '64K', ox + aw / 2 - 12, oy + 16);
      ctx.fillText(activeTier.ctx, ox + aw - 24, oy + 16);

      if (!isStatic) {
        phase += 0.012;
      }
    });
  }
}

/* ==================== 4. MODULE 2: PRIVACY AIRLOCK & AIR-GAP 0 B ==================== */
interface AirlockScenario {
  rawHtml: string;
  maskedHtml: string;
  restoredHtml: string;
  localOnlyHtml: string;
  egress: string;
}

const AIRLOCK_SCENARIOS: AirlockScenario[] = [
  {
    rawHtml: `agent.call("deploy_audit", {\n  provider: "anthropic",\n  api_key: "<span class="jk-tok-secret">sk-ant-prod-9f2a88c1e7b04d31</span>",\n  repo: "linger-core-private"\n})`,
    maskedHtml: `POST /v1/messages (云端脱敏载荷)\n{\n  "provider": "anthropic",\n  "api_key": "<span class="jk-tok-mask">[AIRLOCK_KEY_01]</span>",\n  "repo": "<span class="jk-tok-mask">[AIRLOCK_REPO_02]</span>"\n}`,
    restoredHtml: `SSE 毫秒级原位还原完成 ✓\n已通过凭据金库代填 <span class="jk-tok-restored">sk-ant-prod-9f2a88c1e7b04d31</span>\n执行审计任务：linger-core-private\n(原词仅驻留易失 RAM，零落盘)`,
    localOnlyHtml: `[AIR-GAP 0 B 硬锁激活]\n公网出站 Socket 已被内核阻断 (0 B)\n已自动切换至本机 PolyStrata 推理队列：\n127.0.0.1:11434 → Qwen3.8-Flash-Next`,
    egress: '1.42 KB (已脱敏)',
  },
  {
    rawHtml: `herdr.diagnose({\n  db_host: "<span class="jk-tok-secret">10.24.8.19</span>",\n  redis_node: "<span class="jk-tok-secret">10.24.8.42:6379</span>",\n  cluster: "prod-shanghai-vpc"\n})`,
    maskedHtml: `POST /v1/messages (云端脱敏载荷)\n{\n  "db_host": "<span class="jk-tok-mask">[LAN_IP_01]</span>",\n  "redis_node": "<span class="jk-tok-mask">[LAN_IP_02]:6379</span>",\n  "cluster": "<span class="jk-tok-mask">[VPC_TAG_03]</span>"\n}`,
    restoredHtml: `SSE 毫秒级原位还原完成 ✓\n排查指令已原位恢复至内网节点 <span class="jk-tok-restored">10.24.8.19</span>\n与 <span class="jk-tok-restored">10.24.8.42:6379</span>\n公网未接触任何内网拓扑地址`,
    localOnlyHtml: `[AIR-GAP 0 B 硬锁激活]\n内网拓扑 10.24.8.19 全程锁死在本地四进程\n出站流量：0 B · 本地 Inkling 2 Mini 完成诊断`,
    egress: '1.18 KB (已脱敏)',
  },
  {
    rawHtml: `wiki.summarize({\n  codename: "<span class="jk-tok-secret">Project-Helios-Q4</span>",\n  budget: "<span class="jk-tok-secret">¥4,800,000</span>",\n  owner: "<span class="jk-tok-secret">vp-infra@corp.internal</span>"\n})`,
    maskedHtml: `POST /v1/messages (云端脱敏载荷)\n{\n  "codename": "<span class="jk-tok-mask">[CODENAME_01]</span>",\n  "budget": "<span class="jk-tok-mask">[AMOUNT_02]</span>",\n  "owner": "<span class="jk-tok-mask">[EMAIL_03]</span>"\n}`,
    restoredHtml: `SSE 毫秒级原位还原完成 ✓\n已写入本机纯文本 Markdown 记忆库：\n<span class="jk-tok-restored">Project-Helios-Q4</span> · 预算 <span class="jk-tok-restored">¥4,800,000</span>\n归档路径：~/.lingerx/wiki/helios.md`,
    localOnlyHtml: `[AIR-GAP 0 B 硬锁激活]\n机密项目 Project-Helios-Q4 零字节外发\n本机 Memory Wiki 离线索引完毕 (0 B Egress)`,
    egress: '0.96 KB (已脱敏)',
  },
];

function initAirlock(): void {
  const rawEl = document.getElementById('airlock-raw');
  const maskedEl = document.getElementById('airlock-masked');
  const restoredEl = document.getElementById('airlock-restored');
  const cloudBox = document.getElementById('airlock-cloud-box');
  const midTitle = document.getElementById('airlock-mid-title');
  const midTag = document.getElementById('airlock-mid-tag');
  const wire1 = document.getElementById('wire-label-1');
  const wire2 = document.getElementById('wire-label-2');
  const toggleBtn = document.getElementById('airgap-toggle');
  const airgapTitle = document.getElementById('airgap-title');
  const airgapSub = document.getElementById('airgap-sub');
  const egressBox = document.getElementById('airgap-egress');
  const egressBytes = document.getElementById('egress-bytes');
  const cloudAudit = document.querySelector<HTMLElement>('[data-cat="cloud"]');

  let scenarioIdx = 0;
  let airGapLocked = false;

  const renderScenario = (animate = true) => {
    const sc = AIRLOCK_SCENARIOS[scenarioIdx];
    if (rawEl) rawEl.innerHTML = sc.rawHtml;

    if (airGapLocked) {
      cloudBox?.classList.add('is-airgap-blocked');
      if (midTitle) midTitle.textContent = '公网出站已硬阻断 (Air-Gap 0 B)';
      if (midTag) midTag.textContent = 'FOUR-PROCESS LOCAL';
      if (maskedEl) maskedEl.innerHTML = `<span class="jk-tok-secret">${sc.localOnlyHtml}</span>`;
      if (restoredEl) restoredEl.innerHTML = sc.restoredHtml;
      wire1?.classList.add('is-cut');
      wire2?.classList.add('is-cut');
      if (wire1) wire1.textContent = '✕ 硬阻断 0 B';
      if (wire2) wire2.textContent = '本地回环 →';
      egressBox?.classList.add('is-zero');
      if (egressBytes) egressBytes.textContent = '0 B (四进程纯本地)';
      if (cloudAudit) {
        cloudAudit.textContent = '0 B (Air-Gap 阻断)';
        cloudAudit.classList.add('is-blocked');
      }
    } else {
      cloudBox?.classList.remove('is-airgap-blocked');
      if (midTitle) midTitle.textContent = '外发云端载荷（占位符隔离）';
      if (midTag) midTag.textContent = '零原词泄露';
      if (maskedEl) maskedEl.innerHTML = sc.maskedHtml;
      if (restoredEl) restoredEl.innerHTML = sc.restoredHtml;
      wire1?.classList.remove('is-cut');
      wire2?.classList.remove('is-cut');
      if (wire1) wire1.textContent = 'RAM 脱敏 →';
      if (wire2) wire2.textContent = 'SSE 还原 →';
      egressBox?.classList.remove('is-zero');
      if (egressBytes) egressBytes.textContent = sc.egress;
      if (cloudAudit) {
        cloudAudit.textContent = sc.egress;
        cloudAudit.classList.remove('is-blocked');
      }
    }

    if (animate && !reducedMotion) {
      gsap.fromTo(
        '#airlock-pipeline .jk-stage-box',
        { y: 6, opacity: 0.72 },
        { y: 0, opacity: 1, duration: 0.32, stagger: 0.08, ease: 'power2.out' }
      );
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.jk-scenario-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      scenarioIdx = Number(btn.dataset.scenario || 0);
      document.querySelectorAll<HTMLButtonElement>('.jk-scenario-btn').forEach((b) => {
        const active = Number(b.dataset.scenario) === scenarioIdx;
        b.classList.toggle('is-active', active);
        b.classList.toggle('jk-btn-primary', active);
        b.classList.toggle('jk-btn-secondary', !active);
      });
      renderScenario(true);
    });
  });

  document.getElementById('airlock-replay')?.addEventListener('click', () => renderScenario(true));

  toggleBtn?.addEventListener('click', () => {
    airGapLocked = !airGapLocked;
    toggleBtn.classList.toggle('is-locked', airGapLocked);
    toggleBtn.setAttribute('aria-pressed', String(airGapLocked));
    if (airgapTitle) airgapTitle.textContent = airGapLocked ? 'Air-Gap 0 B 硬锁：已开启' : 'Air-Gap 0 B 硬锁：已关闭';
    if (airgapSub) {
      airgapSub.textContent = airGapLocked
        ? '四进程纯本地离线模式 · 公网出站强制归零 0 B'
        : '当前模式：易失 RAM 双向脱敏 + 云端协同';
    }
    renderScenario(true);
  });

  renderScenario(false);
}

/* ==================== 5. MODULE 3: HARDWARE BENCHMARKS & LOCOMO 95% ==================== */
interface HardwareRow {
  hardware: string;
  vendor: 'apple' | 'nvidia';
  model: string;
  tps: number;
  score: number;
  tier: string;
}

const HARDWARE_ROWS: HardwareRow[] = [
  { hardware: 'Mac 16 GB', vendor: 'apple', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, score: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { hardware: 'Mac 24 GB', vendor: 'apple', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { hardware: 'Mac 32 GB', vendor: 'apple', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, score: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { hardware: 'NVIDIA 8 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { hardware: 'NVIDIA 12 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { hardware: 'NVIDIA 24 GB + 64 GB', vendor: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6' },
];

const LOCOMO_DATA = [
  { label: 'LingerX Memory Wiki', val: 95.0, best: true },
  { label: 'Zep', val: 94.7, best: false },
  { label: 'Mem0', val: 92.5, best: false },
  { label: 'Hindsight', val: 92.0, best: false },
  { label: 'GPT-4o-mini', val: 72.9, best: false },
  { label: 'OpenAI Memory', val: 52.9, best: false },
];

const LINGER_BENCH_DATA = [
  { label: 'Inkling 2 Mini (RTX 5060 8 GB)', val: 55.6, suffix: '55.6%', best: true },
  { label: 'GPT-5.6-Sol', val: 41.7, suffix: '41.7%', best: false },
  { label: 'GPT-5.6-Luna', val: 22.2, suffix: '22.2%', best: false },
];

function initBenchmarks(): void {
  const hwGrid = document.getElementById('jk-hw-grid');
  const locomoEl = document.getElementById('locomo-chart');
  const lingerEl = document.getElementById('linger-bench-chart');

  const renderHardware = (vendor: string) => {
    if (!hwGrid) return;
    const rows = vendor === 'all' ? HARDWARE_ROWS : HARDWARE_ROWS.filter((r) => r.vendor === vendor);
    hwGrid.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, Math.round((r.tps / 130) * 100));
        return `
        <article class="jk-hw-card">
          <div class="jk-hw-top">
            <span class="jk-hw-name">${r.hardware}</span>
            <span class="jk-hw-tier">${r.tier}</span>
          </div>
          <div class="jk-hw-model">${r.model}</div>
          <div class="jk-hw-stats">
            <span class="jk-hw-tps">${r.tps} <small>tok/s</small></span>
            <span class="jk-hw-score">SimplexAI <strong>${r.score}</strong></span>
          </div>
          <div class="jk-hw-bar-track">
            <div class="jk-hw-bar-fill" style="width:${pct}%"></div>
          </div>
        </article>`;
      })
      .join('');

    if (!reducedMotion) {
      gsap.fromTo(
        '#jk-hw-grid .jk-hw-card',
        { y: 10, opacity: 0.7 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.05, ease: 'power2.out' }
      );
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.jk-hw-filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = btn.dataset.vendor || 'all';
      document.querySelectorAll<HTMLButtonElement>('.jk-hw-filter').forEach((b) => {
        const act = b.dataset.vendor === v;
        b.classList.toggle('is-active', act);
        b.classList.toggle('jk-btn-primary', act);
        b.classList.toggle('jk-btn-secondary', !act);
      });
      renderHardware(v);
    });
  });

  if (locomoEl) {
    locomoEl.innerHTML = LOCOMO_DATA.map(
      (d) => `
      <div class="jk-chart-row">
        <span class="jk-chart-label ${d.best ? 'is-best' : ''}">${d.label}</span>
        <div class="jk-chart-track"><div class="jk-chart-bar ${d.best ? 'is-best' : ''}" style="width:${d.val}%"></div></div>
        <span class="jk-chart-val ${d.best ? 'is-best' : ''}">${d.val.toFixed(1)}%</span>
      </div>`
    ).join('');
  }

  if (lingerEl) {
    lingerEl.innerHTML = LINGER_BENCH_DATA.map(
      (d) => `
      <div class="jk-chart-row">
        <span class="jk-chart-label ${d.best ? 'is-best' : ''}">${d.label}</span>
        <div class="jk-chart-track"><div class="jk-chart-bar ${d.best ? 'is-best' : ''}" style="width:${Math.round((d.val / 65) * 100)}%"></div></div>
        <span class="jk-chart-val ${d.best ? 'is-best' : ''}">${d.suffix}</span>
      </div>`
    ).join('');
  }

  renderHardware('all');
}

/* ==================== 6. MODULE 4: INSTALL + ED25519 DRY RUN + SHA-256 APPROVAL ==================== */
const OS_COMMANDS: Record<string, { title: string; cmd: string; meta: string }> = {
  macos: {
    title: 'macOS Apple Silicon (.dmg) · 一行安装命令',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: '免 sudo · 强制 SHA-256 · Ed25519 指纹 a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
  },
  windows: {
    title: 'Windows x64 (setup.exe / portable.zip) · PowerShell 一行安装',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    meta: '免 UAC · 内置 PowerShell & Git Bash · 无需 WSL · 保留 ~/.lingerx',
  },
  linux: {
    title: 'Linux x64 (.tar.gz / Docker Compose) · 一行安装命令',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: '支持 LINGERX_DRY_RUN=1 零副作用预检 · 强制 SHA-256 校验',
  },
  mobile: {
    title: 'Android (.apk) + iOS TestFlight · 局域网伴侣端配对',
    cmd: 'lingerx pair --qr --lan-only --verify-ed25519',
    meta: '原生 Android APK & iOS TestFlight · 局域网端到端加密连接本机核心',
  },
};

const FIXED_PUBKEY = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

async function sha256Hex(text: string): Promise<string> {
  if (window.crypto?.subtle) {
    const data = new TextEncoder().encode(text);
    const hashBuf = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(64, 'a');
}

function initInstallAndApproval(): void {
  const titleEl = document.getElementById('os-install-title');
  const cmdEl = document.getElementById('os-install-cmd');
  const metaEl = document.getElementById('os-install-meta');
  const copyBtn = document.getElementById('copy-install-btn');
  const toastEl = document.getElementById('copy-toast');
  const dryRunBtn = document.getElementById('run-dryrun-btn');
  const dryRunOut = document.getElementById('dryrun-output');

  let currentOs = 'macos';

  const selectOs = (os: string) => {
    const cfg = OS_COMMANDS[os];
    if (!cfg) return;
    currentOs = os;
    if (titleEl) titleEl.textContent = cfg.title;
    if (cmdEl) cmdEl.textContent = cfg.cmd;
    if (metaEl) metaEl.textContent = cfg.meta;

    document.querySelectorAll<HTMLButtonElement>('.jk-os-btn').forEach((btn) => {
      const act = btn.dataset.os === os;
      btn.classList.toggle('is-active', act);
      btn.classList.toggle('jk-btn-primary', act);
      btn.classList.toggle('jk-btn-secondary', !act);
    });
    document.querySelectorAll<HTMLElement>('.jk-download-row').forEach((row) => {
      row.classList.toggle('is-selected', row.dataset.osRow === os);
    });
  };

  document.querySelectorAll<HTMLButtonElement>('.jk-os-btn').forEach((btn) => {
    btn.addEventListener('click', () => selectOs(btn.dataset.os || 'macos'));
  });
  document.querySelectorAll<HTMLElement>('.jk-download-row').forEach((row) => {
    row.addEventListener('click', () => selectOs(row.dataset.osRow || 'macos'));
  });

  copyBtn?.addEventListener('click', async () => {
    const cmd = OS_COMMANDS[currentOs].cmd;
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      // Clipboard fallback ignored cleanly in non-HTTPS contexts
    }
    if (toastEl) {
      toastEl.textContent = `已复制 ${currentOs.toUpperCase()} 安装命令`;
      window.setTimeout(() => {
        if (toastEl) toastEl.textContent = '';
      }, 2400);
    }
  });

  let dryTimer: number | null = null;
  dryRunBtn?.addEventListener('click', () => {
    if (!dryRunOut) return;
    if (dryTimer) window.clearInterval(dryTimer);

    const lines = [
      `$ LINGERX_DRY_RUN=1 ${OS_COMMANDS[currentOs].cmd}`,
      '[1/5] Cloudflare Worker Edge 边缘节点握手 → TLS 1.3 OK',
      `[2/5] 核验固定 Ed25519 公钥指纹: ${FIXED_PUBKEY}`,
      '[3/5] 签名状态: VALID (Fail-Closed 门禁通过 · 0 副作用写入)',
      '[4/5] 预检产物 SHA-256 与 ~/.lingerx 现存记忆目录 → 完整保留',
      '[5/5] DRY-RUN PASS ✓ — 移除 LINGERX_DRY_RUN=1 即可正式安装 v0.13.0',
    ];
    let step = 0;
    dryRunOut.textContent = lines[0];
    dryTimer = window.setInterval(() => {
      step += 1;
      if (step >= lines.length) {
        if (dryTimer) window.clearInterval(dryTimer);
        dryTimer = null;
        return;
      }
      dryRunOut.textContent = lines.slice(0, step + 1).join('\n');
    }, reducedMotion ? 10 : 340);
  });

  // SHA-256 Payload Hash Lock Approval Card
  const CLEAN_PAYLOAD = `{\n  "action": "publish_release_notes",\n  "version": "v0.13.0",\n  "target": "https://hooks.team.example/release",\n  "secrets_scrubbed": true,\n  "amount_usd": 0\n}`;
  const TAMPERED_PAYLOAD = `{\n  "action": "publish_release_notes",\n  "version": "v0.13.0",\n  "target": "https://hooks.team.example/release",\n  "secrets_scrubbed": true,\n  "amount_usd": 9\n}`;

  const payloadEl = document.getElementById('approval-payload');
  const expectedEl = document.getElementById('hash-expected');
  const actualEl = document.getElementById('hash-actual');
  const actualWrap = actualEl?.closest('.jk-hash-line');
  const statusPill = document.getElementById('hash-status-pill');
  const tamperInd = document.getElementById('tamper-indicator');
  const logEl = document.getElementById('approval-log');

  let baselineHash = '';
  let currentPayload = CLEAN_PAYLOAD;
  let currentHash = '';

  const refreshHashes = async () => {
    if (!baselineHash) {
      baselineHash = await sha256Hex(CLEAN_PAYLOAD);
    }
    currentHash = await sha256Hex(currentPayload);
    const intact = currentHash === baselineHash;

    if (payloadEl) payloadEl.textContent = currentPayload;
    if (expectedEl) expectedEl.textContent = baselineHash;
    if (actualEl) actualEl.textContent = currentHash;
    actualWrap?.classList.toggle('is-mismatch', !intact);

    if (tamperInd) {
      tamperInd.textContent = intact ? '完整未篡改 (0-bit diff)' : '检测到 1 字节篡改 ("0" → "9")';
      tamperInd.className = intact ? 'jk-tamper-ok' : 'jk-tamper-bad';
    }
  };

  document.getElementById('btn-tamper-payload')?.addEventListener('click', async () => {
    currentPayload = TAMPERED_PAYLOAD;
    await refreshHashes();
    if (statusPill) {
      statusPill.textContent = '熔断阻断 · HASH MISMATCH';
      statusPill.className = 'jk-badge-inline is-tripped';
    }
    if (logEl) {
      logEl.textContent =
        '✕ FAIL-CLOSED 熔断触发：载荷发生 1 字节变动（amount_usd: 0 → 9），实时 SHA-256 与锁定哈希不匹配，外发通道已永久冻结。';
      logEl.className = 'jk-approval-log is-tripped';
    }
  });

  document.getElementById('btn-approve-payload')?.addEventListener('click', async () => {
    await refreshHashes();
    if (currentHash !== baselineHash) {
      if (statusPill) {
        statusPill.textContent = '拒绝放行 · TOCTOU 防护';
        statusPill.className = 'jk-badge-inline is-tripped';
      }
      if (logEl) {
        logEl.textContent =
          '✕ 审批被拒绝：载荷已被篡改，SHA-256 校验失败，请先点击“重置载荷”恢复原始校验态。';
        logEl.className = 'jk-approval-log is-tripped';
      }
      return;
    }
    if (statusPill) {
      statusPill.textContent = '已验签放行 · VERIFIED';
      statusPill.className = 'jk-badge-inline is-approved';
    }
    if (logEl) {
      logEl.textContent = `✓ SHA-256 载荷哈希锁匹配 (${baselineHash.slice(0, 16)}…)，单次签发令牌已放行。`;
      logEl.className = 'jk-approval-log is-approved';
    }
  });

  document.getElementById('btn-reset-payload')?.addEventListener('click', async () => {
    currentPayload = CLEAN_PAYLOAD;
    await refreshHashes();
    if (statusPill) {
      statusPill.textContent = '待审批 · SEALED';
      statusPill.className = 'jk-badge-inline';
    }
    if (logEl) {
      logEl.textContent =
        '已恢复原始签名载荷，等待操作员确认：批准瞬间将重算 SHA-256，任何 1-bit 变动都会触发 Fail-Closed 熔断。';
      logEl.className = 'jk-approval-log';
    }
  });

  selectOs('macos');
  void refreshHashes();
}

/* ==================== 7. TOP-BAR ACTIVE SECTION, MOBILE MENU & ⌘K SEARCH ==================== */
function initNavigationAndSearch(): void {
  const mobileBtn = document.getElementById('jk-mobile-toggle');
  const mobileDrawer = document.getElementById('jk-mobile-drawer');
  mobileBtn?.addEventListener('click', () => {
    if (!mobileDrawer) return;
    const isHidden = mobileDrawer.hasAttribute('hidden');
    if (isHidden) mobileDrawer.removeAttribute('hidden');
    else mobileDrawer.setAttribute('hidden', '');
    mobileBtn.setAttribute('aria-expanded', String(isHidden));
  });
  mobileDrawer?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      mobileDrawer.setAttribute('hidden', '');
      mobileBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  // Scroll-spy for Jenkins square #0070eb nav-item-active
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.jk-nav-link'));
  const sectionIds = ['top', 'architecture', 'polystrata', 'airlock', 'benchmarks', 'install'];

  sectionIds.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 38%',
      end: 'bottom 38%',
      onEnter: () => setActiveNav(id),
      onEnterBack: () => setActiveNav(id),
    });
  });

  function setActiveNav(id: string) {
    navLinks.forEach((l) => l.classList.toggle('is-active', l.dataset.nav === id));
  }

  // ⌘K quick search modal
  const modal = document.getElementById('jk-search-modal');
  const input = document.getElementById('jk-search-input') as HTMLInputElement | null;
  const results = document.getElementById('jk-search-results');
  const entries = [
    { title: 'PolyStrata MoE + BasinKV 实时路由', sub: '12 GB 跑 125B · 399 tok/s', href: '#polystrata' },
    { title: 'Privacy Airlock 易失 RAM 脱敏 & Air-Gap 0 B', sub: '四进程纯本地硬锁', href: '#airlock' },
    { title: '6 档消费级硬件基准 & LoCoMo 95.0%', sub: 'Linger Benchmark 55.6% (20/36)', href: '#benchmarks' },
    { title: '一键安装与 Ed25519 Fail-Closed 验签', sub: 'LINGERX_DRY_RUN=1 · SHA-256 审批卡', href: '#install' },
    { title: 'Herdr-Core 终端与 L1/L2 永不断电内核', sub: '24 GB 四级进程归因防 OOM', href: '#architecture' },
  ];

  const renderHits = (q: string) => {
    if (!results) return;
    const kw = q.trim().toLowerCase();
    const filtered = entries.filter(
      (e) => !kw || e.title.toLowerCase().includes(kw) || e.sub.toLowerCase().includes(kw)
    );
    results.innerHTML = filtered
      .map(
        (e) =>
          `<a href="${e.href}" class="jk-search-hit"><strong>${e.title}</strong><span>${e.sub}</span></a>`
      )
      .join('');
    results.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeSearch));
  };

  const openSearch = () => {
    if (!modal) return;
    modal.removeAttribute('hidden');
    renderHits('');
    if (input) {
      input.value = '';
      input.focus();
    }
  };

  const closeSearch = () => {
    modal?.setAttribute('hidden', '');
  };

  document.getElementById('jk-search-trigger')?.addEventListener('click', openSearch);
  document.getElementById('jk-search-close')?.addEventListener('click', closeSearch);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeSearch();
  });
  input?.addEventListener('input', () => renderHits(input.value));
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    } else if (e.key === 'Escape') {
      closeSearch();
    }
  });
}

/* ==================== 8. GSAP SCROLL CHOREOGRAPHY (Never hides sections at opacity: 0) ==================== */
function initScrollAnimations(): void {
  if (reducedMotion) return;

  gsap.fromTo(
    '.jk-feature-item',
    { y: 18, opacity: 0.85 },
    {
      y: 0,
      opacity: 1,
      duration: 0.45,
      stagger: 0.06,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: '.jk-feature-grid',
        start: 'top 85%',
        once: true,
      },
    }
  );

  gsap.fromTo(
    '.jk-post-card',
    { y: 20, opacity: 0.88 },
    {
      y: 0,
      opacity: 1,
      duration: 0.5,
      stagger: 0.1,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: '.jk-compare-grid',
        start: 'top 85%',
        once: true,
      },
    }
  );
}

/* ==================== BOOT ==================== */
initHeroCanvas();
initCarousel();
initPolyStrata();
initAirlock();
initBenchmarks();
initInstallAndApproval();
initNavigationAndSearch();
initScrollAnimations();

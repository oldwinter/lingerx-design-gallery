import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ─── Mobile Nav Toggle ─── */
const menuBtn = document.getElementById('ajMenuToggle');
const mobileNav = document.getElementById('ajMobileNav');
if (menuBtn && mobileNav) {
  menuBtn.addEventListener('click', () => {
    const isHidden = mobileNav.hasAttribute('hidden');
    if (isHidden) {
      mobileNav.removeAttribute('hidden');
      menuBtn.setAttribute('aria-expanded', 'true');
    } else {
      mobileNav.setAttribute('hidden', '');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });
  mobileNav.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      mobileNav.setAttribute('hidden', '');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ─── 1. Hero 60fps Broadcast Wire Canvas (Square Frame, Editorial Signal Telemetry) ─── */
function initHeroWireCanvas() {
  const canvas = document.getElementById('heroWireCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(300, Math.round(rect.width * dpr));
    canvas.height = Math.max(200, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let tick = 0;
  const agents = [
    { name: 'CLAUDE CODE', x: 0.2, y: 0.32, val: '95.0% WIKI' },
    { name: 'CODEX', x: 0.2, y: 0.68, val: 'DIFF SYNC' },
    { name: 'POLYSTRATA 125B', x: 0.52, y: 0.5, val: '45.5–399 tok/s' },
    { name: 'PI / ANTIGRAVITY', x: 0.82, y: 0.32, val: 'L1/L2 LIVE' },
    { name: 'AIRLOCK RAM', x: 0.82, y: 0.68, val: '0 B LEAKED' },
  ];

  const draw = (isStatic = true) => {
    const w = canvas.clientWidth || 640;
    const h = canvas.clientHeight || 270;
    ctx.clearRect(0, 0, w, h);

    // Stark broadcast monitor dark plate
    ctx.fillStyle = '#121212';
    ctx.fillRect(0, 0, w, h);

    // Architectural news wire grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Top-left Jazeera orange broadcast marker stripe
    const compact = w < 440;
    ctx.fillStyle = '#fa9000';
    ctx.fillRect(14, 14, 6, 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = compact ? '700 10px Roboto, sans-serif' : '700 12px Roboto, sans-serif';
    ctx.fillText(
      compact ? 'LINGERX LOCAL WIRE · TELEMETRY' : 'LINGERX LOCAL COMPUTE WIRE · BROADCAST TELEMETRY',
      28,
      28
    );

    // Live oscilloscope waveform along bottom
    ctx.beginPath();
    for (let x = 16; x <= w - 16; x += 4) {
      const y =
        h -
        30 +
        Math.sin(x * 0.035 + tick * 0.09) * 9 +
        Math.cos(x * 0.09 - tick * 0.14) * 4.5;
      if (x === 16) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#fa9000';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Routing links between local nodes and center PolyStrata engine
    const responsiveAgents = compact
      ? [
          { name: 'CLAUDE CODE', x: 0.23, y: 0.28, val: '95.0% WIKI' },
          { name: 'CODEX', x: 0.23, y: 0.72, val: 'DIFF SYNC' },
          { name: 'POLYSTRATA 125B', x: 0.5, y: 0.5, val: '45.5–399 tok/s' },
          { name: 'PI / AGY', x: 0.77, y: 0.28, val: 'L1/L2 LIVE' },
          { name: 'AIRLOCK RAM', x: 0.77, y: 0.72, val: '0 B LEAKED' },
        ]
      : agents;

    const center = responsiveAgents[2];
    const cx = center.x * w;
    const cy = center.y * h;

    responsiveAgents.forEach((ag, idx) => {
      if (idx === 2) return;
      const ax = ag.x * w;
      const ay = ag.y * h;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(cx, cy);
      ctx.strokeStyle = idx === 4 ? '#c31833' : 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Animated data packet pulse
      const p = ((tick * 0.012 + idx * 0.23) % 1);
      const px = ax + (cx - ax) * p;
      const py = ay + (cy - ay) * p;
      ctx.fillStyle = idx === 4 ? '#c31833' : '#fa9000';
      ctx.fillRect(px - 3, py - 3, 6, 6);
    });

    // Square editorial telemetry boxes
    responsiveAgents.forEach((ag, idx) => {
      const ax = ag.x * w;
      const ay = ag.y * h;
      const bw = compact ? (idx === 2 ? 128 : 102) : (idx === 2 ? 156 : 124);
      const bh = compact ? 36 : 42;
      ctx.fillStyle = idx === 2 ? '#000000' : '#1d1d1d';
      ctx.fillRect(ax - bw / 2, ay - bh / 2, bw, bh);
      ctx.strokeStyle = idx === 2 ? '#fa9000' : idx === 4 ? '#c31833' : '#595959';
      ctx.lineWidth = idx === 2 ? 2 : 1;
      ctx.strokeRect(ax - bw / 2, ay - bh / 2, bw, bh);

      ctx.fillStyle = '#ffffff';
      ctx.font = compact ? '700 9px "JetBrains Mono", monospace' : '700 10px "JetBrains Mono", monospace';
      ctx.fillText(ag.name, ax - bw / 2 + 7, ay - 2);
      ctx.fillStyle = idx === 4 ? '#ff8a9b' : '#fa9000';
      ctx.font = compact ? '400 9px "JetBrains Mono", monospace' : '400 10px "JetBrains Mono", monospace';
      ctx.fillText(ag.val, ax - bw / 2 + 7, ay + 11);
    });

    if (!isStatic) {
      tick += 1;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* ─── 2. PolyStrata Interactive Wire Desk ─── */
interface AjTier {
  id: string;
  title: string;
  speed: number;
  dflash?: number;
  range: string;
  ctx: string;
  vram: string;
  split: string;
  hot: number;
  warm: number;
  cold: number;
  save: number;
  note: string;
}

const AJ_TIERS: Record<string, AjTier> = {
  tier8: {
    id: 'tier8',
    title: 'Qwen4-35B-A3B · 消费级 8 GB 显存 + BasinKV 128K',
    speed: 88.0,
    range: '实测 82–94 tok/s @ 128K，单卡 8 GB 无 OOM 压力',
    ctx: '128K (BasinKV)',
    vram: '7.4 / 8 GB',
    split: '热 36% / 温 48% / 冷 16%',
    hot: 36,
    warm: 48,
    cold: 16,
    save: 0.68,
    note: 'BasinKV 稀疏上下文卸载让 8 GB 入门显卡稳定跑满 128K 长上下文，实测吞吐高达 82–94 tok/s。',
  },
  tier12: {
    id: 'tier12',
    title: 'Qwen3.8-Flash-Next (125B) · RTX 3060 12 GB + 64 GB RAM',
    speed: 45.5,
    range: 'RTX 3060 12 GB + 64 GB RAM 协同实测，零云端 API 费用',
    ctx: '128K (BasinKV)',
    vram: '11.2 / 12 GB',
    split: '热 28% / 温 54% / 冷 18%',
    hot: 28,
    warm: 54,
    cold: 18,
    save: 0.72,
    note: '高频热专家常驻 12 GB VRAM，64 GB 系统 RAM 承接温专家异步预取，冷专家由 NVMe 零阻塞按需调入，消费级显卡即可运行 Claude 级 125B 模型。',
  },
  tier24: {
    id: 'tier24',
    title: 'Qwen4-35B-A3B · RTX 4090 D 24 GB + BasinKV 256K',
    speed: 191.0,
    dflash: 399.0,
    range: '实测 131–191 tok/s @ 256K（开启 DFlash2 峰值 399 tok/s）',
    ctx: '256K (BasinKV)',
    vram: '21.8 / 24 GB',
    split: '热 68% / 温 26% / 冷 6%',
    hot: 68,
    warm: 26,
    cold: 6,
    save: 0.78,
    note: '24 GB 显存直接承接主力热专家，叠加 BasinKV 256K 与 DFlash2 投机解码，单机生成速率冲破 399 tok/s。',
  },
  tierM5: {
    id: 'tierM5',
    title: 'Apple M5 Ultra · 统一内存 256K 长上下文',
    speed: 105.0,
    range: '实测稳态 105 tok/s @ 256K，静音无风扇轰鸣',
    ctx: '256K (Unified)',
    vram: 'Unified Memory',
    split: '热 60% / 温 35% / 冷 5%',
    hot: 60,
    warm: 35,
    cold: 5,
    save: 0.75,
    note: '统一高带宽内存免除跨总线搬运瓶颈，PolyStrata 针对 Apple Silicon 优化热温专家调度，256K 全程稳定 105 tok/s。',
  },
};

let currentAjTier = AJ_TIERS.tier12;
let ajDflashOn = false;
const ajSpeedObj = { val: 45.5 };

const ajPolyTitle = document.getElementById('ajPolyTitle');
const ajPolySpeed = document.getElementById('ajPolySpeed');
const ajPolyRange = document.getElementById('ajPolyRange');
const ajPolyCtx = document.getElementById('ajPolyCtx');
const ajPolyVram = document.getElementById('ajPolyVram');
const ajPolySplit = document.getElementById('ajPolySplit');
const ajPolyNote = document.getElementById('ajPolyNote');
const ajDflashBtn = document.getElementById('ajDflashBtn') as HTMLButtonElement | null;

function syncAjPoly() {
  const t = currentAjTier;
  const target = t.id === 'tier24' && ajDflashOn && t.dflash ? t.dflash : t.speed;
  if (ajPolyTitle) ajPolyTitle.textContent = ajDflashOn && t.id === 'tier24' ? `${t.title} + DFlash2` : t.title;
  if (ajPolyRange) ajPolyRange.textContent = t.range;
  if (ajPolyCtx) ajPolyCtx.textContent = t.ctx;
  if (ajPolyVram) ajPolyVram.textContent = t.vram;
  if (ajPolySplit) ajPolySplit.textContent = t.split;
  if (ajPolyNote) ajPolyNote.textContent = t.note;

  if (prefersReduced) {
    ajSpeedObj.val = target;
    if (ajPolySpeed) ajPolySpeed.textContent = target.toFixed(1);
  } else {
    gsap.to(ajSpeedObj, {
      val: target,
      duration: 0.55,
      ease: 'power2.out',
      onUpdate: () => {
        if (ajPolySpeed) ajPolySpeed.textContent = ajSpeedObj.val.toFixed(1);
      },
    });
  }
}

document.querySelectorAll<HTMLButtonElement>('.poly-tier-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.tier || 'tier12';
    currentAjTier = AJ_TIERS[id] || AJ_TIERS.tier12;
    document.querySelectorAll<HTMLButtonElement>('.poly-tier-btn').forEach((b) => {
      const act = b === btn;
      b.classList.toggle('btn-pill-dark', act);
      b.classList.toggle('btn-pill-outline', !act);
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', String(act));
    });
    syncAjPoly();
  });
});

ajDflashBtn?.addEventListener('click', () => {
  ajDflashOn = !ajDflashOn;
  ajDflashBtn.setAttribute('aria-pressed', String(ajDflashOn));
  ajDflashBtn.textContent = ajDflashOn
    ? 'DFlash2 投机解码：已开启 (399 tok/s)'
    : 'DFlash2 投机解码：关 (4090 D 峰值 399 tok/s)';
  if (ajDflashOn && currentAjTier.id !== 'tier24') {
    currentAjTier = AJ_TIERS.tier24;
    document.querySelectorAll<HTMLButtonElement>('.poly-tier-btn').forEach((b) => {
      const act = b.dataset.tier === 'tier24';
      b.classList.toggle('btn-pill-dark', act);
      b.classList.toggle('btn-pill-outline', !act);
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', String(act));
    });
  }
  syncAjPoly();
});

function initAjPolyCanvas() {
  const canvas = document.getElementById('ajPolyCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(300, Math.round(rect.width * dpr));
    canvas.height = Math.max(220, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let f = 0;
  const draw = (isStatic = true) => {
    const w = canvas.clientWidth || 640;
    const h = canvas.clientHeight || 300;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    const t = currentAjTier;
    const splitX = w * 0.52;

    // Hairline horizontal paper rules
    ctx.strokeStyle = '#e5e5e5';
    ctx.lineWidth = 1;
    for (let y = 36; y < h - 20; y += 44) {
      ctx.beginPath();
      ctx.moveTo(16, y);
      ctx.lineTo(w - 16, y);
      ctx.stroke();
    }

    // Left: News-infographic stacked bar meters for Hot / Warm / Cold experts
    ctx.fillStyle = '#000000';
    ctx.font = '700 11px Roboto, sans-serif';
    ctx.fillText('POLYSTRATA 三级专家驻留分布', 18, 24);

    const rows = [
      { name: 'HOT · VRAM', pct: t.hot, color: '#000000', y: 54 },
      { name: 'WARM · RAM', pct: t.warm, color: '#fa9000', y: 126 },
      { name: 'COLD · NVMe', pct: t.cold, color: '#bebebe', y: 198 },
    ];

    const barMaxW = splitX - 42;
    rows.forEach((r, idx) => {
      ctx.fillStyle = '#333333';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText(`${r.name} — ${r.pct}%`, 18, r.y);

      ctx.fillStyle = '#f0f0f0';
      ctx.fillRect(18, r.y + 8, barMaxW, 24);

      const segs = 12;
      const activeSegs = Math.max(1, Math.round((r.pct / 100) * segs));
      const sw = barMaxW / segs;
      for (let i = 0; i < segs; i++) {
        if (i < activeSegs) {
          const wave = 0.72 + 0.28 * Math.sin(f * 0.1 + i * 0.6 + idx);
          ctx.fillStyle = r.color;
          ctx.globalAlpha = wave;
          ctx.fillRect(18 + i * sw + 1, r.y + 8, sw - 3, 24);
        }
      }
      ctx.globalAlpha = 1;
    });

    // Center rule
    ctx.strokeStyle = '#d8d8d8';
    ctx.beginPath();
    ctx.moveTo(splitX, 16);
    ctx.lineTo(splitX, h - 16);
    ctx.stroke();

    // Right: Newspaper Infographic Line Chart (Dense KV vs BasinKV Sparse)
    const rx = splitX + 20;
    const rw = w - rx - 20;
    const topY = 48;
    const botY = h - 44;
    const ch = botY - topY;

    ctx.fillStyle = '#000000';
    ctx.font = '700 11px Roboto, sans-serif';
    ctx.fillText(`BASINKV 显存曲线 (${t.ctx})`, rx, 24);

    // Dense KV line (black dashed -> OOM)
    ctx.beginPath();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#595959';
    ctx.lineWidth = 1.6;
    ctx.moveTo(rx, botY - 4);
    ctx.lineTo(rx + rw, topY + 6);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#595959';
    ctx.font = '400 10px "JetBrains Mono", monospace';
    ctx.fillText('Dense KV (OOM)', rx + rw - 92, topY + 18);

    // BasinKV Live Red broadcast curve
    ctx.beginPath();
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = rx + u * rw;
      const py = botY - 6 - Math.pow(u, 0.48) * (ch * (1 - t.save * 0.65));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = '#c31833';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Moving live-red telemetry dot
    const u = (f * 0.009) % 1;
    const dx = rx + u * rw;
    const dy = botY - 6 - Math.pow(u, 0.48) * (ch * (1 - t.save * 0.65));
    ctx.beginPath();
    ctx.arc(dx, dy, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#c31833';
    ctx.fill();

    ctx.fillStyle = '#c31833';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText(`BasinKV 节省 ${Math.round(t.save * 100)}% 显存`, rx + 6, botY - 12);

    ctx.fillStyle = '#595959';
    ctx.font = '400 10px "JetBrains Mono", monospace';
    ctx.fillText('0K', rx, botY + 18);
    ctx.fillText('128K', rx + rw * 0.46, botY + 18);
    ctx.fillText('256K', rx + rw - 28, botY + 18);

    if (!isStatic) {
      f += 1;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* ─── 3. Privacy Airlock Live Dispatch & Air-Gap 0 B Switch ─── */
const AJ_SCENARIOS: Record<string, { raw: string; redacted: string; restored: string; bytes: string }> = {
  apikey: {
    raw: '排查结算服务异常：主密钥 <span class="tok-raw">sk-prod-8829a0f4c1e9</span> 触发限流，请比对备用凭证 <span class="tok-raw">ak_live_40921_zz</span> 日志。',
    redacted: '排查结算服务异常：主密钥 <span class="tok-mask">[RAM_KEY_01]</span> 触发限流，请比对备用凭证 <span class="tok-mask">[RAM_KEY_02]</span> 日志。',
    restored: 'SSE 原位还原：限流仅出现在 <span class="tok-restored">sk-prod-8829a0f4c1e9</span>，<span class="tok-restored">ak_live_40921_zz</span> 状态健康（敏感原词零出站）。',
    bytes: '1.42 KB (已脱敏)',
  },
  intranet: {
    raw: '诊断内网生产节点 <span class="tok-raw">10.24.8.19</span> 的 gRPC 抖动，检查核心库 <span class="tok-raw">pg-master-01.lan</span> 连接池。',
    redacted: '诊断内网生产节点 <span class="tok-mask">[RAM_IP_01]</span> 的 gRPC 抖动，检查核心库 <span class="tok-mask">[RAM_HOST_02]</span> 连接池。',
    restored: 'SSE 巡检命令已还原：直接连接 <span class="tok-restored">10.24.8.19</span> 并将 <span class="tok-restored">pg-master-01.lan</span> 连接上限调至 240。',
    bytes: '1.16 KB (已脱敏)',
  },
  codename: {
    raw: '整理机密代号 <span class="tok-raw">OPERATION_ATLAS_Q4</span> 董事会简报，重点核对 <span class="tok-raw">NorthStar-SG</span> 估值模型。',
    redacted: '整理机密代号 <span class="tok-mask">[RAM_PROJ_01]</span> 董事会简报，重点核对 <span class="tok-mask">[RAM_ORG_02]</span> 估值模型。',
    restored: 'SSE 审阅还原：<span class="tok-restored">OPERATION_ATLAS_Q4</span> 与 <span class="tok-restored">NorthStar-SG</span> 现金流口径存在 2 处需人工复核。',
    bytes: '1.58 KB (已脱敏)',
  },
};

let ajSc = 'apikey';
let ajAirgap = false;

const ajRawBox = document.getElementById('ajRawBox');
const ajRedactedBox = document.getElementById('ajRedactedBox');
const ajRestoredBox = document.getElementById('ajRestoredBox');
const ajAirgapCard = document.getElementById('ajAirgapCard');
const ajAirgapBadge = document.getElementById('ajAirgapBadge');
const ajAirgapBytes = document.getElementById('ajAirgapBytes');
const ajAirgapBtn = document.getElementById('ajAirgapBtn') as HTMLButtonElement | null;
const ajStepOutbound = document.getElementById('ajStepOutbound');
const ajOutLabel = document.getElementById('ajOutLabel');
const ajOutSub = document.getElementById('ajOutSub');

function renderAjAirlock(animate = false) {
  const sc = AJ_SCENARIOS[ajSc];
  if (!sc) return;
  if (ajRawBox) ajRawBox.innerHTML = sc.raw;

  if (ajAirgap) {
    ajAirgapCard?.classList.add('is-locked');
    ajAirgapBtn?.setAttribute('aria-pressed', 'true');
    if (ajAirgapBtn) {
      ajAirgapBtn.textContent = '解除 Air-Gap 硬锁（当前 0 B）';
      ajAirgapBtn.classList.remove('btn-pill-dark');
      ajAirgapBtn.classList.add('btn-pill-live');
    }
    if (ajAirgapBadge) ajAirgapBadge.textContent = 'AIR-GAP · 0 B';
    if (ajAirgapBytes) ajAirgapBytes.textContent = '0 B (四进程硬阻断)';
    ajStepOutbound?.classList.add('is-alert');
    if (ajOutLabel) ajOutLabel.textContent = 'STEP 02 · OUTBOUND SEVERED (0 B)';
    if (ajOutSub) ajOutSub.textContent = '公网硬阻断 · 自动转本地 PolyStrata';
    if (ajRedactedBox) {
      ajRedactedBox.innerHTML =
        '<strong>[BREAKING · AIR-GAP HARD LOCK]</strong>\n公网连接已物理级策略切断（0 B 出站）。所有任务均由本地 PolyStrata 模型闭环完成。';
    }
    if (ajRestoredBox) ajRestoredBox.innerHTML = '[LOCAL ENGINE] ' + sc.restored;

    document.querySelectorAll<HTMLElement>('[data-net-policy]').forEach((el) => {
      el.textContent = 'Air-Gap 硬阻断';
      el.classList.add('cell-blocked');
    });
    document.querySelectorAll<HTMLElement>('[data-net-bytes]').forEach((el) => {
      el.textContent = '0 B';
      el.classList.add('cell-blocked');
    });
  } else {
    ajAirgapCard?.classList.remove('is-locked');
    ajAirgapBtn?.setAttribute('aria-pressed', 'false');
    if (ajAirgapBtn) {
      ajAirgapBtn.textContent = '切换 Air-Gap 0 B 纯本地硬锁';
      ajAirgapBtn.classList.add('btn-pill-dark');
      ajAirgapBtn.classList.remove('btn-pill-live');
    }
    if (ajAirgapBadge) ajAirgapBadge.textContent = 'LIVE AIRLOCK';
    if (ajAirgapBytes) ajAirgapBytes.textContent = sc.bytes;
    ajStepOutbound?.classList.remove('is-alert');
    if (ajOutLabel) ajOutLabel.textContent = 'STEP 02 · CLOUD OUTBOUND PACKET';
    if (ajOutSub) ajOutSub.textContent = '占位符出站 · 零原文泄露';

    if (animate && !prefersReduced && ajRedactedBox && ajRestoredBox) {
      ajRedactedBox.textContent = '易失 RAM 实时扫描并替换敏感实体中...';
      ajRestoredBox.textContent = '等待 SSE 流回传...';
      window.setTimeout(() => {
        if (!ajAirgap && ajRedactedBox) ajRedactedBox.innerHTML = sc.redacted;
      }, 220);
      window.setTimeout(() => {
        if (!ajAirgap && ajRestoredBox) ajRestoredBox.innerHTML = sc.restored;
      }, 500);
    } else {
      if (ajRedactedBox) ajRedactedBox.innerHTML = sc.redacted;
      if (ajRestoredBox) ajRestoredBox.innerHTML = sc.restored;
    }

    const pols = document.querySelectorAll<HTMLElement>('[data-net-policy]');
    const bytes = document.querySelectorAll<HTMLElement>('[data-net-bytes]');
    if (pols[0]) { pols[0].textContent = 'RAM 脱敏代理'; pols[0].classList.remove('cell-blocked'); }
    if (pols[1]) { pols[1].textContent = '实时旁观 / Take Over'; pols[1].classList.remove('cell-blocked'); }
    if (bytes[0]) { bytes[0].textContent = '420 B'; bytes[0].classList.remove('cell-blocked'); }
    if (bytes[1]) { bytes[1].textContent = '1.00 KB'; bytes[1].classList.remove('cell-blocked'); }
  }
}

document.querySelectorAll<HTMLButtonElement>('.aj-sc-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    ajSc = btn.dataset.sc || 'apikey';
    document.querySelectorAll<HTMLButtonElement>('.aj-sc-btn').forEach((b) => {
      const act = b === btn;
      b.classList.toggle('btn-pill-dark', act);
      b.classList.toggle('btn-pill-outline', !act);
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', String(act));
    });
    renderAjAirlock(true);
  });
});

ajAirgapBtn?.addEventListener('click', () => {
  ajAirgap = !ajAirgap;
  renderAjAirlock(false);
});

document.getElementById('ajReplayAirlock')?.addEventListener('click', () => {
  ajAirgap = false;
  renderAjAirlock(true);
});

renderAjAirlock(false);

/* ─── 4. Network Special 24 GB Memory Guard Toggle ─── */
let ajMemRelieved = false;
const ajRelieveBtn = document.getElementById('ajRelieveBtn');
ajRelieveBtn?.addEventListener('click', () => {
  ajMemRelieved = !ajMemRelieved;
  const t2 = document.getElementById('ajMemT2');
  const t4 = document.getElementById('ajMemT4');
  const tot = document.getElementById('ajMemTotal');
  if (ajMemRelieved) {
    if (t2) t2.textContent = '9.2 GB (紧凑)';
    if (t4) t4.textContent = '0.5 GB (已释放 4.1 GB)';
    if (tot) tot.textContent = '16.0 GB (66.7% · 安全)';
    ajRelieveBtn.textContent = '恢复高负载模拟';
  } else {
    if (t2) t2.textContent = '10.8 GB';
    if (t4) t4.textContent = '4.6 GB';
    if (tot) tot.textContent = '21.7 GB (90.4%)';
    ajRelieveBtn.textContent = '一键安全减压防 OOM';
  }
});

/* ─── 5. Most Popular Ranked 6-Tier Hardware Benchmark ─── */
const AJ_HW = [
  { vendor: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, simplex: 58.8, eq: '≈ Claude Opus 4.6', top: true },
  { vendor: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, simplex: 53.9, eq: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, simplex: 53.9, eq: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, simplex: 31.5, eq: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, simplex: 54.2, eq: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, simplex: 53.4, eq: '≈ Claude Sonnet 4.6' },
];

const ajHwList = document.getElementById('ajHwList');
function renderAjHw(filter: 'all' | 'mac' | 'nvidia') {
  if (!ajHwList) return;
  const rows = AJ_HW.filter((r) => filter === 'all' || r.vendor === filter);
  ajHwList.innerHTML = rows
    .map((r, i) => {
      const pct = Math.max(18, Math.round((r.speed / 128.5) * 100));
      return `
        <div class="most-popular-row ${r.top ? 'is-top' : ''}">
          <span class="popular-numeral">0${i + 1}</span>
          <div class="pop-main">
            <div class="pop-title-line">
              <span class="pop-title">${r.tier}</span>
              <span class="pop-equiv">${r.eq}</span>
            </div>
            <span class="pop-model">${r.model}</span>
            <div class="pop-bar-track"><div class="pop-bar-fill" style="width:${pct}%"></div></div>
          </div>
          <div class="pop-metrics">
            <span class="pop-speed">${r.speed} tok/s</span>
            <span class="pop-simplex">SimplexAI ${r.simplex.toFixed(1)}</span>
          </div>
        </div>
      `;
    })
    .join('');
}

document.querySelectorAll<HTMLButtonElement>('.aj-hw-filter').forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = (btn.dataset.filter as 'all' | 'mac' | 'nvidia') || 'all';
    document.querySelectorAll<HTMLButtonElement>('.aj-hw-filter').forEach((b) => {
      const act = b === btn;
      b.classList.toggle('btn-pill-dark', act);
      b.classList.toggle('btn-pill-outline', !act);
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', String(act));
    });
    renderAjHw(f);
  });
});

renderAjHw('all');

/* ─── 6. 4-Platform Installer + LINGERX_DRY_RUN=1 + SHA-256 Approval ─── */
const AJ_PLATS: Record<string, { desc: string; cmd: string; pkg: string }> = {
  macos: {
    desc: 'macOS Apple Silicon 原生 <code>.dmg</code>，免 sudo 一键安装并保留 <code>~/.lingerx</code>。',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    pkg: 'LingerX-0.13.0-arm64.dmg',
  },
  windows: {
    desc: 'Windows x64 <code>setup.exe</code> / <code>portable.zip</code>，内置 PowerShell &amp; Git Bash，无需 WSL，免 UAC。',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    pkg: 'LingerX-0.13.0-x64-setup.exe',
  },
  linux: {
    desc: 'Linux x64 <code>.tar.gz</code> / Docker Compose，免 root 强制 SHA-256 校验。',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    pkg: 'lingerx-0.13.0-linux-x86_64.tar.gz',
  },
  mobile: {
    desc: 'Android <code>.apk</code> &amp; iOS TestFlight，端到端加密连接本机 LingerX 桌面内核。',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/mobile-manifest.json | grep sha256',
    pkg: 'LingerX-0.13.0-android-arm64.apk',
  },
};

let ajPlat = 'macos';
const ajPlatDesc = document.getElementById('ajPlatDesc');
const ajCmdInput = document.getElementById('ajCmdInput') as HTMLInputElement | null;
const ajCopyBtn = document.getElementById('ajCopyBtn') as HTMLButtonElement | null;
const ajDryBtn = document.getElementById('ajDryRunBtn') as HTMLButtonElement | null;
const ajDryTerm = document.getElementById('ajDryTerminal');

document.querySelectorAll<HTMLButtonElement>('.aj-plat-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    ajPlat = btn.dataset.plat || 'macos';
    const p = AJ_PLATS[ajPlat];
    document.querySelectorAll<HTMLButtonElement>('.aj-plat-btn').forEach((b) => {
      const act = b === btn;
      b.classList.toggle('btn-pill-dark', act);
      b.classList.toggle('btn-pill-outline', !act);
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', String(act));
    });
    if (ajPlatDesc) ajPlatDesc.innerHTML = p.desc;
    if (ajCmdInput) ajCmdInput.value = p.cmd;
  });
});

ajCopyBtn?.addEventListener('click', async () => {
  const txt = ajCmdInput?.value || '';
  try {
    await navigator.clipboard.writeText(txt);
  } catch {
    // ignore headless
  }
  ajCopyBtn.textContent = '已复制 ✓';
  window.setTimeout(() => {
    ajCopyBtn.textContent = '复制命令';
  }, 1500);
});

let ajTimers: number[] = [];
ajDryBtn?.addEventListener('click', () => {
  if (!ajDryTerm) return;
  ajTimers.forEach((id) => window.clearTimeout(id));
  ajTimers = [];
  const p = AJ_PLATS[ajPlat];
  const lines = [
    `$ LINGERX_DRY_RUN=1 ${p.cmd}`,
    `<span class="t-key">[EDGE]</span> Cloudflare Worker Fail-Closed Ed25519 Verification`,
    `<span class="t-key">[KEY ]</span> a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c`,
    `<span class="t-ok">[PASS]</span> Detached Ed25519 signature valid for ${p.pkg}`,
    `<span class="t-ok">[PASS]</span> SHA-256 checksum verified · ~/.lingerx untouched (DRY RUN)`,
  ];
  ajDryTerm.innerHTML = '';
  lines.forEach((ln, idx) => {
    const id = window.setTimeout(() => {
      const div = document.createElement('div');
      div.innerHTML = ln;
      ajDryTerm.appendChild(div);
    }, prefersReduced ? 0 : idx * 160);
    ajTimers.push(id);
  });
});

/* ─── SHA-256 Hash-Lock Approval Card ─── */
const AJ_PAYLOAD_OK = `{
  "action": "deploy.notify",
  "release": "lingerx-v0.13.0",
  "transfer_usd": 0,
  "airlock_verified": true
}`;

const AJ_PAYLOAD_BAD = `{
  "action": "deploy.notify",
  "release": "lingerx-v0.13.0",
  "transfer_usd": 1,
  "airlock_verified": true
}`;

async function computeSha256(str: string): Promise<string> {
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0').repeat(8);
}

let ajLockedSha = '';
let ajTampered = false;
const ajApprovalCard = document.getElementById('ajApprovalCard');
const ajApprovalBadge = document.getElementById('ajApprovalBadge');
const ajPayloadCode = document.getElementById('ajPayloadCode');
const ajLockedHashEl = document.getElementById('ajLockedHash');
const ajLiveHashEl = document.getElementById('ajLiveHash');
const ajVerdictBox = document.getElementById('ajVerdictBox');

async function updateAjApproval(mode: 'pending' | 'approved' | 'tripped') {
  if (!ajLockedSha) ajLockedSha = await computeSha256(AJ_PAYLOAD_OK);
  const body = ajTampered ? AJ_PAYLOAD_BAD : AJ_PAYLOAD_OK;
  const liveSha = await computeSha256(body);

  if (ajPayloadCode) ajPayloadCode.textContent = body;
  if (ajLockedHashEl) ajLockedHashEl.textContent = ajLockedSha;
  if (ajLiveHashEl) {
    ajLiveHashEl.textContent = liveSha;
    ajLiveHashEl.classList.toggle('is-mismatch', liveSha !== ajLockedSha);
  }

  ajApprovalCard?.classList.toggle('is-tripped', mode === 'tripped');
  ajVerdictBox?.classList.toggle('is-tripped', mode === 'tripped');
  if (ajApprovalBadge) {
    ajApprovalBadge.className = 'approval-pill';
    if (mode === 'approved') {
      ajApprovalBadge.classList.add('is-ok');
      ajApprovalBadge.textContent = '已验签放行';
    } else if (mode === 'tripped') {
      ajApprovalBadge.classList.add('is-tripped');
      ajApprovalBadge.textContent = '1-Byte 篡改熔断';
    } else {
      ajApprovalBadge.textContent = '待审批';
    }
  }

  if (ajVerdictBox) {
    if (mode === 'tripped') {
      ajVerdictBox.textContent = '熔断阻断：检测到 transfer_usd 被篡改 1 字节，SHA-256 不匹配，Fail-Closed 策略已拒绝外发。';
    } else if (mode === 'approved') {
      ajVerdictBox.textContent = '放行确认：载荷 SHA-256 与人工审批锁定值一致，已安全发送。';
    } else {
      ajVerdictBox.textContent = '状态正常：当前载荷指纹与审批快照完全一致。';
    }
  }
}

document.getElementById('ajApproveBtn')?.addEventListener('click', () => {
  updateAjApproval(ajTampered ? 'tripped' : 'approved');
});
document.getElementById('ajTamperBtn')?.addEventListener('click', () => {
  ajTampered = true;
  updateAjApproval('tripped');
});
document.getElementById('ajResetBtn')?.addEventListener('click', () => {
  ajTampered = false;
  updateAjApproval('pending');
});

updateAjApproval('pending');

/* ─── GSAP ScrollTrigger Animations (Zero opacity:0 traps) ─── */
if (!prefersReduced) {
  gsap.utils.toArray<HTMLElement>('.aj-bar-fill').forEach((el) => {
    const pct = el.dataset.pct || '50';
    gsap.fromTo(
      el,
      { width: '0%' },
      {
        width: `${pct}%`,
        duration: 0.75,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 94%', once: true },
      }
    );
  });
}

initHeroWireCanvas();
initAjPolyCanvas();

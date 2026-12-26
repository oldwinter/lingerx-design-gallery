import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. Hero Canvas: Local ¥0.00 Cumulative Savings vs Cloud API Token Burn     */
/* -------------------------------------------------------------------------- */
function initHeroCanvas() {
  const canvas = document.getElementById('nw-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(260, Math.floor(rect.width));
    h = Math.max(200, Math.floor(rect.height));
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let frame = 0;
  const draw = () => {
    frame += 1;
    ctx.fillStyle = '#effcf8';
    ctx.fillRect(0, 0, w, h);

    // Subtle horizontal comparison hairlines
    ctx.strokeStyle = '#d8efe6';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const y = Math.round((h / 5) * i) + 0.5;
      ctx.beginPath();
      ctx.moveTo(16, y);
      ctx.lineTo(w - 16, y);
      ctx.stroke();
    }

    const padL = 22;
    const padR = 22;
    const padT = 26;
    const padB = 30;
    const cw = w - padL - padR;
    const ch = h - padT - padB;

    // Cloud API escalating cumulative cost curve (dashed muted grey)
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#64666a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const x = padL + t * cw;
      const y = padT + ch - Math.pow(t, 1.35) * (ch - 10);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // LingerX Local Compute Yield / Throughput rising mint fill + Spruce curve
    const waveOffset = prefersReducedMotion ? 0 : Math.sin(frame * 0.04) * 3;
    ctx.beginPath();
    ctx.moveTo(padL, padT + ch);
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      const x = padL + t * cw;
      const y = padT + ch - (0.18 + 0.72 * Math.pow(t, 0.72)) * (ch - 14) + Math.sin(t * 7 + (prefersReducedMotion ? 0 : frame * 0.05)) * 2.5;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(padL + cw, padT + ch);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, padT, 0, padT + ch);
    grad.addColorStop(0, 'rgba(0, 130, 84, 0.24)');
    grad.addColorStop(1, 'rgba(0, 130, 84, 0.02)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Spruce Green primary curve
    ctx.strokeStyle = '#008254';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    let endX = padL + cw;
    let endY = padT + 20;
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      const x = padL + t * cw;
      const y = padT + ch - (0.18 + 0.72 * Math.pow(t, 0.72)) * (ch - 14) + Math.sin(t * 7 + (prefersReducedMotion ? 0 : frame * 0.05)) * 2.5;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      if (i === 28) {
        endX = x;
        endY = y;
      }
    }
    ctx.stroke();

    // Local ¥0.00 flat baseline along bottom in Lime accent
    ctx.strokeStyle = '#8dc63f';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(padL, padT + ch - 2);
    ctx.lineTo(padL + cw, padT + ch - 2);
    ctx.stroke();

    // Endpoint beacon dot
    ctx.fillStyle = '#008254';
    ctx.beginPath();
    ctx.arc(endX, endY + waveOffset * 0.2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8fdac';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Labels
    ctx.font = '700 11px Montserrat, sans-serif';
    ctx.fillStyle = '#006642';
    ctx.fillText('▲ LingerX 本地吞吐 (最高 399 tok/s)', padL + 4, 15);
    ctx.fillStyle = '#64666a';
    if (w < 380) {
      ctx.fillText('--- 云端 API 累进账单', padL + 4, 31);
    } else {
      ctx.fillText('--- 云端 API 累进账单', Math.max(padL + 4, w - 154), 15);
    }
    ctx.fillStyle = '#00482f';
    ctx.fillText('LingerX 云端账单: ¥0.00 (128K–256K BasinKV)', padL + 4, h - 10);

    if (!prefersReducedMotion) {
      requestAnimationFrame(draw);
    }
  };
  draw();
}
initHeroCanvas();

/* -------------------------------------------------------------------------- */
/* 2. Module 1: PolyStrata MoE + BasinKV Interactive Rail & Canvas            */
/* -------------------------------------------------------------------------- */
type NwPolyKey = '8g' | '12g' | '24g' | 'm5';

interface NwPolySpec {
  title: string;
  desc: string;
  speed: string;
  model: string;
  ctx: string;
  vram: number;
  ram: number;
  nvme: number;
  kvSave: number;
  supportsDflash: boolean;
}

const NW_POLY: Record<NwPolyKey, NwPolySpec> = {
  '8g': {
    title: '消费级 8 GB 显存畅跑 128K 长上下文推理',
    desc: '借助 BasinKV 稀疏卸载，Qwen4-35B-A3B 在 8 GB 显存即可稳定维持 82–94 tok/s，告别显存爆炸。',
    speed: '82–94 tok/s',
    model: 'Qwen4-35B-A3B · 128K',
    ctx: '128K · BasinKV -68% VRAM',
    vram: 36,
    ram: 48,
    nvme: 16,
    kvSave: 68,
    supportsDflash: false,
  },
  '12g': {
    title: 'RTX 3060 12 GB + 64 GB RAM 稳跑 125B Claude 级推理',
    desc: '热专家常驻 GPU VRAM (28%)、温专家协同系统内存 (54%)、冷专家按需由 NVMe 零阻塞预取 (18%)，在消费级主机上实现全本地 45.5 tok/s。',
    speed: '45.5 tok/s',
    model: 'Qwen3.8-Flash-Next 125B',
    ctx: '128K · BasinKV -72% VRAM',
    vram: 28,
    ram: 54,
    nvme: 18,
    kvSave: 72,
    supportsDflash: false,
  },
  '24g': {
    title: 'RTX 4090 D 24 GB 在 256K 飙至 131–191 tok/s',
    desc: '24 GB 显存承载 62% 热专家权重，开启 DFlash2 投机解码后峰值突破 399 tok/s @ 256K，远超云端 API 响应体感。',
    speed: '131–191 tok/s',
    model: 'Qwen4-35B-A3B / 125B',
    ctx: '256K · BasinKV -79% VRAM',
    vram: 62,
    ram: 30,
    nvme: 8,
    kvSave: 79,
    supportsDflash: true,
  },
  m5: {
    title: 'Apple M5 Ultra 统一内存稳定 105 tok/s @ 256K',
    desc: '统一内存高带宽与 BasinKV 稀疏缓存高度契合，长程上下文稳定保持 105 tok/s，静音且零云端费用。',
    speed: '105 tok/s',
    model: 'Unified Memory 256K',
    ctx: '256K · BasinKV -75% VRAM',
    vram: 78,
    ram: 18,
    nvme: 4,
    kvSave: 75,
    supportsDflash: false,
  },
};

let activeNwPoly: NwPolyKey = '12g';
let nwDflash = false;

const nwPolyTitle = document.getElementById('nw-poly-title');
const nwPolyDesc = document.getElementById('nw-poly-desc');
const nwPolySpeed = document.getElementById('nw-poly-speed');
const nwPolyModel = document.getElementById('nw-poly-model');
const nwPolyCtx = document.getElementById('nw-poly-ctx');
const nwVramPct = document.getElementById('nw-vram-pct');
const nwRamPct = document.getElementById('nw-ram-pct');
const nwNvmePct = document.getElementById('nw-nvme-pct');
const nwDflashBtn = document.getElementById('nw-dflash-btn');

function updateNwPoly() {
  const spec = NW_POLY[activeNwPoly];
  const boostOn = nwDflash && spec.supportsDflash;
  if (nwPolyTitle) nwPolyTitle.textContent = boostOn ? 'RTX 4090 D 24 GB + DFlash2 峰值直冲 399 tok/s！' : spec.title;
  if (nwPolyDesc) nwPolyDesc.textContent = spec.desc;
  if (nwPolySpeed) nwPolySpeed.textContent = boostOn ? '399 tok/s' : spec.speed;
  if (nwPolyModel) nwPolyModel.textContent = boostOn ? 'DFlash2 投机解码已开启' : spec.model;
  if (nwPolyCtx) nwPolyCtx.textContent = spec.ctx;
  if (nwVramPct) nwVramPct.textContent = `${spec.vram}%`;
  if (nwRamPct) nwRamPct.textContent = `${spec.ram}%`;
  if (nwNvmePct) nwNvmePct.textContent = `${spec.nvme}%`;
  if (nwDflashBtn) {
    nwDflashBtn.setAttribute('aria-pressed', String(nwDflash));
    nwDflashBtn.classList.toggle('is-active', nwDflash);
    nwDflashBtn.textContent = nwDflash
      ? '✓ DFlash2 投机解码已激活 (399 tok/s)'
      : '开启 DFlash2 投机解码 (4090 D 399 tok/s)';
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-poly]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const k = btn.dataset.poly as NwPolyKey;
    if (!NW_POLY[k]) return;
    activeNwPoly = k;
    document.querySelectorAll<HTMLButtonElement>('[data-poly]').forEach((b) => {
      const on = b.dataset.poly === k;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    updateNwPoly();
  });
});

nwDflashBtn?.addEventListener('click', () => {
  nwDflash = !nwDflash;
  if (nwDflash && activeNwPoly !== '24g') {
    activeNwPoly = '24g';
    document.querySelectorAll<HTMLButtonElement>('[data-poly]').forEach((b) => {
      const on = b.dataset.poly === '24g';
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
  }
  updateNwPoly();
});

updateNwPoly();

function initPolyCanvas() {
  const canvas = document.getElementById('nw-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(280, Math.floor(rect.width));
    h = Math.max(200, Math.floor(rect.height));
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let tick = 0;
  const render = () => {
    tick += 1;
    const spec = NW_POLY[activeNwPoly];
    const mult = nwDflash && spec.supportsDflash ? 2.0 : 1.0;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    const isNarrow = w < 580;
    const leftW = isNarrow ? w - 32 : Math.floor(w * 0.54);

    // Left: 3-tier PolyStrata allocation bars with live moving throughput tokens
    const tiers = [
      { name: 'GPU VRAM 热专家', pct: spec.vram, color: '#008254', bg: '#e3faf2', spd: 2.2 * mult },
      { name: '系统 RAM 温专家', pct: spec.ram, color: '#006642', bg: '#effcf8', spd: 1.4 * mult },
      { name: 'NVMe 冷专家预取', pct: spec.nvme, color: '#8dc63f', bg: '#f7f7f7', spd: 0.85 * mult },
    ];

    tiers.forEach((t, idx) => {
      const y = 26 + idx * 70;
      ctx.font = '700 12px Montserrat, sans-serif';
      ctx.fillStyle = '#000000';
      ctx.fillText(t.name, 16, y);
      ctx.fillStyle = '#006642';
      ctx.fillText(`${t.pct}%`, leftW - 30, y);

      const bx = 16;
      const by = y + 12;
      const bw = leftW - 16;
      const bh = 28;
      ctx.fillStyle = t.bg;
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = '#d8d9da';
      ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);

      const fillW = Math.round((bw * t.pct) / 100);
      ctx.fillStyle = t.color;
      ctx.fillRect(bx, by, fillW, bh);

      // Token pulses
      for (let i = 0; i < 4; i++) {
        const pos = prefersReducedMotion
          ? ((i * 0.24) % 1) * (bw - 18)
          : ((tick * 0.008 * t.spd + i * 0.24) % 1) * (bw - 18);
        const px = bx + 6 + pos;
        ctx.fillStyle = px < bx + fillW ? '#e8fdac' : '#008254';
        ctx.fillRect(px, by + 9, 10, 10);
      }
    });

    // Right: BasinKV VRAM Footprint Savings Chart
    if (!isNarrow) {
      const rx = leftW + 26;
      const rw = w - rx - 20;
      const ry = 34;
      const rh = h - 62;

      ctx.strokeStyle = '#ebebec';
      ctx.beginPath();
      ctx.moveTo(leftW + 12, 16);
      ctx.lineTo(leftW + 12, h - 16);
      ctx.stroke();

      ctx.font = '700 12px Montserrat, sans-serif';
      ctx.fillStyle = '#000000';
      ctx.fillText(`BasinKV 显存占用对比 (节省 ${spec.kvSave}%)`, rx, 20);

      // Mint saved-area shading
      ctx.fillStyle = '#effcf8';
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = '#d8d9da';
      ctx.strokeRect(rx + 0.5, ry + 0.5, rw - 1, rh - 1);

      // Dense KV line (red-ish warning dashed)
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#de2828';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(rx + 10, ry + rh - 14);
      ctx.lineTo(rx + rw - 10, ry + 14);
      ctx.stroke();
      ctx.setLineDash([]);

      // BasinKV curve (Spruce Green)
      ctx.strokeStyle = '#008254';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const p = i / 24;
        const px = rx + 10 + p * (rw - 20);
        const wave = prefersReducedMotion ? 0 : Math.sin(tick * 0.06 + i * 0.4) * 2;
        const py = ry + rh - 14 - Math.pow(p, 0.45) * (1 - spec.kvSave / 100) * (rh - 26) + wave;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.font = '600 11px Montserrat, sans-serif';
      ctx.fillStyle = '#de2828';
      ctx.fillText('--- 传统 Dense KV', rx + 12, ry + 18);
      ctx.fillStyle = '#006642';
      ctx.fillText(`─── BasinKV 稀疏卸载 (-${spec.kvSave}%)`, rx + 12, ry + rh - 18);
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(render);
    }
  };
  render();
}
initPolyCanvas();

/* -------------------------------------------------------------------------- */
/* 3. Module 2: Privacy Airlock + Air-Gap 0 B                                 */
/* -------------------------------------------------------------------------- */
type NwScene = 'apikey' | 'ip' | 'project';

const NW_SCENES: Record<NwScene, { local: string; cloud: string; restore: string; badge: string }> = {
  apikey: {
    local: 'POST /v1/payouts\nAuthorization: Bearer <span class="hl-secret">sk-live-lx94a8f0c2e71b3d</span>\n# 分析错误码并给出幂等重试代码',
    cloud: 'POST /v1/payouts\nAuthorization: Bearer <span class="hl-mask">[AIRLOCK_KEY_01]</span>\n# 分析错误码并给出幂等重试代码',
    restore: 'SSE 毫秒级还原：在客户端易失内存中恢复 <span class="hl-secret">sk-live-lx94a8f0c2e71b3d</span>，并建议托管至 Fill-Not-Reveal 凭据金库。',
    badge: '出站明文：0 B · 已脱敏转发 412 B',
  },
  ip: {
    local: 'psql -h <span class="hl-secret">10.24.8.19</span> -U auditor -d ledger_prod\n# 诊断内网主库 <span class="hl-secret">10.24.8.19</span> 慢查询索引',
    cloud: 'psql -h <span class="hl-mask">[AIRLOCK_IP_01]</span> -U auditor -d ledger_prod\n# 诊断内网主库 <span class="hl-mask">[AIRLOCK_IP_01]</span> 慢查询索引',
    restore: 'SSE 毫秒级还原：已输出 EXPLAIN ANALYZE 索引优化方案，目标主机原位还原为 <span class="hl-secret">10.24.8.19</span>。',
    badge: '出站明文：0 B · 已脱敏转发 386 B',
  },
  project: {
    local: '整理 <span class="hl-secret">Project-Helios-Q4</span> 估值与 <span class="hl-secret">NDA-2026-8841</span> 条款\n# 生成 3 条尽调风险清单写入 Memory Wiki',
    cloud: '整理 <span class="hl-mask">[AIRLOCK_PROJ_01]</span> 估值与 <span class="hl-mask">[AIRLOCK_DOC_02]</span> 条款\n# 生成 3 条尽调风险清单写入 Memory Wiki',
    restore: 'SSE 毫秒级还原：<span class="hl-secret">Project-Helios-Q4</span> (<span class="hl-secret">NDA-2026-8841</span>) 风险清单已落盘本机 ~/.lingerx/wiki/，零明文外泄。',
    badge: '出站明文：0 B · 已脱敏转发 448 B',
  },
};

let activeNwScene: NwScene = 'apikey';
let nwAirgap = false;

const nwAirlockCard = document.getElementById('nw-airlock-card');
const nwRibbon = document.getElementById('nw-airlock-ribbon');
const nwLocal = document.getElementById('nw-airlock-local');
const nwCloud = document.getElementById('nw-airlock-cloud');
const nwRestore = document.getElementById('nw-airlock-restore');
const nwCloudLabel = document.getElementById('nw-cloud-label');
const nwEgressBadge = document.getElementById('nw-egress-badge');
const nwAirgapBtn = document.getElementById('nw-airgap-btn');

function renderNwAirlock() {
  const s = NW_SCENES[activeNwScene];
  if (nwLocal) nwLocal.innerHTML = s.local;
  nwAirlockCard?.classList.toggle('is-airgap', nwAirgap);

  if (nwAirgap) {
    if (nwRibbon) nwRibbon.textContent = 'AIR-GAP 0 B HARD-LOCK ENGAGED · 4 PROCESSES PURE LOCAL';
    if (nwCloudLabel) nwCloudLabel.textContent = '02. 出站载荷（已硬阻断 · 0 B）';
    if (nwCloud) {
      nwCloud.innerHTML =
        '<span class="hl-lock">[0 B EGRESS · AIR-GAPPED]</span>\n四进程全部锁定本机回环，公网连接已物理级阻断。\n本条请求自动交由本地 PolyStrata 引擎离线处理。';
    }
    if (nwRestore) {
      nwRestore.innerHTML = '本机 PolyStrata 推理完成（0 B 外发），已直接同步至本机 Memory Wiki。';
    }
    if (nwEgressBadge) nwEgressBadge.textContent = 'AIR-GAP 硬锁生效：公网出站 0 B';
  } else {
    if (nwRibbon) nwRibbon.textContent = 'VOLATILE RAM SCRUBBING · 0 SECRETS LEAKED';
    if (nwCloudLabel) nwCloudLabel.textContent = '02. 出站载荷（云端仅见占位符）';
    if (nwCloud) nwCloud.innerHTML = s.cloud;
    if (nwRestore) nwRestore.innerHTML = s.restore;
    if (nwEgressBadge) nwEgressBadge.textContent = s.badge;
  }

  document.querySelectorAll<HTMLElement>('.audit-stat').forEach((el) => {
    const txt = nwAirgap ? el.dataset.locked : el.dataset.normal;
    if (txt) el.textContent = txt;
    el.classList.toggle('is-blocked', nwAirgap && Boolean(txt?.includes('BLOCKED') || txt?.includes('OFFLINE')));
  });

  if (nwAirgapBtn) {
    nwAirgapBtn.setAttribute('aria-pressed', String(nwAirgap));
    nwAirgapBtn.textContent = nwAirgap ? '已锁定 AIR-GAP 0 B（点击解除）' : '开启 AIR-GAP 0 B 硬锁';
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const sc = btn.dataset.scene as NwScene;
    if (!NW_SCENES[sc]) return;
    activeNwScene = sc;
    document.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach((b) => {
      const on = b.dataset.scene === sc;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    renderNwAirlock();
  });
});

nwAirgapBtn?.addEventListener('click', () => {
  nwAirgap = !nwAirgap;
  renderNwAirlock();
});

renderNwAirlock();

// Accordion toggle
document.querySelectorAll<HTMLButtonElement>('.accordion-trigger').forEach((btn) => {
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!open));
    const body = btn.nextElementSibling as HTMLElement | null;
    if (body) body.hidden = open;
    const chev = btn.querySelector('.acc-chev');
    if (chev) chev.textContent = open ? '▾' : '▴';
  });
});

/* -------------------------------------------------------------------------- */
/* 4. Module 3: 6-Tier Consumer Hardware Comparison Table                     */
/* -------------------------------------------------------------------------- */
interface NwBenchRow {
  group: 'mac' | 'nvidia';
  hw: string;
  model: string;
  speed: string;
  score: string;
  stars: string;
  tier: string;
}

const NW_BENCH: NwBenchRow[] = [
  { group: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: '41 tok/s', score: '31.5', stars: '★★★☆☆', tier: '≈ Gemini 2.5 Pro' },
  { group: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: '29.9 tok/s', score: '53.4', stars: '★★★★☆', tier: '≈ Claude Sonnet 4.6' },
  { group: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: '30 tok/s', score: '54.2', stars: '★★★★☆', tier: '≈ Claude Sonnet 4.6' },
  { group: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: '50 tok/s', score: '53.9', stars: '★★★★☆', tier: '≈ Claude Sonnet 4.6' },
  { group: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: '68 tok/s', score: '53.9', stars: '★★★★☆', tier: '≈ Claude Sonnet 4.6' },
  { group: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: '128.5 tok/s', score: '58.8', stars: '★★★★★', tier: '≈ Claude Opus 4.6' },
];

const nwTbody = document.getElementById('nw-bench-tbody');
function renderNwTable(filter: 'all' | 'mac' | 'nvidia') {
  if (!nwTbody) return;
  const rows = filter === 'all' ? NW_BENCH : NW_BENCH.filter((r) => r.group === filter);
  nwTbody.innerHTML = rows
    .map(
      (r) => `<tr>
      <td class="nw-hw-cell">${r.hw}</td>
      <td><code class="nw-model-code">${r.model}</code></td>
      <td class="nw-speed-val">${r.speed}</td>
      <td><strong>${r.score}</strong><span class="nw-stars" aria-hidden="true">${r.stars}</span></td>
      <td><span class="nw-tier-tag">${r.tier}</span></td>
    </tr>`
    )
    .join('');
}

document.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.filter as 'all' | 'mac' | 'nvidia';
    document.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((b) => {
      const on = b.dataset.filter === f;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    renderNwTable(f);
  });
});

renderNwTable('all');

/* -------------------------------------------------------------------------- */
/* 5. Module 4: Install + Ed25519 Dry-Run + SHA-256 Hash-Lock Approval        */
/* -------------------------------------------------------------------------- */
type NwPlat = 'macos' | 'windows' | 'linux' | 'mobile';

const NW_PLATS: Record<NwPlat, { cmd: string; note: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '原生包：macOS Apple Silicon (.dmg) · 免 sudo · 支持 LINGERX_DRY_RUN=1 · 升级保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '原生包：Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash · 无需 WSL · 免 UAC',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '原生包：Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 与 Ed25519 边缘验签',
  },
  mobile: {
    cmd: 'lingerx pair --mobile --qr # Android (.apk) + iOS TestFlight 端到端加密配对',
    note: '移动端：Android (.apk) + iOS TestFlight · 随时审批 SHA-256 哈希锁并远程查看 Live Center',
  },
};

const nwCmdInput = document.getElementById('nw-install-cmd') as HTMLInputElement | null;
const nwPkgNote = document.getElementById('nw-pkg-note');
const nwCopyBtn = document.getElementById('nw-copy-btn');

document.querySelectorAll<HTMLButtonElement>('[data-plat]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const p = btn.dataset.plat as NwPlat;
    if (!NW_PLATS[p]) return;
    document.querySelectorAll<HTMLButtonElement>('[data-plat]').forEach((b) => {
      const on = b.dataset.plat === p;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    if (nwCmdInput) nwCmdInput.value = NW_PLATS[p].cmd;
    if (nwPkgNote) nwPkgNote.textContent = NW_PLATS[p].note;
    if (nwCopyBtn) nwCopyBtn.textContent = '复制命令';
  });
});

nwCopyBtn?.addEventListener('click', async () => {
  if (!nwCmdInput) return;
  try {
    await navigator.clipboard.writeText(nwCmdInput.value);
  } catch {
    // ignore clipboard fallback
  }
  nwCopyBtn.textContent = '✓ 已复制';
  window.setTimeout(() => {
    nwCopyBtn.textContent = '复制命令';
  }, 1800);
});

// Ed25519 Dry-Run Replay
const nwDryrunBtn = document.getElementById('nw-dryrun-btn');
const nwDryrunSteps = document.getElementById('nw-dryrun-steps');
if (nwDryrunBtn && nwDryrunSteps) {
  let timer: number | null = null;
  nwDryrunBtn.addEventListener('click', () => {
    if (timer) window.clearInterval(timer);
    const items = [
      '✓ [1/4] LINGERX_DRY_RUN=1：向 Cloudflare Worker 边缘请求 v0.13.0 清单...',
      '✓ [2/4] 校验固定 Ed25519 公钥：a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '✓ [3/4] Fail-Closed 验签通过 (signature=VALID) · 二进制 SHA-256 一致',
      '✓ [4/4] 预检完成：0 副作用写入 · 免 sudo/UAC · 完整保留 ~/.lingerx',
    ];
    if (prefersReducedMotion) {
      nwDryrunSteps.innerHTML = items.map((t) => `<li class="step-ok">${t}</li>`).join('');
      return;
    }
    let idx = 0;
    nwDryrunSteps.innerHTML = '';
    timer = window.setInterval(() => {
      if (idx >= items.length) {
        if (timer) window.clearInterval(timer);
        return;
      }
      const li = document.createElement('li');
      li.className = 'step-ok';
      li.textContent = items[idx];
      nwDryrunSteps.appendChild(li);
      idx += 1;
    }, 280);
  });
}

// SHA-256 Hash-Lock Approval Card
const NW_LOCK_HASH = '8f4e2a91c0b74d3e6a15c8b2f9041d7e23a6c5b8e1f04d9a7c3b2e6f8a1d4c90';
const NW_TAMPER_HASH = '9d12c4b0e78a53f16b29d4c8e0a73f5b12c6a9d4e8f0b3c75a21d8e6f4c9a0b3';

const nwHashLive = document.getElementById('nw-hash-live');
const nwApprovalPill = document.getElementById('nw-approval-pill');
const nwApprovalMsg = document.getElementById('nw-approval-msg');
const nwApproveBtn = document.getElementById('nw-approve-btn') as HTMLButtonElement | null;
const nwTamperBtn = document.getElementById('nw-tamper-btn');
const nwResetBtn = document.getElementById('nw-reset-btn');

let nwTampered = false;
function setNwApproval(mode: 'pending' | 'approved' | 'tampered') {
  if (!nwHashLive || !nwApprovalPill || !nwApprovalMsg || !nwApproveBtn) return;
  nwHashLive.classList.remove('is-error');
  nwApprovalMsg.classList.remove('is-error', 'is-ok');

  if (mode === 'pending') {
    nwTampered = false;
    nwHashLive.textContent = NW_LOCK_HASH;
    nwApprovalPill.textContent = '待人工审批';
    nwApproveBtn.disabled = false;
    nwApprovalMsg.textContent = '当前载荷完整无损，点击“批准并放行”签发执行，或点击“模拟 1-bit 篡改”验证即时熔断机制。';
  } else if (mode === 'approved') {
    if (nwTampered) return;
    nwApprovalPill.textContent = '已验签放行';
    nwApprovalMsg.classList.add('is-ok');
    nwApprovalMsg.textContent = '✓ 执行前二次比对 SHA-256 完全一致，已安全放行并记录本机不可抵赖审计日志。';
  } else {
    nwTampered = true;
    nwHashLive.textContent = NW_TAMPER_HASH;
    nwHashLive.classList.add('is-error');
    nwApprovalPill.textContent = '熔断拦截';
    nwApproveBtn.disabled = true;
    nwApprovalMsg.classList.add('is-error');
    nwApprovalMsg.textContent = '⚠ 检测到 1-bit 载荷篡改！实时 SHA-256 与锁定哈希不一致，外发动作已被 Fail-Closed 熔断阻断。';
  }
}

nwApproveBtn?.addEventListener('click', () => setNwApproval('approved'));
nwTamperBtn?.addEventListener('click', () => setNwApproval('tampered'));
nwResetBtn?.addEventListener('click', () => setNwApproval('pending'));

/* -------------------------------------------------------------------------- */
/* 6. GSAP + ScrollTrigger Choreographed Reveals (Hero always opacity: 1)     */
/* -------------------------------------------------------------------------- */
if (!prefersReducedMotion) {
  gsap.from('.hero-kpi', {
    y: 12,
    duration: 0.45,
    stagger: 0.08,
    ease: 'power2.out',
    clearProps: 'transform',
  });

  document.querySelectorAll<HTMLElement>('.page-section').forEach((sec) => {
    const items = sec.querySelectorAll('.section-header-block, .section-panel-mint, .product-card, .comparison-card, .category-tile, .cmd-container');
    if (items.length === 0) return;
    gsap.from(items, {
      y: 18,
      duration: 0.5,
      stagger: 0.06,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: sec,
        start: 'top 86%',
        once: true,
      },
    });
  });

  document.querySelectorAll<HTMLElement>('.nw-bar-fill').forEach((bar) => {
    const pct = bar.dataset.width || '50';
    gsap.fromTo(
      bar,
      { width: '0%' },
      {
        width: `${pct}%`,
        duration: 0.75,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: bar.closest('.rate-card') || bar,
          start: 'top 88%',
          once: true,
        },
      }
    );
  });
}

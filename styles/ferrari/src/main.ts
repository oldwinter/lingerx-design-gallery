import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. Full-Bleed Cinema Hero Canvas: Maranello Wind-Tunnel & Rosso Corsa Aero */
/* -------------------------------------------------------------------------- */
function initFerrariHeroCanvas() {
  const canvas = document.getElementById('ferrari-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(320, Math.floor(rect.width));
    h = Math.max(500, Math.floor(rect.height));
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const particles = Array.from({ length: 42 }, (_, i) => ({
    x: ((i * 73) % 100) / 100,
    y: 0.12 + ((i * 29) % 68) / 100,
    speed: 0.002 + (i % 5) * 0.0011,
    len: 36 + (i % 6) * 24,
    red: i % 4 === 0,
  }));

  let t = 0;
  const draw = () => {
    t += 1;

    // Warm near-black atmospheric gradient
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#222222');
    bg.addColorStop(0.55, '#181818');
    bg.addColorStop(1, '#101010');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle precision engineering blueprint grid in upper tunnel
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 80) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
      ctx.stroke();
    }

    // Sculpted aerodynamic silhouette & wind-tunnel streamlines
    const centerY = h * 0.44;
    for (let layer = 0; layer < 14; layer++) {
      const ratio = layer / 13;
      const yOffset = (layer - 6.5) * 22;
      const isPrimaryRed = layer === 5 || layer === 6 || layer === 7;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 24) {
        const nx = x / w;
        // Aerodynamic airfoil arch cresting around x = 0.58
        const crest = Math.exp(-Math.pow((nx - 0.58) / 0.24, 2)) * (95 - Math.abs(layer - 6.5) * 9);
        const phase = prefersReducedMotion ? 0 : t * 0.032;
        const ripple = Math.sin(nx * 9 - phase + layer * 0.45) * 4.5;
        const py = centerY + yOffset - crest + ripple;
        if (x === 0) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }

      if (isPrimaryRed) {
        const rGrad = ctx.createLinearGradient(w * 0.15, 0, w * 0.95, 0);
        rGrad.addColorStop(0, 'rgba(218, 41, 28, 0.04)');
        rGrad.addColorStop(0.55, 'rgba(218, 41, 28, 0.92)');
        rGrad.addColorStop(0.82, 'rgba(255, 86, 64, 0.95)');
        rGrad.addColorStop(1, 'rgba(218, 41, 28, 0.05)');
        ctx.strokeStyle = rGrad;
        ctx.lineWidth = layer === 6 ? 3.2 : 1.6;
      } else {
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.06 + (1 - Math.abs(ratio - 0.5) * 1.6) * 0.16})`;
        ctx.lineWidth = 1;
      }
      ctx.stroke();
    }

    // Signature Rosso Corsa rear aero light-blade glow
    const glow = ctx.createRadialGradient(w * 0.62, centerY - 24, 8, w * 0.62, centerY - 24, Math.min(w, h) * 0.44);
    glow.addColorStop(0, 'rgba(218, 41, 28, 0.28)');
    glow.addColorStop(0.45, 'rgba(160, 12, 1, 0.09)');
    glow.addColorStop(1, 'rgba(24, 24, 24, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // High-velocity slipstream streaks
    particles.forEach((p) => {
      const px = prefersReducedMotion ? p.x * w : ((p.x + t * p.speed) % 1.2 - 0.1) * w;
      const py = p.y * h;
      const streakGrad = ctx.createLinearGradient(px - p.len, py, px, py);
      if (p.red) {
        streakGrad.addColorStop(0, 'rgba(218, 41, 28, 0)');
        streakGrad.addColorStop(1, 'rgba(218, 41, 28, 0.85)');
      } else {
        streakGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        streakGrad.addColorStop(1, 'rgba(255, 255, 255, 0.25)');
      }
      ctx.strokeStyle = streakGrad;
      ctx.lineWidth = p.red ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(px - p.len, py);
      ctx.lineTo(px, py);
      ctx.stroke();
    });

    // Upper-right F1 telemetry HUD ticks
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fillText('MARANELLO LOCAL TELEMETRY // POLYSTRATA + BASINKV', Math.max(24, w - 380), 34);
    ctx.fillStyle = '#da291c';
    ctx.fillText('● LIVE ENGINE READY · ¥0.00 CLOUD FEE', Math.max(24, w - 380), 52);

    if (!prefersReducedMotion) {
      requestAnimationFrame(draw);
    }
  };
  draw();
}
initFerrariHeroCanvas();

/* -------------------------------------------------------------------------- */
/* 2. Module 1: PolyStrata Powerunit Telemetry Pit-Wall                       */
/* -------------------------------------------------------------------------- */
type FeTierKey = '8g' | '12g' | '24g' | 'm5';

interface FeTier {
  hwLabel: string;
  speedNum: string;
  speedUnit: string;
  ctxNum: string;
  kvUnit: string;
  vram: number;
  ram: number;
  nvme: number;
  kvSave: number;
  note: string;
  rpmRatio: number;
  supportsDflash: boolean;
}

const FE_TIERS: Record<FeTierKey, FeTier> = {
  '8g': {
    hwLabel: 'CONSUMER 8 GB VRAM · QWEN4-35B-A3B',
    speedNum: '82–94',
    speedUnit: 'TOK/S · 128K BASINKV',
    ctxNum: '128K',
    kvUnit: 'SPARSE OFFLOAD -68% VRAM',
    vram: 36,
    ram: 48,
    nvme: 16,
    kvSave: 68,
    note: 'BasinKV 稀疏卸载让 8 GB 消费级显卡也能在 128K 长上下文跑出 82–94 tok/s，全程 ¥0.00 云端费。',
    rpmRatio: 0.56,
    supportsDflash: false,
  },
  '12g': {
    hwLabel: 'RTX 3060 12 GB + 64 GB RAM · QWEN3.8-FLASH-NEXT 125B',
    speedNum: '45.5',
    speedUnit: 'TOK/S · 125B CLAUDE-CLASS',
    ctxNum: '128K',
    kvUnit: 'SPARSE OFFLOAD -72% VRAM',
    vram: 28,
    ram: 54,
    nvme: 18,
    kvSave: 72,
    note: '12 GB 消费级显存 + 64 GB 系统内存协同运行 125B Claude 级推理，热/温/冷三级零阻塞预取，云端成本 ¥0.00。',
    rpmRatio: 0.44,
    supportsDflash: false,
  },
  '24g': {
    hwLabel: 'RTX 4090 D 24 GB + 64 GB RAM · 256K FLAGSHIP',
    speedNum: '191',
    speedUnit: 'TOK/S (131–191) · 256K',
    ctxNum: '256K',
    kvUnit: 'SPARSE OFFLOAD -79% VRAM',
    vram: 62,
    ram: 30,
    nvme: 8,
    kvSave: 79,
    note: 'RTX 4090 D 24 GB 在 256K 上下文稳跑 131–191 tok/s；开启 DFlash2 投机解码峰值直冲 399 tok/s。',
    rpmRatio: 0.78,
    supportsDflash: true,
  },
  m5: {
    hwLabel: 'APPLE M5 ULTRA UNIFIED · 256K SILENT POWERUNIT',
    speedNum: '105',
    speedUnit: 'TOK/S · 256K SUSTAINED',
    ctxNum: '256K',
    kvUnit: 'SPARSE OFFLOAD -75% VRAM',
    vram: 78,
    ram: 18,
    nvme: 4,
    kvSave: 75,
    note: 'Apple M5 Ultra 统一内存稳定维持 105 tok/s @ 256K，极低噪音与功耗，零云端 API 依赖。',
    rpmRatio: 0.66,
    supportsDflash: false,
  },
};

let activeFeTier: FeTierKey = '12g';
let feDflash = false;

const feHwLabel = document.getElementById('fe-hw-label');
const feSpeedNum = document.getElementById('fe-speed-num');
const feSpeedUnit = document.getElementById('fe-speed-unit');
const feCtxNum = document.getElementById('fe-ctx-num');
const feKvUnit = document.getElementById('fe-kv-unit');
const feVram = document.getElementById('fe-vram');
const feRam = document.getElementById('fe-ram');
const feNvme = document.getElementById('fe-nvme');
const feTierNote = document.getElementById('fe-tier-note');
const feDflashBtn = document.getElementById('fe-dflash-btn');

function updateFeTier() {
  const t = FE_TIERS[activeFeTier];
  const boost = feDflash && t.supportsDflash;
  if (feHwLabel) feHwLabel.textContent = boost ? 'RTX 4090 D 24 GB · DFLASH2 OVERDRIVE ENGAGED' : t.hwLabel;
  if (feSpeedNum) feSpeedNum.textContent = boost ? '399' : t.speedNum;
  if (feSpeedUnit) feSpeedUnit.textContent = boost ? 'TOK/S PEAK · DFLASH2 256K' : t.speedUnit;
  if (feCtxNum) feCtxNum.textContent = t.ctxNum;
  if (feKvUnit) feKvUnit.textContent = t.kvUnit;
  if (feVram) feVram.textContent = `${t.vram}%`;
  if (feRam) feRam.textContent = `${t.ram}%`;
  if (feNvme) feNvme.textContent = `${t.nvme}%`;
  if (feTierNote) {
    feTierNote.textContent = boost
      ? 'DFlash2 投机解码已激活！RTX 4090 D 24 GB 在 256K 超长上下文达到 399 tok/s 赛场级峰值，云端费用 ¥0.00。'
      : t.note;
  }
  if (feDflashBtn) {
    feDflashBtn.setAttribute('aria-pressed', String(feDflash));
    feDflashBtn.textContent = feDflash ? 'DFLASH2 ACTIVE · 399 TOK/S' : 'ENGAGE DFLASH2 (399 TOK/S)';
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-tier]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const k = btn.dataset.tier as FeTierKey;
    if (!FE_TIERS[k]) return;
    activeFeTier = k;
    document.querySelectorAll<HTMLButtonElement>('[data-tier]').forEach((b) => {
      const active = b.dataset.tier === k;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    updateFeTier();
  });
});

feDflashBtn?.addEventListener('click', () => {
  feDflash = !feDflash;
  if (feDflash && activeFeTier !== '24g') {
    activeFeTier = '24g';
    document.querySelectorAll<HTMLButtonElement>('[data-tier]').forEach((b) => {
      const active = b.dataset.tier === '24g';
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
  }
  updateFeTier();
});

updateFeTier();

function initFerrariPolyCanvas() {
  const canvas = document.getElementById('ferrari-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(280, Math.floor(rect.width));
    h = Math.max(220, Math.floor(rect.height));
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let frame = 0;
  const render = () => {
    frame += 1;
    const tier = FE_TIERS[activeFeTier];
    const boost = feDflash && tier.supportsDflash;
    const revTarget = boost ? 0.98 : tier.rpmRatio;

    ctx.fillStyle = '#141414';
    ctx.fillRect(0, 0, w, h);

    // Precision dark telemetry grid
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let x = 28; x < w; x += 56) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Top F1 LED RPM Shift Bar (24 segments)
    const segCount = 24;
    const pad = 18;
    const segGap = 4;
    const segW = (w - pad * 2 - segGap * (segCount - 1)) / segCount;
    const litCount = Math.round(
      segCount * Math.min(1, revTarget + (prefersReducedMotion ? 0 : Math.sin(frame * 0.08) * 0.04))
    );

    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillStyle = '#969696';
    ctx.fillText('POLYSTRATA_TOKEN_RPM_TELEMETRY', pad, 18);

    for (let i = 0; i < segCount; i++) {
      const sx = pad + i * (segW + segGap);
      const lit = i < litCount;
      if (!lit) ctx.fillStyle = '#282828';
      else if (i >= 18) ctx.fillStyle = '#da291c';
      else if (i >= 12) ctx.fillStyle = '#ffffff';
      else ctx.fillStyle = '#8f8f8f';
      ctx.fillRect(sx, 28, segW, 12);
    }

    // 3-Tier Gear Lanes + BasinKV Telemetry Curve
    const isNarrow = w < 540;
    const leftW = isNarrow ? w - pad * 2 : Math.floor(w * 0.54);

    const lanes = [
      { label: 'G1 · HOT VRAM', pct: tier.vram, color: '#da291c', spd: boost ? 3.2 : 1.9 },
      { label: 'G2 · WARM RAM', pct: tier.ram, color: '#ffffff', spd: boost ? 2.1 : 1.3 },
      { label: 'G3 · COLD NVME', pct: tier.nvme, color: '#666666', spd: boost ? 1.3 : 0.8 },
    ];

    lanes.forEach((l, idx) => {
      const y = 66 + idx * 62;
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#cccccc';
      ctx.fillText(`${l.label}`, pad, y);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${l.pct}%`, pad + leftW - 34, y);

      const by = y + 10;
      const bh = 22;
      ctx.fillStyle = '#222222';
      ctx.fillRect(pad, by, leftW, bh);
      ctx.fillStyle = l.color;
      ctx.fillRect(pad, by, Math.round((leftW * l.pct) / 100), bh);

      // Speed pulses
      for (let p = 0; p < 4; p++) {
        const pos = prefersReducedMotion
          ? ((p * 0.25) % 1) * (leftW - 14)
          : ((frame * 0.01 * l.spd + p * 0.25) % 1) * (leftW - 14);
        ctx.fillStyle = '#181818';
        ctx.fillRect(pad + pos, by + 6, 8, 10);
      }
    });

    if (!isNarrow) {
      const gx = pad + leftW + 24;
      const gw = w - gx - pad;
      const gy = 76;
      const gh = h - gy - 26;

      ctx.strokeStyle = '#303030';
      ctx.strokeRect(gx + 0.5, gy + 0.5, gw, gh);

      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#969696';
      ctx.fillText(`BASINKV_LOAD (${tier.ctxNum})`, gx, 64);

      // Dense KV dashed ceiling
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#666666';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(gx + 8, gy + gh - 12);
      ctx.lineTo(gx + gw - 10, gy + 14);
      ctx.stroke();
      ctx.setLineDash([]);

      // BasinKV Rosso Corsa curve
      ctx.strokeStyle = '#da291c';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const p = i / 24;
        const px = gx + 8 + p * (gw - 18);
        const wv = prefersReducedMotion ? 0 : Math.sin(frame * 0.08 + i * 0.45) * 2.5;
        const py = gy + gh - 12 - Math.pow(p, 0.42) * (1 - tier.kvSave / 100) * (gh - 26) + wv;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.fillStyle = '#969696';
      ctx.fillText('--- Dense KV', gx + 10, gy + 16);
      ctx.fillStyle = '#da291c';
      ctx.fillText(`─── BasinKV (-${tier.kvSave}%)`, gx + 10, gy + 32);
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(render);
    }
  };
  render();
}
initFerrariPolyCanvas();

/* -------------------------------------------------------------------------- */
/* 3. Module 2: Privacy Airlock + Air-Gap 0 B                                 */
/* -------------------------------------------------------------------------- */
type FeSceneKey = 'apikey' | 'ip' | 'codename';

const FE_SCENES: Record<FeSceneKey, { local: string; cloud: string; restore: string; pill: string }> = {
  apikey: {
    local: 'POST /v1/telemetry/ingest\nX-API-Key: <span class="fe-secret">sk-live-lx94a8f0c2e71b3d</span>\n# 排查 401 拒绝并生成零停机重试模块',
    cloud: 'POST /v1/telemetry/ingest\nX-API-Key: <span class="fe-mask">[REDACT_KEY_01]</span>\n# 排查 401 拒绝并生成零停机重试模块',
    restore: 'SSE_RESTORE[1.0ms] → 客户端内存已原位还原 <span class="fe-secret">sk-live-lx94a8f0c2e71b3d</span>，并绑定 Fill-Not-Reveal 凭据金库。',
    pill: 'EGRESS: 412 B · 0 SECRETS',
  },
  ip: {
    local: 'ssh telemetry@<span class="fe-secret">10.24.8.19</span> "systemctl status pitwall-db"\n# 诊断主库 <span class="fe-secret">10.24.8.19</span> 同步延迟',
    cloud: 'ssh telemetry@<span class="fe-mask">[REDACT_IP_01]</span> "systemctl status pitwall-db"\n# 诊断主库 <span class="fe-mask">[REDACT_IP_01]</span> 同步延迟',
    restore: 'SSE_RESTORE[0.9ms] → 已返回只读巡检脚本，目标节点于本机原位还原为 <span class="fe-secret">10.24.8.19</span>，云端零拓扑感知。',
    pill: 'EGRESS: 386 B · 0 SECRETS',
  },
  codename: {
    local: '审阅 <span class="fe-secret">Project-Helios-Q4</span> 架构简报与 <span class="fe-secret">NDA-2026-8841</span>\n# 提炼核心风险写入 Memory Wiki',
    cloud: '审阅 <span class="fe-mask">[REDACT_PROJ_01]</span> 架构简报与 <span class="fe-mask">[REDACT_DOC_02]</span>\n# 提炼核心风险写入 Memory Wiki',
    restore: 'SSE_RESTORE[1.1ms] → <span class="fe-secret">Project-Helios-Q4</span> (<span class="fe-secret">NDA-2026-8841</span>) 纪要已落盘本机 ~/.lingerx/wiki/，原词零出境。',
    pill: 'EGRESS: 448 B · 0 SECRETS',
  },
};

let activeFeScene: FeSceneKey = 'apikey';
let feAirgap = false;

const feCockpit = document.getElementById('fe-airlock-cockpit');
const feLocal = document.getElementById('fe-airlock-local');
const feCloud = document.getElementById('fe-airlock-cloud');
const feRestore = document.getElementById('fe-airlock-restore');
const feCloudTitle = document.getElementById('fe-cloud-title');
const feCloudMeta = document.getElementById('fe-cloud-meta');
const feEgressPill = document.getElementById('fe-egress-pill');
const feAirgapBtn = document.getElementById('fe-airgap-btn');

function renderFeAirlock() {
  const s = FE_SCENES[activeFeScene];
  if (feLocal) feLocal.innerHTML = s.local;
  feCockpit?.classList.toggle('is-locked', feAirgap);

  if (feAirgap) {
    if (feCloudTitle) feCloudTitle.textContent = '02 / OUTBOUND SEVERED · AIR-GAP 0 B';
    if (feCloud) {
      feCloud.innerHTML =
        '<span class="fe-blocked">[AIR-GAP 0 B LOCK ENGAGED]</span>\n四进程全部锁定本机回环，公网连接已物理阻断。\n推理任务自动无缝切换至本机 PolyStrata 引擎执行。';
    }
    if (feCloudMeta) feCloudMeta.textContent = '公网出站硬阻断：0 B · 纯本地离线闭环';
    if (feRestore) feRestore.innerHTML = '[LOCAL POLYSTRATA] 本机推理完成（0 B 外发），直接同步至本机 Memory Wiki。';
    if (feEgressPill) feEgressPill.textContent = 'AIR-GAP LOCKED · EGRESS 0 B';
  } else {
    if (feCloudTitle) feCloudTitle.textContent = '02 / REDACTED CLOUD PAYLOAD';
    if (feCloud) feCloud.innerHTML = s.cloud;
    if (feCloudMeta) feCloudMeta.textContent = '出站明文 0 B · 仅传输不可逆临时占位符';
    if (feRestore) feRestore.innerHTML = s.restore;
    if (feEgressPill) feEgressPill.textContent = s.pill;
  }

  document.querySelectorAll<HTMLElement>('.cal-val').forEach((el) => {
    const val = feAirgap ? el.dataset.locked : el.dataset.normal;
    if (val) el.textContent = val;
    el.classList.toggle('is-blocked', feAirgap && Boolean(val?.includes('BLOCKED') || val?.includes('OFFLINE')));
  });

  if (feAirgapBtn) {
    feAirgapBtn.setAttribute('aria-pressed', String(feAirgap));
    feAirgapBtn.textContent = feAirgap ? 'AIR-GAP 0 B LOCKED (RELEASE)' : 'ENGAGE AIR-GAP 0 B LOCK';
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-fe-scene]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const sc = btn.dataset.feScene as FeSceneKey;
    if (!FE_SCENES[sc]) return;
    activeFeScene = sc;
    document.querySelectorAll<HTMLButtonElement>('[data-fe-scene]').forEach((b) => {
      const on = b.dataset.feScene === sc;
      b.classList.toggle('is-selected', on);
      b.setAttribute('aria-selected', String(on));
    });
    renderFeAirlock();
  });
});

feAirgapBtn?.addEventListener('click', () => {
  feAirgap = !feAirgap;
  renderFeAirlock();
});

renderFeAirlock();

/* -------------------------------------------------------------------------- */
/* 4. Module 3: 6-Tier Consumer Hardware Specs on White Editorial Band        */
/* -------------------------------------------------------------------------- */
interface FeBench {
  group: 'mac' | 'nvidia';
  rank: string;
  hw: string;
  model: string;
  speed: string;
  score: string;
  tier: string;
  flagship?: boolean;
}

const FE_BENCH: FeBench[] = [
  { group: 'nvidia', rank: 'P1 · FLAGSHIP', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: '128.5', score: '58.8', tier: '≈ Claude Opus 4.6', flagship: true },
  { group: 'nvidia', rank: 'P2', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: '68', score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { group: 'nvidia', rank: 'P3', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: '50', score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { group: 'mac', rank: 'P4', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: '41', score: '31.5', tier: '≈ Gemini 2.5 Pro' },
  { group: 'mac', rank: 'P5', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: '30', score: '54.2', tier: '≈ Claude Sonnet 4.6' },
  { group: 'mac', rank: 'P6', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: '29.9', score: '53.4', tier: '≈ Claude Sonnet 4.6' },
];

const feBenchGrid = document.getElementById('fe-bench-grid');
function renderFeBench(filter: 'all' | 'mac' | 'nvidia') {
  if (!feBenchGrid) return;
  const list = filter === 'all' ? FE_BENCH : FE_BENCH.filter((i) => i.group === filter);
  feBenchGrid.innerHTML = list
    .map(
      (item) => `<article class="preowned-listing-card ${item.flagship ? 'is-flagship' : ''}">
      <div class="plc-top">
        <span class="plc-rank">${item.rank}</span>
        <span class="plc-tier">${item.tier}</span>
      </div>
      <h3 class="plc-hw">${item.hw}</h3>
      <code class="plc-model">${item.model}</code>
      <div class="plc-metrics">
        <div>
          <span class="caption-uppercase">TOK/S</span>
          <div class="plc-speed">${item.speed}</div>
        </div>
        <div class="plc-score">
          <span>SimplexAI</span>
          <strong>${item.score}</strong>
        </div>
      </div>
    </article>`
    )
    .join('');
}

document.querySelectorAll<HTMLButtonElement>('[data-fe-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.feFilter as 'all' | 'mac' | 'nvidia';
    document.querySelectorAll<HTMLButtonElement>('[data-fe-filter]').forEach((b) => {
      const on = b.dataset.feFilter === f;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    renderFeBench(f);
  });
});

renderFeBench('all');

/* -------------------------------------------------------------------------- */
/* 5. Module 4: Install + Ed25519 Dry-Run + SHA-256 Hash-Lock Approval        */
/* -------------------------------------------------------------------------- */
type FePlat = 'macos' | 'windows' | 'linux' | 'mobile';

const FE_PLATS: Record<FePlat, { cmd: string; note: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'macOS Apple Silicon (.dmg) · 免 sudo · 支持 LINGERX_DRY_RUN=1 · 升级保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash · 无需 WSL · 免 UAC',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 + Cloudflare Worker Ed25519 验签',
  },
  mobile: {
    cmd: 'lingerx pair --mobile --qr # Android (.apk) + iOS TestFlight 端到端加密配对',
    note: 'Android (.apk) + iOS TestFlight · 随时随地审批 SHA-256 哈希锁与查看 Live Center',
  },
};

const feCmdEl = document.getElementById('fe-install-cmd') as HTMLInputElement | null;
const fePkgNote = document.getElementById('fe-pkg-note');
const feCopyBtn = document.getElementById('fe-copy-btn');

document.querySelectorAll<HTMLButtonElement>('[data-fe-plat]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const p = btn.dataset.fePlat as FePlat;
    if (!FE_PLATS[p]) return;
    document.querySelectorAll<HTMLButtonElement>('[data-fe-plat]').forEach((b) => {
      const on = b.dataset.fePlat === p;
      b.classList.toggle('is-selected', on);
      b.setAttribute('aria-selected', String(on));
    });
    if (feCmdEl) feCmdEl.value = FE_PLATS[p].cmd;
    if (fePkgNote) fePkgNote.textContent = FE_PLATS[p].note;
    if (feCopyBtn) feCopyBtn.textContent = 'COPY COMMAND';
  });
});

feCopyBtn?.addEventListener('click', async () => {
  if (!feCmdEl) return;
  try {
    await navigator.clipboard.writeText(feCmdEl.value);
  } catch {
    // ignore
  }
  feCopyBtn.textContent = 'COPIED ✓';
  window.setTimeout(() => {
    feCopyBtn.textContent = 'COPY COMMAND';
  }, 1800);
});

const feDryrunBtn = document.getElementById('fe-dryrun-btn');
const feDryrunLog = document.getElementById('fe-dryrun-log');
if (feDryrunBtn && feDryrunLog) {
  let dryTimer: number | null = null;
  feDryrunBtn.addEventListener('click', () => {
    if (dryTimer) window.clearInterval(dryTimer);
    const lines = [
      `$ LINGERX_DRY_RUN=1 ${feCmdEl?.value || FE_PLATS.macos.cmd}`,
      '[EDGE] Cloudflare Worker release manifest loaded',
      '[KEY ] a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[SIGN] Ed25519 Fail-Closed verify ... VALID [ok=1]',
      '[SAFE] SHA-256 digest match · ~/.lingerx preserved · 0 side effects',
    ];
    if (prefersReducedMotion) {
      feDryrunLog.textContent = lines.join('\n');
      return;
    }
    let idx = 1;
    feDryrunLog.textContent = lines[0];
    dryTimer = window.setInterval(() => {
      if (idx >= lines.length) {
        if (dryTimer) window.clearInterval(dryTimer);
        return;
      }
      feDryrunLog.textContent += '\n' + lines[idx];
      idx += 1;
    }, 260);
  });
}

// SHA-256 Payload Hash-Lock Approval Card
const FE_LOCK_HASH = '8f4e2a91c0b74d3e6a15c8b2f9041d7e23a6c5b8e1f04d9a7c3b2e6f8a1d4c90';
const FE_FAULT_HASH = 'f4c09a1e7b2d8356c9a1e04b7d2f836a5c1e9b0d4f7a2c8e6b1d3f5a9c0e2b47';

const feHashLive = document.getElementById('fe-hash-live');
const feApprovalPill = document.getElementById('fe-approval-pill');
const feApprovalMsg = document.getElementById('fe-approval-msg');
const feApproveBtn = document.getElementById('fe-approve-btn') as HTMLButtonElement | null;
const feTamperBtn = document.getElementById('fe-tamper-btn');
const feResetBtn = document.getElementById('fe-reset-btn');

let feTampered = false;
function setFeApproval(state: 'pending' | 'approved' | 'tampered') {
  if (!feHashLive || !feApprovalPill || !feApprovalMsg || !feApproveBtn) return;
  feHashLive.classList.remove('is-tampered');
  feApprovalMsg.classList.remove('is-ok', 'is-fault');

  if (state === 'pending') {
    feTampered = false;
    feHashLive.textContent = FE_LOCK_HASH;
    feApprovalPill.textContent = 'AWAITING SIGN-OFF';
    feApproveBtn.disabled = false;
    feApprovalMsg.textContent = '执行前自动二次核对 SHA-256 哈希锁；任意 1-bit 篡改立即触发 Fail-Closed 熔断。';
  } else if (state === 'approved') {
    if (feTampered) return;
    feApprovalPill.textContent = 'AUTHORIZED · DISPATCHED';
    feApprovalMsg.classList.add('is-ok');
    feApprovalMsg.textContent = '✓ SHA-256 哈希锁精确一致，外发指令已签发执行并记入本机审计日志。';
  } else {
    feTampered = true;
    feHashLive.textContent = FE_FAULT_HASH;
    feHashLive.classList.add('is-tampered');
    feApprovalPill.textContent = 'CIRCUIT BROKEN · FAULT';
    feApproveBtn.disabled = true;
    feApprovalMsg.classList.add('is-fault');
    feApprovalMsg.textContent = '⚠ 检测到 1-bit 载荷篡改！LIVE SHA-256 失配，外发动作已自动 Fail-Closed 熔断。';
  }
}

feApproveBtn?.addEventListener('click', () => setFeApproval('approved'));
feTamperBtn?.addEventListener('click', () => setFeApproval('tampered'));
feResetBtn?.addEventListener('click', () => setFeApproval('pending'));

/* -------------------------------------------------------------------------- */
/* 6. GSAP + ScrollTrigger Motion (Hero always visible at opacity: 1)         */
/* -------------------------------------------------------------------------- */
if (!prefersReducedMotion) {
  gsap.from('.hero-spec-item', {
    y: 16,
    duration: 0.5,
    stagger: 0.1,
    ease: 'power2.out',
    clearProps: 'transform',
  });

  document.querySelectorAll<HTMLElement>('.band-dark, .livery-band, .band-light, .cta-band-dark').forEach((sec) => {
    const items = sec.querySelectorAll('.band-header, .telemetry-stage, .telemetry-specs, .livery-item, .driver-card, .preowned-listing-card, .standing-card');
    if (items.length === 0) return;
    gsap.from(items, {
      y: 18,
      duration: 0.55,
      stagger: 0.05,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: sec,
        start: 'top 86%',
        once: true,
      },
    });
  });

  document.querySelectorAll<HTMLElement>('.sbar-fill').forEach((bar) => {
    const pct = bar.dataset.pct || '50';
    gsap.fromTo(
      bar,
      { width: '0%' },
      {
        width: `${pct}%`,
        duration: 0.75,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: bar.closest('.standing-card') || bar,
          start: 'top 88%',
          once: true,
        },
      }
    );
  });
}

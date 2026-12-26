import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. Progress Bar & Mobile Drawer                                            */
/* -------------------------------------------------------------------------- */
const vgProgressFill = document.getElementById('vgProgressFill');
const updateScroll = () => {
  if (!vgProgressFill) return;
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  vgProgressFill.style.width = `${Math.min(100, (window.scrollY / max) * 100).toFixed(1)}%`;
};
window.addEventListener('scroll', updateScroll, { passive: true });
updateScroll();

const vgMobileBtn = document.getElementById('vgMobileBtn');
const vgMobileDrawer = document.getElementById('vgMobileDrawer');
if (vgMobileBtn && vgMobileDrawer) {
  vgMobileBtn.addEventListener('click', () => {
    const open = vgMobileDrawer.classList.toggle('is-open');
    vgMobileBtn.setAttribute('aria-expanded', String(open));
  });
  vgMobileDrawer.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      vgMobileDrawer.classList.remove('is-open');
      vgMobileBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* -------------------------------------------------------------------------- */
/* 2. Hero Canvas 2D — Chiptune Soundboard Oscilloscope (Zero Gradients!)     */
/* -------------------------------------------------------------------------- */
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const colors = ['#3cffd0', '#5200ff', '#ffffff', '#ffe600'];

  const draw = (ms: number) => {
    const t = prefersReducedMotion ? 0 : ms * 0.001;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    // Hard-edged pixel-grid rules (no blur, no gradient)
    ctx.strokeStyle = '#1f1f1f';
    ctx.lineWidth = 1;
    for (let x = 20; x < w; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 20; y < h; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Quantized Chiptune Spectrum Columns
    const cols = 24;
    const padX = 16;
    const colW = (w - padX * 2) / cols;
    const segH = 10;
    const gap = 3;

    for (let i = 0; i < cols; i++) {
      const wave =
        0.5 +
        0.35 * Math.sin(t * 2.6 + i * 0.48) +
        0.18 * Math.cos(t * 4.1 - i * 0.9);
      const levels = Math.max(2, Math.min(11, Math.round(wave * 11)));
      const x = padX + i * colW + 2;
      const barW = Math.max(4, colW - 5);

      for (let lv = 0; lv < levels; lv++) {
        const y = h - 24 - lv * (segH + gap);
        ctx.fillStyle = lv > 8 ? colors[3] : lv > 5 ? colors[0] : lv > 2 ? colors[1] : colors[2];
        ctx.fillRect(x, y, barW, segH);
      }
    }

    // Hard stepped square-wave telegraph line
    ctx.strokeStyle = '#3cffd0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 12; x <= w - 12; x += 14) {
      const stepVal = Math.sin(x * 0.04 + t * 3.2) > 0 ? 28 : 44;
      if (x === 12) ctx.moveTo(x, stepVal);
      else {
        ctx.lineTo(x, stepVal);
      }
    }
    ctx.stroke();

    if (!prefersReducedMotion) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}
initHeroCanvas();

/* -------------------------------------------------------------------------- */
/* 3. Interactive Module 1: PolyStrata Step-Sequencer                         */
/* -------------------------------------------------------------------------- */
interface VgTier {
  badge: string;
  model: string;
  speedBase: number;
  speedDflash?: number;
  ctx: string;
  desc: string;
  vram: number;
  vramTxt: string;
  ram: number;
  ramTxt: string;
  nvme: number;
  nvmeTxt: string;
}

const vgTiers: Record<string, VgTier> = {
  '8gb': {
    badge: '8 GB GPU · BASINKV 128K',
    model: 'Qwen4-35B-A3B · 82–94 tok/s',
    speedBase: 88.0,
    ctx: '128K SPARSE CONTEXT · 8 GB',
    desc: 'BasinKV 稀疏上下文卸载让消费级 8 GB 显存狂飙 82–94 tok/s @ 128K；实机 RTX 5060 8 GB 在 Linger Benchmark 拿下 55.6% (20/36)。',
    vram: 58,
    vramTxt: '58% · 7.4 GB',
    ram: 30,
    ramTxt: '30% · 14.2 GB',
    nvme: 12,
    nvmeTxt: '12% · ZERO-STALL',
  },
  '12gb': {
    badge: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    speedBase: 45.5,
    ctx: '128K STRATUM ROUTING · 125B',
    desc: '热专家驻留 12 GB GPU VRAM，温专家协同 64 GB 系统 RAM，冷专家按需零阻塞调入 NVMe，消费级台式机稳跑 125B Claude 级大脑。',
    vram: 32,
    vramTxt: '32% · 11.2 GB',
    ram: 48,
    ramTxt: '48% · 41.6 GB',
    nvme: 20,
    nvmeTxt: '20% · ZERO-STALL',
  },
  '24gb': {
    badge: 'RTX 4090 D 24 GB · 256K + DFLASH2',
    model: 'Qwen3.8-Flash-Next · 131–191 / 399 tok/s',
    speedBase: 191.0,
    speedDflash: 399.0,
    ctx: '256K SPARSE + DFLASH2',
    desc: 'RTX 4090 D 24 GB 原生飙至 131–191 tok/s @ 256K，叠加 DFlash2 投机解码峰值直冲 399 tok/s，SimplexAI 评分 58.8 (≈ Claude Opus 4.6)。',
    vram: 74,
    vramTxt: '74% · 22.8 GB',
    ram: 20,
    ramTxt: '20% · 24.0 GB',
    nvme: 6,
    nvmeTxt: '6% · HOT CACHE',
  },
  m5: {
    badge: 'APPLE M5 ULTRA · UNIFIED 256K',
    model: 'PolyStrata Unified Memory Engine',
    speedBase: 105.0,
    ctx: '256K UNIFIED MEMORY · 105 TOK/S',
    desc: 'Apple Silicon 统一高带宽内存直通 256K 超长上下文，全程静音稳定 105 tok/s，零云端 Token 费。',
    vram: 86,
    vramTxt: '86% · UNIFIED POOL',
    ram: 12,
    ramTxt: '12% · SPARSE KV',
    nvme: 2,
    nvmeTxt: '2% · ON-DEMAND',
  },
};

let activeTier = '12gb';
let dflashOn = false;
const speedState = { v: 45.5 };

const vgPolyBadge = document.getElementById('vgPolyBadge');
const vgPolyModel = document.getElementById('vgPolyModel');
const vgPolySpeed = document.getElementById('vgPolySpeed');
const vgPolyCtx = document.getElementById('vgPolyCtx');
const vgPolyDesc = document.getElementById('vgPolyDesc');
const vgVramTxt = document.getElementById('vgVramTxt');
const vgRamTxt = document.getElementById('vgRamTxt');
const vgNvmeTxt = document.getElementById('vgNvmeTxt');
const vgVramBar = document.getElementById('vgVramBar');
const vgRamBar = document.getElementById('vgRamBar');
const vgNvmeBar = document.getElementById('vgNvmeBar');
const vgDflashToggle = document.getElementById('vgDflashToggle') as HTMLInputElement | null;

function applyTier(k: string) {
  activeTier = k;
  const spec = vgTiers[k] || vgTiers['12gb'];

  document.querySelectorAll<HTMLButtonElement>('#vgPolyTabs button').forEach((btn) => {
    const on = btn.dataset.tier === k;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-selected', String(on));
  });

  const target = k === '24gb' && dflashOn && spec.speedDflash ? spec.speedDflash : spec.speedBase;
  if (vgPolyBadge) vgPolyBadge.textContent = spec.badge;
  if (vgPolyModel) vgPolyModel.textContent = spec.model;
  if (vgPolyCtx) vgPolyCtx.textContent = k === '24gb' && dflashOn ? '256K + DFLASH2 PEAK · 399 TOK/S' : spec.ctx;
  if (vgPolyDesc) vgPolyDesc.textContent = spec.desc;
  if (vgVramTxt) vgVramTxt.textContent = spec.vramTxt;
  if (vgRamTxt) vgRamTxt.textContent = spec.ramTxt;
  if (vgNvmeTxt) vgNvmeTxt.textContent = spec.nvmeTxt;
  if (vgVramBar) vgVramBar.style.width = `${spec.vram}%`;
  if (vgRamBar) vgRamBar.style.width = `${spec.ram}%`;
  if (vgNvmeBar) vgNvmeBar.style.width = `${spec.nvme}%`;

  if (prefersReducedMotion || !vgPolySpeed) {
    speedState.v = target;
    if (vgPolySpeed) vgPolySpeed.textContent = target >= 100 ? String(Math.round(target)) : target.toFixed(1);
  } else {
    gsap.to(speedState, {
      v: target,
      duration: 0.45,
      ease: 'power2.out',
      onUpdate: () => {
        if (vgPolySpeed) {
          vgPolySpeed.textContent = target >= 100 ? String(Math.round(speedState.v)) : speedState.v.toFixed(1);
        }
      },
    });
  }
}

document.querySelectorAll<HTMLButtonElement>('#vgPolyTabs button').forEach((btn) => {
  btn.addEventListener('click', () => applyTier(btn.dataset.tier || '12gb'));
});

vgDflashToggle?.addEventListener('change', () => {
  dflashOn = vgDflashToggle.checked;
  if (dflashOn && activeTier !== '24gb') applyTier('24gb');
  else applyTier(activeTier);
});

/* PolyStrata Step-Sequencer Canvas 2D (Strict Hard Solid Blocks, Zero Gradients) */
function initPolyCanvas() {
  const canvas = document.getElementById('polyCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const render = (ms: number) => {
    const t = prefersReducedMotion ? 0 : ms * 0.001;
    const spec = vgTiers[activeTier] || vgTiers['12gb'];
    const speedMul = activeTier === '24gb' && dflashOn ? 2.5 : activeTier === '24gb' ? 1.6 : 1.0;

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    const steps = 16;
    const pad = 18;
    const cellW = (w - pad * 2) / steps;
    const activeCol = Math.floor(t * 7 * speedMul) % steps;

    const rows = [
      { y: 26, h: 40, color: '#3cffd0', label: `VRAM HOT (${spec.vram}%)`, fillRatio: spec.vram / 100 },
      { y: 92, h: 40, color: '#5200ff', label: `RAM WARM (${spec.ram}%)`, fillRatio: spec.ram / 100 },
      { y: 158, h: 40, color: '#ffe600', label: `NVME COLD (${spec.nvme}%)`, fillRatio: spec.nvme / 100 },
    ];

    rows.forEach((row, rIdx) => {
      ctx.fillStyle = '#e9e9e9';
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.fillText(row.label, pad, row.y - 6);

      const litCount = Math.max(2, Math.round(row.fillRatio * steps));
      for (let s = 0; s < steps; s++) {
        const x = pad + s * cellW + 2;
        const bw = Math.max(6, cellW - 5);
        const shifted = (s - activeCol + steps) % steps;
        const isLit = shifted < litCount;
        ctx.fillStyle = isLit ? row.color : '#1b1b1b';
        ctx.fillRect(x, row.y, bw, row.h);

        if (s === activeCol) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x, row.y, bw, row.h);
        }
      }
      void rIdx;
    });

    // Stepped BasinKV Retention Line at bottom
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let s = 0; s <= steps; s++) {
      const x = pad + s * cellW;
      const ratio = s / steps;
      const dip = Math.exp(-Math.pow((ratio - 0.5) * 3.2, 2)) * 22;
      const y = h - 20 - dip + (s % 2 === 0 ? -2 : 2);
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 10px "Space Mono", monospace';
    ctx.fillText(`BASINKV SPARSE KV · ${activeTier === '24gb' || activeTier === 'm5' ? '256K' : '128K'}`, pad, h - 6);

    if (!prefersReducedMotion) requestAnimationFrame(render);
  };
  requestAnimationFrame(render);
}
initPolyCanvas();

/* -------------------------------------------------------------------------- */
/* 4. Interactive Module 2: Privacy Airlock & Air-Gap 0 B                     */
/* -------------------------------------------------------------------------- */
const vgAirlockData: Record<string, { raw: string; mask: string; restore: string; bytes: string }> = {
  apikey: {
    raw: `发布边缘 Worker，注入密钥 <span class="vg-sec">sk-live-9f84a2c7e1b04d39</span> 并核验 Ed25519 签名。`,
    mask: `发布边缘 Worker，注入密钥 <span class="vg-msk">[VOLATILE_KEY_01]</span> 并核验 Ed25519 签名。`,
    restore: `部署脚本已在本地原位还原 <span class="vg-ok">sk-live-9f84a2c7e1b04d39</span>，原词零落盘。`,
    bytes: '384 B · 0 SECRETS',
  },
  intranet: {
    raw: `检查内网主库 <span class="vg-sec">10.24.8.19:5432</span> 慢查询日志并输出索引 patch。`,
    mask: `检查内网主库 <span class="vg-msk">[INTRANET_HOST_A]:5432</span> 慢查询日志并输出索引 patch。`,
    restore: `已生成针对 <span class="vg-ok">10.24.8.19:5432</span> 的 SQL 优化脚本，拓扑零外泄。`,
    bytes: '312 B · 0 SECRETS',
  },
  codename: {
    raw: `汇总 <span class="vg-sec">Project-Helios-Q4</span> 未公开硬件参数并写入本机 Memory Wiki。`,
    mask: `汇总 <span class="vg-msk">[PROJECT_CODENAME_07]</span> 未公开硬件参数并写入本机 Memory Wiki。`,
    restore: `已同步 <span class="vg-ok">Project-Helios-Q4</span> 摘要至本地 Markdown 知识图谱。`,
    bytes: '348 B · 0 SECRETS',
  },
};

let vgScene = 'apikey';
let vgAirgap = false;

const vgRawBox = document.getElementById('vgRawBox');
const vgMaskBox = document.getElementById('vgMaskBox');
const vgRestoreBox = document.getElementById('vgRestoreBox');
const vgMidBox = document.getElementById('vgMidBox');
const vgMidTag = document.getElementById('vgMidTag');
const vgMidBytes = document.getElementById('vgMidBytes');
const vgMidNote = document.getElementById('vgMidNote');
const vgAirgapBanner = document.getElementById('vgAirgapBanner');
const vgAirgapTag = document.getElementById('vgAirgapTag');
const vgAirgapMeta = document.getElementById('vgAirgapMeta');
const vgAirgapBtn = document.getElementById('vgAirgapBtn');

function renderVgAirlock() {
  const sc = vgAirlockData[vgScene] || vgAirlockData.apikey;
  if (vgRawBox) vgRawBox.innerHTML = sc.raw;
  if (vgRestoreBox) vgRestoreBox.innerHTML = sc.restore;

  vgMidBox?.classList.toggle('is-blocked', vgAirgap);
  vgAirgapBanner?.classList.toggle('is-locked', vgAirgap);

  if (vgAirgap) {
    if (vgMaskBox) {
      vgMaskBox.innerHTML = `<span class="vg-blk">AIR-GAP 0 B LOCK ACTIVE</span><br/>四进程公网出站已硬阻断，请求由本机 PolyStrata 离线闭环执行。`;
    }
    if (vgMidTag) vgMidTag.textContent = '02 BLOCKED · 0 B';
    if (vgMidBytes) vgMidBytes.textContent = '0 B · LOCAL ONLY';
    if (vgMidNote) vgMidNote.textContent = '公网网卡严格 0 B 外发，四进程全离线隔离。';
    if (vgAirgapTag) vgAirgapTag.textContent = 'AIR-GAP 0 B LOCKED';
    if (vgAirgapMeta) vgAirgapMeta.textContent = '4 PROCESSES OFFLINE · 0 B EGRESS';
    if (vgAirgapBtn) {
      vgAirgapBtn.textContent = 'RELEASE AIR-GAP';
      vgAirgapBtn.setAttribute('aria-pressed', 'true');
    }
  } else {
    if (vgMaskBox) vgMaskBox.innerHTML = sc.mask;
    if (vgMidTag) vgMidTag.textContent = '02 OUTBOUND PAYLOAD';
    if (vgMidBytes) vgMidBytes.textContent = sc.bytes;
    if (vgMidNote) vgMidNote.textContent = '云端仅接收随机会话占位符，无法逆推密钥或内网拓扑。';
    if (vgAirgapTag) vgAirgapTag.textContent = 'VOLATILE RAM ACTIVE';
    if (vgAirgapMeta) vgAirgapMeta.textContent = 'OUTBOUND REDACTED · ZERO DISK WRITE';
    if (vgAirgapBtn) {
      vgAirgapBtn.textContent = 'ENGAGE AIR-GAP 0 B';
      vgAirgapBtn.setAttribute('aria-pressed', 'false');
    }
  }

  document.querySelectorAll<HTMLElement>('.vg-proc-val').forEach((el) => {
    el.textContent = vgAirgap ? el.dataset.a || '0 B' : el.dataset.n || '0 B';
  });
}

document.querySelectorAll<HTMLButtonElement>('#vgAirlockTabs button').forEach((btn) => {
  btn.addEventListener('click', () => {
    vgScene = btn.dataset.scene || 'apikey';
    document.querySelectorAll('#vgAirlockTabs button').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    renderVgAirlock();
  });
});

vgAirgapBtn?.addEventListener('click', () => {
  vgAirgap = !vgAirgap;
  renderVgAirlock();
});
renderVgAirlock();

/* -------------------------------------------------------------------------- */
/* 5. Interactive Module 3: 6 Real Hardware Tiers                             */
/* -------------------------------------------------------------------------- */
const vgHwList = [
  { plat: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: '41', score: '31.5', tier: '≈ Gemini 2.5 Pro', top: false },
  { plat: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: '29.9', score: '53.4', tier: '≈ Claude Sonnet 4.6', top: false },
  { plat: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: '30', score: '54.2', tier: '≈ Claude Sonnet 4.6', top: false },
  { plat: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: '50', score: '53.9', tier: '≈ Claude Sonnet 4.6', top: false },
  { plat: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: '68', score: '53.9', tier: '≈ Claude Sonnet 4.6', top: false },
  { plat: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: '128.5', score: '58.8', tier: '≈ Claude Opus 4.6', top: true },
];

const vgHwGrid = document.getElementById('vgHwGrid');
function renderVgHw(filter: string) {
  if (!vgHwGrid) return;
  const rows = filter === 'all' ? vgHwList : vgHwList.filter((r) => r.plat === filter);
  vgHwGrid.innerHTML = rows
    .map(
      (r) => `
      <article class="vg-hw-card ${r.top ? 'is-top' : ''}">
        <div class="tile-top">
          <span class="pill-tag ${r.top ? 'tag-black' : 'tag-violet'}">${r.tier}</span>
          <span class="mono-meta">SIMPLEX ${r.score}</span>
        </div>
        <div class="vg-hw-speed">${r.speed} <span style="font-family:var(--font-mono);font-size:14px;">TOK/S</span></div>
        <strong style="font-size:18px;">${r.hw}</strong>
        <div class="vg-hw-model">${r.model}</div>
      </article>
    `
    )
    .join('');
}

document.querySelectorAll<HTMLButtonElement>('#vgBenchTabs button').forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.filter || 'all';
    document.querySelectorAll('#vgBenchTabs button').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    renderVgHw(f);
  });
});
renderVgHw('all');

/* -------------------------------------------------------------------------- */
/* 6. Interactive Module 4: Install + Ed25519 Fail-Closed + SHA-256 Lock      */
/* -------------------------------------------------------------------------- */
const vgPlats: Record<string, { meta: string; cmd: string; note: string }> = {
  macos: {
    meta: 'MACOS APPLE SILICON (.DMG / CLI) · NO SUDO',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '支持 LINGERX_DRY_RUN=1 零副作用预检 · 强制 SHA-256 校验 · 升级保留 ~/.lingerx。',
  },
  windows: {
    meta: 'WINDOWS X64 (SETUP.EXE / PORTABLE.ZIP) · NO UAC · NO WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '内置 PowerShell 与 Git Bash，免 WSL 直接运行，升级完整保留 ~/.lingerx。',
  },
  linux: {
    meta: 'LINUX X64 (.TAR.GZ / DOCKER COMPOSE) · NO SUDO',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '原生包与 Docker Compose 双模式，强制 Ed25519 Fail-Closed 边缘签名验真。',
  },
  mobile: {
    meta: 'ANDROID (.APK) + IOS TESTFLIGHT · LIVE CENTER COMPANION',
    cmd: 'https://lingerx.oldwinter.top/#mobile-download',
    note: '移动端实时旁观 Live Center，远程审批 SHA-256 载荷哈希锁与一键 Take Over。',
  },
};

let vgPlat = 'macos';
const vgPlatMeta = document.getElementById('vgPlatMeta');
const vgPlatCmd = document.getElementById('vgPlatCmd');
const vgPlatNote = document.getElementById('vgPlatNote');
const vgCopyBtn = document.getElementById('vgCopyBtn');

document.querySelectorAll<HTMLButtonElement>('#vgPlatTabs button').forEach((btn) => {
  btn.addEventListener('click', () => {
    vgPlat = btn.dataset.plat || 'macos';
    document.querySelectorAll('#vgPlatTabs button').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    const d = vgPlats[vgPlat];
    if (d && vgPlatMeta && vgPlatCmd && vgPlatNote) {
      vgPlatMeta.textContent = d.meta;
      vgPlatCmd.textContent = d.cmd;
      vgPlatNote.textContent = d.note;
    }
  });
});

vgCopyBtn?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(vgPlats[vgPlat]?.cmd || '');
  } catch {
    // ignore
  }
  const orig = vgCopyBtn.textContent;
  vgCopyBtn.textContent = 'COPIED ✓';
  setTimeout(() => {
    if (vgCopyBtn) vgCopyBtn.textContent = orig || 'COPY CMD';
  }, 1500);
});

const vgDryRunBtn = document.getElementById('vgDryRunBtn') as HTMLButtonElement | null;
const vgDryRunOut = document.getElementById('vgDryRunOut');
const vgDryLines = [
  '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  '[1/4] CLOUDFLARE WORKER EDGE GATE → RELEASE V0.13.0 FETCHED',
  '[2/4] ED25519 PIN → a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
  '[3/4] FAIL-CLOSED SIGNATURE CHECK → VALID (0 TAMPERING)',
  '[4/4] SHA-256 & ~/.LINGERX PRESERVE → PASS · DRY-RUN OK',
];

vgDryRunBtn?.addEventListener('click', () => {
  if (!vgDryRunOut || !vgDryRunBtn) return;
  vgDryRunBtn.disabled = true;
  let i = 0;
  vgDryRunOut.textContent = '';
  const step = () => {
    i += 1;
    vgDryRunOut.textContent = vgDryLines.slice(0, i).join('\n');
    if (i < vgDryLines.length) setTimeout(step, prefersReducedMotion ? 10 : 250);
    else vgDryRunBtn.disabled = false;
  };
  step();
});

/* SHA-256 Hash-Lock Approval Card */
const VG_EXP = '9a7c2e18b40f53d6c1e8a29047f5b3d16e0a8c492f7b15e3d6c0a4891f2e7b54';
const VG_BAD = '4f01d8a7e92c63b51a04f8d2c7e19b3085a2d6f4c1e90b7a3d5f28c46e1a90b3';

const vgApprovalTile = document.getElementById('vgApprovalTile');
const vgApprovalTag = document.getElementById('vgApprovalTag');
const vgPayload = document.getElementById('vgPayload');
const vgHashLive = document.getElementById('vgHashLive');
const vgApprovalMsg = document.getElementById('vgApprovalMsg');
const vgApproveBtn = document.getElementById('vgApproveBtn') as HTMLButtonElement | null;
const vgTamperBtn = document.getElementById('vgTamperBtn');
const vgResetBtn = document.getElementById('vgResetBtn');

let vgTampered = false;
function setVgApproval(mode: 'idle' | 'approved' | 'tampered') {
  vgTampered = mode === 'tampered';
  vgApprovalTile?.classList.toggle('is-tampered', vgTampered);
  vgHashLive?.classList.toggle('is-bad', vgTampered);
  vgApprovalMsg?.classList.remove('is-error', 'is-ok');

  if (mode === 'idle') {
    if (vgApprovalTag) vgApprovalTag.textContent = 'SHA-256 HASH-LOCKED';
    if (vgPayload) vgPayload.textContent = '{"release":"v0.13.0","cloud_fee":0,"route":"prod-hook"}';
    if (vgHashLive) vgHashLive.textContent = VG_EXP;
    if (vgApprovalMsg) vgApprovalMsg.textContent = '载荷与预期 SHA-256 指纹 100% 匹配，等待确认批准或模拟 1-bit 篡改测试。';
    if (vgApproveBtn) vgApproveBtn.disabled = false;
  } else if (mode === 'approved') {
    if (vgApprovalTag) vgApprovalTag.textContent = 'DISPATCHED · VERIFIED ✓';
    if (vgHashLive) vgHashLive.textContent = VG_EXP;
    if (vgApprovalMsg) {
      vgApprovalMsg.textContent = 'SHA-256 双重比对通过，外发载荷已签名放行并写入本地审计流。';
      vgApprovalMsg.classList.add('is-ok');
    }
    if (vgApproveBtn) vgApproveBtn.disabled = false;
  } else {
    if (vgApprovalTag) vgApprovalTag.textContent = 'CIRCUIT BROKEN · 1-BIT TAMPER';
    if (vgPayload) vgPayload.textContent = '{"release":"v0.13.0","cloud_fee":1,"route":"prod-hook"}';
    if (vgHashLive) vgHashLive.textContent = VG_BAD;
    if (vgApprovalMsg) {
      vgApprovalMsg.textContent = '检测到 1 字节载荷篡改（cloud_fee: 0 → 1），SHA-256 哈希锁已瞬时熔断并阻断外发！';
      vgApprovalMsg.classList.add('is-error');
    }
    if (vgApproveBtn) vgApproveBtn.disabled = true;
  }
}

vgApproveBtn?.addEventListener('click', () => {
  if (!vgTampered) setVgApproval('approved');
});
vgTamperBtn?.addEventListener('click', () => setVgApproval('tampered'));
vgResetBtn?.addEventListener('click', () => setVgApproval('idle'));

/* -------------------------------------------------------------------------- */
/* 7. GSAP ScrollTrigger Choreography (Safe — sections always visible)        */
/* -------------------------------------------------------------------------- */
if (!prefersReducedMotion) {
  gsap.utils.toArray<HTMLElement>('.stream-card, .hazard-tile').forEach((el, idx) => {
    gsap.from(el, {
      y: 20,
      duration: 0.45,
      delay: (idx % 3) * 0.05,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
    });
  });

  gsap.utils.toArray<HTMLElement>('.vg-anim-bar').forEach((bar) => {
    const w = bar.dataset.w || '50';
    gsap.fromTo(
      bar,
      { width: '0%' },
      {
        width: `${w}%`,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: { trigger: bar, start: 'top 92%', once: true },
      }
    );
  });
}

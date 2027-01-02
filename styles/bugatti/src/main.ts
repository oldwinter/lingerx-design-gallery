import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. Full-Screen Austere Navigation Overlay */
const menuTrigger = document.getElementById('menuTrigger');
const menuOverlay = document.getElementById('menuOverlay');
const menuClose = document.getElementById('menuClose');

function toggleMenu(open: boolean) {
  if (!menuOverlay || !menuTrigger) return;
  if (open) {
    menuOverlay.removeAttribute('hidden');
    menuTrigger.setAttribute('aria-expanded', 'true');
  } else {
    menuOverlay.setAttribute('hidden', '');
    menuTrigger.setAttribute('aria-expanded', 'false');
  }
}

menuTrigger?.addEventListener('click', () => {
  toggleMenu(menuOverlay?.hasAttribute('hidden') ?? true);
});
menuClose?.addEventListener('click', () => toggleMenu(false));
menuOverlay?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => toggleMenu(false));
});

/* 2. Hero Studio-Lit Monochrome Aerodynamic & Tourbillon Canvas */
const heroAeroCanvas = document.getElementById('heroAeroCanvas') as HTMLCanvasElement | null;
if (heroAeroCanvas) {
  const ctx = heroAeroCanvas.getContext('2d');
  const resizeHero = () => {
    const rect = heroAeroCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    heroAeroCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
    heroAeroCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resizeHero();

  let phase = 0;
  const renderHeroAero = (isStatic = true) => {
    if (!ctx) return;
    const w = heroAeroCanvas.clientWidth;
    const h = heroAeroCanvas.clientHeight;

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);

    // Subtle monochrome studio chiaroscuro light pool (pure white luminance, zero color)
    const cx = w * 0.62;
    const cy = h * 0.44;
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w * 0.45, 340));
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
    glow.addColorStop(0.45, 'rgba(255, 255, 255, 0.04)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Precision Tourbillon Concentric Machined Rings (right hemisphere)
    const ringR = Math.min(w, h) * 0.34;
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 3; i++) {
      const r = ringR * (0.58 + i * 0.22);
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.14 - i * 0.035})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      // Machined degree ticks rotating slowly
      const ticks = 36 + i * 12;
      const rot = phase * (i % 2 === 0 ? 0.12 : -0.09);
      for (let t = 0; t < ticks; t++) {
        const ang = (t / ticks) * Math.PI * 2 + rot;
        const len = t % 6 === 0 ? 9 : 4;
        ctx.strokeStyle = t % 6 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.1)';
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * (r - len), Math.sin(ang) * (r - len));
        ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Sweeping Laminar Hypercar Aerodynamic Filaments
    const strands = 9;
    for (let s = 0; s < strands; s++) {
      const yBase = h * (0.22 + s * 0.068);
      const alpha = 0.05 + (s === 4 ? 0.24 : s === 3 || s === 5 ? 0.12 : 0.04);
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.lineWidth = s === 4 ? 1.5 : 1;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 20) {
        const norm = x / Math.max(1, w);
        const crest = Math.exp(-Math.pow((norm - 0.56) * 3.1, 2)) * (68 - Math.abs(s - 4) * 11);
        const ripple = Math.sin(norm * 6 - phase * 0.9 + s * 0.35) * 4;
        const y = yBase - crest + ripple;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    if (!isStatic) {
      phase += 0.014;
    }
  };
  mountCanvasLoop(heroAeroCanvas, ({ isStatic }) => renderHeroAero(isStatic), { onResize: resizeHero });
}

/* 3. Module 1: PolyStrata MoE + BasinKV Precision Telemetry */
interface BugattiPoly {
  title: string;
  speedBase: number;
  speedDflash: number;
  range: string;
  vram: string;
  ram: string;
  nvme: string;
  vramRatio: number;
  ramRatio: number;
  nvmeRatio: number;
  canDflash: boolean;
}

const polyMap: Record<string, BugattiPoly> = {
  gpu8: {
    title: 'QWEN4-35B-A3B · 8 GB VRAM · BASINKV 128K',
    speedBase: 88.4,
    speedDflash: 88.4,
    range: '实测 82–94 TOK/S · 128K',
    vram: '6.8 / 8 GB',
    ram: '14.2 / 32 GB',
    nvme: '0.4 MS ZERO-STALL',
    vramRatio: 0.85,
    ramRatio: 0.44,
    nvmeRatio: 0.18,
    canDflash: false,
  },
  gpu12: {
    title: 'QWEN3.8-FLASH-NEXT 125B · RTX 3060 12 GB + 64 GB RAM',
    speedBase: 45.5,
    speedDflash: 45.5,
    range: '实测 45.5 TOK/S · 125B CLAUDE-CLASS',
    vram: '11.2 / 12 GB',
    ram: '46.8 / 64 GB',
    nvme: '0.6 MS PREFETCH',
    vramRatio: 0.93,
    ramRatio: 0.73,
    nvmeRatio: 0.34,
    canDflash: false,
  },
  gpu24: {
    title: 'RTX 4090 D 24 GB · BASINKV 256K + DFLASH2',
    speedBase: 176.0,
    speedDflash: 399.0,
    range: '常规 131–191 TOK/S · DFLASH2 峰值 399 TOK/S',
    vram: '21.8 / 24 GB',
    ram: '28.4 / 64 GB',
    nvme: '0.2 MS DIRECT',
    vramRatio: 0.91,
    ramRatio: 0.44,
    nvmeRatio: 0.1,
    canDflash: true,
  },
  m5: {
    title: 'APPLE M5 ULTRA · UNIFIED MEMORY 256K',
    speedBase: 105.0,
    speedDflash: 105.0,
    range: '实测稳定 105 TOK/S · 256K UNIFIED',
    vram: '64 GB UNIFIED ACTIVE',
    ram: 'HIGH-BANDWIDTH BUS',
    nvme: '0.1 MS STANDBY',
    vramRatio: 0.78,
    ramRatio: 0.52,
    nvmeRatio: 0.08,
    canDflash: false,
  },
};

let activePolyKey = 'gpu8';
let dflashActive = false;
const speedAnim = { n: 88.4 };

const polySpecTitle = document.getElementById('polySpecTitle');
const polySpeedVal = document.getElementById('polySpeedVal');
const polySpeedRange = document.getElementById('polySpeedRange');
const polyVramVal = document.getElementById('polyVramVal');
const polyRamVal = document.getElementById('polyRamVal');
const polyNvmeVal = document.getElementById('polyNvmeVal');
const dflashBtn = document.getElementById('dflashBtn');

function applyPoly(key: string) {
  activePolyKey = key;
  const p = polyMap[key];
  if (!p) return;

  document.querySelectorAll<HTMLButtonElement>('[data-poly]').forEach((b) => {
    const sel = b.dataset.poly === key;
    b.classList.toggle('is-active', sel);
    b.setAttribute('aria-selected', String(sel));
  });

  if (dflashBtn) {
    const on = p.canDflash && dflashActive;
    dflashBtn.classList.toggle('is-active', on);
    dflashBtn.setAttribute('aria-pressed', String(on));
    dflashBtn.textContent = on ? 'DFLASH2 · 399 TOK/S ON' : 'DFLASH2 · OFF';
  }

  if (polySpecTitle) polySpecTitle.textContent = p.title;
  if (polySpeedRange) polySpeedRange.textContent = p.range;
  if (polyVramVal) polyVramVal.textContent = p.vram;
  if (polyRamVal) polyRamVal.textContent = p.ram;
  if (polyNvmeVal) polyNvmeVal.textContent = p.nvme;

  const target = p.canDflash && dflashActive ? p.speedDflash : p.speedBase;
  if (prefersReducedMotion) {
    speedAnim.n = target;
    if (polySpeedVal) polySpeedVal.textContent = `${target.toFixed(1)} TOK/S`;
  } else {
    gsap.to(speedAnim, {
      n: target,
      duration: 0.6,
      ease: 'power2.out',
      onUpdate: () => {
        if (polySpeedVal) polySpeedVal.textContent = `${speedAnim.n.toFixed(1)} TOK/S`;
      },
    });
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-poly]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.poly || 'gpu8';
    dflashActive = key === 'gpu24';
    applyPoly(key);
  });
});

dflashBtn?.addEventListener('click', () => {
  dflashActive = !dflashActive;
  if (dflashActive && activePolyKey !== 'gpu24') {
    applyPoly('gpu24');
  } else {
    applyPoly(activePolyKey);
  }
});

// PolyStrata Monochrome Precision Telemetry Canvas
const polyTelemetryCanvas = document.getElementById('polyTelemetryCanvas') as HTMLCanvasElement | null;
if (polyTelemetryCanvas) {
  const ctx = polyTelemetryCanvas.getContext('2d');
  let t = 0;

  const drawTelemetry = (isStatic = true) => {
    if (!ctx) return;
    const w = polyTelemetryCanvas.width;
    const h = polyTelemetryCanvas.height;
    const p = polyMap[activePolyKey];
    const boost = p.canDflash && dflashActive;

    ctx.fillStyle = '#0d0d0d';
    ctx.fillRect(0, 0, w, h);

    // Fine architectural hairlines
    ctx.strokeStyle = '#1f1f1f';
    ctx.lineWidth = 1;
    for (let x = 220; x < w; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Left: Tourbillon Speedometer Arc
    const gcx = 115;
    const gcy = 152;
    const gr = 74;
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(gcx, gcy, gr, Math.PI * 0.75, Math.PI * 2.25);
    ctx.stroke();

    const pct = Math.min(1, speedAnim.n / 400);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(gcx, gcy, gr, Math.PI * 0.75, Math.PI * (0.75 + pct * 1.5));
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '400 28px "Saira Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(speedAnim.n.toFixed(1), gcx, gcy + 6);
    ctx.fillStyle = '#999999';
    ctx.font = '400 10px "IBM Plex Mono", monospace';
    ctx.fillText('TOKENS / SEC', gcx, gcy + 26);
    ctx.textAlign = 'left';

    // Right: 3 Monochrome Expert Routing Channels (0px sharp blocks)
    const lanes = [
      { label: 'HOT · GPU VRAM', y: 64, ratio: p.vramRatio, color: '#ffffff' },
      { label: 'WARM · SYS RAM', y: 132, ratio: p.ramRatio, color: '#a6a6a6' },
      { label: 'COLD · NVME IO', y: 200, ratio: p.nvmeRatio, color: '#666666' },
    ];

    lanes.forEach((lane, li) => {
      ctx.fillStyle = '#999999';
      ctx.font = '400 11px "IBM Plex Mono", monospace';
      ctx.fillText(lane.label, 236, lane.y + 4);

      const slots = 34;
      const sx = 376;
      const sw = (w - sx - 28) / slots;
      for (let i = 0; i < slots; i++) {
        const wave = Math.sin(t * (boost ? 0.16 : 0.075) + i * 0.36 + li * 1.3);
        const lit = wave > 0.82 - lane.ratio * 1.45;
        ctx.fillStyle = lit ? lane.color : '#1f1f1f';
        ctx.fillRect(sx + i * sw, lane.y - 9, Math.max(4, sw - 5), 18);
      }
    });

    // BasinKV Sparse Retention Hairline Curve
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 236; x <= w - 28; x += 10) {
      const ratio = (x - 236) / (w - 264);
      const val =
        Math.exp(-ratio * 5.0) * 34 +
        Math.exp(-(1 - ratio) * 6.8) * 24 +
        Math.sin(ratio * 20 + t * 0.08) * 2.5 +
        4;
      const y = 282 - val;
      if (x === 236) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#999999';
    ctx.font = '400 10px "IBM Plex Mono", monospace';
    ctx.fillText(
      `BASINKV SPARSE RETENTION CURVE · ${boost ? 'DFLASH2 SPECULATIVE ACTIVE' : 'ZERO-STALL STREAMING'}`,
      236,
      298
    );

    if (!isStatic) {
      t += 1;
    }
  };
  mountCanvasLoop(polyTelemetryCanvas, ({ isStatic }) => drawTelemetry(isStatic));
}

/* 4. 24 GB 4-Tier Safe Relief Toggle */
const memReliefBtn = document.getElementById('memReliefBtn');
const memReadout = document.getElementById('memReadout');
const memCaption = document.getElementById('memCaption');
const ms3 = document.getElementById('ms3');
const ms4 = document.getElementById('ms4');
let memRelieved = false;

memReliefBtn?.addEventListener('click', () => {
  memRelieved = !memRelieved;
  if (memRelieved) {
    if (ms3) ms3.style.width = '4%';
    if (ms4) ms4.style.width = '3%';
    if (memReadout) memReadout.textContent = '24 GB ATTRIBUTION · 15.6 GB USED (5.8 GB FREED)';
    if (memCaption) {
      memCaption.textContent = '安全减压完成：已释放 5.8 GB 非活跃缓存，0 个活跃 Agent 被中断，剩余 8.4 GB 安全裕度。';
    }
    memReliefBtn.textContent = 'RESTORE LOAD';
    memReliefBtn.classList.add('is-active');
  } else {
    if (ms3) ms3.style.width = '19%';
    if (ms4) ms4.style.width = '12%';
    if (memReadout) memReadout.textContent = '24 GB ATTRIBUTION · 21.4 GB USED';
    if (memCaption) {
      memCaption.textContent = '四级归因透视：回收 L3 闲置缓存与 L4 渲染视图以防 OOM，0 个活跃 Agent 被中断。';
    }
    memReliefBtn.textContent = 'SAFE RELIEF';
    memReliefBtn.classList.remove('is-active');
  }
});

/* 5. Module 2: Privacy Airlock + Air-Gap 0 B */
const scData: Record<string, { local: string; cloud: string; restored: string; bytes: string }> = {
  apikey: {
    local: '检查生产部署密钥 <mark>sk-live-88c1e4a920fb7103</mark> 的速率配额并更新网关策略。',
    cloud: '检查生产部署密钥 <mark>«RAM_TOKEN_01»</mark> 的速率配额并更新网关策略。',
    restored: '已为密钥 <mark>sk-live-88c1e4a920fb7103</mark> 生成限流补丁，原词全程未离开本机内存。',
    bytes: '412 B',
  },
  ip: {
    local: '审计内网主控节点 <mark>10.24.8.19</mark> 与备机 <mark>10.24.8.20</mark> 之间的心跳延迟日志。',
    cloud: '审计内网主控节点 <mark>«RAM_NET_01»</mark> 与备机 <mark>«RAM_NET_02»</mark> 之间的心跳延迟日志。',
    restored: '节点 <mark>10.24.8.19</mark> 心跳抖动来自连接池回收，建议调整 <mark>10.24.8.20</mark> 超时阈值。',
    bytes: '386 B',
  },
  codename: {
    local: '起草机密架构项目 <mark>Project Molsheim-16</mark> 的 Q4 里程碑风控评审摘要。',
    cloud: '起草机密架构项目 <mark>«RAM_PROJECT_04»</mark> 的 Q4 里程碑风控评审摘要。',
    restored: '已完成 <mark>Project Molsheim-16</mark> Q4 风控摘要，含 4 项关键验证门禁。',
    bytes: '352 B',
  },
};

let activeSc = 'apikey';
let airgapOn = false;

const alLocal = document.getElementById('alLocal');
const alCloud = document.getElementById('alCloud');
const alRestored = document.getElementById('alRestored');
const alCloudPlate = document.getElementById('alCloudPlate');
const alMidHead = document.getElementById('alMidHead');
const alMidTag = document.getElementById('alMidTag');
const alMidFoot = document.getElementById('alMidFoot');
const airgapBtn = document.getElementById('airgapBtn');
const auditSummary = document.getElementById('auditSummary');
const auditCloudRow = document.getElementById('auditCloudRow');
const auditCloudDesc = document.getElementById('auditCloudDesc');
const auditCloudBytes = document.getElementById('auditCloudBytes');

function renderAirlock() {
  const s = scData[activeSc];
  if (!s) return;

  if (alLocal) alLocal.innerHTML = s.local;
  if (alRestored) alRestored.innerHTML = s.restored;

  airgapBtn?.classList.toggle('is-locked', airgapOn);
  airgapBtn?.setAttribute('aria-pressed', String(airgapOn));
  alCloudPlate?.classList.toggle('is-locked', airgapOn);
  auditCloudRow?.classList.toggle('is-locked', airgapOn);

  if (airgapOn) {
    if (airgapBtn) airgapBtn.textContent = 'AIR-GAP 0 B LOCK · ENGAGED';
    if (alMidHead) alMidHead.textContent = '02 · CLOUD EGRESS HARD-LOCKED';
    if (alMidTag) {
      alMidTag.textContent = '0 B SEVERED';
      alMidTag.classList.add('vault-tag-warn');
    }
    if (alCloud) {
      alCloud.innerHTML =
        '[AIR-GAP 0 B] 四进程纯本地硬锁已接合，公网 Socket 彻底切断归零 0 B，全部推理留在本地 PolyStrata 闭环。';
    }
    if (alMidFoot) alMidFoot.textContent = '零字节公网流出，满足物理级离线隔离标准。';
    if (auditSummary) auditSummary.textContent = 'TOTAL PUBLIC EGRESS · 0 B (AIR-GAP)';
    if (auditCloudDesc) auditCloudDesc.textContent = 'HARD-BLOCKED BY AIR-GAP';
    if (auditCloudBytes) auditCloudBytes.textContent = '0 B';
  } else {
    if (airgapBtn) airgapBtn.textContent = 'AIR-GAP 0 B LOCK · OFF';
    if (alMidHead) alMidHead.textContent = '02 · CLOUD EGRESS PAYLOAD';
    if (alMidTag) {
      alMidTag.textContent = `${s.bytes} MASKED`;
      alMidTag.classList.remove('vault-tag-warn');
    }
    if (alCloud) alCloud.innerHTML = s.cloud;
    if (alMidFoot) alMidFoot.textContent = '公网载荷仅含无意义随机占位符，不暴露任何原始信息。';
    if (auditSummary) auditSummary.textContent = `TOTAL PUBLIC EGRESS · ${s.bytes}`;
    if (auditCloudDesc) auditCloudDesc.textContent = 'REDACTED PLACEHOLDERS ONLY';
    if (auditCloudBytes) auditCloudBytes.textContent = s.bytes;
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-sc]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeSc = btn.dataset.sc || 'apikey';
    document.querySelectorAll<HTMLButtonElement>('[data-sc]').forEach((b) => {
      const sel = b === btn;
      b.classList.toggle('is-active', sel);
      b.setAttribute('aria-selected', String(sel));
    });
    renderAirlock();
  });
});

airgapBtn?.addEventListener('click', () => {
  airgapOn = !airgapOn;
  renderAirlock();
});

renderAirlock();

/* 6. Module 3: 6-Tier Hardware Matrix */
const hwProfiles = [
  { vendor: 'mac', tier: 'MAC 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tok: 41, score: '31.5', eq: '≈ GEMINI 2.5 PRO' },
  { vendor: 'mac', tier: 'MAC 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: 29.9, score: '53.4', eq: '≈ CLAUDE SONNET 4.6' },
  { vendor: 'mac', tier: 'MAC 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tok: 30, score: '54.2', eq: '≈ CLAUDE SONNET 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 50, score: '53.9', eq: '≈ CLAUDE SONNET 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 68, score: '53.9', eq: '≈ CLAUDE SONNET 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: 128.5, score: '58.8', eq: '≈ CLAUDE OPUS 4.6' },
];

const hwTable = document.getElementById('hwTable');

function renderHwTable(filter: string) {
  if (!hwTable) return;
  const rows = filter === 'all' ? hwProfiles : hwProfiles.filter((r) => r.vendor === filter);
  hwTable.innerHTML = rows
    .map((r) => {
      const pct = Math.min(100, (r.tok / 128.5) * 100).toFixed(1);
      return `
        <div class="hw-row">
          <span class="title-sm">${r.tier}</span>
          <span class="caption-uppercase">${r.model}</span>
          <div class="hw-tok-cell">
            <span class="hw-score">${r.tok} TOK/S</span>
            <div class="hw-bar"><div class="hw-bar-fill" style="width:${pct}%"></div></div>
          </div>
          <span class="hw-score">SIMPLEXAI ${r.score}</span>
          <span class="hw-eq">${r.eq}</span>
        </div>
      `;
    })
    .join('');
}

document.querySelectorAll<HTMLButtonElement>('[data-hw]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.hw || 'all';
    document.querySelectorAll<HTMLButtonElement>('[data-hw]').forEach((b) => {
      const sel = b === btn;
      b.classList.toggle('is-active', sel);
      b.setAttribute('aria-selected', String(sel));
    });
    renderHwTable(f);
  });
});

renderHwTable('all');

/* 7. Module 4: Install Commander + Ed25519 Dry-Run + SHA-256 Hash-Lock */
const plats: Record<string, { cmd: string; note: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'macOS Apple Silicon (.dmg) · 支持 LINGERX_DRY_RUN=1 零副作用预检 · 免 sudo · 升级保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，无需 WSL · 免 UAC',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
  },
  mobile: {
    cmd: 'lingerx pair --mobile --ed25519-verify',
    note: 'Android (.apk) + iOS TestFlight 原生伴侣端 · 局域网端到端配对与远程审批',
  },
};

const cmdInput = document.getElementById('cmdInput') as HTMLInputElement | null;
const platNote = document.getElementById('platNote');
const copyBtn = document.getElementById('copyBtn');

document.querySelectorAll<HTMLButtonElement>('[data-plat]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const k = btn.dataset.plat || 'macos';
    const p = plats[k];
    document.querySelectorAll<HTMLButtonElement>('[data-plat]').forEach((b) => {
      const sel = b === btn;
      b.classList.toggle('is-active', sel);
      b.setAttribute('aria-selected', String(sel));
    });
    if (cmdInput && p) cmdInput.value = p.cmd;
    if (platNote && p) platNote.textContent = p.note;
  });
});

copyBtn?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(cmdInput?.value || '');
  } catch {
    // ignore
  }
  copyBtn.textContent = 'COPIED';
  setTimeout(() => {
    copyBtn.textContent = 'COPY';
  }, 1500);
});

const dryrunBtn = document.getElementById('dryrunBtn') as HTMLButtonElement | null;
const dryrunLog = document.getElementById('dryrunLog');
let dryTimer: number | null = null;

dryrunBtn?.addEventListener('click', () => {
  if (!dryrunLog) return;
  if (dryTimer) window.clearInterval(dryTimer);
  const seq = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[EDGE] CLOUDFLARE WORKER ED25519 FAIL-CLOSED GATE: CONNECTED',
    '[KEY ] PINNED PUBKEY: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
    '[SIG ] MANIFEST V0.13.0 SIGNATURE -> VALID',
    '[SHA ] ARTIFACT SHA-256 CHECKSUM  -> MATCHED',
    '[KEEP] EXISTING ~/.lingerx STATE  -> PRESERVED (NO SUDO / NO UAC)',
    '[PASS] DRY_RUN=1 PREFLIGHT PASSED WITH ZERO DISK MUTATIONS.',
  ];
  dryrunLog.textContent = seq[0];
  let idx = 1;
  dryrunBtn.disabled = true;
  dryTimer = window.setInterval(() => {
    if (idx < seq.length) {
      dryrunLog.textContent += '\n' + seq[idx];
      idx++;
    } else {
      if (dryTimer) window.clearInterval(dryTimer);
      dryrunBtn.disabled = false;
    }
  }, 240);
});

// SHA-256 Approval Card
const approvalState = document.getElementById('approvalState');
const hashPayload = document.getElementById('hashPayload');
const hashLive = document.getElementById('hashLive');
const approvalFeedback = document.getElementById('approvalFeedback');
const btnApprove = document.getElementById('btnApprove');
const btnTamper = document.getElementById('btnTamper');
const btnReset = document.getElementById('btnReset');

const BASE_PAYLOAD = '{"build":"v0.13.0","ed25519":true,"airgap":false}';
const BASE_HASH = '4a7d1ed414474e4033ac29ccb8653d9b1b8c5a0f9d21e3f09c8a2c44d91e7701';
const BAD_PAYLOAD = '{"build":"v0.13.0","ed25519":true,"airgap":true }';
const BAD_HASH = 'f19c8e02a4b67113d820e4401cc90b77e51d23a8b09c6f1104a3d7782e5c190a';
let tampered = false;

function setApproval(mode: 'reset' | 'approve' | 'tamper') {
  if (!approvalState || !hashPayload || !hashLive || !approvalFeedback) return;
  approvalState.classList.remove('is-ok', 'is-warn');
  hashLive.classList.remove('is-mismatch');

  if (mode === 'reset') {
    tampered = false;
    hashPayload.textContent = BASE_PAYLOAD;
    hashLive.textContent = BASE_HASH;
    approvalState.textContent = 'AWAITING APPROVAL';
    approvalFeedback.textContent = '摘要核验就绪：实时载荷与签发快照完全一致。';
  } else if (mode === 'approve') {
    if (tampered) {
      approvalState.textContent = 'FAIL-CLOSED TRIPPED';
      approvalState.classList.add('is-warn');
      hashLive.classList.add('is-mismatch');
      approvalFeedback.textContent =
        '拒绝放行：载荷已发生 1-bit 篡改，SHA-256 摘要失配，熔断器已彻底锁死本次外发。';
      return;
    }
    approvalState.textContent = 'APPROVED & SIGNED';
    approvalState.classList.add('is-ok');
    approvalFeedback.textContent =
      '审批放行：SHA-256 载荷哈希锁核验完全一致，动作已按原载荷执行并落账。';
  } else {
    tampered = true;
    hashPayload.textContent = BAD_PAYLOAD;
    hashLive.textContent = BAD_HASH;
    hashLive.classList.add('is-mismatch');
    approvalState.textContent = '1-BIT TAMPER TRIPPED';
    approvalState.classList.add('is-warn');
    approvalFeedback.textContent =
      '熔断触发：检测到 1 字节载荷篡改，SHA-256 摘要彻底雪崩失配，外发通道已即时阻断。';
  }
}

btnApprove?.addEventListener('click', () => setApproval('approve'));
btnTamper?.addEventListener('click', () => setApproval('tamper'));
btnReset?.addEventListener('click', () => setApproval('reset'));

/* 8. Subtle ScrollTrigger Entrance (Always safe opacity >= 0.92) */
if (!prefersReducedMotion) {
  document.querySelectorAll<HTMLElement>('.reveal-block').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 18, opacity: 0.94 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 92%',
          once: true,
        },
      }
    );
  });
}

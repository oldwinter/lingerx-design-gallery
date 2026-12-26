import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. Scroll Progress & Mobile Nav                                            */
/* -------------------------------------------------------------------------- */
const progressFill = document.getElementById('scrollProgressFill');
const updateProgress = () => {
  if (!progressFill) return;
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
  progressFill.style.width = `${pct.toFixed(1)}%`;
};
window.addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileDrawer = document.getElementById('mobileDrawer');
if (mobileMenuBtn && mobileDrawer) {
  mobileMenuBtn.addEventListener('click', () => {
    const open = mobileDrawer.classList.toggle('is-open');
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
  });
  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.classList.remove('is-open');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* -------------------------------------------------------------------------- */
/* 2. Hero Canvas 2D — MongoDB Atlas Sharded Cluster & PolyStrata Nodes       */
/* -------------------------------------------------------------------------- */
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  interface NodePt {
    x: number;
    y: number;
    vx: number;
    vy: number;
    r: number;
    tier: 'hot' | 'warm' | 'cold';
  }

  let width = 0;
  let height = 0;
  let nodes: NodePt[] = [];

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(44, Math.max(20, Math.floor(width / 34)));
    nodes = Array.from({ length: count }, (_, i) => ({
      x: (Math.sin(i * 12.9898) * 0.5 + 0.5) * width,
      y: (Math.cos(i * 78.233) * 0.5 + 0.5) * height,
      vx: ((i % 2 === 0 ? 1 : -1) * (0.18 + (i % 5) * 0.06)),
      vy: ((i % 3 === 0 ? 1 : -1) * (0.14 + (i % 4) * 0.05)),
      r: i % 5 === 0 ? 3.5 : 2.1,
      tier: i % 3 === 0 ? 'hot' : i % 3 === 1 ? 'warm' : 'cold',
    }));
  };

  resize();
  window.addEventListener('resize', resize);

  const drawFrame = (t: number) => {
    ctx.clearRect(0, 0, width, height);

    // Subtle geometric document grid
    ctx.strokeStyle = 'rgba(0, 237, 100, 0.045)';
    ctx.lineWidth = 1;
    const step = 64;
    for (let x = 0; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Connections
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      if (!prefersReducedMotion) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 155) {
          const alpha = (1 - dist / 155) * 0.22;
          ctx.strokeStyle = a.tier === 'hot' ? `rgba(0, 237, 100, ${alpha})` : `rgba(0, 163, 92, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // Nodes with pulse
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const pulse = prefersReducedMotion ? 1 : 0.85 + Math.sin(t * 0.002 + i) * 0.25;
      ctx.fillStyle = n.tier === 'hot' ? '#00ed64' : n.tier === 'warm' ? '#00a35c' : '#3d8b8c';
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(drawFrame);
    }
  };

  requestAnimationFrame(drawFrame);
}
initHeroCanvas();

/* -------------------------------------------------------------------------- */
/* 3. Hero Embedded Code Mockup Tabs                                          */
/* -------------------------------------------------------------------------- */
const heroSnippets: Record<string, { code: string; status: string }> = {
  polystrata: {
    code: `{
  "release": "LingerX v0.13.0",
  "runtime": "PolyStrata MoE + BasinKV",
  "model": "Qwen3.8-Flash-Next (125B)",
  "tiers": {
    "vram_hot":  "RTX 3060 12 GB · 32% Hot",
    "ram_warm":  "64 GB System RAM · 48% Warm",
    "nvme_cold": "PCIe 4.0 Zero-Stall · 20%"
  },
  "throughput": "45.5 tok/s",
  "cloud_token_bill": "¥0.00",
  "ed25519_verified": true
}`,
    status: '热/温/冷专家零阻塞调度中 · L1/L2 守护内核在线',
  },
  memory: {
    code: `# ~/.lingerx/memory-wiki/decisions/2026-q4.md
---
benchmark: LoCoMo 95.0% (#1)
shared_with: [Claude Code, Codex, Pi, Antigravity]
format: plain-text-markdown (git-tracked, grep-ready)
dreaming: quiet-automation (0 token when idle)
---
- [已同步] 生产发布前强制经由 SHA-256 载荷哈希锁审批
- [已沉淀] 夜间 Dreaming 提炼 4 条个人代码评审偏好`,
    status: '本机纯文本知识图谱 · 告诉一个助手，全员都知道',
  },
  airlock: {
    code: `policy "privacy_airlock_v13" {
  redaction_memory = "volatile_ram_only" // 永不落盘
  sse_restore      = "inline_streaming"
  air_gap_mode     = "4_process_hard_lock_0B"
  credentials      = "fill_not_reveal"
  outbound_guard   = "sha256_payload_hash_lock"
  audit_classes    = 5
}`,
    status: 'Privacy Airlock 易失 RAM 气闸待命 · 一键切入 0 B 纯本地',
  },
};

const heroCodePre = document.getElementById('heroCodePre');
const heroCodeStatus = document.getElementById('heroCodeStatus');
document.querySelectorAll<HTMLButtonElement>('[data-hero-tab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.heroTab || 'polystrata';
    document.querySelectorAll('[data-hero-tab]').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    const item = heroSnippets[key];
    if (item && heroCodePre && heroCodeStatus) {
      heroCodePre.textContent = item.code;
      heroCodeStatus.textContent = item.status;
    }
  });
});

/* -------------------------------------------------------------------------- */
/* 4. Interactive Module 1: PolyStrata MoE + BasinKV Router                   */
/* -------------------------------------------------------------------------- */
interface PolyProfile {
  badge: string;
  model: string;
  speedBase: number;
  speedDflash?: number;
  context: string;
  desc: string;
  vramPct: number;
  vramLabel: string;
  ramPct: number;
  ramLabel: string;
  nvmePct: number;
  nvmeLabel: string;
  benchTag: string;
}

const polyProfiles: Record<string, PolyProfile> = {
  '8gb': {
    badge: '消费级 8 GB 显存 · BasinKV 128K',
    model: 'Qwen4-35B-A3B (8 GB 稀疏上下文)',
    speedBase: 88.0,
    context: '128K 稀疏卸载 · 82–94 tok/s',
    desc: 'BasinKV 动态压缩冷注意力槽位，仅 8 GB 显存即可在 128K 超长上下文中飙至 82–94 tok/s，彻底打破消费级显存墙。',
    vramPct: 58,
    vramLabel: '58% · 7.4 GB',
    ramPct: 30,
    ramLabel: '30% · 14.2 GB',
    nvmePct: 12,
    nvmeLabel: '12% · 零阻塞预取',
    benchTag: '8 GB 实测 55.6% Linger Bench',
  },
  '12gb': {
    badge: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B 旗舰 MoE)',
    speedBase: 45.5,
    context: '128K 分层专家路由 · 45.5 tok/s',
    desc: '热专家驻留 12 GB GPU VRAM，温专家协同 64 GB 系统 RAM，冷专家按需零阻塞调入 NVMe，消费级显卡稳跑 125B Claude 级大模型。',
    vramPct: 32,
    vramLabel: '32% · 11.2 GB',
    ramPct: 48,
    ramLabel: '48% · 41.6 GB',
    nvmePct: 20,
    nvmeLabel: '20% · 零阻塞预取',
    benchTag: '12 GB 跑 125B Claude 级',
  },
  '24gb': {
    badge: 'RTX 4090 D 24 GB · 256K + DFlash2',
    model: 'Qwen3.8-Flash-Next / Qwen4 (256K)',
    speedBase: 191.0,
    speedDflash: 399.0,
    context: '256K 稀疏上下文 · 131–191 tok/s',
    desc: 'RTX 4090 D 24 GB 原生飙至 131–191 tok/s @ 256K；开启 DFlash2 投机解码后吞吐峰值冲上 399 tok/s，SimplexAI 达 58.8 (≈ Claude Opus 4.6)。',
    vramPct: 74,
    vramLabel: '74% · 22.8 GB',
    ramPct: 20,
    ramLabel: '20% · 24.0 GB',
    nvmePct: 6,
    nvmeLabel: '6% · 热预热命中',
    benchTag: '≈ Claude Opus 4.6 (58.8)',
  },
  m5: {
    badge: 'Apple M5 Ultra · 统一内存 256K',
    model: 'PolyStrata Unified Memory Engine',
    speedBase: 105.0,
    context: '256K 全统一内存 · 105 tok/s',
    desc: '利用 Apple Silicon 统一高带宽内存，零 PCIe 拷贝直通 256K 超长上下文，全程静音稳定输出 105 tok/s。',
    vramPct: 86,
    vramLabel: '86% · 统一内存池',
    ramPct: 12,
    ramLabel: '12% · 稀疏 KV 缓存',
    nvmePct: 2,
    nvmeLabel: '2% · 按需冷加载',
    benchTag: 'Apple Silicon 256K 静音旗舰',
  },
};

let currentTier = '12gb';
let dflashOn = false;
const speedAnimState = { val: 45.5 };

const polyTierBadge = document.getElementById('polyTierBadge');
const polyModelName = document.getElementById('polyModelName');
const polySpeedVal = document.getElementById('polySpeedVal');
const polyContextVal = document.getElementById('polyContextVal');
const polyDesc = document.getElementById('polyDesc');
const vramPctLabel = document.getElementById('vramPctLabel');
const ramPctLabel = document.getElementById('ramPctLabel');
const nvmePctLabel = document.getElementById('nvmePctLabel');
const vramBar = document.getElementById('vramBar');
const ramBar = document.getElementById('ramBar');
const nvmeBar = document.getElementById('nvmeBar');
const polyBenchTag = document.getElementById('polyBenchTag');
const dflashToggle = document.getElementById('dflashToggle') as HTMLInputElement | null;

function applyPolyTier(tierKey: string) {
  const profile = polyProfiles[tierKey] || polyProfiles['12gb'];
  currentTier = tierKey;

  document.querySelectorAll<HTMLButtonElement>('#polyTabs .pill-tab').forEach((btn) => {
    const active = btn.dataset.tier === tierKey;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  const targetSpeed = tierKey === '24gb' && dflashOn && profile.speedDflash ? profile.speedDflash : profile.speedBase;

  if (polyTierBadge) polyTierBadge.textContent = profile.badge;
  if (polyModelName) polyModelName.textContent = profile.model;
  if (polyContextVal) {
    polyContextVal.textContent =
      tierKey === '24gb' && dflashOn ? '256K + DFlash2 峰值 · 399 tok/s' : profile.context;
  }
  if (polyDesc) polyDesc.textContent = profile.desc;
  if (vramPctLabel) vramPctLabel.textContent = profile.vramLabel;
  if (ramPctLabel) ramPctLabel.textContent = profile.ramLabel;
  if (nvmePctLabel) nvmePctLabel.textContent = profile.nvmeLabel;
  if (vramBar) vramBar.style.width = `${profile.vramPct}%`;
  if (ramBar) ramBar.style.width = `${profile.ramPct}%`;
  if (nvmeBar) nvmeBar.style.width = `${profile.nvmePct}%`;
  if (polyBenchTag) polyBenchTag.textContent = profile.benchTag;

  if (prefersReducedMotion || !polySpeedVal) {
    speedAnimState.val = targetSpeed;
    if (polySpeedVal) polySpeedVal.textContent = targetSpeed % 1 === 0 ? String(targetSpeed) : targetSpeed.toFixed(1);
  } else {
    gsap.to(speedAnimState, {
      val: targetSpeed,
      duration: 0.55,
      ease: 'power2.out',
      onUpdate: () => {
        if (polySpeedVal) {
          polySpeedVal.textContent =
            targetSpeed >= 100 ? Math.round(speedAnimState.val).toString() : speedAnimState.val.toFixed(1);
        }
      },
    });
  }
}

document.querySelectorAll<HTMLButtonElement>('#polyTabs .pill-tab').forEach((btn) => {
  btn.addEventListener('click', () => applyPolyTier(btn.dataset.tier || '12gb'));
});

if (dflashToggle) {
  dflashToggle.addEventListener('change', () => {
    dflashOn = dflashToggle.checked;
    if (dflashOn && currentTier !== '24gb') {
      applyPolyTier('24gb');
    } else {
      applyPolyTier(currentTier);
    }
  });
}

document.querySelectorAll<HTMLAnchorElement>('[data-jump-tier]').forEach((a) => {
  a.addEventListener('click', () => {
    const t = a.dataset.jumpTier || '12gb';
    if (t === '24gb' && dflashToggle) {
      dflashToggle.checked = true;
      dflashOn = true;
    }
    applyPolyTier(t);
  });
});

/* PolyStrata Canvas 2D Live Sharded Expert Router + BasinKV Curve */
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

  const render = (time: number) => {
    const t = prefersReducedMotion ? 0 : time * 0.001;
    const p = polyProfiles[currentTier] || polyProfiles['12gb'];
    const speedFactor = currentTier === '24gb' && dflashOn ? 2.4 : currentTier === '24gb' ? 1.6 : 1.0;

    ctx.clearRect(0, 0, w, h);

    // Subtle grid
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // 3 Stratum Lanes (Hot VRAM / Warm RAM / Cold NVMe)
    const lanes = [
      { y: h * 0.22, color: '#00ed64', label: 'HOT · GPU VRAM', pct: p.vramPct },
      { y: h * 0.48, color: '#00a35c', label: 'WARM · SYSTEM RAM', pct: p.ramPct },
      { y: h * 0.72, color: '#4f7cff', label: 'COLD · NVMe ZERO-STALL', pct: p.nvmePct },
    ];

    lanes.forEach((lane, idx) => {
      // Base rail
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(20, lane.y);
      ctx.lineTo(w - 20, lane.y);
      ctx.stroke();

      // Label
      ctx.fillStyle = '#a8b3bc';
      ctx.font = '600 10px "Source Code Pro", monospace';
      ctx.fillText(`${lane.label} (${lane.pct}%)`, 22, lane.y - 10);

      // Moving expert shards
      const shards = Math.max(3, Math.round(lane.pct / 12));
      for (let i = 0; i < shards; i++) {
        const phase = ((t * 0.28 * speedFactor * (1.25 - idx * 0.22) + i / shards) % 1);
        const sx = 24 + phase * (w - 64);
        ctx.fillStyle = lane.color;
        ctx.beginPath();
        ctx.roundRect(sx, lane.y - 6, 18, 12, 4);
        ctx.fill();
      }
    });

    // Bottom BasinKV Sparse Memory Retention Curve
    ctx.beginPath();
    ctx.strokeStyle = '#fa6e39';
    ctx.lineWidth = 2;
    const baseY = h - 18;
    for (let x = 20; x <= w - 20; x += 6) {
      const ratio = (x - 20) / Math.max(1, w - 40);
      const wave = Math.sin(ratio * 10 + t * 2.2) * 4 + Math.cos(ratio * 22 - t) * 2;
      const basin = Math.exp(-Math.pow((ratio - 0.5) * 3.1, 2)) * -18;
      const y = baseY - 14 + basin + wave;
      if (x === 20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#fa6e39';
    ctx.font = '600 10px "Source Code Pro", monospace';
    ctx.fillText(`BASINKV SPARSE KV CURVE · ${currentTier === '24gb' || currentTier === 'm5' ? '256K' : '128K'}`, 22, h - 6);

    if (!prefersReducedMotion) {
      requestAnimationFrame(render);
    }
  };
  requestAnimationFrame(render);
}
initPolyCanvas();

/* -------------------------------------------------------------------------- */
/* 5. Interactive Module 2: Privacy Airlock + Air-Gap 0 B Hard Lock           */
/* -------------------------------------------------------------------------- */
interface AirlockScenario {
  rawHtml: string;
  maskedHtml: string;
  restoredHtml: string;
  bytes: string;
}

const airlockScenarios: Record<string, AirlockScenario> = {
  apikey: {
    rawHtml: `部署支付网关到 staging，使用密钥 <span class="tok-secret">sk-live-9f84a2c7e1b04d39</span> 并验证 Webhook 签名。`,
    maskedHtml: `部署支付网关到 staging，使用密钥 <span class="tok-mask">[RAM_TOKEN_KEY_01]</span> 并验证 Webhook 签名。`,
    restoredHtml: `已生成校验脚本并原位填入 <span class="tok-restored">sk-live-9f84a2c7e1b04d39</span>，原词全程未离开本机内存。`,
    bytes: '384 B (零原词)',
  },
  intranet: {
    rawHtml: `排查内网核心库 <span class="tok-secret">10.24.8.19:5432</span> 慢查询日志，核对副本同步延迟。`,
    maskedHtml: `排查内网核心库 <span class="tok-mask">[PRIVATE_HOST_A]:5432</span> 慢查询日志，核对副本同步延迟。`,
    restoredHtml: `已输出针对 <span class="tok-restored">10.24.8.19:5432</span> 的索引优化 SQL，内网拓扑零泄露。`,
    bytes: '312 B (零原词)',
  },
  codename: {
    rawHtml: `汇总 <span class="tok-secret">Project-Helios-Q4</span> 未公开芯片流片里程碑并起草内部复盘邮件。`,
    maskedHtml: `汇总 <span class="tok-mask">[CODENAME_ENTITY_7]</span> 未公开芯片流片里程碑并起草内部复盘邮件。`,
    restoredHtml: `已基于本机 Memory Wiki 生成 <span class="tok-restored">Project-Helios-Q4</span> 里程碑复盘草案。`,
    bytes: '348 B (零原词)',
  },
};

let currentScene = 'apikey';
let isAirGap = false;

const airlockRaw = document.getElementById('airlockRaw');
const airlockMasked = document.getElementById('airlockMasked');
const airlockRestored = document.getElementById('airlockRestored');
const airlockBytes = document.getElementById('airlockBytes');
const airlockMidBadge = document.getElementById('airlockMidBadge');
const airlockMidNote = document.getElementById('airlockMidNote');
const airlockMidStage = document.getElementById('airlockMidStage');
const arrowOneLabel = document.getElementById('arrowOneLabel');
const arrowTwoLabel = document.getElementById('arrowTwoLabel');
const airgapCard = document.getElementById('airgapCard');
const airgapToggleBtn = document.getElementById('airgapToggleBtn');
const airgapStatusTitle = document.getElementById('airgapStatusTitle');
const airgapStatusSub = document.getElementById('airgapStatusSub');
const egressBadge = document.getElementById('egressBadge');

function renderAirlock() {
  const sc = airlockScenarios[currentScene] || airlockScenarios.apikey;
  if (airlockRaw) airlockRaw.innerHTML = sc.rawHtml;
  if (airlockRestored) airlockRestored.innerHTML = sc.restoredHtml;

  if (isAirGap) {
    if (airlockMasked) {
      airlockMasked.innerHTML = `<span class="tok-blocked">AIR-GAP HARD LOCK ACTIVE · 0 B EGRESS</span><br/>四进程公网连接已物理阻断，请求自动切换至本机 PolyStrata 本地模型直接执行。`;
    }
    if (airlockBytes) airlockBytes.textContent = '0 B (公网硬阻断)';
    if (airlockMidBadge) airlockMidBadge.textContent = 'STAGE 02 · AIR-GAP 0 B 硬锁';
    if (airlockMidNote) airlockMidNote.textContent = '所有公网出站包归零，完全由本机 GPU/RAM 独立闭环。';
    airlockMidStage?.classList.add('is-blocked');
    arrowOneLabel?.classList.add('is-cut');
    arrowTwoLabel?.classList.add('is-cut');
    if (arrowOneLabel) arrowOneLabel.textContent = '✕ 出站断开';
    if (arrowTwoLabel) arrowTwoLabel.textContent = '本机直出 →';
    airgapCard?.classList.add('is-airgap');
    if (airgapStatusTitle) airgapStatusTitle.textContent = 'Air-Gap 0 B 纯本地硬锁已开启';
    if (airgapStatusSub) airgapStatusSub.textContent = '四进程全部离线 · 公网流量严格 0 B';
    if (airgapToggleBtn) {
      airgapToggleBtn.textContent = '解除 Air-Gap 硬锁';
      airgapToggleBtn.setAttribute('aria-pressed', 'true');
    }
    if (egressBadge) egressBadge.textContent = 'AIR-GAP 硬锁 · 0 B';
  } else {
    if (airlockMasked) airlockMasked.innerHTML = sc.maskedHtml;
    if (airlockBytes) airlockBytes.textContent = sc.bytes;
    if (airlockMidBadge) airlockMidBadge.textContent = 'STAGE 02 · 出站占位符载荷';
    if (airlockMidNote) airlockMidNote.textContent = '云端模型仅看到不可逆随机会话占位符，无法还原真实凭据或拓扑。';
    airlockMidStage?.classList.remove('is-blocked');
    arrowOneLabel?.classList.remove('is-cut');
    arrowTwoLabel?.classList.remove('is-cut');
    if (arrowOneLabel) arrowOneLabel.textContent = 'RAM 脱敏 →';
    if (arrowTwoLabel) arrowTwoLabel.textContent = 'SSE 还原 →';
    airgapCard?.classList.remove('is-airgap');
    if (airgapStatusTitle) airgapStatusTitle.textContent = '双向脱敏气闸模式';
    if (airgapStatusSub) airgapStatusSub.textContent = '公网出站已脱敏 · 原词留存易失 RAM';
    if (airgapToggleBtn) {
      airgapToggleBtn.textContent = '切换 Air-Gap 0 B 硬锁';
      airgapToggleBtn.setAttribute('aria-pressed', 'false');
    }
    if (egressBadge) egressBadge.textContent = '脱敏通道放行';
  }

  document.querySelectorAll<HTMLElement>('.proc-bytes').forEach((el) => {
    el.textContent = isAirGap ? el.dataset.airgap || '0 B' : el.dataset.normal || '0 B';
  });
}

document.querySelectorAll<HTMLButtonElement>('#airlockTabs .segmented-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentScene = btn.dataset.scene || 'apikey';
    document.querySelectorAll('#airlockTabs .segmented-tab').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    renderAirlock();
  });
});

airgapToggleBtn?.addEventListener('click', () => {
  isAirGap = !isAirGap;
  renderAirlock();
});
renderAirlock();

/* -------------------------------------------------------------------------- */
/* 6. Interactive Module 3: 6 Real Hardware Benchmarks                        */
/* -------------------------------------------------------------------------- */
interface HwRow {
  platform: 'mac' | 'nvidia';
  hw: string;
  model: string;
  speed: number;
  score: number;
  tier: string;
  top?: boolean;
}

const hwBenchmarks: HwRow[] = [
  { platform: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { platform: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6', top: true },
];

const hwBenchBody = document.getElementById('hwBenchBody');
function renderBenchTable(filter: string) {
  if (!hwBenchBody) return;
  const rows = filter === 'all' ? hwBenchmarks : hwBenchmarks.filter((r) => r.platform === filter);
  hwBenchBody.innerHTML = rows
    .map((r) => {
      const pct = Math.min(100, Math.round((r.speed / 128.5) * 100));
      return `
        <div class="comparison-row ${r.top ? 'is-top' : ''}">
          <span class="hw-name">${r.hw}</span>
          <span class="hw-model">${r.model}</span>
          <div class="hw-speed-cell">
            <span class="hw-speed-text">${r.speed} tok/s</span>
            <div class="hw-mini-track"><div class="hw-mini-fill" style="width:${pct}%"></div></div>
          </div>
          <span class="hw-score">${r.score}</span>
          <span><span class="${r.top ? 'badge-popular' : 'badge-green-soft'}">${r.tier}</span></span>
        </div>
      `;
    })
    .join('');
}

document.querySelectorAll<HTMLButtonElement>('#benchFilterTabs .pill-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.filter || 'all';
    document.querySelectorAll('#benchFilterTabs .pill-tab').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    renderBenchTable(f);
  });
});
renderBenchTable('all');

/* -------------------------------------------------------------------------- */
/* 7. Interactive Module 4: 4-Platform Install + Dry-Run + SHA-256 Lock       */
/* -------------------------------------------------------------------------- */
const platformConfigs: Record<string, { label: string; cmd: string; note: string }> = {
  macos: {
    label: 'macOS Apple Silicon (.dmg / CLI) · 免 sudo',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '原生 Apple Silicon 签名包，支持 LINGERX_DRY_RUN=1 零副作用预检，强制 SHA-256 校验并保留 ~/.lingerx。',
  },
  windows: {
    label: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '内置 PowerShell 与 Git Bash，免 WSL 零依赖开箱即用，支持便携版与升级保活 ~/.lingerx。',
  },
  linux: {
    label: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '原生二进制与 Docker Compose 双模式，内置 Ed25519 Fail-Closed 边缘签名核验。',
  },
  mobile: {
    label: 'Android (.apk) + iOS TestFlight · 移动伴侣端',
    cmd: 'https://lingerx.oldwinter.top/#mobile-download',
    note: '远程查看 Live Center 实时动态、审批 SHA-256 外发哈希锁，随时随地一键 Take Over 接管。',
  },
};

let currentPlat = 'macos';
const installPlatLabel = document.getElementById('installPlatLabel');
const installCmdText = document.getElementById('installCmdText');
const installPlatNote = document.getElementById('installPlatNote');
const copyCmdBtn = document.getElementById('copyCmdBtn');

document.querySelectorAll<HTMLButtonElement>('#platformTabs .plat-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentPlat = btn.dataset.plat || 'macos';
    document.querySelectorAll('#platformTabs .plat-pill').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    const cfg = platformConfigs[currentPlat];
    if (cfg && installPlatLabel && installCmdText && installPlatNote) {
      installPlatLabel.textContent = cfg.label;
      installCmdText.textContent = cfg.cmd;
      installPlatNote.textContent = cfg.note;
    }
  });
});

copyCmdBtn?.addEventListener('click', async () => {
  const cmd = platformConfigs[currentPlat]?.cmd || '';
  try {
    await navigator.clipboard.writeText(cmd);
  } catch {
    // Fallback ignored in restricted headless context
  }
  const orig = copyCmdBtn.textContent;
  copyCmdBtn.textContent = '已复制 ✓';
  setTimeout(() => {
    if (copyCmdBtn) copyCmdBtn.textContent = orig || '复制命令';
  }, 1500);
});

/* LINGERX_DRY_RUN=1 Ed25519 Fail-Closed Animation */
const runDryRunBtn = document.getElementById('runDryRunBtn') as HTMLButtonElement | null;
const dryRunLog = document.getElementById('dryRunLog');
const dryRunLines = [
  '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  '[1/4] Cloudflare Worker Edge Gate → fetching release manifest v0.13.0',
  '[2/4] Ed25519 Public Key Pinning → a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
  '[3/4] Signature Verification (Fail-Closed) → VALID (0 tampering detected)',
  '[4/4] SHA-256 Checksum & ~/.lingerx Preserve Check → PASS · DRY-RUN OK (zero side effects)',
];

runDryRunBtn?.addEventListener('click', () => {
  if (!dryRunLog || !runDryRunBtn) return;
  runDryRunBtn.disabled = true;
  let step = 0;
  dryRunLog.textContent = '';
  const tick = () => {
    step += 1;
    dryRunLog.textContent = dryRunLines.slice(0, step).join('\n');
    if (step < dryRunLines.length) {
      setTimeout(tick, prefersReducedMotion ? 10 : 280);
    } else {
      runDryRunBtn.disabled = false;
    }
  };
  tick();
});

/* SHA-256 Payload Hash-Lock Approval Card */
const EXPECTED_HASH = '8f4e2a9c7d10b5e631a4902c77d1e8b40f6a91c25e3b7d48c19a0e6f52b3d811';
const TAMPERED_HASH = 'd41b90e3a21f4480c97e5b6133a0f29c8e14b76d22f09a4c51e83d7b90c6a402';

const approvalCard = document.getElementById('approvalCard');
const approvalStatusBadge = document.getElementById('approvalStatusBadge');
const approvalPayloadText = document.getElementById('approvalPayloadText');
const actualHash = document.getElementById('actualHash');
const approvalVerdict = document.getElementById('approvalVerdict');
const approveSendBtn = document.getElementById('approveSendBtn') as HTMLButtonElement | null;
const tamperTestBtn = document.getElementById('tamperTestBtn');
const resetApprovalBtn = document.getElementById('resetApprovalBtn');

let isTampered = false;

function setApprovalState(mode: 'idle' | 'approved' | 'tampered') {
  isTampered = mode === 'tampered';
  approvalCard?.classList.toggle('is-tampered', isTampered);
  actualHash?.classList.toggle('is-mismatch', isTampered);
  approvalVerdict?.classList.toggle('is-error', isTampered);

  if (mode === 'idle') {
    if (approvalStatusBadge) approvalStatusBadge.textContent = '等待操作审批 · SHA-256 LOCKED';
    if (approvalPayloadText) approvalPayloadText.textContent = '{"release":"v0.13.0","amount_cny":0,"target":"prod-digest"}';
    if (actualHash) actualHash.textContent = EXPECTED_HASH;
    if (approvalVerdict) approvalVerdict.textContent = '载荷指纹完全一致，等待您确认批准放行或注入 1-bit 篡改测试熔断机制。';
    if (approveSendBtn) approveSendBtn.disabled = false;
  } else if (mode === 'approved') {
    if (approvalStatusBadge) approvalStatusBadge.textContent = '已签名放行 · HASH VERIFIED ✓';
    if (actualHash) actualHash.textContent = EXPECTED_HASH;
    if (approvalVerdict) approvalVerdict.textContent = 'SHA-256 双重比对通过，外发请求已由本机私钥签名放行并记入审计日志。';
    if (approveSendBtn) approveSendBtn.disabled = false;
  } else {
    if (approvalStatusBadge) approvalStatusBadge.textContent = '熔断拦截 · 1-BIT TAMPER DETECTED';
    if (approvalPayloadText) approvalPayloadText.textContent = '{"release":"v0.13.0","amount_cny":1,"target":"prod-digest"}';
    if (actualHash) actualHash.textContent = TAMPERED_HASH;
    if (approvalVerdict) approvalVerdict.textContent = '检测到 1 字节载荷篡改（amount_cny: 0 → 1），SHA-256 哈希锁已瞬时熔断并阻断外发！';
    if (approveSendBtn) approveSendBtn.disabled = true;
  }
}

approveSendBtn?.addEventListener('click', () => {
  if (!isTampered) setApprovalState('approved');
});
tamperTestBtn?.addEventListener('click', () => setApprovalState('tampered'));
resetApprovalBtn?.addEventListener('click', () => setApprovalState('idle'));

/* -------------------------------------------------------------------------- */
/* 8. GSAP ScrollTrigger Choreography (Safe — never hides sections at op 0)   */
/* -------------------------------------------------------------------------- */
if (!prefersReducedMotion) {
  gsap.utils.toArray<HTMLElement>('.reveal-card').forEach((card, i) => {
    gsap.from(card, {
      y: 22,
      duration: 0.5,
      delay: (i % 3) * 0.06,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: card,
        start: 'top 90%',
        once: true,
      },
    });
  });

  gsap.utils.toArray<HTMLElement>('.bar-fill').forEach((bar) => {
    const targetW = bar.dataset.width || '50';
    gsap.fromTo(
      bar,
      { width: '0%' },
      {
        width: `${targetW}%`,
        duration: 0.75,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: bar,
          start: 'top 92%',
          once: true,
        },
      }
    );
  });
}

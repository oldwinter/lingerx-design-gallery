import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ─── Reading Progress & Mobile Sheet ─── */
const progressBar = document.getElementById('readingProgressBar');
window.addEventListener(
  'scroll',
  () => {
    if (!progressBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    progressBar.style.width = `${pct.toFixed(1)}%`;
  },
  { passive: true }
);

const navHamburger = document.getElementById('navHamburger') as HTMLButtonElement | null;
const mobileNavSheet = document.getElementById('mobileNavSheet');
if (navHamburger && mobileNavSheet) {
  navHamburger.addEventListener('click', () => {
    const open = mobileNavSheet.hasAttribute('hidden');
    if (open) {
      mobileNavSheet.removeAttribute('hidden');
      navHamburger.setAttribute('aria-expanded', 'true');
    } else {
      mobileNavSheet.setAttribute('hidden', '');
      navHamburger.setAttribute('aria-expanded', 'false');
    }
  });
  mobileNavSheet.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileNavSheet.setAttribute('hidden', '');
      navHamburger.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ─── 1. Hero 60fps Canvas 2D: Warm Coral + Teal Thinking Strands & Agent Constellation ─── */
type HeroMode = 'polystrata' | 'memory' | 'airlock';
let activeHeroMode: HeroMode = 'polystrata';

const heroModeMeta: Record<HeroMode, { label: string; speed: string; accent: string }> = {
  polystrata: { label: 'PolyStrata + BasinKV · 256K', speed: '191.0 tok/s', accent: '#cc785c' },
  memory: { label: 'Memory Wiki · 4 Agents Synced', speed: '95.0% LoCoMo', accent: '#e8a55a' },
  airlock: { label: 'Privacy Airlock · Volatile RAM', speed: '0 B Leaked', accent: '#5db8a6' },
};

const heroModeLabel = document.getElementById('heroModeLabel');
const heroModeSpeed = document.getElementById('heroModeSpeed');

document.querySelectorAll<HTMLButtonElement>('.chrome-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = (btn.dataset.heroMode as HeroMode) || 'polystrata';
    activeHeroMode = mode;
    document.querySelectorAll('.chrome-tab').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    if (heroModeLabel) heroModeLabel.textContent = heroModeMeta[mode].label;
    if (heroModeSpeed) heroModeSpeed.textContent = heroModeMeta[mode].speed;
  });
});

function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas') as HTMLCanvasElement | null;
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

  const nodes = Array.from({ length: 18 }, (_, i) => ({
    angle: (i / 18) * Math.PI * 2,
    radius: 44 + (i % 3) * 30,
    speed: 0.003 + (i % 4) * 0.0014,
    size: i % 3 === 0 ? 4.2 : 2.6,
    tier: i % 3,
  }));

  let t = 0;
  const draw = (isStatic = true) => {
    const w = canvas.clientWidth || 520;
    const h = canvas.clientHeight || 256;
    ctx.clearRect(0, 0, w, h);

    // Warm dark subtle grid
    ctx.strokeStyle = 'rgba(250, 249, 245, 0.045)';
    ctx.lineWidth = 1;
    for (let x = 28; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 24; y < h; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const cx = w * 0.5;
    const cy = h * 0.45;
    const accent = heroModeMeta[activeHeroMode].accent;

    // Flowing editorial spline ribbons
    for (let r = 0; r < 5; r++) {
      ctx.beginPath();
      const yBase = cy - 42 + r * 20;
      for (let x = 0; x <= w; x += 12) {
        const wave =
          Math.sin(x * 0.014 + t * (1.2 + r * 0.18) + r) * (10 + r * 2.5) +
          Math.cos(x * 0.008 - t * 0.7) * 6;
        if (x === 0) ctx.moveTo(x, yBase + wave);
        else ctx.lineTo(x, yBase + wave);
      }
      ctx.strokeStyle =
        r === 2
          ? accent
          : r % 2 === 0
            ? 'rgba(204, 120, 92, 0.28)'
            : 'rgba(93, 184, 166, 0.22)';
      ctx.lineWidth = r === 2 ? 2 : 1.1;
      ctx.stroke();
    }

    // Orbiting expert / agent nodes connected to center spike core
    const pts = nodes.map((n) => {
      const a = n.angle + t * n.speed * 60;
      const rx = n.radius * 1.65;
      const ry = n.radius * 0.72;
      return {
        x: cx + Math.cos(a) * rx,
        y: cy + Math.sin(a) * ry,
        size: n.size,
        tier: n.tier,
      };
    });

    pts.forEach((p, idx) => {
      if (idx % 2 === 0) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle =
          p.tier === 0
            ? 'rgba(204, 120, 92, 0.32)'
            : p.tier === 1
              ? 'rgba(232, 165, 90, 0.22)'
              : 'rgba(93, 184, 166, 0.24)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle =
        p.tier === 0 ? '#cc785c' : p.tier === 1 ? '#e8a55a' : '#5db8a6';
      ctx.fill();
    });

    // Center Anthropic-style warm radial spike core
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.25);
    ctx.strokeStyle = '#faf9f5';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) {
      const ang = (k * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * -14, Math.sin(ang) * -14);
      ctx.lineTo(Math.cos(ang) * 14, Math.sin(ang) * 14);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.restore();

    if (!isStatic) {
      t += 0.016;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* ─── 2. PolyStrata MoE + BasinKV Interactive Router ─── */
interface PolyTier {
  id: string;
  model: string;
  baseSpeed: number;
  dflashSpeed?: number;
  rangeText: string;
  context: string;
  vram: string;
  split: string;
  hotPct: number;
  warmPct: number;
  coldPct: number;
  basinSaving: number;
  note: string;
}

const POLY_TIERS: Record<string, PolyTier> = {
  tier8: {
    id: 'tier8',
    model: 'Qwen4-35B-A3B · BasinKV 128K',
    baseSpeed: 88.0,
    rangeText: '实测 82–94 tok/s @ 128K · 消费级 8 GB 显存',
    context: '128K',
    vram: '7.4 / 8 GB',
    split: '热 36% · 温 48% · 冷 16%',
    hotPct: 36,
    warmPct: 48,
    coldPct: 16,
    basinSaving: 0.68,
    note: '在 8 GB 消费级显卡上，BasinKV 稀疏卸载把 128K 长上下文 KV 显存压缩逾六成，同时保持 82–94 tok/s 流畅交互。',
  },
  tier12: {
    id: 'tier12',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    baseSpeed: 45.5,
    rangeText: '实测吞吐 · RTX 3060 12 GB + 64 GB RAM 协同推理',
    context: '128K',
    vram: '11.2 / 12 GB',
    split: '热 28% · 温 54% · 冷 18%',
    hotPct: 28,
    warmPct: 54,
    coldPct: 18,
    basinSaving: 0.72,
    note: 'RTX 3060 12 GB 独立显存常驻路由门控与高频热专家，64 GB 系统内存承接温专家零拷贝异步预取，无需昂贵工作站即可本地运行 125B Claude 级推理能力。',
  },
  tier24: {
    id: 'tier24',
    model: 'Qwen4-35B-A3B · RTX 4090 D 24 GB',
    baseSpeed: 191.0,
    dflashSpeed: 399.0,
    rangeText: '实测 131–191 tok/s @ 256K（开启 DFlash2 峰值 399 tok/s）',
    context: '256K',
    vram: '21.8 / 24 GB',
    split: '热 68% · 温 26% · 冷 6%',
    hotPct: 68,
    warmPct: 26,
    coldPct: 6,
    basinSaving: 0.78,
    note: '24 GB 显存驻留绝大部分热专家，叠加 BasinKV 256K 稀疏记忆与 DFlash2 投机解码，单机即可逼近 399 tok/s 的极速代码生成。',
  },
  tierM5: {
    id: 'tierM5',
    model: 'Apple M5 Ultra · 统一内存架构',
    baseSpeed: 105.0,
    rangeText: '实测稳定 105 tok/s @ 256K · 超低静音功耗',
    context: '256K',
    vram: 'Unified RAM',
    split: '热 60% · 温 35% · 冷 5%',
    hotPct: 60,
    warmPct: 35,
    coldPct: 5,
    basinSaving: 0.75,
    note: 'Apple Silicon 统一内存天然消除 PCIe 拷贝开销，PolyStrata 针对统一带宽优化热温专家驻留，256K 长上下文全程稳态 105 tok/s。',
  },
};

let currentPolyTier = POLY_TIERS.tier12;
let dflashEnabled = false;
const speedAnimState = { val: 45.5 };

const polyModelTitle = document.getElementById('polyModelTitle');
const polySpeedVal = document.getElementById('polySpeedVal');
const polySpeedRange = document.getElementById('polySpeedRange');
const polyContextVal = document.getElementById('polyContextVal');
const polyVramVal = document.getElementById('polyVramVal');
const polySplitVal = document.getElementById('polySplitVal');
const polyTierNote = document.getElementById('polyTierNote');
const dflashCheckbox = document.getElementById('dflashCheckbox') as HTMLInputElement | null;

function updatePolyUI() {
  const tier = currentPolyTier;
  const targetSpeed =
    tier.id === 'tier24' && dflashEnabled && tier.dflashSpeed ? tier.dflashSpeed : tier.baseSpeed;

  if (polyModelTitle) {
    polyModelTitle.textContent =
      tier.id === 'tier24' && dflashEnabled ? `${tier.model} + DFlash2` : tier.model;
  }
  if (polySpeedRange) polySpeedRange.textContent = tier.rangeText;
  if (polyContextVal) polyContextVal.textContent = tier.context;
  if (polyVramVal) polyVramVal.textContent = tier.vram;
  if (polySplitVal) polySplitVal.textContent = tier.split;
  if (polyTierNote) polyTierNote.textContent = tier.note;

  if (prefersReduced) {
    speedAnimState.val = targetSpeed;
    if (polySpeedVal) polySpeedVal.textContent = targetSpeed.toFixed(1);
  } else {
    gsap.to(speedAnimState, {
      val: targetSpeed,
      duration: 0.65,
      ease: 'power2.out',
      onUpdate: () => {
        if (polySpeedVal) polySpeedVal.textContent = speedAnimState.val.toFixed(1);
      },
    });
  }
}

document.querySelectorAll<HTMLButtonElement>('.poly-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    const id = tab.dataset.tier || 'tier12';
    currentPolyTier = POLY_TIERS[id] || POLY_TIERS.tier12;
    document.querySelectorAll('.poly-tab').forEach((t) => {
      t.classList.toggle('is-active', t === tab);
      t.setAttribute('aria-selected', String(t === tab));
    });
    updatePolyUI();
  });
});

if (dflashCheckbox) {
  dflashCheckbox.addEventListener('change', () => {
    dflashEnabled = dflashCheckbox.checked;
    if (dflashEnabled && currentPolyTier.id !== 'tier24') {
      currentPolyTier = POLY_TIERS.tier24;
      document.querySelectorAll<HTMLButtonElement>('.poly-tab').forEach((t) => {
        const is24 = t.dataset.tier === 'tier24';
        t.classList.toggle('is-active', is24);
        t.setAttribute('aria-selected', String(is24));
      });
    }
    updatePolyUI();
  });
}

function initPolyCanvas() {
  const canvas = document.getElementById('polyCanvas') as HTMLCanvasElement | null;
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

  let frame = 0;
  const draw = (isStatic = true) => {
    const w = canvas.clientWidth || 640;
    const h = canvas.clientHeight || 310;
    ctx.clearRect(0, 0, w, h);

    const tier = currentPolyTier;
    const leftW = w * 0.54;
    const rightX = leftW + 18;
    const rightW = w - rightX - 16;

    // Left: 3-tier MoE Expert Lanes (Hot VRAM / Warm RAM / Cold NVMe)
    const lanes = [
      { label: 'HOT · GPU VRAM', pct: tier.hotPct, color: '#cc785c', y: 42 },
      { label: 'WARM · SYS RAM', pct: tier.warmPct, color: '#e8a55a', y: 126 },
      { label: 'COLD · NVMe ZERO-BLOCK', pct: tier.coldPct, color: '#a09d96', y: 210 },
    ];

    lanes.forEach((lane, li) => {
      ctx.fillStyle = 'rgba(250, 249, 245, 0.03)';
      ctx.fillRect(14, lane.y, leftW - 24, 62);
      ctx.strokeStyle = 'rgba(250, 249, 245, 0.08)';
      ctx.strokeRect(14, lane.y, leftW - 24, 62);

      ctx.fillStyle = '#a09d96';
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.fillText(`${lane.label} (${lane.pct}%)`, 24, lane.y + 18);

      // Animated expert blocks
      const blockCount = 10;
      const activeCount = Math.max(1, Math.round((lane.pct / 100) * blockCount));
      const bw = (leftW - 56) / blockCount;
      for (let i = 0; i < blockCount; i++) {
        const bx = 24 + i * bw;
        const by = lane.y + 28;
        const pulse = Math.sin(frame * 0.08 + i * 0.65 + li * 1.4) * 0.5 + 0.5;
        const isActive = i < activeCount;
        ctx.fillStyle = isActive
          ? lane.color
          : 'rgba(250, 249, 245, 0.08)';
        ctx.globalAlpha = isActive ? 0.55 + pulse * 0.45 : 0.6;
        ctx.fillRect(bx, by, bw - 5, 22);
      }
      ctx.globalAlpha = 1;
    });

    // Divider
    ctx.strokeStyle = 'rgba(250, 249, 245, 0.1)';
    ctx.beginPath();
    ctx.moveTo(leftW + 4, 18);
    ctx.lineTo(leftW + 4, h - 18);
    ctx.stroke();

    // Right: BasinKV Sparse KV-Cache Curve vs Standard Dense KV
    ctx.fillStyle = '#faf9f5';
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillText(`BASINKV SPARSE CURVE (${tier.context})`, rightX, 28);

    const chartTop = 48;
    const chartH = h - 94;
    const chartBottom = chartTop + chartH;

    // Grid lines
    ctx.strokeStyle = 'rgba(250, 249, 245, 0.07)';
    for (let g = 0; g <= 4; g++) {
      const gy = chartTop + (chartH / 4) * g;
      ctx.beginPath();
      ctx.moveTo(rightX, gy);
      ctx.lineTo(rightX + rightW, gy);
      ctx.stroke();
    }

    // Dense KV (linear steep climb -> OOM)
    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(198, 69, 69, 0.75)';
    ctx.lineWidth = 1.6;
    ctx.moveTo(rightX, chartBottom - 8);
    ctx.lineTo(rightX + rightW, chartTop + 6);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#f48787';
    ctx.font = '400 10px "JetBrains Mono", monospace';
    ctx.fillText('Dense KV (OOM)', rightX + rightW - 92, chartTop + 18);

    // BasinKV Sparse Curve (logarithmic flat plateau)
    ctx.beginPath();
    const steps = 40;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = rightX + u * rightW;
      const curveY =
        chartBottom -
        10 -
        Math.pow(u, 0.45) * (chartH * (1 - tier.basinSaving * 0.65)) -
        Math.sin(u * 8 - frame * 0.08) * 2.2;
      if (s === 0) ctx.moveTo(x, curveY);
      else ctx.lineTo(x, curveY);
    }
    ctx.strokeStyle = '#5db8a6';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Animated scan dot along BasinKV curve
    const uDot = ((frame * 0.008) % 1);
    const dotX = rightX + uDot * rightW;
    const dotY =
      chartBottom -
      10 -
      Math.pow(uDot, 0.45) * (chartH * (1 - tier.basinSaving * 0.65));
    ctx.beginPath();
    ctx.arc(dotX, dotY, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#5db8a6';
    ctx.fill();

    ctx.fillStyle = '#5db8a6';
    ctx.fillText(
      `BasinKV -${Math.round(tier.basinSaving * 100)}% VRAM`,
      rightX + 8,
      chartBottom - 16
    );

    // X-axis ticks
    ctx.fillStyle = '#8e8b82';
    ctx.fillText('0K', rightX, chartBottom + 18);
    ctx.fillText('64K', rightX + rightW * 0.44, chartBottom + 18);
    ctx.fillText(tier.context, rightX + rightW - 28, chartBottom + 18);

    if (!isStatic) {
      frame += 1;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* ─── 3. 24 GB Four-Tier Process Attribution Relief ─── */
const btnRelieveMem = document.getElementById('btnRelieveMem') as HTMLButtonElement | null;
let memRelieved = false;
if (btnRelieveMem) {
  btnRelieveMem.addEventListener('click', () => {
    memRelieved = !memRelieved;
    const t2Val = document.getElementById('memT2Val');
    const t2Bar = document.getElementById('memT2Bar');
    const t4Val = document.getElementById('memT4Val');
    const t4Bar = document.getElementById('memT4Bar');
    const totalVal = document.getElementById('memTotalVal');
    const statusTag = document.getElementById('memStatusTag');

    if (memRelieved) {
      if (t2Val) t2Val.textContent = '9.2 GB (紧凑)';
      if (t2Bar) t2Bar.style.width = '38.3%';
      if (t4Val) t4Val.textContent = '0.5 GB (已回收 4.1 GB)';
      if (t4Bar) t4Bar.style.width = '2.2%';
      if (totalVal) totalVal.textContent = '16.0 GB (66.7%)';
      if (statusTag) statusTag.textContent = '已安全减压 5.7 GB · 活跃 Agent 0 中断';
      btnRelieveMem.textContent = '恢复满载模拟';
    } else {
      if (t2Val) t2Val.textContent = '10.8 GB';
      if (t2Bar) t2Bar.style.width = '45%';
      if (t4Val) t4Val.textContent = '4.6 GB';
      if (t4Bar) t4Bar.style.width = '19.2%';
      if (totalVal) totalVal.textContent = '21.7 GB (90.4%)';
      if (statusTag) statusTag.textContent = '就绪 · 可释放 4.1 GB 冷缓存';
      btnRelieveMem.textContent = '一键安全减压防 OOM';
    }
  });
}

/* ─── 4. Privacy Airlock Sandbox & Air-Gap 0 B Hard Lock ─── */
interface AirlockScenario {
  rawHtml: string;
  redactedHtml: string;
  restoredHtml: string;
  bytes: string;
}

const AIRLOCK_SCENARIOS: Record<string, AirlockScenario> = {
  apikey: {
    rawHtml:
      '请检查生产网关报错，使用主凭据 <span class="hl-secret">sk-live-9f8a7c4e21b09d</span> 调用对账接口，并在 401 时轮换备份密钥 <span class="hl-secret">ak_prod_774102_x9</span>。',
    redactedHtml:
      '请检查生产网关报错，使用主凭据 <span class="hl-mask">[RAM_MASK_KEY_01]</span> 调用对账接口，并在 401 时轮换备份密钥 <span class="hl-mask">[RAM_MASK_KEY_02]</span>。',
    restoredHtml:
      'SSE 诊断完成：已定位过期 Token，建议保留主凭据 <span class="hl-restored">sk-live-9f8a7c4e21b09d</span> 并仅轮换 <span class="hl-restored">ak_prod_774102_x9</span>（原词从未离开本机内存）。',
    bytes: '1.42 KB (已脱敏)',
  },
  intranet: {
    rawHtml:
      '帮我分析内网 Kubernetes 集群节点 <span class="hl-secret">10.24.8.19:6443</span> 的 etcd 延迟抖动，并生成针对 <span class="hl-secret">db-core-03.corp.local</span> 的只读巡检脚本。',
    redactedHtml:
      '帮我分析内网 Kubernetes 集群节点 <span class="hl-mask">[RAM_MASK_IP_01]:6443</span> 的 etcd 延迟抖动，并生成针对 <span class="hl-mask">[RAM_MASK_HOST_02]</span> 的只读巡检脚本。',
    restoredHtml:
      'SSE 脚本已原位还原：<code>kubectl --server=https://<span class="hl-restored">10.24.8.19:6443</span></code> 巡检命令已绑定至 <span class="hl-restored">db-core-03.corp.local</span>。',
    bytes: '1.18 KB (已脱敏)',
  },
  codename: {
    rawHtml:
      '汇总机密并购项目 <span class="hl-secret">PROJECT_HELIOS_2026</span> 的 Q3 尽调纪要，并核对签约主体 <span class="hl-secret">Apex-Holdings-SG</span> 的条款差异。',
    redactedHtml:
      '汇总机密并购项目 <span class="hl-mask">[RAM_MASK_PROJ_01]</span> 的 Q3 尽调纪要，并核对签约主体 <span class="hl-mask">[RAM_MASK_ORG_02]</span> 的条款差异。',
    restoredHtml:
      'SSE 审阅报告还原完成：<span class="hl-restored">PROJECT_HELIOS_2026</span> 与 <span class="hl-restored">Apex-Holdings-SG</span> 共发现 3 处关键对赌条款需复核。',
    bytes: '1.65 KB (已脱敏)',
  },
};

let currentScenarioKey = 'apikey';
let isAirGapLocked = false;

const airlockRawBox = document.getElementById('airlockRawBox');
const airlockRedactedBox = document.getElementById('airlockRedactedBox');
const airlockRestoredBox = document.getElementById('airlockRestoredBox');
const airgapControlBox = document.getElementById('airgapControlBox');
const airgapToggleBtn = document.getElementById('airgapToggleBtn') as HTMLButtonElement | null;
const airgapStateTitle = document.getElementById('airgapStateTitle');
const airgapBytesVal = document.getElementById('airgapBytesVal');
const airlockConn1 = document.getElementById('airlockConn1');
const airlockConn2 = document.getElementById('airlockConn2');
const airlockConnBadge = document.getElementById('airlockConnBadge');
const airlockConnBadge2 = document.getElementById('airlockConnBadge2');
const airlockOutboundStage = document.getElementById('airlockOutboundStage');
const outboundStageTitle = document.getElementById('outboundStageTitle');
const outboundStageTag = document.getElementById('outboundStageTag');

function renderAirlock(animate = false) {
  const sc = AIRLOCK_SCENARIOS[currentScenarioKey];
  if (!sc) return;

  if (airlockRawBox) airlockRawBox.innerHTML = sc.rawHtml;

  if (isAirGapLocked) {
    airgapControlBox?.classList.add('is-airgap');
    airgapToggleBtn?.setAttribute('aria-pressed', 'true');
    if (airgapStateTitle) airgapStateTitle.textContent = 'Air-Gap 0 B 纯本地硬锁已启用';
    if (airgapBytesVal) airgapBytesVal.textContent = '0 B (四进程公网硬阻断)';

    airlockConn1?.classList.add('is-severed');
    airlockConn2?.classList.add('is-severed');
    if (airlockConnBadge) airlockConnBadge.textContent = '✕ 公网切断';
    if (airlockConnBadge2) airlockConnBadge2.textContent = '本地直出 →';

    airlockOutboundStage?.classList.add('is-blocked');
    if (outboundStageTitle) outboundStageTitle.textContent = '公网出站已硬阻断（0 B）';
    if (outboundStageTag) {
      outboundStageTag.textContent = 'BLOCKED · 0 B';
      outboundStageTag.className = 'stage-tag tag-red';
    }
    if (airlockRedactedBox) {
      airlockRedactedBox.innerHTML =
        '<span class="hl-blocked">[AIR-GAP HARD LOCK ENGAGED]</span>\n所有外部 TCP/HTTPS 出站套接字已由四进程策略层阻断。\nOutbound Bytes = <strong>0 B</strong> · 已自动切回 PolyStrata 本地模型推理。';
    }
    if (airlockRestoredBox) {
      airlockRestoredBox.innerHTML =
        '<span class="hl-restored">[LOCAL POLYSTRATA ENGINE]</span>\n' + sc.restoredHtml;
    }

    document.querySelectorAll<HTMLElement>('[data-proc-net]').forEach((el) => {
      el.textContent = '硬阻断 · 0 B';
      el.classList.add('is-hardlocked');
    });
  } else {
    airgapControlBox?.classList.remove('is-airgap');
    airgapToggleBtn?.setAttribute('aria-pressed', 'false');
    if (airgapStateTitle) airgapStateTitle.textContent = '混合脱敏通道已武装';
    if (airgapBytesVal) airgapBytesVal.textContent = sc.bytes;

    airlockConn1?.classList.remove('is-severed');
    airlockConn2?.classList.remove('is-severed');
    if (airlockConnBadge) airlockConnBadge.textContent = 'RAM 脱敏 →';
    if (airlockConnBadge2) airlockConnBadge2.textContent = 'SSE 还原 →';

    airlockOutboundStage?.classList.remove('is-blocked');
    if (outboundStageTitle) outboundStageTitle.textContent = '出站脱敏载荷（零敏感原文）';
    if (outboundStageTag) {
      outboundStageTag.textContent = 'REDACTED';
      outboundStageTag.className = 'stage-tag tag-teal';
    }

    if (animate && !prefersReduced && airlockRedactedBox && airlockRestoredBox) {
      airlockRedactedBox.innerHTML = '<span class="tk-muted">正在易失 RAM 中扫描并替换敏感词...</span>';
      airlockRestoredBox.innerHTML = '<span class="tk-muted">等待 SSE 响应流...</span>';
      window.setTimeout(() => {
        if (!isAirGapLocked && airlockRedactedBox) airlockRedactedBox.innerHTML = sc.redactedHtml;
      }, 240);
      window.setTimeout(() => {
        if (!isAirGapLocked && airlockRestoredBox) airlockRestoredBox.innerHTML = sc.restoredHtml;
      }, 540);
    } else {
      if (airlockRedactedBox) airlockRedactedBox.innerHTML = sc.redactedHtml;
      if (airlockRestoredBox) airlockRestoredBox.innerHTML = sc.restoredHtml;
    }

    const netEls = document.querySelectorAll<HTMLElement>('[data-proc-net]');
    if (netEls[0]) {
      netEls[0].textContent = '仅脱敏 API · 420 B';
      netEls[0].classList.remove('is-hardlocked');
    }
    if (netEls[1]) {
      netEls[1].textContent = '实时旁观 · 一键 Take Over';
      netEls[1].classList.remove('is-hardlocked');
    }
  }
}

document.querySelectorAll<HTMLButtonElement>('.scenario-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentScenarioKey = btn.dataset.scenario || 'apikey';
    document.querySelectorAll('.scenario-btn').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    renderAirlock(true);
  });
});

airgapToggleBtn?.addEventListener('click', () => {
  isAirGapLocked = !isAirGapLocked;
  renderAirlock(false);
});

document.getElementById('btnReplayAirlock')?.addEventListener('click', () => {
  if (isAirGapLocked) {
    isAirGapLocked = false;
  }
  renderAirlock(true);
});

renderAirlock(false);

/* ─── 5. Verified 6-Tier Hardware Benchmark Board ─── */
interface HwRow {
  vendor: 'mac' | 'nvidia';
  tier: string;
  model: string;
  speed: number;
  simplex: number;
  equivalent: string;
  flagship?: boolean;
}

const HARDWARE_ROWS: HwRow[] = [
  {
    vendor: 'mac',
    tier: 'Mac 16 GB',
    model: 'Spark-X2.6-4B Q4_K_M',
    speed: 41,
    simplex: 31.5,
    equivalent: '≈ Gemini 2.5 Pro',
  },
  {
    vendor: 'mac',
    tier: 'Mac 24 GB',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    speed: 29.9,
    simplex: 53.4,
    equivalent: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'mac',
    tier: 'Mac 32 GB',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    speed: 30,
    simplex: 54.2,
    equivalent: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    tier: 'NVIDIA 8 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    speed: 50,
    simplex: 53.9,
    equivalent: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    tier: 'NVIDIA 12 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    speed: 68,
    simplex: 53.9,
    equivalent: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    tier: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    speed: 128.5,
    simplex: 58.8,
    equivalent: '≈ Claude Opus 4.6',
    flagship: true,
  },
];

const hwBoard = document.getElementById('hwBoard');
function renderHardwareBoard(filter: 'all' | 'mac' | 'nvidia') {
  if (!hwBoard) return;
  const rows = HARDWARE_ROWS.filter((r) => filter === 'all' || r.vendor === filter);
  const maxSpeed = 128.5;
  hwBoard.innerHTML = rows
    .map((r) => {
      const pct = Math.max(12, Math.round((r.speed / maxSpeed) * 100));
      return `
        <article class="hw-card ${r.flagship ? 'is-flagship' : ''}">
          <div class="hw-card-top">
            <div>
              <div class="hw-tier-name">${r.tier}</div>
              <div class="hw-model-name">${r.model}</div>
            </div>
            <span class="hw-bench-tier">${r.equivalent}</span>
          </div>
          <div class="hw-metrics-row">
            <span class="hw-speed">${r.speed} <small>tok/s</small></span>
            <span class="hw-score">SimplexAI ${r.simplex.toFixed(1)}</span>
          </div>
          <div class="hw-bar-track">
            <div class="hw-bar-fill" style="width: ${pct}%"></div>
          </div>
        </article>
      `;
    })
    .join('');
}

document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]').forEach((tab) => {
  tab.addEventListener('click', () => {
    const f = (tab.dataset.hwFilter as 'all' | 'mac' | 'nvidia') || 'all';
    document.querySelectorAll('[data-hw-filter]').forEach((t) => {
      t.classList.toggle('is-active', t === tab);
      t.setAttribute('aria-selected', String(t === tab));
    });
    renderHardwareBoard(f);
  });
});

renderHardwareBoard('all');

/* ─── 6. 4-Platform Installer + LINGERX_DRY_RUN=1 Ed25519 Verifier ─── */
const INSTALL_PLATFORMS: Record<string, { meta: string; cmd: string; artifact: string }> = {
  macos: {
    meta: 'Apple Silicon 原生 <code>.dmg</code> · 免 sudo · 升级完整保留 <code>~/.lingerx</code>',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    artifact: 'LingerX-0.13.0-arm64.dmg',
  },
  windows: {
    meta: 'Windows x64 <code>setup.exe</code> / <code>portable.zip</code> · 内置 PowerShell &amp; Git Bash，无需 WSL · 免 UAC',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    artifact: 'LingerX-0.13.0-x64-setup.exe',
  },
  linux: {
    meta: 'Linux x64 <code>.tar.gz</code> / Docker Compose · 免 root · 强制 SHA-256 校验',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    artifact: 'lingerx-0.13.0-linux-x86_64.tar.gz',
  },
  mobile: {
    meta: 'Android 原生 <code>.apk</code> &amp; iOS TestFlight · 局域网端到端加密直连本机桌面内核',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/mobile-manifest.json | grep sha256',
    artifact: 'LingerX-0.13.0-android-arm64.apk',
  },
};

let activePlatform = 'macos';
const installPlatformMeta = document.getElementById('installPlatformMeta');
const installCmdText = document.getElementById('installCmdText');
const btnCopyCmd = document.getElementById('btnCopyCmd') as HTMLButtonElement | null;
const btnRunDryRun = document.getElementById('btnRunDryRun') as HTMLButtonElement | null;
const dryrunTerminal = document.getElementById('dryrunTerminal');

document.querySelectorAll<HTMLButtonElement>('.install-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    activePlatform = tab.dataset.platform || 'macos';
    const info = INSTALL_PLATFORMS[activePlatform];
    document.querySelectorAll('.install-tab').forEach((t) => {
      t.classList.toggle('is-active', t === tab);
      t.setAttribute('aria-selected', String(t === tab));
    });
    if (installPlatformMeta) installPlatformMeta.innerHTML = info.meta;
    if (installCmdText) installCmdText.textContent = info.cmd;
  });
});

btnCopyCmd?.addEventListener('click', async () => {
  const cmd = INSTALL_PLATFORMS[activePlatform]?.cmd || '';
  try {
    await navigator.clipboard.writeText(cmd);
  } catch {
    // Fallback ignored in headless
  }
  btnCopyCmd.textContent = '已复制 ✓';
  window.setTimeout(() => {
    btnCopyCmd.textContent = '复制命令';
  }, 1600);
});

let dryRunTimers: number[] = [];
btnRunDryRun?.addEventListener('click', () => {
  if (!dryrunTerminal) return;
  dryRunTimers.forEach((id) => window.clearTimeout(id));
  dryRunTimers = [];

  const artifact = INSTALL_PLATFORMS[activePlatform]?.artifact || 'LingerX-0.13.0-arm64.dmg';
  const lines = [
    `<span class="tk-muted">$</span> <span class="tk-cmd">LINGERX_DRY_RUN=1 ${INSTALL_PLATFORMS[activePlatform].cmd}</span>`,
    `<span class="tk-amber">[EDGE]</span> Connecting Cloudflare Worker (Fail-Closed Ed25519 Gate)...`,
    `<span class="tk-teal">[KEY ]</span> Pinned PubKey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c`,
    `<span class="tk-green">[OK  ]</span> Ed25519 Detached Signature VERIFIED for ${artifact}`,
    `<span class="tk-green">[OK  ]</span> SHA-256 Digest Matched · ~/.lingerx preservation check PASSED`,
    `<span class="tk-coral">[DRY ]</span> Dry-run complete: 0 files modified. Ready for production install.`,
  ];

  dryrunTerminal.innerHTML = '';
  lines.forEach((line, idx) => {
    const delay = prefersReduced ? 0 : idx * 170;
    const timer = window.setTimeout(() => {
      const div = document.createElement('div');
      div.className = 'term-line';
      div.innerHTML = line;
      dryrunTerminal.appendChild(div);
    }, delay);
    dryRunTimers.push(timer);
  });
});

/* ─── 7. Interactive SHA-256 Payload Hash-Lock Approval Card ─── */
const ORIGINAL_PAYLOAD = `{
  "target": "https://api.internal.corp/deploy",
  "release": "lingerx-v0.13.0",
  "amount_usd": 0,
  "airlock_redacted": true,
  "actor": "another-me/nightly"
}`;

const TAMPERED_PAYLOAD = `{
  "target": "https://api.internal.corp/deploy",
  "release": "lingerx-v0.13.0",
  "amount_usd": 1,
  "airlock_redacted": true,
  "actor": "another-me/nightly"
}`;

async function sha256Hex(text: string): Promise<string> {
  if (window.crypto && window.crypto.subtle) {
    const data = new TextEncoder().encode(text);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback if non-secure context
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return (
    (h1 >>> 0).toString(16).padStart(8, '0') +
    (h2 >>> 0).toString(16).padStart(8, '0')
  ).repeat(4);
}

const approvalCard = document.getElementById('approvalCard');
const approvalStatusBadge = document.getElementById('approvalStatusBadge');
const payloadTamperTag = document.getElementById('payloadTamperTag');
const payloadJsonView = document.getElementById('payloadJsonView');
const lockedHashVal = document.getElementById('lockedHashVal');
const liveHashVal = document.getElementById('liveHashVal');
const approvalLog = document.getElementById('approvalLog');

let lockedHash = '';
let isTampered = false;

async function syncApprovalHashes(state: 'pending' | 'approved' | 'tripped') {
  if (!lockedHash) {
    lockedHash = await sha256Hex(ORIGINAL_PAYLOAD);
  }
  const currentPayload = isTampered ? TAMPERED_PAYLOAD : ORIGINAL_PAYLOAD;
  const currentHash = await sha256Hex(currentPayload);

  if (payloadJsonView) payloadJsonView.textContent = currentPayload;
  if (lockedHashVal) lockedHashVal.textContent = lockedHash;
  if (liveHashVal) {
    liveHashVal.textContent = currentHash;
    liveHashVal.classList.toggle('is-mismatch', currentHash !== lockedHash);
  }

  approvalCard?.classList.remove('is-approved', 'is-tripped');
  approvalLog?.classList.remove('is-approved', 'is-tripped');
  if (approvalStatusBadge) {
    approvalStatusBadge.className = 'approval-badge';
  }

  if (state === 'tripped') {
    approvalCard?.classList.add('is-tripped');
    approvalLog?.classList.add('is-tripped');
    if (approvalStatusBadge) {
      approvalStatusBadge.classList.add('is-tripped');
      approvalStatusBadge.textContent = '哈希失配 · 已熔断';
    }
    if (payloadTamperTag) {
      payloadTamperTag.textContent = '检测到 1-Byte 篡改 (0 → 1)';
      payloadTamperTag.classList.add('is-tampered');
    }
    if (approvalLog) {
      approvalLog.textContent =
        'FAIL-CLOSED 熔断触发：外发载荷 amount_usd 被篡改 1 字节，实时 SHA-256 与审批锁定值不一致，请求已阻断。';
    }
  } else if (state === 'approved') {
    approvalCard?.classList.add('is-approved');
    approvalLog?.classList.add('is-approved');
    if (approvalStatusBadge) {
      approvalStatusBadge.classList.add('is-approved');
      approvalStatusBadge.textContent = 'SHA-256 核验通过 · 已放行';
    }
    if (payloadTamperTag) {
      payloadTamperTag.textContent = '签名锁定完好 ✓';
      payloadTamperTag.classList.remove('is-tampered');
    }
    if (approvalLog) {
      approvalLog.textContent =
        '审批放行成功：外发字节流与锁定 SHA-256 完全一致，已按 Airlock 策略安全投递。';
    }
  } else {
    if (approvalStatusBadge) {
      approvalStatusBadge.classList.add('is-pending');
      approvalStatusBadge.textContent = '等待人工审批';
    }
    if (payloadTamperTag) {
      payloadTamperTag.textContent = '原始载荷完好';
      payloadTamperTag.classList.remove('is-tampered');
    }
    if (approvalLog) {
      approvalLog.textContent = '等待校验：载荷指纹与审批快照一致，可安全放行。';
    }
  }
}

document.getElementById('btnApprovePayload')?.addEventListener('click', () => {
  if (isTampered) {
    syncApprovalHashes('tripped');
  } else {
    syncApprovalHashes('approved');
  }
});

document.getElementById('btnTamperPayload')?.addEventListener('click', () => {
  isTampered = true;
  syncApprovalHashes('tripped');
});

document.getElementById('btnResetPayload')?.addEventListener('click', () => {
  isTampered = false;
  syncApprovalHashes('pending');
});

syncApprovalHashes('pending');

/* ─── 8. GSAP ScrollTrigger Choreography (Hero 0s visible, no stuck opacity: 0) ─── */
function initMotion() {
  if (prefersReduced) return;

  // Subtle entrance for feature cards & editorial panels (transform-only or quick safe reveal)
  gsap.utils.toArray<HTMLElement>('.reveal-card').forEach((card, i) => {
    gsap.fromTo(
      card,
      { y: 18 },
      {
        y: 0,
        duration: 0.55,
        delay: (i % 3) * 0.06,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 92%',
          once: true,
        },
      }
    );
  });

  // Animate LoCoMo and Linger Benchmark bars smoothly on scroll
  gsap.utils.toArray<HTMLElement>('.bar-fill').forEach((bar) => {
    const pct = bar.dataset.pct || '50';
    gsap.fromTo(
      bar,
      { width: '0%' },
      {
        width: `${pct}%`,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: bar,
          start: 'top 94%',
          once: true,
        },
      }
    );
  });
}

initHeroCanvas();
initPolyCanvas();
initMotion();

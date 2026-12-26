import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   1. Mobile Drawer Navigation
   -------------------------------------------------------------------------- */
const navToggle = document.getElementById('nav-toggle') as HTMLButtonElement | null;
const mobileDrawer = document.getElementById('mobile-drawer') as HTMLElement | null;

if (navToggle && mobileDrawer) {
  navToggle.addEventListener('click', () => {
    const isOpen = !mobileDrawer.hidden;
    mobileDrawer.hidden = isOpen;
    navToggle.setAttribute('aria-expanded', String(!isOpen));
  });
  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.hidden = true;
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* --------------------------------------------------------------------------
   2. Hero Canvas 2D: Composio Blue Voltage Grid + Packet Trails
   -------------------------------------------------------------------------- */
function initHeroCanvas(): void {
  const canvas = document.getElementById('hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  interface Pulse {
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
    len: number;
  }

  const pulses: Pulse[] = [];
  const gridStep = 48;

  const resize = () => {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || 720;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < 24; i++) {
    const horizontal = i % 2 === 0;
    pulses.push({
      x: Math.floor(Math.random() * 30) * gridStep,
      y: Math.floor(Math.random() * 16) * gridStep,
      vx: horizontal ? (Math.random() > 0.5 ? 1.8 : -1.8) : 0,
      vy: horizontal ? 0 : (Math.random() > 0.5 ? 1.6 : -1.6),
      color: i % 5 === 0 ? '#00d4ff' : '#1a26ff',
      len: 44 + (i % 4) * 18,
    });
  }

  const drawFrame = () => {
    ctx.clearRect(0, 0, width, height);

    // Subtle dark architectural developer grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= width; x += gridStep) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }
    for (let y = 0; y <= height; y += gridStep) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();

    // Glowing Composio Blue voltage packets traveling on grid rails
    for (const p of pulses) {
      if (!prefersReducedMotion) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -80) p.x = width + 40;
        if (p.x > width + 80) p.x = -40;
        if (p.y < -80) p.y = height + 40;
        if (p.y > height + 80) p.y = -40;
      }

      const grad = ctx.createLinearGradient(
        p.x,
        p.y,
        p.x - Math.sign(p.vx) * p.len,
        p.y - Math.sign(p.vy) * p.len
      );
      grad.addColorStop(0, p.color);
      grad.addColorStop(1, 'rgba(0, 7, 205, 0)');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - Math.sign(p.vx) * p.len, p.y - Math.sign(p.vy) * p.len);
      ctx.stroke();

      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(drawFrame);
    }
  };

  drawFrame();
}

/* --------------------------------------------------------------------------
   3. Hero 4-Pane Mode Switcher
   -------------------------------------------------------------------------- */
function initHeroModeSwitcher(): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-hero-mode]');
  const p1Speed = document.getElementById('hero-p1-speed');
  const p1Ctx = document.getElementById('hero-p1-ctx');
  const p1Status = document.getElementById('hero-p1-status');
  const p3Status = document.getElementById('hero-p3-status');
  const p3Egress = document.getElementById('hero-p3-egress');

  const modes: Record<string, {
    speed: string;
    ctx: string;
    p1Status: string;
    p3Status: string;
    p3Egress: string;
    locked: boolean;
  }> = {
    balanced: {
      speed: '45.5 tok/s',
      ctx: '128K',
      p1Status: 'HOT VRAM · ACTIVE',
      p3Status: 'VOLATILE RAM · 0 DISK',
      p3Egress: 'AUDITED · 5-CLASS BOUNDARY',
      locked: false,
    },
    dflash: {
      speed: '399 tok/s',
      ctx: '256K',
      p1Status: '4090 D · DFLASH2 PEAK',
      p3Status: 'VOLATILE RAM · 0 DISK',
      p3Egress: 'LOCAL 24 GB · ¥0.00 CLOUD',
      locked: false,
    },
    airgap: {
      speed: '82–94 tok/s',
      ctx: '128K',
      p1Status: 'OFFLINE LOCAL · ACTIVE',
      p3Status: 'AIR-GAP 0 B · LOCKED',
      p3Egress: '0 B EGRESS · 4 PROCS SEALED',
      locked: true,
    },
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const modeKey = btn.dataset.heroMode || 'balanced';
      const cfg = modes[modeKey];
      if (!cfg) return;

      buttons.forEach((b) => b.classList.toggle('is-active', b === btn));
      if (p1Speed) p1Speed.textContent = cfg.speed;
      if (p1Ctx) p1Ctx.textContent = cfg.ctx;
      if (p1Status) p1Status.textContent = cfg.p1Status;
      if (p3Status) {
        p3Status.textContent = cfg.p3Status;
        p3Status.className = `pane-status mono ${cfg.locked ? 'status-locked' : 'status-online'}`;
      }
      if (p3Egress) {
        p3Egress.textContent = cfg.p3Egress;
        p3Egress.className = cfg.locked ? 'c-red' : 'c-green';
      }
    });
  });
}

/* --------------------------------------------------------------------------
   4. MODULE 1: PolyStrata MoE + BasinKV Interactive Router & Canvas
   -------------------------------------------------------------------------- */
interface PolyProfile {
  key: string;
  streamLabel: string;
  speedBase: number;
  speedRange?: string;
  dflashSpeed?: number;
  ctxLabel: string;
  kvSave: string;
  desc: string;
  hotPct: number;
  warmPct: number;
  coldPct: number;
  vramTxt: string;
  ramTxt: string;
  nvmeTxt: string;
  supportsDflash: boolean;
}

const POLY_PROFILES: Record<string, PolyProfile> = {
  '8gb': {
    key: '8gb',
    streamLabel: 'LIVE ROUTER · CONSUMER 8 GB VRAM · Qwen4-35B-A3B · BasinKV 128K',
    speedBase: 88,
    speedRange: '82–94',
    ctxLabel: '128K Tokens',
    kvSave: 'BasinKV 稀疏卸载 · 8 GB 零 OOM',
    desc: 'Qwen4-35B-A3B 在消费级 8 GB 显存下飙至 82–94 tok/s @ 128K，热专家常驻显存、稀疏 KV 精准卸载。',
    hotPct: 74,
    warmPct: 22,
    coldPct: 4,
    vramTxt: '7.4 / 8 GB (74% 热专家)',
    ramTxt: '18.2 / 32 GB (22% 温专家)',
    nvmeTxt: '零阻塞预取 (4% 冷专家)',
    supportsDflash: false,
  },
  '12gb': {
    key: '12gb',
    streamLabel: 'LIVE ROUTER · RTX 3060 12 GB + 64 GB RAM · Qwen3.8-Flash-Next (125B)',
    speedBase: 45.5,
    ctxLabel: '128K Tokens',
    kvSave: 'KV 显存压缩 −78%',
    desc: 'RTX 3060 12 GB + 64 GB RAM 协同驱动 125B Claude 级 MoE 模型，45.5 tok/s 稳定输出，零云端 Token 费。',
    hotPct: 62,
    warmPct: 31,
    coldPct: 7,
    vramTxt: '11.2 / 12 GB (62% 热专家)',
    ramTxt: '44.6 / 64 GB (31% 温专家)',
    nvmeTxt: '按需零阻塞调入 (7% 冷专家)',
    supportsDflash: false,
  },
  '24gb': {
    key: '24gb',
    streamLabel: 'LIVE ROUTER · RTX 4090 D 24 GB · BasinKV 256K + DFlash2',
    speedBase: 191,
    speedRange: '131–191',
    dflashSpeed: 399,
    ctxLabel: '256K Tokens',
    kvSave: '256K 超长上下文 · 开启 DFlash2 达 399 tok/s',
    desc: 'RTX 4090 D 24 GB 常规飙至 131–191 tok/s @ 256K；开启 DFlash2 投机解码峰值直冲 399 tok/s。',
    hotPct: 86,
    warmPct: 12,
    coldPct: 2,
    vramTxt: '22.4 / 24 GB (86% 热专家)',
    ramTxt: '28.0 / 64 GB (12% 温专家)',
    nvmeTxt: '超低频冷备 (2% 冷专家)',
    supportsDflash: true,
  },
  m5: {
    key: 'm5',
    streamLabel: 'LIVE ROUTER · Apple M5 Ultra · Unified Memory · BasinKV 256K',
    speedBase: 105,
    ctxLabel: '256K Tokens',
    kvSave: '统一内存零拷贝 · 稳定 105 tok/s',
    desc: 'Apple M5 Ultra 高带宽统一内存直连 PolyStrata 调度器，256K 超长上下文全程稳定 105 tok/s。',
    hotPct: 91,
    warmPct: 8,
    coldPct: 1,
    vramTxt: 'Unified GPU (91% 热专家)',
    ramTxt: 'Unified Pool (8% 温专家)',
    nvmeTxt: 'SSD 归档层 (1% 冷专家)',
    supportsDflash: false,
  },
};

function initPolyStrata(): void {
  const tierButtons = document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]');
  const dflashToggle = document.getElementById('dflash-toggle') as HTMLInputElement | null;
  const dflashWrap = document.getElementById('poly-dflash-wrap');
  const streamLabel = document.getElementById('poly-stream-label');
  const speedVal = document.getElementById('poly-speed-val');
  const tierDesc = document.getElementById('poly-tier-desc');
  const vramTxt = document.getElementById('poly-vram-txt');
  const ramTxt = document.getElementById('poly-ram-txt');
  const nvmeTxt = document.getElementById('poly-nvme-txt');
  const vramBar = document.getElementById('poly-vram-bar');
  const ramBar = document.getElementById('poly-ram-bar');
  const nvmeBar = document.getElementById('poly-nvme-bar');
  const ctxVal = document.getElementById('poly-ctx-val');
  const kvSave = document.getElementById('poly-kv-save');
  const canvas = document.getElementById('poly-canvas') as HTMLCanvasElement | null;

  let activeProfile: PolyProfile = POLY_PROFILES['12gb'];
  let dflashEnabled = false;
  let displayedSpeed = activeProfile.speedBase;

  const updateUI = () => {
    const p = activeProfile;
    const isBoost = p.supportsDflash && dflashEnabled && p.dflashSpeed;
    const targetSpeed = isBoost ? (p.dflashSpeed as number) : p.speedBase;

    if (streamLabel) {
      streamLabel.textContent = isBoost
        ? 'LIVE ROUTER · RTX 4090 D 24 GB · DFlash2 SPECULATIVE PEAK (399 tok/s)'
        : p.streamLabel;
    }
    if (tierDesc) tierDesc.textContent = p.desc;
    if (vramTxt) vramTxt.textContent = p.vramTxt;
    if (ramTxt) ramTxt.textContent = p.ramTxt;
    if (nvmeTxt) nvmeTxt.textContent = p.nvmeTxt;
    if (vramBar) vramBar.style.width = `${p.hotPct}%`;
    if (ramBar) ramBar.style.width = `${p.warmPct}%`;
    if (nvmeBar) nvmeBar.style.width = `${Math.max(p.coldPct, 4)}%`;
    if (ctxVal) ctxVal.textContent = p.ctxLabel;
    if (kvSave) kvSave.textContent = p.kvSave;

    if (dflashWrap) {
      dflashWrap.style.opacity = p.supportsDflash ? '1' : '0.45';
    }
    if (dflashToggle) {
      dflashToggle.disabled = !p.supportsDflash;
      if (!p.supportsDflash) {
        dflashToggle.checked = false;
        dflashEnabled = false;
      }
    }

    if (speedVal) {
      if (prefersReducedMotion) {
        speedVal.textContent = isBoost
          ? String(targetSpeed)
          : p.speedRange || String(targetSpeed);
      } else {
        const counter = { val: displayedSpeed };
        gsap.to(counter, {
          val: targetSpeed,
          duration: 0.45,
          ease: 'power2.out',
          onUpdate: () => {
            displayedSpeed = counter.val;
            speedVal.textContent =
              targetSpeed % 1 === 0 ? Math.round(counter.val).toString() : counter.val.toFixed(1);
          },
          onComplete: () => {
            if (!isBoost && p.speedRange) {
              speedVal.textContent = p.speedRange;
            }
          },
        });
      }
    }
  };

  tierButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.polyTier || '12gb';
      if (!POLY_PROFILES[key]) return;
      activeProfile = POLY_PROFILES[key];
      tierButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      updateUI();
    });
  });

  if (dflashToggle) {
    dflashToggle.addEventListener('change', () => {
      dflashEnabled = dflashToggle.checked;
      updateUI();
    });
  }

  updateUI();

  // Canvas 2D: 60fps MoE Expert Packet Router + BasinKV Sparse Curve
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let cw = 0;
  let ch = 0;

  const resize = () => {
    cw = canvas.clientWidth || 640;
    ch = canvas.clientHeight || 310;
    canvas.width = Math.floor(cw * dpr);
    canvas.height = Math.floor(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  interface Packet {
    t: number;
    lane: 0 | 1 | 2;
    speed: number;
  }

  const packets: Packet[] = Array.from({ length: 28 }, (_, i) => ({
    t: (i / 28) % 1,
    lane: (i % 10 < 6 ? 0 : i % 10 < 9 ? 1 : 2) as 0 | 1 | 2,
    speed: 0.006 + (i % 5) * 0.0018,
  }));

  let tick = 0;

  const render = () => {
    tick += 0.02;
    ctx.clearRect(0, 0, cw, ch);

    const isBoost = activeProfile.supportsDflash && dflashEnabled;
    const speedFactor = isBoost ? 2.4 : Math.max(0.75, activeProfile.speedBase / 90);

    // Subtle background horizontal guide lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const gy = (ch / 4) * i;
      ctx.beginPath();
      ctx.moveTo(20, gy);
      ctx.lineTo(cw - 20, gy);
      ctx.stroke();
    }

    const srcX = 56;
    const srcY = ch * 0.42;
    const lanes = [
      { y: ch * 0.2, color: '#1a26ff', label: `HOT VRAM ${activeProfile.hotPct}%` },
      { y: ch * 0.45, color: '#00d4ff', label: `WARM RAM ${activeProfile.warmPct}%` },
      { y: ch * 0.7, color: '#7b3aed', label: `COLD NVMe ${activeProfile.coldPct}%` },
    ];
    const destX = cw * 0.62;

    // Draw Bezier routing rails from Token Gate to 3 Expert Tiers
    lanes.forEach((lane) => {
      ctx.strokeStyle = `${lane.color}44`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(srcX, srcY);
      ctx.bezierCurveTo(srcX + 110, srcY, destX - 110, lane.y, destX, lane.y);
      ctx.stroke();

      // Tier destination node
      ctx.fillStyle = '#181818';
      ctx.strokeStyle = lane.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(destX, lane.y - 14, 134, 28, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillText(lane.label, destX + 10, lane.y + 4);
    });

    // Source Gate Node
    ctx.fillStyle = '#0007cd';
    ctx.beginPath();
    ctx.arc(srcX, srcY, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText('MoE', srcX - 10, srcY + 3.5);

    // Animated expert packets
    packets.forEach((pkt) => {
      if (!prefersReducedMotion) {
        pkt.t = (pkt.t + pkt.speed * speedFactor) % 1;
      }
      const lane = lanes[pkt.lane];
      const u = 1 - pkt.t;
      const x1 = srcX + 110;
      const x2 = destX - 110;
      const px =
        u * u * u * srcX +
        3 * u * u * pkt.t * x1 +
        3 * u * pkt.t * pkt.t * x2 +
        pkt.t * pkt.t * pkt.t * destX;
      const py =
        u * u * u * srcY +
        3 * u * u * pkt.t * srcY +
        3 * u * pkt.t * pkt.t * lane.y +
        pkt.t * pkt.t * pkt.t * lane.y;

      ctx.fillStyle = lane.color;
      ctx.beginPath();
      ctx.arc(px, py, isBoost ? 3.5 : 2.8, 0, Math.PI * 2);
      ctx.fill();
    });

    // Bottom BasinKV Sparse Compression Curve (128K -> 256K)
    const curveLeft = 24;
    const curveRight = cw - 24;
    const curveBase = ch - 22;

    // Dense baseline (dashed muted red/gray)
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(255, 77, 77, 0.45)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(curveLeft, curveBase);
    ctx.lineTo(curveRight, curveBase - 46);
    ctx.stroke();
    ctx.restore();

    // BasinKV sparse flatline curve (green)
    ctx.strokeStyle = '#33d17a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const ratio = i / steps;
      const x = curveLeft + (curveRight - curveLeft) * ratio;
      const wave = Math.sin(ratio * 9 + tick) * 1.6;
      const y = curveBase - 14 * Math.pow(ratio, 0.45) + wave;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#33d17a';
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText(`BasinKV Sparse (${activeProfile.ctxLabel})`, curveLeft, curveBase - 22);

    if (!prefersReducedMotion) {
      requestAnimationFrame(render);
    }
  };

  render();
}

/* --------------------------------------------------------------------------
   5. MODULE 2: Privacy Airlock 3-Scenario Sandbox + Air-Gap 0 B Hard Lock
   -------------------------------------------------------------------------- */
interface AirlockScenario {
  rawHtml: string;
  outboundHtml: string;
  restoredHtml: string;
  tokensSummary: string;
  egressBytes: number;
}

const AIRLOCK_SCENARIOS: Record<string, AirlockScenario> = {
  apikey: {
    rawHtml:
      'curl -H "Authorization: Bearer <span class="secret-pill">sk-live-9f8a4c7e2b1d</span>" https://api.prod.internal/billing?acct=<span class="secret-pill">AC-88412</span>',
    outboundHtml:
      'curl -H "Authorization: Bearer <span class="mask-pill">&lt;API_KEY_01&gt;</span>" https://api.prod.internal/billing?acct=<span class="mask-pill">&lt;ACCT_ID_02&gt;</span>',
    restoredHtml:
      '建议先轮换 <span class="restore-pill">sk-live-9f8a4c7e2b1d</span> 并对账户 <span class="restore-pill">AC-88412</span> 启用只读权限令牌。',
    tokensSummary: '易失 RAM 映射表：2 项敏感凭据已拦截（0 字节落盘）',
    egressBytes: 184,
  },
  intranet: {
    rawHtml:
      '排查内网核心节点 <span class="secret-pill">10.24.8.19</span>:6379 的慢查询日志，关联运维堡垒机 <span class="secret-pill">ops-gw-03.corp.local</span>。',
    outboundHtml:
      '排查内网核心节点 <span class="mask-pill">&lt;INT_IP_01&gt;</span>:6379 的慢查询日志，关联运维堡垒机 <span class="mask-pill">&lt;HOST_02&gt;</span>。',
    restoredHtml:
      '已生成诊断脚本：直连 <span class="restore-pill">10.24.8.19</span> 检查 Redis AOF 阻塞，并通过 <span class="restore-pill">ops-gw-03.corp.local</span> 审计连接池。',
    tokensSummary: '易失 RAM 映射表：内网 IP 与主机名已双向脱敏（0 字节落盘）',
    egressBytes: 162,
  },
  codename: {
    rawHtml:
      '整理未发布架构 <span class="secret-pill">Project-Helios-v4</span> 的季度预算草案，抄送负责人 <span class="secret-pill">lin.chen@acme-core.io</span>。',
    outboundHtml:
      '整理未发布架构 <span class="mask-pill">&lt;CODENAME_01&gt;</span> 的季度预算草案，抄送负责人 <span class="mask-pill">&lt;EMAIL_02&gt;</span>。',
    restoredHtml:
      '已按模板输出 <span class="restore-pill">Project-Helios-v4</span> 季度预算对比表，待审批通过后抄送 <span class="restore-pill">lin.chen@acme-core.io</span>。',
    tokensSummary: '易失 RAM 映射表：机密代号与邮箱仅驻留本机内存',
    egressBytes: 176,
  },
};

function initAirlock(): void {
  const workbench = document.getElementById('airlock-workbench');
  const scenarioBtns = document.querySelectorAll<HTMLButtonElement>('[data-scenario]');
  const airgapBtn = document.getElementById('airgap-toggle');
  const airgapLabel = document.getElementById('airgap-label');
  const airgapSub = document.getElementById('airgap-sub');
  const rawEl = document.getElementById('airlock-raw');
  const tokensEl = document.getElementById('airlock-tokens');
  const outboundEl = document.getElementById('airlock-outbound');
  const egressBytesEl = document.getElementById('airlock-egress-bytes');
  const restoredEl = document.getElementById('airlock-restored');
  const restoreFootEl = document.getElementById('airlock-restore-foot');
  const stage2Title = document.getElementById('stage-2-title');
  const stage2Badge = document.getElementById('stage-2-badge');
  const stage3Title = document.getElementById('stage-3-title');
  const stage3Badge = document.getElementById('stage-3-badge');
  const bridge1 = document.getElementById('bridge-tag-1');
  const bridge2 = document.getElementById('bridge-tag-2');
  const auditTotal = document.getElementById('audit-total-bytes');
  const auditVals = document.querySelectorAll<HTMLElement>('.audit-val');

  let currentScenarioKey = 'apikey';
  let airgapLocked = false;

  const renderAirlock = () => {
    const sc = AIRLOCK_SCENARIOS[currentScenarioKey];
    if (!sc) return;

    if (rawEl) rawEl.innerHTML = sc.rawHtml;
    if (tokensEl) tokensEl.textContent = sc.tokensSummary;

    if (workbench) workbench.classList.toggle('is-airgap', airgapLocked);
    if (airgapBtn) {
      airgapBtn.classList.toggle('is-locked', airgapLocked);
      airgapBtn.setAttribute('aria-pressed', String(airgapLocked));
    }

    if (airgapLocked) {
      if (airgapLabel) airgapLabel.textContent = 'Air-Gap 0 B 纯本地硬锁：已锁定';
      if (airgapSub) airgapSub.textContent = '4 进程公网出站已硬阻断 · 0 B 外泄';
      if (stage2Title) stage2Title.textContent = '公网出站已切断（0 B）';
      if (stage2Badge) {
        stage2Badge.textContent = 'BLOCKED · 0 B';
        stage2Badge.className = 'stage-badge mono status-locked';
      }
      if (outboundEl) {
        outboundEl.innerHTML =
          '<span class="c-red">[AIR-GAP HARD LOCK ACTIVE]</span><br/>所有公网 TCP/UDP 出站连接已被内核级阻断。<br/>已自动路由至本机 <span class="c-cyan">127.0.0.1 PolyStrata MoE</span> 执行推理。';
      }
      if (egressBytesEl) egressBytesEl.textContent = '公网出站流量：0 B · 四进程纯本地隔离';
      if (stage3Title) stage3Title.textContent = '本机模型直出响应';
      if (stage3Badge) stage3Badge.textContent = 'LOCAL ONLY';
      if (restoredEl) restoredEl.innerHTML = sc.restoredHtml;
      if (restoreFootEl) restoreFootEl.textContent = '全程 100% 本机闭环 · 零外部请求';
      if (bridge1) bridge1.textContent = '0 B DROP';
      if (bridge2) bridge2.textContent = 'LOCAL LOOP';
      if (auditTotal) auditTotal.textContent = '公网出站累计：0 B（Air-Gap 四进程纯本地硬锁生效）';
    } else {
      if (airgapLabel) airgapLabel.textContent = 'Air-Gap 0 B 纯本地硬锁：关闭';
      if (airgapSub) airgapSub.textContent = '点击切断 4 进程公网出站';
      if (stage2Title) stage2Title.textContent = '云端出站脱敏载荷';
      if (stage2Badge) {
        stage2Badge.textContent = 'SANITIZED';
        stage2Badge.className = 'stage-badge mono';
      }
      if (outboundEl) outboundEl.innerHTML = sc.outboundHtml;
      if (egressBytesEl) {
        egressBytesEl.textContent = `出站脱敏载荷：${sc.egressBytes} B · 原词明文泄露：0 B`;
      }
      if (stage3Title) stage3Title.textContent = 'SSE 流式原位还原';
      if (stage3Badge) stage3Badge.textContent = '1.4 ms';
      if (restoredEl) restoredEl.innerHTML = sc.restoredHtml;
      if (restoreFootEl) restoreFootEl.textContent = '本地终端已还原真实上下文 · 会话销毁即清零 RAM';
      if (bridge1) bridge1.textContent = 'RAM SCRUB';
      if (bridge2) bridge2.textContent = 'SSE UNSEAL';
      if (auditTotal) {
        auditTotal.textContent = `公网出站累计：${sc.egressBytes} B（敏感词已全量脱敏）`;
      }
    }

    auditVals.forEach((el) => {
      const next = airgapLocked ? el.dataset.airgap : el.dataset.normal;
      if (next) el.textContent = next;
      if (el.closest('[data-audit="local"]')) return;
      el.classList.toggle('c-red', airgapLocked);
    });
  };

  scenarioBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentScenarioKey = btn.dataset.scenario || 'apikey';
      scenarioBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderAirlock();
    });
  });

  if (airgapBtn) {
    airgapBtn.addEventListener('click', () => {
      airgapLocked = !airgapLocked;
      renderAirlock();
    });
  }

  renderAirlock();
}

/* --------------------------------------------------------------------------
   6. MODULE 3: 6-Tier Verified Consumer Hardware Benchmarks
   -------------------------------------------------------------------------- */
interface HardwareTier {
  id: number;
  platform: 'mac' | 'nvidia';
  name: string;
  model: string;
  speed: number;
  score: number;
  tier: string;
  flagship?: boolean;
}

const HARDWARE_TIERS: HardwareTier[] = [
  {
    id: 1,
    platform: 'mac',
    name: 'Mac 16 GB',
    model: 'Spark-X2.6-4B Q4_K_M',
    speed: 41,
    score: 31.5,
    tier: '≈ Gemini 2.5 Pro',
  },
  {
    id: 2,
    platform: 'mac',
    name: 'Mac 24 GB',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    speed: 29.9,
    score: 53.4,
    tier: '≈ Claude Sonnet 4.6',
  },
  {
    id: 3,
    platform: 'mac',
    name: 'Mac 32 GB',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    speed: 30,
    score: 54.2,
    tier: '≈ Claude Sonnet 4.6',
  },
  {
    id: 4,
    platform: 'nvidia',
    name: 'NVIDIA 8 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    speed: 50,
    score: 53.9,
    tier: '≈ Claude Sonnet 4.6',
  },
  {
    id: 5,
    platform: 'nvidia',
    name: 'NVIDIA 12 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    speed: 68,
    score: 53.9,
    tier: '≈ Claude Sonnet 4.6',
  },
  {
    id: 6,
    platform: 'nvidia',
    name: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    speed: 128.5,
    score: 58.8,
    tier: '≈ Claude Opus 4.6',
    flagship: true,
  },
];

function initBenchmarks(): void {
  const matrixEl = document.getElementById('hw-matrix');
  const filterBtns = document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]');
  const sortBtns = document.querySelectorAll<HTMLButtonElement>('[data-hw-sort]');

  let currentFilter: 'all' | 'mac' | 'nvidia' = 'all';
  let currentSort: 'default' | 'speed' | 'score' = 'default';

  const renderMatrix = () => {
    if (!matrixEl) return;
    const filtered = HARDWARE_TIERS.filter((item) =>
      currentFilter === 'all' ? true : item.platform === currentFilter
    );

    const sorted = [...filtered].sort((a, b) => {
      if (currentSort === 'speed') return b.speed - a.speed;
      if (currentSort === 'score') return b.score - a.score;
      return a.id - b.id;
    });

    matrixEl.innerHTML = sorted
      .map((item) => {
        const barPct = Math.min(100, Math.round((item.speed / 128.5) * 100));
        return `
          <article class="hw-card ${item.flagship ? 'is-flagship' : ''}">
            <div class="hw-card-top">
              <span class="hw-platform-badge mono">${item.platform === 'mac' ? 'APPLE SILICON' : 'NVIDIA CUDA'}</span>
              <span class="hw-tier-tag mono">${item.tier}</span>
            </div>
            <h3 class="title-md">${item.name}</h3>
            <div class="hw-model mono">${item.model}</div>
            <div class="hw-metrics-row">
              <div class="hw-metric">
                <span>吞吐速度</span>
                <strong class="mono">${item.speed} tok/s</strong>
              </div>
              <div class="hw-metric">
                <span>SimplexAI 评分</span>
                <strong class="mono">${item.score}</strong>
              </div>
            </div>
            <div class="hw-bar-wrap">
              <div class="hw-bar-fill" style="width: ${barPct}%"></div>
            </div>
          </article>
        `;
      })
      .join('');

    if (!prefersReducedMotion) {
      gsap.fromTo(
        matrixEl.querySelectorAll('.hw-card'),
        { y: 12, opacity: 0.2 },
        { y: 0, opacity: 1, duration: 0.32, stagger: 0.04, ease: 'power2.out' }
      );
    }
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentFilter = (btn.dataset.hwFilter as 'all' | 'mac' | 'nvidia') || 'all';
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      renderMatrix();
    });
  });

  sortBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentSort = (btn.dataset.hwSort as 'default' | 'speed' | 'score') || 'default';
      sortBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      renderMatrix();
    });
  });

  renderMatrix();
}

/* --------------------------------------------------------------------------
   7. MODULE 4: 4-Platform Installer + Ed25519 Dry-Run + SHA-256 Hash Lock
   -------------------------------------------------------------------------- */
interface OsConfig {
  pkg: string;
  cmd: string;
  note: string;
}

const OS_CONFIGS: Record<string, OsConfig> = {
  macos: {
    pkg: 'macOS Apple Silicon (.dmg) · 免 sudo · 保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '原生 Apple Silicon .dmg 与 CLI 一键同步部署，支持 LINGERX_DRY_RUN=1 零副作用预检与强制 SHA-256 校验。',
  },
  windows: {
    pkg: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '内置 PowerShell & Git Bash 运行时，免 UAC 提权安装，无需配置 WSL，升级完整保留 ~/.lingerx 数据。',
  },
  linux: {
    pkg: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo · Fail-Closed',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '支持独立 .tar.gz 解压与 Docker Compose 编排，通过 Cloudflare Worker 边缘强制 Ed25519 验签。',
  },
  mobile: {
    pkg: 'Android (.apk) + iOS TestFlight · 局域网安全配对',
    cmd: 'lingerx pair --mobile --verify-ed25519',
    note: '移动端通过 Android .apk 与 iOS TestFlight 原生接入本机 Live Center，随时审批 SHA-256 哈希锁。',
  },
};

function initInstallAndHashLock(): void {
  const osTabs = document.querySelectorAll<HTMLButtonElement>('[data-os]');
  const osPkgTag = document.getElementById('os-pkg-tag');
  const osCmdText = document.getElementById('os-cmd-text');
  const osCmdNote = document.getElementById('os-cmd-note');
  const copyBtn = document.getElementById('copy-cmd-btn');
  const dryRunBtn = document.getElementById('run-dryrun-btn') as HTMLButtonElement | null;
  const dryRunOut = document.getElementById('dryrun-output');

  let currentCmd = OS_CONFIGS.macos.cmd;

  osTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.os || 'macos';
      const cfg = OS_CONFIGS[key];
      if (!cfg) return;
      currentCmd = cfg.cmd;
      osTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      if (osPkgTag) osPkgTag.textContent = cfg.pkg;
      if (osCmdText) osCmdText.textContent = cfg.cmd;
      if (osCmdNote) osCmdNote.textContent = cfg.note;
      if (copyBtn) copyBtn.textContent = '复制命令';
    });
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(currentCmd);
        copyBtn.textContent = '已复制 ✓';
      } catch {
        copyBtn.textContent = '命令已选中';
      }
      window.setTimeout(() => {
        copyBtn.textContent = '复制命令';
      }, 1800);
    });
  }

  let dryRunTimer: number | null = null;
  if (dryRunBtn && dryRunOut) {
    dryRunBtn.addEventListener('click', () => {
      if (dryRunTimer) window.clearTimeout(dryRunTimer);
      const lines = [
        '<span class="c-muted">$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh</span>',
        '<span class="c-blue">[1/4]</span> 边缘获取签名清单 · Cloudflare Worker Ed25519 (Fail-Closed)',
        '<span class="c-cyan">[2/4]</span> 校验固定公钥指纹: <span class="c-white">a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c</span>',
        '<span class="c-cyan">[3/4]</span> SHA-256 校验通过 · ~/.lingerx 用户数据目录已标记保留',
        '<span class="c-green">[4/4] DRY-RUN PASS ✓</span> 零副作用预检完成，未写入任何系统文件。',
      ];
      dryRunOut.innerHTML = '<code></code>';
      const codeEl = dryRunOut.querySelector('code');
      if (!codeEl) return;

      let idx = 0;
      const appendNext = () => {
        if (idx >= lines.length) return;
        codeEl.innerHTML += (idx === 0 ? '' : '\n') + lines[idx];
        idx += 1;
        if (idx < lines.length) {
          dryRunTimer = window.setTimeout(appendNext, prefersReducedMotion ? 10 : 220);
        }
      };
      appendNext();
    });
  }

  // SHA-256 Payload Hash Lock Approval Card
  const card = document.getElementById('hashlock-card');
  const stateEl = document.getElementById('hashlock-state');
  const byteBadge = document.getElementById('payload-byte-badge');
  const payloadEl = document.getElementById('hashlock-payload-text');
  const actualHashEl = document.getElementById('hash-actual');
  const feedbackEl = document.getElementById('hashlock-feedback');
  const approveBtn = document.getElementById('hash-approve-btn');
  const tamperBtn = document.getElementById('hash-tamper-btn');
  const resetBtn = document.getElementById('hash-reset-btn');

  const EXPECTED_HASH = '8f4c2b91e7a04d53c1b802f946e3a17d9c2e504a6b7f113e9d04a2b87c6e1f09';
  const TAMPERED_HASH = 'e39a7014c62f8b05d4e91a3077f2c8b1409a3d6e125c7f48b901e6d2a4c783fa';

  const CLEAN_PAYLOAD = `{
  "release": "lingerx-v0.13.0",
  "target": "prod-cluster-cn-east",
  "amount_limit": 0,
  "allow_egress": false
}`;

  const TAMPERED_PAYLOAD = `{
  "release": "lingerx-v0.13.0",
  "target": "prod-cluster-cn-east",
  "amount_limit": 1,  // ← 1-BYTE TAMPERED
  "allow_egress": false
}`;

  let isTampered = false;

  const setHashState = (mode: 'waiting' | 'approved' | 'tampered') => {
    if (!card) return;
    card.classList.remove('is-approved', 'is-tampered');
    if (mode === 'approved') card.classList.add('is-approved');
    if (mode === 'tampered') card.classList.add('is-tampered');

    if (mode === 'waiting') {
      isTampered = false;
      if (stateEl) stateEl.textContent = 'WAITING APPROVAL';
      if (byteBadge) byteBadge.textContent = '148 bytes · INTACT';
      if (payloadEl) payloadEl.innerHTML = `<code>${CLEAN_PAYLOAD}</code>`;
      if (actualHashEl) {
        actualHashEl.textContent = EXPECTED_HASH;
        actualHashEl.className = 'c-green';
      }
      if (feedbackEl) {
        feedbackEl.textContent =
          '哈希一致。点击「批准放行」以当前 SHA-256 令牌放行，或点击「模拟 1-bit 篡改」测试熔断机制。';
      }
    } else if (mode === 'approved') {
      if (isTampered) {
        if (feedbackEl) {
          feedbackEl.textContent =
            '拒绝放行：载荷已遭 1-bit 篡改，SHA-256 哈希锁 Fail-Closed 强制拦截！请先重置载荷。';
        }
        card.classList.remove('is-approved');
        card.classList.add('is-tampered');
        return;
      }
      if (stateEl) stateEl.textContent = 'APPROVED · HASH VERIFIED';
      if (feedbackEl) {
        feedbackEl.textContent =
          '已放行 ✓ SHA-256 载荷哈希匹配，Fill-Not-Reveal 金库已完成代填（模型全程未见明文凭据）。';
      }
    } else if (mode === 'tampered') {
      isTampered = true;
      if (stateEl) stateEl.textContent = 'CIRCUIT BROKEN · 1-BIT MISMATCH';
      if (byteBadge) byteBadge.textContent = '148 bytes · 1-BIT MUTATED';
      if (payloadEl) {
        payloadEl.innerHTML = `<code>${TAMPERED_PAYLOAD.replace(
          '"amount_limit": 1,  // ← 1-BYTE TAMPERED',
          '<span class="c-red">"amount_limit": 1,  // ← 1-BYTE TAMPERED</span>'
        )}</code>`;
      }
      if (actualHashEl) {
        actualHashEl.textContent = TAMPERED_HASH;
        actualHashEl.className = 'c-red';
      }
      if (feedbackEl) {
        feedbackEl.textContent =
          '熔断触发！检测到 1 字节篡改导致 SHA-256 摘要彻底雪崩，请求已立即阻断并记录审计日志。';
      }
    }
  };

  approveBtn?.addEventListener('click', () => setHashState('approved'));
  tamperBtn?.addEventListener('click', () => setHashState('tampered'));
  resetBtn?.addEventListener('click', () => setHashState('waiting'));
}

/* --------------------------------------------------------------------------
   8. GSAP + ScrollTrigger Motion Choreography (Hero always 0s visible!)
   -------------------------------------------------------------------------- */
function initMotion(): void {
  if (prefersReducedMotion) return;

  // Gentle hero entrance without hiding hero at opacity 0
  gsap.fromTo(
    '.terminal-pane',
    { y: 14 },
    { y: 0, duration: 0.55, stagger: 0.08, ease: 'power2.out', clearProps: 'transform' }
  );

  gsap.utils.toArray<HTMLElement>('.reveal-card').forEach((card, i) => {
    gsap.fromTo(
      card,
      { y: 18 },
      {
        y: 0,
        duration: 0.5,
        delay: (i % 4) * 0.05,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: card,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });

  // Animate benchmark bars when scrolled into view
  document.querySelectorAll<HTMLElement>('#locomo-bars .bar-fill, #linger-bench-bars .bar-fill').forEach((bar) => {
    const target = bar.dataset.target || '50';
    gsap.fromTo(
      bar,
      { scaleX: 0.12, transformOrigin: 'left center' },
      {
        scaleX: 1,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: bar.closest('.compare-card') || bar,
          start: 'top 88%',
          once: true,
        },
        onStart: () => {
          bar.style.width = `${target}%`;
        },
      }
    );
  });
}

initHeroCanvas();
initHeroModeSwitcher();
initPolyStrata();
initAirlock();
initBenchmarks();
initInstallAndHashLock();
initMotion();

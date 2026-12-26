import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. HERO SKY ATMOSPHERIC GRID CANVAS (Hero only, crisp Expo aesthetic)      */
/* -------------------------------------------------------------------------- */
function initHeroSkyCanvas() {
  const canvas = document.getElementById('hero-sky-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  interface SkyNode {
    x: number;
    y: number;
    vx: number;
    vy: number;
    r: number;
  }

  const nodes: SkyNode[] = [];

  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

    nodes.length = 0;
    const count = w < 640 ? 14 : 26;
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: ((i * 173.3) % w),
        y: ((i * 97.7) % (h * 0.85)),
        vx: ((i % 2 === 0 ? 1 : -1) * (0.12 + (i % 4) * 0.05)),
        vy: ((i % 3 === 0 ? 1 : -1) * (0.08 + (i % 3) * 0.04)),
        r: 1.6 + (i % 3) * 0.7,
      });
    }
  }

  function draw() {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    // Subtle developer hairline coordinate grid in sky wash
    const step = 48;
    ctx.strokeStyle = 'rgba(23, 23, 23, 0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = step; x < w; x += step) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = step; y < h; y += step) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    // Subtle node connections
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      if (!REDUCED_MOTION) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h * 0.85) a.vy *= -1;
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 150) {
          const alpha = (1 - dist / 150) * 0.14;
          ctx.strokeStyle = `rgba(13, 116, 206, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = 'rgba(23, 23, 23, 0.24)';
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!REDUCED_MOTION) {
      requestAnimationFrame(draw);
    }
  }

  resize();
  draw();
  window.addEventListener('resize', resize);
}

/* -------------------------------------------------------------------------- */
/* 2. HERO MACBOOK TELEMETRY CANVAS + DEVICE TABS                             */
/* -------------------------------------------------------------------------- */
function initHeroDeviceMockup() {
  const tabs = document.querySelectorAll<HTMLButtonElement>('.mac-tab');
  const panels = document.querySelectorAll<HTMLElement>('.mac-view-panel');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.deviceView;
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      panels.forEach((p) => {
        p.classList.toggle('is-active', p.dataset.panel === target);
      });
    });
  });

  const canvas = document.getElementById('hero-telemetry-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const tpsEl = document.getElementById('hero-live-tps');
  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let tick = 0;

  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    w = Math.max(200, rect.width);
    h = Math.max(140, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function render() {
    if (!ctx) return;
    tick += REDUCED_MOTION ? 0 : 0.035;
    ctx.clearRect(0, 0, w, h);

    // Subtle dark grid
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let y = 32; y < h; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
      ctx.stroke();
    }

    // 3 Expert Strata waveform traces (VRAM Hot, RAM Warm, BasinKV Sparse)
    const lanes = [
      { label: 'VRAM HOT', color: '#ffffff', base: h * 0.28, amp: 14, freq: 0.025, speed: 1.4 },
      { label: 'RAM WARM', color: '#47c2ff', base: h * 0.55, amp: 11, freq: 0.02, speed: 1.0 },
      { label: 'BASINKV', color: '#4ade80', base: h * 0.8, amp: 8, freq: 0.03, speed: 0.8 },
    ];

    lanes.forEach((lane) => {
      ctx.strokeStyle = lane.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const y =
          lane.base +
          Math.sin(x * lane.freq + tick * lane.speed) * lane.amp +
          Math.cos(x * lane.freq * 0.45 - tick) * (lane.amp * 0.35);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.fillStyle = lane.color;
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText(lane.label, 12, lane.base - 12);
    });

    if (tpsEl && !REDUCED_MOTION && Math.floor(tick * 20) % 24 === 0) {
      const val = (45.2 + Math.sin(tick) * 0.6).toFixed(1);
      tpsEl.textContent = `${val} tok/s`;
    }

    if (!REDUCED_MOTION) {
      requestAnimationFrame(render);
    }
  }

  resize();
  render();
  window.addEventListener('resize', resize);
}

/* -------------------------------------------------------------------------- */
/* 3. POLYSTRATA MOE + BASINKV INTERACTIVE ROUTER                             */
/* -------------------------------------------------------------------------- */
interface PolyProfile {
  id: string;
  model: string;
  headline: string;
  desc: string;
  tpsText: string;
  tpsBase: number;
  dflashTps?: number;
  ctxText: string;
  splitText: string;
  vramLabel: string;
  vramPct: number;
  ramLabel: string;
  ramPct: number;
  kvLabel: string;
  kvPct: number;
  hotCount: number;
  warmCount: number;
  coldCount: number;
  canDFlash: boolean;
}

const POLY_PROFILES: Record<string, PolyProfile> = {
  '8gb': {
    id: '8gb',
    model: 'Qwen4-35B-A3B · BasinKV 128K',
    headline: '消费级 8 GB 显存飙至 82–94 tok/s @ 128K',
    desc: 'BasinKV 稀疏注意力仅保留关键上下文沉降槽，让 8 GB 显存即可稳定驾驭 128K 超长上下文代码库问答，彻底告别 OOM 崩溃。',
    tpsText: '82–94 tok/s',
    tpsBase: 88,
    ctxText: '128K 稀疏卸载',
    splitText: '42% / 44% / 14%',
    vramLabel: '7.3 / 8 GB',
    vramPct: 91,
    ramLabel: '19.6 / 32 GB',
    ramPct: 61,
    kvLabel: '节省 81% KV VRAM',
    kvPct: 81,
    hotCount: 6,
    warmCount: 5,
    coldCount: 3,
    canDFlash: false,
  },
  '12gb': {
    id: '12gb',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    headline: 'RTX 3060 12 GB + 64 GB RAM 跑 125B Claude 级模型',
    desc: '热专家常驻 12 GB GPU VRAM，温专家协同 64 GB 系统内存异步流式调入，冷专家零阻塞按需从 NVMe 预取，稳态吞吐达 45.5 tok/s。',
    tpsText: '45.5 tok/s',
    tpsBase: 45.5,
    ctxText: '128K 三级分层',
    splitText: '18% / 56% / 26%',
    vramLabel: '10.8 / 12 GB',
    vramPct: 90,
    ramLabel: '46.4 / 64 GB',
    ramPct: 72,
    kvLabel: '节省 78% KV VRAM',
    kvPct: 78,
    hotCount: 4,
    warmCount: 7,
    coldCount: 5,
    canDFlash: false,
  },
  '24gb': {
    id: '24gb',
    model: 'Qwen4-35B-A3B · 4090 D 256K',
    headline: 'RTX 4090 D 24 GB · 131–191 tok/s（DFlash2 峰值 399 tok/s）',
    desc: '24 GB 大显存配合 BasinKV 256K 超长上下文，常规解码即达 131–191 tok/s；勾选 DFlash2 投机解码后并行验证草稿 Token，峰值冲至 399 tok/s。',
    tpsText: '131–191 tok/s',
    tpsBase: 168,
    dflashTps: 399,
    ctxText: '256K 超长上下文',
    splitText: '76% / 20% / 4%',
    vramLabel: '21.6 / 24 GB',
    vramPct: 90,
    ramLabel: '18.2 / 64 GB',
    ramPct: 28,
    kvLabel: '节省 84% KV VRAM',
    kvPct: 84,
    hotCount: 9,
    warmCount: 4,
    coldCount: 2,
    canDFlash: true,
  },
  m5: {
    id: 'm5',
    model: 'Qwen4-35B-A3B · Apple Silicon Metal',
    headline: 'Apple M5 Ultra 统一内存稳态 105 tok/s @ 256K',
    desc: '利用统一内存零 PCIe 拷贝优势，热/温专家在统一地址空间内无缝共享，256K 长上下文全程维持 105 tok/s 静音输出。',
    tpsText: '105 tok/s',
    tpsBase: 105,
    ctxText: '256K 统一内存',
    splitText: '88% / 12% / 0%',
    vramLabel: 'Unified Pool',
    vramPct: 74,
    ramLabel: 'Zero-Copy UMA',
    ramPct: 74,
    kvLabel: '节省 82% KV 带宽',
    kvPct: 82,
    hotCount: 10,
    warmCount: 3,
    coldCount: 1,
    canDFlash: false,
  },
};

function initPolyStrata() {
  const buttons = document.querySelectorAll<HTMLButtonElement>('.tier-btn');
  const dflashWrap = document.getElementById('dflash-toggle-wrap');
  const dflashInput = document.getElementById('dflash-checkbox') as HTMLInputElement | null;
  const modelTitle = document.getElementById('poly-model-title');
  const tpsEl = document.getElementById('poly-tps');
  const ctxEl = document.getElementById('poly-ctx');
  const splitEl = document.getElementById('poly-split');
  const headlineEl = document.getElementById('poly-profile-headline');
  const descEl = document.getElementById('poly-profile-desc');
  const vramLbl = document.getElementById('poly-vram-label');
  const vramBar = document.getElementById('poly-vram-bar');
  const ramLbl = document.getElementById('poly-ram-label');
  const ramBar = document.getElementById('poly-ram-bar');
  const kvLbl = document.getElementById('poly-kv-label');
  const kvBar = document.getElementById('poly-kv-bar');

  let activeTier: PolyProfile = POLY_PROFILES['12gb'];
  let dflashOn = false;

  function applyTier(key: string) {
    activeTier = POLY_PROFILES[key] || POLY_PROFILES['12gb'];
    if (!activeTier.canDFlash && dflashInput) {
      dflashInput.checked = false;
      dflashOn = false;
    }
    if (dflashWrap && dflashInput) {
      dflashWrap.classList.toggle('is-disabled', !activeTier.canDFlash);
      dflashInput.disabled = !activeTier.canDFlash;
    }

    buttons.forEach((b) => {
      const isAct = b.dataset.tier === key;
      b.classList.toggle('is-active', isAct);
      b.setAttribute('aria-selected', String(isAct));
    });

    updateReadouts();
  }

  function updateReadouts() {
    if (modelTitle) {
      modelTitle.textContent =
        dflashOn && activeTier.canDFlash
          ? `${activeTier.model} + DFlash2 投机解码`
          : activeTier.model;
    }
    if (tpsEl) {
      tpsEl.textContent =
        dflashOn && activeTier.dflashTps ? `${activeTier.dflashTps} tok/s 峰值` : activeTier.tpsText;
    }
    if (ctxEl) ctxEl.textContent = activeTier.ctxText;
    if (splitEl) splitEl.textContent = activeTier.splitText;
    if (headlineEl) headlineEl.textContent = activeTier.headline;
    if (descEl) descEl.textContent = activeTier.desc;
    if (vramLbl) vramLbl.textContent = activeTier.vramLabel;
    if (vramBar) vramBar.style.width = `${activeTier.vramPct}%`;
    if (ramLbl) ramLbl.textContent = activeTier.ramLabel;
    if (ramBar) ramBar.style.width = `${activeTier.ramPct}%`;
    if (kvLbl) kvLbl.textContent = activeTier.kvLabel;
    if (kvBar) kvBar.style.width = `${activeTier.kvPct}%`;
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTier(btn.dataset.tier || '12gb');
    });
  });

  dflashInput?.addEventListener('change', () => {
    dflashOn = Boolean(dflashInput.checked && activeTier.canDFlash);
    updateReadouts();
  });

  // PolyStrata 60fps Canvas 2D: 3-tier MoE routing arcs + BasinKV sparsity curve
  const canvas = document.getElementById('polystrata-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let t = 0;

  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    w = Math.max(260, rect.width);
    h = Math.max(220, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawPoly() {
    if (!ctx) return;
    const speedMult = dflashOn ? 2.1 : 1.0;
    t += REDUCED_MOTION ? 0 : 0.028 * speedMult;
    ctx.clearRect(0, 0, w, h);

    const padX = 24;
    const tiers = [
      { y: h * 0.22, name: 'HOT · GPU VRAM', count: activeTier.hotCount, color: '#ffffff' },
      { y: h * 0.5, name: 'WARM · SYSTEM RAM', count: activeTier.warmCount, color: '#47c2ff' },
      { y: h * 0.78, name: 'COLD · NVME ZERO-STALL', count: activeTier.coldCount, color: '#8c9099' },
    ];

    // Left router gate node
    const gateX = padX + 26;
    const gateY = h * 0.5;

    // Right BasinKV sink node
    const sinkX = w - padX - 42;
    const sinkY = h * 0.5;

    tiers.forEach((tier, ti) => {
      // Tier track baseline
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(gateX + 34, tier.y);
      ctx.lineTo(sinkX - 34, tier.y);
      ctx.stroke();

      ctx.fillStyle = tier.color;
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText(tier.name, gateX + 42, tier.y - 16);

      // Draw expert blocks on this stratum
      const count = Math.max(1, tier.count);
      const span = Math.max(90, sinkX - gateX - 110);
      for (let i = 0; i < count; i++) {
        const ratio = count === 1 ? 0.5 : i / (count - 1);
        const ex = gateX + 55 + ratio * span;
        const pulse = Math.sin(t * 2.2 + i * 0.8 + ti * 1.4) * 0.5 + 0.5;
        const active = pulse > 0.52;

        // Curved route from router gate to expert
        if (active) {
          ctx.strokeStyle =
            ti === 0
              ? 'rgba(255,255,255,0.28)'
              : ti === 1
                ? 'rgba(71,194,255,0.24)'
                : 'rgba(176,180,186,0.16)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(gateX + 18, gateY);
          ctx.quadraticCurveTo(gateX + 45, tier.y, ex - 9, tier.y);
          ctx.stroke();
        }

        // Expert chip
        ctx.fillStyle = active ? tier.color : '#222328';
        ctx.strokeStyle = active ? tier.color : '#383a42';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(ex - 9, tier.y - 9, 18, 18, 4);
        ctx.fill();
        ctx.stroke();

        // Flowing token dot toward BasinKV
        const pProg = (t * (0.42 + ti * 0.08) + i * 0.23) % 1;
        const px = ex + 9 + pProg * (sinkX - 24 - (ex + 9));
        const py = tier.y + (sinkY - tier.y) * Math.pow(pProg, 2);
        if (px < sinkX - 20) {
          ctx.fillStyle = dflashOn && ti === 0 ? '#4ade80' : tier.color;
          ctx.beginPath();
          ctx.arc(px, py, dflashOn ? 2.6 : 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });

    // Router Gate plate
    ctx.fillStyle = '#1f2025';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(gateX - 18, gateY - 26, 36, 52, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText('MOE', gateX - 9, gateY - 2);
    ctx.fillText('GATE', gateX - 12, gateY + 12);

    // BasinKV Output Sink plate
    ctx.fillStyle = dflashOn ? 'rgba(22,163,74,0.2)' : '#1f2025';
    ctx.strokeStyle = dflashOn ? '#4ade80' : '#47c2ff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(sinkX - 24, sinkY - 30, 56, 60, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillText('BASIN', sinkX - 15, sinkY - 4);
    ctx.fillStyle = dflashOn ? '#4ade80' : '#47c2ff';
    ctx.fillText(dflashOn ? '399/s' : 'KV', sinkX - 15, sinkY + 12);

    if (!REDUCED_MOTION) {
      requestAnimationFrame(drawPoly);
    }
  }

  applyTier('12gb');
  resize();
  drawPoly();
  window.addEventListener('resize', resize);
}

/* -------------------------------------------------------------------------- */
/* 4. PRIVACY AIRLOCK SANDBOX + AIR-GAP 0 B HARD LOCK                         */
/* -------------------------------------------------------------------------- */
interface AirlockScenario {
  entities: string;
  inputHtml: string;
  outboundHtml: string;
  restoredHtml: string;
  bytesNormal: string;
  latencyMs: string;
}

const AIRLOCK_SCENARIOS: Record<string, AirlockScenario> = {
  apikey: {
    entities: '3 项 (Key / Token / Repo)',
    inputHtml: `请帮我排查生产扣费异常：\nAPI_KEY=<span class="tok-secret">sk-live-98f2a7c4e109b8a1</span>\nWEBHOOK_SECRET=<span class="tok-secret">whsec_lx_7731_prod</span>\n目标仓库：<span class="tok-secret">corp-billing-core</span>`,
    outboundHtml: `请帮我排查生产扣费异常：\nAPI_KEY=<span class="tok-mask">[REDACTED_KEY_01]</span>\nWEBHOOK_SECRET=<span class="tok-mask">[REDACTED_SEC_02]</span>\n目标仓库：<span class="tok-mask">[PROJECT_ALIAS_03]</span>`,
    restoredHtml: `已定位到签名校验超时，建议立即轮换：\nAPI_KEY=<span class="tok-restored">sk-live-98f2a7c4e109b8a1</span>\n并在 <span class="tok-restored">corp-billing-core</span> 启用幂等锁。`,
    bytesNormal: '1.42 KB',
    latencyMs: '0.8 ms',
  },
  intranet: {
    entities: '3 项 (内网 IP / 端口 / 节点)',
    inputHtml: `检查内网网关与数据库延迟：\nDB_HOST=<span class="tok-secret">10.24.8.19</span>:5432\nJUMP_BASTION=<span class="tok-secret">10.24.8.204</span>\n集群名：<span class="tok-secret">hz-finance-vpc-02</span>`,
    outboundHtml: `检查内网网关与数据库延迟：\nDB_HOST=<span class="tok-mask">[INTERNAL_IP_01]</span>:5432\nJUMP_BASTION=<span class="tok-mask">[INTERNAL_IP_02]</span>\n集群名：<span class="tok-mask">[VPC_CLUSTER_03]</span>`,
    restoredHtml: `已生成诊断脚本，针对 <span class="tok-restored">10.24.8.19</span> 连接池饱和问题，建议经 <span class="tok-restored">10.24.8.204</span> 调高 max_connections。`,
    bytesNormal: '1.18 KB',
    latencyMs: '0.6 ms',
  },
  codename: {
    entities: '3 项 (代号 / 报价 / 客户)',
    inputHtml: `起草架构评审纪要：\n机密项目：<span class="tok-secret">Project-Helios-V4</span>\n客户主体：<span class="tok-secret">星穹清结算中心</span>\n年度预算上限：<span class="tok-secret">¥4,800,000</span>`,
    outboundHtml: `起草架构评审纪要：\n机密项目：<span class="tok-mask">[CODENAME_01]</span>\n客户主体：<span class="tok-mask">[CLIENT_ENTITY_02]</span>\n年度预算上限：<span class="tok-mask">[BUDGET_CAP_03]</span>`,
    restoredHtml: `已整理 <span class="tok-restored">Project-Helios-V4</span> 评审结论，交付对象为 <span class="tok-restored">星穹清结算中心</span>，预算严格控制在 <span class="tok-restored">¥4,800,000</span> 内。`,
    bytesNormal: '1.31 KB',
    latencyMs: '0.7 ms',
  },
};

function initPrivacyAirlock() {
  const scenarioBtns = document.querySelectorAll<HTMLButtonElement>('.scenario-btn');
  const replayBtn = document.getElementById('airlock-replay-btn');
  const airgapBtn = document.getElementById('airgap-toggle-btn');
  const airgapBox = document.getElementById('airgap-box');
  const airgapBadge = document.getElementById('airgap-status-badge');
  const airgapBytes = document.getElementById('airgap-bytes-readout');
  const airgapHint = document.getElementById('airgap-hint');

  const inputEl = document.getElementById('airlock-input-code');
  const outboundEl = document.getElementById('airlock-outbound-code');
  const restoredEl = document.getElementById('airlock-restored-code');
  const entityCountEl = document.getElementById('airlock-entity-count');
  const latencyEl = document.getElementById('airlock-latency');
  const transitPane = document.getElementById('airlock-transit-pane');
  const wireLine = document.getElementById('airlock-wire-line');
  const wireTarget = document.getElementById('airlock-wire-target');
  const midTitle = document.getElementById('airlock-mid-title');
  const midSub = document.getElementById('airlock-mid-sub');
  const outTitle = document.getElementById('airlock-out-title');
  const outTag = document.getElementById('airlock-out-tag');

  let currentKey = 'apikey';
  let airgapEnabled = false;

  function renderAirlock(animate = false) {
    const sc = AIRLOCK_SCENARIOS[currentKey];
    if (inputEl) inputEl.innerHTML = sc.inputHtml;
    if (entityCountEl) entityCountEl.textContent = sc.entities;

    if (airgapEnabled) {
      airgapBox?.classList.add('is-airgap');
      transitPane?.classList.add('is-blocked');
      wireLine?.classList.add('is-severed');
      if (airgapBadge) airgapBadge.textContent = 'AIR-GAP HARD LOCK · ACTIVE';
      if (airgapBytes) airgapBytes.textContent = '0 B';
      if (airgapBtn) {
        airgapBtn.textContent = '解除 Air-Gap 0 B 硬锁';
        airgapBtn.setAttribute('aria-pressed', 'true');
      }
      if (airgapHint) {
        airgapHint.textContent = '公网出站已由内核级防火墙彻底切断（0 B），全部推理切换至本机 PolyStrata 闭环。';
      }
      if (wireTarget) wireTarget.textContent = 'BLOCKED · 0 B';
      if (midTitle) midTitle.textContent = '公网出站已硬断（0 B 泄漏）';
      if (midSub) midSub.textContent = '四进程纯本地运行 · 禁止任何外部 Socket 连接';
      if (outboundEl) {
        outboundEl.innerHTML = `<span class="tok-blocked">[ECONNREFUSED · AIR-GAP ENFORCED]</span>\n已拦截全部外部云端出站请求。\n外发字节计数：<strong>0 B</strong>\n自动路由至本机 127.0.0.1 PolyStrata MoE 引擎。`;
      }
      if (outTitle) outTitle.textContent = '纯本地推理完成（零出站）';
      if (outTag) outTag.textContent = '100% LOCAL · 0 B';
      if (latencyEl) latencyEl.textContent = '0.0 ms (本机直出)';
      if (restoredEl) restoredEl.innerHTML = sc.restoredHtml;
    } else {
      airgapBox?.classList.remove('is-airgap');
      transitPane?.classList.remove('is-blocked');
      wireLine?.classList.remove('is-severed');
      if (airgapBadge) airgapBadge.textContent = 'OUTBOUND: REDACTED';
      if (airgapBytes) airgapBytes.textContent = sc.bytesNormal;
      if (airgapBtn) {
        airgapBtn.textContent = '启用 Air-Gap 0 B 硬锁';
        airgapBtn.setAttribute('aria-pressed', 'false');
      }
      if (airgapHint) {
        airgapHint.textContent = '开启后立即切断全部公网出站连线，四进程（Model / Airlock / Wiki / Herdr）纯本地闭环。';
      }
      if (wireTarget) wireTarget.textContent = 'CLOUD SSE';
      if (midTitle) midTitle.textContent = '气闸脱敏载荷（出站流）';
      if (midSub) midSub.textContent = '仅允许不可逆占位符越过边界';
      if (outboundEl) outboundEl.innerHTML = sc.outboundHtml;
      if (outTitle) outTitle.textContent = 'SSE 流式毫秒原位还原';
      if (outTag) outTag.textContent = 'LOCAL RESTORED';
      if (latencyEl) latencyEl.textContent = sc.latencyMs;
      if (restoredEl) restoredEl.innerHTML = sc.restoredHtml;
    }

    // Update 5-category audit strip
    document.querySelectorAll<HTMLElement>('#audit-grid [data-airgap]').forEach((el) => {
      el.textContent = airgapEnabled ? el.dataset.airgap || '' : el.dataset.normal || '';
    });

    if (animate && !REDUCED_MOTION) {
      gsap.fromTo(
        '.airlock-pane',
        { y: 6, opacity: 0.6 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.08, ease: 'power2.out' }
      );
    }
  }

  scenarioBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentKey = btn.dataset.scenario || 'apikey';
      scenarioBtns.forEach((b) => {
        const act = b === btn;
        b.classList.toggle('is-active', act);
        b.setAttribute('aria-selected', String(act));
      });
      renderAirlock(true);
    });
  });

  airgapBtn?.addEventListener('click', () => {
    airgapEnabled = !airgapEnabled;
    renderAirlock(true);
  });

  replayBtn?.addEventListener('click', () => {
    renderAirlock(true);
  });

  renderAirlock(false);
}

/* -------------------------------------------------------------------------- */
/* 5. HARDWARE BENCHMARKS (6 VERIFIED TIERS)                                  */
/* -------------------------------------------------------------------------- */
interface BenchRow {
  platform: 'mac' | 'nvidia';
  hw: string;
  model: string;
  tps: number;
  score: number;
  parity: string;
}

const BENCHMARKS: BenchRow[] = [
  {
    platform: 'mac',
    hw: 'Mac 16 GB',
    model: 'Spark-X2.6-4B Q4_K_M',
    tps: 41,
    score: 31.5,
    parity: '≈ Gemini 2.5 Pro',
  },
  {
    platform: 'mac',
    hw: 'Mac 24 GB',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    tps: 29.9,
    score: 53.4,
    parity: '≈ Claude Sonnet 4.6',
  },
  {
    platform: 'mac',
    hw: 'Mac 32 GB',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    tps: 30,
    score: 54.2,
    parity: '≈ Claude Sonnet 4.6',
  },
  {
    platform: 'nvidia',
    hw: 'NVIDIA 8 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tps: 50,
    score: 53.9,
    parity: '≈ Claude Sonnet 4.6',
  },
  {
    platform: 'nvidia',
    hw: 'NVIDIA 12 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tps: 68,
    score: 53.9,
    parity: '≈ Claude Sonnet 4.6',
  },
  {
    platform: 'nvidia',
    hw: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    tps: 128.5,
    score: 58.8,
    parity: '≈ Claude Opus 4.6',
  },
];

function initBenchmarks() {
  const grid = document.getElementById('bench-grid');
  const filterBtns = document.querySelectorAll<HTMLButtonElement>('.filter-btn');
  if (!grid) return;

  function render(filter: string, animate = false) {
    const items =
      filter === 'all' ? BENCHMARKS : BENCHMARKS.filter((b) => b.platform === filter);

    grid!.innerHTML = items
      .map((item) => {
        const pct = Math.min(100, Math.round((item.tps / 135) * 100));
        return `
          <article class="bench-card">
            <div class="bench-card__top">
              <strong class="bench-hw">${item.hw}</strong>
              <span class="bench-tier-tag">${item.parity}</span>
            </div>
            <div class="bench-model mono">${item.model}</div>
            <div class="bench-nums">
              <span class="bench-tps mono">${item.tps} <small style="font-size:13px;font-weight:400">tok/s</small></span>
              <span class="bench-score mono">SimplexAI ${item.score}</span>
            </div>
            <div class="bench-meter"><i style="width:${pct}%"></i></div>
          </article>
        `;
      })
      .join('');

    if (animate && !REDUCED_MOTION) {
      gsap.fromTo(
        '.bench-card',
        { y: 10, opacity: 0.5 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.05, ease: 'power2.out' }
      );
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        const act = b === btn;
        b.classList.toggle('is-active', act);
        b.setAttribute('aria-selected', String(act));
      });
      render(btn.dataset.filter || 'all', true);
    });
  });

  render('all', false);
}

/* -------------------------------------------------------------------------- */
/* 6. INSTALL COMMANDER + ED25519 DRY-RUN + SHA-256 PAYLOAD HASH-LOCK         */
/* -------------------------------------------------------------------------- */
const PLATFORM_COMMANDS: Record<string, { label: string; cmd: string }> = {
  macos: {
    label: 'macOS Apple Silicon (.dmg · 免 sudo · 保留 ~/.lingerx)',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    label: 'Windows x64 (setup.exe / portable.zip · 内置 PowerShell & Git Bash，无需 WSL)',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    label: 'Linux x64 (.tar.gz / Docker Compose · 免 sudo)',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    label: 'Android (.apk) + iOS TestFlight · 移动审批与 Open Kitchen 旁观',
    cmd: '# 访问 https://lingerx.oldwinter.top/downloads 获取签名的 .apk 与 TestFlight 邀请',
  },
};

const DRY_RUN_STEPS = [
  '[dry-run] mode=LINGERX_DRY_RUN=1 (zero side-effects, ~/.lingerx untouched)',
  '[edge] fetching manifest from Cloudflare Worker -> lingerx-v0.13.0.manifest.json',
  '[ed25519] verifying detached signature against pinned key:',
  '          a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
  '[ed25519] PASS · Fail-Closed edge signature verified (0.4 ms)',
  '[sha256]  PASS · artifact digest matched release manifest',
  '[perms]   PASS · user-space install ready (no sudo / no UAC required)',
  '[result]  DRY RUN COMPLETE · ready for live installation.',
];

async function computeSha256Hex(text: string): Promise<string> {
  try {
    if (window.crypto && window.crypto.subtle) {
      const buf = new TextEncoder().encode(text);
      const hashBuf = await window.crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(hashBuf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback deterministic 64-hex hash if non-secure context
  }
  let h1 = 0xdeadbeef ^ text.length;
  let h2 = 0x41c6ce57 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  return (part(h1) + part(h2) + part(h1 ^ h2) + part(h1 + h2)).repeat(2);
}

function initInstallAndHashLock() {
  const tabs = document.querySelectorAll<HTMLButtonElement>('.install-tab');
  const pkgLabel = document.getElementById('install-pkg-label');
  const cmdText = document.getElementById('install-cmd-text');
  const copyBtn = document.getElementById('copy-cmd-btn');
  const dryRunBtn = document.getElementById('dry-run-btn') as HTMLButtonElement | null;
  const dryRunLog = document.getElementById('dry-run-log');

  let currentCmd = PLATFORM_COMMANDS.macos.cmd;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.platform || 'macos';
      const info = PLATFORM_COMMANDS[key] || PLATFORM_COMMANDS.macos;
      currentCmd = info.cmd;
      tabs.forEach((t) => {
        const act = t === tab;
        t.classList.toggle('is-active', act);
        t.setAttribute('aria-selected', String(act));
      });
      if (pkgLabel) pkgLabel.textContent = info.label;
      if (cmdText) cmdText.textContent = info.cmd;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(currentCmd);
    } catch {
      // Clipboard may be unavailable in headless mode
    }
    copyBtn.textContent = '已复制到剪贴板 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制安装命令';
    }, 1800);
  });

  let dryTimer: number | undefined;
  dryRunBtn?.addEventListener('click', () => {
    if (!dryRunLog) return;
    if (dryTimer) window.clearInterval(dryTimer);
    dryRunLog.innerHTML = '';
    let idx = 0;
    const appendLine = () => {
      if (idx >= DRY_RUN_STEPS.length) {
        if (dryTimer) window.clearInterval(dryTimer);
        return;
      }
      const line = DRY_RUN_STEPS[idx++];
      const div = document.createElement('div');
      div.className = 'log-line';
      if (line.includes('PASS') || line.includes('COMPLETE')) {
        div.classList.add('code-ok');
      } else if (line.includes('a567f3d3')) {
        div.classList.add('code-cyan');
      }
      div.textContent = line;
      dryRunLog.appendChild(div);
    };

    if (REDUCED_MOTION) {
      while (idx < DRY_RUN_STEPS.length) appendLine();
    } else {
      appendLine();
      dryTimer = window.setInterval(appendLine, 180);
    }
  });

  // SHA-256 Payload Hash-Lock Card
  const basePayload = `{
  "action": "git.push_release",
  "agent": "Codex",
  "target": "origin/release-v0.13.0",
  "airlock": "RAM_REDACTED_OK",
  "amount_usd": 0
}`;
  const tamperedPayload = basePayload.replace('"amount_usd": 0', '"amount_usd": 1');

  const cardEl = document.getElementById('approval-card');
  const statusPill = document.getElementById('approval-status-pill');
  const byteBadge = document.getElementById('payload-byte-badge');
  const preEl = document.getElementById('approval-payload-pre');
  const lockedEl = document.getElementById('locked-hash-val');
  const liveEl = document.getElementById('live-hash-val');
  const bannerEl = document.getElementById('approval-banner');
  const approveBtn = document.getElementById('btn-approve') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('btn-tamper') as HTMLButtonElement | null;
  const resetBtn = document.getElementById('btn-reset-hash') as HTMLButtonElement | null;

  let lockedHash = '';
  let isTampered = false;

  async function renderApproval(state: 'pending' | 'approved' | 'tampered') {
    if (!lockedHash) {
      lockedHash = await computeSha256Hex(basePayload);
    }
    const liveText = isTampered ? tamperedPayload : basePayload;
    const liveHash = await computeSha256Hex(liveText);

    if (lockedEl) lockedEl.textContent = lockedHash;
    if (liveEl) {
      liveEl.textContent = liveHash;
      liveEl.classList.toggle('is-mismatch', liveHash !== lockedHash);
    }
    if (preEl) {
      if (isTampered) {
        preEl.innerHTML = basePayload.replace(
          '"amount_usd": 0',
          '"amount_usd": <span class="tamper-byte">1</span>'
        );
      } else {
        preEl.textContent = basePayload;
      }
    }

    cardEl?.classList.remove('is-approved', 'is-tampered');
    if (state === 'approved') {
      cardEl?.classList.add('is-approved');
      if (statusPill) statusPill.textContent = 'SHA-256 核验放行 ✓';
      if (byteBadge) byteBadge.textContent = '148 bytes · VERIFIED';
      if (bannerEl) {
        bannerEl.textContent =
          '已签署批准：实时载荷哈希与锁定摘要完全一致，操作已安全放行并写入本机审计日志。';
      }
      if (resetBtn) resetBtn.hidden = false;
    } else if (state === 'tampered') {
      cardEl?.classList.add('is-tampered');
      if (statusPill) statusPill.textContent = '1-BYTE 篡改熔断';
      if (byteBadge) byteBadge.textContent = '148 bytes · TAMPERED (0→1)';
      if (bannerEl) {
        bannerEl.textContent =
          'TOCTOU 熔断触发：检测到 1 字节载荷篡改，SHA-256 摘要失配，执行通道已强制阻断。';
      }
      if (approveBtn) approveBtn.disabled = true;
      if (resetBtn) resetBtn.hidden = false;
    } else {
      if (statusPill) statusPill.textContent = '待人工审批';
      if (byteBadge) byteBadge.textContent = '148 bytes · INTACT';
      if (bannerEl) {
        bannerEl.textContent = '等待你的决策：点击批准放行，或注入 1 字节篡改以测试熔断保护。';
      }
      if (approveBtn) approveBtn.disabled = false;
      if (resetBtn) resetBtn.hidden = true;
    }
  }

  approveBtn?.addEventListener('click', () => {
    if (!isTampered) renderApproval('approved');
  });

  tamperBtn?.addEventListener('click', () => {
    isTampered = true;
    renderApproval('tampered');
  });

  resetBtn?.addEventListener('click', () => {
    isTampered = false;
    renderApproval('pending');
  });

  renderApproval('pending');
}

/* -------------------------------------------------------------------------- */
/* 7. GSAP SCROLL CHOREOGRAPHY (Hero 0s visible, never stuck at opacity 0)    */
/* -------------------------------------------------------------------------- */
function initScrollChoreography() {
  if (REDUCED_MOTION) return;

  // Gentle motion entrance for non-hero cards without locking sections to opacity:0
  gsap.utils.toArray<HTMLElement>('.section-header, .polystrata-grid, .airlock-pipeline, .compare-dual-grid, .install-grid').forEach((el) => {
    gsap.from(el, {
      y: 18,
      duration: 0.55,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        once: true,
      },
    });
  });

  // Animate LoCoMo & Linger Benchmark bars on scroll
  gsap.utils.toArray<HTMLElement>('#locomo-chart .bar-fill, #linger-bench-chart .bar-fill').forEach((bar) => {
    const pct = bar.dataset.pct || '50';
    gsap.fromTo(
      bar,
      { width: '0%' },
      {
        width: `${pct}%`,
        duration: 0.8,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: bar.closest('.compare-card'),
          start: 'top 86%',
          once: true,
        },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroSkyCanvas();
  initHeroDeviceMockup();
  initPolyStrata();
  initPrivacyAirlock();
  initBenchmarks();
  initInstallAndHashLock();
  initScrollChoreography();
});

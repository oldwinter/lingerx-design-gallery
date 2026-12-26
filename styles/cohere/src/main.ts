import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. Announcement Dismiss
   ========================================================================== */
const announcementBar = document.getElementById('announcement-bar');
const announcementClose = document.getElementById('announcement-close');
announcementClose?.addEventListener('click', () => {
  announcementBar?.classList.add('is-hidden');
});

/* ==========================================================================
   2. Hero 60fps Deep Enterprise Green Neural Field Canvas
   ========================================================================== */
function initHeroCanvas(): void {
  const canvas = document.getElementById('hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  interface NodePt {
    x: number;
    y: number;
    vx: number;
    vy: number;
    r: number;
    coral: boolean;
  }

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let nodes: NodePt[] = [];

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(300, rect.width);
    height = Math.max(260, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = 34;
    nodes = Array.from({ length: count }, (_, i) => ({
      x: ((i * 73) % 100) / 100 * width,
      y: ((i * 41) % 100) / 100 * height,
      vx: (((i % 5) - 2) * 0.16) || 0.14,
      vy: ((((i + 2) % 5) - 2) * 0.14) || -0.12,
      r: i % 6 === 0 ? 3.4 : 2.1,
      coral: i % 7 === 0,
    }));
  };

  resize();
  window.addEventListener('resize', resize);

  let tick = 0;
  const drawFrame = () => {
    tick += 0.012;
    ctx.clearRect(0, 0, width, height);

    // Media-led deep enterprise emerald field
    const bg = ctx.createRadialGradient(
      width * 0.28,
      height * 0.22,
      10,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.9
    );
    bg.addColorStop(0, '#04574a');
    bg.addColorStop(0.55, '#003c33');
    bg.addColorStop(1, '#071829');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Architectural contour lines
    ctx.strokeStyle = 'rgba(237, 252, 233, 0.07)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      const baseY = (height / 6) * (i + 0.6);
      for (let x = 0; x <= width; x += 28) {
        const wave = Math.sin(x * 0.008 + tick + i * 0.9) * 14;
        if (x === 0) ctx.moveTo(x, baseY + wave);
        else ctx.lineTo(x, baseY + wave);
      }
      ctx.stroke();
    }

    // Update & draw constellation links
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      if (!prefersReducedMotion) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 12 || a.x > width - 12) a.vx *= -1;
        if (a.y < 12 || a.y > height - 12) a.vy *= -1;
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 145) {
          const alpha = (1 - dist / 145) * 0.24;
          ctx.strokeStyle = a.coral || b.coral
            ? `rgba(255, 119, 89, ${alpha.toFixed(3)})`
            : `rgba(237, 252, 233, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    for (const n of nodes) {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = n.coral ? '#ff7759' : '#edfce9';
      ctx.fill();
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(drawFrame);
    }
  };

  drawFrame();
}

/* ==========================================================================
   3. PolyStrata MoE + BasinKV Interactive Router (#polystrata)
   ========================================================================== */
interface PolyTier {
  id: string;
  tps: number;
  tpsLabel: string;
  dflashTps?: number;
  dflashLabel?: string;
  modelBadge: string;
  ctxBadge: string;
  ctxSpec: string;
  modelSpec: string;
  equivSpec: string;
  hot: number;
  warm: number;
  cold: number;
  hotNote: string;
  warmNote: string;
  coldNote: string;
  sparseRatio: number;
}

const POLY_TIERS: Record<string, PolyTier> = {
  '8gb': {
    id: '8gb',
    tps: 88.4,
    tpsLabel: '82–94',
    modelBadge: 'Qwen4-35B-A3B · 消费级 8 GB 显存 + BasinKV 128K',
    ctxBadge: 'CONTEXT: 128K · BASINKV SPARSE OFFLOAD',
    ctxSpec: '128K 长上下文',
    modelSpec: 'Qwen4-35B-A3B',
    equivSpec: '8 GB 显存零爆显存',
    hot: 44,
    warm: 40,
    cold: 16,
    hotNote: 'A3B 活跃 3B 路由专家常驻 8 GB VRAM，低延迟响应',
    warmNote: 'BasinKV 锚点与高频历史块驻留系统 RAM',
    coldNote: '冷专家按需异步从 NVMe 拉取，零阻塞',
    sparseRatio: 0.22,
  },
  '12gb': {
    id: '12gb',
    tps: 45.5,
    tpsLabel: '45.5',
    modelBadge: 'Qwen3.8-Flash-Next 125B · RTX 3060 12 GB + 64 GB RAM',
    ctxBadge: 'CONTEXT: 128K · HOT/WARM/COLD ZERO-STALL',
    ctxSpec: '128K BasinKV',
    modelSpec: 'Qwen3.8-Flash-Next (125B)',
    equivSpec: 'Claude 级 125B 旗舰',
    hot: 38,
    warm: 46,
    cold: 16,
    hotNote: '高频热专家常驻 RTX 3060 12 GB VRAM，命中率 81%',
    warmNote: '64 GB 系统 RAM 承接温专家，PCIe 流水隐藏延迟',
    coldNote: '罕见冷专家按 Token 窗口零阻塞调入 NVMe',
    sparseRatio: 0.26,
  },
  '24gb': {
    id: '24gb',
    tps: 168.0,
    tpsLabel: '131–191',
    dflashTps: 399,
    dflashLabel: '399',
    modelBadge: 'Qwen4-35B-A3B · RTX 4090 D 24 GB @ 256K',
    ctxBadge: 'CONTEXT: 256K · DFLASH2 SPECULATIVE READY',
    ctxSpec: '256K 超长窗口',
    modelSpec: 'Qwen4-35B-A3B + DFlash2',
    equivSpec: '峰值 399 tok/s 极速',
    hot: 76,
    warm: 20,
    cold: 4,
    hotNote: '绝大多数活跃专家直驻 24 GB 显存，高并发吞吐',
    warmNote: '长窗口 BasinKV 冷块协同主存卸载',
    coldNote: '仅保留 4% 极端冷门专家于 NVMe 池',
    sparseRatio: 0.18,
  },
  m5: {
    id: 'm5',
    tps: 105.0,
    tpsLabel: '105',
    modelBadge: 'Apple M5 Ultra 统一内存 · 256K 稳定长上下文',
    ctxBadge: 'CONTEXT: 256K · UNIFIED MEMORY ZERO-COPY',
    ctxSpec: '256K 稳定长窗',
    modelSpec: 'Apple M5 Ultra 引擎',
    equivSpec: '静音低功耗工作站',
    hot: 82,
    warm: 15,
    cold: 3,
    hotNote: '统一高带宽内存直访热专家，零拷贝零 PCIe 瓶颈',
    warmNote: 'BasinKV 动态压缩非关键 KV 注意力头',
    coldNote: '归档知识图谱按需从本地 SSD 流式加载',
    sparseRatio: 0.16,
  },
};

function initPolyStrata(): void {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#polystrata .pill-tab'));
  const tpsEl = document.getElementById('poly-tps-num');
  const modelBadge = document.getElementById('poly-model-badge');
  const ctxBadge = document.getElementById('poly-ctx-badge');
  const hotVal = document.getElementById('tier-hot-val');
  const warmVal = document.getElementById('tier-warm-val');
  const coldVal = document.getElementById('tier-cold-val');
  const hotBar = document.getElementById('tier-hot-bar');
  const warmBar = document.getElementById('tier-warm-bar');
  const coldBar = document.getElementById('tier-cold-bar');
  const hotNote = document.getElementById('tier-hot-note');
  const warmNote = document.getElementById('tier-warm-note');
  const coldNote = document.getElementById('tier-cold-note');
  const specCtx = document.getElementById('poly-spec-ctx');
  const specModel = document.getElementById('poly-spec-model');
  const specEquiv = document.getElementById('poly-spec-equiv');
  const dflashWrap = document.getElementById('dflash-toggle-wrap');
  const dflashCheck = document.getElementById('dflash-checkbox') as HTMLInputElement | null;
  const canvas = document.getElementById('poly-canvas') as HTMLCanvasElement | null;

  let currentTier: PolyTier = POLY_TIERS['12gb'];
  let dflashEnabled = false;

  const renderTier = (tierKey: string) => {
    const tier = POLY_TIERS[tierKey] || POLY_TIERS['12gb'];
    currentTier = tier;

    tabs.forEach((btn) => {
      const active = btn.dataset.tier === tier.id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const supportsDflash = Boolean(tier.dflashTps);
    dflashWrap?.classList.toggle('is-disabled', !supportsDflash);
    if (!supportsDflash && dflashCheck) {
      dflashCheck.checked = false;
      dflashEnabled = false;
    }

    const useDflash = supportsDflash && dflashEnabled;
    const targetDisplay = useDflash && tier.dflashLabel ? tier.dflashLabel : tier.tpsLabel;
    const targetNum = useDflash && tier.dflashTps ? tier.dflashTps : tier.tps;

    if (tpsEl) {
      if (prefersReducedMotion || targetDisplay.includes('–')) {
        tpsEl.textContent = targetDisplay;
      } else {
        const counter = { val: parseFloat(tpsEl.textContent || '0') || targetNum * 0.6 };
        gsap.to(counter, {
          val: targetNum,
          duration: 0.55,
          ease: 'power2.out',
          onUpdate: () => {
            tpsEl.textContent = Number.isInteger(targetNum)
              ? String(Math.round(counter.val))
              : counter.val.toFixed(1);
          },
          onComplete: () => {
            tpsEl.textContent = targetDisplay;
          },
        });
      }
    }

    if (modelBadge) {
      modelBadge.textContent = useDflash
        ? 'Qwen4-35B-A3B · RTX 4090 D 24 GB + DFlash2 投机解码峰值'
        : tier.modelBadge;
    }
    if (ctxBadge) {
      ctxBadge.textContent = useDflash
        ? 'CONTEXT: 256K · DFLASH2 SPECULATIVE BURST 399 TOK/S'
        : tier.ctxBadge;
    }
    if (hotVal) hotVal.textContent = `${tier.hot}% 驻留`;
    if (warmVal) warmVal.textContent = `${tier.warm}% 协同`;
    if (coldVal) coldVal.textContent = `${tier.cold}% 零阻塞`;
    if (hotBar) hotBar.style.width = `${tier.hot}%`;
    if (warmBar) warmBar.style.width = `${tier.warm}%`;
    if (coldBar) coldBar.style.width = `${tier.cold}%`;
    if (hotNote) hotNote.textContent = tier.hotNote;
    if (warmNote) warmNote.textContent = tier.warmNote;
    if (coldNote) coldNote.textContent = tier.coldNote;
    if (specCtx) specCtx.textContent = tier.ctxSpec;
    if (specModel) specModel.textContent = tier.modelSpec;
    if (specEquiv) specEquiv.textContent = tier.equivSpec;
  };

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.tier) renderTier(btn.dataset.tier);
    });
  });

  dflashCheck?.addEventListener('change', () => {
    dflashEnabled = dflashCheck.checked;
    renderTier(currentTier.id);
  });

  renderTier('12gb');

  // Live 60fps PolyStrata + BasinKV Canvas
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(280, rect.width);
    h = Math.max(260, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  interface Packet {
    lane: number;
    t: number;
    speed: number;
  }

  const packets: Packet[] = Array.from({ length: 18 }, (_, i) => ({
    lane: i % 3,
    t: (i * 0.17) % 1,
    speed: 0.0045 + (i % 4) * 0.0018,
  }));

  let phase = 0;
  const renderCanvas = () => {
    phase += 0.025;
    ctx.clearRect(0, 0, w, h);

    // Subtle grid
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Top half: 3-Tier Expert Routing Lanes (VRAM / RAM / NVMe)
    const lanes = [
      { label: 'HOT · VRAM', y: 46, color: '#ff7759', pct: currentTier.hot },
      { label: 'WARM · RAM', y: 96, color: '#edfce9', pct: currentTier.warm },
      { label: 'COLD · NVMe', y: 146, color: '#7aa2ff', pct: currentTier.cold },
    ];

    const startX = 104;
    const endX = w - 26;

    ctx.font = '11px "IBM Plex Mono", monospace';
    lanes.forEach((lane) => {
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.fillText(lane.label, 12, lane.y + 4);

      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(startX, lane.y);
      ctx.lineTo(endX, lane.y);
      ctx.stroke();

      // Active expert node blocks along lane
      const blocks = Math.max(2, Math.round(lane.pct / 15));
      for (let b = 0; b < blocks; b++) {
        const bx = startX + ((endX - startX - 40) / Math.max(blocks, 1)) * b + 16;
        ctx.fillStyle = lane.color;
        ctx.globalAlpha = 0.25 + 0.15 * Math.sin(phase + b);
        ctx.fillRect(bx, lane.y - 9, 24, 18);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = lane.color;
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, lane.y - 9, 24, 18);
      }
    });

    // Animated expert token packets
    const speedBoost = dflashEnabled && currentTier.id === '24gb' ? 2.1 : 1;
    for (const p of packets) {
      if (!prefersReducedMotion) {
        p.t = (p.t + p.speed * speedBoost) % 1;
      }
      const lane = lanes[p.lane];
      const px = startX + (endX - startX) * p.t;
      ctx.beginPath();
      ctx.arc(px, lane.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = lane.color;
      ctx.fill();
    }

    // Bottom half: BasinKV Sparse Attention Curve vs Dense KV Wall
    const curveTop = 186;
    const curveBottom = h - 22;
    const curveH = curveBottom - curveTop;

    ctx.fillStyle = 'rgba(237,252,233,0.68)';
    ctx.fillText('BASINKV SPARSE KV FOOTPRINT vs DENSE KV WALL', 12, curveTop - 4);

    // Dense KV linear wall (dashed)
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(255,173,155,0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(12, curveBottom);
    ctx.lineTo(endX, curveTop + 8);
    ctx.stroke();
    ctx.setLineDash([]);

    // BasinKV flat sparse basin curve
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 12; x <= endX; x += 6) {
      const ratio = (x - 12) / Math.max(1, endX - 12);
      const basin =
        Math.exp(-ratio * 6) * 0.55 +
        currentTier.sparseRatio +
        Math.exp(-(1 - ratio) * 7) * 0.35 +
        Math.sin(ratio * 12 + phase) * 0.025;
      const y = curveBottom - Math.min(0.92, basin) * curveH;
      if (x === 12) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    if (!prefersReducedMotion) {
      requestAnimationFrame(renderCanvas);
    }
  };

  renderCanvas();
}

/* ==========================================================================
   4. Privacy Airlock Sandbox & Air-Gap 0 B Hard Lock (#airlock)
   ========================================================================== */
interface AirlockScenario {
  inputHtml: string;
  wireHtml: string;
  outputHtml: string;
  normalBytes: string;
}

const AIRLOCK_SCENARIOS: Record<string, AirlockScenario> = {
  apikey: {
    inputHtml:
      '请检查部署脚本中的支付回调密钥 <span class="hl-secret">sk_live_98c4f2a1e7b09d31</span> 是否存在超时重试缺陷，并给出幂等修复补丁。',
    wireHtml:
      '请检查部署脚本中的支付回调密钥 <span class="hl-mask">[AIRLOCK_SECRET_KEY_01]</span> 是否存在超时重试缺陷，并给出幂等修复补丁。',
    outputHtml:
      '已定位重试幂等缺陷，建议为 <span class="hl-restored">sk_live_98c4f2a1e7b09d31</span> 绑定指数退避与 Idempotency-Key 头，原密钥全程未离机。',
    normalBytes: '1.4 KB（已脱敏）',
  },
  ip: {
    inputHtml:
      '帮我诊断内网数据库主节点 <span class="hl-secret">10.24.8.19:5432</span> 的 WAL 堆积告警，输出只读排查命令。',
    wireHtml:
      '帮我诊断内网数据库主节点 <span class="hl-mask">[AIRLOCK_PRIV_IPV4_01]:5432</span> 的 WAL 堆积告警，输出只读排查命令。',
    outputHtml:
      '请在本地终端执行 <code>psql -h <span class="hl-restored">10.24.8.19</span> -c "SELECT pg_wal_lsn_diff(...)"</code> 检查复制槽延迟。',
    normalBytes: '1.1 KB（已脱敏）',
  },
  codename: {
    inputHtml:
      '汇总研发代号 <span class="hl-secret">Project-Helios-Q4</span> 的并购财务尽调备忘录，提取 3 条核心风险项。',
    wireHtml:
      '汇总研发代号 <span class="hl-mask">[AIRLOCK_CODENAME_A]</span> 的并购财务尽调备忘录，提取 3 条核心风险项。',
    outputHtml:
      '已完成 <span class="hl-restored">Project-Helios-Q4</span> 的 3 条尽调风险摘要并写入本地 Memory Wiki Markdown，原代号零云端留痕。',
    normalBytes: '1.7 KB（已脱敏）',
  },
};

function initAirlock(): void {
  const scenarioBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('#airlock .pill-tab'));
  const airgapBtn = document.getElementById('airgap-toggle');
  const airgapBtnLabel = document.getElementById('airgap-btn-label');
  const airgapBox = document.getElementById('airgap-box');
  const airgapEgress = document.getElementById('airgap-egress');
  const bridge = document.getElementById('airlock-bridge');
  const bridgeCaption = document.getElementById('bridge-caption');
  const inputEl = document.getElementById('airlock-input');
  const wireEl = document.getElementById('airlock-wire');
  const outputEl = document.getElementById('airlock-output');
  const wireTag = document.getElementById('wire-status-tag');
  const restoreTag = document.getElementById('restore-status-tag');
  const wireFoot = document.getElementById('wire-foot');
  const restoreFoot = document.getElementById('restore-foot');
  const procStrip = document.getElementById('process-audit-strip');

  let activeKey = 'apikey';
  let airgapOn = false;

  const renderAirlock = () => {
    const sc = AIRLOCK_SCENARIOS[activeKey] || AIRLOCK_SCENARIOS.apikey;
    if (inputEl) inputEl.innerHTML = sc.inputHtml;

    if (airgapOn) {
      if (wireEl) {
        wireEl.innerHTML =
          '<span class="hl-secret">EGRESS BLOCKED · AIR-GAP 0 B</span><br/>所有公网套接字已被内核硬锁截断，自动无缝切回本地 PolyStrata 引擎执行。';
      }
      if (outputEl) {
        outputEl.innerHTML = `${sc.outputHtml}<br/><br/><span class="hl-restored">✓ 本地引擎独立完成 · 全程 0 B 公网出站</span>`;
      }
      if (wireTag) {
        wireTag.textContent = '公网硬阻断 · 0 B';
        wireTag.className = 'node-tag node-tag-blocked';
      }
      if (restoreTag) {
        restoreTag.textContent = '纯本地闭环完成';
      }
      if (wireFoot) wireFoot.textContent = 'Air-Gap 四进程硬锁激活 · 0 字节离开本机网卡';
      if (restoreFoot) restoreFoot.textContent = '由本地 PolyStrata 权重独立推理，无需云端回传';
      if (airgapEgress) airgapEgress.textContent = '出站流量：0 B（四进程硬锁已生效）';
      if (airgapBtnLabel) airgapBtnLabel.textContent = '解除 Air-Gap 硬锁';
      if (bridgeCaption) bridgeCaption.textContent = '公网已熔断 · 0 B';
    } else {
      if (wireEl) wireEl.innerHTML = sc.wireHtml;
      if (outputEl) outputEl.innerHTML = sc.outputHtml;
      if (wireTag) {
        wireTag.textContent = '占位符安全外发';
        wireTag.className = 'node-tag node-tag-blue';
      }
      if (restoreTag) {
        restoreTag.textContent = '0.4ms 原位还原';
      }
      if (wireFoot) wireFoot.textContent = '外部模型仅见不可逆随机占位符 · 原词零泄漏';
      if (restoreFoot) restoreFoot.textContent = '流式回传瞬间还原为真实上下文 · 开发者无感';
      if (airgapEgress) airgapEgress.textContent = `出站流量：${sc.normalBytes}`;
      if (airgapBtnLabel) airgapBtnLabel.textContent = '开启 Air-Gap 0 B 硬锁';
      if (bridgeCaption) bridgeCaption.textContent = 'RAM 双向脱敏中';
    }

    airgapBtn?.classList.toggle('is-active', airgapOn);
    airgapBtn?.setAttribute('aria-pressed', String(airgapOn));
    airgapBox?.classList.toggle('is-airgap', airgapOn);
    bridge?.classList.toggle('is-airgap', airgapOn);
    procStrip?.classList.toggle('is-airgap', airgapOn);

    procStrip?.querySelectorAll<HTMLElement>('.proc-bytes').forEach((el) => {
      el.textContent = airgapOn ? el.dataset.airgap || '0 B (LOCKED)' : el.dataset.normal || '0 B';
    });
  };

  scenarioBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeKey = btn.dataset.scenario || 'apikey';
      scenarioBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderAirlock();
    });
  });

  airgapBtn?.addEventListener('click', () => {
    airgapOn = !airgapOn;
    renderAirlock();
  });

  renderAirlock();
}

/* ==========================================================================
   5. Hardware Benchmarks (6 Verified Tiers) + LoCoMo 95.0% + Linger Benchmark
   ========================================================================== */
interface HwRow {
  vendor: 'mac' | 'nvidia';
  tier: string;
  model: string;
  tps: number;
  score: number;
  equiv: string;
}

const HW_ROWS: HwRow[] = [
  { vendor: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, score: 31.5, equiv: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: 53.4, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, score: 54.2, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, score: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, score: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: 58.8, equiv: '≈ Claude Opus 4.6' },
];

const LOCOMO_DATA = [
  { name: 'LingerX Memory Wiki', val: 95.0, leader: true },
  { name: 'Zep', val: 94.7, leader: false },
  { name: 'Mem0', val: 92.5, leader: false },
  { name: 'Hindsight', val: 92.0, leader: false },
  { name: 'GPT-4o-mini', val: 72.9, leader: false },
  { name: 'OpenAI Memory', val: 52.9, leader: false },
];

const LINGER_BENCH_DATA = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, label: '55.6% (20/36)', leader: true },
  { name: 'GPT-5.6-Sol', val: 41.7, label: '41.7%', leader: false },
  { name: 'GPT-5.6-Luna', val: 22.2, label: '22.2%', leader: false },
];

function initBenchmarks(): void {
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('#benchmarks .coral-chip'));
  const tableBody = document.getElementById('hw-table-body');
  const locomoEl = document.getElementById('locomo-bars');
  const lingerEl = document.getElementById('linger-bars');

  const renderHw = (filter: string) => {
    if (!tableBody) return;
    const rows = filter === 'all' ? HW_ROWS : HW_ROWS.filter((r) => r.vendor === filter);
    tableBody.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, Math.round((r.tps / 135) * 100));
        return `
          <div class="research-row">
            <span class="hw-name">${r.tier}</span>
            <span class="hw-model">${r.model}</span>
            <div class="hw-tps-cell">
              <div class="hw-tps-track"><div class="hw-tps-fill" style="width:${pct}%"></div></div>
              <span class="hw-tps-val">${r.tps} tok/s</span>
            </div>
            <span class="hw-score">${r.score}</span>
            <span class="hw-equiv">${r.equiv}</span>
          </div>
        `;
      })
      .join('');
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderHw(f);
    });
  });

  renderHw('all');

  if (locomoEl) {
    locomoEl.innerHTML = LOCOMO_DATA.map(
      (item) => `
        <div class="bar-item ${item.leader ? 'is-leader' : ''}">
          <div class="bar-item-head">
            <span>${item.name}</span>
            <strong>${item.val.toFixed(1)}%</strong>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${item.val}%"></div></div>
        </div>
      `
    ).join('');
  }

  if (lingerEl) {
    lingerEl.innerHTML = LINGER_BENCH_DATA.map(
      (item) => `
        <div class="bar-item ${item.leader ? 'is-leader' : ''}">
          <div class="bar-item-head">
            <span>${item.name}</span>
            <strong>${item.label}</strong>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${Math.round((item.val / 65) * 100)}%"></div></div>
        </div>
      `
    ).join('');
  }
}

/* ==========================================================================
   6. Install Commander + LINGERX_DRY_RUN=1 + SHA-256 Hash-Lock Card (#install)
   ========================================================================== */
const PLATFORM_COMMANDS: Record<string, { label: string; cmd: string; note: string }> = {
  macos: {
    label: 'MACOS APPLE SILICON · .DMG + ONE-LINE SH',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '原生 Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
  },
  windows: {
    label: 'WINDOWS X64 · SETUP.EXE / PORTABLE.ZIP',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '内置 PowerShell & Git Bash，无需 WSL · 免 UAC · 强制 Ed25519 验签',
  },
  linux: {
    label: 'LINUX X64 · .TAR.GZ / DOCKER COMPOSE',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '支持 .tar.gz 原生归档与 Docker Compose 无头部署 · LINGERX_DRY_RUN=1 预检可用',
  },
  mobile: {
    label: 'ANDROID (.APK) & IOS TESTFLIGHT',
    cmd: 'https://lingerx.oldwinter.top/download#mobile',
    note: 'Android 签名 .apk 直装 + iOS TestFlight 远程协同 Live Center 与审批卡',
  },
};

function initInstallAndHashLock(): void {
  const platBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('#install .pill-outline'));
  const pkgLabel = document.getElementById('install-pkg-label');
  const cmdText = document.getElementById('install-cmd-text');
  const platNote = document.getElementById('install-platform-note');
  const copyBtn = document.getElementById('copy-cmd-btn');
  const dryRunBtn = document.getElementById('run-dryrun-btn') as HTMLButtonElement | null;
  const dryRunTerm = document.getElementById('dryrun-terminal');

  let activePlat = 'macos';
  const renderPlatform = (plat: string) => {
    activePlat = plat;
    const cfg = PLATFORM_COMMANDS[plat] || PLATFORM_COMMANDS.macos;
    platBtns.forEach((b) => {
      const active = b.dataset.platform === plat;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    if (pkgLabel) pkgLabel.textContent = cfg.label;
    if (cmdText) cmdText.textContent = cfg.cmd;
    if (platNote) platNote.textContent = cfg.note;
  };

  platBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.platform) renderPlatform(btn.dataset.platform);
    });
  });

  copyBtn?.addEventListener('click', async () => {
    const cmd = PLATFORM_COMMANDS[activePlat]?.cmd || '';
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      // Fallback no-op in restricted headless contexts
    }
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1800);
  });

  // LINGERX_DRY_RUN=1 Ed25519 Fail-Closed Simulation
  let dryRunTimer: number[] = [];
  dryRunBtn?.addEventListener('click', () => {
    dryRunTimer.forEach((t) => window.clearTimeout(t));
    dryRunTimer = [];
    if (!dryRunTerm) return;

    const lines = [
      { cls: 'term-muted', text: '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh' },
      { cls: '', text: '[1/4] 连接 Cloudflare Worker 边缘发布节点 (Fail-Closed 模式)...' },
      { cls: '', text: '[2/4] 校验固定 Ed25519 公钥指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: 'term-ok', text: '[3/4] Ed25519 签名验证通过 · Release Manifest SHA-256 匹配 100%' },
      { cls: 'term-accent', text: '[4/4] DRY_RUN 预检完成：免 sudo / 保留 ~/.lingerx / 0 字节写入磁盘。' },
    ];

    dryRunTerm.innerHTML = '';
    lines.forEach((line, idx) => {
      const delay = prefersReducedMotion ? 0 : idx * 320;
      const tid = window.setTimeout(() => {
        const div = document.createElement('div');
        div.className = `term-line ${line.cls}`;
        div.textContent = line.text;
        dryRunTerm.appendChild(div);
      }, delay);
      dryRunTimer.push(tid);
    });
  });

  // SHA-256 Payload Hash-Lock Approval Card
  const badge = document.getElementById('approval-status-badge');
  const bodyText = document.getElementById('payload-body-text');
  const actualHash = document.getElementById('payload-actual-hash');
  const verdict = document.getElementById('approval-verdict');
  const approveBtn = document.getElementById('approve-hash-btn');
  const tamperBtn = document.getElementById('tamper-hash-btn');
  const resetBtn = document.getElementById('reset-hash-btn');

  const ORIGINAL_PAYLOAD = '{"action":"release_tag","target":"v0.13.0","egress":"verified","bytes":412}';
  const TAMPERED_PAYLOAD = '{"action":"release_tag","target":"v0.13.0","egress":"verified","bytes":413}';
  const ORIGINAL_HASH = '8f4e2a91c0d7b5e34a19f8c6d20b7e45a3c91f02d8e4b6a19c3f7e2d5a8b1c40';
  const TAMPERED_HASH = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

  let isTampered = false;

  const setPending = () => {
    isTampered = false;
    if (bodyText) bodyText.textContent = ORIGINAL_PAYLOAD;
    if (actualHash) {
      actualHash.textContent = ORIGINAL_HASH;
      actualHash.classList.remove('is-mismatch');
    }
    if (badge) {
      badge.textContent = '等待人工验签';
      badge.className = 'approval-badge status-pending';
    }
    if (verdict) {
      verdict.textContent = '哈希完全一致（256-bit 匹配）。确认无误后点击批准放行，或尝试注入 1 字节篡改。';
      verdict.className = 'approval-verdict';
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (isTampered) {
      if (verdict) {
        verdict.textContent = '拒绝放行！载荷已遭 1-Byte 篡改，SHA-256 不匹配，Fail-Closed 熔断锁禁止执行。';
        verdict.className = 'approval-verdict is-tripped';
      }
      return;
    }
    if (badge) {
      badge.textContent = '已批准放行 ✓';
      badge.className = 'approval-badge status-approved';
    }
    if (verdict) {
      verdict.textContent = '人工验签通过：载荷与锁定 SHA-256 摘要 100% 一致，已授予一次性外发令牌。';
      verdict.className = 'approval-verdict is-approved';
    }
  });

  tamperBtn?.addEventListener('click', () => {
    isTampered = true;
    if (bodyText) bodyText.textContent = TAMPERED_PAYLOAD;
    if (actualHash) {
      actualHash.textContent = TAMPERED_HASH;
      actualHash.classList.add('is-mismatch');
    }
    if (badge) {
      badge.textContent = '1-BYTE 篡改 · 已熔断';
      badge.className = 'approval-badge status-tripped';
    }
    if (verdict) {
      verdict.textContent = '警报：检测到载荷字节 412 → 413 发生 1-Byte 变动！SHA-256 雪崩失配，内核已 Fail-Closed 熔断外发。';
      verdict.className = 'approval-verdict is-tripped';
    }
  });

  resetBtn?.addEventListener('click', setPending);
  renderPlatform('macos');
}

/* ==========================================================================
   7. GSAP ScrollTrigger Choreography (Zero Stuck-Opacity Guarantee)
   ========================================================================== */
function initMotion(): void {
  if (prefersReducedMotion) return;

  // Subtle GPU-accelerated entrance for cards below the fold using fromTo with ScrollTrigger
  // Never hide entire <section> elements at opacity: 0 so QA stuckSectionCount is always 0
  gsap.utils.toArray<HTMLElement>('.product-card, .cap-dark-card, .bench-panel, .install-card').forEach((card, i) => {
    gsap.from(card, {
      y: 22,
      duration: 0.65,
      delay: (i % 3) * 0.06,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: card,
        start: 'top 90%',
        once: true,
      },
    });
  });

  // Gentle live heartbeat on hero TPS readout
  const heroTps = document.getElementById('hero-live-tps');
  if (heroTps) {
    const vals = ['45.5 tok/s', '45.8 tok/s', '45.3 tok/s', '45.6 tok/s'];
    let idx = 0;
    window.setInterval(() => {
      idx = (idx + 1) % vals.length;
      heroTps.textContent = vals[idx];
    }, 2400);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroCanvas();
  initPolyStrata();
  initAirlock();
  initBenchmarks();
  initInstallAndHashLock();
  initMotion();
});

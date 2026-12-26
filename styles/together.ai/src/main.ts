import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================================
 * 1. STICKY NAV POLARITY FLIP & MOBILE DRAWER
 * ========================================================================= */
function initNav(): void {
  const nav = document.getElementById('tgNav');
  const hero = document.getElementById('hero');
  const menuBtn = document.getElementById('tgMenuBtn');
  const drawer = document.getElementById('tgMobileDrawer');

  if (nav && hero) {
    const updateNavTheme = () => {
      const heroBottom = hero.getBoundingClientRect().bottom;
      nav.setAttribute('data-theme', heroBottom <= 104 ? 'light' : 'dark');
    };
    updateNavTheme();
    window.addEventListener('scroll', updateNavTheme, { passive: true });
    window.addEventListener('resize', updateNavTheme, { passive: true });
  }

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const isOpen = !drawer.hidden;
      drawer.hidden = isOpen;
      menuBtn.setAttribute('aria-expanded', String(!isOpen));
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.hidden = true;
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

/* =========================================================================
 * 2. HERO 60FPS CANVAS 2D — TOGETHER AI 3-STOP SPECTRAL RIBBON
 *    Fixed stops: #fc4c02 (orange) -> #ef2cc1 (magenta) -> #bdbbff (periwinkle)
 * ========================================================================= */
function initHeroRibbonCanvas(): void {
  const canvas = document.getElementById('heroRibbonCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let t = 0;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize);

  const particles = Array.from({ length: 26 }, (_, i) => ({
    u: i / 26,
    speed: 0.0018 + (i % 5) * 0.0005,
    strand: i % 5,
    size: 2.2 + (i % 3) * 1.1,
  }));

  const drawFrame = (time: number) => {
    ctx.clearRect(0, 0, width, height);

    // Subtle coordinate grid on #010120
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;
    const step = 42;
    for (let x = step; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = step; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // 3-stop fixed brand gradient: orange -> magenta -> periwinkle
    const grad = ctx.createLinearGradient(width * 0.08, height * 0.15, width * 0.92, height * 0.85);
    grad.addColorStop(0, '#fc4c02');
    grad.addColorStop(0.5, '#ef2cc1');
    grad.addColorStop(1, '#bdbbff');

    const strandCount = 14;
    const centerY = height * 0.5;
    const ampY = height * 0.24;

    // Translucent ribbon sheet layers
    for (let s = 0; s < strandCount; s++) {
      const ratio = s / (strandCount - 1);
      const phase = time * 0.85 + ratio * 1.45;
      const offsetY = (ratio - 0.5) * height * 0.28;

      ctx.beginPath();
      const segments = 64;
      for (let i = 0; i <= segments; i++) {
        const u = i / segments;
        const x = width * (0.04 + u * 0.92);
        const wave1 = Math.sin(u * Math.PI * 2.1 + phase) * ampY * (0.55 + ratio * 0.45);
        const wave2 = Math.cos(u * Math.PI * 3.4 - time * 0.6 + ratio * 2.2) * (ampY * 0.28);
        const y = centerY + offsetY * Math.sin(u * Math.PI) + wave1 * 0.65 + wave2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.strokeStyle = grad;
      ctx.globalAlpha = 0.18 + Math.sin(ratio * Math.PI) * 0.58;
      ctx.lineWidth = s === 6 || s === 7 ? 3.2 : 1.45;
      ctx.stroke();
    }

    // Broad glowing ribbon fill band
    ctx.beginPath();
    const segs = 56;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const x = width * (0.04 + u * 0.92);
      const y = centerY + Math.sin(u * Math.PI * 2.1 + time * 0.85 + 0.5) * ampY * 0.52 - 34 * Math.sin(u * Math.PI);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let i = segs; i >= 0; i--) {
      const u = i / segs;
      const x = width * (0.04 + u * 0.92);
      const y = centerY + Math.sin(u * Math.PI * 2.1 + time * 0.85 + 1.1) * ampY * 0.58 + 38 * Math.sin(u * Math.PI);
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.16;
    ctx.fill();

    // Token pulse particles along the ribbon
    ctx.globalAlpha = 1;
    for (const p of particles) {
      if (!prefersReducedMotion) {
        p.u = (p.u + p.speed) % 1;
      }
      const ratio = p.strand / 4;
      const phase = time * 0.85 + ratio * 1.45;
      const x = width * (0.04 + p.u * 0.92);
      const wave1 = Math.sin(p.u * Math.PI * 2.1 + phase) * ampY * (0.55 + ratio * 0.45);
      const wave2 = Math.cos(p.u * Math.PI * 3.4 - time * 0.6 + ratio * 2.2) * (ampY * 0.28);
      const offsetY = (ratio - 0.5) * height * 0.22;
      const y = centerY + offsetY * Math.sin(p.u * Math.PI) + wave1 * 0.65 + wave2;

      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.u < 0.33 ? '#fc4c02' : p.u < 0.68 ? '#ef2cc1' : '#c8f6f9';
      ctx.fill();
    }
  };

  drawFrame(0.6);

  if (!prefersReducedMotion) {
    const loop = () => {
      t += 0.016;
      drawFrame(t);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}

/* =========================================================================
 * 3. MODULE 1: POLYSTRATA MOE + BASINKV LIVE ROUTER (#polystrata)
 * ========================================================================= */
interface PolyTier {
  id: string;
  modelLabel: string;
  badge: string;
  baseTok: number;
  boostTok?: number;
  rangeDesc: string;
  boostDesc?: string;
  vramPct: number;
  vramText: string;
  ramPct: number;
  ramText: string;
  nvmePct: number;
  nvmeText: string;
  hwSpec: string;
  ctxSpec: string;
  supportsDflash: boolean;
  hotCount: number;
  warmCount: number;
  coldCount: number;
}

const POLY_TIERS: Record<string, PolyTier> = {
  '8gb': {
    id: '8gb',
    modelLabel: 'MODEL: QWEN4-35B-A3B · BASINKV 128K SPARSE',
    badge: '8 GB VRAM',
    baseTok: 88.4,
    rangeDesc: '实测区间：82–94 tok/s @ 128K 上下文',
    vramPct: 72,
    vramText: '6.8 GB / 8 GB (72%)',
    ramPct: 22,
    ramText: '14.4 GB · 系统内存协同 (22%)',
    nvmePct: 6,
    nvmeText: 'NVMe 零阻塞按需预取 (6%)',
    hwSpec: '消费级 8 GB 显卡 + 32 GB RAM',
    ctxSpec: '128K (BasinKV 稀疏卸载)',
    supportsDflash: false,
    hotCount: 5,
    warmCount: 3,
    coldCount: 2,
  },
  '12gb': {
    id: '12gb',
    modelLabel: 'MODEL: QWEN3.8-FLASH-NEXT 125B · POLYSTRATA 3-TIER',
    badge: '12 GB · 125B',
    baseTok: 45.5,
    rangeDesc: '实测稳定：45.5 tok/s · RTX 3060 12 GB + 64 GB RAM',
    vramPct: 48,
    vramText: '11.4 GB / 12 GB 热专家驻留 (48%)',
    ramPct: 38,
    ramText: '46.2 GB / 64 GB 温专家协同 (38%)',
    nvmePct: 14,
    nvmeText: '冷专家 NVMe 零阻塞直调 (14%)',
    hwSpec: 'RTX 3060 12 GB + 64 GB RAM',
    ctxSpec: '128K Claude 级 125B 本地推理',
    supportsDflash: false,
    hotCount: 4,
    warmCount: 4,
    coldCount: 3,
  },
  '24gb': {
    id: '24gb',
    modelLabel: 'MODEL: QWEN4 / FLASH-NEXT · RTX 4090 D 24 GB @ 256K',
    badge: '24 GB · 4090 D',
    baseTok: 191.0,
    boostTok: 399.0,
    rangeDesc: '实测区间：131–191 tok/s @ 256K（可开启 DFlash2）',
    boostDesc: '已开启 DFlash2 投机解码 · 实测峰值 399 tok/s @ 256K',
    vramPct: 86,
    vramText: '22.4 GB / 24 GB 高速驻留 (86%)',
    ramPct: 11,
    ramText: '18.6 GB / 64 GB 温专家镜像 (11%)',
    nvmePct: 3,
    nvmeText: '冷专家按需归档 (3%)',
    hwSpec: 'NVIDIA RTX 4090 D 24 GB + 64 GB RAM',
    ctxSpec: '256K (BasinKV + DFlash2 投机解码)',
    supportsDflash: true,
    hotCount: 7,
    warmCount: 2,
    coldCount: 1,
  },
  'm5': {
    id: 'm5',
    modelLabel: 'MODEL: UNIFIED MEMORY · APPLE M5 ULTRA @ 256K',
    badge: 'APPLE M5 ULTRA',
    baseTok: 105.0,
    rangeDesc: '实测稳定：105 tok/s @ 256K 统一内存高带宽',
    vramPct: 80,
    vramText: 'Unified GPU 共享池 · 高带宽直通 (80%)',
    ramPct: 18,
    ramText: 'Metal 温专家驻留池 (18%)',
    nvmePct: 2,
    nvmeText: 'APFS 冷权重按需映射 (2%)',
    hwSpec: 'Apple M5 Ultra 统一内存架构',
    ctxSpec: '256K (BasinKV 稀疏卸载)',
    supportsDflash: false,
    hotCount: 6,
    warmCount: 3,
    coldCount: 1,
  },
};

function initPolyStrata(): void {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-tier]'));
  const dflashToggle = document.getElementById('dflashToggle') as HTMLInputElement | null;
  const dflashWrap = document.getElementById('dflashWrap');
  const modelLabel = document.getElementById('polyModelLabel');
  const tierBadge = document.getElementById('polyTierBadge');
  const tokVal = document.getElementById('polyTokVal');
  const rangeDesc = document.getElementById('polyRangeDesc');
  const vramText = document.getElementById('polyVramText');
  const ramText = document.getElementById('polyRamText');
  const nvmeText = document.getElementById('polyNvmeText');
  const vramBar = document.getElementById('polyVramBar');
  const ramBar = document.getElementById('polyRamBar');
  const nvmeBar = document.getElementById('polyNvmeBar');
  const hwSpec = document.getElementById('polyHwSpec');
  const ctxSpec = document.getElementById('polyCtxSpec');
  const canvas = document.getElementById('polyCanvas') as HTMLCanvasElement | null;

  let activeTier = POLY_TIERS['8gb'];
  let dflashOn = false;
  const speedObj = { val: activeTier.baseTok };

  const applyTier = (tierId: string) => {
    const tier = POLY_TIERS[tierId] || POLY_TIERS['8gb'];
    activeTier = tier;

    tabs.forEach((btn) => {
      const isAct = btn.dataset.tier === tier.id;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });

    if (dflashToggle && dflashWrap) {
      dflashToggle.disabled = !tier.supportsDflash;
      dflashWrap.classList.toggle('is-disabled', !tier.supportsDflash);
      if (!tier.supportsDflash) {
        dflashToggle.checked = false;
        dflashOn = false;
      } else {
        dflashToggle.checked = dflashOn;
      }
    }

    const targetTok = tier.supportsDflash && dflashOn && tier.boostTok ? tier.boostTok : tier.baseTok;
    if (modelLabel) modelLabel.textContent = tier.modelLabel;
    if (tierBadge) tierBadge.textContent = dflashOn && tier.supportsDflash ? `${tier.badge} · DFLASH2` : tier.badge;
    if (rangeDesc) rangeDesc.textContent = dflashOn && tier.boostDesc ? tier.boostDesc : tier.rangeDesc;
    if (vramText) vramText.textContent = tier.vramText;
    if (ramText) ramText.textContent = tier.ramText;
    if (nvmeText) nvmeText.textContent = tier.nvmeText;
    if (vramBar) vramBar.style.width = `${tier.vramPct}%`;
    if (ramBar) ramBar.style.width = `${tier.ramPct}%`;
    if (nvmeBar) nvmeBar.style.width = `${tier.nvmePct}%`;
    if (hwSpec) hwSpec.textContent = tier.hwSpec;
    if (ctxSpec) ctxSpec.textContent = tier.ctxSpec;

    if (tokVal) {
      if (prefersReducedMotion) {
        speedObj.val = targetTok;
        tokVal.textContent = targetTok.toFixed(1);
      } else {
        gsap.to(speedObj, {
          val: targetTok,
          duration: 0.55,
          ease: 'power2.out',
          onUpdate: () => {
            tokVal.textContent = speedObj.val.toFixed(1);
          },
        });
      }
    }
  };

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.tier || '8gb';
      if (id === '24gb') dflashOn = true;
      applyTier(id);
    });
  });

  if (dflashToggle) {
    dflashToggle.addEventListener('change', () => {
      dflashOn = dflashToggle.checked;
      applyTier(activeTier.id);
    });
  }

  applyTier('8gb');

  // Canvas 2D PolyStrata Expert Lanes + BasinKV Sparse Curve
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, r.width);
    h = Math.max(1, r.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let tick = 0;
  const drawPoly = () => {
    ctx.clearRect(0, 0, w, h);

    // Subtle vertical guides
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let x = 36; x < w; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    const lanes = [
      { label: 'HOT · GPU VRAM', y: h * 0.2, color: '#fc4c02', count: activeTier.hotCount, speed: dflashOn ? 2.6 : 1.5 },
      { label: 'WARM · SYS RAM', y: h * 0.44, color: '#ef2cc1', count: activeTier.warmCount, speed: 1.0 },
      { label: 'COLD · NVME', y: h * 0.66, color: '#bdbbff', count: activeTier.coldCount, speed: 0.55 },
    ];

    // Draw routing bus rails and active expert blocks
    lanes.forEach((lane, laneIdx) => {
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.moveTo(16, lane.y);
      ctx.lineTo(w - 16, lane.y);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillText(lane.label, 16, lane.y - 10);

      for (let i = 0; i < lane.count; i++) {
        const travel = ((tick * 0.008 * lane.speed + i / lane.count + laneIdx * 0.17) % 1);
        const bx = 24 + travel * (w - 86);
        const bw = 34;
        const bh = 14;
        ctx.fillStyle = lane.color;
        ctx.globalAlpha = 0.88;
        ctx.fillRect(bx, lane.y - bh / 2, bw, bh);
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#010120';
        ctx.font = '500 9px "JetBrains Mono", monospace';
        ctx.fillText(`E${laneIdx * 8 + i + 1}`, bx + 7, lane.y + 3);
      }
    });

    // Bottom BasinKV Sparse Attention Curve (128K - 256K)
    const baseY = h * 0.91;
    const curveH = h * 0.16;
    ctx.strokeStyle = '#c8f6f9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const pts = 48;
    for (let i = 0; i <= pts; i++) {
      const u = i / pts;
      const x = 16 + u * (w - 32);
      // Basin U-shape: high retention at sink tokens (start) + recent window (end), sparse basin in middle
      const basin = Math.pow(Math.abs(u - 0.48) * 2, 2.2);
      const ripple = Math.sin(u * 14 + tick * 0.06) * 0.07;
      const val = Math.min(1, Math.max(0.14, basin * 0.85 + 0.14 + ripple));
      const y = baseY - val * curveH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = 'rgba(200, 246, 249, 0.12)';
    ctx.lineTo(w - 16, baseY);
    ctx.lineTo(16, baseY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#c8f6f9';
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.fillText(`BASINKV SPARSE KV-CACHE · ${activeTier.id === '24gb' || activeTier.id === 'm5' ? '256K' : '128K'} WINDOW`, 16, h - 8);
  };

  drawPoly();
  if (!prefersReducedMotion) {
    const animate = () => {
      tick += 1;
      drawPoly();
      requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }
}

/* =========================================================================
 * 4. MODULE 2: PRIVACY AIRLOCK 3-SCENARIO SANDBOX + AIR-GAP 0 B LOCK (#airlock)
 * ========================================================================= */
interface AirlockScenario {
  id: string;
  rawHtml: string;
  vaultPairs: Array<{ secret: string; token: string }>;
  maskedHtml: string;
  sseRestored: string;
  localReply: string;
  bytes: string;
}

const AIRLOCK_SCENARIOS: Record<string, AirlockScenario> = {
  apikey: {
    id: 'apikey',
    rawHtml: '请检查生产结算网关日志，使用密钥 <span class="tg-secret-chip">sk_live_lx98f2a4c7d019e3</span> 验证 Webhook 签名并输出修复补丁。',
    vaultPairs: [
      { secret: 'sk_live_lx98f2a4c7d019e3', token: '{{RAM_SECRET_KEY_01}}' },
    ],
    maskedHtml: '请检查生产结算网关日志，使用密钥 <span class="tg-token-chip">{{RAM_SECRET_KEY_01}}</span> 验证 Webhook 签名并输出修复补丁。',
    sseRestored: 'SSE 0.4ms 原位还原：已定位签名验真分支，请将 sk_live_lx98f2a4c7d019e3 注入 Fill-Not-Reveal 金库并启用常时间比对。',
    localReply: 'Air-Gap 本地推理（PolyStrata 125B）：已在纯本地完成签名漏洞诊断，未向任何公网节点发出字节（0 B Outbound）。',
    bytes: '1.42 KB (REDACTED ONLY)',
  },
  ip: {
    id: 'ip',
    rawHtml: '排查内网数据库主节点 <span class="tg-secret-chip">10.24.8.19</span> 与备节点 <span class="tg-secret-chip">10.24.8.23</span> 之间的主从复制延迟抖动。',
    vaultPairs: [
      { secret: '10.24.8.19', token: '{{RAM_PRIV_IP_01}}' },
      { secret: '10.24.8.23', token: '{{RAM_PRIV_IP_02}}' },
    ],
    maskedHtml: '排查内网数据库主节点 <span class="tg-token-chip">{{RAM_PRIV_IP_01}}</span> 与备节点 <span class="tg-token-chip">{{RAM_PRIV_IP_02}}</span> 之间的主从复制延迟抖动。',
    sseRestored: 'SSE 0.3ms 原位还原：建议对 10.24.8.19 → 10.24.8.23 启用 WAL 压缩并检查 5432 端口丢包率。',
    localReply: 'Air-Gap 本地推理（PolyStrata 125B）：已在纯本地生成 10.24.8.19 主从延迟排查脚本，公网出站流量严格保持 0 B。',
    bytes: '1.18 KB (REDACTED ONLY)',
  },
  codename: {
    id: 'codename',
    rawHtml: '为机密硬件计划 <span class="tg-secret-chip">Project-Helios-Q4</span> 整理本周研发里程碑，同步写入本机 Memory Wiki。',
    vaultPairs: [
      { secret: 'Project-Helios-Q4', token: '{{RAM_CODENAME_01}}' },
    ],
    maskedHtml: '为机密硬件计划 <span class="tg-token-chip">{{RAM_CODENAME_01}}</span> 整理本周研发里程碑，同步写入本机 Memory Wiki。',
    sseRestored: 'SSE 0.5ms 原位还原：已整理 Project-Helios-Q4 本周 4 项里程碑并写入 ~/.lingerx/wiki/projects/helios.md。',
    localReply: 'Air-Gap 本地推理（PolyStrata 125B）：已在离线环境汇总 Project-Helios-Q4 里程碑并归档至纯文本知识图谱（0 B Outbound）。',
    bytes: '1.29 KB (REDACTED ONLY)',
  },
};

function initAirlock(): void {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-scenario]'));
  const rawEl = document.getElementById('airlockRaw');
  const vaultEl = document.getElementById('airlockVaultPairs');
  const maskedEl = document.getElementById('airlockMasked');
  const sseEl = document.getElementById('airlockSse');
  const airgapBtn = document.getElementById('airgapBtn');
  const airgapLabel = document.getElementById('airgapLabel');
  const outboundBytes = document.getElementById('outboundBytes');
  const pipeline = document.getElementById('airlockPipeline');
  const bridgeStatus = document.getElementById('bridgeStatus');
  const bridgeArrow = document.getElementById('bridgeArrow');
  const cloudCardTitle = document.getElementById('cloudCardTitle');
  const cloudCardBadge = document.getElementById('cloudCardBadge');
  const restoreTitle = document.getElementById('restoreTitle');
  const replayBtn = document.getElementById('replaySseBtn');
  const processModeTag = document.getElementById('processModeTag');
  const airlockProxyNet = document.getElementById('airlockProxyNet');

  let current = AIRLOCK_SCENARIOS.apikey;
  let airgapOn = false;
  let streamTimer: number | null = null;

  const streamText = (text: string) => {
    if (!sseEl) return;
    if (streamTimer) window.clearInterval(streamTimer);
    if (prefersReducedMotion) {
      sseEl.textContent = text;
      return;
    }
    sseEl.textContent = '';
    let idx = 0;
    streamTimer = window.setInterval(() => {
      idx += 3;
      sseEl.textContent = text.slice(0, idx);
      if (idx >= text.length && streamTimer) {
        window.clearInterval(streamTimer);
        streamTimer = null;
      }
    }, 18);
  };

  const render = () => {
    tabs.forEach((btn) => {
      const act = btn.dataset.scenario === current.id;
      btn.classList.toggle('is-active', act);
      btn.setAttribute('aria-selected', String(act));
    });

    if (rawEl) rawEl.innerHTML = current.rawHtml;
    if (vaultEl) {
      vaultEl.innerHTML = current.vaultPairs
        .map(
          (p) =>
            `<div class="tg-vault-row"><span class="tg-secret-chip">${p.secret}</span><span>→</span><span class="tg-token-chip">${p.token}</span></div>`
        )
        .join('');
    }

    if (pipeline) pipeline.setAttribute('data-airgap', String(airgapOn));
    if (airgapBtn) airgapBtn.setAttribute('aria-pressed', String(airgapOn));
    if (airgapLabel) airgapLabel.textContent = airgapOn ? 'AIR-GAP 0 B LOCK ACTIVE' : 'ENABLE AIR-GAP 0 B LOCK';
    if (outboundBytes) outboundBytes.textContent = airgapOn ? '0 B · ALL PUBLIC ROUTES SEVERED' : current.bytes;
    if (bridgeStatus) bridgeStatus.textContent = airgapOn ? 'HARD LOCK · 0 B BLOCKED' : 'RAM SCRUBBING · ACTIVE';
    if (bridgeArrow) bridgeArrow.textContent = airgapOn ? '✕' : '⇄';
    if (cloudCardTitle) cloudCardTitle.textContent = airgapOn ? 'STAGE 02 · PUBLIC EGRESS BLOCKED' : 'STAGE 02 · CLOUD WIRE PAYLOAD';
    if (cloudCardBadge) cloudCardBadge.textContent = airgapOn ? '0 B OUTBOUND' : 'ZERO SECRET EXPOSURE';
    if (restoreTitle) restoreTitle.textContent = airgapOn ? 'STAGE 03 · 4-PROCESS LOCAL EXECUTION' : 'STAGE 03 · SSE STREAM MILLISECOND RESTORE';
    if (processModeTag) processModeTag.textContent = airgapOn ? 'MODE: AIR-GAPPED 0 B · 4 PROCESSES 100% LOCAL' : 'MODE: HYBRID AIRLOCK · FILL-NOT-REVEAL ACTIVE';
    if (airlockProxyNet) airlockProxyNet.textContent = airgapOn ? '公网硬阻断 · 0 B' : `脱敏占位符 · ${current.bytes.split(' ')[0]} KB`;

    if (maskedEl) {
      maskedEl.innerHTML = airgapOn
        ? '<span class="tg-secret-chip">ERR_AIRGAP_LOCKED</span> 所有公网出站 Socket 已被内核策略阻断（0 B），任务已自动路由至本地 PolyStrata 引擎。'
        : current.maskedHtml;
    }

    streamText(airgapOn ? current.localReply : current.sseRestored);
  };

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      current = AIRLOCK_SCENARIOS[btn.dataset.scenario || 'apikey'] || AIRLOCK_SCENARIOS.apikey;
      render();
    });
  });

  if (airgapBtn) {
    airgapBtn.addEventListener('click', () => {
      airgapOn = !airgapOn;
      render();
    });
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      streamText(airgapOn ? current.localReply : current.sseRestored);
    });
  }

  render();
}

/* =========================================================================
 * 5. MODULE 3: HARDWARE BENCHMARKS TABLE + LOCOMO 95.0% & LINGER BENCHMARK
 * ========================================================================= */
const HARDWARE_BENCHMARKS = [
  { platform: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tok: 41, score: '31.5', equiv: '≈ Gemini 2.5 Pro' },
  { platform: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: 29.9, score: '53.4', equiv: '≈ Claude Sonnet 4.6' },
  { platform: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tok: 30, score: '54.2', equiv: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 50, score: '53.9', equiv: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 68, score: '53.9', equiv: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: 128.5, score: '58.8', equiv: '≈ Claude Opus 4.6' },
];

const LOCOMO_SCORES = [
  { name: 'LingerX Memory Wiki', val: 95.0, label: '95.0%', leader: true },
  { name: 'Zep', val: 94.7, label: '94.7%', leader: false },
  { name: 'Mem0', val: 92.5, label: '92.5%', leader: false },
  { name: 'Hindsight', val: 92.0, label: '92.0%', leader: false },
  { name: 'GPT-4o-mini', val: 72.9, label: '72.9%', leader: false },
  { name: 'OpenAI Memory', val: 52.9, label: '52.9%', leader: false },
];

const LINGER_BENCH = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, label: '55.6% (20/36)', leader: true },
  { name: 'GPT-5.6-Sol', val: 41.7, label: '41.7%', leader: false },
  { name: 'GPT-5.6-Luna', val: 22.2, label: '22.2%', leader: false },
];

function initBenchmarks(): void {
  const tbody = document.getElementById('benchTableBody');
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-filter]'));
  const locomoEl = document.getElementById('locomoBars');
  const lingerEl = document.getElementById('lingerBenchBars');

  const renderTable = (filter: string) => {
    if (!tbody) return;
    const rows = filter === 'all' ? HARDWARE_BENCHMARKS : HARDWARE_BENCHMARKS.filter((r) => r.platform === filter);
    tbody.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, Math.round((r.tok / 128.5) * 100));
        return `
          <tr>
            <td class="tg-hw-name">${r.tier}</td>
            <td><span class="tg-model-code">${r.model}</span></td>
            <td>
              <div class="tg-speed-cell">
                <span class="tg-speed-val">${r.tok} tok/s</span>
                <div class="tg-speed-track"><div class="tg-speed-bar" style="width:${pct}%"></div></div>
              </div>
            </td>
            <td class="tg-score-val">${r.score}</td>
            <td><span class="tg-badge ${r.equiv.includes('Opus') ? 'tg-badge--mint' : 'tg-badge--neutral'}">${r.equiv}</span></td>
          </tr>
        `;
      })
      .join('');
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => {
        const act = b.dataset.filter === f;
        b.classList.toggle('is-active', act);
        b.setAttribute('aria-selected', String(act));
      });
      renderTable(f);
    });
  });

  renderTable('all');

  const renderBars = (el: HTMLElement | null, items: typeof LOCOMO_SCORES) => {
    if (!el) return;
    el.innerHTML = items
      .map(
        (item) => `
        <div class="tg-bar-row ${item.leader ? 'is-leader' : ''}">
          <div class="tg-bar-row__meta">
            <span class="tg-bar-row__name">${item.name}</span>
            <span class="tg-bar-row__val">${item.label}</span>
          </div>
          <div class="tg-bar-row__track">
            <div class="tg-bar-row__fill" style="width:${item.val}%"></div>
          </div>
        </div>
      `
      )
      .join('');
  };

  renderBars(locomoEl, LOCOMO_SCORES);
  renderBars(lingerEl, LINGER_BENCH);
}

/* =========================================================================
 * 6. MODULE 4: INSTALL COMMANDER + ED25519 DRY-RUN + SHA-256 APPROVAL CARD
 * ========================================================================= */
const PLATFORMS: Record<string, { meta: string; cmd: string }> = {
  macos: {
    meta: 'MACOS APPLE SILICON (.DMG) · 免 SUDO · 升级保留 ~/.LINGERX',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    meta: 'WINDOWS X64 (SETUP.EXE / PORTABLE.ZIP) · 内置 POWERSHELL & GIT BASH · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    meta: 'LINUX X64 (.TAR.GZ / DOCKER COMPOSE) · 强制 SHA-256 与 ED25519 验签',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    meta: 'ANDROID (.APK) & IOS TESTFLIGHT · 配对本机 LIVE CENTER 远程审批',
    cmd: 'lingerx pair --mobile --verify-ed25519 # Android APK / iOS TestFlight',
  },
};

function initInstallAndApproval(): void {
  const platBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-platform]'));
  const platMeta = document.getElementById('platPackageInfo');
  const cmdText = document.getElementById('installCmdText');
  const copyBtn = document.getElementById('copyCmdBtn');
  const dryRunBtn = document.getElementById('runDryRunBtn');
  const dryRunOutput = document.getElementById('dryRunOutput');

  let currentPlat = 'macos';

  const setPlatform = (plat: string) => {
    currentPlat = plat;
    const data = PLATFORMS[plat] || PLATFORMS.macos;
    platBtns.forEach((btn) => {
      const act = btn.dataset.platform === plat;
      btn.classList.toggle('is-active', act);
      btn.setAttribute('aria-selected', String(act));
    });
    if (platMeta) platMeta.textContent = data.meta;
    if (cmdText) cmdText.textContent = data.cmd;
  };

  platBtns.forEach((btn) => {
    btn.addEventListener('click', () => setPlatform(btn.dataset.platform || 'macos'));
  });
  setPlatform('macos');

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const cmd = PLATFORMS[currentPlat].cmd;
      try {
        await navigator.clipboard.writeText(cmd);
      } catch {
        // Clipboard fallback not needed in headless
      }
      copyBtn.textContent = 'COPIED ✓';
      window.setTimeout(() => {
        copyBtn.textContent = 'COPY COMMAND';
      }, 1600);
    });
  }

  // LINGERX_DRY_RUN=1 Ed25519 Fail-Closed Verification Animation
  const dryRunLines = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[preflight] Dry-run enabled (zero side-effects, preserves ~/.lingerx)',
    '[edge-sig] Fetching manifest.json + manifest.sig from Cloudflare Worker...',
    '[ed25519]  Pinned pubkey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
    '[ed25519]  Signature verify (Fail-Closed): VALID ✓',
    '[sha256]   Binary checksum match: 100% VERIFIED ✓',
    '[ready]    v0.13.0 ready for privilege-free install (no sudo / no UAC).',
  ];

  let dryTimer: number | null = null;
  const playDryRun = () => {
    if (!dryRunOutput) return;
    if (dryTimer) window.clearInterval(dryTimer);
    if (prefersReducedMotion) {
      dryRunOutput.textContent = dryRunLines.join('\n');
      return;
    }
    dryRunOutput.textContent = '';
    let i = 0;
    dryTimer = window.setInterval(() => {
      dryRunOutput.textContent += (i === 0 ? '' : '\n') + dryRunLines[i];
      i += 1;
      if (i >= dryRunLines.length && dryTimer) {
        window.clearInterval(dryTimer);
        dryTimer = null;
      }
    }, 180);
  };

  if (dryRunOutput) {
    dryRunOutput.textContent = dryRunLines.join('\n');
  }
  if (dryRunBtn) {
    dryRunBtn.addEventListener('click', playDryRun);
  }

  // SHA-256 Payload Hash-Lock Approval Card
  const card = document.getElementById('approvalCard');
  const pill = document.getElementById('approvalStatusPill');
  const preview = document.getElementById('payloadPreviewText');
  const currentHash = document.getElementById('currentHash');
  const feedback = document.getElementById('approvalFeedback');
  const approveBtn = document.getElementById('approveBtn');
  const tamperBtn = document.getElementById('tamperBtn');
  const resetBtn = document.getElementById('resetApprovalBtn');

  const CLEAN_PAYLOAD = '{"release":"v0.13.0","locomo":"95.0%","airgap":"verified"}';
  const TAMPERED_PAYLOAD = '{"release":"v0.13.0","locomo":"95.0%","airgap":"verifieD"}';
  const CLEAN_HASH = '9f84c2a17b3e0d54f8c12e6a40b719d3e5f8a21c6b4d90e1f2a384c7d5e90b12';
  const TAMPERED_HASH = '4a11e90cf6d28371ab04c8f291e7730c18d44f69a2c0e3118b7e50d21a66f9e4';

  const setApprovalState = (state: 'pending' | 'approved' | 'tampered') => {
    if (!card || !pill || !preview || !currentHash || !feedback) return;
    card.setAttribute('data-state', state);
    if (state === 'pending') {
      pill.textContent = 'AWAITING APPROVAL';
      preview.textContent = CLEAN_PAYLOAD;
      currentHash.textContent = CLEAN_HASH;
      feedback.textContent = '哈希一致 · 等待人工点击批准放行，或点击右侧模拟 1 字节篡改触发熔断。';
    } else if (state === 'approved') {
      pill.textContent = 'DISPATCHED · SHA-256 LOCKED ✓';
      preview.textContent = CLEAN_PAYLOAD;
      currentHash.textContent = CLEAN_HASH;
      feedback.textContent = '已放行：载荷字节与锁定 SHA-256 100% 匹配，经 Fill-Not-Reveal 金库签名发送成功。';
    } else {
      pill.textContent = 'FAIL-CLOSED CIRCUIT BROKEN ✕';
      preview.textContent = TAMPERED_PAYLOAD;
      currentHash.textContent = TAMPERED_HASH;
      feedback.textContent = '熔断拦截：检测到 1 字节篡改（"d" → "D"），SHA-256 雪崩失配，外发请求已立即终止且零字节出站。';
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (card?.getAttribute('data-state') === 'tampered') {
      if (feedback) feedback.textContent = '拒绝放行：当前载荷处于 SHA-256 篡改熔断状态，请先 RESET 校验洁净载荷。';
      return;
    }
    setApprovalState('approved');
  });
  tamperBtn?.addEventListener('click', () => setApprovalState('tampered'));
  resetBtn?.addEventListener('click', () => setApprovalState('pending'));
}

/* =========================================================================
 * 7. GSAP + SCROLLTRIGGER REVEAL CHOREOGRAPHY (Never stalls at opacity: 0)
 * ========================================================================= */
function initScrollChoreography(): void {
  if (prefersReducedMotion) return;

  const blocks = gsap.utils.toArray<HTMLElement>('.tg-reveal');
  blocks.forEach((el) => {
    gsap.fromTo(
      el,
      { y: 20, opacity: 0.96 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initHeroRibbonCanvas();
  initPolyStrata();
  initAirlock();
  initBenchmarks();
  initInstallAndApproval();
  initScrollChoreography();
});

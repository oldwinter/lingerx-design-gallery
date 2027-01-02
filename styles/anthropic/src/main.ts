import './styles.css';
import { mountCanvasLoop, prefersReducedMotion as isReducedMotion } from '@shared/motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   1. Hero Canvas: Archival Engraving + Warm Paper Collage Physics (60fps)
   -------------------------------------------------------------------------- */
function initHeroCanvas(): void {
  const canvas = document.getElementById('heroCollageCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let paused = isReducedMotion();
  let t = 0;

  interface Scrap {
    x: number;
    y: number;
    w: number;
    h: number;
    angle: number;
    va: number;
    vy: number;
    color: string;
    kind: 'rect' | 'ring' | 'grid';
  }

  const palette = ['#d79a6c', '#d9b44a', '#6f8b74', '#c45d44', '#e8e6dc'];
  const scraps: Scrap[] = Array.from({ length: 16 }, (_, i) => ({
    x: ((i * 197 + 80) % 1000) / 1000,
    y: ((i * 263 + 120) % 1000) / 1000,
    w: 44 + (i % 5) * 24,
    h: 32 + ((i + 2) % 4) * 22,
    angle: ((i % 7) - 3) * 0.14,
    va: (i % 2 === 0 ? 1 : -1) * 0.00055,
    vy: 0.00012 + (i % 3) * 0.00008,
    color: palette[i % palette.length],
    kind: i % 4 === 0 ? 'ring' : i % 3 === 0 ? 'grid' : 'rect',
  }));

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || 540;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();

  const pauseBtn = document.getElementById('heroPauseBtn');
  const pauseIcon = document.getElementById('heroPauseIcon');
  const syncPauseBtn = () => {
    pauseBtn?.setAttribute('aria-pressed', String(paused));
    if (pauseIcon) pauseIcon.textContent = paused ? '▶' : '❚❚';
  };
  syncPauseBtn();

  const drawFrame = () => {
    ctx.fillStyle = '#141413';
    ctx.fillRect(0, 0, width, height);

    // Archival engraving topographic contour lines
    ctx.lineWidth = 1;
    for (let row = 0; row < 12; row++) {
      ctx.beginPath();
      const baseY = (height / 11) * row;
      ctx.strokeStyle = row % 3 === 0 ? 'rgba(250, 249, 245, 0.11)' : 'rgba(176, 174, 165, 0.06)';
      for (let x = 0; x <= width; x += 24) {
        const wave =
          Math.sin(x * 0.0045 + t * 0.7 + row * 0.55) * 18 +
          Math.cos(x * 0.002 - t * 0.4 + row) * 10;
        if (x === 0) ctx.moveTo(x, baseY + wave);
        else ctx.lineTo(x, baseY + wave);
      }
      ctx.stroke();
    }

    // Editorial paper scraps (where brand-free chrome lets collage artwork carry warm color)
    for (const s of scraps) {
      const px = s.x * width;
      const py = ((s.y + (prefersReducedMotion ? 0 : t * s.vy * 40)) % 1.18 - 0.09) * height;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(s.angle + (prefersReducedMotion ? 0 : Math.sin(t + s.x * 6) * 0.06));
      ctx.globalAlpha = 0.24;

      if (s.kind === 'ring') {
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, s.w * 0.48, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, s.w * 0.24, 0, Math.PI * 2);
        ctx.stroke();
      } else if (s.kind === 'grid') {
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 0.9;
        ctx.strokeRect(-s.w / 2, -s.h / 2, s.w, s.h);
        for (let gx = -s.w / 2 + 12; gx < s.w / 2; gx += 12) {
          ctx.beginPath();
          ctx.moveTo(gx, -s.h / 2);
          ctx.lineTo(gx, s.h / 2);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = s.color;
        ctx.fillRect(-s.w / 2, -s.h / 2, s.w, s.h);
      }
      ctx.restore();
    }

    // Fine vertical index hairlines
    ctx.strokeStyle = 'rgba(250, 249, 245, 0.05)';
    for (let i = 1; i < 6; i++) {
      const gx = (width / 6) * i;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, height);
      ctx.stroke();
    }
  };

  const heroLoop = mountCanvasLoop(
    canvas,
    ({ isStatic }) => {
      if (!isStatic) t += 0.012;
      drawFrame();
    },
    { onResize: resize, paused }
  );

  pauseBtn?.addEventListener('click', () => {
    paused = !paused;
    syncPauseBtn();
    heroLoop.setPaused(paused);
  });
}

/* --------------------------------------------------------------------------
   2. Module 1: PolyStrata MoE + BasinKV Real-Time Router (#polystrata)
   -------------------------------------------------------------------------- */
interface PolyTier {
  id: string;
  title: string;
  model: string;
  hwSpec: string;
  ctxSpec: string;
  splitSpec: string;
  baseSpeed: number;
  dflashSpeed: number;
  supportsDflash: boolean;
  hotRatio: number;
  warmRatio: number;
  coldRatio: number;
  ctxK: number;
  desc: string;
}

const POLY_TIERS: Record<string, PolyTier> = {
  '8gb': {
    id: '8gb',
    title: 'STRATA TOPOLOGY · QWEN4-35B-A3B · 128K BASINKV',
    model: 'Qwen4-35B-A3B',
    hwSpec: '8 GB VRAM 消费级显卡',
    ctxSpec: '128K 稀疏卸载 (82–94 tok/s)',
    splitSpec: '62% Hot / 28% Warm / 10% Cold',
    baseSpeed: 88.4,
    dflashSpeed: 94.0,
    supportsDflash: false,
    hotRatio: 0.62,
    warmRatio: 0.28,
    coldRatio: 0.1,
    ctxK: 128,
    desc: 'Qwen4-35B-A3B 在消费级 8 GB 显存下由 BasinKV 稀疏卸载稳跑 128K 长上下文，实测吞吐 82–94 tok/s，零云端费用。',
  },
  '12gb': {
    id: '12gb',
    title: 'STRATA TOPOLOGY · 125B QWEN3.8-FLASH-NEXT · 3-TIER MOE',
    model: 'Qwen3.8-Flash-Next (125B)',
    hwSpec: 'RTX 3060 12 GB + 64 GB RAM',
    ctxSpec: '128K 三级热温冷专家协同',
    splitSpec: '34% Hot / 52% Warm / 14% Cold',
    baseSpeed: 45.5,
    dflashSpeed: 45.5,
    supportsDflash: false,
    hotRatio: 0.34,
    warmRatio: 0.52,
    coldRatio: 0.14,
    ctxK: 128,
    desc: '消费级 RTX 3060 12 GB + 64 GB RAM 即可运行 125B Claude 级旗舰模型，实测 45.5 tok/s；热专家驻留 VRAM，温专家协同内存，冷专家 NVMe 零阻塞调入。',
  },
  '24gb': {
    id: '24gb',
    title: 'STRATA TOPOLOGY · RTX 4090 D 24 GB · 256K + DFLASH2',
    model: 'Qwen4-35B-A3B + DFlash2',
    hwSpec: 'RTX 4090 D 24 GB + 64 GB RAM',
    ctxSpec: '256K 稀疏长上下文 (131–191 tok/s)',
    splitSpec: '82% Hot / 14% Warm / 4% Cold',
    baseSpeed: 191.0,
    dflashSpeed: 399.0,
    supportsDflash: true,
    hotRatio: 0.82,
    warmRatio: 0.14,
    coldRatio: 0.04,
    ctxK: 256,
    desc: 'RTX 4090 D 24 GB 在 256K 超长上下文下达 131–191 tok/s；开启 DFlash2 投机解码后吞吐直接飙升至峰值 399 tok/s。',
  },
  m5: {
    id: 'm5',
    title: 'STRATA TOPOLOGY · APPLE M5 ULTRA · 256K UNIFIED',
    model: 'Qwen4-35B-A3B (MLX/Metal)',
    hwSpec: 'Apple M5 Ultra 统一内存',
    ctxSpec: '256K 全程稳定 105 tok/s',
    splitSpec: '90% Unified / 10% BasinKV',
    baseSpeed: 105.0,
    dflashSpeed: 105.0,
    supportsDflash: false,
    hotRatio: 0.9,
    warmRatio: 0.08,
    coldRatio: 0.02,
    ctxK: 256,
    desc: 'Apple M5 Ultra 统一内存架构配合 BasinKV 稀疏注意力卸载，在 256K 上下文下持续稳定输出 105 tok/s。',
  },
};

function initPolyStrata(): void {
  const canvas = document.getElementById('polyCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let activeTier = POLY_TIERS['8gb'];
  let dflashOn = true;
  let phase = 0;

  const titleEl = document.getElementById('polyCanvasTitle');
  const speedEl = document.getElementById('polySpeedVal');
  const descEl = document.getElementById('polyHardwareDesc');
  const modelEl = document.getElementById('polyModelChip');
  const hwEl = document.getElementById('polyHwSpec');
  const ctxEl = document.getElementById('polyCtxSpec');
  const splitEl = document.getElementById('polySplitSpec');
  const dflashBtn = document.getElementById('dflashToggleBtn');
  const dflashLabel = document.getElementById('dflashLabel');

  const speedProxy = { value: activeTier.baseSpeed };

  const targetSpeed = () =>
    activeTier.supportsDflash && dflashOn ? activeTier.dflashSpeed : activeTier.baseSpeed;

  const syncUi = () => {
    if (titleEl) titleEl.textContent = activeTier.title;
    if (descEl) descEl.textContent = activeTier.desc;
    if (modelEl) modelEl.textContent = activeTier.model;
    if (hwEl) hwEl.textContent = activeTier.hwSpec;
    if (ctxEl) ctxEl.textContent = activeTier.ctxSpec;
    if (splitEl) splitEl.textContent = activeTier.splitSpec;
    if (dflashLabel) {
      dflashLabel.textContent = activeTier.supportsDflash
        ? `DFlash2 投机解码：${dflashOn ? '开启 (399 tok/s)' : '关闭 (191 tok/s)'}`
        : 'DFlash2 投机解码：24 GB 档可用';
    }
    if (dflashBtn) {
      dflashBtn.setAttribute('aria-pressed', String(dflashOn && activeTier.supportsDflash));
    }

    const nextSpeed = targetSpeed();
    if (prefersReducedMotion) {
      speedProxy.value = nextSpeed;
      if (speedEl) speedEl.textContent = nextSpeed.toFixed(1);
    } else {
      gsap.to(speedProxy, {
        value: nextSpeed,
        duration: 0.65,
        ease: 'power2.out',
        onUpdate: () => {
          if (speedEl) speedEl.textContent = speedProxy.value.toFixed(1);
        },
      });
    }
  };

  document.querySelectorAll<HTMLButtonElement>('#polyTierTabs [data-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.tier || '8gb';
      if (!POLY_TIERS[id]) return;
      activeTier = POLY_TIERS[id];
      document.querySelectorAll('#polyTierTabs [data-tier]').forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle('is-active', isCurrent);
        b.setAttribute('aria-selected', String(isCurrent));
      });
      syncUi();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    if (!activeTier.supportsDflash) {
      activeTier = POLY_TIERS['24gb'];
      dflashOn = true;
      document.querySelectorAll<HTMLButtonElement>('#polyTierTabs [data-tier]').forEach((b) => {
        const is24 = b.dataset.tier === '24gb';
        b.classList.toggle('is-active', is24);
        b.setAttribute('aria-selected', String(is24));
      });
    } else {
      dflashOn = !dflashOn;
    }
    syncUi();
  });

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 640;
    const h = canvas.clientHeight || 320;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const draw = () => {
    const w = canvas.clientWidth || 640;
    const h = canvas.clientHeight || 320;
    ctx.fillStyle = '#faf9f5';
    ctx.fillRect(0, 0, w, h);

    // Hairline architectural grid
    ctx.strokeStyle = '#ece9df';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    const tiers = [
      { label: 'HOT · GPU VRAM', ratio: activeTier.hotRatio, color: '#c45d44', y: 42 },
      { label: 'WARM · SYSTEM RAM', ratio: activeTier.warmRatio, color: '#d9a74a', y: 106 },
      { label: 'COLD · NVME POOL', ratio: activeTier.coldRatio, color: '#6f8b74', y: 170 },
    ];

    const leftPad = 18;
    const rightPad = 18;
    const barW = Math.max(120, w - leftPad - rightPad);

    tiers.forEach((tier, idx) => {
      ctx.fillStyle = '#5e5d59';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText(`${tier.label} (${Math.round(tier.ratio * 100)}%)`, leftPad, tier.y - 8);

      ctx.fillStyle = '#e8e6dc';
      ctx.fillRect(leftPad, tier.y, barW, 24);

      const activeW = barW * tier.ratio;
      ctx.fillStyle = tier.color;
      ctx.fillRect(leftPad, tier.y, activeW, 24);

      // Animated expert packets gliding across strata
      const packetCount = Math.max(3, Math.round(tier.ratio * 12));
      for (let p = 0; p < packetCount; p++) {
        const speedFactor = 0.25 + (targetSpeed() / 400) * 0.9;
        const offset = ((phase * speedFactor + p / packetCount + idx * 0.17) % 1) * activeW;
        ctx.fillStyle = '#faf9f5';
        ctx.fillRect(leftPad + offset, tier.y + 6, 8, 12);
      }
    });

    // BasinKV Sparse Context Curve at bottom
    const curveTop = 224;
    const curveH = h - curveTop - 24;
    ctx.strokeStyle = '#dedcd1';
    ctx.beginPath();
    ctx.moveTo(leftPad, curveTop + curveH);
    ctx.lineTo(w - rightPad, curveTop + curveH);
    ctx.stroke();

    ctx.fillStyle = '#141413';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText(`BASINKV SPARSE KV CURVE · ${activeTier.ctxK}K CONTEXT WINDOW`, leftPad, curveTop - 6);

    // Dense baseline (dashed)
    ctx.strokeStyle = '#b0aea5';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(leftPad, curveTop + curveH - 6);
    ctx.lineTo(w - rightPad, curveTop + 8);
    ctx.stroke();
    ctx.setLineDash([]);

    // BasinKV compressed curve
    ctx.strokeStyle = '#141413';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const ratio = i / 48;
      const x = leftPad + ratio * barW;
      const basinShape = Math.exp(-ratio * 4.5) * 0.55 + Math.exp(-(1 - ratio) * 5.2) * 0.65 + 0.12;
      const ripple = Math.sin(phase * 3 + i * 0.35) * 2.2;
      const y = curveTop + curveH - basinShape * (curveH - 8) + ripple;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };

  syncUi();
  mountCanvasLoop(
    canvas,
    ({ isStatic }) => {
      if (!isStatic) phase += 0.015;
      draw();
    },
    { onResize: resize }
  );
}

/* --------------------------------------------------------------------------
   3. Module 2: Privacy Airlock Sandbox + Air-Gap 0 B Hard Lock (#airlock)
   -------------------------------------------------------------------------- */
interface AirlockScenario {
  rawHtml: string;
  maskedHtml: string;
  restoredHtml: string;
  detected: string;
  wireBytes: number;
}

const AIRLOCK_SCENARIOS: Record<string, AirlockScenario> = {
  apikey: {
    rawHtml:
      'curl -H "Authorization: Bearer <span class="tok-secret">sk-live-9f82a4c1d7e0b3a2</span>"\n  https://api.prod.internal/v2/ledger\n# 请帮我排查为什么生产密钥鉴权返回 403',
    maskedHtml:
      'curl -H "Authorization: Bearer <span class="tok-mask">«RAM_KEY_01»</span>"\n  https://<span class="tok-mask">«RAM_HOST_01»</span>/v2/ledger\n# 请帮我排查为什么生产密钥鉴权返回 403',
    restoredHtml:
      '排查建议：检测到令牌 <span class="tok-restored">sk-live-9f82a4c1d7e0b3a2</span>\n已过期 14 分钟。请在本地金库轮换后重试\nhttps://api.prod.internal/v2/ledger。',
    detected: 'DETECTED: 1 API KEY + 1 INTERNAL HOST · RAM ONLY',
    wireBytes: 184,
  },
  intranet: {
    rawHtml:
      'ssh ops@<span class="tok-secret">10.24.8.19</span> -p 2222\npg_dump -h <span class="tok-secret">10.24.8.19</span> finance_core\n# 导出昨夜增量日志并分析慢查询',
    maskedHtml:
      'ssh ops@<span class="tok-mask">«RAM_IP_01»</span> -p 2222\npg_dump -h <span class="tok-mask">«RAM_IP_01»</span> <span class="tok-mask">«RAM_DB_01»</span>\n# 导出昨夜增量日志并分析慢查询',
    restoredHtml:
      '已在本地还原目标节点 <span class="tok-restored">10.24.8.19</span>：\n建议为 <span class="tok-restored">finance_core</span> 表 idx_created_at\n补充复合索引，预计延迟下降 68%。',
    detected: 'DETECTED: PRIVATE IP 10.24.8.19 + SCHEMA NAME · RAM ONLY',
    wireBytes: 162,
  },
  codename: {
    rawHtml:
      '起草 <span class="tok-secret">Project-Helios-Q4</span> 芯片流片复盘：\n预算上限 <span class="tok-secret">¥48,000,000</span>，交期锁定 11 月 18 日。',
    maskedHtml:
      '起草 <span class="tok-mask">«RAM_PROJ_01»</span> 芯片流片复盘：\n预算上限 <span class="tok-mask">«RAM_BUDGET_01»</span>，交期锁定 11 月 18 日。',
    restoredHtml:
      '已生成 <span class="tok-restored">Project-Helios-Q4</span> 复盘纪要：\n当前预算 <span class="tok-restored">¥48,000,000</span> 处于安全区间，\nMarkdown 草稿已写入本机 Memory Wiki。',
    detected: 'DETECTED: CODENAME + BUDGET FIGURE · ZERO DISK WRITE',
    wireBytes: 148,
  },
};

function initAirlock(): void {
  let currentKey = 'apikey';
  let airgapLocked = false;

  const rawEl = document.getElementById('airlockRawCode');
  const maskedEl = document.getElementById('airlockMaskedCode');
  const restoredEl = document.getElementById('airlockRestoredCode');
  const detectedEl = document.getElementById('airlockDetectedMeta');
  const egressEl = document.getElementById('airlockEgressReadout');
  const toggleBtn = document.getElementById('airgapToggleBtn');
  const replayBtn = document.getElementById('airlockReplayBtn');
  const explainEl = document.getElementById('airlockModeExplain');
  const cloudStage = document.getElementById('airlockCloudStage');
  const cloudLabel = document.getElementById('airlockCloudLabel');
  const cloudTag = document.getElementById('airlockCloudTag');
  const cloudFoot = document.getElementById('airlockCloudFoot');
  const restoreTag = document.getElementById('airlockRestoreTag');
  const proxyState = document.getElementById('airlockProxyProcState');
  const outLine = document.getElementById('conduitOutLine');
  const inLine = document.getElementById('conduitInLine');
  const badgeText = document.getElementById('conduitBadgeText');

  const render = (animate = false) => {
    const sc = AIRLOCK_SCENARIOS[currentKey];
    if (!sc) return;

    if (rawEl) rawEl.innerHTML = sc.rawHtml;
    if (detectedEl) detectedEl.textContent = sc.detected;

    if (airgapLocked) {
      cloudStage?.classList.add('is-blocked');
      if (cloudLabel) cloudLabel.textContent = 'STAGE 02 · WAN EGRESS SEVERED';
      if (cloudTag) cloudTag.textContent = '0 B BLOCKED';
      if (maskedEl) {
        maskedEl.textContent =
          '[AIR-GAP HARD LOCK ACTIVE]\n四进程公网出站已由内核防火墙硬阻断。\n出站流量：0 B · 本次推理自动切换至本地 PolyStrata。';
      }
      if (cloudFoot) cloudFoot.textContent = 'WAN BYTES SENT: 0 B · FOUR-PROCESS LOCAL ONLY';
      if (restoreTag) restoreTag.textContent = 'LOCAL POLYSTRATA';
      if (restoredEl) restoredEl.innerHTML = sc.restoredHtml;
      if (egressEl) {
        egressEl.textContent = 'AIR-GAP HARD LOCK · 0 B';
        egressEl.classList.add('is-airgap');
      }
      if (toggleBtn) {
        toggleBtn.textContent = '解除 Air-Gap 硬锁（恢复脱敏中继）';
        toggleBtn.setAttribute('aria-pressed', 'true');
      }
      if (explainEl) {
        explainEl.textContent =
          'Air-Gap 0 B 纯本地硬锁已生效：四进程全部锁死本机回环，所有公网连接硬阻断归零，由本地 PolyStrata 直接接管推理。';
      }
      if (proxyState) proxyState.textContent = 'WAN HARD BLOCKED · 0 B';
      outLine?.classList.add('is-cut');
      inLine?.classList.add('is-cut');
      if (badgeText) badgeText.textContent = '0 B LOCK';
    } else {
      cloudStage?.classList.remove('is-blocked');
      if (cloudLabel) cloudLabel.textContent = 'STAGE 02 · WIRE PAYLOAD (MASKED)';
      if (cloudTag) cloudTag.textContent = 'PLACEHOLDER ONLY';
      if (maskedEl) maskedEl.innerHTML = sc.maskedHtml;
      if (cloudFoot) cloudFoot.textContent = `OUTBOUND: ${sc.wireBytes} B MASKED · 0 RAW SECRETS`;
      if (restoreTag) restoreTag.textContent = '1.4 MS IN-MEMORY';
      if (restoredEl) restoredEl.innerHTML = sc.restoredHtml;
      if (egressEl) {
        egressEl.textContent = `MASKED RELAY · ${sc.wireBytes} B`;
        egressEl.classList.remove('is-airgap');
      }
      if (toggleBtn) {
        toggleBtn.textContent = '开启 Air-Gap 0 B 纯本地硬锁';
        toggleBtn.setAttribute('aria-pressed', 'false');
      }
      if (explainEl) {
        explainEl.textContent =
          '当前处于双向脱敏气闸模式：Fill-Not-Reveal 凭据金库代填不暴露明文，Browser Open Kitchen 支持实时旁观与一键 Take Over。';
      }
      if (proxyState) proxyState.textContent = `MASKED RELAY ACTIVE (${sc.wireBytes} B)`;
      outLine?.classList.remove('is-cut');
      inLine?.classList.remove('is-cut');
      if (badgeText) badgeText.textContent = 'RAM MAP';
    }

    if (animate && !prefersReducedMotion && restoredEl) {
      gsap.fromTo(
        restoredEl,
        { opacity: 0.25, y: 6 },
        { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }
      );
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.airlock-controls [data-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentKey = btn.dataset.scenario || 'apikey';
      document.querySelectorAll('.airlock-controls [data-scenario]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      render(true);
    });
  });

  toggleBtn?.addEventListener('click', () => {
    airgapLocked = !airgapLocked;
    render(true);
  });

  replayBtn?.addEventListener('click', () => {
    render(true);
  });

  render(false);
}

/* --------------------------------------------------------------------------
   4. Module 3: 6-Tier Hardware Benchmarks + LoCoMo 95.0% + Linger Benchmark
   -------------------------------------------------------------------------- */
interface HardwareRow {
  tier: string;
  platform: 'mac' | 'nvidia';
  model: string;
  toks: number;
  simplex: number;
  equiv: string;
}

const HARDWARE_ROWS: HardwareRow[] = [
  { tier: 'Mac 16 GB', platform: 'mac', model: 'Spark-X2.6-4B Q4_K_M', toks: 41.0, simplex: 31.5, equiv: '≈ Gemini 2.5 Pro' },
  { tier: 'Mac 24 GB', platform: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', toks: 29.9, simplex: 53.4, equiv: '≈ Claude Sonnet 4.6' },
  { tier: 'Mac 32 GB', platform: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', toks: 30.0, simplex: 54.2, equiv: '≈ Claude Sonnet 4.6' },
  { tier: 'NVIDIA 8 GB + 32 GB', platform: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', toks: 50.0, simplex: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { tier: 'NVIDIA 12 GB + 32 GB', platform: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', toks: 68.0, simplex: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { tier: 'NVIDIA 24 GB + 64 GB', platform: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', toks: 128.5, simplex: 58.8, equiv: '≈ Claude Opus 4.6' },
];

const LOCOMO_DATA = [
  { name: 'LingerX Memory Wiki', pct: 95.0, leader: true },
  { name: 'Zep', pct: 94.7, leader: false },
  { name: 'Mem0', pct: 92.5, leader: false },
  { name: 'Hindsight', pct: 92.0, leader: false },
  { name: 'GPT-4o-mini', pct: 72.9, leader: false },
  { name: 'OpenAI Memory', pct: 52.9, leader: false },
];

const LINGER_BENCH_DATA = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', pct: 55.6, label: '55.6% (20/36)', leader: true },
  { name: 'GPT-5.6-Sol', pct: 41.7, label: '41.7%', leader: false },
  { name: 'GPT-5.6-Luna', pct: 22.2, label: '22.2%', leader: false },
];

function initBenchmarks(): void {
  const tbody = document.getElementById('hwTableBody');
  const renderRows = (filter: string) => {
    if (!tbody) return;
    const rows =
      filter === 'all' ? HARDWARE_ROWS : HARDWARE_ROWS.filter((r) => r.platform === filter);

    tbody.innerHTML = rows
      .map(
        (r) => `
      <div class="hw-row">
        <div class="hw-tier-name">${r.tier}</div>
        <div><code class="code-chip">${r.model}</code></div>
        <div class="hw-bar-cell">
          <div class="hw-bar-track">
            <div class="hw-bar-fill" data-width="${Math.min(100, (r.toks / 135) * 100).toFixed(1)}"></div>
          </div>
          <span class="hw-bar-num">${r.toks} tok/s</span>
        </div>
        <div class="hw-score">${r.simplex.toFixed(1)}</div>
        <div class="hw-equiv">${r.equiv}</div>
      </div>`
      )
      .join('');

    const fills = tbody.querySelectorAll<HTMLElement>('.hw-bar-fill');
    fills.forEach((fill, idx) => {
      const targetW = `${fill.dataset.width || '0'}%`;
      if (prefersReducedMotion) {
        fill.style.width = targetW;
      } else {
        gsap.fromTo(
          fill,
          { width: '0%' },
          { width: targetW, duration: 0.6, delay: idx * 0.05, ease: 'power2.out' }
        );
      }
    });
  };

  document.querySelectorAll<HTMLButtonElement>('.bench-filters [data-hw-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.hwFilter || 'all';
      document.querySelectorAll('.bench-filters [data-hw-filter]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderRows(f);
    });
  });

  renderRows('all');

  const locomoEl = document.getElementById('locomoBars');
  if (locomoEl) {
    locomoEl.innerHTML = LOCOMO_DATA.map(
      (item) => `
      <div>
        <div class="bar-item-head ${item.leader ? 'is-leader' : ''}">
          <span>${item.name}</span>
          <span>${item.pct.toFixed(1)}%</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill ${item.leader ? 'is-leader' : ''}" style="width: ${item.pct}%"></div>
        </div>
      </div>`
    ).join('');
  }

  const lingerEl = document.getElementById('lingerBenchBars');
  if (lingerEl) {
    lingerEl.innerHTML = LINGER_BENCH_DATA.map(
      (item) => `
      <div>
        <div class="bar-item-head ${item.leader ? 'is-leader' : ''}">
          <span>${item.name}</span>
          <span>${item.label}</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill ${item.leader ? 'is-leader' : ''}" style="width: ${item.pct}%"></div>
        </div>
      </div>`
    ).join('');
  }
}

/* --------------------------------------------------------------------------
   5. Module 4: Install Command Switcher + Dry-Run Ed25519 + SHA-256 Lock Card
   -------------------------------------------------------------------------- */
const PLATFORM_INSTALL: Record<
  string,
  { artifact: string; cmd: string; note: string }
> = {
  macos: {
    artifact: 'MACOS APPLE SILICON · .DMG + ONE-LINE SHELL',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '支持 LINGERX_DRY_RUN=1 零副作用预检 · 免 sudo · 强制 SHA-256 校验 · 升级完整保留 ~/.lingerx。',
  },
  windows: {
    artifact: 'WINDOWS X64 · SETUP.EXE / PORTABLE.ZIP (NO WSL)',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '原生内置 PowerShell 与 Git Bash，无需 WSL，免 UAC 提权，自动验证 Ed25519 签名与 SHA-256 摘要。',
  },
  linux: {
    artifact: 'LINUX X64 · .TAR.GZ / DOCKER COMPOSE',
    cmd: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '提供原生 .tar.gz 二进制与 Docker Compose 编排，支持纯本地 headless 服务与免 sudo 安装。',
  },
  mobile: {
    artifact: 'MOBILE COMPANION · ANDROID .APK & IOS TESTFLIGHT',
    cmd: 'open https://lingerx.oldwinter.top/download#mobile',
    note: 'Android 原生 .apk 与 iOS TestFlight 移动端伴侣，可随时远程审批 SHA-256 外发载荷与查看 Live Center。',
  },
};

async function computeSha256Hex(text: string): Promise<string> {
  if (window.crypto && window.crypto.subtle) {
    const data = new TextEncoder().encode(text);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback when subtle crypto is unavailable
  let h1 = 0xdeadbeef ^ text.length;
  let h2 = 0x41c6ce57 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0')).repeat(4);
}

function initInstallAndApproval(): void {
  let currentPlatform = 'macos';
  const artifactEl = document.getElementById('platformArtifactLabel');
  const cmdEl = document.getElementById('installCommandCode');
  const noteEl = document.getElementById('platformNote');
  const copyBtn = document.getElementById('copyInstallBtn');

  const syncPlatform = () => {
    const info = PLATFORM_INSTALL[currentPlatform];
    if (!info) return;
    if (artifactEl) artifactEl.textContent = info.artifact;
    if (cmdEl) cmdEl.textContent = info.cmd;
    if (noteEl) noteEl.textContent = info.note;
  };

  document.querySelectorAll<HTMLButtonElement>('.platform-tabs [data-platform]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentPlatform = btn.dataset.platform || 'macos';
      document.querySelectorAll('.platform-tabs [data-platform]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      syncPlatform();
    });
  });

  copyBtn?.addEventListener('click', async () => {
    const cmd = PLATFORM_INSTALL[currentPlatform]?.cmd || '';
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1500);
  });

  syncPlatform();

  // Dry-Run Ed25519 Fail-Closed Verifier
  const dryRunBtn = document.getElementById('runDryRunBtn') as HTMLButtonElement | null;
  const dryRunLog = document.getElementById('dryRunLog');
  let dryRunTimerIds: number[] = [];

  const runDryRun = () => {
    if (!dryRunLog) return;
    dryRunTimerIds.forEach((id) => clearTimeout(id));
    dryRunTimerIds = [];
    dryRunLog.innerHTML = '';

    const lines = [
      { cls: '', text: '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh' },
      { cls: 'log-muted', text: '[1/4] Fetching release manifest from Cloudflare Worker edge...' },
      { cls: 'log-muted', text: '[2/4] Pinned Ed25519 key: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: 'log-ok', text: '[3/4] Ed25519 signature VERIFIED (Fail-Closed policy satisfied).' },
      { cls: 'log-ok', text: '[4/4] SHA-256 checksum MATCHED · ~/.lingerx preserved · DRY_RUN exited 0 (zero disk mutations).' },
    ];

    lines.forEach((line, idx) => {
      const id = window.setTimeout(() => {
        const div = document.createElement('div');
        div.className = `log-line ${line.cls}`;
        div.textContent = line.text;
        dryRunLog.appendChild(div);
      }, prefersReducedMotion ? 0 : idx * 240);
      dryRunTimerIds.push(id);
    });
  };

  dryRunBtn?.addEventListener('click', runDryRun);
  document.getElementById('jumpDryRunBtn')?.addEventListener('click', () => {
    document.getElementById('install')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    runDryRun();
  });

  // SHA-256 Payload Hash Lock Approval Card
  const BASE_PAYLOAD =
    '{"to":"board@acme-internal.local","subject":"Q4 Local Audit","amount":"0.00 CNY","airlock":"verified"}';
  const TAMPERED_PAYLOAD =
    '{"to":"board@acme-internal.local","subject":"Q4 Local Audit","amount":"9.00 CNY","airlock":"verified"}';

  const banner = document.getElementById('approvalStatusBanner');
  const statusCode = document.getElementById('approvalStatusCode');
  const statusBadge = document.getElementById('approvalStatusBadge');
  const payloadText = document.getElementById('approvalPayloadText');
  const approvedHashEl = document.getElementById('approvedHashDisplay');
  const liveHashEl = document.getElementById('liveHashDisplay');
  const feedbackEl = document.getElementById('approvalFeedback');

  let baseHash = '';
  let tamperedHash = '';

  const initHashes = async () => {
    baseHash = await computeSha256Hex(BASE_PAYLOAD);
    tamperedHash = await computeSha256Hex(TAMPERED_PAYLOAD);
    if (approvedHashEl) approvedHashEl.textContent = baseHash;
    if (liveHashEl) liveHashEl.textContent = baseHash;
  };
  void initHashes();

  const setApprovalState = (state: 'pending' | 'approved' | 'tampered') => {
    if (banner) banner.dataset.state = state;
    if (state === 'pending') {
      if (statusCode) statusCode.textContent = 'STATUS: AWAITING HUMAN APPROVAL';
      if (statusBadge) statusBadge.textContent = '待批准';
      if (payloadText) payloadText.textContent = BASE_PAYLOAD;
      if (approvedHashEl && baseHash) approvedHashEl.textContent = baseHash;
      if (liveHashEl && baseHash) {
        liveHashEl.textContent = baseHash;
        liveHashEl.classList.remove('is-mismatch');
      }
      if (feedbackEl) {
        feedbackEl.textContent = '提示：可先点击“批准并锁定哈希放行”，再点击“模拟 1 字节篡改”观察 Fail-Closed 熔断拦截。';
      }
    } else if (state === 'approved') {
      if (statusCode) statusCode.textContent = 'STATUS: HASH LOCKED · DISPATCH AUTHORIZED';
      if (statusBadge) statusBadge.textContent = '已验签放行';
      if (payloadText) payloadText.textContent = BASE_PAYLOAD;
      if (liveHashEl && baseHash) {
        liveHashEl.textContent = baseHash;
        liveHashEl.classList.remove('is-mismatch');
      }
      if (feedbackEl) {
        feedbackEl.textContent = '批准生效：SHA-256 载荷哈希已与外发通道强绑定，任何后续字节变动都将触发自动熔断。';
      }
    } else {
      if (statusCode) statusCode.textContent = 'STATUS: 1-BYTE TAMPER DETECTED · CIRCUIT BROKEN';
      if (statusBadge) statusBadge.textContent = '已熔断阻断';
      if (payloadText) payloadText.textContent = TAMPERED_PAYLOAD;
      if (liveHashEl && tamperedHash) {
        liveHashEl.textContent = tamperedHash;
        liveHashEl.classList.add('is-mismatch');
      }
      if (feedbackEl) {
        feedbackEl.textContent = '熔断拦截！载荷中仅 "0.00" 被篡改为 "9.00"（1 字节变化），实时 SHA-256 与批准哈希失配，外发请求已 Fail-Closed 终止。';
      }
    }
  };

  document.getElementById('approvePayloadBtn')?.addEventListener('click', () => setApprovalState('approved'));
  document.getElementById('tamperPayloadBtn')?.addEventListener('click', () => setApprovalState('tampered'));
  document.getElementById('resetApprovalBtn')?.addEventListener('click', () => setApprovalState('pending'));
}

/* --------------------------------------------------------------------------
   6. Accordions, Mobile Menu & ScrollTrigger Animations
   -------------------------------------------------------------------------- */
function initChromeAndMotion(): void {
  // Mobile menu
  const menuBtn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileNavDrawer');
  menuBtn?.addEventListener('click', () => {
    if (!drawer) return;
    const isHidden = drawer.hasAttribute('hidden');
    if (isHidden) drawer.removeAttribute('hidden');
    else drawer.setAttribute('hidden', '');
    menuBtn.setAttribute('aria-expanded', String(isHidden));
  });

  drawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      drawer.setAttribute('hidden', '');
      menuBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  // FAQ accordions
  document.querySelectorAll<HTMLButtonElement>('#faqList .faq-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panel = btn.nextElementSibling as HTMLElement | null;
      const chev = btn.querySelector('.faq-chevron');
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      if (panel) {
        if (expanded) panel.setAttribute('hidden', '');
        else panel.removeAttribute('hidden');
      }
      if (chev) chev.textContent = expanded ? '+' : '−';
    });
  });

  // Footer accordions (authentic Anthropic pattern)
  document.querySelectorAll<HTMLButtonElement>('#footerAccordions .footer-accordion-row').forEach((btn) => {
    btn.addEventListener('click', () => {
      const body = btn.nextElementSibling as HTMLElement | null;
      const icon = btn.querySelector('.acc-icon');
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      if (body) {
        if (expanded) body.setAttribute('hidden', '');
        else body.removeAttribute('hidden');
      }
      if (icon) icon.textContent = expanded ? '+' : '−';
    });
  });

  // Active nav pill tracking
  const sections = ['polystrata', 'architecture', 'airlock', 'benchmarks', 'install'];
  sections.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 42%',
      end: 'bottom 42%',
      onEnter: () => setActiveNav(id),
      onEnterBack: () => setActiveNav(id),
    });
  });

  function setActiveNav(id: string) {
    document.querySelectorAll<HTMLAnchorElement>('.nav-bar [data-nav]').forEach((a) => {
      a.classList.toggle('nav-pill-active', a.dataset.nav === id);
    });
  }

  // Subtle non-blocking reveal animations (never leave elements stuck at opacity 0)
  if (!prefersReducedMotion) {
    gsap.utils.toArray<HTMLElement>('.reveal-up').forEach((card) => {
      gsap.fromTo(
        card,
        { y: 18, opacity: 0.92 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 88%',
            once: true,
          },
        }
      );
    });
  }
}

initHeroCanvas();
initPolyStrata();
initAirlock();
initBenchmarks();
initInstallAndApproval();
initChromeAndMotion();

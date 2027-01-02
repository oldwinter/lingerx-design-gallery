import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { manageInfiniteTween, mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. MOBILE NAV TOGGLE
   ========================================================================== */
const navToggle = document.getElementById('nav-toggle') as HTMLButtonElement | null;
const mobileDrawer = document.getElementById('mobile-drawer') as HTMLDivElement | null;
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

/* ==========================================================================
   2. HERO CANVAS: STARFIELD + LIVE DISTRIBUTED AGENT TRACE CONSTELLATION
   ========================================================================== */
function initHeroStarfield() {
  const canvas = document.getElementById('hero-starfield') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  interface Star {
    x: number;
    y: number;
    r: number;
    alpha: number;
    speed: number;
  }
  interface TraceNode {
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
  }

  let w = 0;
  let h = 0;
  let stars: Star[] = [];
  let nodes: TraceNode[] = [];

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(320, rect.width);
    h = Math.max(400, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    stars = Array.from({ length: 110 }, (_, i) => ({
      x: ((i * 137.5) % 100) / 100 * w,
      y: ((i * 73.1 + 19) % 100) / 100 * h,
      r: (i % 3 === 0 ? 1.5 : 0.9),
      alpha: 0.16 + ((i * 17) % 45) / 100,
      speed: 0.008 + (i % 5) * 0.004,
    }));

    const palette = ['#6a5fc1', '#fa7faa', '#c2ef4e', '#79628c'];
    nodes = Array.from({ length: 14 }, (_, i) => ({
      x: ((i * 89 + 11) % 92 + 4) / 100 * w,
      y: ((i * 53 + 17) % 84 + 8) / 100 * h,
      vx: ((i % 2 === 0 ? 1 : -1) * (0.18 + (i % 4) * 0.08)),
      vy: ((i % 3 === 0 ? -1 : 1) * (0.14 + (i % 3) * 0.07)),
      color: palette[i % palette.length],
    }));
  };

  resize();

  let frame = 0;
  const draw = () => {
    frame += 1;
    ctx.clearRect(0, 0, w, h);

    // Subtle deep violet radial ambient depth
    const grad = ctx.createRadialGradient(w * 0.72, h * 0.32, 20, w * 0.72, h * 0.32, w * 0.6);
    grad.addColorStop(0, 'rgba(66, 32, 130, 0.42)');
    grad.addColorStop(1, 'rgba(31, 22, 51, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Pinprick starfield (Sentry signature atmospheric texture)
    for (const s of stars) {
      const twinkle = prefersReduced ? s.alpha : s.alpha * (0.65 + 0.35 * Math.sin(frame * s.speed + s.x));
      ctx.fillStyle = `rgba(255, 255, 255, ${twinkle.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle local agent trace arcs
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      if (!prefersReduced) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 16 || a.x > w - 16) a.vx *= -1;
        if (a.y < 16 || a.y > h - 16) a.vy *= -1;
      }
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 220) {
          ctx.strokeStyle = `rgba(106, 95, 193, ${((1 - dist / 220) * 0.22).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      ctx.fillStyle = a.color;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(a.x, a.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  };
  mountCanvasLoop(canvas, () => draw(), { onResize: resize });
}

/* ==========================================================================
   3. POLYSTRATA MOE + BASINKV REAL-TIME ROUTING CANVAS
   ========================================================================== */
interface PolyProfile {
  id: string;
  badge: string;
  model: string;
  tps: number;
  tpsLabel: string;
  dflashTps?: number;
  ctx: string;
  kvSave: string;
  hot: number;
  warm: number;
  cold: number;
  summary: string;
  supportsDflash?: boolean;
}

const POLY_PROFILES: Record<string, PolyProfile> = {
  gpu8: {
    id: 'gpu8',
    badge: '8 GB VRAM · CONSUMER GPU',
    model: 'Qwen4-35B-A3B · BasinKV 128K',
    tps: 88,
    tpsLabel: '82–94',
    ctx: '128K',
    kvSave: '-78% VRAM',
    hot: 58,
    warm: 30,
    cold: 12,
    summary: 'BasinKV 稀疏卸载让 8 GB 消费级显卡也能在 128K 长上下文下飙至 82–94 tok/s，彻底摆脱云端按量付费。',
  },
  gpu12: {
    id: 'gpu12',
    badge: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    tps: 45.5,
    tpsLabel: '45.5',
    ctx: '128K',
    kvSave: '-74% VRAM',
    hot: 42,
    warm: 46,
    cold: 12,
    summary: '12 GB 消费级显卡协同 64 GB 系统内存稳定驱动 125B Claude 级大模型，热专家驻留 VRAM、冷专家零阻塞预取。',
  },
  gpu24: {
    id: 'gpu24',
    badge: 'RTX 4090 D 24 GB · FLAGSHIP',
    model: 'Qwen4-35B-A3B · 256K + DFlash2',
    tps: 191,
    tpsLabel: '131–191',
    dflashTps: 399,
    ctx: '256K',
    kvSave: '-82% VRAM',
    hot: 74,
    warm: 20,
    cold: 6,
    summary: 'RTX 4090 D 24 GB 在 256K 超长上下文原生达 131–191 tok/s，开启 DFlash2 投机解码后峰值飙升至 399 tok/s。',
    supportsDflash: true,
  },
  m5: {
    id: 'm5',
    badge: 'APPLE M5 ULTRA · UNIFIED MEMORY',
    model: 'Qwen4-35B-A3B · BasinKV 256K',
    tps: 105,
    tpsLabel: '105',
    ctx: '256K',
    kvSave: '-76% MEM',
    hot: 68,
    warm: 28,
    cold: 4,
    summary: 'Apple M5 Ultra 统一高带宽内存协同 PolyStrata 分层调度，256K 长文档与多智能体并发下稳定输出 105 tok/s。',
  },
};

function initPolyStrata() {
  const canvas = document.getElementById('poly-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');
  const dflashWrap = document.getElementById('poly-dflash-wrap') as HTMLDivElement | null;
  const dflashToggle = document.getElementById('dflash-toggle') as HTMLInputElement | null;
  const badgeEl = document.getElementById('poly-badge');
  const titleEl = document.getElementById('poly-model-title');
  const tpsEl = document.getElementById('poly-tps');
  const summaryEl = document.getElementById('poly-summary');
  const ctxEl = document.getElementById('poly-ctx');
  const kvEl = document.getElementById('poly-kv-save');
  const hotBar = document.getElementById('strata-hot-bar');
  const warmBar = document.getElementById('strata-warm-bar');
  const coldBar = document.getElementById('strata-cold-bar');
  const hotVal = document.getElementById('strata-hot-val');
  const warmVal = document.getElementById('strata-warm-val');
  const coldVal = document.getElementById('strata-cold-val');

  let currentKey = 'gpu12';
  let animTps = { val: 45.5 };

  const applyProfile = (key: string) => {
    currentKey = key;
    const p = POLY_PROFILES[key] || POLY_PROFILES.gpu12;
    const useDflash = Boolean(p.supportsDflash && dflashToggle?.checked);
    const targetNum = useDflash && p.dflashTps ? p.dflashTps : p.tps;

    if (dflashWrap) dflashWrap.hidden = !p.supportsDflash;
    if (badgeEl) badgeEl.textContent = p.badge;
    if (titleEl) titleEl.textContent = p.model;
    if (summaryEl) summaryEl.textContent = p.summary;
    if (ctxEl) ctxEl.textContent = p.ctx;
    if (kvEl) kvEl.textContent = p.kvSave;
    if (hotBar) hotBar.style.width = `${p.hot}%`;
    if (warmBar) warmBar.style.width = `${p.warm}%`;
    if (coldBar) coldBar.style.width = `${p.cold}%`;
    if (hotVal) hotVal.textContent = `${p.hot}%`;
    if (warmVal) warmVal.textContent = `${p.warm}%`;
    if (coldVal) coldVal.textContent = `${p.cold}%`;

    if (tpsEl) {
      if (prefersReduced) {
        tpsEl.textContent = useDflash ? '399' : p.tpsLabel;
      } else {
        gsap.to(animTps, {
          val: targetNum,
          duration: 0.55,
          ease: 'power2.out',
          onUpdate: () => {
            if (tpsEl) {
              tpsEl.textContent =
                targetNum % 1 !== 0 ? animTps.val.toFixed(1) : Math.round(animTps.val).toString();
            }
          },
          onComplete: () => {
            if (tpsEl && !useDflash) tpsEl.textContent = p.tpsLabel;
          },
        });
      }
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.tier-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tier-btn').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      applyProfile(btn.dataset.tier || 'gpu12');
    });
  });

  dflashToggle?.addEventListener('change', () => applyProfile(currentKey));
  applyProfile('gpu12');

  if (!canvas || !ctx) return;

  let tick = 0;
  const packets = Array.from({ length: 24 }, (_, i) => ({
    lane: i % 3,
    t: (i * 0.13) % 1,
    speed: 0.004 + (i % 4) * 0.0018,
  }));

  const renderCanvas = () => {
    tick += 1;
    const W = canvas.width;
    const H = canvas.height;
    const p = POLY_PROFILES[currentKey];
    const speedMul = p.supportsDflash && dflashToggle?.checked ? 2.4 : p.tps / 55;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#100b1b';
    ctx.fillRect(0, 0, W, H);

    // Subtle console grid lines
    ctx.strokeStyle = 'rgba(54, 45, 89, 0.55)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }

    const lanes = [
      { y: 60, label: 'HOT · GPU VRAM', pct: p.hot, color: '#fa7faa' },
      { y: 132, label: 'WARM · SYSTEM RAM', pct: p.warm, color: '#6a5fc1' },
      { y: 204, label: 'COLD · NVME ZERO-BLOCK', pct: p.cold, color: '#ffffff' },
    ];

    lanes.forEach((lane, idx) => {
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(lane.label, 18, lane.y - 16);

      // Track bar
      ctx.strokeStyle = '#362d59';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(18, lane.y);
      ctx.lineTo(W - 24, lane.y);
      ctx.stroke();

      // Expert cells along track
      const cellCount = 12;
      const activeCells = Math.max(1, Math.round((lane.pct / 100) * cellCount));
      for (let c = 0; c < cellCount; c++) {
        const cx = 18 + c * ((W - 58) / cellCount);
        const isActive = c < activeCells;
        const pulse = isActive && !prefersReduced ? 0.65 + 0.35 * Math.sin(tick * 0.08 + c + idx) : 0.7;
        ctx.fillStyle = isActive ? lane.color : 'rgba(54, 45, 89, 0.45)';
        ctx.globalAlpha = isActive ? pulse : 0.6;
        ctx.beginPath();
        ctx.roundRect(cx, lane.y - 8, 34, 16, 4);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });

    // Animated token routing packets
    for (const pkt of packets) {
      if (!prefersReduced) {
        pkt.t = (pkt.t + pkt.speed * Math.max(0.6, speedMul)) % 1;
      }
      const lane = lanes[pkt.lane];
      const px = 18 + pkt.t * (W - 42);
      ctx.fillStyle = lane.color;
      ctx.beginPath();
      ctx.arc(px, lane.y, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // BasinKV Sparse Memory Compression Curve at bottom
    const baseY = 286;
    ctx.fillStyle = 'rgba(194, 239, 78, 0.9)';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText(`BASINKV SPARSE CONTEXT (${p.ctx}) · ${p.kvSave}`, 18, 250);

    ctx.strokeStyle = '#c2ef4e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 18; x <= W - 24; x += 8) {
      const ratio = (x - 18) / (W - 42);
      const wave = Math.sin(ratio * 10 + (prefersReduced ? 0 : tick * 0.06)) * 6;
      const compression = 1 - Math.exp(-ratio * 3.2) * 0.65;
      const y = baseY - (1 - compression) * 24 + wave * 0.45;
      if (x === 18) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };
  mountCanvasLoop(canvas, () => renderCanvas());
}

/* ==========================================================================
   4. PRIVACY AIRLOCK SANDBOX + AIR-GAP 0 B LOCK
   ========================================================================== */
interface AirlockScene {
  rawHtml: string;
  scrubbedHtml: string;
  restoredText: string;
  tags: string[];
}

const AIRLOCK_SCENES: Record<string, AirlockScene> = {
  apikey: {
    rawHtml:
      '请检查生产支付网关超时日志，并使用密钥 <span class="tok-secret">sk-live-9f8a44c2e1b77d09xK</span> 调用监控接口拉取最近 10 分钟错误栈。',
    scrubbedHtml:
      '请检查生产支付网关超时日志，并使用密钥 <span class="tok-mask">[LX_KEY_01]</span> 调用监控接口拉取最近 10 分钟错误栈。',
    restoredText:
      'SSE 还原结果：已定位超时节点，建议使用本地密钥 sk-live-9f8a44c2e1b77d09xK 刷新回调签名（原词仅驻留易失 RAM，0 落盘）。',
    tags: ['API_KEY -> [LX_KEY_01]', 'RAM TTL: 0 DISK', 'RESTORE: 0.3ms'],
  },
  intranet: {
    rawHtml:
      '排查内网核心数据库 <span class="tok-secret">10.24.8.19:5432</span> 的连接池泄漏，并对比跳板机 <span class="tok-secret">10.24.8.204</span> 的 TCP TIME_WAIT 峰值。',
    scrubbedHtml:
      '排查内网核心数据库 <span class="tok-mask">[LX_IP_01]:5432</span> 的连接池泄漏，并对比跳板机 <span class="tok-mask">[LX_IP_02]</span> 的 TCP TIME_WAIT 峰值。',
    restoredText:
      'SSE 还原结果：建议在 10.24.8.19:5432 调高 idle_in_transaction_session_timeout，并对 10.24.8.204 启用连接复用。',
    tags: ['IPV4_PRIVATE -> [LX_IP_01/02]', 'ZERO TOPOLOGY LEAK', 'RESTORE: 0.2ms'],
  },
  codename: {
    rawHtml:
      '汇总代号 <span class="tok-secret">Project-Helios-Q4</span> 的并购财务测算，发给法务负责人 <span class="tok-secret">lin.chen@corp.internal</span> 前执行哈希锁校验。',
    scrubbedHtml:
      '汇总代号 <span class="tok-mask">[LX_PROJ_01]</span> 的并购财务测算，发给法务负责人 <span class="tok-mask">[LX_EMAIL_01]</span> 前执行哈希锁校验。',
    restoredText:
      'SSE 还原结果：Project-Helios-Q4 摘要已生成，收件人 lin.chen@corp.internal 外发任务已进入 SHA-256 审批队列。',
    tags: ['CODENAME -> [LX_PROJ_01]', 'EMAIL -> [LX_EMAIL_01]', 'SHA-256 LOCK READY'],
  },
};

function initAirlock() {
  let activeScene = 'apikey';
  let airGapOn = false;

  const rawEl = document.getElementById('airlock-raw');
  const scrubbedEl = document.getElementById('airlock-scrubbed');
  const restoredEl = document.getElementById('airlock-restored');
  const entitiesEl = document.getElementById('airlock-entities');
  const toggleBtn = document.getElementById('airgap-toggle');
  const airgapBox = document.getElementById('airgap-box');
  const airgapBytes = document.getElementById('airgap-bytes');
  const airgapNote = document.getElementById('airgap-note');
  const cloudCard = document.getElementById('stage-cloud-card');
  const cloudTag = document.getElementById('stage-cloud-tag');
  const cloudMeta = document.getElementById('stage-cloud-meta');
  const restoreLabel = document.getElementById('stage-restore-label');
  const conduitLabel = document.getElementById('conduit-label');
  const path1 = document.getElementById('conduit-path-1');
  const path2 = document.getElementById('conduit-path-2');
  const dot1 = document.getElementById('conduit-dot-1');
  const dot2 = document.getElementById('conduit-dot-2');
  const cutMark = document.getElementById('conduit-cut-mark');
  const cloudProcEl = document.querySelector('[data-cloud-proc]');

  const renderAirlock = () => {
    const s = AIRLOCK_SCENES[activeScene];
    if (rawEl) rawEl.innerHTML = s.rawHtml;
    if (entitiesEl) {
      entitiesEl.innerHTML = s.tags.map((t) => `<span class="pill-neutral-dark">${t}</span>`).join('');
    }

    if (airGapOn) {
      airgapBox?.classList.add('is-airgap');
      cloudCard?.classList.add('is-blocked');
      if (toggleBtn) {
        toggleBtn.textContent = 'AIR-GAP 0 B 已锁定 · 点击恢复脱敏通道';
        toggleBtn.setAttribute('aria-pressed', 'true');
      }
      if (airgapBytes) airgapBytes.textContent = '0 B · ALL OUTBOUND BLOCKED';
      if (airgapNote) airgapNote.textContent = '硬锁生效：四进程全部切换纯本地 PolyStrata 推理，公网出站硬阻断归零 0 B。';
      if (cloudTag) cloudTag.textContent = '02 · CLOUD LINK SEVERED (0 B)';
      if (cloudMeta) cloudMeta.textContent = 'AIR-GAPPED LOCAL MODE';
      if (scrubbedEl) {
        scrubbedEl.innerHTML =
          '<span class="tok-secret">[AIR-GAP 0 B ACTIVE]</span> 公网出站通道已物理级阻断。0 字节离开本机，请求已自动路由至本地 PolyStrata MoE 推理引擎。';
      }
      if (restoreLabel) restoreLabel.textContent = '03 · LOCAL POLYSTRATA DIRECT OUTPUT';
      if (restoredEl) restoredEl.textContent = '纯本地直出完成 · 全程 0 B 外发流量 · 敏感上下文无需离开本机内存。';
      if (conduitLabel) conduitLabel.textContent = 'SEVERED · 0 B';
      path1?.setAttribute('stroke', '#fa7faa');
      path2?.setAttribute('stroke', '#fa7faa');
      dot1?.setAttribute('opacity', '0');
      dot2?.setAttribute('opacity', '0');
      cutMark?.setAttribute('opacity', '1');
      if (cloudProcEl) cloudProcEl.textContent = 'BLOCKED · 0 B';
    } else {
      airgapBox?.classList.remove('is-airgap');
      cloudCard?.classList.remove('is-blocked');
      if (toggleBtn) {
        toggleBtn.textContent = '开启 AIR-GAP 0 B 纯本地硬锁';
        toggleBtn.setAttribute('aria-pressed', 'false');
      }
      if (airgapBytes) airgapBytes.textContent = '1.42 KB/s · SCRUBBED';
      if (airgapNote) airgapNote.textContent = '当前：易失 RAM 双向脱敏中 · 4 个受控进程按五类网络边界实时审计';
      if (cloudTag) cloudTag.textContent = '02 · CLOUD PLACEHOLDER';
      if (cloudMeta) cloudMeta.textContent = 'ZERO RAW LEAK';
      if (scrubbedEl) scrubbedEl.innerHTML = s.scrubbedHtml;
      if (restoreLabel) restoreLabel.textContent = '03 · SSE STREAM MILLISECOND RESTORE';
      if (restoredEl) restoredEl.textContent = s.restoredText;
      if (conduitLabel) conduitLabel.textContent = 'RAM SCRUB ⇄ SSE';
      path1?.setAttribute('stroke', '#6a5fc1');
      path2?.setAttribute('stroke', '#c2ef4e');
      dot1?.setAttribute('opacity', '1');
      dot2?.setAttribute('opacity', '1');
      cutMark?.setAttribute('opacity', '0');
      if (cloudProcEl) cloudProcEl.textContent = 'SCRUBBED · 1.42 KB/s';
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.airlock-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.airlock-tab').forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      activeScene = tab.dataset.scene || 'apikey';
      renderAirlock();
    });
  });

  const dot1Tween = dot1
    ? manageInfiniteTween(
        dot1,
        gsap.to(dot1, { attr: { cx: 104 }, duration: 1.6, repeat: -1, ease: 'none' })
      )
    : null;
  const dot2Tween = dot2
    ? manageInfiniteTween(
        dot2,
        gsap.to(dot2, { attr: { cx: 16 }, duration: 1.6, repeat: -1, ease: 'none' })
      )
    : null;

  toggleBtn?.addEventListener('click', () => {
    airGapOn = !airGapOn;
    dot1Tween?.setPaused(airGapOn);
    dot2Tween?.setPaused(airGapOn);
    renderAirlock();
  });

  renderAirlock();
}

/* ==========================================================================
   5. 6-TIER REAL HARDWARE BENCHMARK GRID (SENTRY PRICING POLARITY PATTERN)
   ========================================================================== */
interface HardwareTier {
  platform: 'mac' | 'nvidia';
  hardware: string;
  model: string;
  tps: number;
  simplex: number;
  equiv: string;
  featured?: boolean;
}

const HARDWARE_TIERS: HardwareTier[] = [
  {
    platform: 'mac',
    hardware: 'Mac 16 GB',
    model: 'Spark-X2.6-4B Q4_K_M',
    tps: 41,
    simplex: 31.5,
    equiv: '≈ Gemini 2.5 Pro',
  },
  {
    platform: 'mac',
    hardware: 'Mac 24 GB',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    tps: 29.9,
    simplex: 53.4,
    equiv: '≈ Claude Sonnet 4.6',
  },
  {
    platform: 'mac',
    hardware: 'Mac 32 GB',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    tps: 30,
    simplex: 54.2,
    equiv: '≈ Claude Sonnet 4.6',
  },
  {
    platform: 'nvidia',
    hardware: 'NVIDIA 8 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tps: 50,
    simplex: 53.9,
    equiv: '≈ Claude Sonnet 4.6',
  },
  {
    platform: 'nvidia',
    hardware: 'NVIDIA 12 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tps: 68,
    simplex: 53.9,
    equiv: '≈ Claude Sonnet 4.6',
  },
  {
    platform: 'nvidia',
    hardware: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    tps: 128.5,
    simplex: 58.8,
    equiv: '≈ Claude Opus 4.6',
    featured: true,
  },
];

function initBenchmarks() {
  const grid = document.getElementById('hw-grid');
  if (!grid) return;

  const renderGrid = (filter: string) => {
    const items =
      filter === 'all' ? HARDWARE_TIERS : HARDWARE_TIERS.filter((h) => h.platform === filter);

    grid.innerHTML = items
      .map((item) => {
        const cls = item.featured ? 'card-pricing-featured hw-card' : 'card-pricing hw-card';
        const scorePct = Math.min(100, Math.round((item.simplex / 65) * 100));
        return `
          <article class="${cls}">
            <div>
              <div class="hw-card-top">
                <span class="hw-tier-tag">${item.platform === 'mac' ? 'APPLE SILICON' : 'NVIDIA CUDA'}</span>
                ${item.featured ? '<span class="pill-neutral-dark">FLAGSHIP</span>' : ''}
              </div>
              <h3 class="heading-md">${item.hardware}</h3>
              <div class="hw-tps-num">${item.tps} <small>tok/s</small></div>
              <span class="hw-model-code">${item.model}</span>
            </div>
            <div>
              <div class="bar-label">
                <span>SimplexAI 评分</span>
                <strong>${item.simplex}</strong>
              </div>
              <div class="hw-score-bar"><div class="hw-score-fill" style="width: ${scorePct}%"></div></div>
              <div class="hw-meta-foot">
                <span>能力对标</span>
                <span>${item.equiv}</span>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    if (!prefersReduced) {
      gsap.from(grid.children, {
        y: 14,
        opacity: 0,
        duration: 0.35,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      renderGrid(btn.dataset.filter || 'all');
    });
  });

  renderGrid('all');
}

/* ==========================================================================
   6. INSTALL COMMAND CENTER + ED25519 DRY-RUN + SHA-256 PAYLOAD HASH LOCK
   ========================================================================== */
const PINNED_ED25519 = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

const PLATFORM_INSTALLS: Record<
  string,
  { label: string; stableCmd: string; portableCmd: string; note: string }
> = {
  macos: {
    label: 'MACOS APPLE SILICON (.DMG) · ONE-LINE CLI',
    stableCmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    portableCmd: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '免 sudo · Apple Silicon 原生 · 强制 SHA-256 · 升级保留 ~/.lingerx',
  },
  windows: {
    label: 'WINDOWS X64 (SETUP.EXE / PORTABLE.ZIP) · NO WSL NEEDED',
    stableCmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    portableCmd: '$env:LINGERX_DRY_RUN=1; powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '免 UAC · 内置 PowerShell & Git Bash（无需 WSL）· 升级保留 ~/.lingerx',
  },
  linux: {
    label: 'LINUX X64 (.TAR.GZ / DOCKER COMPOSE) · ONE-LINE CLI',
    stableCmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    portableCmd: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '免 sudo · 支持 .tar.gz 与 Docker Compose · 强制 SHA-256 校验',
  },
  mobile: {
    label: 'ANDROID (.APK) & IOS TESTFLIGHT · REMOTE LIVE CENTER',
    stableCmd: '# 前往官方发布页获取 Android (.apk) 与 iOS TestFlight：\n# https://github.com/oldwinter/linger/releases',
    portableCmd: '# 官方入口与移动端配对指引：\n# https://lingerx.oldwinter.top',
    note: 'Android .apk + iOS TestFlight 原生远程审批与 Live Center 旁观',
  },
};

function initInstallAndApproval() {
  let activePlat = 'macos';
  const cmdText = document.getElementById('install-cmd-text');
  const labelEl = document.getElementById('plat-artifact-label');
  const noteEl = document.getElementById('plat-extra-note');
  const channelSelect = document.getElementById('install-channel-select') as HTMLSelectElement | null;
  const copyBtn = document.getElementById('copy-cmd-btn');
  const dryBtn = document.getElementById('run-dryrun-btn');
  const termEl = document.getElementById('dryrun-terminal');

  const updateInstall = () => {
    const cfg = PLATFORM_INSTALLS[activePlat] || PLATFORM_INSTALLS.macos;
    const isPortable = channelSelect?.value === 'portable';
    if (labelEl) labelEl.textContent = cfg.label;
    if (cmdText) cmdText.textContent = isPortable ? cfg.portableCmd : cfg.stableCmd;
    if (noteEl) noteEl.textContent = cfg.note;
  };

  document.querySelectorAll<HTMLButtonElement>('.plat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.plat-btn').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      activePlat = btn.dataset.plat || 'macos';
      updateInstall();
    });
  });

  channelSelect?.addEventListener('change', updateInstall);
  updateInstall();

  copyBtn?.addEventListener('click', async () => {
    const text = cmdText?.textContent || '';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for non-HTTPS local preview
    }
    copyBtn.textContent = 'COPIED ✓';
    setTimeout(() => {
      copyBtn.textContent = 'COPY CMD';
    }, 1600);
  });

  // LINGERX_DRY_RUN=1 Ed25519 Fail-Closed Simulator
  let dryTimers: number[] = [];
  dryBtn?.addEventListener('click', () => {
    dryTimers.forEach((id) => window.clearTimeout(id));
    dryTimers = [];
    if (!termEl) return;

    const lines = [
      `<div class="term-line dim">$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh</div>`,
      `<div class="term-line">[1/4] Fetching Cloudflare Worker signed manifest (v0.13.0)...</div>`,
      `<div class="term-line">[2/4] Verifying Ed25519 signature against pinned key <span class="mono-pink">${PINNED_ED25519}</span></div>`,
      `<div class="term-line">[3/4] SHA-256 artifact checksum matched · ~/.lingerx preservation confirmed</div>`,
      `<div class="term-line"><span class="mono-ok">[PASS · FAIL-CLOSED OK]</span> Dry-run complete: 0 files modified, signature authentic.</div>`,
    ];

    termEl.innerHTML = '';
    lines.forEach((html, idx) => {
      const delay = prefersReduced ? 0 : idx * 280;
      const t = window.setTimeout(() => {
        termEl.insertAdjacentHTML('beforeend', html);
      }, delay);
      dryTimers.push(t);
    });
  });

  // SHA-256 Payload Hash-Lock Approval Card
  const basePayload = JSON.stringify(
    {
      action: 'send_release_webhook',
      target: 'https://ops.internal/deploy',
      version: 'v0.13.0',
      amount_usd: 1200,
    },
    null,
    2
  );
  const tamperedPayload = basePayload.replace('1200', '1209'); // 1-byte tamper!

  const previewEl = document.getElementById('payload-preview');
  const byteNoteEl = document.getElementById('payload-byte-note');
  const expectedEl = document.getElementById('hash-expected');
  const actualEl = document.getElementById('hash-actual');
  const statusBadge = document.getElementById('approval-status-badge');
  const verdictEl = document.getElementById('approval-verdict');
  const cardEl = document.getElementById('approval-card');
  const approveBtn = document.getElementById('approve-btn');
  const tamperBtn = document.getElementById('tamper-btn');
  const resetBtn = document.getElementById('reset-approval-btn');

  // Synchronous fallback SHA-256 + WebCrypto subtle upgrade
  const computeSha256 = async (text: string): Promise<string> => {
    if (window.crypto?.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    return text === basePayload
      ? '8e4d9b12f0c3a74591b86d2e4c3f90a17d6e5b4c2a1908f7e6d5c4b3a2910f8e'
      : '3f1c7a90d8e2b65410c93a7f5b2e81d46c0a9f3e7b2d1845a6c9e0f123456789';
  };

  let expectedHash = '';
  let currentPayload = basePayload;
  let tampered = false;

  const renderApproval = async (state: 'pending' | 'approved' | 'blocked') => {
    if (!expectedHash) expectedHash = await computeSha256(basePayload);
    const liveHash = await computeSha256(currentPayload);

    if (previewEl) previewEl.textContent = currentPayload;
    if (expectedEl) expectedEl.textContent = expectedHash;
    if (actualEl) {
      actualEl.textContent = liveHash;
      actualEl.classList.toggle('mismatch', liveHash !== expectedHash);
    }
    if (byteNoteEl) {
      byteNoteEl.textContent = tampered
        ? `${currentPayload.length} BYTES · 1-BYTE TAMPERED (0 -> 9)`
        : `${currentPayload.length} BYTES · UNMODIFIED`;
    }

    cardEl?.classList.toggle('is-tampered', state === 'blocked' || tampered);
    if (statusBadge) {
      statusBadge.className = 'approval-badge';
      if (state === 'approved') {
        statusBadge.classList.add('status-approved');
        statusBadge.textContent = 'APPROVED ✓';
      } else if (state === 'blocked') {
        statusBadge.classList.add('status-blocked');
        statusBadge.textContent = 'CIRCUIT BROKEN';
      } else {
        statusBadge.classList.add('status-pending');
        statusBadge.textContent = 'PENDING SIGN';
      }
    }

    if (verdictEl) {
      if (state === 'approved') {
        verdictEl.textContent = '放行成功：外发前实时重算 SHA-256 与审批锁定哈希完全一致，载荷已安全签发。';
      } else if (state === 'blocked') {
        verdictEl.textContent =
          'FAIL-CLOSED 熔断拦截！检测到 1 字节篡改（amount_usd: 1200 -> 1209），SHA-256 哈希失配，外发请求已被永久中止。';
      } else {
        verdictEl.textContent =
          '哈希一致：等待用户点击「批准放行」或测试「模拟 1-BYTE 篡改」熔断机制。';
      }
    }
  };

  approveBtn?.addEventListener('click', () => {
    void renderApproval(tampered ? 'blocked' : 'approved');
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    currentPayload = tamperedPayload;
    void renderApproval('blocked');
  });

  resetBtn?.addEventListener('click', () => {
    tampered = false;
    currentPayload = basePayload;
    void renderApproval('pending');
  });

  void renderApproval('pending');
}

/* ==========================================================================
   7. GSAP SCROLLTRIGGER CHOREOGRAPHY (NEVER LEAVES SECTIONS AT OPACITY 0)
   ========================================================================== */
function initScrollMotion() {
  if (prefersReduced) return;

  // Floating sticker mascots parallax drift (paused when offscreen or hidden)
  const astroEl = document.querySelector('.sticker-astronaut');
  if (astroEl) {
    manageInfiniteTween(
      astroEl,
      gsap.to(astroEl, {
        y: -14,
        rotation: 4,
        duration: 3.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })
    );
  }

  const coneEl = document.querySelector('.sticker-cone');
  if (coneEl) {
    manageInfiniteTween(
      coneEl,
      gsap.to(coneEl, {
        y: -10,
        rotation: -5,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })
    );
  }

  // Animate inner cards subtly while keeping every <section> at opacity 1
  gsap.utils.toArray<HTMLElement>('.runtime-card, .guard-card, .bench-chart-card').forEach((el) => {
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

  // Animate benchmark bar widths on scroll
  gsap.utils.toArray<HTMLElement>('.bar-row').forEach((row) => {
    const fill = row.querySelector<HTMLElement>(
      '.bar-fill-dark, .bar-fill-violet, .bar-fill-muted, .bar-fill-pink, .bar-fill-violet-soft'
    );
    if (!fill) return;
    const targetWidth = fill.style.width;
    gsap.fromTo(
      fill,
      { width: '0%' },
      {
        width: targetWidth,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: row,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });
}

initHeroStarfield();
initPolyStrata();
initAirlock();
initBenchmarks();
initInstallAndApproval();
initScrollMotion();

import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
 * 1. Header light/dark band inversion observer
 * -------------------------------------------------------------------------- */
const siteHeader = document.getElementById('siteHeader');
const heroSection = document.querySelector('.gl-hero');
if (siteHeader && heroSection) {
  const updateHeaderMode = () => {
    const rect = heroSection.getBoundingClientRect();
    siteHeader.classList.toggle('is-light', rect.bottom <= 74);
  };
  updateHeaderMode();
  window.addEventListener('scroll', updateHeaderMode, { passive: true });
}

/* --------------------------------------------------------------------------
 * 2. Hero Canvas 2D: GitLab 8-bit Pixel Halftone Dither Control Plane
 * -------------------------------------------------------------------------- */
function initHeroDitherCanvas() {
  const canvas = document.getElementById('heroDitherCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const bayer4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];

  let width = 0;
  let height = 0;
  let rafId = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth || 1200;
    height = canvas.clientHeight || 720;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize);

  const drawFrame = (timeMs: number) => {
    const t = timeMs * 0.00055;
    ctx.clearRect(0, 0, width, height);

    const cell = 10;
    const cols = Math.ceil(width / cell);
    const rows = Math.ceil(height / cell);

    // Dithered gradient plume concentrating on right-bottom architectural diagonal
    for (let r = 0; r < rows; r++) {
      const ny = r / rows;
      for (let c = 0; c < cols; c++) {
        const nx = c / cols;
        const wave =
          Math.sin(nx * 5.2 + t * 1.4) * 0.14 +
          Math.cos(ny * 4.5 - t * 1.1) * 0.12;
        const diag = nx * 0.72 + ny * 0.55 - 0.56 + wave;
        const intensity = Math.max(0, Math.min(1, diag * 1.35));
        const threshold = (bayer4[r & 3][c & 3] + 0.5) / 16;

        if (intensity > threshold * 0.92 && intensity > 0.12) {
          // Brand gradient stops: #7759c2 -> #e53c97 -> #fc6d26
          const gradPos = Math.max(0, Math.min(1, (nx * 0.65 + ny * 0.35 + Math.sin(t) * 0.08)));
          let fill = '#7759c2';
          if (gradPos > 0.68) fill = '#fc6d26';
          else if (gradPos > 0.36) fill = '#e53c97';

          ctx.globalAlpha = 0.1 + intensity * 0.28;
          ctx.fillStyle = fill;
          ctx.fillRect(c * cell, r * cell, cell - 2, cell - 2);
        } else if ((c + r) % 4 === 0) {
          // Subtle graphite dot grid
          ctx.globalAlpha = 0.07;
          ctx.fillStyle = '#fcfbfc';
          ctx.fillRect(c * cell + 3, r * cell + 3, 2, 2);
        }
      }
    }

    ctx.globalAlpha = 1;
    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(drawFrame);
    }
  };

  drawFrame(0);
  window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
}

/* --------------------------------------------------------------------------
 * 3. Closing Gradient Dither Band Canvas (Light Canvas + Brand Halftone)
 * -------------------------------------------------------------------------- */
function initClosingDitherCanvas() {
  const canvas = document.getElementById('closingDitherCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const bayer4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];

  const render = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 1200;
    const h = canvas.clientHeight || 360;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cell = 10;
    const cols = Math.ceil(w / cell);
    const rows = Math.ceil(h / cell);
    for (let r = 0; r < rows; r++) {
      const ny = r / rows;
      for (let c = 0; c < cols; c++) {
        const nx = c / cols;
        const distCenter = Math.hypot((nx - 0.5) * 1.4, (ny - 0.9) * 1.15);
        const intensity = Math.max(0, 1 - distCenter * 1.25);
        const thresh = (bayer4[r & 3][c & 3] + 0.5) / 16;
        if (intensity > thresh && intensity > 0.08) {
          ctx.fillStyle = nx < 0.36 ? '#7759c2' : nx < 0.68 ? '#e53c97' : '#fc6d26';
          ctx.globalAlpha = 0.08 + intensity * 0.16;
          ctx.fillRect(c * cell, r * cell, cell - 2, cell - 2);
        }
      }
    }
    ctx.globalAlpha = 1;
  };

  render();
  window.addEventListener('resize', render);
}

/* --------------------------------------------------------------------------
 * 4. Interactive Module 1: PolyStrata + BasinKV 4-Tier Live Router Canvas
 * -------------------------------------------------------------------------- */
interface PolyTier {
  eyebrow: string;
  badge: string;
  speed: number;
  speedRange: string;
  ctx: string;
  title: string;
  desc: string;
  vramPct: number;
  ramPct: number;
  nvmePct: number;
  vramText: string;
  ramText: string;
  nvmeText: string;
  promo: string;
}

const POLY_TIERS: Record<string, PolyTier> = {
  tier8: {
    eyebrow: '[ QWEN4-35B-A3B // BASINKV 128K ]',
    badge: '8 GB 消费级验证',
    speed: 88,
    speedRange: '实测 82–94 tok/s',
    ctx: '128K',
    title: '8 GB 消费级显存飙至 82–94 tok/s',
    desc: 'Qwen4-35B-A3B 在 BasinKV 稀疏长上下文卸载加持下，仅需 8 GB 显存即可流畅驱动 128K 长对话，零云端 Token 费。',
    vramPct: 62,
    ramPct: 28,
    nvmePct: 10,
    vramText: '7.2 / 8 GB · 62%',
    ramText: '18 GB · 28%',
    nvmeText: '预取命中 99.4% · 10%',
    promo: '<strong>BasinKV 稀疏卸载：</strong>8 GB 显存跑 128K 上下文达 82–94 tok/s，全程 <strong>¥0.00 云端费</strong>。',
  },
  tier12: {
    eyebrow: '[ QWEN3.8-FLASH-NEXT 125B // RTX 3060 12 GB ]',
    badge: '12 GB 跑 125B 旗舰',
    speed: 45.5,
    speedRange: 'RTX 3060 12 GB + 64 GB RAM 实测 45.5 tok/s',
    ctx: '128K',
    title: '12 GB 显卡协同 64 GB 内存跑 125B Claude 级模型',
    desc: 'PolyStrata 将热专家锁在 12 GB GPU VRAM，温专家常驻 64 GB 系统内存，冷专家由 NVMe 零阻塞预取，实测 45.5 tok/s。',
    vramPct: 38,
    ramPct: 48,
    nvmePct: 14,
    vramText: '11.3 / 12 GB · 38%',
    ramText: '52 / 64 GB · 48%',
    nvmeText: '异步零阻塞调入 · 14%',
    promo: '<strong>12 GB 越级 125B：</strong>无需 H100，消费级 RTX 3060 12 GB 即可拥有本地旗舰大脑，<strong>¥0.00 云端费</strong>。',
  },
  tier24: {
    eyebrow: '[ RTX 4090 D 24 GB // BASINKV 256K + DFLASH2 ]',
    badge: 'DFlash2 峰值 399 tok/s',
    speed: 399,
    speedRange: '常规 131–191 tok/s · DFlash2 峰值 399 tok/s',
    ctx: '256K',
    title: 'RTX 4090 D 24 GB 开启 DFlash2 峰值 399 tok/s',
    desc: '24 GB 显存完整承接高频专家与 BasinKV 256K 稀疏上下文，开启 DFlash2 投机解码后代码生成飙升至 399 tok/s。',
    vramPct: 82,
    ramPct: 15,
    nvmePct: 3,
    vramText: '22.4 / 24 GB · 82%',
    ramText: '14 GB 稀疏缓存 · 15%',
    nvmeText: '冷层归档 · 3%',
    promo: '<strong>DFlash2 投机解码：</strong>256K 超长上下文常规 131–191 tok/s，峰值直冲 <strong>399 tok/s</strong>。',
  },
  tierM5: {
    eyebrow: '[ APPLE M5 ULTRA // UNIFIED MEMORY 256K ]',
    badge: '静音统一内存标杆',
    speed: 105,
    speedRange: 'Apple M5 Ultra 稳定 105 tok/s @ 256K',
    ctx: '256K',
    title: 'Apple M5 Ultra 稳定输出 105 tok/s @ 256K',
    desc: '依托统一高带宽内存架构与 BasinKV 稀疏注意力调度，全天候多 Agent 并行推理保持 105 tok/s 稳定吞吐。',
    vramPct: 76,
    ramPct: 20,
    nvmePct: 4,
    vramText: '统一内存热区 · 76%',
    ramText: 'BasinKV 稀疏池 · 20%',
    nvmeText: '冷专家快照 · 4%',
    promo: '<strong>全天候静音工作站：</strong>256K 上下文持续稳定 <strong>105 tok/s</strong>，零云端 API 费用。',
  },
};

function initPolyStrata() {
  let activeKey = 'tier8';
  const canvas = document.getElementById('polyCanvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') ?? null;

  const eyebrowEl = document.getElementById('polyModelEyebrow');
  const badgeEl = document.getElementById('polyTierBadge');
  const speedEl = document.getElementById('polySpeedVal');
  const rangeEl = document.getElementById('polySpeedRange');
  const ctxEl = document.getElementById('polyCtxVal');
  const titleEl = document.getElementById('polyTitle');
  const descEl = document.getElementById('polyDesc');
  const vramBar = document.getElementById('polyVramBar');
  const ramBar = document.getElementById('polyRamBar');
  const nvmeBar = document.getElementById('polyNvmeBar');
  const vramText = document.getElementById('polyVramText');
  const ramText = document.getElementById('polyRamText');
  const nvmeText = document.getElementById('polyNvmeText');
  const promoEl = document.getElementById('polyPromoNote');

  const speedProxy = { val: POLY_TIERS.tier8.speed };

  const applyTier = (key: string) => {
    const tier = POLY_TIERS[key];
    if (!tier) return;
    activeKey = key;

    document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]').forEach((btn) => {
      const match = btn.dataset.polyTier === key;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-selected', String(match));
    });

    if (eyebrowEl) eyebrowEl.textContent = tier.eyebrow;
    if (badgeEl) badgeEl.textContent = tier.badge;
    if (rangeEl) rangeEl.textContent = tier.speedRange;
    if (ctxEl) ctxEl.textContent = tier.ctx;
    if (titleEl) titleEl.textContent = tier.title;
    if (descEl) descEl.textContent = tier.desc;
    if (vramText) vramText.textContent = tier.vramText;
    if (ramText) ramText.textContent = tier.ramText;
    if (nvmeText) nvmeText.textContent = tier.nvmeText;
    if (vramBar) vramBar.style.width = `${tier.vramPct}%`;
    if (ramBar) ramBar.style.width = `${tier.ramPct}%`;
    if (nvmeBar) nvmeBar.style.width = `${tier.nvmePct}%`;
    if (promoEl) promoEl.innerHTML = tier.promo;

    if (speedEl) {
      if (prefersReducedMotion) {
        speedProxy.val = tier.speed;
        speedEl.textContent = Number.isInteger(tier.speed) ? String(tier.speed) : tier.speed.toFixed(1);
      } else {
        gsap.to(speedProxy, {
          val: tier.speed,
          duration: 0.55,
          ease: 'power2.out',
          onUpdate: () => {
            speedEl.textContent = Number.isInteger(tier.speed)
              ? String(Math.round(speedProxy.val))
              : speedProxy.val.toFixed(1);
          },
        });
      }
    }
  };

  document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.polyTier) applyTier(btn.dataset.polyTier);
    });
  });

  if (!canvas || !ctx) return;

  let w = 600;
  let h = 320;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth || 600;
    h = canvas.clientHeight || 320;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const particles = Array.from({ length: 34 }, (_, i) => ({
    lane: i % 3,
    x: (i / 34) * 1.1,
    speed: 0.0022 + (i % 5) * 0.0007,
    size: 5 + (i % 3) * 2,
  }));

  let rafId = 0;
  const drawPoly = (timeMs: number) => {
    const t = timeMs * 0.001;
    const tier = POLY_TIERS[activeKey];
    ctx.clearRect(0, 0, w, h);

    // Architectural hairline background grid
    ctx.strokeStyle = 'rgba(69, 66, 77, 0.45)';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 24; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const lanes = [
      { label: 'GPU VRAM · HOT EXPERTS', y: 56, color: '#fc6d26', pct: tier.vramPct },
      { label: 'SYS RAM · WARM EXPERTS', y: 124, color: '#e53c97', pct: tier.ramPct },
      { label: 'NVMe SSD · COLD ZERO-STALL', y: 192, color: '#7759c2', pct: tier.nvmePct },
    ];

    lanes.forEach((lane) => {
      ctx.fillStyle = '#a2a1a6';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillText(`${lane.label} [${lane.pct}%]`, 18, lane.y - 12);

      ctx.strokeStyle = '#45424d';
      ctx.strokeRect(18, lane.y, w - 36, 26);

      // Fill proportion bar with pixel-block segments
      const activeW = ((w - 40) * lane.pct) / 100;
      ctx.fillStyle = lane.color;
      ctx.globalAlpha = 0.24;
      ctx.fillRect(20, lane.y + 2, activeW, 22);
      ctx.globalAlpha = 1;
    });

    // Moving square MoE token packets
    const speedMult = Math.max(0.7, Math.min(2.6, tier.speed / 70));
    particles.forEach((p) => {
      if (!prefersReducedMotion) {
        p.x += p.speed * speedMult;
        if (p.x > 1) p.x = 0;
      }
      const lane = lanes[p.lane];
      const px = 22 + p.x * (w - 48);
      const py = lane.y + 13 - p.size / 2;
      ctx.fillStyle = lane.color;
      ctx.fillRect(px, py, p.size, p.size);
    });

    // BasinKV Sparse Retention Curve at bottom
    const curveTop = 240;
    const curveBottom = h - 18;
    ctx.fillStyle = '#a2a1a6';
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText(`BASINKV SPARSE KV-CACHE CURVE (${tier.ctx} WINDOW)`, 18, curveTop - 6);

    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const frac = i / 48;
      const x = 18 + frac * (w - 36);
      const sink = Math.exp(-frac * 9) * 0.9;
      const recent = Math.exp(-(1 - frac) * 7) * 0.95;
      const middle = 0.14 + Math.sin(frac * 14 + t * 2.2) * 0.05;
      const y = curveBottom - Math.min(1, sink + recent + middle) * (curveBottom - curveTop - 6);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#fc6d26';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(drawPoly);
    }
  };

  drawPoly(0);
  window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
}

/* --------------------------------------------------------------------------
 * 5. Interactive Module 2: Privacy Airlock 3-Scenario + Air-Gap 0 B Hard Lock
 * -------------------------------------------------------------------------- */
interface AirlockScene {
  inputHtml: string;
  maskedHtml: string;
  restoredHtml: string;
  bytesNormal: string;
  ramPairs: Array<[string, string]>;
}

const AIRLOCK_SCENES: Record<string, AirlockScene> = {
  apikey: {
    inputHtml:
      '请检查生产环境部署脚本，使用密钥 <span class="gl-token-secret">sk-live-9f8a4c2d7e11b093</span> 刷新支付回调网关并生成审计报告。',
    maskedHtml:
      '请检查生产环境部署脚本，使用密钥 <span class="gl-token-mask">[RAM_KEY_01]</span> 刷新支付回调网关并生成审计报告。',
    restoredHtml:
      '已完成脚本审计：建议轮换 <span class="gl-token-secret">sk-live-9f8a4c2d7e11b093</span> 并开启只读权限范围（已在本地内存毫秒还原）。',
    bytesNormal: '412 B (已脱敏)',
    ramPairs: [
      ['sk-live-9f8a4c2d7e11b093', '[RAM_KEY_01]'],
      ['存储介质', 'Volatile RAM Only (零落盘)'],
    ],
  },
  intranet: {
    inputHtml:
      '排查内网核心库 <span class="gl-token-secret">10.24.8.19:5432</span> 慢查询，对比集群节点 <span class="gl-token-secret">10.24.8.22</span> 的锁等待日志。',
    maskedHtml:
      '排查内网核心库 <span class="gl-token-mask">[NET_HOST_A:5432]</span> 慢查询，对比集群节点 <span class="gl-token-mask">[NET_HOST_B]</span> 的锁等待日志。',
    restoredHtml:
      '诊断完成：<span class="gl-token-secret">10.24.8.19:5432</span> 存在索引膨胀，已在 SSE 流边界无损映射回 <span class="gl-token-secret">10.24.8.22</span> 拓扑。',
    bytesNormal: '386 B (已脱敏)',
    ramPairs: [
      ['10.24.8.19', '[NET_HOST_A]'],
      ['10.24.8.22', '[NET_HOST_B]'],
    ],
  },
  codename: {
    inputHtml:
      '汇总 <span class="gl-token-secret">Project-Helios-Q4</span> 并购估值模型，同步给财务负责人 <span class="gl-token-secret">lin.chen@corp.internal</span> 复核。',
    maskedHtml:
      '汇总 <span class="gl-token-mask">[CODENAME_X7]</span> 并购估值模型，同步给财务负责人 <span class="gl-token-mask">[CONTACT_02]</span> 复核。',
    restoredHtml:
      '<span class="gl-token-secret">Project-Helios-Q4</span> 估值摘要已就绪，草稿等待 <span class="gl-token-secret">lin.chen@corp.internal</span> 审批（云端零明文）。',
    bytesNormal: '448 B (已脱敏)',
    ramPairs: [
      ['Project-Helios-Q4', '[CODENAME_X7]'],
      ['lin.chen@corp.internal', '[CONTACT_02]'],
    ],
  },
};

function initAirlock() {
  let currentScene = 'apikey';
  let airGapped = false;

  const pipelineEl = document.getElementById('airlockPipeline');
  const inputEl = document.getElementById('airlockInput');
  const mapEl = document.getElementById('airlockMap');
  const maskedEl = document.getElementById('airlockMasked');
  const restoredEl = document.getElementById('airlockRestored');
  const bytesEl = document.getElementById('airlockBytes');
  const midLabelEl = document.getElementById('airlockMidLabel');
  const statusBadgeEl = document.getElementById('airlockStatusBadge');
  const restoreBadgeEl = document.getElementById('airlockRestoreBadge');
  const noteEl = document.getElementById('airlockNote');
  const toggleBtn = document.getElementById('airgapToggle');
  const toggleLabel = document.getElementById('airgapBtnLabel');

  const render = () => {
    const scene = AIRLOCK_SCENES[currentScene];
    if (!scene) return;

    if (inputEl) inputEl.innerHTML = scene.inputHtml;
    if (mapEl) {
      mapEl.innerHTML = scene.ramPairs
        .map(([k, v]) => `<div class="gl-ram-row"><span>${k}</span><strong>→ ${v}</strong></div>`)
        .join('');
    }

    if (pipelineEl) pipelineEl.classList.toggle('is-airgapped', airGapped);
    if (toggleBtn) {
      toggleBtn.classList.toggle('is-locked', airGapped);
      toggleBtn.setAttribute('aria-pressed', String(airGapped));
    }
    if (toggleLabel) {
      toggleLabel.textContent = airGapped
        ? 'Air-Gap 0 B 硬锁已激活（点击解除）'
        : '开启 Air-Gap 0 B 四进程硬锁';
    }

    if (airGapped) {
      if (midLabelEl) midLabelEl.textContent = '[ 2. AIR-GAPPED HARD BLOCK ]';
      if (statusBadgeEl) statusBadgeEl.textContent = '公网出站已硬阻断 0 B';
      if (maskedEl) {
        maskedEl.innerHTML =
          '<span class="gl-token-blocked">[EGRESS BLOCKED · 0 BYTES]</span> 四进程纯本地硬锁生效：所有公网 Socket 已被操作系统级策略拒绝，请求自动路由至本机 PolyStrata 推理。';
      }
      if (bytesEl) bytesEl.textContent = '0 B (四进程硬锁)';
      if (restoreBadgeEl) restoreBadgeEl.textContent = '纯本地 PolyStrata 直出';
      if (restoredEl) restoredEl.innerHTML = scene.restoredHtml;
      if (noteEl) {
        noteEl.textContent = 'Air-Gap 离线模式下全程不触碰任何云端节点，四进程公网出站字节严格归零 (0 B)。';
      }
    } else {
      if (midLabelEl) midLabelEl.textContent = '[ 2. OUTBOUND EGRESS ]';
      if (statusBadgeEl) statusBadgeEl.textContent = '脱敏占位符放行';
      if (maskedEl) maskedEl.innerHTML = scene.maskedHtml;
      if (bytesEl) bytesEl.textContent = scene.bytesNormal;
      if (restoreBadgeEl) restoreBadgeEl.textContent = '毫秒级本地原位还原';
      if (restoredEl) restoredEl.innerHTML = scene.restoredHtml;
      if (noteEl) {
        noteEl.textContent = 'SSE 流式令牌在抵达客户端内存边界时即时替换回原始上下文，磁盘与云端日志中零明文残留。';
      }
    }

    document.querySelectorAll<HTMLElement>('.gl-audit-ext').forEach((el) => {
      el.classList.toggle('is-blocked', airGapped);
      el.textContent = airGapped ? '0 B · AIR-GAP BLOCKED' : (el.dataset.extNormal || '');
    });
  };

  document.querySelectorAll<HTMLButtonElement>('[data-airlock-scene]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.airlockScene;
      if (!next) return;
      currentScene = next;
      document.querySelectorAll<HTMLButtonElement>('[data-airlock-scene]').forEach((b) => {
        const match = b.dataset.airlockScene === next;
        b.classList.toggle('is-active', match);
        b.setAttribute('aria-selected', String(match));
      });
      render();
    });
  });

  toggleBtn?.addEventListener('click', () => {
    airGapped = !airGapped;
    render();
  });

  render();
}

/* --------------------------------------------------------------------------
 * 6. Interactive Module 3: 6-Tier Verified Consumer Hardware Filter + Bars
 * -------------------------------------------------------------------------- */
interface HwRow {
  vendor: 'mac' | 'nvidia';
  name: string;
  model: string;
  tok: number;
  score: number;
  parity: string;
}

const HW_ROWS: HwRow[] = [
  { vendor: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tok: 41, score: 31.5, parity: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: 29.9, score: 53.4, parity: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tok: 30, score: 54.2, parity: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 50, score: 53.9, parity: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 68, score: 53.9, parity: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: 128.5, score: 58.8, parity: '≈ Claude Opus 4.6' },
];

function initBenchmarks() {
  const grid = document.getElementById('hwBenchmarkGrid');
  if (!grid) return;

  const renderRows = (filter: string) => {
    const items = filter === 'all' ? HW_ROWS : HW_ROWS.filter((r) => r.vendor === filter);
    grid.innerHTML = items
      .map((item) => {
        const pct = Math.min(100, Math.round((item.tok / 130) * 100));
        return `
          <article class="gl-hw-card">
            <div class="gl-hw-top">
              <span class="gl-hw-name">${item.name}</span>
              <span class="gl-hw-tier-tag">${item.parity}</span>
            </div>
            <div class="gl-hw-model">${item.model}</div>
            <div class="gl-hw-speed-row">
              <span class="gl-hw-tok">${item.tok} <small>tok/s</small></span>
              <span class="gl-hw-score">SimplexAI ${item.score}</span>
            </div>
            <div class="gl-hw-rail"><div class="gl-hw-fill" style="width: ${pct}%"></div></div>
          </article>
        `;
      })
      .join('');
  };

  document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.hwFilter || 'all';
      document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]').forEach((b) => {
        const match = b.dataset.hwFilter === f;
        b.classList.toggle('is-active', match);
        b.setAttribute('aria-selected', String(match));
      });
      renderRows(f);
    });
  });

  renderRows('all');

  // Set comparison bar widths immediately if reduced motion, otherwise trigger via ScrollTrigger
  const barEls = Array.from(document.querySelectorAll<HTMLElement>('[data-bar-width]'));
  const fillBars = () => {
    barEls.forEach((el) => {
      el.style.width = `${el.dataset.barWidth || '0'}%`;
    });
  };
  if (prefersReducedMotion) {
    fillBars();
  } else {
    ScrollTrigger.create({
      trigger: '#benchmarks',
      start: 'top 80%',
      once: true,
      onEnter: fillBars,
    });
  }
}

/* --------------------------------------------------------------------------
 * 7. Interactive Module 4: Install Switcher + Ed25519 Dry Run + SHA-256 Lock
 * -------------------------------------------------------------------------- */
const INSTALL_DATA: Record<string, { cmd: string; pkg: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    pkg: '原生包：<strong>macOS Apple Silicon (.dmg)</strong> · 免 sudo · 升级保留 <code>~/.lingerx</code>',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    pkg: '原生包：<strong>Windows x64 (setup.exe / portable.zip)</strong> · 内置 PowerShell &amp; Git Bash，无需 WSL · 免 UAC',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    pkg: '原生包：<strong>Linux x64 (.tar.gz / Docker Compose)</strong> · 免 sudo · 强制 SHA-256 校验',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/#mobile-releases',
    pkg: '移动端：<strong>Android (.apk) + iOS TestFlight</strong> · 局域网端到端加密同步 Live Center',
  },
};

function initInstallAndApproval() {
  let currentOs = 'macos';
  const cmdEl = document.getElementById('installCmdText');
  const pkgEl = document.getElementById('installPkgNote');
  const copyBtn = document.getElementById('copyCmdBtn');
  const dryRunBtn = document.getElementById('runDryRunBtn');
  const dryRunOut = document.getElementById('dryRunOutput');

  document.querySelectorAll<HTMLButtonElement>('[data-os]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const os = btn.dataset.os;
      if (!os || !INSTALL_DATA[os]) return;
      currentOs = os;
      document.querySelectorAll<HTMLButtonElement>('[data-os]').forEach((b) => {
        const match = b.dataset.os === os;
        b.classList.toggle('is-active', match);
        b.setAttribute('aria-selected', String(match));
      });
      if (cmdEl) cmdEl.textContent = INSTALL_DATA[os].cmd;
      if (pkgEl) pkgEl.innerHTML = INSTALL_DATA[os].pkg;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    const text = INSTALL_DATA[currentOs]?.cmd || '';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard may be restricted in headless contexts
    }
    copyBtn.textContent = '已复制';
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1600);
  });

  let dryTimer: number | null = null;
  dryRunBtn?.addEventListener('click', () => {
    if (!dryRunOut) return;
    if (dryTimer) window.clearInterval(dryTimer);
    const lines = [
      `$ LINGERX_DRY_RUN=1 ${currentOs === 'windows' ? 'irm https://lingerx.oldwinter.top/install.ps1 | iex' : 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh'}`,
      '[1/4] 连接 Cloudflare Worker 边缘验签节点 (Fail-Closed)...',
      '[2/4] 核对固定 Ed25519 公钥指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[3/4] 签名与安装包 SHA-256 校验通过 · 目标保留 ~/.lingerx 用户数据',
      '[4/4] DRY_RUN 完成：0 文件写入、免 sudo / 免 UAC、供应链完整可信 [PASS]',
    ];
    if (prefersReducedMotion) {
      dryRunOut.textContent = lines.join('\n');
      return;
    }
    let idx = 1;
    dryRunOut.textContent = lines[0];
    dryTimer = window.setInterval(() => {
      idx += 1;
      dryRunOut.textContent = lines.slice(0, idx).join('\n');
      if (idx >= lines.length && dryTimer) {
        window.clearInterval(dryTimer);
        dryTimer = null;
      }
    }, 280);
  });

  // SHA-256 Payload Hash Lock Approval Card
  const card = document.getElementById('shaApprovalCard');
  const statusPill = document.getElementById('shaStatusPill');
  const payloadPreview = document.getElementById('shaPayloadPreview');
  const liveHashEl = document.getElementById('shaLiveHash');
  const lockedHashEl = document.getElementById('shaLockedHash');
  const msgEl = document.getElementById('shaMessage');
  const approveBtn = document.getElementById('shaApproveBtn');
  const tamperBtn = document.getElementById('shaTamperBtn');
  const resetBtn = document.getElementById('shaResetBtn');

  const ORIGINAL_PAYLOAD = `{
  "target": "oldwinter/linger",
  "release": "v0.13.0",
  "budget_usd": 0.00,
  "air_gap_policy": "strict"
}`;
  const TAMPERED_PAYLOAD = `{
  "target": "oldwinter/linger",
  "release": "v0.13.0",
  "budget_usd": 9.00,
  "air_gap_policy": "strict"
}`;
  const ORIGINAL_HASH = 'e84b91c07a52d4f18b630c994a71d2f83e50c1a49b2276d0f4e18a3b9c02d714';
  const TAMPERED_HASH = '4f09d2e7b118c4a092e5f36d78a14c2be9910fa367d208b5c1a449f80e317a62';

  let isTampered = false;

  const setApprovalState = (mode: 'pending' | 'approved' | 'tripped') => {
    if (!card || !statusPill || !payloadPreview || !liveHashEl || !lockedHashEl || !msgEl) return;
    card.classList.remove('is-approved', 'is-tripped');
    lockedHashEl.textContent = ORIGINAL_HASH;

    if (mode === 'pending') {
      isTampered = false;
      payloadPreview.textContent = ORIGINAL_PAYLOAD;
      liveHashEl.textContent = ORIGINAL_HASH;
      statusPill.textContent = '待人工审批';
      msgEl.textContent = '哈希完全一致：可批准放行，或点击右侧按钮注入 1 字节篡改验证 Fail-Closed 熔断。';
    } else if (mode === 'approved') {
      if (isTampered) {
        card.classList.add('is-tripped');
        statusPill.textContent = '已熔断 · 拒绝放行';
        msgEl.textContent = 'Fail-Closed 拦截成功：执行前复核 SHA-256 与审批锁定值不匹配，外发动作已强制中止。';
      } else {
        card.classList.add('is-approved');
        statusPill.textContent = '校验一致 · 已放行';
        msgEl.textContent = 'SHA-256 载荷哈希锁双端一致，本次外发已签名放行并记入本地不可篡改审计日志。';
      }
    } else {
      isTampered = true;
      card.classList.add('is-tripped');
      payloadPreview.textContent = TAMPERED_PAYLOAD;
      liveHashEl.textContent = TAMPERED_HASH;
      statusPill.textContent = '1-BIT 篡改 · 熔断';
      msgEl.textContent = '检测到 1 字节变动 ("budget_usd": 0.00 → 9.00)，SHA-256 摘要雪崩变化，Fail-Closed 熔断器立即阻断执行！';
    }
  };

  approveBtn?.addEventListener('click', () => setApprovalState('approved'));
  tamperBtn?.addEventListener('click', () => setApprovalState('tripped'));
  resetBtn?.addEventListener('click', () => setApprovalState('pending'));
}

/* --------------------------------------------------------------------------
 * 8. Subtle GSAP Motion Choreography (Hero always opacity 1 at 0s!)
 * -------------------------------------------------------------------------- */
function initScrollChoreography() {
  if (prefersReducedMotion) return;

  // Gentle vertical settle on cards without hiding whole sections at opacity: 0
  gsap.utils.toArray<HTMLElement>('.gl-card-numbered, .gl-card-stat, .gl-bench-panel').forEach((card) => {
    gsap.fromTo(
      card,
      { y: 18 },
      {
        y: 0,
        duration: 0.55,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });
}

initHeroDitherCanvas();
initClosingDitherCanvas();
initPolyStrata();
initAirlock();
initBenchmarks();
initInstallAndApproval();
initScrollChoreography();

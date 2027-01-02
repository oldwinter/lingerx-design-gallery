import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { manageInfiniteTween, mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. FLOATING NAV DARK -> LIGHT SWITCH & MOBILE DRAWER                       */
/* -------------------------------------------------------------------------- */
const navEl = document.querySelector<HTMLElement>('.dk-nav');
const heroEl = document.getElementById('hero');
const menuBtn = document.getElementById('mobile-menu-btn');
const mobileDrawer = document.getElementById('mobile-drawer');

function updateNavTheme() {
  if (!navEl || !heroEl) return;
  const heroRect = heroEl.getBoundingClientRect();
  const isLight = heroRect.bottom <= 150;
  navEl.classList.toggle('dk-nav--light', isLight);
  navEl.classList.toggle('dk-nav--dark', !isLight);
}

window.addEventListener('scroll', updateNavTheme, { passive: true });
updateNavTheme();

if (menuBtn && mobileDrawer) {
  menuBtn.addEventListener('click', () => {
    const open = mobileDrawer.hasAttribute('hidden');
    if (open) {
      mobileDrawer.removeAttribute('hidden');
      menuBtn.setAttribute('aria-expanded', 'true');
    } else {
      mobileDrawer.setAttribute('hidden', '');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });
  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.setAttribute('hidden', '');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* -------------------------------------------------------------------------- */
/* 2. HERO CANVAS 2D — DOCKER PARTICLE FIELD & CONTAINER ISOLATION GRID       */
/* -------------------------------------------------------------------------- */
function initHeroCanvas() {
  const canvas = document.getElementById('hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let mx = 0.68;
  let my = 0.36;

  interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    r: number;
    blue: boolean;
    alpha: number;
  }

  let particles: Particle[] = [];

  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    width = Math.max(320, rect.width);
    height = Math.max(400, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(72, Math.floor((width * height) / 18000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() < 0.25 ? 2.2 : 1.3,
      blue: Math.random() < 0.34,
      alpha: 0.22 + Math.random() * 0.52,
    }));
  }

  resize();
  window.addEventListener(
    'pointermove',
    (e) => {
      mx = e.clientX / Math.max(1, window.innerWidth);
      my = e.clientY / Math.max(1, window.innerHeight);
    },
    { passive: true }
  );

  let tick = 0;

  function drawFrame() {
    tick += 0.012;
    ctx!.clearRect(0, 0, width, height);

    // Subtle Docker architectural square grid on right field
    const cell = 48;
    ctx!.strokeStyle = 'rgba(255, 253, 250, 0.045)';
    ctx!.lineWidth = 1;
    for (let x = Math.floor(width * 0.45); x < width; x += cell) {
      ctx!.beginPath();
      ctx!.moveTo(x, 0);
      ctx!.lineTo(x, height);
      ctx!.stroke();
    }
    for (let y = 0; y < height; y += cell) {
      ctx!.beginPath();
      ctx!.moveTo(Math.floor(width * 0.45), y);
      ctx!.lineTo(width, y);
      ctx!.stroke();
    }

    // Isometric container sandbox stack on upper right
    const cx = width * (0.77 + (mx - 0.5) * 0.025);
    const cy = height * (0.34 + (my - 0.5) * 0.025);
    const blocks = [
      { ox: -54, oy: -46, w: 96, h: 40, label: 'VRAM · HOT', accent: true },
      { ox: 12, oy: 12, w: 108, h: 40, label: 'RAM · WARM', accent: false },
      { ox: -38, oy: 70, w: 118, h: 40, label: 'AIRLOCK · 0 B', accent: false },
    ];

    if (width > 820) {
      // Routing lines between container blocks
      ctx!.strokeStyle = 'rgba(97, 114, 255, 0.42)';
      ctx!.lineWidth = 1.25;
      ctx!.setLineDash([4, 4]);
      ctx!.beginPath();
      ctx!.moveTo(cx - 6, cy - 6);
      ctx!.lineTo(cx + 42, cy + 12);
      ctx!.lineTo(cx + 20, cy + 70);
      ctx!.stroke();
      ctx!.setLineDash([]);

      // Moving packet pulse along routing line
      const pT = (tick * 0.7) % 1;
      const px = cx - 6 + (48 * pT);
      const py = cy - 6 + (18 * pT);
      ctx!.fillStyle = '#6172ff';
      ctx!.beginPath();
      ctx!.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx!.fill();

      blocks.forEach((b, idx) => {
        const bx = cx + b.ox;
        const by = cy + b.oy + Math.sin(tick * 1.4 + idx * 1.2) * 3;
        ctx!.fillStyle = b.accent ? 'rgba(71, 91, 255, 0.16)' : 'rgba(29, 29, 29, 0.85)';
        ctx!.strokeStyle = b.accent ? '#475bff' : 'rgba(255, 253, 250, 0.16)';
        ctx!.lineWidth = 1;
        ctx!.fillRect(bx, by, b.w, b.h);
        ctx!.strokeRect(bx, by, b.w, b.h);

        ctx!.fillStyle = b.accent ? '#adb6ff' : '#babec4';
        ctx!.font = '10px "JetBrains Mono", monospace';
        ctx!.fillText(b.label, bx + 10, by + 24);
      });
    }

    // Sparse crisp white & Docker Blue particle field
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!prefersReduced) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;
      }

      ctx!.fillStyle = p.blue
        ? `rgba(97, 114, 255, ${p.alpha})`
        : `rgba(255, 253, 250, ${p.alpha * 0.85})`;
      ctx!.beginPath();
      ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx!.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = dx * dx + dy * dy;
        if (dist < 13000) {
          ctx!.strokeStyle = `rgba(173, 182, 255, ${(1 - dist / 13000) * 0.11})`;
          ctx!.lineWidth = 1;
          ctx!.beginPath();
          ctx!.moveTo(p.x, p.y);
          ctx!.lineTo(q.x, q.y);
          ctx!.stroke();
        }
      }
    }
  }

  mountCanvasLoop(canvas, () => drawFrame(), { onResize: resize });
}

/* -------------------------------------------------------------------------- */
/* 3. POLYSTRATA MOE + BASINKV INTERACTIVE CANVAS & 4-TIER SWITCHER           */
/* -------------------------------------------------------------------------- */
interface PolyProfile {
  tpsBase: number;
  tpsDflash?: number;
  tpsText: string;
  tpsDflashText?: string;
  model: string;
  ctx: string;
  split: string;
  note: string;
  hotRatio: number;
  warmRatio: number;
  coldRatio: number;
  ctxK: number;
}

const POLY_PROFILES: Record<string, PolyProfile> = {
  '8gb': {
    tpsBase: 88,
    tpsText: '82–94',
    model: 'Qwen4-35B-A3B · 消费级 8 GB VRAM + 32 GB RAM',
    ctx: '128K (BasinKV 稀疏卸载)',
    split: 'VRAM 28% · RAM 56% · NVMe 16%',
    note: '8 GB 入门显卡稳跑 128K 长上下文，无 OOM 焦虑',
    hotRatio: 0.28,
    warmRatio: 0.56,
    coldRatio: 0.16,
    ctxK: 128,
  },
  '12gb': {
    tpsBase: 45.5,
    tpsText: '45.5',
    model: 'Qwen3.8-Flash-Next (125B MoE) · RTX 3060 12 GB + 64 GB RAM',
    ctx: '128K (BasinKV 稀疏卸载)',
    split: 'VRAM 34% · RAM 54% · NVMe 12%',
    note: '消费级 12 GB 显卡直跑 125B Claude 级大模型',
    hotRatio: 0.34,
    warmRatio: 0.54,
    coldRatio: 0.12,
    ctxK: 128,
  },
  '24gb': {
    tpsBase: 191,
    tpsDflash: 399,
    tpsText: '131–191',
    tpsDflashText: '399',
    model: 'Qwen4-35B-A3B · RTX 4090 D 24 GB + 64 GB RAM',
    ctx: '256K (BasinKV 256K 满血)',
    split: 'VRAM 68% · RAM 26% · NVMe 6%',
    note: '开启 DFlash2 投机解码峰值直冲 399 tok/s',
    hotRatio: 0.68,
    warmRatio: 0.26,
    coldRatio: 0.06,
    ctxK: 256,
  },
  m5: {
    tpsBase: 105,
    tpsText: '105',
    model: 'Qwen4-35B-A3B · Apple M5 Ultra 统一内存',
    ctx: '256K (零拷贝统一内存池)',
    split: 'Unified GPU 74% · RAM 22% · NVMe 4%',
    note: 'Apple 硅片零拷贝带宽稳定 105 tok/s @ 256K',
    hotRatio: 0.74,
    warmRatio: 0.22,
    coldRatio: 0.04,
    ctxK: 256,
  },
};

function initPolyStrata() {
  const tabsWrap = document.getElementById('poly-tier-tabs');
  const dflashBtn = document.getElementById('dflash-toggle');
  const tpsEl = document.getElementById('poly-tps');
  const modelEl = document.getElementById('poly-model');
  const ctxEl = document.getElementById('poly-ctx');
  const splitEl = document.getElementById('poly-split');
  const noteEl = document.getElementById('poly-note');
  const canvas = document.getElementById('poly-canvas') as HTMLCanvasElement | null;

  let activeTier = '12gb';
  let dflashOn = false;

  function renderProfile() {
    const p = POLY_PROFILES[activeTier];
    const useBoost = dflashOn && activeTier === '24gb' && p.tpsDflashText;
    const targetDisplay = useBoost ? p.tpsDflashText! : p.tpsText;

    if (tpsEl) {
      if (!prefersReduced && !targetDisplay.includes('–')) {
        const startVal = parseFloat(tpsEl.textContent || '45.5') || 45.5;
        const endVal = parseFloat(targetDisplay);
        const obj = { v: startVal };
        gsap.to(obj, {
          v: endVal,
          duration: 0.55,
          ease: 'power2.out',
          onUpdate: () => {
            tpsEl.textContent = Number.isInteger(endVal) ? Math.round(obj.v).toString() : obj.v.toFixed(1);
          },
        });
      } else {
        tpsEl.textContent = targetDisplay;
      }
    }
    if (modelEl) modelEl.textContent = p.model;
    if (ctxEl) ctxEl.textContent = useBoost ? '256K (BasinKV + DFlash2 投机解码)' : p.ctx;
    if (splitEl) splitEl.textContent = p.split;
    if (noteEl) noteEl.textContent = useBoost ? 'DFlash2 投机解码已激活：峰值 399 tok/s @ 256K' : p.note;

    if (dflashBtn) {
      dflashBtn.classList.toggle('is-on', dflashOn);
      dflashBtn.setAttribute('aria-pressed', String(dflashOn));
      dflashBtn.textContent = dflashOn
        ? activeTier === '24gb'
          ? 'DFlash2 投机解码：已开启 (399 tok/s)'
          : 'DFlash2 投机解码：已开启 (切 4090 D 看峰值)'
        : 'DFlash2 投机解码：关闭';
    }
  }

  tabsWrap?.querySelectorAll<HTMLButtonElement>('.dk-os-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTier = btn.dataset.tier || '12gb';
      tabsWrap.querySelectorAll('.dk-os-tab').forEach((b) => {
        const isAct = b === btn;
        b.classList.toggle('is-active', isAct);
        b.setAttribute('aria-selected', String(isAct));
      });
      renderProfile();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    dflashOn = !dflashOn;
    if (dflashOn && activeTier !== '24gb') {
      activeTier = '24gb';
      tabsWrap?.querySelectorAll<HTMLButtonElement>('.dk-os-tab').forEach((b) => {
        const isAct = b.dataset.tier === '24gb';
        b.classList.toggle('is-active', isAct);
        b.setAttribute('aria-selected', String(isAct));
      });
    }
    renderProfile();
  });

  renderProfile();

  // Canvas 2D live expert routing + BasinKV curve
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let t = 0;

  function drawPoly() {
    t += 0.03;
    const rect = canvas!.getBoundingClientRect();
    const w = Math.max(300, rect.width);
    const h = 300;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas!.width !== Math.round(w * dpr) || canvas!.height !== Math.round(h * dpr)) {
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
    }
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.clearRect(0, 0, w, h);

    const p = POLY_PROFILES[activeTier];
    const boost = dflashOn && activeTier === '24gb' ? 1.85 : 1.0;

    // Top half: 32 MoE Expert Cells Grid (Hot / Warm / Cold)
    const padX = 16;
    const cols = 16;
    const gap = 6;
    const cellW = (w - padX * 2 - gap * (cols - 1)) / cols;
    const cellH = 34;

    ctx!.fillStyle = '#95989f';
    ctx!.font = '10px "JetBrains Mono", monospace';
    ctx!.fillText(`MOE EXPERT ROUTER · 32 ACTIVE EXPERTS (${p.ctxK}K CONTEXT)`, padX, 16);

    const hotCount = Math.round(32 * p.hotRatio);
    const warmCount = Math.round(32 * p.warmRatio);

    for (let i = 0; i < 32; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = padX + c * (cellW + gap);
      const y = 26 + r * (cellH + gap);

      const pulse = 0.55 + 0.45 * Math.sin(t * 2.4 * boost + i * 0.7);
      if (i < hotCount) {
        ctx!.fillStyle = `rgba(71, 91, 255, ${0.45 + pulse * 0.5})`;
        ctx!.strokeStyle = '#6172ff';
      } else if (i < hotCount + warmCount) {
        ctx!.fillStyle = `rgba(173, 182, 255, ${0.22 + pulse * 0.35})`;
        ctx!.strokeStyle = 'rgba(173, 182, 255, 0.5)';
      } else {
        ctx!.fillStyle = 'rgba(102, 101, 100, 0.25)';
        ctx!.strokeStyle = '#3b3b3a';
      }
      ctx!.lineWidth = 1;
      ctx!.fillRect(x, y, cellW, cellH);
      ctx!.strokeRect(x, y, cellW, cellH);
    }

    // Bottom half: BasinKV Sparse Attention Curve vs Dense KV Baseline
    const chartTop = 128;
    const chartBottom = 276;
    const chartH = chartBottom - chartTop;
    const chartW = w - padX * 2;

    ctx!.fillStyle = '#95989f';
    ctx!.fillText('BASINKV SPARSE KV-CACHE CURVE VS DENSE KV (MEMORY FOOTPRINT)', padX, chartTop - 10);

    // Grid lines
    ctx!.strokeStyle = 'rgba(255, 253, 250, 0.08)';
    for (let g = 0; g <= 3; g++) {
      const gy = chartTop + (chartH / 3) * g;
      ctx!.beginPath();
      ctx!.moveTo(padX, gy);
      ctx!.lineTo(w - padX, gy);
      ctx!.stroke();
    }

    // Dense baseline (linear growth, dashed)
    ctx!.strokeStyle = 'rgba(149, 152, 159, 0.45)';
    ctx!.setLineDash([4, 4]);
    ctx!.lineWidth = 1.5;
    ctx!.beginPath();
    ctx!.moveTo(padX, chartBottom - 8);
    ctx!.lineTo(padX + chartW, chartTop + 12);
    ctx!.stroke();
    ctx!.setLineDash([]);

    // BasinKV sparse curve (logarithmic plateau)
    ctx!.strokeStyle = '#475bff';
    ctx!.lineWidth = 2.5;
    ctx!.beginPath();
    const steps = 48;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const x = padX + u * chartW;
      const sparseRatio = 1 - Math.exp(-u * 4.2) * 0.72 - 0.28;
      const wave = Math.sin(u * 9 - t * 2.6 * boost) * 2.4;
      const y = chartBottom - 10 - sparseRatio * (chartH * (p.ctxK === 256 ? 0.48 : 0.36)) + wave;
      if (s === 0) ctx!.moveTo(x, y);
      else ctx!.lineTo(x, y);
    }
    ctx!.stroke();

    // Moving cursor dot on BasinKV curve
    const scanU = (t * 0.16 * boost) % 1;
    const scanX = padX + scanU * chartW;
    const scanSparse = 1 - Math.exp(-scanU * 4.2) * 0.72 - 0.28;
    const scanY = chartBottom - 10 - scanSparse * (chartH * (p.ctxK === 256 ? 0.48 : 0.36));
    ctx!.fillStyle = '#fffdfa';
    ctx!.beginPath();
    ctx!.arc(scanX, scanY, 4, 0, Math.PI * 2);
    ctx!.fill();

    // Axis captions
    ctx!.fillStyle = '#babec4';
    ctx!.fillText('0K', padX, chartBottom + 16);
    ctx!.fillText(`${p.ctxK / 2}K`, padX + chartW * 0.48, chartBottom + 16);
    ctx!.fillText(`${p.ctxK}K`, padX + chartW - 26, chartBottom + 16);
    ctx!.fillStyle = '#adb6ff';
    ctx!.fillText('BasinKV 稀疏压降', padX + chartW - 110, chartBottom - 54);
  }

  mountCanvasLoop(canvas, () => drawPoly());
}

/* -------------------------------------------------------------------------- */
/* 4. PRIVACY AIRLOCK — 3 SCENARIOS + AIR-GAP 0 B HARD LOCK                   */
/* -------------------------------------------------------------------------- */
interface AirlockScenario {
  rawHtml: string;
  maskedHtml: string;
  restoredHtml: string;
  tokenTag: string;
  bytes: string;
}

const AIRLOCK_SCENES: Record<string, AirlockScenario> = {
  apikey: {
    rawHtml:
      '排查线上支付回调失败，使用密钥 <span class="dk-token-raw">sk-live-9f8e7d6c5b4a3210</span> 请求账单诊断接口，定位超时根因。',
    maskedHtml:
      '排查线上支付回调失败，使用密钥 <span class="dk-token-mask">[LX_KEY_01]</span> 请求账单诊断接口，定位超时根因。',
    restoredHtml:
      '诊断结论：密钥 <span class="dk-token-raw">sk-live-9f8e7d6c5b4a3210</span> 鉴权正常，超时源于下游 TLS 握手重试；已生成补丁。',
    tokenTag: '[LX_KEY_01]',
    bytes: '1.4 KB (已脱敏)',
  },
  ip: {
    rawHtml:
      '连接内网核心库 <span class="dk-token-raw">10.24.8.19:5432</span> 抓取慢查询计划，核对索引命中率并输出迁移 SQL。',
    maskedHtml:
      '连接内网核心库 <span class="dk-token-mask">[LX_IP_02]:5432</span> 抓取慢查询计划，核对索引命中率并输出迁移 SQL。',
    restoredHtml:
      '已针对 <span class="dk-token-raw">10.24.8.19:5432</span> 生成并发建索引脚本（CONCURRENTLY），预计降低 68% 锁等待。',
    tokenTag: '[LX_IP_02]',
    bytes: '1.1 KB (已脱敏)',
  },
  codename: {
    rawHtml:
      '汇总机密项目 <span class="dk-token-raw">Project-Hyperion-Q4</span> 全部研发评审纪要，生成下周里程碑风险清单。',
    maskedHtml:
      '汇总机密项目 <span class="dk-token-mask">[LX_PROJ_03]</span> 全部研发评审纪要，生成下周里程碑风险清单。',
    restoredHtml:
      '<span class="dk-token-raw">Project-Hyperion-Q4</span> 风险清单已写入本机 Memory Wiki，并同步给 Claude Code 与 Codex。',
    tokenTag: '[LX_PROJ_03]',
    bytes: '1.6 KB (已脱敏)',
  },
};

function initAirlock() {
  const tabsWrap = document.getElementById('airlock-scenarios');
  const toggleBtn = document.getElementById('airgap-toggle');
  const toggleLabel = document.getElementById('airgap-label');
  const rawEl = document.getElementById('airlock-raw');
  const maskedEl = document.getElementById('airlock-masked');
  const restoredEl = document.getElementById('airlock-restored');
  const wireBadge = document.getElementById('airlock-wire-badge');
  const restoreBadge = document.getElementById('airlock-restore-badge');
  const wireLine = document.getElementById('airlock-wire-line');
  const packetDot = document.getElementById('airlock-packet');
  const cutMark = document.getElementById('airlock-cut-mark');
  const cloudL2 = document.getElementById('airlock-cloud-l2');
  const cloudL3 = document.getElementById('airlock-cloud-l3');
  const auditCloud = document.getElementById('audit-cloud');
  const auditTotal = document.getElementById('audit-total');

  let activeScene = 'apikey';
  let airGapLocked = false;

  function updateAirlock() {
    const sc = AIRLOCK_SCENES[activeScene];
    if (rawEl) rawEl.innerHTML = sc.rawHtml;

    if (airGapLocked) {
      if (maskedEl) {
        maskedEl.innerHTML =
          '<span class="dk-token-blocked">[AIR-GAP LOCKED · 0 B EGRESS]</span>\n所有公网出站已硬阻断。指令已路由至本机 PolyStrata (127.0.0.1) 四进程离线推理。';
      }
      if (restoredEl) restoredEl.innerHTML = sc.restoredHtml;
      if (wireBadge) wireBadge.textContent = '0 B 硬阻断';
      if (restoreBadge) restoreBadge.textContent = '纯本地直出';
      if (toggleLabel) toggleLabel.textContent = 'Air-Gap 已锁定 · 0 B';
      toggleBtn?.classList.add('is-locked');
      toggleBtn?.setAttribute('aria-pressed', 'true');
      wireLine?.setAttribute('stroke', '#d92d20');
      wireLine?.setAttribute('stroke-dasharray', '3 5');
      packetDot?.setAttribute('opacity', '0');
      cutMark?.setAttribute('opacity', '1');
      if (cloudL2) cloudL2.textContent = 'DISCONNECTED';
      if (cloudL3) cloudL3.textContent = 'OUTBOUND: 0 B';
      if (auditCloud) auditCloud.textContent = '0 B (硬锁阻断)';
      if (auditTotal) auditTotal.textContent = '0 B / 纯本地四进程';
    } else {
      if (maskedEl) maskedEl.innerHTML = sc.maskedHtml;
      if (restoredEl) restoredEl.innerHTML = sc.restoredHtml;
      if (wireBadge) wireBadge.textContent = 'RAM 双向脱敏';
      if (restoreBadge) restoreBadge.textContent = 'SSE 毫秒还原';
      if (toggleLabel) toggleLabel.textContent = '混合气闸脱敏中';
      toggleBtn?.classList.remove('is-locked');
      toggleBtn?.setAttribute('aria-pressed', 'false');
      wireLine?.setAttribute('stroke', '#475bff');
      wireLine?.setAttribute('stroke-dasharray', '6 4');
      packetDot?.setAttribute('opacity', '1');
      cutMark?.setAttribute('opacity', '0');
      if (cloudL2) cloudL2.textContent = sc.tokenTag;
      if (cloudL3) cloudL3.textContent = 'ZERO SECRETS';
      if (auditCloud) auditCloud.textContent = sc.bytes;
      if (auditTotal) auditTotal.textContent = `${sc.bytes} / 0 明文泄漏`;
    }
  }

  tabsWrap?.querySelectorAll<HTMLButtonElement>('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeScene = btn.dataset.scene || 'apikey';
      tabsWrap.querySelectorAll('button').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('dk-btn--primary', active);
        b.classList.toggle('dk-btn--outline', !active);
        b.setAttribute('aria-selected', String(active));
      });
      updateAirlock();
    });
  });

  const packetTween = packetDot
    ? manageInfiniteTween(
        packetDot,
        gsap.fromTo(
          packetDot,
          { attr: { cx: 112 } },
          { attr: { cx: 206 }, duration: 1.4, repeat: -1, ease: 'none' }
        )
      )
    : null;

  toggleBtn?.addEventListener('click', () => {
    airGapLocked = !airGapLocked;
    packetTween?.setPaused(airGapLocked);
    updateAirlock();
  });

  updateAirlock();
}

/* -------------------------------------------------------------------------- */
/* 5. BENCHMARKS — 6 VERIFIED HARDWARE TIERS FILTER                           */
/* -------------------------------------------------------------------------- */
interface HardwareRow {
  platform: 'mac' | 'nvidia';
  hw: string;
  model: string;
  tps: number;
  score: string;
  equiv: string;
}

const HARDWARE_ROWS: HardwareRow[] = [
  { platform: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, score: '31.5', equiv: '≈ Gemini 2.5 Pro' },
  { platform: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: '53.4', equiv: '≈ Claude Sonnet 4.6' },
  { platform: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, score: '54.2', equiv: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, score: '53.9', equiv: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, score: '53.9', equiv: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: '58.8', equiv: '≈ Claude Opus 4.6' },
];

function initBenchmarks() {
  const container = document.getElementById('bench-rows');
  const tabs = document.getElementById('bench-filter-tabs');
  if (!container) return;

  function renderRows(filter: string) {
    const list = filter === 'all' ? HARDWARE_ROWS : HARDWARE_ROWS.filter((r) => r.platform === filter);
    container!.innerHTML = list
      .map((r) => {
        const pct = Math.min(100, Math.round((r.tps / 135) * 100));
        return `<div class="dk-size-row">
          <div class="dk-size-hw">${r.hw}</div>
          <div class="dk-size-model">${r.model}</div>
          <div class="dk-size-tps-col">
            <span class="dk-size-tps-val">${r.tps} tok/s</span>
            <span class="dk-size-bar"><i style="width:${pct}%"></i></span>
          </div>
          <div class="dk-size-score">${r.score}</div>
          <div class="dk-size-tier">${r.equiv}</div>
        </div>`;
      })
      .join('');
  }

  tabs?.querySelectorAll<HTMLButtonElement>('.dk-os-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      tabs.querySelectorAll('.dk-os-tab').forEach((b) => {
        const act = b === btn;
        b.classList.toggle('is-active', act);
        b.setAttribute('aria-selected', String(act));
      });
      renderRows(btn.dataset.filter || 'all');
    });
  });

  renderRows('all');
}

/* -------------------------------------------------------------------------- */
/* 6. 24 GB 4-TIER PROCESS ATTRIBUTION SAFE DECOMPRESSION                     */
/* -------------------------------------------------------------------------- */
function initMemoryReclaim() {
  const btn = document.getElementById('mem-reclaim-btn');
  const totalEl = document.getElementById('mem-total-used');
  const s2 = document.getElementById('seg-t2');
  const s3 = document.getElementById('seg-t3');
  const v2 = document.getElementById('val-t2');
  const v3 = document.getElementById('val-t3');
  const statusEl = document.getElementById('mem-status');

  let reclaimed = false;

  btn?.addEventListener('click', () => {
    reclaimed = !reclaimed;
    if (reclaimed) {
      if (totalEl) totalEl.textContent = '13.9 GB / 24.0 GB (58%)';
      if (s2) s2.style.width = '14%';
      if (s3) s3.style.width = '3%';
      if (v2) v2.textContent = '3.1 GB · 已压缩 2.7 GB';
      if (v3) v3.textContent = '0.5 GB · 已回收 2.8 GB';
      if (statusEl) statusEl.textContent = '已安全释放 5.5 GB 冷缓存！4 个活跃 Agent（Claude Code / Codex / Pi / Antigravity）零中断保活。';
      btn.textContent = '恢复高负载状态';
    } else {
      if (totalEl) totalEl.textContent = '19.4 GB / 24.0 GB (81%)';
      if (s2) s2.style.width = '24%';
      if (s3) s3.style.width = '14%';
      if (v2) v2.textContent = '5.8 GB · 按需压缩';
      if (v3) v3.textContent = '3.3 GB · 可释放';
      if (statusEl) statusEl.textContent = '状态：4 个活跃 Agent 运行中（L1 热升级保活就绪）。点击“一键安全减压”仅回收 T2/T3 冷缓存，绝不终止活跃 Agent。';
      btn.textContent = '一键安全减压';
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 7. INSTALL CONSOLE, LINGERX_DRY_RUN=1 & SHA-256 HASH-LOCK APPROVAL         */
/* -------------------------------------------------------------------------- */
const OS_DATA: Record<string, { pkg: string; cmd: string; desc: string }> = {
  macos: {
    pkg: 'Apple Silicon (.dmg) · Native ARM64',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    desc: '支持 Apple Silicon 原生 .dmg 与免 sudo 一行部署，升级自动保留 ~/.lingerx 本地记忆与规则。',
  },
  windows: {
    pkg: 'Windows x64 (setup.exe / portable.zip)',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    desc: '内置 PowerShell & Git Bash，无需 WSL、免 UAC 提权，强制校验 SHA-256 摘要。',
  },
  linux: {
    pkg: 'Linux x64 (.tar.gz / Docker Compose)',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    desc: '提供独立 .tar.gz 二进制与 Docker Compose 编排模板，支持 LINGERX_DRY_RUN=1 零副作用预检。',
  },
  mobile: {
    pkg: 'Android (.apk) + iOS TestFlight',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | LINGERX_TARGET=mobile sh',
    desc: '移动端伴侣实时同步 Live Center 审批与 SHA-256 外发哈希锁，随时随地一键批准或熔断。',
  },
};

function copyText(text: string, btn: HTMLButtonElement) {
  const prev = btn.textContent;
  navigator.clipboard?.writeText(text).catch(() => {});
  btn.textContent = '已复制 ✓';
  window.setTimeout(() => {
    btn.textContent = prev;
  }, 1500);
}

function initInstallAndHashlock() {
  const osTabs = document.getElementById('os-tabs');
  const pkgEl = document.getElementById('os-pkg-label');
  const cmdEl = document.getElementById('install-cmd');
  const descEl = document.getElementById('os-desc');
  const copyBtn = document.getElementById('install-copy-btn') as HTMLButtonElement | null;
  const dryBtn = document.getElementById('dryrun-btn') as HTMLButtonElement | null;
  const dryOut = document.getElementById('dryrun-out');
  const dryStatus = document.getElementById('dryrun-status');

  let currentOs = 'macos';
  let dryTimer: number | undefined;

  osTabs?.querySelectorAll<HTMLButtonElement>('.dk-os-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentOs = btn.dataset.os || 'macos';
      osTabs.querySelectorAll('.dk-os-tab').forEach((b) => {
        const act = b === btn;
        b.classList.toggle('is-active', act);
        b.setAttribute('aria-selected', String(act));
      });
      const data = OS_DATA[currentOs];
      if (pkgEl) pkgEl.textContent = data.pkg;
      if (cmdEl) cmdEl.textContent = data.cmd;
      if (descEl) descEl.textContent = data.desc;
    });
  });

  copyBtn?.addEventListener('click', () => {
    copyText(OS_DATA[currentOs].cmd, copyBtn);
  });

  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => copyText(btn.dataset.copy || '', btn));
  });

  dryBtn?.addEventListener('click', () => {
    if (!dryOut || !dryStatus) return;
    if (dryTimer) window.clearInterval(dryTimer);

    const lines = [
      `$ LINGERX_DRY_RUN=1 ${OS_DATA[currentOs].cmd}`,
      '[edge] Connecting Cloudflare Worker verifier (Fail-Closed)...',
      '[sig ] Pinned Ed25519 PubKey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[sig ] Signature verified: VALID (Ed25519 · v0.13.0 manifest)',
      '[hash] SHA-256 artifact checksum: MATCHED (0 tampered bytes)',
      '[fs  ] Checking ~/.lingerx state... PRESERVED (0 side effects)',
      '[done] DRY-RUN PASSED — ready for zero-sudo local install.',
    ];

    dryStatus.textContent = 'VERIFYING...';
    dryOut.textContent = '';

    if (prefersReduced) {
      dryOut.textContent = lines.join('\n');
      dryStatus.textContent = 'VERIFIED ✓';
      return;
    }

    let idx = 0;
    dryTimer = window.setInterval(() => {
      dryOut.textContent += (idx === 0 ? '' : '\n') + lines[idx];
      idx++;
      if (idx >= lines.length) {
        window.clearInterval(dryTimer);
        dryStatus.textContent = 'VERIFIED ✓';
      }
    }, 220);
  });

  // SHA-256 Payload Hash-Lock Card
  const badge = document.getElementById('hashlock-badge');
  const payloadEl = document.getElementById('hashlock-payload');
  const computedEl = document.getElementById('hashlock-computed');
  const msgEl = document.getElementById('hashlock-msg');
  const approveBtn = document.getElementById('hashlock-approve');
  const tamperBtn = document.getElementById('hashlock-tamper');
  const resetBtn = document.getElementById('hashlock-reset');

  const CLEAN_PAYLOAD = '{"release":"v0.13.0","dryRun":false,"egress":"approved"}';
  const TAMPER_PAYLOAD = '{"release":"v0.13.0","dryRun":false,"egress":"aqqroved"}';
  const CLEAN_HASH = '8f4e2a9c71b04d6e35c8a1f920d7e4b6a1c3f8d2904e5a7b1c2d3e4f5a6b7c8d';
  const TAMPER_HASH = 'c91d04fa883e7b1192a4f0c5d87e210b3a6c9e14f702d8a3b5c1e9f042a7b612';

  let tampered = false;

  function resetCard() {
    tampered = false;
    if (payloadEl) payloadEl.textContent = CLEAN_PAYLOAD;
    if (computedEl) {
      computedEl.textContent = CLEAN_HASH;
      computedEl.classList.remove('is-mismatch');
    }
    if (badge) {
      badge.textContent = 'WAITING APPROVAL';
      badge.className = 'dk-approval-badge';
    }
    if (msgEl) {
      msgEl.textContent = '摘要一致（64 hex match）。等待你的显式批准，或点击右侧模拟 1 字节载荷篡改。';
      msgEl.classList.remove('is-tripped');
    }
  }

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      if (msgEl) {
        msgEl.textContent = '拒绝放行：载荷已触发 1-bit 篡改熔断，必须重置并重新生成签名摘要。';
        msgEl.classList.add('is-tripped');
      }
      return;
    }
    if (badge) {
      badge.textContent = 'APPROVED · SIGNED';
      badge.className = 'dk-approval-badge is-approved';
    }
    if (msgEl) {
      msgEl.textContent = 'SHA-256 哈希锁核验通过，已签发单次外发令牌并写入本机透明审计日志。';
      msgEl.classList.remove('is-tripped');
    }
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    if (payloadEl) payloadEl.textContent = TAMPER_PAYLOAD;
    if (computedEl) {
      computedEl.textContent = TAMPER_HASH;
      computedEl.classList.add('is-mismatch');
    }
    if (badge) {
      badge.textContent = 'FAIL-CLOSED · TRIPPED';
      badge.className = 'dk-approval-badge is-tripped';
    }
    if (msgEl) {
      msgEl.textContent = '检测到 1-bit 载荷篡改（"approved" → "aqqroved"），SHA-256 摘要雪崩失配！外发通道已强制熔断阻断。';
      msgEl.classList.add('is-tripped');
    }
  });

  resetBtn?.addEventListener('click', resetCard);

  // Footer Human / Machine toggle
  const footerMode = document.getElementById('footer-mode-toggle');
  footerMode?.querySelectorAll<HTMLButtonElement>('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      footerMode.querySelectorAll('button').forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });
}

/* -------------------------------------------------------------------------- */
/* 8. GSAP SCROLLTRIGGER CHOREOGRAPHY (NEVER STUCK AT OPACITY 0)              */
/* -------------------------------------------------------------------------- */
function initAnimations() {
  if (prefersReduced) return;

  gsap.from('.dk-pillar-card', {
    y: 26,
    duration: 0.65,
    stagger: 0.1,
    ease: 'power2.out',
    clearProps: 'transform',
    scrollTrigger: { trigger: '.dk-pillar-grid', start: 'top 86%', once: true },
  });

  gsap.from('.dk-stat-card', {
    y: 24,
    duration: 0.65,
    stagger: 0.1,
    ease: 'power2.out',
    clearProps: 'transform',
    scrollTrigger: { trigger: '.dk-stat-grid', start: 'top 86%', once: true },
  });

  gsap.from('.dk-feature-cell', {
    y: 20,
    duration: 0.55,
    stagger: 0.08,
    ease: 'power2.out',
    clearProps: 'transform',
    scrollTrigger: { trigger: '.dk-feature-cells', start: 'top 88%', once: true },
  });

  document.querySelectorAll<HTMLElement>('.dk-bar-fill').forEach((bar) => {
    const pct = bar.dataset.pct || '50';
    gsap.fromTo(
      bar,
      { width: '0%' },
      {
        width: `${pct}%`,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: bar.closest('.dk-quote-card'), start: 'top 85%', once: true },
      }
    );
  });
}

initHeroCanvas();
initPolyStrata();
initAirlock();
initBenchmarks();
initMemoryReclaim();
initInstallAndHashlock();
initAnimations();

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. Mobile Navigation Drawer                                                */
/* -------------------------------------------------------------------------- */
const menuBtn = document.getElementById('mobile-menu-toggle');
const mobileDrawer = document.getElementById('mobile-drawer');
if (menuBtn && mobileDrawer) {
  menuBtn.addEventListener('click', () => {
    const isHidden = mobileDrawer.hasAttribute('hidden');
    if (isHidden) {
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
/* 2. Hero Canvas 2D — MiniMax Atmospheric Spectrum & Orbital Neural Field    */
/* -------------------------------------------------------------------------- */
function initHeroCanvas() {
  const canvas = document.getElementById('hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const nodes = Array.from({ length: 28 }, (_, i) => ({
    angle: (i / 28) * Math.PI * 2,
    radiusX: 260 + (i % 5) * 86,
    radiusY: 96 + (i % 4) * 34,
    speed: 0.00025 + (i % 5) * 0.00009,
    size: 2.2 + (i % 3) * 1.1,
    color: ['#ff5530', '#ea5ec1', '#1456f0', '#a855f7', '#0a0a0a'][i % 5],
  }));

  function resize() {
    if (!canvas) return;
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || 620;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }

  resize();
  window.addEventListener('resize', resize);

  let rafId = 0;
  function draw(now: number) {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = 220;

    // Subtle crisp hairline grid
    ctx.strokeStyle = 'rgba(10, 10, 10, 0.035)';
    ctx.lineWidth = 1;
    const step = 64;
    for (let x = cx % step; x < width; x += step) {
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

    // Soft atmospheric washes matching the 4 MiniMax product identities
    const washes = [
      { x: cx - 320, y: 150, r: 220, c: 'rgba(255, 85, 48, 0.075)' },
      { x: cx + 310, y: 165, r: 230, c: 'rgba(20, 86, 240, 0.07)' },
      { x: cx + 10, y: 290, r: 250, c: 'rgba(234, 94, 193, 0.055)' },
    ];
    for (const w of washes) {
      const grad = ctx.createRadialGradient(w.x, w.y, 10, w.x, w.y, w.r);
      grad.addColorStop(0, w.c);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Concentric orbital paths
    for (let ring = 0; ring < 3; ring++) {
      ctx.strokeStyle = `rgba(10, 10, 10, ${0.06 - ring * 0.015})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 260 + ring * 145, 95 + ring * 48, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Orbital nodes & subtle connections
    const pts: Array<{ x: number; y: number; color: string; size: number }> = [];
    for (const n of nodes) {
      const a = n.angle + (prefersReducedMotion ? 0 : now * n.speed);
      const x = cx + Math.cos(a) * Math.min(n.radiusX, width * 0.46);
      const y = cy + Math.sin(a) * n.radiusY;
      pts.push({ x, y, color: n.color, size: n.size });
    }

    ctx.lineWidth = 0.8;
    for (let i = 0; i < pts.length; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % pts.length];
      const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      if (dist < 170) {
        ctx.strokeStyle = 'rgba(10, 10, 10, 0.06)';
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
      ctx.fillStyle = p1.color;
      ctx.globalAlpha = 0.62;
      ctx.beginPath();
      ctx.arc(p1.x, p1.y, p1.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(draw);
    }
  }

  draw(0);
  window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
}

/* -------------------------------------------------------------------------- */
/* 3. Matrix Focus Filter Pills                                               */
/* -------------------------------------------------------------------------- */
const focusPills = document.querySelectorAll<HTMLButtonElement>('[data-focus-card]');
const matrixCards = document.querySelectorAll<HTMLElement>('[data-card-group]');
focusPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    const group = pill.dataset.focusCard || 'all';
    focusPills.forEach((p) => p.classList.toggle('is-active', p === pill));
    matrixCards.forEach((card) => {
      const match = group === 'all' || card.dataset.cardGroup === group;
      card.classList.toggle('is-dimmed', !match);
    });
  });
});

/* -------------------------------------------------------------------------- */
/* 4. PolyStrata MoE + BasinKV Real-Time Routing Canvas                       */
/* -------------------------------------------------------------------------- */
interface PolyTier {
  id: string;
  model: string;
  badge: string;
  desc: string;
  baseSpeed: number;
  dflashSpeed: number;
  ctx: string;
  vram: string;
  ram: string;
  hotRate: string;
  kvSave: string;
  stall: string;
  range: string;
  hotRatio: number;
  warmRatio: number;
  coldRatio: number;
}

const POLY_TIERS: Record<string, PolyTier> = {
  rtx8: {
    id: 'rtx8',
    model: 'Qwen4-35B-A3B · BasinKV 128K',
    badge: '8 GB 稀疏卸载',
    desc: '消费级 8 GB 显存通过 BasinKV 稀疏长上下文卸载维持 128K 满窗吞吐，实测稳定 82–94 tok/s。',
    baseSpeed: 88.4,
    dflashSpeed: 132.0,
    ctx: '128K',
    vram: '7.4 / 8 GB',
    ram: '32 GB RAM',
    hotRate: '91.2%',
    kvSave: '-76%',
    stall: '0.0 ms',
    range: '82–94 tok/s',
    hotRatio: 0.56,
    warmRatio: 0.32,
    coldRatio: 0.12,
  },
  rtx12: {
    id: 'rtx12',
    model: 'Qwen3.8-Flash-Next (125B Claude 级)',
    badge: '12 GB 跑 125B',
    desc: 'RTX 3060 12 GB + 64 GB RAM 协同：热专家常驻显存、温专家协同内存、冷专家 NVMe 零阻塞调入，实测 45.5 tok/s。',
    baseSpeed: 45.5,
    dflashSpeed: 74.2,
    ctx: '128K',
    vram: '11.4 / 12 GB',
    ram: '64 GB RAM + NVMe',
    hotRate: '84.6%',
    kvSave: '-81%',
    stall: '0.0 ms',
    range: '45.5 tok/s 实测',
    hotRatio: 0.42,
    warmRatio: 0.38,
    coldRatio: 0.2,
  },
  rtx24: {
    id: 'rtx24',
    model: 'Qwen4-35B-A3B · RTX 4090 D 256K',
    badge: 'DFlash2 399 tok/s',
    desc: 'RTX 4090 D 24 GB 常规 256K 长窗达 131–191 tok/s；开启 DFlash2 投机解码后瞬间飙升至 399 tok/s 峰值。',
    baseSpeed: 176.5,
    dflashSpeed: 399.0,
    ctx: '256K',
    vram: '22.8 / 24 GB',
    ram: '64 GB RAM',
    hotRate: '96.4%',
    kvSave: '-79%',
    stall: '0.0 ms',
    range: '131–191 / 399 tok/s',
    hotRatio: 0.72,
    warmRatio: 0.22,
    coldRatio: 0.06,
  },
  m5: {
    id: 'm5',
    model: 'Qwen4-35B-A3B · Apple M5 Ultra',
    badge: '统一内存 256K',
    desc: 'Apple M5 Ultra 高带宽统一内存直连热/温专家池，256K 超长上下文下持续稳定输出 105 tok/s。',
    baseSpeed: 105.0,
    dflashSpeed: 158.0,
    ctx: '256K',
    vram: 'Unified Memory',
    ram: '高带宽共享池',
    hotRate: '94.8%',
    kvSave: '-74%',
    stall: '0.0 ms',
    range: '105 tok/s @ 256K',
    hotRatio: 0.68,
    warmRatio: 0.28,
    coldRatio: 0.04,
  },
};

function initPolyStrata() {
  const canvas = document.getElementById('poly-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') || null;
  const modelEl = document.getElementById('poly-model-name');
  const badgeEl = document.getElementById('poly-mode-badge');
  const descEl = document.getElementById('poly-tier-desc');
  const speedEl = document.getElementById('poly-speed-value');
  const ctxEl = document.getElementById('poly-ctx');
  const vramEl = document.getElementById('poly-vram');
  const ramEl = document.getElementById('poly-ram');
  const hotRateEl = document.getElementById('poly-hot-rate');
  const kvSaveEl = document.getElementById('poly-kv-save');
  const stallEl = document.getElementById('poly-stall');
  const rangeEl = document.getElementById('poly-range');
  const dflashBtn = document.getElementById('dflash-toggle');
  const dflashStateEl = document.getElementById('dflash-state');

  let currentKey = 'rtx8';
  let dflashOn = false;
  const speedObj = { val: POLY_TIERS.rtx8.baseSpeed };

  const tierButtons = document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]');

  function applyTier(key: string) {
    const tier = POLY_TIERS[key] || POLY_TIERS.rtx8;
    currentKey = tier.id;
    tierButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.polyTier === currentKey);
    });

    if (modelEl) modelEl.textContent = tier.model;
    if (badgeEl) badgeEl.textContent = dflashOn && tier.id === 'rtx24' ? 'DFlash2 已开启' : tier.badge;
    if (descEl) descEl.textContent = tier.desc;
    if (ctxEl) ctxEl.textContent = tier.ctx;
    if (vramEl) vramEl.textContent = tier.vram;
    if (ramEl) ramEl.textContent = tier.ram;
    if (hotRateEl) hotRateEl.textContent = tier.hotRate;
    if (kvSaveEl) kvSaveEl.textContent = tier.kvSave;
    if (stallEl) stallEl.textContent = tier.stall;
    if (rangeEl) rangeEl.textContent = tier.range;

    const targetSpeed = dflashOn ? tier.dflashSpeed : tier.baseSpeed;
    if (prefersReducedMotion) {
      speedObj.val = targetSpeed;
      if (speedEl) speedEl.textContent = targetSpeed.toFixed(1);
    } else {
      gsap.to(speedObj, {
        val: targetSpeed,
        duration: 0.65,
        ease: 'power2.out',
        onUpdate: () => {
          if (speedEl) speedEl.textContent = speedObj.val.toFixed(1);
        },
      });
    }
  }

  tierButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.polyTier || 'rtx8';
      if (k === 'rtx24') {
        dflashOn = true;
        if (dflashBtn) dflashBtn.setAttribute('aria-pressed', 'true');
        if (dflashStateEl) dflashStateEl.textContent = '已开启 (399 tok/s)';
      }
      applyTier(k);
    });
  });

  if (dflashBtn) {
    dflashBtn.addEventListener('click', () => {
      dflashOn = !dflashOn;
      dflashBtn.setAttribute('aria-pressed', String(dflashOn));
      if (dflashStateEl) dflashStateEl.textContent = dflashOn ? '已开启' : '关闭';
      applyTier(currentKey);
    });
  }

  applyTier('rtx8');

  if (!canvas || !ctx) return;

  const particles = Array.from({ length: 34 }, (_, i) => ({
    t: (i / 34) + Math.random() * 0.1,
    lane: i % 3,
    speed: 0.0028 + (i % 4) * 0.0009,
    radius: 3 + (i % 2) * 1.4,
  }));

  function renderCanvas(now: number) {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 720;
    const h = canvas.clientHeight || 290;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const tier = POLY_TIERS[currentKey];
    const leftX = 36;
    const routerX = w * 0.24;
    const poolX = w * 0.64;
    const outX = w - 34;

    const lanes = [
      { y: 66, label: 'HOT · GPU VRAM', color: '#ff5530', ratio: tier.hotRatio },
      { y: 138, label: 'WARM · SYSTEM RAM', color: '#1456f0', ratio: tier.warmRatio },
      { y: 210, label: 'COLD · NVMe ZERO-STALL', color: '#a855f7', ratio: tier.coldRatio },
    ];

    // Background BasinKV sparse context wave at bottom
    ctx.beginPath();
    const baseWaveY = h - 22;
    ctx.moveTo(20, baseWaveY);
    for (let x = 20; x <= w - 20; x += 12) {
      const phase = prefersReducedMotion ? 0 : now * 0.0022;
      const amp = dflashOn ? 11 : 7;
      const y = baseWaveY - 12 - Math.sin(x * 0.025 + phase) * amp * (0.4 + tier.hotRatio * 0.6);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w - 20, baseWaveY);
    ctx.closePath();
    ctx.fillStyle = 'rgba(20, 86, 240, 0.07)';
    ctx.fill();

    // Draw routing lanes (curves first)
    lanes.forEach((lane) => {
      ctx.strokeStyle = 'rgba(10, 10, 10, 0.09)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(leftX, 138);
      ctx.bezierCurveTo(routerX, 138, routerX + 40, lane.y, poolX, lane.y);
      ctx.bezierCurveTo(poolX + 60, lane.y, outX - 60, 138, outX, 138);
      ctx.stroke();
    });

    // Moving expert particles BEHIND pill nodes so text stays 100% crisp
    const speedMult = dflashOn ? 1.85 : 1 + tier.hotRatio * 0.45;
    particles.forEach((p) => {
      if (!prefersReducedMotion) {
        p.t = (p.t + p.speed * speedMult) % 1;
      }
      const lane = lanes[p.lane];
      const t = p.t;
      let x = 0;
      let y = 0;
      if (t < 0.55) {
        const u = t / 0.55;
        x = leftX + (poolX - leftX) * u;
        y = 138 + (lane.y - 138) * (u * u * (3 - 2 * u));
      } else {
        const u = (t - 0.55) / 0.45;
        x = poolX + (outX - poolX) * u;
        y = lane.y + (138 - lane.y) * (u * u * (3 - 2 * u));
      }

      ctx.fillStyle = lane.color;
      ctx.beginPath();
      ctx.arc(x, y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw Pool Pill Nodes cleanly on top of wires & particles
    lanes.forEach((lane) => {
      const pillW = Math.min(204, w * 0.31);
      const pillH = 34;
      const px = poolX - pillW * 0.5;
      const py = lane.y - pillH * 0.5;

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(px, py, pillW, pillH, 17);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = lane.color;
      ctx.globalAlpha = 0.14;
      ctx.beginPath();
      ctx.roundRect(px + 2, py + 2, Math.max(18, (pillW - 4) * lane.ratio), pillH - 4, 15);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = lane.color;
      ctx.beginPath();
      ctx.arc(px + 14, lane.y, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0a0a0a';
      ctx.font = '600 11px "DM Sans", sans-serif';
      ctx.fillText(`${lane.label} (${Math.round(lane.ratio * 100)}%)`, px + 24, lane.y + 4);
    });

    // Router & Output Nodes
    const drawBadgeNode = (x: number, y: number, label: string, dark: boolean) => {
      ctx.fillStyle = dark ? '#0a0a0a' : '#ffffff';
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x - 30, y - 18, 60, 36, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = dark ? '#ffffff' : '#0a0a0a';
      ctx.font = '600 11px "DM Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, x, y + 4);
      ctx.textAlign = 'left';
    };

    drawBadgeNode(leftX + 12, 138, 'Token', true);
    drawBadgeNode(outX - 16, 138, dflashOn ? 'DFlash2' : 'Stream', false);

    // Caption label
    ctx.fillStyle = '#5f5f5f';
    ctx.font = '500 11px "DM Sans", sans-serif';
    ctx.fillText(`BasinKV 稀疏上下文窗口：${tier.ctx} · 实时零阻塞调度`, 22, h - 8);

    if (!prefersReducedMotion) {
      requestAnimationFrame(renderCanvas);
    }
  }

  renderCanvas(0);
}

/* -------------------------------------------------------------------------- */
/* 5. Privacy Airlock Sandbox + Air-Gap 0 B Hard Lock                         */
/* -------------------------------------------------------------------------- */
interface AirlockScene {
  rawHtml: string;
  maskedHtml: string;
  restoredHtml: string;
  egressBytes: string;
}

const AIRLOCK_SCENES: AirlockScene[] = [
  {
    rawHtml:
      'curl -H "Authorization: Bearer <span class="tok-secret">sk-live-lx98F4a7c2e190B3</span>"\n  https://api.partner.io/v2/billing\n# 帮我排查上月账单异常并生成修复脚本',
    maskedHtml:
      'curl -H "Authorization: Bearer <span class="tok-mask">{{AIRLOCK_KEY_01}}</span>"\n  https://api.partner.io/v2/billing\n# 帮我排查上月账单异常并生成修复脚本',
    restoredHtml:
      '✓ SSE 流式原位还原完成（1.2 ms）：\nexport API_TOKEN="<span class="tok-restored">sk-live-lx98F4a7c2e190B3</span>"\n# 密钥仅驻留易失 RAM，云端零留存',
    egressBytes: '412 B (已脱敏)',
  },
  {
    rawHtml:
      'ssh ops@<span class="tok-secret">10.24.8.19</span> "pg_stat_activity"\n# 检查核心数据库主节点慢查询锁表原因',
    maskedHtml:
      'ssh ops@<span class="tok-mask">{{AIRLOCK_IPV4_02}}</span> "pg_stat_activity"\n# 检查核心数据库主节点慢查询锁表原因',
    restoredHtml:
      '✓ SSE 流式原位还原完成（0.9 ms）：\n目标主节点 <span class="tok-restored">10.24.8.19</span> 已生成只读诊断 SQL\n# 内网拓扑地址全程未暴露给云端',
    egressBytes: '296 B (已脱敏)',
  },
  {
    rawHtml:
      '整理 Q4 机密项目 <span class="tok-secret">Project-Kestrel-X</span> 的芯片流片排期，\n同步给 <span class="tok-secret">shenzhen-fab-04</span> 负责人。',
    maskedHtml:
      '整理 Q4 机密项目 <span class="tok-mask">{{AIRLOCK_CODENAME_03}}</span> 的芯片流片排期，\n同步给 <span class="tok-mask">{{AIRLOCK_FACILITY_04}}</span> 负责人。',
    restoredHtml:
      '✓ SSE 流式原位还原完成（1.1 ms）：\n已写入本地 Memory Wiki：<span class="tok-restored">Project-Kestrel-X</span> → <span class="tok-restored">shenzhen-fab-04</span>',
    egressBytes: '348 B (已脱敏)',
  },
];

function initAirlock() {
  const workbench = document.getElementById('airlock-workbench');
  const rawEl = document.getElementById('airlock-raw');
  const maskedEl = document.getElementById('airlock-masked');
  const restoredEl = document.getElementById('airlock-restored');
  const egressEl = document.getElementById('airlock-egress-val');
  const cloudPane = document.getElementById('airlock-cloud-pane');
  const cloudTitle = document.getElementById('airlock-cloud-title');
  const cloudBadge = document.getElementById('airlock-cloud-badge');
  const wire1 = document.getElementById('airlock-wire-1');
  const wire2 = document.getElementById('airlock-wire-2');
  const wireLabel1 = document.getElementById('airlock-wire-label');
  const wireLabel2 = document.getElementById('airlock-wire-label-2');
  const procAirlock = document.getElementById('proc-airlock-bytes');
  const airgapBtn = document.getElementById('airgap-toggle');
  const replayBtn = document.getElementById('airlock-replay');
  const sceneBtns = document.querySelectorAll<HTMLButtonElement>('[data-airlock-scene]');

  let sceneIdx = 0;
  let airgapped = false;

  function renderAirlock() {
    const s = AIRLOCK_SCENES[sceneIdx];
    sceneBtns.forEach((b, i) => b.classList.toggle('is-active', i === sceneIdx));

    if (rawEl) rawEl.innerHTML = s.rawHtml;

    if (airgapped) {
      workbench?.classList.add('is-airgapped');
      cloudPane?.classList.add('is-severed');
      wire1?.classList.add('is-blocked');
      wire2?.classList.add('is-blocked');
      if (wireLabel1) wireLabel1.textContent = '公网阻断 (0 B)';
      if (wireLabel2) wireLabel2.textContent = '纯本地直连';
      if (cloudTitle) cloudTitle.textContent = '公网通道已硬熔断';
      if (cloudBadge) cloudBadge.textContent = 'AIR-GAPPED 0 B';
      if (maskedEl) {
        maskedEl.innerHTML =
          '<span class="tok-secret">⛔ BLOCKED BY AIR-GAP HARD LOCK</span>\n所有外部 TLS / HTTP 出站已硬阻断。\n当前请求由本机 PolyStrata 125B 离线完成。';
      }
      if (restoredEl) {
        restoredEl.innerHTML =
          '✓ 本机 PolyStrata 离线执行完成（0 B 外发）：\n' +
          s.restoredHtml.replace('SSE 流式原位还原完成', '纯本地推理输出');
      }
      if (egressEl) egressEl.textContent = '0 B (四进程纯本地)';
      if (procAirlock) procAirlock.textContent = '0 B';
      if (airgapBtn) {
        airgapBtn.textContent = '已启用 Air-Gap 0 B 硬锁（点击恢复混合模式）';
        airgapBtn.setAttribute('aria-pressed', 'true');
      }
    } else {
      workbench?.classList.remove('is-airgapped');
      cloudPane?.classList.remove('is-severed');
      wire1?.classList.remove('is-blocked');
      wire2?.classList.remove('is-blocked');
      if (wireLabel1) wireLabel1.textContent = 'RAM 双向映射';
      if (wireLabel2) wireLabel2.textContent = 'SSE 原位还原';
      if (cloudTitle) cloudTitle.textContent = '云端模型所见载荷';
      if (cloudBadge) cloudBadge.textContent = 'ZERO SECRET';
      if (maskedEl) maskedEl.innerHTML = s.maskedHtml;
      if (restoredEl) restoredEl.innerHTML = s.restoredHtml;
      if (egressEl) egressEl.textContent = s.egressBytes;
      if (procAirlock) procAirlock.textContent = s.egressBytes.split(' ')[0] + ' B';
      if (airgapBtn) {
        airgapBtn.textContent = '开启 Air-Gap 0 B 硬锁';
        airgapBtn.setAttribute('aria-pressed', 'false');
      }
    }
  }

  sceneBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sceneIdx = Number(btn.dataset.airlockScene || 0);
      renderAirlock();
    });
  });

  airgapBtn?.addEventListener('click', () => {
    airgapped = !airgapped;
    renderAirlock();
  });

  replayBtn?.addEventListener('click', () => {
    if (!prefersReducedMotion) {
      gsap.fromTo(
        '.airlock-pane',
        { y: 6, opacity: 0.55 },
        { y: 0, opacity: 1, duration: 0.38, stagger: 0.1, ease: 'power2.out' }
      );
    }
    renderAirlock();
  });

  renderAirlock();
}

/* -------------------------------------------------------------------------- */
/* 6. Benchmarks: 6 Real Consumer Hardware Tiers + LoCoMo & Linger Benchmark  */
/* -------------------------------------------------------------------------- */
const HW_BENCHMARKS = [
  {
    vendor: 'mac',
    tier: 'Mac 16 GB',
    model: 'Spark-X2.6-4B Q4_K_M',
    speed: 41,
    score: '31.5',
    match: '≈ Gemini 2.5 Pro',
  },
  {
    vendor: 'mac',
    tier: 'Mac 24 GB',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    speed: 29.9,
    score: '53.4',
    match: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'mac',
    tier: 'Mac 32 GB',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    speed: 30,
    score: '54.2',
    match: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    tier: 'NVIDIA 8 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    speed: 50,
    score: '53.9',
    match: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    tier: 'NVIDIA 12 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    speed: 68,
    score: '53.9',
    match: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    tier: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    speed: 128.5,
    score: '58.8',
    match: '≈ Claude Opus 4.6',
    peak: true,
  },
];

const LOCOMO_DATA = [
  { name: 'LingerX Memory Wiki', val: 95.0, text: '95.0%', top: true },
  { name: 'Zep', val: 94.7, text: '94.7%' },
  { name: 'Mem0', val: 92.5, text: '92.5%' },
  { name: 'Hindsight', val: 92.0, text: '92.0%' },
  { name: 'GPT-4o-mini', val: 72.9, text: '72.9%' },
  { name: 'OpenAI Memory', val: 52.9, text: '52.9%' },
];

const LINGER_BENCH_DATA = [
  { name: 'Inkling 2 Mini (8 GB 本地)', val: 55.6, text: '55.6% (20/36)', topCoral: true },
  { name: 'GPT-5.6-Sol', val: 41.7, text: '41.7%' },
  { name: 'GPT-5.6-Luna', val: 22.2, text: '22.2%' },
];

function initBenchmarks() {
  const tbody = document.getElementById('hw-table-body');
  const filterBtns = document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]');

  function renderTable(filter: string) {
    if (!tbody) return;
    const rows = HW_BENCHMARKS.filter((r) => filter === 'all' || r.vendor === filter);
    tbody.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, Math.round((r.speed / 128.5) * 100));
        return `
          <tr>
            <td class="hw-name">${r.tier}</td>
            <td><code class="hw-model-code">${r.model}</code></td>
            <td>
              <div class="speed-cell">
                <div class="speed-bar-track">
                  <div class="speed-bar-fill ${r.peak ? 'speed-bar-fill--peak' : ''}" style="width: ${pct}%"></div>
                </div>
                <strong>${r.speed} tok/s</strong>
              </div>
            </td>
            <td><strong>${r.score}</strong></td>
            <td><span class="badge-beta">${r.match}</span></td>
          </tr>
        `;
      })
      .join('');
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.hwFilter || 'all';
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      renderTable(f);
    });
  });

  renderTable('all');

  const locomoEl = document.getElementById('locomo-bars');
  if (locomoEl) {
    locomoEl.innerHTML = LOCOMO_DATA.map(
      (d) => `
      <div class="bar-item ${d.top ? 'is-top' : ''}">
        <span class="bar-item__label">${d.name}</span>
        <div class="bar-item__track">
          <div class="bar-item__fill" data-bar-w="${d.val}%" style="width: ${d.val}%"></div>
        </div>
        <span class="bar-item__val">${d.text}</span>
      </div>
    `
    ).join('');
  }

  const lingerEl = document.getElementById('linger-bars');
  if (lingerEl) {
    lingerEl.innerHTML = LINGER_BENCH_DATA.map(
      (d) => `
      <div class="bar-item ${d.topCoral ? 'is-top is-top-coral' : ''}">
        <span class="bar-item__label">${d.name}</span>
        <div class="bar-item__track">
          <div class="bar-item__fill" data-bar-w="${Math.min(100, d.val * 1.4)}%" style="width: ${Math.min(100, d.val * 1.4)}%"></div>
        </div>
        <span class="bar-item__val">${d.text}</span>
      </div>
    `
    ).join('');
  }
}

/* -------------------------------------------------------------------------- */
/* 7. 4-Platform Install Deck + Ed25519 Dry-Run + SHA-256 Approval Card       */
/* -------------------------------------------------------------------------- */
const PLATFORMS: Record<string, { cmd: string; note: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'macOS Apple Silicon 原生 .dmg 与 CLI 一体安装 · 免 sudo · 自动校验 SHA-256 并保留 ~/.lingerx。',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，无需 WSL，免 UAC 提权。',
  },
  linux: {
    cmd: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'Linux x64 (.tar.gz / Docker Compose) · 支持 LINGERX_DRY_RUN=1 零副作用预检与无缝热升级。',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top  # Android .apk & iOS TestFlight 局域网协同',
    note: 'Android 原生 .apk 与 iOS TestFlight，直连你自己的电脑查看 Live Center 与外发审批。',
  },
};

const ED25519_FINGERPRINT = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

const DRYRUN_LINES = [
  '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  '[dry-run] 连接 Cloudflare Worker 边缘验签节点 (Fail-Closed)...',
  `[ed25519] 固定公钥指纹匹配: ${ED25519_FINGERPRINT}`,
  '[ed25519] Release manifest v0.13.0 签名校验通过 (VALID)',
  '[sha256 ] 安装包摘要校验通过 · 免 sudo / 免 UAC · 保留 ~/.lingerx',
  '[dry-run] 预检完成，零文件写入。移除 LINGERX_DRY_RUN=1 即可正式安装。',
];

function initInstallAndApproval() {
  const cmdEl = document.getElementById('install-cmd');
  const noteEl = document.getElementById('install-platform-note');
  const copyBtn = document.getElementById('copy-cmd-btn');
  const heroCopyBtn = document.getElementById('hero-copy-cmd');
  const platformBtns = document.querySelectorAll<HTMLButtonElement>('[data-platform]');
  const dryrunOut = document.getElementById('dryrun-output');
  const playDryBtn = document.getElementById('play-dryrun');
  const topDryBtn = document.getElementById('run-dry-run-top');

  let activePlatform = 'macos';
  let dryTimer: number | null = null;

  function setPlatform(p: string) {
    activePlatform = PLATFORMS[p] ? p : 'macos';
    platformBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.platform === activePlatform));
    if (cmdEl) cmdEl.textContent = PLATFORMS[activePlatform].cmd;
    if (noteEl) noteEl.textContent = PLATFORMS[activePlatform].note;
  }

  platformBtns.forEach((b) => {
    b.addEventListener('click', () => setPlatform(b.dataset.platform || 'macos'));
  });

  function copyCommand(btn: HTMLElement | null) {
    const text = PLATFORMS[activePlatform].cmd;
    navigator.clipboard?.writeText(text).catch(() => {});
    if (btn) {
      const prev = btn.textContent;
      btn.textContent = '✓ 已复制命令';
      setTimeout(() => {
        btn.textContent = prev;
      }, 1500);
    }
  }

  copyBtn?.addEventListener('click', () => copyCommand(copyBtn));
  heroCopyBtn?.addEventListener('click', () => copyCommand(heroCopyBtn));

  function playDryRun(animate: boolean) {
    if (!dryrunOut) return;
    if (dryTimer) window.clearInterval(dryTimer);
    if (!animate || prefersReducedMotion) {
      dryrunOut.textContent = DRYRUN_LINES.join('\n');
      return;
    }
    dryrunOut.textContent = '';
    let idx = 0;
    dryTimer = window.setInterval(() => {
      dryrunOut.textContent += (idx > 0 ? '\n' : '') + DRYRUN_LINES[idx];
      idx += 1;
      if (idx >= DRYRUN_LINES.length && dryTimer) {
        window.clearInterval(dryTimer);
        dryTimer = null;
      }
    }, 260);
  }

  playDryBtn?.addEventListener('click', () => playDryRun(true));
  topDryBtn?.addEventListener('click', () => {
    document.getElementById('install')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    playDryRun(true);
  });

  setPlatform('macos');
  playDryRun(false);

  // SHA-256 Payload Hash-Lock Approval Card
  const payloadEl = document.getElementById('approval-payload-text');
  const actualHashEl = document.getElementById('approval-actual-hash');
  const statusBadge = document.getElementById('approval-status-badge');
  const verdictEl = document.getElementById('approval-verdict');
  const approveBtn = document.getElementById('btn-approve');
  const tamperBtn = document.getElementById('btn-tamper');
  const resetBtn = document.getElementById('btn-reset-approval');

  const CLEAN_PAYLOAD = '{"release":"v0.13.0","ed25519":"verified","dryRun":false}';
  const TAMPERED_PAYLOAD = '{"release":"v0.13.0","ed25519":"verified","dryRun":true }';
  const CLEAN_HASH = '8c4f19a7e2b0d3156a9e74b1c80f32e4d91a56b7c2e0f8134a6b90c5d1e2f3a8';
  const TAMPERED_HASH = 'f19d04c2a77381b9e4c02116a9f3e7b80192d5c4e6f7a8b90c1d2e3f4a5b6c7d';

  let tampered = false;

  function resetApproval() {
    tampered = false;
    if (payloadEl) payloadEl.textContent = CLEAN_PAYLOAD;
    if (actualHashEl) {
      actualHashEl.textContent = CLEAN_HASH;
      actualHashEl.classList.remove('is-mismatch');
    }
    if (statusBadge) {
      statusBadge.className = 'badge-beta';
      statusBadge.textContent = '待你审批';
    }
    if (verdictEl) {
      verdictEl.className = 'approval-verdict';
      verdictEl.textContent = '哈希完全一致，等待你的单次放行确认。';
    }
  }

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      if (verdictEl) {
        verdictEl.className = 'approval-verdict is-tripped';
        verdictEl.textContent = '⛔ 拒绝放行：载荷已发生 1-bit 篡改，SHA-256 哈希锁处于熔断状态！请先重置核验。';
      }
      return;
    }
    if (statusBadge) {
      statusBadge.className = 'badge-success';
      statusBadge.textContent = '✓ 已签名放行';
    }
    if (verdictEl) {
      verdictEl.className = 'approval-verdict is-approved';
      verdictEl.textContent = '✓ 校验通过：SHA-256 摘要与审批签名完全一致，已安全执行该次外发。';
    }
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    if (payloadEl) payloadEl.textContent = TAMPERED_PAYLOAD;
    if (actualHashEl) {
      actualHashEl.textContent = TAMPERED_HASH;
      actualHashEl.classList.add('is-mismatch');
    }
    if (statusBadge) {
      statusBadge.className = 'badge-new';
      statusBadge.textContent = '⛔ 篡改熔断';
    }
    if (verdictEl) {
      verdictEl.className = 'approval-verdict is-tripped';
      verdictEl.textContent =
        '⛔ 检测到 1 字节载荷篡改（false → true），SHA-256 哈希完全偏离，外发通道已即时熔断阻断！';
    }
  });

  resetBtn?.addEventListener('click', resetApproval);
}

/* -------------------------------------------------------------------------- */
/* 8. GSAP Scroll Choreography (Safe Above-The-Fold, Never Stuck opacity: 0)  */
/* -------------------------------------------------------------------------- */
function initMotion() {
  if (prefersReducedMotion) return;

  gsap.from('.product-card', {
    y: 22,
    duration: 0.6,
    stagger: 0.08,
    ease: 'power2.out',
    clearProps: 'transform',
  });

  gsap.utils.toArray<HTMLElement>('.ai-product-tile, .bench-chart-card, .install-card, .approval-card').forEach((el) => {
    gsap.from(el, {
      y: 20,
      duration: 0.55,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: el,
        start: 'top 90%',
        once: true,
      },
    });
  });
}

initHeroCanvas();
initPolyStrata();
initAirlock();
initBenchmarks();
initInstallAndApproval();
initMotion();

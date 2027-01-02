import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop, prefersReducedMotion } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. Mobile Navigation                                                       */
/* -------------------------------------------------------------------------- */
const navBurger = document.getElementById('navBurger');
const mobilePanel = document.getElementById('mobileNavPanel');
if (navBurger && mobilePanel) {
  navBurger.addEventListener('click', () => {
    const isHidden = mobilePanel.hasAttribute('hidden');
    if (isHidden) {
      mobilePanel.removeAttribute('hidden');
      navBurger.setAttribute('aria-expanded', 'true');
    } else {
      mobilePanel.setAttribute('hidden', '');
      navBurger.setAttribute('aria-expanded', 'false');
    }
  });
  mobilePanel.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      mobilePanel.setAttribute('hidden', '');
      navBurger.setAttribute('aria-expanded', 'false');
    });
  });
}

/* -------------------------------------------------------------------------- */
/* 2. Hero Video-Card Live Local Agent Match & Compute Pulse Canvas           */
/* -------------------------------------------------------------------------- */
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const agents = [
    { name: 'Claude Code', x: 0.16, y: 0.25 },
    { name: 'Codex', x: 0.16, y: 0.5 },
    { name: 'Antigravity', x: 0.16, y: 0.75 },
  ];

  const engines = [
    { name: 'PolyStrata 125B', x: 0.82, y: 0.28 },
    { name: 'Memory Wiki 95%', x: 0.82, y: 0.54 },
    { name: 'Airlock 0 B', x: 0.82, y: 0.8 },
  ];

  let w = 560;
  const h = 220;
  let t = 0;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(280, rect.width || 560);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  mountCanvasLoop(
    canvas,
    ({ isStatic }) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);

      // Subtle dot matrix
      ctx.fillStyle = '#e5e7eb';
      for (let x = 16; x < w; x += 24) {
        for (let y = 16; y < h; y += 24) {
          ctx.fillRect(x, y, 1.5, 1.5);
        }
      }

      const hubX = w * 0.5;
      const hubY = h * 0.52;
      const isReduced = prefersReducedMotion();

      // Connecting curves from Agents -> Hub -> Local Engines
      agents.forEach((a, i) => {
        const ax = a.x * w + 38;
        const ay = a.y * h;
        ctx.strokeStyle = '#e5e7eb';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.bezierCurveTo(ax + 45, ay, hubX - 45, hubY, hubX - 30, hubY);
        ctx.stroke();

        // Animated mint dot traveling along curve
        const prog = isReduced ? 0.5 : (t * 0.016 + i * 0.33) % 1;
        const px = ax + (hubX - 30 - ax) * prog;
        const py = ay + (hubY - ay) * prog;
        ctx.fillStyle = '#00f0a0';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      engines.forEach((e, i) => {
        const ex = e.x * w - 48;
        const ey = e.y * h;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(hubX + 30, hubY);
        ctx.bezierCurveTo(hubX + 55, hubY, ex - 35, ey, ex, ey);
        ctx.stroke();

        const prog = isReduced ? 0.65 : (t * 0.018 + i * 0.31 + 0.2) % 1;
        const px = hubX + 30 + (ex - (hubX + 30)) * prog;
        const py = hubY + (ey - hubY) * prog;
        ctx.fillStyle = '#00f0a0';
        ctx.beginPath();
        ctx.arc(px, py, 4.2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Central LingerX Hub Pill
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.roundRect(hubX - 34, hubY - 22, 68, 44, 16);
      ctx.fill();

      ctx.fillStyle = '#00f0a0';
      ctx.font = '700 12px "Titillium Web", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LingerX', hubX, hubY - 2);
      ctx.fillStyle = '#ffffff';
      ctx.font = '500 9.5px Inter, sans-serif';
      ctx.fillText('LOCAL OS', hubX, hubY + 12);

      // Left Agent Chips
      agents.forEach((a) => {
        const bx = Math.max(10, a.x * w - 42);
        const by = a.y * h - 14;
        ctx.fillStyle = '#ecffe0';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(bx, by, 82, 26, 13);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#000000';
        ctx.font = '600 10.5px Inter, sans-serif';
        ctx.fillText(a.name, bx + 41, by + 17);
      });

      // Right Engine Chips
      engines.forEach((e) => {
        const bx = Math.min(w - 108, e.x * w - 48);
        const by = e.y * h - 14;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(bx, by, 98, 26, 13);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#000000';
        ctx.font = '600 10.5px Inter, sans-serif';
        ctx.fillText(e.name, bx + 49, by + 17);
      });

      ctx.textAlign = 'left';
      if (!isStatic) {
        t += 1;
      }
    },
    { onResize: resize }
  );
}

/* -------------------------------------------------------------------------- */
/* 3. PolyStrata MoE + BasinKV 4-Tier Switcher & Canvas                       */
/* -------------------------------------------------------------------------- */
interface PolyCfg {
  model: string;
  ctx: string;
  tok: number;
  tokBoost: number;
  sub: string;
  vram: string;
  vramPct: number;
  ram: string;
  ramPct: number;
  nvme: string;
  nvmePct: number;
}

const POLY_CFGS: Record<string, PolyCfg> = {
  gb8: {
    model: 'Qwen4-35B-A3B · 消费级 8 GB 显存',
    ctx: '128K BasinKV 稀疏卸载',
    tok: 89.4,
    tokBoost: 94.0,
    sub: '消费级 8 GB 显存飙至 82–94 tok/s @ 128K',
    vram: '6.8 / 8 GB',
    vramPct: 85,
    ram: '18.4 / 32 GB',
    ramPct: 58,
    nvme: '按需预取 3.2 GB/s',
    nvmePct: 18,
  },
  gb12: {
    model: 'Qwen3.8-Flash-Next (125B)',
    ctx: '128K BasinKV 稀疏上下文',
    tok: 45.5,
    tokBoost: 45.5,
    sub: 'RTX 3060 12 GB + 64 GB RAM 协同实测',
    vram: '10.8 / 12 GB',
    vramPct: 90,
    ram: '42.0 / 64 GB',
    ramPct: 66,
    nvme: '冷专家零阻塞调入',
    nvmePct: 24,
  },
  gb24: {
    model: 'RTX 4090 D 24 GB · Qwen4 / Qwen3.8',
    ctx: '256K BasinKV 超长上下文',
    tok: 191.0,
    tokBoost: 399.0,
    sub: 'RTX 4090 D 24 GB 实测 131–191 tok/s @ 256K（DFlash2 峰值 399）',
    vram: '21.4 / 24 GB',
    vramPct: 89,
    ram: '24.6 / 64 GB',
    ramPct: 38,
    nvme: '99.2% 热缓存命中',
    nvmePct: 8,
  },
  m5: {
    model: 'Apple M5 Ultra · 统一内存池',
    ctx: '256K BasinKV 零拷贝协同',
    tok: 105.0,
    tokBoost: 105.0,
    sub: 'Apple M5 Ultra 稳定 105 tok/s @ 256K',
    vram: 'Unified · 零拷贝共享',
    vramPct: 74,
    ram: '统一带宽 512 GB/s+',
    ramPct: 74,
    nvme: 'NVMe 冷归档待命',
    nvmePct: 10,
  },
};

function initPolyStrata() {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#polyTabs .pill-choice'));
  const dflashBtn = document.getElementById('dflashBtn');
  const modelEl = document.getElementById('polyModelName');
  const ctxEl = document.getElementById('polyContextLabel');
  const subEl = document.getElementById('polySubNote');
  const tokEl = document.getElementById('polyTokNum');
  const ringArc = document.getElementById('polyRingArc');
  const vramLbl = document.getElementById('polyVramLabel');
  const vramBar = document.getElementById('polyVramBar');
  const ramLbl = document.getElementById('polyRamLabel');
  const ramBar = document.getElementById('polyRamBar');
  const nvmeLbl = document.getElementById('polyNvmeLabel');
  const nvmeBar = document.getElementById('polyNvmeBar');
  const canvas = document.getElementById('polyCanvas') as HTMLCanvasElement | null;

  let activeKey = 'gb12';
  let dflashOn = false;
  let currentTok = 45.5;
  let targetTok = 45.5;
  let polyLoop: ReturnType<typeof mountCanvasLoop> | null = null;

  const update = (key: string) => {
    activeKey = key;
    const cfg = POLY_CFGS[key];
    if (!cfg) return;

    tabs.forEach((t) => {
      const on = t.dataset.preset === key;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    if (key !== 'gb24') {
      dflashOn = false;
    }

    const boosted = key === 'gb24' && dflashOn;
    targetTok = boosted ? cfg.tokBoost : cfg.tok;

    if (dflashBtn) {
      dflashBtn.setAttribute('aria-pressed', boosted ? 'true' : 'false');
      dflashBtn.textContent = boosted
        ? 'DFlash2 已激活 · 399 tok/s 峰值'
        : '开启 4090 D · DFlash2 (399 tok/s)';
      dflashBtn.style.background = boosted ? '#00f0a0' : '#000000';
      dflashBtn.style.color = boosted ? '#000000' : '#ffffff';
    }

    if (modelEl) modelEl.textContent = cfg.model;
    if (ctxEl) ctxEl.textContent = cfg.ctx;
    if (subEl) subEl.textContent = cfg.sub;
    if (vramLbl) vramLbl.textContent = cfg.vram;
    if (vramBar) vramBar.style.width = `${cfg.vramPct}%`;
    if (ramLbl) ramLbl.textContent = cfg.ram;
    if (ramBar) ramBar.style.width = `${cfg.ramPct}%`;
    if (nvmeLbl) nvmeLbl.textContent = cfg.nvme;
    if (nvmeBar) nvmeBar.style.width = `${cfg.nvmePct}%`;

    if (ringArc) {
      const ratio = Math.min(1, targetTok / 400);
      ringArc.setAttribute('stroke-dashoffset', String(169.6 * (1 - Math.max(0.25, ratio))));
    }

    if ((prefersReducedMotion() || !polyLoop?.isRunning()) && tokEl) {
      currentTok = targetTok;
      tokEl.textContent = targetTok >= 100 ? String(Math.round(targetTok)) : targetTok.toFixed(1);
    }
    polyLoop?.redraw();
  };

  tabs.forEach((t) => {
    t.addEventListener('click', () => {
      if (t.dataset.preset) update(t.dataset.preset);
    });
  });

  dflashBtn?.addEventListener('click', () => {
    if (activeKey !== 'gb24') {
      dflashOn = true;
      update('gb24');
    } else {
      dflashOn = !dflashOn;
      update('gb24');
    }
  });

  update('gb12');

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 540;
  const h = 225;
  let frame = 0;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(280, rect.width || 540);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  polyLoop = mountCanvasLoop(
    canvas,
    ({ isStatic }) => {
      ctx.fillStyle = '#f2f4f5';
      ctx.fillRect(0, 0, w, h);

      const speed = activeKey === 'gb24' && dflashOn ? 2.2 : activeKey === 'gb24' ? 1.5 : 1;

      // 3 tier rows
      const rows = [
        { y: 40, name: 'VRAM Hot', color: '#00f0a0', stroke: '#000000' },
        { y: 92, name: 'RAM Warm', color: '#000000', stroke: '#000000' },
        { y: 144, name: 'NVMe Cold', color: '#86909c', stroke: '#86909c' },
      ];

      const startX = 96;
      const endX = w - 20;

      rows.forEach((r, idx) => {
        ctx.fillStyle = '#000000';
        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillText(r.name, 14, r.y + 4);

        ctx.strokeStyle = '#d1d5db';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(startX, r.y);
        ctx.lineTo(endX, r.y);
        ctx.stroke();

        // Active expert pills
        const count = 6;
        const step = (endX - startX - 24) / (count - 1);
        for (let i = 0; i < count; i++) {
          const cx = startX + 12 + i * step;
          const active = ((Math.floor(frame * 0.06 * speed) + i + idx) % 3) === 0;
          ctx.fillStyle = active ? r.color : '#ffffff';
          ctx.strokeStyle = r.stroke;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(cx - 10, r.y - 9, 20, 18, 6);
          ctx.fill();
          ctx.stroke();
        }
      });

      // BasinKV bottom curve
      ctx.fillStyle = '#000000';
      ctx.font = '600 11px Inter, sans-serif';
      ctx.fillText('BasinKV 稀疏曲线 (128K–256K 不爆显存)', 14, 184);

      const isReduced = prefersReducedMotion();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i <= 36; i++) {
        const ratio = i / 36;
        const x = 14 + ratio * (w - 28);
        const y = 212 - Math.log1p(ratio * 4) * 11 + (isReduced ? 0 : Math.sin(ratio * 7 + frame * 0.08 * speed) * 2);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      if (!isStatic && tokEl) {
        currentTok += (targetTok - currentTok) * 0.15;
        tokEl.textContent = currentTok >= 100 ? String(Math.round(currentTok)) : currentTok.toFixed(1);
      }

      if (!isStatic) {
        frame += 1;
      }
    },
    { onResize: resize }
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Privacy Airlock Sandbox + Air-Gap 0 B Switch                            */
/* -------------------------------------------------------------------------- */
const AL_SCENES: Record<string, { local: string; cloud: string; restore: string; bytes: string }> = {
  apikey: {
    local: `> 轮换网关凭证并验证回调签名\nSECRET_KEY = <span class="hl-secret">sk-prod-8829a7f1c0e44b19</span>\nTARGET = https://api.internal.corp/hooks`,
    cloud: `> 轮换网关凭证并验证回调签名\nSECRET_KEY = <span class="hl-mask">[AIRLOCK_KEY_01]</span>\nTARGET = https://api.internal.corp/hooks`,
    restore: `✓ SSE 毫秒级原位还原：\n已通过 Fill-Not-Reveal 金库安全轮换 <span class="hl-ok">sk-prod-8829a7f1c0e44b19</span>，明文零落盘。`,
    bytes: '312 B (全占位符)',
  },
  ip: {
    local: `> 排查内网集群复制延迟并输出修复脚本\nMASTER = <span class="hl-secret">10.24.8.19</span>:5432\nSTANDBY = <span class="hl-secret">10.24.8.23</span>:5432`,
    cloud: `> 排查内网集群复制延迟并输出修复脚本\nMASTER = <span class="hl-mask">[AIRLOCK_IP_01]</span>:5432\nSTANDBY = <span class="hl-mask">[AIRLOCK_IP_02]</span>:5432`,
    restore: `✓ SSE 毫秒级原位还原：\n已为 <span class="hl-ok">10.24.8.19</span> 与 <span class="hl-ok">10.24.8.23</span> 生成零停机调优命令。`,
    bytes: '284 B (全占位符)',
  },
  codename: {
    local: `> 整理 Q4 秘密并购路线图并生成简报\nPROJECT = <span class="hl-secret">Project-Aurora-X</span>\nBUDGET = <span class="hl-secret">¥36,500,000</span>`,
    cloud: `> 整理 Q4 秘密并购路线图并生成简报\nPROJECT = <span class="hl-mask">[AIRLOCK_CODE_01]</span>\nBUDGET = <span class="hl-mask">[AIRLOCK_NUM_02]</span>`,
    restore: `✓ SSE 毫秒级原位还原：\n已将 <span class="hl-ok">Project-Aurora-X</span> (<span class="hl-ok">¥36,500,000</span>) 简报沉淀至本机 Memory Wiki。`,
    bytes: '326 B (全占位符)',
  },
};

function initAirlock() {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#airlockTabs .pill-choice'));
  const localEl = document.getElementById('alLocal');
  const cloudEl = document.getElementById('alCloud');
  const restoreEl = document.getElementById('alRestore');
  const cloudTag = document.getElementById('alCloudTag');
  const outboundPill = document.getElementById('alOutboundPill');
  const airgapBtn = document.getElementById('airgapBtn');
  const airgapText = document.getElementById('airgapBtnText');
  const replayBtn = document.getElementById('airlockReplayBtn');
  const netEls = Array.from(document.querySelectorAll<HTMLElement>('.al-net-val'));
  const canvas = document.getElementById('airlockCanvas') as HTMLCanvasElement | null;

  let scene = 'apikey';
  let locked = false;
  let airlockLoop: ReturnType<typeof mountCanvasLoop> | null = null;

  const renderState = () => {
    const s = AL_SCENES[scene];
    if (!s) return;

    tabs.forEach((b) => {
      const on = b.dataset.scene === scene;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    if (localEl) localEl.innerHTML = s.local;

    if (locked) {
      if (cloudTag) cloudTag.textContent = 'STEP 2 · 公网链路已硬锁切断';
      if (cloudEl) {
        cloudEl.innerHTML = `<span class="hl-secret">AIR-GAP 0 B 四进程硬锁已生效</span>\n全部公网出站已硬阻断归零 0 B，任务已自动交由本机 PolyStrata 离线完成。`;
      }
      if (restoreEl) {
        restoreEl.innerHTML = s.restore.replace('SSE 毫秒级原位还原', '本机 PolyStrata 0 B 纯离线完成');
      }
      if (outboundPill) {
        outboundPill.textContent = '公网出站：0 B (Air-Gap 硬锁)';
        outboundPill.style.background = '#000000';
        outboundPill.style.color = '#00f0a0';
      }
      netEls.forEach((el) => {
        el.textContent = el.dataset.off || '0 B · 硬阻断';
        el.classList.add('val-blocked');
      });
    } else {
      if (cloudTag) cloudTag.textContent = 'STEP 2 · 云端仅见占位符';
      if (cloudEl) cloudEl.innerHTML = s.cloud;
      if (restoreEl) restoreEl.innerHTML = s.restore;
      if (outboundPill) {
        outboundPill.textContent = `公网出站：${s.bytes}`;
        outboundPill.style.background = '#ffffff';
        outboundPill.style.color = '#000000';
      }
      netEls.forEach((el) => {
        el.textContent = el.dataset.on || '已脱敏';
        el.classList.remove('val-blocked');
      });
    }
    airlockLoop?.redraw();
  };

  tabs.forEach((b) => {
    b.addEventListener('click', () => {
      if (b.dataset.scene) {
        scene = b.dataset.scene;
        renderState();
      }
    });
  });

  airgapBtn?.addEventListener('click', () => {
    locked = !locked;
    airgapBtn.classList.toggle('is-locked', locked);
    airgapBtn.setAttribute('aria-pressed', locked ? 'true' : 'false');
    if (airgapText) airgapText.textContent = locked ? 'Air-Gap 0 B 硬锁：已开启' : 'Air-Gap 0 B 硬锁：关闭';
    renderState();
  });

  replayBtn?.addEventListener('click', () => {
    renderState();
    if (!reducedMotion && cloudEl && restoreEl) {
      gsap.fromTo([cloudEl, restoreEl], { scale: 0.985 }, { scale: 1, duration: 0.35, ease: 'power2.out' });
    }
  });

  renderState();

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = 200;
  const h = 180;
  let t = 0;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  airlockLoop = mountCanvasLoop(
    canvas,
    ({ isStatic }) => {
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      if (locked) {
        ctx.strokeStyle = '#cf1322';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(10, 62);
        ctx.lineTo(cx - 24, 62);
        ctx.moveTo(cx + 24, 62);
        ctx.lineTo(w - 10, 62);
        ctx.moveTo(10, 120);
        ctx.lineTo(cx - 24, 120);
        ctx.moveTo(cx + 24, 120);
        ctx.lineTo(w - 10, 120);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.roundRect(cx - 34, 34, 68, 112, 18);
        ctx.fill();

        ctx.fillStyle = '#00f0a0';
        ctx.font = '700 15px "Titillium Web", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('0 B', cx, 86);
        ctx.fillStyle = '#ffffff';
        ctx.font = '600 10px Inter, sans-serif';
        ctx.fillText('AIR-GAP', cx, 106);
      } else {
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(10, 62);
        ctx.lineTo(w - 10, 62);
        ctx.moveTo(10, 120);
        ctx.lineTo(w - 10, 120);
        ctx.stroke();

        ctx.fillStyle = '#00f0a0';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(cx - 34, 34, 68, 112, 18);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#000000';
        ctx.font = '700 11px "Titillium Web", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('RAM 气闸', cx, 86);
        ctx.font = '600 10px Inter, sans-serif';
        ctx.fillText('双向脱敏', cx, 104);

        const isReduced = prefersReducedMotion();
        const p1 = isReduced ? 0.25 : (t * 0.015) % 1;
        const x1 = 12 + p1 * (w - 24);
        ctx.fillStyle = x1 < cx ? '#000000' : '#00f0a0';
        ctx.strokeStyle = '#000000';
        ctx.beginPath();
        ctx.arc(x1, 62, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const p2 = isReduced ? 0.75 : (t * 0.015 + 0.5) % 1;
        const x2 = w - 12 - p2 * (w - 24);
        ctx.fillStyle = '#00f0a0';
        ctx.beginPath();
        ctx.arc(x2, 120, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.textAlign = 'left';
      if (!isStatic) {
        t += 1;
      }
    },
    { onResize: resize }
  );
}

/* -------------------------------------------------------------------------- */
/* 5. 6-Tier Verified Hardware Benchmarks + Score Rings                       */
/* -------------------------------------------------------------------------- */
const HW_DATA = [
  { vendor: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tok: 41, score: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tok: 30, score: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 50, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 68, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6' },
];

function initBenchmarks() {
  const grid = document.getElementById('hwCardsGrid');
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#benchFilterTabs .pill-choice'));
  if (!grid) return;

  const render = (filter: string) => {
    tabs.forEach((b) => {
      const on = b.dataset.filter === filter;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    const items = HW_DATA.filter((d) => filter === 'all' || d.vendor === filter);
    grid.innerHTML = items
      .map((item) => {
        const tokW = Math.min(100, Math.round((item.tok / 135) * 100));
        const dashOffset = (169.6 * (1 - Math.min(1, item.score / 65))).toFixed(1);
        return `
          <div class="hw-card">
            <div class="hw-card-head">
              <div>
                <div class="hw-card-title">${item.name}</div>
                <div class="hw-card-model">${item.model}</div>
              </div>
              <div class="score-ring" title="SimplexAI 评分 ${item.score}">
                <svg viewBox="0 0 64 64" aria-hidden="true">
                  <circle class="ring-bg" cx="32" cy="32" r="27"></circle>
                  <circle class="ring-fg" cx="32" cy="32" r="27" stroke-dasharray="169.6" stroke-dashoffset="${dashOffset}"></circle>
                </svg>
                <span class="ring-num">${item.score}</span>
              </div>
            </div>
            <span class="hw-tier-tag">${item.tier}</span>
            <div class="pbar-row">
              <div class="pbar-meta"><span>吞吐速度</span><strong>${item.tok} tok/s</strong></div>
              <div class="pbar-track"><div class="pbar-fill fill-mint" style="width: ${tokW}%"></div></div>
            </div>
          </div>
        `;
      })
      .join('');

    if (!reducedMotion) {
      gsap.fromTo(grid.querySelectorAll('.hw-card'), { y: 12 }, { y: 0, duration: 0.3, stagger: 0.04, ease: 'power2.out' });
    }
  };

  tabs.forEach((t) => {
    t.addEventListener('click', () => {
      if (t.dataset.filter) render(t.dataset.filter);
    });
  });

  render('all');
}

/* -------------------------------------------------------------------------- */
/* 6. 24 GB Safe Memory Relief Interaction                                    */
/* -------------------------------------------------------------------------- */
function initDarkMemRelief() {
  const btn = document.getElementById('darkMemBtn');
  const seg = document.getElementById('darkIdleSeg');
  const desc = document.getElementById('darkMemDesc');
  if (!btn || !seg || !desc) return;

  let clean = false;
  btn.addEventListener('click', () => {
    clean = !clean;
    if (clean) {
      seg.style.width = '4%';
      desc.textContent = '已安全释放 5.5 GB 冷缓存，当前仅占 15.1 / 24.0 GB，全部活跃 Agent 保持运行。';
      btn.textContent = '恢复模拟负载';
    } else {
      seg.style.width = '28%';
      desc.textContent = '精准区分桌面壳、模型权重、活跃 Agent 与可回收冷缓存（当前 20.6 / 24.0 GB），一键安全减压防 OOM。';
      btn.textContent = '一键安全减压 (不杀活跃 Agent)';
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 7. 4-Platform Installer + Dry-Run Ed25519 + SHA-256 Approval               */
/* -------------------------------------------------------------------------- */
const OS_MAP: Record<string, { badge: string; cmd: string; hint: string }> = {
  macos: {
    badge: 'Apple Silicon .dmg',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    hint: '免 sudo · 强制 SHA-256 校验 · 升级自动保留 ~/.lingerx · 支持 LINGERX_DRY_RUN=1 预检',
  },
  windows: {
    badge: 'x64 setup.exe / portable.zip',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    hint: '内置 PowerShell & Git Bash，无需 WSL · 免 UAC · 强制 SHA-256 与 Ed25519 验签',
  },
  linux: {
    badge: 'x64 .tar.gz / Docker Compose',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    hint: '支持原生 .tar.gz 与 Docker Compose 部署 · 免 root · 升级保留 ~/.lingerx',
  },
  mobile: {
    badge: 'Android .apk · iOS TestFlight',
    cmd: 'https://lingerx.oldwinter.top/#mobile-releases',
    hint: 'Android 官方签名 .apk 与 iOS TestFlight 客户端，安全直连本机桌面节点',
  },
};

function initInstallAndHashLock() {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#installTabs .pill-choice'));
  const badgeEl = document.getElementById('osBadge');
  const cmdEl = document.getElementById('installCmd');
  const hintEl = document.getElementById('osHint');
  const copyBtn = document.getElementById('copyInstallBtn');
  const playBtn = document.getElementById('playDryRunBtn');
  const logEl = document.getElementById('dryRunLog');

  let curOs = 'macos';
  const selectOs = (os: string) => {
    const info = OS_MAP[os];
    if (!info) return;
    curOs = os;
    tabs.forEach((b) => {
      const on = b.dataset.os === os;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (badgeEl) badgeEl.textContent = info.badge;
    if (cmdEl) cmdEl.textContent = info.cmd;
    if (hintEl) hintEl.textContent = info.hint;
  };

  tabs.forEach((t) => {
    t.addEventListener('click', () => {
      if (t.dataset.os) selectOs(t.dataset.os);
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(cmdEl?.textContent || '');
    } catch {
      // ignore in headless
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1500);
  });

  let timer: number | null = null;
  playBtn?.addEventListener('click', () => {
    if (!logEl) return;
    if (timer) window.clearInterval(timer);
    const lines = [
      curOs === 'windows'
        ? 'PS> $env:LINGERX_DRY_RUN="1"; irm https://lingerx.oldwinter.top/install.ps1 | iex'
        : '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      `[preflight] Target=${curOs} · Zero side-effect dry-run (~/.lingerx untouched)`,
      '[edge]      Cloudflare Worker Fail-Closed manifest fetched',
      '[ed25519]   Pinned Key: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[ed25519]   Signature VALID (0.4ms) · SHA-256 checksum MATCH',
      '[done]      验签全绿通过，去掉 LINGERX_DRY_RUN=1 即可一键安装。',
    ];
    logEl.textContent = '';
    if (reducedMotion) {
      logEl.textContent = lines.join('\n');
      return;
    }
    let idx = 0;
    timer = window.setInterval(() => {
      logEl.textContent += (idx > 0 ? '\n' : '') + lines[idx];
      idx += 1;
      if (idx >= lines.length && timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }, 230);
  });

  // SHA-256 Hash Lock Approval Card
  const payloadEl = document.getElementById('jPayload');
  const lockHashEl = document.getElementById('jLockHash');
  const liveHashEl = document.getElementById('jLiveHash');
  const statusChip = document.getElementById('hashStatusChip');
  const verdictEl = document.getElementById('jVerdict');
  const approveBtn = document.getElementById('jApproveBtn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('jTamperBtn');
  const resetBtn = document.getElementById('jResetBtn');

  const OK_PAYLOAD = '{"action":"deploy","ver":"0.13.0","airlock":"0B-ready"}';
  const BAD_PAYLOAD = '{"action":"deploy","ver":"0.13.9","airlock":"0B-ready"}';
  const OK_HASH = '3c6e0b8a9c15224a8228b9a98ca1531d5a8b7c6d4e3f2a1b0c9d8e7f6a5b4c3d';
  const BAD_HASH = 'f9a1c84d77b2019ef41c6b8e0d235a71e84c9012b73a55f1d22c8e0914ab6f10';

  let tampered = false;

  const reset = () => {
    tampered = false;
    if (payloadEl) payloadEl.textContent = OK_PAYLOAD;
    if (lockHashEl) lockHashEl.textContent = OK_HASH;
    if (liveHashEl) {
      liveHashEl.textContent = OK_HASH;
      liveHashEl.className = '';
    }
    if (statusChip) {
      statusChip.textContent = '待人工审批';
      statusChip.className = 'status-chip is-wait';
    }
    if (verdictEl) {
      verdictEl.textContent = '摘要完全匹配 · 点击“批准放行”确认执行，或点击“模拟 1 字节篡改”触发熔断。';
    }
    if (approveBtn) approveBtn.disabled = false;
  };

  approveBtn?.addEventListener('click', () => {
    if (tampered) return;
    if (liveHashEl) liveHashEl.className = 'is-good';
    if (statusChip) {
      statusChip.textContent = '已验签放行 ✓';
      statusChip.className = 'status-chip is-ok';
    }
    if (verdictEl) verdictEl.textContent = 'SHA-256 哈希锁核验通过，外发指令已精确放行并写入本机不可变日志。';
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    if (payloadEl) payloadEl.textContent = BAD_PAYLOAD;
    if (liveHashEl) {
      liveHashEl.textContent = BAD_HASH;
      liveHashEl.className = 'is-bad';
    }
    if (statusChip) {
      statusChip.textContent = '1-bit 篡改熔断';
      statusChip.className = 'status-chip is-fail';
    }
    if (verdictEl) {
      verdictEl.textContent = 'FAIL-CLOSED 熔断！检测到版本号 1 字节被篡改 (0.13.0 → 0.13.9)，哈希失配，外发操作已强制阻断。';
    }
    if (approveBtn) approveBtn.disabled = true;
  });

  resetBtn?.addEventListener('click', reset);
  reset();
}

/* -------------------------------------------------------------------------- */
/* 8. GSAP Scroll Choreography                                                */
/* -------------------------------------------------------------------------- */
function initGsap() {
  if (reducedMotion) return;

  gsap.utils.toArray<HTMLElement>('.feature-card, .dark-card').forEach((card) => {
    gsap.fromTo(
      card,
      { y: 18 },
      {
        y: 0,
        duration: 0.55,
        ease: 'power2.out',
        scrollTrigger: { trigger: card, start: 'top 90%', once: true },
      }
    );
  });

  gsap.utils.toArray<HTMLElement>('.jbar-fill').forEach((bar) => {
    const w = bar.dataset.w;
    if (!w) return;
    gsap.fromTo(
      bar,
      { width: '0%' },
      {
        width: `${w}%`,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: bar, start: 'top 92%', once: true },
      }
    );
  });
}

initHeroCanvas();
initPolyStrata();
initAirlock();
initBenchmarks();
initDarkMemRelief();
initInstallAndHashLock();
initGsap();

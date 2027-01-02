import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ─── Mobile Drawer ─── */
const shMenuBtn = document.getElementById('shMenuBtn');
const shMobileMenu = document.getElementById('shMobileMenu');
if (shMenuBtn && shMobileMenu) {
  shMenuBtn.addEventListener('click', () => {
    const hidden = shMobileMenu.hasAttribute('hidden');
    if (hidden) {
      shMobileMenu.removeAttribute('hidden');
      shMenuBtn.setAttribute('aria-expanded', 'true');
    } else {
      shMobileMenu.setAttribute('hidden', '');
      shMenuBtn.setAttribute('aria-expanded', 'false');
    }
  });
  shMobileMenu.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      shMobileMenu.setAttribute('hidden', '');
      shMenuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ─── 1. Hero 60fps Canvas 2D: Obsidian-Glass Light Field & Local Agent Horizon ─── */
function initShHeroCanvas() {
  const canvas = document.getElementById('shHeroCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(300, Math.round(rect.width * dpr));
    canvas.height = Math.max(240, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let t = 0;
  const draw = (isStatic = true) => {
    const w = canvas.clientWidth || 600;
    const h = canvas.clientHeight || 360;
    ctx.clearRect(0, 0, w, h);

    // Pure cinematic obsidian backdrop with subtle #1e2c31 architectural horizon glow
    const bgGrad = ctx.createRadialGradient(w * 0.52, h * 0.48, 24, w * 0.52, h * 0.48, w * 0.65);
    bgGrad.addColorStop(0, '#1e2c31');
    bgGrad.addColorStop(0.55, '#0b1012');
    bgGrad.addColorStop(1, '#000000');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Precision architectural latitude & longitude arcs (Zero green on dark track!)
    const cx = w * 0.5;
    const cy = h * 0.5;
    for (let ring = 1; ring <= 5; ring++) {
      ctx.beginPath();
      ctx.ellipse(
        cx,
        cy,
        ring * (w * 0.088),
        ring * (h * 0.068),
        Math.sin(t * 0.25 + ring) * 0.14,
        0,
        Math.PI * 2
      );
      ctx.strokeStyle = `rgba(212, 212, 216, ${0.06 + (5 - ring) * 0.025})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Flowing luminous white/silver glass silk filaments
    for (let s = 0; s < 6; s++) {
      ctx.beginPath();
      const baseY = h * (0.28 + s * 0.09);
      for (let x = 0; x <= w; x += 10) {
        const y =
          baseY +
          Math.sin(x * 0.011 + t * (0.9 + s * 0.12) + s * 0.9) * (18 + s * 3) +
          Math.cos(x * 0.006 - t * 0.5) * 10;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle =
        s === 2
          ? 'rgba(255, 255, 255, 0.88)'
          : `rgba(161, 161, 170, ${0.18 + s * 0.05})`;
      ctx.lineWidth = s === 2 ? 1.8 : 1;
      ctx.stroke();
    }

    // Orbiting agent telemetry satellites
    const labels = ['Claude Code', 'Codex', 'Pi', 'Antigravity'];
    labels.forEach((lbl, idx) => {
      const ang = t * 0.35 + (idx * Math.PI) / 2;
      const px = cx + Math.cos(ang) * (w * 0.31);
      const py = cy + Math.sin(ang) * (h * 0.27);

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(px, py);
      ctx.strokeStyle = 'rgba(212, 212, 216, 0.18)';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      ctx.fillStyle = '#d4d4d8';
      ctx.font = '400 11px ui-monospace, monospace';
      ctx.fillText(lbl, px + 9, py + 4);
    });

    // Central minimal white ring core
    ctx.beginPath();
    ctx.arc(cx, cy, 18 + Math.sin(t * 2) * 2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    if (!isStatic) {
      t += 0.015;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* ─── 2. PolyStrata MoE + BasinKV Cinematic Router ─── */
interface ShTier {
  id: string;
  model: string;
  speed: number;
  dflash?: number;
  range: string;
  ctx: string;
  vram: string;
  split: string;
  hot: number;
  warm: number;
  cold: number;
  save: number;
  note: string;
}

const SH_TIERS: Record<string, ShTier> = {
  tier8: {
    id: 'tier8',
    model: 'Qwen4-35B-A3B · 8 GB VRAM',
    speed: 88.0,
    range: '实测 82–94 tok/s @ 128K · 消费级 8 GB 显卡',
    ctx: '128K · BasinKV',
    vram: '7.4 / 8 GB VRAM',
    split: '热 36% · 温 48% · 冷 16%',
    hot: 36,
    warm: 48,
    cold: 16,
    save: 0.68,
    note: 'BasinKV 稀疏卸载把 128K 长上下文显存压低逾六成，8 GB 显卡即可实现 82–94 tok/s 流畅推理。',
  },
  tier12: {
    id: 'tier12',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    speed: 45.5,
    range: 'RTX 3060 12 GB + 64 GB RAM 协同推理',
    ctx: '128K · BasinKV',
    vram: '11.2 / 12 GB VRAM',
    split: '热 28% · 温 54% · 冷 18%',
    hot: 28,
    warm: 54,
    cold: 18,
    save: 0.72,
    note: '热专家常驻 12 GB 显存，64 GB RAM 异步预取温专家，单机即可本地运行 125B Claude 级推理引擎。',
  },
  tier24: {
    id: 'tier24',
    model: 'Qwen4-35B-A3B · RTX 4090 D 24 GB',
    speed: 191.0,
    dflash: 399.0,
    range: '实测 131–191 tok/s @ 256K（开启 DFlash2 峰值 399 tok/s）',
    ctx: '256K · BasinKV',
    vram: '21.8 / 24 GB VRAM',
    split: '热 68% · 温 26% · 冷 6%',
    hot: 68,
    warm: 26,
    cold: 6,
    save: 0.78,
    note: '24 GB 显存承接核心热专家，结合 BasinKV 256K 与 DFlash2 投机解码，输出速度直飙 399 tok/s。',
  },
  tierM5: {
    id: 'tierM5',
    model: 'Apple M5 Ultra · 统一内存',
    speed: 105.0,
    range: '实测稳态 105 tok/s @ 256K · 统一高带宽内存',
    ctx: '256K · Unified',
    vram: 'Unified RAM',
    split: '热 60% · 温 35% · 冷 5%',
    hot: 60,
    warm: 35,
    cold: 5,
    save: 0.75,
    note: '零 PCIe 搬运开销，PolyStrata 针对统一内存优化热温专家驻留，256K 长上下文全程 105 tok/s。',
  },
};

let shTier = SH_TIERS.tier12;
let shDflash = false;
const shSpeedAnim = { v: 45.5 };

const shPolyModel = document.getElementById('shPolyModel');
const shPolySplit = document.getElementById('shPolySplit');
const shPolySpeed = document.getElementById('shPolySpeed');
const shPolyRange = document.getElementById('shPolyRange');
const shPolyCtx = document.getElementById('shPolyCtx');
const shPolyVram = document.getElementById('shPolyVram');
const shPolyNote = document.getElementById('shPolyNote');
const shDflashBtn = document.getElementById('shDflashBtn') as HTMLButtonElement | null;

function syncShPoly() {
  const t = shTier;
  const target = t.id === 'tier24' && shDflash && t.dflash ? t.dflash : t.speed;
  if (shPolyModel) shPolyModel.textContent = shDflash && t.id === 'tier24' ? `${t.model} + DFlash2` : t.model;
  if (shPolySplit) shPolySplit.textContent = t.split;
  if (shPolyRange) shPolyRange.textContent = t.range;
  if (shPolyCtx) shPolyCtx.textContent = t.ctx;
  if (shPolyVram) shPolyVram.textContent = t.vram;
  if (shPolyNote) shPolyNote.textContent = t.note;

  if (prefersReduced) {
    shSpeedAnim.v = target;
    if (shPolySpeed) shPolySpeed.textContent = target.toFixed(1);
  } else {
    gsap.to(shSpeedAnim, {
      v: target,
      duration: 0.6,
      ease: 'power2.out',
      onUpdate: () => {
        if (shPolySpeed) shPolySpeed.textContent = shSpeedAnim.v.toFixed(1);
      },
    });
  }
}

document.querySelectorAll<HTMLButtonElement>('.sh-tier-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    shTier = SH_TIERS[btn.dataset.tier || 'tier12'] || SH_TIERS.tier12;
    document.querySelectorAll('.sh-tier-btn').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    syncShPoly();
  });
});

shDflashBtn?.addEventListener('click', () => {
  shDflash = !shDflash;
  shDflashBtn.setAttribute('aria-pressed', String(shDflash));
  shDflashBtn.textContent = shDflash
    ? 'DFlash2 投机解码已开启 · 399 tok/s'
    : '开启 DFlash2 投机解码 (399 tok/s)';
  if (shDflash && shTier.id !== 'tier24') {
    shTier = SH_TIERS.tier24;
    document.querySelectorAll<HTMLButtonElement>('.sh-tier-btn').forEach((b) => {
      const act = b.dataset.tier === 'tier24';
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', String(act));
    });
  }
  syncShPoly();
});

function initShPolyCanvas() {
  const canvas = document.getElementById('shPolyCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(300, Math.round(rect.width * dpr));
    canvas.height = Math.max(220, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let f = 0;
  const draw = (isStatic = true) => {
    const w = canvas.clientWidth || 640;
    const h = canvas.clientHeight || 305;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#050708';
    ctx.fillRect(0, 0, w, h);

    const t = shTier;
    const midX = w * 0.5;

    // Left: Minimalist pill-bar expert tiers (Pure White / Cool Silver / Deep Slate)
    const tiers = [
      { label: `HOT VRAM · ${t.hot}%`, pct: t.hot, color: '#ffffff', y: 52 },
      { label: `WARM RAM · ${t.warm}%`, pct: t.warm, color: '#9dabad', y: 132 },
      { label: `COLD NVMe · ${t.cold}%`, pct: t.cold, color: '#52525b', y: 212 },
    ];

    const bwMax = midX - 42;
    tiers.forEach((tr, idx) => {
      ctx.fillStyle = '#a1a1aa';
      ctx.font = '400 11px ui-monospace, monospace';
      ctx.fillText(tr.label, 18, tr.y);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.beginPath();
      ctx.roundRect(18, tr.y + 10, bwMax, 22, 11);
      ctx.fill();

      const fillW = Math.max(24, (tr.pct / 100) * bwMax);
      const pulse = 0.8 + 0.2 * Math.sin(f * 0.08 + idx * 1.3);
      ctx.fillStyle = tr.color;
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.roundRect(18, tr.y + 10, fillW, 22, 11);
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    // Divider
    ctx.strokeStyle = '#1e2c31';
    ctx.beginPath();
    ctx.moveTo(midX, 20);
    ctx.lineTo(midX, h - 20);
    ctx.stroke();

    // Right: BasinKV Horizon Curve (White + Cool Slate)
    const rx = midX + 22;
    const rw = w - rx - 20;
    const topY = 48;
    const botY = h - 42;
    const ch = botY - topY;

    ctx.fillStyle = '#d4d4d8';
    ctx.font = '400 11px ui-monospace, monospace';
    ctx.fillText(`BASINKV SPARSE PROFILE (${t.ctx})`, rx, 26);

    // Dense OOM line
    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#71717a';
    ctx.lineWidth = 1.4;
    ctx.moveTo(rx, botY - 6);
    ctx.lineTo(rx + rw, topY + 6);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#71717a';
    ctx.font = '400 10px ui-monospace, monospace';
    ctx.fillText('Dense KV (OOM)', rx + rw - 90, topY + 18);

    // BasinKV Luminous White Curve
    ctx.beginPath();
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = rx + u * rw;
      const py = botY - 8 - Math.pow(u, 0.45) * (ch * (1 - t.save * 0.65));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    const u = (f * 0.008) % 1;
    const dx = rx + u * rw;
    const dy = botY - 8 - Math.pow(u, 0.45) * (ch * (1 - t.save * 0.65));
    ctx.beginPath();
    ctx.arc(dx, dy, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    ctx.fillStyle = '#9dabad';
    ctx.fillText(`BasinKV -${Math.round(t.save * 100)}% VRAM`, rx + 6, botY - 14);
    ctx.fillStyle = '#71717a';
    ctx.fillText('0K', rx, botY + 18);
    ctx.fillText('128K', rx + rw * 0.45, botY + 18);
    ctx.fillText('256K', rx + rw - 28, botY + 18);

    if (!isStatic) {
      f += 1;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* ─── 3. 24 GB Memory Safe Relief ─── */
let shMemRelieved = false;
const shRelieveBtn = document.getElementById('shRelieveBtn');
shRelieveBtn?.addEventListener('click', () => {
  shMemRelieved = !shMemRelieved;
  const m2 = document.getElementById('shMem2');
  const m2b = document.getElementById('shMem2Bar');
  const m4 = document.getElementById('shMem4');
  const m4b = document.getElementById('shMem4Bar');
  const tot = document.getElementById('shMemTotal');
  if (shMemRelieved) {
    if (m2) m2.textContent = '9.2 GB (紧凑)';
    if (m2b) m2b.style.width = '38.3%';
    if (m4) m4.textContent = '0.5 GB (已释放 4.1 GB)';
    if (m4b) m4b.style.width = '2.2%';
    if (tot) tot.textContent = '16.0 GB (66.7% · 活跃 Agent 0 中断)';
    shRelieveBtn.textContent = '恢复高负载模拟';
  } else {
    if (m2) m2.textContent = '10.8 GB';
    if (m2b) m2b.style.width = '45%';
    if (m4) m4.textContent = '4.6 GB';
    if (m4b) m4b.style.width = '19.2%';
    if (tot) tot.textContent = '21.7 GB (90.4%)';
    shRelieveBtn.textContent = '一键安全减压防 OOM';
  }
});

/* ─── 4. Privacy Airlock Sandbox + Air-Gap 0 B ─── */
const SH_SCENARIOS: Record<string, { raw: string; red: string; rest: string; bytes: string }> = {
  apikey: {
    raw: '使用密钥 <span class="sh-sec">sk-live-4a8e910c32b7</span> 验证支付网关回执，若超时则切换 <span class="sh-sec">ak_prod_9104_mm</span>。',
    red: '使用密钥 <span class="sh-mask">[RAM_KEY_01]</span> 验证支付网关回执，若超时则切换 <span class="sh-mask">[RAM_KEY_02]</span>。',
    rest: 'SSE 还原完成：建议保留 <span class="sh-rest">sk-live-4a8e910c32b7</span> 并仅重置 <span class="sh-rest">ak_prod_9104_mm</span>（原词永不离机）。',
    bytes: '1.42 KB (已脱敏)',
  },
  intranet: {
    raw: '检查内网网关 <span class="sh-sec">10.24.8.19</span> 的 TLS 握手耗时，并输出 <span class="sh-sec">redis-core.lan</span> 慢查询摘要。',
    red: '检查内网网关 <span class="sh-mask">[RAM_IP_01]</span> 的 TLS 握手耗时，并输出 <span class="sh-mask">[RAM_HOST_02]</span> 慢查询摘要。',
    rest: 'SSE 原位还原：针对 <span class="sh-rest">10.24.8.19</span> 与 <span class="sh-rest">redis-core.lan</span> 的只读诊断脚本已生成。',
    bytes: '1.14 KB (已脱敏)',
  },
  codename: {
    raw: '总结机密项目 <span class="sh-sec">PROJECT_MERIDIAN</span> 的 Q4 商业测算，并核验 <span class="sh-sec">Nordic-Ventures</span> 报价单。',
    red: '总结机密项目 <span class="sh-mask">[RAM_PROJ_01]</span> 的 Q4 商业测算，并核验 <span class="sh-mask">[RAM_ORG_02]</span> 报价单。',
    rest: 'SSE 还原报告：<span class="sh-rest">PROJECT_MERIDIAN</span> 与 <span class="sh-rest">Nordic-Ventures</span> 毛利条款存在 2 处偏差。',
    bytes: '1.52 KB (已脱敏)',
  },
};

let shSc = 'apikey';
let shAirgap = false;
const shRawBox = document.getElementById('shRawBox');
const shRedactedBox = document.getElementById('shRedactedBox');
const shRestoredBox = document.getElementById('shRestoredBox');
const shAirgapCard = document.getElementById('shAirgapCard');
const shAirgapBytes = document.getElementById('shAirgapBytes');
const shAirgapBtn = document.getElementById('shAirgapBtn') as HTMLButtonElement | null;
const shOutStage = document.getElementById('shOutStage');
const shOutCap = document.getElementById('shOutCap');
const shOutTitle = document.getElementById('shOutTitle');

function renderShAirlock(animate = false) {
  const sc = SH_SCENARIOS[shSc];
  if (!sc) return;
  if (shRawBox) shRawBox.innerHTML = sc.raw;

  if (shAirgap) {
    shAirgapCard?.classList.add('is-locked');
    shAirgapBtn?.setAttribute('aria-pressed', 'true');
    if (shAirgapBtn) {
      shAirgapBtn.textContent = 'Air-Gap 已锁定 · 0 B (点击恢复)';
      shAirgapBtn.style.background = '#ffffff';
      shAirgapBtn.style.color = '#000000';
    }
    if (shAirgapBytes) shAirgapBytes.textContent = '0 B (四进程公网硬阻断)';
    shOutStage?.classList.add('is-blocked');
    if (shOutCap) shOutCap.textContent = '02 · HARD-LOCKED (0 B)';
    if (shOutTitle) shOutTitle.textContent = '公网出站已彻底切断';
    if (shRedactedBox) {
      shRedactedBox.innerHTML =
        '[AIR-GAP 0 B ENGAGED]\n四进程公网套接字已硬阻断，0 B 字节离机。\n任务已无缝转交本地 PolyStrata 引擎闭环处理。';
    }
    if (shRestoredBox) shRestoredBox.innerHTML = '[LOCAL POLYSTRATA] ' + sc.rest;
    document.querySelectorAll<HTMLElement>('[data-sh-net]').forEach((el) => {
      el.textContent = '硬阻断 · 0 B';
    });
  } else {
    shAirgapCard?.classList.remove('is-locked');
    shAirgapBtn?.setAttribute('aria-pressed', 'false');
    if (shAirgapBtn) {
      shAirgapBtn.textContent = '启用 Air-Gap 0 B 纯本地硬锁';
      shAirgapBtn.style.background = '';
      shAirgapBtn.style.color = '';
    }
    if (shAirgapBytes) shAirgapBytes.textContent = sc.bytes;
    shOutStage?.classList.remove('is-blocked');
    if (shOutCap) shOutCap.textContent = '02 · REDACTED OUTBOUND';
    if (shOutTitle) shOutTitle.textContent = '出站脱敏载荷（零原文泄露）';

    if (animate && !prefersReduced && shRedactedBox && shRestoredBox) {
      shRedactedBox.textContent = '正在易失 RAM 中扫描并替换敏感实体...';
      shRestoredBox.textContent = '等待 SSE 流回传...';
      window.setTimeout(() => {
        if (!shAirgap && shRedactedBox) shRedactedBox.innerHTML = sc.red;
      }, 220);
      window.setTimeout(() => {
        if (!shAirgap && shRestoredBox) shRestoredBox.innerHTML = sc.rest;
      }, 500);
    } else {
      if (shRedactedBox) shRedactedBox.innerHTML = sc.red;
      if (shRestoredBox) shRestoredBox.innerHTML = sc.rest;
    }
    const netEls = document.querySelectorAll<HTMLElement>('[data-sh-net]');
    if (netEls[0]) netEls[0].textContent = 'RAM 脱敏 · 420 B';
    if (netEls[1]) netEls[1].textContent = '旁观 / Take Over · 1.0 KB';
  }
}

document.querySelectorAll<HTMLButtonElement>('.sh-sc-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    shSc = btn.dataset.sc || 'apikey';
    document.querySelectorAll('.sh-sc-btn').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    renderShAirlock(true);
  });
});

shAirgapBtn?.addEventListener('click', () => {
  shAirgap = !shAirgap;
  renderShAirlock(false);
});

document.getElementById('shReplayAirlock')?.addEventListener('click', () => {
  shAirgap = false;
  renderShAirlock(true);
});

renderShAirlock(false);

/* ─── 5. Transactional Track: 6-Tier Hardware Pricing-Style Cards (Aloe-10 Featured!) ─── */
const SH_HW = [
  { vendor: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, simplex: 31.5, eq: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, simplex: 53.4, eq: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, simplex: 54.2, eq: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, simplex: 53.9, eq: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, simplex: 53.9, eq: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, simplex: 58.8, eq: '≈ Claude Opus 4.6', featured: true },
];

const shHwGrid = document.getElementById('shHwGrid');
function renderShHw(filter: 'all' | 'mac' | 'nvidia') {
  if (!shHwGrid) return;
  const rows = SH_HW.filter((r) => filter === 'all' || r.vendor === filter);
  shHwGrid.innerHTML = rows
    .map((r) => {
      const pct = Math.max(18, Math.round((r.speed / 128.5) * 100));
      return `
        <article class="${r.featured ? 'card-pricing-featured' : 'card-pricing'}">
          <div class="hw-tx-top">
            <div>
              <div class="hw-tx-tier">${r.tier}</div>
              <div class="hw-tx-model">${r.model}</div>
            </div>
            <span class="${r.featured ? 'pill-tag-shade' : 'pill-tag-mint'}">${r.eq}</span>
          </div>
          <div class="hw-tx-speed">${r.speed} <small>tok/s</small></div>
          <div class="hw-tx-bar"><div class="hw-tx-bar-fill" style="width:${pct}%"></div></div>
          <div class="hw-tx-foot">
            <span>SimplexAI ${r.simplex.toFixed(1)}</span>
            <span>¥0.00 / tok</span>
          </div>
        </article>
      `;
    })
    .join('');
}

document.querySelectorAll<HTMLButtonElement>('.sh-hw-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = (btn.dataset.filter as 'all' | 'mac' | 'nvidia') || 'all';
    document.querySelectorAll<HTMLButtonElement>('.sh-hw-btn').forEach((b) => {
      const act = b === btn;
      b.classList.toggle('btn-primary-pill', act);
      b.classList.toggle('btn-outline-light', !act);
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', String(act));
    });
    renderShHw(f);
  });
});

renderShHw('all');

/* ─── 6. Transactional Installer + LINGERX_DRY_RUN=1 + SHA-256 Approval ─── */
const SH_PLATS: Record<string, { meta: string; cmd: string; pkg: string }> = {
  macos: {
    meta: 'Apple Silicon 原生 <code>.dmg</code> · 免 sudo · 自动保留 <code>~/.lingerx</code>',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    pkg: 'LingerX-0.13.0-arm64.dmg',
  },
  windows: {
    meta: 'Windows x64 <code>setup.exe</code> / <code>portable.zip</code> · 内置 PowerShell &amp; Git Bash，无需 WSL · 免 UAC',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    pkg: 'LingerX-0.13.0-x64-setup.exe',
  },
  linux: {
    meta: 'Linux x64 <code>.tar.gz</code> / Docker Compose · 免 root · 强制 SHA-256 校验',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    pkg: 'lingerx-0.13.0-linux-x86_64.tar.gz',
  },
  mobile: {
    meta: 'Android 原生 <code>.apk</code> &amp; iOS TestFlight · 局域网端到端加密直连桌面内核',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/mobile-manifest.json | grep sha256',
    pkg: 'LingerX-0.13.0-android-arm64.apk',
  },
};

let shPlat = 'macos';
const shPlatMeta = document.getElementById('shPlatMeta');
const shCmdInput = document.getElementById('shCmdInput') as HTMLInputElement | null;
const shCopyBtn = document.getElementById('shCopyBtn') as HTMLButtonElement | null;
const shDryBtn = document.getElementById('shDryBtn') as HTMLButtonElement | null;
const shDryTerm = document.getElementById('shDryTerm');

document.querySelectorAll<HTMLButtonElement>('.sh-plat-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    shPlat = btn.dataset.plat || 'macos';
    const p = SH_PLATS[shPlat];
    document.querySelectorAll<HTMLButtonElement>('.sh-plat-btn').forEach((b) => {
      const act = b === btn;
      b.classList.toggle('btn-primary-pill', act);
      b.classList.toggle('btn-outline-light', !act);
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', String(act));
    });
    if (shPlatMeta) shPlatMeta.innerHTML = p.meta;
    if (shCmdInput) shCmdInput.value = p.cmd;
  });
});

shCopyBtn?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(shCmdInput?.value || '');
  } catch {
    // headless ignore
  }
  shCopyBtn.textContent = '已复制 ✓';
  window.setTimeout(() => {
    shCopyBtn.textContent = '复制命令';
  }, 1500);
});

let shTimers: number[] = [];
shDryBtn?.addEventListener('click', () => {
  if (!shDryTerm) return;
  shTimers.forEach((id) => window.clearTimeout(id));
  shTimers = [];
  const p = SH_PLATS[shPlat];
  const lines = [
    `<span class="hi">$ LINGERX_DRY_RUN=1 ${p.cmd}</span>`,
    `[EDGE] Cloudflare Worker Ed25519 Fail-Closed Gate`,
    `[KEY ] a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c`,
    `<span class="ok">[PASS]</span> Ed25519 signature verified for ${p.pkg}`,
    `<span class="ok">[PASS]</span> SHA-256 checksum matched · ~/.lingerx preserved (0 files written)`,
  ];
  shDryTerm.innerHTML = '';
  lines.forEach((ln, idx) => {
    const id = window.setTimeout(() => {
      const div = document.createElement('div');
      div.innerHTML = ln;
      shDryTerm.appendChild(div);
    }, prefersReduced ? 0 : idx * 160);
    shTimers.push(id);
  });
});

/* ─── SHA-256 Approval Card ─── */
const SH_PAY_OK = `{
  "endpoint": "https://api.internal.corp/release",
  "version": "lingerx-v0.13.0",
  "charge_usd": 0,
  "airlock_redacted": true
}`;

const SH_PAY_BAD = `{
  "endpoint": "https://api.internal.corp/release",
  "version": "lingerx-v0.13.0",
  "charge_usd": 1,
  "airlock_redacted": true
}`;

async function shSha256(str: string): Promise<string> {
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0').repeat(8);
}

let shLocked = '';
let shTampered = false;
const shAppBadge = document.getElementById('shAppBadge');
const shPayloadPre = document.getElementById('shPayloadPre');
const shLockedHash = document.getElementById('shLockedHash');
const shLiveHash = document.getElementById('shLiveHash');
const shVerdict = document.getElementById('shVerdict');

async function updateShApproval(state: 'pending' | 'approved' | 'tripped') {
  if (!shLocked) shLocked = await shSha256(SH_PAY_OK);
  const body = shTampered ? SH_PAY_BAD : SH_PAY_OK;
  const live = await shSha256(body);

  if (shPayloadPre) shPayloadPre.textContent = body;
  if (shLockedHash) shLockedHash.textContent = shLocked;
  if (shLiveHash) {
    shLiveHash.textContent = live;
    shLiveHash.classList.toggle('is-mismatch', live !== shLocked);
  }

  shVerdict?.classList.remove('is-ok', 'is-tripped');
  if (state === 'tripped') {
    if (shAppBadge) shAppBadge.textContent = '哈希失配 · 熔断';
    shVerdict?.classList.add('is-tripped');
    if (shVerdict) shVerdict.textContent = 'Fail-Closed 熔断触发：charge_usd 被篡改 1 字节，SHA-256 失配，外发已阻断。';
  } else if (state === 'approved') {
    if (shAppBadge) shAppBadge.textContent = '已按哈希放行 ✓';
    shVerdict?.classList.add('is-ok');
    if (shVerdict) shVerdict.textContent = '审批放行成功：载荷 SHA-256 与锁定值完全一致。';
  } else {
    if (shAppBadge) shAppBadge.textContent = '等待审批';
    if (shVerdict) shVerdict.textContent = '校验就绪：当前载荷指纹与审批快照完全一致。';
  }
}

document.getElementById('shApproveBtn')?.addEventListener('click', () => {
  updateShApproval(shTampered ? 'tripped' : 'approved');
});
document.getElementById('shTamperBtn')?.addEventListener('click', () => {
  shTampered = true;
  updateShApproval('tripped');
});
document.getElementById('shResetBtn')?.addEventListener('click', () => {
  shTampered = false;
  updateShApproval('pending');
});

updateShApproval('pending');

/* ─── GSAP ScrollTrigger Animations ─── */
if (!prefersReduced) {
  gsap.utils.toArray<HTMLElement>('.tx-bar-fill').forEach((bar) => {
    const pct = bar.dataset.pct || '50';
    gsap.fromTo(
      bar,
      { width: '0%' },
      {
        width: `${pct}%`,
        duration: 0.75,
        ease: 'power2.out',
        scrollTrigger: { trigger: bar, start: 'top 94%', once: true },
      }
    );
  });
}

initShHeroCanvas();
initShPolyCanvas();

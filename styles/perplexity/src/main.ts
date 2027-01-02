import './styles.css';
import { mountCanvasLoop } from '@shared/motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. Navigation, Mobile Drawer, Hero Composer & Query Chips
   ========================================================================== */
function initNavAndComposer(): void {
  const menuBtn = document.getElementById('pplxMenuBtn');
  const drawer = document.getElementById('pplxMobileDrawer');

  menuBtn?.addEventListener('click', () => {
    const open = drawer?.classList.toggle('is-open') ?? false;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    drawer?.setAttribute('aria-hidden', open ? 'false' : 'true');
  });

  drawer?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      drawer.classList.remove('is-open');
      menuBtn?.setAttribute('aria-expanded', 'false');
      drawer.setAttribute('aria-hidden', 'true');
    });
  });

  const input = document.getElementById('composerInput') as HTMLInputElement | null;
  const goBtn = document.getElementById('composerGoBtn');
  const modelTag = document.getElementById('composerModelTag');
  const mediaBadge = document.getElementById('mediaModeBadge');
  const mStat1 = document.getElementById('mediaStat1');
  const mStat2 = document.getElementById('mediaStat2');
  const mStat3 = document.getElementById('mediaStat3');

  const scrollTo = (sel: string) => {
    const el = document.querySelector(sel);
    if (el) el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  };

  // Hero composer mode toggle (Local PolyStrata vs Air-Gap 0 B)
  const modeBtns = document.querySelectorAll<HTMLButtonElement>('#heroComposer [data-hero-mode]');
  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      const mode = btn.dataset.heroMode;
      if (mode === 'airgap') {
        if (modelTag) modelTag.textContent = 'Air-Gap 0 B · 127.0.0.1 离线';
        if (mediaBadge) mediaBadge.textContent = 'Air-Gap 0 B 硬锁';
        if (mStat1) mStat1.textContent = '0 B';
        if (mStat2) mStat2.textContent = '4 进程离线';
        if (mStat3) mStat3.textContent = '100% 本地';
      } else {
        if (modelTag) modelTag.textContent = 'Qwen3.8-Flash-Next · 45.5 tok/s';
        if (mediaBadge) mediaBadge.textContent = 'PolyStrata 协同';
        if (mStat1) mStat1.textContent = '45.5 tok/s';
        if (mStat2) mStat2.textContent = '95.0%';
        if (mStat3) mStat3.textContent = '¥0.00';
      }
    });
  });

  const handleGo = () => {
    const q = (input?.value || '').toLowerCase();
    if (q.includes('air') || q.includes('0 b') || q.includes('隐私') || q.includes('脱敏')) {
      scrollTo('#airlock');
    } else if (q.includes('locomo') || q.includes('基准') || q.includes('记忆') || q.includes('55.6')) {
      scrollTo('#benchmarks');
    } else if (q.includes('安装') || q.includes('ed25519') || q.includes('sha') || q.includes('dry')) {
      scrollTo('#install');
    } else {
      scrollTo('#polystrata');
    }
  };

  goBtn?.addEventListener('click', handleGo);
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleGo();
    }
  });

  document.querySelectorAll<HTMLButtonElement>('.query-chip[data-jump]').forEach((chip) => {
    chip.addEventListener('click', () => {
      if (input && chip.dataset.q) input.value = chip.dataset.q;
      if (chip.dataset.jump) scrollTo(chip.dataset.jump);
    });
  });
}

/* ==========================================================================
   2. Dark 32px Grained Media Panel Canvas (#15171b + Soft Teal Light Streaks)
   ========================================================================== */
function initMediaPanelCanvas(): void {
  const canvas = document.getElementById('pplxMediaCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0;
  let h = 0;

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    w = Math.max(1, r.width);
    h = Math.max(1, r.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const nodes = Array.from({ length: 18 }, (_, i) => ({
    ax: 0.12 + ((i * 37) % 76) / 100,
    ay: 0.1 + ((i * 29) % 52) / 100,
    phase: i * 0.7,
    r: 2 + (i % 3) * 1.1,
  }));

  const render = (ms: number) => {
    const t = ms * 0.0005;
    ctx.fillStyle = '#15171b';
    ctx.fillRect(0, 0, w, h);

    // Abstract teal-navy atmospheric light streaks (Perplexity Pro aesthetic)
    const streaks = [
      { x: 0.25 + Math.sin(t) * 0.1, y: 0.22, r: 0.7, c: 'rgba(1, 106, 113, 0.42)' },
      { x: 0.78 + Math.cos(t * 1.1) * 0.08, y: 0.18, r: 0.58, c: 'rgba(50, 184, 198, 0.26)' },
      { x: 0.52, y: 0.65 + Math.sin(t * 0.8) * 0.08, r: 0.6, c: 'rgba(11, 40, 51, 0.65)' },
    ];
    streaks.forEach((s) => {
      const gx = s.x * w;
      const gy = s.y * h;
      const gr = Math.max(w, h) * s.r;
      const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
      grad.addColorStop(0, s.c);
      grad.addColorStop(1, 'rgba(21, 23, 27, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    });

    // Diagonal light beam rays
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const xStart = w * (0.12 + i * 0.24) + Math.sin(t * 1.5 + i) * 24;
      const lg = ctx.createLinearGradient(xStart, 0, xStart + 90, h * 0.72);
      lg.addColorStop(0, 'rgba(219, 234, 234, 0.11)');
      lg.addColorStop(0.5, 'rgba(50, 184, 198, 0.08)');
      lg.addColorStop(1, 'rgba(21, 23, 27, 0)');
      ctx.strokeStyle = lg;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(xStart, -20);
      ctx.lineTo(xStart + 110, h * 0.75);
      ctx.stroke();
    }
    ctx.restore();

    // Citation constellation graph
    const pts = nodes.map((n) => ({
      x: n.ax * w + Math.sin(t * 1.6 + n.phase) * 14,
      y: n.ay * h + Math.cos(t * 1.3 + n.phase) * 10,
      r: n.r,
    }));

    ctx.strokeStyle = 'rgba(219, 234, 234, 0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x;
        const dy = pts[i].y - pts[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.stroke();
        }
      }
    }

    pts.forEach((p, idx) => {
      ctx.fillStyle = idx % 4 === 0 ? '#32b8c6' : 'rgba(251, 251, 251, 0.78)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  mountCanvasLoop(canvas, ({ elapsedMs }) => render(elapsedMs), { onResize: resize });
}

/* ==========================================================================
   3. Interactive Module 1: PolyStrata + BasinKV inside Pro Demo Frame
   ========================================================================== */
interface TierSpec {
  hw: string;
  model: string;
  speedLabel: string;
  ctx: string;
  split: string;
  vram: string;
  hot: number;
  warm: number;
  cold: number;
  note: string;
}

const TIERS: Record<string, TierSpec> = {
  rtx8: {
    hw: '消费级 8 GB 显卡 + 32 GB RAM',
    model: 'Qwen4-35B-A3B · BasinKV',
    speedLabel: '82–94',
    ctx: '128K 稀疏上下文',
    split: '32% VRAM · 50% RAM · 18% NVMe',
    vram: '7.4 / 8.0 GB 零溢出',
    hot: 0.32,
    warm: 0.5,
    cold: 0.18,
    note: '消费级 8 GB 显存在 BasinKV 稀疏卸载加持下稳定 82–94 tok/s @ 128K。',
  },
  rtx12: {
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B)',
    speedLabel: '45.5',
    ctx: '128K BasinKV 稀疏卸载',
    split: '18% VRAM · 56% RAM · 26% NVMe',
    vram: '11.4 / 12.0 GB 零阻塞',
    hot: 0.18,
    warm: 0.56,
    cold: 0.26,
    note: '热专家驻留 GPU VRAM、温专家协同系统 RAM、冷专家从 NVMe 按需零阻塞调入。',
  },
  rtx24: {
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    model: 'Qwen4-35B-A3B + DFlash2',
    speedLabel: '131–191',
    ctx: '256K 工程级长上下文',
    split: '64% VRAM · 28% RAM · 8% NVMe',
    vram: '21.8 / 24.0 GB 满速',
    hot: 0.64,
    warm: 0.28,
    cold: 0.08,
    note: '点击右上角「DFlash2 投机解码」胶囊，RTX 4090 D 峰值跃升至 399 tok/s。',
  },
  m5: {
    hw: 'Apple M5 Ultra 统一内存',
    model: 'Qwen4-35B-A3B · Unified',
    speedLabel: '105',
    ctx: '256K 恒定长上下文',
    split: '78% Unified Hot · 22% Warm',
    vram: '统一内存零拷贝直通',
    hot: 0.78,
    warm: 0.2,
    cold: 0.02,
    note: 'Apple M5 Ultra 统一高带宽内存配合 BasinKV，在 256K 下稳定保持 105 tok/s。',
  },
};

function initPolyStrata(): void {
  const hwEl = document.getElementById('pplxPolyHw');
  const modelEl = document.getElementById('pplxPolyModel');
  const speedEl = document.getElementById('pplxSpeedVal');
  const ctxEl = document.getElementById('pplxCtxVal');
  const splitEl = document.getElementById('pplxSplitVal');
  const vramEl = document.getElementById('pplxVramVal');
  const noteEl = document.getElementById('pplxPolyNote');
  const dflashBtn = document.getElementById('pplxDflashBtn') as HTMLButtonElement | null;
  const dflashStatus = document.getElementById('pplxDflashStatus');
  const tabs = document.querySelectorAll<HTMLButtonElement>('#polystrata [data-tier]');

  let activeKey = 'rtx12';
  let dflash = false;
  const state = { hot: 0.18, warm: 0.56, cold: 0.26, pace: 1 };

  const sync = () => {
    const t = TIERS[activeKey];
    const boost = activeKey === 'rtx24' && dflash;
    if (hwEl) hwEl.textContent = t.hw;
    if (modelEl) modelEl.textContent = boost ? 'Qwen4-35B-A3B · DFlash2 ON' : t.model;
    if (ctxEl) ctxEl.textContent = t.ctx;
    if (splitEl) splitEl.textContent = t.split;
    if (vramEl) vramEl.textContent = t.vram;
    if (noteEl) {
      noteEl.textContent = boost
        ? 'DFlash2 投机解码已激活：RTX 4090 D 24 GB 实测峰值 399 tok/s @ 256K。'
        : t.note;
    }
    if (dflashBtn && dflashStatus) {
      dflashBtn.setAttribute('aria-pressed', boost ? 'true' : 'false');
      dflashStatus.textContent = boost ? '已开启 (399 tok/s)' : activeKey === 'rtx24' ? '点击开启' : '切换 4090 D 开启';
    }
    if (speedEl) {
      const targetStr = boost ? '399' : t.speedLabel;
      if (prefersReduced || targetStr.includes('–')) {
        speedEl.textContent = targetStr;
      } else {
        const targetNum = parseFloat(targetStr);
        const startNum = parseFloat(speedEl.textContent || '45') || 45;
        const obj = { v: startNum };
        gsap.to(obj, {
          v: targetNum,
          duration: 0.5,
          ease: 'power2.out',
          onUpdate: () => {
            speedEl.textContent = Number.isInteger(targetNum) ? Math.round(obj.v).toString() : obj.v.toFixed(1);
          },
        });
      }
    }

    const nextPace = boost ? 2.5 : activeKey === 'rtx24' ? 1.6 : 1;
    if (prefersReduced) {
      state.hot = t.hot;
      state.warm = t.warm;
      state.cold = t.cold;
      state.pace = nextPace;
      redrawPoly?.();
    } else {
      gsap.to(state, {
        hot: t.hot,
        warm: t.warm,
        cold: t.cold,
        pace: nextPace,
        duration: 0.55,
        ease: 'power2.out',
      });
    }
  };

  let redrawPoly: (() => void) | null = null;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeKey = tab.dataset.tier || 'rtx12';
      if (activeKey !== 'rtx24') dflash = false;
      tabs.forEach((b) => {
        const isOn = b === tab;
        b.classList.toggle('is-active', isOn);
        b.setAttribute('aria-selected', isOn ? 'true' : 'false');
      });
      sync();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    if (activeKey !== 'rtx24') {
      activeKey = 'rtx24';
      tabs.forEach((b) => {
        const isOn = b.dataset.tier === 'rtx24';
        b.classList.toggle('is-active', isOn);
        b.setAttribute('aria-selected', isOn ? 'true' : 'false');
      });
      dflash = true;
    } else {
      dflash = !dflash;
    }
    sync();
  });

  sync();

  // Canvas 2D Citation-Flow MoE & BasinKV Graph (Teal-Navy Ink + Perplexity Teal Accent)
  const canvas = document.getElementById('pplxPolyCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let cw = 0;
  let ch = 0;
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    cw = Math.max(1, r.width);
    ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const draw = (ms: number) => {
    const t = ms * 0.001;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cw, ch);

    // Subtle hairline dot grid
    ctx.fillStyle = '#d7dbdd';
    for (let x = 24; x < cw; x += 28) {
      for (let y = 24; y < ch; y += 28) {
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    }

    const padX = 24;
    const usableW = cw - padX * 2;
    const rows = [
      { name: 'Hot VRAM 专家池', ratio: state.hot, y: 48, fill: '#016a71', pulse: '#32b8c6' },
      { name: 'Warm System RAM', ratio: state.warm, y: 112, fill: '#0b2833', pulse: '#dbeaea' },
      { name: 'Cold NVMe 零阻塞预取', ratio: state.cold, y: 176, fill: '#475d65', pulse: '#fbfbfb' },
    ];

    rows.forEach((row, idx) => {
      const bw = Math.max(36, usableW * row.ratio);
      ctx.fillStyle = '#f3f3f3';
      ctx.beginPath();
      ctx.roundRect(padX, row.y, usableW, 24, 999);
      ctx.fill();

      ctx.fillStyle = row.fill;
      ctx.beginPath();
      ctx.roundRect(padX, row.y, bw, 24, 999);
      ctx.fill();

      ctx.fillStyle = '#0b2833';
      ctx.font = '500 12px Inter, sans-serif';
      ctx.fillText(`${row.name} · ${Math.round(row.ratio * 100)}%`, padX, row.y - 8);

      // Flowing citation pulses
      for (let k = 0; k < 4; k++) {
        const p = (t * 0.28 * state.pace + k * 0.25 + idx * 0.13) % 1;
        const px = padX + 10 + p * Math.max(12, bw - 20);
        ctx.fillStyle = row.pulse;
        ctx.beginPath();
        ctx.arc(px, row.y + 12, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // BasinKV Curve
    const topY = 224;
    const bh = ch - topY - 18;
    ctx.fillStyle = '#475d65';
    ctx.font = '500 11px JetBrains Mono, monospace';
    ctx.fillText('BasinKV Sparse Context Allocation (128K–256K)', padX, topY - 4);

    ctx.beginPath();
    ctx.moveTo(padX, topY + bh);
    for (let x = 0; x <= usableW; x += 6) {
      const u = x / usableW;
      const val = Math.min(1, Math.exp(-u * 8.5) * 0.8 + Math.exp(-(1 - u) * 7) * 0.88 + 0.14 + Math.sin(u * 16 - t * 2.2 * state.pace) * 0.035);
      ctx.lineTo(padX + x, topY + bh * (1 - val));
    }
    ctx.lineTo(padX + usableW, topY + bh);
    ctx.closePath();
    ctx.fillStyle = 'rgba(50, 184, 198, 0.18)';
    ctx.fill();
    ctx.strokeStyle = '#016a71';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  };

  const polyLoop = mountCanvasLoop(canvas, ({ elapsedMs }) => draw(elapsedMs), {
    onResize: resize,
  });
  redrawPoly = () => polyLoop.redraw();
}

/* ==========================================================================
   4. Interactive Module 2: Privacy Airlock + Air-Gap 0 B
   ========================================================================== */
const SCENARIOS: Record<string, { raw: string; masked: string; restored: string; bytes: string }> = {
  apikey: {
    raw: '使用生产密钥 <span class="hl-secret">sk-live-88b4f12e9a7c30d1</span> 校验本月云端账单并生成降本清单。',
    masked: '使用生产密钥 <span class="hl-mask">{{VOLATILE_RAM_KEY_01}}</span> 校验本月云端账单并生成降本清单。',
    restored: '账单巡检已就绪：本机 SSE 毫秒级原位还原 <span class="hl-secret">sk-live-88b4f12e9a7c30d1</span>，密钥全程零离机。',
    bytes: '384 B (占位符)',
  },
  intranet: {
    raw: '分析核心内网节点 <span class="hl-secret">10.24.8.19:6379</span> 的连接池抖动日志并输出修复补丁。',
    masked: '分析核心内网节点 <span class="hl-mask">{{VOLATILE_RAM_IP_02}}</span> 的连接池抖动日志并输出修复补丁。',
    restored: '补丁已精准回填至 <span class="hl-secret">10.24.8.19:6379</span>，企业内网拓扑未暴露给任何外部节点。',
    bytes: '412 B (占位符)',
  },
  codename: {
    raw: '整合机密代号 <span class="hl-secret">Project-Helios-V2</span> 的周会纪要并更新本机 Memory Wiki。',
    masked: '整合机密代号 <span class="hl-mask">{{VOLATILE_RAM_PROJ_03}}</span> 的周会纪要并更新本机 Memory Wiki。',
    restored: '已沉淀至本地 Markdown 图谱并原位恢复 <span class="hl-secret">Project-Helios-V2</span>，支持随时 grep 检索。',
    bytes: '356 B (占位符)',
  },
};

function initAirlock(): void {
  const band = document.getElementById('pplxAirlockBand');
  const rawEl = document.getElementById('pplxRawText');
  const maskEl = document.getElementById('pplxMaskedText');
  const restEl = document.getElementById('pplxRestoredText');
  const bytesEl = document.getElementById('pplxAirlockBytes');
  const midTitle = document.getElementById('pplxMidTitle');
  const midBadge = document.getElementById('pplxMidBadge');
  const midFoot = document.getElementById('pplxMidFoot');
  const restoreChip = document.getElementById('pplxRestoreChip');
  const auditProxy = document.getElementById('pplxAuditProxy');

  const btnProxy = document.getElementById('airlockModeProxy');
  const btnGap = document.getElementById('airlockModeGap');
  const scBtns = document.querySelectorAll<HTMLButtonElement>('#airlock [data-sc]');

  let currentSc = 'apikey';
  let isAirgap = false;

  const render = () => {
    const s = SCENARIOS[currentSc];
    if (rawEl) rawEl.innerHTML = s.raw;
    if (restEl) restEl.innerHTML = s.restored;

    band?.classList.toggle('is-airgap', isAirgap);
    btnProxy?.classList.toggle('is-active', !isAirgap);
    btnGap?.classList.toggle('is-active', isAirgap);
    btnProxy?.setAttribute('aria-pressed', !isAirgap ? 'true' : 'false');
    btnGap?.setAttribute('aria-pressed', isAirgap ? 'true' : 'false');

    if (isAirgap) {
      if (bytesEl) bytesEl.textContent = '0 B · 公网硬阻断';
      if (midTitle) midTitle.textContent = '2. 公网链路已切断（0 B 出站）';
      if (midBadge) midBadge.textContent = 'AIR-GAP 0 B';
      if (maskEl) {
        maskEl.innerHTML =
          '四进程纯本地硬锁已生效：公网出站硬阻断归零 0 B，全部推理与记忆检索由本机 PolyStrata 独立闭环完成。';
      }
      if (midFoot) midFoot.textContent = '0 B 外部流量 · 物理级隐私隔离';
      if (restoreChip) restoreChip.textContent = '纯本地闭环 · 0 B';
      if (auditProxy) auditProxy.textContent = '0 B (已硬阻断)';
      document.querySelectorAll('.pplx-proc-status').forEach((el) => {
        el.textContent = 'Air-Gap 离线硬锁 · 0 B';
        el.classList.add('text-pos');
      });
    } else {
      if (bytesEl) bytesEl.textContent = s.bytes;
      if (midTitle) midTitle.textContent = '2. 气闸出站占位符';
      if (midBadge) midBadge.textContent = '已脱敏';
      if (maskEl) maskEl.innerHTML = s.masked;
      if (midFoot) midFoot.textContent = '云端全程零可见原始凭证与内网地址';
      if (restoreChip) restoreChip.textContent = '1.2 ms 还原';
      if (auditProxy) auditProxy.textContent = s.bytes;
      document.querySelectorAll('.pplx-proc-status').forEach((el, idx) => {
        el.textContent = idx === 0 ? '气闸占位符通道' : '受控审计 · 可接管';
        el.classList.remove('text-pos');
      });
    }
  };

  scBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentSc = btn.dataset.sc || 'apikey';
      scBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      render();
    });
  });

  btnProxy?.addEventListener('click', () => {
    isAirgap = false;
    render();
  });
  btnGap?.addEventListener('click', () => {
    isAirgap = true;
    render();
  });

  render();
}

/* ==========================================================================
   5. Interactive Module 3: 6 Hardware Tiers + LoCoMo 95.0% + Linger Benchmark
   ========================================================================== */
const HW_DATA = [
  { vendor: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: 31.5, eq: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: 53.4, eq: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: 54.2, eq: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: 53.9, eq: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: 53.9, eq: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: 58.8, eq: '≈ Claude Opus 4.6' },
];

const LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, top: true },
  { name: 'Zep', val: 94.7, top: false },
  { name: 'Mem0', val: 92.5, top: false },
  { name: 'Hindsight', val: 92.0, top: false },
  { name: 'GPT-4o-mini', val: 72.9, top: false },
  { name: 'OpenAI Memory', val: 52.9, top: false },
];

const LINGER_BENCH = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, label: '55.6% (20/36)', top: true },
  { name: 'GPT-5.6-Sol', val: 41.7, label: '41.7%', top: false },
  { name: 'GPT-5.6-Luna', val: 22.2, label: '22.2%', top: false },
];

function initBenchmarks(): void {
  const listEl = document.getElementById('pplxHwList');
  const btns = document.querySelectorAll<HTMLButtonElement>('#benchmarks [data-hw]');

  const renderList = (filter: string) => {
    if (!listEl) return;
    const rows = filter === 'all' ? HW_DATA : HW_DATA.filter((r) => r.vendor === filter);
    listEl.innerHTML =
      `<div class="company-row company-row-head">
        <span>硬件档位</span><span>实测模型与量化</span><span>吞吐速度</span><span>SimplexAI</span><span>能力对标</span>
      </div>` +
      rows
        .map(
          (r) => `
      <div class="company-row">
        <span class="t-ui-strong">${r.tier}</span>
        <span class="t-mono">${r.model}</span>
        <div class="speed-bar-wrap">
          <span class="t-ui-strong text-pos">${r.speed} tok/s</span>
          <div class="speed-bar-track"><div class="speed-bar-fill" data-w="${((r.speed / 128.5) * 100).toFixed(1)}%"></div></div>
        </div>
        <span class="t-ui-strong">${r.score.toFixed(1)}</span>
        <span class="topic-chip">${r.eq}</span>
      </div>`
        )
        .join('');

    listEl.querySelectorAll<HTMLElement>('.speed-bar-fill').forEach((bar) => {
      const w = bar.dataset.w || '0%';
      if (prefersReduced) bar.style.width = w;
      else gsap.to(bar, { width: w, duration: 0.6, ease: 'power2.out' });
    });
  };

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => {
        const active = x === b;
        x.classList.toggle('is-active', active);
        x.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      renderList(b.dataset.hw || 'all');
    });
  });

  renderList('all');

  const locEl = document.getElementById('pplxLocomoBars');
  if (locEl) {
    locEl.innerHTML = LOCOMO.map(
      (d) => `
      <div class="tier-bar-row ${d.top ? 'is-top' : ''}">
        <div class="tier-bar-meta"><span>${d.name}</span><span class="t-mono">${d.val.toFixed(1)}%</span></div>
        <div class="tier-bar-track"><div class="tier-bar-fill" style="width:${d.val}%"></div></div>
      </div>`
    ).join('');
  }

  const lbEl = document.getElementById('pplxLingerBars');
  if (lbEl) {
    lbEl.innerHTML = LINGER_BENCH.map(
      (d) => `
      <div class="tier-bar-row ${d.top ? 'is-top' : ''}">
        <div class="tier-bar-meta"><span>${d.name}</span><span class="t-mono">${d.label}</span></div>
        <div class="tier-bar-track"><div class="tier-bar-fill" style="width:${Math.min(100, d.val * 1.45).toFixed(1)}%"></div></div>
      </div>`
    ).join('');
  }
}

/* ==========================================================================
   6. Interactive Module 4: Install + Ed25519 + SHA-256 Approval + FAQ
   ========================================================================== */
const PLATS: Record<string, { hint: string; cmd: string }> = {
  macos: {
    hint: 'macOS Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 · 升级保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    hint: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 内置 PowerShell & Git Bash，无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    hint: 'Linux x64 (.tar.gz / Docker Compose) · 完整支持 LINGERX_DRY_RUN=1',
    cmd: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    hint: 'Android (.apk) + iOS TestFlight · 局域网安全配对桌面主控节点',
    cmd: 'https://lingerx.oldwinter.top/#mobile-downloads  (Android APK / iOS TestFlight)',
  },
};

function initInstallApprovalFaq(): void {
  const platBtns = document.querySelectorAll<HTMLButtonElement>('#install [data-plat]');
  const hintEl = document.getElementById('pplxOsHint');
  const cmdEl = document.getElementById('pplxCmdText');
  const copyBtn = document.getElementById('pplxCopyBtn');
  const dryBtn = document.getElementById('pplxDryRunBtn');
  const dryLog = document.getElementById('pplxDryRunLog');
  let curPlat = 'macos';

  platBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      curPlat = btn.dataset.plat || 'macos';
      platBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      const p = PLATS[curPlat];
      if (hintEl) hintEl.textContent = p.hint;
      if (cmdEl) cmdEl.textContent = p.cmd;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PLATS[curPlat].cmd);
    } catch {
      // ignore in headless
    }
    copyBtn.textContent = '已复制';
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1500);
  });

  let timers: number[] = [];
  dryBtn?.addEventListener('click', () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    if (!dryLog) return;
    dryLog.innerHTML = '';

    const lines = [
      `$ LINGERX_DRY_RUN=1 lingerx-install --platform=${curPlat} --fail-closed`,
      '[edge] Cloudflare Worker 签名清单已拉取 (v0.13.0)',
      '[ed25519] 固定公钥指纹匹配: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[sha256] 安装包哈希校验通过 · ~/.lingerx 用户数据已锁定保留',
      '[PASS] Fail-Closed 验签成功（Dry-Run 未修改本机文件）。',
    ];

    lines.forEach((text, i) => {
      const tid = window.setTimeout(() => {
        const div = document.createElement('div');
        div.className = i === lines.length - 1 ? 'term-pass' : '';
        div.textContent = text;
        dryLog.appendChild(div);
      }, prefersReduced ? 0 : i * 220);
      timers.push(tid);
    });
  });

  // SHA-256 Approval Card
  const card = document.getElementById('pplxApprovalCard');
  const badge = document.getElementById('pplxApprovalBadge');
  const hashEl = document.getElementById('pplxActualHash');
  const bytesEl = document.getElementById('pplxPayloadBytes');
  const resEl = document.getElementById('pplxApprovalResult');
  const approveBtn = document.getElementById('pplxApproveBtn');
  const tamperBtn = document.getElementById('pplxTamperBtn');
  const resetBtn = document.getElementById('pplxResetBtn');

  let tampered = false;

  const reset = () => {
    tampered = false;
    card?.classList.remove('is-tripped', 'is-approved');
    if (badge) badge.textContent = '待你批准';
    if (hashEl) hashEl.textContent = '7c91e4a0d2f8...4b29c810e5a3';
    if (bytesEl) bytesEl.textContent = '186 bytes · secrets=0';
    if (resEl) resEl.textContent = '摘要核对一致：载荷未经任何改动，点击「批准并放行」完成单次授权。';
  };

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      if (resEl) resEl.textContent = '已拦截：1 字节篡改导致 SHA-256 校验失败，哈希锁强制熔断拒绝外发。';
      return;
    }
    card?.classList.remove('is-tripped');
    card?.classList.add('is-approved');
    if (badge) badge.textContent = '已放行';
    if (resEl) resEl.textContent = '放行成功：SHA-256 哈希完全吻合，已执行单次授权并记入本机审计日志。';
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    card?.classList.remove('is-approved');
    card?.classList.add('is-tripped');
    if (badge) badge.textContent = '篡改熔断';
    if (hashEl) hashEl.textContent = 'd03b8f19aa72...9e11c402f8b0 (MISMATCH)';
    if (bytesEl) bytesEl.textContent = '187 bytes · 1-byte tamper detected';
    if (resEl) resEl.textContent = '熔断警报：检测到 1 字节篡改，SHA-256 载荷哈希锁已立即中止本次外发。';
  });

  resetBtn?.addEventListener('click', reset);

  // FAQ Accordion
  document.querySelectorAll<HTMLButtonElement>('.faq-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const row = trigger.closest('.faq-row');
      if (!row) return;
      const open = row.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
}

/* ==========================================================================
   7. GSAP Choreography (Hero 0s visible, ScrollTrigger transform reveals)
   ========================================================================== */
function initMotion(): void {
  if (prefersReduced) return;

  gsap.from('.hero-enter', {
    y: 16,
    duration: 0.65,
    stagger: 0.08,
    ease: 'power3.out',
    clearProps: 'transform',
  });

  document.querySelectorAll<HTMLElement>('.reveal-pplx').forEach((el) => {
    gsap.from(el, {
      y: 20,
      duration: 0.58,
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

initNavAndComposer();
initMediaPanelCanvas();
initPolyStrata();
initAirlock();
initBenchmarks();
initInstallApprovalFaq();
initMotion();

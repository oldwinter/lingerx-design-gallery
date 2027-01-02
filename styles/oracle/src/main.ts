import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { manageInfiniteTween, mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ─── 1. Hero Warm Topographic Contour Overlay (Signature Oracle Texture) ─── */
function initTopoCanvas(): void {
  const canvas = document.getElementById('o-topo-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0;
  let h = 0;

  function resize() {
    const r = canvas!.getBoundingClientRect();
    w = Math.max(320, r.width);
    h = Math.max(420, r.height);
    canvas!.width = Math.round(w * dpr);
    canvas!.height = Math.round(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  let phase = 0;
  function draw(isStatic = true) {
    ctx!.clearRect(0, 0, w, h);

    // Subtle low-contrast topographic iso-contours a few points off #f1efed
    const rings = 14;
    const cx = w * 0.72;
    const cy = h * 0.42;

    for (let i = 1; i <= rings; i++) {
      const baseR = i * 42;
      ctx!.beginPath();
      const steps = 84;
      for (let s = 0; s <= steps; s++) {
        const a = (Math.PI * 2 * s) / steps;
        const warp =
          Math.sin(a * 3 + phase * 0.008 + i * 0.35) * 16 +
          Math.cos(a * 2 - phase * 0.006 + i * 0.2) * 12;
        const rx = baseR * 1.45 + warp;
        const ry = baseR * 0.78 + warp * 0.65;
        const x = cx + Math.cos(a) * rx;
        const y = cy + Math.sin(a) * ry;
        if (s === 0) ctx!.moveTo(x, y);
        else ctx!.lineTo(x, y);
      }
      ctx!.closePath();
      ctx!.strokeStyle = i % 3 === 0 ? 'rgba(174, 168, 162, 0.34)' : 'rgba(212, 207, 202, 0.55)';
      ctx!.lineWidth = i % 3 === 0 ? 1.2 : 0.9;
      ctx!.stroke();
    }

    // Secondary calm contour cluster bottom-left
    for (let j = 1; j <= 6; j++) {
      ctx!.beginPath();
      ctx!.ellipse(w * 0.12, h * 0.92, j * 56, j * 28, -0.18, 0, Math.PI * 2);
      ctx!.strokeStyle = 'rgba(212, 207, 202, 0.45)';
      ctx!.lineWidth = 0.9;
      ctx!.stroke();
    }

    if (!isStatic) {
      phase += 1;
    }
  }
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* ─── 2. Quick Jump Search + Sticky Subnav Active Gold Bar ─── */
function initNavigation(): void {
  const input = document.getElementById('o-quick-jump') as HTMLInputElement | null;
  input?.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const q = input.value.trim().toLowerCase();
    let target = '#polystrata';
    if (/air|gap|隐私|ip|10\.24|脱敏/.test(q)) target = '#airlock';
    else if (/bench|locomo|95|硬件|mac|nvidia/.test(q)) target = '#benchmarks';
    else if (/l1|l2|herdr|内核|24/.test(q)) target = '#kernel';
    else if (/install|ed25519|sha|dry|安装|验签/.test(q)) target = '#install';
    document.querySelector(target)?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  });

  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-subnav]'));
  const sectionIds = ['hero', 'polystrata', 'airlock', 'benchmarks', 'kernel', 'install'];

  sectionIds.forEach((id) => {
    const sec = document.getElementById(id);
    if (!sec) return;
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 40%',
      end: 'bottom 40%',
      onEnter: () => setActive(id),
      onEnterBack: () => setActive(id),
    });
  });

  function setActive(id: string) {
    links.forEach((a) => a.classList.toggle('is-active', a.dataset.subnav === id));
  }
}

/* ─── 3. PolyStrata MoE + BasinKV Architectural Cross-Section ─── */
interface OraclePoly {
  speed: number;
  range: string;
  hw: string;
  model: string;
  ctx: string;
  split: string;
  hot: number;
  warm: number;
  cold: number;
  hasDflash?: boolean;
  dflashSpeed?: number;
  dflashRange?: string;
}

const POLY_MAP: Record<string, OraclePoly> = {
  vram8: {
    speed: 88.0,
    range: 'Qwen4-35B-A3B 在 8 GB 显存下实测 82–94 tok/s @ 128K',
    hw: '消费级 8 GB VRAM',
    model: 'Qwen4-35B-A3B',
    ctx: '128K (BasinKV 稀疏卸载)',
    split: 'Hot 62% / Warm 28% / Cold 10%',
    hot: 62,
    warm: 28,
    cold: 10,
  },
  vram12: {
    speed: 45.5,
    range: 'Qwen3.8-Flash-Next 125B 在 RTX 3060 12 GB + 64 GB RAM 达 45.5 tok/s',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B)',
    ctx: '128K 三级专家调度',
    split: 'Hot 26% / Warm 54% / Cold 20%',
    hot: 26,
    warm: 54,
    cold: 20,
  },
  vram24: {
    speed: 164.0,
    range: 'RTX 4090 D 24 GB 标准 131–191 tok/s @ 256K（DFlash2 峰值 399 tok/s）',
    hw: 'RTX 4090 D 24 GB',
    model: 'Qwen4-35B-A3B + DFlash2',
    ctx: '256K BasinKV 稀疏满窗',
    split: 'Hot 82% / Warm 14% / Cold 4%',
    hot: 82,
    warm: 14,
    cold: 4,
    hasDflash: true,
    dflashSpeed: 399.0,
    dflashRange: 'RTX 4090 D 24 GB 开启 DFlash2 投机解码峰值 399 tok/s @ 256K',
  },
  m5ultra: {
    speed: 105.0,
    range: 'Apple M5 Ultra 统一内存稳定输出 105 tok/s @ 256K',
    hw: 'Apple M5 Ultra',
    model: 'Qwen3.8-Flash-Next',
    ctx: '256K 统一内存直读',
    split: 'Hot 76% / Warm 22% / Cold 2%',
    hot: 76,
    warm: 22,
    cold: 2,
  },
};

function initPolyStrata(): void {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-poly]'));
  const dflashBtn = document.getElementById('o-dflash-btn') as HTMLButtonElement | null;
  const speedEl = document.getElementById('o-poly-speed');
  const rangeEl = document.getElementById('o-poly-range');
  const hwEl = document.getElementById('o-poly-hw');
  const modelEl = document.getElementById('o-poly-model');
  const ctxEl = document.getElementById('o-poly-ctx');
  const splitEl = document.getElementById('o-poly-split');
  const mHot = document.getElementById('o-m-hot');
  const mWarm = document.getElementById('o-m-warm');
  const mCold = document.getElementById('o-m-cold');
  const mHotLbl = document.getElementById('o-m-hot-lbl');
  const mWarmLbl = document.getElementById('o-m-warm-lbl');
  const mColdLbl = document.getElementById('o-m-cold-lbl');
  const canvas = document.getElementById('o-poly-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') ?? null;

  let activeKey = 'vram8';
  let dflashOn = true;
  const state = { speed: 88, hot: 62, warm: 28, cold: 10 };

  function applyTier(key: string) {
    activeKey = key;
    const t = POLY_MAP[key];
    if (!t) return;

    btns.forEach((b) => {
      const isCur = b.dataset.poly === key;
      b.classList.toggle('o-btn--primary', isCur);
      b.classList.toggle('o-btn--secondary', !isCur);
      b.setAttribute('aria-selected', String(isCur));
    });

    if (dflashBtn) {
      dflashBtn.hidden = !t.hasDflash;
      dflashBtn.setAttribute('aria-pressed', String(dflashOn));
      dflashBtn.textContent = `DFlash2 投机解码：${dflashOn ? '已开启' : '已关闭'}`;
    }

    const targetSpeed = t.hasDflash && dflashOn && t.dflashSpeed ? t.dflashSpeed : t.speed;
    const targetRange = t.hasDflash && dflashOn && t.dflashRange ? t.dflashRange : t.range;

    if (rangeEl) rangeEl.textContent = targetRange;
    if (hwEl) hwEl.textContent = t.hw;
    if (modelEl) modelEl.textContent = t.model;
    if (ctxEl) ctxEl.textContent = t.ctx;
    if (splitEl) splitEl.textContent = t.split;

    if (mHot) mHot.style.width = `${t.hot}%`;
    if (mWarm) mWarm.style.width = `${t.warm}%`;
    if (mCold) mCold.style.width = `${t.cold}%`;
    if (mHotLbl) mHotLbl.textContent = `${t.hot}%`;
    if (mWarmLbl) mWarmLbl.textContent = `${t.warm}%`;
    if (mColdLbl) mColdLbl.textContent = `${t.cold}%`;

    if (prefersReduced) {
      state.speed = targetSpeed;
      state.hot = t.hot;
      state.warm = t.warm;
      state.cold = t.cold;
      if (speedEl) speedEl.textContent = state.speed.toFixed(1);
    } else {
      gsap.to(state, {
        speed: targetSpeed,
        hot: t.hot,
        warm: t.warm,
        cold: t.cold,
        duration: 0.5,
        ease: 'power2.out',
        onUpdate: () => {
          if (speedEl) speedEl.textContent = state.speed.toFixed(1);
        },
      });
    }
  }

  btns.forEach((b) => b.addEventListener('click', () => applyTier(b.dataset.poly || 'vram8')));
  dflashBtn?.addEventListener('click', () => {
    dflashOn = !dflashOn;
    applyTier(activeKey);
  });
  applyTier('vram8');

  if (canvas && ctx) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      const r = canvas!.getBoundingClientRect();
      canvas!.width = Math.round(Math.max(300, r.width) * dpr);
      canvas!.height = Math.round(Math.max(240, r.height) * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    let tick = 0;
    function render(isStatic = true) {
      const w = canvas!.width / dpr;
      const h = canvas!.height / dpr;
      ctx!.clearRect(0, 0, w, h);

      // Left architectural strata columns (3 warm bands: VRAM / RAM / NVMe)
      const leftW = w * 0.44;
      const pad = 22;
      const strata = [
        { name: 'HOT · VRAM', pct: state.hot, fill: '#312d2a', text: '#ffffff' },
        { name: 'WARM · RAM', pct: state.warm, fill: '#8c7b6b', text: '#ffffff' },
        { name: 'COLD · NVME', pct: state.cold, fill: '#006b8f', text: '#ffffff' },
      ];

      let curY = 44;
      const availH = h - 76;
      ctx!.font = '600 12px Inter, sans-serif';
      ctx!.fillStyle = '#161513';
      ctx!.fillText('三级专家驻留剖面', pad, 26);

      strata.forEach((s, idx) => {
        const bh = Math.max(34, (s.pct / 100) * availH - 8);
        ctx!.fillStyle = s.fill;
        ctx!.fillRect(pad, curY, leftW - pad * 1.4, bh);

        // Animated token packet travelling across stratum
        const px = pad + ((tick * (2.6 - idx * 0.65) + idx * 55) % (leftW - pad * 1.4 - 14));
        ctx!.fillStyle = '#f0cc71';
        ctx!.fillRect(px, curY + bh - 4, 14, 4);

        ctx!.fillStyle = s.text;
        ctx!.font = '600 12px Inter, sans-serif';
        ctx!.fillText(`${s.name} · ${s.pct.toFixed(0)}%`, pad + 12, curY + 22);
        curY += bh + 8;
      });

      // Vertical architectural divider
      ctx!.strokeStyle = '#e4e1dd';
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.moveTo(leftW + 12, 20);
      ctx!.lineTo(leftW + 12, h - 20);
      ctx!.stroke();

      // Right: BasinKV Sparse KV Cache Elevation Chart
      const gx = leftW + 32;
      const gw = w - gx - 20;
      const gy = 48;
      const gh = h - 88;

      ctx!.fillStyle = '#161513';
      ctx!.font = '600 12px Inter, sans-serif';
      ctx!.fillText('BasinKV 稀疏卸载显存曲线 (128K–256K)', gx, 26);

      for (let i = 0; i <= 4; i++) {
        const y = gy + (gh / 4) * i;
        ctx!.strokeStyle = '#e9e7e4';
        ctx!.beginPath();
        ctx!.moveTo(gx, y);
        ctx!.lineTo(gx + gw, y);
        ctx!.stroke();
      }

      // Dense baseline
      ctx!.setLineDash([5, 4]);
      ctx!.strokeStyle = '#aea8a2';
      ctx!.lineWidth = 1.5;
      ctx!.beginPath();
      ctx!.moveTo(gx, gy + gh - 6);
      ctx!.lineTo(gx + gw, gy + 10);
      ctx!.stroke();
      ctx!.setLineDash([]);

      // BasinKV flat forest-green curve
      ctx!.beginPath();
      const segs = 36;
      for (let i = 0; i <= segs; i++) {
        const p = i / segs;
        const x = gx + p * gw;
        const y =
          gy +
          gh * (0.76 - 0.14 * Math.log1p(p * 3.2)) +
          Math.sin(p * 7 + tick * 0.045) * 2.5;
        if (i === 0) ctx!.moveTo(x, y);
        else ctx!.lineTo(x, y);
      }
      ctx!.strokeStyle = '#33553c';
      ctx!.lineWidth = 2.4;
      ctx!.stroke();

      ctx!.fillStyle = '#5c5752';
      ctx!.font = '11px "JetBrains Mono", monospace';
      ctx!.fillText('传统全量 KV', gx + gw - 74, gy + 24);
      ctx!.fillStyle = '#33553c';
      ctx!.fillText(`BasinKV 稳态 · ${state.speed.toFixed(0)} tok/s`, gx + 8, gy + gh - 12);

      ctx!.fillStyle = '#5c5752';
      ctx!.fillText('0K', gx, h - 16);
      ctx!.fillText('128K', gx + gw * 0.5 - 12, h - 16);
      ctx!.fillText('256K', gx + gw - 28, h - 16);

      if (!isStatic) {
        tick += 1;
      }
    }
    mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic), { onResize: resize });
  }
}

/* ─── 4. Privacy Airlock Sandbox ─── */
const SCENES = [
  {
    raw: `发布构建前请使用凭据 <span class="o-secret-hl">sk-prod-92fe4a1c80b7</span> 验证镜像仓库权限。`,
    masked: `发布构建前请使用凭据 <span class="o-mask-hl">[AIRLOCK_API_KEY_01]</span> 验证镜像仓库权限。`,
    restored: `已通过易失内存映射表还原 sk-prod-92fe4a1c80b7 并写入本地部署脚本。`,
    rule: '命中规则：API Key 凭据 · 仅存易失 RAM，120ms 自动回收',
    bytes: '184 B (占位符)',
  },
  {
    raw: `排查内网主机 <span class="o-secret-hl">10.24.8.19</span> 数据库主从延迟，并输出索引优化方案。`,
    masked: `排查内网主机 <span class="o-mask-hl">[AIRLOCK_LAN_IP_04]</span> 数据库主从延迟，并输出索引优化方案。`,
    restored: `SSE 还原完成：面向 10.24.8.19 的只读诊断命令已就绪，无内网地址外泄。`,
    rule: '命中规则：RFC1918 内网 IP (10.24.8.19) · 云端零可见',
    bytes: '162 B (占位符)',
  },
  {
    raw: `整理 <span class="o-secret-hl">Project-Apex-2026</span> 季度架构评审结论，沉淀入 Memory Wiki。`,
    masked: `整理 <span class="o-mask-hl">[AIRLOCK_PROJECT_09]</span> 季度架构评审结论，沉淀入 Memory Wiki。`,
    restored: `Project-Apex-2026 架构纪要已原位还原并写入 ~/.lingerx/wiki/apex.md。`,
    rule: '命中规则：机密项目代号词典 · 双向实时替换',
    bytes: '176 B (占位符)',
  },
];

function initAirlock(): void {
  const sceneBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-scene]'));
  const gapBtn = document.getElementById('o-airgap-btn') as HTMLButtonElement | null;
  const rawEl = document.getElementById('o-air-raw');
  const ruleEl = document.getElementById('o-air-rule');
  const maskedEl = document.getElementById('o-air-masked');
  const restoredEl = document.getElementById('o-air-restored');
  const egressTitle = document.getElementById('o-air-egress-title');
  const egressBytes = document.getElementById('o-air-egress-bytes');
  const conduitLabel = document.getElementById('o-conduit-label');
  const conduitOut = document.getElementById('o-conduit-out');
  const conduitIn = document.getElementById('o-conduit-in');
  const pktOut = document.getElementById('o-pkt-out');
  const pktIn = document.getElementById('o-pkt-in');
  const blockIcon = document.getElementById('o-conduit-block');
  const auditStatus = document.getElementById('o-audit-status');
  const wanCells = Array.from(document.querySelectorAll<HTMLElement>('[data-o-wan]'));

  let idx = 0;
  let locked = false;

  const pktOutTween = pktOut
    ? manageInfiniteTween(
        pktOut,
        gsap.to(pktOut, { attr: { cx: 86 }, duration: 1.5, repeat: -1, ease: 'none' })
      )
    : null;
  const pktInTween = pktIn
    ? manageInfiniteTween(
        pktIn,
        gsap.to(pktIn, { attr: { cx: 18 }, duration: 1.5, repeat: -1, ease: 'none' })
      )
    : null;

  function render() {
    const s = SCENES[idx];
    sceneBtns.forEach((b, i) => {
      const act = i === idx;
      b.classList.toggle('o-btn--primary', act);
      b.classList.toggle('o-btn--secondary', !act);
      b.setAttribute('aria-selected', String(act));
    });

    if (rawEl) rawEl.innerHTML = s.raw;
    if (ruleEl) ruleEl.textContent = s.rule;

    gapBtn?.setAttribute('aria-pressed', String(locked));
    gapBtn?.classList.toggle('o-btn--primary', locked);
    gapBtn?.classList.toggle('o-btn--secondary', !locked);

    if (locked) {
      if (gapBtn) gapBtn.textContent = 'Air-Gap 0 B 四进程纯本地硬锁：已锁定';
      if (egressTitle) egressTitle.textContent = '2. 四进程纯本地硬锁（公网阻断）';
      if (egressBytes) {
        egressBytes.textContent = '公网出站：0 B（已硬阻断）';
        egressBytes.classList.add('o-error-text');
      }
      if (maskedEl) {
        maskedEl.textContent =
          '[AIR-GAP 0 B 硬锁生效]\n四进程公网出站已全部切断。\n请求已无缝路由至本地 PolyStrata 引擎 (127.0.0.1:11435)。';
      }
      if (restoredEl) {
        restoredEl.textContent = '纯本地离线闭环完成，出站审计计数器恒定 0 B。';
      }
      if (conduitLabel) conduitLabel.textContent = '0 B 公网硬阻断';
      conduitOut?.setAttribute('stroke', '#d63b25');
      conduitIn?.setAttribute('stroke', '#e4e1dd');
      pktOut?.setAttribute('opacity', '0');
      pktIn?.setAttribute('opacity', '0');
      pktOutTween?.setPaused(true);
      pktInTween?.setPaused(true);
      blockIcon?.setAttribute('opacity', '1');
      if (auditStatus) auditStatus.textContent = '当前策略：Air-Gap 0 B 四进程纯本地离线模式';
      wanCells.forEach((c) => {
        c.textContent = '0 B (已阻断)';
        c.classList.add('o-error-text');
      });
    } else {
      if (gapBtn) gapBtn.textContent = '切换 Air-Gap 0 B 四进程纯本地硬锁（当前：关闭）';
      if (egressTitle) egressTitle.textContent = '2. 出站载荷与 SSE 原位还原';
      if (egressBytes) {
        egressBytes.textContent = `出站：${s.bytes}`;
        egressBytes.classList.remove('o-error-text');
      }
      if (maskedEl) maskedEl.innerHTML = s.masked;
      if (restoredEl) restoredEl.textContent = s.restored;
      if (conduitLabel) conduitLabel.textContent = 'RAM 双向脱敏';
      conduitOut?.setAttribute('stroke', '#312d2a');
      conduitIn?.setAttribute('stroke', '#006b8f');
      pktOut?.setAttribute('opacity', '1');
      pktIn?.setAttribute('opacity', '1');
      pktOutTween?.setPaused(false);
      pktInTween?.setPaused(false);
      blockIcon?.setAttribute('opacity', '0');
      if (auditStatus) auditStatus.textContent = '当前策略：易失内存脱敏中继';
      if (wanCells[0]) {
        wanCells[0].textContent = s.bytes;
        wanCells[0].classList.remove('o-error-text');
      }
      if (wanCells[1]) {
        wanCells[1].textContent = '64 B (签名)';
        wanCells[1].classList.remove('o-error-text');
      }
    }
  }

  sceneBtns.forEach((b) =>
    b.addEventListener('click', () => {
      idx = Number(b.dataset.scene || 0);
      render();
    })
  );
  gapBtn?.addEventListener('click', () => {
    locked = !locked;
    render();
  });
  render();
}

/* ─── 5. Hardware & LoCoMo / Linger Benchmarks ─── */
const HW_DATA = [
  { hw: 'Mac 16 GB', plat: 'mac', model: 'Spark-X2.6-4B Q4_K_M', speed: '41 tok/s', score: '31.5', tier: '≈ Gemini 2.5 Pro' },
  { hw: 'Mac 24 GB', plat: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: '29.9 tok/s', score: '53.4', tier: '≈ Claude Sonnet 4.6' },
  { hw: 'Mac 32 GB', plat: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', speed: '30 tok/s', score: '54.2', tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 8 GB + 32 GB', plat: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: '50 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 12 GB + 32 GB', plat: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: '68 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 24 GB + 64 GB', plat: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: '128.5 tok/s', score: '58.8', tier: '≈ Claude Opus 4.6' },
];

const LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, top: true },
  { name: 'Zep', val: 94.7, top: false },
  { name: 'Mem0', val: 92.5, top: false },
  { name: 'Hindsight', val: 92.0, top: false },
  { name: 'GPT-4o-mini', val: 72.9, top: false },
  { name: 'OpenAI Memory', val: 52.9, top: false },
];

const LINGER_BM = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', label: '55.6% (20/36)', pct: 55.6, top: true },
  { name: 'GPT-5.6-Sol', label: '41.7%', pct: 41.7, top: false },
  { name: 'GPT-5.6-Luna', label: '22.2%', pct: 22.2, top: false },
];

function initBenchmarks(): void {
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-filter]'));
  const tbody = document.getElementById('o-hw-tbody');
  const locomoHost = document.getElementById('o-locomo-bars');
  const lingerHost = document.getElementById('o-linger-bars');

  function renderRows(filter: string) {
    filterBtns.forEach((b) => {
      const act = b.dataset.filter === filter;
      b.classList.toggle('o-btn--primary', act);
      b.classList.toggle('o-btn--secondary', !act);
      b.setAttribute('aria-selected', String(act));
    });
    if (!tbody) return;
    const rows = HW_DATA.filter((r) => filter === 'all' || r.plat === filter);
    tbody.innerHTML = rows
      .map(
        (r) => `<tr>
          <td><strong>${r.hw}</strong></td>
          <td><code>${r.model}</code></td>
          <td><strong>${r.speed}</strong></td>
          <td>${r.score}</td>
          <td>${r.tier}</td>
        </tr>`
      )
      .join('');
  }

  filterBtns.forEach((b) => b.addEventListener('click', () => renderRows(b.dataset.filter || 'all')));
  renderRows('all');

  if (locomoHost) {
    locomoHost.innerHTML = LOCOMO.map(
      (i) => `<div class="o-bar-row ${i.top ? 'is-top' : ''}">
        <div class="o-bar-meta"><span>${i.name}</span><span>${i.val.toFixed(1)}%</span></div>
        <div class="o-bar-track"><div class="o-bar-fill" style="width:${i.val}%"></div></div>
      </div>`
    ).join('');
  }

  if (lingerHost) {
    lingerHost.innerHTML = LINGER_BM.map(
      (i) => `<div class="o-bar-row ${i.top ? 'is-top' : ''}">
        <div class="o-bar-meta"><span>${i.name}</span><span>${i.label}</span></div>
        <div class="o-bar-track"><div class="o-bar-fill" style="width:${Math.round((i.pct / 62) * 100)}%"></div></div>
      </div>`
    ).join('');
  }
}

/* ─── 6. Install Command, Dry-Run Ed25519 & SHA-256 Approval Card ─── */
const OS_MAP: Record<string, { cmd: string; desc: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    desc: 'macOS Apple Silicon 原生安装包 (.dmg) · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    desc: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，无需 WSL · 免 UAC',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    desc: 'Linux x64 (.tar.gz / Docker Compose) · 免 root 安装 · 自动保留 ~/.lingerx 配置与记忆',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/#mobile  # Android .apk / iOS TestFlight',
    desc: 'Android (.apk) 与 iOS TestFlight 原生伴侣端 · 局域网端到端加密连接本机 LingerX',
  },
};

function initInstall(): void {
  const osBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-os]'));
  const codeEl = document.getElementById('o-cmd-code');
  const descEl = document.getElementById('o-pkg-desc');
  const copyBtn = document.getElementById('o-copy-btn');
  const playBtn = document.getElementById('o-dryrun-play');
  const textBtn = document.getElementById('o-dryrun-text-btn');
  const outEl = document.getElementById('o-dryrun-output');

  let curCmd = OS_MAP.macos.cmd;

  osBtns.forEach((b) =>
    b.addEventListener('click', () => {
      const k = b.dataset.os || 'macos';
      const item = OS_MAP[k];
      if (!item) return;
      osBtns.forEach((btn) => {
        const act = btn.dataset.os === k;
        btn.classList.toggle('o-btn--primary', act);
        btn.classList.toggle('o-btn--secondary', !act);
        btn.setAttribute('aria-selected', String(act));
      });
      curCmd = item.cmd;
      if (codeEl) codeEl.textContent = item.cmd;
      if (descEl) descEl.textContent = item.desc;
    })
  );

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(curCmd);
    } catch {
      // ignore in restricted env
    }
    copyBtn.textContent = '已复制';
    setTimeout(() => {
      copyBtn.textContent = '复制';
    }, 1500);
  });

  const steps = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[edge] 请求 Cloudflare Worker 签名清单 (lingerx.oldwinter.top)...',
    '[key ] 固定 Ed25519 公钥: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
    '[gate] Ed25519 签名验证通过 (Fail-Closed Gate: PASS)',
    '[sha ] 制品 SHA-256 摘要校验一致 · 现有 ~/.lingerx 将被无损保留',
    '[done] DRY_RUN 完成：零文件写入，零副作用，随时可执行正式安装。',
  ];
  let timer: number | null = null;
  function runDry() {
    if (!outEl) return;
    if (timer) window.clearInterval(timer);
    let n = 0;
    outEl.textContent = '';
    timer = window.setInterval(() => {
      outEl.textContent += (n === 0 ? '' : '\n') + steps[n];
      n += 1;
      if (n >= steps.length && timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }, prefersReduced ? 10 : 210);
  }
  playBtn?.addEventListener('click', runDry);
  textBtn?.addEventListener('click', runDry);

  // SHA-256 Approval Card
  const card = document.getElementById('o-hash-card');
  const badge = document.getElementById('o-hash-badge');
  const payloadEl = document.getElementById('o-hash-payload');
  const liveEl = document.getElementById('o-hash-live');
  const msgEl = document.getElementById('o-hash-msg');
  const approveBtn = document.getElementById('o-approve-btn');
  const tamperBtn = document.getElementById('o-tamper-btn');
  const resetBtn = document.getElementById('o-reset-btn');

  const ORIG_PAYLOAD =
    'ACTION: release.publish\nTARGET: https://github.com/oldwinter/linger\nBINARY: lingerx-v0.13.0-x64-setup.exe\nAIRLOCK: 0 secrets · Ed25519 verified';
  const MUT_PAYLOAD =
    'ACTION: release.publish\nTARGET: https://github.com/oldwinter/linger\nBINARY: lingerx-v0.13.0-x64-setup.exe\nAIRLOCK: 1 secrets · [1-BYTE TAMPERED]';
  const EXP_HASH = '4c8a2f7e90b31d65c2e481a9f03d7b52e16c94a8f2d03b75c19e4a60d82b1f34';
  const BAD_HASH = '9f01d7a4c28e5b10f63a84c912d7e05a3b86c41f72e905a1d4c83b60e7192a4d';

  let tampered = false;

  resetBtn?.addEventListener('click', () => {
    tampered = false;
    card?.classList.remove('is-tampered', 'is-approved');
    if (badge) {
      badge.textContent = '待审批';
      badge.classList.remove('o-error-text');
    }
    if (payloadEl) payloadEl.textContent = ORIG_PAYLOAD;
    if (liveEl) liveEl.textContent = EXP_HASH;
    if (msgEl) {
      msgEl.textContent = '摘要一致：点击「批准放行」完成签名放行，或点击「模拟 1 字节篡改」验证 Fail-Closed 熔断机制。';
      msgEl.classList.remove('o-error-text');
    }
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    card?.classList.remove('is-approved');
    card?.classList.add('is-tampered');
    if (badge) {
      badge.textContent = '已熔断 (HASH MISMATCH)';
      badge.classList.add('o-error-text');
    }
    if (payloadEl) payloadEl.textContent = MUT_PAYLOAD;
    if (liveEl) liveEl.textContent = BAD_HASH;
    if (msgEl) {
      msgEl.textContent = 'Fail-Closed 熔断已触发：载荷被篡改 1 字节，SHA-256 哈希失配，外发通道已锁定。';
      msgEl.classList.add('o-error-text');
    }
  });

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      if (msgEl) {
        msgEl.textContent = '放行被拒绝：实时载荷哈希与审批哈希不一致，请先重置载荷。';
        msgEl.classList.add('o-error-text');
      }
      return;
    }
    card?.classList.remove('is-tampered');
    card?.classList.add('is-approved');
    if (badge) {
      badge.textContent = '已批准放行';
      badge.classList.remove('o-error-text');
    }
    if (msgEl) {
      msgEl.textContent = '核验通过：SHA-256 载荷哈希锁匹配，已单次放行该操作并记入本地审计日志。';
      msgEl.classList.remove('o-error-text');
    }
  });
}

/* ─── 7. Subtle GSAP Motion (No opacity:0 traps) ─── */
function initMotion(): void {
  if (prefersReduced) return;
  gsap.utils.toArray<HTMLElement>('.o-card').forEach((card) => {
    gsap.fromTo(
      card,
      { y: 14, opacity: 0.8 },
      {
        y: 0,
        opacity: 1,
        duration: 0.45,
        ease: 'power2.out',
        scrollTrigger: { trigger: card, start: 'top 92%', once: true },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initTopoCanvas();
  initNavigation();
  initPolyStrata();
  initAirlock();
  initBenchmarks();
  initInstall();
  initMotion();
});

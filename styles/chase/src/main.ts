import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { manageInfiniteTween, mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ─── 1. Persona Switcher + Preflight Card ─── */
function initPersonaAndPreflight(): void {
  const personaNotes: Record<string, string> = {
    personal: '个人消费级 GPU / Mac 即开即用 · 零云端 Token 费 ¥0.00',
    team: '跨 Claude Code / Codex / Pi / Antigravity 共享本机 Markdown 记忆图谱',
    airgap: '四进程纯本地离线硬锁 · 出站流量硬阻断 0 B · Ed25519 Fail-Closed',
  };

  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-persona]'));
  const noteEl = document.getElementById('c-persona-note');

  tabs.forEach((t) => {
    t.addEventListener('click', () => {
      const k = t.dataset.persona || 'personal';
      tabs.forEach((btn) => {
        const act = btn.dataset.persona === k;
        btn.classList.toggle('is-active', act);
        btn.setAttribute('aria-selected', String(act));
      });
      if (noteEl && personaNotes[k]) noteEl.textContent = personaNotes[k];
    });
  });

  const form = document.getElementById('c-preflight-form');
  const pathInput = document.getElementById('c-vault-path') as HTMLInputElement | null;
  const keyInput = document.getElementById('c-pubkey-input') as HTMLInputElement | null;
  const airCheck = document.getElementById('c-airgap-check') as HTMLInputElement | null;
  const resEl = document.getElementById('c-preflight-result');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const p = (pathInput?.value || '~/.lingerx').trim();
    const k = (keyInput?.value || '').trim();
    const expectedPrefix = 'a567f3d300e29dcf';
    if (!resEl) return;

    if (k !== expectedPrefix) {
      resEl.innerHTML = `<span class="c-alert-text">预检阻断 (Fail-Closed)：</span>指纹前缀与官方固定公钥 <code>${expectedPrefix}</code> 不匹配，已拒绝继续。`;
    } else {
      const airText = airCheck?.checked ? 'Privacy Airlock 已启用' : '标准本地模式';
      resEl.innerHTML = `预检通过：目录 <code>${p}</code> 升级保留就绪 · 公钥一致 · ${airText}。`;
    }
  });
}

/* ─── 2. Hero Vector Telemetry Strip (Clean Flat Banking Geometry) ─── */
function initHeroCanvas(): void {
  const canvas = document.getElementById('c-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  function resize() {
    const r = canvas!.getBoundingClientRect();
    canvas!.width = Math.round(Math.max(280, r.width) * dpr);
    canvas!.height = Math.round(Math.max(100, r.height) * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  let tick = 0;
  function draw(isStatic = true) {
    const w = canvas!.width / dpr;
    const h = canvas!.height / dpr;
    ctx!.clearRect(0, 0, w, h);

    // Crisp horizontal grid lines
    for (let i = 1; i <= 3; i++) {
      const y = (h / 4) * i;
      ctx!.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.moveTo(0, y);
      ctx!.lineTo(w, y);
      ctx!.stroke();
    }

    // Crisp local inference throughput bar pulse (Chase primary-tint & open-green)
    const cols = 36;
    const gap = w / cols;
    for (let i = 0; i < cols; i++) {
      const wave = 0.42 + 0.34 * Math.sin(i * 0.38 + tick * 0.05) + 0.14 * Math.cos(i * 0.7 - tick * 0.03);
      const bh = Math.max(10, wave * (h - 24));
      ctx!.fillStyle = i % 6 === 0 ? '#128842' : '#71b8ff';
      ctx!.fillRect(i * gap + 2, h - bh - 6, Math.max(4, gap - 5), bh);
    }

    // Zero-leak flat green audit line at top
    ctx!.strokeStyle = '#ffffff';
    ctx!.lineWidth = 1.6;
    ctx!.beginPath();
    ctx!.moveTo(0, 14);
    ctx!.lineTo(w, 14);
    ctx!.stroke();

    if (!isStatic) {
      tick += 1;
    }
  }
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* ─── 3. PolyStrata MoE + BasinKV Banking Ledger Visualizer ─── */
interface ChasePoly {
  speed: number;
  sub: string;
  hw: string;
  model: string;
  ctx: string;
  split: string;
  hot: number;
  warm: number;
  cold: number;
  hasDflash?: boolean;
  dflashSpeed?: number;
  dflashSub?: string;
}

const C_POLY: Record<string, ChasePoly> = {
  vram8: {
    speed: 88.0,
    sub: 'Qwen4-35B-A3B 在消费级 8 GB 显存下实测 82–94 tok/s @ 128K',
    hw: '消费级 8 GB VRAM',
    model: 'Qwen4-35B-A3B',
    ctx: '128K BasinKV 稀疏卸载',
    split: 'VRAM 62% · RAM 28% · NVMe 10%',
    hot: 62,
    warm: 28,
    cold: 10,
  },
  vram12: {
    speed: 45.5,
    sub: 'Qwen3.8-Flash-Next 125B 在 RTX 3060 12 GB + 64 GB RAM 实测 45.5 tok/s',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B)',
    ctx: '128K 异构热温冷专家协同',
    split: 'VRAM 26% · RAM 54% · NVMe 20%',
    hot: 26,
    warm: 54,
    cold: 20,
  },
  vram24: {
    speed: 164.0,
    sub: 'RTX 4090 D 24 GB 标准 131–191 tok/s @ 256K（DFlash2 峰值 399 tok/s）',
    hw: 'RTX 4090 D 24 GB',
    model: 'Qwen4-35B-A3B + DFlash2',
    ctx: '256K BasinKV 满窗',
    split: 'VRAM 82% · RAM 14% · NVMe 4%',
    hot: 82,
    warm: 14,
    cold: 4,
    hasDflash: true,
    dflashSpeed: 399.0,
    dflashSub: 'RTX 4090 D 24 GB 开启 DFlash2 投机解码峰值 399 tok/s @ 256K',
  },
  m5ultra: {
    speed: 105.0,
    sub: 'Apple M5 Ultra 统一内存稳定 105 tok/s @ 256K',
    hw: 'Apple M5 Ultra',
    model: 'Qwen3.8-Flash-Next',
    ctx: '256K 统一内存零拷贝',
    split: 'VRAM 76% · RAM 22% · NVMe 2%',
    hot: 76,
    warm: 22,
    cold: 2,
  },
};

function initPolyStrata(): void {
  const cards = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-c-poly]'));
  const dflashBtn = document.getElementById('c-dflash-btn') as HTMLButtonElement | null;
  const subEl = document.getElementById('c-poly-sub');
  const speedEl = document.getElementById('c-poly-speed');
  const hwEl = document.getElementById('c-poly-hw');
  const modelEl = document.getElementById('c-poly-model');
  const ctxEl = document.getElementById('c-poly-ctx');
  const splitEl = document.getElementById('c-poly-split');
  const bHot = document.getElementById('c-b-hot');
  const bWarm = document.getElementById('c-b-warm');
  const bCold = document.getElementById('c-b-cold');
  const bHotT = document.getElementById('c-b-hot-t');
  const bWarmT = document.getElementById('c-b-warm-t');
  const bColdT = document.getElementById('c-b-cold-t');
  const canvas = document.getElementById('c-poly-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') ?? null;

  let curKey = 'vram8';
  let dflashOn = true;
  const anim = { speed: 88, hot: 62, warm: 28, cold: 10 };

  function select(key: string) {
    curKey = key;
    const d = C_POLY[key];
    if (!d) return;

    cards.forEach((c) => {
      const act = c.dataset.cPoly === key;
      c.classList.toggle('is-featured', act);
      c.setAttribute('aria-selected', String(act));
    });

    if (dflashBtn) {
      dflashBtn.hidden = !d.hasDflash;
      dflashBtn.setAttribute('aria-pressed', String(dflashOn));
      dflashBtn.textContent = `DFlash2 投机解码：${dflashOn ? '开启' : '关闭'}`;
    }

    const tgtSpeed = d.hasDflash && dflashOn && d.dflashSpeed ? d.dflashSpeed : d.speed;
    const tgtSub = d.hasDflash && dflashOn && d.dflashSub ? d.dflashSub : d.sub;

    if (subEl) subEl.textContent = tgtSub;
    if (hwEl) hwEl.textContent = d.hw;
    if (modelEl) modelEl.textContent = d.model;
    if (ctxEl) ctxEl.textContent = d.ctx;
    if (splitEl) splitEl.textContent = d.split;
    if (bHot) bHot.style.width = `${d.hot}%`;
    if (bWarm) bWarm.style.width = `${d.warm}%`;
    if (bCold) bCold.style.width = `${d.cold}%`;
    if (bHotT) bHotT.textContent = `${d.hot}%`;
    if (bWarmT) bWarmT.textContent = `${d.warm}%`;
    if (bColdT) bColdT.textContent = `${d.cold}%`;

    if (prefersReduced) {
      anim.speed = tgtSpeed;
      anim.hot = d.hot;
      anim.warm = d.warm;
      anim.cold = d.cold;
      if (speedEl) speedEl.textContent = anim.speed.toFixed(1);
    } else {
      gsap.to(anim, {
        speed: tgtSpeed,
        hot: d.hot,
        warm: d.warm,
        cold: d.cold,
        duration: 0.45,
        ease: 'power2.out',
        onUpdate: () => {
          if (speedEl) speedEl.textContent = anim.speed.toFixed(1);
        },
      });
    }
  }

  cards.forEach((c) => c.addEventListener('click', () => select(c.dataset.cPoly || 'vram8')));
  dflashBtn?.addEventListener('click', () => {
    dflashOn = !dflashOn;
    select(curKey);
  });
  select('vram8');

  if (canvas && ctx) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      const r = canvas!.getBoundingClientRect();
      canvas!.width = Math.round(Math.max(300, r.width) * dpr);
      canvas!.height = Math.round(Math.max(220, r.height) * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    let tick = 0;
    function draw(isStatic = true) {
      const w = canvas!.width / dpr;
      const h = canvas!.height / dpr;
      ctx!.clearRect(0, 0, w, h);

      // Left stacked institutional allocation bars
      const splitX = w * 0.44;
      const pad = 20;
      const barW = splitX - pad * 2;
      const totalH = h - 70;

      ctx!.font = '600 12px "Open Sans", sans-serif';
      ctx!.fillStyle = '#101820';
      ctx!.fillText('专家驻留比例 (PolyStrata)', pad, 24);

      const hHot = (anim.hot / 100) * totalH;
      const hWarm = (anim.warm / 100) * totalH;
      const hCold = Math.max(18, totalH - hHot - hWarm);

      ctx!.fillStyle = '#0060f0';
      ctx!.fillRect(pad, 38, barW, hHot);
      ctx!.fillStyle = '#041e42';
      ctx!.fillRect(pad, 38 + hHot, barW, hWarm);
      ctx!.fillStyle = '#71b8ff';
      ctx!.fillRect(pad, 38 + hHot + hWarm, barW, hCold);

      // Animated crisp vertical scan needle
      const scanX = pad + ((tick * 1.8) % barW);
      ctx!.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx!.fillRect(scanX, 38, 2, totalH);

      ctx!.fillStyle = '#ffffff';
      ctx!.font = '600 11px "Open Sans", sans-serif';
      if (hHot > 20) ctx!.fillText(`VRAM HOT ${anim.hot.toFixed(0)}%`, pad + 10, 38 + 16);
      if (hWarm > 20) ctx!.fillText(`RAM WARM ${anim.warm.toFixed(0)}%`, pad + 10, 38 + hHot + 16);

      // Right BasinKV Financial-Chart Style Curve
      const gx = splitX + 20;
      const gw = w - gx - 18;
      const gy = 40;
      const gh = h - 76;

      ctx!.fillStyle = '#101820';
      ctx!.font = '600 12px "Open Sans", sans-serif';
      ctx!.fillText('BasinKV 显存压缩对比 (128K–256K)', gx, 24);

      for (let i = 0; i <= 4; i++) {
        const y = gy + (gh / 4) * i;
        ctx!.strokeStyle = '#e5e7eb';
        ctx!.beginPath();
        ctx!.moveTo(gx, y);
        ctx!.lineTo(gx + gw, y);
        ctx!.stroke();
      }

      // Shaded green savings region between Dense KV & BasinKV
      ctx!.beginPath();
      ctx!.moveTo(gx, gy + gh - 6);
      ctx!.lineTo(gx + gw, gy + 10);
      const pts = 28;
      for (let i = pts; i >= 0; i--) {
        const p = i / pts;
        const x = gx + p * gw;
        const y = gy + gh * (0.74 - 0.13 * Math.log1p(p * 3)) + Math.sin(p * 6 + tick * 0.04) * 2;
        ctx!.lineTo(x, y);
      }
      ctx!.closePath();
      ctx!.fillStyle = 'rgba(18, 136, 66, 0.14)';
      ctx!.fill();

      // Dense KV line
      ctx!.setLineDash([4, 4]);
      ctx!.strokeStyle = '#676c6f';
      ctx!.lineWidth = 1.4;
      ctx!.beginPath();
      ctx!.moveTo(gx, gy + gh - 6);
      ctx!.lineTo(gx + gw, gy + 10);
      ctx!.stroke();
      ctx!.setLineDash([]);

      // BasinKV curve (Open Green)
      ctx!.beginPath();
      for (let i = 0; i <= pts; i++) {
        const p = i / pts;
        const x = gx + p * gw;
        const y = gy + gh * (0.74 - 0.13 * Math.log1p(p * 3)) + Math.sin(p * 6 + tick * 0.04) * 2;
        if (i === 0) ctx!.moveTo(x, y);
        else ctx!.lineTo(x, y);
      }
      ctx!.strokeStyle = '#128842';
      ctx!.lineWidth = 2.4;
      ctx!.stroke();

      ctx!.fillStyle = '#128842';
      ctx!.font = '600 11px "Open Sans", sans-serif';
      ctx!.fillText(`BasinKV 稳态 · ${anim.speed.toFixed(0)} tok/s`, gx + 8, gy + gh - 12);

      ctx!.fillStyle = '#676c6f';
      ctx!.fillText('0K', gx, h - 12);
      ctx!.fillText('128K', gx + gw * 0.5 - 14, h - 12);
      ctx!.fillText('256K', gx + gw - 28, h - 12);

      if (!isStatic) {
        tick += 1;
      }
    }
    mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
  }
}

/* ─── 4. Privacy Airlock + Accordions ─── */
const C_SCENES = [
  {
    raw: `发布构建前请使用 API Key <span class="c-hl-secret">sk-live-chase-7f9a21b4</span> 校验签名仓库。`,
    masked: `发布构建前请使用 API Key <span class="c-hl-mask">[AIRLOCK_SECRET_01]</span> 校验签名仓库。`,
    restored: `已还原 sk-live-chase-7f9a21b4 至本地执行进程，原词未离开易失 RAM。`,
    meta: '脱敏类型：API Key 凭据 · 易失 RAM 生存期 120ms',
    bytes: '184 B（已脱敏）',
  },
  {
    raw: `检查内网核心节点 <span class="c-hl-secret">10.24.8.19</span> 数据库连接池状态并输出排障脚本。`,
    masked: `检查内网核心节点 <span class="c-hl-mask">[AIRLOCK_LAN_IP_04]</span> 数据库连接池状态并输出排障脚本。`,
    restored: `已为 10.24.8.19 生成只读诊断脚本，公网流量零暴露私网地址。`,
    meta: '脱敏类型：内网 IP (10.24.8.19) · 零拓扑泄露',
    bytes: '162 B（已脱敏）',
  },
  {
    raw: `汇总机密项目 <span class="c-hl-secret">Project-Meridian-Q4</span> 审计纪要并写入 Memory Wiki。`,
    masked: `汇总机密项目 <span class="c-hl-mask">[AIRLOCK_CODENAME_09]</span> 审计纪要并写入 Memory Wiki。`,
    restored: `Project-Meridian-Q4 审计纪要已原位还原并同步至 ~/.lingerx/wiki。`,
    meta: '脱敏类型：企业机密项目代号 · 双向流式还原',
    bytes: '176 B（已脱敏）',
  },
];

function initAirlockAndAccordions(): void {
  const sBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-c-scene]'));
  const gapBtn = document.getElementById('c-airgap-btn') as HTMLButtonElement | null;
  const rawEl = document.getElementById('c-air-raw');
  const metaEl = document.getElementById('c-air-meta');
  const maskedEl = document.getElementById('c-air-masked');
  const restoredEl = document.getElementById('c-air-restored');
  const egressH = document.getElementById('c-air-egress-h');
  const bytesEl = document.getElementById('c-air-bytes');
  const pipeLabel = document.getElementById('c-pipe-label');
  const pipeOut = document.getElementById('c-pipe-out');
  const pipeIn = document.getElementById('c-pipe-in');
  const dotOut = document.getElementById('c-dot-out');
  const dotIn = document.getElementById('c-dot-in');
  const pipeStop = document.getElementById('c-pipe-stop');
  const auditPol = document.getElementById('c-audit-policy');
  const wanCells = Array.from(document.querySelectorAll<HTMLElement>('[data-c-wan]'));

  let idx = 0;
  let locked = false;

  const dotOutTween = dotOut
    ? manageInfiniteTween(
        dotOut,
        gsap.to(dotOut, { attr: { cx: 94 }, duration: 1.4, repeat: -1, ease: 'none' })
      )
    : null;
  const dotInTween = dotIn
    ? manageInfiniteTween(
        dotIn,
        gsap.to(dotIn, { attr: { cx: 16 }, duration: 1.4, repeat: -1, ease: 'none' })
      )
    : null;

  function render() {
    const s = C_SCENES[idx];
    sBtns.forEach((b, i) => {
      const act = i === idx;
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', String(act));
    });
    if (rawEl) rawEl.innerHTML = s.raw;
    if (metaEl) metaEl.textContent = s.meta;

    gapBtn?.setAttribute('aria-pressed', String(locked));
    gapBtn?.classList.toggle('c-btn--primary', locked);
    gapBtn?.classList.toggle('c-btn--secondary', !locked);

    if (locked) {
      if (gapBtn) gapBtn.textContent = 'Air-Gap 0 B 四进程纯本地硬锁：已锁定';
      if (egressH) egressH.textContent = '2. 四进程纯本地硬锁（0 B 出站）';
      if (bytesEl) {
        bytesEl.textContent = '公网出站：0 B（硬阻断）';
        bytesEl.classList.add('c-alert-text');
      }
      if (maskedEl) {
        maskedEl.textContent =
          '[AIR-GAP 0 B 硬锁生效]\n四进程公网出站硬阻断归零。\n推理请求已切换至本地 PolyStrata (127.0.0.1:11435)。';
      }
      if (restoredEl) restoredEl.textContent = '纯本地离线闭环执行完毕，公网出站字节数严格为 0 B。';
      if (pipeLabel) pipeLabel.textContent = '0 B HARD LOCK';
      pipeOut?.setAttribute('stroke', '#ae0808');
      pipeIn?.setAttribute('stroke', '#bcbcbc');
      dotOut?.setAttribute('opacity', '0');
      dotIn?.setAttribute('opacity', '0');
      dotOutTween?.setPaused(true);
      dotInTween?.setPaused(true);
      pipeStop?.setAttribute('opacity', '1');
      if (auditPol) auditPol.textContent = '策略：Air-Gap 0 B 纯本地硬锁';
      wanCells.forEach((c) => {
        c.textContent = '0 B (已阻断)';
        c.classList.add('c-alert-text');
      });
    } else {
      if (gapBtn) gapBtn.textContent = 'Air-Gap 0 B 四进程纯本地硬锁：关闭';
      if (egressH) egressH.textContent = '2. 云端出站载荷 & SSE 还原';
      if (bytesEl) {
        bytesEl.textContent = `出站：${s.bytes}`;
        bytesEl.classList.remove('c-alert-text');
      }
      if (maskedEl) maskedEl.innerHTML = s.masked;
      if (restoredEl) restoredEl.textContent = s.restored;
      if (pipeLabel) pipeLabel.textContent = 'RAM MASK ↔ SSE';
      pipeOut?.setAttribute('stroke', '#0060f0');
      pipeIn?.setAttribute('stroke', '#128842');
      dotOut?.setAttribute('opacity', '1');
      dotIn?.setAttribute('opacity', '1');
      dotOutTween?.setPaused(false);
      dotInTween?.setPaused(false);
      pipeStop?.setAttribute('opacity', '0');
      if (auditPol) auditPol.textContent = '策略：易失 RAM 脱敏代理';
      if (wanCells[0]) {
        wanCells[0].textContent = s.bytes;
        wanCells[0].classList.remove('c-alert-text');
      }
      if (wanCells[1]) {
        wanCells[1].textContent = '64 B (签名)';
        wanCells[1].classList.remove('c-alert-text');
      }
    }
  }

  sBtns.forEach((b) =>
    b.addEventListener('click', () => {
      idx = Number(b.dataset.cScene || 0);
      render();
    })
  );
  gapBtn?.addEventListener('click', () => {
    locked = !locked;
    render();
  });
  render();

  // Chase Accordions
  const accItems = Array.from(document.querySelectorAll<HTMLElement>('.c-acc-item'));
  accItems.forEach((item) => {
    const trig = item.querySelector<HTMLButtonElement>('.c-acc-trigger');
    const body = item.querySelector<HTMLElement>('.c-acc-body');
    const chev = item.querySelector<HTMLElement>('.c-acc-chev');
    trig?.addEventListener('click', () => {
      const open = item.classList.toggle('is-open');
      trig.setAttribute('aria-expanded', String(open));
      if (body) body.hidden = !open;
      if (chev) chev.textContent = open ? '▾' : '▸';
    });
  });
}

/* ─── 5. Hardware Benchmarks & LoCoMo / Linger Benchmark ─── */
const C_HW = [
  { hw: 'Mac 16 GB', p: 'mac', model: 'Spark-X2.6-4B Q4_K_M', speed: '41 tok/s', score: '31.5', tier: '≈ Gemini 2.5 Pro' },
  { hw: 'Mac 24 GB', p: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: '29.9 tok/s', score: '53.4', tier: '≈ Claude Sonnet 4.6' },
  { hw: 'Mac 32 GB', p: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', speed: '30 tok/s', score: '54.2', tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 8 GB + 32 GB', p: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: '50 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 12 GB + 32 GB', p: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: '68 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 24 GB + 64 GB', p: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: '128.5 tok/s', score: '58.8', tier: '≈ Claude Opus 4.6' },
];

const C_LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, lead: true },
  { name: 'Zep', val: 94.7, lead: false },
  { name: 'Mem0', val: 92.5, lead: false },
  { name: 'Hindsight', val: 92.0, lead: false },
  { name: 'GPT-4o-mini', val: 72.9, lead: false },
  { name: 'OpenAI Memory', val: 52.9, lead: false },
];

const C_LINGER = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', lbl: '55.6% (20/36)', pct: 55.6, lead: true },
  { name: 'GPT-5.6-Sol', lbl: '41.7%', pct: 41.7, lead: false },
  { name: 'GPT-5.6-Luna', lbl: '22.2%', pct: 22.2, lead: false },
];

function initBenchmarks(): void {
  const fBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-c-filter]'));
  const tbody = document.getElementById('c-hw-tbody');
  const locomoHost = document.getElementById('c-locomo-bars');
  const lingerHost = document.getElementById('c-linger-bars');

  function render(f: string) {
    fBtns.forEach((b) => {
      const act = b.dataset.cFilter === f;
      b.classList.toggle('c-btn--primary', act);
      b.classList.toggle('c-btn--secondary', !act);
      b.setAttribute('aria-selected', String(act));
    });
    if (!tbody) return;
    tbody.innerHTML = C_HW.filter((r) => f === 'all' || r.p === f)
      .map(
        (r) => `<tr>
          <td><strong>${r.hw}</strong></td>
          <td><code>${r.model}</code></td>
          <td class="c-blue"><strong>${r.speed}</strong></td>
          <td><strong>${r.score}</strong></td>
          <td>${r.tier}</td>
        </tr>`
      )
      .join('');
  }

  fBtns.forEach((b) => b.addEventListener('click', () => render(b.dataset.cFilter || 'all')));
  render('all');

  if (locomoHost) {
    locomoHost.innerHTML = C_LOCOMO.map(
      (i) => `<div class="c-bar-item ${i.lead ? 'is-lead' : ''}">
        <div class="c-bar-top"><span>${i.name}</span><span>${i.val.toFixed(1)}%</span></div>
        <div class="c-bar-rail"><div class="c-bar-prog" style="width:${i.val}%"></div></div>
      </div>`
    ).join('');
  }

  if (lingerHost) {
    lingerHost.innerHTML = C_LINGER.map(
      (i) => `<div class="c-bar-item ${i.lead ? 'is-lead' : ''}">
        <div class="c-bar-top"><span>${i.name}</span><span>${i.lbl}</span></div>
        <div class="c-bar-rail"><div class="c-bar-prog" style="width:${Math.round((i.pct / 62) * 100)}%"></div></div>
      </div>`
    ).join('');
  }
}

/* ─── 6. Install Command Deck & SHA-256 Approval Card ─── */
const C_OS: Record<string, { cmd: string; info: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    info: 'macOS Apple Silicon 原生包 (.dmg) · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    info: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，无需 WSL · 免 UAC',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    info: 'Linux x64 (.tar.gz / Docker Compose) · 零 root 权限 · 升级保留 ~/.lingerx',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/#mobile  # Android .apk / iOS TestFlight',
    info: 'Android (.apk) + iOS TestFlight 原生端 · 加密直连本地桌面节点',
  },
};

function initInstall(): void {
  const osBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-c-os]'));
  const cmdEl = document.getElementById('c-cmd-text');
  const infoEl = document.getElementById('c-pkg-info');
  const copyBtn = document.getElementById('c-copy-btn');
  const dryBtn = document.getElementById('c-dryrun-btn');
  const dryLog = document.getElementById('c-dryrun-log');

  let curCmd = C_OS.macos.cmd;

  osBtns.forEach((b) =>
    b.addEventListener('click', () => {
      const k = b.dataset.cOs || 'macos';
      const item = C_OS[k];
      if (!item) return;
      osBtns.forEach((btn) => {
        const act = btn.dataset.cOs === k;
        btn.classList.toggle('is-active', act);
        btn.setAttribute('aria-selected', String(act));
      });
      curCmd = item.cmd;
      if (cmdEl) cmdEl.textContent = item.cmd;
      if (infoEl) infoEl.textContent = item.info;
    })
  );

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(curCmd);
    } catch {
      // ignore
    }
    copyBtn.textContent = '已复制';
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1500);
  });

  const dryLines = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[edge] Connecting to Cloudflare Worker Fail-Closed verifier...',
    '[key ] Pinned Ed25519: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
    '[sig ] Ed25519 signature match: VALID (Fail-Closed PASSED)',
    '[sha ] SHA-256 binary integrity: OK · ~/.lingerx will be preserved',
    '[done] DRY_RUN finished with 0 local changes.',
  ];
  let tId: number | null = null;
  dryBtn?.addEventListener('click', () => {
    if (!dryLog) return;
    if (tId) window.clearInterval(tId);
    let i = 0;
    dryLog.textContent = '';
    tId = window.setInterval(() => {
      dryLog.textContent += (i === 0 ? '' : '\n') + dryLines[i];
      i += 1;
      if (i >= dryLines.length && tId) {
        window.clearInterval(tId);
        tId = null;
      }
    }, prefersReduced ? 10 : 200);
  });

  // SHA-256 Approval Card
  const card = document.getElementById('c-approval-card');
  const badge = document.getElementById('c-appr-badge');
  const payload = document.getElementById('c-appr-payload');
  const live = document.getElementById('c-hash-live');
  const fb = document.getElementById('c-appr-feedback');
  const bApprove = document.getElementById('c-btn-approve');
  const bTamper = document.getElementById('c-btn-tamper');
  const bReset = document.getElementById('c-btn-reset');

  const CLEAN_P =
    'METHOD: POST /v1/releases/publish\nARTIFACT: lingerx-v0.13.0-win-x64.exe\nED25519: a567f3d300e29dcf...fb151f2c\nSECRETS_EXPOSED: 0';
  const BAD_P =
    'METHOD: POST /v1/releases/publish\nARTIFACT: lingerx-v0.13.0-win-x64.exe\nED25519: a567f3d300e29dcf...fb151f2c\nSECRETS_EXPOSED: 1  <-- [1-BYTE TAMPER]';
  const GOOD_H = '2b7e151628aed2a6abf7158809cf4f3c762e7160f38b4da56a784d9045190cfe';
  const BAD_H = 'f9a4c01b72e8d65301ab94c7e2f81054d3c9a6e7b102f48c95e3a71d60b24e89';

  let tampered = false;

  bReset?.addEventListener('click', () => {
    tampered = false;
    card?.classList.remove('is-tampered', 'is-approved');
    if (badge) {
      badge.textContent = '待审批';
      badge.classList.remove('c-alert-text', 'c-green');
    }
    if (payload) payload.textContent = CLEAN_P;
    if (live) live.textContent = GOOD_H;
    if (fb) {
      fb.textContent = '哈希一致：点击绿色「批准并放行」确认单次授权，或点击「模拟 1 字节篡改」触发熔断警报。';
      fb.classList.remove('c-alert-text');
    }
  });

  bTamper?.addEventListener('click', () => {
    tampered = true;
    card?.classList.remove('is-approved');
    card?.classList.add('is-tampered');
    if (badge) {
      badge.textContent = '已熔断 (1-BYTE TAMPER)';
      badge.classList.remove('c-green');
      badge.classList.add('c-alert-text');
    }
    if (payload) payload.textContent = BAD_P;
    if (live) live.textContent = BAD_H;
    if (fb) {
      fb.textContent = '熔断警报：检测到 1 字节载荷篡改，SHA-256 哈希不匹配，系统已强制拒绝放行。';
      fb.classList.add('c-alert-text');
    }
  });

  bApprove?.addEventListener('click', () => {
    if (tampered) {
      if (fb) {
        fb.textContent = '拒绝放行：实时哈希与审批摘要不符，请先重置载荷后重新核验。';
        fb.classList.add('c-alert-text');
      }
      return;
    }
    card?.classList.remove('is-tampered');
    card?.classList.add('is-approved');
    if (badge) {
      badge.textContent = '已批准放行';
      badge.classList.remove('c-alert-text');
      badge.classList.add('c-green');
    }
    if (fb) {
      fb.textContent = '放行成功：SHA-256 载荷哈希锁核验一致，已单次授权执行并记录审计凭证。';
      fb.classList.remove('c-alert-text');
    }
  });
}

/* ─── 7. Subtle GSAP Motion (Zero opacity:0 traps) ─── */
function initMotion(): void {
  if (prefersReduced) return;
  gsap.utils.toArray<HTMLElement>('.c-product-card').forEach((card) => {
    gsap.fromTo(
      card,
      { y: 12, opacity: 0.85 },
      {
        y: 0,
        opacity: 1,
        duration: 0.42,
        ease: 'power2.out',
        scrollTrigger: { trigger: card, start: 'top 92%', once: true },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initPersonaAndPreflight();
  initHeroCanvas();
  initPolyStrata();
  initAirlockAndAccordions();
  initBenchmarks();
  initInstall();
  initMotion();
});

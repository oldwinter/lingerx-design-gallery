import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================================
   1. 100vh CINEMATIC STUDIO SHOWROOM CAROUSEL HERO (#tds-hero-canvas)
   Pure studio carbon/silver light sculpture + Electric Blue (#3E6AE1) single pulse
   ============================================================================ */
interface HeroSlide {
  title: string;
  promo: string;
  sub: string;
  primaryText: string;
  primaryHref: string;
  secondaryText: string;
  secondaryHref: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    title: 'LingerX v0.13.0',
    promo: '你的 AI 团队，跑在你自己的电脑上，按你的规矩办事。',
    sub: 'Your agents. Your machine. Your rules. · Modified Apache 2.0 · Ed25519 签名桌面正式版',
    primaryText: '立即部署',
    primaryHref: '#install',
    secondaryText: '探索 PolyStrata',
    secondaryHref: '#polystrata',
  },
  {
    title: 'PolyStrata + BasinKV',
    promo: '消费级 12 GB 显卡，45.5 tok/s 驱动 125B 旗舰模型。',
    sub: 'RTX 4090 D 开启 DFlash2 达 399 tok/s · Apple M5 Ultra 稳定 105 tok/s · 云端费用 ¥0.00',
    primaryText: '查看硬件基准',
    primaryHref: '#benchmarks',
    secondaryText: '体验算力路由',
    secondaryHref: '#polystrata',
  },
  {
    title: 'Privacy Airlock',
    promo: '纯易失内存实时脱敏，一键 Air-Gap 0 B 纯本地硬锁。',
    sub: '原词永不离机、永不落盘 · 95.0% LoCoMo 本机纯文本 Memory Wiki · SHA-256 载荷审批',
    primaryText: '体验隐私气闸',
    primaryHref: '#airlock',
    secondaryText: '查看供应链验签',
    secondaryHref: '#install',
  },
];

function initHeroCarousel() {
  const canvas = document.getElementById('tds-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const titleEl = document.getElementById('hero-slide-title');
  const promoEl = document.getElementById('hero-slide-promo');
  const subEl = document.getElementById('hero-slide-sub');
  const primaryEl = document.getElementById('hero-primary-cta') as HTMLAnchorElement | null;
  const secondaryEl = document.getElementById('hero-secondary-cta') as HTMLAnchorElement | null;
  const prevBtn = document.getElementById('hero-prev');
  const nextBtn = document.getElementById('hero-next');

  let currentSlide = 0;

  const setSlide = (idx: number) => {
    currentSlide = (idx + HERO_SLIDES.length) % HERO_SLIDES.length;
    const s = HERO_SLIDES[currentSlide];
    if (titleEl) titleEl.textContent = s.title;
    if (promoEl) promoEl.textContent = s.promo;
    if (subEl) subEl.textContent = s.sub;
    if (primaryEl) {
      primaryEl.textContent = s.primaryText;
      primaryEl.href = s.primaryHref;
    }
    if (secondaryEl) {
      secondaryEl.textContent = s.secondaryText;
      secondaryEl.href = s.secondaryHref;
    }
    document.querySelectorAll<HTMLButtonElement>('[data-slide]').forEach((dot) => {
      const active = Number(dot.dataset.slide) === currentSlide;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });
  };

  document.querySelectorAll<HTMLButtonElement>('[data-slide]').forEach((dot) => {
    dot.addEventListener('click', () => setSlide(Number(dot.dataset.slide) || 0));
  });
  prevBtn?.addEventListener('click', () => setSlide(currentSlide - 1));
  nextBtn?.addEventListener('click', () => setSlide(currentSlide + 1));

  let t = 0;
  const draw = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(360, Math.round(rect.width));
    const h = Math.max(520, Math.round(rect.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Studio cyclorama backdrop (horizon concrete reflection + soft studio skylight)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, '#13161c');
    skyGrad.addColorStop(0.56, '#232831');
    skyGrad.addColorStop(0.58, '#191d24');
    skyGrad.addColorStop(1, '#101318');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    const horizonY = h * 0.57;
    const cx = w * 0.5;

    // Subtle studio horizon line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(w, horizonY);
    ctx.stroke();

    // Perspective concrete showroom floor lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 38, horizonY);
      ctx.lineTo(cx + i * 240, h);
      ctx.stroke();
    }

    // Sculpted aerodynamic compute silhouette / precision studio light lines per slide
    const span = Math.min(w * 0.72, 860);
    const leftX = cx - span * 0.5;
    const rightX = cx + span * 0.5;

    if (currentSlide === 0) {
      // Sculpted aerodynamic light profile (inspired by studio vehicle silhouette)
      for (let layer = 0; layer < 5; layer++) {
        const yOff = layer * 10 - 16;
        ctx.strokeStyle =
          layer === 0 ? 'rgba(255, 255, 255, 0.78)' : `rgba(255, 255, 255, ${(0.24 - layer * 0.04).toFixed(2)})`;
        ctx.lineWidth = layer === 0 ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(leftX, horizonY + yOff);
        ctx.bezierCurveTo(
          cx - span * 0.24,
          horizonY - 122 + yOff + Math.sin(t + layer) * 3,
          cx + span * 0.18,
          horizonY - 128 + yOff - Math.cos(t + layer) * 3,
          rightX,
          horizonY + yOff
        );
        ctx.stroke();
      }

      // Polished floor reflection arc
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(leftX + 30, horizonY + 18);
      ctx.bezierCurveTo(cx - span * 0.2, horizonY + 76, cx + span * 0.2, horizonY + 76, rightX - 30, horizonY + 18);
      ctx.stroke();

      // Traveling precision telemetry light bead along primary ridge
      const u = (t * 0.22) % 1;
      const bx = leftX + span * u;
      const by = horizonY - Math.sin(u * Math.PI) * 94 - 16;
      ctx.fillStyle = '#3e6ae1';
      ctx.beginPath();
      ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (currentSlide === 1) {
      // PolyStrata 3-tier powertrain energy lanes
      const tiersY = [horizonY - 78, horizonY - 26, horizonY + 26];
      tiersY.forEach((ty, i) => {
        ctx.strokeStyle = i === 0 ? 'rgba(255, 255, 255, 0.65)' : 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = i === 0 ? 2 : 1.2;
        ctx.beginPath();
        ctx.moveTo(leftX, ty);
        ctx.lineTo(rightX, ty);
        ctx.stroke();

        for (let k = 0; k < 4; k++) {
          const p = (t * (0.3 + i * 0.08) + k * 0.25) % 1;
          ctx.fillStyle = i === 0 ? '#3e6ae1' : 'rgba(255,255,255,0.75)';
          ctx.beginPath();
          ctx.arc(leftX + span * p, ty, i === 0 ? 4 : 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    } else {
      // Privacy Airlock precision glass chamber rings
      for (let r = 1; r <= 4; r++) {
        ctx.strokeStyle = r === 2 ? '#3e6ae1' : `rgba(255, 255, 255, ${(0.45 - r * 0.08).toFixed(2)})`;
        ctx.lineWidth = r === 2 ? 2 : 1;
        ctx.beginPath();
        ctx.ellipse(cx, horizonY - 24, r * 74 + Math.sin(t + r) * 4, r * 26, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    if (!prefersReducedMotion) {
      t += 0.016;
      requestAnimationFrame(draw);
    }
  };

  draw();
  window.addEventListener('resize', () => {
    if (prefersReducedMotion) draw();
  });
}

/* ============================================================================
   2. POLYSTRATA POWERTRAIN TELEMETRY (#polystrata)
   ============================================================================ */
type TdsTierKey = 'gpu8' | 'gpu12' | 'gpu24' | 'm5';

const TDS_TIERS: Record<
  TdsTierKey,
  {
    model: string;
    desc: string;
    toks: number;
    toksLabel: string;
    dflashLabel?: string;
    ctx: string;
    split: string;
    vram: number;
    ram: number;
    nvme: number;
    canDflash: boolean;
  }
> = {
  gpu8: {
    model: 'Qwen4-35B-A3B · BasinKV',
    desc: '消费级 8 GB 显存 · 128K 稀疏上下文卸载',
    toks: 94,
    toksLabel: '82–94 tok/s',
    ctx: '128K BasinKV',
    split: '26% / 52% / 22%',
    vram: 0.26,
    ram: 0.52,
    nvme: 0.22,
    canDflash: false,
  },
  gpu12: {
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    desc: 'RTX 3060 12 GB + 64 GB RAM 协同路由',
    toks: 45.5,
    toksLabel: '45.5 tok/s',
    ctx: '128K BasinKV',
    split: '18% / 58% / 24%',
    vram: 0.18,
    ram: 0.58,
    nvme: 0.24,
    canDflash: false,
  },
  gpu24: {
    model: 'RTX 4090 D 24 GB · BasinKV + DFlash2',
    desc: '24 GB 显存 256K 上下文，开启 DFlash2 峰值 399 tok/s',
    toks: 191,
    toksLabel: '131–191 tok/s',
    dflashLabel: '399 tok/s (DFlash2)',
    ctx: '256K BasinKV',
    split: '44% / 42% / 14%',
    vram: 0.44,
    ram: 0.42,
    nvme: 0.14,
    canDflash: true,
  },
  m5: {
    model: 'Apple M5 Ultra · Unified Memory',
    desc: '高带宽统一内存直通调度，稳定 105 tok/s @ 256K',
    toks: 105,
    toksLabel: '105 tok/s',
    ctx: '256K Unified',
    split: '72% / 24% / 4%',
    vram: 0.72,
    ram: 0.24,
    nvme: 0.04,
    canDflash: false,
  },
};

function initPolystrata() {
  const canvas = document.getElementById('tds-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let activeTier: TdsTierKey = 'gpu12';
  let dflashOn = false;

  const modelEl = document.getElementById('tds-poly-model');
  const descEl = document.getElementById('tds-poly-desc');
  const toksEl = document.getElementById('tds-poly-toks');
  const ctxEl = document.getElementById('tds-poly-ctx');
  const splitEl = document.getElementById('tds-poly-split');
  const dflashBtn = document.getElementById('tds-dflash-toggle');

  const sync = (tier: TdsTierKey) => {
    activeTier = tier;
    const s = TDS_TIERS[tier];
    if (!s.canDflash) dflashOn = false;

    if (modelEl) modelEl.textContent = s.model;
    if (descEl) descEl.textContent = s.desc;
    if (toksEl) toksEl.textContent = dflashOn && s.dflashLabel ? s.dflashLabel : s.toksLabel;
    if (ctxEl) ctxEl.textContent = s.ctx;
    if (splitEl) splitEl.textContent = s.split;

    if (dflashBtn) {
      dflashBtn.classList.toggle('is-active', dflashOn);
      dflashBtn.setAttribute('aria-pressed', String(dflashOn));
      if (!s.canDflash) {
        dflashBtn.textContent = '切换 24 GB 开启 DFlash2';
      } else {
        dflashBtn.textContent = dflashOn ? 'DFlash2 已激活 · 399 tok/s' : '开启 DFlash2 (399 tok/s)';
      }
    }

    document.querySelectorAll<HTMLButtonElement>('[data-tds-tier]').forEach((tab) => {
      const match = tab.dataset.tdsTier === tier;
      tab.classList.toggle('is-active', match);
      tab.setAttribute('aria-selected', String(match));
    });
  };

  document.querySelectorAll<HTMLButtonElement>('[data-tds-tier]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const k = tab.dataset.tdsTier as TdsTierKey;
      if (k && TDS_TIERS[k]) sync(k);
    });
  });

  dflashBtn?.addEventListener('click', () => {
    if (!TDS_TIERS[activeTier].canDflash) {
      activeTier = 'gpu24';
      dflashOn = true;
    } else {
      dflashOn = !dflashOn;
    }
    sync(activeTier);
  });

  sync('gpu12');

  let tick = 0;
  const draw = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = 270;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const spec = TDS_TIERS[activeTier];
    const speed = dflashOn ? 2.5 : Math.max(0.65, spec.toks / 95);
    const pad = 28;
    const innerW = w - pad * 2;

    // 3 Studio Powertrain Channels (minimalist silver/white + Electric Blue primary)
    const rows = [
      { label: 'GPU VRAM (热专家)', ratio: spec.vram, y: 46, color: '#3e6ae1' },
      { label: 'System RAM (温专家)', ratio: spec.ram, y: 92, color: '#ffffff' },
      { label: 'NVMe (冷专家流式调入)', ratio: spec.nvme, y: 138, color: '#8e8e8e' },
    ];

    rows.forEach((r, idx) => {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.font = '500 12px "Inter", sans-serif';
      ctx.fillText(r.label, pad, r.y - 10);

      const x0 = pad + 160;
      const trackW = Math.max(100, innerW - 210);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(x0, r.y - 18, trackW, 8);

      const fillW = Math.max(18, trackW * r.ratio);
      ctx.fillStyle = r.color;
      ctx.fillRect(x0, r.y - 18, fillW, 8);

      // Smooth telemetry pulse
      const u = (tick * 0.014 * speed + idx * 0.3) % 1;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x0 + fillW * u, r.y - 14, 2.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '500 12px "Inter", sans-serif';
      ctx.fillText(`${Math.round(r.ratio * 100)}%`, x0 + trackW + 12, r.y - 10);
    });

    // BasinKV Sparse Curve vs Dense KV
    const topY = 176;
    const botY = 248;
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    ctx.font = '400 12px "Inter", sans-serif';
    ctx.fillText(`BasinKV 稀疏上下文显存曲线 (${spec.ctx})`, pad, topY - 4);

    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const x = pad + (innerW * i) / 40;
      const y = botY - Math.pow(i / 40, 1.35) * 72;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#3e6ae1';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const x = pad + (innerW * i) / 40;
      const y = botY - (14 + Math.log1p(i / 7) * 12) + Math.sin(i * 0.35 - tick * 0.05 * speed) * 2;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    if (!prefersReducedMotion) {
      tick += 1;
      requestAnimationFrame(draw);
    }
  };

  draw();
}

/* ============================================================================
   3. PRIVACY AIRLOCK (#airlock)
   ============================================================================ */
type TdsSceneKey = 'apikey' | 'intranet' | 'codename';

const TDS_SCENES: Record<TdsSceneKey, { raw: string; masked: string; restored: string; bytes: string }> = {
  apikey: {
    raw: '审计部署脚本并轮换生产密钥：\nOPENAI_API_KEY=<span class="t-hl-sec">sk-live-9f8a2c71e4b09d3a8812</span>\nSTRIPE_KEY=<span class="t-hl-sec">rk_live_51Nx9Q2mV8pL04x</span>',
    masked: '审计部署脚本并轮换生产密钥：\nOPENAI_API_KEY=<span class="t-hl-blue">[RAM_MASK_KEY_01]</span>\nSTRIPE_KEY=<span class="t-hl-blue">[RAM_MASK_KEY_02]</span>',
    restored: 'SSE 原位还原完成：\n已建议将 <span class="t-hl-blue">sk-live-9f8a2c71e4b09d3a8812</span> 与 <span class="t-hl-blue">rk_live_51Nx9Q2mV8pL04x</span> 移入 Fill-Not-Reveal 凭据金库。',
    bytes: '公网出站：1.42 KB（已脱敏）',
  },
  intranet: {
    raw: '诊断内网核心数据库延迟：\n节点地址：<span class="t-hl-sec">10.24.8.19:5432</span>\n跳板网关：<span class="t-hl-sec">10.24.0.1</span>',
    masked: '诊断内网核心数据库延迟：\n节点地址：<span class="t-hl-blue">[RAM_MASK_IP_01]:5432</span>\n跳板网关：<span class="t-hl-blue">[RAM_MASK_GW_01]</span>',
    restored: '诊断指令已毫秒级还原：\npsql -h <span class="t-hl-blue">10.24.8.19</span> -p 5432 --read-only（经由 <span class="t-hl-blue">10.24.0.1</span> 审计通道）。',
    bytes: '公网出站：1.18 KB（已脱敏）',
  },
  codename: {
    raw: '总结下周研发架构评审：\n项目代号：<span class="t-hl-sec">Project-Helios-V4</span>\n责任邮箱：<span class="t-hl-sec">ops@helix-foundry.internal</span>',
    masked: '总结下周研发架构评审：\n项目代号：<span class="t-hl-blue">[RAM_MASK_PROJ_01]</span>\n责任邮箱：<span class="t-hl-blue">[RAM_MASK_MAIL_01]</span>',
    restored: '评审纪要已写入本机 Memory Wiki：\n• <span class="t-hl-blue">Project-Helios-V4</span> 交付节点\n• <span class="t-hl-blue">ops@helix-foundry.internal</span> 风险确认清单',
    bytes: '公网出站：1.29 KB（已脱敏）',
  },
};

function initAirlock() {
  let scene: TdsSceneKey = 'apikey';
  let locked = false;

  const rawEl = document.getElementById('tds-al-raw');
  const redEl = document.getElementById('tds-al-redacted');
  const resEl = document.getElementById('tds-al-restored');
  const midSurface = document.getElementById('tds-al-mid-surface');
  const midTitle = document.getElementById('tds-al-mid-title');
  const midMeta = document.getElementById('tds-al-mid-meta');
  const readoutEl = document.getElementById('tds-airgap-readout');
  const airgapBtn = document.getElementById('tds-airgap-btn');
  const replayBtn = document.getElementById('tds-sse-replay');

  const render = (replay = false) => {
    const s = TDS_SCENES[scene];
    if (rawEl) rawEl.innerHTML = s.raw;

    if (locked) {
      if (redEl) {
        redEl.textContent =
          '[AIR-GAP 0 B 硬锁已启用]\n四进程公网出站通道全部强制断开。当前载荷直接由 127.0.0.1 PolyStrata 本地引擎离线闭环处理，出站严格 0 B。';
      }
      if (resEl) resEl.innerHTML = '本机离线推理完成（0 B 公网出站）：\n' + s.restored;
      if (midTitle) midTitle.textContent = '02 公网出站通道（已切断）';
      if (midMeta) midMeta.textContent = '0 B 硬锁';
      if (readoutEl) {
        readoutEl.textContent = '公网出站：0 B（四进程纯本地硬锁）';
        readoutEl.classList.add('is-zero');
      }
    } else {
      if (redEl) redEl.innerHTML = s.masked;
      if (resEl) {
        if (replay && !prefersReducedMotion) {
          resEl.textContent = 'SSE 流式接收中 · 正在通过易失内存映射表毫秒级还原...';
          window.setTimeout(() => {
            if (!locked && resEl) resEl.innerHTML = s.restored;
          }, 300);
        } else {
          resEl.innerHTML = s.restored;
        }
      }
      if (midTitle) midTitle.textContent = '02 脱敏出站载荷';
      if (midMeta) midMeta.textContent = '原词零离机';
      if (readoutEl) {
        readoutEl.textContent = s.bytes;
        readoutEl.classList.remove('is-zero');
      }
    }

    midSurface?.classList.toggle('is-locked', locked);
    if (airgapBtn) {
      airgapBtn.textContent = locked ? '解除 Air-Gap 0 B 硬锁' : '开启 Air-Gap 0 B 硬锁';
      airgapBtn.setAttribute('aria-pressed', String(locked));
    }

    document.querySelectorAll<HTMLElement>('#tds-audit-rows .tds-audit-row').forEach((row) => {
      const isCloud = row.dataset.cloud === 'true';
      row.classList.toggle('is-severed', locked && isCloud);
      const val = row.querySelector<HTMLElement>('.ar-val');
      if (val) val.textContent = locked ? val.dataset.lock || '' : val.dataset.open || '';
    });
  };

  document.querySelectorAll<HTMLButtonElement>('[data-tds-scene]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const k = tab.dataset.tdsScene as TdsSceneKey;
      if (!k || !TDS_SCENES[k]) return;
      scene = k;
      document.querySelectorAll<HTMLButtonElement>('[data-tds-scene]').forEach((b) => {
        const match = b === tab;
        b.classList.toggle('is-active', match);
        b.setAttribute('aria-selected', String(match));
      });
      render(true);
    });
  });

  airgapBtn?.addEventListener('click', () => {
    locked = !locked;
    render(false);
  });

  replayBtn?.addEventListener('click', () => render(true));
  render(false);
}

/* ============================================================================
   4. MEMORY RELIEF + BENCHMARKS (#architecture, #benchmarks)
   ============================================================================ */
function initMemoryAndBenchmarks() {
  const memBtn = document.getElementById('tds-mem-btn');
  const memNote = document.getElementById('tds-mem-note');
  let relieved = false;

  memBtn?.addEventListener('click', () => {
    relieved = !relieved;
    document.querySelectorAll<HTMLElement>('#tds-mem-rows .tds-mem-fill').forEach((el) => {
      const v = relieved ? el.dataset.r : el.dataset.b;
      if (v) el.style.width = `${v}%`;
    });
    document.querySelectorAll<HTMLElement>('#tds-mem-rows .tds-mem-val').forEach((el) => {
      const v = relieved ? el.dataset.r : el.dataset.b;
      if (v) el.textContent = v;
    });
    if (memBtn) memBtn.textContent = relieved ? '恢复满载状态' : '执行安全减压';
    if (memNote) {
      memNote.textContent = relieved
        ? '已安全回收 4.9 GB 闲置缓存，系统安全余量恢复至 8.2 GB，活跃 Agent 零中断。'
        : '精准透视四级开销，一键安全减压防止 OOM，绝不终止活跃 Agent 会话。';
    }
  });

  const HW = [
    { p: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', toks: 41, simplex: 31.5, tier: '≈ Gemini 2.5 Pro' },
    { p: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', toks: 29.9, simplex: 53.4, tier: '≈ Claude Sonnet 4.6' },
    { p: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', toks: 30, simplex: 54.2, tier: '≈ Claude Sonnet 4.6' },
    { p: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', toks: 50, simplex: 53.9, tier: '≈ Claude Sonnet 4.6' },
    { p: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', toks: 68, simplex: 53.9, tier: '≈ Claude Sonnet 4.6' },
    { p: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', toks: 128.5, simplex: 58.8, tier: '≈ Claude Opus 4.6' },
  ];

  const tbody = document.getElementById('tds-hw-tbody');
  const renderHw = (filter: string) => {
    if (!tbody) return;
    const rows = filter === 'all' ? HW : HW.filter((h) => h.p === filter);
    tbody.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, Math.round((r.toks / 135) * 100));
        return `
          <tr>
            <td class="td-carbon">${r.name}</td>
            <td>${r.model}</td>
            <td>
              <div class="tds-speed-wrap">
                <span class="tds-speed-val">${r.toks} tok/s</span>
                <div class="tds-speed-line"><div class="tds-speed-fill" data-w="${pct}"></div></div>
              </div>
            </td>
            <td class="td-carbon">${r.simplex}</td>
            <td>${r.tier}</td>
          </tr>
        `;
      })
      .join('');

    tbody.querySelectorAll<HTMLElement>('.tds-speed-fill').forEach((bar, idx) => {
      const w = bar.dataset.w || '0';
      if (prefersReducedMotion) {
        bar.style.width = `${w}%`;
      } else {
        gsap.fromTo(bar, { width: '0%' }, { width: `${w}%`, duration: 0.55, delay: idx * 0.04, ease: 'power2.out' });
      }
    });
  };

  document.querySelectorAll<HTMLButtonElement>('[data-tds-hw]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const f = tab.dataset.tdsHw || 'all';
      document.querySelectorAll<HTMLButtonElement>('[data-tds-hw]').forEach((b) => {
        const match = b === tab;
        b.classList.toggle('is-active', match);
        b.setAttribute('aria-selected', String(match));
      });
      renderHw(f);
    });
  });

  renderHw('all');

  const locomo = [
    { name: 'LingerX Memory Wiki', val: 95.0, lead: true },
    { name: 'Zep', val: 94.7, lead: false },
    { name: 'Mem0', val: 92.5, lead: false },
    { name: 'Hindsight', val: 92.0, lead: false },
    { name: 'GPT-4o-mini', val: 72.9, lead: false },
    { name: 'OpenAI Memory', val: 52.9, lead: false },
  ];

  const locomoEl = document.getElementById('tds-locomo-list');
  if (locomoEl) {
    locomoEl.innerHTML = locomo
      .map(
        (d) => `
      <div>
        <div class="tds-bar-head">
          <span class="tds-bar-name">${d.name}</span>
          <span class="tds-bar-num ${d.lead ? 'is-lead' : ''}">${d.val.toFixed(1)}%</span>
        </div>
        <div class="tds-bar-track"><div class="tds-bar-fill ${d.lead ? 'is-lead' : ''}" style="width:${d.val}%"></div></div>
      </div>
    `
      )
      .join('');
  }

  const lingerBench = [
    { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, label: '55.6% (20/36)', lead: true },
    { name: 'GPT-5.6-Sol', val: 41.7, label: '41.7%', lead: false },
    { name: 'GPT-5.6-Luna', val: 22.2, label: '22.2%', lead: false },
  ];

  const lingerEl = document.getElementById('tds-linger-list');
  if (lingerEl) {
    lingerEl.innerHTML = lingerBench
      .map(
        (d) => `
      <div>
        <div class="tds-bar-head">
          <span class="tds-bar-name">${d.name}</span>
          <span class="tds-bar-num ${d.lead ? 'is-lead' : ''}">${d.label}</span>
        </div>
        <div class="tds-bar-track"><div class="tds-bar-fill ${d.lead ? 'is-lead' : ''}" style="width:${d.val}%"></div></div>
      </div>
    `
      )
      .join('');
  }
}

/* ============================================================================
   5. INSTALL + ED25519 DRY-RUN + SHA-256 APPROVAL (#install)
   ============================================================================ */
type TdsPlatKey = 'macos' | 'windows' | 'linux' | 'mobile';

const TDS_PLATS: Record<TdsPlatKey, { note: string; cmd: string }> = {
  macos: {
    note: 'macOS Apple Silicon (.dmg) · 支持 LINGERX_DRY_RUN=1 零副作用预检 · 免 sudo',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    note: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash · 无需 WSL · 免 UAC',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    note: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    note: 'Android (.apk) + iOS TestFlight · 局域网端到端加密直连本机 Live Center',
    cmd: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
};

function initInstall() {
  let activePlat: TdsPlatKey = 'macos';
  const noteEl = document.getElementById('tds-plat-note');
  const cmdEl = document.getElementById('tds-cmd-text');
  const copyBtn = document.getElementById('tds-copy-btn');

  document.querySelectorAll<HTMLButtonElement>('[data-tds-plat]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const k = tab.dataset.tdsPlat as TdsPlatKey;
      if (!k || !TDS_PLATS[k]) return;
      activePlat = k;
      document.querySelectorAll<HTMLButtonElement>('[data-tds-plat]').forEach((b) => {
        const match = b === tab;
        b.classList.toggle('is-active', match);
        b.setAttribute('aria-selected', String(match));
      });
      if (noteEl) noteEl.textContent = TDS_PLATS[k].note;
      if (cmdEl) cmdEl.textContent = TDS_PLATS[k].cmd;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(TDS_PLATS[activePlat].cmd);
    } catch {
      // ignore
    }
    copyBtn.textContent = '已复制';
    window.setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1400);
  });

  // Dry-Run playback
  const dryBtn = document.getElementById('tds-dryrun-btn');
  const dryOut = document.getElementById('tds-dryrun-output');
  let timers: number[] = [];

  dryBtn?.addEventListener('click', () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    if (!dryOut) return;
    dryOut.innerHTML = '';

    const lines = [
      { cls: '', txt: '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh' },
      { cls: '', txt: '[preflight] 检测 ~/.lingerx 配置保留策略 · 免 sudo / 免 UAC' },
      { cls: '', txt: '[edge] Cloudflare Worker 获取 v0.13.0 签名清单...' },
      { cls: '', txt: '[ed25519] 固定公钥指纹：a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: 'out-pass', txt: '[PASS] Fail-Closed 验签与 SHA-256 校验通过 · 零副作用未写入磁盘' },
    ];

    lines.forEach((line, idx) => {
      const id = window.setTimeout(
        () => {
          const d = document.createElement('div');
          if (line.cls) d.className = line.cls;
          d.textContent = line.txt;
          dryOut.appendChild(d);
        },
        prefersReducedMotion ? 0 : idx * 210
      );
      timers.push(id);
    });
  });

  // SHA-256 Payload Hash-Lock Approval Card
  const card = document.getElementById('tds-sha-card');
  const stateEl = document.getElementById('tds-sha-state');
  const payloadEl = document.getElementById('tds-sha-payload');
  const actualEl = document.getElementById('tds-sha-actual');
  const bannerEl = document.getElementById('tds-sha-banner');
  const approveBtn = document.getElementById('tds-sha-approve');
  const tamperBtn = document.getElementById('tds-sha-tamper');
  const resetBtn = document.getElementById('tds-sha-reset');

  const CLEAN_JSON = `{
  "action": "artifact.deploy.notify",
  "release": "LingerX v0.13.0",
  "airlock_redacted": true,
  "leaked_tokens": 0
}`;
  const TAMPER_JSON = `{
  "action": "artifact.deploy.notify",
  "release": "LingerX v0.13.0",
  "airlock_redacted": false,
  "leaked_tokens": 0
}`;
  const CLEAN_HASH = '3a9f72e1c4b80d65a2e71f4098cb3d1e65a04b82f9d1c3e70a56b289d4e1f30c';
  const TAMPER_HASH = '7f1c0e49b2d8a63150e4c9a72b18f6d305e9a27b41c8d3f602e9b4a1c7d5e830';

  let tampered = false;

  const setMode = (mode: 'idle' | 'approved' | 'tripped') => {
    card?.classList.remove('is-approved', 'is-tripped');
    if (mode === 'approved') card?.classList.add('is-approved');
    if (mode === 'tripped') card?.classList.add('is-tripped');

    if (payloadEl) payloadEl.textContent = tampered ? TAMPER_JSON : CLEAN_JSON;
    if (actualEl) actualEl.textContent = tampered ? TAMPER_HASH : CLEAN_HASH;

    if (stateEl) {
      stateEl.textContent =
        mode === 'approved'
          ? '已放行 · SHA-256 一致'
          : mode === 'tripped'
            ? '已熔断 · 检测到 1 字节篡改'
            : '待人工审批';
    }
    if (bannerEl) {
      bannerEl.textContent =
        mode === 'approved'
          ? '实测载荷 SHA-256 与人工锁定摘要完全一致，已放行本次外发操作。'
          : mode === 'tripped'
            ? '检测到 airlock_redacted 字段被篡改，SHA-256 哈希锁立即熔断并阻止外发。'
            : '哈希比对一致：点击「批准放行」或「模拟 1 字节篡改」测试熔断保护。';
    }
  };

  approveBtn?.addEventListener('click', () => setMode(tampered ? 'tripped' : 'approved'));
  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    setMode('tripped');
  });
  resetBtn?.addEventListener('click', () => {
    tampered = false;
    setMode('idle');
  });

  setMode('idle');
}

/* ============================================================================
   6. FLOATING HEADER FROST, PERSISTENT BOTTOM CHAT BAR & GSAP
   ============================================================================ */
function initChromeAndBottomBar() {
  const header = document.getElementById('tds-header');
  const syncHeader = () => {
    if (!header) return;
    header.classList.toggle('is-frosted', window.scrollY > 40);
  };
  window.addEventListener('scroll', syncHeader, { passive: true });
  syncHeader();

  // Mobile drawer
  const menuBtn = document.getElementById('tds-menu-toggle');
  const drawer = document.getElementById('tds-mobile-drawer');
  menuBtn?.addEventListener('click', () => {
    if (!drawer) return;
    const hidden = drawer.hasAttribute('hidden');
    if (hidden) {
      drawer.removeAttribute('hidden');
      menuBtn.setAttribute('aria-expanded', 'true');
    } else {
      drawer.setAttribute('hidden', '');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });
  drawer?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      drawer.setAttribute('hidden', '');
      menuBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  // Persistent Bottom Chat Bar ("Ask a Question")
  const form = document.getElementById('tds-chat-form');
  const input = document.getElementById('tds-chat-input') as HTMLInputElement | null;
  const chatDrawer = document.getElementById('tds-chat-drawer');
  const chatAnswer = document.getElementById('tds-chat-answer');
  const chatClose = document.getElementById('tds-chat-close');

  const QA_MAP: Record<string, string> = {
    '12gb':
      'PolyStrata 通过三级异构路由将热专家驻留 RTX 3060 12 GB VRAM、温专家协同 64 GB 系统 RAM、冷专家从 NVMe 零阻塞按需调入，实测驱动 125B Qwen3.8-Flash-Next 达 45.5 tok/s，云端费用 ¥0.00。',
    airgap:
      '开启 Air-Gap 0 B 四进程纯本地硬锁后，所有公网出站 Socket 强制切断归零 0 B，全部请求交由 127.0.0.1 本地 PolyStrata 引擎闭环处理，敏感词永不离机。',
    locomo:
      'LingerX Memory Wiki 每夜自动将邮件、聊天与会议沉淀为本机纯文本 Markdown 知识图谱，跨 Claude Code / Codex / Pi / Antigravity 实时共享，在 LoCoMo 长程记忆基准中以 95.0% 位列第一。',
  };

  const answerQuestion = (q: string) => {
    if (!chatDrawer || !chatAnswer) return;
    chatDrawer.removeAttribute('hidden');
    const lower = q.toLowerCase();
    if (lower.includes('12') || lower.includes('125b') || lower.includes('poly')) {
      chatAnswer.textContent = QA_MAP['12gb'];
    } else if (lower.includes('air') || lower.includes('0 b') || lower.includes('隐私')) {
      chatAnswer.textContent = QA_MAP.airgap;
    } else if (lower.includes('locomo') || lower.includes('95') || lower.includes('记忆')) {
      chatAnswer.textContent = QA_MAP.locomo;
    } else {
      chatAnswer.textContent =
        'LingerX v0.13.0（Modified Apache 2.0）支持 12 GB 显卡 45.5 tok/s 跑 125B、95.0% LoCoMo 本机记忆 Wiki、Privacy Airlock 0 B 硬锁与 Ed25519 Fail-Closed 边缘验签。';
    }
  };

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input?.value.trim() || 'LingerX';
    answerQuestion(val);
    if (input) input.value = '';
  });

  input?.addEventListener('focus', () => {
    chatDrawer?.removeAttribute('hidden');
  });

  document.querySelectorAll<HTMLButtonElement>('[data-qa]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const key = chip.dataset.qa || '';
      if (QA_MAP[key] && chatDrawer && chatAnswer) {
        chatDrawer.removeAttribute('hidden');
        chatAnswer.textContent = QA_MAP[key];
      }
    });
  });

  chatClose?.addEventListener('click', () => {
    chatDrawer?.setAttribute('hidden', '');
  });

  if (prefersReducedMotion) return;

  gsap.utils.toArray<HTMLElement>('.studio-frame-12, .airlock-surface, .category-card, .chart-surface').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 14 },
      {
        y: 0,
        duration: 0.45,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroCarousel();
  initPolystrata();
  initAirlock();
  initMemoryAndBenchmarks();
  initInstall();
  initChromeAndBottomBar();
});

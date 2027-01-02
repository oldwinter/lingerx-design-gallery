import { mountCanvasLoop } from '@shared/motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================================
   1. HERO EDITORIAL OPTICAL SIGNAL CANVAS (#vf-hero-canvas)
   Strictly Vodafone palette: #25282b, #e60000, #ffffff, #7e7e7e
   ============================================================================ */
function initHeroSignalCanvas() {
  const canvas = document.getElementById('vf-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const toggleBtn = document.getElementById('hero-motion-toggle');
  const toggleIcon = document.getElementById('hero-motion-icon');
  let paused = prefersReducedMotion;

  if (toggleIcon) toggleIcon.textContent = paused ? '▶' : '❚❚';

  let t = 0;

  const drawFrame = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(360, Math.round(rect.width));
    const h = Math.max(480, Math.round(rect.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Base studio charcoal fill
    ctx.fillStyle = '#25282b';
    ctx.fillRect(0, 0, w, h);

    // Architectural studio vertical light columns (editorial photography contrast)
    for (let i = 0; i < 14; i++) {
      const colX = (w / 14) * i;
      const alpha = 0.025 + 0.02 * Math.sin(i * 1.1 + t * 0.4);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.fillRect(colX, 0, w / 28, h);
    }

    // Focal scarlet speechmark aperture on right side (higher & subtler on narrow mobile screens)
    const isNarrow = w < 640;
    const cx = isNarrow ? w * 0.82 : w * 0.78;
    const cy = isNarrow ? h * 0.24 : h * 0.44;
    const maxR = Math.min(w, h) * (isNarrow ? 0.36 : 0.48);

    for (let r = 1; r <= 6; r++) {
      const rad = (maxR / 6) * r + Math.sin(t * 1.2 - r * 0.6) * 8;
      ctx.strokeStyle =
        r === 2 || r === 4
          ? `rgba(230, 0, 0, ${(0.55 - r * 0.06).toFixed(2)})`
          : `rgba(255, 255, 255, ${(0.16 - r * 0.02).toFixed(2)})`;
      ctx.lineWidth = r === 2 ? 2.6 : 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(20, rad), 0, Math.PI * 2);
      ctx.stroke();
    }

    // High-speed sweeping fiber signal trajectories converging on focal aperture
    for (let s = 0; s < 10; s++) {
      const yStart = (h / 10) * s + 24;
      const ctrlY = cy + Math.sin(t * 0.9 + s) * 90;
      ctx.strokeStyle = s % 3 === 0 ? 'rgba(230, 0, 0, 0.55)' : 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = s % 3 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(-20, yStart);
      ctx.quadraticCurveTo(w * 0.42, ctrlY, cx, cy);
      ctx.stroke();

      // Traveling signal pulse
      const u = (t * 0.35 + s * 0.13) % 1;
      const inv = 1 - u;
      const px = inv * inv * -20 + 2 * inv * u * (w * 0.42) + u * u * cx;
      const py = inv * inv * yStart + 2 * inv * u * ctrlY + u * u * cy;
      ctx.fillStyle = s % 3 === 0 ? '#e60000' : '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, s % 3 === 0 ? 4 : 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Solid Vodafone Red core orb accent
    const orbR = isNarrow ? 26 : 46;
    ctx.fillStyle = isNarrow ? 'rgba(230, 0, 0, 0.55)' : '#e60000';
    ctx.beginPath();
    ctx.arc(cx, cy, orbR, 0, Math.PI * 2);
    ctx.fill();

    // Minimal white speechmark inside focal orb
    ctx.fillStyle = isNarrow ? 'rgba(255, 255, 255, 0.65)' : '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - orbR * 0.04, cy + orbR * 0.09, orbR * 0.33, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isNarrow ? 'rgba(230, 0, 0, 0.75)' : '#e60000';
    ctx.beginPath();
    ctx.arc(cx + orbR * 0.11, cy - orbR * 0.24, orbR * 0.26, 0, Math.PI * 2);
    ctx.fill();
  };

  const heroLoop = mountCanvasLoop(
    canvas,
    ({ isStatic }) => {
      if (!isStatic) t += 0.018;
      drawFrame();
    },
    { paused }
  );

  toggleBtn?.setAttribute('aria-pressed', String(paused));
  toggleBtn?.addEventListener('click', () => {
    paused = !paused;
    toggleBtn.setAttribute('aria-pressed', String(paused));
    if (toggleIcon) toggleIcon.textContent = paused ? '▶' : '❚❚';
    heroLoop.setPaused(paused);
  });
}

/* ============================================================================
   2. POLYSTRATA MODULE (#polystrata)
   ============================================================================ */
type TierKey = 'gpu8' | 'gpu12' | 'gpu24' | 'm5';

const TIERS: Record<
  TierKey,
  {
    spec: string;
    title: string;
    toks: number;
    toksLabel: string;
    dflashLabel?: string;
    ctx: string;
    ratio: string;
    vram: number;
    ram: number;
    nvme: number;
    hasDflash: boolean;
  }
> = {
  gpu8: {
    spec: 'QWEN4-35B-A3B · 8 GB VRAM · 128K BASINKV',
    title: '消费级 8 GB 显存 · BasinKV 稀疏长程卸载',
    toks: 94,
    toksLabel: '82–94 tok/s',
    ctx: '128K BasinKV',
    ratio: '26% / 52% / 22%',
    vram: 0.26,
    ram: 0.52,
    nvme: 0.22,
    hasDflash: false,
  },
  gpu12: {
    spec: 'RTX 3060 12 GB + 64 GB RAM · 125B MOE',
    title: '热专家 VRAM · 温专家 RAM · 冷专家 NVMe 零阻塞路由',
    toks: 45.5,
    toksLabel: '45.5 tok/s',
    ctx: '128K BasinKV',
    ratio: '18% / 58% / 24%',
    vram: 0.18,
    ram: 0.58,
    nvme: 0.24,
    hasDflash: false,
  },
  gpu24: {
    spec: 'RTX 4090 D 24 GB · 256K BASINKV + DFLASH2',
    title: '24 GB 旗舰显存全速输出，DFlash2 投机解码峰值 399 tok/s',
    toks: 191,
    toksLabel: '131–191 tok/s',
    dflashLabel: '399 tok/s (DFlash2)',
    ctx: '256K BasinKV',
    ratio: '44% / 42% / 14%',
    vram: 0.44,
    ram: 0.42,
    nvme: 0.14,
    hasDflash: true,
  },
  m5: {
    spec: 'APPLE M5 ULTRA · UNIFIED MEMORY · 256K',
    title: 'Apple M5 Ultra 统一内存直通调度，稳定 105 tok/s',
    toks: 105,
    toksLabel: '105 tok/s',
    ctx: '256K Unified',
    ratio: '72% / 24% / 4%',
    vram: 0.72,
    ram: 0.24,
    nvme: 0.04,
    hasDflash: false,
  },
};

function initPolystrata() {
  const canvas = document.getElementById('vf-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let activeTier: TierKey = 'gpu12';
  let dflashOn = false;

  const specEl = document.getElementById('vf-poly-spec');
  const titleEl = document.getElementById('vf-poly-title');
  const toksEl = document.getElementById('vf-poly-toks');
  const ctxEl = document.getElementById('vf-poly-ctx');
  const ratioEl = document.getElementById('vf-poly-ratio');
  const dflashBtn = document.getElementById('vf-dflash-btn');

  const syncUI = (tier: TierKey) => {
    activeTier = tier;
    const t = TIERS[tier];
    if (!t.hasDflash) dflashOn = false;

    if (specEl) specEl.textContent = t.spec;
    if (titleEl) titleEl.textContent = t.title;
    if (toksEl) toksEl.textContent = dflashOn && t.dflashLabel ? t.dflashLabel : t.toksLabel;
    if (ctxEl) ctxEl.textContent = t.ctx;
    if (ratioEl) ratioEl.textContent = t.ratio;

    if (dflashBtn) {
      dflashBtn.classList.toggle('is-on', dflashOn);
      dflashBtn.setAttribute('aria-pressed', String(dflashOn));
      if (!t.hasDflash) {
        dflashBtn.textContent = '切换至 24 GB 档位开启 DFlash2';
      } else {
        dflashBtn.textContent = dflashOn ? 'DFlash2 已开启 · 399 tok/s' : '开启 DFlash2 投机解码 (399 tok/s)';
      }
    }

    document.querySelectorAll<HTMLButtonElement>('[data-vf-tier]').forEach((card) => {
      const match = card.dataset.vfTier === tier;
      card.classList.toggle('is-featured', match);
      card.setAttribute('aria-selected', String(match));
    });
  };

  document.querySelectorAll<HTMLButtonElement>('[data-vf-tier]').forEach((card) => {
    card.addEventListener('click', () => {
      const k = card.dataset.vfTier as TierKey;
      if (k && TIERS[k]) syncUI(k);
    });
  });

  dflashBtn?.addEventListener('click', () => {
    if (!TIERS[activeTier].hasDflash) {
      activeTier = 'gpu24';
      dflashOn = true;
    } else {
      dflashOn = !dflashOn;
    }
    syncUI(activeTier);
  });

  syncUI('gpu12');

  let frame = 0;
  const render = (isStatic = true) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = 290;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const spec = TIERS[activeTier];
    const speed = dflashOn ? 2.4 : Math.max(0.65, spec.toks / 90);
    const pad = 26;
    const usableW = w - pad * 2;

    // 3 Telecom-Trunk Bandwidth Lanes (Red = Hot VRAM, Ink = Warm RAM, Grey = Cold NVMe)
    const lanes = [
      { label: 'HOT VRAM 干线', pct: spec.vram, y: 58, color: '#e60000' },
      { label: 'WARM RAM 协同', pct: spec.ram, y: 112, color: '#25282b' },
      { label: 'COLD NVMe 调度', pct: spec.nvme, y: 166, color: '#7e7e7e' },
    ];

    lanes.forEach((lane, idx) => {
      ctx.fillStyle = '#25282b';
      ctx.font = '700 12px "Inter", sans-serif';
      ctx.fillText(lane.label, pad, lane.y - 10);

      const trackX = pad + 130;
      const trackW = Math.max(120, usableW - 180);

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(trackX, lane.y - 22, trackW, 20, 10);
      ctx.fill();

      const activeW = Math.max(24, trackW * lane.pct);
      ctx.fillStyle = lane.color;
      ctx.beginPath();
      ctx.roundRect(trackX, lane.y - 22, activeW, 20, 10);
      ctx.fill();

      // Animated pulse dots along lane
      for (let p = 0; p < 3; p++) {
        const u = (frame * 0.015 * speed + idx * 0.25 + p * 0.33) % 1;
        const px = trackX + 8 + u * (activeW - 16);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px, lane.y - 12, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#25282b';
      ctx.font = '800 13px "Inter", sans-serif';
      ctx.fillText(`${Math.round(lane.pct * 100)}%`, trackX + trackW + 12, lane.y - 7);
    });

    // Bottom BasinKV Sparse Memory Curve (strictly #e60000 vs #7e7e7e dashed)
    const topY = 200;
    const botY = 266;
    ctx.fillStyle = '#7e7e7e';
    ctx.font = '700 11px "Inter", sans-serif';
    ctx.fillText(`BASINKV 稀疏上下文曲线 (${spec.ctx}) vs 传统稠密 KV`, pad, topY - 4);

    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#7e7e7e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i <= 36; i++) {
      const x = pad + (usableW * i) / 36;
      const y = botY - Math.pow(i / 36, 1.3) * 54;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#e60000';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 36; i++) {
      const x = pad + (usableW * i) / 36;
      const y = botY - (14 + Math.log1p(i / 6) * 10) + Math.sin(i * 0.4 - frame * 0.06 * speed) * 2.2;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    if (!isStatic) {
      frame += 1;
    }
  };

  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic));
}

/* ============================================================================
   3. PRIVACY AIRLOCK (#airlock)
   ============================================================================ */
type SceneKey = 'apikey' | 'intranet' | 'codename';

const SCENES: Record<SceneKey, { raw: string; masked: string; restored: string; bytes: string }> = {
  apikey: {
    raw: '检查生产网关环境变量：\nOPENAI_API_KEY=<span class="vf-hl-secret">sk-live-9f8a2c71e4b09d3a8812</span>\nAWS_SECRET=<span class="vf-hl-secret">wJalrXUtnFEMI/K7MDENG/bPxRfi</span>',
    masked: '检查生产网关环境变量：\nOPENAI_API_KEY=<span class="vf-hl-mask">[VOLATILE_RAM_KEY_01]</span>\nAWS_SECRET=<span class="vf-hl-mask">[VOLATILE_RAM_KEY_02]</span>',
    restored: '审计完成，原位还原：\n建议将 <span class="vf-hl-ok">sk-live-9f8a2c71e4b09d3a8812</span> 与 <span class="vf-hl-ok">wJalrXUtnFEMI/K7MDENG/bPxRfi</span> 托管至 Fill-Not-Reveal 金库。',
    bytes: '1.42 KB（已脱敏）',
  },
  intranet: {
    raw: '定位内网核心主库慢查询：\n内网节点：<span class="vf-hl-secret">10.24.8.19:5432</span>\n堡垒主机：<span class="vf-hl-secret">10.24.0.1</span>',
    masked: '定位内网核心主库慢查询：\n内网节点：<span class="vf-hl-mask">[VOLATILE_RAM_IP_01]:5432</span>\n堡垒主机：<span class="vf-hl-mask">[VOLATILE_RAM_GW_01]</span>',
    restored: 'SSE 毫秒级原位还原：\npsql -h <span class="vf-hl-ok">10.24.8.19</span> -p 5432 --read-only（经由 <span class="vf-hl-ok">10.24.0.1</span> 审计通道）。',
    bytes: '1.16 KB（已脱敏）',
  },
  codename: {
    raw: '整理研发路线图评审：\n机密项目：<span class="vf-hl-secret">Project-Helios-V4</span>\n内部代号：<span class="vf-hl-secret">Simplex-Core-R9</span>',
    masked: '整理研发路线图评审：\n机密项目：<span class="vf-hl-mask">[VOLATILE_RAM_PROJ_A]</span>\n内部代号：<span class="vf-hl-mask">[VOLATILE_RAM_CODE_B]</span>',
    restored: '已沉淀至本机 Memory Wiki：\n• <span class="vf-hl-ok">Project-Helios-V4</span> 交付里程碑\n• <span class="vf-hl-ok">Simplex-Core-R9</span> 零云端泄露风险评估',
    bytes: '1.28 KB（已脱敏）',
  },
};

function initAirlock() {
  let scene: SceneKey = 'apikey';
  let locked = false;

  const rawEl = document.getElementById('vf-al-raw');
  const redEl = document.getElementById('vf-al-redacted');
  const resEl = document.getElementById('vf-al-restored');
  const midCard = document.getElementById('vf-al-mid-card');
  const midLabel = document.getElementById('vf-al-mid-label');
  const midChip = document.getElementById('vf-al-mid-chip');
  const airgapBtn = document.getElementById('vf-airgap-btn');
  const meterPill = document.getElementById('vf-airgap-meter');
  const bytesEl = document.getElementById('vf-airgap-bytes');
  const replayBtn = document.getElementById('vf-sse-replay');

  const render = (replay = false) => {
    const s = SCENES[scene];
    if (rawEl) rawEl.innerHTML = s.raw;

    if (locked) {
      if (redEl) {
        redEl.innerHTML =
          '<span class="vf-hl-secret">AIR-GAP 0 B 四进程硬锁已激活</span>\n全部公网出站 Socket 强制切断，当前请求改由 127.0.0.1 PolyStrata 本地模型直接闭环处理。';
      }
      if (resEl) resEl.innerHTML = '本机离线推理完成（0 B 公网出站）：\n' + s.restored;
      if (midLabel) midLabel.textContent = 'STAGE 02 · 公网通道（已熔断）';
      if (midChip) {
        midChip.textContent = '0 B 硬阻断';
        midChip.className = 'chip-red';
      }
      if (bytesEl) bytesEl.textContent = '0 B（四进程纯本地）';
    } else {
      if (redEl) redEl.innerHTML = s.masked;
      if (resEl) {
        if (replay && !prefersReducedMotion) {
          resEl.textContent = 'SSE 流式接收中 · 正在通过易失 RAM 映射表毫秒级还原...';
          window.setTimeout(() => {
            if (!locked && resEl) resEl.innerHTML = s.restored;
          }, 320);
        } else {
          resEl.innerHTML = s.restored;
        }
      }
      if (midLabel) midLabel.textContent = 'STAGE 02 · 易失 RAM 脱敏出站';
      if (midChip) {
        midChip.textContent = '零原词出站';
        midChip.className = 'chip-white';
      }
      if (bytesEl) bytesEl.textContent = s.bytes;
    }

    midCard?.classList.toggle('is-blocked', locked);
    meterPill?.classList.toggle('is-locked', locked);
    if (airgapBtn) {
      airgapBtn.textContent = locked ? '解除 Air-Gap 0 B 硬锁' : '启动 Air-Gap 0 B 纯本地硬锁';
      airgapBtn.setAttribute('aria-pressed', String(locked));
    }

    document.querySelectorAll<HTMLElement>('#vf-audit-list .na-row').forEach((row) => {
      const isOut = row.dataset.outbound === 'true';
      row.classList.toggle('is-severed', locked && isOut);
      const st = row.querySelector<HTMLElement>('.na-status');
      if (st) st.textContent = locked ? st.dataset.lock || '' : st.dataset.open || '';
    });
  };

  document.querySelectorAll<HTMLButtonElement>('[data-vf-scene]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.vfScene as SceneKey;
      if (!k || !SCENES[k]) return;
      scene = k;
      document.querySelectorAll<HTMLButtonElement>('[data-vf-scene]').forEach((b) => {
        const match = b === btn;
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
   4. MEMORY RELIEF + BENCHMARKS (#memory, #benchmarks)
   ============================================================================ */
function initMemoryAndBenchmarks() {
  // 24 GB Memory Attribution Toggle
  const memBtn = document.getElementById('vf-mem-btn');
  let relieved = false;
  memBtn?.addEventListener('click', () => {
    relieved = !relieved;
    document.querySelectorAll<HTMLElement>('#vf-mem-grid .vf-meter-fill').forEach((el) => {
      const val = relieved ? el.dataset.r : el.dataset.b;
      if (val) el.style.width = `${val}%`;
    });
    document.querySelectorAll<HTMLElement>('#vf-mem-grid strong').forEach((el) => {
      const val = relieved ? el.dataset.r : el.dataset.b;
      if (val) el.textContent = val;
    });
    if (memBtn) memBtn.textContent = relieved ? '恢复满载快照' : '执行安全减压';
  });

  const HW = [
    { p: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', toks: 41, simplex: 31.5, tier: '≈ Gemini 2.5 Pro' },
    { p: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', toks: 29.9, simplex: 53.4, tier: '≈ Claude Sonnet 4.6' },
    { p: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', toks: 30, simplex: 54.2, tier: '≈ Claude Sonnet 4.6' },
    { p: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', toks: 50, simplex: 53.9, tier: '≈ Claude Sonnet 4.6' },
    { p: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', toks: 68, simplex: 53.9, tier: '≈ Claude Sonnet 4.6' },
    { p: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', toks: 128.5, simplex: 58.8, tier: '≈ Claude Opus 4.6' },
  ];

  const tbody = document.getElementById('vf-hw-tbody');
  const renderTable = (filter: string) => {
    if (!tbody) return;
    const rows = filter === 'all' ? HW : HW.filter((h) => h.p === filter);
    tbody.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, Math.round((r.toks / 135) * 100));
        return `
          <tr>
            <td class="td-strong">${r.name}</td>
            <td class="td-model">${r.model}</td>
            <td>
              <div class="speed-cell">
                <span class="speed-num">${r.toks} tok/s</span>
                <div class="speed-bar-track"><div class="speed-bar-fill" data-w="${pct}"></div></div>
              </div>
            </td>
            <td class="td-strong">${r.simplex}</td>
            <td><span class="badge-chip">${r.tier}</span></td>
          </tr>
        `;
      })
      .join('');

    tbody.querySelectorAll<HTMLElement>('.speed-bar-fill').forEach((bar, i) => {
      const w = bar.dataset.w || '0';
      if (prefersReducedMotion) {
        bar.style.width = `${w}%`;
      } else {
        gsap.fromTo(bar, { width: '0%' }, { width: `${w}%`, duration: 0.6, delay: i * 0.05, ease: 'power2.out' });
      }
    });
  };

  document.querySelectorAll<HTMLButtonElement>('[data-vf-hw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.vfHw || 'all';
      document.querySelectorAll<HTMLButtonElement>('[data-vf-hw]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderTable(f);
    });
  });

  renderTable('all');

  const locomo = [
    { name: 'LingerX Memory Wiki', v: 95.0, top: true },
    { name: 'Zep', v: 94.7, top: false },
    { name: 'Mem0', v: 92.5, top: false },
    { name: 'Hindsight', v: 92.0, top: false },
    { name: 'GPT-4o-mini', v: 72.9, top: false },
    { name: 'OpenAI Memory', v: 52.9, top: false },
  ];

  const locomoEl = document.getElementById('vf-locomo-bars');
  if (locomoEl) {
    locomoEl.innerHTML = locomo
      .map(
        (d) => `
      <div>
        <div class="vf-bar-item-top">
          <span>${d.name}</span>
          <span class="${d.top ? 'text-scarlet' : ''}">${d.v.toFixed(1)}%</span>
        </div>
        <div class="vf-bar-track"><div class="vf-bar-fill ${d.top ? 'is-top' : ''}" style="width:${d.v}%"></div></div>
      </div>
    `
      )
      .join('');
  }

  const lingerBench = [
    { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', v: 55.6, label: '55.6% (20/36)', top: true },
    { name: 'GPT-5.6-Sol', v: 41.7, label: '41.7%', top: false },
    { name: 'GPT-5.6-Luna', v: 22.2, label: '22.2%', top: false },
  ];

  const lingerEl = document.getElementById('vf-linger-bars');
  if (lingerEl) {
    lingerEl.innerHTML = lingerBench
      .map(
        (d) => `
      <div>
        <div class="vf-bar-item-top">
          <span>${d.name}</span>
          <span class="${d.top ? 'text-scarlet' : ''}">${d.label}</span>
        </div>
        <div class="vf-bar-track"><div class="vf-bar-fill ${d.top ? 'is-top' : ''}" style="width:${d.v}%"></div></div>
      </div>
    `
      )
      .join('');
  }
}

/* ============================================================================
   5. INSTALL + ED25519 DRY-RUN + SHA-256 APPROVAL (#install)
   ============================================================================ */
type PlatKey = 'macos' | 'windows' | 'linux' | 'mobile';

const PLATS: Record<PlatKey, { meta: string; cmd: string }> = {
  macos: {
    meta: 'macOS Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    meta: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash · 无需 WSL · 免 UAC',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    meta: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    meta: 'Android (.apk) + iOS TestFlight · 局域网端到端加密直连本机 Live Center',
    cmd: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
};

function initInstall() {
  let activePlat: PlatKey = 'macos';
  const metaEl = document.getElementById('vf-plat-meta');
  const cmdEl = document.getElementById('vf-cmd-code');
  const copyBtn = document.getElementById('vf-copy-btn');

  document.querySelectorAll<HTMLButtonElement>('[data-vf-plat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.vfPlat as PlatKey;
      if (!k || !PLATS[k]) return;
      activePlat = k;
      document.querySelectorAll<HTMLButtonElement>('[data-vf-plat]').forEach((b) => {
        const match = b === btn;
        b.classList.toggle('is-active', match);
        b.setAttribute('aria-selected', String(match));
      });
      if (metaEl) metaEl.textContent = PLATS[k].meta;
      if (cmdEl) cmdEl.textContent = PLATS[k].cmd;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PLATS[activePlat].cmd);
    } catch {
      // ignore in non-secure context
    }
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1500);
  });

  // Dry-Run playback
  const dryBtn = document.getElementById('vf-dryrun-btn');
  const dryLog = document.getElementById('vf-dryrun-log');
  let timers: number[] = [];

  dryBtn?.addEventListener('click', () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    if (!dryLog) return;
    dryLog.innerHTML = '';

    const steps = [
      { cls: '', txt: '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh' },
      { cls: '', txt: '[preflight] 零副作用预检启动 · 免 sudo / 免 UAC · 保留 ~/.lingerx' },
      { cls: '', txt: '[edge] Cloudflare Worker 边缘校验 v0.13.0 清单与签名...' },
      { cls: '', txt: '[ed25519] 固定公钥指纹：a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: 'log-accent', txt: '[PASS] Ed25519 Fail-Closed 签名与 SHA-256 校验全部通过，未写入磁盘。' },
    ];

    steps.forEach((st, idx) => {
      const id = window.setTimeout(
        () => {
          const d = document.createElement('div');
          if (st.cls) d.className = st.cls;
          d.textContent = st.txt;
          dryLog.appendChild(d);
        },
        prefersReducedMotion ? 0 : idx * 230
      );
      timers.push(id);
    });
  });

  // SHA-256 Payload Hash-Lock Approval Card
  const card = document.getElementById('vf-sha-card');
  const badge = document.getElementById('vf-sha-badge');
  const payloadEl = document.getElementById('vf-sha-payload');
  const actualEl = document.getElementById('vf-sha-actual');
  const feedbackEl = document.getElementById('vf-sha-feedback');
  const approveBtn = document.getElementById('vf-sha-approve');
  const tamperBtn = document.getElementById('vf-sha-tamper');
  const resetBtn = document.getElementById('vf-sha-reset');

  const CLEAN_JSON = `{
  "action": "release.publish.webhook",
  "version": "LingerX v0.13.0",
  "airlock_redacted": true,
  "outbound_secrets": 0
}`;
  const TAMPER_JSON = `{
  "action": "release.publish.webhook",
  "version": "LingerX v0.13.0",
  "airlock_redacted": true,
  "outbound_secrets": 1
}`;
  const CLEAN_HASH = '9c2e41b7f8d03a6e51c48290ab7d3f12e8056c4a9b1d7e23f408c9a12d5e6b34';
  const TAMPER_HASH = 'e600007a4c91b25f8d0e3a716c2b48f9a103d5e72c8b4f6091e2a3d7c5b80912';

  let tampered = false;

  const setMode = (mode: 'idle' | 'approved' | 'tripped') => {
    card?.classList.remove('is-approved', 'is-tripped');
    if (mode === 'approved') card?.classList.add('is-approved');
    if (mode === 'tripped') card?.classList.add('is-tripped');

    if (payloadEl) payloadEl.textContent = tampered ? TAMPER_JSON : CLEAN_JSON;
    if (actualEl) actualEl.textContent = tampered ? TAMPER_HASH : CLEAN_HASH;

    if (badge) {
      badge.textContent =
        mode === 'approved'
          ? '已核验放行 · SHA-256 MATCH'
          : mode === 'tripped'
            ? '熔断拦截 · 1-BYTE TAMPER'
            : '待审批 · HASH LOCKED';
    }
    if (feedbackEl) {
      feedbackEl.textContent =
        mode === 'approved'
          ? '✓ 实测载荷 SHA-256 与人工锁定摘要完全一致，外发指令已安全放行。'
          : mode === 'tripped'
            ? '⛔ 检测到 outbound_secrets 发生 1 字节篡改（0 → 1），SHA-256 哈希锁瞬间熔断并终止外发！'
            : '当前摘要一致：点击「批准放行」或点击「模拟 1 字节篡改」验证即时熔断。';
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
   6. MOBILE MENU & GSAP CHOREOGRAPHY
   ============================================================================ */
function initChromeAndMotion() {
  const burger = document.getElementById('vf-mobile-toggle');
  const overlay = document.getElementById('vf-mobile-overlay');
  burger?.addEventListener('click', () => {
    if (!overlay) return;
    const isHidden = overlay.hasAttribute('hidden');
    if (isHidden) {
      overlay.removeAttribute('hidden');
      burger.setAttribute('aria-expanded', 'true');
    } else {
      overlay.setAttribute('hidden', '');
      burger.setAttribute('aria-expanded', 'false');
    }
  });
  overlay?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      overlay.setAttribute('hidden', '');
      burger?.setAttribute('aria-expanded', 'false');
    });
  });

  if (prefersReducedMotion) return;

  gsap.utils.toArray<HTMLElement>('.card-content, .vf-bench-card, .tier-card').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 16 },
      {
        y: 0,
        duration: 0.5,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroSignalCanvas();
  initPolystrata();
  initAirlock();
  initMemoryAndBenchmarks();
  initInstall();
  initChromeAndMotion();
});

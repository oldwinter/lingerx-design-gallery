import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. Hero Ink-Style Lab Notebook Workbench Canvas (60fps)
   ========================================================================== */
function initHeroWorkbench(): void {
  const canvas = document.getElementById('rep-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(260, rect.width);
    h = Math.max(190, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let phase = 0;
  const draw = () => {
    phase += 0.022;
    ctx.clearRect(0, 0, w, h);

    // Warm cream lab graph paper background
    ctx.fillStyle = '#f9f7f3';
    ctx.fillRect(0, 0, w, h);

    // Subtle notebook dot matrix
    ctx.fillStyle = 'rgba(32, 32, 32, 0.14)';
    for (let x = 16; x < w; x += 22) {
      for (let y = 16; y < h; y += 22) {
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    }

    // Workbench schematic nodes (Ink black #202020 + hot orange #ea2804 flow)
    const nodes = [
      { x: w * 0.14, y: h * 0.5, label: 'AGENTS', sub: '4x Local' },
      { x: w * 0.44, y: h * 0.28, label: 'VRAM', sub: 'Hot MoE' },
      { x: w * 0.44, y: h * 0.72, label: 'RAM/NVMe', sub: 'Warm+Cold' },
      { x: w * 0.78, y: h * 0.5, label: 'AIRLOCK', sub: '0 B Leak' },
    ];

    const edges = [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
    ];

    ctx.strokeStyle = '#202020';
    ctx.lineWidth = 1.6;
    edges.forEach(([a, b], idx) => {
      const na = nodes[a];
      const nb = nodes[b];
      ctx.beginPath();
      ctx.moveTo(na.x, na.y);
      ctx.quadraticCurveTo((na.x + nb.x) / 2, (na.y + nb.y) / 2 + (idx % 2 === 0 ? -14 : 14), nb.x, nb.y);
      ctx.stroke();

      // Animated orange token bead along wire
      const t = (phase * 0.45 + idx * 0.25) % 1;
      const cx = (na.x + nb.x) / 2;
      const cy = (na.y + nb.y) / 2 + (idx % 2 === 0 ? -14 : 14);
      const px = (1 - t) * (1 - t) * na.x + 2 * (1 - t) * t * cx + t * t * nb.x;
      const py = (1 - t) * (1 - t) * na.y + 2 * (1 - t) * t * cy + t * t * nb.y;

      ctx.beginPath();
      ctx.arc(px, py, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = idx === 3 ? '#2b9a66' : '#ea2804';
      ctx.fill();
    });

    // Draw inked schematic boxes
    ctx.font = '600 10px "JetBrains Mono", monospace';
    nodes.forEach((n, idx) => {
      const bw = 78;
      const bh = 38;
      ctx.fillStyle = idx === 3 ? '#202020' : '#ffffff';
      ctx.strokeStyle = '#202020';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(n.x - bw / 2, n.y - bh / 2, bw, bh, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = idx === 3 ? '#fcfcfc' : '#202020';
      ctx.textAlign = 'center';
      ctx.fillText(n.label, n.x, n.y - 2);
      ctx.font = '400 9px "JetBrains Mono", monospace';
      ctx.fillStyle = idx === 3 ? '#86efac' : '#646464';
      ctx.fillText(n.sub, n.x, n.y + 11);
      ctx.font = '600 10px "JetBrains Mono", monospace';
    });
    ctx.textAlign = 'start';

    if (!reducedMotion) {
      requestAnimationFrame(draw);
    }
  };
  draw();
}

/* ==========================================================================
   2. PolyStrata Model Cards + Dark Code-Well Lab (#polystrata)
   ========================================================================== */
interface RepTier {
  id: string;
  title: string;
  tps: number;
  tpsText: string;
  dflashTps?: number;
  dflashText?: string;
  hot: number;
  warm: number;
  cold: number;
  ctx: string;
  model: string;
  cli: string;
  floor: number;
}

const REP_TIERS: Record<string, RepTier> = {
  '8gb': {
    id: '8gb',
    title: '消费级 8 GB 显存 · Qwen4-35B-A3B @ 128K',
    tps: 88,
    tpsText: '82–94',
    hot: 44,
    warm: 40,
    cold: 16,
    ctx: '128K BasinKV',
    model: 'Qwen4-35B-A3B',
    cli: '$ lingerx run qwen4-35b-a3b \\\n  --vram 8gb --basinkv 128k \\\n  --cloud-cost 0.00',
    floor: 0.22,
  },
  '12gb': {
    id: '12gb',
    title: 'RTX 3060 12 GB + 64 GB RAM · Qwen3.8-Flash-Next (125B)',
    tps: 45.5,
    tpsText: '45.5',
    hot: 38,
    warm: 46,
    cold: 16,
    ctx: '128K BasinKV',
    model: 'Qwen3.8-Flash-Next (125B)',
    cli: '$ lingerx run qwen3.8-flash-next \\\n  --vram 12gb --ram 64gb \\\n  --nvme-cold-prefetch zero-stall',
    floor: 0.26,
  },
  '24gb': {
    id: '24gb',
    title: 'RTX 4090 D 24 GB · Qwen4-35B-A3B @ 256K',
    tps: 168,
    tpsText: '131–191',
    dflashTps: 399,
    dflashText: '399',
    hot: 76,
    warm: 20,
    cold: 4,
    ctx: '256K BasinKV',
    model: 'Qwen4-35B-A3B + DFlash2',
    cli: '$ lingerx run qwen4-35b-a3b \\\n  --vram 24gb --basinkv 256k \\\n  --speculative dflash2  # peak 399 tok/s',
    floor: 0.18,
  },
  m5: {
    id: 'm5',
    title: 'Apple M5 Ultra 统一内存 · 256K 稳定续航',
    tps: 105,
    tpsText: '105',
    hot: 82,
    warm: 15,
    cold: 3,
    ctx: '256K Unified',
    model: 'Apple M5 Ultra Engine',
    cli: '$ lingerx run --apple-silicon m5-ultra \\\n  --unified-zero-copy --basinkv 256k',
    floor: 0.16,
  },
};

function initPolyStrata(): void {
  const cards = Array.from(document.querySelectorAll<HTMLButtonElement>('#polystrata .model-card'));
  const titleEl = document.getElementById('rep-poly-title');
  const tpsEl = document.getElementById('rep-poly-tps');
  const dflashBtn = document.getElementById('rep-dflash-btn') as HTMLButtonElement | null;
  const hotTxt = document.getElementById('rep-hot-txt');
  const warmTxt = document.getElementById('rep-warm-txt');
  const coldTxt = document.getElementById('rep-cold-txt');
  const hotBar = document.getElementById('rep-hot-bar');
  const warmBar = document.getElementById('rep-warm-bar');
  const coldBar = document.getElementById('rep-cold-bar');
  const jsonEl = document.getElementById('rep-tier-json');
  const cliEl = document.getElementById('rep-tier-cli');
  const ctabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.code-well-panel .code-tab'));
  const bodyTiers = document.getElementById('rep-ctab-tiers');
  const bodyCli = document.getElementById('rep-ctab-cli');
  const canvas = document.getElementById('rep-poly-canvas') as HTMLCanvasElement | null;

  let curTier = REP_TIERS['12gb'];
  let dflashOn = false;

  const renderTier = (k: string) => {
    const tier = REP_TIERS[k] || REP_TIERS['12gb'];
    curTier = tier;

    cards.forEach((c) => {
      const act = c.dataset.tier === tier.id;
      c.classList.toggle('is-active', act);
      c.setAttribute('aria-selected', String(act));
    });

    const hasDflash = Boolean(tier.dflashTps);
    if (dflashBtn) {
      dflashBtn.disabled = !hasDflash;
      if (!hasDflash) {
        dflashOn = false;
        dflashBtn.setAttribute('aria-pressed', 'false');
        dflashBtn.textContent = 'DFlash2 投机解码 (4090 D)';
      } else {
        dflashBtn.setAttribute('aria-pressed', String(dflashOn));
        dflashBtn.textContent = dflashOn ? 'DFlash2 已开启 · 399 tok/s' : '开启 DFlash2 (399 tok/s)';
      }
    }

    const useDflash = hasDflash && dflashOn;
    const targetTxt = useDflash && tier.dflashText ? tier.dflashText : tier.tpsText;
    const targetNum = useDflash && tier.dflashTps ? tier.dflashTps : tier.tps;

    if (titleEl) {
      titleEl.textContent = useDflash ? 'RTX 4090 D 24 GB · DFlash2 峰值 399 tok/s @ 256K' : tier.title;
    }

    if (tpsEl) {
      if (reducedMotion || targetTxt.includes('–')) {
        tpsEl.textContent = targetTxt;
      } else {
        const anim = { v: parseFloat(tpsEl.textContent || '0') || targetNum * 0.6 };
        gsap.to(anim, {
          v: targetNum,
          duration: 0.5,
          ease: 'power2.out',
          onUpdate: () => {
            tpsEl.textContent = Number.isInteger(targetNum) ? String(Math.round(anim.v)) : anim.v.toFixed(1);
          },
          onComplete: () => {
            tpsEl.textContent = targetTxt;
          },
        });
      }
    }

    if (hotTxt) hotTxt.textContent = `${tier.hot}%`;
    if (warmTxt) warmTxt.textContent = `${tier.warm}%`;
    if (coldTxt) coldTxt.textContent = `${tier.cold}%`;
    if (hotBar) hotBar.style.width = `${tier.hot}%`;
    if (warmBar) warmBar.style.width = `${tier.warm}%`;
    if (coldBar) coldBar.style.width = `${tier.cold}%`;

    if (jsonEl) {
      jsonEl.textContent = JSON.stringify(
        {
          model: tier.model,
          context: tier.ctx,
          throughput: `${targetTxt} tok/s`,
          cloud_token_bill: '¥0.00',
          offload: `VRAM ${tier.hot}% / RAM ${tier.warm}% / NVMe ${tier.cold}%`,
        },
        null,
        2
      );
    }
    if (cliEl) cliEl.textContent = tier.cli;
  };

  cards.forEach((c) => {
    c.addEventListener('click', () => {
      if (c.dataset.tier) renderTier(c.dataset.tier);
    });
  });

  dflashBtn?.addEventListener('click', () => {
    if (dflashBtn.disabled) return;
    dflashOn = !dflashOn;
    renderTier(curTier.id);
  });

  ctabs.forEach((tb) => {
    tb.addEventListener('click', () => {
      const target = tb.dataset.ctab;
      ctabs.forEach((x) => {
        const act = x === tb;
        x.classList.toggle('is-active', act);
        x.setAttribute('aria-selected', String(act));
      });
      bodyTiers?.classList.toggle('is-hidden', target !== 'tiers');
      bodyCli?.classList.toggle('is-hidden', target !== 'cli');
    });
  });

  renderTier('12gb');

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(260, rect.width);
    h = Math.max(240, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let phase = 0;
  const draw = () => {
    phase += dflashOn && curTier.id === '24gb' ? 0.06 : 0.026;
    ctx.clearRect(0, 0, w, h);

    // Subtle dark notebook grid
    ctx.strokeStyle = 'rgba(252,252,252,0.06)';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // 3 Expert Lanes
    const lanes = [
      { label: 'HOT VRAM', y: 44, col: '#ea2804', pct: curTier.hot },
      { label: 'WARM RAM', y: 94, col: '#f9f7f3', pct: curTier.warm },
      { label: 'COLD NVMe', y: 144, col: '#2b9a66', pct: curTier.cold },
    ];

    const sx = 96;
    const ex = w - 20;
    ctx.font = '11px "JetBrains Mono", monospace';

    lanes.forEach((l, li) => {
      ctx.fillStyle = 'rgba(252,252,252,0.72)';
      ctx.fillText(l.label, 10, l.y + 4);

      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx, l.y);
      ctx.lineTo(ex, l.y);
      ctx.stroke();

      // Active spark packets
      const count = Math.max(2, Math.round(l.pct / 16));
      for (let i = 0; i < count; i++) {
        const t = ((phase * (0.28 + li * 0.05) + i / count) % 1);
        const px = sx + (ex - sx) * t;
        ctx.fillStyle = l.col;
        ctx.beginPath();
        ctx.roundRect(px - 8, l.y - 6, 16, 12, 4);
        ctx.fill();
      }
    });

    // BasinKV Sparse Curve vs Dense Wall
    const top = 186;
    const bot = h - 18;
    const ch = bot - top;
    ctx.fillStyle = 'rgba(252,252,252,0.6)';
    ctx.fillText('BASINKV SPARSE KV FOOTPRINT (128K-256K)', 10, top - 4);

    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(255,106,61,0.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(10, bot);
    ctx.lineTo(ex, top + 6);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = '#2b9a66';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 10; x <= ex; x += 6) {
      const r = (x - 10) / Math.max(1, ex - 10);
      const v = Math.exp(-r * 6) * 0.52 + curTier.floor + Math.exp(-(1 - r) * 7) * 0.34 + Math.sin(r * 10 + phase) * 0.025;
      const y = bot - Math.min(0.95, v) * ch;
      if (x === 10) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    if (!reducedMotion) {
      requestAnimationFrame(draw);
    }
  };
  draw();
}

/* ==========================================================================
   3. Privacy Airlock Sandbox + Air-Gap 0 B (#airlock)
   ========================================================================== */
const REP_SCENARIOS: Record<string, { inH: string; wireH: string; outH: string; egress: string }> = {
  apikey: {
    inH: '帮我修复部署流水线中密钥 <span class="hl-sec">sk_live_98c4f2a1e7b09d31</span> 的过期重试逻辑。',
    wireH: '帮我修复部署流水线中密钥 <span class="hl-msk">[REP_SECRET_KEY_01]</span> 的过期重试逻辑。',
    outH: '已为 <span class="hl-rst">sk_live_98c4f2a1e7b09d31</span> 补齐幂等退避策略，原密钥仅存于易失 RAM，零落盘零外泄。',
    egress: '出站流量：1.4 KB（已脱敏）',
  },
  ip: {
    inH: '分析内网测试集群 <span class="hl-sec">10.24.8.19:5432</span> 的连接池耗尽日志并给出调优建议。',
    wireH: '分析内网测试集群 <span class="hl-msk">[REP_PRIV_IP_01]:5432</span> 的连接池耗尽日志并给出调优建议。',
    outH: '建议对 <span class="hl-rst">10.24.8.19:5432</span> 启用 PgBouncer 事务池化，内网拓扑全程对外不可见。',
    egress: '出站流量：1.1 KB（已脱敏）',
  },
  codename: {
    inH: '起草未公开代号 <span class="hl-sec">Project-Helios-Q4</span> 的技术架构评审摘要。',
    wireH: '起草未公开代号 <span class="hl-msk">[REP_CODENAME_A]</span> 的技术架构评审摘要。',
    outH: '已将 <span class="hl-rst">Project-Helios-Q4</span> 评审摘要写入本机 Memory Wiki Markdown，云端无留痕。',
    egress: '出站流量：1.5 KB（已脱敏）',
  },
};

function initAirlock(): void {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('#airlock .sub-nav-pill'));
  const agBtn = document.getElementById('rep-airgap-btn');
  const agPanel = document.getElementById('rep-airgap-panel');
  const egressPill = document.getElementById('rep-egress-pill');
  const modeBadge = document.getElementById('rep-mode-badge');
  const wireStage = document.getElementById('rep-wire-stage');
  const wirePill = document.getElementById('rep-wire-pill');
  const restorePill = document.getElementById('rep-restore-pill');
  const inEl = document.getElementById('rep-al-in');
  const wireEl = document.getElementById('rep-al-wire');
  const outEl = document.getElementById('rep-al-out');
  const procGrid = document.getElementById('rep-proc-grid');

  let scKey = 'apikey';
  let airgap = false;

  const render = () => {
    const sc = REP_SCENARIOS[scKey] || REP_SCENARIOS.apikey;
    if (inEl) inEl.innerHTML = sc.inH;

    if (airgap) {
      if (wireEl) {
        wireEl.innerHTML = '<span class="hl-sec">AIR-GAP 0 B · HARD BLOCKED</span><br/>四进程公网套接字已被内核硬锁截断，任务自动切回本机 PolyStrata 引擎离线执行。';
      }
      if (outEl) {
        outEl.innerHTML = `${sc.outH}<br/><br/><span class="hl-rst">✓ 纯本地离线完成 · 0 B 公网出站</span>`;
      }
      if (wirePill) {
        wirePill.textContent = '公网阻断 · 0 B';
        wirePill.className = 'st-pill st-blocked';
      }
      if (restorePill) restorePill.textContent = '本地闭环完成';
      if (egressPill) egressPill.textContent = '出站流量：0 B（四进程硬锁）';
      if (modeBadge) {
        modeBadge.textContent = 'AIR-GAP 0 B';
        modeBadge.style.background = '#ea2804';
      }
      if (agBtn) agBtn.textContent = '解除 Air-Gap 0 B 纯本地硬锁';
    } else {
      if (wireEl) wireEl.innerHTML = sc.wireH;
      if (outEl) outEl.innerHTML = sc.outH;
      if (wirePill) {
        wirePill.textContent = '占位符外发';
        wirePill.className = 'st-pill st-neutral';
      }
      if (restorePill) restorePill.textContent = '0.4ms 原位还原';
      if (egressPill) egressPill.textContent = sc.egress;
      if (modeBadge) {
        modeBadge.textContent = 'RAM 脱敏';
        modeBadge.style.background = '#2b9a66';
      }
      if (agBtn) agBtn.textContent = '开启 Air-Gap 0 B 四进程纯本地硬锁';
    }

    agBtn?.setAttribute('aria-pressed', String(airgap));
    agPanel?.classList.toggle('is-airgap', airgap);
    wireStage?.classList.toggle('is-airgap', airgap);
    procGrid?.classList.toggle('is-airgap', airgap);
    procGrid?.querySelectorAll<HTMLElement>('strong').forEach((el) => {
      el.textContent = airgap ? el.dataset.airgap || '0 B · LOCKED' : el.dataset.normal || '0 B';
    });
  };

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      scKey = b.dataset.scenario || 'apikey';
      btns.forEach((x) => {
        const act = x === b;
        x.classList.toggle('is-active', act);
        x.setAttribute('aria-selected', String(act));
      });
      render();
    });
  });

  agBtn?.addEventListener('click', () => {
    airgap = !airgap;
    render();
  });

  render();
}

/* ==========================================================================
   4. Benchmarks (6 Hardware Tiers + LoCoMo 95.0% + Linger Benchmark 55.6%)
   ========================================================================== */
const HW_DATA = [
  { vendor: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, score: '31.5', equiv: '≈ Gemini 2.5 Pro', top: false },
  { vendor: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: '53.4', equiv: '≈ Claude Sonnet 4.6', top: false },
  { vendor: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, score: '54.2', equiv: '≈ Claude Sonnet 4.6', top: false },
  { vendor: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, score: '53.9', equiv: '≈ Claude Sonnet 4.6', top: false },
  { vendor: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, score: '53.9', equiv: '≈ Claude Sonnet 4.6', top: false },
  { vendor: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: '58.8', equiv: '≈ Claude Opus 4.6', top: true },
];

const LOCOMO_LIST = [
  { n: 'LingerX Memory Wiki', v: 95.0, lead: true },
  { n: 'Zep', v: 94.7, lead: false },
  { n: 'Mem0', v: 92.5, lead: false },
  { n: 'Hindsight', v: 92.0, lead: false },
  { n: 'GPT-4o-mini', v: 72.9, lead: false },
  { n: 'OpenAI Memory', v: 52.9, lead: false },
];

const LINGER_LIST = [
  { n: 'Inkling 2 Mini (RTX 5060 8 GB)', v: 55.6, lbl: '55.6% (20/36)', lead: true },
  { n: 'GPT-5.6-Sol', v: 41.7, lbl: '41.7%', lead: false },
  { n: 'GPT-5.6-Luna', v: 22.2, lbl: '22.2%', lead: false },
];

function initBenchmarks(): void {
  const filters = Array.from(document.querySelectorAll<HTMLButtonElement>('#benchmarks .sub-nav-pill'));
  const hwBody = document.getElementById('rep-hw-body');
  const locomoEl = document.getElementById('rep-locomo-bars');
  const lingerEl = document.getElementById('rep-linger-bars');

  const renderHw = (f: string) => {
    if (!hwBody) return;
    const rows = f === 'all' ? HW_DATA : HW_DATA.filter((r) => r.vendor === f);
    hwBody.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, Math.round((r.tps / 135) * 100));
        return `
          <div class="rep-hw-row ${r.top ? 'is-top' : ''}">
            <span class="r-tier">${r.tier}</span>
            <span class="r-model">${r.model}</span>
            <div class="r-tps-wrap">
              <div class="r-tps-track"><div class="r-tps-fill" style="width:${pct}%"></div></div>
              <span class="r-tps-num">${r.tps} tok/s</span>
            </div>
            <span class="r-score">${r.score}</span>
            <span class="r-equiv">${r.equiv}</span>
          </div>
        `;
      })
      .join('');
  };

  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter || 'all';
      filters.forEach((b) => {
        const act = b === btn;
        b.classList.toggle('is-active', act);
        b.setAttribute('aria-selected', String(act));
      });
      renderHw(f);
    });
  });

  renderHw('all');

  if (locomoEl) {
    locomoEl.innerHTML = LOCOMO_LIST.map(
      (x) => `
        <div class="rb-item ${x.lead ? 'is-lead' : ''}">
          <div class="rb-head"><span>${x.n}</span><strong>${x.v.toFixed(1)}%</strong></div>
          <div class="rb-track"><div class="rb-fill" style="width:${x.v}%"></div></div>
        </div>
      `
    ).join('');
  }

  if (lingerEl) {
    lingerEl.innerHTML = LINGER_LIST.map(
      (x) => `
        <div class="rb-item ${x.lead ? 'is-lead' : ''}">
          <div class="rb-head"><span>${x.n}</span><strong>${x.lbl}</strong></div>
          <div class="rb-track"><div class="rb-fill" style="width:${Math.round((x.v / 65) * 100)}%"></div></div>
        </div>
      `
    ).join('');
  }
}

/* ==========================================================================
   5. Install Code-Well + Ed25519 Dry-Run + SHA-256 Approval Card (#install)
   ========================================================================== */
const OS_MAP: Record<string, { label: string; cmd: string }> = {
  macos: {
    label: 'MACOS APPLE SILICON (.DMG) · 免 SUDO · 保留 ~/.LINGERX',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    label: 'WINDOWS X64 (SETUP.EXE / PORTABLE.ZIP) · 内置 POWERSHELL & GIT BASH · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    label: 'LINUX X64 (.TAR.GZ / DOCKER COMPOSE) · 强制 SHA-256 校验',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    label: 'ANDROID (.APK) + IOS TESTFLIGHT · 移动协同与审批卡',
    cmd: 'https://lingerx.oldwinter.top/download#mobile',
  },
};

function initInstall(): void {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#install .code-tab'));
  const lbl = document.getElementById('rep-plat-label');
  const cmdEl = document.getElementById('rep-cmd-text');
  const copyBtn = document.getElementById('rep-copy-btn');
  const dryBtn = document.getElementById('rep-dryrun-btn');
  const dryOut = document.getElementById('rep-dryrun-out');

  let curOs = 'macos';
  const selectOs = (os: string) => {
    curOs = os;
    const item = OS_MAP[os] || OS_MAP.macos;
    tabs.forEach((t) => {
      const act = t.dataset.platform === os;
      t.classList.toggle('is-active', act);
      t.setAttribute('aria-selected', String(act));
    });
    if (lbl) lbl.textContent = item.label;
    if (cmdEl) cmdEl.textContent = item.cmd;
  };

  tabs.forEach((t) => {
    t.addEventListener('click', () => {
      if (t.dataset.platform) selectOs(t.dataset.platform);
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(OS_MAP[curOs]?.cmd || '');
    } catch {
      // ignore
    }
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1600);
  });

  let timers: number[] = [];
  dryBtn?.addEventListener('click', () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    if (!dryOut) return;
    const lines = [
      { cls: 'd-mute', txt: '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh' },
      { cls: '', txt: '→ Connecting Cloudflare Worker Ed25519 Fail-Closed edge...' },
      { cls: '', txt: '→ Pinned pubkey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: 'd-ok', txt: '✓ Ed25519 signature VALID · Release SHA-256 checksum 100% MATCH' },
      { cls: 'd-orange', txt: '✓ DRY_RUN complete: 0 bytes written · ~/.lingerx preserved · ready to install.' },
    ];
    dryOut.innerHTML = '';
    lines.forEach((l, i) => {
      const id = window.setTimeout(() => {
        const div = document.createElement('div');
        div.className = l.cls;
        div.textContent = l.txt;
        dryOut.appendChild(div);
      }, reducedMotion ? 0 : i * 280);
      timers.push(id);
    });
  });

  // SHA-256 Approval Card
  const statusEl = document.getElementById('rep-app-status');
  const rawEl = document.getElementById('rep-payload-raw');
  const liveSha = document.getElementById('rep-sha-live');
  const verdictEl = document.getElementById('rep-app-verdict');
  const approveBtn = document.getElementById('rep-approve-btn');
  const tamperBtn = document.getElementById('rep-tamper-btn');
  const resetBtn = document.getElementById('rep-reset-btn');

  const OK_RAW = '{"cmd":"release_v0.13.0","airlock":"verified","bytes":384}';
  const BAD_RAW = '{"cmd":"release_v0.13.0","airlock":"verified","bytes":385}';
  const OK_HASH = '6b1d4f92a0e7c83b51f2d94e8a7c6b5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a91';
  const BAD_HASH = 'd7a8fbb307d7809469ca9abcb0082e4f8d5651e46d3cdb762d02d0bf37c9e592';

  let tampered = false;

  const reset = () => {
    tampered = false;
    if (rawEl) rawEl.textContent = OK_RAW;
    if (liveSha) {
      liveSha.textContent = OK_HASH;
      liveSha.classList.remove('is-bad');
    }
    if (statusEl) {
      statusEl.textContent = '等待审批';
      statusEl.className = 'app-status st-wait';
    }
    if (verdictEl) {
      verdictEl.textContent = '载荷摘要 100% 匹配，等待人工批准；或点击「模拟 1-Byte 篡改」测试熔断保护。';
      verdictEl.className = 'app-verdict';
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      if (verdictEl) {
        verdictEl.textContent = '放行已被拒绝！载荷遭 1-Byte 篡改，SHA-256 不匹配，Fail-Closed 熔断锁强制拦截。';
        verdictEl.className = 'app-verdict is-bad';
      }
      return;
    }
    if (statusEl) {
      statusEl.textContent = '已批准放行 ✓';
      statusEl.className = 'app-status st-ok';
    }
    if (verdictEl) {
      verdictEl.textContent = '人工审批通过：256-bit 哈希一致，已签发一次性外发令牌。';
      verdictEl.className = 'app-verdict is-ok';
    }
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    if (rawEl) rawEl.textContent = BAD_RAW;
    if (liveSha) {
      liveSha.textContent = BAD_HASH;
      liveSha.classList.add('is-bad');
    }
    if (statusEl) {
      statusEl.textContent = '1-BYTE 篡改 · 已熔断';
      statusEl.className = 'app-status st-bad';
    }
    if (verdictEl) {
      verdictEl.textContent = '熔断警报：检测到载荷字节 384 → 385 变动，SHA-256 摘要失配，已 Fail-Closed 阻断执行！';
      verdictEl.className = 'app-verdict is-bad';
    }
  });

  resetBtn?.addEventListener('click', reset);
  selectOs('macos');
}

/* ==========================================================================
   6. GSAP ScrollTrigger Choreography
   ========================================================================== */
function initMotion(): void {
  if (reducedMotion) return;

  gsap.utils.toArray<HTMLElement>('.model-card, .code-block-stage, .collection-tile, .pricing-tier, .approval-white-card').forEach((el, i) => {
    gsap.from(el, {
      y: 20,
      duration: 0.6,
      delay: (i % 4) * 0.05,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: el,
        start: 'top 90%',
        once: true,
      },
    });
  });

  const heroTps = document.getElementById('rep-hero-tps');
  if (heroTps) {
    const vals = ['45.5 tok/s', '45.8 tok/s', '45.4 tok/s', '45.6 tok/s'];
    let idx = 0;
    window.setInterval(() => {
      idx = (idx + 1) % vals.length;
      heroTps.textContent = vals[idx];
    }, 2300);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroWorkbench();
  initPolyStrata();
  initAirlock();
  initBenchmarks();
  initInstall();
  initMotion();
});

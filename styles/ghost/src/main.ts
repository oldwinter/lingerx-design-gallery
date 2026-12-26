import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. Mobile Menu Toggle
   ========================================================================== */
const burger = document.getElementById('ghostBurger') as HTMLButtonElement | null;
const mobileMenu = document.getElementById('ghostMobileMenu') as HTMLDivElement | null;

if (burger && mobileMenu) {
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!open));
    mobileMenu.hidden = open;
  });
  mobileMenu.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      burger.setAttribute('aria-expanded', 'false');
      mobileMenu.hidden = true;
    });
  });
}

/* ==========================================================================
   2. Hero Straddling Dark Product Frame 60fps Editorial Studio Canvas
   ========================================================================== */
type GhostView = 'studio' | 'wiki' | 'guard';

function initGhostHeroCanvas(): void {
  const canvas = document.getElementById('ghostHeroCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let view: GhostView = 'studio';
  let w = 1200;
  let h = 360;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize(): void {
    const rect = canvas!.getBoundingClientRect();
    w = Math.max(300, Math.round(rect.width));
    h = Math.max(240, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas!.width = w * dpr;
    canvas!.height = h * dpr;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  document.querySelectorAll<HTMLButtonElement>('[data-ghost-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-ghost-view]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      view = (btn.dataset.ghostView as GhostView) || 'studio';
    });
  });

  function drawPanel(x: number, y: number, pw: number, ph: number, title: string, accent: string): void {
    ctx!.fillStyle = '#1c2026';
    ctx!.strokeStyle = '#2d333d';
    ctx!.lineWidth = 1;
    ctx!.beginPath();
    ctx!.roundRect(x, y, pw, ph, 10);
    ctx!.fill();
    ctx!.stroke();

    ctx!.fillStyle = accent;
    ctx!.font = '700 11px "Inter", sans-serif';
    ctx!.fillText(title, x + 16, y + 24);
  }

  function frame(now: number): void {
    const t = prefersReducedMotion ? 1.5 : now * 0.001;
    ctx!.clearRect(0, 0, w, h);

    ctx!.fillStyle = '#15171a';
    ctx!.fillRect(0, 0, w, h);

    const isMobile = w < 640;
    const pad = isMobile ? 14 : 24;

    if (isMobile) {
      // Clean stacked mobile dashboard inside dark product frame
      const pw = w - pad * 2;
      drawPanel(pad, 14, pw, 122, 'POLYSTRATA LIVE ENGINE · 125B LOCAL', '#d1ff19');
      ctx!.fillStyle = '#ffffff';
      ctx!.font = '700 28px "Inter", sans-serif';
      ctx!.fillText(view === 'guard' ? '0 B EGRESS' : view === 'wiki' ? '95.0% LoCoMo' : '45.5 tok/s', pad + 16, 74);
      ctx!.fillStyle = '#94a3b8';
      ctx!.font = '400 12px Menlo, monospace';
      ctx!.fillText(
        view === 'guard'
          ? 'Air-Gap 4-Process Hard Lock Ready'
          : view === 'wiki'
          ? '~/.lingerx/wiki · 100% Plain Markdown'
          : 'RTX 3060 12 GB + 64 GB RAM · ¥0.00',
        pad + 16,
        104,
        pw - 32
      );

      drawPanel(pad, 150, pw, 122, 'LIVE TELEMETRY WAVEFORM', '#bef264');
      ctx!.beginPath();
      for (let i = 0; i <= 32; i++) {
        const rx = pad + 16 + (i / 32) * (pw - 32);
        const ry = 228 - Math.sin(t * 2.4 + i * 0.45) * 18 - Math.cos(i * 0.2) * 10;
        if (i === 0) ctx!.moveTo(rx, ry);
        else ctx!.lineTo(rx, ry);
      }
      ctx!.strokeStyle = '#d1ff19';
      ctx!.lineWidth = 2.2;
      ctx!.stroke();
    } else {
      // Desktop 3-column Ghost Studio Editorial Dashboard
      const leftW = Math.min(250, w * 0.22);
      const rightW = Math.min(290, w * 0.25);
      const midX = pad + leftW + 18;
      const midW = w - pad * 2 - leftW - rightW - 36;

      // Left Sidebar: Active Local Agents
      drawPanel(pad, 20, leftW, h - 40, 'ACTIVE LOCAL AGENTS', '#94a3b8');
      const agents = [
        { name: 'Claude Code', stat: 'L1 保活中', active: true },
        { name: 'Codex Worker', stat: 'Wiki 已同步', active: true },
        { name: 'Another Me', stat: 'Dreaming 0T', active: view === 'wiki' },
        { name: 'Privacy Airlock', stat: 'RAM 脱敏中', active: view === 'guard' }
      ];
      agents.forEach((ag, idx) => {
        const ay = 48 + idx * 62;
        ctx!.fillStyle = ag.active ? 'rgba(209, 255, 25, 0.08)' : '#15171a';
        ctx!.beginPath();
        ctx!.roundRect(pad + 12, ay, leftW - 24, 50, 6);
        ctx!.fill();
        ctx!.fillStyle = '#ffffff';
        ctx!.font = '600 13px "Inter", sans-serif';
        ctx!.fillText(ag.name, pad + 24, ay + 22);
        ctx!.fillStyle = ag.active ? '#d1ff19' : '#94a3b8';
        ctx!.font = '400 11px Menlo, monospace';
        ctx!.fillText(ag.stat, pad + 24, ay + 39);
      });

      // Center Main Stage: Live Token / Wiki / Airlock Waveform & Feed
      const centerTitle =
        view === 'wiki'
          ? 'MEMORY WIKI · NIGHTLY MARKDOWN KNOWLEDGE GRAPH'
          : view === 'guard'
          ? 'PRIVACY AIRLOCK · VOLATILE RAM BOUNDARY MONITOR'
          : 'POLYSTRATA + BASINKV · LIVE TOKEN STREAM';
      drawPanel(midX, 20, midW, h - 40, centerTitle, '#d1ff19');

      // Big editorial stat inside center pane
      ctx!.fillStyle = '#ffffff';
      ctx!.font = '700 44px "Inter", sans-serif';
      const heroVal = view === 'wiki' ? '95.0% LoCoMo' : view === 'guard' ? '0 B Air-Gap' : '399 tok/s';
      ctx!.fillText(heroVal, midX + 20, 86);

      ctx!.fillStyle = '#cbd5e1';
      ctx!.font = '400 13px Menlo, monospace';
      const heroSub =
        view === 'wiki'
          ? '~/.lingerx/wiki/*.md · 跨 Claude Code / Codex / Pi / Antigravity 实时可读可 grep'
          : view === 'guard'
          ? 'sk-prod-*** -> [RAM_KEY_01] · 10.24.8.19 -> [RAM_HOST_02] · SSE 1.1ms 还原'
          : 'RTX 4090 D 24 GB + DFlash2 投机峰值 · 12 GB 显卡跑 125B 达 45.5 tok/s';
      ctx!.fillText(heroSub, midX + 20, 114, midW - 40);

      // Live throughput / signal chart area
      const chartX = midX + 20;
      const chartY = 144;
      const chartW = midW - 40;
      const chartH = h - 186;

      // Grid lines
      ctx!.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx!.lineWidth = 1;
      for (let g = 0; g <= 3; g++) {
        const gy = chartY + (chartH / 3) * g;
        ctx!.beginPath();
        ctx!.moveTo(chartX, gy);
        ctx!.lineTo(chartX + chartW, gy);
        ctx!.stroke();
      }

      // Animated Lime Area Curve
      ctx!.beginPath();
      ctx!.moveTo(chartX, chartY + chartH);
      const pts = 48;
      for (let i = 0; i <= pts; i++) {
        const ratio = i / pts;
        const px = chartX + ratio * chartW;
        const amp = view === 'guard' ? 0.14 : view === 'wiki' ? 0.68 : 0.78;
        const wave =
          Math.sin(t * 2.2 + ratio * 9) * 14 +
          Math.cos(t * 1.4 - ratio * 5) * 10 +
          chartH * (1 - amp);
        const py = Math.max(chartY + 8, Math.min(chartY + chartH - 6, chartY + wave * 0.55));
        ctx!.lineTo(px, py);
      }
      ctx!.lineTo(chartX + chartW, chartY + chartH);
      ctx!.closePath();
      const grad = ctx!.createLinearGradient(0, chartY, 0, chartY + chartH);
      grad.addColorStop(0, 'rgba(209, 255, 25, 0.28)');
      grad.addColorStop(1, 'rgba(209, 255, 25, 0.02)');
      ctx!.fillStyle = grad;
      ctx!.fill();

      ctx!.beginPath();
      for (let i = 0; i <= pts; i++) {
        const ratio = i / pts;
        const px = chartX + ratio * chartW;
        const amp = view === 'guard' ? 0.14 : view === 'wiki' ? 0.68 : 0.78;
        const wave =
          Math.sin(t * 2.2 + ratio * 9) * 14 +
          Math.cos(t * 1.4 - ratio * 5) * 10 +
          chartH * (1 - amp);
        const py = Math.max(chartY + 8, Math.min(chartY + chartH - 6, chartY + wave * 0.55));
        if (i === 0) ctx!.moveTo(px, py);
        else ctx!.lineTo(px, py);
      }
      ctx!.strokeStyle = '#d1ff19';
      ctx!.lineWidth = 2.4;
      ctx!.stroke();

      // Right Column: Ed25519 Supply Chain & Benchmark Telemetry
      const rx = w - pad - rightW;
      drawPanel(rx, 20, rightW, h - 40, 'VERIFIED RUNTIME METRICS', '#bef264');
      const kvs = [
        ['ED25519 SIGN', 'VERIFIED · FAIL-CLOSED'],
        ['12 GB 125B', '45.5 tok/s · RTX 3060'],
        ['M5 ULTRA 256K', '105 tok/s · UNIFIED'],
        ['LINGER BENCH', '55.6% (20/36) LOCAL'],
        ['CLOUD COST', '¥0.00 / ZERO BILL']
      ];
      kvs.forEach(([k, v], idx) => {
        const ky = 52 + idx * 54;
        ctx!.fillStyle = '#94a3b8';
        ctx!.font = '600 10px Menlo, monospace';
        ctx!.fillText(k, rx + 16, ky + 12);
        ctx!.fillStyle = idx === 4 ? '#d1ff19' : '#ffffff';
        ctx!.font = '600 13px "Inter", sans-serif';
        ctx!.fillText(v, rx + 16, ky + 32, rightW - 32);
        if (idx < kvs.length - 1) {
          ctx!.strokeStyle = '#2d333d';
          ctx!.beginPath();
          ctx!.moveTo(rx + 16, ky + 44);
          ctx!.lineTo(rx + rightW - 16, ky + 44);
          ctx!.stroke();
        }
      });
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(frame);
    }
  }

  requestAnimationFrame(frame);
}

/* ==========================================================================
   3. PolyStrata MoE + BasinKV Router (#polystrata)
   ========================================================================== */
interface GTier {
  hw: string;
  model: string;
  tok: number;
  tokDflash?: number;
  ctx: string;
  sparsity: string;
  note: string;
  hot: number;
  warm: number;
  cold: number;
}

const G_TIERS: Record<string, GTier> = {
  '8gb': {
    hw: 'NVIDIA 8 GB VRAM + 32 GB RAM',
    model: 'Qwen4-35B-A3B · BasinKV 128K',
    tok: 88,
    ctx: '128K',
    sparsity: 'BasinKV 5.1×',
    note: '消费级 8 GB 显存下飙至 82–94 tok/s @ 128K',
    hot: 12,
    warm: 14,
    cold: 6
  },
  '12gb': {
    hw: 'RTX 3060 12 GB + 64 GB RAM + NVMe',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    tok: 45.5,
    ctx: '128K',
    sparsity: 'BasinKV 4.2×',
    note: '消费级 12 GB 显卡运行 125B Claude 级模型实测达 45.5 tok/s',
    hot: 18,
    warm: 22,
    cold: 10
  },
  '24gb': {
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    model: 'Qwen4-35B-A3B · BasinKV 256K',
    tok: 191,
    tokDflash: 399,
    ctx: '256K',
    sparsity: 'BasinKV 6.0×',
    note: '256K 上下文 131–191 tok/s，开启 DFlash2 投机解码峰值 399 tok/s',
    hot: 26,
    warm: 12,
    cold: 4
  },
  m5: {
    hw: 'Apple M5 Ultra Unified Memory',
    model: 'Qwen4-35B-A3B · Metal Unified',
    tok: 105,
    ctx: '256K',
    sparsity: 'BasinKV 4.8×',
    note: 'Apple M5 Ultra 稳定输出 105 tok/s @ 256K，零冷盘换出',
    hot: 28,
    warm: 8,
    cold: 2
  }
};

function initGhostPoly(): void {
  const canvas = document.getElementById('ghostPolyCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let active = '12gb';
  let dflash = true;
  let w = 600;
  let h = 270;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const tokEl = document.getElementById('gPolyTok')!;
  const ctxEl = document.getElementById('gPolyCtx')!;
  const hwEl = document.getElementById('gPolyHw')!;
  const modelEl = document.getElementById('gPolyModel')!;
  const noteEl = document.getElementById('gPolyNote')!;
  const spEl = document.getElementById('gPolySparsity')!;
  const dfBtn = document.getElementById('gDflashBtn') as HTMLButtonElement;

  function resize(): void {
    const rect = canvas!.getBoundingClientRect();
    w = Math.max(260, Math.round(rect.width));
    h = Math.max(220, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas!.width = w * dpr;
    canvas!.height = h * dpr;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  const animVal = { n: 45.5 };

  function update(): void {
    const t = G_TIERS[active];
    const target = t.tokDflash && dflash ? t.tokDflash : t.tok;
    hwEl.textContent = t.hw;
    modelEl.textContent = t.model;
    ctxEl.textContent = t.ctx;
    noteEl.textContent = t.note;
    spEl.textContent = t.sparsity;
    dfBtn.style.visibility = t.tokDflash ? 'visible' : 'hidden';
    dfBtn.textContent = `DFlash2 投机: ${dflash ? 'ON' : 'OFF'}`;

    if (prefersReducedMotion) {
      animVal.n = target;
      tokEl.textContent = `${target} tok/s`;
    } else {
      gsap.to(animVal, {
        n: target,
        duration: 0.5,
        ease: 'power2.out',
        onUpdate: () => {
          const v = animVal.n >= 100 ? Math.round(animVal.n) : Number(animVal.n.toFixed(1));
          tokEl.textContent = `${v} tok/s`;
        }
      });
    }
  }

  document.querySelectorAll<HTMLButtonElement>('[data-g-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll<HTMLButtonElement>('[data-g-tier]').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      active = btn.dataset.gTier || '12gb';
      update();
    });
  });

  dfBtn.addEventListener('click', () => {
    dflash = !dflash;
    dfBtn.setAttribute('aria-pressed', String(dflash));
    update();
  });

  update();

  function draw(now: number): void {
    const t = prefersReducedMotion ? 0.6 : now * 0.001;
    const tier = G_TIERS[active];
    ctx!.clearRect(0, 0, w, h);

    const lanes = [
      { label: 'HOT · VRAM', y: 48, count: Math.min(14, tier.hot), color: '#d1ff19' },
      { label: 'WARM · RAM', y: 108, count: Math.min(14, tier.warm), color: '#bef264' },
      { label: 'COLD · NVMe', y: 168, count: Math.min(10, tier.cold), color: '#94a3b8' }
    ];

    const left = 104;
    const span = Math.max(120, w - left - 20);
    const speed = tier.tokDflash && dflash ? 2.4 : 1.0;

    lanes.forEach((lane, li) => {
      ctx!.fillStyle = '#cbd5e1';
      ctx!.font = '600 11px Menlo, monospace';
      ctx!.fillText(lane.label, 14, lane.y + 4);

      ctx!.strokeStyle = '#1f2937';
      ctx!.lineWidth = 2;
      ctx!.beginPath();
      ctx!.moveTo(left, lane.y);
      ctx!.lineTo(left + span, lane.y);
      ctx!.stroke();

      const step = span / Math.max(lane.count, 1);
      for (let i = 0; i < lane.count; i++) {
        const x = left + step * (i + 0.5);
        const activePulse = Math.sin(t * (2.6 * speed - li * 0.45) + i * 0.75) > 0.3;
        ctx!.fillStyle = activePulse ? lane.color : '#334155';
        ctx!.beginPath();
        ctx!.roundRect(x - 6, lane.y - (activePulse ? 9 : 6), 12, activePulse ? 18 : 12, 3);
        ctx!.fill();
      }
    });

    // BasinKV Sparse Memory Basin Curve
    const baseY = h - 22;
    ctx!.fillStyle = '#d1ff19';
    ctx!.font = '600 11px Menlo, monospace';
    ctx!.fillText(`BASINKV ${tier.ctx}`, 14, baseY - 6);

    ctx!.beginPath();
    ctx!.moveTo(left, baseY);
    for (let s = 0; s <= 40; s++) {
      const r = s / 40;
      const x = left + r * span;
      const hVal = 6 + Math.exp(-r * 9) * 32 + Math.exp(-(1 - r) * 8) * 34 + Math.sin(t * 2.5 * speed + r * 12) * 2;
      ctx!.lineTo(x, baseY - hVal);
    }
    ctx!.lineTo(left + span, baseY);
    ctx!.closePath();
    ctx!.fillStyle = 'rgba(209, 255, 25, 0.2)';
    ctx!.fill();
    ctx!.strokeStyle = '#d1ff19';
    ctx!.lineWidth = 2;
    ctx!.stroke();

    if (!prefersReducedMotion) {
      requestAnimationFrame(draw);
    }
  }

  requestAnimationFrame(draw);
}

/* ==========================================================================
   4. Privacy Airlock Sandbox & Air-Gap 0 B (#airlock)
   ========================================================================== */
const G_SCENES: Record<string, { local: string; cloud: string; restored: string; bytes: string }> = {
  apikey: {
    local: '使用生产签名密钥\n<span class="g-sec">sk-prod-77c1f8a2e9b04d11</span>\n核验发布通道并输出审计摘要。',
    cloud: '使用生产签名密钥\n<span class="g-mask">[RAM_SECRET_01]</span>\n核验发布通道并输出审计摘要。',
    restored: '已核验：<span class="g-ok">sk-prod-77c1f8a2e9b04d11</span>\n签名合法，原密钥全程零离机零落盘。',
    bytes: '1.42 KB'
  },
  intranet: {
    local: '分析内网核心节点 <span class="g-sec">10.24.8.19</span>\n最近 24 小时的 PostgreSQL 锁等待记录。',
    cloud: '分析内网核心节点 <span class="g-mask">[RAM_INTRANET_02]</span>\n最近 24 小时的 PostgreSQL 锁等待记录。',
    restored: '已定位 <span class="g-ok">10.24.8.19</span> 的 2 条死锁事务，\n修复 SQL 已在本地毫秒级原位还原。',
    bytes: '1.15 KB'
  },
  codename: {
    local: '整理机密项目 <span class="g-sec">Project-Vanguard-9</span>\n的年度出版预算与合作方清单。',
    cloud: '整理机密项目 <span class="g-mask">[RAM_PROJECT_03]</span>\n的年度出版预算与合作方清单。',
    restored: '已完成 <span class="g-ok">Project-Vanguard-9</span> 摘要，\n敏感项目代号仅驻留本机易失内存。',
    bytes: '1.61 KB'
  }
};

function initGhostAirlock(): void {
  const localEl = document.getElementById('gAirlockLocal');
  const cloudEl = document.getElementById('gAirlockCloud');
  const restoredEl = document.getElementById('gAirlockRestored');
  const wireCol = document.getElementById('gAirlockWireCol');
  const wireHead = document.getElementById('gAirlockWireHead');
  const tagEl = document.getElementById('gAirlockTag');
  const panel = document.getElementById('gAirgapPanel');
  const readout = document.getElementById('gAirgapReadout');
  const btn = document.getElementById('gAirgapBtn') as HTMLButtonElement | null;

  if (!localEl || !cloudEl || !restoredEl || !btn) return;

  let scene = 'apikey';
  let locked = false;

  function render(): void {
    const s = G_SCENES[scene];
    localEl!.innerHTML = s.local;

    if (locked) {
      wireCol?.classList.add('is-blocked');
      if (wireHead) wireHead.textContent = '02 · 公网出站通道（Air-Gap 0 B 已切断）';
      if (tagEl) tagEl.textContent = 'AIR-GAP 0 B LOCKED';
      cloudEl!.textContent =
        '[BLOCKED · AIR-GAP 0 B]\nAll 4 processes locked to localhost.\n0 bytes transmitted to any public endpoint.';
      restoredEl!.innerHTML = s.restored + '\n<span class="g-ok">[本地 PolyStrata 离线闭环完成]</span>';
      panel?.classList.add('is-locked');
      if (readout) readout.textContent = '出站：0 B（四进程纯本地离线硬锁）';
      btn!.textContent = '已锁定 Air-Gap 0 B（点击解除）';
    } else {
      wireCol?.classList.remove('is-blocked');
      if (wireHead) wireHead.textContent = '02 · 出站占位符载荷（云端所见）';
      if (tagEl) tagEl.textContent = 'RAM VOLATILE ONLY';
      cloudEl!.innerHTML = s.cloud;
      restoredEl!.innerHTML = s.restored;
      panel?.classList.remove('is-locked');
      if (readout) readout.textContent = `出站：${s.bytes}（易失 RAM 已脱敏）`;
      btn!.textContent = '开启 Air-Gap 0 B 纯本地硬锁';
    }

    document.querySelectorAll<HTMLElement>('#gProcRow .g-proc').forEach((el) => {
      const st = el.querySelector<HTMLElement>('strong');
      const em = el.querySelector<HTMLElement>('em');
      if (locked) {
        el.classList.add('is-blocked');
        if (st?.dataset.off) st.textContent = st.dataset.off;
        if (em?.dataset.off) em.textContent = em.dataset.off;
      } else {
        el.classList.remove('is-blocked');
        if (st?.dataset.on) st.textContent = el.dataset.gp === 'proxy' ? s.bytes : st.dataset.on;
        if (em?.dataset.on) em.textContent = em.dataset.on;
      }
    });
  }

  document.querySelectorAll<HTMLButtonElement>('[data-g-scene]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll<HTMLButtonElement>('[data-g-scene]').forEach((x) => {
        x.classList.remove('is-active');
        x.setAttribute('aria-selected', 'false');
      });
      b.classList.add('is-active');
      b.setAttribute('aria-selected', 'true');
      scene = b.dataset.gScene || 'apikey';
      render();
    });
  });

  btn.addEventListener('click', () => {
    locked = !locked;
    btn.setAttribute('aria-pressed', String(locked));
    render();
  });

  render();
}

/* ==========================================================================
   5. 24 GB Memory Safe Relief (#mosaic)
   ========================================================================== */
function initGhostRelief(): void {
  const btn = document.getElementById('gReliefBtn') as HTMLButtonElement | null;
  const val = document.getElementById('gMemVal');
  const fill = document.getElementById('gMemFill') as HTMLDivElement | null;
  const msg = document.getElementById('gMemMsg');
  if (!btn || !val || !fill || !msg) return;

  let freed = false;
  btn.addEventListener('click', () => {
    freed = !freed;
    if (freed) {
      val.textContent = '14.2 / 24.0 GB';
      fill.style.width = '59.2%';
      msg.textContent = '已安全释放 5.4 GB 缓存 · 活跃 Claude Code / Codex 0 中断';
      btn.textContent = '恢复高负载演示';
    } else {
      val.textContent = '19.6 / 24.0 GB';
      fill.style.width = '81.6%';
      msg.textContent = '可安全回收 Tier 3–4 缓存：5.4 GB';
      btn.textContent = '一键安全减压';
    }
  });
}

/* ==========================================================================
   6. 6-Tier Hardware Plan Cards + Token Savings Forecast Slider (#benchmarks)
   ========================================================================== */
const G_HW = [
  { vendor: 'mac', vName: 'APPLE MAC', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tok: '41', simplex: '31.5', equiv: '≈ Gemini 2.5 Pro', badge: '' },
  { vendor: 'mac', vName: 'APPLE MAC', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: '29.9', simplex: '53.4', equiv: '≈ Claude Sonnet 4.6', badge: '' },
  { vendor: 'mac', vName: 'APPLE MAC', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tok: '30', simplex: '54.2', equiv: '≈ Claude Sonnet 4.6', badge: '' },
  { vendor: 'nvidia', vName: 'NVIDIA RTX', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: '50', simplex: '53.9', equiv: '≈ Claude Sonnet 4.6', badge: '55.6% Linger' },
  { vendor: 'nvidia', vName: 'NVIDIA RTX', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: '68', simplex: '53.9', equiv: '≈ Claude Sonnet 4.6', badge: '' },
  { vendor: 'nvidia', vName: 'NVIDIA RTX', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: '128.5', simplex: '58.8', equiv: '≈ Claude Opus 4.6', badge: 'FLAGSHIP' }
];

function initGhostBenchmarks(): void {
  const grid = document.getElementById('gPlanGrid');
  if (grid) {
    function render(filter: string): void {
      const list = filter === 'all' ? G_HW : G_HW.filter((i) => i.vendor === filter);
      grid!.innerHTML = list
        .map(
          (i) => `
          <article class="plan-card">
            <div class="plan-card__top">
              <span class="plan-vendor">${i.vName}</span>
              ${i.badge ? `<span class="tag-new">${i.badge}</span>` : `<span class="body-sm">${i.equiv}</span>`}
            </div>
            <h3 class="heading-sm">${i.tier}</h3>
            <div class="plan-price-line">
              <strong>${i.tok}</strong>
              <span>tok/s</span>
            </div>
            <div class="plan-meta-list">
              <div><code class="code-chip">${i.model}</code></div>
              <div>SimplexAI 实测评分：<strong>${i.simplex}</strong></div>
              <div>能力对标层级：<strong>${i.equiv}</strong></div>
            </div>
            <a href="#install" class="btn-plan">部署此硬件配置</a>
          </article>`
        )
        .join('');

      if (!prefersReducedMotion) {
        gsap.fromTo(
          grid!.querySelectorAll('.plan-card'),
          { y: 10, opacity: 0.3 },
          { y: 0, opacity: 1, duration: 0.32, stagger: 0.04, ease: 'power2.out' }
        );
      }
    }

    document.querySelectorAll<HTMLButtonElement>('[data-g-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll<HTMLButtonElement>('[data-g-filter]').forEach((b) => {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');
        render(btn.dataset.gFilter || 'all');
      });
    });

    render('all');
  }

  // Forecast Token Savings Slider
  const slider = document.getElementById('tokenSlider') as HTMLInputElement | null;
  const valEl = document.getElementById('tokenSliderVal');
  const usdEl = document.getElementById('savingsUsd');
  if (slider && valEl && usdEl) {
    slider.addEventListener('input', () => {
      const m = Number(slider.value);
      const saved = m * 15;
      valEl.textContent = `${m}M tokens / 月`;
      usdEl.textContent = `省下 $${saved} / 月 · 本机 ¥0.00`;
    });
  }
}

/* ==========================================================================
   7. Install Deck + Ed25519 Dry-Run + SHA-256 Hash-Lock (#install)
   ========================================================================== */
const G_OS: Record<string, { meta: string; cmd: string; dry: string }> = {
  macos: {
    meta: 'Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dry: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh'
  },
  windows: {
    meta: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 内置 PowerShell & Git Bash · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    dry: '$env:LINGERX_DRY_RUN=1; irm https://lingerx.oldwinter.top/install.ps1 | iex'
  },
  linux: {
    meta: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo · 保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dry: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh'
  },
  mobile: {
    meta: 'Android (.apk) + iOS TestFlight · 局域网直连本机 Live Center 审批',
    cmd: '# 访问 https://lingerx.oldwinter.top 获取签名 .apk 或加入 iOS TestFlight',
    dry: 'lingerx-cli verify --target mobile-v0.13.0.apk --dry-run'
  }
};

const G_PUBKEY = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

async function sha256(input: string): Promise<string> {
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0').repeat(8);
}

function initGhostInstall(): void {
  let activeOs = 'macos';
  let timer: number | null = null;

  const metaEl = document.getElementById('gOsMeta')!;
  const cmdEl = document.getElementById('gInstallCmd')!;
  const copyBtn = document.getElementById('gCopyBtn') as HTMLButtonElement;
  const dryBtn = document.getElementById('gDryRunBtn') as HTMLButtonElement;
  const logEl = document.getElementById('gDryLog')!;

  document.querySelectorAll<HTMLButtonElement>('[data-g-os]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll<HTMLButtonElement>('[data-g-os]').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      activeOs = btn.dataset.gOs || 'macos';
      metaEl.textContent = G_OS[activeOs].meta;
      cmdEl.textContent = G_OS[activeOs].cmd;
    });
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(G_OS[activeOs].cmd);
    } catch {
      // ignore
    }
    copyBtn.textContent = '已复制命令 ✓';
    window.setTimeout(() => {
      copyBtn.textContent = '复制一行安装命令';
    }, 1800);
  });

  dryBtn.addEventListener('click', () => {
    if (timer) window.clearInterval(timer);
    const lines = [
      `$ ${G_OS[activeOs].dry}`,
      `[1/4] Fetching Ed25519 manifest from Cloudflare Worker edge...`,
      `[2/4] Pinned key: ${G_PUBKEY}`,
      `[3/4] Fail-Closed signature PASS · SHA-256 archive verified`,
      `[4/4] DRY_RUN COMPLETE — ~/.lingerx preserved, 0 files written.`
    ];
    let i = 0;
    logEl.textContent = '';
    if (prefersReducedMotion) {
      logEl.textContent = lines.join('\n');
      return;
    }
    timer = window.setInterval(() => {
      logEl.textContent += (i === 0 ? '' : '\n') + lines[i];
      i++;
      if (i >= lines.length && timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }, 230);
  });

  // SHA-256 Hash-Lock Approval Card
  const CLEAN = `{
  "action": "publish.editorial_release",
  "runtime": "LingerX-v0.13.0",
  "signature": "Ed25519-FailClosed",
  "outbound_bytes": 0
}`;
  const TAMPERED = `{
  "action": "publish.editorial_release",
  "runtime": "LingerX-v0.13.0",
  "signature": "Ed25519-FailClosed",
  "outbound_bytes": 1
}`;

  const payloadPre = document.getElementById('gPayloadPre')!;
  const lockedEl = document.getElementById('gLockedSha')!;
  const liveEl = document.getElementById('gLiveSha')!;
  const liveRow = document.getElementById('gLiveShaRow')!;
  const pillEl = document.getElementById('gApprovalPill')!;
  const noteEl = document.getElementById('gApprovalNote')!;
  const approveBtn = document.getElementById('gApproveBtn') as HTMLButtonElement;
  const tamperBtn = document.getElementById('gTamperBtn') as HTMLButtonElement;
  const resetBtn = document.getElementById('gResetBtn') as HTMLButtonElement;

  let lockedHash = '';
  let tampered = false;

  async function refresh(): Promise<void> {
    if (!lockedHash) lockedHash = await sha256(CLEAN);
    const payload = tampered ? TAMPERED : CLEAN;
    payloadPre.textContent = payload;
    const liveHash = await sha256(payload);
    lockedEl.textContent = lockedHash;
    liveEl.textContent = liveHash;

    if (liveHash !== lockedHash) {
      liveRow.classList.add('is-bad');
      pillEl.className = 'approval-pill is-bad';
      pillEl.textContent = '1-BIT 篡改已熔断';
      noteEl.textContent = '熔断拦截：载荷发生 1 字节篡改（outbound_bytes: 0 → 1），SHA-256 哈希失配，已拒绝执行！';
    } else {
      liveRow.classList.remove('is-bad');
      pillEl.className = 'approval-pill';
      pillEl.textContent = '待人工批准';
      noteEl.textContent = '状态：载荷哈希完整一致，等待你的签名放行。';
    }
  }

  approveBtn.addEventListener('click', () => {
    if (tampered) {
      noteEl.textContent = '放行失败：哈希锁处于熔断状态，请先重置载荷。';
      return;
    }
    pillEl.className = 'approval-pill is-ok';
    pillEl.textContent = '已验签放行 ✓';
    noteEl.textContent = '已放行：SHA-256 载荷哈希锁校验通过，指令已安全发出。';
  });

  tamperBtn.addEventListener('click', () => {
    tampered = true;
    void refresh();
  });

  resetBtn.addEventListener('click', () => {
    tampered = false;
    void refresh();
  });

  void refresh();
}

/* ==========================================================================
   8. GSAP ScrollTrigger Reveals
   ========================================================================== */
function initGhostScroll(): void {
  if (prefersReducedMotion) return;
  gsap.utils.toArray<HTMLElement>('.reveal-ghost').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 20, opacity: 0.92 },
      {
        y: 0,
        opacity: 1,
        duration: 0.6,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true }
      }
    );
  });
}

initGhostHeroCanvas();
initGhostPoly();
initGhostAirlock();
initGhostRelief();
initGhostBenchmarks();
initGhostInstall();
initGhostScroll();

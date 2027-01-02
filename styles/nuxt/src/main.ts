import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* --------------------------------------------------------------------------
 * 1. Navigation Drawer & Hero Copy Command
 * -------------------------------------------------------------------------- */
function initNavAndHeroCopy(): void {
  const menuBtn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileDrawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const hidden = drawer.hasAttribute('hidden');
      if (hidden) {
        drawer.removeAttribute('hidden');
        menuBtn.setAttribute('aria-expanded', 'true');
      } else {
        drawer.setAttribute('hidden', '');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
    drawer.querySelectorAll('a').forEach((a) =>
      a.addEventListener('click', () => {
        drawer.setAttribute('hidden', '');
        menuBtn.setAttribute('aria-expanded', 'false');
      })
    );
  }

  const copyBtn = document.getElementById('heroCopyBtn');
  const cmd = document.getElementById('heroCmdText');
  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(cmd?.textContent?.trim() || '');
    } catch {
      // ignore in headless
    }
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => (copyBtn.textContent = '复制'), 1400);
  });
}

/* --------------------------------------------------------------------------
 * 2. Hero Code Window + 60fps Mint Neural Matrix Canvas
 * -------------------------------------------------------------------------- */
const HERO_SNIPPETS: Record<string, string> = {
  polystrata: `// ~/.lingerx/polystrata.ts
export default definePolyStrata({
  model: 'Qwen3.8-Flash-Next',    // 125B Claude-grade MoE
  hardware: 'RTX 3060 12GB + 64GB RAM',
  throughput: '45.5 tok/s',       // 零云端 Token 费 (¥0.00)
  tiers: { hot: 'VRAM', warm: 'RAM', cold: 'NVMe zero-stall' }
})`,
  basinkv: `// ~/.lingerx/basinkv.config.ts
export default defineBasinKV({
  tier8GB:  'Qwen4-35B-A3B -> 82–94 tok/s @ 128K',
  tier24GB: 'RTX 4090 D    -> 131–191 tok/s @ 256K',
  dflash2:  '399 tok/s peak speculative decoding',
  appleM5:  'M5 Ultra      -> 105 tok/s @ 256K'
})`,
  wiki: `# ~/.lingerx/wiki/dreaming.md
> LoCoMo Long-Term Memory Benchmark: 95.0% (#1)
- shared_agents: [Claude Code, Codex, Pi, Antigravity]
- format: 本机纯文本 Markdown（可读、可 grep、可 Git 版本控制）
- quiet_contract: --on 持续事件监听，无变化 0 Token 零打扰`,
  airlock: `// ~/.lingerx/airlock.policy.ts
export default definePrivacyAirlock({
  storage: 'VOLATILE_RAM_ONLY',   // 原词永不离机、永不落盘
  sseRestore: 'sub-millisecond',
  airGapHardLock: '0 B outbound (4 local processes)',
  approvalGate: 'SHA-256 payload hash lock (1-byte circuit break)'
})`,
};

function initHeroCodeWindow(): void {
  const surface = document.getElementById('heroCodeSurface');
  const tabs = document.querySelectorAll<HTMLButtonElement>('[data-code-tab]');
  const treeItems = document.querySelectorAll<HTMLElement>('[data-tree-tab]');

  const showTab = (key: string) => {
    if (surface) surface.textContent = HERO_SNIPPETS[key] || HERO_SNIPPETS.polystrata;
    tabs.forEach((t) => {
      const on = t.dataset.codeTab === key;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    treeItems.forEach((it) => it.classList.toggle('is-active', it.dataset.treeTab === key));
  };

  tabs.forEach((t) => t.addEventListener('click', () => showTab(t.dataset.codeTab || 'polystrata')));
  treeItems.forEach((it) =>
    it.addEventListener('click', () => showTab(it.dataset.treeTab || 'polystrata'))
  );
  showTab('polystrata');

  // 60fps Dark-Native Mint Particle & Ring Matrix Canvas
  const canvas = document.getElementById('heroMatrixCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10) return;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const pillars = [
    { x: 0.14, y: 0.5, tag: 'VRAM HOT' },
    { x: 0.38, y: 0.32, tag: 'PolyStrata' },
    { x: 0.38, y: 0.72, tag: 'BasinKV 256K' },
    { x: 0.64, y: 0.5, tag: 'Wiki 95%' },
    { x: 0.86, y: 0.5, tag: 'Airlock 0B' },
  ];
  const links: Array<[number, number]> = [
    [0, 1],
    [0, 2],
    [1, 3],
    [2, 3],
    [3, 4],
  ];

  let time = 0;
  const draw = (isStatic = true) => {
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;
    if (w < 10 || h < 10) return;

    ctx.clearRect(0, 0, w, h);

    // Subtle dark grid
    ctx.strokeStyle = '#171717';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 24; y < h; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Mint radial glow behind PolyStrata core
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 8, w * 0.5, h * 0.5, w * 0.42);
    grad.addColorStop(0, 'rgba(0, 220, 130, 0.14)');
    grad.addColorStop(1, 'rgba(10, 10, 10, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Links + luminous pulses
    links.forEach(([aIdx, bIdx], i) => {
      const a = pillars[aIdx];
      const b = pillars[bIdx];
      const ax = a.x * w;
      const ay = a.y * h;
      const bx = b.x * w;
      const by = b.y * h;

      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.strokeStyle = '#262626';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const p = ((time * 0.55 + i * 0.23) % 1 + 1) % 1;
      const px = ax + (bx - ax) * p;
      const py = ay + (by - ay) * p;
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#00dc82';
      ctx.fill();
    });

    // Ringed nodes
    pillars.forEach((n, idx) => {
      const nx = n.x * w;
      const ny = n.y * h;
      ctx.font = '500 11px "JetBrains Mono", monospace';
      const bw = ctx.measureText(n.tag).width + 18;
      const bh = 24;

      ctx.fillStyle = idx === 1 ? '#091f16' : '#111111';
      ctx.strokeStyle = idx === 1 || idx === 4 ? '#00dc82' : '#404040';
      ctx.lineWidth = 1;
      drawRoundRect(ctx, nx - bw / 2, ny - bh / 2, bw, bh, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = idx === 1 ? '#00dc82' : '#e5e5e5';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.tag, nx, ny + 0.5);
    });

    if (!isStatic) {
      time += 0.016;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* --------------------------------------------------------------------------
 * 3. #polystrata — 4 Hardware Tiers + DFlash2 399 tok/s + Dark Concentric Canvas
 * -------------------------------------------------------------------------- */
interface NuxtPolyTier {
  title: string;
  speed: number;
  dflash?: number;
  speedDesc: string;
  ctx: string;
  ctxDesc: string;
  hot: number;
  hotLbl: string;
  warm: number;
  warmLbl: string;
  cold: number;
  coldLbl: string;
  tip: string;
}

const POLY_TIERS: Record<string, NuxtPolyTier> = {
  tier8: {
    title: '消费级 8 GB 显存 · Qwen4-35B-A3B (BasinKV 128K)',
    speed: 88.0,
    speedDesc: '实测 82–94 tok/s @ 128K',
    ctx: '128K',
    ctxDesc: 'BasinKV 稀疏卸载',
    hot: 54,
    hotLbl: '54% · 7.1 GB',
    warm: 36,
    warmLbl: '36% · 14.4 GB',
    cold: 10,
    coldLbl: '10% · NVMe',
    tip: '8 GB 消费级显卡也能稳跑 128K 超长上下文，Qwen4-35B-A3B 实测达 82–94 tok/s，零云端费。',
  },
  tier12: {
    title: 'RTX 3060 12 GB + 64 GB RAM · Qwen3.8-Flash-Next (125B)',
    speed: 45.5,
    speedDesc: '125B Claude 级本地推理吞吐',
    ctx: '128K',
    ctxDesc: '三层热/温/冷专家路由',
    hot: 38,
    hotLbl: '38% · 10.6 GB',
    warm: 48,
    warmLbl: '48% · 46.2 GB',
    cold: 14,
    coldLbl: '14% · 按需调入',
    tip: '12 GB 显卡协同 64 GB 系统 RAM 即可稳定驾驭 125B Qwen3.8-Flash-Next；切换到 RTX 4090 D 可开启 DFlash2 冲击 399 tok/s。',
  },
  tier24: {
    title: 'RTX 4090 D 24 GB · BasinKV 256K 旗舰栈',
    speed: 191.0,
    dflash: 399.0,
    speedDesc: '实测 131–191 tok/s @ 256K',
    ctx: '256K',
    ctxDesc: '可开启 DFlash2 投机解码',
    hot: 76,
    hotLbl: '76% · 21.8 GB',
    warm: 20,
    warmLbl: '20% · 18.0 GB',
    cold: 4,
    coldLbl: '4% · 冷专家',
    tip: 'RTX 4090 D 24 GB 在 256K 窗口飙至 131–191 tok/s，点击右上角开启 DFlash2 投机解码即可达成 399 tok/s 峰值。',
  },
  tierM5: {
    title: 'Apple M5 Ultra 统一内存 · 256K 稳定输出',
    speed: 105.0,
    speedDesc: 'Apple 统一内存稳定 105 tok/s',
    ctx: '256K',
    ctxDesc: '统一内存零拷贝',
    hot: 82,
    hotLbl: '82% · Unified GPU',
    warm: 15,
    warmLbl: '15% · Shared Pool',
    cold: 3,
    coldLbl: '3% · SSD',
    tip: 'Apple M5 Ultra 凭借高带宽统一内存，在 256K 超长上下文下持续稳定 105 tok/s，全本地零云端费。',
  },
};

function initPolystrata(): void {
  let active = 'tier12';
  let dflash = false;
  let curSpeed = POLY_TIERS.tier12.speed;

  const chips = document.querySelectorAll<HTMLButtonElement>('[data-tier]');
  const dflashBtn = document.getElementById('dflashBtn') as HTMLButtonElement | null;
  const titleLine = document.getElementById('polyTitleLine');
  const speedNum = document.getElementById('polySpeedNum');
  const speedDesc = document.getElementById('polySpeedDesc');
  const ctxNum = document.getElementById('polyCtxNum');
  const ctxDesc = document.getElementById('polyCtxDesc');
  const hotBar = document.getElementById('polyHotBar');
  const warmBar = document.getElementById('polyWarmBar');
  const coldBar = document.getElementById('polyColdBar');
  const hotLbl = document.getElementById('polyHotLabel');
  const warmLbl = document.getElementById('polyWarmLabel');
  const coldLbl = document.getElementById('polyColdLabel');
  const tipText = document.getElementById('polyTipText');

  const apply = (key: string) => {
    active = key;
    const t = POLY_TIERS[key];
    chips.forEach((c) => c.classList.toggle('is-active', c.dataset.tier === key));

    if (dflashBtn) {
      if (!t.dflash) {
        dflash = false;
        dflashBtn.disabled = true;
        dflashBtn.classList.remove('is-active');
        dflashBtn.setAttribute('aria-pressed', 'false');
      } else {
        dflashBtn.disabled = false;
        dflashBtn.classList.toggle('is-active', dflash);
        dflashBtn.setAttribute('aria-pressed', dflash ? 'true' : 'false');
      }
    }

    const target = dflash && t.dflash ? t.dflash : t.speed;
    if (titleLine) titleLine.textContent = t.title;
    if (speedDesc) {
      speedDesc.textContent = dflash && t.dflash ? 'DFlash2 投机解码实测峰值' : t.speedDesc;
    }
    if (ctxNum) ctxNum.textContent = t.ctx;
    if (ctxDesc) ctxDesc.textContent = t.ctxDesc;
    if (hotBar) hotBar.style.width = `${t.hot}%`;
    if (warmBar) warmBar.style.width = `${t.warm}%`;
    if (coldBar) coldBar.style.width = `${t.cold}%`;
    if (hotLbl) hotLbl.textContent = t.hotLbl;
    if (warmLbl) warmLbl.textContent = t.warmLbl;
    if (coldLbl) coldLbl.textContent = t.coldLbl;
    if (tipText) {
      tipText.textContent =
        dflash && t.dflash
          ? 'DFlash2 投机解码已开启：RTX 4090 D 24 GB @ 256K 峰值吞吐飙升至 399 tok/s，全本地零云端费。'
          : t.tip;
    }

    if (speedNum) {
      if (REDUCED) {
        curSpeed = target;
        speedNum.textContent = `${target.toFixed(1)} tok/s`;
      } else {
        const anim = { v: curSpeed };
        gsap.to(anim, {
          v: target,
          duration: 0.5,
          ease: 'power2.out',
          onUpdate: () => {
            curSpeed = anim.v;
            speedNum.textContent = `${anim.v.toFixed(1)} tok/s`;
          },
        });
      }
    }
  };

  chips.forEach((c) => c.addEventListener('click', () => apply(c.dataset.tier || 'tier12')));
  dflashBtn?.addEventListener('click', () => {
    dflash = !dflash;
    apply(active);
  });
  apply('tier12');

  // Dark-Native Concentric Ring + BasinKV Sparse Waveform Canvas
  const canvas = document.getElementById('polyRouterCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10) return;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let tick = 0;
  const draw = (isStatic = true) => {
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;
    if (w < 10 || h < 10) return;

    const t = POLY_TIERS[active];
    const mult = dflash && t.dflash ? 2.6 : Math.max(0.7, t.speed / 70);

    ctx.clearRect(0, 0, w, h);

    // Left: Concentric MoE Expert Rings (VRAM / RAM / NVMe)
    const cx = Math.min(130, w * 0.24);
    const cy = h * 0.5;
    const rings = [
      { r: 82, color: '#404040', count: Math.max(3, Math.round(t.cold / 3)), spd: 0.35, label: 'NVMe' },
      { r: 58, color: '#75edae', count: Math.max(4, Math.round(t.warm / 8)), spd: -0.65, label: 'RAM' },
      { r: 34, color: '#00dc82', count: Math.max(5, Math.round(t.hot / 9)), spd: 1.15, label: 'VRAM' },
    ];

    rings.forEach((rg) => {
      ctx.beginPath();
      ctx.arc(cx, cy, rg.r, 0, Math.PI * 2);
      ctx.strokeStyle = '#262626';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      for (let i = 0; i < rg.count; i++) {
        const ang = (i / rg.count) * Math.PI * 2 + tick * rg.spd * mult;
        const px = cx + Math.cos(ang) * rg.r;
        const py = cy + Math.sin(ang) * rg.r;
        ctx.beginPath();
        ctx.arc(px, py, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = rg.color;
        ctx.fill();
      }
    });

    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText('MoE', cx, cy + 4);

    // Right: BasinKV Sparse Retention Oscilloscope
    const gx = cx + 112;
    const gw = Math.max(120, w - gx - 20);
    const topY = 38;
    const botY = h - 34;

    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillStyle = '#a1a1a1';
    ctx.textAlign = 'left';
    ctx.fillText(`BASINKV SPARSE MEMORY CURVE · ${t.ctx}`, gx, 24);

    // Grid lines
    ctx.strokeStyle = '#1b1b1b';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = topY + ((botY - topY) * i) / 4;
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx + gw, y);
      ctx.stroke();
    }

    // Fill area under BasinKV curve
    ctx.beginPath();
    ctx.moveTo(gx, botY);
    for (let x = 0; x <= gw; x += 6) {
      const n = x / gw;
      const basin = 0.22 + 0.7 * Math.pow(Math.abs(n - 0.5) * 2, 2.1);
      const wave = Math.sin(n * 12 - tick * 2.5 * mult) * 0.04;
      const py = botY - (basin + wave) * (botY - topY);
      ctx.lineTo(gx + x, py);
    }
    ctx.lineTo(gx + gw, botY);
    ctx.closePath();
    ctx.fillStyle = 'rgba(0, 220, 130, 0.12)';
    ctx.fill();

    // Stroke curve
    ctx.beginPath();
    for (let x = 0; x <= gw; x += 6) {
      const n = x / gw;
      const basin = 0.22 + 0.7 * Math.pow(Math.abs(n - 0.5) * 2, 2.1);
      const wave = Math.sin(n * 12 - tick * 2.5 * mult) * 0.04;
      const py = botY - (basin + wave) * (botY - topY);
      if (x === 0) ctx.moveTo(gx + x, py);
      else ctx.lineTo(gx + x, py);
    }
    ctx.strokeStyle = '#00dc82';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#737373';
    ctx.fillText('Attention Sinks', gx, h - 14);
    ctx.textAlign = 'right';
    ctx.fillText('Recent Window', gx + gw, h - 14);

    if (!isStatic) {
      tick += 0.016;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* --------------------------------------------------------------------------
 * 4. #airlock — Privacy Airlock 3-Scenario Sandbox + Air-Gap 0 B
 * -------------------------------------------------------------------------- */
const AIR_SCENES = [
  {
    local:
      '审计生产密钥 <span class="tok-raw">sk-live-lx94f82c10e7a9</span> 的请求配额并输出本地热修复补丁。',
    cloud:
      '审计生产密钥 <span class="tok-mask">[RAM_KEY_01]</span> 的请求配额并输出本地热修复补丁。',
    sse: [
      { t: '已生成修复补丁：为 ' },
      { t: 'sk-live-lx94f82c10e7a9', ok: true },
      { t: ' 启用自适应限流与本地凭据金库代填（Fill-Not-Reveal）。' },
    ],
    map: [
      ['sk-live-lx94f82c10e7a9', '[RAM_KEY_01]'],
      ['落盘持久化', '0 B (易失 RAM)'],
    ],
    bytes: 412,
  },
  {
    local:
      '诊断内网核心集群 <span class="tok-raw">10.24.8.19</span> 的慢查询堆栈并输出索引建议。',
    cloud:
      '诊断内网核心集群 <span class="tok-mask">[RAM_LAN_07]</span> 的慢查询堆栈并输出索引建议。',
    sse: [
      { t: '已在内网节点 ' },
      { t: '10.24.8.19', ok: true },
      { t: ' 定位缺失复合索引，重建 SQL 已同步写入 Herdr-Core Diff。' },
    ],
    map: [
      ['10.24.8.19', '[RAM_LAN_07]'],
      ['拓扑泄露字节', '0 B'],
    ],
    bytes: 386,
  },
  {
    local:
      '整理代号 <span class="tok-raw">PROJECT-HELIOS-V3</span> 与主机 <span class="tok-raw">10.24.8.19</span> 的上线检查清单。',
    cloud:
      '整理代号 <span class="tok-mask">[RAM_CODE_03]</span> 与主机 <span class="tok-mask">[RAM_LAN_07]</span> 的上线检查清单。',
    sse: [
      { t: '已输出 ' },
      { t: 'PROJECT-HELIOS-V3', ok: true },
      { t: ' (@ ' },
      { t: '10.24.8.19', ok: true },
      { t: ') 上线核验清单并提交 SHA-256 外发审批卡。' },
    ],
    map: [
      ['PROJECT-HELIOS-V3', '[RAM_CODE_03]'],
      ['10.24.8.19', '[RAM_LAN_07]'],
    ],
    bytes: 448,
  },
];

function initAirlock(): void {
  let idx = 0;
  let locked = false;
  let timer: number | undefined;

  const btns = document.querySelectorAll<HTMLButtonElement>('[data-air-scene]');
  const airgapBtn = document.getElementById('airgapBtn');
  const airgapLbl = document.getElementById('airgapLabel');
  const replayBtn = document.getElementById('replaySseBtn');
  const localBox = document.getElementById('airLocalBox');
  const mapBox = document.getElementById('airMapBox');
  const cloudBox = document.getElementById('airCloudBox');
  const sseBox = document.getElementById('airSseBox');
  const egressBadge = document.getElementById('airEgressBadge');
  const sseHead = document.getElementById('airSseHead');

  const cLine = document.getElementById('circuitEgressLine');
  const cBreak = document.getElementById('circuitBreakX');
  const cMode = document.getElementById('circuitModeText');
  const cBytes = document.getElementById('circuitBytesText');
  const cCloudBox = document.getElementById('circuitCloudBox');
  const cCloudStatus = document.getElementById('circuitCloudStatus');
  const cCloudCount = document.getElementById('circuitCloudCount');

  const render = (stream = false) => {
    const sc = AIR_SCENES[idx];
    if (timer) window.clearInterval(timer);

    btns.forEach((b, i) => b.classList.toggle('is-active', i === idx));

    if (localBox) localBox.innerHTML = sc.local;
    if (mapBox) {
      mapBox.innerHTML = sc.map
        .map(
          ([k, v]) =>
            `<div class="ram-map-row"><span class="tok-raw">${esc(k)}</span><span>→</span><span class="tok-mask">${esc(v)}</span></div>`
        )
        .join('');
    }

    if (locked) {
      airgapBtn?.classList.add('is-locked');
      airgapBtn?.setAttribute('aria-pressed', 'true');
      if (airgapLbl) airgapLbl.textContent = 'Air-Gap 0 B 硬锁：LOCKED';
      if (egressBadge) {
        egressBadge.textContent = 'AIR-GAP · 0 B EGRESS';
        egressBadge.style.color = '#ff6467';
      }
      if (sseHead) sseHead.textContent = 'LOCAL POLYSTRATA OUTPUT · 0 B PUBLIC TRAFFIC';
      if (cloudBox) {
        cloudBox.innerHTML =
          '<span class="tok-raw">[AIR-GAP HARD LOCK · 0 B]</span>\n四进程纯本地硬锁已生效，所有公网出站已阻断并归零 0 B。';
      }

      cLine?.setAttribute('stroke', '#ff6467');
      cBreak?.setAttribute('opacity', '1');
      cCloudBox?.setAttribute('stroke', '#ff6467');
      if (cMode) cMode.textContent = '四进程纯本地离线模式';
      if (cBytes) cBytes.textContent = 'EGRESS: 0 B (HARD LOCKED)';
      if (cCloudStatus) cCloudStatus.textContent = '公网连线已物理切断 · 零数据流出';
      if (cCloudCount) {
        cCloudCount.textContent = 'OUTBOUND: 0 B';
        cCloudCount.setAttribute('fill', '#ff6467');
      }
    } else {
      airgapBtn?.classList.remove('is-locked');
      airgapBtn?.setAttribute('aria-pressed', 'false');
      if (airgapLbl) airgapLbl.textContent = 'Air-Gap 0 B 硬锁：OFF';
      if (egressBadge) {
        egressBadge.textContent = `MASKED · ${sc.bytes} B`;
        egressBadge.style.color = '#e5e5e5';
      }
      if (sseHead) sseHead.textContent = 'SSE STREAM RESTORED IN 0.8ms';
      if (cloudBox) cloudBox.innerHTML = sc.cloud;

      cLine?.setAttribute('stroke', '#00dc82');
      cBreak?.setAttribute('opacity', '0');
      cCloudBox?.setAttribute('stroke', '#262626');
      if (cMode) cMode.textContent = '双向脱敏 · 原词永不落盘';
      if (cBytes) cBytes.textContent = `EGRESS: ${sc.bytes} B · MASKED`;
      if (cCloudStatus) cCloudStatus.textContent = '仅接收 [RAM_*] 脱敏占位符';
      if (cCloudCount) {
        cCloudCount.textContent = `OUTBOUND: ${sc.bytes} B (原词 0 B)`;
        cCloudCount.setAttribute('fill', '#00dc82');
      }
    }

    if (!sseBox) return;
    const html = sc.sse
      .map((p) => (p.ok ? `<span class="tok-ok">${esc(p.t)}</span>` : esc(p.t)))
      .join('');

    if (!stream || REDUCED) {
      sseBox.innerHTML = html;
      return;
    }

    const units = sc.sse.flatMap((p) =>
      p.ok ? [`<span class="tok-ok">${esc(p.t)}</span>`] : Array.from(p.t).map((c) => esc(c))
    );
    let p = 0;
    sseBox.innerHTML = '';
    timer = window.setInterval(() => {
      if (p >= units.length) {
        if (timer) window.clearInterval(timer);
        return;
      }
      sseBox.innerHTML += units[p++];
    }, 22);
  };

  btns.forEach((b, i) =>
    b.addEventListener('click', () => {
      idx = i;
      render(true);
    })
  );
  airgapBtn?.addEventListener('click', () => {
    locked = !locked;
    render(false);
  });
  replayBtn?.addEventListener('click', () => render(true));
  render(false);
}

/* --------------------------------------------------------------------------
 * 5. #benchmarks — 6 Hardware Module Cards + LoCoMo 95.0% + Linger Benchmark
 * -------------------------------------------------------------------------- */
const HW_CARDS = [
  { hw: 'Mac 16 GB', fam: 'mac', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: '31.5', tier: '≈ Gemini 2.5 Pro' },
  { hw: 'Mac 24 GB', fam: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: '53.4', tier: '≈ Claude Sonnet 4.6' },
  { hw: 'Mac 32 GB', fam: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: '54.2', tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 8 GB + 32 GB', fam: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 12 GB + 32 GB', fam: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 24 GB + 64 GB', fam: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: '58.8', tier: '≈ Claude Opus 4.6' },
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
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, lbl: '55.6% (20/36)', top: true },
  { name: 'GPT-5.6-Sol', val: 41.7, lbl: '41.7%', top: false },
  { name: 'GPT-5.6-Luna', val: 22.2, lbl: '22.2%', top: false },
];

function initBenchmarks(): void {
  const grid = document.getElementById('hardwareGrid');
  const filters = document.querySelectorAll<HTMLButtonElement>('[data-bench-filter]');

  const renderGrid = (f: string) => {
    if (!grid) return;
    const items = f === 'all' ? HW_CARDS : HW_CARDS.filter((x) => x.fam === f);
    grid.innerHTML = items
      .map((item) => {
        const pct = Math.min(100, Math.round((item.speed / 135) * 100));
        return `
        <article class="module-card">
          <div>
            <div class="module-top">
              <div class="title">${esc(item.hw)}</div>
              <span class="badge-official mono">${esc(item.tier)}</span>
            </div>
            <div class="caption mono mt-8">${esc(item.model)}</div>
          </div>
          <div class="module-bar"><div class="module-bar-fill" style="width:${pct}%"></div></div>
          <div class="module-dashed mono">
            <span class="status-pass">✓ ${item.speed} tok/s</span>
            <span class="badge-sponsor">SimplexAI ${item.score}</span>
          </div>
        </article>`;
      })
      .join('');
  };

  filters.forEach((btn) =>
    btn.addEventListener('click', () => {
      filters.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderGrid(btn.dataset.benchFilter || 'all');
    })
  );
  renderGrid('all');

  const lc = document.getElementById('locomoChart');
  if (lc) {
    lc.innerHTML = LOCOMO.map(
      (d) => `
      <div class="mbar-row ${d.top ? 'is-top' : ''}">
        <div class="mbar-head"><span>${esc(d.name)}</span><span class="mono">${d.val.toFixed(1)}%</span></div>
        <div class="mbar-track"><div class="mbar-fill" style="width:${d.val}%"></div></div>
      </div>`
    ).join('');
  }

  const lb = document.getElementById('lingerBenchChart');
  if (lb) {
    lb.innerHTML = LINGER_BM.map(
      (d) => `
      <div class="mbar-row ${d.top ? 'is-top' : ''}">
        <div class="mbar-head"><span>${esc(d.name)}</span><span class="mono">${esc(d.lbl)}</span></div>
        <div class="mbar-track"><div class="mbar-fill" style="width:${d.val}%"></div></div>
      </div>`
    ).join('');
  }
}

/* --------------------------------------------------------------------------
 * 6. #kernel — 24 GB 4-Level Memory Attribution Relief
 * -------------------------------------------------------------------------- */
function initMemoryTrim(): void {
  const btn = document.getElementById('nuxtTrimBtn');
  const summary = document.getElementById('nuxtMemSummary');
  const note = document.getElementById('nuxtMemNote');
  const s3 = document.getElementById('nSeg3');
  const s4 = document.getElementById('nSeg4');
  let trimmed = false;

  btn?.addEventListener('click', () => {
    trimmed = !trimmed;
    if (trimmed) {
      if (summary) summary.textContent = '15.4 / 24.0 GB (64%) · 已减压 4.4 GB';
      if (s3) s3.style.width = '4%';
      if (s4) s4.style.width = '2%';
      if (note) note.textContent = '已安全回收 4.4 GB 闲置缓存；L1 活跃 Agent 与 L2 BasinKV 零中断。';
      btn.textContent = '恢复高负载模拟';
    } else {
      if (summary) summary.textContent = '19.8 / 24.0 GB (82%)';
      if (s3) s3.style.width = '16%';
      if (s4) s4.style.width = '8%';
      if (note) note.textContent = 'L1 活跃 Agent (8.2G) · L2 BasinKV (5.8G) 受保护；L3/L4 可安全释放 4.4 GB。';
      btn.textContent = '一键安全减压 (不杀活跃 Agent)';
    }
  });
}

/* --------------------------------------------------------------------------
 * 7. #install — 4 Platforms + Ed25519 Fail-Closed Dry-Run + SHA-256 Lock
 * -------------------------------------------------------------------------- */
const PLATS: Record<string, { cmd: string; meta: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'macOS Apple Silicon 原生 .dmg · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    meta: 'Windows x64 setup.exe / portable.zip · 免 UAC · 内置 PowerShell & Git Bash（无需 WSL）',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'Linux x64 .tar.gz / Docker Compose · 免 sudo · 完整支持 LINGERX_DRY_RUN=1 预检',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/downloads#mobile  # Android .apk + iOS TestFlight',
    meta: 'Android .apk 与 iOS TestFlight 移动端伴侣，随时随地安全审批本机 SHA-256 载荷锁',
  },
};

const ED25519_PUB = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

async function digestSha256(text: string): Promise<string> {
  if (window.crypto && window.crypto.subtle) {
    const hash = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(64, '0');
}

function initInstall(): void {
  const platBtns = document.querySelectorAll<HTMLButtonElement>('[data-nplat]');
  const cmdEl = document.getElementById('nInstallCmd');
  const metaEl = document.getElementById('nInstallMeta');
  const copyBtn = document.getElementById('nCopyBtn');
  let activePlat = 'macos';

  const setPlat = (k: string) => {
    activePlat = k;
    const p = PLATS[k] || PLATS.macos;
    platBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.nplat === k));
    if (cmdEl) cmdEl.textContent = p.cmd;
    if (metaEl) metaEl.textContent = p.meta;
  };
  platBtns.forEach((b) => b.addEventListener('click', () => setPlat(b.dataset.nplat || 'macos')));
  setPlat('macos');

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PLATS[activePlat].cmd);
    } catch {
      // ignore
    }
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => (copyBtn.textContent = '复制'), 1400);
  });

  // Dry-run Ed25519 Fail-Closed
  const dryBtn = document.getElementById('nDryRunBtn');
  const dryLog = document.getElementById('nDryRunLog');
  let dTimer: number | undefined;
  dryBtn?.addEventListener('click', () => {
    if (!dryLog) return;
    if (dTimer) window.clearInterval(dTimer);
    const lines = [
      `$ LINGERX_DRY_RUN=1 ${PLATS[activePlat].cmd}`,
      '[edge] Cloudflare Worker: GET /v0.13.0/manifest.ed25519.sig',
      `[key ] Pinned Ed25519 PubKey: ${ED25519_PUB}`,
      '[sig ] Ed25519 Fail-Closed Signature Verify... PASS ✓',
      '[fs  ] SHA-256 Artifact Check & Preserve ~/.lingerx... DRY-RUN OK (0 writes) ✓',
    ];
    if (REDUCED) {
      dryLog.innerHTML = lines
        .map((l, i) => `<div class="${i >= 3 ? 'status-pass' : ''}">${esc(l)}</div>`)
        .join('');
      return;
    }
    dryLog.innerHTML = '';
    let i = 0;
    dTimer = window.setInterval(() => {
      if (i >= lines.length) {
        if (dTimer) window.clearInterval(dTimer);
        return;
      }
      const row = document.createElement('div');
      if (i >= 3) row.className = 'status-pass';
      row.textContent = lines[i++];
      dryLog.appendChild(row);
    }, 240);
  });

  // SHA-256 Payload Hash Lock Approval Card
  const cleanJson = JSON.stringify(
    {
      op: 'outbound.webhook.notify',
      version: 'v0.13.0',
      airlock_ram_redacted: true,
      sensitive_bytes: 0,
    },
    null,
    2
  );
  const tamperedJson = cleanJson.replace('"sensitive_bytes": 0', '"sensitive_bytes": 1');

  const pre = document.getElementById('nPayloadPre');
  const expEl = document.getElementById('nHashExpected');
  const cmpEl = document.getElementById('nHashComputed');
  const statusEl = document.getElementById('nApprovalStatus');
  const noteEl = document.getElementById('nApprovalNote');
  const approveBtn = document.getElementById('nApproveBtn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('nTamperBtn');
  const resetBtn = document.getElementById('nResetBtn');

  let expected = '';
  let tampered = false;

  const refresh = async () => {
    if (!expected) expected = await digestSha256(cleanJson);
    const payload = tampered ? tamperedJson : cleanJson;
    const computed = await digestSha256(payload);
    if (pre) pre.textContent = payload;
    if (expEl) expEl.textContent = expected.slice(0, 32) + '…';
    if (cmpEl) {
      cmpEl.textContent = computed.slice(0, 32) + '…';
      cmpEl.className = computed === expected ? 'status-pass' : 'status-err';
    }
    if (computed !== expected) {
      if (statusEl) {
        statusEl.textContent = 'CIRCUIT BROKEN · 1 字节篡改熔断';
        statusEl.className = 'badge-official mono is-err';
      }
      if (approveBtn) approveBtn.disabled = true;
      if (noteEl) {
        noteEl.textContent = '熔断阻断：载荷发生 1 字节篡改（sensitive_bytes: 0 -> 1），SHA-256 校验失败。';
        noteEl.className = 'caption mono mt-12 status-err';
      }
    } else {
      if (statusEl) {
        statusEl.textContent = 'HASH LOCKED · 待审批';
        statusEl.className = 'badge-official mono';
      }
      if (approveBtn) approveBtn.disabled = false;
      if (noteEl) {
        noteEl.textContent = '摘要核验一致，等待操作员确认签发。';
        noteEl.className = 'caption mono mt-12 status-pass';
      }
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (tampered) return;
    if (statusEl) statusEl.textContent = 'APPROVED · 哈希验签放行 ✓';
    if (noteEl) {
      noteEl.textContent = `已放行：SHA-256 哈希锁校验通过 (${expected.slice(0, 16)}…)。`;
      noteEl.className = 'caption mono mt-12 status-pass';
    }
  });
  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    void refresh();
  });
  resetBtn?.addEventListener('click', () => {
    tampered = false;
    void refresh();
  });
  void refresh();
}

function initScrollMotion(): void {
  if (REDUCED) return;
  document
    .querySelectorAll<HTMLElement>('.card-tool, .poly-stage, .ring-card, .card-open-source')
    .forEach((el) => {
      gsap.from(el, {
        y: 16,
        duration: 0.5,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      });
    });
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

document.addEventListener('DOMContentLoaded', () => {
  initNavAndHeroCopy();
  initHeroCodeWindow();
  initPolystrata();
  initAirlock();
  initBenchmarks();
  initMemoryTrim();
  initInstall();
  initScrollMotion();
});

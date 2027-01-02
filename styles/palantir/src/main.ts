import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   1. GOTHAM TACTICAL ONTOLOGY TOPOLOGY CANVAS (Hero)
   ========================================================= */
function initHeroTacticalCanvas(): void {
  const canvas = document.getElementById('palantir-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let t = 0;

  const nodes = [
    { x: 0.14, y: 0.28, r: 3.5 },
    { x: 0.28, y: 0.65, r: 2.5 },
    { x: 0.42, y: 0.34, r: 4.0 },
    { x: 0.56, y: 0.72, r: 3.0 },
    { x: 0.68, y: 0.26, r: 3.5 },
    { x: 0.82, y: 0.54, r: 4.0 },
    { x: 0.91, y: 0.22, r: 2.5 },
    { x: 0.36, y: 0.84, r: 2.5 },
  ];

  const edges: [number, number][] = [
    [0, 2],
    [0, 1],
    [1, 2],
    [2, 3],
    [2, 4],
    [3, 5],
    [4, 5],
    [4, 6],
    [5, 6],
    [1, 7],
    [7, 3],
  ];

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const render = (isStatic = true) => {
    ctx.fillStyle = '#1e2124';
    ctx.fillRect(0, 0, w, h);

    // Subtle monochrome coordinate grid
    ctx.strokeStyle = 'rgba(170, 170, 170, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 56) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 56) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Dynamic topology links
    const pts = nodes.map((n, i) => ({
      x: n.x * w + Math.sin(t * 0.6 + i * 1.3) * 14,
      y: n.y * h + Math.cos(t * 0.5 + i * 0.9) * 10,
      r: n.r,
    }));

    edges.forEach(([a, b], idx) => {
      const pa = pts[a];
      const pb = pts[b];
      ctx.strokeStyle = 'rgba(170, 170, 170, 0.24)';
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();

      // Pulse packet along edge
      const p = (t * 0.35 + idx * 0.19) % 1;
      const px = pa.x + (pb.x - pa.x) * p;
      const py = pa.y + (pb.y - pa.y) * p;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, 1.8, 0, Math.PI * 2);
      ctx.fill();
    });

    pts.forEach((p) => {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + 4, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    if (!isStatic) {
      t += 0.014;
    }
  };
  resize();
  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic), { onResize: resize });
}

/* =========================================================
   2. POLYSTRATA + BASINKV TACTICAL ROUTER (/0.1)
   ========================================================= */
interface TierSpec {
  id: string;
  model: string;
  ctx: string;
  tps: number;
  tpsDflash: number;
  hwDesc: string;
  hot: string;
  warm: string;
  cold: string;
  hotR: number;
  warmR: number;
  coldR: number;
}

const TIERS: Record<string, TierSpec> = {
  '8gb': {
    id: '8gb',
    model: 'MODEL: QWEN4-35B-A3B · BASINKV',
    ctx: 'BASINKV CONTEXT: 128K SPARSE',
    tps: 88.4,
    tpsDflash: 88.4,
    hwDesc: '消费级 8 GB 显存 · BasinKV 稀疏长上下文实测 82–94 tok/s @ 128K',
    hot: '62% VRAM (8 GB)',
    warm: '30% RAM',
    cold: '8% NVMe',
    hotR: 0.62,
    warmR: 0.3,
    coldR: 0.08,
  },
  '12gb': {
    id: '12gb',
    model: 'MODEL: QWEN3.8-FLASH-NEXT 125B',
    ctx: 'BASINKV CONTEXT: 128K SPARSE',
    tps: 45.5,
    tpsDflash: 45.5,
    hwDesc: 'RTX 3060 12 GB + 64 GB RAM · 消费级 12 GB 驱动 125B Claude 级模型',
    hot: '28% VRAM (12 GB)',
    warm: '54% RAM (64 GB)',
    cold: '18% NVMe ZERO-BLOCK',
    hotR: 0.28,
    warmR: 0.54,
    coldR: 0.18,
  },
  '24gb': {
    id: '24gb',
    model: 'MODEL: RTX 4090 D 24 GB + DFLASH2',
    ctx: 'BASINKV CONTEXT: 256K SPARSE',
    tps: 191.0,
    tpsDflash: 399.0,
    hwDesc: 'RTX 4090 D 24 GB @ 256K · 常规 131–191 tok/s，DFlash2 投机解码峰值 399 tok/s',
    hot: '74% VRAM (24 GB)',
    warm: '22% RAM (64 GB)',
    cold: '4% NVMe',
    hotR: 0.74,
    warmR: 0.22,
    coldR: 0.04,
  },
  m5: {
    id: 'm5',
    model: 'MODEL: APPLE M5 ULTRA UNIFIED',
    ctx: 'BASINKV CONTEXT: 256K STEADY',
    tps: 105.0,
    tpsDflash: 105.0,
    hwDesc: 'Apple M5 Ultra 统一内存架构 · 256K 上下文稳态输出 105 tok/s',
    hot: '88% UNIFIED MEM',
    warm: '12% SHARED POOL',
    cold: '0% SWAP',
    hotR: 0.88,
    warmR: 0.12,
    coldR: 0.0,
  },
};

function initPolyStrata(): void {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-tier]'));
  const dflash = document.getElementById('p-dflash-check') as HTMLInputElement | null;
  const modelEl = document.getElementById('p-model-label');
  const ctxEl = document.getElementById('p-ctx-label');
  const tpsEl = document.getElementById('p-tps-val');
  const descEl = document.getElementById('p-hw-desc');
  const hotEl = document.getElementById('p-hot-val');
  const warmEl = document.getElementById('p-warm-val');
  const coldEl = document.getElementById('p-cold-val');

  let cur = TIERS['12gb'];
  const anim = { tps: cur.tps };

  const select = (key: string) => {
    cur = TIERS[key] || TIERS['12gb'];
    btns.forEach((b) => {
      const on = b.dataset.tier === key;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    if (modelEl) modelEl.textContent = cur.model;
    if (ctxEl) ctxEl.textContent = cur.ctx;
    if (descEl) descEl.textContent = cur.hwDesc;
    if (hotEl) hotEl.textContent = cur.hot;
    if (warmEl) warmEl.textContent = cur.warm;
    if (coldEl) coldEl.textContent = cur.cold;

    const target = dflash?.checked ? cur.tpsDflash : cur.tps;
    if (prefersReducedMotion) {
      anim.tps = target;
      if (tpsEl) tpsEl.textContent = target >= 100 ? String(Math.round(target)) : target.toFixed(1);
    } else {
      gsap.to(anim, {
        tps: target,
        duration: 0.5,
        ease: 'power2.out',
        onUpdate: () => {
          if (tpsEl) {
            tpsEl.textContent = anim.tps >= 100 ? String(Math.round(anim.tps)) : anim.tps.toFixed(1);
          }
        },
      });
    }
  };

  btns.forEach((b) => b.addEventListener('click', () => select(b.dataset.tier || '12gb')));
  dflash?.addEventListener('change', () => select(cur.id));

  // Canvas monochrome tactical radar / expert waves
  const canvas = document.getElementById('palantir-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let frame = 0;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const draw = (isStatic = true) => {
    ctx.fillStyle = '#121417';
    ctx.fillRect(0, 0, w, h);

    // Axis hairlines
    ctx.strokeStyle = 'rgba(170, 170, 170, 0.14)';
    for (let y = 36; y < h; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // 3 horizontal expert bar arrays (monochrome + lavender accent on BasinKV)
    const bars = [
      { label: 'VRAM HOT', r: cur.hotR, y: 28, color: '#ffffff' },
      { label: 'RAM WARM', r: cur.warmR, y: 74, color: '#aaaaaa' },
      { label: 'NVME COLD', r: cur.coldR, y: 120, color: '#6b6f75' },
    ];

    ctx.font = '10px "IBM Plex Mono", monospace';
    bars.forEach((b, bi) => {
      ctx.fillStyle = '#aaaaaa';
      ctx.fillText(b.label, 14, b.y + 13);

      const x0 = 96;
      const slots = 20;
      const bw = Math.max(4, (w - x0 - 20) / slots - 3);
      const active = Math.round(b.r * slots);
      for (let i = 0; i < slots; i++) {
        const pulse = 0.65 + 0.35 * Math.sin(frame * 0.08 + i * 0.5 + bi);
        ctx.fillStyle = i < active ? b.color : 'rgba(170, 170, 170, 0.12)';
        ctx.globalAlpha = i < active ? pulse : 1;
        ctx.fillRect(x0 + i * (bw + 3), b.y, bw, 18);
      }
      ctx.globalAlpha = 1;
    });

    // BasinKV oscilloscope wave
    const baseY = h - 30;
    ctx.fillStyle = '#aaaaaa';
    ctx.fillText('BASINKV SPARSE ATTENTION MEMORY CURVE VS FULL KV', 14, 172);

    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(170, 170, 170, 0.35)';
    ctx.beginPath();
    ctx.moveTo(14, baseY);
    ctx.lineTo(w - 14, 186);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#c9c3eb';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const p = i / 48;
      const x = 14 + p * (w - 28);
      const y = baseY - (1 - Math.exp(-p * 3.8)) * 56 + Math.sin(p * 12 - frame * 0.09) * 3;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.lineWidth = 1;

    if (!isStatic) {
      frame += 1;
    }
  };
  resize();
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* =========================================================
   3. PRIVACY AIRLOCK + AIR-GAP 0 B + OOM RELIEF (/0.2)
   ========================================================= */
const SCENES: Record<string, { raw: string; wire: string; restore: string; bytes: string }> = {
  apikey: {
    raw: `export PAYMENT_TOKEN="<span class="p-secret">sk-live-88c1e9f04a2b77d3</span>"\n./deploy-ledger.sh --verify`,
    wire: `export PAYMENT_TOKEN="<span class="p-token">{{VOLATILE_SECRET_01}}</span>"\n./deploy-ledger.sh --verify`,
    restore: `# SSE 还原完成（原词零落盘）\nauth_header="Bearer <span class="p-ok">sk-live-88c1e9f04a2b77d3</span>"`,
    bytes: '412 B',
  },
  ip: {
    raw: `psql -h <span class="p-secret">10.24.8.19</span> -U auditor -c "SELECT count(*) FROM audit_log;"`,
    wire: `psql -h <span class="p-token">{{CORP_SUBNET_HOST_01}}</span> -U auditor -c "SELECT count(*) FROM audit_log;"`,
    restore: `# SSE 原位回填内网主机地址\nPGHOST="<span class="p-ok">10.24.8.19</span>" # mlock volatile table cleared on exit`,
    bytes: '368 B',
  },
  codename: {
    raw: `汇总 <span class="p-secret">Operation-Helios-V4</span> 产线良率与 <span class="p-secret">FAB-NORTH-09</span> 风险项`,
    wire: `汇总 <span class="p-token">{{CODENAME_A}}</span> 产线良率与 <span class="p-token">{{FACILITY_B}}</span> 风险项`,
    restore: `# 已同步至本机 Memory Wiki (LoCoMo 95.0%)\n- <span class="p-ok">Operation-Helios-V4</span> / <span class="p-ok">FAB-NORTH-09</span>`,
    bytes: '296 B',
  },
};

function initAirlock(): void {
  const sceneBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-scene]'));
  const rawEl = document.getElementById('p-raw-code');
  const wireEl = document.getElementById('p-wire-code');
  const restoreEl = document.getElementById('p-restore-code');
  const wireCard = document.getElementById('p-wire-card');
  const wireLabel = document.getElementById('p-wire-label');
  const wireTag = document.getElementById('p-wire-tag');
  const wireTitle = document.getElementById('p-wire-title');
  const airgapBtn = document.getElementById('p-airgap-btn');
  const airgapBox = document.getElementById('p-airgap-box');
  const airgapBadge = document.getElementById('p-airgap-badge');
  const airgapDesc = document.getElementById('p-airgap-desc');
  const auditEgress = document.getElementById('p-audit-egress');
  const replayBtn = document.getElementById('p-replay-btn');

  let scene = 'apikey';
  let locked = false;

  const update = (animate = false) => {
    const s = SCENES[scene] || SCENES.apikey;
    sceneBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.scene === scene));
    if (rawEl) rawEl.innerHTML = s.raw;
    if (restoreEl) restoreEl.innerHTML = s.restore;

    airgapBox?.classList.toggle('is-locked', locked);
    wireCard?.classList.toggle('is-airgap', locked);
    airgapBtn?.setAttribute('aria-pressed', String(locked));

    if (locked) {
      if (airgapBadge) airgapBadge.textContent = 'AIR-GAP HARD LOCK · 0 B';
      if (airgapBtn) airgapBtn.textContent = '解除 Air-Gap 0 B 硬锁';
      if (airgapDesc) airgapDesc.textContent = '已锁定：四进程全部强制运行于本机 127.0.0.1，所有公网出站 Socket 阻断归零。';
      if (wireLabel) wireLabel.textContent = 'STAGE 02 // AIR-GAP 0 B HARD BLOCK';
      if (wireTag) wireTag.textContent = '0 B BLOCKED';
      if (wireTitle) wireTitle.textContent = '公网通道已物理级阻断';
      if (wireEl) wireEl.textContent = '[HARD-LOCK] OUTBOUND SOCKET DENIED\nEGRESS_BYTES = 0 B\nFALLBACK     = PolyStrata Local 125B (127.0.0.1)\n4-PROCESS    = UI / Daemon / Airlock / Local-Engine';
      if (auditEgress) auditEgress.textContent = 'EGRESS: 0 B (LOCKED)';
    } else {
      if (airgapBadge) airgapBadge.textContent = `SANITIZED · ${s.bytes}`;
      if (airgapBtn) airgapBtn.textContent = '切换至 Air-Gap 0 B 四进程纯本地硬锁';
      if (airgapDesc) airgapDesc.textContent = '当前模式：云端出站经纯易失 RAM 双向脱敏；点击可硬断全部公网连线并归零 0 B。';
      if (wireLabel) wireLabel.textContent = 'STAGE 02 // OUTBOUND WIRE';
      if (wireTag) wireTag.textContent = 'REDACTED';
      if (wireTitle) wireTitle.textContent = '出站占位符载荷';
      if (wireEl) wireEl.innerHTML = s.wire;
      if (auditEgress) auditEgress.textContent = `EGRESS: ${s.bytes}`;
    }

    if (animate && !prefersReducedMotion) {
      gsap.fromTo('.doc-card', { y: 6 }, { y: 0, duration: 0.3, stagger: 0.06, ease: 'power2.out' });
    }
  };

  sceneBtns.forEach((b) => b.addEventListener('click', () => { scene = b.dataset.scene || 'apikey'; update(true); }));
  airgapBtn?.addEventListener('click', () => { locked = !locked; update(true); });
  replayBtn?.addEventListener('click', () => update(true));
  update(false);

  // 24 GB OOM Relief Button
  const oomBtn = document.getElementById('p-oom-btn');
  let relieved = false;
  oomBtn?.addEventListener('click', () => {
    relieved = !relieved;
    oomBtn.textContent = relieved
      ? '已安全释放 3.5 GB · 活跃 Agent 零中断 ✓'
      : '执行安全减压 (18.6 → 15.1 GB)';
  });
}

/* =========================================================
   4. BENCHMARKS TABLE + LOCOMO + LINGER BENCHMARK (/0.3)
   ========================================================= */
const HW_DATA = [
  { p: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, score: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { p: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { p: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, score: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6' },
];

const LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, top: true },
  { name: 'Zep', val: 94.7, top: false },
  { name: 'Mem0', val: 92.5, top: false },
  { name: 'Hindsight', val: 92.0, top: false },
  { name: 'GPT-4o-mini', val: 72.9, top: false },
  { name: 'OpenAI Memory', val: 52.9, top: false },
];

const LINGER_B = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, label: '55.6% (20/36)', top: true },
  { name: 'GPT-5.6-Sol', val: 41.7, label: '41.7%', top: false },
  { name: 'GPT-5.6-Luna', val: 22.2, label: '22.2%', top: false },
];

function initBenchmarks(): void {
  const tbody = document.getElementById('p-bench-tbody');
  const pills = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-hw]'));

  const renderRows = (filter: string) => {
    if (!tbody) return;
    const list = filter === 'all' ? HW_DATA : HW_DATA.filter((d) => d.p === filter);
    tbody.innerHTML = list
      .map(
        (r) => `<tr>
        <td><strong>${r.hw}</strong></td>
        <td><code>${r.model}</code></td>
        <td>
          <div class="bar-inline">
            <div class="bar-inline-track"><div class="bar-inline-fill" style="width:${Math.round((r.tps / 130) * 100)}%"></div></div>
            <span><strong>${r.tps} tok/s</strong></span>
          </div>
        </td>
        <td>${r.score.toFixed(1)}</td>
        <td><span class="topic-tag">${r.tier}</span></td>
      </tr>`
      )
      .join('');
  };

  pills.forEach((p) => {
    p.addEventListener('click', () => {
      pills.forEach((x) => x.classList.toggle('is-active', x === p));
      renderRows(p.dataset.hw || 'all');
    });
  });
  renderRows('all');

  const locEl = document.getElementById('p-locomo-bars');
  if (locEl) {
    locEl.innerHTML = LOCOMO.map(
      (i) => `<div class="mbar-item ${i.top ? 'is-top' : ''}">
        <div class="mbar-top"><span class="mbar-name">${i.name}</span><span>${i.val.toFixed(1)}%</span></div>
        <div class="mbar-track"><div class="mbar-fill" style="width:${i.val}%"></div></div>
      </div>`
    ).join('');
  }

  const lbEl = document.getElementById('p-linger-bars');
  if (lbEl) {
    lbEl.innerHTML = LINGER_B.map(
      (i) => `<div class="mbar-item ${i.top ? 'is-top' : ''}">
        <div class="mbar-top"><span class="mbar-name">${i.name}</span><span>${i.label}</span></div>
        <div class="mbar-track"><div class="mbar-fill" style="width:${Math.round((i.val / 65) * 100)}%"></div></div>
      </div>`
    ).join('');
  }
}

/* =========================================================
   5. INSTALL COMMANDER + ED25519 + SHA-256 LOCK (/0.4)
   ========================================================= */
const PLATS: Record<string, { meta: string; cmd: string; dry: string[] }> = {
  macos: {
    meta: 'MACOS APPLE SILICON (.DMG) · NO SUDO · PRESERVES ~/.LINGERX',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dry: [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[EDGE] Cloudflare Worker Ed25519 Fail-Closed Gate',
      '[KEY ] a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[SIG ] lingerx-v0.13.0-darwin-arm64.dmg.sig -> VERIFIED',
      '[SHA ] SHA-256 MATCHED · ~/.lingerx preserved · 0 sudo',
      '[OK  ] dry-run finished with zero side effects',
    ],
  },
  windows: {
    meta: 'WINDOWS X64 (SETUP.EXE / PORTABLE.ZIP) · BUNDLED POWERSHELL & GIT BASH · NO WSL / NO UAC',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    dry: [
      'PS> $env:LINGERX_DRY_RUN="1"; irm https://lingerx.oldwinter.top/install.ps1 | iex',
      '[EDGE] Cloudflare Worker Ed25519 Fail-Closed Gate',
      '[KEY ] a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[SIG ] lingerx-v0.13.0-win64-setup.exe.sig -> VERIFIED',
      '[ENV ] bundled PowerShell + Git Bash OK · WSL not required · no UAC',
      '[OK  ] dry-run finished with zero side effects',
    ],
  },
  linux: {
    meta: 'LINUX X64 (.TAR.GZ / DOCKER COMPOSE) · USER-SPACE · SHA-256 ENFORCED',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dry: [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[EDGE] Cloudflare Worker Ed25519 Fail-Closed Gate',
      '[KEY ] a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[SIG ] lingerx-v0.13.0-linux-x86_64.tar.gz.sig -> VERIFIED',
      '[SHA ] SHA-256 MATCHED · Docker Compose & user daemon ready',
      '[OK  ] dry-run finished with zero side effects',
    ],
  },
  mobile: {
    meta: 'ANDROID (.APK) + IOS TESTFLIGHT · LAN ENCRYPTED PAIRING',
    cmd: 'https://lingerx.oldwinter.top/mobile  # Android APK & iOS TestFlight',
    dry: [
      '$ lingerx mobile verify --release v0.13.0',
      '[EDGE] Cloudflare Worker Ed25519 Fail-Closed Gate',
      '[KEY ] a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[SIG ] lingerx-v0.13.0-android.apk.sig -> VERIFIED',
      '[OK  ] companion build signature valid · zero cloud relay',
    ],
  },
};

function initInstall(): void {
  const platBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-plat]'));
  const metaEl = document.getElementById('p-plat-meta');
  const cmdEl = document.getElementById('p-cmd-code');
  const copyBtn = document.getElementById('p-copy-btn');
  const dryBtn = document.getElementById('p-dryrun-btn');
  const dryOut = document.getElementById('p-dryrun-out');

  let curPlat = 'macos';
  let timers: number[] = [];

  const setPlat = (k: string) => {
    curPlat = k;
    const p = PLATS[k] || PLATS.macos;
    platBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.plat === k));
    if (metaEl) metaEl.textContent = p.meta;
    if (cmdEl) cmdEl.textContent = p.cmd;
    if (dryOut) dryOut.textContent = p.dry.join('\n');
  };

  platBtns.forEach((b) => b.addEventListener('click', () => setPlat(b.dataset.plat || 'macos')));

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PLATS[curPlat].cmd);
    } catch {
      // ignore in headless
    }
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => (copyBtn.textContent = '复制安装命令'), 1500);
  });

  dryBtn?.addEventListener('click', () => {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
    const lines = PLATS[curPlat].dry;
    if (!dryOut) return;
    if (prefersReducedMotion) {
      dryOut.textContent = lines.join('\n');
      return;
    }
    dryOut.textContent = '';
    lines.forEach((ln, idx) => {
      timers.push(
        window.setTimeout(() => {
          dryOut.textContent += (idx === 0 ? '' : '\n') + ln;
        }, idx * 200)
      );
    });
  });

  // SHA-256 Lock Card
  const card = document.getElementById('p-sha-card');
  const statusEl = document.getElementById('p-sha-status');
  const payloadEl = document.getElementById('p-sha-payload');
  const liveEl = document.getElementById('p-hash-live');
  const logEl = document.getElementById('p-sha-log');
  const approveBtn = document.getElementById('p-sha-approve');
  const tamperBtn = document.getElementById('p-sha-tamper');
  const resetBtn = document.getElementById('p-sha-reset');

  const CLEAN_P = '{"target":"release-board@corp.local","op":"sync_notes","airlock":"verified","egress_bytes":0,"ver":"v0.13.0"}';
  const TAMPER_P = '{"target":"release-board@corp.cloud","op":"sync_notes","airlock":"verified","egress_bytes":0,"ver":"v0.13.0"}';
  const CLEAN_H = 'c48a10f9d23b67e5194a0c8f32e1b76d490f2e15a8b7c3d6e9f0123456ab78cd';
  const TAMPER_H = '7b2f94e1a08c3d5561b4e29c70f38a124d6e80b9c1a5f7234890d1e2b3c4a591';
  let tampered = false;

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      card?.classList.remove('is-approved');
      card?.classList.add('is-tripped');
      if (statusEl) statusEl.textContent = 'FAIL-CLOSED BLOCKED';
      if (logEl) logEl.textContent = 'BLOCKED: SHA-256 MISMATCH DETECTED · DISPATCH DENIED';
      return;
    }
    card?.classList.remove('is-tripped');
    card?.classList.add('is-approved');
    if (statusEl) statusEl.textContent = 'APPROVED & SIGNED';
    if (logEl) logEl.textContent = 'VERIFIED: SHA-256 EXACT MATCH · PAYLOAD DISPATCHED SAFELY';
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    card?.classList.remove('is-approved');
    card?.classList.add('is-tripped');
    if (statusEl) statusEl.textContent = '1-BYTE TAMPER TRIPPED';
    if (payloadEl) payloadEl.textContent = TAMPER_P;
    if (liveEl) liveEl.textContent = TAMPER_H;
    if (logEl) logEl.textContent = 'CIRCUIT TRIPPED: local -> cloud 1-BYTE MUTATION · HASH MISMATCH';
  });

  resetBtn?.addEventListener('click', () => {
    tampered = false;
    card?.classList.remove('is-approved', 'is-tripped');
    if (statusEl) statusEl.textContent = 'AWAITING APPROVAL';
    if (payloadEl) payloadEl.textContent = CLEAN_P;
    if (liveEl) liveEl.textContent = CLEAN_H;
    if (logEl) logEl.textContent = 'STATUS: WAITING OPERATOR APPROVAL · 1-BIT DIFF = HARD TRIP';
  });
}

function initScrollMotion(): void {
  if (prefersReducedMotion) return;

  gsap.from('.index-divider-row', {
    y: 16,
    duration: 0.45,
    stagger: 0.06,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.index-list',
      start: 'top 90%',
      once: true,
    },
  });

  gsap.from('.testimonial-card', {
    y: 20,
    duration: 0.55,
    stagger: 0.1,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.cut-corner-deck',
      start: 'top 88%',
      once: true,
    },
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroTacticalCanvas();
  initPolyStrata();
  initAirlock();
  initBenchmarks();
  initInstall();
  initScrollMotion();
});

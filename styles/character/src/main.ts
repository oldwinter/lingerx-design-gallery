import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
 * 1. Hero Ambient Character-Shell Canvas (60fps washed-out local agent orbits)
 * -------------------------------------------------------------------------- */
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let t = 0;

  const nodes = [
    { label: 'Claude Code', x: 0.36, y: 0.32, r: 46, phase: 0.2 },
    { label: 'Codex', x: 0.64, y: 0.28, r: 40, phase: 1.7 },
    { label: 'Pi', x: 0.78, y: 0.54, r: 38, phase: 3.1 },
    { label: 'Antigravity', x: 0.52, y: 0.62, r: 44, phase: 4.4 },
    { label: 'Memory Wiki', x: 0.32, y: 0.66, r: 34, phase: 5.5 },
  ];

  const packets = Array.from({ length: 18 }, (_, i) => ({
    from: i % nodes.length,
    to: (i + 2) % nodes.length,
    p: (i / 18) % 1,
    speed: 0.0022 + (i % 5) * 0.0005,
  }));

  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(300, rect.width);
    height = Math.max(240, rect.height);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function render(isStatic = true) {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    // Subtle Character.ai washed-out pale zinc + delicate pastel mist
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#f4f4f5');
    grad.addColorStop(0.52, '#ececf1');
    grad.addColorStop(1, '#e6e6ec');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Soft atmospheric aurora blobs (low contrast, washed-out video feel)
    const blobs = [
      { cx: width * (0.42 + Math.sin(t * 0.4) * 0.05), cy: height * 0.34, r: 220, col: 'rgba(198, 249, 255, 0.46)' },
      { cx: width * (0.68 + Math.cos(t * 0.35) * 0.06), cy: height * 0.48, r: 240, col: 'rgba(242, 208, 255, 0.38)' },
      { cx: width * (0.82 + Math.sin(t * 0.25) * 0.04), cy: height * 0.26, r: 190, col: 'rgba(255, 253, 234, 0.52)' },
    ];
    for (const b of blobs) {
      const rg = ctx.createRadialGradient(b.cx, b.cy, 10, b.cx, b.cy, b.r);
      rg.addColorStop(0, b.col);
      rg.addColorStop(1, 'rgba(244,244,245,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle hairline grid
    ctx.strokeStyle = 'rgba(38, 39, 43, 0.05)';
    ctx.lineWidth = 1;
    const step = 44;
    for (let x = step; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = step; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Compute live node coordinates
    const pts = nodes.map((n) => ({
      ...n,
      px: n.x * width + Math.sin(t * 0.7 + n.phase) * 14,
      py: n.y * height + Math.cos(t * 0.6 + n.phase) * 11,
    }));

    // Connections
    ctx.strokeStyle = 'rgba(38, 39, 43, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        ctx.beginPath();
        ctx.moveTo(pts[i].px, pts[i].py);
        ctx.lineTo(pts[j].px, pts[j].py);
        ctx.stroke();
      }
    }

    // Travelling token pulses
    for (const pk of packets) {
      if (!prefersReduced) {
        pk.p = (pk.p + pk.speed) % 1;
      }
      const a = pts[pk.from];
      const b = pts[pk.to];
      const x = a.px + (b.px - a.px) * pk.p;
      const y = a.py + (b.py - a.py) * pk.p;
      ctx.fillStyle = '#202024';
      ctx.beginPath();
      ctx.arc(x, y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Persona agent rings
    for (const p of pts) {
      ctx.fillStyle = 'rgba(250, 250, 250, 0.82)';
      ctx.strokeStyle = 'rgba(38, 39, 43, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(p.px, p.py, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#26272b';
      ctx.font = '500 12px "Hanken Grotesk", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.label, p.px, p.py);
    }

    if (!isStatic) {
      t += 0.016;
    }
  }

  resize();
  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic), { onResize: resize });
}

/* --------------------------------------------------------------------------
 * 2. PolyStrata MoE + BasinKV Interactive Router
 * -------------------------------------------------------------------------- */
interface PolyProfile {
  key: string;
  tag: string;
  title: string;
  model: string;
  ctx: string;
  speed: number;
  dflashSpeed?: number;
  vram: number;
  ram: number;
  nvme: number;
  desc: string;
}

const POLY_PROFILES: Record<string, PolyProfile> = {
  '8gb': {
    key: '8gb',
    tag: '档位 1 / 4 · 8 GB 入门显存',
    title: '消费级 8 GB 显存 · BasinKV 128K',
    model: 'Qwen4-35B-A3B · 稀疏长上下文卸载',
    ctx: 'CONTEXT 128K',
    speed: 88.4,
    vram: 62,
    ram: 28,
    nvme: 10,
    desc: 'BasinKV 动态压缩历史注意力槽位，让 8 GB 显存轻松驾驭 128K 超长上下文，实测飙至 82–94 tok/s，本地零 Token 账单。',
  },
  '12gb': {
    key: '12gb',
    tag: '档位 2 / 4 · 12 GB 甜点显卡',
    title: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B Claude 级 MoE)',
    ctx: 'CONTEXT 128K',
    speed: 45.5,
    vram: 54,
    ram: 34,
    nvme: 12,
    desc: '热专家常驻 GPU VRAM，温专家协同 64 GB 主存零拷贝交换，冷专家按需零阻塞预取自 NVMe，消费级 12 GB 显卡即跑 125B 旗舰模型。',
  },
  '24gb': {
    key: '24gb',
    tag: '档位 3 / 4 · 24 GB 旗舰独显',
    title: 'RTX 4090 D 24 GB · 256K 超长窗',
    model: 'Qwen4-35B-A3B + DFlash2 投机解码',
    ctx: 'CONTEXT 256K',
    speed: 191.0,
    dflashSpeed: 399.0,
    vram: 84,
    ram: 13,
    nvme: 3,
    desc: '24 GB 显存下 256K 上下文稳跑 131–191 tok/s；开启 DFlash2 投机解码后瞬间突破 399 tok/s 峰值吞吐，响应快过人眼阅读。',
  },
  m5: {
    key: 'm5',
    tag: '档位 4 / 4 · 统一内存工作站',
    title: 'Apple M5 Ultra · 256K 静音稳态',
    model: 'Qwen4-35B-A3B · 统一内存高带宽协同',
    ctx: 'CONTEXT 256K',
    speed: 105.0,
    vram: 90,
    ram: 8,
    nvme: 2,
    desc: '统一内存架构消除 PCIe 搬运瓶颈，配合 BasinKV 稀疏卸载，在 256K 全上下文持续稳定输出 105 tok/s。',
  },
};

function initPolyStrata() {
  let activeKey = '12gb';
  let dflashOn = false;

  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#polystrata [data-profile]'));
  const dflashBtn = document.getElementById('dflashToggle') as HTMLButtonElement | null;
  const dflashState = document.getElementById('dflashState');
  const heroLiveStat = document.getElementById('heroLiveStat');

  const els = {
    tag: document.getElementById('polyStepTag'),
    title: document.getElementById('polyTitle'),
    model: document.getElementById('polyModel'),
    ctx: document.getElementById('polyCtxBadge'),
    speed: document.getElementById('polySpeedVal'),
    desc: document.getElementById('polyDesc'),
    vramPct: document.getElementById('vramPct'),
    ramPct: document.getElementById('ramPct'),
    nvmePct: document.getElementById('nvmePct'),
    vramBar: document.getElementById('vramBar'),
    ramBar: document.getElementById('ramBar'),
    nvmeBar: document.getElementById('nvmeBar'),
  };

  let currentSpeed = 45.5;
  const speedObj = { val: 45.5 };

  function updateUI() {
    const p = POLY_PROFILES[activeKey];
    const targetSpeed = activeKey === '24gb' && dflashOn && p.dflashSpeed ? p.dflashSpeed : p.speed;

    if (els.tag) els.tag.textContent = p.tag;
    if (els.title) els.title.textContent = p.title;
    if (els.model) els.model.textContent = p.model;
    if (els.ctx) els.ctx.textContent = p.ctx + (activeKey === '24gb' && dflashOn ? ' · DFLASH2' : '');
    if (els.desc) els.desc.textContent = p.desc;

    if (els.vramPct) els.vramPct.textContent = `${p.vram}%`;
    if (els.ramPct) els.ramPct.textContent = `${p.ram}%`;
    if (els.nvmePct) els.nvmePct.textContent = `${p.nvme}%`;
    if (els.vramBar) els.vramBar.style.width = `${p.vram}%`;
    if (els.ramBar) els.ramBar.style.width = `${p.ram}%`;
    if (els.nvmeBar) els.nvmeBar.style.width = `${p.nvme}%`;

    if (dflashBtn && dflashState) {
      dflashBtn.setAttribute('aria-pressed', String(dflashOn));
      if (dflashOn) {
        dflashState.textContent = '已开启（4090 D 峰值 399 tok/s）';
      } else {
        dflashState.textContent = '待机（点击开启 4090 D 399 tok/s）';
      }
    }

    if (heroLiveStat) {
      heroLiveStat.textContent = `${targetSpeed.toFixed(1)} tok/s · ¥0.00 / token`;
    }

    if (prefersReduced) {
      currentSpeed = targetSpeed;
      if (els.speed) els.speed.textContent = targetSpeed.toFixed(1);
    } else {
      gsap.to(speedObj, {
        val: targetSpeed,
        duration: 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          currentSpeed = speedObj.val;
          if (els.speed) els.speed.textContent = speedObj.val.toFixed(1);
        },
      });
    }
  }

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeKey = btn.dataset.profile || '12gb';
      tabs.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      updateUI();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    dflashOn = !dflashOn;
    if (dflashOn && activeKey !== '24gb') {
      activeKey = '24gb';
      tabs.forEach((b) => {
        const on = b.dataset.profile === '24gb';
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
    }
    updateUI();
  });

  // PolyStrata 60fps Canvas inside step-panel-graphite
  const canvas = document.getElementById('polyCanvas') as HTMLCanvasElement | null;
  if (canvas) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      let frame = 0;
      const drawPoly = (isStatic = true) => {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(260, rect.width);
        const h = Math.max(260, rect.height);
        if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
          canvas.width = Math.floor(w * dpr);
          canvas.height = Math.floor(h * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        ctx.fillStyle = '#18181c';
        ctx.fillRect(0, 0, w, h);

        const p = POLY_PROFILES[activeKey];
        const tiers = [
          { name: 'VRAM 热专家', y: h * 0.22, pct: p.vram, color: '#ffffff' },
          { name: 'RAM 温专家', y: h * 0.48, pct: p.ram, color: '#a1a1aa' },
          { name: 'NVMe 冷专家', y: h * 0.72, pct: p.nvme, color: '#6b7280' },
        ];

        const speedFactor = Math.min(2.6, Math.max(0.6, currentSpeed / 80));

        // Expert slots & routing rails
        tiers.forEach((tier, ti) => {
          ctx.strokeStyle = 'rgba(255,255,255,0.12)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(18, tier.y);
          ctx.lineTo(w - 18, tier.y);
          ctx.stroke();

          ctx.fillStyle = 'rgba(255,255,255,0.62)';
          ctx.font = '11px "JetBrains Mono", monospace';
          ctx.fillText(tier.name, 18, tier.y - 14);

          const count = 8;
          const activeCount = Math.max(1, Math.round((tier.pct / 100) * count));
          const span = (w - 44) / count;
          for (let i = 0; i < count; i++) {
            const bx = 22 + i * span;
            const pulse = Math.sin(frame * 0.06 * speedFactor + i * 0.9 + ti * 1.4) > 0.35;
            const isHot = i < activeCount;
            ctx.fillStyle = isHot ? (pulse ? tier.color : 'rgba(255,255,255,0.45)') : 'rgba(255,255,255,0.1)';
            ctx.fillRect(bx, tier.y - 6, span - 8, 12);
          }

          // Moving token packet along rail
          const px = 22 + (((frame * 1.8 * speedFactor + ti * 110) % (w - 44)));
          ctx.fillStyle = tier.color;
          ctx.beginPath();
          ctx.arc(px, tier.y, 4, 0, Math.PI * 2);
          ctx.fill();
        });

        // BasinKV sparse attention curve at bottom
        ctx.fillStyle = 'rgba(255,255,255,0.62)';
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText('BASINKV SPARSE KV CURVE', 18, h - 38);

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let x = 18; x <= w - 18; x += 4) {
          const nx = (x - 18) / (w - 36);
          const bowl = 1 - Math.sin(nx * Math.PI) * 0.68;
          const wave = Math.sin(nx * 14 + frame * 0.05 * speedFactor) * 3;
          const y = h - 12 - bowl * 20 + wave * 0.5;
          if (x === 18) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        if (!isStatic) {
          frame += 1;
        }
      };
      mountCanvasLoop(canvas, ({ isStatic }) => drawPoly(isStatic));
    }
  }

  updateUI();
}

/* --------------------------------------------------------------------------
 * 3. Privacy Airlock Sandbox + Air-Gap 0 B Hard Lock
 * -------------------------------------------------------------------------- */
const AIRLOCK_SCENARIOS: Record<
  string,
  { rawHtml: string; scrubbedHtml: string; restoredHtml: string; bytes: string }
> = {
  key: {
    rawHtml: '使用密钥 <span class="tok-secret">sk-live-98f2a7c4e1b0</span> 拉取生产日志并分析超时根因。',
    scrubbedHtml: '使用密钥 <span class="tok-mask">[RAM_KEY_01]</span> 拉取生产日志并分析超时根因。',
    restoredHtml: '已定位超时，建议轮换 <span class="tok-secret">sk-live-98f2a7c4e1b0</span> 对应网关连接池。',
    bytes: '284 B',
  },
  ip: {
    rawHtml: '排查内网数据库 <span class="tok-secret">10.24.8.19:5432</span> 夜间慢查询并生成索引补丁。',
    scrubbedHtml: '排查内网数据库 <span class="tok-mask">[RAM_IP_04]:5432</span> 夜间慢查询并生成索引补丁。',
    restoredHtml: '补丁已就绪，请在 <span class="tok-secret">10.24.8.19:5432</span> 执行 CONCURRENTLY 建索引。',
    bytes: '312 B',
  },
  codename: {
    rawHtml: '将机密项目 <span class="tok-secret">Project-Helios-Q4</span> 并购财务表同步至 Memory Wiki。',
    scrubbedHtml: '将机密项目 <span class="tok-mask">[RAM_PROJ_09]</span> 并购财务表同步至 Memory Wiki。',
    restoredHtml: '已归档至本机 Markdown：<span class="tok-secret">Project-Helios-Q4</span> 摘要完成。',
    bytes: '268 B',
  },
};

function initAirlock() {
  let scenario = 'key';
  let airgap = false;

  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('#airlock [data-scenario]'));
  const toggleBtn = document.getElementById('airgapToggle') as HTMLButtonElement | null;
  const toggleText = document.getElementById('airgapBtnText');
  const meter = document.getElementById('airlockMeter');
  const bridgeBadge = document.getElementById('bridgeBadge');
  const meterOutbound = document.getElementById('meterOutbound');
  const airRaw = document.getElementById('airRaw');
  const airScrubbed = document.getElementById('airScrubbed');
  const airRestored = document.getElementById('airRestored');
  const airOutboundTile = document.getElementById('airOutboundTile');
  const airOutboundTag = document.getElementById('airOutboundTag');
  const airOutboundTitle = document.getElementById('airOutboundTitle');
  const airOutboundDesc = document.getElementById('airOutboundDesc');
  const auditModel = document.getElementById('auditModel');

  function renderAirlock() {
    const s = AIRLOCK_SCENARIOS[scenario];
    if (airRaw) airRaw.innerHTML = s.rawHtml;
    if (airRestored) airRestored.innerHTML = s.restoredHtml;

    meter?.classList.toggle('is-airgap', airgap);
    airOutboundTile?.classList.toggle('is-blocked', airgap);
    toggleBtn?.setAttribute('aria-pressed', String(airgap));

    if (airgap) {
      if (toggleText) toggleText.textContent = '已锁定（0 B 四进程纯本地）';
      if (bridgeBadge) bridgeBadge.textContent = '公网出站已硬阻断 · 0 B';
      if (meterOutbound) meterOutbound.textContent = '四进程全部回环本机 PolyStrata';
      if (airOutboundTag) airOutboundTag.textContent = '02 · AIR-GAP 0 B LOCKED';
      if (airOutboundTitle) airOutboundTitle.textContent = '公网连接已切断（0 B）';
      if (airOutboundDesc) airOutboundDesc.textContent = '所有公网 Socket 被内核拒绝，100% 本机离线推理。';
      if (airScrubbed) {
        airScrubbed.innerHTML =
          '<span class="tok-mask">OUTBOUND BLOCKED · 0 B</span> 所有请求已强制路由至本地 127.0.0.1 PolyStrata 引擎。';
      }
      if (auditModel) auditModel.textContent = '0 B (LOCKED)';
    } else {
      if (toggleText) toggleText.textContent = '关闭（气闸脱敏中）';
      if (bridgeBadge) bridgeBadge.textContent = `出站脱敏通道 · ${s.bytes}`;
      if (meterOutbound) meterOutbound.textContent = '仅发送占位符 · SSE 毫秒还原';
      if (airOutboundTag) airOutboundTag.textContent = '02 · SCRUBBED PAYLOAD';
      if (airOutboundTitle) airOutboundTitle.textContent = '气闸出站载荷';
      if (airOutboundDesc) airOutboundDesc.textContent = '敏感实体已替换为不可逆会话令牌，原词永不离机。';
      if (airScrubbed) airScrubbed.innerHTML = s.scrubbedHtml;
      if (auditModel) auditModel.textContent = s.bytes;
    }
  }

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      scenario = b.dataset.scenario || 'key';
      btns.forEach((x) => {
        const on = x === b;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-selected', String(on));
      });
      renderAirlock();
    });
  });

  toggleBtn?.addEventListener('click', () => {
    airgap = !airgap;
    renderAirlock();
  });

  renderAirlock();
}

/* --------------------------------------------------------------------------
 * 4. Benchmarks (6 Hardware Tiers + LoCoMo 95.0% + Linger Benchmark 55.6%)
 * -------------------------------------------------------------------------- */
const HW_DATA = [
  { group: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: '41 tok/s', score: '31.5', tier: '≈ Gemini 2.5 Pro' },
  { group: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: '29.9 tok/s', score: '53.4', tier: '≈ Claude Sonnet 4.6' },
  { group: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: '30 tok/s', score: '54.2', tier: '≈ Claude Sonnet 4.6' },
  { group: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: '50 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { group: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: '68 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { group: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: '128.5 tok/s', score: '58.8', tier: '≈ Claude Opus 4.6' },
];

const LOCOMO_DATA = [
  { label: 'LingerX Memory Wiki', val: 95.0, top: true },
  { label: 'Zep', val: 94.7, top: false },
  { label: 'Mem0', val: 92.5, top: false },
  { label: 'Hindsight', val: 92.0, top: false },
  { label: 'GPT-4o-mini', val: 72.9, top: false },
  { label: 'OpenAI Memory', val: 52.9, top: false },
];

const LINGER_BENCH_DATA = [
  { label: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, text: '55.6% (20/36)', top: true },
  { label: 'GPT-5.6-Sol', val: 41.7, text: '41.7%', top: false },
  { label: 'GPT-5.6-Luna', val: 22.2, text: '22.2%', top: false },
];

function initBenchmarks() {
  const grid = document.getElementById('hwGrid');
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('#benchmarks [data-hw-filter]'));

  function renderGrid(filter: string) {
    if (!grid) return;
    const rows = filter === 'all' ? HW_DATA : HW_DATA.filter((d) => d.group === filter);
    grid.innerHTML = rows
      .map(
        (d) => `
        <article class="hw-card">
          <div class="hw-top">
            <span class="hw-speed">${d.speed}</span>
            <span class="hw-score">SimplexAI ${d.score}</span>
          </div>
          <div class="hw-body">
            <h3 class="hw-name">${d.name}</h3>
            <p class="hw-model">${d.model}</p>
            <p class="hw-tier">能力对标：${d.tier}</p>
          </div>
        </article>`
      )
      .join('');

    if (!prefersReduced) {
      gsap.fromTo(
        grid.querySelectorAll('.hw-card'),
        { y: 12, opacity: 0.2 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.05, ease: 'power2.out' }
      );
    }
  }

  filterBtns.forEach((b) => {
    b.addEventListener('click', () => {
      const f = b.dataset.hwFilter || 'all';
      filterBtns.forEach((x) => {
        const on = x === b;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-selected', String(on));
      });
      renderGrid(f);
    });
  });

  renderGrid('all');

  const locomoEl = document.getElementById('locomoBars');
  if (locomoEl) {
    locomoEl.innerHTML = LOCOMO_DATA.map(
      (item) => `
      <div class="bar-item">
        <div class="bar-meta"><span>${item.label}</span><strong>${item.val.toFixed(1)}%</strong></div>
        <div class="bar-track"><div class="bar-fill ${item.top ? 'is-top' : ''}" style="width: ${item.val}%"></div></div>
      </div>`
    ).join('');
  }

  const lingerEl = document.getElementById('lingerBars');
  if (lingerEl) {
    lingerEl.innerHTML = LINGER_BENCH_DATA.map(
      (item) => `
      <div class="bar-item">
        <div class="bar-meta"><span>${item.label}</span><strong>${item.text}</strong></div>
        <div class="bar-track"><div class="bar-fill ${item.top ? 'is-top' : ''}" style="width: ${(item.val / 65) * 100}%"></div></div>
      </div>`
    ).join('');
  }

  // 24 GB 4-tier safe memory relief demo
  const reliefBtn = document.getElementById('reliefBtn');
  const reliefStatus = document.getElementById('reliefStatus');
  let relieved = false;
  reliefBtn?.addEventListener('click', () => {
    relieved = !relieved;
    if (reliefStatus) {
      reliefStatus.textContent = relieved
        ? '已释放 5.2 GB 冷缓存 → 当前 13.2 / 24 GB · 4 个活跃 Agent 全程零中断'
        : '当前占用 18.4 / 24 GB · L1 热保活与 L2 断点续跑就绪（不杀活跃 Agent）';
    }
    if (reliefBtn) {
      reliefBtn.textContent = relieved ? '恢复监控视图' : '一键安全减压';
    }
  });
}

/* --------------------------------------------------------------------------
 * 5. Headquarters Band Soft Yellow Sparkles Canvas
 * -------------------------------------------------------------------------- */
function initSparkleCanvas() {
  const canvas = document.getElementById('sparkleCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const sparkles = Array.from({ length: 34 }, (_, i) => ({
    x: (i * 97) % 100,
    y: (i * 53) % 100,
    r: 2 + (i % 4) * 1.4,
    phase: i * 0.65,
    vy: 0.04 + (i % 3) * 0.02,
  }));

  let w = 0;
  let h = 0;
  let tick = 0;

  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(300, rect.width);
    h = Math.max(200, rect.height);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(isStatic = true) {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    for (const s of sparkles) {
      if (!prefersReduced) {
        s.y -= s.vy;
        if (s.y < -5) s.y = 105;
      }
      const px = (s.x / 100) * w;
      const py = (s.y / 100) * h;
      const alpha = 0.28 + Math.abs(Math.sin(tick * 0.03 + s.phase)) * 0.52;
      ctx.fillStyle = `rgba(234, 198, 92, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(px, py - s.r * 1.6);
      ctx.quadraticCurveTo(px, py, px + s.r * 1.6, py);
      ctx.quadraticCurveTo(px, py, px, py + s.r * 1.6);
      ctx.quadraticCurveTo(px, py, px - s.r * 1.6, py);
      ctx.quadraticCurveTo(px, py, px, py - s.r * 1.6);
      ctx.fill();
    }
    if (!isStatic) {
      tick += 1;
    }
  }

  resize();
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* --------------------------------------------------------------------------
 * 6. Install Command Switcher + Ed25519 Dry-Run + SHA-256 Hash Lock Card
 * -------------------------------------------------------------------------- */
const PLATFORMS: Record<string, { tag: string; cmd: string; note: string }> = {
  macos: {
    tag: 'MACOS APPLE SILICON (.DMG)',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '原生 Apple Silicon .dmg · 免 sudo · 升级完整保留 ~/.lingerx 记忆库与规则。',
  },
  windows: {
    tag: 'WINDOWS X64 (SETUP.EXE / PORTABLE.ZIP)',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '内置 PowerShell & Git Bash，无需 WSL · 免 UAC · 强制 SHA-256 校验。',
  },
  linux: {
    tag: 'LINUX X64 (.TAR.GZ / DOCKER COMPOSE)',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '原生 .tar.gz 与 Docker Compose 一致镜像 · 支持 LINGERX_DRY_RUN=1 预检。',
  },
  mobile: {
    tag: 'ANDROID (.APK) & IOS TESTFLIGHT',
    cmd: '# 访问 https://lingerx.oldwinter.top 获取签名 Android .apk 与 iOS TestFlight 入口',
    note: '与桌面端通过端到端加密隧道同步 Live Center 审批卡与 Memory Wiki。',
  },
};

function initInstallAndApproval() {
  let activePlatform = 'macos';
  const platBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('#install [data-platform]'));
  const platTag = document.getElementById('platTag');
  const installCmd = document.getElementById('installCmd');
  const installNote = document.getElementById('installNote');
  const copyBtn = document.getElementById('copyCmdBtn');
  const dryRunBtn = document.getElementById('dryRunBtn');
  const dryRunLog = document.getElementById('dryRunLog');

  function updatePlatform() {
    const p = PLATFORMS[activePlatform];
    if (platTag) platTag.textContent = p.tag;
    if (installCmd) installCmd.textContent = p.cmd;
    if (installNote) installNote.textContent = p.note;
  }

  platBtns.forEach((b) => {
    b.addEventListener('click', () => {
      activePlatform = b.dataset.platform || 'macos';
      platBtns.forEach((x) => {
        const on = x === b;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-selected', String(on));
      });
      updatePlatform();
    });
  });

  copyBtn?.addEventListener('click', async () => {
    const text = PLATFORMS[activePlatform].cmd;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored safely in non-secure contexts
    }
    if (copyBtn) {
      const old = copyBtn.textContent;
      copyBtn.textContent = '已复制命令 ✓';
      setTimeout(() => {
        copyBtn.textContent = old;
      }, 1500);
    }
  });

  let dryTimer: number[] = [];
  dryRunBtn?.addEventListener('click', () => {
    dryTimer.forEach((id) => window.clearTimeout(id));
    dryTimer = [];
    if (!dryRunLog) return;
    const lines = [
      { cls: 'dim', text: '$ LINGERX_DRY_RUN=1 ' + PLATFORMS[activePlatform].cmd },
      { cls: '', text: '[1/4] 连接 Cloudflare Worker 边缘验签节点 (Fail-Closed)...' },
      { cls: 'mono-fp', text: '[2/4] 校验固定 Ed25519 公钥: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: '', text: '[3/4] 核验 v0.13.0 二进制 SHA-256 摘要 & 保护 ~/.lingerx 数据目录...' },
      { cls: 'ok', text: '[4/4] PASS: Ed25519 签名有效 · DRY_RUN 零副作用预检完成（未写入磁盘）。' },
    ];
    dryRunLog.innerHTML = '';
    lines.forEach((line, idx) => {
      const delay = prefersReduced ? 0 : idx * 240;
      const id = window.setTimeout(() => {
        const div = document.createElement('div');
        div.className = `log-line ${line.cls}`;
        div.textContent = line.text;
        dryRunLog.appendChild(div);
      }, delay);
      dryTimer.push(id);
    });
  });

  // SHA-256 Payload Hash Lock Approval Card
  const card = document.getElementById('approvalCard');
  const statusEl = document.getElementById('approvalStatus');
  const payloadEl = document.getElementById('payloadText');
  const liveHashEl = document.getElementById('liveHash');
  const feedbackEl = document.getElementById('approvalFeedback');
  const approveBtn = document.getElementById('approveBtn');
  const tamperBtn = document.getElementById('tamperBtn');
  const resetBtn = document.getElementById('resetHashBtn');

  const CLEAN_PAYLOAD = '{"release":"v0.13.0","dry_run":false,"approver":"local"}';
  const TAMPERED_PAYLOAD = '{"release":"v0.13.0","dry_run":false,"approver":"rem0t"}';
  const CLEAN_HASH = '9e4c7b21f0a83d651c20e4b9a7f3128d4e6a901c7b8d2f41a3e5c6b7d8e9f012';
  const TAMPERED_HASH = 'f41d8a09c2be7731a904e5d18c3b62f0e1a4907c2d5e8f33b6a1c4d7e0f2984a';

  let isTampered = false;

  function setState(mode: 'idle' | 'approved' | 'tampered') {
    card?.classList.remove('is-approved', 'is-tampered');
    if (mode === 'idle') {
      isTampered = false;
      if (statusEl) statusEl.textContent = '待人工审批';
      if (payloadEl) payloadEl.textContent = CLEAN_PAYLOAD;
      if (liveHashEl) liveHashEl.textContent = CLEAN_HASH;
      if (feedbackEl) {
        feedbackEl.textContent = '载荷哈希一致。点击「批准放行」签发一次性执行令牌，或测试「1-byte 篡改」观察 Fail-Closed 熔断。';
      }
    } else if (mode === 'approved') {
      if (isTampered) {
        setState('tampered');
        return;
      }
      card?.classList.add('is-approved');
      if (statusEl) statusEl.textContent = '已验签放行 ✓';
      if (feedbackEl) {
        feedbackEl.textContent = 'SHA-256 哈希锁比对通过，已签发一次性执行令牌并写入本地审计日志。';
      }
    } else {
      isTampered = true;
      card?.classList.add('is-tampered');
      if (statusEl) statusEl.textContent = '熔断阻断 · HASH MISMATCH';
      if (payloadEl) payloadEl.textContent = TAMPERED_PAYLOAD;
      if (liveHashEl) liveHashEl.textContent = TAMPERED_HASH;
      if (feedbackEl) {
        feedbackEl.textContent = '检测到 1-byte 载荷篡改！实时 SHA-256 与锁定哈希不符，Fail-Closed 熔断器已立即终止外发。';
      }
    }
  }

  approveBtn?.addEventListener('click', () => setState('approved'));
  tamperBtn?.addEventListener('click', () => setState('tampered'));
  resetBtn?.addEventListener('click', () => setState('idle'));
  updatePlatform();
}

/* --------------------------------------------------------------------------
 * 7. Help Circle Popover & GSAP Scroll Choreography
 * -------------------------------------------------------------------------- */
function initHelpAndMotion() {
  const helpBtn = document.getElementById('helpCircle');
  const helpPop = document.getElementById('helpPopover');
  const closeHelp = document.getElementById('closeHelp');

  const toggleHelp = (show?: boolean) => {
    if (!helpPop || !helpBtn) return;
    const next = typeof show === 'boolean' ? show : helpPop.hidden;
    helpPop.hidden = !next;
    helpBtn.setAttribute('aria-expanded', String(next));
  };

  helpBtn?.addEventListener('click', () => toggleHelp());
  closeHelp?.addEventListener('click', () => toggleHelp(false));

  if (prefersReduced) return;

  // Never leave hero at opacity: 0 — subtle upward settle from opacity 0.96
  gsap.from('.signup-card', { y: 14, opacity: 0.96, duration: 0.55, ease: 'power2.out' });

  const reveals = document.querySelectorAll('.photo-banner, .quad-item, .step-viewer, .topic-card, .black-panel');
  reveals.forEach((el) => {
    gsap.fromTo(
      el,
      { y: 18 },
      {
        y: 0,
        duration: 0.55,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });
}

initHeroCanvas();
initPolyStrata();
initAirlock();
initBenchmarks();
initSparkleCanvas();
initInstallAndApproval();
initHelpAndMotion();

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================================
   1. Hero Vitrine 60fps Live Canvas & Personal/Team Segmented Toggle
   ============================================================================ */
let heroMode: 'personal' | 'team' = 'personal';

function initHeroVitrine(): void {
  const segBtns = document.querySelectorAll<HTMLButtonElement>('#hero-mode-seg .seg-btn');
  const titleEl = document.getElementById('vitrine-mode-title');
  const chip1 = document.getElementById('vitrine-chip-1');
  const chip2 = document.getElementById('vitrine-chip-2');
  const chip3 = document.getElementById('vitrine-chip-3');

  segBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      heroMode = (btn.dataset.heroMode || 'personal') as 'personal' | 'team';
      segBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      if (heroMode === 'personal') {
        if (titleEl) titleEl.textContent = 'Live Center · 本机旗舰推理总控台';
        if (chip1) chip1.textContent = '12 GB → 125B · 45.5 tok/s';
        if (chip2) chip2.textContent = '云端费用 ¥0.00';
        if (chip3) chip3.textContent = 'Air-Gap 0 B 就绪';
      } else {
        if (titleEl) titleEl.textContent = 'Live Center · 团队隐私边界与 Ed25519 审计台';
        if (chip1) chip1.textContent = 'RAM 脱敏 · 0 B 落盘';
        if (chip2) chip2.textContent = 'SHA-256 外发哈希锁';
        if (chip3) chip3.textContent = 'L1/L2 永不断电内核';
      }
    });
  });

  const canvas = document.getElementById('paypal-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = 1060;
  const H = 280;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);

  let t = 0;

  const agents = [
    { name: 'Claude Code', role: 'PolyStrata 125B', rate: '45.5 tok/s', color: '#000000' },
    { name: 'Codex', role: 'BasinKV 256K', rate: '191 tok/s', color: '#002991' },
    { name: 'Pi Agent', role: 'Memory Wiki', rate: '95.0% LoCoMo', color: '#000000' },
    { name: 'Antigravity', role: 'Privacy Airlock', rate: '0 B Egress', color: '#002991' },
  ];

  const draw = (isStatic = true) => {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#f0f2f9';
    ctx.fillRect(0, 0, W, H);

    // Subtle crisp architectural vertical guides
    ctx.strokeStyle = '#dde2ef';
    ctx.lineWidth = 1;
    for (let x = 260; x < W; x += 200) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 16);
      ctx.lineTo(x + 0.5, H - 16);
      ctx.stroke();
    }

    // Left panel: 4 active agents pills
    agents.forEach((ag, i) => {
      const y = 26 + i * 60;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(18, y, 240, 48, 12);
      ctx.fill();
      ctx.strokeStyle = i % 2 === 0 ? '#000000' : '#002991';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Active dot
      const pulse = 0.5 + 0.5 * Math.sin(t * 0.08 + i * 1.4);
      ctx.fillStyle = i % 2 === 0 ? '#000000' : '#60cdff';
      ctx.beginPath();
      ctx.arc(38, y + 24, 5 + pulse * 1.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#000000';
      ctx.font = '900 14px "Inter", sans-serif';
      ctx.fillText(ag.name, 54, y + 21);

      ctx.fillStyle = '#545d68';
      ctx.font = '500 12px "Inter", sans-serif';
      ctx.fillText(`${ag.role} · ${ag.rate}`, 54, y + 38);

      // Animated connection lane to central hub
      const startX = 258;
      const startY = y + 24;
      const hubX = 530;
      const hubY = H / 2;

      ctx.strokeStyle = heroMode === 'team' ? '#002991' : '#000000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.bezierCurveTo(370, startY, 410, hubY, hubX - 90, hubY);
      ctx.stroke();

      // Moving packet pill along Bezier
      const p = (t * 0.014 + i * 0.25) % 1;
      const inv = 1 - p;
      const px =
        inv * inv * inv * startX +
        3 * inv * inv * p * 370 +
        3 * inv * p * p * 410 +
        p * p * p * (hubX - 90);
      const py =
        inv * inv * inv * startY +
        3 * inv * inv * p * startY +
        3 * inv * p * p * hubY +
        p * p * p * hubY;

      ctx.fillStyle = '#60cdff';
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Center Hub Card (Black Poster Block)
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.roundRect(440, 62, 210, 156, 20);
    ctx.fill();

    ctx.fillStyle = '#60cdff';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(heroMode === 'personal' ? 'LOCAL ENGINE BUS' : 'AIRLOCK + ED25519', 545, 92);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 28px "Archivo Black", "Inter", sans-serif';
    ctx.fillText(heroMode === 'personal' ? '399 tok/s' : '0 B LEAK', 545, 134);

    ctx.fillStyle = '#cccccc';
    ctx.font = '500 12px "Inter", sans-serif';
    ctx.fillText(heroMode === 'personal' ? 'DFlash2 + BasinKV 256K' : 'Volatile RAM + SHA-256 Lock', 545, 160);

    // Yellow mini status pill inside hub
    ctx.fillStyle = '#ffd140';
    ctx.beginPath();
    ctx.roundRect(485, 176, 120, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#001c64';
    ctx.font = '700 11px "Inter", sans-serif';
    ctx.fillText('v0.13.0 VERIFIED', 545, 192);
    ctx.textAlign = 'left';

    // Right panel: Live Throughput & Memory Waveform
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(692, 26, 350, 228, 18);
    ctx.fill();
    ctx.strokeStyle = '#cccccc';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#000000';
    ctx.font = '900 15px "Inter", sans-serif';
    ctx.fillText(
      heroMode === 'personal' ? '实时推理吞吐波形 (Local)' : '五类网络边界安全波形 (0 B)',
      714,
      54
    );

    // Draw bold geometric bar waveform
    const bars = 22;
    for (let b = 0; b < bars; b++) {
      const bx = 714 + b * 14;
      const val =
        heroMode === 'personal'
          ? 42 + Math.sin(t * 0.07 + b * 0.45) * 32 + Math.cos(t * 0.04 + b * 0.9) * 18
          : 18 + Math.abs(Math.sin(t * 0.05 + b * 0.4)) * 24;
      const bh = Math.max(12, val);
      ctx.fillStyle = b > 16 ? '#002991' : b % 3 === 0 ? '#60cdff' : '#000000';
      ctx.beginPath();
      ctx.roundRect(bx, 194 - bh, 9, bh, 4);
      ctx.fill();
    }

    ctx.fillStyle = '#545d68';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText('VRAM: 68%  RAM: 26%  CLOUD COST: ¥0.00', 714, 232);

    if (!isStatic) {
      t += 1;
    }
  };

  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic));
}

/* ============================================================================
   2. PolyStrata MoE + BasinKV Black Vitrine Interactive Switcher & 60fps Canvas
   ============================================================================ */
type TierKey = '8gb' | '12gb' | '24gb' | 'm5';

interface TierSpec {
  model: string;
  note: string;
  baseTps: number;
  dflashTps: number;
  range: string;
  vram: string;
  vramSub: string;
  ram: string;
  ramSub: string;
  nvme: string;
  nvmeSub: string;
  vramRatio: number;
  ramRatio: number;
  ctxK: number;
}

const TIERS: Record<TierKey, TierSpec> = {
  '8gb': {
    model: 'Qwen4-35B-A3B · BasinKV 128K',
    note: '消费级 8 GB 显存 + 32 GB RAM · 全本地推理 ¥0.00',
    baseTps: 88,
    dflashTps: 142,
    range: '实测区间：82–94 tok/s @ 128K · ¥0.00',
    vram: '68% 驻留',
    vramSub: '0.4 ms 命中 · 8 GB 显存',
    ram: '26% 协同',
    ramSub: '1.8 ms 零拷贝接力',
    nvme: '6% 按需',
    nvmeSub: '零阻塞异步预取流',
    vramRatio: 0.68,
    ramRatio: 0.26,
    ctxK: 128,
  },
  '12gb': {
    model: 'Qwen3.8-Flash-Next (125B Claude 级)',
    note: 'RTX 3060 12 GB + 64 GB RAM · 异构专家协同',
    baseTps: 45.5,
    dflashTps: 74.2,
    range: '实测吞吐：45.5 tok/s（125B 满血模型）· ¥0.00',
    vram: '44% 驻留',
    vramSub: '热专家常驻 12 GB RTX 3060',
    ram: '48% 协同',
    ramSub: '64 GB RAM 温专家零阻塞接力',
    nvme: '8% 按需',
    nvmeSub: '冷专家流式按需调入',
    vramRatio: 0.44,
    ramRatio: 0.48,
    ctxK: 128,
  },
  '24gb': {
    model: 'RTX 4090 D 24 GB · BasinKV 256K',
    note: '常规 131–191 tok/s @ 256K · DFlash2 峰值 399 tok/s',
    baseTps: 168,
    dflashTps: 399,
    range: '实测区间：131–191 tok/s @ 256K（DFlash2 399 tok/s）',
    vram: '86% 驻留',
    vramSub: '0.2 ms 极速热路由 · 24 GB',
    ram: '12% 协同',
    ramSub: '1.1 ms 温专家高速通道',
    nvme: '2% 按需',
    nvmeSub: '近零冷专家触发',
    vramRatio: 0.86,
    ramRatio: 0.12,
    ctxK: 256,
  },
  m5: {
    model: 'Apple M5 Ultra · 256K 统一内存',
    note: '零 PCIe 拷贝统一带宽 · 稳定 105 tok/s @ 256K',
    baseTps: 105,
    dflashTps: 178,
    range: '实测吞吐：105 tok/s 稳定输出 @ 256K · ¥0.00',
    vram: '92% 统一池',
    vramSub: '0.3 ms 统一高带宽内存',
    ram: '8% 稀疏缓冲',
    ramSub: '零 PCIe 跨总线拷贝',
    nvme: '0% 换页',
    nvmeSub: '全量常驻零磁盘交换',
    vramRatio: 0.92,
    ramRatio: 0.08,
    ctxK: 256,
  },
};

function initPolyVitrine(): void {
  let activeTier: TierKey = '8gb';
  let dflashOn = false;
  let currentTps = 88;
  let frame = 0;

  const tierBtns = document.querySelectorAll<HTMLButtonElement>('#poly-tier-seg .seg-btn');
  const dflashBtn = document.getElementById('poly-dflash-btn');
  const tpsEl = document.getElementById('poly-tps-num');

  const sync = () => {
    const spec = TIERS[activeTier];
    const target = dflashOn ? spec.dflashTps : spec.baseTps;

    const set = (id: string, v: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = v;
    };

    set('poly-model-label', spec.model);
    set('poly-hw-note', spec.note);
    set(
      'poly-tps-range',
      dflashOn && activeTier === '24gb'
        ? 'DFlash2 投机解码已激活 · 峰值 399 tok/s @ 256K · ¥0.00'
        : spec.range
    );
    set('poly-vram-val', spec.vram);
    set('poly-vram-sub', spec.vramSub);
    set('poly-ram-val', spec.ram);
    set('poly-ram-sub', spec.ramSub);
    set('poly-nvme-val', spec.nvme);
    set('poly-nvme-sub', spec.nvmeSub);

    const obj = { n: currentTps };
    gsap.to(obj, {
      n: target,
      duration: prefersReducedMotion ? 0 : 0.45,
      ease: 'power2.out',
      onUpdate: () => {
        currentTps = obj.n;
        if (tpsEl) tpsEl.textContent = currentTps.toFixed(1);
      },
    });
  };

  tierBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTier = (btn.dataset.tier || '8gb') as TierKey;
      tierBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      sync();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    dflashOn = !dflashOn;
    dflashBtn.classList.toggle('is-on', dflashOn);
    dflashBtn.setAttribute('aria-pressed', String(dflashOn));
    dflashBtn.textContent = dflashOn ? 'DFlash2 投机解码：已开启' : 'DFlash2 投机解码：关闭';
    sync();
  });

  sync();

  const canvas = document.getElementById('paypal-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = 1060;
  const H = 270;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);

  const render = (isStatic = true) => {
    const spec = TIERS[activeTier];
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#f0f2f9';
    ctx.fillRect(0, 0, W, H);

    // Left: 3 Bold Poster Lanes (Hot VRAM / Warm RAM / Cold NVMe)
    const lanes = [
      { label: 'HOT · GPU VRAM', pct: spec.vramRatio, color: '#000000', y: 36 },
      { label: 'WARM · SYSTEM RAM', pct: spec.ramRatio, color: '#002991', y: 112 },
      { label: 'COLD · NVMe STREAM', pct: Math.max(0.04, 1 - spec.vramRatio - spec.ramRatio), color: '#60cdff', y: 188 },
    ];

    lanes.forEach((lane, idx) => {
      ctx.fillStyle = '#000000';
      ctx.font = '900 13px "Inter", sans-serif';
      ctx.fillText(lane.label, 22, lane.y - 8);

      // Track
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(22, lane.y, 490, 38, 12);
      ctx.fill();

      // Active fill
      const fw = Math.max(46, 490 * lane.pct);
      ctx.fillStyle = lane.color;
      ctx.beginPath();
      ctx.roundRect(22, lane.y, fw, 38, 12);
      ctx.fill();

      // Moving routing pulse inside lane
      const pulseX = 32 + ((frame * (2.4 - idx * 0.5) * (dflashOn ? 1.8 : 1)) % Math.max(20, fw - 26));
      ctx.fillStyle = idx === 2 ? '#000000' : '#60cdff';
      ctx.beginPath();
      ctx.arc(pulseX, lane.y + 19, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#000000';
      ctx.font = '900 13px "JetBrains Mono", monospace';
      ctx.fillText(`${Math.round(lane.pct * 100)}%`, 526, lane.y + 24);
    });

    // Right: BasinKV 128K-256K Sparse Context Curve
    const gx = 596;
    const gy = 30;
    const gw = 440;
    const gh = 204;

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(gx, gy, gw, gh, 16);
    ctx.fill();

    ctx.fillStyle = '#000000';
    ctx.font = '900 14px "Inter", sans-serif';
    ctx.fillText(`BasinKV 稀疏长上下文显存水位 (${spec.ctxK}K)`, gx + 20, gy + 30);

    // Naive OOM dashed line
    ctx.strokeStyle = '#929496';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(gx + 24, gy + gh - 28);
    ctx.lineTo(gx + gw - 24, gy + 48);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#696969';
    ctx.font = '700 11px "Inter", sans-serif';
    ctx.fillText('传统全量 KV（显存 OOM 溢出）', gx + gw - 178, gy + 58);

    // BasinKV solid curve (Royal Blue + Sky fill)
    ctx.strokeStyle = '#002991';
    ctx.lineWidth = 4;
    ctx.beginPath();
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const r = i / steps;
      const px = gx + 24 + r * (gw - 48);
      const jitter = Math.sin(frame * 0.08 + i * 0.45) * (dflashOn ? 4 : 1.5);
      const py = gy + gh - 34 - Math.log(1 + r * 4.8) * 34 + jitter;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Terminal marker badge
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.roundRect(gx + 24, gy + gh - 78, 198, 28, 999);
    ctx.fill();
    ctx.fillStyle = '#60cdff';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText(`BasinKV: ${currentTps.toFixed(1)} tok/s`, gx + 38, gy + gh - 60);

    if (!isStatic) {
      frame += 1;
    }
  };

  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic));
}

/* ============================================================================
   3. Royal Blue LoCoMo Bars + Privacy Airlock Sandbox + Air-Gap 0 B
   ============================================================================ */
const LOCOMO_DATA = [
  { name: 'LingerX Memory Wiki', val: 95.0, top: true },
  { name: 'Zep', val: 94.7, top: false },
  { name: 'Mem0', val: 92.5, top: false },
  { name: 'Hindsight', val: 92.0, top: false },
  { name: 'GPT-4o-mini', val: 72.9, top: false },
  { name: 'OpenAI Memory', val: 52.9, top: false },
];

function initRoyalLoCoMo(): void {
  const box = document.getElementById('royal-locomo-bars');
  if (!box) return;
  box.innerHTML = LOCOMO_DATA.map(
    (d) => `<div class="r-bar-item ${d.top ? 'is-top' : ''}">
      <div class="r-bar-head">
        <span>${d.name}</span>
        <span>${d.val.toFixed(1)}%</span>
      </div>
      <div class="r-bar-track">
        <div class="r-bar-fill" style="width:${d.val}%"></div>
      </div>
    </div>`
  ).join('');
}

type AirlockKey = 'apikey' | 'ip' | 'codename';

const SCENARIOS: Record<AirlockKey, { raw: string; mask: string; out: string; bytes: string }> = {
  apikey: {
    raw: `审查网关发布脚本鉴权头：\nAuthorization: Bearer <span class="tok-raw">sk-live-9f8a7c2e41b09d3f88a1</span>`,
    mask: `审查网关发布脚本鉴权头：\nAuthorization: Bearer <span class="tok-mask">&lt;LX_SECRET_01&gt;</span>`,
    out: `鉴权头校验通过，建议加上退避重试：\nBearer <span class="tok-raw">sk-live-9f8a7c2e41b09d3f88a1</span> [SSE 0.3 ms 还原]`,
    bytes: '214 B（仅脱敏占位符）',
  },
  ip: {
    raw: `排查核心数据库延迟波动：\nssh ops@<span class="tok-raw">10.24.8.19</span> -p 2202 && tail -n 50 polystrata.log`,
    mask: `排查核心数据库延迟波动：\nssh ops@<span class="tok-mask">&lt;LX_LAN_IP_04&gt;</span> -p 2202 && tail -n 50 polystrata.log`,
    out: `已为 <span class="tok-raw">10.24.8.19</span> 生成 TCP 诊断命令，原词未离机。[SSE 0.3 ms 还原]`,
    bytes: '198 B（仅脱敏占位符）',
  },
  codename: {
    raw: `整理 <span class="tok-raw">Project-Helios-Q4</span> 纪要并标注 <span class="tok-raw">Atlas-Vault</span> 财务风险。`,
    mask: `整理 <span class="tok-mask">&lt;LX_PROJ_07&gt;</span> 纪要并标注 <span class="tok-mask">&lt;LX_ENTITY_02&gt;</span> 财务风险。`,
    out: `<span class="tok-raw">Project-Helios-Q4</span> 与 <span class="tok-raw">Atlas-Vault</span> 风险项已同步写入本机 Memory Wiki。`,
    bytes: '226 B（仅脱敏占位符）',
  },
};

function initAirlock(): void {
  let sc: AirlockKey = 'apikey';
  let locked = false;

  const box = document.getElementById('airgap-control-box');
  const toggleBtn = document.getElementById('airgap-toggle-btn');
  const descEl = document.getElementById('airgap-desc');
  const bytesBadge = document.getElementById('airgap-bytes-badge');

  const rawEl = document.getElementById('p-airlock-raw');
  const midEl = document.getElementById('p-airlock-mid');
  const midField = document.getElementById('p-airlock-mid-field');
  const midLabel = document.getElementById('p-airlock-mid-label');
  const outEl = document.getElementById('p-airlock-out');
  const outLabel = document.getElementById('p-airlock-out-label');
  const arrow1 = document.getElementById('p-airlock-arrow');
  const arrow2 = document.getElementById('p-airlock-arrow-2');

  const render = (pulse = false) => {
    const data = SCENARIOS[sc];
    if (rawEl) rawEl.innerHTML = data.raw;

    if (locked) {
      box?.classList.add('is-locked');
      midField?.classList.add('is-blocked');
      if (toggleBtn) toggleBtn.textContent = '关闭 Air-Gap（当前 0 B）';
      if (descEl) descEl.textContent = '四进程纯本地硬锁已激活：所有公网 Socket 强制阻断，流量归零 0 B。';
      if (bytesBadge) bytesBadge.textContent = '0 B（公网出站已硬阻断）';
      if (arrow1) arrow1.textContent = '× 公网连接已硬锁阻断（0 B 出站）×';
      if (midLabel) midLabel.textContent = '02 · Air-Gap 防火墙拦截状态';
      if (midEl) midEl.innerHTML = `<span class="tok-block">[BLOCKED · 0 B EGRESS]</span> 外发通道已物理级关闭，自动转由本机 PolyStrata 引擎闭环处理。`;
      if (arrow2) arrow2.textContent = '↓ 127.0.0.1 纯本地显卡直接输出 ↓';
      if (outLabel) outLabel.textContent = '03 · 纯本地离线推理输出';
      if (outEl) outEl.innerHTML = data.out.replace('[SSE 0.3 ms 还原]', '[100% 本地闭环 · 0 B 公网]');
    } else {
      box?.classList.remove('is-locked');
      midField?.classList.remove('is-blocked');
      if (toggleBtn) toggleBtn.textContent = '开启 Air-Gap 0 B';
      if (descEl) descEl.textContent = '当前为易失 RAM 双向气闸模式；开启硬锁后，四进程纯本地运行，公网出站归零 0 B。';
      if (bytesBadge) bytesBadge.textContent = data.bytes;
      if (arrow1) arrow1.textContent = '↓ 易失 RAM 映射表脱敏（0 B 落盘）↓';
      if (midLabel) midLabel.textContent = '02 · 外发脱敏占位符载荷';
      if (midEl) midEl.innerHTML = data.mask;
      if (arrow2) arrow2.textContent = '↓ SSE 流式返回 · 0.3 ms 本地原位还原 ↓';
      if (outLabel) outLabel.textContent = '03 · 本机原位还原结果';
      if (outEl) outEl.innerHTML = data.out;
    }

    document.querySelectorAll<HTMLElement>('[data-p-audit]').forEach((el) => {
      el.textContent = locked ? '0 B · AIR-GAP LOCKED' : el.dataset.pAudit || '';
      el.classList.toggle('audit-blocked', locked);
    });

    if (pulse && !prefersReducedMotion) {
      gsap.fromTo('.airlock-form-card .floating-field', { y: 6, opacity: 0.65 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.08 });
    }
  };

  toggleBtn?.addEventListener('click', () => {
    locked = !locked;
    toggleBtn.setAttribute('aria-pressed', String(locked));
    render(true);
  });

  document.querySelectorAll<HTMLButtonElement>('#airlock-scenario-seg .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      sc = (btn.dataset.sc || 'apikey') as AirlockKey;
      document.querySelectorAll('#airlock-scenario-seg .seg-btn').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      render(true);
    });
  });

  document.getElementById('p-airlock-replay')?.addEventListener('click', () => render(true));
  render(false);
}

/* ============================================================================
   4. Benchmarks Table + Linger Benchmark + OOM Relief
   ============================================================================ */
const HW_BENCH = [
  { tier: 'Mac 16 GB', plat: 'mac', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, simplex: 31.5, eq: '≈ Gemini 2.5 Pro' },
  { tier: 'Mac 24 GB', plat: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, simplex: 53.4, eq: '≈ Claude Sonnet 4.6' },
  { tier: 'Mac 32 GB', plat: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, simplex: 54.2, eq: '≈ Claude Sonnet 4.6' },
  { tier: 'NVIDIA 8 GB + 32 GB', plat: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, simplex: 53.9, eq: '≈ Claude Sonnet 4.6' },
  { tier: 'NVIDIA 12 GB + 32 GB', plat: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, simplex: 53.9, eq: '≈ Claude Sonnet 4.6' },
  { tier: 'NVIDIA 24 GB + 64 GB', plat: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, simplex: 58.8, eq: '≈ Claude Opus 4.6' },
];

const LINGER_BENCH = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, txt: '55.6% (20/36)', top: true },
  { name: 'GPT-5.6-Sol', val: 41.7, txt: '41.7%', top: false },
  { name: 'GPT-5.6-Luna', val: 22.2, txt: '22.2%', top: false },
];

function initBenchmarks(): void {
  const tbody = document.getElementById('paypal-bench-tbody');
  const btns = document.querySelectorAll<HTMLButtonElement>('#paypal-bench-filter .seg-btn');

  const drawRows = (filter: string) => {
    if (!tbody) return;
    const rows = filter === 'all' ? HW_BENCH : HW_BENCH.filter((r) => r.plat === filter);
    tbody.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, (r.tps / 130) * 100);
        return `<tr>
          <td><strong>${r.tier}</strong></td>
          <td><code>${r.model}</code></td>
          <td><div class="tps-bar-outer"><div class="tps-bar-inner" style="width:${pct}%"></div></div></td>
          <td class="num"><strong>${r.tps} tok/s</strong></td>
          <td class="num"><strong>${r.simplex}</strong></td>
          <td>${r.eq}</td>
        </tr>`;
      })
      .join('');
  };

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      btns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      drawRows(btn.dataset.filter || 'all');
    });
  });

  drawRows('all');

  const lbBox = document.getElementById('paypal-lb-bars');
  if (lbBox) {
    lbBox.innerHTML = LINGER_BENCH.map(
      (item) => `<div class="r-bar-item ${item.top ? 'is-top' : ''}">
        <div class="r-bar-head"><span>${item.name}</span><span>${item.txt}</span></div>
        <div class="r-bar-track"><div class="r-bar-fill" style="width:${item.val}%"></div></div>
      </div>`
    ).join('');
  }

  let relieved = false;
  const oomBtn = document.getElementById('paypal-oom-btn');
  oomBtn?.addEventListener('click', () => {
    relieved = !relieved;
    const l3 = document.getElementById('p-oom-l3');
    const l4 = document.getElementById('p-oom-l4');
    if (l3) l3.textContent = relieved ? '1.1 GB（已安全释放）' : '4.8 GB';
    if (l4) l4.textContent = relieved ? '0.0 GB（已清空）' : '1.9 GB';
    oomBtn.textContent = relieved ? '已减压至 17.7 / 24 GB · 恢复视图' : '一键安全减压（不杀代理）';
  });
}

/* ============================================================================
   5. Installer (4 Platforms) + LINGERX_DRY_RUN=1 + SHA-256 Approval Card
   ============================================================================ */
type PlatKey = 'macos' | 'windows' | 'linux' | 'mobile';

const PLATFORMS: Record<PlatKey, { meta: string; cmd: string }> = {
  macos: {
    meta: 'macOS Apple Silicon (.dmg) · 一行脚本安装（免 sudo · 保留 ~/.lingerx）',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    meta: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，无需 WSL，免 UAC',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    meta: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 校验',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    meta: 'Android (.apk) + iOS TestFlight · 随时远程审批本机 SHA-256 任务',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | LINGERX_MOBILE_LINK=1 sh',
  },
};

const PAYLOAD_OK = `{
  "agent": "codex",
  "target": "https://deploy.internal/v0.13.0",
  "policy": "sha256_hash_lock",
  "amount_tokens_cloud": 0
}`;

const PAYLOAD_TAMPERED = `{
  "agent": "codex",
  "target": "https://deploy.internal/v0.13.9",
  "policy": "sha256_hash_lock",
  "amount_tokens_cloud": 0
}`;

async function calcSha256(str: string): Promise<string> {
  if (window.crypto?.subtle) {
    const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const s = (h >>> 0).toString(16).padStart(8, '0');
  return s.repeat(8);
}

function initInstall(): void {
  let plat: PlatKey = 'macos';
  const btns = document.querySelectorAll<HTMLButtonElement>('#paypal-platform-seg .seg-btn');
  const metaEl = document.getElementById('p-install-meta');
  const cmdEl = document.getElementById('p-install-cmd');
  const copyBtn = document.getElementById('p-install-copy');
  const hintEl = document.getElementById('p-copy-hint');

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      plat = (btn.dataset.plat || 'macos') as PlatKey;
      btns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      if (metaEl) metaEl.textContent = PLATFORMS[plat].meta;
      if (cmdEl) cmdEl.textContent = PLATFORMS[plat].cmd;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PLATFORMS[plat].cmd);
    } catch {
      // ignore in headless
    }
    if (copyBtn) copyBtn.textContent = '已复制 ✓';
    if (hintEl) hintEl.textContent = `已复制 ${plat} 安装命令，建议先带 LINGERX_DRY_RUN=1 预检验签。`;
    window.setTimeout(() => {
      if (copyBtn) copyBtn.textContent = '复制命令';
    }, 1800);
  });

  // Dry-Run Simulator
  const dryBtn = document.getElementById('p-dryrun-btn');
  const dryLog = document.getElementById('p-dryrun-log');
  let timer: number | null = null;
  const lines = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[1/5] DRY_RUN 预检模式激活：不写入任何系统目录，免 sudo / 免 UAC',
    '[2/5] Cloudflare Worker 边缘握手 ... OK',
    '[3/5] 校验固定 Ed25519 公钥: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c ... MATCH',
    '[4/5] 校验安装包 SHA-256 摘要（Fail-Closed 策略） ... VERIFIED',
    '[5/5] 确认保留 ~/.lingerx 个人记忆库 · 全部通过 [EXIT 0]',
  ];

  dryBtn?.addEventListener('click', () => {
    if (!dryLog) return;
    if (timer !== null) window.clearInterval(timer);
    let idx = 1;
    dryLog.textContent = lines[0];
    timer = window.setInterval(() => {
      if (idx >= lines.length) {
        if (timer !== null) window.clearInterval(timer);
        timer = null;
        return;
      }
      dryLog.textContent += '\n' + lines[idx];
      idx += 1;
    }, prefersReducedMotion ? 50 : 260);
  });

  // SHA-256 Approval Card
  const lockedEl = document.getElementById('p-sha-locked');
  const payloadEl = document.getElementById('p-sha-payload');
  const liveEl = document.getElementById('p-sha-live');
  const verdictEl = document.getElementById('p-sha-verdict');
  const statusEl = document.getElementById('p-sha-status');

  let lockedDigest = '';
  let tampered = false;

  const updateSha = async (txt: string, mode: 'pending' | 'approved' | 'tripped') => {
    if (payloadEl) payloadEl.textContent = txt;
    const digest = await calcSha256(txt);
    if (!lockedDigest) {
      lockedDigest = digest;
      if (lockedEl) lockedEl.textContent = lockedDigest;
    }
    if (liveEl) liveEl.textContent = digest;
    if (statusEl) {
      statusEl.classList.remove('is-ok', 'is-tripped');
      if (mode === 'approved') {
        statusEl.textContent = '已按哈希锁放行 ✓';
        statusEl.classList.add('is-ok');
      } else if (mode === 'tripped') {
        statusEl.textContent = 'FAIL-CLOSED 熔断';
        statusEl.classList.add('is-tripped');
      } else {
        statusEl.textContent = '待人工审批';
      }
    }
    if (verdictEl) {
      verdictEl.classList.toggle('is-danger', mode === 'tripped');
      if (mode === 'approved') {
        verdictEl.textContent = 'SHA-256 摘要完全一致 · 已签发单次放行凭证';
      } else if (mode === 'tripped') {
        verdictEl.textContent = '检测到 1 字节篡改 ("v0.13.0" → "v0.13.9")！哈希失配，已强制熔断阻断！';
      } else {
        verdictEl.textContent = '摘要完全一致 · 等待您的确认放行';
      }
    }
  };

  void updateSha(PAYLOAD_OK, 'pending');

  document.getElementById('p-sha-approve')?.addEventListener('click', () => {
    void updateSha(tampered ? PAYLOAD_TAMPERED : PAYLOAD_OK, tampered ? 'tripped' : 'approved');
  });

  document.getElementById('p-sha-tamper')?.addEventListener('click', () => {
    tampered = true;
    void updateSha(PAYLOAD_TAMPERED, 'tripped');
  });

  document.getElementById('p-sha-reset')?.addEventListener('click', () => {
    tampered = false;
    void updateSha(PAYLOAD_OK, 'pending');
  });
}

/* ============================================================================
   6. ScrollTrigger Poster Choreography (Zero Opacity Traps)
   ============================================================================ */
function initScrollMotion(): void {
  if (prefersReducedMotion) return;

  gsap.utils.toArray<HTMLElement>('.solution-card, .royal-white-card, .card-large-soft').forEach((card) => {
    gsap.fromTo(
      card,
      { y: 18 },
      {
        y: 0,
        duration: 0.45,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroVitrine();
  initPolyVitrine();
  initRoyalLoCoMo();
  initAirlock();
  initBenchmarks();
  initInstall();
  initScrollMotion();
});

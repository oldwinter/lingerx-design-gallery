import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. Hero Canvas 2D — Herdr-Core Multi-Agent Pull-Request Pipeline Visualizer
   ========================================================================== */
function initHeroCanvas(): void {
  const canvas = document.getElementById('hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = 600;
  const H = 390;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);

  const lanes = [
    { name: 'Claude Code', branch: 'feat/polystrata-moe', color: '#1868db', y: 78, status: 'MERGE CHECK PASS', tok: '45.5 tok/s' },
    { name: 'Codex', branch: 'fix/basinkv-256k', color: '#1558bc', y: 152, status: 'L1 KEEPALIVE OK', tok: '128.5 tok/s' },
    { name: 'Pi Agent', branch: 'wiki/locomo-95', color: '#5b7f24', y: 226, status: 'SYNCED MARKDOWN', tok: '95.0% HIT' },
    { name: 'Antigravity', branch: 'sec/airlock-ram', color: '#101214', y: 300, status: 'SHA-256 LOCKED', tok: '0 B LEAK' },
  ];

  const packets = Array.from({ length: 14 }, (_, i) => ({
    lane: i % lanes.length,
    x: 150 + ((i * 73) % 320),
    speed: 0.8 + (i % 4) * 0.35,
    size: 5 + (i % 3),
  }));

  let tick = 0;

  function draw(isStatic = true): void {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    // Subtle crisp engineering grid (flat Bitbucket lines, no glow)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#f0f1f2';
    ctx.lineWidth = 1;
    for (let x = 24; x < W; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }

    // Header bar inside canvas
    ctx.fillStyle = '#101214';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText('PIPELINE STAGE · LOCAL ORCHESTRATION GRAPH', 20, 28);
    ctx.fillStyle = '#1868db';
    ctx.fillText('L2 RESUME READY', 464, 28);

    // Main vertical trunk line (Bitbucket git graph motif)
    ctx.strokeStyle = '#1868db';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(42, 48);
    ctx.lineTo(42, 344);
    ctx.stroke();

    // Right merge bus
    ctx.strokeStyle = '#dddee1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(468, 58);
    ctx.lineTo(468, 332);
    ctx.stroke();

    lanes.forEach((lane, idx) => {
      // Branch curve from trunk
      ctx.strokeStyle = lane.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(42, lane.y - 18);
      ctx.bezierCurveTo(42, lane.y, 68, lane.y, 134, lane.y);
      ctx.lineTo(468, lane.y);
      ctx.stroke();

      // Trunk commit node
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = lane.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(42, lane.y - 18, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Agent pill badge
      ctx.fillStyle = '#f8f8f8';
      ctx.strokeStyle = '#b7b9be';
      ctx.lineWidth = 1;
      ctx.fillRect(62, lane.y - 22, 134, 44);
      ctx.strokeRect(62, lane.y - 22, 134, 44);

      ctx.fillStyle = '#101214';
      ctx.font = '700 12px "Inter", sans-serif';
      ctx.fillText(lane.name, 72, lane.y - 4);
      ctx.fillStyle = '#505258';
      ctx.font = '400 10.5px "JetBrains Mono", monospace';
      ctx.fillText(lane.branch, 72, lane.y + 13);

      // Merge check node on right
      const pulse = REDUCED_MOTION ? 0 : Math.sin(tick * 0.06 + idx * 1.4) * 2.5;
      ctx.fillStyle = '#eaf4dc';
      ctx.beginPath();
      ctx.arc(468, lane.y, 10 + pulse * 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#5b7f24';
      ctx.beginPath();
      ctx.arc(468, lane.y, 6, 0, Math.PI * 2);
      ctx.fill();

      // Right status readout
      ctx.fillStyle = '#101214';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(lane.tok, 488, lane.y - 3);
      ctx.fillStyle = '#5b7f24';
      ctx.font = '600 9.5px "Inter", sans-serif';
      ctx.fillText(lane.status, 488, lane.y + 12);
    });

    // Moving token packets along pipeline rails
    packets.forEach((p) => {
      const lane = lanes[p.lane];
      if (!REDUCED_MOTION) {
        p.x += p.speed;
        if (p.x > 456) p.x = 200;
      }
      ctx.fillStyle = lane.color;
      ctx.fillRect(p.x - p.size, lane.y - p.size / 2, p.size * 2, p.size);
    });

    // Bottom Memory Bar (split high-contrast labels so nothing washes out)
    ctx.fillStyle = '#e9f2fe';
    ctx.fillRect(20, 348, 560, 28);
    ctx.fillStyle = '#1868db';
    const barW = 368 + (REDUCED_MOTION ? 0 : Math.sin(tick * 0.04) * 14);
    ctx.fillRect(20, 348, barW, 28);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText('24 GB 内存四级进程归因 · VRAM 热专家 68%', 30, 366);
    ctx.fillStyle = '#091e42';
    ctx.textAlign = 'right';
    ctx.fillText('RAM 24% · 0 OOM ✓', 570, 366);
    ctx.textAlign = 'left';

    if (!isStatic) {
      tick += 1;
    }
  }

  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic));
}

/* ==========================================================================
   2. Module 1: PolyStrata MoE + BasinKV 4-Tier Interactive Canvas
   ========================================================================== */
interface PolyConfig {
  toks: string;
  model: string;
  ctx: string;
  hot: string;
  warm: string;
  cold: string;
  note: string;
  hotRatio: number;
  warmRatio: number;
  coldRatio: number;
  speedFactor: number;
  curvePeak: number;
  boostLabel: string;
}

const POLY_CONFIGS: Record<string, PolyConfig> = {
  '8gb': {
    toks: '82–94 tok/s',
    model: 'Qwen4-35B-A3B',
    ctx: '128K BasinKV 稀疏',
    hot: '6.4 GB VRAM 热专家',
    warm: '14.2 GB RAM 协同',
    cold: 'NVMe 按需零阻塞调入',
    note: '消费级 8 GB 显存飙至 82–94 tok/s @ 128K，BasinKV 精准剪枝冷上下文。',
    hotRatio: 0.56,
    warmRatio: 0.30,
    coldRatio: 0.14,
    speedFactor: 1.0,
    curvePeak: 0.62,
    boostLabel: '128K SPARSE KV',
  },
  '12gb': {
    toks: '45.5 tok/s',
    model: 'Qwen3.8-Flash-Next (125B)',
    ctx: '125B Claude 级本地旗舰',
    hot: '10.8 GB RTX 3060 VRAM',
    warm: '46.0 GB 系统 RAM 温池',
    cold: 'NVMe 冷专家动态预取',
    note: 'RTX 3060 12 GB + 64 GB RAM 跑动 125B 旗舰模型，零云端 Token 费（¥0.00）。',
    hotRatio: 0.42,
    warmRatio: 0.43,
    coldRatio: 0.15,
    speedFactor: 0.85,
    curvePeak: 0.78,
    boostLabel: '125B MOE ACTIVE',
  },
  '24gb': {
    toks: '131–191 tok/s (DFlash2 399)',
    model: 'Qwen4-35B-A3B + DFlash2',
    ctx: '256K 稀疏 + 投机解码',
    hot: '21.6 GB RTX 4090 D VRAM',
    warm: '28.0 GB RAM 协同',
    cold: 'NVMe 零阻塞冷备',
    note: 'RTX 4090 D 24 GB 飙至 131–191 tok/s @ 256K，开启 DFlash2 峰值 399 tok/s。',
    hotRatio: 0.76,
    warmRatio: 0.18,
    coldRatio: 0.06,
    speedFactor: 1.9,
    curvePeak: 0.94,
    boostLabel: 'DFLASH2 399 TOK/S',
  },
  m5: {
    toks: '105 tok/s',
    model: 'Qwen4-35B-A3B Unified',
    ctx: '256K 统一内存直通',
    hot: '统一高带宽 GPU 池 78%',
    warm: '共享系统内存零拷贝 18%',
    cold: 'SSD 极速冷备 4%',
    note: 'Apple M5 Ultra 统一内存架构稳定输出 105 tok/s @ 256K，零 PCIe 拷贝开销。',
    hotRatio: 0.78,
    warmRatio: 0.18,
    coldRatio: 0.04,
    speedFactor: 1.45,
    curvePeak: 0.86,
    boostLabel: 'UNIFIED 256K',
  },
};

function initPolystrata(): void {
  const canvas = document.getElementById('poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = 1120;
  const H = 330;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);

  let currentKey = '8gb';
  let cfg = POLY_CONFIGS[currentKey];
  let animHot = cfg.hotRatio;
  let animWarm = cfg.warmRatio;
  let animCold = cfg.coldRatio;
  let tick = 0;

  const tokens = Array.from({ length: 24 }, (_, i) => ({
    tier: i % 3,
    x: (i * 41) % 520,
    yOff: ((i % 5) - 2) * 5,
  }));

  const elToks = document.getElementById('poly-toks');
  const elModel = document.getElementById('poly-model');
  const elCtx = document.getElementById('poly-ctx');
  const elHot = document.getElementById('poly-hot');
  const elWarm = document.getElementById('poly-warm');
  const elCold = document.getElementById('poly-cold');
  const elNote = document.getElementById('poly-note');

  function applyDom(c: PolyConfig): void {
    if (elToks) elToks.textContent = c.toks;
    if (elModel) elModel.textContent = c.model;
    if (elCtx) elCtx.textContent = c.ctx;
    if (elHot) elHot.textContent = c.hot;
    if (elWarm) elWarm.textContent = c.warm;
    if (elCold) elCold.textContent = c.cold;
    if (elNote) elNote.textContent = c.note;
  }

  document.querySelectorAll<HTMLButtonElement>('[data-poly]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.poly || '8gb';
      if (!POLY_CONFIGS[k]) return;
      currentKey = k;
      cfg = POLY_CONFIGS[k];
      document.querySelectorAll<HTMLButtonElement>('[data-poly]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      applyDom(cfg);
      if (REDUCED_MOTION) {
        animHot = cfg.hotRatio;
        animWarm = cfg.warmRatio;
        animCold = cfg.coldRatio;
        draw();
      }
    });
  });

  applyDom(cfg);

  function draw(isStatic = true): void {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    // Smooth interpolation of tier ratios
    animHot += (cfg.hotRatio - animHot) * 0.1;
    animWarm += (cfg.warmRatio - animWarm) * 0.1;
    animCold += (cfg.coldRatio - animCold) * 0.1;

    // LEFT ZONE: 3-Tier PolyStrata MoE Pipelines (x: 16..620)
    ctx.fillStyle = '#101214';
    ctx.font = '700 13px "Inter", sans-serif';
    ctx.fillText('POLYSTRATA 三级专家路由管线（HOT / WARM / COLD）', 18, 26);

    const tiers = [
      { label: 'HOT · GPU VRAM', color: '#1868db', bg: '#e9f2fe', ratio: animHot, y: 52 },
      { label: 'WARM · SYSTEM RAM', color: '#5b7f24', bg: '#eaf4dc', ratio: animWarm, y: 142 },
      { label: 'COLD · NVME PREFETCH', color: '#1c2b42', bg: '#f0f1f2', ratio: animCold, y: 232 },
    ];

    tiers.forEach((t) => {
      // Pipe container
      ctx.fillStyle = t.bg;
      ctx.strokeStyle = '#dddee1';
      ctx.lineWidth = 1;
      ctx.fillRect(18, t.y, 586, 66);
      ctx.strokeRect(18, t.y, 586, 66);

      // Left label box
      ctx.fillStyle = t.color;
      ctx.fillRect(18, t.y, 174, 66);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 11.5px "JetBrains Mono", monospace';
      ctx.fillText(t.label, 30, t.y + 28);
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.fillText(`${Math.round(t.ratio * 100)}% 负载权重`, 30, t.y + 50);

      // Expert slots (8 blocks)
      const activeSlots = Math.max(1, Math.round(t.ratio * 8));
      for (let s = 0; s < 8; s++) {
        const sx = 208 + s * 46;
        const isActive = s < activeSlots;
        ctx.fillStyle = isActive ? t.color : '#ffffff';
        ctx.strokeStyle = isActive ? t.color : '#b7b9be';
        ctx.lineWidth = 1.2;
        ctx.fillRect(sx, t.y + 14, 38, 38);
        ctx.strokeRect(sx, t.y + 14, 38, 38);
        ctx.fillStyle = isActive ? '#ffffff' : '#505258';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText(`E${s + 1}`, sx + 11, t.y + 37);
      }
    });

    // Moving token squares over active lanes
    tokens.forEach((tk) => {
      if (!REDUCED_MOTION) {
        tk.x = (tk.x + (2.4 - tk.tier * 0.5) * cfg.speedFactor) % 380;
      }
      const ty = tiers[tk.tier].y + 33 + tk.yOff;
      ctx.fillStyle = tk.tier === 0 ? '#d3f1a7' : '#101214';
      ctx.fillRect(204 + tk.x, ty, 8, 4);
    });

    // Divider
    ctx.strokeStyle = '#dddee1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(632, 16);
    ctx.lineTo(632, 314);
    ctx.stroke();

    // RIGHT ZONE: BasinKV Sparse Context Curve (x: 654..1100)
    ctx.fillStyle = '#101214';
    ctx.font = '700 13px "Inter", sans-serif';
    ctx.fillText('BASINKV 稀疏长上下文显存卸载曲线', 654, 26);

    // Badge
    ctx.fillStyle = '#1868db';
    ctx.fillRect(946, 10, 152, 24);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText(cfg.boostLabel, 956, 26);

    // Chart area
    const gx = 666;
    const gy = 54;
    const gw = 432;
    const gh = 220;

    ctx.fillStyle = '#fafbfc';
    ctx.strokeStyle = '#dddee1';
    ctx.fillRect(gx, gy, gw, gh);
    ctx.strokeRect(gx, gy, gw, gh);

    // Grid lines
    ctx.strokeStyle = '#eceef1';
    for (let i = 1; i < 4; i++) {
      const y = gy + (gh / 4) * i;
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx + gw, y);
      ctx.stroke();
    }

    // Naive full-KV OOM curve (dashed grey/red)
    ctx.strokeStyle = '#de350b';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, gy + gh - 14);
    ctx.lineTo(gx + gw * 0.65, gy + 16);
    ctx.lineTo(gx + gw, gy + 8);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#de350b';
    ctx.font = '600 11px "Inter", sans-serif';
    ctx.fillText('传统全量 KV Cache (易 OOM)', gx + 170, gy + 24);

    // BasinKV Sparse Curve (solid Bitbucket Blue + lime fill)
    ctx.beginPath();
    ctx.moveTo(gx, gy + gh - 18);
    for (let x = 0; x <= gw; x += 8) {
      const t = x / gw;
      const wave = REDUCED_MOTION ? 0 : Math.sin(t * 10 + tick * 0.08) * 3;
      const yVal = gy + gh - 24 - (Math.log1p(t * 4) / Math.log(5)) * (gh * 0.54 * cfg.curvePeak) + wave;
      ctx.lineTo(gx + x, yVal);
    }
    ctx.strokeStyle = '#1868db';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Fill under BasinKV curve
    ctx.lineTo(gx + gw, gy + gh);
    ctx.lineTo(gx, gy + gh);
    ctx.closePath();
    ctx.fillStyle = 'rgba(24, 104, 219, 0.12)';
    ctx.fill();

    ctx.fillStyle = '#1868db';
    ctx.font = '700 12px "Inter", sans-serif';
    ctx.fillText('BasinKV 稀疏卸载（稳定 128K–256K）', gx + 16, gy + gh - 16);

    // X-axis labels
    ctx.fillStyle = '#505258';
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ['0K', '64K', '128K', '192K', '256K'].forEach((lbl, idx) => {
      ctx.fillText(lbl, gx + idx * (gw / 4) - (idx === 4 ? 28 : 0), gy + gh + 20);
    });

    if (!isStatic) {
      tick += 1;
    }
  }

  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic));
}

/* ==========================================================================
   3. Module 2: Privacy Airlock — Volatile RAM Redaction + Air-Gap 0 B Switch
   ========================================================================== */
interface AirlockScene {
  rawHtml: string;
  maskedHtml: string;
  restoredHtml: string;
  blockedHtml: string;
}

const AIRLOCK_SCENES: Record<string, AirlockScene> = {
  apikey: {
    rawHtml:
      'POST /v1/agents/sync\nAuthorization: Bearer <span class="bb-mark-secret">sk-live-9f8a2c71e4b03d99</span>\nPrompt: 请检查核心支付服务鉴权中间件是否泄漏旧密钥。',
    maskedHtml:
      'POST /v1/agents/sync\nAuthorization: Bearer <span class="bb-mark-token">[AIRLOCK_SECRET_01]</span>\nPrompt: 请检查核心支付服务鉴权中间件是否泄漏旧密钥。',
    restoredHtml:
      'SSE 还原结果：\n已定位旧密钥 <span class="bb-mark-restored">sk-live-9f8a2c71e4b03d99</span> 位于 auth.ts:42，\n建议切换为 Fill-Not-Reveal 凭据金库注入。',
    blockedHtml:
      '[AIR-GAP 0 B HARD LOCK ENGAGED]\n外网 Socket 已熔断 · 出站字节数：0 B\n已无缝路由至本地 PolyStrata (Qwen4-35B-A3B) 处理。',
  },
  ip: {
    rawHtml:
      'kubectl --context prod-east logs deploy/ledger\nHost: <span class="bb-mark-secret">10.24.8.19</span>:8443\nPrompt: 诊断内网账本集群 TLS 握手超时与重试风暴。',
    maskedHtml:
      'kubectl --context prod-east logs deploy/ledger\nHost: <span class="bb-mark-token">[AIRLOCK_IPV4_01]</span>:8443\nPrompt: 诊断内网账本集群 TLS 握手超时与重试风暴。',
    restoredHtml:
      'SSE 还原结果：\n建议对 <span class="bb-mark-restored">10.24.8.19</span>:8443 启用指数退避与连接池复用，\n预计降低 62% 握手延迟。',
    blockedHtml:
      '[AIR-GAP 0 B HARD LOCK ENGAGED]\n四进程纯本地闭环生效 · 公网出站：0 B\n内网拓扑 10.24.8.19 零字节离开本机内存。',
  },
  codename: {
    rawHtml:
      'git diff main..release/q4\nProject: <span class="bb-mark-secret">PROJECT-HELIOS-ZERO</span>\nPrompt: 汇总本季度合并请求并生成 Memory Wiki 周报。',
    maskedHtml:
      'git diff main..release/q4\nProject: <span class="bb-mark-token">[AIRLOCK_CODENAME_01]</span>\nPrompt: 汇总本季度合并请求并生成 Memory Wiki 周报。',
    restoredHtml:
      'SSE 还原结果：\n<span class="bb-mark-restored">PROJECT-HELIOS-ZERO</span> 周报已写入\n~/.lingerx/memory-wiki/weekly-q4.md。',
    blockedHtml:
      '[AIR-GAP 0 B HARD LOCK ENGAGED]\n公网出站已硬阻断 · 0 B 发送\n项目代号仅在本地纯文本 Markdown 知识图谱中流转。',
  },
};

function initAirlock(): void {
  let sceneKey = 'apikey';
  let airgapLocked = false;

  const elRaw = document.getElementById('airlock-raw');
  const elMasked = document.getElementById('airlock-masked');
  const elRestored = document.getElementById('airlock-restored');
  const elCloudPane = document.getElementById('airlock-cloud-pane');
  const elCloudTitle = document.getElementById('airlock-cloud-title');
  const elCloudChip = document.getElementById('airlock-cloud-chip');
  const elConn = document.getElementById('airlock-connector');
  const elPipeLbl = document.getElementById('airlock-pipe-label');
  const elMeter = document.getElementById('airgap-meter');
  const elToggle = document.getElementById('airgap-toggle');
  const elToggleLbl = document.getElementById('airgap-label');
  const elProcStatus = document.getElementById('airgap-proc-status');

  function render(): void {
    const s = AIRLOCK_SCENES[sceneKey];
    if (!s) return;
    if (elRaw) elRaw.innerHTML = s.rawHtml;
    if (elMasked) elMasked.innerHTML = airgapLocked ? s.blockedHtml : s.maskedHtml;
    if (elRestored) elRestored.innerHTML = s.restoredHtml;

    elCloudPane?.classList.toggle('is-blocked', airgapLocked);
    elConn?.classList.toggle('is-blocked', airgapLocked);
    elToggle?.classList.toggle('is-locked', airgapLocked);
    elToggle?.setAttribute('aria-pressed', String(airgapLocked));
    elMeter?.classList.toggle('is-locked', airgapLocked);

    if (elCloudTitle) {
      elCloudTitle.textContent = airgapLocked
        ? '公网出站已硬阻断（Air-Gap 0 B）'
        : '出站云端载荷（占位符隔离）';
    }
    if (elCloudChip) {
      elCloudChip.textContent = airgapLocked ? '0 B BLOCKED' : 'MASKED';
    }
    if (elPipeLbl) {
      elPipeLbl.textContent = airgapLocked ? '已断开' : 'RAM 脱敏';
    }
    if (elMeter) {
      elMeter.textContent = airgapLocked
        ? 'Air-Gap 已锁定：公网出站 0 B'
        : '出站载荷：已脱敏占位符 (0 原词)';
    }
    if (elToggleLbl) {
      elToggleLbl.textContent = airgapLocked ? 'Air-Gap 0 B 硬锁：开' : 'Air-Gap 0 B 硬锁：关';
    }
    if (elProcStatus) {
      elProcStatus.textContent = airgapLocked
        ? '当前状态：四进程纯本地离线（0 B 出站）'
        : '当前状态：易失 RAM 双向脱敏协同中';
    }
  }

  document.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sceneKey = btn.dataset.scene || 'apikey';
      document.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      render();
    });
  });

  elToggle?.addEventListener('click', () => {
    airgapLocked = !airgapLocked;
    render();
  });

  render();
}

/* ==========================================================================
   4. Module 3: 6-Tier Verified Hardware Benchmarks Table
   ========================================================================== */
interface BenchmarkRow {
  platform: 'mac' | 'nvidia';
  tier: string;
  model: string;
  speed: number;
  speedLabel: string;
  simplex: string;
  equiv: string;
}

const BENCHMARKS: BenchmarkRow[] = [
  { platform: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, speedLabel: '41 tok/s', simplex: '31.5', equiv: '≈ Gemini 2.5 Pro' },
  { platform: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, speedLabel: '29.9 tok/s', simplex: '53.4', equiv: '≈ Claude Sonnet 4.6' },
  { platform: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, speedLabel: '30 tok/s', simplex: '54.2', equiv: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, speedLabel: '50 tok/s', simplex: '53.9', equiv: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, speedLabel: '68 tok/s', simplex: '53.9', equiv: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, speedLabel: '128.5 tok/s', simplex: '58.8', equiv: '≈ Claude Opus 4.6' },
];

function initBenchmarks(): void {
  const tbody = document.getElementById('bench-tbody');
  const peakEl = document.getElementById('bench-peak-val');

  function render(filter: string): void {
    if (!tbody) return;
    const rows = filter === 'all' ? BENCHMARKS : BENCHMARKS.filter((r) => r.platform === filter);
    const maxSpeed = Math.max(...rows.map((r) => r.speed));
    if (peakEl) peakEl.textContent = String(maxSpeed);

    tbody.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, Math.round((r.speed / 128.5) * 100));
        return `
          <tr>
            <td class="bb-hw-name">${r.tier}</td>
            <td class="bb-mono">${r.model}</td>
            <td>
              <div class="bb-speed-cell">
                <div class="bb-speed-bar-bg"><div class="bb-speed-bar-fill" style="width:${pct}%"></div></div>
                <strong class="bb-mono">${r.speedLabel}</strong>
              </div>
            </td>
            <td class="bb-mono"><strong>${r.simplex}</strong></td>
            <td><span class="bb-tag-chip">${r.equiv}</span></td>
            <td>
              <span class="bb-check-ok">
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <circle cx="8" cy="8" r="8" fill="#5b7f24"/>
                  <path d="M4.5 8.2L7 10.6L11.8 5.6" stroke="#ffffff" stroke-width="1.8" stroke-linecap="square"/>
                </svg>
                ¥0.00 本地实测
              </span>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  document.querySelectorAll<HTMLButtonElement>('[data-hw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.hw || 'all';
      document.querySelectorAll<HTMLButtonElement>('[data-hw]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      render(f);
    });
  });

  document.getElementById('jump-search-btn')?.addEventListener('click', () => {
    document.getElementById('benchmarks')?.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
  });

  render('all');
}

/* ==========================================================================
   5. Module 4: Install Commands, Ed25519 Dry-Run & SHA-256 Payload Hash Lock
   ========================================================================== */
const OS_INSTALLS: Record<string, { label: string; cmd: string }> = {
  macos: {
    label: 'macOS Apple Silicon (.dmg) · 免 sudo · 升级自动保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    label: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    label: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 与 Ed25519 校验',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    label: 'Android (.apk) & iOS TestFlight · 局域网端到端配对本机 LingerX',
    cmd: '# 下载官方签名包：https://lingerx.oldwinter.top/downloads\n# Android: lingerx-v0.13.0-arm64.apk · iOS: TestFlight Beta',
  },
};

const BASE_PAYLOAD =
  '{\n  "action": "git.push",\n  "remote": "origin/release-v0.13.0",\n  "agent": "Claude Code (Herdr-Core)",\n  "files_changed": 4,\n  "airlock_scan": "0_secrets_detected"\n}';

const TAMPERED_PAYLOAD =
  '{\n  "action": "git.push",\n  "remote": "origin/release-v0.13.1",\n  "agent": "Claude Code (Herdr-Core)",\n  "files_changed": 4,\n  "airlock_scan": "0_secrets_detected"\n}';

async function computeSha256Hex(input: string): Promise<string> {
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback when subtle crypto unavailable on insecure origin
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  return (part(h1) + part(h2)).repeat(4);
}

function initInstallAndHashLock(): void {
  let activeOs = 'macos';
  const elLabel = document.getElementById('os-pkg-label');
  const elCmd = document.getElementById('os-cmd-text');
  const copyBtn = document.getElementById('copy-cmd-btn');

  document.querySelectorAll<HTMLButtonElement>('[data-os]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeOs = btn.dataset.os || 'macos';
      document.querySelectorAll<HTMLButtonElement>('[data-os]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      const item = OS_INSTALLS[activeOs];
      if (item && elLabel && elCmd) {
        elLabel.textContent = item.label;
        elCmd.textContent = item.cmd;
      }
      if (copyBtn) copyBtn.textContent = '复制命令';
    });
  });

  copyBtn?.addEventListener('click', () => {
    const text = OS_INSTALLS[activeOs]?.cmd || '';
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1800);
  });

  // Ed25519 Fail-Closed Dry-Run Simulation
  const dryBtn = document.getElementById('dryrun-btn') as HTMLButtonElement | null;
  const dryLog = document.getElementById('dryrun-log');
  let dryTimer: number | null = null;

  dryBtn?.addEventListener('click', () => {
    if (!dryLog) return;
    if (dryTimer) window.clearInterval(dryTimer);

    const lines = [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[1/4] 连接 Cloudflare Worker 边缘发布节点 (Fail-Closed Mode)...',
      '[2/4] 校验固定 Ed25519 公钥指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[3/4] 签名验证 PASS · 二进制 SHA-256 摘要一致 · 检测到 ~/.lingerx 将完整保留',
      '[4/4] DRY_RUN 完成：0 文件写入，0 权限提升（免 sudo / 免 UAC），可安全正式安装 ✓',
    ];

    if (REDUCED_MOTION) {
      dryLog.textContent = lines.join('\n');
      return;
    }

    let step = 1;
    dryLog.textContent = lines[0];
    dryTimer = window.setInterval(() => {
      dryLog.textContent = lines.slice(0, step + 1).join('\n');
      step += 1;
      if (step >= lines.length && dryTimer) {
        window.clearInterval(dryTimer);
        dryTimer = null;
      }
    }, 340);
  });

  // SHA-256 Payload Hash Lock Approval Card
  const elPayload = document.getElementById('payload-text');
  const elExpected = document.getElementById('hash-expected');
  const elComputed = document.getElementById('hash-computed');
  const elBadge = document.getElementById('approval-badge');
  const elStatus = document.getElementById('approval-status');
  const elFeedback = document.getElementById('approval-feedback');
  const btnApprove = document.getElementById('btn-approve');
  const btnTamper = document.getElementById('btn-tamper');
  const btnReset = document.getElementById('btn-reset-hash');

  let expectedHash = '';
  let currentPayload = BASE_PAYLOAD;
  let isTampered = false;

  async function refreshHash(mode: 'idle' | 'approved' | 'tampered'): Promise<void> {
    if (!expectedHash) {
      expectedHash = await computeSha256Hex(BASE_PAYLOAD);
    }
    const computed = await computeSha256Hex(currentPayload);
    const mismatch = computed !== expectedHash;

    if (elPayload) elPayload.textContent = currentPayload;
    if (elExpected) elExpected.textContent = expectedHash;
    if (elComputed) {
      elComputed.textContent = computed;
      elComputed.classList.toggle('is-mismatch', mismatch);
    }

    elBadge?.classList.remove('is-tripped', 'is-approved');
    elStatus?.classList.remove('is-tripped', 'is-approved');
    elFeedback?.classList.remove('is-tripped', 'is-approved');

    if (mismatch || mode === 'tampered') {
      elBadge?.classList.add('is-tripped');
      if (elBadge) elBadge.textContent = 'FAIL-CLOSED 熔断 · SHA-256 哈希不匹配';
      elStatus?.classList.add('is-tripped');
      if (elStatus) elStatus.textContent = '已阻断执行';
      elFeedback?.classList.add('is-tripped');
      if (elFeedback) {
        elFeedback.textContent =
          '检测到 1 字节篡改（release-v0.13.0 → release-v0.13.1），实时 SHA-256 与锁定摘要不一致，LingerX 已强制熔断本次外发！';
      }
    } else if (mode === 'approved') {
      elBadge?.classList.add('is-approved');
      if (elBadge) elBadge.textContent = 'APPROVED · SHA-256 摘要核验放行';
      elStatus?.classList.add('is-approved');
      if (elStatus) elStatus.textContent = '已安全放行 ✓';
      elFeedback?.classList.add('is-approved');
      if (elFeedback) {
        elFeedback.textContent =
          'SHA-256 摘要 100% 匹配，无 TOCTOU 漂移。本次受控外发已按用户授权安全放行。';
      }
    } else {
      if (elBadge) elBadge.textContent = 'RECOMMENDED · SHA-256 PAYLOAD HASH LOCK';
      if (elStatus) elStatus.textContent = '待人工确认';
      if (elFeedback) {
        elFeedback.textContent =
          '哈希一致 · 可安全批准放行，或点击右侧按钮测试 1-bit 篡改保护。';
      }
    }
  }

  btnApprove?.addEventListener('click', () => {
    void refreshHash(isTampered ? 'tampered' : 'approved');
  });

  btnTamper?.addEventListener('click', () => {
    isTampered = true;
    currentPayload = TAMPERED_PAYLOAD;
    void refreshHash('tampered');
  });

  btnReset?.addEventListener('click', () => {
    isTampered = false;
    currentPayload = BASE_PAYLOAD;
    void refreshHash('idle');
  });

  void refreshHash('idle');

  // Footer demo form (0 network requests)
  const subForm = document.getElementById('bb-sub-form');
  const subMsg = document.getElementById('bb-sub-msg');
  const emailInput = document.getElementById('bb-email-input') as HTMLInputElement | null;
  subForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (subMsg && emailInput) {
      subMsg.textContent = `已在本机记录演示订阅：${emailInput.value}（零公网出站）。`;
      emailInput.value = '';
    }
  });
}

/* ==========================================================================
   6. GSAP ScrollTrigger Choreography (Hero 0s visible, never stuck at opacity 0)
   ========================================================================== */
function initAnimations(): void {
  if (REDUCED_MOTION) return;

  gsap.from('.bb-feature-col', {
    y: 22,
    duration: 0.55,
    stagger: 0.1,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.bb-feature-strip',
      start: 'top 88%',
      once: true,
    },
  });

  gsap.from('.bb-poly-slab', {
    y: 26,
    duration: 0.6,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '#polystrata',
      start: 'top 80%',
      once: true,
    },
  });

  gsap.from('.bb-airlock-card', {
    y: 24,
    duration: 0.6,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '#airlock',
      start: 'top 82%',
      once: true,
    },
  });

  gsap.from('.bb-resource-card', {
    y: 24,
    duration: 0.55,
    stagger: 0.12,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '#memory-bench',
      start: 'top 84%',
      once: true,
    },
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroCanvas();
  initPolystrata();
  initAirlock();
  initBenchmarks();
  initInstallAndHashLock();
  initAnimations();
});

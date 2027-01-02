import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   1. HERO WORKFLOW AUTOMATION CANVAS (Zapier Node Graph)
   ========================================================= */
const WF_DETAILS = [
  '<strong>01 · 主动式 Another Me（--on 持续监听）：</strong>每夜 Dreaming 递归自学习规则，监听 PR / 邮件 / 日历；遵循安静自动化契约，无变化时 0 Token 零打扰。',
  '<strong>02 · Memory Wiki（95.0% LoCoMo 第一）：</strong>自动沉淀为本机纯文本 Markdown 知识图谱，跨 Claude Code / Codex / Pi / Antigravity 实时共享。',
  '<strong>03 · PolyStrata 125B（45.5 tok/s 本地推理）：</strong>RTX 3060 12 GB + 64 GB RAM 分层调度热/温/冷专家，搭配 BasinKV 零云端 Token 费（¥0.00）。',
  '<strong>04 · Privacy Airlock + SHA-256 审批：</strong>纯易失 RAM 实时脱敏与 SSE 还原，支持一键 Air-Gap 0 B 纯本地硬锁与 1-Byte 篡改熔断。',
];

function initHeroWorkflow() {
  const canvas = document.getElementById('hero-zap-canvas') as HTMLCanvasElement | null;
  const detailEl = document.getElementById('hero-wf-detail');
  const stepBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-wf-step]'));
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let activeStep = 0;

  const setStep = (idx: number) => {
    activeStep = idx;
    if (detailEl) detailEl.innerHTML = WF_DETAILS[idx] || WF_DETAILS[0];
    stepBtns.forEach((b) => {
      const isAct = Number(b.dataset.wfStep) === idx;
      b.classList.toggle('is-active', isAct);
      b.setAttribute('aria-selected', String(isAct));
    });
  };

  stepBtns.forEach((b) => {
    b.addEventListener('click', () => setStep(Number(b.dataset.wfStep) || 0));
  });

  let w = 480;
  let h = 236;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    w = rect.width;
    h = rect.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const nodes = [
    { rx: 0.14, ry: 0.34, tag: '01', title: '--on Trigger', sub: '0 Token Idle' },
    { rx: 0.42, ry: 0.24, tag: '02', title: 'Memory Wiki', sub: '95.0% LoCoMo' },
    { rx: 0.64, ry: 0.68, tag: '03', title: 'PolyStrata', sub: '45.5 tok/s' },
    { rx: 0.86, ry: 0.36, tag: '04', title: 'Airlock Gate', sub: '0 B / SHA-256' },
  ];

  let tick = 0;
  const draw = (isStatic = true) => {
    ctx.clearRect(0, 0, w, h);

    // Subtle warm dot grid on #fffefb
    ctx.fillStyle = '#dfd8cc';
    for (let x = 16; x < w; x += 22) {
      for (let y = 16; y < h; y += 22) {
        ctx.fillRect(x, y, 1.5, 1.5);
      }
    }

    const pts = nodes.map((n) => ({ ...n, x: n.rx * w, y: n.ry * h }));

    // Draw smooth orthogonal/bezier Zap connectors
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const mx = (a.x + b.x) / 2;

      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.bezierCurveTo(mx, a.y, mx, b.y, b.x, b.y);
      ctx.strokeStyle = i === activeStep || i + 1 === activeStep ? '#ff4f00' : '#c5c0b1';
      ctx.lineWidth = i === activeStep || i + 1 === activeStep ? 2.4 : 1.6;
      ctx.stroke();

      // Traveling orange Zap pulse
      const t = REDUCED_MOTION ? 0.5 : ((tick * 0.014 + i * 0.28) % 1);
      const it = 1 - t;
      const px = it * it * it * a.x + 3 * it * it * t * mx + 3 * it * t * t * mx + t * t * t * b.x;
      const py = it * it * it * a.y + 3 * it * it * t * a.y + 3 * it * t * t * b.y + t * t * t * b.y;
      ctx.beginPath();
      ctx.arc(px, py, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = '#ff4f00';
      ctx.fill();
    }

    // Draw node cards (12px rounded coffee/cream boxes)
    pts.forEach((p, idx) => {
      const bw = Math.min(108, w * 0.24);
      const bh = 54;
      const isAct = idx === activeStep;
      ctx.fillStyle = isAct ? '#201515' : '#fffefb';
      ctx.strokeStyle = isAct ? '#ff4f00' : '#201515';
      ctx.lineWidth = isAct ? 2 : 1.2;
      ctx.beginPath();
      ctx.roundRect(p.x - bw / 2, p.y - bh / 2, bw, bh, 10);
      ctx.fill();
      ctx.stroke();

      // Orange index pill
      ctx.fillStyle = '#ff4f00';
      ctx.beginPath();
      ctx.roundRect(p.x - bw / 2 + 8, p.y - bh / 2 + 8, 20, 14, 4);
      ctx.fill();
      ctx.fillStyle = '#fffefb';
      ctx.font = '700 9px "IBM Plex Mono", monospace';
      ctx.fillText(p.tag, p.x - bw / 2 + 12, p.y - bh / 2 + 18);

      ctx.fillStyle = isAct ? '#fffefb' : '#201515';
      ctx.font = '600 10.5px Inter, sans-serif';
      ctx.fillText(p.title, p.x - bw / 2 + 8, p.y + 7);

      ctx.fillStyle = isAct ? '#c5c0b1' : '#605d52';
      ctx.font = '500 9.5px "IBM Plex Mono", monospace';
      ctx.fillText(p.sub, p.x - bw / 2 + 8, p.y + 20);
    });

    if (!isStatic) {
      tick += 1;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* =========================================================
   2. POLYSTRATA + BASINKV WORKBENCH
   ========================================================= */
interface PolySpec {
  id: string;
  hw: string;
  model: string;
  tpsDisplay: string;
  dflashTps?: string;
  hotVal: string;
  hotPct: number;
  warmVal: string;
  warmPct: number;
  coldVal: string;
  coldPct: number;
  kvSummary: string;
  speedMul: number;
  sparseRatio: number;
}

const POLY_SPECS: Record<string, PolySpec> = {
  '8gb': {
    id: '8gb',
    hw: '消费级 8 GB VRAM + 32 GB RAM · 128K',
    model: 'Qwen4-35B-A3B · BasinKV',
    tpsDisplay: '82–94',
    hotVal: '7.4 / 8 GB',
    hotPct: 92,
    warmVal: '18.6 / 32 GB',
    warmPct: 58,
    coldVal: '0.6 ms 异步调入',
    coldPct: 24,
    kvSummary: 'BasinKV 稀疏卸载已开启：消费级 8 GB 显存稳跑 128K 长上下文，飙至 82–94 tok/s，云端账单 ¥0.00。',
    speedMul: 1.35,
    sparseRatio: 0.28,
  },
  '12gb': {
    id: '12gb',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    tpsDisplay: '45.5',
    hotVal: '11.4 / 12 GB',
    hotPct: 95,
    warmVal: '46.2 / 64 GB',
    warmPct: 72,
    coldVal: '0.4 ms 异步调入',
    coldPct: 30,
    kvSummary: 'BasinKV 稀疏上下文卸载已开启：128K 长上下文窗口下显存占用压缩 68%，消费级 12 GB 显卡零 OOM 稳跑 125B。',
    speedMul: 1.0,
    sparseRatio: 0.32,
  },
  '24gb': {
    id: '24gb',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM · 256K',
    model: 'Qwen4-35B-A3B · BasinKV 256K',
    tpsDisplay: '131–191',
    dflashTps: '399',
    hotVal: '21.8 / 24 GB',
    hotPct: 91,
    warmVal: '24.0 / 64 GB',
    warmPct: 38,
    coldVal: '0.1 ms 全热预取',
    coldPct: 12,
    kvSummary: 'RTX 4090 D 24 GB 飙至 131–191 tok/s @ 256K；勾选 DFlash2 投机解码后峰值飙升至 399 tok/s。',
    speedMul: 1.8,
    sparseRatio: 0.23,
  },
  m5: {
    id: 'm5',
    hw: 'Apple M5 Ultra · 统一内存 256K',
    model: 'Qwen4-35B-A3B · Unified Metal',
    tpsDisplay: '105',
    hotVal: 'Unified Hot · 64%',
    hotPct: 64,
    warmVal: 'Unified Warm · 26%',
    warmPct: 26,
    coldVal: '0.0 ms 零拷贝',
    coldPct: 8,
    kvSummary: 'Apple M5 Ultra 统一高带宽内存架构：256K 长上下文全程稳定 105 tok/s，静音低功耗全天挂机。',
    speedMul: 1.45,
    sparseRatio: 0.21,
  },
};

function initPolyWorkbench() {
  const rows = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]'));
  const hwLabel = document.getElementById('poly-hw-label')!;
  const modelLabel = document.getElementById('poly-model-label')!;
  const tpsEl = document.getElementById('poly-tps-value')!;
  const dflashWrap = document.getElementById('dflash-wrap')!;
  const dflashCheck = document.getElementById('dflash-checkbox') as HTMLInputElement;
  const hotVal = document.getElementById('poly-hot-val')!;
  const hotBar = document.getElementById('poly-hot-bar')!;
  const warmVal = document.getElementById('poly-warm-val')!;
  const warmBar = document.getElementById('poly-warm-bar')!;
  const coldVal = document.getElementById('poly-cold-val')!;
  const coldBar = document.getElementById('poly-cold-bar')!;
  const kvSum = document.getElementById('poly-kv-summary')!;
  const canvas = document.getElementById('poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let current = POLY_SPECS['12gb'];
  let dflashOn = false;

  const update = () => {
    const is24 = current.id === '24gb';
    dflashWrap.classList.toggle('is-visible', is24);
    if (!is24) {
      dflashOn = false;
      dflashCheck.checked = false;
    }

    hwLabel.textContent = current.hw;
    modelLabel.textContent = current.model;
    tpsEl.textContent = is24 && dflashOn && current.dflashTps ? current.dflashTps : current.tpsDisplay;
    hotVal.textContent = current.hotVal;
    hotBar.style.width = `${current.hotPct}%`;
    warmVal.textContent = current.warmVal;
    warmBar.style.width = `${current.warmPct}%`;
    coldVal.textContent = current.coldVal;
    coldBar.style.width = `${current.coldPct}%`;
    kvSum.textContent =
      is24 && dflashOn
        ? 'DFlash2 投机解码已激活：RTX 4090 D 24 GB 在 256K 上下文下实测峰值冲上 399 tok/s，本地零云端费用。'
        : current.kvSummary;

    rows.forEach((r) => r.classList.toggle('is-active', r.dataset.polyTier === current.id));
  };

  rows.forEach((r) => {
    r.addEventListener('click', () => {
      current = POLY_SPECS[r.dataset.polyTier || '12gb'] || POLY_SPECS['12gb'];
      update();
    });
  });

  dflashCheck.addEventListener('change', () => {
    dflashOn = dflashCheck.checked;
    update();
  });

  update();

  let w = 640;
  let h = 240;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    w = rect.width;
    h = rect.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const tokens = Array.from({ length: 20 }, (_, i) => ({
    t: i / 20,
    tier: i % 3,
    spd: 0.0045 + (i % 4) * 0.0012,
  }));

  let frame = 0;
  const render = (isStatic = true) => {
    ctx.clearRect(0, 0, w, h);
    const pad = 18;
    const splitX = Math.max(240, w * 0.56);

    // Left panel: 3-tier MoE Warm Pipeline
    const tiers = [
      { y: 46, label: 'HOT · GPU VRAM', col: '#ff4f00' },
      { y: 112, label: 'WARM · SYS RAM', col: '#201515' },
      { y: 178, label: 'COLD · NVMe', col: '#605d52' },
    ];
    const mul = current.speedMul * (dflashOn ? 1.6 : 1);

    ctx.fillStyle = '#605d52';
    ctx.font = '600 10.5px "IBM Plex Mono", monospace';
    ctx.fillText('POLYSTRATA 3-TIER EXPERT DISPATCH', pad, 20);

    const trackStart = pad + 114;
    const trackEnd = splitX - 18;
    tiers.forEach((tr, idx) => {
      ctx.fillStyle = '#201515';
      ctx.font = '600 10.5px "IBM Plex Mono", monospace';
      ctx.fillText(tr.label, pad, tr.y + 4);

      ctx.strokeStyle = '#c5c0b1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(trackStart, tr.y);
      ctx.lineTo(trackEnd, tr.y);
      ctx.stroke();

      // Expert pills
      for (let e = 0; e < 5; e++) {
        const ex = trackStart + ((e + 0.5) / 5) * (trackEnd - trackStart);
        const lit = Math.sin(frame * 0.06 * mul + e * 1.2 + idx) > 0.3;
        ctx.fillStyle = lit ? tr.col : '#fffefb';
        ctx.strokeStyle = tr.col;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(ex - 11, tr.y - 10, 22, 20, 6);
        ctx.fill();
        ctx.stroke();
      }
    });

    tokens.forEach((tk) => {
      if (!REDUCED_MOTION) tk.t = (tk.t + tk.spd * mul) % 1;
      const tr = tiers[tk.tier];
      const px = trackStart + tk.t * (trackEnd - trackStart);
      ctx.beginPath();
      ctx.arc(px, tr.y, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = tr.col;
      ctx.fill();
    });

    // Vertical divider
    ctx.strokeStyle = '#c5c0b1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(splitX, 16);
    ctx.lineTo(splitX, h - 16);
    ctx.stroke();

    // Right panel: BasinKV Sparse Memory Curve
    const cx0 = splitX + 18;
    const cx1 = w - pad;
    const cyTop = 44;
    const cyBot = h - 28;
    ctx.fillStyle = '#201515';
    ctx.font = '600 10.5px "IBM Plex Mono", monospace';
    ctx.fillText('BASINKV SPARSE CURVE', cx0, 20);

    // Linear full KV dashed
    ctx.save();
    ctx.strokeStyle = '#939084';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx0, cyBot);
    ctx.lineTo(cx1, cyTop);
    ctx.stroke();
    ctx.restore();

    // BasinKV orange flat curve
    ctx.beginPath();
    ctx.moveTo(cx0, cyBot);
    for (let i = 0; i <= 32; i++) {
      const u = i / 32;
      const x = cx0 + u * (cx1 - cx0);
      const wave = REDUCED_MOTION ? 0 : Math.sin(u * 7 + frame * 0.04) * 2.4;
      const y = cyBot - Math.pow(u, 0.34) * current.sparseRatio * 2.0 * (cyBot - cyTop) + wave;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#ff4f00';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.lineTo(cx1, cyBot);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 79, 0, 0.14)';
    ctx.fill();

    ctx.fillStyle = '#605d52';
    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.fillText('Naive KV (OOM)', cx1 - 88, cyTop + 10);
    ctx.fillStyle = '#ff4f00';
    ctx.fillText('BasinKV Sparse', cx1 - 88, cyBot - 8);

    if (!isStatic) {
      frame += 1;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic), { onResize: resize });
}

/* =========================================================
   3. PRIVACY AIRLOCK + AIR-GAP 0 B
   ========================================================= */
interface AirlockScene {
  bytes: number;
  raw: string;
  wire: string;
  sse: string;
  maps: Array<{ raw: string; token: string }>;
}

const AIRLOCK_SCENES: Record<string, AirlockScene> = {
  apikey: {
    bytes: 148,
    raw: `排查 CI 发布脚本的 401 鉴权错误，生产密钥 <span class="hl-secret">sk-live-9f8e7d6c5b4a3210</span>，并验证回调签名。`,
    wire: `排查 CI 发布脚本的 401 鉴权错误，生产密钥 <span class="hl-token">&lt;LX_SECRET_KEY_01&gt;</span>，并验证回调签名。`,
    sse: `定位完成：Header 缺少 Bearer 前缀。已在易失 RAM 原位回填 <span class="hl-secret">sk-live-9f8e7d6c5b4a3210</span> 并通过本地干跑。`,
    maps: [
      { raw: 'sk-live-9f8e7d6c5b4a3210', token: '<LX_SECRET_KEY_01>' },
      { raw: 'webhook_hmac_prod', token: '<LX_VAULT_REF_02>' },
    ],
  },
  intranet: {
    bytes: 162,
    raw: `诊断内网网关 <span class="hl-secret">10.24.8.19:8443</span> TLS 握手超时，对比备节点 <span class="hl-secret">10.24.8.20</span> 路由表差异。`,
    wire: `诊断内网网关 <span class="hl-token">&lt;LX_IPV4_01&gt;:8443</span> TLS 握手超时，对比备节点 <span class="hl-token">&lt;LX_IPV4_02&gt;</span> 路由表差异。`,
    sse: `已识别 MTU 分片异常，生成面向 <span class="hl-secret">10.24.8.19:8443</span> 与 <span class="hl-secret">10.24.8.20</span> 的本机热修复脚本。`,
    maps: [
      { raw: '10.24.8.19', token: '<LX_IPV4_01>' },
      { raw: '10.24.8.20', token: '<LX_IPV4_02>' },
    ],
  },
  codename: {
    bytes: 154,
    raw: `整理 <span class="hl-secret">Project-Phoenix</span> 流片排期风险，同步更新 <span class="hl-secret">Q4-Tapeout-Spec.md</span> 节点清单。`,
    wire: `整理 <span class="hl-token">&lt;LX_CODENAME_01&gt;</span> 流片排期风险，同步更新 <span class="hl-token">&lt;LX_DOC_02&gt;</span> 节点清单。`,
    sse: `已梳理 <span class="hl-secret">Project-Phoenix</span> 关键阻塞点，并写入本机 <span class="hl-secret">Q4-Tapeout-Spec.md</span> Memory Wiki。`,
    maps: [
      { raw: 'Project-Phoenix', token: '<LX_CODENAME_01>' },
      { raw: 'Q4-Tapeout-Spec.md', token: '<LX_DOC_02>' },
    ],
  },
};

function initAirlock() {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-airlock-scene]'));
  const toggleBtn = document.getElementById('airgap-toggle') as HTMLButtonElement | null;
  const toggleText = document.getElementById('airgap-btn-text');
  const replayBtn = document.getElementById('airlock-replay-btn');
  const rawEl = document.getElementById('airlock-raw');
  const mapEl = document.getElementById('airlock-map');
  const wireEl = document.getElementById('airlock-wire');
  const sseEl = document.getElementById('airlock-sse');
  const wireCard = document.getElementById('airlock-wire-card');
  const conn1 = document.getElementById('airlock-connector');
  const conn2 = document.getElementById('airlock-connector-2');
  const badge1 = document.getElementById('connector-badge');
  const badge2 = document.getElementById('connector-badge-2');
  const step2Tag = document.getElementById('step2-tag');
  const step2Title = document.getElementById('step2-title');
  const auditCell = document.getElementById('audit-egress-cell');
  const auditVal = document.getElementById('audit-egress-val');

  if (!toggleBtn || !rawEl || !mapEl || !wireEl || !sseEl) return;

  let sceneKey = 'apikey';
  let airgap = false;

  const render = (animate = false) => {
    const sc = AIRLOCK_SCENES[sceneKey] || AIRLOCK_SCENES.apikey;
    btns.forEach((b) => b.classList.toggle('is-active', b.dataset.airlockScene === sceneKey));

    const esc = (str: string) => str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    rawEl.innerHTML = sc.raw;
    mapEl.innerHTML = sc.maps
      .map((m) => `<div class="map-chip"><span>${esc(m.raw)}</span><strong>⇄ ${esc(m.token)}</strong></div>`)
      .join('');

    toggleBtn.setAttribute('aria-checked', String(airgap));
    if (toggleText) toggleText.textContent = airgap ? 'Air-Gap 0 B 纯本地硬锁：已锁定' : 'Air-Gap 0 B 纯本地硬锁：关闭';
    wireCard?.classList.toggle('is-airgap', airgap);
    conn1?.classList.toggle('is-airgap', airgap);
    conn2?.classList.toggle('is-airgap', airgap);
    auditCell?.classList.toggle('is-blocked', airgap);

    if (airgap) {
      if (badge1) badge1.textContent = 'HARDLOCK · 0 B';
      if (badge2) badge2.textContent = 'LOCAL ONLY';
      if (step2Tag) step2Tag.textContent = '0 B 阻断';
      if (step2Title) step2Title.textContent = '公网出站已硬阻断（四进程纯本地）';
      if (auditVal) auditVal.textContent = '0 B (公网硬锁)';
      wireEl.innerHTML = `<span class="hl-secret">[AIR-GAP 0 B]</span> 已切断一切公网出站连接，请求自动切换至本机 PolyStrata 推理引擎执行。`;
      sseEl.innerHTML = `<span class="hl-token">[LOCAL 4-PROCESS]</span> 四进程纯本地闭环完成回答，公网网卡出站字节恒为 0 B。`;
    } else {
      if (badge1) badge1.textContent = `RAM SCRUB · ${sc.bytes} B`;
      if (badge2) badge2.textContent = 'SSE 0.3ms 还原';
      if (step2Tag) step2Tag.textContent = '云端占位符出站';
      if (step2Title) step2Title.textContent = '网卡出站载荷（明文零暴露）';
      if (auditVal) auditVal.textContent = `${sc.bytes} B (仅占位符)`;
      wireEl.innerHTML = sc.wire;
      sseEl.innerHTML = sc.sse;
    }

    if (animate && !REDUCED_MOTION) {
      gsap.fromTo([wireEl, sseEl], { opacity: 0.35, y: 6 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.1 });
    }
  };

  btns.forEach((b) =>
    b.addEventListener('click', () => {
      sceneKey = b.dataset.airlockScene || 'apikey';
      render(true);
    })
  );

  toggleBtn.addEventListener('click', () => {
    airgap = !airgap;
    render(true);
  });

  replayBtn?.addEventListener('click', () => render(true));
  render(false);
}

/* =========================================================
   4. BENCHMARKS TABLE + LOCOMO + LINGER BENCHMARK
   ========================================================= */
const HW_DATA = [
  { platform: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, score: 31.5, equiv: '≈ Gemini 2.5 Pro', opus: false },
  { platform: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: 53.4, equiv: '≈ Claude Sonnet 4.6', opus: false },
  { platform: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, score: 54.2, equiv: '≈ Claude Sonnet 4.6', opus: false },
  { platform: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, score: 53.9, equiv: '≈ Claude Sonnet 4.6', opus: false },
  { platform: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, score: 53.9, equiv: '≈ Claude Sonnet 4.6', opus: false },
  { platform: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: 58.8, equiv: '≈ Claude Opus 4.6', opus: true },
];

const LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, primary: true },
  { name: 'Zep', val: 94.7, primary: false },
  { name: 'Mem0', val: 92.5, primary: false },
  { name: 'Hindsight', val: 92.0, primary: false },
  { name: 'GPT-4o-mini', val: 72.9, primary: false },
  { name: 'OpenAI Memory', val: 52.9, primary: false },
];

const LINGER_BENCH = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, label: '55.6% (20/36)', primary: true },
  { name: 'GPT-5.6-Sol', val: 41.7, label: '41.7%', primary: false },
  { name: 'GPT-5.6-Luna', val: 22.2, label: '22.2%', primary: false },
];

function initBenchmarks() {
  const tbody = document.getElementById('hw-table-body');
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]'));
  const locomoEl = document.getElementById('locomo-chart');
  const lingerEl = document.getElementById('linger-chart');

  const renderTable = (filter: string) => {
    if (!tbody) return;
    const rows = filter === 'all' ? HW_DATA : HW_DATA.filter((r) => r.platform === filter);
    tbody.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, Math.round((r.tps / 130) * 100));
        return `
          <tr>
            <td><strong>${r.tier}</strong></td>
            <td class="td-model">${r.model}</td>
            <td>
              <div class="td-bar-cell">
                <span>${r.tps} tok/s</span>
                <div class="td-mini-track"><div class="td-mini-fill" style="width:${pct}%"></div></div>
              </div>
            </td>
            <td class="td-score">${r.score}</td>
            <td><span class="equiv-pill ${r.opus ? 'equiv-pill--opus' : ''}">${r.equiv}</span></td>
          </tr>
        `;
      })
      .join('');

    filterBtns.forEach((btn) => {
      const act = btn.dataset.hwFilter === filter;
      btn.classList.toggle('btn-secondary', act);
      btn.classList.toggle('btn-tertiary', !act);
    });
  };

  filterBtns.forEach((b) => b.addEventListener('click', () => renderTable(b.dataset.hwFilter || 'all')));
  renderTable('all');

  if (locomoEl) {
    locomoEl.innerHTML = LOCOMO.map(
      (d) => `
        <div class="c-row">
          <div class="c-row__top">
            <span>${d.name}</span>
            <span class="c-row__val">${d.val.toFixed(1)}%</span>
          </div>
          <div class="c-track">
            <div class="c-fill ${d.primary ? 'c-fill--primary' : ''}" style="width:${d.val}%"></div>
          </div>
        </div>
      `
    ).join('');
  }

  if (lingerEl) {
    lingerEl.innerHTML = LINGER_BENCH.map(
      (d) => `
        <div class="c-row">
          <div class="c-row__top">
            <span>${d.name}</span>
            <span class="c-row__val">${d.label}</span>
          </div>
          <div class="c-track c-track--dark">
            <div class="c-fill ${d.primary ? 'c-fill--primary' : ''}" style="width:${(d.val / 60) * 100}%"></div>
          </div>
        </div>
      `
    ).join('');
  }
}

/* =========================================================
   5. INSTALL + DRY RUN + SHA-256 PAYLOAD HASH LOCK
   ========================================================= */
const OS_MAP: Record<string, { cmd: string; meta: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'Apple Silicon 原生 .dmg · 免 sudo · 强制 SHA-256 校验 · 升级完整保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    meta: 'Windows x64 setup.exe / portable.zip · 内置 PowerShell & Git Bash（无需 WSL）· 免 UAC',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'Linux x64 原生 .tar.gz / Docker Compose · 免 sudo · 支持 LINGERX_DRY_RUN=1 零副作用预检',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/#downloads (Android .apk / iOS TestFlight)',
    meta: 'Android .apk + iOS TestFlight · 端到端加密直连你的桌面 LingerX 节点',
  },
};

const DRYRUN_LINES = [
  '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  '[1/4] Fetching v0.13.0 manifest via Cloudflare Worker edge verifier...',
  '[2/4] Pinned Ed25519 pubkey: a567f3d300e29dcfae274629069c93f3...151f2c ✓ OK',
  '[3/4] Fail-Closed signature & SHA-256 digest verified (0.17 ms)',
  '[4/4] DRY_RUN=1 passed: 0 files modified · ~/.lingerx preserved · READY',
];

async function sha256Hex(text: string): Promise<string> {
  try {
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // fallback
  }
  let h1 = 0xdeadbeef ^ text.length;
  let h2 = 0x41c6ce57 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  const p = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  return (p(h1) + p(h2) + p(h1 ^ h2) + p(h1 + h2)).repeat(2).slice(0, 64);
}

function initInstallAndApproval() {
  const osBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-os]'));
  const cmdEl = document.getElementById('install-cmd');
  const metaEl = document.getElementById('install-meta');
  const copyBtn = document.getElementById('copy-cmd-btn');
  const dryBtn = document.getElementById('run-dryrun-btn');
  const dryLog = document.getElementById('dryrun-log');

  let curOs = 'macos';
  const selectOs = (os: string) => {
    curOs = os;
    const info = OS_MAP[os] || OS_MAP.macos;
    if (cmdEl) cmdEl.textContent = info.cmd;
    if (metaEl) metaEl.textContent = info.meta;
    osBtns.forEach((b) => {
      const act = b.dataset.os === os;
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', String(act));
    });
  };
  osBtns.forEach((b) => b.addEventListener('click', () => selectOs(b.dataset.os || 'macos')));
  selectOs('macos');

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(OS_MAP[curOs]?.cmd || '');
    } catch {
      // ignore
    }
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => (copyBtn.textContent = '复制命令'), 1500);
  });

  let timer: number | null = null;
  const playDryRun = (instant = false) => {
    if (!dryLog) return;
    if (timer) window.clearInterval(timer);
    if (instant || REDUCED_MOTION) {
      dryLog.textContent = DRYRUN_LINES.join('\n');
      return;
    }
    dryLog.textContent = '';
    let i = 0;
    timer = window.setInterval(() => {
      dryLog.textContent = DRYRUN_LINES.slice(0, i + 1).join('\n');
      i += 1;
      if (i >= DRYRUN_LINES.length && timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }, 250);
  };
  dryBtn?.addEventListener('click', () => playDryRun(false));
  playDryRun(true);

  // SHA-256 Approval Card
  const CLEAN_PAYLOAD = `{\n  "workflow": "release.publish_notes",\n  "channel": "#eng-internal",\n  "contains_secrets": false,\n  "budget_usd": 0\n}`;
  const TAMPER_PAYLOAD = `{\n  "workflow": "release.publish_notes",\n  "channel": "#eng-external",\n  "contains_secrets": false,\n  "budget_usd": 0\n}`;

  const card = document.getElementById('approval-card');
  const statusEl = document.getElementById('approval-status');
  const metaCount = document.getElementById('payload-meta');
  const payloadEl = document.getElementById('approval-payload');
  const expectedEl = document.getElementById('expected-hash');
  const liveEl = document.getElementById('live-hash');
  const flagEl = document.getElementById('hash-flag');
  const approveBtn = document.getElementById('approve-btn');
  const tamperBtn = document.getElementById('tamper-btn');
  const feedbackEl = document.getElementById('approval-feedback');

  if (!card || !statusEl || !payloadEl || !expectedEl || !liveEl || !flagEl || !approveBtn || !tamperBtn || !feedbackEl) {
    return;
  }

  let expectedHash = '';
  let tampered = false;

  const sync = async () => {
    const active = tampered ? TAMPER_PAYLOAD : CLEAN_PAYLOAD;
    payloadEl.textContent = active;
    if (!expectedHash) expectedHash = await sha256Hex(CLEAN_PAYLOAD);
    const liveHash = await sha256Hex(active);
    expectedEl.textContent = expectedHash;
    liveEl.textContent = liveHash;

    const ok = expectedHash === liveHash;
    if (metaCount) metaCount.textContent = ok ? `${active.length} bytes · intact` : `${active.length} bytes · 1-byte altered!`;
    card.classList.toggle('is-tampered', !ok);
    payloadEl.classList.toggle('is-tampered', !ok);
    liveEl.classList.toggle('is-mismatch', !ok);
    flagEl.classList.toggle('is-mismatch', !ok);
    flagEl.textContent = ok ? 'HASH MATCH' : 'MISMATCH · FAIL-CLOSED';

    if (!ok) {
      statusEl.className = 'approval-status is-blocked';
      statusEl.textContent = '已熔断 · FAIL-CLOSED';
      tamperBtn.textContent = '恢复原始载荷';
      feedbackEl.className = 'approval-feedback is-blocked';
      feedbackEl.textContent = '[FUSE TRIPPED] 载荷摘要不匹配，Fail-Closed 机制已阻断本次外发执行。';
    } else {
      statusEl.className = 'approval-status';
      statusEl.textContent = '等待人工审批';
      tamperBtn.textContent = '模拟 1-Byte 篡改熔断';
      feedbackEl.className = 'approval-feedback';
      feedbackEl.textContent = '当前载荷完整性校验一致。点击「批准并签发执行」放行，或模拟 1-Byte 篡改测试熔断。';
    }
  };

  approveBtn.addEventListener('click', () => {
    if (tampered) {
      feedbackEl.className = 'approval-feedback is-blocked';
      feedbackEl.textContent = '[DENIED] 拒绝放行：Live SHA-256 与 Expected SHA-256 不一致，请先恢复载荷。';
      return;
    }
    statusEl.className = 'approval-status is-approved';
    statusEl.textContent = '已批准 · 签发放行';
    feedbackEl.className = 'approval-feedback is-approved';
    feedbackEl.textContent = `[APPROVED] SHA-256 (${expectedHash.slice(0, 16)}…) 验真通过，外发动作已安全签发。`;
  });

  tamperBtn.addEventListener('click', () => {
    tampered = !tampered;
    sync();
  });

  sync();
}

function initScrollMotion() {
  if (REDUCED_MOTION) return;
  gsap.utils.toArray<HTMLElement>('.card-feature-light, .card-feature-dark, .pricing-card, .pricing-card-featured').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 18 },
      {
        y: 0,
        duration: 0.52,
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

document.addEventListener('DOMContentLoaded', () => {
  initHeroWorkflow();
  initPolyWorkbench();
  initAirlock();
  initBenchmarks();
  initInstallAndApproval();
  initScrollMotion();
});

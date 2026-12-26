import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================================
   1. ATMOSPHERIC MOUNTAIN-SUNSET HERO CANVAS (Mistral AI Signature)
   ========================================================================= */
function initSunsetCanvas(): void {
  const canvas = document.getElementById('sunsetCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let rafId = 0;
  let t = 0;

  interface SunMote {
    x: number;
    y: number;
    size: number;
    vx: number;
    vy: number;
    alpha: number;
  }

  const motes: SunMote[] = [];

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    motes.length = 0;
    const count = Math.min(48, Math.floor(width / 28));
    for (let i = 0; i < count; i++) {
      motes.push({
        x: Math.random() * width,
        y: Math.random() * height * 0.72,
        size: 2 + Math.random() * 4,
        vx: 0.14 + Math.random() * 0.25,
        vy: -0.05 + Math.random() * 0.1,
        alpha: 0.15 + Math.random() * 0.35,
      });
    }
  };

  const drawRidge = (
    baseY: number,
    amp: number,
    freq: number,
    phase: number,
    fill: string,
    step = 18
  ) => {
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width + step; x += step) {
      const nx = x / width;
      const ridge =
        Math.sin(nx * freq + phase) * amp +
        Math.sin(nx * freq * 2.3 + phase * 1.7) * (amp * 0.38) +
        Math.cos(nx * freq * 0.65 - phase * 0.4) * (amp * 0.5);
      ctx.lineTo(x, baseY + ridge);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };

  const render = () => {
    // Sunset atmospheric sky gradient
    const sky = ctx.createLinearGradient(0, 0, width * 0.85, height);
    sky.addColorStop(0, '#fff0b8');
    sky.addColorStop(0.28, '#ffd06a');
    sky.addColorStop(0.55, '#ffa110');
    sky.addColorStop(0.82, '#fa520f');
    sky.addColorStop(1, '#cc3a05');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Radiant low alpine sun disc
    const sunX = width * 0.74 + Math.sin(t * 0.4) * 14;
    const sunY = height * 0.34 + Math.cos(t * 0.3) * 8;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, Math.max(width, height) * 0.45);
    sunGlow.addColorStop(0, 'rgba(255, 250, 220, 0.92)');
    sunGlow.addColorStop(0.22, 'rgba(255, 217, 0, 0.52)');
    sunGlow.addColorStop(0.55, 'rgba(255, 138, 0, 0.18)');
    sunGlow.addColorStop(1, 'rgba(250, 82, 15, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, width, height);

    // Subtle stepped Mistral pixel-band horizon rays
    for (let i = 0; i < 6; i++) {
      const y = height * (0.14 + i * 0.085);
      ctx.fillStyle = `rgba(255, 248, 224, ${0.07 - i * 0.008})`;
      ctx.fillRect(0, y, width, 3);
    }

    // Layered alpine mountain silhouettes (warm sunlit ochre to deep volcanic silhouette)
    drawRidge(height * 0.64, 34, 4.2, 0.6 + t * 0.03, 'rgba(255, 161, 16, 0.45)');
    drawRidge(height * 0.72, 42, 5.1, 2.1 - t * 0.04, 'rgba(250, 82, 15, 0.48)');
    drawRidge(height * 0.81, 36, 6.2, 3.8 + t * 0.05, 'rgba(204, 58, 5, 0.58)');
    drawRidge(height * 0.9, 26, 7.4, 5.0, 'rgba(31, 31, 31, 0.22)');

    // Warm square Mistral wind motes
    for (const m of motes) {
      if (!prefersReduced) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.x > width + 10) m.x = -10;
        if (m.y < 10) m.y = height * 0.7;
        if (m.y > height * 0.75) m.y = 12;
      }
      ctx.fillStyle = `rgba(255, 248, 224, ${m.alpha})`;
      ctx.fillRect(m.x, m.y, m.size, m.size);
    }

    if (!prefersReduced) {
      t += 0.012;
      rafId = requestAnimationFrame(render);
    }
  };

  resize();
  render();
  window.addEventListener('resize', resize);
  window.addEventListener('pagehide', () => cancelAnimationFrame(rafId));
}

/* =========================================================================
   2. POLYSTRATA MOE + BASINKV INTERACTIVE CONSOLE
   ========================================================================= */
interface PolyTier {
  id: string;
  tab: string;
  hw: string;
  model: string;
  tokText: string;
  tokUnit: string;
  vramUsed: number;
  vramCap: string;
  hot: number;
  warm: number;
  cold: number;
  hotNote: string;
  warmNote: string;
  coldNote: string;
  badge: string;
  summary: string;
  basinCurve: number[];
  fullCurve: number[];
  maxGb: number;
}

const POLY_TIERS: PolyTier[] = [
  {
    id: 'gpu8',
    tab: '8 GB · 128K',
    hw: '消费级 8 GB VRAM + 32 GB RAM',
    model: 'Qwen4-35B-A3B · BasinKV',
    tokText: '82–94',
    tokUnit: 'tok/s @ 128K',
    vramUsed: 7.4,
    vramCap: '限额 8 GB · 云端费 ¥0.00',
    hot: 46,
    warm: 42,
    cold: 12,
    hotNote: '热专家常驻 8 GB VRAM',
    warmNote: '温专家协同 DDR5 内存',
    coldNote: '冷专家 NVMe 零阻塞按需调入',
    badge: '8 GB 128K 飙速',
    summary: 'BasinKV 稀疏卸载把 128K 上下文显存压在 7.4 GB 以内，消费级 8 GB 显卡稳定飙至 82–94 tok/s，告别 OOM。',
    basinCurve: [4.2, 5.1, 5.9, 6.6, 7.1, 7.4],
    fullCurve: [4.4, 7.2, 10.6, 14.5, 19.2, 24.0],
    maxGb: 24,
  },
  {
    id: 'gpu12',
    tab: '12 GB · 125B',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B)',
    tokText: '45.5',
    tokUnit: 'tok/s · 125B 旗舰大脑',
    vramUsed: 11.2,
    vramCap: '限额 12 GB · 云端费 ¥0.00',
    hot: 34,
    warm: 54,
    cold: 12,
    hotNote: '高频热专家锁定 12 GB VRAM',
    warmNote: '64 GB RAM 承载主力温专家',
    coldNote: '长尾专家按需流式预取',
    badge: '12 GB 跑 125B',
    summary: '消费级 RTX 3060 12 GB 与 64 GB 系统内存异构协同，让 125B Claude 级旗舰模型在桌面跑出 45.5 tok/s。',
    basinCurve: [7.8, 8.9, 9.8, 10.4, 10.9, 11.2],
    fullCurve: [8.0, 12.8, 18.5, 25.0, 32.0, 38.0],
    maxGb: 38,
  },
  {
    id: 'gpu24',
    tab: '24 GB · 4090 D',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    model: 'Qwen4-35B-A3B + DFlash2',
    tokText: '399',
    tokUnit: 'tok/s 峰值 (常规 131–191 @ 256K)',
    vramUsed: 21.8,
    vramCap: '限额 24 GB · DFlash2 投机解码',
    hot: 74,
    warm: 22,
    cold: 4,
    hotNote: '74% 热专家全速驻留 4090 D',
    warmNote: '256K 温缓存平滑协同',
    coldNote: '极少触发冷分页',
    badge: '256K + DFlash2',
    summary: 'RTX 4090 D 24 GB 在 256K 超长上下文跑出 131–191 tok/s，开启 DFlash2 投机解码峰值飙升至 399 tok/s。',
    basinCurve: [11.5, 14.2, 16.8, 18.9, 20.6, 21.8],
    fullCurve: [12.0, 21.0, 32.0, 44.0, 58.0, 72.0],
    maxGb: 72,
  },
  {
    id: 'm5ultra',
    tab: 'Apple M5 Ultra',
    hw: 'Apple Silicon M5 Ultra 统一内存',
    model: 'BasinKV 256K 统一内存协同',
    tokText: '105',
    tokUnit: 'tok/s @ 256K 持续输出',
    vramUsed: 38.0,
    vramCap: '统一内存零拷贝 · 静音满载',
    hot: 68,
    warm: 30,
    cold: 2,
    hotNote: '高带宽统一内存热区直通',
    warmNote: 'Metal GPU/CPU 共享权重页',
    coldNote: 'SSD 极低频归档页',
    badge: 'M5 Ultra 256K',
    summary: '充分利用 Apple M5 Ultra 统一内存带宽，在 256K 超长上下文窗口下稳定维持 105 tok/s 流畅输出。',
    basinCurve: [22.0, 26.5, 30.2, 33.4, 36.1, 38.0],
    fullCurve: [23.0, 36.0, 52.0, 69.0, 88.0, 108.0],
    maxGb: 110,
  },
];

function initPolyStrata(): void {
  const tabsEl = document.getElementById('polyTabs');
  const canvas = document.getElementById('polyCanvas') as HTMLCanvasElement | null;
  if (!tabsEl || !canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let activeTier = POLY_TIERS[0];
  let width = 0;
  let height = 0;
  let tick = 0;

  interface Packet {
    lane: 0 | 1 | 2;
    progress: number;
    speed: number;
  }

  const packets: Packet[] = Array.from({ length: 22 }, (_, i) => ({
    lane: (i % 3) as 0 | 1 | 2,
    progress: Math.random(),
    speed: 0.005 + Math.random() * 0.008,
  }));

  const drawBasinSvg = (tier: PolyTier) => {
    const svg = document.getElementById('basinSvg');
    if (!svg) return;
    const w = 460;
    const h = 185;
    const padL = 42;
    const padR = 16;
    const padT = 16;
    const padB = 30;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const labels = ['8K', '32K', '64K', '128K', '192K', '256K'];

    const toPts = (vals: number[]) =>
      vals
        .map((v, idx) => {
          const x = padL + (idx / (vals.length - 1)) * plotW;
          const y = padT + plotH - Math.min(1, v / tier.maxGb) * plotH;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

    const basinPts = toPts(tier.basinCurve);
    const fullPts = toPts(tier.fullCurve);
    const basinArea = `${padL},${padT + plotH} ${basinPts} ${padL + plotW},${padT + plotH}`;

    let grid = '';
    for (let i = 0; i <= 3; i++) {
      const y = padT + (i / 3) * plotH;
      const val = Math.round(tier.maxGb * (1 - i / 3));
      grid += `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#ededed" stroke-width="1"/>`;
      grid += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="#8a8a8a" font-size="10" font-family="JetBrains Mono, monospace">${val}G</text>`;
    }

    let xLabels = '';
    labels.forEach((lbl, idx) => {
      const x = padL + (idx / (labels.length - 1)) * plotW;
      xLabels += `<text x="${x}" y="${h - 8}" text-anchor="middle" fill="#6a6a6a" font-size="10" font-family="JetBrains Mono, monospace">${lbl}</text>`;
    });

    svg.innerHTML = `
      <defs>
        <linearGradient id="mistralBasinGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fa520f" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#ffd06a" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      ${grid}
      ${xLabels}
      <polyline points="${fullPts}" fill="none" stroke="#8a8a8a" stroke-width="1.8" stroke-dasharray="5 4"/>
      <polygon points="${basinArea}" fill="url(#mistralBasinGrad)"/>
      <polyline points="${basinPts}" fill="none" stroke="#fa520f" stroke-width="2.6" stroke-linejoin="round"/>
    `;
  };

  const applyTier = (tier: PolyTier) => {
    activeTier = tier;
    tabsEl.querySelectorAll<HTMLButtonElement>('.segmented-tab').forEach((btn) => {
      const isMatch = btn.dataset.tier === tier.id;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });

    const setText = (id: string, val: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    const setWidth = (id: string, pct: number) => {
      const el = document.getElementById(id) as HTMLElement | null;
      if (el) el.style.width = `${pct}%`;
    };

    setText('polyHwTitle', tier.hw);
    setText('polyModelTag', tier.model);
    setText('polyHotVal', `${tier.hot}%`);
    setText('polyWarmVal', `${tier.warm}%`);
    setText('polyColdVal', `${tier.cold}%`);
    setWidth('polyHotBar', tier.hot);
    setWidth('polyWarmBar', tier.warm);
    setWidth('polyColdBar', tier.cold);
    setText('polyHotNote', tier.hotNote);
    setText('polyWarmNote', tier.warmNote);
    setText('polyColdNote', tier.coldNote);
    setText('polyTokVal', tier.tokText);
    setText('polyTokUnit', tier.tokUnit);
    setText('polyVramVal', `${tier.vramUsed} GB`);
    setText('polyVramCap', tier.vramCap);
    setText('polyHighlightBadge', tier.badge);
    setText('polyNoteText', tier.summary);
    drawBasinSvg(tier);
  };

  POLY_TIERS.forEach((tier) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'segmented-tab';
    btn.dataset.tier = tier.id;
    btn.role = 'tab';
    btn.textContent = tier.tab;
    btn.addEventListener('click', () => applyTier(tier));
    tabsEl.appendChild(btn);
  });

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const renderCanvas = () => {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#141416';
    ctx.fillRect(0, 0, width, height);

    // Subtle grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let x = 32; x < width; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    const srcX = Math.max(46, width * 0.11);
    const dstX = width - Math.max(58, width * 0.13);
    const midY = height * 0.5;
    const laneYs = [height * 0.22, height * 0.5, height * 0.78];
    const laneColors = ['#fa520f', '#ffb83e', '#8e9aaf'];
    const laneLabels = ['GPU HOT', 'RAM WARM', 'NVME COLD'];
    const lanePcts = [activeTier.hot, activeTier.warm, activeTier.cold];

    // Draw 3 Bezier stratum highways
    laneYs.forEach((ly, i) => {
      ctx.beginPath();
      ctx.moveTo(srcX, midY);
      ctx.bezierCurveTo(width * 0.32, midY, width * 0.34, ly, width * 0.5, ly);
      ctx.bezierCurveTo(width * 0.66, ly, width * 0.68, midY, dstX, midY);
      ctx.strokeStyle = i === 0 ? 'rgba(250, 82, 15, 0.35)' : i === 1 ? 'rgba(255, 184, 62, 0.32)' : 'rgba(142, 154, 175, 0.25)';
      ctx.lineWidth = 2 + (lanePcts[i] / 100) * 4;
      ctx.stroke();

      // Stratum node block at center
      const bw = 114;
      const bh = 32;
      const bx = width * 0.5 - bw / 2;
      const by = ly - bh / 2;
      ctx.fillStyle = '#1f1f23';
      ctx.strokeStyle = laneColors[i];
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${laneLabels[i]} ${lanePcts[i]}%`, width * 0.5, ly + 4);
    });

    // Animated token packets along curves
    packets.forEach((p) => {
      if (!prefersReduced) {
        const boost = p.lane === 0 ? 1.4 : p.lane === 1 ? 1.0 : 0.65;
        p.progress = (p.progress + p.speed * boost) % 1;
      }
      const ly = laneYs[p.lane];
      const u = p.progress;
      let px: number;
      let py: number;
      if (u < 0.5) {
        const s = u * 2;
        px = srcX + (width * 0.5 - srcX) * s;
        py = midY + (ly - midY) * (s * s * (3 - 2 * s));
      } else {
        const s = (u - 0.5) * 2;
        px = width * 0.5 + (dstX - width * 0.5) * s;
        py = ly + (midY - ly) * (s * s * (3 - 2 * s));
      }
      ctx.fillStyle = laneColors[p.lane];
      ctx.fillRect(px - 4, py - 3, 8, 6);
    });

    // Router & Output Endpoints
    const drawNode = (x: number, y: number, title: string, sub: string, border: string) => {
      ctx.fillStyle = '#252529';
      ctx.strokeStyle = border;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x - 40, y - 24, 80, 48, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(title, x, y - 3);
      ctx.fillStyle = '#ffd06a';
      ctx.font = '400 10px "JetBrains Mono", monospace';
      ctx.fillText(sub, x, y + 13);
    };

    drawNode(srcX, midY, 'MOE GATE', 'TOKEN IN', '#ffb83e');
    const pulse = prefersReduced ? 0 : Math.sin(tick * 0.08) * 0.8;
    drawNode(dstX, midY, `${activeTier.tokText}`, 'TOK/S OUT', '#fa520f');
    void pulse;

    if (!prefersReduced) {
      tick++;
      requestAnimationFrame(renderCanvas);
    }
  };

  applyTier(POLY_TIERS[0]);
  resize();
  renderCanvas();
  window.addEventListener('resize', resize);
}

/* =========================================================================
   3. KERNEL & HERDR-CORE TABS
   ========================================================================= */
function initKernelTabs(): void {
  const stage = document.getElementById('kernelStage');
  const tabs = document.getElementById('kernelTabs');
  if (!stage || !tabs) return;

  const CONTENT: Record<string, { rows: [string, string][] }> = {
    l1l2: {
      rows: [
        ['L1 桌面壳热升级', 'UI 重载期间 Claude Code / Codex / Pi / Antigravity 零中断'],
        ['L2 断点续跑内核', '意外崩溃或系统重启后自动恢复上下文与待办队列'],
        ['守护进程隔离', '单 Agent 异常绝不拖垮整个本地工作台'],
      ],
    },
    herdr: {
      rows: [
        ['WebGL 分屏终端', '60fps 多会话并排输出，原生支持结构化代码 Diff 审阅'],
        ['双向指令回放', '每条终端命令与文件变更可追溯至对应 Memory Wiki 节点'],
        ['Live Center 统一视图', '跨进程状态、外发审批与模型吞吐一屏掌控'],
      ],
    },
    oom: {
      rows: [
        ['Tier 1 · 推理引擎 (11.2 GB)', 'PolyStrata 模型权重与 BasinKV 锁定保护'],
        ['Tier 2 · 活跃 Agent (3.4 GB)', 'Claude Code / Codex 优先保活，绝不误杀'],
        ['Tier 3 · 浏览器沙盒 (2.1 GB)', 'Open Kitchen 标签页空闲自动休眠回收'],
        ['Tier 4 · 闲置缓存 (可一键减压)', '点击安全减压瞬间释放 3.8 GB 防 OOM'],
      ],
    },
  };

  const render = (key: string) => {
    const data = CONTENT[key] || CONTENT.l1l2;
    stage.innerHTML = data.rows
      .map(
        ([k, v]) =>
          `<div class="kernel-row"><span class="kernel-tag">${k}</span><span style="color:var(--slate);text-align:right">${v}</span></div>`
      )
      .join('');
    tabs.querySelectorAll<HTMLButtonElement>('.pill-tab').forEach((b) => {
      const on = b.dataset.ktab === key;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
  };

  tabs.querySelectorAll<HTMLButtonElement>('.pill-tab').forEach((b) => {
    b.addEventListener('click', () => render(b.dataset.ktab || 'l1l2'));
  });
  render('l1l2');
}

/* =========================================================================
   4. PRIVACY AIRLOCK SANDBOX + AIR-GAP 0 B LOCK
   ========================================================================= */
interface AirlockScenario {
  id: string;
  label: string;
  desc: string;
  latency: string;
  rawHtml: string;
  cloudHtml: string;
  restoredHtml: string;
  localOnlyHtml: string;
}

const AIRLOCK_SCENARIOS: AirlockScenario[] = [
  {
    id: 'apikey',
    label: '场景 1 · API 密钥脱敏',
    desc: '排查生产网关限流日志，包含真实 OpenAI / 云厂商 API Key。',
    latency: '0.38 ms',
    rawHtml:
      '排查结算服务超时，临时凭证为 <span class="tok-secret">sk-live-9f8a7c2e41b09d55e1</span>，请生成限流重试补丁。',
    cloudHtml:
      '排查结算服务超时，临时凭证为 <span class="tok-mask">[MASK_KEY_01]</span>，请生成限流重试补丁。',
    restoredHtml:
      '已生成指数退避重试补丁，已自动绑定凭证 <span class="tok-restored">sk-live-9f8a7c2e41b09d55e1</span>（原词未离机）。',
    localOnlyHtml:
      '【Air-Gap 四进程纯本地推理】PolyStrata 125B 直接在本机 RAM 生成退避补丁，公网出站字节数严格锁定 0 B。',
  },
  {
    id: 'intranet',
    label: '场景 2 · 内网 IP 10.24.8.19',
    desc: '诊断核心数据库主从延迟，涉及公司私网拓扑地址与端口。',
    latency: '0.31 ms',
    rawHtml:
      '检查 <span class="tok-secret">10.24.8.19:5432</span> 从库 WAL 同步积压，并核对备份节点 <span class="tok-secret">10.24.8.22</span>。',
    cloudHtml:
      '检查 <span class="tok-mask">[MASK_IP_A]:5432</span> 从库 WAL 同步积压，并核对备份节点 <span class="tok-mask">[MASK_IP_B]</span>。',
    restoredHtml:
      '建议在 <span class="tok-restored">10.24.8.19:5432</span> 提升 wal_sender 并发，并校验 <span class="tok-restored">10.24.8.22</span> 磁盘 IO。',
    localOnlyHtml:
      '【Air-Gap 纯本地模式】已在本地诊断 10.24.8.19 拓扑并生成只读 SQL 巡检脚本，零外发公网请求。',
  },
  {
    id: 'codename',
    label: '场景 3 · 机密项目代号',
    desc: '起草未公开收购与硬件架构纪要，屏蔽机密项目代号与标的。',
    latency: '0.44 ms',
    rawHtml:
      '汇总 <span class="tok-secret">Project-Helios-M4</span> 与 <span class="tok-secret">Northstar-Labs</span> 的 Q4 估值敏感条款。',
    cloudHtml:
      '汇总 <span class="tok-mask">[MASK_PROJ_01]</span> 与 <span class="tok-mask">[MASK_ORG_02]</span> 的 Q4 估值敏感条款。',
    restoredHtml:
      '已完成 <span class="tok-restored">Project-Helios-M4</span> 与 <span class="tok-restored">Northstar-Labs</span> 条款比对，待 SHA-256 哈希锁审批。',
    localOnlyHtml:
      '【Air-Gap 纯本地模式】机密纪要全程停留本地 Memory Wiki，四进程断网隔离运行，0 B 流出本机。',
  },
];

function initAirlock(): void {
  const tabsEl = document.getElementById('airlockScenarioTabs');
  const lockBtn = document.getElementById('airgapToggleBtn');
  const lockLbl = document.getElementById('airgapBtnLabel');
  const replayBtn = document.getElementById('airlockReplayBtn');
  const auditEl = document.getElementById('netAuditRows');
  const takeoverBtn = document.getElementById('takeoverBtn');
  const takeoverCopy = document.getElementById('takeoverCopy');
  if (!tabsEl || !lockBtn || !lockLbl || !auditEl) return;

  let active = AIRLOCK_SCENARIOS[0];
  let airGap = false;
  let takeoverActive = false;

  const renderSvg = () => {
    const svg = document.getElementById('airlockSvg');
    if (!svg) return;
    if (airGap) {
      svg.innerHTML = `
        <rect x="10" y="24" width="94" height="108" rx="8" fill="#27272b" stroke="#fa520f" stroke-width="1.5"/>
        <text x="57" y="54" text-anchor="middle" fill="#ffd06a" font-size="10" font-family="JetBrains Mono, monospace">LOCAL RAM</text>
        <text x="57" y="76" text-anchor="middle" fill="#fff" font-size="11" font-family="JetBrains Mono, monospace">4 PROCS</text>
        <text x="57" y="96" text-anchor="middle" fill="#ff8105" font-size="10" font-family="JetBrains Mono, monospace">100% LOCAL</text>
        <line x1="104" y1="78" x2="152" y2="78" stroke="#cc3a05" stroke-width="2" stroke-dasharray="4 4"/>
        <rect x="152" y="48" width="52" height="60" rx="6" fill="#cc3a05"/>
        <text x="178" y="74" text-anchor="middle" fill="#fff" font-size="10" font-weight="700" font-family="JetBrains Mono, monospace">0 B</text>
        <text x="178" y="90" text-anchor="middle" fill="#ffd06a" font-size="9" font-family="JetBrains Mono, monospace">LOCKED</text>
        <line x1="204" y1="78" x2="232" y2="78" stroke="#555" stroke-width="1.5" stroke-dasharray="3 4"/>
        <rect x="232" y="42" width="78" height="72" rx="8" fill="#18181a" stroke="#444" stroke-dasharray="4 3"/>
        <text x="271" y="74" text-anchor="middle" fill="#777" font-size="10" font-family="JetBrains Mono, monospace">CLOUD API</text>
        <text x="271" y="92" text-anchor="middle" fill="#cc3a05" font-size="10" font-family="JetBrains Mono, monospace">SEVERED</text>
      `;
    } else {
      svg.innerHTML = `
        <rect x="10" y="26" width="88" height="104" rx="8" fill="#27272b" stroke="#ffd06a" stroke-width="1.4"/>
        <text x="54" y="58" text-anchor="middle" fill="#ffd06a" font-size="10" font-family="JetBrains Mono, monospace">VOLATILE</text>
        <text x="54" y="76" text-anchor="middle" fill="#fff" font-size="11" font-family="JetBrains Mono, monospace">RAM MAP</text>
        <text x="54" y="96" text-anchor="middle" fill="#a8a8a8" font-size="9" font-family="JetBrains Mono, monospace">0 DISK I/O</text>
        <path d="M98 62 L222 62" stroke="#fa520f" stroke-width="2.2" marker-end="url(#arrO)"/>
        <path d="M222 96 L98 96" stroke="#ffd06a" stroke-width="2.2"/>
        <rect x="122" y="44" width="76" height="14" rx="3" fill="#1c1c1e"/>
        <text x="160" y="54" text-anchor="middle" fill="#fa520f" font-size="9" font-family="JetBrains Mono, monospace">[MASK_*] ONLY</text>
        <rect x="122" y="102" width="76" height="14" rx="3" fill="#1c1c1e"/>
        <text x="160" y="112" text-anchor="middle" fill="#ffd06a" font-size="9" font-family="JetBrains Mono, monospace">SSE RESTORE</text>
        <rect x="222" y="34" width="88" height="88" rx="8" fill="#27272b" stroke="#6a6a6a"/>
        <text x="266" y="72" text-anchor="middle" fill="#fff" font-size="10" font-family="JetBrains Mono, monospace">CLOUD LLM</text>
        <text x="266" y="90" text-anchor="middle" fill="#a8a8a8" font-size="9" font-family="JetBrains Mono, monospace">BLIND TO RAW</text>
      `;
    }
  };

  const renderAudit = () => {
    const items: [string, string][] = airGap
      ? [
          ['本地 PolyStrata 推理', '127.0.0.1 · 放行'],
          ['云端模型 API 出站', '0 B · 硬阻断'],
          ['外部 Webhook / 邮件', '0 B · 硬阻断'],
          ['Ed25519 更新检查', '0 B · 离线冻结'],
          ['遥测与错误上报', '0 B · 永久关闭'],
        ]
      : [
          ['本地 PolyStrata 推理', '127.0.0.1 · 优先'],
          ['脱敏云端占位载荷', '已脱敏 · 原词 0 B'],
          ['外部 Webhook / 邮件', 'SHA-256 审批门控'],
          ['Ed25519 签名通道', 'Worker 公钥锁定'],
          ['遥测与错误上报', '0 B · 默认静默'],
        ];
    auditEl.innerHTML = items
      .map(
        ([k, v]) =>
          `<div class="audit-row"><span>${k}</span><span class="mono" style="color:var(--primary-deep)">${v}</span></div>`
      )
      .join('');
  };

  const updateView = () => {
    tabsEl.querySelectorAll<HTMLButtonElement>('.pill-tab').forEach((btn) => {
      const on = btn.dataset.sid === active.id;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
    });

    const setHtml = (id: string, html: string) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = html;
    };
    const setText = (id: string, text: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setText('airlockLatency', airGap ? '0.00 ms 外发' : active.latency);
    setText('airlockDesc', active.desc);
    setHtml('airlockRawBox', active.rawHtml);

    if (airGap) {
      setText('airlockOutBytes', '公网出站 0 B');
      setText('airlockCol3Title', '03 · Air-Gap 纯本地四进程结果');
      setText('airlockCol3Badge', '0 B 硬锁');
      setText('airlockCloudLabel', '公网出站通道状态：');
      setHtml('airlockCloudBox', '<span class="tok-mask">BLOCKED · 0 BYTES TRANSMITTED TO PUBLIC NETWORK</span>');
      setText('airlockRestoredLabel', '本地 PolyStrata 离线响应：');
      setHtml('airlockRestoredBox', active.localOnlyHtml);
    } else {
      setText('airlockOutBytes', '原词离机 0 B');
      setText('airlockCol3Title', '03 · 云端视角 → SSE 原位还原');
      setText('airlockCol3Badge', '双向可逆');
      setText('airlockCloudLabel', '云端实际接收到的脱敏载荷：');
      setHtml('airlockCloudBox', active.cloudHtml);
      setText('airlockRestoredLabel', 'SSE 流式返回本机毫秒还原：');
      setHtml('airlockRestoredBox', active.restoredHtml);
    }

    const banner = document.getElementById('airlockStateBanner');
    if (banner) {
      banner.classList.toggle('is-airgap', airGap);
      banner.textContent = airGap
        ? 'AIR-GAP 0 B LOCKED · 四进程纯本地硬隔离'
        : 'VOLATILE RAM · 仅发占位符，原词留在本机';
    }

    lockBtn.classList.toggle('is-locked', airGap);
    lockBtn.setAttribute('aria-pressed', String(airGap));
    lockLbl.textContent = airGap ? 'Air-Gap 0 B 纯本地硬锁：已开启' : 'Air-Gap 0 B 纯本地硬锁：关闭';
    renderSvg();
    renderAudit();
  };

  AIRLOCK_SCENARIOS.forEach((sc) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill-tab';
    btn.dataset.sid = sc.id;
    btn.role = 'tab';
    btn.textContent = sc.label;
    btn.addEventListener('click', () => {
      active = sc;
      updateView();
    });
    tabsEl.appendChild(btn);
  });

  lockBtn.addEventListener('click', () => {
    airGap = !airGap;
    updateView();
  });

  replayBtn?.addEventListener('click', () => {
    const boxes = ['airlockRawBox', 'airlockCloudBox', 'airlockRestoredBox']
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    if (!prefersReduced) {
      gsap.fromTo(
        boxes,
        { opacity: 0.35, y: 6 },
        { opacity: 1, y: 0, duration: 0.35, stagger: 0.12, ease: 'power2.out' }
      );
    }
  });

  takeoverBtn?.addEventListener('click', () => {
    takeoverActive = !takeoverActive;
    if (takeoverCopy) {
      takeoverCopy.textContent = takeoverActive
        ? '【已接管 HUMAN CONTROL】Agent 自动暂停输入，你正在直接操作内置浏览器；处理完毕点击即可交还代理继续执行。'
        : '浏览器代理全程可见；遇到验证码、支付或高敏操作，一键接管键鼠，完成后无缝交还继续执行。';
    }
    takeoverBtn.textContent = takeoverActive ? '交还 Agent 自动执行' : '切换模拟 Take Over 接管';
  });

  updateView();
}

/* =========================================================================
   5. HARDWARE BENCHMARKS + LOCOMO 95% + LINGER BENCHMARK
   ========================================================================= */
interface BenchRow {
  platform: 'mac' | 'nvidia';
  hw: string;
  model: string;
  tok: number;
  score: number;
  tier: string;
}

const BENCH_ROWS: BenchRow[] = [
  { platform: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tok: 41, score: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { platform: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tok: 30, score: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 50, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 68, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6' },
];

const LOCOMO_DATA = [
  { name: 'LingerX Memory Wiki (本机纯文本)', val: 95.0, top: true },
  { name: 'Zep', val: 94.7, top: false },
  { name: 'Mem0', val: 92.5, top: false },
  { name: 'Hindsight', val: 92.0, top: false },
  { name: 'GPT-4o-mini', val: 72.9, top: false },
  { name: 'OpenAI Memory', val: 52.9, top: false },
];

const WORKFLOW_DATA = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, extra: '20/36', top: true },
  { name: 'GPT-5.6-Sol', val: 41.7, extra: '15/36', top: false },
  { name: 'GPT-5.6-Luna', val: 22.2, extra: '8/36', top: false },
];

function initBenchmarks(): void {
  const tbody = document.getElementById('benchTbody');
  const filterWrap = document.getElementById('benchFilterTabs');
  const summaryEl = document.getElementById('benchSummaryText');
  const locomoEl = document.getElementById('locomoBars');
  const workflowEl = document.getElementById('workflowBars');
  if (!tbody || !filterWrap) return;

  const renderTable = (filter: string) => {
    const list = filter === 'all' ? BENCH_ROWS : BENCH_ROWS.filter((r) => r.platform === filter);
    const maxTok = 128.5;
    tbody.innerHTML = list
      .map(
        (r) => `
        <tr>
          <td><strong>${r.hw}</strong></td>
          <td class="mono" style="font-size:13px;color:var(--slate)">${r.model}</td>
          <td>
            <div class="bench-bar-cell">
              <strong class="mono" style="min-width:74px">${r.tok} tok/s</strong>
              <div class="bench-mini-track">
                <div class="bench-mini-fill" style="width:${Math.round((r.tok / maxTok) * 100)}%"></div>
              </div>
            </div>
          </td>
          <td class="mono"><strong>${r.score}</strong></td>
          <td><span class="badge-cream">${r.tier}</span></td>
        </tr>`
      )
      .join('');

    const peak = Math.max(...list.map((r) => r.tok));
    const topScore = Math.max(...list.map((r) => r.score));
    if (summaryEl) {
      summaryEl.textContent = `当前筛选 ${list.length} 档实测 · 最高 ${peak} tok/s · SimplexAI ${topScore}`;
    }

    filterWrap.querySelectorAll<HTMLButtonElement>('.pill-tab').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.platform === filter);
    });
  };

  filterWrap.querySelectorAll<HTMLButtonElement>('.pill-tab').forEach((btn) => {
    btn.addEventListener('click', () => renderTable(btn.dataset.platform || 'all'));
  });

  if (locomoEl) {
    locomoEl.innerHTML = LOCOMO_DATA.map(
      (d) => `
      <div>
        <div class="bar-item-head ${d.top ? 'is-top' : ''}">
          <span>${d.name}</span>
          <span class="mono">${d.val.toFixed(1)}%</span>
        </div>
        <div class="bar-track"><div class="bar-fill ${d.top ? 'is-top' : ''}" style="width:${d.val}%"></div></div>
      </div>`
    ).join('');
  }

  if (workflowEl) {
    workflowEl.innerHTML = WORKFLOW_DATA.map(
      (d) => `
      <div>
        <div class="bar-item-head ${d.top ? 'is-top' : ''}">
          <span>${d.name}</span>
          <span class="mono">${d.val.toFixed(1)}% (${d.extra})</span>
        </div>
        <div class="bar-track"><div class="bar-fill ${d.top ? 'is-top' : ''}" style="width:${Math.round((d.val / 65) * 100)}%"></div></div>
      </div>`
    ).join('');
  }

  renderTable('all');
}

/* =========================================================================
   6. INSTALL COMMAND CENTER + DRY RUN + SHA-256 HASH-LOCK APPROVAL
   ========================================================================= */
interface PlatformSpec {
  id: string;
  label: string;
  shell: string;
  cmd: string;
  pkgs: string[];
  notes: string;
}

const PLATFORMS: PlatformSpec[] = [
  {
    id: 'macos',
    label: 'macOS',
    shell: 'macOS Apple Silicon · ZSH / BASH · 免 sudo',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    pkgs: ['Apple Silicon (.dmg)', '免 sudo 安装', '保留 ~/.lingerx'],
    notes: '原生 Metal 加速与统一内存零拷贝，支持 M1–M5 Ultra 全系列；升级完整保留本机 Memory Wiki 与配置。',
  },
  {
    id: 'windows',
    label: 'Windows',
    shell: 'Windows x64 · PowerShell · 免 UAC / 免 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    pkgs: ['setup.exe', 'portable.zip', '内置 PowerShell & Git Bash'],
    notes: '无需安装 WSL，开箱内置 PowerShell 与 Git Bash 代理环境；自动识别 NVIDIA 8 GB / 12 GB / 24 GB CUDA 显卡。',
  },
  {
    id: 'linux',
    label: 'Linux',
    shell: 'Linux x64 · SH / Docker Compose · 免 sudo',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    pkgs: ['.tar.gz 原生包', 'Docker Compose', 'LINGERX_DRY_RUN=1'],
    notes: '无 root 权限亦可完成用户态安装，支持 systemd 用户守护进程与强制 SHA-256 包校验。',
  },
  {
    id: 'mobile',
    label: 'Mobile',
    shell: 'Android APK & iOS TestFlight · 移动端审批伴侣',
    cmd: '# 访问 https://lingerx.oldwinter.top 获取 Android .apk 与 iOS TestFlight 签名包',
    pkgs: ['Android (.apk)', 'iOS TestFlight', '远程 SHA-256 哈希审批'],
    notes: '与本机桌面端端到端配对，随时接收外发 SHA-256 哈希锁审批卡与 Live Center 运行状态推送。',
  },
];

const ED25519_FP = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';
const GOOD_HASH = '9f4e2a18c7d3b60e551a89c4d2e7b10f63c8a912e4b7d019c5f28e64a8c1f02b';
const BAD_HASH = '9f4e2a18c7d3b60e551a89c4d2e7b10f63c8a912e4b7d019c5f28e64a8c1f02c';

function initInstallAndApproval(): void {
  const tabsEl = document.getElementById('installTabs');
  const shellEl = document.getElementById('installShellMeta');
  const cmdEl = document.getElementById('installCmdCode');
  const pkgsEl = document.getElementById('installPkgChips');
  const notesEl = document.getElementById('installNotes');
  const copyCmdBtn = document.getElementById('copyCmdBtn');
  const dryRunBtn = document.getElementById('dryRunBtn');
  const dryRunLog = document.getElementById('dryRunLog');
  const copyFpBtn = document.getElementById('copyFpBtn');

  let activePlatform = PLATFORMS[0];
  let dryTimer: number | null = null;

  const selectPlatform = (p: PlatformSpec) => {
    activePlatform = p;
    tabsEl?.querySelectorAll<HTMLButtonElement>('.segmented-tab').forEach((b) => {
      const on = b.dataset.pid === p.id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    if (shellEl) shellEl.textContent = p.shell;
    if (cmdEl) cmdEl.textContent = p.cmd;
    if (notesEl) notesEl.textContent = p.notes;
    if (pkgsEl) {
      pkgsEl.innerHTML = p.pkgs.map((tag) => `<span class="badge-cream">${tag}</span>`).join('');
    }
  };

  if (tabsEl) {
    PLATFORMS.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'segmented-tab';
      btn.dataset.pid = p.id;
      btn.role = 'tab';
      btn.textContent = p.label;
      btn.addEventListener('click', () => selectPlatform(p));
      tabsEl.appendChild(btn);
    });
    selectPlatform(PLATFORMS[0]);
  }

  copyCmdBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(activePlatform.cmd);
    } catch {
      // clipboard fallback
    }
    copyCmdBtn.textContent = '已复制到剪贴板';
    window.setTimeout(() => {
      copyCmdBtn.textContent = '复制安装命令';
    }, 1800);
  });

  copyFpBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(ED25519_FP);
    } catch {
      // clipboard fallback
    }
    copyFpBtn.textContent = '已复制指纹';
    window.setTimeout(() => {
      copyFpBtn.textContent = '复制指纹';
    }, 1800);
  });

  dryRunBtn?.addEventListener('click', () => {
    if (!dryRunLog) return;
    if (dryTimer) window.clearInterval(dryTimer);
    const lines = [
      `<div class="mono"><span class="c-orange">$</span> LINGERX_DRY_RUN=1 ${activePlatform.id === 'windows' ? 'irm install.ps1 | iex' : 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh'}</div>`,
      `<div class="mono c-yellow">[dry-run] 零副作用预检模式已开启 · 不写入系统目录</div>`,
      `<div class="mono">[edge] Cloudflare Worker Ed25519 验签（Fail-Closed）...</div>`,
      `<div class="mono c-green">[ok] 公钥指纹匹配: ${ED25519_FP}</div>`,
      `<div class="mono c-green">[ok] SHA-256 发行包摘要核验通过 · 检测到现有 ~/.lingerx 将自动保留</div>`,
      `<div class="mono c-yellow">[done] 预检通过（退出码 0）· 移除 LINGERX_DRY_RUN=1 即可正式安装</div>`,
    ];
    dryRunLog.innerHTML = '';
    let i = 0;
    const step = () => {
      if (i < lines.length) {
        dryRunLog.insertAdjacentHTML('beforeend', lines[i]);
        i++;
      } else if (dryTimer) {
        window.clearInterval(dryTimer);
        dryTimer = null;
      }
    };
    step();
    dryTimer = window.setInterval(step, prefersReduced ? 40 : 210);
  });

  // SHA-256 Hash-Lock Approval Card
  const badge = document.getElementById('approvalBadge');
  const payload = document.getElementById('approvalPayload');
  const digest = document.getElementById('approvalDigest');
  const feedback = document.getElementById('approvalFeedback');
  const approveBtn = document.getElementById('approveBtn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('tamperBtn');
  const resetBtn = document.getElementById('resetApprovalBtn');

  let tampered = false;

  const resetApproval = () => {
    tampered = false;
    if (badge) {
      badge.className = 'badge-dark';
      badge.textContent = 'PENDING · 0 B SENT';
    }
    if (payload) {
      payload.classList.remove('is-tampered');
      payload.innerHTML = `
        <div><strong>ACTION:</strong> POST /mail/dispatch</div>
        <div><strong>TO:</strong> partners@acme-atelier.eu</div>
        <div><strong>BODY:</strong> Q4 本地推理压测摘要（0 条敏感密钥 · 已过 Privacy Airlock）</div>`;
    }
    if (digest) digest.textContent = GOOD_HASH;
    if (feedback) {
      feedback.className = 'approval-msg';
      feedback.textContent = '等待所有者核验载荷摘要并决定是否放行。';
    }
    if (approveBtn) approveBtn.disabled = false;
  };

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      if (feedback) {
        feedback.className = 'approval-msg is-fused';
        feedback.textContent = '熔断阻断！载荷哈希与签发摘要不匹配（末尾 2b → 2c），拒绝放行。';
      }
      return;
    }
    if (badge) {
      badge.className = 'badge-orange';
      badge.textContent = 'APPROVED · HASH MATCH';
    }
    if (feedback) {
      feedback.className = 'approval-msg is-ok';
      feedback.textContent = 'SHA-256 摘要逐位吻合，气闸已放行本次外发并写入本地审计日志。';
    }
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    if (badge) {
      badge.className = 'badge-orange';
      badge.textContent = 'FUSED · 1-BYTE MISMATCH';
    }
    if (payload) {
      payload.classList.add('is-tampered');
      payload.innerHTML = `
        <div><strong>ACTION:</strong> POST /mail/dispatch</div>
        <div><strong>TO:</strong> partners@acme-atelier.<span class="tok-secret">ru</span>  <span class="mono" style="color:var(--primary-deep)">[1-BYTE TAMPERED]</span></div>
        <div><strong>BODY:</strong> Q4 本地推理压测摘要（0 条敏感密钥 · 已过 Privacy Airlock）</div>`;
    }
    if (digest) digest.textContent = `${BAD_HASH}  ≠ LOCKED`;
    if (feedback) {
      feedback.className = 'approval-msg is-fused';
      feedback.textContent = '检测到 1 字节载荷篡改！SHA-256 哈希锁立即熔断，外发通道已归零拦截（0 B）。';
    }
  });

  resetBtn?.addEventListener('click', resetApproval);
  resetApproval();
}

/* =========================================================================
   7. MOBILE MENU & GSAP SCROLL CHOREOGRAPHY (Safe, Zero-Stuck Opacity)
   ========================================================================= */
function initNavigationAndMotion(): void {
  const toggle = document.getElementById('mobileNavToggle');
  const drawer = document.getElementById('mobileNavMenu');
  toggle?.addEventListener('click', () => {
    const open = drawer?.classList.toggle('is-open') ?? false;
    toggle.setAttribute('aria-expanded', String(open));
  });
  drawer?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      drawer.classList.remove('is-open');
      toggle?.setAttribute('aria-expanded', 'false');
    });
  });

  if (prefersReduced) return;

  // Hero subtle entrance without hiding at opacity: 0 on first paint
  gsap.from('.hero-studio-card', {
    y: 18,
    duration: 0.7,
    ease: 'power3.out',
    clearProps: 'transform',
  });

  // Scroll-triggered subtle motion (never traps elements at opacity 0)
  gsap.utils.toArray<HTMLElement>('.gs-fade').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 20, opacity: 0.92 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 92%',
          once: true,
        },
      }
    );
  });

  // Sunset stripe kinetic wave on scroll
  gsap.from('.sunset-stripe-band .stripe-row', {
    scaleX: 0.92,
    transformOrigin: 'left center',
    stagger: 0.05,
    duration: 0.55,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.sunset-stripe-band',
      start: 'top 95%',
      once: true,
    },
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initSunsetCanvas();
  initPolyStrata();
  initKernelTabs();
  initAirlock();
  initBenchmarks();
  initInstallAndApproval();
  initNavigationAndMotion();
});

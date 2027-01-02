import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. Hero Interactive Work OS Board + Live Canvas 2D Status Pulse Timeline   */
/* -------------------------------------------------------------------------- */
const HERO_BOARD_ROWS = [
  {
    tag: 'POLYSTRATA MOE',
    headline: 'RTX 3060 12 GB + 64 GB RAM 稳态 45.5 tok/s',
    summary: '热专家驻留 GPU VRAM，温专家协同系统 RAM，冷专家零阻塞按需调入 NVMe；全程本地运行零云端 Token 费。',
    color: '#2a5c4e',
    bars: [0.88, 0.72, 0.94, 0.81],
  },
  {
    tag: 'BASINKV + DFLASH2',
    headline: 'RTX 4090 D 24 GB · 256K 上下文峰值 399 tok/s',
    summary: 'BasinKV 稀疏卸载结合 DFlash2 投机解码，消费级旗舰显卡实现超长上下文极速吞吐；Apple M5 Ultra 稳态 105 tok/s。',
    color: '#fdab3d',
    bars: [0.96, 0.91, 0.98, 0.89],
  },
  {
    tag: 'MEMORY WIKI · ANOTHER ME',
    headline: 'LoCoMo 长程记忆 95.0% 第一 · 无变化 0 Token',
    summary: '每夜 Dreaming 将邮件、聊天与会议沉淀为本机纯文本 Markdown 知识图谱，跨 Claude Code / Codex / Pi / Antigravity 全员共享。',
    color: '#9d50dd',
    bars: [0.95, 0.84, 0.92, 0.97],
  },
  {
    tag: 'PRIVACY AIRLOCK',
    headline: '易失 RAM 双向脱敏 · Air-Gap 0 B 四进程硬锁',
    summary: '原词永不离机、永不落盘，SSE 毫秒级原位还原；支持 Fill-Not-Reveal 凭据金库与 Browser Open Kitchen 一键 Take Over。',
    color: '#6161ff',
    bars: [0.90, 0.95, 0.86, 0.94],
  },
  {
    tag: 'HERDR-CORE · L1/L2',
    headline: '热升级 0 中断 · 24 GB 四级进程归因防 OOM',
    summary: 'L1 桌面壳升级不杀活跃 Agent，L2 异常重启断点续跑；内置 WebGL 分屏终端与结构化 Diff 对话。',
    color: '#0073ea',
    bars: [0.85, 0.88, 0.91, 0.93],
  },
];

function initHeroBoard() {
  const rows = Array.from(document.querySelectorAll<HTMLTableRowElement>('#mo-hero-rows tr'));
  const tagEl = document.getElementById('mo-board-tag');
  const headEl = document.getElementById('mo-board-headline');
  const sumEl = document.getElementById('mo-board-summary');
  const canvas = document.getElementById('mo-hero-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');

  let activeIdx = 0;

  rows.forEach((tr) => {
    tr.addEventListener('click', () => {
      activeIdx = Number(tr.dataset.row || '0');
      rows.forEach((r) => r.classList.toggle('is-selected', r === tr));
      const d = HERO_BOARD_ROWS[activeIdx];
      if (tagEl) tagEl.textContent = d.tag;
      if (headEl) headEl.textContent = d.headline;
      if (sumEl) sumEl.textContent = d.summary;
    });
  });

  if (!canvas || !ctx) return;
  const labels = ['VRAM / ROUTER', 'BASINKV 256K', 'MEMORY WIKI', 'AIRLOCK RAM'];
  const colors = ['#6161ff', '#fdab3d', '#9d50dd', '#2a5c4e'];

  function draw(elapsedMs: number) {
    const t = elapsedMs / 1000;
    const w = canvas!.width;
    const h = canvas!.height;
    const item = HERO_BOARD_ROWS[activeIdx];

    ctx!.clearRect(0, 0, w, h);

    // Subtle vertical work-os timeline columns
    ctx!.strokeStyle = '#eef0f8';
    ctx!.lineWidth = 1;
    for (let x = 24; x < w; x += 52) {
      ctx!.beginPath();
      ctx!.moveTo(x, 12);
      ctx!.lineTo(x, h - 12);
      ctx!.stroke();
    }

    // 4 animated timeline pills (monday.com Gantt / status pill aesthetic)
    labels.forEach((lbl, idx) => {
      const y = 26 + idx * 46;
      const base = item.bars[idx];
      const wobble = Math.sin(t * 2.2 + idx * 1.1) * 0.05;
      const barW = Math.round((w - 148) * Math.min(0.98, Math.max(0.35, base + wobble)));

      // Label
      ctx!.fillStyle = '#535768';
      ctx!.font = '500 11px Poppins, sans-serif';
      ctx!.fillText(lbl, 16, y + 17);

      // Track
      ctx!.fillStyle = '#f0f3ff';
      ctx!.beginPath();
      ctx!.roundRect(122, y + 4, w - 140, 20, 10);
      ctx!.fill();

      // Colored status pill bar
      ctx!.fillStyle = colors[idx];
      ctx!.beginPath();
      ctx!.roundRect(122, y + 4, barW, 20, 10);
      ctx!.fill();

      // Animated bright pulse dot sliding inside pill
      const pulseX = 132 + ((t * 75 + idx * 54) % Math.max(24, barW - 20));
      ctx!.beginPath();
      ctx!.arc(pulseX, y + 14, 3.5, 0, Math.PI * 2);
      ctx!.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx!.fill();
    });

    // Active status indicator footer inside canvas
    ctx!.fillStyle = item.color;
    ctx!.beginPath();
    ctx!.arc(22, h - 16, 4.5, 0, Math.PI * 2);
    ctx!.fill();
    ctx!.fillStyle = '#323338';
    ctx!.font = '500 11px Poppins, sans-serif';
    ctx!.fillText(`ACTIVE STREAM · ${item.tag} · 0 CLOUD TOKENS`, 34, h - 12);
  }

  mountCanvasLoop(canvas, ({ elapsedMs }) => draw(elapsedMs), { initialTimeMs: 1000 });
}

/* -------------------------------------------------------------------------- */
/* 2. PolyStrata MoE + BasinKV Workbench                                      */
/* -------------------------------------------------------------------------- */
interface MoTier {
  title: string;
  speed: number;
  dflashSpeed?: number;
  note: string;
  dflashNote?: string;
  ctx: string;
  vram: string;
  ram: string;
  hot: number;
  warm: number;
  insight: string;
}

const MO_TIERS: Record<string, MoTier> = {
  '8gb': {
    title: 'Qwen4-35B-A3B · 消费级 8 GB 显存 + BasinKV 128K',
    speed: 94.0,
    note: '消费级 8 GB 显存实测 82–94 tok/s @ 128K',
    ctx: '128K',
    vram: '7.4 GB',
    ram: '14.6 GB',
    hot: 0.45,
    warm: 0.37,
    insight: 'BasinKV 稀疏卸载让 8 GB 消费级显卡也能在 128K 上下文下保持 82–94 tok/s 高速生成。',
  },
  '12gb': {
    title: 'Qwen3.8-Flash-Next (125B MoE) · RTX 3060 12 GB + 64 GB RAM',
    speed: 45.5,
    note: 'RTX 3060 12 GB + 64 GB RAM 协同实测 45.5 tok/s',
    ctx: '128K',
    vram: '11.4 GB',
    ram: '48.2 GB',
    hot: 0.35,
    warm: 0.46,
    insight: '热专家常驻 GPU 显存，温专家协同内存，冷专家按需零阻塞调入 NVMe，畅跑 125B 大脑。',
  },
  '24gb': {
    title: 'Qwen4-35B-A3B · RTX 4090 D 24 GB + BasinKV 256K',
    speed: 191.0,
    dflashSpeed: 399.0,
    note: 'RTX 4090 D 24 GB 实测 131–191 tok/s @ 256K',
    dflashNote: 'DFlash2 投机解码开启 · 256K 上下文峰值 399 tok/s',
    ctx: '256K',
    vram: '21.8 GB',
    ram: '18.0 GB',
    hot: 0.70,
    warm: 0.22,
    insight: '24 GB 显卡配合 DFlash2 投机解码冲破 399 tok/s，本地多代理并发无等待。',
  },
  m5: {
    title: 'Qwen4-35B-A3B · Apple M5 Ultra 统一内存',
    speed: 105.0,
    note: 'Apple M5 Ultra 256K 上下文稳态 105 tok/s',
    ctx: '256K',
    vram: '统一内存池',
    ram: '零拷贝直通',
    hot: 0.74,
    warm: 0.20,
    insight: '统一内存免除显存与内存搬运瓶颈，256K 超长项目代码库稳定维持 105 tok/s。',
  },
};

function initPolyStrata() {
  const chips = Array.from(document.querySelectorAll<HTMLButtonElement>('#polystrata .mo-switch-chip'));
  const dflashBtn = document.getElementById('mo-dflash-btn') as HTMLButtonElement | null;
  const titleEl = document.getElementById('mo-poly-title');
  const speedEl = document.getElementById('mo-poly-speed');
  const noteEl = document.getElementById('mo-poly-note');
  const ctxEl = document.getElementById('mo-poly-ctx');
  const vramEl = document.getElementById('mo-poly-vram');
  const ramEl = document.getElementById('mo-poly-ram');
  const insightEl = document.getElementById('mo-poly-insight');
  const canvas = document.getElementById('mo-poly-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');

  let active = '12gb';
  let dflashOn = false;
  let shownSpeed = 45.5;

  function sync() {
    const t = MO_TIERS[active];
    const can = Boolean(t.dflashSpeed);
    if (!can) dflashOn = false;

    if (dflashBtn) {
      dflashBtn.disabled = !can;
      dflashBtn.classList.toggle('is-on', dflashOn);
      dflashBtn.setAttribute('aria-pressed', String(dflashOn));
      dflashBtn.textContent = dflashOn ? 'DFlash2 投机解码：已开启 (399 tok/s)' : can ? 'DFlash2 投机解码：关闭' : 'DFlash2：仅 4090 D 档';
    }

    const target = dflashOn && t.dflashSpeed ? t.dflashSpeed : t.speed;
    if (titleEl) titleEl.textContent = t.title;
    if (noteEl) noteEl.textContent = dflashOn && t.dflashNote ? t.dflashNote : t.note;
    if (ctxEl) ctxEl.textContent = t.ctx;
    if (vramEl) vramEl.textContent = t.vram;
    if (ramEl) ramEl.textContent = t.ram;
    if (insightEl) insightEl.textContent = t.insight;

    if (speedEl) {
      if (prefersReduced) {
        shownSpeed = target;
        speedEl.textContent = target % 1 === 0 ? target.toFixed(0) : target.toFixed(1);
      } else {
        const obj = { v: shownSpeed };
        gsap.to(obj, {
          v: target,
          duration: 0.5,
          ease: 'power2.out',
          onUpdate: () => {
            shownSpeed = obj.v;
            speedEl.textContent = obj.v % 1 === 0 ? obj.v.toFixed(0) : obj.v.toFixed(1);
          },
        });
      }
    }
  }

  chips.forEach((c) => {
    c.addEventListener('click', () => {
      active = c.dataset.tier || '12gb';
      chips.forEach((x) => {
        x.classList.toggle('is-active', x === c);
        x.setAttribute('aria-selected', String(x === c));
      });
      if (active === '24gb') dflashOn = true;
      sync();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    if (!MO_TIERS[active].dflashSpeed) return;
    dflashOn = !dflashOn;
    sync();
  });

  sync();

  if (!canvas || !ctx) return;

  function render(elapsedMs: number) {
    const t = elapsedMs / 1000;
    const tier = MO_TIERS[active];
    const w = canvas!.width;
    const h = canvas!.height;
    ctx!.clearRect(0, 0, w, h);

    // Clean Work OS grid lines
    ctx!.strokeStyle = '#eef0fa';
    ctx!.lineWidth = 1;
    for (let x = 24; x < w; x += 48) {
      ctx!.beginPath();
      ctx!.moveTo(x, 16);
      ctx!.lineTo(x, h - 16);
      ctx!.stroke();
    }

    // Left: 3 MoE Tier Swimlanes (Hot #6161ff / Warm #fdab3d / Cold #2a5c4e)
    const lanes = [
      { name: 'HOT · GPU VRAM', y: 58, color: '#6161ff', ratio: tier.hot },
      { name: 'WARM · SYSTEM RAM', y: 138, color: '#fdab3d', ratio: tier.warm },
      { name: 'COLD · NVME ZERO-STALL', y: 218, color: '#2a5c4e', ratio: Math.max(0.06, 1 - tier.hot - tier.warm) },
    ];

    const speedMult = dflashOn ? 2.4 : 1.0;

    lanes.forEach((ln, idx) => {
      ctx!.fillStyle = '#ffffff';
      ctx!.strokeStyle = '#dddfeb';
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.roundRect(22, ln.y - 26, 420, 60, 14);
      ctx!.fill();
      ctx!.stroke();

      ctx!.fillStyle = '#323338';
      ctx!.font = '600 11px Poppins, sans-serif';
      ctx!.fillText(ln.name, 36, ln.y - 7);

      ctx!.fillStyle = '#808080';
      ctx!.font = '400 11px Poppins, sans-serif';
      ctx!.fillText(`${Math.round(ln.ratio * 100)}% 权重路由`, 340, ln.y - 7);

      // 14 expert pills
      const activeCount = Math.max(1, Math.round(ln.ratio * 14));
      for (let i = 0; i < 14; i++) {
        const bx = 36 + i * 28;
        const by = ln.y + 4;
        const isOn = i < activeCount;
        const alpha = isOn ? 0.65 + 0.35 * Math.sin(t * 4 * speedMult + i * 0.6 + idx) : 1;
        ctx!.globalAlpha = isOn ? alpha : 1;
        ctx!.fillStyle = isOn ? ln.color : '#edf1fc';
        ctx!.beginPath();
        ctx!.roundRect(bx, by, 22, 16, 6);
        ctx!.fill();
      }
      ctx!.globalAlpha = 1;
    });

    // Right: BasinKV Sparse Curve Card
    ctx!.fillStyle = '#ffffff';
    ctx!.strokeStyle = '#dddfeb';
    ctx!.beginPath();
    ctx!.roundRect(464, 32, 254, 220, 16);
    ctx!.fill();
    ctx!.stroke();

    ctx!.fillStyle = '#6161ff';
    ctx!.font = '600 11.5px Poppins, sans-serif';
    ctx!.fillText(`BasinKV 稀疏上下文 (${tier.ctx})`, 482, 58);

    ctx!.beginPath();
    for (let i = 0; i <= 48; i++) {
      const u = i / 48;
      const px = 482 + u * 218;
      const basin = 0.15 + 0.72 * Math.exp(-u * 6.2) + 0.76 * Math.exp(-(1 - u) * 5.4);
      const jitter = Math.sin(u * 14 + t * 2.4 * speedMult) * 0.025;
      const py = 216 - Math.min(0.95, basin + jitter) * 124;
      if (i === 0) ctx!.moveTo(px, py);
      else ctx!.lineTo(px, py);
    }
    ctx!.strokeStyle = '#6161ff';
    ctx!.lineWidth = 2.6;
    ctx!.stroke();

    ctx!.lineTo(700, 218);
    ctx!.lineTo(482, 218);
    ctx!.closePath();
    ctx!.fillStyle = 'rgba(97, 97, 255, 0.12)';
    ctx!.fill();

    ctx!.fillStyle = '#535768';
    ctx!.font = '400 10.5px Poppins, sans-serif';
    ctx!.fillText('Attention Sink', 482, 236);
    ctx!.fillText('Recent Window', 616, 236);
  }

  mountCanvasLoop(canvas, ({ elapsedMs }) => render(elapsedMs), { initialTimeMs: 1000 });
}

/* -------------------------------------------------------------------------- */
/* 3. Privacy Airlock Inside Inverted Dark-Ink Panel                          */
/* -------------------------------------------------------------------------- */
const MO_AIRLOCK: Record<string, { i: string; m: string; o: string; g: string }> = {
  apikey: {
    i: `同步密钥 <span class="mo-hl-secret">sk-prod-9f8a7c2e41b09d3f</span> 对应的月度账单并写入本地台账。`,
    m: `同步密钥 <span class="mo-hl-mask">[AIRLOCK_KEY_01]</span> 对应的月度账单并写入本地台账。`,
    o: `SSE 流式还原完成：<span class="mo-hl-secret">sk-prod-9f8a7c2e41b09d3f</span> 仅存于易失 RAM，零落盘。`,
    g: `[Air-Gap 0 B 已锁定] 四进程公网全部切断，交由本地 PolyStrata 125B 直接处理，公网出站 = 0 B。`,
  },
  ip: {
    i: `分析内网地址 <span class="mo-hl-secret">10.24.8.19</span> 的慢查询日志，生成无锁索引变更脚本。`,
    m: `分析内网地址 <span class="mo-hl-mask">[LAN_NODE_A]</span> 的慢查询日志，生成无锁索引变更脚本。`,
    o: `已为 <span class="mo-hl-secret">10.24.8.19</span> 毫秒级原位还原 DDL 脚本，随时可在 Herdr-Core 审查。`,
    g: `[Air-Gap 0 B 已锁定] 内网拓扑 10.24.8.19 零外泄：本地引擎闭环输出 SQL 方案，出站 = 0 B。`,
  },
  codename: {
    i: `归档 <span class="mo-hl-secret">Project-Aurora-M&amp;A</span> 尽调纪要，并用 <span class="mo-hl-secret">Fill-Not-Reveal</span> 代填内网 SSO。`,
    m: `归档 <span class="mo-hl-mask">[CONFIDENTIAL_X3]</span> 尽调纪要，并调用 <span class="mo-hl-mask">[VAULT_PROXY_FILL]</span> 代填登录。`,
    o: `已原位还原 <span class="mo-hl-secret">Project-Aurora-M&amp;A</span> 至 Memory Wiki；凭据明文全程不暴露给模型。`,
    g: `[Air-Gap 0 B 已锁定] 机密项目与凭据金库 100% 本地物理隔离闭环，公网出站 = 0 B。`,
  },
};

function initAirlock() {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.mo-ink-tab'));
  const gapBtn = document.getElementById('mo-airgap-btn');
  const gapLbl = document.getElementById('mo-airgap-label');
  const panel = document.getElementById('mo-airlock-panel');
  const inEl = document.getElementById('mo-air-in');
  const midEl = document.getElementById('mo-air-mid');
  const outEl = document.getElementById('mo-air-out');
  const midTitle = document.getElementById('mo-air-mid-title');
  const midStatus = document.getElementById('mo-air-mid-status');
  const totalEl = document.getElementById('mo-audit-total');
  const vals = Array.from(document.querySelectorAll<HTMLElement>('.mo-audit-v'));

  let active = 'apikey';
  let locked = false;

  function render() {
    const s = MO_AIRLOCK[active];
    if (inEl) inEl.innerHTML = s.i;
    if (midEl) midEl.innerHTML = locked ? s.g : s.m;
    if (outEl) outEl.innerHTML = s.o;

    panel?.classList.toggle('is-airgapped', locked);
    gapBtn?.setAttribute('aria-pressed', String(locked));
    if (gapLbl) gapLbl.textContent = locked ? 'Air-Gap 0 B 纯本地已锁定（点击解除）' : '开启 Air-Gap 0 B 纯本地硬锁';
    if (midTitle) midTitle.textContent = locked ? '02 · 公网链路硬切断 (0 B)' : '02 · 公网安全占位符';
    if (midStatus) {
      midStatus.textContent = locked ? 'Stuck · 0 B 阻断' : 'Working · 已脱敏';
      midStatus.className = `mo-status-cell ${locked ? 'st-stuck' : 'st-working'}`;
    }
    if (totalEl) {
      totalEl.textContent = locked ? '公网出站：0 B（四进程纯本地硬锁）' : '公网出站：1.4 KB（已脱敏）';
      totalEl.className = `mo-status-cell ${locked ? 'st-stuck' : 'st-done'}`;
    }
    vals.forEach((v) => {
      v.textContent = locked ? v.dataset.g || '0 B' : v.dataset.n || '0 B';
    });
  }

  tabs.forEach((t) => {
    t.addEventListener('click', () => {
      active = t.dataset.sc || 'apikey';
      tabs.forEach((x) => {
        x.classList.toggle('is-active', x === t);
        x.setAttribute('aria-selected', String(x === t));
      });
      render();
    });
  });

  gapBtn?.addEventListener('click', () => {
    locked = !locked;
    render();
  });

  render();
}

/* -------------------------------------------------------------------------- */
/* 4. Verified 6 Hardware Tiers                                               */
/* -------------------------------------------------------------------------- */
const MO_HW = [
  { v: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: '31.5', equiv: '≈ Gemini 2.5 Pro', st: 'st-live' },
  { v: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: '53.4', equiv: '≈ Claude Sonnet 4.6', st: 'st-working' },
  { v: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: '54.2', equiv: '≈ Claude Sonnet 4.6', st: 'st-working' },
  { v: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: '53.9', equiv: '≈ Claude Sonnet 4.6', st: 'st-marketing' },
  { v: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: '53.9', equiv: '≈ Claude Sonnet 4.6', st: 'st-marketing' },
  { v: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: '58.8', equiv: '≈ Claude Opus 4.6', st: 'st-done', featured: true },
];

function initBenchmarks() {
  const grid = document.getElementById('mo-hw-grid');
  const chips = Array.from(document.querySelectorAll<HTMLButtonElement>('#benchmarks .mo-switch-chip'));
  if (!grid) return;

  function render(filter: string) {
    const list = filter === 'all' ? MO_HW : MO_HW.filter((i) => i.v === filter);
    grid!.innerHTML = list
      .map((i) => {
        const pct = Math.round((i.speed / 128.5) * 100);
        return `
          <article class="mo-tier-card ${i.featured ? 'is-featured' : ''}">
            <div class="mo-tier-top">
              <div class="mo-tier-name">${i.name}</div>
              <span class="mo-status-cell ${i.st}">${i.featured ? 'Opus 级旗舰' : i.equiv}</span>
            </div>
            <div class="mo-caption">${i.model}</div>
            <div class="mo-tier-speed">${i.speed} <span style="font-size:15px;font-weight:400;color:var(--mo-body)">tok/s</span></div>
            <div class="mo-tier-bar"><div class="mo-tier-bar-fill" style="width:${pct}%"></div></div>
            <div class="mo-tier-foot">
              <span>SimplexAI 评分 <strong>${i.score}</strong></span>
              <strong>${i.equiv}</strong>
            </div>
          </article>
        `;
      })
      .join('');
  }

  chips.forEach((c) => {
    c.addEventListener('click', () => {
      chips.forEach((x) => {
        x.classList.toggle('is-active', x === c);
        x.setAttribute('aria-selected', String(x === c));
      });
      render(c.dataset.hw || 'all');
    });
  });

  render('all');
}

/* -------------------------------------------------------------------------- */
/* 5. Install Console + Ed25519 Dry-Run + 0px Square-Corner SHA-256 Approval  */
/* -------------------------------------------------------------------------- */
const MO_OS: Record<string, { meta: string; cmd: string; note: string }> = {
  macos: {
    meta: 'macOS Apple Silicon (.dmg) · 免 sudo · 保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '支持 LINGERX_DRY_RUN=1 零副作用预检 · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
  },
  windows: {
    meta: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '无需 WSL · 免 UAC 权限弹窗 · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
  },
  linux: {
    meta: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '支持原生 .tar.gz 与 Docker Compose · 支持 LINGERX_DRY_RUN=1 预检',
  },
  mobile: {
    meta: 'Android (.apk) + iOS TestFlight 移动审批端',
    cmd: 'lingerx pair --mobile --qr --sha256-lock',
    note: '移动端支持实时任务看板、SHA-256 外发审批与 Browser Open Kitchen 人工接管。',
  },
};

async function computeSha256(str: string): Promise<string> {
  if (window.crypto?.subtle) {
    const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0').repeat(8);
}

function initInstall() {
  const osBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('#install .mo-switch-chip'));
  const metaEl = document.getElementById('mo-os-meta');
  const cmdEl = document.getElementById('mo-os-cmd');
  const noteEl = document.getElementById('mo-os-note');
  const copyBtn = document.getElementById('mo-copy-btn');
  const dryBtn = document.getElementById('mo-dryrun-btn');
  const dryOut = document.getElementById('mo-dryrun-out');

  let curCmd = MO_OS.macos.cmd;

  osBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.os || 'macos';
      const d = MO_OS[k];
      osBtns.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      curCmd = d.cmd;
      if (metaEl) metaEl.textContent = d.meta;
      if (cmdEl) cmdEl.textContent = d.cmd;
      if (noteEl) noteEl.textContent = d.note;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(curCmd);
    } catch {
      // ignore
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => (copyBtn.textContent = '复制命令'), 1400);
  });

  let timer: number | null = null;
  dryBtn?.addEventListener('click', () => {
    if (!dryOut) return;
    if (timer) window.clearInterval(timer);
    const lines = [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[edge] Cloudflare Worker Fail-Closed 边缘验签就绪',
      '[key]  核对固定公钥指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[sig]  Ed25519 签名验证 PASS (lingerx-v0.13.0)',
      '[hash] SHA-256 发行包摘要校验 PASS · 免 sudo / 免 UAC',
      '[ok]   DRY_RUN=1 完成：零磁盘改动，现有 ~/.lingerx 配置完整保留 ✓',
    ];
    if (prefersReduced) {
      dryOut.textContent = lines.join('\n');
      return;
    }
    dryOut.textContent = lines[0];
    let i = 1;
    timer = window.setInterval(() => {
      if (i >= lines.length) {
        if (timer) window.clearInterval(timer);
        return;
      }
      dryOut.textContent += '\n' + lines[i++];
    }, 250);
  });

  // SHA-256 Approval Card
  const basePayload = JSON.stringify(
    {
      workflow: 'release.publish_announcement',
      channel: 'lingerx.oldwinter.top',
      version: 'v0.13.0',
      airlock_masked: true,
      payload_bytes: 720,
    },
    null,
    2
  );
  const badPayload = basePayload.replace('720', '721');

  const card = document.getElementById('mo-approval-card');
  const input = document.getElementById('mo-payload-input') as HTMLTextAreaElement | null;
  const expEl = document.getElementById('mo-hash-expected');
  const actEl = document.getElementById('mo-hash-actual');
  const statusEl = document.getElementById('mo-approval-status');
  const msgEl = document.getElementById('mo-approval-msg');
  const approveBtn = document.getElementById('mo-approve-btn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('mo-tamper-btn');
  const resetBtn = document.getElementById('mo-reset-btn');

  let expected = '';
  let current = basePayload;

  async function update(approved = false) {
    if (!expected) expected = await computeSha256(basePayload);
    const live = await computeSha256(current);
    const tampered = live !== expected;

    if (input) input.value = current;
    if (expEl) expEl.textContent = expected;
    if (actEl) actEl.textContent = live;
    card?.classList.toggle('is-tampered', tampered);

    if (tampered) {
      if (statusEl) {
        statusEl.textContent = 'Stuck · 1-Byte 熔断';
        statusEl.className = 'mo-status-cell st-stuck';
      }
      if (msgEl) {
        msgEl.textContent = '熔断拦截！检测到载荷第 1 字节被修改（720 → 721），SHA-256 哈希不匹配，已阻断外发。';
      }
      if (approveBtn) {
        approveBtn.disabled = true;
        approveBtn.textContent = '已熔断禁止放行';
      }
    } else if (approved) {
      if (statusEl) {
        statusEl.textContent = 'Done · 已验签放行';
        statusEl.className = 'mo-status-cell st-done';
      }
      if (msgEl) {
        msgEl.textContent = 'SHA-256 载荷哈希锁核验一致，已完成一次性签署放行并记录审计日志。';
      }
      if (approveBtn) {
        approveBtn.disabled = false;
        approveBtn.textContent = '已批准放行 ✓';
      }
    } else {
      if (statusEl) {
        statusEl.textContent = 'Live · 待审批';
        statusEl.className = 'mo-status-cell st-live';
      }
      if (msgEl) {
        msgEl.textContent = '哈希一致：载荷未被修改，可安全批准放行，或测试 1 字节篡改熔断。';
      }
      if (approveBtn) {
        approveBtn.disabled = false;
        approveBtn.textContent = '批准并签署外发 →';
      }
    }
  }

  approveBtn?.addEventListener('click', () => update(true));
  tamperBtn?.addEventListener('click', () => {
    current = badPayload;
    update(false);
  });
  resetBtn?.addEventListener('click', () => {
    current = basePayload;
    update(false);
  });

  update(false);
}

/* -------------------------------------------------------------------------- */
/* 6. GSAP ScrollTrigger Work OS Motion                                       */
/* -------------------------------------------------------------------------- */
function initScroll() {
  if (prefersReduced) return;

  gsap.utils.toArray<HTMLElement>('.mo-feature-card, .mo-tier-card').forEach((el, idx) => {
    gsap.fromTo(
      el,
      { y: 14 },
      {
        y: 0,
        duration: 0.45,
        delay: (idx % 4) * 0.04,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      }
    );
  });

  gsap.utils.toArray<HTMLElement>('.mo-bar-fg').forEach((bar) => {
    const pct = bar.dataset.p || '50';
    gsap.fromTo(
      bar,
      { width: '0%' },
      {
        width: `${pct}%`,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: { trigger: bar, start: 'top 92%', once: true },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroBoard();
  initPolyStrata();
  initAirlock();
  initBenchmarks();
  initInstall();
  initScroll();
});

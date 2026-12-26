import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   1. Mobile Menu Pill
   -------------------------------------------------------------------------- */
const menuBtn = document.getElementById('slk-menu-btn') as HTMLButtonElement | null;
const mobileNav = document.getElementById('slk-mobile-nav') as HTMLElement | null;
if (menuBtn && mobileNav) {
  menuBtn.addEventListener('click', () => {
    const open = !mobileNav.hidden;
    mobileNav.hidden = open;
    menuBtn.setAttribute('aria-expanded', String(!open));
  });
  mobileNav.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      mobileNav.hidden = true;
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* --------------------------------------------------------------------------
   2. Hero Pastel-Mesh Ambient Canvas 2D (60fps Luminous Orbs & Soft Threads)
   -------------------------------------------------------------------------- */
function initHeroMeshCanvas(): void {
  const canvas = document.getElementById('slk-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const orbs = [
    { rx: 0.18, ry: 0.28, r: 220, color: 'rgba(255, 206, 178, 0.36)', speed: 0.008, phase: 0 },
    { rx: 0.82, ry: 0.24, r: 260, color: 'rgba(217, 189, 222, 0.44)', speed: 0.006, phase: 2.1 },
    { rx: 0.54, ry: 0.72, r: 240, color: 'rgba(176, 228, 210, 0.34)', speed: 0.007, phase: 4.2 },
    { rx: 0.35, ry: 0.55, r: 170, color: 'rgba(74, 21, 75, 0.07)', speed: 0.01, phase: 1.2 },
  ];

  let w = 0;
  let h = 0;
  function resize(): void {
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  let t = 0;
  function draw(): void {
    if (!ctx) return;
    t++;
    ctx.clearRect(0, 0, w, h);

    for (const o of orbs) {
      const dx = Math.sin(t * o.speed + o.phase) * 32;
      const dy = Math.cos(t * o.speed * 0.85 + o.phase) * 22;
      const cx = o.rx * w + dx;
      const cy = o.ry * h + dy;
      const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, o.r);
      grad.addColorStop(0, o.color);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, o.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!prefersReducedMotion) requestAnimationFrame(draw);
  }
  draw();
}

/* --------------------------------------------------------------------------
   3. Hero Interactive Floating Slack-Style LingerX Workspace Mockup
   -------------------------------------------------------------------------- */
interface ChannelMock {
  title: string;
  topic: string;
  messages: { avatar: string; color: string; sender: string; time: string; text: string }[];
}

const CHANNEL_MOCKS: Record<string, ChannelMock> = {
  polystrata: {
    title: '# polystrata-moe',
    topic: '热/温/冷专家零阻塞调度 · BasinKV 128K–256K',
    messages: [
      {
        avatar: 'PS',
        color: 'aub',
        sender: 'PolyStrata Router',
        time: '09:41',
        text: '已在 RTX 3060 12 GB + 64 GB RAM 载入 Qwen3.8-Flash-Next (125B)，当前稳定吞吐 45.5 tok/s，云端 Token 费 ¥0.00。',
      },
      {
        avatar: 'BK',
        color: 'green',
        sender: 'BasinKV Daemon',
        time: '09:42',
        text: '稀疏长上下文卸载已生效：256K 工程窗口显存占用压缩 81%，RTX 4090 D + DFlash2 峰值可达 399 tok/s。',
      },
      {
        avatar: 'CC',
        color: 'blue',
        sender: 'Claude Code',
        time: '09:42',
        text: '已接入本地推理通道，正在执行 36 项工作流端到端测试（Linger Benchmark 55.6%）。',
      },
    ],
  },
  wiki: {
    title: '# memory-wiki',
    topic: 'LoCoMo 95.0% 第一 · 本机纯文本 Markdown 知识图谱',
    messages: [
      {
        avatar: 'AM',
        color: 'aub',
        sender: 'Another Me (Dreaming)',
        time: '03:00',
        text: '夜间递归自学习完成：已将昨日 14 封邮件与 3 场会议纪要沉淀至 ~/.lingerx/memory-wiki/，安静契约生效（无变更 0 Token）。',
      },
      {
        avatar: 'CX',
        color: 'blue',
        sender: 'Codex + Pi',
        time: '09:15',
        text: '同步读取本地 Markdown 图谱完成，已共享全部架构决策与代码规范，零云厂商锁定。',
      },
    ],
  },
  airlock: {
    title: '# privacy-airlock',
    topic: '易失 RAM 双向脱敏 · Air-Gap 0 B 四进程纯本地硬锁',
    messages: [
      {
        avatar: 'AL',
        color: 'green',
        sender: 'Privacy Airlock',
        time: '10:04',
        text: '检测到敏感内网 IP 10.24.8.19 与密钥，已在易失 RAM 脱敏为占位符；原词永不离机、永不落盘，SSE 返回 0.8ms 原位还原。',
      },
      {
        avatar: 'HL',
        color: 'aub',
        sender: 'SHA-256 Hash Lock',
        time: '10:05',
        text: '外发操作审批卡已锁存摘要，1-bit 篡改即触发 Fail-Closed 熔断；Browser Open Kitchen 支持随时 Take Over。',
      },
    ],
  },
  herdr: {
    title: '# herdr-core-diff',
    topic: 'L1 热升级保活 · L2 断点续跑 · 24 GB 四级内存归因',
    messages: [
      {
        avatar: 'HC',
        color: 'aub',
        sender: 'Herdr-Core',
        time: '10:12',
        text: 'v0.13.0 桌面壳热升级完成：L1 保活机制生效，4 个正在运行的代理会话零中断。',
      },
      {
        avatar: 'MG',
        color: 'green',
        sender: 'Memory Guard',
        time: '10:14',
        text: '四级进程归因就绪：检测到可回收闲置页 4.9 GB，可随时一键安全减压防 OOM。',
      },
    ],
  },
};

function initHeroMockup(): void {
  const titleEl = document.getElementById('mockup-chan-title');
  const topicEl = document.getElementById('mockup-chan-topic');
  const feedEl = document.getElementById('mockup-feed');

  function renderChan(key: string): void {
    const ch = CHANNEL_MOCKS[key] || CHANNEL_MOCKS.polystrata;
    if (titleEl) titleEl.textContent = ch.title;
    if (topicEl) topicEl.textContent = ch.topic;
    if (feedEl) {
      feedEl.innerHTML = ch.messages
        .map(
          (m) => `
        <div class="slk-msg">
          <div class="slk-msg__avatar slk-msg__avatar--${m.color}">${m.avatar}</div>
          <div>
            <div class="slk-msg__meta"><strong>${m.sender}</strong><span>${m.time}</span></div>
            <p class="slk-msg__text">${m.text}</p>
          </div>
        </div>`
        )
        .join('');
    }
  }

  document.querySelectorAll<HTMLButtonElement>('[data-chan]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-chan]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderChan(btn.dataset.chan || 'polystrata');
    });
  });

  renderChan('polystrata');
}

/* --------------------------------------------------------------------------
   4. Section 1: PolyStrata MoE + BasinKV Light-Canvas Visualization
   -------------------------------------------------------------------------- */
interface SlkPolyProfile {
  title: string;
  model: string;
  hw: string;
  ctx: string;
  tps: number;
  tpsDflash?: number;
  sub: string;
  subDflash?: string;
  vram: number;
  ram: number;
  nvme: number;
}

const SLK_POLY: Record<string, SlkPolyProfile> = {
  '8g': {
    title: 'Qwen4-35B-A3B · 消费级 8 GB VRAM + BasinKV 128K',
    model: 'Qwen4-35B-A3B',
    hw: '8 GB VRAM + 32 GB RAM',
    ctx: '128K BasinKV 稀疏卸载',
    tps: 88.0,
    sub: '实测 82–94 tok/s @ 128K 长上下文',
    vram: 42,
    ram: 38,
    nvme: 20,
  },
  '12g': {
    title: 'Qwen3.8-Flash-Next (125B) · RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next 125B',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    ctx: '128K 三层专家协同',
    tps: 45.5,
    sub: '消费级 12 GB 显卡驱动 125B Claude 级模型实测 45.5 tok/s',
    vram: 34,
    ram: 48,
    nvme: 18,
  },
  '24g': {
    title: 'RTX 4090 D 24 GB · BasinKV 256K + DFlash2',
    model: 'Qwen4-35B-A3B / DFlash2',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    ctx: '256K BasinKV 稀疏卸载',
    tps: 164.0,
    tpsDflash: 399.0,
    sub: '实测 131–191 tok/s @ 256K（开启 DFlash2 峰值 399 tok/s）',
    subDflash: 'DFlash2 投机解码已激活：峰值吞吐飙升至 399 tok/s @ 256K',
    vram: 68,
    ram: 24,
    nvme: 8,
  },
  m5: {
    title: 'Apple M5 Ultra · 统一内存 256K 稳态吞吐',
    model: 'Qwen4-35B-A3B Unified',
    hw: 'Apple M5 Ultra 统一内存',
    ctx: '256K 长上下文',
    tps: 105.0,
    sub: '实测稳定 105 tok/s @ 256K 长上下文',
    vram: 78,
    ram: 18,
    nvme: 4,
  },
};

function initPolyStudio(): void {
  const canvas = document.getElementById('slk-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const titleEl = document.getElementById('slk-poly-title')!;
  const tpsEl = document.getElementById('slk-poly-tps')!;
  const subEl = document.getElementById('slk-poly-sub')!;
  const modelEl = document.getElementById('slk-poly-model')!;
  const hwEl = document.getElementById('slk-poly-hw')!;
  const ctxEl = document.getElementById('slk-poly-ctx')!;
  const vramBar = document.getElementById('slk-vram-bar') as HTMLElement;
  const ramBar = document.getElementById('slk-ram-bar') as HTMLElement;
  const nvmeBar = document.getElementById('slk-nvme-bar') as HTMLElement;
  const vramPct = document.getElementById('slk-vram-pct')!;
  const ramPct = document.getElementById('slk-ram-pct')!;
  const nvmePct = document.getElementById('slk-nvme-pct')!;
  const dflashBtn = document.getElementById('slk-dflash-btn') as HTMLButtonElement;

  let active = '8g';
  let dflash = false;
  const tweenObj = { val: 88.0 };

  function sync(): void {
    const p = SLK_POLY[active];
    const boosted = dflash && active === '24g';
    const target = boosted && p.tpsDflash ? p.tpsDflash : p.tps;

    titleEl.textContent = p.title;
    subEl.textContent = boosted && p.subDflash ? p.subDflash : p.sub;
    modelEl.textContent = p.model;
    hwEl.textContent = p.hw;
    ctxEl.textContent = p.ctx;
    vramBar.style.width = `${p.vram}%`;
    ramBar.style.width = `${p.ram}%`;
    nvmeBar.style.width = `${p.nvme}%`;
    vramPct.textContent = `${p.vram}%`;
    ramPct.textContent = `${p.ram}%`;
    nvmePct.textContent = `${p.nvme}%`;

    dflashBtn.setAttribute('aria-pressed', String(dflash));
    dflashBtn.classList.toggle('is-active', dflash);
    dflashBtn.textContent = dflash ? 'DFlash2 投机解码：已开启 (399 tok/s)' : '开启 DFlash2 投机解码 (399 tok/s)';

    if (prefersReducedMotion) {
      tweenObj.val = target;
      tpsEl.textContent = target.toFixed(1);
    } else {
      gsap.to(tweenObj, {
        val: target,
        duration: 0.6,
        ease: 'power2.out',
        onUpdate: () => {
          tpsEl.textContent = tweenObj.val.toFixed(1);
        },
      });
    }
  }

  document.querySelectorAll<HTMLButtonElement>('[data-poly]').forEach((btn) => {
    btn.addEventListener('click', () => {
      active = btn.dataset.poly || '8g';
      document.querySelectorAll('[data-poly]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      sync();
    });
  });

  dflashBtn.addEventListener('click', () => {
    dflash = !dflash;
    if (dflash && active !== '24g') {
      active = '24g';
      document.querySelectorAll<HTMLButtonElement>('[data-poly]').forEach((b) => {
        const is24 = b.dataset.poly === '24g';
        b.classList.toggle('is-active', is24);
        b.setAttribute('aria-selected', String(is24));
      });
    }
    sync();
  });

  sync();

  let frame = 0;
  function draw(): void {
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(300, Math.floor(rect.width));
    const ch = Math.max(240, Math.floor(rect.height));
    if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    const p = SLK_POLY[active];
    const boosted = dflash && active === '24g';
    frame += boosted ? 2.2 : 1.0;

    // 3 horizontal routing lanes (Hot VRAM, Warm RAM, Cold NVMe)
    const lanes = [
      { y: 54, label: `HOT · GPU VRAM (${p.vram}%)`, color: '#4a154b', count: Math.max(3, Math.round(p.vram / 12)) },
      { y: 112, label: `WARM · SYSTEM RAM (${p.ram}%)`, color: '#1264a3', count: Math.max(2, Math.round(p.ram / 12)) },
      { y: 170, label: `COLD · NVME ZERO-STALL (${p.nvme}%)`, color: '#8f8496', count: Math.max(1, Math.round(p.nvme / 10)) },
    ];

    ctx.font = '700 11px Inter, sans-serif';
    lanes.forEach((lane, li) => {
      ctx.fillStyle = '#696969';
      ctx.fillText(lane.label, 20, lane.y - 14);

      ctx.strokeStyle = '#e6e6e6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, lane.y);
      ctx.lineTo(cw - 20, lane.y);
      ctx.stroke();

      for (let i = 0; i < lane.count; i++) {
        const speed = boosted ? 2.4 : 1.2;
        const progress = ((frame * speed * (1 - li * 0.16) + i * (cw / lane.count)) % (cw - 60)) + 20;
        ctx.fillStyle = lane.color;
        ctx.beginPath();
        ctx.roundRect(progress, lane.y - 8, 30, 16, 8);
        ctx.fill();
      }
    });

    // Bottom BasinKV Sparse Curve vs Dense Baseline
    const topY = 205;
    const botY = ch - 20;
    const spanW = cw - 40;
    ctx.fillStyle = '#696969';
    ctx.fillText(`BASINKV 稀疏上下文卸载曲线 (${p.ctx})`, 20, topY - 4);

    // Dense reference dashed
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = '#cc4117';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(20, botY);
    ctx.lineTo(cw - 20, topY + 6);
    ctx.stroke();
    ctx.restore();

    // BasinKV smooth green curve
    ctx.strokeStyle = '#007a5a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let s = 0; s <= 40; s++) {
      const ratio = s / 40;
      const x = 20 + ratio * spanW;
      const y = botY - Math.pow(ratio, 0.45) * (botY - topY - 12) * 0.42 + Math.sin(frame * 0.06 + s * 0.35) * 1.8;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#007a5a';
    ctx.fillText('BASINKV 稀疏驻留（不 OOM）', cw - 178, botY - 8);
    ctx.fillStyle = '#cc4117';
    ctx.fillText('传统全量 KV', cw - 92, topY + 18);

    if (!prefersReducedMotion) requestAnimationFrame(draw);
  }
  draw();
}

/* --------------------------------------------------------------------------
   5. Section 2: 24 GB Safe Memory Relief Toggle
   -------------------------------------------------------------------------- */
function initMemoryRelief(): void {
  const btn = document.getElementById('slk-relief-btn');
  const m2 = document.getElementById('slk-m2');
  const m3 = document.getElementById('slk-m3');
  const m4 = document.getElementById('slk-m4');
  const mt = document.getElementById('slk-mtotal');
  let relieved = false;

  btn?.addEventListener('click', () => {
    relieved = !relieved;
    if (m2) m2.textContent = relieved ? '7.6 GB' : '8.4 GB';
    if (m3) m3.textContent = relieved ? '1.4 GB' : '2.9 GB';
    if (m4) m4.textContent = relieved ? '0.6 GB（已安全释放）' : '4.9 GB';
    if (mt) mt.textContent = relieved ? '14.8 / 24.0 GB（已省 6.6 GB）' : '21.4 / 24.0 GB';
    btn.textContent = relieved ? '恢复高负载状态' : '一键安全减压（保留全部活跃 Agent）';
  });
}

/* --------------------------------------------------------------------------
   6. Section 3: Privacy Airlock 3-Scenario + Air-Gap 0 B
   -------------------------------------------------------------------------- */
const SLK_AIRLOCK = {
  key: {
    raw: `检查支付网关生产密钥 <span class="slk-hl-secret">sk-live-9f8a4c2d7e11b80f</span> 的轮换脚本，并补齐单元测试。`,
    mid: `检查支付网关生产密钥 <span class="slk-hl-mask">{{AIRLOCK_KEY_01}}</span> 的轮换脚本，并补齐单元测试。`,
    out: `[SSE 0.8ms 原位还原] 已完成 <span class="slk-hl-restored">sk-live-9f8a4c2d7e11b80f</span> 的轮换校验脚本与单测草稿，建议使用 Fill-Not-Reveal 托管。`,
    gapMid: `<span class="slk-hl-secret">Air-Gap 硬锁生效 · 公网出站 0 B</span> — 四进程全部锁定本地回环，零外联请求。`,
    gapOut: `[纯本地 0 B 闭环] 本地模型已完成密钥 <span class="slk-hl-restored">sk-live-9f8a4c2d7e11b80f</span> 审计，无任何字节离开你的电脑。`,
    bytes: '1.42 KB（已脱敏）',
  },
  ip: {
    raw: `诊断内网数据库主节点 <span class="slk-hl-secret">10.24.8.19</span> 的复制延迟，并与备节点 <span class="slk-hl-secret">10.24.8.20</span> 对比慢查询日志。`,
    mid: `诊断内网数据库主节点 <span class="slk-hl-mask">{{AIRLOCK_IP_01}}</span> 的复制延迟，并与备节点 <span class="slk-hl-mask">{{AIRLOCK_IP_02}}</span> 对比慢查询日志。`,
    out: `[SSE 0.6ms 原位还原] 主节点 <span class="slk-hl-restored">10.24.8.19</span> 的 WAL 同步等待超过阈值，对比 <span class="slk-hl-restored">10.24.8.20</span> 建议调整 checkpoint 间隔。`,
    gapMid: `<span class="slk-hl-secret">Air-Gap 硬锁生效 · 公网出站 0 B</span> — 内网拓扑与日志全程隔离于本机。`,
    gapOut: `[纯本地 0 B 闭环] 已在本地完成 <span class="slk-hl-restored">10.24.8.19</span> / <span class="slk-hl-restored">10.24.8.20</span> 日志归因，出站流量 0 B。`,
    bytes: '1.18 KB（已脱敏）',
  },
  proj: {
    raw: `整理未发布项目 <span class="slk-hl-secret">PROJECT-AETHER-X9</span> 的试产风险清单，并准备同步给 <span class="slk-hl-secret">Lin.Chen@corp.internal</span>。`,
    mid: `整理未发布项目 <span class="slk-hl-mask">{{AIRLOCK_CODE_01}}</span> 的试产风险清单，并准备同步给 <span class="slk-hl-mask">{{AIRLOCK_MAIL_01}}</span>。`,
    out: `[SSE 0.9ms 原位还原] <span class="slk-hl-restored">PROJECT-AETHER-X9</span> 风险清单已整理完毕，外发给 <span class="slk-hl-restored">Lin.Chen@corp.internal</span> 前已挂载 SHA-256 哈希锁。`,
    gapMid: `<span class="slk-hl-secret">Air-Gap 硬锁生效 · 公网出站 0 B</span> — 机密项目代号严禁触网，纯本地执行。`,
    gapOut: `[纯本地 0 B 闭环] 已由本地模型生成 <span class="slk-hl-restored">PROJECT-AETHER-X9</span> 风险清单，原词全程驻留易失内存。`,
    bytes: '1.65 KB（已脱敏）',
  },
};

function initAirlock(): void {
  const box = document.getElementById('slk-airlock-box');
  const rawEl = document.getElementById('slk-raw-msg');
  const midEl = document.getElementById('slk-mid-msg');
  const outEl = document.getElementById('slk-out-msg');
  const pillEl = document.getElementById('slk-airlock-pill');
  const outReadout = document.getElementById('slk-outbound-readout');
  const midCap = document.getElementById('slk-mid-cap');
  const outCap = document.getElementById('slk-out-cap');
  const gapBtn = document.getElementById('slk-airgap-btn') as HTMLButtonElement | null;
  const arrow = document.getElementById('slk-flow-arrow');

  let cur: keyof typeof SLK_AIRLOCK = 'key';
  let airgap = false;

  function render(): void {
    const sc = SLK_AIRLOCK[cur];
    if (rawEl) rawEl.innerHTML = sc.raw;
    if (midEl) midEl.innerHTML = airgap ? sc.gapMid : sc.mid;
    if (outEl) outEl.innerHTML = airgap ? sc.gapOut : sc.out;
    box?.classList.toggle('is-airgap', airgap);
    if (gapBtn) {
      gapBtn.setAttribute('aria-pressed', String(airgap));
      gapBtn.classList.toggle('is-active', airgap);
      gapBtn.textContent = airgap ? 'Air-Gap 0 B 纯本地硬锁：已锁死' : 'Air-Gap 0 B 纯本地硬锁：关';
    }
    if (pillEl) {
      pillEl.textContent = airgap
        ? '● Air-Gap 硬锁已开启 · 四进程纯本地零公网出站'
        : '● 易失 RAM 双向脱敏中 · 公网仅见占位符';
    }
    if (outReadout) outReadout.textContent = airgap ? '当前公网出站：0 B（已硬阻断）' : `当前公网出站：${sc.bytes}`;
    if (midCap) midCap.textContent = airgap ? '2. 公网出站通道（已硬阻断 0 B）' : '2. 云端出站载荷（原词已剥离）';
    if (outCap) outCap.textContent = airgap ? '3. 纯本地推理闭环（0 B）' : '3. SSE 流式毫秒级还原';
    if (arrow) arrow.textContent = airgap ? '✕' : '→';
  }

  document.querySelectorAll<HTMLButtonElement>('[data-sc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      cur = (btn.dataset.sc as keyof typeof SLK_AIRLOCK) || 'key';
      document.querySelectorAll('[data-sc]').forEach((b) => b.classList.toggle('is-active', b === btn));
      render();
    });
  });

  gapBtn?.addEventListener('click', () => {
    airgap = !airgap;
    render();
  });

  render();
}

/* --------------------------------------------------------------------------
   7. Section 4: Benchmarks (6 Hardware Tiers + LoCoMo + Linger Benchmark)
   -------------------------------------------------------------------------- */
const HW_ROWS = [
  { platform: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: 41.0, score: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { platform: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30.0, score: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50.0, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68.0, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6', featured: true },
];

const LOCOMO = [
  { label: 'LingerX Memory Wiki', val: 95.0, top: true },
  { label: 'Zep', val: 94.7 },
  { label: 'Mem0', val: 92.5 },
  { label: 'Hindsight', val: 92.0 },
  { label: 'GPT-4o-mini', val: 72.9 },
  { label: 'OpenAI Memory', val: 52.9 },
];

const LINGER_BENCH = [
  { label: 'Inkling 2 Mini（本地 RTX 5060 8 GB）', val: 55.6, txt: '55.6% (20/36)', top: true },
  { label: 'GPT-5.6-Sol（云端）', val: 41.7, txt: '41.7%' },
  { label: 'GPT-5.6-Luna（云端）', val: 22.2, txt: '22.2%' },
];

function initBenchmarks(): void {
  const hwGrid = document.getElementById('slk-hw-grid');
  const locomoEl = document.getElementById('slk-locomo-bars');
  const lingerEl = document.getElementById('slk-linger-bars');

  function renderHw(filter: string): void {
    if (!hwGrid) return;
    const list = filter === 'all' ? HW_ROWS : HW_ROWS.filter((r) => r.platform === filter);
    hwGrid.innerHTML = list
      .map(
        (r) => `
      <article class="slk-hw-tier-card ${r.featured ? 'slk-hw-tier-card--featured' : ''}">
        <div class="slk-hw-tier-card__head">
          <h4>${r.name}</h4>
          <span class="slk-pill-cap ${r.featured ? 'slk-pill-cap--white' : ''}">${r.tier}</span>
        </div>
        <span class="slk-hw-model">${r.model}</span>
        <div class="slk-hw-big">${r.tps} <small style="font-size:15px">tok/s</small></div>
        <div class="slk-hw-meta-row">
          <span>SimplexAI 评分</span>
          <strong>${r.score}</strong>
        </div>
        <div class="slk-hw-track"><span style="width:${Math.min(100, (r.tps / 130) * 100).toFixed(1)}%"></span></div>
      </article>`
      )
      .join('');
  }

  document.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderHw(btn.dataset.filter || 'all');
    });
  });
  renderHw('all');

  if (locomoEl) {
    locomoEl.innerHTML = LOCOMO.map(
      (i) => `
      <div class="slk-bar-row ${i.top ? 'slk-bar-row--top' : ''}">
        <div class="slk-bar-row__top"><span>${i.label}</span><span>${i.val.toFixed(1)}%</span></div>
        <div class="slk-bar-row__track"><div class="slk-bar-row__fill" style="width:${i.val}%"></div></div>
      </div>`
    ).join('');
  }

  if (lingerEl) {
    lingerEl.innerHTML = LINGER_BENCH.map(
      (i) => `
      <div class="slk-bar-row ${i.top ? 'slk-bar-row--top slk-bar-row--green' : ''}">
        <div class="slk-bar-row__top"><span>${i.label}</span><span>${i.txt}</span></div>
        <div class="slk-bar-row__track"><div class="slk-bar-row__fill" style="width:${(i.val / 65) * 100}%"></div></div>
      </div>`
    ).join('');
  }
}

/* --------------------------------------------------------------------------
   8. Section 5: 4-Platform Install + Ed25519 Dry-Run + SHA-256 Approval Card
   -------------------------------------------------------------------------- */
const OS_MAP: Record<string, { cmd: string; note: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'macOS Apple Silicon 原生 .dmg · 免 sudo · 支持 LINGERX_DRY_RUN=1 · 升级保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 内置 PowerShell & Git Bash，无需 WSL。',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 校验 · 升级完整保留 ~/.lingerx。',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/downloads#mobile  # Android .apk / iOS TestFlight',
    note: 'Android .apk 与 iOS TestFlight 原生伴侣应用，随时审批外发 SHA-256 载荷哈希锁。',
  },
};

function initInstall(): void {
  const cmdCode = document.getElementById('slk-cmd-code');
  const noteEl = document.getElementById('slk-os-note');
  const copyBtn = document.getElementById('slk-copy-btn');
  let os = 'macos';

  document.querySelectorAll<HTMLButtonElement>('[data-os]').forEach((btn) => {
    btn.addEventListener('click', () => {
      os = btn.dataset.os || 'macos';
      document.querySelectorAll('[data-os]').forEach((b) => b.classList.toggle('is-active', b === btn));
      if (cmdCode) cmdCode.textContent = OS_MAP[os].cmd;
      if (noteEl) noteEl.textContent = OS_MAP[os].note;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(OS_MAP[os].cmd);
      copyBtn.textContent = '已复制';
    } catch {
      copyBtn.textContent = '已复制';
    }
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1600);
  });

  const dryBtn = document.getElementById('slk-dryrun-btn');
  const dryLog = document.getElementById('slk-dryrun-log');
  let timer: number | null = null;
  dryBtn?.addEventListener('click', () => {
    if (!dryLog) return;
    if (timer) window.clearInterval(timer);
    const lines = [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[edge] Cloudflare Worker Fail-Closed 边缘签名拉取成功',
      '[ed25519] 固定公钥指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[ed25519] 签名校验通过 (VALID SIGNATURE)',
      '[sha256] 安装包摘要一致 · 免 sudo / 免 UAC 权限核验通过',
      '[dry-run] 零副作用预检完成 · ~/.lingerx 将被完整保留。',
    ];
    if (prefersReducedMotion) {
      dryLog.textContent = lines.join('\n');
      return;
    }
    let idx = 0;
    dryLog.textContent = lines[0];
    timer = window.setInterval(() => {
      idx++;
      if (idx >= lines.length) {
        if (timer) window.clearInterval(timer);
        return;
      }
      dryLog.textContent += '\n' + lines[idx];
      dryLog.scrollTop = dryLog.scrollHeight;
    }, 220);
  });

  const card = document.getElementById('slk-hash-card');
  const state = document.getElementById('slk-hash-state');
  const payloadTxt = document.getElementById('slk-payload-txt');
  const actHash = document.getElementById('slk-hash-act');
  const banner = document.getElementById('slk-hash-banner');
  const approveBtn = document.getElementById('slk-approve-btn');
  const tamperBtn = document.getElementById('slk-tamper-btn');
  const resetBtn = document.getElementById('slk-reset-btn');

  const CLEAN_P = '{"channel":"#release","version":"v0.13.0","airgap":true,"fee":0}';
  const BAD_P = '{"channel":"#release","version":"v0.13.0","airgap":true,"fee":9}';
  const CLEAN_H = '4b9d1f6a82e0c3a5d7f291e4c8b0a6f3e2d1c9b8a7f6e5d4c3b2a1908f7e6d5c';
  const BAD_H = 'e91a04c7b3f582d160a9c4e7f2b8d1059c3a7e4f1b2d6c8e0a5f9b3d7c1e4a20';
  let tampered = false;

  approveBtn?.addEventListener('click', () => {
    if (!card || !state || !banner) return;
    if (tampered) {
      card.classList.remove('is-approved');
      card.classList.add('is-tampered');
      state.textContent = '已熔断拒签';
      banner.textContent = '拒绝放行：检测到 1-Byte 篡改，SHA-256 哈希失配，外发通道已 Fail-Closed 熔断！';
      return;
    }
    card.classList.remove('is-tampered');
    card.classList.add('is-approved');
    state.textContent = '已批准放行';
    banner.textContent = 'SHA-256 载荷摘要完全一致，已安全放行本次外发操作。';
  });

  tamperBtn?.addEventListener('click', () => {
    if (!card || !state || !banner || !payloadTxt || !actHash) return;
    tampered = true;
    card.classList.remove('is-approved');
    card.classList.add('is-tampered');
    payloadTxt.textContent = BAD_P;
    actHash.textContent = BAD_H;
    state.textContent = '1-Byte 篡改熔断';
    banner.textContent = '警报：载荷末尾 0→9 发生 1 字节篡改，SHA-256 立即雪崩失配，内核强制熔断！';
  });

  resetBtn?.addEventListener('click', () => {
    if (!card || !state || !banner || !payloadTxt || !actHash) return;
    tampered = false;
    card.classList.remove('is-approved', 'is-tampered');
    payloadTxt.textContent = CLEAN_P;
    actHash.textContent = CLEAN_H;
    state.textContent = '等待审批';
    banner.textContent = '载荷摘要逐位一致，可安全批准放行。';
  });
}

function initScroll(): void {
  if (prefersReducedMotion) return;
  document.querySelectorAll<HTMLElement>('.slk-reveal').forEach((sec) => {
    gsap.from(sec.querySelector('.slk-container') || sec, {
      y: 20,
      duration: 0.6,
      ease: 'power2.out',
      scrollTrigger: { trigger: sec, start: 'top 86%', once: true },
    });
  });
}

initHeroMeshCanvas();
initHeroMockup();
initPolyStudio();
initMemoryRelief();
initAirlock();
initBenchmarks();
initInstall();
initScroll();

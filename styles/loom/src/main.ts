import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================================
   1. LOOM FLOATING VIDEO-CARD HERO LIVE CANVAS
   Friendly white/cobalt/lavender live multi-agent recording timeline + bubbles
   ============================================================================ */
function initLoomHeroCanvas(): void {
  const canvas = document.getElementById('loomHeroCanvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');
  const playBtn = document.getElementById('heroPlayToggle');
  const playIcon = document.getElementById('heroPlayIcon');
  const playText = document.getElementById('heroPlayText');
  const takeOverBtn = document.getElementById('heroTakeOverBtn');
  const bubbleStatus = document.getElementById('heroBubbleStatus');

  if (!canvas || !ctx) return;

  let playing = !prefersReducedMotion;
  let takeOverMode = false;
  let elapsed = 0;
  let lastTs = performance.now();

  playBtn?.addEventListener('click', () => {
    playing = !playing;
    playBtn.setAttribute('aria-pressed', String(playing));
    if (playIcon) playIcon.textContent = playing ? '❚❚' : '▶';
    if (playText) playText.textContent = playing ? '暂停实景演示' : '继续实景演示';
  });

  takeOverBtn?.addEventListener('click', () => {
    takeOverMode = !takeOverMode;
    if (takeOverBtn) takeOverBtn.textContent = takeOverMode ? '交回 Agent 运行' : 'Take Over 接管';
    if (bubbleStatus) {
      bubbleStatus.textContent = takeOverMode
        ? '人工已接管 Browser Open Kitchen · 所有外发暂停等待确认'
        : 'Memory Wiki 95.0% 已同步至 Claude Code / Codex / Pi / Antigravity';
    }
  });

  const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.closePath();
  };

  const draw = (ts: number) => {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (playing) elapsed += dt;

    const w = canvas.width;
    const h = canvas.height;

    // Soft Loom white/blurple canvas backdrop
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#ffffff');
    bg.addColorStop(0.55, '#f4f8ff');
    bg.addColorStop(1, '#f8eefe');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Decorative soft Loom pastel blobs
    ctx.fillStyle = 'rgba(233, 242, 254, 0.85)';
    ctx.beginPath();
    ctx.arc(w * 0.16, h * 0.25, 130 + Math.sin(elapsed * 1.1) * 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(248, 238, 254, 0.9)';
    ctx.beginPath();
    ctx.arc(w * 0.84, h * 0.3, 145 + Math.cos(elapsed * 0.9) * 12, 0, Math.PI * 2);
    ctx.fill();

    // Left Window: Herdr-Core Diff + Terminal Card
    ctx.save();
    ctx.shadowColor = 'rgba(41, 42, 46, 0.08)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#ffffff';
    roundRect(56, 36, 540, 296, 24);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#e4e2e7';
    ctx.lineWidth = 1;
    roundRect(56, 36, 540, 296, 24);
    ctx.stroke();

    // Card header pill
    ctx.fillStyle = '#e9f2fe';
    roundRect(80, 56, 218, 28, 999);
    ctx.fill();
    ctx.fillStyle = '#1868db';
    ctx.font = '600 12px "Inter", sans-serif';
    ctx.fillText('Herdr-Core · 实时 Diff 对话视图', 94, 74);

    ctx.fillStyle = takeOverMode ? '#fee2e2' : '#f8eefe';
    roundRect(450, 56, 122, 28, 999);
    ctx.fill();
    ctx.fillStyle = takeOverMode ? '#b91c1c' : '#964ac0';
    ctx.fillText(takeOverMode ? '人工接管中' : 'L1 保活运行', 476, 74);

    // Animated diff rows
    const lines = [
      { tag: '+', text: 'route_expert(hot=VRAM, warm=RAM, cold=NVMe) // 45.5 tok/s', color: '#1868db', bg: '#e9f2fe' },
      { tag: '+', text: 'basinkv.offload(ctx=256_000, dflash2=True)  // 399 tok/s', color: '#1868db', bg: '#e9f2fe' },
      { tag: '✓', text: 'airlock.redact_ram(key, "10.24.8.19")       // 0 disk trace', color: '#964ac0', bg: '#f8eefe' },
      { tag: '✓', text: 'memory_wiki.sync("~/.lingerx/wiki")         // LoCoMo 95.0%', color: '#15803d', bg: '#dcfce7' },
    ];

    lines.forEach((ln, idx) => {
      const y = 104 + idx * 46;
      const activeIdx = Math.floor(elapsed * 0.9) % lines.length;
      ctx.fillStyle = idx === activeIdx ? ln.bg : '#f7f8fa';
      roundRect(80, y, 492, 34, 12);
      ctx.fill();

      ctx.fillStyle = ln.color;
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.fillText(ln.tag, 94, y + 21);
      ctx.fillStyle = '#292a2e';
      ctx.font = '500 12.5px "JetBrains Mono", monospace';
      ctx.fillText(ln.text, 114, y + 21);
    });

    // Progress timeline bar inside left card
    const progress = (elapsed * 0.14) % 1;
    ctx.fillStyle = '#f0f1f2';
    roundRect(80, 298, 492, 10, 999);
    ctx.fill();
    ctx.fillStyle = '#1868db';
    roundRect(80, 298, Math.max(24, 492 * progress), 10, 999);
    ctx.fill();

    // Right Floating Card: Multi-Agent Memory Graph + Live Waveform
    ctx.save();
    ctx.shadowColor = 'rgba(24, 104, 219, 0.1)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#ffffff';
    roundRect(630, 52, 434, 280, 28);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#e4e2e7';
    roundRect(630, 52, 434, 280, 28);
    ctx.stroke();

    ctx.fillStyle = '#292a2e';
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Memory Wiki · 跨 Agent 实时同步', 658, 88);

    // 4 Agent Nodes linked to center Wiki Hub
    const hub = { x: 847, y: 186 };
    const nodes = [
      { label: 'Claude Code', x: 706, y: 142, color: '#1868db' },
      { label: 'Codex', x: 988, y: 142, color: '#4d8ced' },
      { label: 'Pi', x: 706, y: 244, color: '#964ac0' },
      { label: 'Antigravity', x: 988, y: 244, color: '#1868db' },
    ];

    nodes.forEach((n, idx) => {
      ctx.strokeStyle = '#d7e6fd';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(hub.x, hub.y);
      ctx.lineTo(n.x, n.y);
      ctx.stroke();

      // Animated data pulse along line
      const u = (elapsed * 0.55 + idx * 0.25) % 1;
      const px = hub.x + (n.x - hub.x) * u;
      const py = hub.y + (n.y - hub.y) * u;
      ctx.fillStyle = n.color;
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Node pill
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#e4e2e7';
      ctx.lineWidth = 1.2;
      roundRect(n.x - 54, n.y - 16, 108, 32, 999);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#292a2e';
      ctx.font = '600 12px "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(n.label, n.x, n.y + 4);
    });

    // Center Wiki Hub circle
    ctx.fillStyle = '#1868db';
    ctx.beginPath();
    ctx.arc(hub.x, hub.y, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('95.0%', hub.x, hub.y - 1);
    ctx.font = '500 10px "Inter", sans-serif';
    ctx.fillText('LoCoMo', hub.x, hub.y + 13);
    ctx.textAlign = 'left';

    // Friendly waveform bars at bottom of right card
    for (let i = 0; i < 26; i++) {
      const barH = 8 + Math.abs(Math.sin(elapsed * 3.4 + i * 0.45)) * 24;
      ctx.fillStyle = i % 3 === 0 ? '#964ac0' : '#4d8ced';
      roundRect(660 + i * 14.5, 312 - barH, 8, barH, 999);
      ctx.fill();
    }
  };

  draw(performance.now());
  if (!prefersReducedMotion) {
    let raf = 0;
    const loop = (ts: number) => {
      draw(ts);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener('beforeunload', () => cancelAnimationFrame(raf));
  }
}

/* ============================================================================
   2. MODULE 1: POLYSTRATA + BASINKV FLUID CANVAS (#polystrata)
   ============================================================================ */
interface LmTier {
  model: string;
  hw: string;
  speed: number;
  desc: string;
  vram: number;
  ram: number;
  nvme: number;
  ctxK: number;
}

const LM_TIERS: Record<'8gb' | '12gb' | '24gb' | 'm5', LmTier> = {
  '8gb': {
    model: 'Qwen4-35B-A3B · BasinKV 128K',
    hw: '消费级 8 GB 显存 + 32 GB RAM',
    speed: 94.0,
    desc: '实测 82–94 tok/s @ 128K，BasinKV 稀疏卸载让 8 GB 显存轻松驾驭长上下文。',
    vram: 68,
    ram: 24,
    nvme: 8,
    ctxK: 128,
  },
  '12gb': {
    model: 'Qwen3.8-Flash-Next (125B)',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    speed: 45.5,
    desc: '12 GB 显卡协同 64 GB RAM 稳跑 125B Claude 级模型，三层专家零阻塞调度达 45.5 tok/s。',
    vram: 42,
    ram: 44,
    nvme: 14,
    ctxK: 128,
  },
  '24gb': {
    model: 'Qwen4-35B-A3B + DFlash2',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    speed: 399.0,
    desc: '256K 基线 131–191 tok/s，开启 DFlash2 投机解码后峰值飙升至 399 tok/s。',
    vram: 84,
    ram: 13,
    nvme: 3,
    ctxK: 256,
  },
  m5: {
    model: 'Qwen4-35B-A3B · Unified Memory',
    hw: 'Apple M5 Ultra 统一内存',
    speed: 105.0,
    desc: 'Apple M5 Ultra 稳定输出 105 tok/s @ 256K，静音高能效持续运行全天任务。',
    vram: 78,
    ram: 20,
    nvme: 2,
    ctxK: 256,
  },
};

function initPolyStrata(): void {
  const canvas = document.getElementById('lmPolyCanvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');
  const modelEl = document.getElementById('lmPolyModel');
  const hwEl = document.getElementById('lmPolyHw');
  const speedEl = document.getElementById('lmPolySpeed');
  const descEl = document.getElementById('lmPolyDesc');
  const pctVram = document.getElementById('lmPctVram');
  const pctRam = document.getElementById('lmPctRam');
  const pctNvme = document.getElementById('lmPctNvme');
  const barVram = document.getElementById('lmBarVram') as HTMLElement | null;
  const barRam = document.getElementById('lmBarRam') as HTMLElement | null;
  const barNvme = document.getElementById('lmBarNvme') as HTMLElement | null;

  let active: LmTier = LM_TIERS['8gb'];
  const counter = { v: active.speed };

  const setTier = (key: keyof typeof LM_TIERS) => {
    active = LM_TIERS[key];
    if (modelEl) modelEl.textContent = active.model;
    if (hwEl) hwEl.textContent = active.hw;
    if (descEl) descEl.textContent = active.desc;
    if (pctVram) pctVram.textContent = `${active.vram}%`;
    if (pctRam) pctRam.textContent = `${active.ram}%`;
    if (pctNvme) pctNvme.textContent = `${active.nvme}%`;
    if (barVram) barVram.style.width = `${active.vram}%`;
    if (barRam) barRam.style.width = `${active.ram}%`;
    if (barNvme) barNvme.style.width = `${active.nvme}%`;

    if (speedEl) {
      if (prefersReducedMotion) {
        counter.v = active.speed;
        speedEl.textContent = active.speed.toFixed(1);
      } else {
        gsap.to(counter, {
          v: active.speed,
          duration: 0.65,
          ease: 'power2.out',
          onUpdate: () => {
            speedEl.textContent = counter.v.toFixed(1);
          },
        });
      }
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.poly-tier-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.poly-tier-btn').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      setTier((btn.dataset.tier || '8gb') as keyof typeof LM_TIERS);
    });
  });

  if (canvas && ctx) {
    const tokens = Array.from({ length: 28 }, (_, i) => ({
      x: (i / 28),
      lane: i % 3,
      speed: 0.0028 + (i % 4) * 0.0007,
    }));

    const render = (ts: number) => {
      const t = ts * 0.001;
      const w = canvas.width;
      const h = canvas.height;

      ctx.fillStyle = '#f6f9ff';
      ctx.fillRect(0, 0, w, h);

      const lanes = [
        { y: 58, name: 'HOT · GPU VRAM', pct: active.vram, fill: '#1868db', soft: '#dbeafe' },
        { y: 118, name: 'WARM · SYS RAM', pct: active.ram, fill: '#4d8ced', soft: '#e9f2fe' },
        { y: 178, name: 'COLD · NVME', pct: active.nvme, fill: '#964ac0', soft: '#f8eefe' },
      ];

      lanes.forEach((ln) => {
        // Track pill
        ctx.fillStyle = ln.soft;
        ctx.beginPath();
        ctx.roundRect(190, ln.y - 16, w - 220, 32, 999);
        ctx.fill();

        // Fill pill proportional to hit rate
        const fillW = Math.max(44, (w - 220) * (ln.pct / 100));
        ctx.fillStyle = ln.fill;
        ctx.globalAlpha = 0.22;
        ctx.beginPath();
        ctx.roundRect(190, ln.y - 16, fillW, 32, 999);
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.fillStyle = '#292a2e';
        ctx.font = '700 12.5px "Inter", sans-serif';
        ctx.fillText(ln.name, 26, ln.y + 4);
      });

      const rate = Math.max(0.7, active.speed / 100);
      tokens.forEach((tk) => {
        if (!prefersReducedMotion) tk.x = (tk.x + tk.speed * rate) % 1;
        const ln = lanes[tk.lane];
        const px = 206 + tk.x * (w - 252);
        ctx.fillStyle = ln.fill;
        ctx.beginPath();
        ctx.arc(px, ln.y, 5.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // BasinKV Smooth Area Curve
      ctx.fillStyle = '#7d818a';
      ctx.font = '700 11.5px "Inter", sans-serif';
      ctx.fillText(`BASINKV SPARSE ATTENTION (${active.ctxK}K CONTEXT)`, 26, 224);

      const baseY = 272;
      ctx.beginPath();
      ctx.moveTo(26, baseY);
      for (let i = 0; i <= 56; i++) {
        const u = i / 56;
        const x = 26 + u * (w - 52);
        const sink = Math.exp(-u * 8.5);
        const recent = Math.exp(-(1 - u) * 7.5);
        const wave = 0.14 + 0.06 * Math.sin(u * 16 - t * 2.2);
        const y = baseY - Math.min(1, sink * 0.9 + recent * 0.95 + wave) * 40;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w - 26, baseY);
      ctx.closePath();
      ctx.fillStyle = 'rgba(24, 104, 219, 0.14)';
      ctx.fill();

      ctx.strokeStyle = '#1868db';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    };

    render(0);
    if (!prefersReducedMotion) {
      let raf = 0;
      const tick = (ts: number) => {
        render(ts);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      window.addEventListener('beforeunload', () => cancelAnimationFrame(raf));
    }
  }
}

/* ============================================================================
   3. MODULE 2: PRIVACY AIRLOCK + AIR-GAP 0 B (#airlock)
   ============================================================================ */
const LM_SCENARIOS = {
  apikey: {
    local: '使用 API Key <span class="tok-secret">sk-proj-9f8a42c1e7b0d4</span> 查询结算服务超时日志。',
    cloud: '使用 API Key <span class="tok-mask">&lt;&lt;API_KEY_01&gt;&gt;</span> 查询结算服务超时日志。',
    restored: '排查完成：密钥 <span class="tok-ok">sk-proj-9f8a42c1e7b0d4</span> 仅在本机易失内存还原，超时源自连接池上限。',
    bytes: '142 B',
  },
  ip: {
    local: '诊断内网数据库 <span class="tok-secret">10.24.8.19</span> 的写入锁等待并输出优化 SQL。',
    cloud: '诊断内网数据库 <span class="tok-mask">&lt;&lt;LAN_IP_01&gt;&gt;</span> 的写入锁等待并输出优化 SQL。',
    restored: '已为 <span class="tok-ok">10.24.8.19</span> 生成无锁迁移语句，内网地址未曾离开你的电脑。',
    bytes: '128 B',
  },
  codename: {
    local: '汇总机密项目 <span class="tok-secret">Project-Obsidian</span> 下季度交付风险并起草邮件。',
    cloud: '汇总机密项目 <span class="tok-mask">&lt;&lt;PROJECT_01&gt;&gt;</span> 下季度交付风险并起草邮件。',
    restored: '已生成 <span class="tok-ok">Project-Obsidian</span> 风险简报草稿，等待你通过 SHA-256 哈希锁审批。',
    bytes: '136 B',
  },
};

function initAirlock(): void {
  const localEl = document.getElementById('lmAirLocal');
  const cloudEl = document.getElementById('lmAirCloud');
  const restoredEl = document.getElementById('lmAirRestored');
  const cloudCard = document.getElementById('lmAirCloudCard');
  const cloudTitle = document.getElementById('lmAirCloudTitle');
  const cloudBadge = document.getElementById('lmAirCloudBadge');
  const dock = document.getElementById('lmAirgapDock');
  const dockTitle = document.getElementById('lmAirgapTitle');
  const dockDesc = document.getElementById('lmAirgapDesc');
  const egressVal = document.getElementById('lmEgressVal');
  const airgapBtn = document.getElementById('lmAirgapBtn');

  let cur: keyof typeof LM_SCENARIOS = 'apikey';
  let locked = false;

  const update = () => {
    const s = LM_SCENARIOS[cur];
    if (localEl) localEl.innerHTML = s.local;

    if (locked) {
      cloudCard?.classList.add('is-blocked');
      if (cloudTitle) cloudTitle.textContent = '2. 公网链路硬切断 (0 B)';
      if (cloudBadge) cloudBadge.textContent = 'AIR-GAP LOCKED';
      if (cloudEl) cloudEl.innerHTML = '<span class="tok-secret">0 B 公网出站</span> Air-Gap 硬锁已阻断全部外网连接，任务由本地 PolyStrata 独立完成。';
      if (restoredEl) restoredEl.innerHTML = s.restored + ' <strong>（纯离线本地生成）</strong>';
      dock?.classList.add('is-locked');
      if (dockTitle) dockTitle.textContent = '当前模式：Air-Gap 0 B 纯本地硬锁已激活';
      if (dockDesc) dockDesc.textContent = '全部 4 个核心进程外网出站强制归零 0 B，零外泄风险。';
      if (egressVal) egressVal.textContent = '0 B';
      if (airgapBtn) airgapBtn.textContent = '解除 Air-Gap 0 B 硬锁';
    } else {
      cloudCard?.classList.remove('is-blocked');
      if (cloudTitle) cloudTitle.textContent = '2. 气闸脱敏后云端载荷';
      if (cloudBadge) cloudBadge.textContent = '占位符替换';
      if (cloudEl) cloudEl.innerHTML = s.cloud;
      if (restoredEl) restoredEl.innerHTML = s.restored;
      dock?.classList.remove('is-locked');
      if (dockTitle) dockTitle.textContent = '当前模式：易失 RAM 双向脱敏（Fill-Not-Reveal 启用）';
      if (dockDesc) dockDesc.textContent = '外发仅携带无意义占位符；开启 Air-Gap 硬锁后，全部四个进程公网出站即刻归零 0 B。';
      if (egressVal) egressVal.textContent = s.bytes;
      if (airgapBtn) airgapBtn.textContent = '一键开启 Air-Gap 0 B 硬锁';
    }

    document.querySelectorAll<HTMLElement>('.proc-card').forEach((card) => {
      card.classList.toggle('is-airgap', locked);
      const r = card.querySelector<HTMLElement>('.proc-route');
      const v = card.querySelector<HTMLElement>('.proc-vol');
      if (r) r.textContent = locked ? r.dataset.airgap || '' : r.dataset.normal || '';
      if (v) v.textContent = locked ? v.dataset.airgap || '' : v.dataset.normal || '';
    });
  };

  document.querySelectorAll<HTMLButtonElement>('.scenario-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.scenario-btn').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      cur = (btn.dataset.scenario || 'apikey') as keyof typeof LM_SCENARIOS;
      update();
    });
  });

  airgapBtn?.addEventListener('click', () => {
    locked = !locked;
    airgapBtn.setAttribute('aria-pressed', String(locked));
    update();
  });

  update();
}

/* ============================================================================
   4. MODULE 3: BENCHMARK TABLE + LOCOMO 95% & LINGER BENCHMARK
   ============================================================================ */
const LM_HW = [
  { vendor: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, score: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, score: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6' },
];

const LM_LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, text: '95.0%', top: true },
  { name: 'Zep', val: 94.7, text: '94.7%' },
  { name: 'Mem0', val: 92.5, text: '92.5%' },
  { name: 'Hindsight', val: 92.0, text: '92.0%' },
  { name: 'GPT-4o-mini', val: 72.9, text: '72.9%' },
  { name: 'OpenAI Memory', val: 52.9, text: '52.9%' },
];

const LM_LINGER = [
  { name: 'Inkling 2 Mini (RTX 5060 8 GB)', val: 55.6, text: '55.6% (20/36)', top: true },
  { name: 'GPT-5.6-Sol', val: 41.7, text: '41.7%' },
  { name: 'GPT-5.6-Luna', val: 22.2, text: '22.2%' },
];

function initBenchmarks(): void {
  const tbody = document.getElementById('lmBenchTbody');
  const locomoEl = document.getElementById('lmLocomoBars');
  const lingerEl = document.getElementById('lmLingerBars');

  const renderRows = (filter: string) => {
    if (!tbody) return;
    const list = filter === 'all' ? LM_HW : LM_HW.filter((r) => r.vendor === filter);
    tbody.innerHTML = list
      .map(
        (r) => `
          <tr>
            <td><strong>${r.name}</strong></td>
            <td><code>${r.model}</code></td>
            <td>
              <div class="tps-cell">
                <strong>${r.tps} tok/s</strong>
                <div class="tps-bar"><span style="width:${Math.min(100, (r.tps / 135) * 100).toFixed(1)}%"></span></div>
              </div>
            </td>
            <td><strong>${r.score}</strong></td>
            <td><span class="badge-pill">${r.tier}</span></td>
          </tr>
        `
      )
      .join('');

    if (!prefersReducedMotion) {
      gsap.fromTo(
        tbody.querySelectorAll('.tps-bar span'),
        { scaleX: 0, transformOrigin: 'left center' },
        { scaleX: 1, duration: 0.5, stagger: 0.05, ease: 'power2.out' }
      );
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.hw-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.hw-pill').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      renderRows(btn.dataset.filter || 'all');
    });
  });

  renderRows('all');

  const renderBars = (el: HTMLElement | null, items: typeof LM_LOCOMO, max: number) => {
    if (!el) return;
    el.innerHTML = items
      .map(
        (item) => `
          <div class="bc-row${item.top ? ' is-top' : ''}">
            <div class="bc-name" title="${item.name}">${item.name}</div>
            <div class="bc-track"><div class="bc-fill" style="width:${((item.val / max) * 100).toFixed(1)}%"></div></div>
            <div class="bc-val">${item.text}</div>
          </div>
        `
      )
      .join('');
  };

  renderBars(locomoEl, LM_LOCOMO, 100);
  renderBars(lingerEl, LM_LINGER, 65);
}

/* ============================================================================
   5. MODULE 4: INSTALL + ED25519 DRY-RUN + SHA-256 HASH-LOCK APPROVAL
   ============================================================================ */
const LM_PLATS = {
  macos: {
    title: 'macOS Apple Silicon · .dmg & Shell',
    note: '免 sudo · 强制 SHA-256 · 保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    title: 'Windows x64 · setup.exe & portable.zip',
    note: '免 UAC · 内置 PowerShell & Git Bash，无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    title: 'Linux x64 · .tar.gz & Docker Compose',
    note: '免 root · 支持 LINGERX_DRY_RUN=1 零副作用预检',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    title: 'Mobile · Android APK + iOS TestFlight',
    note: '直连本机 Another Me 与 Live Center 外发审批',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/mobile-manifest.json',
  },
};

const ED25519_FP = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

async function sha256(str: string): Promise<string> {
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0').repeat(8);
}

function initInstall(): void {
  const titleEl = document.getElementById('lmPlatTitle');
  const noteEl = document.getElementById('lmPlatNote');
  const cmdEl = document.getElementById('lmInstallCmd');
  const copyBtn = document.getElementById('lmCopyBtn');
  const dryBtn = document.getElementById('lmDryRunBtn');
  const consoleEl = document.getElementById('lmDryRunConsole');

  let curPlat: keyof typeof LM_PLATS = 'macos';

  document.querySelectorAll<HTMLButtonElement>('.plat-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.plat-tab').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      curPlat = (btn.dataset.plat || 'macos') as keyof typeof LM_PLATS;
      const p = LM_PLATS[curPlat];
      if (titleEl) titleEl.textContent = p.title;
      if (noteEl) noteEl.textContent = p.note;
      if (cmdEl) cmdEl.textContent = p.cmd;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(LM_PLATS[curPlat].cmd);
    } catch {
      // ignore in headless
    }
    copyBtn.textContent = '已复制安装命令 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制安装命令';
    }, 1800);
  });

  let timers: number[] = [];
  dryBtn?.addEventListener('click', () => {
    if (!consoleEl) return;
    timers.forEach((id) => clearTimeout(id));
    timers = [];
    consoleEl.innerHTML = '';

    const steps = [
      { cls: 'muted', text: `$ LINGERX_DRY_RUN=1 ${LM_PLATS[curPlat].cmd}` },
      { cls: '', text: '[cloudflare-edge] downloading signed manifest v0.13.0...' },
      { cls: 'accent', text: `[ed25519] pubkey: ${ED25519_FP}` },
      { cls: 'ok', text: '[ed25519] Fail-Closed 边缘签名验证通过 ✓' },
      { cls: 'ok', text: '[sha256] 安装包摘要一致 ✓ · 已有 ~/.lingerx 配置完好保留' },
      { cls: 'accent', text: '[dry-run] 预检结束：0 副作用，随时可执行正式安装。' },
    ];

    steps.forEach((s, idx) => {
      const id = window.setTimeout(() => {
        const div = document.createElement('div');
        div.className = `dc-line ${s.cls}`;
        div.textContent = s.text;
        consoleEl.appendChild(div);
      }, prefersReducedMotion ? 0 : idx * 200);
      timers.push(id);
    });
  });

  // SHA-256 Hash-Lock Approval Card
  const CLEAN = '{"agent":"Another Me","version":"v0.13.0","redacted":true,"airgap_policy":"strict"}';
  const TAMPERED = '{"agent":"Another Me","version":"v0.13.0","redacted":false,"airgap_policy":"strict"}';

  const payloadBox = document.getElementById('lmPayloadBox');
  const lockedSha = document.getElementById('lmLockedSha');
  const liveSha = document.getElementById('lmLiveSha');
  const badge = document.getElementById('lmLockBadge');
  const feedback = document.getElementById('lmApprovalFeedback');
  const approveBtn = document.getElementById('lmApproveBtn');
  const tamperBtn = document.getElementById('lmTamperBtn');
  const resetBtn = document.getElementById('lmResetLockBtn');

  let baseHash = '';
  let current = CLEAN;

  const refresh = async () => {
    if (!baseHash) baseHash = await sha256(CLEAN);
    const nowHash = await sha256(current);
    if (payloadBox) payloadBox.textContent = current;
    if (lockedSha) lockedSha.textContent = baseHash;
    if (liveSha) {
      liveSha.textContent = nowHash;
      liveSha.classList.toggle('is-mismatch', nowHash !== baseHash);
    }
    return nowHash === baseHash;
  };

  void refresh();

  approveBtn?.addEventListener('click', async () => {
    const match = await refresh();
    if (!badge || !feedback) return;
    if (match) {
      badge.className = 'lock-pill state-ok';
      badge.textContent = '已放行 ✓';
      feedback.textContent = 'SHA-256 载荷摘要校验完全一致，本次外发已安全放行。';
    } else {
      badge.className = 'lock-pill state-trip';
      badge.textContent = '熔断拦截';
      feedback.textContent = '哈希失配，拒绝放行！请先点击重置恢复原始安全载荷。';
    }
  });

  tamperBtn?.addEventListener('click', async () => {
    current = TAMPERED;
    payloadBox?.classList.add('is-tampered');
    await refresh();
    if (badge && feedback) {
      badge.className = 'lock-pill state-trip';
      badge.textContent = '1-BYTE 篡改熔断';
      feedback.textContent = '检测到 redacted 字段遭 1 字节篡改，SHA-256 哈希锁立即熔断阻断发送！';
    }
  });

  resetBtn?.addEventListener('click', async () => {
    current = CLEAN;
    payloadBox?.classList.remove('is-tampered');
    await refresh();
    if (badge && feedback) {
      badge.className = 'lock-pill state-wait';
      badge.textContent = '待审批';
      feedback.textContent = '载荷哈希锁已重置并重新绑定原始安全字节流。';
    }
  });
}

/* ============================================================================
   6. GSAP SCROLL REVEAL (Zero stuck opacity: 0)
   ============================================================================ */
function initScrollMotion(): void {
  if (prefersReducedMotion) return;
  gsap.utils.toArray<HTMLElement>('.feature-band-blue, .feature-pastel-card, .bench-table-card, .enterprise-band-dark').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 22 },
      {
        y: 0,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initLoomHeroCanvas();
  initPolyStrata();
  initAirlock();
  initBenchmarks();
  initInstall();
  initScrollMotion();
});

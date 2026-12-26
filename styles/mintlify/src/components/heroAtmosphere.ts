/**
 * Hero Atmospheric Sky Cloud + Mintlify Mint Telemetry Particle Engine
 * Renders multi-layer volumetric clouds drifting across #87a8c8 -> #f5e9d8
 * plus gentle #00d4a4 local-inference light motes with mouse parallax.
 */
interface CloudPuff {
  x: number;
  y: number;
  rx: number;
  ry: number;
  speed: number;
  alpha: number;
  tint: string;
}

interface MintMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
}

export function initHeroAtmosphere(
  canvas: HTMLCanvasElement,
  mockupEl: HTMLElement | null
): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = 0;
  let mouseX = 0;
  let mouseY = 0;
  let targetMouseX = 0;
  let targetMouseY = 0;

  const clouds: CloudPuff[] = [
    { x: 0.12, y: 0.24, rx: 0.34, ry: 0.16, speed: 0.000018, alpha: 0.32, tint: '255, 250, 244' },
    { x: 0.78, y: 0.18, rx: 0.38, ry: 0.18, speed: 0.000014, alpha: 0.28, tint: '255, 248, 238' },
    { x: 0.45, y: 0.48, rx: 0.46, ry: 0.2, speed: 0.000011, alpha: 0.38, tint: '245, 233, 216' },
    { x: 0.92, y: 0.56, rx: 0.36, ry: 0.19, speed: 0.000016, alpha: 0.34, tint: '255, 252, 248' },
    { x: 0.2, y: 0.68, rx: 0.42, ry: 0.22, speed: 0.000012, alpha: 0.42, tint: '245, 233, 216' },
    { x: 0.65, y: 0.78, rx: 0.48, ry: 0.2, speed: 0.000009, alpha: 0.46, tint: '255, 255, 255' },
  ];

  const motes: MintMote[] = Array.from({ length: 28 }, (_, i) => ({
    x: (i * 0.037 + 0.05) % 1,
    y: (i * 0.071 + 0.08) % 0.72,
    r: 1.5 + (i % 3) * 0.9,
    vx: ((i % 2 === 0 ? 1 : -1) * (0.000025 + (i % 5) * 0.000008)),
    vy: -0.000018 - (i % 4) * 0.000007,
    phase: i * 0.7,
  }));

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(rect.width, 320);
    height = Math.max(rect.height, 420);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const onPointerMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    if (e.clientY > rect.bottom + 120) return;
    targetMouseX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
    targetMouseY = (e.clientY / Math.max(rect.height, 1) - 0.5) * 2;
  };

  const renderFrame = (time: number) => {
    mouseX += (targetMouseX - mouseX) * 0.06;
    mouseY += (targetMouseY - mouseY) * 0.06;

    ctx.clearRect(0, 0, width, height);

    // Subtle atmospheric sunlight beam at top center-right
    const sunGrad = ctx.createRadialGradient(
      width * (0.72 + mouseX * 0.03),
      height * (0.14 + mouseY * 0.02),
      10,
      width * 0.72,
      height * 0.14,
      width * 0.58
    );
    sunGrad.addColorStop(0, 'rgba(245, 233, 216, 0.34)');
    sunGrad.addColorStop(0.5, 'rgba(245, 233, 216, 0.1)');
    sunGrad.addColorStop(1, 'rgba(245, 233, 216, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, width, height);

    // Layered drifting volumetric clouds
    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      if (!reducedMotion) {
        c.x += c.speed * 16;
        if (c.x > 1.35) c.x = -0.35;
      }
      const cx = (c.x + mouseX * (0.014 + i * 0.003)) * width;
      const cy = (c.y + Math.sin(time * 0.00035 + i) * 0.012 + mouseY * 0.01) * height;
      const rx = c.rx * width;
      const ry = c.ry * height;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / Math.max(rx, 1));
      const g = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
      g.addColorStop(0, `rgba(${c.tint}, ${c.alpha})`);
      g.addColorStop(0.55, `rgba(${c.tint}, ${c.alpha * 0.48})`);
      g.addColorStop(1, `rgba(${c.tint}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Mintlify mint subtle telemetry motes + hairlines
    const motePositions: Array<{ px: number; py: number; alpha: number }> = [];
    for (const m of motes) {
      if (!reducedMotion) {
        m.x += m.vx * 16;
        m.y += m.vy * 16;
        if (m.x < -0.02) m.x = 1.02;
        if (m.x > 1.02) m.x = -0.02;
        if (m.y < -0.02) m.y = 0.74;
      }
      const px = (m.x + mouseX * 0.018) * width;
      const py = (m.y + mouseY * 0.012) * height;
      const pulse = 0.45 + 0.55 * Math.sin(time * 0.0022 + m.phase);
      motePositions.push({ px, py, alpha: pulse });

      ctx.beginPath();
      ctx.arc(px, py, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 212, 164, ${(0.22 + pulse * 0.42).toFixed(3)})`;
      ctx.fill();
    }

    // Soft mint constellation connections between nearby motes
    ctx.lineWidth = 0.75;
    for (let i = 0; i < motePositions.length; i++) {
      for (let j = i + 1; j < motePositions.length; j++) {
        const dx = motePositions[i].px - motePositions[j].px;
        const dy = motePositions[i].py - motePositions[j].py;
        const dist = Math.hypot(dx, dy);
        if (dist < 130) {
          const lineAlpha = (1 - dist / 130) * 0.16;
          ctx.strokeStyle = `rgba(124, 235, 203, ${lineAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(motePositions[i].px, motePositions[i].py);
          ctx.lineTo(motePositions[j].px, motePositions[j].py);
          ctx.stroke();
        }
      }
    }

    // Subtle 3D perspective tilt on hero product mockup (desktop only)
    if (mockupEl && !reducedMotion && window.innerWidth >= 1024) {
      const rotX = -mouseY * 2.2;
      const rotY = mouseX * 2.8;
      mockupEl.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    }

    if (!reducedMotion) {
      rafId = requestAnimationFrame(renderFrame);
    }
  };

  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  rafId = requestAnimationFrame(renderFrame);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
  };
}

/**
 * Interactive Hero Multi-Agent Room Preview tabs inside the floating mockup
 */
export function initHeroMockupTabs(root: HTMLElement): () => void {
  const modes = [
    {
      id: 'polystrata',
      title: 'PolyStrata 125B 本地推理房间',
      badge: 'RTX 3060 12 GB · 45.5 tok/s',
      events: [
        { tag: 'ROUTER', msg: 'Qwen3.8-Flash-Next 热专家命中率 96.4%，零阻塞预取中', metric: '11.4 / 12 GB' },
        { tag: 'BASINKV', msg: '128K 长上下文稀疏保留关键注意力头，无显存溢出', metric: '45.5 tok/s' },
        { tag: 'COST', msg: '全程本机推理，云端 API Token 费用账单实时归零', metric: '$0.00' },
      ],
      code: `<span class="tok-muted"># 本地 12GB 显卡驱动 125B MoE，完全离线</span>\n<span class="tok-mint">$</span> lingerx room start --model <span class="tok-blue">qwen3.8-flash-next:125b</span> --router polystrata\n<span class="tok-mint">✓</span> 45.5 tok/s | 64 GB RAM 协同已就绪 | Ed25519 Verified`,
    },
    {
      id: 'airlock',
      title: 'Privacy Airlock 隐私气闸监控',
      badge: 'RAM 实时脱敏 · 0 B 落盘',
      events: [
        { tag: 'REDACT', msg: '已拦截 3 处密钥/内网 IP/项目代号，原词锁定在易失内存', metric: '0.4 ms' },
        { tag: 'SSE', msg: '流式响应返回后于本机毫秒级还原，云端仅见匿名占位符', metric: '100% 还原' },
        { tag: 'AIRGAP', msg: '支持一键切换 0 B 四进程纯本地硬锁，切断全部出站连接', metric: '0 B Outbound' },
      ],
      code: `<span class="tok-muted"># 开启纯本地 Air-Gap 0 B 硬锁</span>\n<span class="tok-mint">$</span> lingerx airlock --mode <span class="tok-blue">air-gapped</span> --audit-network\n<span class="tok-mint">✓</span> 4 local processes locked | Outbound boundary: 0 B`,
    },
    {
      id: 'memory',
      title: 'Memory Wiki · 95% LoCoMo 个人记忆',
      badge: 'Markdown 图谱 · Dreaming',
      events: [
        { tag: 'WIKI', msg: '已同步昨日会议纪要与邮件至 ~/.lingerx/wiki/，全员助手即刻共享', metric: '95.0% LoCoMo' },
        { tag: 'DREAM', msg: '夜间 Dreaming 递归自学习新增 2 条代码评审偏好规则', metric: '0 打扰' },
        { tag: 'WATCH', msg: '--on 持续事件监听空闲中（安静自动化契约：无变化 0 Token）', metric: '0 tok' },
      ],
      code: `<span class="tok-muted"># 告诉一个助手，全员都知道</span>\n<span class="tok-mint">$</span> lingerx watch --on <span class="tok-blue">"ci.failed,pr.review"</span> --quiet-contract\n<span class="tok-mint">✓</span> Idle cost: 0 tokens | Wiki synced: 1,428 Markdown nodes`,
    },
    {
      id: 'herdr',
      title: 'Herdr-Core · L1/L2 永不断电内核',
      badge: '热升级保活 · 0 任务中断',
      events: [
        { tag: 'L1 LIVE', msg: '桌面壳热升级 v0.13.0 完成，后台 Claude Code / Codex 持续运行', metric: '0 killed' },
        { tag: 'L2 RESUME', msg: '异常重启断点快照已写入本地 WAL，毫秒级无损续跑', metric: 'Checkpoint OK' },
        { tag: 'MEM-4T', msg: '24 GB 内存四级进程归因监控中，可一键安全减压防 OOM', metric: 'Safe 14.2 GB' },
      ],
      code: `<span class="tok-muted"># 桌面端升级不杀后台 Agent 进程</span>\n<span class="tok-mint">$</span> lingerx kernel status --tiers\n<span class="tok-mint">✓</span> L1 Keepalive: 4 active agents | L2 WAL: Clean`,
    },
  ];

  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-mockup-mode]'));
  const titleEl = root.querySelector<HTMLElement>('[data-mockup-title]');
  const badgeEl = root.querySelector<HTMLElement>('[data-mockup-badge]');
  const feedEl = root.querySelector<HTMLElement>('[data-mockup-feed]');
  const codeEl = root.querySelector<HTMLElement>('[data-mockup-code]');

  let activeIdx = 0;

  const renderMode = (idx: number) => {
    activeIdx = idx;
    const m = modes[idx];
    buttons.forEach((btn, i) => btn.classList.toggle('is-active', i === idx));
    if (titleEl) titleEl.textContent = m.title;
    if (badgeEl) badgeEl.textContent = m.badge;
    if (feedEl) {
      feedEl.innerHTML = m.events
        .map(
          (ev, i) => `
          <div class="agent-event-row ${i === 0 ? 'is-highlighted' : ''}">
            <span class="agent-event-tag">${ev.tag}</span>
            <span class="agent-event-msg">${ev.msg}</span>
            <span class="agent-event-metric">${ev.metric}</span>
          </div>`
        )
        .join('');
    }
    if (codeEl) codeEl.innerHTML = m.code;
  };

  const listeners: Array<() => void> = [];
  buttons.forEach((btn, i) => {
    const fn = () => {
      renderMode(i);
    };
    btn.addEventListener('click', fn);
    listeners.push(() => btn.removeEventListener('click', fn));
  });

  renderMode(0);

  // Gentle auto-highlight pulse on events
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let step = 0;
  const intervalId = reducedMotion
    ? 0
    : window.setInterval(() => {
        step = (step + 1) % 3;
        const rows = root.querySelectorAll('.agent-event-row');
        rows.forEach((r, idx) => r.classList.toggle('is-highlighted', idx === step));
      }, 2600);

  void activeIdx;
  return () => {
    listeners.forEach((off) => off());
    if (intervalId) window.clearInterval(intervalId);
  };
}

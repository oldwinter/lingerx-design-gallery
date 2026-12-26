import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. Mobile Navigation                                                        */
/* -------------------------------------------------------------------------- */
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');
if (navToggle && mobileMenu) {
  navToggle.addEventListener('click', () => {
    const isHidden = mobileMenu.hasAttribute('hidden');
    if (isHidden) {
      mobileMenu.removeAttribute('hidden');
      navToggle.setAttribute('aria-expanded', 'true');
    } else {
      mobileMenu.setAttribute('hidden', '');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });
  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.setAttribute('hidden', '');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* -------------------------------------------------------------------------- */
/* 2. Hero Warm Studio Canvas (60fps apricot-peach orbital field)              */
/* -------------------------------------------------------------------------- */
const heroCanvas = document.getElementById('heroCanvas') as HTMLCanvasElement | null;
let heroBurstEnergy = 0;

if (heroCanvas) {
  const ctx = heroCanvas.getContext('2d');
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  interface WarmNode {
    x: number;
    y: number;
    vx: number;
    vy: number;
    r: number;
    color: string;
  }

  const palette = ['#ff3c00', '#ff764d', '#ffb199', '#f9aa8b', '#dbd4cf'];
  let nodes: WarmNode[] = [];

  const resizeHero = () => {
    const rect = heroCanvas.getBoundingClientRect();
    width = Math.max(320, rect.width);
    height = Math.max(320, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    heroCanvas.width = Math.round(width * dpr);
    heroCanvas.height = Math.round(height * dpr);
    if (nodes.length === 0) {
      nodes = Array.from({ length: 28 }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.34,
        r: 2.5 + (i % 4) * 1.3,
        color: palette[i % palette.length],
      }));
    }
  };

  resizeHero();
  window.addEventListener('resize', resizeHero);

  let frameTime = 0;
  const drawHero = () => {
    if (!ctx) return;
    frameTime += 0.014;
    heroBurstEnergy *= 0.94;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    // Subtle drafting grid dots on warm cream
    ctx.fillStyle = 'rgba(203, 199, 195, 0.36)';
    const step = 44;
    for (let gx = 22; gx < width; gx += step) {
      for (let gy = 22; gy < height; gy += step) {
        ctx.fillRect(gx, gy, 1.5, 1.5);
      }
    }

    // Soft floating warm ribbons
    for (let k = 0; k < 2; k++) {
      ctx.beginPath();
      const baseY = height * (0.28 + k * 0.42);
      for (let x = 0; x <= width; x += 24) {
        const wave =
          Math.sin(x * 0.0045 + frameTime * (1.1 + k * 0.3) + k * 1.8) *
          (22 + heroBurstEnergy * 18);
        const y = baseY + wave;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle =
        k === 0 ? 'rgba(255, 118, 77, 0.22)' : 'rgba(249, 170, 139, 0.26)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Connected agent nodes
    const speedBoost = 1 + heroBurstEnergy * 3.5;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (!prefersReducedMotion) {
        n.x += n.vx * speedBoost;
        n.y += n.vy * speedBoost;
        if (n.x < 10 || n.x > width - 10) n.vx *= -1;
        if (n.y < 10 || n.y > height - 10) n.vy *= -1;
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dx = n.x - m.x;
        const dy = n.y - m.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 145) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.strokeStyle = `rgba(255, 60, 0, ${(1 - dist / 145) * 0.12})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r + heroBurstEnergy * 1.8, 0, Math.PI * 2);
      ctx.fillStyle = n.color;
      ctx.globalAlpha = 0.42;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.restore();
    if (!prefersReducedMotion) {
      requestAnimationFrame(drawHero);
    }
  };

  drawHero();
}

/* -------------------------------------------------------------------------- */
/* 3. Interactive Glowing Hero Prompt Studio                                   */
/* -------------------------------------------------------------------------- */
const heroPresets = [
  {
    prompt:
      '用 RTX 3060 12 GB 运行 125B 模型审计发布脚本，并在 Privacy Airlock 内存气闸中阻断一切明文密钥外泄',
    status: 'PolyStrata · BasinKV 128K 就绪 · Airlock 易失内存守护中',
    metric: '45.5 tok/s · 0 B 明文外泄',
    s1: 'Qwen3.8-Flash-Next (125B) · 12 GB VRAM + 64 GB RAM',
    s2: 'Memory Wiki 检索 95.0% LoCoMo · 跨 Claude Code / Codex 同步',
    s3: 'Privacy Airlock 易失 RAM 脱敏 · SHA-256 哈希锁待批',
  },
  {
    prompt:
      '今晚 02:30 触发 Another Me 夜间 Dreaming：将本日邮件与会议记录沉淀为本机纯文本 Markdown 知识图谱',
    status: 'Another Me · 安静自动化契约（无变化 0 Token 零打扰）',
    metric: '95.0% LoCoMo · 纯文本 Markdown',
    s1: 'Dreaming 递归规则学习 · --on 持续事件监听已挂载',
    s2: '本机 ~/.lingerx/wiki 增量更新 · 可 grep / Git 追踪',
    s3: '告诉一个助手，Claude Code / Codex / Pi / Antigravity 全员同步',
  },
  {
    prompt:
      '切换 Air-Gap 0 B 四进程纯本地硬锁，在 Herdr-Core WebGL 分屏终端内完成内网 10.24.8.19 集群配置重构',
    status: 'Air-Gap 硬锁已就绪 · 四进程公网出站硬阻断 0 B',
    metric: '0 B 公网出站 · L1/L2 保活',
    s1: 'Air-Gapped 0 B 模式 · 仅限本地 VRAM/RAM 推理',
    s2: 'Herdr-Core WebGL 分屏终端 + 结构化代码 Diff 视图',
    s3: 'L1 热升级保活 + L2 断点续跑 · 24 GB 四级归因防 OOM',
  },
  {
    prompt:
      '在 RTX 4090 D 24 GB 开启 DFlash2 投机解码与 BasinKV 256K，并行审阅 36 项端到端回归测试',
    status: 'DFlash2 投机解码已激活 · BasinKV 256K 稀疏卸载',
    metric: '399 tok/s 峰值 · ¥0.00 云费',
    s1: 'RTX 4090 D 24 GB · 131–191 tok/s @ 256K (峰值 399)',
    s2: 'Linger Benchmark 实测 55.6% (20/36) 领先云端基线',
    s3: 'Browser Open Kitchen 实时旁观 · 一键 Take Over 接管',
  },
];

let currentPreset = 0;
const heroPromptInput = document.getElementById('heroPromptInput') as HTMLTextAreaElement | null;
const heroPromptStatus = document.getElementById('heroPromptStatus');
const heroPromptMetric = document.getElementById('heroPromptMetric');
const heroStep1 = document.getElementById('heroStep1');
const heroStep2 = document.getElementById('heroStep2');
const heroStep3 = document.getElementById('heroStep3');
const heroChips = Array.from(document.querySelectorAll<HTMLButtonElement>('.rpl-prompt-chip'));

function applyHeroPreset(idx: number) {
  currentPreset = idx % heroPresets.length;
  const p = heroPresets[currentPreset];
  heroBurstEnergy = 1;
  if (heroPromptInput) heroPromptInput.value = p.prompt;
  if (heroPromptStatus) {
    heroPromptStatus.innerHTML = `<span class="rpl-dot-live"></span><span>${p.status}</span>`;
  }
  if (heroPromptMetric) heroPromptMetric.textContent = p.metric;
  if (heroStep1) heroStep1.textContent = p.s1;
  if (heroStep2) heroStep2.textContent = p.s2;
  if (heroStep3) heroStep3.textContent = p.s3;
  heroChips.forEach((chip, i) => chip.classList.toggle('is-active', i === currentPreset));
  if (!prefersReducedMotion) {
    gsap.fromTo(
      '.rpl-studio-step',
      { y: 6, opacity: 0.75 },
      { y: 0, opacity: 1, duration: 0.35, stagger: 0.05, ease: 'power2.out' }
    );
  }
}

heroChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    const idx = Number(chip.dataset.preset || 0);
    applyHeroPreset(idx);
  });
});

document.getElementById('heroPromptCycle')?.addEventListener('click', () => {
  applyHeroPreset((currentPreset + 1) % heroPresets.length);
});

document.getElementById('heroPromptForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  heroBurstEnergy = 1.25;
  const custom = heroPromptInput?.value.trim();
  if (custom && heroPromptStatus && heroStep1) {
    heroPromptStatus.innerHTML = `<span class="rpl-dot-live"></span><span>本地已调度 · 易失内存检查通过 · 0 字节敏感词离机</span>`;
    heroStep1.textContent = `已解析指令：「${custom.slice(0, 32)}${custom.length > 32 ? '…' : ''}」`;
    if (!prefersReducedMotion) {
      gsap.fromTo(
        '#heroStudioPreview',
        { scale: 0.99 },
        { scale: 1, duration: 0.3, ease: 'power2.out' }
      );
    }
  }
});

/* -------------------------------------------------------------------------- */
/* 4. #polystrata — 4-Tier Hardware Switcher + Live Canvas 2D MoE & BasinKV    */
/* -------------------------------------------------------------------------- */
interface PolyTier {
  id: string;
  speed: number;
  speedRange?: string;
  dflashSpeed?: number;
  model: string;
  hw: string;
  ctx: string;
  hot: number;
  warm: number;
  cold: number;
  waveAmp: number;
  speedFactor: number;
}

const polyTiers: Record<string, PolyTier> = {
  '8gb': {
    id: '8gb',
    speed: 88,
    speedRange: '82–94',
    model: 'Qwen4-35B-A3B',
    hw: '消费级 8 GB 显存 · BasinKV 稀疏长上下文',
    ctx: 'BasinKV 128K 上下文',
    hot: 52,
    warm: 36,
    cold: 12,
    waveAmp: 0.72,
    speedFactor: 1.2,
  },
  '12gb': {
    id: '12gb',
    speed: 45.5,
    model: 'Qwen3.8-Flash-Next (125B)',
    hw: 'RTX 3060 12 GB + 64 GB RAM · Claude 级旗舰',
    ctx: 'BasinKV 128K + 三级分层',
    hot: 62,
    warm: 28,
    cold: 10,
    waveAmp: 0.85,
    speedFactor: 1.0,
  },
  '24gb': {
    id: '24gb',
    speed: 191,
    speedRange: '131–191',
    dflashSpeed: 399,
    model: 'Qwen4-35B-A3B / Qwen3.8-Flash-Next',
    hw: 'RTX 4090 D 24 GB · 256K 稀疏卸载',
    ctx: 'BasinKV 256K 上下文',
    hot: 78,
    warm: 18,
    cold: 4,
    waveAmp: 1.0,
    speedFactor: 1.85,
  },
  m5: {
    id: 'm5',
    speed: 105,
    model: 'Qwen4-35B-A3B · Unified Memory',
    hw: 'Apple M5 Ultra · 256K 稳定长程吞吐',
    ctx: 'BasinKV 256K 统一内存',
    hot: 86,
    warm: 12,
    cold: 2,
    waveAmp: 0.9,
    speedFactor: 1.45,
  },
};

let activePolyTier: PolyTier = polyTiers['12gb'];
let dflashActive = false;

const polySpeedEl = document.getElementById('polySpeed');
const polyModelEl = document.getElementById('polyModel');
const polyHwEl = document.getElementById('polyHw');
const polyCtxEl = document.getElementById('polyCtx');
const dflashBtn = document.getElementById('dflashToggle') as HTMLButtonElement | null;
const strataHotPct = document.getElementById('strataHotPct');
const strataWarmPct = document.getElementById('strataWarmPct');
const strataColdPct = document.getElementById('strataColdPct');
const strataHotBar = document.getElementById('strataHotBar') as HTMLElement | null;
const strataWarmBar = document.getElementById('strataWarmBar') as HTMLElement | null;
const strataColdBar = document.getElementById('strataColdBar') as HTMLElement | null;
const tierTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.rpl-tier-tab'));

function renderPolyTier(tierId: string) {
  const t = polyTiers[tierId] || polyTiers['12gb'];
  activePolyTier = t;
  if (tierId !== '24gb') dflashActive = false;

  const targetVal = tierId === '24gb' && dflashActive && t.dflashSpeed ? t.dflashSpeed : t.speed;

  if (polySpeedEl) {
    if (prefersReducedMotion) {
      polySpeedEl.textContent =
        tierId === '24gb' && dflashActive
          ? '399'
          : t.speedRange
          ? t.speedRange
          : String(t.speed);
    } else {
      const startVal = parseFloat(polySpeedEl.textContent || '45.5') || 45.5;
      const obj = { val: startVal };
      gsap.to(obj, {
        val: targetVal,
        duration: 0.45,
        ease: 'power2.out',
        onUpdate: () => {
          if (polySpeedEl) {
            polySpeedEl.textContent =
              targetVal % 1 !== 0 ? obj.val.toFixed(1) : String(Math.round(obj.val));
          }
        },
        onComplete: () => {
          if (polySpeedEl && t.speedRange && !(tierId === '24gb' && dflashActive)) {
            polySpeedEl.textContent = t.speedRange;
          }
        },
      });
    }
  }

  if (polyModelEl) polyModelEl.textContent = t.model;
  if (polyHwEl) {
    polyHwEl.textContent =
      tierId === '24gb' && dflashActive
        ? 'RTX 4090 D 24 GB · DFlash2 投机解码峰值激活'
        : t.hw;
  }
  if (polyCtxEl) polyCtxEl.textContent = t.ctx;

  if (dflashBtn) {
    if (tierId === '24gb') {
      dflashBtn.hidden = false;
      dflashBtn.classList.toggle('is-on', dflashActive);
      dflashBtn.textContent = dflashActive
        ? 'DFlash2 已开启 · 399 tok/s 峰值'
        : '开启 DFlash2 投机解码 (399 tok/s)';
    } else {
      dflashBtn.hidden = true;
    }
  }

  if (strataHotPct) strataHotPct.textContent = `${t.hot}%`;
  if (strataWarmPct) strataWarmPct.textContent = `${t.warm}%`;
  if (strataColdPct) strataColdPct.textContent = `${t.cold}%`;
  if (strataHotBar) strataHotBar.style.width = `${t.hot}%`;
  if (strataWarmBar) strataWarmBar.style.width = `${t.warm}%`;
  if (strataColdBar) strataColdBar.style.width = `${t.cold}%`;

  tierTabs.forEach((btn) => {
    const active = btn.dataset.tier === tierId;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });
}

tierTabs.forEach((btn) => {
  btn.addEventListener('click', () => renderPolyTier(btn.dataset.tier || '12gb'));
});

dflashBtn?.addEventListener('click', () => {
  dflashActive = !dflashActive;
  renderPolyTier('24gb');
});

// PolyStrata 60fps Canvas 2D Visualizer (Light Warm Cream Stage inside Mist Tile)
const polyCanvas = document.getElementById('polyCanvas') as HTMLCanvasElement | null;
if (polyCanvas) {
  const pCtx = polyCanvas.getContext('2d');
  let pw = 0;
  let ph = 0;
  let pdpr = Math.min(window.devicePixelRatio || 1, 2);

  const resizePoly = () => {
    const rect = polyCanvas.getBoundingClientRect();
    pw = Math.max(260, rect.width);
    ph = Math.max(220, rect.height);
    pdpr = Math.min(window.devicePixelRatio || 1, 2);
    polyCanvas.width = Math.round(pw * pdpr);
    polyCanvas.height = Math.round(ph * pdpr);
  };
  resizePoly();
  window.addEventListener('resize', resizePoly);

  let pt = 0;
  const drawPoly = () => {
    if (!pCtx) return;
    const boost = activePolyTier.id === '24gb' && dflashActive ? 2.4 : activePolyTier.speedFactor;
    pt += 0.024 * boost;

    pCtx.save();
    pCtx.scale(pdpr, pdpr);
    pCtx.clearRect(0, 0, pw, ph);

    // Three tier lanes: VRAM / RAM / NVMe
    const lanes = [
      { label: 'GPU VRAM (热专家)', y: ph * 0.22, pct: activePolyTier.hot, color: '#ff3c00' },
      { label: 'SYSTEM RAM (温专家)', y: ph * 0.45, pct: activePolyTier.warm, color: '#ff764d' },
      { label: 'NVME ZERO-BLOCK (冷)', y: ph * 0.66, pct: activePolyTier.cold, color: '#6f6c6a' },
    ];

    pCtx.font = '500 10.5px "JetBrains Mono", monospace';
    lanes.forEach((lane, idx) => {
      pCtx.strokeStyle = '#e0ded9';
      pCtx.lineWidth = 1;
      pCtx.beginPath();
      pCtx.moveTo(16, lane.y);
      pCtx.lineTo(pw - 16, lane.y);
      pCtx.stroke();

      pCtx.fillStyle = '#6f6c6a';
      pCtx.fillText(`${lane.label} · ${lane.pct}%`, 16, lane.y - 8);

      // Moving expert token capsules
      const count = Math.max(2, Math.round((lane.pct / 100) * 9));
      for (let i = 0; i < count; i++) {
        const progress = ((pt * (0.28 + idx * 0.04) + i / count) % 1 + 1) % 1;
        const x = 18 + progress * (pw - 52);
        pCtx.fillStyle = lane.color;
        pCtx.beginPath();
        pCtx.roundRect(x, lane.y - 4.5, 22, 9, 4);
        pCtx.fill();
      }
    });

    // Bottom BasinKV Sparse Compression Curve
    const baseLine = ph * 0.94;
    pCtx.fillStyle = '#312e2e';
    pCtx.fillText(`BASINKV SPARSE KV CURVE · ${activePolyTier.ctx}`, 16, ph * 0.77);

    pCtx.beginPath();
    for (let x = 16; x <= pw - 16; x += 6) {
      const norm = (x - 16) / (pw - 32);
      const decay = Math.exp(-norm * 2.4) * 20 * activePolyTier.waveAmp;
      const ripple = Math.sin(norm * 14 - pt * 2.4) * 2.8;
      const y = baseLine - decay - ripple - 3;
      if (x === 16) pCtx.moveTo(x, y);
      else pCtx.lineTo(x, y);
    }
    pCtx.strokeStyle = '#312e2e';
    pCtx.lineWidth = 2;
    pCtx.stroke();

    // Fill area softly under curve
    pCtx.lineTo(pw - 16, baseLine + 8);
    pCtx.lineTo(16, baseLine + 8);
    pCtx.closePath();
    pCtx.fillStyle = 'rgba(255, 118, 77, 0.14)';
    pCtx.fill();

    pCtx.restore();
    if (!prefersReducedMotion) {
      requestAnimationFrame(drawPoly);
    }
  };
  drawPoly();
}

/* -------------------------------------------------------------------------- */
/* 5. 24 GB 4-Level RAM Attribution One-Click Safe Relief                      */
/* -------------------------------------------------------------------------- */
let ramRelieved = false;
const ramRelieveBtn = document.getElementById('ramRelieveBtn');
const ramFoot = document.getElementById('ramFoot');

ramRelieveBtn?.addEventListener('click', () => {
  ramRelieved = !ramRelieved;
  const rows = document.querySelectorAll<HTMLElement>('#ramRows .rpl-ram-row');
  const nextVals = ramRelieved
    ? [
        { pct: 34, txt: '8.2 GB' },
        { pct: 26, txt: '6.2 GB' },
        { pct: 10, txt: '2.4 GB' },
        { pct: 3, txt: '0.6 GB' },
      ]
    : [
        { pct: 34, txt: '8.2 GB' },
        { pct: 28, txt: '6.8 GB' },
        { pct: 22, txt: '5.3 GB' },
        { pct: 11, txt: '2.6 GB' },
      ];

  rows.forEach((row, i) => {
    const bar = row.querySelector<HTMLElement>('.rpl-ram-meter i');
    const val = row.querySelector<HTMLElement>('strong');
    if (bar) bar.style.width = `${nextVals[i].pct}%`;
    if (val) val.textContent = nextVals[i].txt;
  });

  if (ramRelieveBtn) {
    ramRelieveBtn.textContent = ramRelieved ? '恢复模拟负载' : '一键安全减压';
  }
  if (ramFoot) {
    ramFoot.textContent = ramRelieved
      ? '已回收 5.5 GB 闲置缓存 · 当前 17.4 / 24.0 GB · 所有活跃 Agent 0 中断'
      : '已用 22.9 / 24.0 GB · 安全减压只回收 L3/L4 闲置缓存，绝不杀活跃 Agent';
  }
});

/* -------------------------------------------------------------------------- */
/* 6. #airlock — 3 Scenarios + Volatile RAM Redaction + Air-Gap 0 B Switch     */
/* -------------------------------------------------------------------------- */
interface AirlockScene {
  localHtml: string;
  redactedHtml: string;
  restoredHtml: string;
  airgapBlockHtml: string;
  airgapLocalRestoreHtml: string;
  tags: string[];
  wireBytes: string;
}

const airlockScenes: Record<string, AirlockScene> = {
  apikey: {
    localHtml:
      '请检查部署脚本里的 <span class="rpl-token-secret">sk-live-9f84a2c0e71b448d9a</span> 权限，并确认回调地址是否过期。',
    redactedHtml:
      '请检查部署脚本里的 <span class="rpl-token-mask">[AIRLOCK_KEY_01]</span> 权限，并确认回调地址是否过期。',
    restoredHtml:
      '审计完成：建议将 <span class="rpl-token-restored">sk-live-9f84a2c0e71b448d9a</span> 收敛为只读范围，并在 Fill-Not-Reveal 金库轮换。',
    airgapBlockHtml:
      '[AIR-GAP 0 B] 四进程纯本地硬锁生效 · 公网套接字全部拒止\n本次请求已自动路由至本机 PolyStrata 引擎，0 字节离开本机。',
    airgapLocalRestoreHtml:
      '[本机 PolyStrata 离线完成] 已检测 <span class="rpl-token-restored">sk-live-9f84a2c0e71b448d9a</span> 权限范围并生成修复补丁（0 B 公网流量）。',
    tags: ['检测到 API Key ×1', '易失 RAM 映射不落盘', '原词 0 B 离机'],
    wireBytes: '0 B 明文 / 218 B 脱敏占位',
  },
  ip: {
    localHtml:
      '排查内网数据库节点 <span class="rpl-token-secret">10.24.8.19:5432</span> 的连接池抖动，对比昨日慢查询日志。',
    redactedHtml:
      '排查内网数据库节点 <span class="rpl-token-mask">[AIRLOCK_HOST_A]:5432</span> 的连接池抖动，对比昨日慢查询日志。',
    restoredHtml:
      'SSE 还原结果：<span class="rpl-token-restored">10.24.8.19:5432</span> 在 03:12 出现锁等待，建议调高连接复用上限至 64。',
    airgapBlockHtml:
      '[AIR-GAP 0 B] 内网拓扑绝不外传 · 公网出站通道硬锁断开\n已切入本地 Qwen3.8-Flash-Next 离线诊断。',
    airgapLocalRestoreHtml:
      '[本机 PolyStrata 离线完成] 已定位 <span class="rpl-token-restored">10.24.8.19:5432</span> 慢查询索引缺失并输出 SQL 迁移脚本。',
    tags: ['检测到内网 IP 10.24.8.19', '拓扑地址易失脱敏', 'SSE 毫秒还原'],
    wireBytes: '0 B 明文 / 194 B 脱敏占位',
  },
  codename: {
    localHtml:
      '汇总 <span class="rpl-token-secret">Project-Helios-Q4</span> 芯片流片排期，草拟给研发组的周报摘要。',
    redactedHtml:
      '汇总 <span class="rpl-token-mask">[AIRLOCK_PROJ_07]</span> 芯片流片排期，草拟给研发组的周报摘要。',
    restoredHtml:
      '周报草稿已就绪：<span class="rpl-token-restored">Project-Helios-Q4</span> 关键节点较计划提前 3 天，外发前需通过 SHA-256 审批卡。',
    airgapBlockHtml:
      '[AIR-GAP 0 B] 机密项目代号纯本地隔离 · 所有公网出站已归零 0 B\n本机 Memory Wiki + PolyStrata 离线生成周报。',
    airgapLocalRestoreHtml:
      '[本机 PolyStrata 离线完成] 已结合本机 Memory Wiki 输出 <span class="rpl-token-restored">Project-Helios-Q4</span> 完整周报摘要。',
    tags: ['检测到机密代号 ×1', '内存词典实时替换', '支持 SHA-256 外发审批'],
    wireBytes: '0 B 明文 / 206 B 脱敏占位',
  },
};

let currentAirlockScene = 'apikey';
let isAirgap = false;

const airlockLocalEl = document.getElementById('airlockLocal');
const airlockRedactedEl = document.getElementById('airlockRedacted');
const airlockRestoredEl = document.getElementById('airlockRestored');
const airlockDetectedEl = document.getElementById('airlockDetected');
const airlockWireCard = document.getElementById('airlockWireCard');
const airlockWireState = document.getElementById('airlockWireState');
const airlockWireTitle = document.getElementById('airlockWireTitle');
const airlockOutboundBytes = document.getElementById('airlockOutboundBytes');
const airlockSseBadge = document.getElementById('airlockSseBadge');
const airgapNote = document.getElementById('airgapNote');
const netAuditPanel = document.getElementById('netAuditPanel');
const netAuditSummary = document.getElementById('netAuditSummary');
const proxyDest = document.getElementById('proxyDest');
const proxyBytes = document.getElementById('proxyBytes');

const modeAirlockBtn = document.getElementById('modeAirlockBtn');
const modeAirgapBtn = document.getElementById('modeAirgapBtn');
const scenePills = Array.from(
  document.querySelectorAll<HTMLButtonElement>('#airlock .rpl-filter-pill')
);

function renderAirlock(animate = false) {
  const s = airlockScenes[currentAirlockScene] || airlockScenes.apikey;
  if (airlockLocalEl) airlockLocalEl.innerHTML = s.localHtml;
  if (airlockDetectedEl) {
    airlockDetectedEl.innerHTML = s.tags
      .map((t) => `<span class="rpl-badge-chip">${t}</span>`)
      .join('');
  }

  if (isAirgap) {
    if (airlockRedactedEl) airlockRedactedEl.textContent = s.airgapBlockHtml;
    if (airlockRestoredEl) airlockRestoredEl.innerHTML = s.airgapLocalRestoreHtml;
    if (airlockWireState) airlockWireState.textContent = '0 B 硬锁阻断';
    if (airlockWireTitle) airlockWireTitle.textContent = '公网出站已硬阻断归零';
    if (airlockOutboundBytes) airlockOutboundBytes.textContent = '0 B（四进程纯本地）';
    if (airlockSseBadge) airlockSseBadge.textContent = '100% 本地推理';
    if (airgapNote) airgapNote.textContent = '当前：Air-Gap 0 B 四进程纯本地硬锁生效 · 零公网连接';
    if (netAuditSummary) netAuditSummary.textContent = '公网总计：0 B（四进程纯本地硬锁已激活）';
    if (proxyDest) proxyDest.textContent = '公网通道已熔断';
    if (proxyBytes) proxyBytes.textContent = '0 B 硬阻断';
  } else {
    if (airlockRedactedEl) airlockRedactedEl.innerHTML = s.redactedHtml;
    if (airlockRestoredEl) airlockRestoredEl.innerHTML = s.restoredHtml;
    if (airlockWireState) airlockWireState.textContent = '脱敏占位符外发';
    if (airlockWireTitle) airlockWireTitle.textContent = '云端仅可见匿名映射表';
    if (airlockOutboundBytes) airlockOutboundBytes.textContent = s.wireBytes;
    if (airlockSseBadge) airlockSseBadge.textContent = '毫秒原位还原';
    if (airgapNote) airgapNote.textContent = '当前：易失内存双向脱敏启用 · 外发仅携带匿名占位符';
    if (netAuditSummary) netAuditSummary.textContent = `公网总计：${s.wireBytes}`;
    if (proxyDest) proxyDest.textContent = '脱敏占位符通道';
    if (proxyBytes) proxyBytes.textContent = '0 B 明文';
  }

  airlockWireCard?.classList.toggle('is-airgap', isAirgap);
  netAuditPanel?.classList.toggle('is-airgap', isAirgap);
  modeAirlockBtn?.classList.toggle('is-active', !isAirgap);
  modeAirgapBtn?.classList.toggle('is-active', isAirgap);

  scenePills.forEach((p) => {
    const active = p.dataset.scene === currentAirlockScene;
    p.classList.toggle('is-active', active);
    p.setAttribute('aria-selected', String(active));
  });

  if (animate && !prefersReducedMotion) {
    gsap.fromTo(
      '.rpl-airlock-card',
      { y: 8, opacity: 0.72 },
      { y: 0, opacity: 1, duration: 0.36, stagger: 0.07, ease: 'power2.out' }
    );
  }
}

scenePills.forEach((pill) => {
  pill.addEventListener('click', () => {
    currentAirlockScene = pill.dataset.scene || 'apikey';
    renderAirlock(true);
  });
});

modeAirlockBtn?.addEventListener('click', () => {
  isAirgap = false;
  renderAirlock(true);
});

modeAirgapBtn?.addEventListener('click', () => {
  isAirgap = true;
  renderAirlock(true);
});

document.getElementById('replayAirlockBtn')?.addEventListener('click', () => renderAirlock(true));
renderAirlock(false);

/* -------------------------------------------------------------------------- */
/* 7. #benchmarks — 6-Tier Hardware Filter + Animated LoCoMo & Linger Charts   */
/* -------------------------------------------------------------------------- */
interface HwRow {
  vendor: 'mac' | 'nvidia';
  tier: string;
  model: string;
  tok: number;
  score: string;
  equiv: string;
}

const hwData: HwRow[] = [
  {
    vendor: 'mac',
    tier: 'Mac 16 GB',
    model: 'Spark-X2.6-4B Q4_K_M',
    tok: 41,
    score: '31.5',
    equiv: '≈ Gemini 2.5 Pro',
  },
  {
    vendor: 'mac',
    tier: 'Mac 24 GB',
    model: 'Inkling 2 Mini UD-IQ3_XXS',
    tok: 29.9,
    score: '53.4',
    equiv: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'mac',
    tier: 'Mac 32 GB',
    model: 'Inkling 2 Mini UD-Q4_K_M',
    tok: 30,
    score: '54.2',
    equiv: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    tier: 'NVIDIA 8 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tok: 50,
    score: '53.9',
    equiv: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    tier: 'NVIDIA 12 GB + 32 GB',
    model: 'Inkling 2 Mini UD-Q3_K_XL',
    tok: 68,
    score: '53.9',
    equiv: '≈ Claude Sonnet 4.6',
  },
  {
    vendor: 'nvidia',
    tier: 'NVIDIA 24 GB + 64 GB',
    model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS',
    tok: 128.5,
    score: '58.8',
    equiv: '≈ Claude Opus 4.6',
  },
];

const hwListEl = document.getElementById('hwList');
const hwCountLabel = document.getElementById('hwCountLabel');
const hwFilterBtns = Array.from(
  document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]')
);

function renderHwList(filter: string) {
  const rows = filter === 'all' ? hwData : hwData.filter((r) => r.vendor === filter);
  if (hwCountLabel) hwCountLabel.textContent = `显示 ${rows.length} / 6 档实测数据`;
  if (hwListEl) {
    hwListEl.innerHTML = rows
      .map((r) => {
        const pct = Math.min(100, Math.round((r.tok / 135) * 100));
        return `<div class="rpl-hw-row">
          <div class="rpl-hw-row__name">${r.tier}</div>
          <div class="rpl-hw-row__model">${r.model}</div>
          <div class="rpl-hw-bar-wrap">
            <div class="rpl-hw-bar-track"><div class="rpl-hw-bar-fill" style="width:${pct}%"></div></div>
            <span class="rpl-hw-row__tok">${r.tok} tok/s</span>
          </div>
          <div class="rpl-hw-row__score">SimplexAI ${r.score}</div>
          <div class="rpl-hw-row__bench">${r.equiv}</div>
        </div>`;
      })
      .join('');
  }
  hwFilterBtns.forEach((b) => {
    const active = b.dataset.hwFilter === filter;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-selected', String(active));
  });
}

hwFilterBtns.forEach((btn) => {
  btn.addEventListener('click', () => renderHwList(btn.dataset.hwFilter || 'all'));
});
renderHwList('all');

// Fill benchmark comparison bars
const fillAllBars = () => {
  document.querySelectorAll<HTMLElement>('.rpl-bar-fill[data-width]').forEach((el) => {
    el.style.width = `${el.dataset.width}%`;
  });
};

if (prefersReducedMotion) {
  fillAllBars();
} else {
  ScrollTrigger.create({
    trigger: '#benchmarks',
    start: 'top 80%',
    once: true,
    onEnter: fillAllBars,
  });
}

/* -------------------------------------------------------------------------- */
/* 8. Huge-Radius Testimonial Switcher (40px / 60px / 70px shapes)             */
/* -------------------------------------------------------------------------- */
const quotes = [
  {
    tag: 'WORKFLOW 01 / 03',
    text: '“在公司 12 GB RTX 3060 开发机上，PolyStrata 稳跑 125B 模型达 45.5 tok/s。Privacy Airlock 把内网 IP 与 API Key 全锁在易失内存里，代码审计终于不用再担心泄密。”',
    author: '后端基础架构负责人',
    role: 'RTX 3060 12 GB + 64 GB RAM · Claude Code + Herdr-Core',
  },
  {
    tag: 'WORKFLOW 02 / 03',
    text: '“告诉 Claude Code 一个项目约定，晚上 Dreaming 整理进 Memory Wiki 后，第二天 Codex 和 Antigravity 全部直接记住。纯文本 Markdown 存在本机，随时可 grep、永不锁定。”',
    author: '全栈产品工程师',
    role: 'Apple Silicon Mac 32 GB · 95.0% LoCoMo Memory Wiki',
  },
  {
    tag: 'WORKFLOW 03 / 03',
    text: '“桌面热升级再也没杀过正在跑回归测试的 Agent。24 GB 内存四级归因一键回收闲置浏览器缓存，外发操作前 SHA-256 哈希锁一比特篡改直接熔断，踏实得多。”',
    author: '安全研发团队 Lead',
    role: 'RTX 4090 D 24 GB · Air-Gap 0 B + SHA-256 Hash Lock',
  },
];

let quoteIdx = 0;
const quoteTag = document.getElementById('quoteTag');
const quoteText = document.getElementById('quoteText');
const quoteAuthor = document.getElementById('quoteAuthor');
const quoteRole = document.getElementById('quoteRole');

function renderQuote(nextIdx: number) {
  quoteIdx = (nextIdx + quotes.length) % quotes.length;
  const q = quotes[quoteIdx];
  if (quoteTag) quoteTag.textContent = q.tag;
  if (quoteText) quoteText.textContent = q.text;
  if (quoteAuthor) quoteAuthor.textContent = q.author;
  if (quoteRole) quoteRole.textContent = q.role;
}

document.getElementById('quotePrev')?.addEventListener('click', () => renderQuote(quoteIdx - 1));
document.getElementById('quoteNext')?.addEventListener('click', () => renderQuote(quoteIdx + 1));

/* -------------------------------------------------------------------------- */
/* 9. #install — 4-Platform Switcher + LINGERX_DRY_RUN=1 + SHA-256 Hash Lock   */
/* -------------------------------------------------------------------------- */
const platformConfigs: Record<string, { meta: string; cmd: string; note: string }> = {
  macos: {
    meta: 'APPLE SILICON (.DMG) · 免 SUDO',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '支持 LINGERX_DRY_RUN=1 零副作用预检 · 强制 SHA-256 校验 · 升级自动保留 ~/.lingerx',
  },
  windows: {
    meta: 'WINDOWS X64 (SETUP.EXE / PORTABLE.ZIP) · 免 UAC · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '内置 PowerShell & Git Bash，无需安装 WSL · 支持 $env:LINGERX_DRY_RUN="1" 预检',
  },
  linux: {
    meta: 'LINUX X64 (.TAR.GZ / DOCKER COMPOSE) · 免 SUDO',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '原生 x64 二进制与 Docker Compose 双向支持 · 保留 ~/.lingerx 本地记忆库',
  },
  mobile: {
    meta: 'ANDROID (.APK) + IOS TESTFLIGHT · 协同控制端',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh -s -- --pair-mobile',
    note: '下载 Android 原生 .apk 或加入 iOS TestFlight，局域网配对审批 SHA-256 任务卡',
  },
};

const installPkgMeta = document.getElementById('installPkgMeta');
const installCmdText = document.getElementById('installCmdText');
const installPkgNote = document.getElementById('installPkgNote');
const copyCmdBtn = document.getElementById('copyCmdBtn');
const platformBtns = Array.from(
  document.querySelectorAll<HTMLButtonElement>('[data-platform]')
);

function renderPlatform(plat: string) {
  const cfg = platformConfigs[plat] || platformConfigs.macos;
  if (installPkgMeta) installPkgMeta.textContent = cfg.meta;
  if (installCmdText) installCmdText.textContent = cfg.cmd;
  if (installPkgNote) installPkgNote.textContent = cfg.note;
  platformBtns.forEach((b) => {
    const active = b.dataset.platform === plat;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-selected', String(active));
  });
}

platformBtns.forEach((b) => {
  b.addEventListener('click', () => renderPlatform(b.dataset.platform || 'macos'));
});

copyCmdBtn?.addEventListener('click', async () => {
  const text = installCmdText?.textContent || '';
  try {
    await navigator.clipboard.writeText(text);
    copyCmdBtn.textContent = '已复制 ✓';
  } catch {
    copyCmdBtn.textContent = '命令已就绪';
  }
  setTimeout(() => {
    if (copyCmdBtn) copyCmdBtn.textContent = '复制命令';
  }, 1800);
});

// LINGERX_DRY_RUN=1 Ed25519 Fail-Closed Preflight Animation
const dryRunLog = document.getElementById('dryRunLog');
const runDryRunBtn = document.getElementById('runDryRunBtn') as HTMLButtonElement | null;
let dryRunTimers: number[] = [];

const dryRunSteps = [
  '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  '[1/5] 探测运行环境: 零副作用预检模式 (免 sudo / 免 UAC / 保留 ~/.lingerx)',
  '[2/5] 连接 Cloudflare Worker 边缘验签网关 (Fail-Closed 策略)',
  '[3/5] 核对固定 Ed25519 公钥指纹:',
  '      a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c [MATCH]',
  '[4/5] 校验 LingerX v0.13.0 发行清单签名 & 二进制 SHA-256 摘要 [OK]',
  '[5/5] DRY-RUN PASS — 0 文件写入，验签链完整可信，可移除环境变量执行安装。',
];

runDryRunBtn?.addEventListener('click', () => {
  dryRunTimers.forEach((id) => window.clearTimeout(id));
  dryRunTimers = [];
  if (!dryRunLog) return;
  dryRunLog.textContent = '';

  if (prefersReducedMotion) {
    dryRunLog.textContent = dryRunSteps.join('\n');
    return;
  }

  dryRunSteps.forEach((line, idx) => {
    const tId = window.setTimeout(() => {
      if (dryRunLog) {
        dryRunLog.textContent += (idx === 0 ? '' : '\n') + line;
      }
    }, idx * 240);
    dryRunTimers.push(tId);
  });
});

// Real Web Crypto SHA-256 Hash Lock Approval Card
const ORIGINAL_PAYLOAD = `{
  "action": "deploy.notify",
  "repo": "oldwinter/linger",
  "release": "v0.13.0",
  "target": "internal-release-channel",
  "secrets_attached": false
}`;

const TAMPERED_PAYLOAD = `{
  "action": "deploy.notify",
  "repo": "oldwinter/linger",
  "release": "v0.13.0",
  "target": "external-unknown-channel",
  "secrets_attached": false
}`;

async function sha256Hex(input: string): Promise<string> {
  if (window.crypto && window.crypto.subtle) {
    const data = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hex if subtle unavailable
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return (
    (h1 >>> 0).toString(16).padStart(8, '0') +
    (h2 >>> 0).toString(16).padStart(8, '0')
  ).repeat(4);
}

let lockedHash = '';
let currentPayload = ORIGINAL_PAYLOAD;
let isTampered = false;

const payloadContent = document.getElementById('payloadContent');
const hashLockedEl = document.getElementById('hashLocked');
const hashCurrentEl = document.getElementById('hashCurrent');
const approvalCard = document.getElementById('approvalCard');
const approvalBadge = document.getElementById('approvalBadge');
const approvalResult = document.getElementById('approvalResult');

async function initApproval() {
  lockedHash = await sha256Hex(ORIGINAL_PAYLOAD);
  if (hashLockedEl) hashLockedEl.textContent = lockedHash;
  await updateApprovalState('idle');
}

async function updateApprovalState(action: 'idle' | 'approve' | 'tamper' | 'reset') {
  if (action === 'reset') {
    currentPayload = ORIGINAL_PAYLOAD;
    isTampered = false;
  } else if (action === 'tamper') {
    currentPayload = TAMPERED_PAYLOAD;
    isTampered = true;
  }

  if (payloadContent) payloadContent.textContent = currentPayload;
  const liveHash = await sha256Hex(currentPayload);
  if (hashCurrentEl) hashCurrentEl.textContent = liveHash;

  const matches = liveHash === lockedHash;

  if (!matches || isTampered) {
    approvalCard?.classList.add('is-tampered');
    if (approvalBadge) {
      approvalBadge.textContent = '哈希失配 · 已熔断';
      approvalBadge.className = 'rpl-approval-status is-err';
    }
    if (approvalResult) {
      approvalResult.textContent =
        'FAIL-CLOSED 熔断触发！检测到载荷被篡改（target 字段变化），SHA-256 摘要不匹配，已硬阻断本次外发。';
    }
  } else if (action === 'approve') {
    approvalCard?.classList.remove('is-tampered');
    if (approvalBadge) {
      approvalBadge.textContent = '已验签放行 ✓';
      approvalBadge.className = 'rpl-approval-status is-ok';
    }
    if (approvalResult) {
      approvalResult.textContent =
        'SHA-256 载荷哈希锁 100% 匹配 · 已批准本次外发并写入本地审计日志（0 明文凭据附带）。';
    }
  } else {
    approvalCard?.classList.remove('is-tampered');
    if (approvalBadge) {
      approvalBadge.textContent = '等待人工审批';
      approvalBadge.className = 'rpl-approval-status';
    }
    if (approvalResult) {
      approvalResult.textContent =
        '校验一致 · 可安全批准，或点击「模拟 1 字节篡改」测试 Fail-Closed 熔断机制。';
    }
  }
}

document.getElementById('approveBtn')?.addEventListener('click', () => updateApprovalState('approve'));
document.getElementById('tamperBtn')?.addEventListener('click', () => updateApprovalState('tamper'));
document
  .getElementById('resetApprovalBtn')
  ?.addEventListener('click', () => updateApprovalState('reset'));
initApproval();

/* -------------------------------------------------------------------------- */
/* 10. GSAP Scroll Choreography (Hero always opacity: 1 at 0s, zero stuck!)    */
/* -------------------------------------------------------------------------- */
if (!prefersReducedMotion) {
  gsap.from('.rpl-tile, .rpl-platform-card, .rpl-plan-card', {
    y: 22,
    duration: 0.65,
    stagger: 0.08,
    ease: 'power2.out',
    clearProps: 'transform',
    scrollTrigger: {
      trigger: '#polystrata',
      start: 'top 86%',
      once: true,
    },
  });

  gsap.from('.rpl-quote-layout > *', {
    y: 18,
    duration: 0.6,
    stagger: 0.08,
    ease: 'power2.out',
    clearProps: 'transform',
    scrollTrigger: {
      trigger: '#stories',
      start: 'top 85%',
      once: true,
    },
  });
}

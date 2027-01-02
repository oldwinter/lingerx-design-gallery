import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createVisibleInterval, mountCanvasLoop, type ManagedTimerHandle } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
 * 1. Scroll Progress Hairline & Mobile Drawer
 * -------------------------------------------------------------------------- */
function initChrome(): void {
  const scrollFill = document.getElementById('scrollFill');
  if (scrollFill) {
    const updateScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
      scrollFill.style.width = `${pct.toFixed(1)}%`;
    };
    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();
  }

  const menuBtn = document.getElementById('mobileMenuToggle');
  const drawer = document.getElementById('mobileDrawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const open = drawer.hasAttribute('hidden');
      if (open) {
        drawer.removeAttribute('hidden');
        menuBtn.setAttribute('aria-expanded', 'true');
      } else {
        drawer.setAttribute('hidden', '');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
    drawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        drawer.setAttribute('hidden', '');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

/* --------------------------------------------------------------------------
 * 2. Hero IDE Mockup: Tabs + 60fps Live Agent Dispatch Canvas + Pastel Timeline
 * -------------------------------------------------------------------------- */
const IDE_PANES: Record<string, Array<{ ln: string; text: string; cls?: string }>> = {
  herdr: [
    { ln: '01', text: '# Herdr-Core 结构化代码 Diff · L2 断点续跑守护已就绪', cls: 'cm' },
    { ln: '02', text: '- endpoint = "https://api.cloud-llm.example/v1/chat"  # $18.40 / 1M tokens', cls: 'is-del' },
    { ln: '03', text: '+ runtime  = "lingerx://polystrata/qwen3.8-flash-next" # ¥0.00 本地 125B', cls: 'is-add' },
    { ln: '04', text: '+ basin_kv = { window = "256K", sparse_offload = true, dflash2 = "399 tok/s" }', cls: 'is-add' },
    { ln: '05', text: '+ airlock  = { ram_only = true, air_gap_bytes = 0, sha256_gate = "enforced" }', cls: 'is-add' },
    { ln: '06', text: '# 夜间 Dreaming 已同步 14 条纯文本记忆至 ~/.lingerx/wiki/', cls: 'cm' },
  ],
  wiki: [
    { ln: '01', text: '# ~/.lingerx/wiki/memory.md · LoCoMo 95.0% 纯文本知识图谱', cls: 'cm' },
    { ln: '02', text: 'agents_synced: [Claude Code, Codex, Pi, Antigravity]' },
    { ln: '03', text: 'nightly_dreaming: "自动汇总邮件 / 聊天 / 会议 -> 可 grep Markdown"', cls: 'is-add' },
    { ln: '04', text: 'quiet_contract: "无变更 0 Token 零打扰 · --on 持续事件监听"', cls: 'is-add' },
    { ln: '05', text: 'vendor_lock_in: false  # 100% 本地 Git 可版本控制' },
    { ln: '06', text: '# 告诉一个助手，全员都知道。', cls: 'cm' },
  ],
  memory24: [
    { ln: '01', text: '# 24 GB 消费级内存四级进程归因实时快照', cls: 'cm' },
    { ln: '02', text: '[L1 PROTECTED] Active Agents (Claude Code + Codex)  8.2 GB  KEEP', cls: 'is-add' },
    { ln: '03', text: '[L2 PROTECTED] BasinKV Sparse Context Cache         5.8 GB  KEEP', cls: 'is-add' },
    { ln: '04', text: '[L3 RECLAIM  ] Idle Browser Open Kitchen Tabs       3.8 GB  TRIM' },
    { ln: '05', text: '[L4 RECLAIM  ] Orphaned Build Workers               2.0 GB  TRIM' },
    { ln: '06', text: '# L1 桌面壳热升级保活 + L2 意外重启断点续跑已激活', cls: 'cm' },
  ],
};

function initHeroIde(): void {
  const pane = document.getElementById('ideCodePane');
  const tabs = document.querySelectorAll<HTMLButtonElement>('[data-ide-tab]');
  const treeLinks = document.querySelectorAll<HTMLElement>('[data-ide-link]');

  const renderPane = (key: string) => {
    if (!pane) return;
    const lines = IDE_PANES[key] || IDE_PANES.herdr;
    pane.innerHTML = lines
      .map((row) => {
        const cls = row.cls === 'cm' ? '' : row.cls || '';
        const textHtml =
          row.cls === 'cm'
            ? `<span class="cm">${escapeHtml(row.text)}</span>`
            : `<span>${escapeHtml(row.text)}</span>`;
        return `<div class="code-line ${cls}"><span class="ln">${row.ln}</span>${textHtml}</div>`;
      })
      .join('');

    tabs.forEach((t) => {
      const active = t.dataset.ideTab === key;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    treeLinks.forEach((l) => {
      l.classList.toggle('is-selected', l.dataset.ideLink === key);
    });
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => renderPane(tab.dataset.ideTab || 'herdr'));
  });
  treeLinks.forEach((link) => {
    link.addEventListener('click', () => renderPane(link.dataset.ideLink || 'herdr'));
  });

  // Pastel Timeline Interactive Cycling
  const items = Array.from(document.querySelectorAll<HTMLElement>('#heroTimelineList .timeline-item'));
  const replayBtn = document.getElementById('replayTimelineBtn');
  let stepIdx = 0;

  const highlightStep = (idx: number) => {
    items.forEach((item, i) => {
      item.classList.toggle('is-current', i === idx);
      item.classList.toggle('is-dim', i > idx);
    });
  };

  const timelineRoot = document.getElementById('heroTimelineList');
  let timer: ManagedTimerHandle | null = null;
  const runCycle = () => {
    timer?.destroy();
    timer = null;
    stepIdx = 0;
    highlightStep(0);
    if (REDUCED_MOTION) {
      items.forEach((it) => it.classList.remove('is-dim'));
      return;
    }
    timer = createVisibleInterval(
      timelineRoot,
      () => {
        stepIdx = (stepIdx + 1) % items.length;
        highlightStep(stepIdx);
      },
      2400
    );
  };

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      runCycle();
    });
  }

  // Keep all visible on first frame, then gently pulse step highlight
  items.forEach((item, i) => {
    item.classList.toggle('is-current', i === 0);
  });
  timer = createVisibleInterval(
    timelineRoot,
    () => {
      stepIdx = (stepIdx + 1) % items.length;
      items.forEach((item, i) => {
        item.classList.toggle('is-current', i === stepIdx);
        item.classList.remove('is-dim');
      });
    },
    2600
  );

  // Hero 60fps Canvas 2D: Warm Editorial Agent Dispatch Graph
  const canvas = document.getElementById('heroIdeCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const nodes = [
    { x: 0.14, y: 0.34, label: 'Claude Code', color: '#26251e' },
    { x: 0.14, y: 0.72, label: 'Codex / Pi', color: '#5a5852' },
    { x: 0.44, y: 0.52, label: 'PolyStrata 125B', color: '#f54e00' },
    { x: 0.72, y: 0.32, label: 'Memory Wiki 95%', color: '#1f8a65' },
    { x: 0.72, y: 0.74, label: 'Airlock RAM', color: '#26251e' },
    { x: 0.91, y: 0.52, label: 'SHA-256 Lock', color: '#c08532' },
  ];
  const edges: Array<[number, number, string]> = [
    [0, 2, '#dfa88f'],
    [1, 2, '#9fc9a2'],
    [2, 3, '#9fbbe0'],
    [2, 4, '#c0a8dd'],
    [3, 5, '#c08532'],
    [4, 5, '#f54e00'],
  ];

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10) return;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let t = 0;
  const draw = (isStatic = true) => {
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;
    if (w < 10 || h < 10) return;

    ctx.clearRect(0, 0, w, h);

    // Subtle editorial dot grid
    ctx.fillStyle = '#e6e5e0';
    for (let gx = 16; gx < w; gx += 24) {
      for (let gy = 16; gy < h; gy += 24) {
        ctx.fillRect(gx, gy, 1.5, 1.5);
      }
    }

    // Draw edges + travelling token packets
    edges.forEach(([aIdx, bIdx, packetColor], i) => {
      const a = nodes[aIdx];
      const b = nodes[bIdx];
      const ax = a.x * w;
      const ay = a.y * h;
      const bx = b.x * w;
      const by = b.y * h;
      const mx = (ax + bx) * 0.5;

      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.bezierCurveTo(mx, ay, mx, by, bx, by);
      ctx.strokeStyle = '#cfcdc4';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      const prog = ((t * 0.42 + i * 0.19) % 1 + 1) % 1;
      const u = 1 - prog;
      const px = u * u * u * ax + 3 * u * u * prog * mx + 3 * u * prog * prog * mx + prog * prog * prog * bx;
      const py = u * u * u * ay + 3 * u * u * prog * ay + 3 * u * prog * prog * by + prog * prog * prog * by;

      ctx.beginPath();
      ctx.arc(px, py, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = packetColor;
      ctx.fill();
    });

    // Draw crisp nodes
    nodes.forEach((n) => {
      const nx = n.x * w;
      const ny = n.y * h;
      ctx.font = '500 11px "JetBrains Mono", monospace';
      const tw = ctx.measureText(n.label).width;
      const bw = tw + 18;
      const bh = 24;

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = n.color === '#f54e00' ? '#f54e00' : '#cfcdc4';
      ctx.lineWidth = n.color === '#f54e00' ? 1.5 : 1;
      roundRect(ctx, nx - bw / 2, ny - bh / 2, bw, bh, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = n.color === '#f54e00' ? '#f54e00' : '#26251e';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.label, nx, ny + 0.5);
    });

    if (!isStatic) {
      t += 0.016;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* --------------------------------------------------------------------------
 * 3. #polystrata — PolyStrata MoE + BasinKV Interactive Router
 * -------------------------------------------------------------------------- */
interface PolyPreset {
  badge: string;
  model: string;
  speed: number;
  speedLabel: string;
  dflashSpeed?: number;
  ctx: string;
  ctxUnit: string;
  hot: number;
  hotText: string;
  warm: number;
  warmText: string;
  cold: number;
  coldText: string;
  note: string;
  supportsDflash: boolean;
}

const POLY_PRESETS: Record<string, PolyPreset> = {
  tier8: {
    badge: '消费级 8 GB 显存',
    model: 'Qwen4-35B-A3B · BasinKV 128K',
    speed: 88.4,
    speedLabel: 'tok/s · 实测 82–94 tok/s',
    ctx: '128K',
    ctxUnit: 'BasinKV 稀疏卸载',
    hot: 54,
    hotText: '54% · 7.1 GB VRAM',
    warm: 36,
    warmText: '36% · 14.4 GB RAM',
    cold: 10,
    coldText: '10% · NVMe 按需',
    note: '> 消费级 8 GB 显存通过 BasinKV 稀疏长上下文卸载，Qwen4-35B-A3B 飙至 82–94 tok/s @ 128K，零云端费。',
    supportsDflash: false,
  },
  tier12: {
    badge: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    speed: 45.5,
    speedLabel: 'tok/s · 125B Claude 级本地大脑',
    ctx: '128K',
    ctxUnit: '三层零阻塞路由',
    hot: 38,
    hotText: '38% · 10.6 GB VRAM',
    warm: 48,
    warmText: '48% · 46.2 GB RAM',
    cold: 14,
    coldText: '14% · NVMe 按需预取',
    note: '> 125B Claude 级模型在 RTX 3060 12 GB + 64 GB RAM 协同下达 45.5 tok/s：热专家驻留 VRAM，温专家协同 RAM，冷专家按需零阻塞调入。',
    supportsDflash: false,
  },
  tier24: {
    badge: 'RTX 4090 D 24 GB + 64 GB RAM',
    model: 'Qwen4 / Qwen3.8-Flash-Next · 256K',
    speed: 191.0,
    dflashSpeed: 399.0,
    speedLabel: 'tok/s · 实测 131–191 tok/s',
    ctx: '256K',
    ctxUnit: '可开启 DFlash2 399 tok/s',
    hot: 76,
    hotText: '76% · 21.8 GB VRAM',
    warm: 20,
    warmText: '20% · 18.0 GB RAM',
    cold: 4,
    coldText: '4% · 冷专家归档',
    note: '> RTX 4090 D 24 GB 飙至 131–191 tok/s @ 256K；勾选右上角 DFlash2 投机解码即可冲击 399 tok/s 峰值。',
    supportsDflash: true,
  },
  tierM5: {
    badge: 'Apple M5 Ultra 统一内存',
    model: 'Unified BasinKV 256K 旗舰栈',
    speed: 105.0,
    speedLabel: 'tok/s · 256K 全程稳定',
    ctx: '256K',
    ctxUnit: '统一内存零拷贝',
    hot: 82,
    hotText: '82% · Unified GPU',
    warm: 15,
    warmText: '15% · Shared Pool',
    cold: 3,
    coldText: '3% · SSD Snapshot',
    note: '> Apple M5 Ultra 统一内存架构免去 PCIe 搬运，在 256K 超长上下文下持续稳定 105 tok/s，静音高能效。',
    supportsDflash: false,
  },
};

function initPolystrata(): void {
  let currentKey = 'tier12';
  let dflashOn = false;
  let displayedSpeed = POLY_PRESETS.tier12.speed;

  const badge = document.getElementById('polyTierBadge');
  const modelName = document.getElementById('polyModelName');
  const speedVal = document.getElementById('polySpeedVal');
  const speedUnit = document.getElementById('polySpeedUnit');
  const ctxVal = document.getElementById('polyCtxVal');
  const ctxUnit = document.getElementById('polyCtxUnit');
  const hotPct = document.getElementById('polyHotPct');
  const warmPct = document.getElementById('polyWarmPct');
  const coldPct = document.getElementById('polyColdPct');
  const hotFill = document.getElementById('polyHotFill');
  const warmFill = document.getElementById('polyWarmFill');
  const coldFill = document.getElementById('polyColdFill');
  const note = document.getElementById('polyTechNote');
  const dflashToggle = document.getElementById('dflashToggle') as HTMLInputElement | null;
  const dflashWrap = document.getElementById('dflashToggleWrap');
  const tabs = document.querySelectorAll<HTMLButtonElement>('.poly-tab');

  const applyPreset = (key: string) => {
    currentKey = key;
    const p = POLY_PRESETS[key];
    if (!p) return;

    tabs.forEach((btn) => btn.classList.toggle('is-active', btn.dataset.preset === key));

    if (dflashToggle && dflashWrap) {
      if (!p.supportsDflash) {
        dflashOn = false;
        dflashToggle.checked = false;
        dflashToggle.disabled = true;
        dflashWrap.classList.add('is-disabled');
      } else {
        dflashToggle.disabled = false;
        dflashWrap.classList.remove('is-disabled');
      }
    }

    const targetSpeed = dflashOn && p.dflashSpeed ? p.dflashSpeed : p.speed;
    if (badge) badge.textContent = p.badge;
    if (modelName) modelName.textContent = p.model;
    if (ctxVal) ctxVal.textContent = p.ctx;
    if (ctxUnit) ctxUnit.textContent = p.ctxUnit;
    if (speedUnit) {
      speedUnit.textContent =
        dflashOn && p.dflashSpeed ? 'tok/s · DFlash2 投机解码峰值' : p.speedLabel;
    }
    if (hotPct) hotPct.textContent = p.hotText;
    if (warmPct) warmPct.textContent = p.warmText;
    if (coldPct) coldPct.textContent = p.coldText;
    if (hotFill) hotFill.style.width = `${p.hot}%`;
    if (warmFill) warmFill.style.width = `${p.warm}%`;
    if (coldFill) coldFill.style.width = `${p.cold}%`;
    if (note) {
      note.textContent =
        dflashOn && p.dflashSpeed
          ? '> DFlash2 投机解码已开启！RTX 4090 D 24 GB @ 256K 吞吐跃升至 399 tok/s 峰值，全本地零云端费。'
          : p.note;
    }

    if (speedVal) {
      if (REDUCED_MOTION) {
        displayedSpeed = targetSpeed;
        speedVal.textContent = targetSpeed.toFixed(1);
      } else {
        const obj = { v: displayedSpeed };
        gsap.to(obj, {
          v: targetSpeed,
          duration: 0.55,
          ease: 'power2.out',
          onUpdate: () => {
            displayedSpeed = obj.v;
            speedVal.textContent = obj.v.toFixed(1);
          },
        });
      }
    }
  };

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => applyPreset(btn.dataset.preset || 'tier12'));
  });

  if (dflashToggle) {
    dflashToggle.addEventListener('change', () => {
      dflashOn = dflashToggle.checked;
      applyPreset(currentKey);
    });
  }

  applyPreset('tier12');

  // PolyStrata + BasinKV Live 60fps Canvas
  const canvas = document.getElementById('polystrataCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10) return;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let tick = 0;
  const render = (isStatic = true) => {
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;
    if (w < 10 || h < 10) return;

    const p = POLY_PRESETS[currentKey];
    const speedFactor = dflashOn && p.dflashSpeed ? 2.4 : p.speed / 60;

    ctx.clearRect(0, 0, w, h);

    // Subtle hairline grid
    ctx.strokeStyle = '#efeee8';
    ctx.lineWidth = 1;
    for (let y = 32; y < h; y += 44) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // 3 Strata lanes
    const lanes = [
      { y: 54, label: 'VRAM · HOT EXPERTS', color: '#f54e00', count: Math.max(4, Math.round(p.hot / 8)) },
      { y: 124, label: 'RAM  · WARM EXPERTS', color: '#26251e', count: Math.max(2, Math.round(p.warm / 8)) },
      { y: 194, label: 'NVMe · COLD PREFETCH', color: '#a09c92', count: Math.max(1, Math.round(p.cold / 5)) },
    ];

    lanes.forEach((lane, li) => {
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = '#807d72';
      ctx.textAlign = 'left';
      ctx.fillText(lane.label, 14, lane.y - 18);

      // Rail
      ctx.strokeStyle = '#e6e5e0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(14, lane.y);
      ctx.lineTo(w - 14, lane.y);
      ctx.stroke();

      // Animated expert blocks
      for (let i = 0; i < lane.count; i++) {
        const span = w - 60;
        const speed = (li === 0 ? 48 : li === 1 ? 26 : 12) * Math.max(0.6, speedFactor);
        const x = 18 + (((i * (span / lane.count)) + tick * speed) % span);
        const bw = li === 0 ? 22 : li === 1 ? 18 : 14;
        ctx.fillStyle = lane.color;
        roundRect(ctx, x, lane.y - 8, bw, 16, 4);
        ctx.fill();
      }
    });

    // Bottom BasinKV Sparse Memory Curve
    const baseY = h - 14;
    ctx.font = '600 10.5px "JetBrains Mono", monospace';
    ctx.fillStyle = '#1f8a65';
    ctx.textAlign = 'center';
    ctx.fillText(`BASINKV SPARSE RETENTION (${p.ctx})`, w * 0.5, h - 46);
    ctx.textAlign = 'left';

    ctx.beginPath();
    for (let x = 14; x <= w - 14; x += 6) {
      const norm = (x - 14) / Math.max(1, w - 28);
      // Basin U-shape retention (high sink tokens + high recent window, sparse valley in middle)
      const basin = 0.22 + 0.68 * Math.pow(Math.abs(norm - 0.5) * 2, 2.2);
      const ripple = Math.sin(norm * 14 - tick * 3) * 0.04;
      const py = baseY - (basin + ripple) * 32;
      if (x === 14) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    }
    ctx.strokeStyle = '#1f8a65';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (!isStatic) {
      tick += 0.016;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic), { onResize: resize });
}

/* --------------------------------------------------------------------------
 * 4. 24 GB 4-Level Memory Attribution Relief Button
 * -------------------------------------------------------------------------- */
function initMemoryRelief(): void {
  const btn = document.getElementById('relieveMemBtn');
  const total = document.getElementById('memTotalReadout');
  const v3 = document.getElementById('memVal3');
  const v4 = document.getElementById('memVal4');
  const ms3 = document.getElementById('msL3');
  const ms4 = document.getElementById('msL4');
  const note = document.getElementById('memStatusNote');
  let relieved = false;

  if (!btn) return;
  btn.addEventListener('click', () => {
    relieved = !relieved;
    if (relieved) {
      if (total) total.textContent = '已用 15.4 GB / 24.0 GB (64%) · 已释放 4.4 GB';
      if (v3) v3.textContent = '1.0 GB (已减压)';
      if (v4) v4.textContent = '0.4 GB (已回收)';
      if (ms3) ms3.style.width = '4%';
      if (ms4) ms4.style.width = '2%';
      if (note) note.textContent = '减压完成：已安全回收 4.4 GB 闲置缓存，L1/L2 活跃 Agent 与 BasinKV 零中断。';
      btn.textContent = '恢复高负载模拟';
    } else {
      if (total) total.textContent = '已用 19.8 GB / 24.0 GB (82%)';
      if (v3) v3.textContent = '3.8 GB';
      if (v4) v4.textContent = '2.0 GB';
      if (ms3) ms3.style.width = '16%';
      if (ms4) ms4.style.width = '8%';
      if (note) note.textContent = '状态：可回收 4.4 GB 冗余占用，减压过程 0 中断活跃 Claude Code / Codex 会话。';
      btn.textContent = '一键安全减压';
    }
  });
}

/* --------------------------------------------------------------------------
 * 5. #airlock — Privacy Airlock 3-Scenario Sandbox + Air-Gap 0 B Hard Lock
 * -------------------------------------------------------------------------- */
interface AirlockScenario {
  localHtml: string;
  cloudHtml: string;
  sseParts: Array<{ text: string; restored?: boolean }>;
  mappings: Array<[string, string]>;
  bytes: number;
}

const AIRLOCK_SCENARIOS: AirlockScenario[] = [
  {
    localHtml:
      '请检查生产网关密钥 <span class="tok-secret">sk-live-lx94f82c10e7a9</span> 对应的速率限制配置，并生成降级补丁。',
    cloudHtml:
      '请检查生产网关密钥 <span class="tok-mask">[RAM_SECRET_KEY_01]</span> 对应的速率限制配置，并生成降级补丁。',
    sseParts: [
      { text: '已定位限流策略：建议为 ' },
      { text: 'sk-live-lx94f82c10e7a9', restored: true },
      { text: ' 启用令牌桶突发上限 120 req/s，并附加局部退避补丁。' },
    ],
    mappings: [
      ['sk-live-lx94f82c10e7a9', '[RAM_SECRET_KEY_01]'],
      ['持久化写入磁盘', '0 B (纯易失内存)'],
    ],
    bytes: 412,
  },
  {
    localHtml:
      '排查内网核心数据库节点 <span class="tok-secret">10.24.8.19</span> 在凌晨 02:10 的连接池抖动日志。',
    cloudHtml:
      '排查内网核心数据库节点 <span class="tok-mask">[RAM_LAN_HOST_07]</span> 在凌晨 02:10 的连接池抖动日志。',
    sseParts: [
      { text: '节点 ' },
      { text: '10.24.8.19', restored: true },
      { text: ' 的抖动源于长事务未释放连接，已生成自动熔断与健康探针脚本。' },
    ],
    mappings: [
      ['10.24.8.19', '[RAM_LAN_HOST_07]'],
      ['内网拓扑泄露', '0 B (完全屏蔽)'],
    ],
    bytes: 386,
  },
  {
    localHtml:
      '汇总未发布代号 <span class="tok-secret">PROJECT-HELIOS-V3</span> 与集群 <span class="tok-secret">10.24.8.19</span> 的架构评审要点。',
    cloudHtml:
      '汇总未发布代号 <span class="tok-mask">[RAM_CODENAME_03]</span> 与集群 <span class="tok-mask">[RAM_LAN_HOST_07]</span> 的架构评审要点。',
    sseParts: [
      { text: '已完成 ' },
      { text: 'PROJECT-HELIOS-V3', restored: true },
      { text: ' 在节点 ' },
      { text: '10.24.8.19', restored: true },
      { text: ' 的三项核心风险评审并同步写入 ~/.lingerx/wiki/。' },
    ],
    mappings: [
      ['PROJECT-HELIOS-V3', '[RAM_CODENAME_03]'],
      ['10.24.8.19', '[RAM_LAN_HOST_07]'],
    ],
    bytes: 448,
  },
];

function initAirlock(): void {
  let sceneIdx = 0;
  let airGap = false;
  let sseTimer: number | undefined;

  const sceneBtns = document.querySelectorAll<HTMLButtonElement>('.scenario-btn');
  const airgapBtn = document.getElementById('airgapToggleBtn');
  const airgapText = document.getElementById('airgapBtnText');
  const replayBtn = document.getElementById('replayAirlockBtn');
  const localPrompt = document.getElementById('airlockLocalPrompt');
  const ramTable = document.getElementById('airlockRamTable');
  const cloudPayload = document.getElementById('airlockCloudPayload');
  const sseOutput = document.getElementById('airlockSseOutput');
  const egressTag = document.getElementById('airlockEgressTag');
  const sseTag = document.getElementById('airlockSseTag');

  // SVG topology nodes
  const topoCloudLine = document.getElementById('topoCloudLine');
  const topoCutMark = document.getElementById('topoCutMark');
  const topoRamStatus = document.getElementById('topoRamStatus');
  const topoTrafficBadge = document.getElementById('topoTrafficBadge');
  const topoCloudText = document.getElementById('topoCloudText');
  const topoCloudSub = document.getElementById('topoCloudSub');
  const topoCloudBox = document.getElementById('topoCloudBox');

  const renderAirlock = (animateSse = false) => {
    const s = AIRLOCK_SCENARIOS[sceneIdx];
    if (sseTimer) window.clearInterval(sseTimer);

    sceneBtns.forEach((b, idx) => b.classList.toggle('is-active', idx === sceneIdx));

    if (localPrompt) localPrompt.innerHTML = s.localHtml;
    if (ramTable) {
      ramTable.innerHTML = s.mappings
        .map(
          ([k, v]) =>
            `<div class="ram-row"><span class="tok-secret">${escapeHtml(k)}</span><span>→</span><span class="tok-mask">${escapeHtml(v)}</span></div>`
        )
        .join('');
    }

    if (airGap) {
      airgapBtn?.classList.add('is-locked');
      airgapBtn?.setAttribute('aria-pressed', 'true');
      if (airgapText) airgapText.textContent = 'Air-Gap 0 B 纯本地硬锁：已启用';
      if (egressTag) {
        egressTag.textContent = 'BLOCKED · 0 B EGRESS';
        egressTag.className = 'mono airlock-tag blocked';
      }
      if (sseTag) sseTag.textContent = 'LOCAL POLYSTRATA · 0 B';
      if (cloudPayload) {
        cloudPayload.innerHTML =
          '<span class="tok-secret">[AIR-GAP HARD LOCK ACTIVE · 0 B]</span>\n所有公网出站已由四进程纯本地边界硬阻断。\n指令已无缝转交本地 PolyStrata MoE 推理。';
      }

      topoCloudLine?.setAttribute('stroke', '#cf2d56');
      topoCloudLine?.setAttribute('stroke-dasharray', '3 5');
      topoCutMark?.setAttribute('opacity', '1');
      topoCloudBox?.setAttribute('stroke', '#cf2d56');
      if (topoRamStatus) topoRamStatus.textContent = '四进程纯本地离线 · 零公网连线';
      if (topoTrafficBadge) {
        topoTrafficBadge.textContent = 'EGRESS: 0 B (HARD LOCKED)';
        topoTrafficBadge.setAttribute('fill', '#cf2d56');
      }
      if (topoCloudText) topoCloudText.textContent = '连接已物理断开 · 无任何出站包';
      if (topoCloudSub) topoCloudSub.textContent = 'OUTBOUND BYTES: 0 B';
    } else {
      airgapBtn?.classList.remove('is-locked');
      airgapBtn?.setAttribute('aria-pressed', 'false');
      if (airgapText) airgapText.textContent = 'Air-Gap 0 B 纯本地硬锁：关闭';
      if (egressTag) {
        egressTag.textContent = `MASKED · ${s.bytes} B`;
        egressTag.className = 'mono airlock-tag';
      }
      if (sseTag) sseTag.textContent = 'RESTORED · 0.8ms';
      if (cloudPayload) cloudPayload.innerHTML = s.cloudHtml;

      topoCloudLine?.setAttribute('stroke', '#1f8a65');
      topoCloudLine?.setAttribute('stroke-dasharray', '6 4');
      topoCutMark?.setAttribute('opacity', '0');
      topoCloudBox?.setAttribute('stroke', '#cfcdc4');
      if (topoRamStatus) topoRamStatus.textContent = '双向脱敏 · 0 落盘 · SSE 毫秒还原';
      if (topoTrafficBadge) {
        topoTrafficBadge.textContent = `EGRESS: ${s.bytes} B (已脱敏占位符)`;
        topoTrafficBadge.setAttribute('fill', '#1f8a65');
      }
      if (topoCloudText) topoCloudText.textContent = '仅可见 [RAM_*] 占位符 · 原词零外泄';
      if (topoCloudSub) topoCloudSub.textContent = `OUTBOUND BYTES: ${s.bytes} B`;
    }

    const fullHtml = s.sseParts
      .map((part) =>
        part.restored
          ? `<span class="tok-restored">${escapeHtml(part.text)}</span>`
          : escapeHtml(part.text)
      )
      .join('');

    if (!sseOutput) return;
    if (!animateSse || REDUCED_MOTION) {
      sseOutput.innerHTML = fullHtml;
      return;
    }

    // Smooth SSE token streaming replay
    const chunks = s.sseParts.flatMap((part) =>
      part.restored
        ? [{ html: `<span class="tok-restored">${escapeHtml(part.text)}</span>` }]
        : Array.from(part.text).map((ch) => ({ html: escapeHtml(ch) }))
    );
    let idx = 0;
    sseOutput.innerHTML = '';
    sseTimer = window.setInterval(() => {
      if (idx >= chunks.length) {
        if (sseTimer) window.clearInterval(sseTimer);
        return;
      }
      sseOutput.innerHTML += chunks[idx].html;
      idx++;
    }, 24);
  };

  sceneBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      sceneIdx = idx;
      renderAirlock(true);
    });
  });

  airgapBtn?.addEventListener('click', () => {
    airGap = !airGap;
    renderAirlock(false);
  });

  replayBtn?.addEventListener('click', () => {
    renderAirlock(true);
  });

  renderAirlock(false);
}

/* --------------------------------------------------------------------------
 * 6. #benchmarks — 6 Real Consumer Hardware Tiers + LoCoMo + Linger Benchmark
 * -------------------------------------------------------------------------- */
const HARDWARE_BENCHMARKS = [
  { hw: 'Mac 16 GB', family: 'mac', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { hw: 'Mac 24 GB', family: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'Mac 32 GB', family: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 8 GB + 32 GB', family: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 12 GB + 32 GB', family: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 24 GB + 64 GB', family: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6' },
];

const LOCOMO_DATA = [
  { name: 'LingerX Memory Wiki', val: 95.0, leader: true },
  { name: 'Zep', val: 94.7, leader: false },
  { name: 'Mem0', val: 92.5, leader: false },
  { name: 'Hindsight', val: 92.0, leader: false },
  { name: 'GPT-4o-mini', val: 72.9, leader: false },
  { name: 'OpenAI Memory', val: 52.9, leader: false },
];

const LINGER_BENCH_DATA = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, label: '55.6% (20/36)', leader: true },
  { name: 'GPT-5.6-Sol', val: 41.7, label: '41.7%', leader: false },
  { name: 'GPT-5.6-Luna', val: 22.2, label: '22.2%', leader: false },
];

function initBenchmarks(): void {
  const rowsWrap = document.getElementById('benchRows');
  const filterBtns = document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]');

  const renderRows = (filter: string) => {
    if (!rowsWrap) return;
    const list =
      filter === 'all'
        ? HARDWARE_BENCHMARKS
        : HARDWARE_BENCHMARKS.filter((r) => r.family === filter);

    rowsWrap.innerHTML = list
      .map((r) => {
        const pct = Math.min(100, Math.round((r.speed / 135) * 100));
        return `
          <div class="bench-row">
            <span class="bench-hw">${escapeHtml(r.hw)}</span>
            <span class="bench-model mono">${escapeHtml(r.model)}</span>
            <div class="bench-speed-cell">
              <span class="bench-speed-val mono">${r.speed} tok/s</span>
              <div class="bench-mini-bar"><div class="bench-mini-fill" style="width:${pct}%"></div></div>
            </div>
            <span class="bench-score mono">${r.score}</span>
            <span class="bench-tier mono">${escapeHtml(r.tier)}</span>
          </div>
        `;
      })
      .join('');
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderRows(btn.dataset.hwFilter || 'all');
    });
  });
  renderRows('all');

  const locomoWrap = document.getElementById('locomoBars');
  if (locomoWrap) {
    locomoWrap.innerHTML = LOCOMO_DATA.map(
      (d) => `
      <div class="chart-row ${d.leader ? 'is-leader' : ''}">
        <div class="chart-row-head">
          <span>${escapeHtml(d.name)}</span>
          <span class="mono">${d.val.toFixed(1)}%</span>
        </div>
        <div class="chart-track"><div class="chart-fill" style="width:${d.val}%"></div></div>
      </div>
    `
    ).join('');
  }

  const lingerWrap = document.getElementById('lingerBenchBars');
  if (lingerWrap) {
    lingerWrap.innerHTML = LINGER_BENCH_DATA.map(
      (d) => `
      <div class="chart-row ${d.leader ? 'is-leader' : ''}">
        <div class="chart-row-head">
          <span>${escapeHtml(d.name)}</span>
          <span class="mono">${escapeHtml(d.label)}</span>
        </div>
        <div class="chart-track"><div class="chart-fill" style="width:${d.val}%"></div></div>
      </div>
    `
    ).join('');
  }
}

/* --------------------------------------------------------------------------
 * 7. #install — 4-Platform Installer + Ed25519 Dry-Run + SHA-256 Payload Lock
 * -------------------------------------------------------------------------- */
const INSTALL_PLATFORMS: Record<string, { cmd: string; meta: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'Apple Silicon 原生 <code>.dmg</code> · 免 sudo · 强制 SHA-256 校验 · 升级完整保留 <code>~/.lingerx</code>',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    meta: 'Windows x64 <code>setup.exe</code> / <code>portable.zip</code> · 免 UAC · 内置 PowerShell &amp; Git Bash（无需 WSL）',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'Linux x64 <code>.tar.gz</code> / Docker Compose · 免 sudo · 支持 <code>LINGERX_DRY_RUN=1</code> 零副作用预检',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/downloads#mobile  # Android .apk & iOS TestFlight',
    meta: '移动端原生伴侣：Android <code>.apk</code> + iOS TestFlight · 随时远程审批本机 SHA-256 载荷锁',
  },
};

const PINNED_PUBKEY = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

async function sha256Hex(text: string): Promise<string> {
  if (window.crypto && window.crypto.subtle) {
    const buf = new TextEncoder().encode(text);
    const digest = await window.crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback if subtle unavailable
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(64, '0');
}

function initInstallAndApproval(): void {
  const platBtns = document.querySelectorAll<HTMLButtonElement>('.plat-tab');
  const cmdText = document.getElementById('installCmdText');
  const metaNote = document.getElementById('installMetaNote');
  const copyBtn = document.getElementById('copyCmdBtn');
  let activePlat = 'macos';

  const selectPlat = (key: string) => {
    activePlat = key;
    const info = INSTALL_PLATFORMS[key] || INSTALL_PLATFORMS.macos;
    platBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.plat === key));
    if (cmdText) cmdText.textContent = info.cmd;
    if (metaNote) metaNote.innerHTML = info.meta;
  };

  platBtns.forEach((b) => {
    b.addEventListener('click', () => selectPlat(b.dataset.plat || 'macos'));
  });
  selectPlat('macos');

  copyBtn?.addEventListener('click', async () => {
    const txt = INSTALL_PLATFORMS[activePlat].cmd;
    try {
      await navigator.clipboard.writeText(txt);
    } catch {
      // Clipboard may be unavailable in headless mode
    }
    const orig = copyBtn.textContent;
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => {
      copyBtn.textContent = orig || '复制命令';
    }, 1500);
  });

  // Ed25519 Fail-Closed Dry-Run Terminal Animation
  const dryRunBtn = document.getElementById('runDryRunBtn');
  const dryRunOut = document.getElementById('dryRunOutput');
  let dryTimer: number | undefined;

  dryRunBtn?.addEventListener('click', () => {
    if (!dryRunOut) return;
    if (dryTimer) window.clearInterval(dryTimer);
    const steps = [
      `$ LINGERX_DRY_RUN=1 ${INSTALL_PLATFORMS[activePlat].cmd}`,
      '[1/4] Cloudflare Worker Edge: GET /v0.13.0/release.manifest.sig',
      `[2/4] Ed25519 Pinned PubKey: ${PINNED_PUBKEY}`,
      '[3/4] Verify Ed25519 Signature (Fail-Closed)... VALID ✓',
      '[4/4] SHA-256 Artifact Check + Preserve ~/.lingerx... DRY-RUN PASS (0 写入) ✓',
    ];
    if (REDUCED_MOTION) {
      dryRunOut.innerHTML = steps
        .map((line, i) => `<div class="${i >= 3 ? 'ok-line' : ''}">${escapeHtml(line)}</div>`)
        .join('');
      return;
    }
    dryRunOut.innerHTML = '';
    let i = 0;
    dryTimer = window.setInterval(() => {
      if (i >= steps.length) {
        if (dryTimer) window.clearInterval(dryTimer);
        return;
      }
      const div = document.createElement('div');
      if (i >= 3) div.className = 'ok-line';
      div.textContent = steps[i];
      dryRunOut.appendChild(div);
      i++;
    }, 260);
  });

  // SHA-256 Payload Hash Lock Approval Card
  const basePayload = JSON.stringify(
    {
      action: 'git.push_release_tag',
      target: 'origin/v0.13.0',
      airlock_redacted: true,
      cloud_bytes: 0,
      signer: 'lingerx-local-agent',
    },
    null,
    2
  );
  const tamperedPayload = basePayload.replace('"cloud_bytes": 0', '"cloud_bytes": 1');

  const payloadPreview = document.getElementById('payloadPreview');
  const expectedEl = document.getElementById('expectedHashVal');
  const computedEl = document.getElementById('computedHashVal');
  const badge = document.getElementById('approvalBadge');
  const feedback = document.getElementById('approvalFeedback');
  const approveBtn = document.getElementById('approvePayloadBtn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('tamperPayloadBtn');
  const resetBtn = document.getElementById('resetPayloadBtn');

  let expectedHash = '';
  let isTampered = false;

  const updateApproval = async () => {
    const current = isTampered ? tamperedPayload : basePayload;
    const computed = await sha256Hex(current);
    if (!expectedHash) expectedHash = await sha256Hex(basePayload);

    if (payloadPreview) payloadPreview.textContent = current;
    if (expectedEl) expectedEl.textContent = expectedHash.slice(0, 32) + '…';
    if (computedEl) {
      computedEl.textContent = computed.slice(0, 32) + '…';
      computedEl.classList.toggle('mismatch', computed !== expectedHash);
    }

    if (computed !== expectedHash) {
      if (badge) {
        badge.textContent = 'CIRCUIT BROKEN · 1-BYTE 篡改熔断';
        badge.className = 'approval-status-badge mono is-broken';
      }
      if (approveBtn) approveBtn.disabled = true;
      if (feedback) {
        feedback.textContent =
          '熔断触发：检测到载荷 1 字节差异（cloud_bytes: 0 -> 1），SHA-256 不匹配，已强制拒绝外发。';
        feedback.className = 'approval-feedback mono mt-12 is-error';
      }
    } else {
      if (badge) {
        badge.textContent = 'PENDING · 哈希已锁定';
        badge.className = 'approval-status-badge mono';
      }
      if (approveBtn) approveBtn.disabled = false;
      if (feedback) {
        feedback.textContent = '等待人工确认：当前摘要完全一致，可安全签发。';
        feedback.className = 'approval-feedback mono mt-12';
      }
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (isTampered) return;
    if (badge) {
      badge.textContent = 'APPROVED · 已验签放行 ✓';
      badge.className = 'approval-status-badge mono is-ok';
    }
    if (feedback) {
      feedback.textContent = `放行成功：SHA-256 哈希锁校验通过 (${expectedHash.slice(0, 16)}…)，指令已提交执行。`;
      feedback.className = 'approval-feedback mono mt-12';
    }
  });

  tamperBtn?.addEventListener('click', () => {
    isTampered = true;
    void updateApproval();
  });

  resetBtn?.addEventListener('click', () => {
    isTampered = false;
    void updateApproval();
  });

  void updateApproval();
}

/* --------------------------------------------------------------------------
 * 8. Subtle GSAP + ScrollTrigger Motion (never leaves any <section> opacity:0)
 * -------------------------------------------------------------------------- */
function initScrollMotion(): void {
  if (REDUCED_MOTION) return;

  gsap.from('.hero-metric', {
    y: 12,
    duration: 0.55,
    stagger: 0.06,
    ease: 'power2.out',
    clearProps: 'transform',
  });

  const revealTargets = document.querySelectorAll<HTMLElement>(
    '.feature-card, .comparison-card, .featured-ink-card, .poly-workbench, .bench-table-card'
  );
  revealTargets.forEach((el) => {
    gsap.from(el, {
      y: 18,
      duration: 0.55,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: el,
        start: 'top 90%',
        once: true,
      },
    });
  });
}

/* --------------------------------------------------------------------------
 * Utilities
 * -------------------------------------------------------------------------- */
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

document.addEventListener('DOMContentLoaded', () => {
  initChrome();
  initHeroIde();
  initPolystrata();
  initMemoryRelief();
  initAirlock();
  initBenchmarks();
  initInstallAndApproval();
  initScrollMotion();
});

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. Hero 3D Glossy Orange Ribbon Sculpture (Canvas 2D back + front layers)   */
/* -------------------------------------------------------------------------- */
function initOrangeRibbon() {
  const backCanvas = document.getElementById('gb-ribbon-back') as HTMLCanvasElement | null;
  const frontCanvas = document.getElementById('gb-ribbon-front') as HTMLCanvasElement | null;
  const stage = document.querySelector('.gb-hero-stage') as HTMLElement | null;
  if (!backCanvas || !frontCanvas || !stage) return;

  const backCtx = backCanvas.getContext('2d');
  const frontCtx = frontCanvas.getContext('2d');
  if (!backCtx || !frontCtx) return;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    const rect = stage!.getBoundingClientRect();
    width = Math.max(320, Math.round(rect.width));
    height = Math.max(260, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (const c of [backCanvas!, frontCanvas!]) {
      c.width = Math.round(width * dpr);
      c.height = Math.round(height * dpr);
      c.style.width = `${width}px`;
      c.style.height = `${height}px`;
    }
  }

  function drawRibbonStrand(
    ctx: CanvasRenderingContext2D,
    t: number,
    phase: number,
    yBase: number,
    amp: number,
    thickness: number,
    alpha: number,
    clipCornerOnly: boolean
  ) {
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    if (clipCornerOnly) {
      // Only let the front glossy strand wrap cleanly over the bottom-left and top-right corners
      ctx.beginPath();
      ctx.rect(0, height * 0.66, width * 0.24, height * 0.34);
      ctx.rect(width * 0.78, 0, width * 0.22, height * 0.32);
      ctx.clip();
    }

    const steps = 80;
    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = -40 + u * (width + 80);
      const wave =
        Math.sin(u * Math.PI * 2.15 + t * 0.75 + phase) * amp +
        Math.cos(u * Math.PI * 3.4 - t * 0.45) * (amp * 0.32);
      const y = yBase + wave;
      pts.push({ x, y });
    }

    // Soft ambient shadow under the glossy orange ribbon
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y + 12) : ctx.lineTo(p.x, p.y + 12)));
    ctx.strokeStyle = `rgba(254, 85, 27, ${alpha * 0.14})`;
    ctx.lineWidth = thickness * 1.18;
    ctx.stroke();

    // Main saturated GitBook orange body with sculptural gradient
    const grad = ctx.createLinearGradient(0, yBase - amp, width, yBase + amp);
    grad.addColorStop(0, `rgba(254, 85, 27, ${alpha})`);
    grad.addColorStop(0.35, `rgba(255, 126, 74, ${alpha})`);
    grad.addColorStop(0.65, `rgba(254, 85, 27, ${alpha})`);
    grad.addColorStop(1, `rgba(229, 62, 12, ${alpha})`);

    ctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.strokeStyle = grad;
    ctx.lineWidth = thickness;
    ctx.stroke();

    // Glossy specular ridge highlight along upper edge
    ctx.beginPath();
    pts.forEach((p, idx) =>
      idx === 0 ? ctx.moveTo(p.x, p.y - thickness * 0.22) : ctx.lineTo(p.x, p.y - thickness * 0.22)
    );
    ctx.strokeStyle = `rgba(255, 246, 243, ${alpha * 0.62})`;
    ctx.lineWidth = Math.max(2, thickness * 0.16);
    ctx.stroke();

    ctx.restore();
  }

  resize();
  window.addEventListener('resize', resize);

  let raf = 0;
  let start = performance.now();

  function frame(now: number) {
    const t = prefersReducedMotion ? 0.6 : (now - start) / 1000;
    const thick = width < 768 ? 22 : 34;
    drawRibbonStrand(backCtx!, t, 0.2, height * 0.46, height * 0.22, thick, 0.92, false);
    drawRibbonStrand(frontCtx!, t, 1.35, height * 0.56, height * 0.24, thick * 0.78, 0.88, true);
    if (!prefersReducedMotion) {
      raf = requestAnimationFrame(frame);
    }
  }

  frame(start);
  window.addEventListener('beforeunload', () => cancelAnimationFrame(raf));
}

/* -------------------------------------------------------------------------- */
/* 2. Hero Agent Rail Switching                                               */
/* -------------------------------------------------------------------------- */
const AGENT_PRESETS: Record<
  string,
  { eyebrow: string; title: string; badge: string; cmd: string; t1: string; t2: string; t3: string }
> = {
  claude: {
    eyebrow: 'AGENT SYNC · CLAUDE CODE',
    title: 'Claude Code 已挂载本地 Memory Wiki 与 PolyStrata',
    badge: 'L1 热升级保活 · 0 中断',
    cmd: '$ lingerx attach --agent claude-code --wiki ~/.lingerx/wiki --airlock ram-volatile --on',
    t1: '热专家驻留 VRAM，温专家协同 RAM，冷专家零阻塞调入 NVMe。',
    t2: '夜间 Dreaming 沉淀本机 Markdown 图谱，可 grep、可 Git 版本控制。',
    t3: '原词纯易失 RAM 脱敏永不落盘，支持 Air-Gap 0 B 四进程硬锁。',
  },
  codex: {
    eyebrow: 'AGENT SYNC · CODEX CLI',
    title: 'Codex 共享 95.0% LoCoMo 记忆与 Herdr-Core Diff 对话',
    badge: 'L2 断点续跑 · 自动接管',
    cmd: '$ lingerx attach --agent codex --herdr-split webgl --memory-wiki shared --airlock strict',
    t1: 'RTX 4090 D 24 GB 开启 DFlash2 投机解码可达 399 tok/s @ 256K。',
    t2: '告诉 Claude Code 的规范，Codex 立即在本机纯文本图谱中读取生效。',
    t3: '外发 PR 与外部请求必须通过 SHA-256 载荷哈希锁审批，防 1-bit 篡改。',
  },
  pi: {
    eyebrow: 'AGENT SYNC · PI RUNNER',
    title: 'Pi 持续监听任务队列 · 恪守无变化 0 Token 安静契约',
    badge: '--on 持续事件监听',
    cmd: '$ lingerx attach --agent pi --another-me dreaming --quiet-contract zero-token --on',
    t1: '消费级 8 GB 显存下 Qwen4-35B-A3B 飙至 82–94 tok/s @ 128K。',
    t2: '仅在邮件、代码库或会议出现增量变化时唤醒，静默期消耗 0 Token。',
    t3: 'Network Activity 按五类边界透明审计每一次工具调用出站字节。',
  },
  antigravity: {
    eyebrow: 'AGENT SYNC · ANTIGRAVITY',
    title: 'Antigravity 接入四级进程归因与 Browser Open Kitchen',
    badge: '24 GB 防 OOM 安全减压',
    cmd: '$ lingerx attach --agent antigravity --mem-guard 24gb-4tier --kitchen take-over',
    t1: 'Apple M5 Ultra 稳定 105 tok/s @ 256K，复杂多文件推演丝滑零卡顿。',
    t2: 'Browser Open Kitchen 实时旁观浏览器操作，随时一键 Take Over 人工接管。',
    t3: 'Fill-Not-Reveal 凭据金库代填密码与令牌，明文永不暴露给大模型。',
  },
};

function initAgentRail() {
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.gb-btn-agent'));
  const eyebrow = document.getElementById('hero-agent-eyebrow');
  const title = document.getElementById('hero-agent-title');
  const badge = document.getElementById('hero-agent-badge');
  const cmd = document.getElementById('hero-agent-cmd');
  const t1 = document.getElementById('hero-tile-1');
  const t2 = document.getElementById('hero-tile-2');
  const t3 = document.getElementById('hero-tile-3');
  const copyBtn = document.getElementById('hero-copy-prompt');

  let currentCmd = AGENT_PRESETS.claude.cmd;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.agent || 'claude';
      const data = AGENT_PRESETS[key];
      if (!data) return;

      buttons.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });

      currentCmd = data.cmd;
      if (eyebrow) eyebrow.textContent = data.eyebrow;
      if (title) title.textContent = data.title;
      if (badge) badge.textContent = data.badge;
      if (cmd) cmd.innerHTML = `<code>${data.cmd}</code>`;
      if (t1) t1.textContent = data.t1;
      if (t2) t2.textContent = data.t2;
      if (t3) t3.textContent = data.t3;
    });
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(currentCmd.replace(/^\$\s*/, ''));
      } catch {
        // Fallback silently in sandboxed previews
      }
      const prev = copyBtn.textContent;
      copyBtn.textContent = '已复制 ✓';
      setTimeout(() => {
        copyBtn.textContent = prev || 'Copy prompt';
      }, 1400);
    });
  }
}

/* -------------------------------------------------------------------------- */
/* 3. PolyStrata MoE + BasinKV Interactive Routing Workbench                  */
/* -------------------------------------------------------------------------- */
interface PolyTier {
  label: string;
  speed: number;
  dflashSpeed?: number;
  speedNote: string;
  dflashNote?: string;
  ctx: string;
  vram: string;
  ram: string;
  hotRatio: number;
  warmRatio: number;
  insight: string;
}

const POLY_TIERS: Record<string, PolyTier> = {
  '8gb': {
    label: 'Qwen4-35B-A3B · 消费级 8 GB 显存 + BasinKV',
    speed: 94.0,
    speedNote: '实测 82–94 tok/s @ 128K 稀疏上下文',
    ctx: '128K',
    vram: '7.4 GB',
    ram: '14.6 GB',
    hotRatio: 0.44,
    warmRatio: 0.38,
    insight: 'BasinKV 将 128K 长上下文稀疏卸载，8 GB 甜品卡也能跑出 82–94 tok/s 流畅响应。',
  },
  '12gb': {
    label: 'Qwen3.8-Flash-Next (125B MoE) · RTX 3060 12 GB + 64 GB RAM',
    speed: 45.5,
    speedNote: 'RTX 3060 12 GB + 64 GB RAM 协同实测',
    ctx: '128K',
    vram: '11.4 GB',
    ram: '48.2 GB',
    hotRatio: 0.34,
    warmRatio: 0.46,
    insight: 'PolyStrata 按 Token 预测热路径，将 125B Claude 级 MoE 压缩进 12 GB 消费级显存。',
  },
  '24gb': {
    label: 'Qwen4-35B-A3B · RTX 4090 D 24 GB + BasinKV 256K',
    speed: 191.0,
    dflashSpeed: 399.0,
    speedNote: '131–191 tok/s @ 256K（可开启 DFlash2）',
    dflashNote: '开启 DFlash2 投机解码峰值 399 tok/s @ 256K',
    ctx: '256K',
    vram: '21.8 GB',
    ram: '18.0 GB',
    hotRatio: 0.68,
    warmRatio: 0.24,
    insight: '24 GB 显存驻留绝大多数热专家，开启 DFlash2 投机解码即可冲破 399 tok/s 极速峰值。',
  },
  m5: {
    label: 'Qwen4-35B-A3B · Apple M5 Ultra 统一内存',
    speed: 105.0,
    speedNote: 'Apple M5 Ultra 256K 全长程稳态输出',
    ctx: '256K',
    vram: '统一内存',
    ram: '高带宽共享',
    hotRatio: 0.72,
    warmRatio: 0.22,
    insight: '统一内存架构免去 PCIe 搬运延迟，256K 超长文档与仓库上下文稳定保持 105 tok/s。',
  },
};

function initPolyStrata() {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#polystrata .gb-pill-tab'));
  const modelName = document.getElementById('poly-model-name');
  const speedEl = document.getElementById('poly-speed');
  const speedNote = document.getElementById('poly-speed-note');
  const ctxEl = document.getElementById('poly-ctx');
  const vramEl = document.getElementById('poly-vram');
  const ramEl = document.getElementById('poly-ram');
  const insightEl = document.getElementById('poly-insight');
  const dflashWrap = document.getElementById('dflash-wrap');
  const dflashCheck = document.getElementById('dflash-check') as HTMLInputElement | null;
  const dflashBadge = document.getElementById('dflash-badge');
  const canvas = document.getElementById('poly-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');

  let activeTierKey = '12gb';
  let displayedSpeed = 45.5;

  function applyTier(key: string) {
    activeTierKey = key;
    const tier = POLY_TIERS[key];
    if (!tier) return;

    const canDflash = Boolean(tier.dflashSpeed);
    if (dflashCheck && dflashWrap && dflashBadge) {
      dflashCheck.disabled = !canDflash;
      dflashWrap.classList.toggle('is-disabled', !canDflash);
      if (!canDflash) {
        dflashCheck.checked = false;
      }
      dflashBadge.textContent = dflashCheck.checked ? '399 MAX' : canDflash ? 'READY' : 'N/A';
    }

    const useDflash = Boolean(canDflash && dflashCheck?.checked);
    const targetSpeed = useDflash && tier.dflashSpeed ? tier.dflashSpeed : tier.speed;

    if (modelName) modelName.textContent = tier.label;
    if (speedNote) speedNote.textContent = useDflash && tier.dflashNote ? tier.dflashNote : tier.speedNote;
    if (ctxEl) ctxEl.textContent = tier.ctx;
    if (vramEl) vramEl.textContent = tier.vram;
    if (ramEl) ramEl.textContent = tier.ram;
    if (insightEl) insightEl.textContent = tier.insight;

    if (speedEl) {
      const counter = { val: displayedSpeed };
      gsap.to(counter, {
        val: targetSpeed,
        duration: prefersReducedMotion ? 0.01 : 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          displayedSpeed = counter.val;
          speedEl.textContent = counter.val % 1 === 0 ? counter.val.toFixed(0) : counter.val.toFixed(1);
        },
      });
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.tier || '12gb';
      tabs.forEach((t) => {
        t.classList.toggle('is-active', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });
      if (key === '24gb' && dflashCheck) {
        dflashCheck.checked = true;
      }
      applyTier(key);
    });
  });

  if (dflashCheck) {
    dflashCheck.addEventListener('change', () => applyTier(activeTierKey));
  }

  applyTier('12gb');

  if (!canvas || !ctx) return;

  let start = performance.now();
  function drawPoly(now: number) {
    const t = prefersReducedMotion ? 1.2 : (now - start) / 1000;
    const tier = POLY_TIERS[activeTierKey];
    const w = canvas!.width;
    const h = canvas!.height;
    ctx!.clearRect(0, 0, w, h);

    // Subtle stone paper grid
    ctx!.strokeStyle = '#efeeed';
    ctx!.lineWidth = 1;
    for (let x = 40; x < w; x += 48) {
      ctx!.beginPath();
      ctx!.moveTo(x, 16);
      ctx!.lineTo(x, h - 20);
      ctx!.stroke();
    }
    for (let y = 32; y < h; y += 44) {
      ctx!.beginPath();
      ctx!.moveTo(20, y);
      ctx!.lineTo(w - 20, y);
      ctx!.stroke();
    }

    // 3 Tier Bands (VRAM / RAM / NVMe)
    const lanes = [
      { label: 'HOT · GPU VRAM', y: 66, color: '#fe551b', fill: '#fff6f3', ratio: tier.hotRatio },
      { label: 'WARM · SYSTEM RAM', y: 146, color: '#1c1917', fill: '#f4f3f2', ratio: tier.warmRatio },
      { label: 'COLD · NVME ZERO-STALL', y: 226, color: '#79716b', fill: '#ffffff', ratio: Math.max(0.06, 1 - tier.hotRatio - tier.warmRatio) },
    ];

    // Router intake node
    ctx!.fillStyle = '#1c1917';
    ctx!.beginPath();
    ctx!.roundRect(24, 118, 92, 56, 10);
    ctx!.fill();
    ctx!.fillStyle = '#ffffff';
    ctx!.font = '600 11px "Geist Mono", monospace';
    ctx!.fillText('ROUTER', 46, 142);
    ctx!.fillStyle = '#ffddd1';
    ctx!.font = '500 10px "Geist Mono", monospace';
    ctx!.fillText(tier.ctx + ' CTX', 45, 160);

    const speedFactor = dflashCheck?.checked && activeTierKey === '24gb' ? 2.4 : 1.0;

    lanes.forEach((lane, idx) => {
      // Dashed bezier path from Router to Lane
      ctx!.beginPath();
      ctx!.moveTo(116, 146);
      ctx!.bezierCurveTo(175, 146, 185, lane.y, 240, lane.y);
      ctx!.strokeStyle = idx === 0 ? '#fe551b' : idx === 1 ? '#57534d' : '#c7c3bf';
      ctx!.lineWidth = idx === 0 ? 2 : 1.5;
      ctx!.setLineDash([4, 4]);
      ctx!.stroke();
      ctx!.setLineDash([]);

      // Moving token pulse along bezier
      const p = (t * (0.55 + idx * 0.14) * speedFactor + idx * 0.33) % 1;
      const inv = 1 - p;
      const px = inv * inv * inv * 116 + 3 * inv * inv * p * 175 + 3 * inv * p * p * 185 + p * p * p * 240;
      const py = inv * inv * inv * 146 + 3 * inv * inv * p * 146 + 3 * inv * p * p * lane.y + p * p * p * lane.y;
      ctx!.beginPath();
      ctx!.arc(px, py, idx === 0 ? 5 : 4, 0, Math.PI * 2);
      ctx!.fillStyle = lane.color;
      ctx!.fill();

      // Expert rack container
      ctx!.fillStyle = lane.fill;
      ctx!.strokeStyle = idx === 0 ? '#ffddd1' : '#efeeed';
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.roundRect(240, lane.y - 26, 310, 52, 10);
      ctx!.fill();
      ctx!.stroke();

      ctx!.fillStyle = lane.color;
      ctx!.font = '600 10px "Geist Mono", monospace';
      ctx!.fillText(lane.label, 254, lane.y - 8);

      // 12 Expert slots
      const activeCount = Math.max(1, Math.round(lane.ratio * 12));
      for (let s = 0; s < 12; s++) {
        const sx = 254 + s * 24;
        const sy = lane.y + 2;
        const isActive = s < activeCount;
        const pulse = isActive ? 0.65 + 0.35 * Math.sin(t * 4 * speedFactor + s * 0.7 + idx) : 1;
        ctx!.fillStyle = isActive
          ? idx === 0
            ? `rgba(254, 85, 27, ${pulse.toFixed(2)})`
            : idx === 1
              ? `rgba(28, 25, 23, ${pulse.toFixed(2)})`
              : `rgba(121, 113, 107, ${pulse.toFixed(2)})`
          : '#efeeed';
        ctx!.beginPath();
        ctx!.roundRect(sx, sy, 18, 14, 3);
        ctx!.fill();
      }
    });

    // BasinKV Sparse Retention Curve Box (right column inside canvas)
    ctx!.fillStyle = '#ffffff';
    ctx!.strokeStyle = '#efeeed';
    ctx!.beginPath();
    ctx!.roundRect(574, 36, 166, 224, 12);
    ctx!.fill();
    ctx!.stroke();

    ctx!.fillStyle = '#fe551b';
    ctx!.font = '600 10px "Geist Mono", monospace';
    ctx!.fillText('BASINKV CURVE', 588, 58);
    ctx!.fillStyle = '#57534d';
    ctx!.font = '500 11px "Manrope", sans-serif';
    ctx!.fillText('稀疏 KV 缓存保留', 588, 76);

    // Draw U-shaped BasinKV attention sink + recent window curve
    ctx!.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const x = 588 + u * 138;
      // High at sink (u~0) and recent tokens (u~1), sparse basin in the middle
      const basin = 0.16 + 0.72 * Math.exp(-u * 6) + 0.78 * Math.exp(-(1 - u) * 5.2);
      const jitter = Math.sin(u * 14 + t * 2.2) * 0.03;
      const y = 216 - Math.min(1, basin + jitter) * 112;
      if (i === 0) ctx!.moveTo(x, y);
      else ctx!.lineTo(x, y);
    }
    ctx!.strokeStyle = '#fe551b';
    ctx!.lineWidth = 2.2;
    ctx!.stroke();

    // Area fill under curve
    ctx!.lineTo(726, 218);
    ctx!.lineTo(588, 218);
    ctx!.closePath();
    ctx!.fillStyle = 'rgba(254, 85, 27, 0.10)';
    ctx!.fill();

    ctx!.fillStyle = '#79716b';
    ctx!.font = '500 9.5px "Geist Mono", monospace';
    ctx!.fillText('SINK', 588, 236);
    ctx!.fillText('SPARSE', 636, 236);
    ctx!.fillText('RECENT', 688, 236);

    if (!prefersReducedMotion) {
      requestAnimationFrame(drawPoly);
    }
  }

  requestAnimationFrame(drawPoly);
}

/* -------------------------------------------------------------------------- */
/* 4. Privacy Airlock Sandbox + Air-Gap 0 B Hard Lock                         */
/* -------------------------------------------------------------------------- */
const AIRLOCK_SCENARIOS: Record<
  string,
  { inputHtml: string; maskedHtml: string; outputHtml: string; airgapHtml: string }
> = {
  apikey: {
    inputHtml: `请使用密钥 <span class="gb-secret-mark">sk-prod-9f8a7c2e41b09d3f</span> 拉取账单，并推送摘要到内部集群。`,
    maskedHtml: `请使用密钥 <span class="gb-token-mark">[AIRLOCK_KEY_#01]</span> 拉取账单，并推送摘要到内部集群。`,
    outputHtml: `已生成合规拉取脚本并原位注入 <span class="gb-secret-mark">sk-prod-9f8a7c2e41b09d3f</span>（明文全程仅存在于易失 RAM）。`,
    airgapHtml: `[AIR-GAP 0 B 硬锁生效] 四进程公网阻断：所有请求已自动路由至本地 PolyStrata 125B，公网出站 = 0 B。`,
  },
  ip: {
    inputHtml: `排查内网节点 <span class="gb-secret-mark">10.24.8.19:5432</span> 的慢查询日志，输出索引优化方案。`,
    maskedHtml: `排查内网节点 <span class="gb-token-mark">[LAN_HOST_A]:5432</span> 的慢查询日志，输出索引优化方案。`,
    outputHtml: `针对 <span class="gb-secret-mark">10.24.8.19:5432</span> 已还原 DDL 索引脚本，可直接通过 Herdr-Core 审查执行。`,
    airgapHtml: `[AIR-GAP 0 B 硬锁生效] 内网拓扑 10.24.8.19 零外泄：本地 Inkling 2 Mini 完成 SQL 诊断，公网出站 = 0 B。`,
  },
  codename: {
    inputHtml: `整理代号 <span class="gb-secret-mark">Project-Helios-Q4</span> 的收购尽调纪要，并用金库凭据 <span class="gb-secret-mark">vault://corp-sso</span> 登录内网。`,
    maskedHtml: `整理代号 <span class="gb-token-mark">[CODENAME_X9]</span> 的收购尽调纪要，并调用 <span class="gb-token-mark">[FILL_NOT_REVEAL]</span> 代填登录。`,
    outputHtml: `已完成 <span class="gb-secret-mark">Project-Helios-Q4</span> 纪要归档至 Memory Wiki；SSO 密码全程未暴露给任何模型。`,
    airgapHtml: `[AIR-GAP 0 B 硬锁生效] 机密代号与凭据金库 100% 物理级本机闭环，公网出站 = 0 B。`,
  },
};

function initAirlock() {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#airlock .gb-pill-tab'));
  const toggleBtn = document.getElementById('airgap-toggle');
  const toggleLabel = document.getElementById('airgap-label');
  const toggleBytes = document.getElementById('airgap-bytes');
  const stage = document.getElementById('airlock-stage');
  const inputEl = document.getElementById('airlock-input');
  const maskedEl = document.getElementById('airlock-masked');
  const outputEl = document.getElementById('airlock-output');
  const cloudEyebrow = document.getElementById('airlock-cloud-eyebrow');
  const cloudPill = document.getElementById('airlock-cloud-pill');
  const cloudTitle = document.getElementById('airlock-cloud-title');
  const cloudNote = document.getElementById('airlock-cloud-note');
  const midBadge = document.getElementById('airlock-mid-badge');
  const retBadge = document.getElementById('airlock-ret-badge');
  const auditTotal = document.getElementById('audit-total');
  const auditVals = Array.from(document.querySelectorAll<HTMLElement>('.gb-audit-val'));

  let activeKey = 'apikey';
  let isAirgapped = false;

  function render() {
    const sc = AIRLOCK_SCENARIOS[activeKey];
    if (!sc) return;

    if (inputEl) inputEl.innerHTML = sc.inputHtml;
    if (outputEl) outputEl.innerHTML = sc.outputHtml;
    if (maskedEl) maskedEl.innerHTML = isAirgapped ? sc.airgapHtml : sc.maskedHtml;

    stage?.classList.toggle('is-airgapped', isAirgapped);
    toggleBtn?.classList.toggle('is-armed', isAirgapped);
    toggleBtn?.setAttribute('aria-pressed', String(isAirgapped));

    if (toggleLabel) toggleLabel.textContent = isAirgapped ? 'Air-Gap 0 B 纯本地硬锁：已锁定' : 'Air-Gap 0 B 纯本地硬锁：关闭';
    if (toggleBytes) toggleBytes.textContent = isAirgapped ? '0 B 零出站' : '公网审计中';
    if (cloudEyebrow) cloudEyebrow.textContent = isAirgapped ? '02 · AIR-GAP HARD LOCK' : '02 · OUTBOUND PAYLOAD';
    if (cloudPill) cloudPill.textContent = isAirgapped ? '0 B 阻断' : '占位符出站';
    if (cloudTitle) cloudTitle.textContent = isAirgapped ? '公网链路已物理级切断' : '离开本机的安全载荷';
    if (cloudNote) {
      cloudNote.textContent = isAirgapped
        ? '四进程全部锁定本地回环，任何外网 socket 调用立即归零拦截'
        : '真实敏感词已全部置换，外部 API 永不可见原值';
    }
    if (midBadge) midBadge.textContent = isAirgapped ? '0 B 切断 ×' : 'RAM 脱敏 →';
    if (retBadge) retBadge.textContent = isAirgapped ? '本地闭环 ✓' : '← SSE 还原';
    if (auditTotal) auditTotal.textContent = isAirgapped ? '0 B（四进程纯本地硬锁）' : '1.4 KB（已脱敏）';

    auditVals.forEach((el) => {
      el.textContent = isAirgapped ? el.dataset.airgap || '0 B' : el.dataset.normal || '0 B';
    });
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeKey = tab.dataset.scenario || 'apikey';
      tabs.forEach((t) => {
        t.classList.toggle('is-active', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });
      render();
    });
  });

  toggleBtn?.addEventListener('click', () => {
    isAirgapped = !isAirgapped;
    render();
  });

  render();
}

/* -------------------------------------------------------------------------- */
/* 5. Verified 6-Tier Consumer Hardware Benchmarks                            */
/* -------------------------------------------------------------------------- */
interface HwRow {
  vendor: 'mac' | 'nvidia';
  name: string;
  model: string;
  speed: number;
  simplex: string;
  tier: string;
  featured?: boolean;
}

const HARDWARE_ROWS: HwRow[] = [
  { vendor: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, simplex: '31.5', tier: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, simplex: '53.4', tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, simplex: '54.2', tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, simplex: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, simplex: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, simplex: '58.8', tier: '≈ Claude Opus 4.6', featured: true },
];

function initBenchmarks() {
  const grid = document.getElementById('hw-grid');
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('#benchmarks .gb-pill-tab'));
  if (!grid) return;

  function render(filter: string) {
    const list = filter === 'all' ? HARDWARE_ROWS : HARDWARE_ROWS.filter((r) => r.vendor === filter);
    grid!.innerHTML = list
      .map((item) => {
        const pct = Math.min(100, Math.round((item.speed / 128.5) * 100));
        return `
          <article class="gb-hw-card ${item.featured ? 'is-featured' : ''}">
            <div class="gb-hw-top">
              <div class="gb-hw-name">${item.name}</div>
              ${item.featured ? '<span class="gb-badge-accent">Opus 级旗舰</span>' : `<span class="gb-badge-dashed">${item.vendor === 'mac' ? 'Apple' : 'NVIDIA'}</span>`}
            </div>
            <div class="gb-hw-model">${item.model}</div>
            <div class="gb-hw-speed">${item.speed} <span style="font-size:14px;font-family:var(--gb-font-mono);color:var(--gb-ink-subtle)">tok/s</span></div>
            <div class="gb-hw-bar"><div class="gb-hw-bar-fill" style="width:${pct}%"></div></div>
            <div class="gb-credits-chip">
              <span class="gb-spark" aria-hidden="true">✦</span>
              <span>SimplexAI 评分 <strong>${item.simplex}</strong> · ${item.tier}</span>
            </div>
            <div class="gb-hw-meta">
              <span>全本地量化推理</span>
              <strong>¥0.00 云端费</strong>
            </div>
          </article>
        `;
      })
      .join('');
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter || 'all';
      buttons.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      render(f);
    });
  });

  render('all');
}

/* -------------------------------------------------------------------------- */
/* 6. Install Platform Switcher + Ed25519 Dry-Run + SHA-256 Approval Lock     */
/* -------------------------------------------------------------------------- */
const PLATFORM_DATA: Record<string, { meta: string; cmd: string; note: string }> = {
  macos: {
    meta: 'MACOS APPLE SILICON · .DMG / SHELL',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '原生 Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
  },
  windows: {
    meta: 'WINDOWS X64 · SETUP.EXE / PORTABLE.ZIP',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '内置 PowerShell & Git Bash，无需 WSL · 免 UAC 提权 · 升级保留 ~/.lingerx',
  },
  linux: {
    meta: 'LINUX X64 · .TAR.GZ / DOCKER COMPOSE',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '支持 .tar.gz 与 Docker Compose · 支持 LINGERX_DRY_RUN=1 预检 · 免 sudo',
  },
  mobile: {
    meta: 'ANDROID .APK + IOS TESTFLIGHT',
    cmd: 'lingerx pair --mobile --qr --airlock-e2e',
    note: '提供 Android (.apk) 与 iOS TestFlight 原生伴侣端，随时远程审批 SHA-256 载荷。',
  },
};

async function computeSha256Hex(text: string): Promise<string> {
  if (window.crypto?.subtle) {
    const data = new TextEncoder().encode(text);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback hash if subtle crypto unavailable
  let h1 = 0xdeadbeef ^ text.length;
  let h2 = 0x41c6ce57 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part = ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0')).repeat(4);
  return part.slice(0, 64);
}

function initInstallAndApproval() {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#install .gb-pill-tab'));
  const metaEl = document.getElementById('platform-meta');
  const cmdEl = document.getElementById('install-cmd-code');
  const noteEl = document.getElementById('platform-note');
  const copyBtn = document.getElementById('copy-install-btn');
  const dryRunBtn = document.getElementById('run-dryrun-btn') as HTMLButtonElement | null;
  const dryRunLog = document.getElementById('dryrun-log');

  let currentCmd = PLATFORM_DATA.macos.cmd;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.platform || 'macos';
      const info = PLATFORM_DATA[key];
      if (!info) return;
      tabs.forEach((t) => {
        t.classList.toggle('is-active', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });
      currentCmd = info.cmd;
      if (metaEl) metaEl.textContent = info.meta;
      if (cmdEl) cmdEl.textContent = info.cmd;
      if (noteEl) noteEl.textContent = info.note;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(currentCmd);
    } catch {
      // ignore
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => (copyBtn.textContent = '复制命令'), 1400);
  });

  let dryTimer: number | null = null;
  dryRunBtn?.addEventListener('click', () => {
    if (!dryRunLog) return;
    if (dryTimer) window.clearInterval(dryTimer);
    const lines = [
      '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[edge] Cloudflare Worker Fail-Closed 边缘验签启动…',
      '[key]  校验固定公钥指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[sig]  Ed25519 签名验证 PASS (lingerx-v0.13.0.sig)',
      '[hash] SHA-256 发行包摘要匹配 PASS · 免 sudo / 免 UAC',
      '[safe] DRY_RUN=1 模式完成：0 文件写入，现有 ~/.lingerx 完好保留 ✓',
    ];
    dryRunLog.textContent = lines[0];
    let idx = 1;
    if (prefersReducedMotion) {
      dryRunLog.textContent = lines.join('\n');
      return;
    }
    dryTimer = window.setInterval(() => {
      if (idx >= lines.length) {
        if (dryTimer) window.clearInterval(dryTimer);
        return;
      }
      dryRunLog.textContent += '\n' + lines[idx];
      idx++;
    }, 260);
  });

  // SHA-256 Approval Card
  const originalPayload = JSON.stringify(
    {
      action: 'git.push_release_notes',
      target: 'github.com/oldwinter/linger',
      version: 'v0.13.0',
      airlock_sanitized: true,
      outbound_bytes: 642,
    },
    null,
    2
  );
  const tamperedPayload = originalPayload.replace('642', '643');

  const payloadArea = document.getElementById('payload-view') as HTMLTextAreaElement | null;
  const expectedEl = document.getElementById('expected-hash');
  const actualEl = document.getElementById('actual-hash');
  const statusBadge = document.getElementById('approval-status-badge');
  const feedbackEl = document.getElementById('approval-feedback');
  const cardEl = document.getElementById('approval-card');
  const approveBtn = document.getElementById('approve-btn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('tamper-btn');
  const resetBtn = document.getElementById('reset-payload-btn');

  let expectedHash = '';
  let currentPayload = originalPayload;

  async function refreshApproval(approved = false) {
    if (!expectedHash) {
      expectedHash = await computeSha256Hex(originalPayload);
    }
    const actualHash = await computeSha256Hex(currentPayload);
    const tampered = actualHash !== expectedHash;

    if (payloadArea) payloadArea.value = currentPayload;
    if (expectedEl) expectedEl.textContent = expectedHash;
    if (actualEl) actualEl.textContent = actualHash;
    cardEl?.classList.toggle('is-tampered', tampered);

    if (tampered) {
      if (statusBadge) statusBadge.textContent = '1-BYTE 篡改熔断';
      if (feedbackEl) {
        feedbackEl.textContent =
          '熔断拦截！检测到载荷第 1 字节变化（642 → 643），SHA-256 哈希锁不匹配，已立即阻断外发并吊销本次审批令牌。';
      }
      if (approveBtn) {
        approveBtn.disabled = true;
        approveBtn.textContent = '已熔断禁止放行';
      }
    } else if (approved) {
      if (statusBadge) statusBadge.textContent = '已验签放行 ✓';
      if (feedbackEl) {
        feedbackEl.textContent = 'SHA-256 载荷哈希锁核验一致，已签署一次性放行凭据并写入本地审计日志。';
      }
      if (approveBtn) {
        approveBtn.disabled = false;
        approveBtn.textContent = '已批准放行 ✓';
      }
    } else {
      if (statusBadge) statusBadge.textContent = '等待审批';
      if (feedbackEl) {
        feedbackEl.textContent =
          '哈希一致：载荷完整未被修改，可安全批准放行或点击下方测试 1 字节篡改熔断。';
      }
      if (approveBtn) {
        approveBtn.disabled = false;
        approveBtn.textContent = '批准并签署外发 →';
      }
    }
  }

  approveBtn?.addEventListener('click', () => refreshApproval(true));
  tamperBtn?.addEventListener('click', () => {
    currentPayload = tamperedPayload;
    refreshApproval(false);
  });
  resetBtn?.addEventListener('click', () => {
    currentPayload = originalPayload;
    refreshApproval(false);
  });

  refreshApproval(false);
}

/* -------------------------------------------------------------------------- */
/* 7. GSAP ScrollTrigger Subtle Editorial Motion (Never Stuck at opacity 0)   */
/* -------------------------------------------------------------------------- */
function initScrollMotion() {
  if (prefersReducedMotion) return;

  // Keep sections always visible; animate subtle y-lift on cards/bars when entering viewport
  gsap.utils.toArray<HTMLElement>('.gb-feature-card, .gb-stat-item').forEach((el, idx) => {
    gsap.fromTo(
      el,
      { y: 16 },
      {
        y: 0,
        duration: 0.55,
        delay: (idx % 4) * 0.05,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 92%',
          once: true,
        },
      }
    );
  });

  gsap.utils.toArray<HTMLElement>('.gb-bar-fill').forEach((bar) => {
    const targetPct = bar.dataset.pct || '50';
    gsap.fromTo(
      bar,
      { width: '0%' },
      {
        width: `${targetPct}%`,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: bar,
          start: 'top 92%',
          once: true,
        },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initOrangeRibbon();
  initAgentRail();
  initPolyStrata();
  initAirlock();
  initBenchmarks();
  initInstallAndApproval();
  initScrollMotion();
});

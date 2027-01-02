import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   1. HERO CANVAS 2D: Crisp Editorial Relational Workflow Base
      (Pure white surface, flat Airtable signature color-blocks, zero neon)
   ========================================================= */
function initHeroBaseCanvas(): void {
  const canvas = document.getElementById('heroBaseCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  interface BlockNode {
    rx: number;
    ry: number;
    w: number;
    h: number;
    title: string;
    metric: string;
    bg: string;
    fg: string;
  }

  const blocks: BlockNode[] = [
    { rx: 0.05, ry: 0.14, w: 0.38, h: 0.28, title: 'PolyStrata MoE', metric: '125B · 45.5 tok/s', bg: '#fcab79', fg: '#181d26' },
    { rx: 0.56, ry: 0.12, w: 0.39, h: 0.28, title: 'Memory Wiki', metric: '95.0% LoCoMo #1', bg: '#a8d8c4', fg: '#181d26' },
    { rx: 0.05, ry: 0.58, w: 0.38, h: 0.29, title: 'Privacy Airlock', metric: 'RAM 脱敏 · 0 B', bg: '#0a2e0e', fg: '#ffffff' },
    { rx: 0.56, ry: 0.56, w: 0.39, h: 0.30, title: 'Herdr-Core L1/L2', metric: '4090 D · 399 tok/s', bg: '#f4d35e', fg: '#181d26' },
  ];

  let tick = 0;

  function drawRoundedRect(x: number, y: number, w: number, h: number, r: number): void {
    ctx!.beginPath();
    ctx!.moveTo(x + r, y);
    ctx!.arcTo(x + w, y, x + w, y + h, r);
    ctx!.arcTo(x + w, y + h, x, y + h, r);
    ctx!.arcTo(x, y + h, x, y, r);
    ctx!.arcTo(x, y, x + w, y, r);
    ctx!.closePath();
  }

  function render(isStatic = true): void {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(220, Math.round(rect.height));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    ctx.clearRect(0, 0, w, h);

    // Subtle editorial table gridlines (#eceef2)
    ctx.strokeStyle = '#eceef2';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 24; y < h; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Center hub circle (Local Machine Anchor)
    const cx = w * 0.5;
    const cy = h * 0.5;

    // Connectors from center hub to 4 relational record cards
    blocks.forEach((b, idx) => {
      const bx = (b.rx + b.w / 2) * w;
      const by = (b.ry + b.h / 2) * h;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(bx, by);
      ctx.strokeStyle = '#c8cdd6';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Travelling record pill dot
      const prog = ((tick * 0.011 + idx * 0.25) % 1);
      const px = cx + (bx - cx) * prog;
      const py = cy + (by - cy) * prog;
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fillStyle = idx % 2 === 0 ? '#aa2d00' : '#181d26';
      ctx.fill();
    });

    // Draw the 4 color-block cards
    blocks.forEach((b) => {
      const x = b.rx * w;
      const y = b.ry * h;
      const bw = b.w * w;
      const bh = b.h * h;

      drawRoundedRect(x, y, bw, bh, 10);
      ctx.fillStyle = b.bg;
      ctx.fill();

      ctx.fillStyle = b.fg;
      ctx.font = '500 13px "Inter", sans-serif';
      ctx.fillText(b.title, x + 14, y + 28);

      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.globalAlpha = 0.85;
      ctx.fillText(b.metric, x + 14, y + 52);
      ctx.globalAlpha = 1;
    });

    // Center Hub Badge
    drawRoundedRect(cx - 46, cy - 18, 92, 36, 10);
    ctx.fillStyle = '#181d26';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillText('LOCAL OS', cx - 28, cy + 4);

    if (!isStatic) {
      tick += 1;
    }
  }

  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic));
}

/* =========================================================
   2. POLYSTRATA TABBED WORKBENCH + FLAT EDITORIAL CANVAS
   ========================================================= */
interface TierSpec {
  id: string;
  modelLine: string;
  titleLine: string;
  baseSpeed: number;
  dflashSpeed: number;
  vramText: string;
  vramPct: number;
  ramText: string;
  ramPct: number;
  ctxText: string;
  ctxPct: number;
  hotCount: number;
  warmCount: number;
}

const TIERS: Record<string, TierSpec> = {
  rtx8g: {
    id: 'rtx8g',
    modelLine: 'Qwen4-35B-A3B · BasinKV 128K 稀疏卸载',
    titleLine: '消费级 8 GB 显存 · 82–94 tok/s @ 128K',
    baseSpeed: 94,
    dflashSpeed: 94,
    vramText: '7.4 / 8 GB',
    vramPct: 92,
    ramText: '14.2 / 32 GB',
    ramPct: 44,
    ctxText: '128K (-68% 显存)',
    ctxPct: 55,
    hotCount: 7,
    warmCount: 4,
  },
  rtx12g: {
    id: 'rtx12g',
    modelLine: 'Qwen3.8-Flash-Next (125B) · Claude 级本地大脑',
    titleLine: 'RTX 3060 12 GB + 64 GB RAM · 45.5 tok/s',
    baseSpeed: 45.5,
    dflashSpeed: 45.5,
    vramText: '11.3 / 12 GB',
    vramPct: 94,
    ramText: '46.8 / 64 GB',
    ramPct: 73,
    ctxText: '128K 异构协同',
    ctxPct: 62,
    hotCount: 5,
    warmCount: 6,
  },
  rtx4090d: {
    id: 'rtx4090d',
    modelLine: 'Qwen3.8-Flash-Next (125B) · BasinKV 256K',
    titleLine: 'RTX 4090 D 24 GB · 256K + DFlash2 投机解码',
    baseSpeed: 191,
    dflashSpeed: 399,
    vramText: '21.4 / 24 GB',
    vramPct: 89,
    ramText: '28.0 / 64 GB',
    ramPct: 44,
    ctxText: '256K (-74% 显存)',
    ctxPct: 100,
    hotCount: 9,
    warmCount: 3,
  },
  m5ultra: {
    id: 'm5ultra',
    modelLine: 'Apple Silicon Unified Memory · 256K',
    titleLine: 'Apple M5 Ultra · 稳定 105 tok/s @ 256K',
    baseSpeed: 105,
    dflashSpeed: 105,
    vramText: 'Unified 68 GB',
    vramPct: 70,
    ramText: '零拷贝统一内存池',
    ramPct: 58,
    ctxText: '256K 稳态带宽',
    ctxPct: 100,
    hotCount: 10,
    warmCount: 2,
  },
};

function initPolyWorkbench(): void {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('.tab-rail-btn[data-tier]'));
  const dflashSwitch = document.getElementById('dflashSwitch') as HTMLInputElement | null;
  const canvas = document.getElementById('polyEditorialCanvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') ?? null;

  let activeTier = TIERS.rtx4090d;
  let dflashOn = true;
  let shownSpeed = 399;

  function syncUI(): void {
    const speed = dflashOn ? activeTier.dflashSpeed : activeTier.baseSpeed;
    const modelLine = document.getElementById('polyModelLine');
    const titleLine = document.getElementById('polyTitleLine');
    const speedEl = document.getElementById('polySpeedDisplay');
    const vramVal = document.getElementById('pmVramVal');
    const vramBar = document.getElementById('pmVramBar');
    const ramVal = document.getElementById('pmRamVal');
    const ramBar = document.getElementById('pmRamBar');
    const ctxVal = document.getElementById('pmCtxVal');
    const ctxBar = document.getElementById('pmCtxBar');

    if (modelLine) modelLine.textContent = activeTier.modelLine;
    if (titleLine) titleLine.textContent = activeTier.titleLine;
    if (vramVal) vramVal.textContent = activeTier.vramText;
    if (vramBar) vramBar.style.width = `${activeTier.vramPct}%`;
    if (ramVal) ramVal.textContent = activeTier.ramText;
    if (ramBar) ramBar.style.width = `${activeTier.ramPct}%`;
    if (ctxVal) ctxVal.textContent = activeTier.ctxText;
    if (ctxBar) ctxBar.style.width = `${activeTier.ctxPct}%`;

    if (speedEl) {
      if (prefersReduced) {
        shownSpeed = speed;
        speedEl.textContent = Number.isInteger(speed) ? String(speed) : speed.toFixed(1);
      } else {
        const obj = { v: shownSpeed };
        gsap.to(obj, {
          v: speed,
          duration: 0.45,
          ease: 'power2.out',
          onUpdate: () => {
            shownSpeed = obj.v;
            speedEl.textContent = Number.isInteger(speed) ? String(Math.round(obj.v)) : obj.v.toFixed(1);
          },
        });
      }
    }

    btns.forEach((b) => {
      const on = b.dataset.tier === activeTier.id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
  }

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      if (b.dataset.tier && TIERS[b.dataset.tier]) {
        activeTier = TIERS[b.dataset.tier];
        syncUI();
      }
    });
  });

  dflashSwitch?.addEventListener('change', () => {
    dflashOn = dflashSwitch.checked;
    syncUI();
  });

  syncUI();

  if (canvas && ctx) {
    let f = 0;
    const draw = (isStatic = true): void => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(300, Math.round(rect.width));
      const h = Math.max(210, Math.round(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      ctx.clearRect(0, 0, w, h);

      const rows = [
        { y: 20, label: 'HOT · GPU VRAM', color: '#181d26', active: activeTier.hotCount },
        { y: 78, label: 'WARM · SYSTEM RAM', color: '#aa2d00', active: activeTier.warmCount },
        { y: 136, label: 'COLD · NVMe ZERO-STALL', color: '#0a2e0e', active: 3 },
      ];

      rows.forEach((row, rIdx) => {
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#dddddd';
        ctx.lineWidth = 1;
        ctx.fillRect(14, row.y, w - 28, 46);
        ctx.strokeRect(14, row.y, w - 28, 46);

        ctx.font = '500 10.5px "JetBrains Mono", monospace';
        ctx.fillStyle = '#41454d';
        ctx.fillText(row.label, 24, row.y + 15);

        const total = 12;
        const availW = w - 48;
        const cellW = (availW - (total - 1) * 6) / total;
        const activePulse = Math.floor((f * (dflashOn && activeTier.id === 'rtx4090d' ? 0.22 : 0.1) + rIdx * 3) % Math.max(1, row.active));

        for (let i = 0; i < total; i++) {
          const filled = i < row.active;
          const hot = filled && i === activePulse;
          ctx.fillStyle = hot ? '#d9a441' : filled ? row.color : '#e0e2e6';
          ctx.fillRect(24 + i * (cellW + 6), row.y + 22, Math.max(6, cellW), 16);
        }
      });

      // BasinKV Editorial Curve
      ctx.font = '500 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = '#1b61c9';
      ctx.fillText(`BASINKV SPARSE ATTENTION · ${activeTier.ctxText}`, 16, h - 46);

      ctx.beginPath();
      const base = h - 14;
      const span = w - 32;
      for (let x = 0; x <= span; x += 6) {
        const u = x / span;
        const ripple = Math.sin(u * Math.PI * 6 + f * 0.04) * 3;
        const yVal = base - (8 + Math.exp(-Math.pow((u - 0.1) * 6, 2)) * 22 + Math.exp(-Math.pow((u - 0.9) * 6, 2)) * 20 + ripple * 0.5);
        if (x === 0) ctx.moveTo(16 + x, yVal);
        else ctx.lineTo(16 + x, yVal);
      }
      ctx.strokeStyle = '#1b61c9';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (!isStatic) {
        f += 1;
      }
    };
    mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic));
  }
}

/* =========================================================
   3. PRIVACY AIRLOCK + AIR-GAP 0 B + 24 GB MEMORY DECOMPRESS
   ========================================================= */
const SCENARIOS: Record<string, { local: string; cloud: string; restored: string; bytes: string }> = {
  apikey: {
    local: '初始化结算 Webhook，凭据 <span class="at-secret">sk_live_98fA4c2E7xQ91mZ0</span>，切勿写入日志。',
    cloud: '初始化结算 Webhook，凭据 <span class="at-mask">[RAM_TOKEN_KEY_01]</span>，切勿写入日志。',
    restored: '已生成本地安全脚本并原位还原 <span class="at-restore">sk_live_98fA4c2E7xQ91mZ0</span>（仅驻留易失内存）。',
    bytes: '142 B (密钥已脱敏)',
  },
  ip: {
    local: '诊断内网从库同步延迟，目标地址 <span class="at-secret">10.24.8.19:5432</span>。',
    cloud: '诊断内网从库同步延迟，目标地址 <span class="at-mask">[RAM_PRIVATE_IP_A]:5432</span>。',
    restored: '定位到 WAL 槽位堆积，已还原内网目标 <span class="at-restore">10.24.8.19:5432</span> 待执行。',
    bytes: '126 B (内网 IP 已脱敏)',
  },
  project: {
    local: '为 <span class="at-secret">Project-Helios</span> 整理 Q4 预算 <span class="at-secret">¥4,820 万</span> 评审提纲。',
    cloud: '为 <span class="at-mask">[RAM_ENTITY_09]</span> 整理 Q4 预算 <span class="at-mask">[RAM_AMOUNT_02]</span> 评审提纲。',
    restored: '评审提纲已写入本机 Memory Wiki，原位还原 <span class="at-restore">Project-Helios</span> 与 <span class="at-restore">¥4,820 万</span>。',
    bytes: '134 B (机密代号已脱敏)',
  },
};

function initAirlockAndMemory(): void {
  const scBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.scenario-btn[data-sc]'));
  const airgapBtn = document.getElementById('airgapToggle');
  const container = document.getElementById('airlockContainer');
  const agHead = document.getElementById('agStatusHead');
  const agSub = document.getElementById('agStatusSub');
  const inspBadge = document.getElementById('inspBadge');
  const inspBytes = document.getElementById('inspBytes');
  const laneLocal = document.getElementById('laneLocal');
  const laneCloud = document.getElementById('laneCloud');
  const laneCloudTitle = document.getElementById('laneCloudTitle');
  const laneRestored = document.getElementById('laneRestored');
  const arrow1 = document.getElementById('inspArrow1');
  const arrow2 = document.getElementById('inspArrow2');
  const fpStates = Array.from(document.querySelectorAll<HTMLElement>('[data-fp-state]'));

  let activeSc = 'apikey';
  let airgap = false;

  function render(): void {
    const s = SCENARIOS[activeSc];
    if (!s) return;
    if (laneLocal) laneLocal.innerHTML = s.local;

    if (airgap) {
      container?.classList.add('is-airgap');
      airgapBtn?.setAttribute('aria-pressed', 'true');
      if (airgapBtn) airgapBtn.textContent = '已锁 0 B · 解除硬锁';
      if (agHead) agHead.textContent = 'Air-Gap 0 B 硬锁已激活';
      if (agSub) agSub.textContent = '四进程公网出站归零 0 B · 全本地 PolyStrata 接管';
      inspBadge?.classList.add('is-blocked');
      if (inspBadge) inspBadge.textContent = 'AIR-GAP HARD LOCK · 0 B EGRESS';
      if (inspBytes) inspBytes.textContent = '0 B (硬阻断)';
      laneCloud?.classList.add('is-severed');
      if (laneCloudTitle) laneCloudTitle.textContent = '2. 公网出站通道（已硬阻断 · 0 B）';
      if (laneCloud) laneCloud.innerHTML = '[BLOCKED · 0 B] 所有公网 Socket 已被内核级阻断，请求由本地 PolyStrata 125B 闭环处理。';
      arrow1?.classList.add('is-severed');
      arrow2?.classList.add('is-severed');
      if (arrow1) arrow1.textContent = '✕ 公网阻断 · 零字节外泄';
      if (arrow2) arrow2.textContent = '↓ 本机 PolyStrata 本地推理返回';
      if (laneRestored) laneRestored.innerHTML = s.restored;
      fpStates.forEach((el) => (el.textContent = '0 B · 离线硬锁'));
    } else {
      container?.classList.remove('is-airgap');
      airgapBtn?.setAttribute('aria-pressed', 'false');
      if (airgapBtn) airgapBtn.textContent = '开启 Air-Gap 0 B 硬锁';
      if (agHead) agHead.textContent = '隐私气闸运行中';
      if (agSub) agSub.textContent = '仅脱敏占位符出站 · 原词驻留易失 RAM';
      inspBadge?.classList.remove('is-blocked');
      if (inspBadge) inspBadge.textContent = '易失 RAM 双向脱敏 · 0.4ms';
      if (inspBytes) inspBytes.textContent = s.bytes;
      laneCloud?.classList.remove('is-severed');
      if (laneCloudTitle) laneCloudTitle.textContent = '2. 云端出站载荷（所有敏感实体已抹除）';
      if (laneCloud) laneCloud.innerHTML = s.cloud;
      arrow1?.classList.remove('is-severed');
      arrow2?.classList.remove('is-severed');
      if (arrow1) arrow1.textContent = '↓ RAM 易失映射替换占位符（原词零落盘）';
      if (arrow2) arrow2.textContent = '↓ SSE 流式返回 · 毫秒级原位还原';
      if (laneRestored) laneRestored.innerHTML = s.restored;
      const defs = ['RAM 脱敏中', '本地 127.0.0.1', '纯文离线', 'Open Kitchen'];
      fpStates.forEach((el, i) => (el.textContent = defs[i] || '本地就绪'));
    }

    scBtns.forEach((b) => {
      const on = b.dataset.sc === activeSc;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
  }

  scBtns.forEach((b) => {
    b.addEventListener('click', () => {
      if (b.dataset.sc) {
        activeSc = b.dataset.sc;
        render();
      }
    });
  });

  airgapBtn?.addEventListener('click', () => {
    airgap = !airgap;
    render();
  });

  // Safe Memory Decompress
  const decompBtn = document.getElementById('safeDecompressBtn');
  let trimmed = false;
  decompBtn?.addEventListener('click', () => {
    trimmed = !trimmed;
    const t2 = document.getElementById('mgT2');
    const t4 = document.getElementById('mgT4');
    const sum = document.getElementById('mgSummary');
    if (trimmed) {
      if (t2) t2.textContent = '5.1 GB';
      if (t4) t4.textContent = '0.9 GB';
      if (sum) sum.textContent = '已安全减压至 14.5 / 24.0 GB · Tier 1 活跃 Agent 零中断';
      decompBtn.textContent = '恢复满载视图';
    } else {
      if (t2) t2.textContent = '8.2 GB';
      if (t4) t4.textContent = '5.4 GB';
      if (sum) sum.textContent = '总占用 22.1 / 24.0 GB · 活跃 Agent 保护锁定';
      decompBtn.textContent = '一键安全减压';
    }
  });

  render();
}

/* =========================================================
   4. BENCHMARKS (PRICING DIALECT PILLS + 6 HARDWARE TIERS)
   ========================================================= */
const HW_BENCHMARKS = [
  { hw: 'Mac 16 GB', vendor: 'mac', model: 'Spark-X2.6-4B Q4_K_M', tok: 41, score: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { hw: 'Mac 24 GB', vendor: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'Mac 32 GB', vendor: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', tok: 30, score: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 8 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 50, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 12 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 68, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 24 GB + 64 GB', vendor: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6', top: true },
];

function initBenchmarks(): void {
  const host = document.getElementById('hardwareRowsContainer');
  const pills = Array.from(document.querySelectorAll<HTMLButtonElement>('.btn-pricing-pill[data-vendor]'));
  if (!host) return;

  function render(vendor: string): void {
    const list = vendor === 'all' ? HW_BENCHMARKS : HW_BENCHMARKS.filter((x) => x.vendor === vendor);
    host!.innerHTML = list
      .map((item) => {
        const w = Math.min(100, Math.round((item.tok / 130) * 100));
        return `
          <div class="pt-data-row ${item.top ? 'is-top' : ''}">
            <span class="pt-hw">${item.hw}</span>
            <span class="pt-model">${item.model}</span>
            <div class="pt-tok-wrap">
              <span class="pt-tok-num">${item.tok} tok/s</span>
              <div class="pt-mini-track"><div class="pt-mini-fill" style="width:${w}%"></div></div>
            </div>
            <span class="pt-score">${item.score.toFixed(1)}</span>
            <span><span class="pt-tier-chip">${item.tier}</span></span>
          </div>
        `;
      })
      .join('');
  }

  pills.forEach((p) => {
    p.addEventListener('click', () => {
      pills.forEach((btn) => {
        const on = btn === p;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', String(on));
      });
      render(p.dataset.vendor || 'all');
    });
  });

  render('all');
}

/* =========================================================
   5. INSTALLER + ED25519 DRY-RUN + SHA-256 HASH-LOCK
   ========================================================= */
const PLATFORMS: Record<string, { note: string; cmd: string }> = {
  macos: {
    note: 'macOS Apple Silicon (.dmg) · 免 sudo · 升级保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    note: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    note: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 与 Ed25519',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    note: 'Android (.apk) + iOS TestFlight · 移动伴随端',
    cmd: '# 打开 https://lingerx.oldwinter.top 获取签名 Android .apk 或 iOS TestFlight 邀请',
  },
};

function initInstall(): void {
  const pBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.plat-btn[data-plat]'));
  const noteEl = document.getElementById('atPlatNote');
  const cmdEl = document.getElementById('atCmdPre');
  const copyBtn = document.getElementById('atCopyBtn');
  const dryBtn = document.getElementById('atDryRunBtn');
  const dryOut = document.getElementById('atDryRunOut');

  pBtns.forEach((b) => {
    b.addEventListener('click', () => {
      const k = b.dataset.plat || 'macos';
      pBtns.forEach((x) => {
        const on = x === b;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-selected', String(on));
      });
      if (PLATFORMS[k] && noteEl && cmdEl) {
        noteEl.textContent = PLATFORMS[k].note;
        cmdEl.textContent = PLATFORMS[k].cmd;
      }
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(cmdEl?.textContent || '');
    } catch {
      // ignore in headless
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => (copyBtn.textContent = '复制命令'), 1600);
  });

  let timer: number | null = null;
  dryBtn?.addEventListener('click', () => {
    if (!dryOut) return;
    if (timer) window.clearInterval(timer);
    const seq = [
      '<div>$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh</div>',
      '<div class="dr-muted">[1/4] Resolving release v0.13.0 via Cloudflare Worker Edge...</div>',
      '<div class="dr-ok">[2/4] Ed25519 key verified: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c</div>',
      '<div class="dr-ok">[3/4] SHA-256 package digest matched (Fail-Closed PASS)</div>',
      '<div class="dr-ok">[4/4] DRY-RUN OK · 0 files changed · ~/.lingerx safe to preserve</div>',
    ];
    dryOut.innerHTML = '';
    let i = 0;
    const next = (): void => {
      if (i < seq.length) {
        dryOut.innerHTML += seq[i++];
      } else if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    };
    next();
    timer = window.setInterval(next, prefersReduced ? 30 : 260);
  });

  // SHA-256 Payload Hash-Lock
  const panel = document.getElementById('atApprovalPanel');
  const badge = document.getElementById('atApprBadge');
  const payloadBox = document.getElementById('atPayloadBox');
  const liveHash = document.getElementById('atLiveHash');
  const msg = document.getElementById('atApprMsg');
  const approveBtn = document.getElementById('atApproveBtn');
  const tamperBtn = document.getElementById('atTamperBtn');
  const resetBtn = document.getElementById('atResetBtn');

  const CLEAN_JSON = `{
  "target": "github.release.publish",
  "version": "v0.13.0",
  "signed_by": "Ed25519-Fail-Closed",
  "airlock_secrets_stripped": true
}`;
  const TAMPER_JSON = `{
  "target": "github.release.publish",
  "version": "v0.13.9",
  "signed_by": "Ed25519-Fail-Closed",
  "airlock_secrets_stripped": true
}`;
  const CLEAN_HASH = '6c8d1e4a9b20f73c5d8a14e2f90b6c31a7d4e8b52c91f0a63e7b4d28c10a9f5e';
  const TAMPER_HASH = 'd4f9208e1a6c3b75f2094e8c1d7a5b32e6c094f8a1d3b72e5c4908a6f1d2e3c7';

  let tampered = false;

  function reset(): void {
    tampered = false;
    panel?.classList.remove('is-approved', 'is-tampered');
    if (badge) badge.textContent = '等待审批';
    if (payloadBox) payloadBox.textContent = CLEAN_JSON;
    if (liveHash) liveHash.textContent = CLEAN_HASH;
    if (msg) msg.textContent = '载荷哈希完全匹配（256/256 bits）— 可批准放行，或点击右侧模拟 1-Byte 篡改熔断。';
  }

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      if (msg) msg.textContent = '拒绝放行！哈希锁处于 Fail-Closed 熔断状态，请先重置载荷。';
      return;
    }
    panel?.classList.remove('is-tampered');
    panel?.classList.add('is-approved');
    if (badge) badge.textContent = '已批准放行 ✓';
    if (msg) msg.textContent = 'SHA-256 哈希锁校验通过，已签发本次外发授权并记入本地审计流。';
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    panel?.classList.remove('is-approved');
    panel?.classList.add('is-tampered');
    if (badge) badge.textContent = '1-BYTE 篡改 · 熔断';
    if (payloadBox) payloadBox.textContent = TAMPER_JSON;
    if (liveHash) liveHash.textContent = TAMPER_HASH;
    if (msg) msg.textContent = '熔断生效！载荷第 52 字节 ("0" → "9") 发生篡改，SHA-256 摘要失配，已阻断外发。';
  });

  resetBtn?.addEventListener('click', reset);
}

/* =========================================================
   6. SUBTLE EDITORIAL GSAP SCROLL MOTION (Zero opacity-0 traps)
   ========================================================= */
function initMotion(): void {
  if (prefersReduced) return;

  gsap.utils.toArray<HTMLElement>('.reveal-block').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 18 },
      {
        y: 0,
        duration: 0.55,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });

  gsap.utils.toArray<HTMLElement>('.ed-fill[data-pct]').forEach((bar) => {
    const pct = bar.dataset.pct || '50';
    gsap.fromTo(
      bar,
      { width: '10%' },
      {
        width: `${pct}%`,
        duration: 0.85,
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
  initHeroBaseCanvas();
  initPolyWorkbench();
  initAirlockAndMemory();
  initBenchmarks();
  initInstall();
  initMotion();
});

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. Mobile Menu */
const cbBurger = document.getElementById('cb-burger');
const cbDrawer = document.getElementById('cb-mobile-drawer');
if (cbBurger && cbDrawer) {
  cbBurger.addEventListener('click', () => {
    const hidden = cbDrawer.hasAttribute('hidden');
    if (hidden) {
      cbDrawer.removeAttribute('hidden');
      cbBurger.setAttribute('aria-expanded', 'true');
    } else {
      cbDrawer.setAttribute('hidden', '');
      cbBurger.setAttribute('aria-expanded', 'false');
    }
  });
  cbDrawer.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      cbDrawer.setAttribute('hidden', '');
      cbBurger.setAttribute('aria-expanded', 'false');
    })
  );
}

/* 2. Hero Institutional Sparkline Canvas (Coinbase Blue #0052ff + Semantic Up #05b169) */
function initCbHeroCanvas(): void {
  const canvas = document.getElementById('cb-hero-canvas') as HTMLCanvasElement | null;
  const tpsEl = document.getElementById('cb-hero-tps');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(280, Math.floor(rect.width * dpr));
    canvas.height = Math.max(110, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const pts = Array.from({ length: 42 }, (_, i) => 0.45 + 0.25 * Math.sin(i * 0.35) + (i / 42) * 0.2);
  let tick = 0;

  const draw = (isStatic = true) => {
    const w = canvas.clientWidth || 440;
    const h = canvas.clientHeight || 136;
    ctx.clearRect(0, 0, w, h);

    if (!prefersReducedMotion && tick % 8 === 0) {
      pts.shift();
      const next = 0.62 + 0.22 * Math.sin(tick * 0.06) + (Math.random() - 0.5) * 0.08;
      pts.push(Math.max(0.2, Math.min(0.92, next)));
      if (tpsEl && tick % 24 === 0) {
        tpsEl.textContent = (186 + next * 14).toFixed(1);
      }
    }

    // Subtle horizontal price/throughput rules
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let y = 26; y < h; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Smooth Coinbase Blue curve
    ctx.beginPath();
    pts.forEach((v, i) => {
      const x = (i / (pts.length - 1)) * (w - 20) + 10;
      const y = h - 14 - v * (h - 30);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#0052ff';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    const lastX = w - 10;
    const lastY = h - 14 - pts[pts.length - 1] * (h - 30);

    // Subtle blue wash beneath line
    ctx.lineTo(lastX, h);
    ctx.lineTo(10, h);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(0, 82, 255, 0.25)');
    grad.addColorStop(1, 'rgba(0, 82, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Live terminal dot
    ctx.fillStyle = '#05b169';
    ctx.beginPath();
    ctx.arc(lastX, lastY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    if (!isStatic) {
      tick++;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}
initCbHeroCanvas();

/* 3. Pillar 1: PolyStrata Portfolio & BasinKV Visualizer (#polystrata) */
interface CbTier {
  id: string;
  kicker: string;
  tps: number;
  boostTps?: number;
  range: string;
  boostRange?: string;
  vram: string;
  ram: string;
  nvme: string;
  kv: string;
  canDflash: boolean;
  hotShare: number;
  warmShare: number;
}

const CB_TIERS: Record<string, CbTier> = {
  gpu8: {
    id: 'gpu8',
    kicker: 'QWEN4-35B-A3B · 128K BASINKV',
    tps: 88.4,
    range: '实测区间：82–94 tok/s @ 128K · 云端费用 ¥0.00',
    vram: '6.8 / 8.0 GB',
    ram: '14.2 GB',
    nvme: '0 ms 阻塞',
    kv: '省 76% KV',
    canDflash: false,
    hotShare: 0.44,
    warmShare: 0.36,
  },
  gpu12: {
    id: 'gpu12',
    kicker: 'QWEN3.8-FLASH-NEXT 125B · RTX 3060 12 GB',
    tps: 45.5,
    range: '实测稳定：45.5 tok/s · 125B Claude 级本地模型',
    vram: '10.9 / 12.0 GB',
    ram: '46.4 / 64.0 GB',
    nvme: '按需异步 DMA',
    kv: '省 79% KV',
    canDflash: false,
    hotShare: 0.3,
    warmShare: 0.48,
  },
  gpu24: {
    id: 'gpu24',
    kicker: 'RTX 4090 D 24 GB · 256K + DFLASH2',
    tps: 191.0,
    boostTps: 399.0,
    range: '常规实测：131–191 tok/s @ 256K 上下文',
    boostRange: 'DFlash2 投机解码峰值：399 tok/s @ 256K',
    vram: '21.8 / 24.0 GB',
    ram: '28.5 / 64.0 GB',
    nvme: '极速热命中',
    kv: '省 84% KV',
    canDflash: true,
    hotShare: 0.68,
    warmShare: 0.24,
  },
  m5: {
    id: 'm5',
    kicker: 'APPLE M5 ULTRA · UNIFIED MEMORY 256K',
    tps: 105.0,
    range: '实测稳定：105 tok/s @ 256K 统一内存架构',
    vram: '统一高带宽池',
    ram: '零 PCIe 拷贝',
    nvme: '0 回落驻留',
    kv: '省 82% KV',
    canDflash: false,
    hotShare: 0.75,
    warmShare: 0.2,
  },
};

let cbTierKey = 'gpu8';
let cbDflash = false;
const cbAnimNum = { tps: 88.4 };

const cbKicker = document.getElementById('cb-poly-kicker');
const cbTpsEl = document.getElementById('cb-poly-tps');
const cbRangeEl = document.getElementById('cb-poly-range');
const cbAllocVram = document.getElementById('cb-alloc-vram');
const cbAllocRam = document.getElementById('cb-alloc-ram');
const cbAllocNvme = document.getElementById('cb-alloc-nvme');
const cbAllocKv = document.getElementById('cb-alloc-kv');
const cbDflashBtn = document.getElementById('cb-dflash-btn') as HTMLButtonElement | null;

function applyCbTier(id: string): void {
  const tier = CB_TIERS[id] || CB_TIERS.gpu8;
  cbTierKey = tier.id;
  if (!tier.canDflash) cbDflash = false;
  const target = cbDflash && tier.boostTps ? tier.boostTps : tier.tps;

  if (cbKicker) cbKicker.textContent = tier.kicker;
  if (cbRangeEl) cbRangeEl.textContent = cbDflash && tier.boostRange ? tier.boostRange : tier.range;
  if (cbAllocVram) cbAllocVram.textContent = tier.vram;
  if (cbAllocRam) cbAllocRam.textContent = tier.ram;
  if (cbAllocNvme) cbAllocNvme.textContent = tier.nvme;
  if (cbAllocKv) cbAllocKv.textContent = tier.kv;

  if (cbDflashBtn) {
    cbDflashBtn.textContent = tier.canDflash
      ? cbDflash
        ? 'DFlash2 已开启 · 399 tok/s'
        : '开启 DFlash2 投机解码'
      : '切至 4090 D 启用 DFlash2';
  }

  if (prefersReducedMotion) {
    cbAnimNum.tps = target;
    if (cbTpsEl) cbTpsEl.textContent = target.toFixed(1);
  } else {
    gsap.to(cbAnimNum, {
      tps: target,
      duration: 0.5,
      ease: 'power2.out',
      onUpdate: () => {
        if (cbTpsEl) cbTpsEl.textContent = cbAnimNum.tps.toFixed(1);
      },
    });
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-cb-tier]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.cbTier || 'gpu8';
    document.querySelectorAll('[data-cb-tier]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-checked', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-checked', 'true');
    if (id === 'gpu24') cbDflash = true;
    applyCbTier(id);
  });
});

cbDflashBtn?.addEventListener('click', () => {
  if (!CB_TIERS[cbTierKey].canDflash) {
    document.querySelector<HTMLButtonElement>('[data-cb-tier="gpu24"]')?.click();
    return;
  }
  cbDflash = !cbDflash;
  applyCbTier(cbTierKey);
});

function initCbPolyCanvas(): void {
  const canvas = document.getElementById('cb-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(280, Math.floor(rect.width * dpr));
    canvas.height = Math.max(180, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let tick = 0;
  const draw = (isStatic = true) => {
    const w = canvas.clientWidth || 540;
    const h = canvas.clientHeight || 230;
    ctx.clearRect(0, 0, w, h);

    const tier = CB_TIERS[cbTierKey];
    const padX = 24;

    // Top stacked horizontal allocation bar (Hot VRAM / Warm RAM / Cold NVMe)
    const barY = 26;
    const barH = 18;
    const barW = w - padX * 2;
    const hotW = barW * tier.hotShare;
    const warmW = barW * tier.warmShare;
    const coldW = Math.max(0, barW - hotW - warmW);

    ctx.fillStyle = '#0052ff';
    ctx.fillRect(padX, barY, hotW, barH);
    ctx.fillStyle = '#0a0b0d';
    ctx.fillRect(padX + hotW + 2, barY, Math.max(0, warmW - 2), barH);
    ctx.fillStyle = '#a8b8cc';
    ctx.fillRect(padX + hotW + warmW + 2, barY, Math.max(0, coldW - 2), barH);

    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillStyle = '#5b616e';
    ctx.fillText('HOT: GPU VRAM (Blue)  ·  WARM: RAM (Ink)  ·  COLD: NVMe', padX, 18);

    // BasinKV Sparse Curve vs Dense KV baseline
    const topY = 74;
    const botY = h - 22;
    const chartH = botY - topY;

    ctx.strokeStyle = '#dee1e6';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, botY);
    ctx.lineTo(w - padX, botY);
    ctx.stroke();

    // Dense KV reference
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#a8acb3';
    ctx.beginPath();
    ctx.moveTo(padX, botY - 8);
    ctx.lineTo(w - padX, topY + 6);
    ctx.stroke();
    ctx.restore();

    // BasinKV Sparse Curve (#0052ff)
    ctx.strokeStyle = '#0052ff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    const steps = 44;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = padX + u * (w - padX * 2);
      const yNorm = Math.exp(-u * 7.5) * 0.62 + Math.exp(-(1 - u) * 6.5) * 0.72 + 0.14 + Math.sin(u * 12 + tick * 0.04) * 0.025;
      const y = botY - Math.min(0.92, yNorm) * chartH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Soft fill
    ctx.lineTo(w - padX, botY);
    ctx.lineTo(padX, botY);
    ctx.closePath();
    ctx.fillStyle = 'rgba(0, 82, 255, 0.08)';
    ctx.fill();

    ctx.fillStyle = '#05b169';
    ctx.fillText(`BASINKV SPARSE SAVINGS: ${tier.kv}`, padX, topY + 6);

    if (!isStatic) {
      tick++;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}
applyCbTier('gpu8');
initCbPolyCanvas();

/* 4. 24 GB RAM Safe Relief */
const cbRamBtn = document.getElementById('cb-ram-btn');
const cbRamCopy = document.getElementById('cb-ram-copy');
let cbRamFreed = false;
cbRamBtn?.addEventListener('click', () => {
  cbRamFreed = !cbRamFreed;
  if (cbRamCopy) {
    cbRamCopy.innerHTML = cbRamFreed
      ? '已安全释放 <strong>3.4 GB</strong> 闲置缓冲，当前占用 <strong>15.2 / 24.0 GB</strong>；活跃 Claude Code / Codex / Pi / Antigravity 会话零中断。'
      : 'L1 桌面壳热升级不杀活跃 Agent，L2 意外重启断点续跑，内置 Herdr-Core WebGL 分屏终端与 Diff 视图。当前 24 GB 四级归因占用 <strong>18.6 GB</strong>。';
  }
  if (cbRamBtn) {
    cbRamBtn.textContent = cbRamFreed ? '恢复满载模拟 →' : '一键安全减压（不杀活跃 Agent） →';
  }
});

/* 5. Pillar 3: Privacy Airlock Dark Sandbox (#airlock) */
const CB_SCENES = [
  {
    raw: `检查核心节点 <span class="cb-tok-raw">10.24.8.19</span> 的账本同步延迟，\n凭据 <span class="cb-tok-raw">sk-live-94f8e2c1a07b</span> 仅用于本次排查，\n隔离 <span class="cb-tok-raw">Project-Helios</span> 生产上下文。`,
    san: `检查核心节点 <span class="cb-tok-mask">{{LX_IP_01}}</span> 的账本同步延迟，\n凭据 <span class="cb-tok-mask">{{LX_KEY_02}}</span> 仅用于本次排查，\n隔离 <span class="cb-tok-mask">{{LX_PROJECT_03}}</span> 生产上下文。`,
    res: `已定位延迟根因：节点 <span class="cb-tok-ok">10.24.8.19</span> 重试退避异常。\n已使用 <span class="cb-tok-ok">sk-live-94f8e2c1a07b</span> 确认恢复，\n<span class="cb-tok-ok">Project-Helios</span> 零明文离机。`,
    bytes: '1,428 B',
  },
  {
    raw: `访问内网控制台 <span class="cb-tok-raw">https://ops.10.24.8.19:8443</span>，\n代填金库凭据 <span class="cb-tok-raw">vault://custody-admin</span> 完成\n<span class="cb-tok-raw">Mercury-v4</span> 灰度发布。`,
    san: `访问内网控制台 <span class="cb-tok-mask">{{LX_URL_01}}</span>，\n代填金库凭据 <span class="cb-tok-mask">{{LX_FILL_NOT_REVEAL_02}}</span> 完成\n<span class="cb-tok-mask">{{LX_APP_03}}</span> 灰度发布。`,
    res: `Fill-Not-Reveal 已代填 <span class="cb-tok-ok">vault://custody-admin</span>，\n<span class="cb-tok-ok">Mercury-v4</span> 已在 <span class="cb-tok-ok">https://ops.10.24.8.19:8443</span> 通过验收，\nBrowser Open Kitchen 全程可 Take Over。`,
    bytes: '1,210 B',
  },
  {
    raw: `核对 <span class="cb-tok-raw">Q4-Apex-Audit</span> 会议纪要与\n<span class="cb-tok-raw">pg://10.24.8.19/ledger_2026</span> 资金表，\n易失令牌 <span class="cb-tok-raw">lx_pat_77c091df2a</span> 会后立即销毁。`,
    san: `核对 <span class="cb-tok-mask">{{LX_AUDIT_01}}</span> 会议纪要与\n<span class="cb-tok-mask">{{LX_DSN_02}}</span> 资金表，\n易失令牌 <span class="cb-tok-mask">{{LX_PAT_03}}</span> 会后立即销毁。`,
    res: `<span class="cb-tok-ok">Q4-Apex-Audit</span> 差异已归档至本机 Memory Wiki。\n<span class="cb-tok-ok">pg://10.24.8.19/ledger_2026</span> 校验通过，\n<span class="cb-tok-ok">lx_pat_77c091df2a</span> 已从易失 RAM 清零。`,
    bytes: '1,564 B',
  },
];

let cbScene = 0;
let cbAirGap = false;

const cbAlRaw = document.getElementById('cb-al-raw');
const cbAlSan = document.getElementById('cb-al-san');
const cbAlRes = document.getElementById('cb-al-res');
const cbMidKicker = document.getElementById('cb-al-mid-kicker');
const cbMidState = document.getElementById('cb-al-mid-state');
const cbResState = document.getElementById('cb-al-res-state');
const cbAirgapBtn = document.getElementById('cb-airgap-btn');
const cbAirgapLbl = document.getElementById('cb-airgap-lbl');
const cbEgressTotal = document.getElementById('cb-egress-total');

function renderCbAirlock(): void {
  const sc = CB_SCENES[cbScene];
  if (cbAlRaw) cbAlRaw.innerHTML = sc.raw;
  if (cbAlRes) cbAlRes.innerHTML = sc.res;

  if (cbAirGap) {
    if (cbAlSan) {
      cbAlSan.innerHTML = `<span class="cb-tok-raw">[AIR-GAP 0 B 硬锁已激活]</span>\n全部 4 个核心进程切断公网出站：\n• lingerx-airlockd  -> 0 B\n• lingerx-browserd  -> 0 B\n• 自动切换至本地 PolyStrata 125B 直推。`;
    }
    if (cbMidKicker) cbMidKicker.textContent = '02 · EGRESS DENIED (0 B)';
    if (cbMidState) {
      cbMidState.textContent = '公网通道已硬阻断';
      cbMidState.className = 'cb-num-sm cb-down';
    }
    if (cbResState) cbResState.textContent = '本地引擎直出';
    cbAirgapBtn?.setAttribute('aria-pressed', 'true');
    if (cbAirgapLbl) cbAirgapLbl.textContent = 'Air-Gap 0 B 已锁定（点击解除）';
    if (cbEgressTotal) cbEgressTotal.textContent = '0 B';
  } else {
    if (cbAlSan) cbAlSan.innerHTML = sc.san;
    if (cbMidKicker) cbMidKicker.textContent = '02 · SANITIZED EGRESS';
    if (cbMidState) {
      cbMidState.textContent = '0 B 明文泄露';
      cbMidState.className = 'cb-num-sm cb-up';
    }
    if (cbResState) cbResState.textContent = '0.4 ms 原位还原';
    cbAirgapBtn?.setAttribute('aria-pressed', 'false');
    if (cbAirgapLbl) cbAirgapLbl.textContent = '开启 Air-Gap 0 B 纯本地硬锁';
    if (cbEgressTotal) cbEgressTotal.textContent = sc.bytes;
  }

  document.querySelectorAll<HTMLElement>('#cb-audit-rows .cb-ld-row').forEach((row, idx) => {
    const status = row.children[1];
    const bytes = row.children[2];
    if (!status || !bytes) return;
    if (row.dataset.kind === 'cloud' && idx < 2) {
      if (cbAirGap) {
        status.textContent = 'Air-Gap 硬阻断';
        status.className = 'cb-num-sm cb-down';
        bytes.textContent = '0 B';
      } else {
        status.textContent = idx === 0 ? '易失脱敏放行' : 'Fill-Not-Reveal';
        status.className = 'cb-num-sm cb-up';
        bytes.textContent = idx === 0 ? '1,180 B' : '248 B';
      }
    }
  });
}

document.querySelectorAll<HTMLButtonElement>('[data-cb-scene]').forEach((btn) => {
  btn.addEventListener('click', () => {
    cbScene = Number(btn.dataset.cbScene || 0);
    document.querySelectorAll('[data-cb-scene]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    renderCbAirlock();
  });
});

cbAirgapBtn?.addEventListener('click', () => {
  cbAirGap = !cbAirGap;
  renderCbAirlock();
});
renderCbAirlock();

/* 6. Benchmarks: 6 Consumer Hardware Asset Rows (#benchmarks) */
const CB_HW = [
  { code: 'M16', plat: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: '41 tok/s', score: '31.5', tier: '≈ Gemini 2.5 Pro', blue: false },
  { code: 'M24', plat: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: '29.9 tok/s', score: '53.4', tier: '≈ Claude Sonnet 4.6', blue: false },
  { code: 'M32', plat: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: '30 tok/s', score: '54.2', tier: '≈ Claude Sonnet 4.6', blue: false },
  { code: 'N08', plat: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: '50 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6', blue: false },
  { code: 'N12', plat: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: '68 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6', blue: false },
  { code: 'N24', plat: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: '128.5 tok/s', score: '58.8', tier: '≈ Claude Opus 4.6', blue: true },
];

const cbHwRows = document.getElementById('cb-hw-rows');
function renderCbHw(filter: string): void {
  if (!cbHwRows) return;
  const rows = CB_HW.filter((r) => filter === 'all' || r.plat === filter);
  cbHwRows.innerHTML = rows
    .map(
      (r) => `
      <div class="cb-hw-row">
        <div class="cb-hw-cell">
          <span class="cb-asset-circle ${r.blue ? 'is-primary' : ''}">${r.code}</span>
          <div>
            <strong>${r.name}</strong>
            <span>${r.model}</span>
          </div>
        </div>
        <div class="cb-num-display t-right">${r.tps}</div>
        <div class="cb-num-display t-right">${r.score}</div>
        <div class="cb-num-sm cb-up t-right">${r.tier}</div>
      </div>`
    )
    .join('');
}

document.querySelectorAll<HTMLButtonElement>('[data-cb-hw]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.cbHw || 'all';
    document.querySelectorAll('[data-cb-hw]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    renderCbHw(f);
  });
});
renderCbHw('all');

/* 7. Pillar 5: Installer + LINGERX_DRY_RUN=1 + SHA-256 Approval Card */
const CB_OS: Record<string, { meta: string; cmd: string; dry: string }> = {
  macos: {
    meta: 'macOS Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dry: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    meta: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    dry: '$env:LINGERX_DRY_RUN=1; irm https://lingerx.oldwinter.top/install.ps1 | iex',
  },
  linux: {
    meta: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo · Ed25519 Fail-Closed 验签',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    dry: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    meta: 'Android (.apk) + iOS TestFlight · 局域网端到端加密直连桌面 LingerX 内核',
    cmd: 'open https://lingerx.oldwinter.top/#mobile-downloads',
    dry: 'lingerx-cli verify-release --target mobile --dry-run',
  },
};

let cbOsKey = 'macos';
const cbOsMeta = document.getElementById('cb-os-meta');
const cbOsCmd = document.getElementById('cb-os-cmd');
const cbCopyBtn = document.getElementById('cb-copy-btn');
const cbDryBtn = document.getElementById('cb-dryrun-btn');
const cbDryTerm = document.getElementById('cb-dryrun-term');

document.querySelectorAll<HTMLButtonElement>('[data-cb-os]').forEach((btn) => {
  btn.addEventListener('click', () => {
    cbOsKey = btn.dataset.cbOs || 'macos';
    document.querySelectorAll('[data-cb-os]').forEach((b) => {
      b.classList.remove('is-active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('is-active');
    btn.setAttribute('aria-selected', 'true');
    const c = CB_OS[cbOsKey];
    if (cbOsMeta) cbOsMeta.textContent = c.meta;
    if (cbOsCmd) cbOsCmd.textContent = c.cmd;
  });
});

cbCopyBtn?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(CB_OS[cbOsKey].cmd);
  } catch {
    // headless fallback
  }
  cbCopyBtn.textContent = '已复制 ✓';
  setTimeout(() => {
    cbCopyBtn.textContent = '复制安装命令';
  }, 1500);
});

let cbDryTimer: number | null = null;
cbDryBtn?.addEventListener('click', () => {
  if (!cbDryTerm) return;
  if (cbDryTimer) window.clearTimeout(cbDryTimer);
  const c = CB_OS[cbOsKey];
  const lines = [
    `<div class="ct-line is-muted">$ ${c.dry}</div>`,
    `<div class="ct-line">[1/4] 识别运行环境 (${cbOsKey}) · 免 sudo / 免 UAC · 保护 ~/.lingerx</div>`,
    `<div class="ct-line is-blue">[2/4] Cloudflare Worker 边缘 Ed25519 Fail-Closed 验签中...</div>`,
    `<div class="ct-line is-up">      Pinned PubKey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c ✓</div>`,
    `<div class="ct-line is-up">[3/4] 校验发行包 SHA-256 摘要一致 (v0.13.0) ✓</div>`,
    `<div class="ct-line is-blue">[4/4] LINGERX_DRY_RUN=1 预检通过：未修改任何本地文件。</div>`,
  ];
  cbDryTerm.innerHTML = '';
  let idx = 0;
  const run = () => {
    if (!cbDryTerm || idx >= lines.length) return;
    cbDryTerm.innerHTML += lines[idx++];
    cbDryTimer = window.setTimeout(run, prefersReducedMotion ? 20 : 220);
  };
  run();
});

// SHA-256 Hash-Lock Approval Card
const CB_CLEAN = `{
  "agent": "Another Me",
  "target": "api.github.com/oldwinter/linger",
  "tag": "v0.13.0",
  "vault": "Fill-Not-Reveal"
}`;
const CB_TAMPER = `{
  "agent": "Another Me",
  "target": "api.github.com/oldwinter/linger",
  "tag": "v0.13.1",
  "vault": "Fill-Not-Reveal"
}`;
const CB_HASH_OK = 'b92a10f4c6e8371d5a09c2b8e47f16d30a5c89e1f2b4076d9e3c1a5b8f042d71';
const CB_HASH_BAD = '3f8c219a0d47e6b219f0a4c8d3e7b152a80f4c9d6e12b7a38c50d1e9f4a2b610';

const cbApprPill = document.getElementById('cb-appr-pill');
const cbApprSem = document.getElementById('cb-appr-semantic');
const cbPayloadPre = document.getElementById('cb-payload-pre');
const cbLiveHash = document.getElementById('cb-live-hash');
const cbApprNote = document.getElementById('cb-appr-note');
const cbApproveBtn = document.getElementById('cb-approve-btn') as HTMLButtonElement | null;
const cbTamperBtn = document.getElementById('cb-tamper-btn');
const cbResetBtn = document.getElementById('cb-reset-btn');
let cbTampered = false;

function resetCbApproval(): void {
  cbTampered = false;
  if (cbApprPill) cbApprPill.textContent = 'AWAITING SIGN-OFF';
  if (cbApprSem) {
    cbApprSem.textContent = 'MATCH · 142 B';
    cbApprSem.className = 'cb-num-sm cb-up';
  }
  if (cbPayloadPre) cbPayloadPre.textContent = CB_CLEAN;
  if (cbLiveHash) {
    cbLiveHash.textContent = CB_HASH_OK;
    cbLiveHash.classList.remove('is-mismatch');
  }
  if (cbApprNote) {
    cbApprNote.textContent = '等待人工确认载荷指纹。任何 1 字节篡改都将使实时哈希失配并熔断外发。';
    cbApprNote.className = 'cb-appr-note';
  }
  if (cbApproveBtn) cbApproveBtn.disabled = false;
}

cbApproveBtn?.addEventListener('click', () => {
  if (cbTampered) return;
  if (cbApprPill) cbApprPill.textContent = 'APPROVED · SIGNED';
  if (cbApprSem) {
    cbApprSem.textContent = 'VERIFIED · RELEASED';
    cbApprSem.className = 'cb-num-sm cb-up';
  }
  if (cbApprNote) {
    cbApprNote.textContent = 'SHA-256 指纹核验一致，已签署放行本次 Fill-Not-Reveal 外发请求。';
    cbApprNote.className = 'cb-appr-note cb-up';
  }
});

cbTamperBtn?.addEventListener('click', () => {
  cbTampered = true;
  if (cbApprPill) cbApprPill.textContent = 'FUSED · BLOCKED';
  if (cbApprSem) {
    cbApprSem.textContent = '1-BYTE TAMPER DETECTED';
    cbApprSem.className = 'cb-num-sm cb-down';
  }
  if (cbPayloadPre) cbPayloadPre.textContent = CB_TAMPER;
  if (cbLiveHash) {
    cbLiveHash.textContent = CB_HASH_BAD;
    cbLiveHash.classList.add('is-mismatch');
  }
  if (cbApprNote) {
    cbApprNote.textContent = '熔断阻断！检测到载荷 1 字节篡改（v0.13.0 → v0.13.1），SHA-256 哈希锁失配，禁止放行。';
    cbApprNote.className = 'cb-appr-note cb-down';
  }
  if (cbApproveBtn) cbApproveBtn.disabled = true;
});

cbResetBtn?.addEventListener('click', resetCbApproval);

/* 8. GSAP ScrollTrigger Reveals */
if (!prefersReducedMotion) {
  document.querySelectorAll<HTMLElement>('.reveal-item').forEach((el) => {
    gsap.from(el, {
      y: 22,
      opacity: 0.92,
      duration: 0.45,
      ease: 'power2.out',
      clearProps: 'opacity,transform',
      scrollTrigger: {
        trigger: el,
        start: 'top 92%',
        once: true,
      },
    });
  });
}

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. MOBILE NAVIGATION
   ========================================================================== */
const navToggle = document.getElementById('nav-toggle');
const mobileNav = document.getElementById('mobile-nav');
if (navToggle && mobileNav) {
  navToggle.addEventListener('click', () => {
    const open = !mobileNav.hidden;
    mobileNav.hidden = open;
    navToggle.setAttribute('aria-expanded', String(!open));
  });
  mobileNav.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      mobileNav.hidden = true;
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ==========================================================================
   2. HERO CALM WAVE CANVAS + INTERACTIVE DAILY CHECKLIST
   ========================================================================== */
let completedTasks = 2;

function initHeroWorkspace() {
  const counterEl = document.getElementById('hero-check-counter');
  const rows = Array.from(document.querySelectorAll<HTMLLabelElement>('#hero-checklist .check-row'));

  const syncChecks = () => {
    completedTasks = 0;
    rows.forEach((row) => {
      const input = row.querySelector<HTMLInputElement>('input[type="checkbox"]');
      const checked = Boolean(input?.checked);
      row.classList.toggle('is-done', checked);
      if (checked) completedTasks += 1;
    });
    if (counterEl) {
      counterEl.textContent = `已完成 ${completedTasks} / ${rows.length} 项 · ¥0.00 云端费`;
    }
  };

  rows.forEach((row) => {
    const input = row.querySelector<HTMLInputElement>('input[type="checkbox"]');
    input?.addEventListener('change', syncChecks);
  });
  syncChecks();

  const canvas = document.getElementById('calm-hero-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;

  let frame = 0;
  const drawWave = () => {
    frame += 1;
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Warm peach-to-canvas calm backdrop
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#fff6f0');
    bg.addColorStop(0.55, '#ebf5f0');
    bg.addColorStop(1, '#fff5db');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const waves = [
      { amp: 12, freq: 0.012, phase: 0.028, y: 74, color: 'rgba(227, 68, 50, 0.24)' },
      { amp: 9, freq: 0.016, phase: 0.02, y: 84, color: 'rgba(107, 159, 160, 0.28)' },
      { amp: 7, freq: 0.02, phase: 0.036, y: 92, color: 'rgba(120, 162, 113, 0.30)' },
    ];

    waves.forEach((w, idx) => {
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 8) {
        const y = w.y + Math.sin(x * w.freq + (prefersReduced ? idx : frame * w.phase)) * w.amp;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = w.color;
      ctx.fill();
    });

    // Calm floating focus nodes representing completed tasks
    for (let i = 0; i < 6; i++) {
      const x = 60 + i * 96;
      const y = 44 + Math.sin((prefersReduced ? i : frame * 0.035) + i * 1.1) * 9;
      const active = i < completedTasks + 1;
      ctx.fillStyle = active ? '#e34432' : '#d8d7d6';
      ctx.beginPath();
      ctx.arc(x, y, active ? 5.5 : 4, 0, Math.PI * 2);
      ctx.fill();
      if (active) {
        ctx.strokeStyle = 'rgba(227, 68, 50, 0.25)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.fillStyle = '#25221e';
    ctx.font = '600 12px Inter, sans-serif';
    ctx.fillText('LOCAL QUIET AUTOMATION · 4 AGENTS ONLINE · 0 CLOUD TOKENS', 20, 24);

    if (!prefersReduced) requestAnimationFrame(drawWave);
  };
  drawWave();
}

/* ==========================================================================
   3. POLYSTRATA PASTEL TABS + CALM STRATA CANVAS
   ========================================================================== */
interface TodoistPolyTier {
  hw: string;
  model: string;
  tps: number;
  tpsLabel: string;
  dflashTps?: number;
  ctx: string;
  kv: string;
  hot: number;
  warm: number;
  cold: number;
  desc: string;
  hasDflash?: boolean;
}

const TD_POLY: Record<string, TodoistPolyTier> = {
  gpu8: {
    hw: '消费级 8 GB 显存 · BasinKV 128K',
    model: 'Qwen4-35B-A3B',
    tps: 88,
    tpsLabel: '82–94',
    ctx: '128K',
    kv: '-78%',
    hot: 58,
    warm: 30,
    cold: 12,
    desc: '8 GB 消费级显卡也能在 BasinKV 稀疏卸载下流畅处理 128K 长上下文，达到 82–94 tok/s。',
  },
  gpu12: {
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    tps: 45.5,
    tpsLabel: '45.5',
    ctx: '128K',
    kv: '-74%',
    hot: 42,
    warm: 46,
    cold: 12,
    desc: '12 GB 显卡协同 64 GB 系统内存稳定驱动 125B Claude 级大模型，全本地零云端 Token 费。',
  },
  gpu24: {
    hw: 'RTX 4090 D 24 GB · 旗舰工作站',
    model: 'Qwen4-35B-A3B · 256K + DFlash2',
    tps: 191,
    tpsLabel: '131–191',
    dflashTps: 399,
    ctx: '256K',
    kv: '-82%',
    hot: 74,
    warm: 20,
    cold: 6,
    desc: 'RTX 4090 D 24 GB 在 256K 上下文原生 131–191 tok/s，拨动右上角 DFlash2 开关即可飙至 399 tok/s。',
    hasDflash: true,
  },
  m5: {
    hw: 'Apple M5 Ultra · 统一高带宽内存',
    model: 'Qwen4-35B-A3B · 256K',
    tps: 105,
    tpsLabel: '105',
    ctx: '256K',
    kv: '-76%',
    hot: 68,
    warm: 28,
    cold: 4,
    desc: 'Apple M5 Ultra 统一内存架构安静高效，在 256K 超长文档与多助手并发下稳定输出 105 tok/s。',
  },
};

function initPolyStrata() {
  let current = 'gpu12';
  const counter = { val: 45.5 };

  const hwEl = document.getElementById('td-poly-hw');
  const modelEl = document.getElementById('td-poly-model');
  const dflashWrap = document.getElementById('td-dflash-wrap');
  const dflashCheck = document.getElementById('td-dflash-check') as HTMLInputElement | null;
  const tpsEl = document.getElementById('td-poly-tps');
  const descEl = document.getElementById('td-poly-desc');
  const ctxEl = document.getElementById('td-poly-ctx');
  const kvEl = document.getElementById('td-poly-kv');
  const hotBar = document.getElementById('td-hot-bar');
  const warmBar = document.getElementById('td-warm-bar');
  const coldBar = document.getElementById('td-cold-bar');
  const hotPct = document.getElementById('td-hot-pct');
  const warmPct = document.getElementById('td-warm-pct');
  const coldPct = document.getElementById('td-cold-pct');

  const sync = (key: string) => {
    current = key;
    const p = TD_POLY[key];
    const useDflash = Boolean(p.hasDflash && dflashCheck?.checked);
    const targetNum = useDflash && p.dflashTps ? p.dflashTps : p.tps;

    if (hwEl) hwEl.textContent = p.hw;
    if (modelEl) modelEl.textContent = p.model;
    if (descEl) descEl.textContent = p.desc;
    if (ctxEl) ctxEl.textContent = p.ctx;
    if (kvEl) kvEl.textContent = p.kv;
    if (dflashWrap) dflashWrap.hidden = !p.hasDflash;
    if (hotBar) hotBar.style.width = `${p.hot}%`;
    if (warmBar) warmBar.style.width = `${p.warm}%`;
    if (coldBar) coldBar.style.width = `${p.cold}%`;
    if (hotPct) hotPct.textContent = `${p.hot}%`;
    if (warmPct) warmPct.textContent = `${p.warm}%`;
    if (coldPct) coldPct.textContent = `${p.cold}%`;

    if (tpsEl) {
      if (prefersReduced) {
        tpsEl.textContent = useDflash ? '399' : p.tpsLabel;
      } else {
        gsap.to(counter, {
          val: targetNum,
          duration: 0.5,
          ease: 'power2.out',
          onUpdate: () => {
            tpsEl.textContent =
              targetNum % 1 !== 0 ? counter.val.toFixed(1) : Math.round(counter.val).toString();
          },
          onComplete: () => {
            if (!useDflash) tpsEl.textContent = p.tpsLabel;
          },
        });
      }
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.tab-tile').forEach((tile) => {
    tile.addEventListener('click', () => {
      document.querySelectorAll('.tab-tile').forEach((t) => {
        t.classList.remove('is-selected', 'tint-mint', 'tint-butter', 'tint-peach');
        t.setAttribute('aria-selected', 'false');
      });
      const tint = tile.dataset.tint || 'mint';
      tile.classList.add('is-selected', `tint-${tint}`);
      tile.setAttribute('aria-selected', 'true');
      sync(tile.dataset.tier || 'gpu12');
    });
  });

  dflashCheck?.addEventListener('change', () => sync(current));
  sync('gpu12');

  const canvas = document.getElementById('td-poly-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;

  let tick = 0;
  const beads = Array.from({ length: 18 }, (_, i) => ({
    lane: i % 3,
    t: (i * 0.16) % 1,
    spd: 0.004 + (i % 3) * 0.0018,
  }));

  const render = () => {
    tick += 1;
    const p = TD_POLY[current];
    const W = canvas.width;
    const H = canvas.height;
    const mult = p.hasDflash && dflashCheck?.checked ? 2.4 : p.tps / 55;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fefdfc';
    ctx.fillRect(0, 0, W, H);

    const lanes = [
      { y: 56, label: 'HOT · GPU VRAM', pct: p.hot, fill: '#ffefe5', stroke: '#e34432' },
      { y: 122, label: 'WARM · SYSTEM RAM', pct: p.warm, fill: '#ebf5f0', stroke: '#6b9fa0' },
      { y: 188, label: 'COLD · NVME ZERO-BLOCK', pct: p.cold, fill: '#f0f6df', stroke: '#78a271' },
    ];

    lanes.forEach((l) => {
      ctx.fillStyle = '#6f6c69';
      ctx.font = '600 11px Inter, sans-serif';
      ctx.fillText(`${l.label} (${l.pct}%)`, 20, l.y - 16);

      ctx.fillStyle = '#f9f7f6';
      ctx.beginPath();
      ctx.roundRect(20, l.y - 8, W - 40, 20, 10);
      ctx.fill();

      const activeW = Math.max(36, ((W - 40) * l.pct) / 100);
      ctx.fillStyle = l.fill;
      ctx.beginPath();
      ctx.roundRect(20, l.y - 8, activeW, 20, 10);
      ctx.fill();

      ctx.strokeStyle = l.stroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(28, l.y + 2);
      ctx.lineTo(W - 28, l.y + 2);
      ctx.stroke();
    });

    for (const b of beads) {
      if (!prefersReduced) {
        b.t = (b.t + b.spd * Math.max(0.65, mult)) % 1;
      }
      const lane = lanes[b.lane];
      const bx = 28 + b.t * (W - 56);
      ctx.fillStyle = lane.stroke;
      ctx.beginPath();
      ctx.arc(bx, lane.y + 2, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // BasinKV Sparse Curve
    ctx.fillStyle = '#e87600';
    ctx.font = '600 11px Inter, sans-serif';
    ctx.fillText(`BASINKV 稀疏上下文曲线 (${p.ctx} · 节省 ${p.kv} 显存)`, 20, 228);

    ctx.strokeStyle = '#e87600';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 20; x <= W - 20; x += 8) {
      const r = (x - 20) / (W - 40);
      const y = 254 - Math.sin(r * 8 + (prefersReduced ? 0 : tick * 0.05)) * 4.5 - (1 - r) * 14;
      if (x === 20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    if (!prefersReduced) requestAnimationFrame(render);
  };
  render();
}

/* ==========================================================================
   4. PRIVACY AIRLOCK PASTEL ACCORDION + AIR-GAP 0 B SWITCH
   ========================================================================== */
const TD_AIRLOCK: Record<string, { raw: string; scrubbed: string; restored: string }> = {
  apikey: {
    raw: '读取生产监控日志，并使用密钥 <span class="hl-secret">sk-live-9f8a44c2e1b77d09xK</span> 校验支付回调签名。',
    scrubbed: '读取生产监控日志，并使用密钥 <span class="hl-token">[LX_KEY_01]</span> 校验支付回调签名。',
    restored: 'SSE 原位还原：已定位超时节点，请在本地使用 sk-live-9f8a44c2e1b77d09xK 刷新签名（原词 0 落盘）。',
  },
  intranet: {
    raw: '检查内网数据库 <span class="hl-secret">10.24.8.19:5432</span> 连接池峰值，并同步核对跳板机 <span class="hl-secret">10.24.8.204</span>。',
    scrubbed: '检查内网数据库 <span class="hl-token">[LX_IP_01]:5432</span> 连接池峰值，并同步核对跳板机 <span class="hl-token">[LX_IP_02]</span>。',
    restored: 'SSE 原位还原：建议为 10.24.8.19:5432 调高连接复用上限，并在 10.24.8.204 开启空闲超时回收。',
  },
  codename: {
    raw: '整理 <span class="hl-secret">Project-Helios-Q4</span> 财务汇总，准备发送至 <span class="hl-secret">lin.chen@corp.internal</span> 并加锁审批。',
    scrubbed: '整理 <span class="hl-token">[LX_PROJ_01]</span> 财务汇总，准备发送至 <span class="hl-token">[LX_EMAIL_01]</span> 并加锁审批。',
    restored: 'SSE 原位还原：Project-Helios-Q4 摘要已生成，发往 lin.chen@corp.internal 的外发载荷已进入 SHA-256 审批。',
  },
};

function initAirlock() {
  let scene = 'apikey';
  const toggle = document.getElementById('td-airgap-toggle') as HTMLInputElement | null;
  const banner = document.getElementById('td-airgap-banner');
  const titleEl = document.getElementById('td-airgap-title');
  const subEl = document.getElementById('td-airgap-sub');
  const rawEl = document.getElementById('td-airlock-raw');
  const scrubEl = document.getElementById('td-airlock-scrubbed');
  const restoreEl = document.getElementById('td-airlock-restored');
  const cloudHeading = document.getElementById('td-cloud-heading');
  const cloudBadge = document.getElementById('td-cloud-badge');
  const restoreHeading = document.getElementById('td-restore-heading');
  const connBadge = document.getElementById('td-connector-badge');
  const proxyEl = document.getElementById('td-proxy-bytes');

  const sync = () => {
    const airGap = Boolean(toggle?.checked);
    const data = TD_AIRLOCK[scene];
    if (rawEl) rawEl.innerHTML = data.raw;

    banner?.classList.toggle('is-airgap', airGap);
    if (airGap) {
      if (titleEl) titleEl.textContent = 'Air-Gap 0 B 纯本地硬锁已生效 · 公网出站归零 0 B';
      if (subEl) subEl.textContent = '四进程全部切换本地 PolyStrata 离线推理，所有公网请求被系统级阻断，0 字节离机。';
      if (cloudHeading) cloudHeading.textContent = '02 · 公网通道已阻断 (0 B)';
      if (cloudBadge) cloudBadge.textContent = 'AIR-GAP 0 B';
      if (scrubEl) {
        scrubEl.innerHTML =
          '<span class="hl-secret">AIR-GAP 0 B LOCKED</span> 已阻断全部公网出站流量，请求自动交由本地 PolyStrata MoE 完成。';
      }
      if (restoreHeading) restoreHeading.textContent = '03 · 纯本地直出完成';
      if (restoreEl) restoreEl.textContent = '本地推理直出完成 · 全程 0 B 出站流量 · 无需任何云端连接。';
      if (connBadge) connBadge.textContent = '公网通道已关闭 · 0 B';
      if (proxyEl) proxyEl.textContent = '0 B (BLOCKED)';
    } else {
      if (titleEl) titleEl.textContent = 'Privacy Airlock 实时保护中 · 当前出站 1.42 KB/s（已脱敏）';
      if (subEl) subEl.textContent = '四进程按五类网络边界透明审计 · Fill-Not-Reveal 凭据金库 + Browser Open Kitchen 一键 Take Over 人工接管。';
      if (cloudHeading) cloudHeading.textContent = '02 · 云端仅见占位符';
      if (cloudBadge) cloudBadge.textContent = 'ZERO RAW LEAK';
      if (scrubEl) scrubEl.innerHTML = data.scrubbed;
      if (restoreHeading) restoreHeading.textContent = '03 · SSE 流式毫秒级原位还原';
      if (restoreEl) restoreEl.textContent = data.restored;
      if (connBadge) connBadge.textContent = 'RAM 双向脱敏 ⇄ SSE 还原';
      if (proxyEl) proxyEl.textContent = '1.42 KB/s';
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.feature-tile').forEach((tile) => {
    tile.addEventListener('click', () => {
      document.querySelectorAll('.feature-tile').forEach((t) => {
        t.classList.remove('is-open');
        t.setAttribute('aria-selected', 'false');
      });
      tile.classList.add('is-open');
      tile.setAttribute('aria-selected', 'true');
      scene = tile.dataset.scene || 'apikey';
      sync();
    });
  });

  toggle?.addEventListener('change', sync);
  sync();
}

/* ==========================================================================
   5. 6-TIER REAL HARDWARE COMPARISON TABLE
   ========================================================================== */
const HW_ROWS = [
  { platform: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: '41 tok/s', score: '31.5', eq: '≈ Gemini 2.5 Pro' },
  { platform: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: '29.9 tok/s', score: '53.4', eq: '≈ Claude Sonnet 4.6' },
  { platform: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: '30 tok/s', score: '54.2', eq: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: '50 tok/s', score: '53.9', eq: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: '68 tok/s', score: '53.9', eq: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: '128.5 tok/s', score: '58.8', eq: '≈ Claude Opus 4.6', flagship: true },
];

function initBenchmarks() {
  const tbody = document.getElementById('td-hw-tbody');
  if (!tbody) return;

  const render = (filter: string) => {
    const items = filter === 'all' ? HW_ROWS : HW_ROWS.filter((r) => r.platform === filter);
    tbody.innerHTML = items
      .map(
        (r) => `
      <tr class="${r.flagship ? 'is-flagship' : ''}">
        <td>
          <strong>${r.hw}</strong>
          ${r.flagship ? ' <span class="badge-sage">旗舰推荐</span>' : ''}
        </td>
        <td><span class="model-pill-code">${r.model}</span></td>
        <td class="num-col"><strong>${r.tps}</strong></td>
        <td class="num-col"><strong>${r.score}</strong></td>
        <td>${r.eq}</td>
      </tr>`
      )
      .join('');
  };

  document.querySelectorAll<HTMLButtonElement>('.filter-tile').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-tile').forEach((b) => {
        b.classList.remove('is-selected');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-selected');
      btn.setAttribute('aria-selected', 'true');
      render(btn.dataset.filter || 'all');
    });
  });

  render('all');
}

/* ==========================================================================
   6. INSTALL COMMAND CENTER + ED25519 DRY-RUN + SHA-256 HASH LOCK
   ========================================================================== */
const ED25519_PIN = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

const TD_PLATFORMS: Record<string, { label: string; cmd: string; note: string }> = {
  macos: {
    label: 'macOS Apple Silicon (.dmg) · 一行安装',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
  },
  windows: {
    label: 'Windows x64 (setup.exe / portable.zip) · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '免 UAC · 内置 PowerShell & Git Bash · 升级保留 ~/.lingerx',
  },
  linux: {
    label: 'Linux x64 (.tar.gz / Docker Compose) · 一行安装',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '免 sudo · 支持 .tar.gz 与 Docker Compose · 强制 SHA-256',
  },
  mobile: {
    label: 'Android (.apk) + iOS TestFlight · 移动远程控制',
    cmd: '# Android APK: https://lingerx.oldwinter.top/download/android-v0.13.0.apk\n# iOS TestFlight: https://lingerx.oldwinter.top/testflight',
    note: '移动端实时查看 Live Center 并审批 SHA-256 载荷哈希锁',
  },
};

function initInstall() {
  let active = 'macos';
  const labelEl = document.getElementById('td-plat-label');
  const codeEl = document.getElementById('td-cmd-code');
  const noteEl = document.getElementById('td-plat-note');
  const copyBtn = document.getElementById('td-copy-btn');
  const dryBtn = document.getElementById('td-dryrun-btn');
  const dryBox = document.getElementById('td-dryrun-box');

  const sync = () => {
    const p = TD_PLATFORMS[active];
    if (labelEl) labelEl.textContent = p.label;
    if (codeEl) codeEl.textContent = p.cmd;
    if (noteEl) noteEl.textContent = p.note;
  };

  document.querySelectorAll<HTMLButtonElement>('.plat-tile').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.plat-tile').forEach((b) => {
        b.classList.remove('is-selected');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-selected');
      btn.setAttribute('aria-selected', 'true');
      active = btn.dataset.plat || 'macos';
      sync();
    });
  });
  sync();

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(codeEl?.textContent || '');
    } catch {
      // ignore local clipboard restriction
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1500);
  });

  let timers: number[] = [];
  dryBtn?.addEventListener('click', () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    if (!dryBox) return;

    const lines = [
      '<div>$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh</div>',
      '<div class="muted-mono">[1/4] 拉取 Cloudflare Worker 签名发布清单 (v0.13.0)...</div>',
      `<div>[2/4] 核对固定 Ed25519 公钥指纹：${ED25519_PIN}</div>`,
      '<div class="muted-mono">[3/4] 验证 SHA-256 摘要 · 确认保留现有 ~/.lingerx 配置...</div>',
      '<div class="ok-mono">[PASS · FAIL-CLOSED 通过] 零副作用预检完成，签名真实可信。</div>',
    ];
    dryBox.innerHTML = '';
    lines.forEach((html, i) => {
      const id = window.setTimeout(() => {
        dryBox.insertAdjacentHTML('beforeend', html);
      }, prefersReduced ? 0 : i * 260);
      timers.push(id);
    });
  });

  // SHA-256 Hash-Lock Approval Card
  const cleanPayload = JSON.stringify(
    {
      action: 'send_weekly_digest',
      to: 'team@studio.local',
      release: 'LingerX-v0.13.0',
      budget_cny: 3600,
    },
    null,
    2
  );
  const badPayload = cleanPayload.replace('3600', '3609');

  const payloadEl = document.getElementById('td-payload-code');
  const lockedEl = document.getElementById('td-hash-locked');
  const liveEl = document.getElementById('td-hash-live');
  const badgeEl = document.getElementById('td-approval-badge');
  const msgEl = document.getElementById('td-approval-note');
  const cardEl = document.getElementById('td-approval-card');

  const hashText = async (txt: string) => {
    if (window.crypto?.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    return txt === cleanPayload
      ? '5a8c2e14f903b7d6e12a4c890f3e7b1d6c5a4f8e9b2d1c0a3e7f8b9c0d1e2f3a'
      : 'f1d9c3b7a5e2084691c3a5e7b9d1f3a5c7e90123456789abcdef0123456789ab';
  };

  let lockedHash = '';
  let current = cleanPayload;
  let tampered = false;

  const syncApproval = async (status: 'pending' | 'approved' | 'blocked') => {
    if (!lockedHash) lockedHash = await hashText(cleanPayload);
    const liveHash = await hashText(current);
    if (payloadEl) payloadEl.textContent = current;
    if (lockedEl) lockedEl.textContent = lockedHash;
    if (liveEl) {
      liveEl.textContent = liveHash;
      liveEl.classList.toggle('is-bad', liveHash !== lockedHash);
    }
    cardEl?.classList.toggle('is-tampered', status === 'blocked');
    if (badgeEl) {
      badgeEl.className = status === 'blocked' ? 'badge-beta' : 'badge-sage';
      badgeEl.textContent =
        status === 'approved' ? '已批准放行 ✓' : status === 'blocked' ? '1-BYTE 熔断' : '待审批';
    }
    if (msgEl) {
      if (status === 'approved') {
        msgEl.textContent = '审批通过：发包前实时重算 SHA-256 与锁定哈希完全匹配，已安全签发。';
      } else if (status === 'blocked') {
        msgEl.textContent = 'Fail-Closed 熔断拦截！检测到 1 字节篡改（3600 -> 3609），SHA-256 哈希失配，外发已终止。';
      } else {
        msgEl.textContent = '哈希一致：等待点击「批准放行」或测试「模拟 1 字节篡改」熔断保护。';
      }
    }
  };

  document.getElementById('td-approve-btn')?.addEventListener('click', () => {
    void syncApproval(tampered ? 'blocked' : 'approved');
  });
  document.getElementById('td-tamper-btn')?.addEventListener('click', () => {
    tampered = true;
    current = badPayload;
    void syncApproval('blocked');
  });
  document.getElementById('td-reset-btn')?.addEventListener('click', () => {
    tampered = false;
    current = cleanPayload;
    void syncApproval('pending');
  });

  void syncApproval('pending');
}

/* ==========================================================================
   7. GSAP SCROLL CHOREOGRAPHY
   ========================================================================== */
function initScroll() {
  if (prefersReduced) return;

  gsap.utils.toArray<HTMLElement>('.explore-card, .plan-card, .press-item').forEach((el) => {
    gsap.from(el, {
      y: 16,
      duration: 0.55,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        once: true,
      },
    });
  });

  gsap.utils.toArray<HTMLElement>('.warm-bar-row').forEach((row) => {
    const fill = row.querySelector<HTMLElement>('.warm-fill');
    if (!fill) return;
    const w = fill.style.width;
    gsap.fromTo(
      fill,
      { width: '0%' },
      {
        width: w,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: row,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });
}

initHeroWorkspace();
initPolyStrata();
initAirlock();
initBenchmarks();
initInstall();
initScroll();

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   1. HERO BANNER ARTWORK CANVAS 2D (Kinetic Velocity Streaks)
   ========================================================= */
function initHeroArtwork(): void {
  const canvas = document.getElementById('winHeroCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const streaks = Array.from({ length: 24 }, (_, i) => ({
    x: ((i * 47) % 100) / 100,
    y: ((i * 29 + 11) % 100) / 100,
    len: 42 + (i % 5) * 24,
    spd: 0.002 + (i % 4) * 0.0012,
    color: i % 3 === 0 ? '#00b24b' : i % 3 === 1 ? '#0075ff' : '#8a5cff',
  }));

  let t = 0;

  function draw(isStatic = true): void {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(260, Math.round(rect.height));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    ctx.clearRect(0, 0, w, h);

    // Subtle energy rings on upper-right of artwork
    const cx = w * 0.8;
    const cy = h * 0.3;
    for (let r = 45; r <= 195; r += 36) {
      ctx.beginPath();
      ctx.arc(cx, cy, r + (prefersReduced ? 0 : Math.sin(t * 0.04 + r) * 3), 0, Math.PI * 2);
      ctx.strokeStyle = r % 72 === 0 ? 'rgba(0, 178, 75, 0.25)' : 'rgba(0, 117, 255, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Diagonal high-speed token streams
    streaks.forEach((s) => {
      if (!prefersReduced) {
        s.x += s.spd;
        if (s.x > 1.15) s.x = -0.15;
      }
      const x1 = s.x * w;
      const y1 = s.y * h;
      const grad = ctx.createLinearGradient(x1 - s.len, y1 + s.len * 0.25, x1, y1);
      grad.addColorStop(0, 'rgba(20, 20, 21, 0)');
      grad.addColorStop(1, s.color);
      ctx.beginPath();
      ctx.moveTo(x1 - s.len, y1 + s.len * 0.25);
      ctx.lineTo(x1, y1);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    });

    if (!isStatic) {
      t += 1;
    }
  }
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic));
}

/* =========================================================
   2. POLYSTRATA LIVE ROUTING + CANVAS 2D
   ========================================================= */
interface WinTier {
  id: string;
  model: string;
  title: string;
  base: number;
  peak: number;
  baseTxt: string;
  vramTxt: string;
  vramPct: number;
  ramTxt: string;
  ramPct: number;
  ctxTxt: string;
  ctxPct: number;
  nvmeTxt: string;
  nvmePct: number;
  hot: number;
  warm: number;
}

const WIN_TIERS: Record<string, WinTier> = {
  rtx8g: {
    id: 'rtx8g',
    model: 'Qwen4-35B-A3B · BasinKV 128K',
    title: '消费级 8 GB 显存 · 82–94 tok/s 稀疏卸载',
    base: 94,
    peak: 94,
    baseTxt: '82–94 tok/s @ 128K',
    vramTxt: '7.4 / 8 GB',
    vramPct: 92,
    ramTxt: '14.2 / 32 GB',
    ramPct: 44,
    ctxTxt: '128K (-68%)',
    ctxPct: 55,
    nvmeTxt: '0.62 ms',
    nvmePct: 30,
    hot: 8,
    warm: 4,
  },
  rtx12g: {
    id: 'rtx12g',
    model: 'Qwen3.8-Flash-Next (125B)',
    title: 'RTX 3060 12 GB + 64 GB RAM · 125B 旗舰大脑',
    base: 45.5,
    peak: 45.5,
    baseTxt: '45.5 tok/s · Claude 级',
    vramTxt: '11.3 / 12 GB',
    vramPct: 94,
    ramTxt: '46.8 / 64 GB',
    ramPct: 73,
    ctxTxt: '128K 异构协同',
    ctxPct: 62,
    nvmeTxt: '0.51 ms',
    nvmePct: 34,
    hot: 5,
    warm: 6,
  },
  rtx4090d: {
    id: 'rtx4090d',
    model: 'Qwen3.8-Flash-Next (125B) · BasinKV 256K',
    title: 'RTX 4090 D 24 GB · 256K + DFlash2 峰值路由',
    base: 191,
    peak: 399,
    baseTxt: '131–191 tok/s (DFlash2 399)',
    vramTxt: '21.4 / 24 GB',
    vramPct: 89,
    ramTxt: '28.0 / 64 GB',
    ramPct: 44,
    ctxTxt: '256K (-74%)',
    ctxPct: 100,
    nvmeTxt: '0.38 ms',
    nvmePct: 22,
    hot: 10,
    warm: 3,
  },
  m5ultra: {
    id: 'm5ultra',
    model: 'Apple Silicon Unified Memory · 256K',
    title: 'Apple M5 Ultra · 256K 稳定 105 tok/s',
    base: 105,
    peak: 105,
    baseTxt: '105 tok/s 稳态',
    vramTxt: 'Unified 68 GB',
    vramPct: 72,
    ramTxt: 'Zero-Copy Pool',
    ramPct: 58,
    ctxTxt: '256K 统一内存',
    ctxPct: 100,
    nvmeTxt: '0.19 ms',
    nvmePct: 12,
    hot: 11,
    warm: 2,
  },
};

function initPolyLive(): void {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('.odds-selector-row .bet-odds-button[data-tier]'));
  const dflash = document.getElementById('winDflashToggle') as HTMLInputElement | null;
  const canvas = document.getElementById('winPolyCanvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') ?? null;

  let cur = WIN_TIERS.rtx4090d;
  let dflashOn = true;
  let shown = 399;

  function sync(): void {
    const target = dflashOn ? cur.peak : cur.base;
    const setTxt = (id: string, val: string): void => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    const setW = (id: string, pct: number): void => {
      const el = document.getElementById(id);
      if (el) el.style.width = `${pct}%`;
    };

    setTxt('winPolyModel', cur.model);
    setTxt('winPolyTitle', cur.title);
    setTxt('winVramTxt', cur.vramTxt);
    setW('winVramBar', cur.vramPct);
    setTxt('winRamTxt', cur.ramTxt);
    setW('winRamBar', cur.ramPct);
    setTxt('winCtxTxt', cur.ctxTxt);
    setW('winCtxBar', cur.ctxPct);
    setTxt('winNvmeTxt', cur.nvmeTxt);
    setW('winNvmeBar', cur.nvmePct);
    setTxt('winBaseTxt', cur.baseTxt);

    const spdEl = document.getElementById('winPolySpeed');
    if (spdEl) {
      if (prefersReduced) {
        shown = target;
        spdEl.textContent = Number.isInteger(target) ? String(target) : target.toFixed(1);
      } else {
        const o = { v: shown };
        gsap.to(o, {
          v: target,
          duration: 0.45,
          ease: 'power2.out',
          onUpdate: () => {
            shown = o.v;
            spdEl.textContent = Number.isInteger(target) ? String(Math.round(o.v)) : o.v.toFixed(1);
          },
        });
      }
    }

    btns.forEach((b) => {
      const on = b.dataset.tier === cur.id;
      b.classList.toggle('is-selected', on);
      b.setAttribute('aria-selected', String(on));
    });
  }

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      if (b.dataset.tier && WIN_TIERS[b.dataset.tier]) {
        cur = WIN_TIERS[b.dataset.tier];
        sync();
      }
    });
  });

  dflash?.addEventListener('change', () => {
    dflashOn = dflash.checked;
    sync();
  });

  sync();

  if (canvas && ctx) {
    let f = 0;
    const render = (isStatic = true): void => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(280, Math.round(rect.width));
      const h = Math.max(200, Math.round(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      ctx.clearRect(0, 0, w, h);

      const lanes = [
        { y: 18, label: 'HOT · GPU VRAM', color: '#00b24b', active: cur.hot },
        { y: 76, label: 'WARM · SYSTEM RAM', color: '#0075ff', active: cur.warm },
        { y: 134, label: 'COLD · NVMe PREFETCH', color: '#9aa1b1', active: 3 },
      ];

      lanes.forEach((l, li) => {
        ctx.fillStyle = '#1e2024';
        ctx.strokeStyle = '#2d2f33';
        ctx.lineWidth = 1;
        ctx.fillRect(12, l.y, w - 24, 46);
        ctx.strokeRect(12, l.y, w - 24, 46);

        ctx.font = '600 10.5px "JetBrains Mono", monospace';
        ctx.fillStyle = l.color;
        ctx.fillText(l.label, 22, l.y + 15);

        const total = 14;
        const avail = w - 44;
        const cw = (avail - (total - 1) * 5) / total;
        const hotIdx = Math.floor((f * (dflashOn && cur.id === 'rtx4090d' ? 0.28 : 0.14) + li * 3) % Math.max(1, l.active));

        for (let i = 0; i < total; i++) {
          const on = i < l.active;
          const hit = on && (i === hotIdx || i === (hotIdx + 3) % Math.max(1, l.active));
          ctx.fillStyle = hit ? '#ffffff' : on ? l.color : '#2e3035';
          ctx.fillRect(22 + i * (cw + 5), l.y + 22, Math.max(6, cw), 16);
        }
      });

      // BasinKV live oscilloscope line
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = '#00b24b';
      ctx.fillText(`BASINKV SPARSE SPECTRUM · ${cur.ctxTxt}`, 14, h - 42);

      ctx.beginPath();
      const baseY = h - 12;
      const span = w - 28;
      for (let x = 0; x <= span; x += 6) {
        const u = x / span;
        const osc = Math.sin(u * Math.PI * 8 + f * 0.08) * 3.5;
        const y = baseY - (8 + Math.exp(-Math.pow((u - 0.14) * 5, 2)) * 20 + Math.exp(-Math.pow((u - 0.86) * 5, 2)) * 18 + osc * 0.6);
        if (x === 0) ctx.moveTo(14 + x, y);
        else ctx.lineTo(14 + x, y);
      }
      ctx.strokeStyle = '#00b24b';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      if (!isStatic) {
        f += 1;
      }
    };
    mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic));
  }
}

/* =========================================================
   3. AIRLOCK + AIR-GAP 0 B + 24 GB MEMORY DECOMPRESS
   ========================================================= */
const WIN_SCENARIOS: Record<string, { local: string; cloud: string; rest: string; bytes: string }> = {
  apikey: {
    local: '触发结算回调，使用密钥 <span class="w-secret">sk_live_98fA4c2E7xQ91mZ0</span>，仅在本地内存运行。',
    cloud: '触发结算回调，使用密钥 <span class="w-mask">[AIRLOCK_KEY_7F2A]</span>，仅在本地内存运行。',
    rest: '脚本已就绪，SSE 流原位还原 <span class="w-rest">sk_live_98fA4c2E7xQ91mZ0</span>，磁盘写入 0 字节。',
    bytes: '142 B (已脱敏)',
  },
  ip: {
    local: '排查核心节点延迟，内网地址 <span class="w-secret">10.24.8.19:5432</span> (prod-east)。',
    cloud: '排查核心节点延迟，内网地址 <span class="w-mask">[AIRLOCK_IP_01]:5432</span> (<span class="w-mask">[AIRLOCK_HOST]</span>)。',
    rest: '定位索引阻塞，已原位恢复 <span class="w-rest">10.24.8.19:5432</span> 供 Herdr-Core 执行。',
    bytes: '126 B (已脱敏)',
  },
  project: {
    local: '生成 <span class="w-secret">Project-Helios</span> Q4 营收 <span class="w-secret">¥4,820 万</span> 汇报摘要。',
    cloud: '生成 <span class="w-mask">[AIRLOCK_PROJ_09]</span> Q4 营收 <span class="w-mask">[AIRLOCK_AMT_4C]</span> 汇报摘要。',
    rest: '摘要已存入本机 Markdown Memory Wiki，原位还原 <span class="w-rest">Project-Helios</span> 与 <span class="w-rest">¥4,820 万</span>。',
    bytes: '134 B (已脱敏)',
  },
};

function initAirlock(): void {
  const scBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('#airlock .pill-outline[data-sc]'));
  const agBtn = document.getElementById('winAirgapBtn');
  const pill = document.getElementById('winAirlockPill');
  const cloudLane = document.getElementById('winCloudLane');
  const cloudHead = document.getElementById('winCloudHead');
  const outTag = document.getElementById('winOutboundTag');
  const egress = document.getElementById('winEgressCounter');
  const div1 = document.getElementById('winTraceDiv1');
  const div2 = document.getElementById('winTraceDiv2');
  const localEl = document.getElementById('winStageLocal');
  const cloudEl = document.getElementById('winStageCloud');
  const restEl = document.getElementById('winStageRestored');
  const p4s = Array.from(document.querySelectorAll<HTMLElement>('[data-p4]'));

  let active = 'apikey';
  let airgap = false;

  function render(): void {
    const s = WIN_SCENARIOS[active];
    if (!s) return;
    if (localEl) localEl.innerHTML = s.local;

    if (airgap) {
      agBtn?.setAttribute('aria-pressed', 'true');
      if (agBtn) {
        agBtn.textContent = '已锁定 0 B · 解除硬锁';
        agBtn.style.background = '#d93025';
      }
      if (pill) {
        pill.textContent = 'AIR-GAP 0 B LOCK';
        pill.style.background = '#d93025';
      }
      cloudLane?.classList.add('is-blocked');
      if (cloudHead) cloudHead.textContent = '2. 公网出站已硬阻断 (0 B)';
      if (outTag) outTag.textContent = '0 B';
      if (egress) egress.textContent = '0 B (硬阻断)';
      if (cloudEl) cloudEl.innerHTML = '<span class="w-secret">[BLOCKED · 0 B EGRESS]</span> 四进程公网通道已切断，请求由本地 PolyStrata 125B 离线闭环处理。';
      div1?.classList.add('is-severed');
      div2?.classList.add('is-severed');
      if (div1) div1.textContent = '✕ 公网阻断 · 自动切入本地 127.0.0.1';
      if (div2) div2.textContent = '↓ 本地 PolyStrata 引擎直接返回';
      if (restEl) restEl.innerHTML = s.rest;
      p4s.forEach((e) => (e.textContent = '0 B · 纯本地锁定'));
    } else {
      agBtn?.setAttribute('aria-pressed', 'false');
      if (agBtn) {
        agBtn.textContent = '开启 Air-Gap 0 B 四进程硬锁';
        agBtn.style.background = '';
      }
      if (pill) {
        pill.textContent = 'RAM 脱敏';
        pill.style.background = '';
      }
      cloudLane?.classList.remove('is-blocked');
      if (cloudHead) cloudHead.textContent = '2. 出站云端载荷（原词彻底清除）';
      if (outTag) outTag.textContent = s.bytes;
      if (egress) egress.textContent = s.bytes;
      if (cloudEl) cloudEl.innerHTML = s.cloud;
      div1?.classList.remove('is-severed');
      div2?.classList.remove('is-severed');
      if (div1) div1.textContent = '↓ 0.4ms 易失内存映射替换为随机占位符';
      if (div2) div2.textContent = '↓ SSE 流式返回 · 毫秒级原位还原';
      if (restEl) restEl.innerHTML = s.rest;
      const defs = ['RAM 脱敏代理', '127.0.0.1 本地', '纯文离线图谱', 'Open Kitchen'];
      p4s.forEach((e, i) => (e.textContent = defs[i] || '本地'));
    }

    scBtns.forEach((b) => {
      const on = b.dataset.sc === active;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
  }

  scBtns.forEach((b) => {
    b.addEventListener('click', () => {
      if (b.dataset.sc) {
        active = b.dataset.sc;
        render();
      }
    });
  });

  agBtn?.addEventListener('click', () => {
    airgap = !airgap;
    render();
  });

  // Safe decompress
  const deBtn = document.getElementById('winDecompressBtn');
  let low = false;
  deBtn?.addEventListener('click', () => {
    low = !low;
    const m2 = document.getElementById('wMem2');
    const m4 = document.getElementById('wMem4');
    const sub = document.getElementById('winMemSub');
    if (low) {
      if (m2) m2.textContent = '5.1 GB';
      if (m4) m4.textContent = '0.9 GB';
      if (sub) sub.textContent = '已安全减压至 14.5 / 24.0 GB · 活跃 Agent 零中断';
      deBtn.textContent = '恢复视图';
    } else {
      if (m2) m2.textContent = '8.2 GB';
      if (m4) m4.textContent = '5.4 GB';
      if (sub) sub.textContent = '当前 22.1 / 24.0 GB · L1 热升级保活就绪';
      deBtn.textContent = '安全减压';
    }
  });

  render();
}

/* =========================================================
   4. BENCHMARKS MATCH ROWS (6 VERIFIED HARDWARE TIERS)
   ========================================================= */
const BENCH_ITEMS = [
  { hw: 'Mac 16 GB', vendor: 'mac', model: 'Spark-X2.6-4B Q4_K_M', tok: 41, score: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { hw: 'Mac 24 GB', vendor: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'Mac 32 GB', vendor: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', tok: 30, score: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 8 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 50, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 12 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 68, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 24 GB + 64 GB', vendor: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6', top: true },
];

function initBenchmarks(): void {
  const board = document.getElementById('winBenchRows');
  const filters = Array.from(document.querySelectorAll<HTMLButtonElement>('#benchmarks .pill-outline[data-vendor]'));
  if (!board) return;

  function render(v: string): void {
    const rows = v === 'all' ? BENCH_ITEMS : BENCH_ITEMS.filter((x) => x.vendor === v);
    board!.innerHTML = rows
      .map(
        (r) => `
        <div class="match-row">
          <div class="mr-hw">${r.hw}</div>
          <div class="mr-model">${r.model}</div>
          <div><span class="odds-chip ${r.top ? 'is-green' : 'is-selected'}">${r.tok} tok/s</span></div>
          <div><span class="odds-chip">SimplexAI ${r.score.toFixed(1)}</span></div>
          <div class="mr-tier"><span class="pill-badge ${r.top ? 'pill-green' : ''}">${r.tier}</span></div>
        </div>
      `
      )
      .join('');
  }

  filters.forEach((f) => {
    f.addEventListener('click', () => {
      filters.forEach((x) => {
        const on = x === f;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-selected', String(on));
      });
      render(f.dataset.vendor || 'all');
    });
  });

  render('all');
}

/* =========================================================
   5. INSTALLER + DRY-RUN + SHA-256 APPROVAL SLIP
   ========================================================= */
const WIN_PLATS: Record<string, { desc: string; cmd: string }> = {
  macos: {
    desc: 'macOS Apple Silicon (.dmg) · 免 sudo · 升级保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    desc: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，免 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    desc: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 + Ed25519',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    desc: 'Android (.apk) + iOS TestFlight · 移动伴随端',
    cmd: '# 访问 https://lingerx.oldwinter.top 下载签名 Android .apk 或加入 iOS TestFlight',
  },
};

function initInstall(): void {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('.plat-chips .bet-odds-button[data-plat]'));
  const desc = document.getElementById('winPlatDesc');
  const code = document.getElementById('winCmdCode');
  const copyBtn = document.getElementById('winCopyBtn');
  const dryBtn = document.getElementById('winDryRunBtn');
  const dryCon = document.getElementById('winDryRunConsole');

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      const k = b.dataset.plat || 'macos';
      btns.forEach((x) => {
        const on = x === b;
        x.classList.toggle('is-selected', on);
        x.setAttribute('aria-selected', String(on));
      });
      if (WIN_PLATS[k] && desc && code) {
        desc.textContent = WIN_PLATS[k].desc;
        code.textContent = WIN_PLATS[k].cmd;
      }
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code?.textContent || '');
    } catch {
      // headless fallback
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => (copyBtn.textContent = '复制命令'), 1600);
  });

  let tm: number | null = null;
  dryBtn?.addEventListener('click', () => {
    if (!dryCon) return;
    if (tm) window.clearInterval(tm);
    const lines = [
      '<div>$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh</div>',
      '<div class="dc-muted">[1/4] Fetching v0.13.0 manifest from Cloudflare Worker Edge...</div>',
      '<div class="dc-blue">[2/4] Ed25519 pubkey match: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c</div>',
      '<div class="dc-green">[3/4] Fail-Closed signature PASS · SHA-256 artifact checksum OK</div>',
      '<div class="dc-green">[4/4] DRY-RUN COMPLETE · 0 files modified · ~/.lingerx preserved</div>',
    ];
    dryCon.innerHTML = '';
    let i = 0;
    const step = (): void => {
      if (i < lines.length) dryCon.innerHTML += lines[i++];
      else if (tm) {
        window.clearInterval(tm);
        tm = null;
      }
    };
    step();
    tm = window.setInterval(step, prefersReduced ? 30 : 250);
  });

  // SHA-256 Approval Betslip
  const slip = document.getElementById('winApprovalSlip');
  const pill = document.getElementById('winApprPill');
  const pre = document.getElementById('winPayloadPre');
  const live = document.getElementById('winLiveHash');
  const msg = document.getElementById('winApprMsg');
  const approve = document.getElementById('winApproveBtn');
  const tamper = document.getElementById('winTamperBtn');
  const reset = document.getElementById('winResetBtn');

  const OK_JSON = `{
  "op": "release.publish",
  "version": "v0.13.0",
  "ed25519_verified": true,
  "airlock_secrets": 0
}`;
  const BAD_JSON = `{
  "op": "release.publish",
  "version": "v0.13.8",
  "ed25519_verified": true,
  "airlock_secrets": 0
}`;
  const OK_HASH = '4a91e8c2d07b53f6a12e84c90b7d3e52f1c68a40e9b3d725c1f4a806e2d9b37c';
  const BAD_HASH = 'f83e19a4c60b72d5e19a48c3f702b6d9a15c83e47f029b6d1c4a8e37f5092b1d';

  let isBad = false;

  function doReset(): void {
    isBad = false;
    slip?.classList.remove('is-approved', 'is-tampered');
    if (pill) {
      pill.textContent = '待确认';
      pill.className = 'pill-badge';
    }
    if (pre) pre.textContent = OK_JSON;
    if (live) live.textContent = OK_HASH;
    if (msg) msg.textContent = '256/256 bits 完全一致 — 点击绿色「批准放行」，或模拟 1-Byte 篡改触发熔断。';
  }

  approve?.addEventListener('click', () => {
    if (isBad) {
      if (msg) msg.textContent = '拒绝放行！载荷已触发 Fail-Closed 熔断，请先点击「重置」。';
      return;
    }
    slip?.classList.remove('is-tampered');
    slip?.classList.add('is-approved');
    if (pill) {
      pill.textContent = '已放行 ✓';
      pill.className = 'pill-badge pill-green';
    }
    if (msg) msg.textContent = 'SHA-256 哈希锁比对 100% 通过！已放行外发并写入本地审计日志。';
  });

  tamper?.addEventListener('click', () => {
    isBad = true;
    slip?.classList.remove('is-approved');
    slip?.classList.add('is-tampered');
    if (pill) {
      pill.textContent = '篡改 · 熔断';
      pill.className = 'pill-badge';
      pill.style.background = '#d93025';
    }
    if (pre) pre.textContent = BAD_JSON;
    if (live) live.textContent = BAD_HASH;
    if (msg) msg.textContent = '熔断警报！检测到载荷 1-Byte 篡改 ("0" → "8")，SHA-256 雪崩失配，外发通道已锁死。';
  });

  reset?.addEventListener('click', () => {
    if (pill) pill.style.background = '';
    doReset();
  });
}

/* =========================================================
   6. SIDEBAR ACTIVE TRACKING + GSAP SCROLL CHOREOGRAPHY
   ========================================================= */
function initMotionAndRail(): void {
  const railLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.rail-item[data-rail]'));
  railLinks.forEach((link) => {
    link.addEventListener('click', () => {
      railLinks.forEach((x) => x.classList.toggle('is-active', x === link));
    });
  });

  if (prefersReduced) return;

  gsap.utils.toArray<HTMLElement>('.reveal-tile').forEach((tile, idx) => {
    gsap.fromTo(
      tile,
      { y: 16 },
      {
        y: 0,
        duration: 0.45,
        delay: idx * 0.05,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: tile,
          start: 'top 92%',
          once: true,
        },
      }
    );
  });

  gsap.utils.toArray<HTMLElement>('.lb-anim[data-w]').forEach((bar) => {
    const w = bar.dataset.w || '50';
    gsap.fromTo(
      bar,
      { width: '10%' },
      {
        width: `${w}%`,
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
  initHeroArtwork();
  initPolyLive();
  initAirlock();
  initBenchmarks();
  initInstall();
  initMotionAndRail();
});

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function isDarkTheme(): boolean {
  return document.documentElement.getAttribute('data-theme') === 'dark';
}

/* ==========================================================================
   1. DUAL-THEME FULL-PAGE SWITCHER (Light Engineering Paper <-> Dark Enterprise)
   ========================================================================== */
function initThemeToggle(): void {
  const btn = document.getElementById('gh-theme-toggle') as HTMLButtonElement | null;
  const lbl = document.getElementById('gh-theme-label');
  if (!btn || !lbl) return;

  btn.addEventListener('click', () => {
    const nextDark = !isDarkTheme();
    document.documentElement.setAttribute('data-theme', nextDark ? 'dark' : 'light');
    btn.setAttribute('aria-pressed', String(nextDark));
    lbl.textContent = nextDark ? 'Light Paper' : 'Dark Enterprise';
  });
}

/* ==========================================================================
   2. HERO GRAPH-PAPER MULTI-AGENT BRANCH CANVAS
   ========================================================================== */
function initHeroGraph(): void {
  const canvas = document.getElementById('gh-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-gh-view]'));
  let activeView: 'agents' | 'wiki' | 'airlock' = 'agents';

  tabs.forEach((t) => {
    t.addEventListener('click', () => {
      activeView = (t.dataset.ghView as 'agents' | 'wiki' | 'airlock') || 'agents';
      tabs.forEach((x) => {
        const active = x === t;
        x.classList.toggle('is-active', active);
        x.setAttribute('aria-selected', String(active));
      });
    });
  });

  // Hero fused form copy button
  const heroCopyBtn = document.getElementById('gh-hero-copy');
  const heroCmd = document.getElementById('gh-hero-cmd');
  heroCopyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(heroCmd?.textContent || '');
    } catch {
      // ignore
    }
    heroCopyBtn.textContent = '已复制命令';
    window.setTimeout(() => {
      heroCopyBtn.textContent = '复制安装命令';
    }, 1800);
  });

  const draw = (time: number) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(200, Math.round(rect.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const dark = isDarkTheme();
    const gridCol = dark ? '#161d18' : '#eef2ef';
    const inkCol = dark ? '#ffffff' : '#000000';
    const mutedCol = dark ? '#a4aea6' : '#58635b';
    const green = dark ? '#5fed83' : '#08872b';
    const borderCol = dark ? '#353d37' : '#d2d9d4';
    const tileBg = dark ? '#0f1511' : '#f9fbf9';

    // Subtle internal graph paper
    ctx.strokeStyle = gridCol;
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 24; y < h; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const sec = time * 0.001;
    const compact = w < 640;
    const branches = ['claude-code', 'codex', 'pi-agent', 'antigravity'];
    const leftX = compact ? 16 : 36;
    const nodeW = compact ? 102 : 138;
    const coreX = compact ? leftX + nodeW + 34 : w * 0.42;
    const coreW = compact ? Math.max(122, w - coreX - 16) : 210;
    const rightX = w * 0.76;
    const rightW = 196;

    // Draw Git-branch style merge tracks into PolyStrata core
    branches.forEach((b, idx) => {
      const y = 36 + idx * ((h - 72) / 3);
      const targetY = h * 0.5 + (idx - 1.5) * 14;

      ctx.beginPath();
      ctx.moveTo(leftX + nodeW, y);
      ctx.bezierCurveTo(leftX + nodeW + 32, y, coreX - 32, targetY, coreX, targetY);
      ctx.strokeStyle = activeView === 'agents' ? green : borderCol;
      ctx.lineWidth = activeView === 'agents' ? 1.8 : 1.2;
      ctx.stroke();

      // Commit pulse traveling along branch
      const p = prefersReducedMotion ? 0.5 : (sec * (0.4 + idx * 0.06) + idx * 0.25) % 1;
      const x0 = leftX + nodeW;
      const c1 = x0 + 32;
      const c2 = coreX - 32;
      const px = (1 - p) ** 3 * x0 + 3 * (1 - p) ** 2 * p * c1 + 3 * (1 - p) * p ** 2 * c2 + p ** 3 * coreX;
      const py = (1 - p) ** 3 * y + 3 * (1 - p) ** 2 * p * y + 3 * (1 - p) * p ** 2 * targetY + p ** 3 * targetY;
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = green;
      ctx.fill();

      // Branch chip
      ctx.fillStyle = tileBg;
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(leftX, y - 14, nodeW, 28, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = green;
      ctx.beginPath();
      ctx.arc(leftX + 12, y, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = inkCol;
      ctx.font = compact ? '500 10px "JetBrains Mono", monospace' : '500 11.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(b, leftX + 22, y);
    });

    // Central LingerX Core Node
    const coreY = h * 0.5 - 52;
    ctx.fillStyle = tileBg;
    ctx.strokeStyle = green;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(coreX, coreY, coreW, 104, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = green;
    ctx.fillRect(coreX, coreY, 4, 104);

    ctx.fillStyle = inkCol;
    ctx.font = compact ? '600 12px "Mona Sans", sans-serif' : '600 14px "Mona Sans", sans-serif';
    ctx.fillText(compact ? 'PolyStrata Core' : 'PolyStrata + BasinKV', coreX + 14, coreY + 26);
    ctx.fillStyle = mutedCol;
    ctx.font = '400 11px "JetBrains Mono", monospace';
    ctx.fillText('125B · 45.5 tok/s', coreX + 14, coreY + 52);
    ctx.fillText(activeView === 'airlock' ? 'AIR-GAP 0 B LOCKED' : 'HOT VRAM · WARM RAM', coreX + 14, coreY + 76);

    // Right Output Column on desktop
    if (!compact && w > 760) {
      const topY = h * 0.28;
      const botY = h * 0.72;

      const drawOut = (cy: number, title: string, sub: string, active: boolean) => {
        ctx.beginPath();
        ctx.moveTo(coreX + coreW, h * 0.5);
        ctx.bezierCurveTo(coreX + coreW + 34, h * 0.5, rightX - 34, cy, rightX, cy);
        ctx.strokeStyle = active ? green : borderCol;
        ctx.lineWidth = active ? 1.8 : 1.2;
        ctx.stroke();

        ctx.fillStyle = tileBg;
        ctx.strokeStyle = active ? green : borderCol;
        ctx.lineWidth = active ? 1.5 : 1;
        ctx.beginPath();
        ctx.roundRect(rightX, cy - 30, rightW, 60, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = inkCol;
        ctx.font = '500 13px "Mona Sans", sans-serif';
        ctx.fillText(title, rightX + 14, cy - 8);
        ctx.fillStyle = active ? green : mutedCol;
        ctx.font = '400 11px "JetBrains Mono", monospace';
        ctx.fillText(sub, rightX + 14, cy + 14);
      };

      drawOut(topY, 'Memory Wiki', 'LoCoMo 95.0% · Markdown', activeView === 'wiki');
      drawOut(botY, 'Privacy Airlock', activeView === 'airlock' ? 'AIR-GAP 0 B · 4 DAEMONS' : 'RAM Scrub · SHA-256 Lock', activeView === 'airlock');
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(draw);
    }
  };

  draw(0);
}

/* ==========================================================================
   3. MODULE 1: POLYSTRATA MOE + BASINKV
   ========================================================================== */
interface GhPolyTier {
  title: string;
  ctx: string;
  eyebrow: string;
  speed: number;
  speedDflash?: number;
  summary: string;
  hw: string;
  model: string;
  range: string;
  rangeDflash?: string;
  hot: number;
  warm: number;
  cold: number;
}

const GH_POLY: Record<string, GhPolyTier> = {
  t8: {
    title: 'POLYSTRATA · QWEN4-35B-A3B',
    ctx: '128K BASINKV',
    eyebrow: 'CONSUMER 8 GB VRAM · BASINKV SPARSE',
    speed: 88.4,
    summary: 'Qwen4-35B-A3B 在消费级 8 GB 显存下以 BasinKV 稀疏长上下文卸载稳跑 128K，实测速度飙至 82–94 tok/s。',
    hw: 'NVIDIA 消费级 8 GB VRAM',
    model: 'Qwen4-35B-A3B',
    range: '82–94 tok/s @ 128K',
    hot: 72,
    warm: 24,
    cold: 4,
  },
  t12: {
    title: 'POLYSTRATA · QWEN3.8-FLASH-NEXT 125B',
    ctx: '125B MOE',
    eyebrow: 'RTX 3060 12 GB + 64 GB RAM · 125B',
    speed: 45.5,
    summary: '消费级 RTX 3060 12 GB + 64 GB RAM 协同驱动 125B Claude 级模型，热/温/冷专家零阻塞调度达 45.5 tok/s。',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B)',
    range: '45.5 tok/s（Claude 级本地）',
    hot: 46,
    warm: 44,
    cold: 10,
  },
  t24: {
    title: 'POLYSTRATA · RTX 4090 D 24 GB',
    ctx: '256K BASINKV',
    eyebrow: 'RTX 4090 D 24 GB · 256K + DFLASH2',
    speed: 168.0,
    speedDflash: 399.0,
    summary: 'RTX 4090 D 24 GB 稳跑 256K 超长上下文达 131–191 tok/s，启用 DFlash2 投机解码后峰值飙至 399 tok/s。',
    hw: 'NVIDIA RTX 4090 D 24 GB',
    model: 'Qwen4-35B-A3B / Qwen3.8-Flash-Next',
    range: '131–191 tok/s @ 256K',
    rangeDflash: '峰值 399 tok/s（DFlash2 已启用）',
    hot: 86,
    warm: 12,
    cold: 2,
  },
  tm5: {
    title: 'POLYSTRATA · APPLE M5 ULTRA',
    ctx: '256K UNIFIED',
    eyebrow: 'APPLE M5 ULTRA · UNIFIED 256K',
    speed: 105.0,
    summary: 'Apple M5 Ultra 统一内存架构消除 PCIe 传输瓶颈，配合 BasinKV 在 256K 上下文下稳定输出 105 tok/s。',
    hw: 'Apple M5 Ultra',
    model: 'Qwen4-35B-A3B / 旗舰 256K',
    range: '稳定 105 tok/s @ 256K',
    hot: 92,
    warm: 8,
    cold: 0,
  },
};

function initGhPoly(): void {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-gh-tier]'));
  const dflashBtn = document.getElementById('gh-dflash-btn') as HTMLButtonElement | null;
  const canvas = document.getElementById('gh-poly-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') || null;

  let tierKey = 't8';
  let dflash = false;
  const speedObj = { v: GH_POLY.t8.speed };

  const sync = () => {
    const t = GH_POLY[tierKey];
    const target = tierKey === 't24' && dflash && t.speedDflash ? t.speedDflash : t.speed;

    if (dflashBtn) {
      dflashBtn.hidden = tierKey !== 't24';
      dflashBtn.setAttribute('aria-pressed', String(dflash));
      dflashBtn.textContent = dflash ? 'DFlash2 已启 · 399 tok/s' : '启用 DFlash2 · 399 tok/s';
    }

    const set = (id: string, val: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    set('gh-poly-title', t.title);
    set('gh-poly-ctx', tierKey === 't24' && dflash ? 'DFLASH2 · 399' : t.ctx);
    set('gh-poly-eyebrow', t.eyebrow);
    set('gh-poly-summary', t.summary);
    set('gh-poly-hw', t.hw);
    set('gh-poly-model', t.model);
    set('gh-poly-range', tierKey === 't24' && dflash && t.rangeDflash ? t.rangeDflash : t.range);
    set('gh-poly-dist', `VRAM ${t.hot}% · RAM ${t.warm}% · NVMe ${t.cold}%`);

    const numEl = document.getElementById('gh-poly-speed');
    if (prefersReducedMotion) {
      speedObj.v = target;
      if (numEl) numEl.textContent = target.toFixed(1);
    } else {
      gsap.to(speedObj, {
        v: target,
        duration: 0.6,
        ease: 'power2.out',
        onUpdate: () => {
          if (numEl) numEl.textContent = speedObj.v.toFixed(1);
        },
      });
    }
  };

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      tierKey = b.dataset.ghTier || 't8';
      if (tierKey !== 't24') dflash = false;
      btns.forEach((x) => {
        const active = x === b;
        x.classList.toggle('is-active', active);
        x.setAttribute('aria-selected', String(active));
      });
      sync();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    dflash = !dflash;
    sync();
  });

  sync();

  if (!canvas || !ctx) return;

  const draw = (time: number) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width));
    const h = Math.max(200, Math.round(rect.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const dark = isDarkTheme();
    const green = dark ? '#5fed83' : '#08872b';
    const wash = dark ? '#0d3024' : '#ebf9f4';
    const trackBg = dark ? '#0f1511' : '#f2f5f3';
    const lineCol = dark ? '#191f1b' : '#e4ebe6';
    const inkCol = dark ? '#ffffff' : '#000000';
    const mutedCol = dark ? '#a4aea6' : '#58635b';

    const t = GH_POLY[tierKey];
    const sec = time * 0.001;
    const mult = tierKey === 't24' && dflash ? 2.4 : 1.0;

    // Contribution-grid style MoE blocks
    const tiers = [
      { label: 'HOT · VRAM', pct: t.hot, y: 42 },
      { label: 'WARM · RAM', pct: t.warm, y: 98 },
      { label: 'COLD · NVME', pct: t.cold, y: 154 },
    ];

    const startX = 122;
    const availW = w - startX - 24;
    const cols = 16;
    const gap = 4;
    const cellW = Math.max(8, (availW - (cols - 1) * gap) / cols);

    tiers.forEach((tr, rowIdx) => {
      ctx.fillStyle = rowIdx === 0 ? inkCol : mutedCol;
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(tr.label, 18, tr.y);

      const activeCells = Math.round((tr.pct / 100) * cols);
      const pulseCol = prefersReducedMotion ? activeCells - 1 : Math.floor((sec * 7 * mult + rowIdx * 3) % Math.max(1, activeCells));

      for (let c = 0; c < cols; c++) {
        const cx = startX + c * (cellW + gap);
        const isActive = c < activeCells;
        const isPulse = isActive && c === pulseCol;
        ctx.fillStyle = isPulse ? green : isActive ? (rowIdx === 0 ? wash : trackBg) : trackBg;
        ctx.strokeStyle = isActive && rowIdx === 0 ? green : lineCol;
        ctx.lineWidth = 1;
        ctx.fillRect(cx, tr.y - 11, cellW, 22);
        ctx.strokeRect(cx, tr.y - 11, cellW, 22);
      }
    });

    // BasinKV Curve
    const baseY = h - 30;
    ctx.strokeStyle = lineCol;
    ctx.beginPath();
    ctx.moveTo(18, baseY);
    ctx.lineTo(w - 18, baseY);
    ctx.stroke();

    ctx.beginPath();
    for (let x = 18; x <= w - 18; x += 6) {
      const n = (x - 18) / (w - 36);
      const sink = Math.exp(-n * 7.5) * 32;
      const tail = Math.exp(-(1 - n) * 7.5) * 34;
      const wave = prefersReducedMotion ? 0 : Math.sin(n * 16 - sec * 2.5 * mult) * 2;
      const y = baseY - (sink + tail + 4 + wave);
      if (x === 18) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = green;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = mutedCol;
    ctx.font = '400 10px "JetBrains Mono", monospace';
    ctx.fillText('BASINKV SPARSE KV ALLOCATION (128K – 256K)', 18, h - 10);

    if (!prefersReducedMotion) {
      requestAnimationFrame(draw);
    }
  };

  draw(0);
}

/* ==========================================================================
   4. MODULE 2: PRIVACY AIRLOCK + AIR-GAP 0 B
   ========================================================================== */
const GH_SCENES: Record<string, { raw: string; wire: string; restore: string; bytes: string }> = {
  apikey: {
    raw: '校验生产密钥 <mark>sk-live-77a9b4c1e02f8d30</mark> 对账接口连通性。',
    wire: '校验生产密钥 <mark>[GH_AIRLOCK_KEY_01]</mark> 对账接口连通性。',
    restore: '返回 200 OK：密钥 <mark>sk-live-77a9b4c1e02f8d30</mark> 延迟 11 ms（原位还原）。',
    bytes: '142 B',
  },
  intranet: {
    raw: '分析内网节点 <mark>10.24.8.19</mark> 慢查询日志并生成索引 PR。',
    wire: '分析内网节点 <mark>[INTERNAL_NODE_02]</mark> 慢查询日志并生成索引 PR。',
    restore: '已为 <mark>10.24.8.19</mark> 生成复合索引迁移脚本，待人工审批。',
    bytes: '168 B',
  },
  codename: {
    raw: '汇总机密项目 <mark>Project Helios-Q4</mark> 研发里程碑与风险清单。',
    wire: '汇总机密项目 <mark>[CODENAME_MASK_03]</mark> 研发里程碑与风险清单。',
    restore: '<mark>Project Helios-Q4</mark> 报告已还原并写入本机 Markdown Memory Wiki。',
    bytes: '154 B',
  },
};

function initGhAirlock(): void {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-gh-scene]'));
  const airgapBtn = document.getElementById('gh-airgap-btn') as HTMLButtonElement | null;
  const canvas = document.getElementById('gh-airlock-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') || null;

  let scene = 'apikey';
  let airgap = false;

  const update = () => {
    const s = GH_SCENES[scene];
    const setHtml = (id: string, html: string) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = html;
    };
    const setTxt = (id: string, txt: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };

    setHtml('gh-raw-line', s.raw);
    setHtml('gh-restore-line', s.restore);

    const wireRow = document.getElementById('gh-wire-row');
    const bytesChip = document.getElementById('gh-airlock-bytes');
    const trayChip = document.getElementById('gh-tray-lock-state');
    const tray = document.getElementById('gh-airlock-tray');

    if (airgap) {
      wireRow?.classList.add('is-blocked');
      bytesChip?.classList.add('is-danger');
      trayChip?.classList.add('is-danger');
      tray?.classList.add('tray-accent-danger');
      setTxt('gh-wire-gutter', '0 B');
      setHtml('gh-wire-line', '<mark>AIR-GAP HARD LOCK · 0 B</mark> 公网出站已硬阻断，改由本机四进程离线闭环。');
      setTxt('gh-airlock-mode', 'AIR-GAP 0 B · 4 LOCAL DAEMONS LOCKED');
      setTxt('gh-airlock-bytes', 'OUTBOUND 0 B');
      setTxt('gh-tray-lock-state', 'AIR-GAP 0 B LOCKED');
      setTxt('gh-proc-core', '离线硬锁 · 0 B');
      if (airgapBtn) {
        airgapBtn.textContent = '已锁定 Air-Gap 0 B（点击解除）';
        airgapBtn.setAttribute('aria-pressed', 'true');
      }
    } else {
      wireRow?.classList.remove('is-blocked');
      bytesChip?.classList.remove('is-danger');
      trayChip?.classList.remove('is-danger');
      tray?.classList.remove('tray-accent-danger');
      setTxt('gh-wire-gutter', 'OUT');
      setHtml('gh-wire-line', s.wire);
      setTxt('gh-airlock-mode', 'VOLATILE RAM SCRUBBER · ZERO DISK WRITE');
      setTxt('gh-airlock-bytes', `OUTBOUND ${s.bytes}`);
      setTxt('gh-tray-lock-state', 'RAM MAP ACTIVE');
      setTxt('gh-proc-core', 'Airlock 双向脱敏中');
      if (airgapBtn) {
        airgapBtn.textContent = '开启 Air-Gap 0 B 纯本地硬锁';
        airgapBtn.setAttribute('aria-pressed', 'false');
      }
    }
  };

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      scene = b.dataset.ghScene || 'apikey';
      btns.forEach((x) => {
        const active = x === b;
        x.classList.toggle('is-active', active);
        x.setAttribute('aria-selected', String(active));
      });
      update();
    });
  });

  airgapBtn?.addEventListener('click', () => {
    airgap = !airgap;
    update();
  });

  update();

  if (!canvas || !ctx) return;

  const draw = (time: number) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width));
    const h = Math.max(200, Math.round(rect.height));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const dark = isDarkTheme();
    const green = dark ? '#5fed83' : '#08872b';
    const danger = dark ? '#ff7b72' : '#cf222e';
    const borderCol = dark ? '#353d37' : '#d2d9d4';
    const tileBg = dark ? '#0f1511' : '#f9fbf9';
    const inkCol = dark ? '#ffffff' : '#000000';
    const mutedCol = dark ? '#a4aea6' : '#58635b';

    const sec = time * 0.001;
    const cy = h * 0.46;
    const x1 = w * 0.16;
    const x2 = w * 0.5;
    const x3 = w * 0.84;

    const drawBox = (cx: number, title: string, sub: string, border: string) => {
      ctx.fillStyle = tileBg;
      ctx.strokeStyle = border;
      ctx.lineWidth = 1.4;
      ctx.fillRect(cx - 50, cy - 38, 100, 76);
      ctx.strokeRect(cx - 50, cy - 38, 100, 76);

      ctx.fillStyle = inkCol;
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(title, cx, cy - 8);
      ctx.fillStyle = mutedCol;
      ctx.font = '400 10px "Mona Sans", sans-serif';
      ctx.fillText(sub, cx, cy + 14);
    };

    drawBox(x1, 'LOCAL RAM', '易失内存明文', borderCol);
    drawBox(x2, 'AIRLOCK', airgap ? '0 B 硬锁' : '脱敏 / SSE', airgap ? danger : green);
    drawBox(x3, 'CLOUD API', airgap ? '公网已切断' : '仅见占位符', borderCol);

    // Local tunnel
    ctx.strokeStyle = green;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x1 + 50, cy);
    ctx.lineTo(x2 - 50, cy);
    ctx.stroke();

    const p1 = prefersReducedMotion ? 0.5 : (sec * 0.7) % 1;
    ctx.fillStyle = green;
    ctx.fillRect(x1 + 50 + (x2 - 50 - (x1 + 50)) * p1 - 3, cy - 3, 6, 6);

    // Cloud tunnel
    if (airgap) {
      const cutX = (x2 + 50 + x3 - 50) / 2;
      ctx.strokeStyle = danger;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x2 + 50, cy);
      ctx.lineTo(x3 - 50, cy);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cutX - 9, cy - 9);
      ctx.lineTo(cutX + 9, cy + 9);
      ctx.moveTo(cutX + 9, cy - 9);
      ctx.lineTo(cutX - 9, cy + 9);
      ctx.stroke();
    } else {
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x2 + 50, cy - 8);
      ctx.lineTo(x3 - 50, cy - 8);
      ctx.moveTo(x3 - 50, cy + 8);
      ctx.lineTo(x2 + 50, cy + 8);
      ctx.stroke();

      const span = x3 - 50 - (x2 + 50);
      const po = prefersReducedMotion ? 0.5 : (sec * 0.55) % 1;
      const pi = prefersReducedMotion ? 0.5 : (sec * 0.55 + 0.5) % 1;

      ctx.fillStyle = green;
      ctx.fillRect(x2 + 50 + span * po - 3, cy - 11, 6, 6);
      ctx.fillStyle = inkCol;
      ctx.fillRect(x3 - 50 - span * pi - 3, cy + 5, 6, 6);
    }

    ctx.fillStyle = mutedCol;
    ctx.font = '400 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      airgap ? 'AUDIT: 0 B EXTERNAL EGRESS · AIR-GAP ENFORCED' : 'AUDIT: ZERO PLAINTEXT LEAK · SSE RESTORE < 1 MS',
      18,
      h - 14
    );

    if (!prefersReducedMotion) {
      requestAnimationFrame(draw);
    }
  };

  draw(0);
}

/* ==========================================================================
   5. MODULE 3: 6 HARDWARE TIERS + LOCOMO 95.0% + LINGER BENCHMARK 55.6%
   ========================================================================== */
const GH_HW = [
  { hw: 'Mac 16 GB', vendor: 'mac', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: 31.5, tier: '≈ Gemini 2.5 Pro', rec: false },
  { hw: 'Mac 24 GB', vendor: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6', rec: false },
  { hw: 'Mac 32 GB', vendor: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: 54.2, tier: '≈ Claude Sonnet 4.6', rec: false },
  { hw: 'NVIDIA 8 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: 53.9, tier: '≈ Claude Sonnet 4.6', rec: false },
  { hw: 'NVIDIA 12 GB + 32 GB', vendor: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: 53.9, tier: '≈ Claude Sonnet 4.6', rec: false },
  { hw: 'NVIDIA 24 GB + 64 GB', vendor: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6', rec: true },
];

const GH_LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, text: '95.0%', leader: true },
  { name: 'Zep', val: 94.7, text: '94.7%', leader: false },
  { name: 'Mem0', val: 92.5, text: '92.5%', leader: false },
  { name: 'Hindsight', val: 92.0, text: '92.0%', leader: false },
  { name: 'GPT-4o-mini', val: 72.9, text: '72.9%', leader: false },
  { name: 'OpenAI Memory', val: 52.9, text: '52.9%', leader: false },
];

const GH_LINGER = [
  { name: 'Inkling 2 Mini（本地 RTX 5060 8 GB）', val: 55.6, text: '55.6% (20/36)', leader: true },
  { name: 'GPT-5.6-Sol', val: 41.7, text: '41.7%', leader: false },
  { name: 'GPT-5.6-Luna', val: 22.2, text: '22.2%', leader: false },
];

function initGhBenchmarks(): void {
  const tableEl = document.getElementById('gh-hw-table');
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-gh-hw]'));

  const renderRows = (filter: string) => {
    if (!tableEl) return;
    const rows = filter === 'all' ? GH_HW : GH_HW.filter((r) => r.vendor === filter);
    tableEl.innerHTML = rows
      .map(
        (r) => `
      <div class="compare-data-row ${r.rec ? 'is-recommended' : ''}">
        <span class="c-hw"><span class="c-check" aria-hidden="true">✓</span>${r.hw}</span>
        <span class="c-model">${r.model}</span>
        <div class="c-speed-box">
          <span class="c-speed-val">${r.speed} tok/s</span>
          <div class="c-bar-track"><div class="c-bar-fill" style="width:${Math.round((r.speed / 128.5) * 100)}%"></div></div>
        </div>
        <span class="c-score">${r.score}</span>
        <span class="c-tier">${r.tier}</span>
      </div>`
      )
      .join('');
  };

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => {
        const active = x === b;
        x.classList.toggle('is-active', active);
        x.setAttribute('aria-selected', String(active));
      });
      renderRows(b.dataset.ghHw || 'all');
    });
  });

  renderRows('all');

  const renderBars = (id: string, data: typeof GH_LOCOMO) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = data
      .map(
        (d) => `
      <div class="gh-bar-item ${d.leader ? 'is-leader' : ''}">
        <div class="gh-bar-meta"><span>${d.name}</span><span>${d.text}</span></div>
        <div class="gh-bar-track"><div class="gh-bar-fill" style="width:${d.val}%"></div></div>
      </div>`
      )
      .join('');
  };

  renderBars('gh-locomo-bars', GH_LOCOMO);
  renderBars('gh-linger-bars', GH_LINGER);
}

/* ==========================================================================
   6. MODULE 4: INSTALL + ED25519 DRY RUN + SHA-256 HASH LOCK
   ========================================================================== */
const GH_PLATS: Record<string, { strip: string; cmd: string; desc: string }> = {
  macos: {
    strip: 'RECOMMENDED · MACOS APPLE SILICON (.DMG / ONE-LINER)',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    desc: '支持 Apple Silicon (.dmg) 与一行脚本安装，支持 LINGERX_DRY_RUN=1 零副作用预检，免 sudo，升级完整保留 ~/.lingerx。',
  },
  windows: {
    strip: 'WINDOWS X64 · SETUP.EXE / PORTABLE.ZIP (NO WSL)',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    desc: '原生 Windows x64 包内置 PowerShell 与 Git Bash，免装 WSL、免 UAC 提权，强制 SHA-256 与 Ed25519 验签。',
  },
  linux: {
    strip: 'LINUX X64 · .TAR.GZ / DOCKER COMPOSE',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    desc: '提供原生 .tar.gz 与 Docker Compose 编排，免 sudo，升级完整保留 ~/.lingerx 本地知识图谱与配置。',
  },
  mobile: {
    strip: 'MOBILE · ANDROID (.APK) & IOS TESTFLIGHT',
    cmd: 'lingerx pair --mobile --airlock-ed25519 # Android .apk & iOS TestFlight',
    desc: 'Android 原生 .apk 与 iOS TestFlight 移动端伴侣，局域网 Ed25519 配对审批 SHA-256 外发并实时监控 Live Center。',
  },
};

function initGhInstall(): void {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-gh-plat]'));
  const copyBtn = document.getElementById('gh-copy-cmd');
  const dryBtn = document.getElementById('gh-dryrun-btn');
  const dryLog = document.getElementById('gh-dryrun-log');
  const dryState = document.getElementById('gh-dryrun-state');

  let plat = 'macos';
  let timer: number | null = null;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      plat = b.dataset.ghPlat || 'macos';
      btns.forEach((x) => {
        const active = x === b;
        x.classList.toggle('is-active', active);
        x.setAttribute('aria-selected', String(active));
      });
      const p = GH_PLATS[plat];
      const e1 = document.getElementById('gh-plat-strip');
      const e2 = document.getElementById('gh-install-cmd');
      const e3 = document.getElementById('gh-plat-desc');
      if (e1) e1.textContent = p.strip;
      if (e2) e2.textContent = p.cmd;
      if (e3) e3.textContent = p.desc;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(GH_PLATS[plat].cmd);
    } catch {
      // ignore
    }
    copyBtn.textContent = '已复制到剪贴板';
    window.setTimeout(() => {
      copyBtn.textContent = '复制安装命令';
    }, 1800);
  });

  dryBtn?.addEventListener('click', () => {
    if (timer) window.clearInterval(timer);
    const lines = [
      `$ LINGERX_DRY_RUN=1 ${GH_PLATS[plat].cmd}`,
      '[preflight] dry-run=1 · zero filesystem writes · no sudo/UAC',
      '[cloudflare-worker] Fail-Closed release manifest fetched (v0.13.0)',
      '[ed25519] pinned pubkey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[ed25519] signature verification: PASS',
      '[sha256] archive integrity: VERIFIED · ~/.lingerx preserved',
      '[done] ready for verified native installation.',
    ];
    if (dryState) dryState.textContent = 'VERIFYING…';
    if (!dryLog) return;

    if (prefersReducedMotion) {
      dryLog.textContent = lines.join('\n');
      if (dryState) dryState.textContent = 'ED25519 VERIFIED';
      return;
    }

    let idx = 0;
    dryLog.textContent = '';
    timer = window.setInterval(() => {
      idx += 1;
      dryLog.textContent = lines.slice(0, idx).join('\n');
      if (idx >= lines.length) {
        if (timer) window.clearInterval(timer);
        if (dryState) dryState.textContent = 'ED25519 VERIFIED';
      }
    }, 220);
  });

  // SHA-256 Hash Lock Approval Card
  const orig = '{"event":"release_dispatch","tag":"v0.13.0","channel":"ops@corp.local","ed25519":true}';
  const tampered = '{"event":"release_dispatch","tag":"v0.13.0","channel":"ops@corp.evil","ed25519":true}';
  const expHash = '4e9b71c3a8d025f61e4b8c9d03f7a215...6c1d';
  const badHash = 'b704e2a19f5c88d3e21a6074bc9d11e8...3f9a';

  const strip = document.getElementById('gh-hash-strip');
  const stripTxt = document.getElementById('gh-hash-strip-text');
  const payloadEl = document.getElementById('gh-payload-code');
  const actEl = document.getElementById('gh-hash-act');
  const actRow = document.getElementById('gh-hash-act-row');
  const fbEl = document.getElementById('gh-hash-feedback');
  const approveBtn = document.getElementById('gh-approve-btn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('gh-tamper-btn') as HTMLButtonElement | null;
  const resetBtn = document.getElementById('gh-reset-btn') as HTMLButtonElement | null;

  let isTampered = false;

  approveBtn?.addEventListener('click', () => {
    if (isTampered) return;
    strip?.classList.remove('is-danger');
    if (stripTxt) stripTxt.textContent = 'SHA-256 PAYLOAD HASH LOCK · 已验签放行';
    if (fbEl) {
      fbEl.textContent = 'SHA-256 哈希严格匹配，外发指令已由本机审批放行并记录审计追踪。';
      fbEl.classList.remove('is-halted');
    }
    if (resetBtn) resetBtn.hidden = false;
  });

  tamperBtn?.addEventListener('click', () => {
    isTampered = true;
    strip?.classList.add('is-danger');
    actRow?.classList.add('is-mismatch');
    if (stripTxt) stripTxt.textContent = 'SHA-256 PAYLOAD HASH LOCK · 篡改熔断 HALTED';
    if (payloadEl) payloadEl.textContent = tampered;
    if (actEl) actEl.textContent = badHash;
    if (fbEl) {
      fbEl.textContent = '熔断触发！外发载荷检测到 1 字节篡改（local → evil），SHA-256 摘要不匹配，已立即阻断。';
      fbEl.classList.add('is-halted');
    }
    if (approveBtn) approveBtn.disabled = true;
    if (resetBtn) resetBtn.hidden = false;
  });

  resetBtn?.addEventListener('click', () => {
    isTampered = false;
    strip?.classList.remove('is-danger');
    actRow?.classList.remove('is-mismatch');
    if (stripTxt) stripTxt.textContent = 'SHA-256 PAYLOAD HASH LOCK · 待审批';
    if (payloadEl) payloadEl.textContent = orig;
    if (actEl) actEl.textContent = expHash;
    if (fbEl) {
      fbEl.textContent = '哈希一致：点击「批准并放行」签署外发，或点击「模拟 1 字节篡改」验证即时熔断。';
      fbEl.classList.remove('is-halted');
    }
    if (approveBtn) approveBtn.disabled = false;
    resetBtn.hidden = true;
  });
}

/* ==========================================================================
   7. GSAP SCROLL CHOREOGRAPHY
   ========================================================================== */
function initScroll(): void {
  if (prefersReducedMotion) return;
  const targets = document.querySelectorAll<HTMLElement>('.screenshot-tray, .addon-cell, .pricing-tier-cell');
  targets.forEach((el) => {
    gsap.fromTo(
      el,
      { y: 18, opacity: 0.94 },
      {
        y: 0,
        opacity: 1,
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
}

initThemeToggle();
initHeroGraph();
initGhPoly();
initGhAirlock();
initGhBenchmarks();
initGhInstall();
initScroll();

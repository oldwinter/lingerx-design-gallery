import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
 * 1. Hero Canvas 2D: Zero-Gradient Solid-Color-Block Botanical-Roast Craft
 * -------------------------------------------------------------------------- */
function initSbHeroCanvas() {
  const canvas = document.getElementById('sbHeroCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 520;
  let h = 440;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth || 520;
    h = canvas.clientHeight || 440;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const tokens = Array.from({ length: 22 }, (_, i) => ({
    angle: (i / 22) * Math.PI * 2,
    orbit: i % 3,
    speed: (i % 2 === 0 ? 1 : -1) * (0.006 + (i % 4) * 0.002),
    r: 4 + (i % 3) * 1.5,
  }));

  let rafId = 0;
  const draw = (ms: number) => {
    const t = ms * 0.001;
    ctx.clearRect(0, 0, w, h);

    // Solid House Green canvas (Zero gradients per Starbucks DESIGN.md!)
    ctx.fillStyle = '#1e3932';
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.46;
    const baseR = Math.min(w, h) * 0.34;

    // Concentric solid craft rings (Green Uplift, Starbucks Green, Green Accent, Mint)
    const rings = [
      { r: baseR * 1.18, color: '#2b5148', stroke: false },
      { r: baseR * 0.88, color: '#006241', stroke: false },
      { r: baseR * 0.58, color: '#00754a', stroke: false },
      { r: baseR * 0.32, color: '#f2f0eb', stroke: false },
    ];

    rings.forEach((ring, idx) => {
      const pulse = prefersReducedMotion ? 0 : Math.sin(t * 1.4 + idx * 0.9) * 3;
      ctx.beginPath();
      ctx.arc(cx, cy, ring.r + pulse, 0, Math.PI * 2);
      ctx.fillStyle = ring.color;
      ctx.fill();
    });

    // Gold ceremonial dashed orbit ring
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(prefersReducedMotion ? 0 : t * 0.16);
    ctx.setLineDash([6, 8]);
    ctx.strokeStyle = '#cba258';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 1.03, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Orbiting solid token beads
    const orbitRadii = [baseR * 0.58, baseR * 0.88, baseR * 1.18];
    const orbitColors = ['#d4e9e2', '#cba258', '#f2f0eb'];
    tokens.forEach((p) => {
      if (!prefersReducedMotion) p.angle += p.speed;
      const rr = orbitRadii[p.orbit];
      const px = cx + Math.cos(p.angle) * rr;
      const py = cy + Math.sin(p.angle) * rr;
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fillStyle = orbitColors[p.orbit];
      ctx.fill();
    });

    // Center bold typography emblem
    ctx.fillStyle = '#006241';
    ctx.font = '700 22px "Nunito Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('125B', cx, cy + 2);
    ctx.fillStyle = '#33433d';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText('LOCAL CORE', cx, cy + 19);

    // Bottom 3 solid color-block stratum pills
    ctx.textAlign = 'left';
    const labels = [
      { txt: 'VRAM HOT', col: '#00754a', x: 20 },
      { txt: 'RAM WARM', col: '#d4e9e2', x: w * 0.37 },
      { txt: 'NVMe COLD', col: '#cba258', x: w * 0.7 },
    ];
    labels.forEach((lbl) => {
      ctx.fillStyle = lbl.col;
      ctx.fillRect(lbl.x, h - 26, 10, 10);
      ctx.fillStyle = '#f2f0eb';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(lbl.txt, lbl.x + 16, h - 17);
    });

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(draw);
    }
  };

  draw(0);
  window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
}

/* --------------------------------------------------------------------------
 * 2. Module 1: Starbucks PDP Cup-Size PolyStrata + BasinKV Live Visualizer
 * -------------------------------------------------------------------------- */
interface SbPolyTier {
  model: string;
  ctx: string;
  speed: number;
  range: string;
  title: string;
  desc: string;
  vram: number;
  ram: number;
  nvme: number;
  vramTxt: string;
  ramTxt: string;
  nvmeTxt: string;
}

const SB_TIERS: Record<string, SbPolyTier> = {
  tall: {
    model: 'Qwen4-35B-A3B · BasinKV 128K 稀疏卸载',
    ctx: '128K CONTEXT',
    speed: 88,
    range: '实测 82–94 tok/s · 消费级 8 GB 显存',
    title: 'Tall 8 GB 显存，轻松驾驭 128K 长上下文',
    desc: 'Qwen4-35B-A3B 搭配 BasinKV 稀疏长上下文卸载，让主流 8 GB 显存笔记本也能以 82–94 tok/s 流畅完成多轮代码与文档协作。',
    vram: 62,
    ram: 28,
    nvme: 10,
    vramTxt: '62% · 7.2 / 8 GB',
    ramTxt: '28% · 18 GB',
    nvmeTxt: '10% · 99.4% 命中',
  },
  grande: {
    model: 'Qwen3.8-Flash-Next 125B · RTX 3060 12 GB + 64 GB RAM',
    ctx: '125B FLAGSHIP',
    speed: 45.5,
    range: '实测 45.5 tok/s · 消费级 12 GB 跑 125B 旗舰模型',
    title: 'Grande 12 GB 显卡，本地醇厚跑出 125B Claude 级模型',
    desc: 'PolyStrata 将热专家锁在 12 GB GPU VRAM，温专家协同 64 GB 系统内存，冷专家按需由 NVMe 零阻塞调入，实测 45.5 tok/s。',
    vram: 38,
    ram: 48,
    nvme: 14,
    vramTxt: '38% · 11.3 / 12 GB',
    ramTxt: '48% · 52 / 64 GB',
    nvmeTxt: '14% · 零阻塞预取',
  },
  venti: {
    model: 'RTX 4090 D 24 GB · BasinKV 256K + DFlash2',
    ctx: '256K + DFLASH2',
    speed: 399,
    range: '常规 131–191 tok/s · 开启 DFlash2 峰值 399 tok/s',
    title: 'Venti 24 GB 4090 D，开启 DFlash2 直冲 399 tok/s',
    desc: '24 GB 大显存完整承接高频专家与 256K 超长窗口，开启 DFlash2 投机解码后吞吐峰值达 399 tok/s，零云端 API 费用。',
    vram: 82,
    ram: 15,
    nvme: 3,
    vramTxt: '82% · 22.4 / 24 GB',
    ramTxt: '15% · 14 GB 稀疏池',
    nvmeTxt: '3% · 冷层归档',
  },
  trenta: {
    model: 'Apple M5 Ultra · 统一高带宽内存 256K',
    ctx: '256K STEADY',
    speed: 105,
    range: 'Apple M5 Ultra 稳定 105 tok/s @ 256K',
    title: 'Trenta Apple M5 Ultra，全天候静音稳态 105 tok/s',
    desc: '依托统一高带宽内存与 BasinKV 稀疏调度，长时间并行驱动多位本地 Agent 依旧稳定输出 105 tok/s。',
    vram: 76,
    ram: 20,
    nvme: 4,
    vramTxt: '76% · 统一内存热区',
    ramTxt: '20% · BasinKV 稀疏池',
    nvmeTxt: '4% · 快照层',
  },
};

function initSbPolyStrata() {
  let active = 'tall';
  const modelEl = document.getElementById('sbPolyModel');
  const ctxEl = document.getElementById('sbPolyCtx');
  const speedEl = document.getElementById('sbPolySpeed');
  const rangeEl = document.getElementById('sbPolyRange');
  const titleEl = document.getElementById('sbPolyTitle');
  const descEl = document.getElementById('sbPolyDesc');
  const vramTxt = document.getElementById('sbVramText');
  const ramTxt = document.getElementById('sbRamText');
  const nvmeTxt = document.getElementById('sbNvmeText');
  const vramBar = document.getElementById('sbVramBar');
  const ramBar = document.getElementById('sbRamBar');
  const nvmeBar = document.getElementById('sbNvmeBar');

  const speedVal = { n: 88 };

  const select = (key: string) => {
    const t = SB_TIERS[key];
    if (!t) return;
    active = key;

    document.querySelectorAll<HTMLButtonElement>('[data-sb-tier]').forEach((btn) => {
      const match = btn.dataset.sbTier === key;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-selected', String(match));
    });

    if (modelEl) modelEl.textContent = t.model;
    if (ctxEl) ctxEl.textContent = t.ctx;
    if (rangeEl) rangeEl.textContent = t.range;
    if (titleEl) titleEl.textContent = t.title;
    if (descEl) descEl.textContent = t.desc;
    if (vramTxt) vramTxt.textContent = t.vramTxt;
    if (ramTxt) ramTxt.textContent = t.ramTxt;
    if (nvmeTxt) nvmeTxt.textContent = t.nvmeTxt;
    if (vramBar) vramBar.style.width = `${t.vram}%`;
    if (ramBar) ramBar.style.width = `${t.ram}%`;
    if (nvmeBar) nvmeBar.style.width = `${t.nvme}%`;

    if (speedEl) {
      if (prefersReducedMotion) {
        speedVal.n = t.speed;
        speedEl.textContent = Number.isInteger(t.speed) ? String(t.speed) : t.speed.toFixed(1);
      } else {
        gsap.to(speedVal, {
          n: t.speed,
          duration: 0.5,
          ease: 'power2.out',
          onUpdate: () => {
            speedEl.textContent = Number.isInteger(t.speed)
              ? String(Math.round(speedVal.n))
              : speedVal.n.toFixed(1);
          },
        });
      }
    }
  };

  document.querySelectorAll<HTMLButtonElement>('[data-sb-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.sbTier) select(btn.dataset.sbTier);
    });
  });

  const canvas = document.getElementById('sbPolyCanvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') ?? null;
  if (!canvas || !ctx) return;

  let w = 560;
  let h = 290;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth || 560;
    h = canvas.clientHeight || 290;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let rafId = 0;
  const draw = (ms: number) => {
    const time = ms * 0.001;
    const tier = SB_TIERS[active];
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#1e3932';
    ctx.fillRect(0, 0, w, h);

    // Solid stacked stratum blocks (like layered espresso/milk/foam craft, zero gradients!)
    const rows = [
      { label: 'GPU VRAM · HOT', pct: tier.vram, color: '#00754a', y: 40 },
      { label: 'SYS RAM · WARM', pct: tier.ram, color: '#d4e9e2', y: 100 },
      { label: 'NVMe SSD · COLD', pct: tier.nvme, color: '#cba258', y: 160 },
    ];

    rows.forEach((r, idx) => {
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(`${r.label} [${r.pct}%]`, 18, r.y - 8);

      ctx.fillStyle = '#2b5148';
      ctx.fillRect(18, r.y, w - 36, 22);

      const barW = ((w - 36) * r.pct) / 100;
      ctx.fillStyle = r.color;
      ctx.fillRect(18, r.y, barW, 22);

      // Animated solid circular bean/token traveling across stratum
      const travelX = 24 + (((time * (75 + tier.speed * 0.35) + idx * 120) % Math.max(32, w - 52)));
      ctx.beginPath();
      ctx.arc(travelX, r.y + 11, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    });

    // BasinKV Sparse Retention solid step line
    const topY = 212;
    const botY = h - 18;
    ctx.fillStyle = '#dfc49d';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText(`BASINKV SPARSE RETENTION (${tier.ctx})`, 18, topY - 6);

    ctx.beginPath();
    for (let i = 0; i <= 44; i++) {
      const f = i / 44;
      const x = 18 + f * (w - 36);
      const val = Math.min(1, Math.exp(-f * 8) * 0.9 + Math.exp(-(1 - f) * 7.5) * 0.95 + 0.14 + Math.sin(f * 11 + time * 1.8) * 0.04);
      const y = botY - val * (botY - topY - 4);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#d4e9e2';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(draw);
    }
  };

  draw(0);
  window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
}

/* --------------------------------------------------------------------------
 * 3. Module 2: Privacy Airlock "Open Kitchen" + Air-Gap 0 B Hard Lock
 * -------------------------------------------------------------------------- */
const SB_SCENES: Record<
  string,
  { input: string; out: string; restore: string; bytes: string; map: Array<[string, string]> }
> = {
  apikey: {
    input: '读取生产密钥 <span class="sb-tok-secret">sk-live-9f8a4c2d7e11b093</span> 检查门店结算接口延迟并给出排查清单。',
    out: '读取生产密钥 <span class="sb-tok-mask">[RAM_KEY_01]</span> 检查门店结算接口延迟并给出排查清单。',
    restore: '排查完成：已为 <span class="sb-tok-secret">sk-live-9f8a4c2d7e11b093</span> 生成限流与轮换方案（本地内存毫秒级原位还原）。',
    bytes: '412 B (已脱敏)',
    map: [
      ['sk-live-9f8a4c2d7e11b093', '[RAM_KEY_01]'],
      ['留存策略', '纯易失 RAM · 零落盘'],
    ],
  },
  ip: {
    input: '分析内网库存库 <span class="sb-tok-secret">10.24.8.19:5432</span> 与备份节点 <span class="sb-tok-secret">10.24.8.22</span> 的连接池抖动。',
    out: '分析内网库存库 <span class="sb-tok-mask">[HOST_A:5432]</span> 与备份节点 <span class="sb-tok-mask">[HOST_B]</span> 的连接池抖动。',
    restore: '已定位 <span class="sb-tok-secret">10.24.8.19:5432</span> 慢查询锁表并同步 <span class="sb-tok-secret">10.24.8.22</span> 切换脚本。',
    bytes: '386 B (已脱敏)',
    map: [
      ['10.24.8.19', '[HOST_A]'],
      ['10.24.8.22', '[HOST_B]'],
    ],
  },
  code: {
    input: '整理 <span class="sb-tok-secret">Project-Helios-Q4</span> 新品供应链报价，抄送负责人 <span class="sb-tok-secret">su.lin@corp.internal</span>。',
    out: '整理 <span class="sb-tok-mask">[CODENAME_07]</span> 新品供应链报价，抄送负责人 <span class="sb-tok-mask">[OWNER_02]</span>。',
    restore: '<span class="sb-tok-secret">Project-Helios-Q4</span> 报价摘要已完成，等待 <span class="sb-tok-secret">su.lin@corp.internal</span> 审核确认。',
    bytes: '430 B (已脱敏)',
    map: [
      ['Project-Helios-Q4', '[CODENAME_07]'],
      ['su.lin@corp.internal', '[OWNER_02]'],
    ],
  },
};

function initSbAirlock() {
  let scene = 'apikey';
  let airGapped = false;

  const card = document.getElementById('sbAirlockCard');
  const btn = document.getElementById('sbAirgapBtn');
  const inEl = document.getElementById('sbAirlockIn');
  const mapEl = document.getElementById('sbAirlockMap');
  const outEl = document.getElementById('sbAirlockOut');
  const restoreEl = document.getElementById('sbAirlockRestore');
  const bytesEl = document.getElementById('sbAirlockBytes');
  const midHead = document.getElementById('sbMidHead');
  const midBadge = document.getElementById('sbMidBadge');
  const endBadge = document.getElementById('sbEndBadge');
  const noteEl = document.getElementById('sbAirlockNote');

  const render = () => {
    const data = SB_SCENES[scene];
    if (!data) return;

    if (inEl) inEl.innerHTML = data.input;
    if (mapEl) {
      mapEl.innerHTML = data.map
        .map(([k, v]) => `<div class="sb-map-item"><span>${k}</span><strong>→ ${v}</strong></div>`)
        .join('');
    }
    if (restoreEl) restoreEl.innerHTML = data.restore;
    if (card) card.classList.toggle('is-airgapped', airGapped);
    if (btn) {
      btn.classList.toggle('is-locked', airGapped);
      btn.setAttribute('aria-pressed', String(airGapped));
      btn.textContent = airGapped ? 'Air-Gap 0 B 已锁定（点击解除）' : '开启 Air-Gap 0 B 纯本地硬锁';
    }

    if (airGapped) {
      if (midHead) midHead.textContent = '2. Air-Gap 0 B 硬阻断';
      if (midBadge) midBadge.textContent = '公网归零 0 B';
      if (outEl) {
        outEl.innerHTML =
          '<span class="sb-tok-block">[EGRESS BLOCKED · 0 B]</span> 四进程纯本地离线硬锁已激活：所有外部公网连线立即切断，任务完全由本机 PolyStrata 接管。';
      }
      if (bytesEl) bytesEl.textContent = '0 B (四进程硬锁)';
      if (endBadge) endBadge.textContent = '本机直出';
      if (noteEl) noteEl.textContent = 'Air-Gap 模式下四进程出站严格归零 0 B，零数据触网。';
    } else {
      if (midHead) midHead.textContent = '2. 出站脱敏占位符';
      if (midBadge) midBadge.textContent = '已脱敏放行';
      if (outEl) outEl.innerHTML = data.out;
      if (bytesEl) bytesEl.textContent = data.bytes;
      if (endBadge) endBadge.textContent = '本地原位恢复';
      if (noteEl) noteEl.textContent = 'SSE 返回数据仅在客户端内存边界还原，云端日志与本机磁盘均无明文残留。';
    }

    document.querySelectorAll<HTMLElement>('.sb-ext-text').forEach((el) => {
      el.classList.toggle('is-blocked', airGapped);
      el.textContent = airGapped ? '0 B · AIR-GAP BLOCKED' : (el.dataset.normal || '');
    });
  };

  document.querySelectorAll<HTMLButtonElement>('[data-sb-scene]').forEach((b) => {
    b.addEventListener('click', () => {
      const next = b.dataset.sbScene;
      if (!next) return;
      scene = next;
      document.querySelectorAll<HTMLButtonElement>('[data-sb-scene]').forEach((x) => {
        const match = x.dataset.sbScene === next;
        x.classList.toggle('is-active', match);
        x.setAttribute('aria-selected', String(match));
      });
      render();
    });
  });

  btn?.addEventListener('click', () => {
    airGapped = !airGapped;
    render();
  });

  render();
}

/* --------------------------------------------------------------------------
 * 4. Module 3: Nutrition Facts Table for 6 Verified Hardware Tiers
 * -------------------------------------------------------------------------- */
const SB_HW_DATA = [
  { vendor: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tok: 41, score: 31.5, parity: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: 29.9, score: 53.4, parity: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tok: 30, score: 54.2, parity: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 50, score: 53.9, parity: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 68, score: 53.9, parity: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: 128.5, score: 58.8, parity: '≈ Claude Opus 4.6' },
];

function initSbBenchmarks() {
  const listEl = document.getElementById('sbHwList');
  if (!listEl) return;

  const render = (filter: string) => {
    const items = filter === 'all' ? SB_HW_DATA : SB_HW_DATA.filter((d) => d.vendor === filter);
    listEl.innerHTML = items
      .map((item) => {
        const pct = Math.min(100, Math.round((item.tok / 130) * 100));
        return `
          <div class="sb-nutr-row">
            <div class="sb-nutr-top">
              <span class="sb-nutr-name">${item.name}</span>
              <span class="sb-nutr-tok">${item.tok} tok/s</span>
            </div>
            <div class="sb-nutr-sub">
              <span>${item.model}</span>
              <span>SimplexAI <strong>${item.score}</strong> · ${item.parity}</span>
            </div>
            <div class="sb-nutr-rail"><div class="sb-nutr-fill" style="width:${pct}%"></div></div>
          </div>
        `;
      })
      .join('');
  };

  document.querySelectorAll<HTMLButtonElement>('[data-sb-hw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.sbHw || 'all';
      document.querySelectorAll<HTMLButtonElement>('[data-sb-hw]').forEach((b) => {
        const match = b.dataset.sbHw === f;
        b.classList.toggle('is-active', match);
        b.setAttribute('aria-selected', String(match));
      });
      render(f);
    });
  });

  render('all');

  const bars = Array.from(document.querySelectorAll<HTMLElement>('[data-sb-bar]'));
  const fill = () => {
    bars.forEach((b) => {
      b.style.width = `${b.dataset.sbBar || '0'}%`;
    });
  };
  if (prefersReducedMotion) {
    fill();
  } else {
    ScrollTrigger.create({
      trigger: '#benchmarks',
      start: 'top 82%',
      once: true,
      onEnter: fill,
    });
  }
}

/* --------------------------------------------------------------------------
 * 5. Module 4: Install Order + Ed25519 Dry Run + SHA-256 Approval Card
 * -------------------------------------------------------------------------- */
const SB_OS: Record<string, { cmd: string; pkg: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    pkg: '原生包：<strong>macOS Apple Silicon (.dmg)</strong> · 免 sudo · 升级自动保留 <code>~/.lingerx</code>',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    pkg: '原生包：<strong>Windows x64 (setup.exe / portable.zip)</strong> · 内置 PowerShell &amp; Git Bash，无需 WSL · 免 UAC',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    pkg: '原生包：<strong>Linux x64 (.tar.gz / Docker Compose)</strong> · 免 sudo · 强制 SHA-256 校验',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/#mobile-releases',
    pkg: '移动端：<strong>Android (.apk) + iOS TestFlight</strong> · 局域网安全连接本机 Live Center',
  },
};

function initSbInstall() {
  let os = 'macos';
  const cmdEl = document.getElementById('sbCmdText');
  const pkgEl = document.getElementById('sbPkgDesc');
  const copyBtn = document.getElementById('sbCopyBtn');
  const dryBtn = document.getElementById('sbDryRunBtn');
  const dryOut = document.getElementById('sbDryRunOut');

  document.querySelectorAll<HTMLButtonElement>('[data-sb-os]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.sbOs;
      if (!next || !SB_OS[next]) return;
      os = next;
      document.querySelectorAll<HTMLButtonElement>('[data-sb-os]').forEach((b) => {
        const match = b.dataset.sbOs === next;
        b.classList.toggle('is-active', match);
        b.setAttribute('aria-selected', String(match));
      });
      if (cmdEl) cmdEl.textContent = SB_OS[next].cmd;
      if (pkgEl) pkgEl.innerHTML = SB_OS[next].pkg;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(SB_OS[os].cmd);
    } catch {
      // ignore in headless mode
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1500);
  });

  let timer: number | null = null;
  dryBtn?.addEventListener('click', () => {
    if (!dryOut) return;
    if (timer) window.clearInterval(timer);
    const lines = [
      `$ LINGERX_DRY_RUN=1 ${os === 'windows' ? 'irm https://lingerx.oldwinter.top/install.ps1 | iex' : 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh'}`,
      '[1/4] 连接 Cloudflare Worker 边缘 Ed25519 Fail-Closed 验签节点',
      '[2/4] 固定公钥匹配: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[3/4] SHA-256 校验通过 · 检测到已有 ~/.lingerx 将原样保留',
      '[4/4] DRY_RUN 完成：0 文件写入 · 免 sudo / 免 UAC [PASS]',
    ];
    if (prefersReducedMotion) {
      dryOut.textContent = lines.join('\n');
      return;
    }
    let idx = 1;
    dryOut.textContent = lines[0];
    timer = window.setInterval(() => {
      idx += 1;
      dryOut.textContent = lines.slice(0, idx).join('\n');
      if (idx >= lines.length && timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }, 260);
  });

  // SHA-256 Approval Card
  const card = document.getElementById('sbShaCard');
  const badge = document.getElementById('sbShaBadge');
  const payload = document.getElementById('sbShaPayload');
  const live = document.getElementById('sbShaLive');
  const feedback = document.getElementById('sbShaFeedback');

  const ORIG_BODY = `{
  "channel": "github.release",
  "repo": "oldwinter/linger",
  "tag": "v0.13.0",
  "cloud_fee_cny": 0.00
}`;
  const TAMPER_BODY = `{
  "channel": "github.release",
  "repo": "oldwinter/linger",
  "tag": "v0.13.0",
  "cloud_fee_cny": 9.00
}`;
  const ORIG_HASH = '7a4f29e0c18d3b5492e1f60a8d73c41b5e90a2d4c718f3b6e2049a1c8d5f3e17';
  const TAMPER_HASH = 'c31e80b4f29a7d6510b8e4c2917f6a3d0e5b9c4a1287f603d4e1b9a27c850f44';
  let tampered = false;

  const updateSha = (mode: 'reset' | 'approve' | 'tamper') => {
    if (!card || !badge || !payload || !live || !feedback) return;
    card.classList.remove('is-approved', 'is-tripped');

    if (mode === 'reset') {
      tampered = false;
      payload.textContent = ORIG_BODY;
      live.textContent = ORIG_HASH;
      badge.textContent = '等待审批';
      feedback.textContent = '双端哈希完全吻合：点击“批准放行”或“模拟 1-bit 篡改熔断”体验 Fail-Closed 防护。';
    } else if (mode === 'approve') {
      if (tampered) {
        card.classList.add('is-tripped');
        badge.textContent = '已熔断拦截';
        feedback.textContent = 'Fail-Closed 拦截：执行前复核 SHA-256 与审批锁定摘要不匹配，已拒绝外发！';
      } else {
        card.classList.add('is-approved');
        badge.textContent = '校验一致 · 已放行';
        feedback.textContent = 'SHA-256 哈希锁双端完全一致，本次外发已安全放行并记录本机审计日志。';
      }
    } else {
      tampered = true;
      card.classList.add('is-tripped');
      payload.textContent = TAMPER_BODY;
      live.textContent = TAMPER_HASH;
      badge.textContent = '1-BIT 篡改 · 熔断';
      feedback.textContent = '检测到 1 字节篡改 ("cloud_fee_cny": 0.00 → 9.00)，SHA-256 摘要失配，Fail-Closed 熔断立即触发！';
    }
  };

  document.getElementById('sbApproveBtn')?.addEventListener('click', () => updateSha('approve'));
  document.getElementById('sbTamperBtn')?.addEventListener('click', () => updateSha('tamper'));
  document.getElementById('sbResetBtn')?.addEventListener('click', () => updateSha('reset'));
}

/* --------------------------------------------------------------------------
 * 6. Gentle GSAP Scroll Motion (Zero stuck-opacity risk)
 * -------------------------------------------------------------------------- */
function initSbMotion() {
  if (prefersReducedMotion) return;
  gsap.utils.toArray<HTMLElement>('.sb-reward-card, .sb-content-card').forEach((card) => {
    gsap.fromTo(
      card,
      { y: 16 },
      {
        y: 0,
        duration: 0.5,
        ease: 'power2.out',
        scrollTrigger: { trigger: card, start: 'top 90%', once: true },
      }
    );
  });
}

initSbHeroCanvas();
initSbPolyStrata();
initSbAirlock();
initSbBenchmarks();
initSbInstall();
initSbMotion();

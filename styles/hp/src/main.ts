import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
 * 1. Hero Canvas 2D: HP Slashed Optical Workstation & MoE Core Telemetry
 * -------------------------------------------------------------------------- */
function initHpHeroCanvas() {
  const canvas = document.getElementById('hpHeroCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 600;
  let h = 430;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth || 600;
    h = canvas.clientHeight || 430;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const pulses = Array.from({ length: 18 }, (_, i) => ({
    offset: i / 18,
    lane: i % 3,
    speed: 0.004 + (i % 4) * 0.0014,
  }));

  let rafId = 0;
  const draw = (timeMs: number) => {
    const t = timeMs * 0.001;
    ctx.clearRect(0, 0, w, h);

    // Clean deep workstation slate background
    ctx.fillStyle = '#0d1424';
    ctx.fillRect(0, 0, w, h);

    // Architectural 60° HP Electric Blue slashes sweeping gently in backdrop
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const xShift = ((t * 18 + i * 160) % (w + 260)) - 130;
      ctx.beginPath();
      ctx.moveTo(xShift + 70, 0);
      ctx.lineTo(xShift + 112, 0);
      ctx.lineTo(xShift + 10, h);
      ctx.lineTo(xShift - 32, h);
      ctx.closePath();
      ctx.fillStyle = i === 1 ? 'rgba(2, 74, 216, 0.24)' : 'rgba(41, 110, 249, 0.11)';
      ctx.fill();
    }
    ctx.restore();

    // Precision grid
    ctx.strokeStyle = 'rgba(201, 224, 252, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 32; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 32; y < h; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Center Workstation Core Dial
    const cx = w * 0.5;
    const cy = h * 0.39;
    const rOuter = Math.min(w, h) * 0.27;

    ctx.strokeStyle = 'rgba(201, 224, 252, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating HP Electric Blue arc
    ctx.strokeStyle = '#296ef9';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter - 10, t * 0.7, t * 0.7 + Math.PI * 0.85);
    ctx.stroke();

    ctx.strokeStyle = '#8ebdce';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter - 24, -t * 0.9, -t * 0.9 + Math.PI * 1.15);
    ctx.stroke();

    // Twin slanted core emblem inside dial
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - 26);
    ctx.lineTo(cx - 1, cy - 26);
    ctx.lineTo(cx - 14, cy + 26);
    ctx.lineTo(cx - 23, cy + 26);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#296ef9';
    ctx.beginPath();
    ctx.moveTo(cx + 10, cy - 26);
    ctx.lineTo(cx + 19, cy - 26);
    ctx.lineTo(cx + 6, cy + 26);
    ctx.lineTo(cx - 3, cy + 26);
    ctx.closePath();
    ctx.fill();

    // Horizontal memory bus lanes cleanly above bottom chips
    const busY = [h * 0.67, h * 0.73, h * 0.79];
    const busColors = ['#296ef9', '#8ebdce', '#c9e0fc'];
    const busLabels = ['VRAM', 'RAM', 'NVMe'];

    busY.forEach((y, idx) => {
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText(busLabels[idx], 20, y + 3);
      ctx.strokeStyle = 'rgba(201, 224, 252, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(64, y);
      ctx.lineTo(w - 24, y);
      ctx.stroke();
    });

    pulses.forEach((p) => {
      if (!prefersReducedMotion) {
        p.offset = (p.offset + p.speed) % 1;
      }
      const px = 64 + p.offset * (w - 92);
      const py = busY[p.lane];
      ctx.fillStyle = busColors[p.lane];
      ctx.fillRect(px, py - 3, 18, 6);
    });

    // Top telemetry stamp
    ctx.fillStyle = 'rgba(201, 224, 252, 0.78)';
    ctx.font = '11px "JetBrains Mono", monospace';
    const headerLabel = w < 440 ? 'LINGERX CORE // POLYSTRATA + BASINKV' : 'LINGERX WORKSTATION CORE // POLYSTRATA + BASINKV';
    ctx.fillText(headerLabel, 20, 26);

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(draw);
    }
  };

  draw(0);
  window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
}

/* --------------------------------------------------------------------------
 * 2. Module 1: PolyStrata + BasinKV 4-Tier Switcher & Monitor Canvas
 * -------------------------------------------------------------------------- */
interface HpPolyTier {
  title: string;
  speed: number;
  range: string;
  desc: string;
  vramPct: number;
  ramPct: number;
  nvmePct: number;
  vramVal: string;
  ramVal: string;
  nvmeVal: string;
  ctx: string;
}

const HP_POLY_TIERS: Record<string, HpPolyTier> = {
  t8: {
    title: 'Qwen4-35B-A3B · 8 GB 显存 BasinKV 128K 路由',
    speed: 88,
    range: '实测 82–94 tok/s · 上下文窗口 128K',
    desc: 'BasinKV 稀疏注意力卸载把 128K 长上下文压进 8 GB 消费级显存，热专家常驻 VRAM 零抖动，全程零云端 Token 账单。',
    vramPct: 62,
    ramPct: 28,
    nvmePct: 10,
    vramVal: '62% · 7.2 / 8 GB',
    ramVal: '28% · 18 GB',
    nvmeVal: '10% · 命中率 99.4%',
    ctx: '128K',
  },
  t12: {
    title: 'Qwen3.8-Flash-Next 125B · RTX 3060 12 GB + 64 GB RAM',
    speed: 45.5,
    range: '实测 45.5 tok/s · Claude 级 125B 本地直跑',
    desc: '消费级 12 GB 显卡协同 64 GB 系统内存运行 125B 大模型：热专家驻留 GPU VRAM、温专家常驻 RAM、冷专家 NVMe 异步调入。',
    vramPct: 38,
    ramPct: 48,
    nvmePct: 14,
    vramVal: '38% · 11.3 / 12 GB',
    ramVal: '48% · 52 / 64 GB',
    nvmeVal: '14% · 零阻塞预取',
    ctx: '128K',
  },
  t24: {
    title: 'RTX 4090 D 24 GB · BasinKV 256K + DFlash2 投机解码',
    speed: 399,
    range: '常规 131–191 tok/s · DFlash2 峰值 399 tok/s @ 256K',
    desc: '24 GB 显存承接高频专家与 256K 超长上下文，开启 DFlash2 投机解码后代码与多步推理吞吐飙升至 399 tok/s。',
    vramPct: 82,
    ramPct: 15,
    nvmePct: 3,
    vramVal: '82% · 22.4 / 24 GB',
    ramVal: '15% · 14 GB 稀疏池',
    nvmeVal: '3% · 冷层归档',
    ctx: '256K',
  },
  tm5: {
    title: 'Apple M5 Ultra · 统一高带宽内存 256K 稳态工作站',
    speed: 105,
    range: '实测稳定 105 tok/s @ 256K · 全天候静音输出',
    desc: '借助统一内存高带宽与 BasinKV 稀疏调度，多 Agent 并行处理长仓库上下文依然稳态保持 105 tok/s，¥0.00 云端费。',
    vramPct: 76,
    ramPct: 20,
    nvmePct: 4,
    vramVal: '76% · 统一内存热区',
    ramVal: '20% · BasinKV 稀疏池',
    nvmeVal: '4% · 快照层',
    ctx: '256K',
  },
};

function initHpPolyStrata() {
  let active = 't8';
  const titleEl = document.getElementById('hpPolyTitle');
  const speedEl = document.getElementById('hpPolySpeed');
  const rangeEl = document.getElementById('hpPolyRange');
  const descEl = document.getElementById('hpPolyDesc');
  const vramVal = document.getElementById('hpVramVal');
  const ramVal = document.getElementById('hpRamVal');
  const nvmeVal = document.getElementById('hpNvmeVal');
  const vramBar = document.getElementById('hpVramBar');
  const ramBar = document.getElementById('hpRamBar');
  const nvmeBar = document.getElementById('hpNvmeBar');

  const speedTween = { v: 88 };

  const selectTier = (key: string) => {
    const t = HP_POLY_TIERS[key];
    if (!t) return;
    active = key;

    document.querySelectorAll<HTMLButtonElement>('[data-hp-poly]').forEach((btn) => {
      const match = btn.dataset.hpPoly === key;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-selected', String(match));
      const cta = btn.querySelector('.hp-tier-cta');
      if (cta) {
        cta.textContent = match ? `SELECTED · ${t.ctx}` : `INSPECT · ${HP_POLY_TIERS[btn.dataset.hpPoly || 't8'].ctx}`;
      }
    });

    if (titleEl) titleEl.textContent = t.title;
    if (rangeEl) rangeEl.textContent = t.range;
    if (descEl) descEl.textContent = t.desc;
    if (vramVal) vramVal.textContent = t.vramVal;
    if (ramVal) ramVal.textContent = t.ramVal;
    if (nvmeVal) nvmeVal.textContent = t.nvmeVal;
    if (vramBar) vramBar.style.width = `${t.vramPct}%`;
    if (ramBar) ramBar.style.width = `${t.ramPct}%`;
    if (nvmeBar) nvmeBar.style.width = `${t.nvmePct}%`;

    if (speedEl) {
      if (prefersReducedMotion) {
        speedTween.v = t.speed;
        speedEl.textContent = Number.isInteger(t.speed) ? String(t.speed) : t.speed.toFixed(1);
      } else {
        gsap.to(speedTween, {
          v: t.speed,
          duration: 0.5,
          ease: 'power2.out',
          onUpdate: () => {
            speedEl.textContent = Number.isInteger(t.speed)
              ? String(Math.round(speedTween.v))
              : speedTween.v.toFixed(1);
          },
        });
      }
    }
  };

  document.querySelectorAll<HTMLButtonElement>('[data-hp-poly]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.hpPoly) selectTier(btn.dataset.hpPoly);
    });
  });

  const canvas = document.getElementById('hpPolyCanvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d') ?? null;
  if (!canvas || !ctx) return;

  let w = 600;
  let h = 300;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth || 600;
    h = canvas.clientHeight || 300;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let rafId = 0;
  const draw = (ms: number) => {
    const time = ms * 0.001;
    const tier = HP_POLY_TIERS[active];
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0d1424';
    ctx.fillRect(0, 0, w, h);

    // 3 Hardware Tier Bandwidth Bars with live moving slashes
    const tiers = [
      { name: 'HOT · GPU VRAM', pct: tier.vramPct, color: '#296ef9', y: 42 },
      { name: 'WARM · SYS RAM', pct: tier.ramPct, color: '#8ebdce', y: 102 },
      { name: 'COLD · NVMe SSD', pct: tier.nvmePct, color: '#636363', y: 162 },
    ];

    tiers.forEach((row, idx) => {
      ctx.fillStyle = '#c9e0fc';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillText(`${row.name} (${row.pct}%)`, 18, row.y - 8);

      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.fillRect(18, row.y, w - 36, 22);

      const fillW = ((w - 36) * row.pct) / 100;
      ctx.fillStyle = row.color;
      ctx.fillRect(18, row.y, fillW, 22);

      // Slashed moving pulse
      const pulseX = 18 + (((time * (110 + tier.speed * 0.4) + idx * 90) % Math.max(40, fillW)));
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.moveTo(pulseX, row.y);
      ctx.lineTo(pulseX + 10, row.y);
      ctx.lineTo(pulseX + 2, row.y + 22);
      ctx.lineTo(pulseX - 8, row.y + 22);
      ctx.closePath();
      ctx.fill();
    });

    // BasinKV Sparse Retention Area Graph
    const topY = 216;
    const botY = h - 18;
    ctx.fillStyle = '#8ebdce';
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText(`BASINKV SPARSE CONTEXT RETENTION · ${tier.ctx}`, 18, topY - 6);

    ctx.beginPath();
    ctx.moveTo(18, botY);
    for (let i = 0; i <= 50; i++) {
      const f = i / 50;
      const x = 18 + f * (w - 36);
      const val = Math.min(1, Math.exp(-f * 8) * 0.92 + Math.exp(-(1 - f) * 7.5) * 0.96 + 0.14 + Math.sin(f * 12 + time * 2) * 0.04);
      const y = botY - val * (botY - topY - 4);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w - 18, botY);
    ctx.closePath();
    ctx.fillStyle = 'rgba(41, 110, 249, 0.25)';
    ctx.fill();

    ctx.strokeStyle = '#296ef9';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(draw);
    }
  };

  draw(0);
  window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
}

/* --------------------------------------------------------------------------
 * 3. Module 2: Privacy Airlock (Dark Ink Slab) + Air-Gap 0 B Hard Lock
 * -------------------------------------------------------------------------- */
const HP_AIRLOCK_DATA: Record<
  string,
  { input: string; out: string; restore: string; bytes: string; pairs: Array<[string, string]> }
> = {
  key: {
    input: '使用生产凭证 <span class="hp-tok-raw">sk-live-9f8a4c2d7e11b093</span> 拉取结算对账单并核对异常扣款。',
    out: '使用生产凭证 <span class="hp-tok-mask">[RAM_KEY_01]</span> 拉取结算对账单并核对异常扣款。',
    restore: '对账完成：已为 <span class="hp-tok-raw">sk-live-9f8a4c2d7e11b093</span> 生成轮换建议并在本地内存完成原位还原。',
    bytes: '412 B (已脱敏)',
    pairs: [
      ['sk-live-9f8a4c2d7e11b093', '[RAM_KEY_01]'],
      ['介质策略', '易失 RAM · 零落盘'],
    ],
  },
  ip: {
    input: '分析内网主库 <span class="hp-tok-raw">10.24.8.19:5432</span> 与只读节点 <span class="hp-tok-raw">10.24.8.22</span> 的复制延迟。',
    out: '分析内网主库 <span class="hp-tok-mask">[HOST_ALPHA:5432]</span> 与只读节点 <span class="hp-tok-mask">[HOST_BETA]</span> 的复制延迟。',
    restore: '根因定位：<span class="hp-tok-raw">10.24.8.19:5432</span> WAL 归档抖动导致 <span class="hp-tok-raw">10.24.8.22</span> 滞后 180ms。',
    bytes: '386 B (已脱敏)',
    pairs: [
      ['10.24.8.19', '[HOST_ALPHA]'],
      ['10.24.8.22', '[HOST_BETA]'],
    ],
  },
  project: {
    input: '起草 <span class="hp-tok-raw">Project-Helios-Q4</span> 芯片流片排期，抄送研发负责人 <span class="hp-tok-raw">wu.ming@corp.local</span>。',
    out: '起草 <span class="hp-tok-mask">[CODENAME_04]</span> 芯片流片排期，抄送研发负责人 <span class="hp-tok-mask">[OWNER_01]</span>。',
    restore: '<span class="hp-tok-raw">Project-Helios-Q4</span> 里程碑草稿已就绪，待 <span class="hp-tok-raw">wu.ming@corp.local</span> 审批外发。',
    bytes: '438 B (已脱敏)',
    pairs: [
      ['Project-Helios-Q4', '[CODENAME_04]'],
      ['wu.ming@corp.local', '[OWNER_01]'],
    ],
  },
};

function initHpAirlock() {
  let sceneKey = 'key';
  let locked = false;

  const board = document.getElementById('hpAirlockBoard');
  const inEl = document.getElementById('hpAirlockIn');
  const mapEl = document.getElementById('hpAirlockMap');
  const outEl = document.getElementById('hpAirlockOut');
  const restoreEl = document.getElementById('hpAirlockRestore');
  const bytesEl = document.getElementById('hpAirlockBytes');
  const midTitle = document.getElementById('hpAirlockMidTitle');
  const stateTag = document.getElementById('hpAirlockStateTag');
  const endTag = document.getElementById('hpAirlockEndTag');
  const noteEl = document.getElementById('hpAirlockNote');
  const toggleBtn = document.getElementById('hpAirgapToggle');
  const toggleLbl = document.getElementById('hpAirgapLabel');

  const render = () => {
    const s = HP_AIRLOCK_DATA[sceneKey];
    if (!s) return;

    if (inEl) inEl.innerHTML = s.input;
    if (mapEl) {
      mapEl.innerHTML = s.pairs
        .map(([k, v]) => `<div class="hp-kv-line"><span>${k}</span><strong>→ ${v}</strong></div>`)
        .join('');
    }
    if (restoreEl) restoreEl.innerHTML = s.restore;
    if (board) board.classList.toggle('is-locked', locked);
    if (toggleBtn) {
      toggleBtn.classList.toggle('is-locked', locked);
      toggleBtn.setAttribute('aria-pressed', String(locked));
    }
    if (toggleLbl) {
      toggleLbl.textContent = locked ? 'AIR-GAP 0 B ACTIVE (UNLOCK)' : 'ENABLE AIR-GAP 0 B LOCK';
    }

    if (locked) {
      if (midTitle) midTitle.textContent = '02 · AIR-GAP 0 B HARD BLOCK';
      if (stateTag) stateTag.textContent = '0 B 硬阻断';
      if (outEl) {
        outEl.innerHTML =
          '<span class="hp-tok-raw">[SOCKET DENIED · 0 BYTES]</span> 四进程纯本地硬锁已生效：所有公网出站已硬切断，推理自动交由本机 PolyStrata 完成。';
      }
      if (bytesEl) bytesEl.textContent = '0 B (四进程硬锁)';
      if (endTag) endTag.textContent = '纯本地直出';
      if (noteEl) noteEl.textContent = 'Air-Gap 模式下零公网字节离开本机，满足高敏研发与内网涉密合规。';
    } else {
      if (midTitle) midTitle.textContent = '02 · SANITIZED CLOUD EGRESS';
      if (stateTag) stateTag.textContent = '脱敏放行';
      if (outEl) outEl.innerHTML = s.out;
      if (bytesEl) bytesEl.textContent = s.bytes;
      if (endTag) endTag.textContent = '本地无损还原';
      if (noteEl) noteEl.textContent = '云端返回流在抵达本地内存边界时毫秒级还原真实凭据与内网地址，零明文落盘。';
    }

    document.querySelectorAll<HTMLElement>('.hp-st-ext').forEach((el) => {
      el.classList.toggle('is-blocked', locked);
      el.textContent = locked ? '0 B · AIR-GAP BLOCKED' : (el.dataset.normal || '');
    });
  };

  document.querySelectorAll<HTMLButtonElement>('[data-hp-scene]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.hpScene;
      if (!next) return;
      sceneKey = next;
      document.querySelectorAll<HTMLButtonElement>('[data-hp-scene]').forEach((b) => {
        const match = b.dataset.hpScene === next;
        b.classList.toggle('is-active', match);
        b.setAttribute('aria-selected', String(match));
      });
      render();
    });
  });

  toggleBtn?.addEventListener('click', () => {
    locked = !locked;
    render();
  });

  render();
}

/* --------------------------------------------------------------------------
 * 4. Module 3: 6-Tier Hardware Catalog Filter + LoCoMo & Linger Bars
 * -------------------------------------------------------------------------- */
const HP_HW_CATALOG = [
  { vendor: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tok: 41, score: 31.5, parity: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: 29.9, score: 53.4, parity: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tok: 30, score: 54.2, parity: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 50, score: 53.9, parity: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 68, score: 53.9, parity: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: 128.5, score: 58.8, parity: '≈ Claude Opus 4.6' },
];

function initHpBenchmarks() {
  const grid = document.getElementById('hpHwGrid');
  if (!grid) return;

  const render = (vendor: string) => {
    const list = vendor === 'all' ? HP_HW_CATALOG : HP_HW_CATALOG.filter((i) => i.vendor === vendor);
    grid.innerHTML = list
      .map((item) => {
        const w = Math.min(100, Math.round((item.tok / 130) * 100));
        return `
          <article class="hp-product-card">
            <div class="hp-prod-top">
              <span class="hp-prod-name">${item.name}</span>
              <span class="hp-prod-parity">${item.parity}</span>
            </div>
            <div class="hp-prod-model">${item.model}</div>
            <div class="hp-prod-nums">
              <span class="hp-prod-speed">${item.tok} <small>tok/s</small></span>
              <span class="hp-caption-bold">SimplexAI ${item.score}</span>
            </div>
            <div class="hp-prod-rail"><div class="hp-prod-fill" style="width:${w}%"></div></div>
          </article>
        `;
      })
      .join('');
  };

  document.querySelectorAll<HTMLButtonElement>('[data-hp-hw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.hpHw || 'all';
      document.querySelectorAll<HTMLButtonElement>('[data-hp-hw]').forEach((b) => {
        const match = b.dataset.hpHw === f;
        b.classList.toggle('is-active', match);
        b.setAttribute('aria-selected', String(match));
      });
      render(f);
    });
  });

  render('all');

  const bars = Array.from(document.querySelectorAll<HTMLElement>('[data-hp-bar]'));
  const triggerBars = () => {
    bars.forEach((b) => {
      b.style.width = `${b.dataset.hpBar || '0'}%`;
    });
  };
  if (prefersReducedMotion) {
    triggerBars();
  } else {
    ScrollTrigger.create({
      trigger: '#benchmarks',
      start: 'top 80%',
      once: true,
      onEnter: triggerBars,
    });
  }
}

/* --------------------------------------------------------------------------
 * 5. Module 4: Install Switcher + Ed25519 Dry Run + SHA-256 Approval + FAQ
 * -------------------------------------------------------------------------- */
const HP_INSTALL_PLATFORMS: Record<string, { cmd: string; pkg: string }> = {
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
    pkg: '移动端：<strong>Android (.apk) + iOS TestFlight</strong> · 局域网端到端协同控制本机工作站',
  },
};

function initHpInstallAndFaq() {
  let os = 'macos';
  const cmdEl = document.getElementById('hpInstallCmd');
  const pkgEl = document.getElementById('hpInstallPkg');
  const copyBtn = document.getElementById('hpCopyBtn');
  const dryBtn = document.getElementById('hpDryRunBtn');
  const dryOut = document.getElementById('hpDryRunOut');

  document.querySelectorAll<HTMLButtonElement>('[data-hp-os]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.hpOs;
      if (!next || !HP_INSTALL_PLATFORMS[next]) return;
      os = next;
      document.querySelectorAll<HTMLButtonElement>('[data-hp-os]').forEach((b) => {
        const match = b.dataset.hpOs === next;
        b.classList.toggle('is-active', match);
        b.setAttribute('aria-selected', String(match));
      });
      if (cmdEl) cmdEl.textContent = HP_INSTALL_PLATFORMS[next].cmd;
      if (pkgEl) pkgEl.innerHTML = HP_INSTALL_PLATFORMS[next].pkg;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(HP_INSTALL_PLATFORMS[os].cmd);
    } catch {
      // ignore in headless browser
    }
    copyBtn.textContent = 'COPIED';
    setTimeout(() => {
      copyBtn.textContent = 'COPY';
    }, 1500);
  });

  let timer: number | null = null;
  dryBtn?.addEventListener('click', () => {
    if (!dryOut) return;
    if (timer) window.clearInterval(timer);
    const steps = [
      `$ LINGERX_DRY_RUN=1 ${os === 'windows' ? 'irm https://lingerx.oldwinter.top/install.ps1 | iex' : 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh'}`,
      '[1/4] Cloudflare Worker Edge Ed25519 (Fail-Closed) 握手完成',
      '[2/4] 固定公钥指纹一致: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[3/4] SHA-256 清单核验通过 · 检测现有 ~/.lingerx 将完整保留',
      '[4/4] DRY_RUN 预检通过：0 文件变更 · 免 sudo / 免 UAC [VERIFIED]',
    ];
    if (prefersReducedMotion) {
      dryOut.textContent = steps.join('\n');
      return;
    }
    let idx = 1;
    dryOut.textContent = steps[0];
    timer = window.setInterval(() => {
      idx += 1;
      dryOut.textContent = steps.slice(0, idx).join('\n');
      if (idx >= steps.length && timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }, 260);
  });

  // SHA-256 Approval Card
  const card = document.getElementById('hpShaCard');
  const pill = document.getElementById('hpShaPill');
  const payloadEl = document.getElementById('hpShaPayload');
  const liveEl = document.getElementById('hpShaLive');
  const statusEl = document.getElementById('hpShaStatus');

  const ORIG_JSON = `{
  "action": "deploy.release_note",
  "repo": "oldwinter/linger",
  "version": "v0.13.0",
  "cloud_token_cost": 0.00
}`;
  const TAMPER_JSON = `{
  "action": "deploy.release_note",
  "repo": "oldwinter/linger",
  "version": "v0.13.0",
  "cloud_token_cost": 9.00
}`;
  const ORIG_SHA = '9c71e4b208f3d6a14c22e90b517f483a2d6e09f1c3b745a8d2e6f0139b8c4a21';
  const TAMPER_SHA = 'f12a8c907b4e135d90a4e821c6b73f02a5d198c4e7b201f683a94d05c21e77b9';
  let tampered = false;

  const setSha = (mode: 'reset' | 'approve' | 'tamper') => {
    if (!card || !pill || !payloadEl || !liveEl || !statusEl) return;
    card.classList.remove('is-approved', 'is-tripped');

    if (mode === 'reset') {
      tampered = false;
      payloadEl.textContent = ORIG_JSON;
      liveEl.textContent = ORIG_SHA;
      pill.textContent = 'PENDING';
      statusEl.textContent = '摘要一致：点击“APPROVE & SEND”模拟签名放行，或点击“INJECT 1-BYTE TAMPER”验证熔断。';
    } else if (mode === 'approve') {
      if (tampered) {
        card.classList.add('is-tripped');
        pill.textContent = 'BLOCKED · MISMATCH';
        statusEl.textContent = 'Fail-Closed 熔断：执行前 SHA-256 与审批锁定摘要不一致，拒绝发送！';
      } else {
        card.classList.add('is-approved');
        pill.textContent = 'APPROVED · SENT';
        statusEl.textContent = 'SHA-256 哈希双端吻合，外发载荷已放行并写入本机审计流水。';
      }
    } else {
      tampered = true;
      card.classList.add('is-tripped');
      payloadEl.textContent = TAMPER_JSON;
      liveEl.textContent = TAMPER_SHA;
      pill.textContent = '1-BYTE TAMPER · TRIPPED';
      statusEl.textContent = '检测到 1 字节变动 ("cloud_token_cost": 0.00 → 9.00)，SHA-256 雪崩告警，已自动触发 Fail-Closed 熔断！';
    }
  };

  document.getElementById('hpApproveBtn')?.addEventListener('click', () => setSha('approve'));
  document.getElementById('hpTamperBtn')?.addEventListener('click', () => setSha('tamper'));
  document.getElementById('hpResetBtn')?.addEventListener('click', () => setSha('reset'));

  // HP FAQ Accordion
  document.querySelectorAll<HTMLButtonElement>('.hp-faq-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const row = trigger.closest('.hp-faq-row');
      if (!row) return;
      const open = row.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', String(open));
      const caret = trigger.querySelector('.hp-faq-caret');
      if (caret) caret.textContent = open ? '−' : '+';
    });
  });
}

/* --------------------------------------------------------------------------
 * 6. Gentle GSAP Scroll Motion (Never leaves any section stuck at opacity 0!)
 * -------------------------------------------------------------------------- */
function initHpMotion() {
  if (prefersReducedMotion) return;
  gsap.utils.toArray<HTMLElement>('.hp-feature-row, .hp-tier-card, .hp-compare-card').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 18 },
      {
        y: 0,
        duration: 0.5,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      }
    );
  });
}

initHpHeroCanvas();
initHpPolyStrata();
initHpAirlock();
initHpBenchmarks();
initHpInstallAndFaq();
initHpMotion();

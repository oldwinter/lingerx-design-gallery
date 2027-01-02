import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
 * 1. Hero Dot-Matrix Wave + Sky Line Fan Canvas (LangChain Signature)
 * -------------------------------------------------------------------------- */
function initHeroDotWave() {
  const canvas = document.getElementById('lcHeroCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let t = 0;

  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(320, rect.width);
    h = Math.max(360, rect.height);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function render() {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    // Subtle deep blue radial aura at top-right
    const glow = ctx.createRadialGradient(w * 0.78, h * 0.25, 20, w * 0.78, h * 0.25, Math.max(w, h) * 0.6);
    glow.addColorStop(0, 'rgba(0, 109, 221, 0.18)');
    glow.addColorStop(0.5, 'rgba(127, 200, 255, 0.05)');
    glow.addColorStop(1, 'rgba(3, 7, 16, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Fanned sky lines from right horizon
    ctx.strokeStyle = 'rgba(127, 200, 255, 0.09)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 14; i++) {
      const yStart = h * 0.1 + (i / 13) * h * 0.8;
      ctx.beginPath();
      ctx.moveTo(w * 0.48, yStart);
      ctx.quadraticCurveTo(w * 0.76, h * 0.5 + Math.sin(t + i * 0.35) * 40, w, yStart * 0.85 + 30);
      ctx.stroke();
    }

    // Dot-matrix undulating wave
    const cols = 38;
    const rows = 16;
    const startX = w * 0.32;
    const spanX = w * 0.7;
    const startY = h * 0.14;
    const spanY = h * 0.74;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1);
        const v = r / (rows - 1);
        const wave = Math.sin(u * 6.5 + t * 1.15 + v * 2.4) * 16 + Math.cos(v * 5 - t * 0.8) * 10;
        const px = startX + u * spanX;
        const py = startY + v * spanY + wave;
        const intensity = 0.12 + ((Math.sin(u * 5 + t + v * 3) + 1) * 0.5) * 0.45;
        ctx.fillStyle = `rgba(127, 200, 255, ${intensity.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(px, py, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  mountCanvasLoop(
    canvas,
    ({ isStatic }) => {
      render();
      if (!isStatic) {
        t += 0.014;
      }
    },
    { onResize: resize }
  );
}

/* --------------------------------------------------------------------------
 * 2. PolyStrata MoE + BasinKV Dashboard Stage
 * -------------------------------------------------------------------------- */
interface LcTier {
  tag: string;
  title: string;
  model: string;
  desc: string;
  speed: number;
  dflashSpeed?: number;
  ctx: string;
  vram: number;
  ram: number;
  nvme: number;
}

const LC_TIERS: Record<string, LcTier> = {
  '8gb': {
    tag: 'TIER 01 // 8 GB VRAM · BASINKV 128K',
    title: '8 GB 消费级显存畅跑 128K 长上下文',
    model: 'Qwen4-35B-A3B · 82–94 tok/s 稀疏卸载',
    desc: 'BasinKV 动态收敛历史 KV 槽位，8 GB 显存即可稳定维持 128K 长程上下文推理，全本地零云端费。',
    speed: 88.6,
    ctx: '128K',
    vram: 62,
    ram: 28,
    nvme: 10,
  },
  '12gb': {
    tag: 'TIER 02 // RTX 3060 12 GB + 64 GB RAM',
    title: '12 GB 显卡实跑 125B 旗舰模型',
    model: 'Qwen3.8-Flash-Next · 45.5 tok/s 稳态推理',
    desc: '热专家常驻 12 GB 显存，温专家协同 64 GB 内存零拷贝交换，冷专家按需自 NVMe 零阻塞预取。',
    speed: 45.5,
    ctx: '128K',
    vram: 54,
    ram: 34,
    nvme: 12,
  },
  '24gb': {
    tag: 'TIER 03 // RTX 4090 D 24 GB · 256K',
    title: '24 GB 独显 + DFlash2 突破 399 tok/s',
    model: 'Qwen4-35B-A3B · 131–191 tok/s @ 256K',
    desc: '256K 超长窗口下保持 131–191 tok/s 流畅输出；启用 DFlash2 投机解码后瞬时飙升至 399 tok/s 峰值。',
    speed: 191.0,
    dflashSpeed: 399.0,
    ctx: '256K',
    vram: 84,
    ram: 13,
    nvme: 3,
  },
  m5: {
    tag: 'TIER 04 // APPLE M5 ULTRA · UNIFIED MEMORY',
    title: 'Apple M5 Ultra 256K 静音稳态',
    model: 'Qwen4-35B-A3B · 105 tok/s @ 256K',
    desc: '超高带宽统一内存消除跨总线复制，结合 BasinKV 稀疏调度，256K 上下文持续稳定 105 tok/s。',
    speed: 105.0,
    ctx: '256K',
    vram: 90,
    ram: 8,
    nvme: 2,
  },
};

function initPolyStrata() {
  let active = '12gb';
  let dflash = false;
  let currentSpeed = 45.5;
  let polyLoop: ReturnType<typeof mountCanvasLoop> | null = null;
  const speedAnim = { v: 45.5 };

  const pills = Array.from(document.querySelectorAll<HTMLButtonElement>('#polystrata [data-tier]'));
  const dflashBtn = document.getElementById('lcDflashBtn');
  const dflashState = document.getElementById('lcDflashState');
  const heroRate = document.getElementById('heroGraphRate');

  const els = {
    tag: document.getElementById('lcTierTag'),
    title: document.getElementById('lcTierTitle'),
    model: document.getElementById('lcTierModel'),
    desc: document.getElementById('lcTierDesc'),
    speed: document.getElementById('lcSpeedNum'),
    ctx: document.getElementById('lcCtxNum'),
    splitChip: document.getElementById('lcTierSplitChip'),
    dashBadge: document.getElementById('dashBadge'),
    vramBar: document.getElementById('lcVramBar'),
    ramBar: document.getElementById('lcRamBar'),
    nvmeBar: document.getElementById('lcNvmeBar'),
    vramPct: document.getElementById('lcVramPct'),
    ramPct: document.getElementById('lcRamPct'),
    nvmePct: document.getElementById('lcNvmePct'),
  };

  function sync() {
    const t = LC_TIERS[active];
    const targetSpeed = active === '24gb' && dflash && t.dflashSpeed ? t.dflashSpeed : t.speed;

    if (els.tag) els.tag.textContent = t.tag;
    if (els.title) els.title.textContent = t.title;
    if (els.model) els.model.textContent = active === '24gb' && dflash ? 'Qwen4-35B-A3B + DFlash2 · 399 tok/s 峰值' : t.model;
    if (els.desc) els.desc.textContent = t.desc;
    if (els.ctx) els.ctx.textContent = t.ctx;
    if (els.splitChip) els.splitChip.textContent = `VRAM ${t.vram}% · RAM ${t.ram}% · NVMe ${t.nvme}%`;
    if (els.dashBadge) els.dashBadge.textContent = active === '24gb' && dflash ? 'DFLASH2 SPECULATIVE · 399 TOK/S' : `BASINKV ${t.ctx} · 60FPS`;

    if (els.vramBar) els.vramBar.style.width = `${t.vram}%`;
    if (els.ramBar) els.ramBar.style.width = `${t.ram}%`;
    if (els.nvmeBar) els.nvmeBar.style.width = `${t.nvme}%`;
    if (els.vramPct) els.vramPct.textContent = `${t.vram}%`;
    if (els.ramPct) els.ramPct.textContent = `${t.ram}%`;
    if (els.nvmePct) els.nvmePct.textContent = `${t.nvme}%`;

    dflashBtn?.setAttribute('aria-pressed', String(dflash));
    dflashBtn?.classList.toggle('is-selected', dflash);
    if (dflashState) {
      dflashState.textContent = dflash ? '已激活 · 4090 D 399 tok/s' : '待机 · 切至 4090 D 飙 399 tok/s';
    }
    if (heroRate) {
      heroRate.textContent = `${targetSpeed.toFixed(1)} tok/s · ¥0.00`;
    }

    if (prefersReduced) {
      currentSpeed = targetSpeed;
      if (els.speed) els.speed.textContent = targetSpeed.toFixed(1);
    } else {
      gsap.to(speedAnim, {
        v: targetSpeed,
        duration: 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          currentSpeed = speedAnim.v;
          if (els.speed) els.speed.textContent = speedAnim.v.toFixed(1);
        },
      });
    }
    polyLoop?.redraw();
  }

  pills.forEach((p) => {
    p.addEventListener('click', () => {
      active = p.dataset.tier || '12gb';
      pills.forEach((x) => {
        const on = x === p;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-selected', String(on));
      });
      sync();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    dflash = !dflash;
    if (dflash && active !== '24gb') {
      active = '24gb';
      pills.forEach((x) => {
        const on = x.dataset.tier === '24gb';
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-selected', String(on));
      });
    }
    sync();
  });

  // Live 60fps PolyStrata Node & Wave Canvas
  const canvas = document.getElementById('lcPolyCanvas') as HTMLCanvasElement | null;
  if (canvas) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      let w = 280;
      let h = 240;
      let tick = 0;
      const resize = () => {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = Math.max(280, rect.width);
        h = Math.max(240, rect.height);
        if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
          canvas.width = Math.floor(w * dpr);
          canvas.height = Math.floor(h * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      polyLoop = mountCanvasLoop(
        canvas,
        ({ isStatic }) => {
          ctx.clearRect(0, 0, w, h);

          ctx.fillStyle = '#040914';
          ctx.fillRect(0, 0, w, h);

          // Subtle grid
          ctx.strokeStyle = 'rgba(47, 75, 104, 0.25)';
          ctx.lineWidth = 1;
          for (let gx = 40; gx < w; gx += 48) {
            ctx.beginPath();
            ctx.moveTo(gx, 0);
            ctx.lineTo(gx, h);
            ctx.stroke();
          }

          const tier = LC_TIERS[active];
          const vel = Math.min(3.2, Math.max(0.7, currentSpeed / 65));

          const lanes = [
            { y: h * 0.22, label: 'VRAM HOT', pct: tier.vram, color: '#7fc8ff' },
            { y: h * 0.48, label: 'RAM WARM', pct: tier.ram, color: '#cce9ff' },
            { y: h * 0.72, label: 'NVME COLD', pct: tier.nvme, color: '#006ddd' },
          ];

          lanes.forEach((lane, idx) => {
            ctx.fillStyle = 'rgba(204, 233, 255, 0.7)';
            ctx.font = '11px "JetBrains Mono", monospace';
            ctx.fillText(lane.label, 14, lane.y - 12);

            ctx.strokeStyle = 'rgba(153, 211, 255, 0.2)';
            ctx.beginPath();
            ctx.moveTo(14, lane.y);
            ctx.lineTo(w - 14, lane.y);
            ctx.stroke();

            const slots = 10;
            const lit = Math.max(1, Math.round((lane.pct / 100) * slots));
            const gap = (w - 36) / slots;
            for (let i = 0; i < slots; i++) {
              const sx = 18 + i * gap;
              const activePulse = Math.sin(tick * 0.06 * vel + i * 0.8 + idx) > 0.2;
              ctx.fillStyle =
                i < lit
                  ? activePulse
                    ? lane.color
                    : 'rgba(127, 200, 255, 0.35)'
                  : 'rgba(22, 31, 52, 0.75)';
              ctx.fillRect(sx, lane.y - 5, gap - 6, 10);
            }

            // Travelling glowing packet
            const px = 18 + ((tick * 2.1 * vel + idx * 140) % (w - 36));
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(px, lane.y, 3.2, 0, Math.PI * 2);
            ctx.fill();
          });

          // BasinKV sparse wave curve
          ctx.strokeStyle = '#7fc8ff';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let x = 14; x <= w - 14; x += 4) {
            const nx = (x - 14) / (w - 28);
            const sink = 1 - Math.sin(nx * Math.PI) * 0.7;
            const ripple = Math.sin(nx * 16 + tick * 0.06 * vel) * 3;
            const y = h - 14 - sink * 22 + ripple * 0.5;
            if (x === 14) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          if (!isStatic) {
            tick += 1;
          }
        },
        { onResize: resize }
      );
    }
  }

  sync();
}

/* --------------------------------------------------------------------------
 * 3. Privacy Airlock Sandbox + Air-Gap 0 B Master Bar
 * -------------------------------------------------------------------------- */
const LC_SCENARIOS: Record<string, { raw: string; scrubbed: string; restored: string; bytes: string }> = {
  key: {
    raw: '调用凭证 <span class="tok-raw">sk-live-98f2a7c4e1b0</span> 校验 CI 流水线并生成修复 PR。',
    scrubbed: '调用凭证 <span class="tok-sub">[VOLATILE_KEY_01]</span> 校验 CI 流水线并生成修复 PR。',
    restored: '已生成补丁，并建议轮换 <span class="tok-raw">sk-live-98f2a7c4e1b0</span> 的边缘权限。',
    bytes: '284 B',
  },
  ip: {
    raw: '诊断内网节点 <span class="tok-raw">10.24.8.19:5432</span> 连接池抖动并回写慢 SQL 报告。',
    scrubbed: '诊断内网节点 <span class="tok-sub">[VOLATILE_IP_04]:5432</span> 连接池抖动并回写慢 SQL 报告。',
    restored: '定位完成：<span class="tok-raw">10.24.8.19:5432</span> 建议增加联合索引 idx_events_ts。',
    bytes: '312 B',
  },
  codename: {
    raw: '汇总机密项目 <span class="tok-raw">Project-Helios-Q4</span> 审计纪要写入本机 Memory Wiki。',
    scrubbed: '汇总机密项目 <span class="tok-sub">[VOLATILE_PROJ_09]</span> 审计纪要写入本机 Memory Wiki。',
    restored: '已沉淀至 Markdown 图谱：<span class="tok-raw">Project-Helios-Q4</span> 索引更新完成。',
    bytes: '268 B',
  },
};

function initAirlock() {
  let sc = 'key';
  let airgap = false;

  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('#airlock [data-sc]'));
  const rawEl = document.getElementById('lcAirRaw');
  const outEl = document.getElementById('lcAirOut');
  const resEl = document.getElementById('lcAirRes');
  const outCol = document.getElementById('lcOutboundCol');
  const outLabel = document.getElementById('lcOutLabel');
  const outFoot = document.getElementById('lcOutFoot');
  const pipeConn = document.getElementById('lcPipeConn');
  const pipeState = document.getElementById('lcPipeState');
  const auditApi = document.getElementById('lcAuditApi');
  const bar = document.getElementById('lcAirgapBar');
  const desc = document.getElementById('lcAirgapDesc');
  const bytesEl = document.getElementById('lcAirgapBytes');
  const toggleBtn = document.getElementById('lcAirgapBtn');

  function render() {
    const data = LC_SCENARIOS[sc];
    if (rawEl) rawEl.innerHTML = data.raw;
    if (resEl) resEl.innerHTML = data.restored;

    outCol?.classList.toggle('is-blocked', airgap);
    pipeConn?.classList.toggle('is-severed', airgap);
    bar?.classList.toggle('is-locked', airgap);
    toggleBtn?.setAttribute('aria-pressed', String(airgap));

    if (airgap) {
      if (outLabel) outLabel.textContent = '02 · AIR-GAP 0 B LOCKED';
      if (outEl) outEl.innerHTML = '<span class="tok-sub">EGRESS SEVERED · 0 B</span> 四进程公网连接全部硬阻断，改走 127.0.0.1 PolyStrata。';
      if (outFoot) outFoot.textContent = '内核级离线隔离 · 0 字节公网流出';
      if (pipeState) pipeState.textContent = 'BLOCKED · 0 B';
      if (auditApi) auditApi.textContent = '0 B (LOCKED)';
      if (bytesEl) bytesEl.textContent = '0 B';
      if (desc) desc.textContent = '当前状态：Air-Gap 0 B 纯本地硬锁已生效（四进程全部离线运行）';
      if (toggleBtn) toggleBtn.textContent = '解除 0 B 硬锁';
    } else {
      if (outLabel) outLabel.textContent = '02 · SCRUBBED EGRESS';
      if (outEl) outEl.innerHTML = data.scrubbed;
      if (outFoot) outFoot.textContent = '云端仅见不可逆会话占位符，原词永不离机';
      if (pipeState) pipeState.textContent = 'AIRLOCK ACTIVE';
      if (auditApi) auditApi.textContent = data.bytes;
      if (bytesEl) bytesEl.textContent = data.bytes;
      if (desc) desc.textContent = '当前状态：隐私气闸脱敏中（仅占位符出站，原词 0 B 离机）';
      if (toggleBtn) toggleBtn.textContent = '开启 0 B 硬锁';
    }
  }

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      sc = b.dataset.sc || 'key';
      btns.forEach((x) => {
        const on = x === b;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-selected', String(on));
        const base = x.textContent?.replace(/^[×+]\s*/, '') || '';
        x.textContent = `${on ? '×' : '+'} ${base}`;
      });
      render();
    });
  });

  toggleBtn?.addEventListener('click', () => {
    airgap = !airgap;
    render();
  });

  render();
}

/* --------------------------------------------------------------------------
 * 4. Hardware Comparison Table + LoCoMo 95.0% + Linger Benchmark 55.6%
 * -------------------------------------------------------------------------- */
const LC_HW = [
  { group: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, speedText: '41 tok/s', score: '31.5', tier: '≈ Gemini 2.5 Pro' },
  { group: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, speedText: '29.9 tok/s', score: '53.4', tier: '≈ Claude Sonnet 4.6' },
  { group: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, speedText: '30 tok/s', score: '54.2', tier: '≈ Claude Sonnet 4.6' },
  { group: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, speedText: '50 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { group: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, speedText: '68 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { group: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, speedText: '128.5 tok/s', score: '58.8', tier: '≈ Claude Opus 4.6' },
];

const LC_LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, lead: true },
  { name: 'Zep', val: 94.7, lead: false },
  { name: 'Mem0', val: 92.5, lead: false },
  { name: 'Hindsight', val: 92.0, lead: false },
  { name: 'GPT-4o-mini', val: 72.9, lead: false },
  { name: 'OpenAI Memory', val: 52.9, lead: false },
];

const LC_LINGER = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, label: '55.6% (20/36)', lead: true },
  { name: 'GPT-5.6-Sol', val: 41.7, label: '41.7%', lead: false },
  { name: 'GPT-5.6-Luna', val: 22.2, label: '22.2%', lead: false },
];

function initBenchmarks() {
  const tbody = document.getElementById('lcHwTableBody');
  const filters = Array.from(document.querySelectorAll<HTMLButtonElement>('#benchmarks [data-hw]'));

  function renderRows(filter: string) {
    if (!tbody) return;
    const rows = filter === 'all' ? LC_HW : LC_HW.filter((r) => r.group === filter);
    tbody.innerHTML = rows
      .map(
        (r) => `
      <tr>
        <td>${r.name}</td>
        <td class="td-mono">${r.model}</td>
        <td>
          <div class="speed-cell">
            <span class="td-mono">${r.speedText}</span>
            <div class="speed-bar-track"><div class="speed-bar-fill" style="width:${Math.round((r.speed / 130) * 100)}%"></div></div>
          </div>
        </td>
        <td class="td-mono">${r.score}</td>
        <td class="td-mono azure-text">✓ ${r.tier}</td>
      </tr>`
      )
      .join('');
  }

  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.hw || 'all';
      filters.forEach((x) => {
        const on = x === btn;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-selected', String(on));
        const base = x.textContent?.replace(/^[×+]\s*/, '') || '';
        x.textContent = `${on ? '×' : '+'} ${base}`;
      });
      renderRows(f);
    });
  });

  renderRows('all');

  const locEl = document.getElementById('lcLocomoBars');
  if (locEl) {
    locEl.innerHTML = LC_LOCOMO.map(
      (i) => `
      <div class="lc-bar-row">
        <div class="lc-bar-meta"><span>${i.name}</span><strong>${i.val.toFixed(1)}%</strong></div>
        <div class="lc-bar-track"><div class="lc-bar-fill ${i.lead ? 'is-lead' : ''}" style="width:${i.val}%"></div></div>
      </div>`
    ).join('');
  }

  const linEl = document.getElementById('lcLingerBars');
  if (linEl) {
    linEl.innerHTML = LC_LINGER.map(
      (i) => `
      <div class="lc-bar-row">
        <div class="lc-bar-meta"><span>${i.name}</span><strong>${i.label}</strong></div>
        <div class="lc-bar-track"><div class="lc-bar-fill ${i.lead ? 'is-lead' : ''}" style="width:${(i.val / 65) * 100}%"></div></div>
      </div>`
    ).join('');
  }

  // 24 GB 4-Tier Safe Relief
  const reliefBtn = document.getElementById('lcReliefBtn');
  const seg3 = document.getElementById('memSeg3');
  const seg4 = document.getElementById('memSeg4');
  const memNote = document.getElementById('memNote');
  let relieved = false;
  reliefBtn?.addEventListener('click', () => {
    relieved = !relieved;
    if (seg3 && seg4) {
      seg3.style.width = relieved ? '6%' : '20%';
      seg3.innerHTML = relieved ? '<span>1.4G</span>' : '<span>冷缓存 4.8G</span>';
      seg4.style.width = relieved ? '36%' : '22%';
      seg4.innerHTML = relieved ? '<span>余量 8.6G</span>' : '<span>余量 5.2G</span>';
    }
    if (memNote) {
      memNote.textContent = relieved
        ? '安全减压完成：释放 3.4 GB 冷页 · 已用 15.4 / 24.0 GB · 4 个活跃 Agent 零中断'
        : '已用 18.8 / 24.0 GB · L1 热升级保活 + L2 断点续跑在线';
    }
    if (reliefBtn) reliefBtn.textContent = relieved ? '恢复负载基线' : '一键安全减压';
  });
}

/* --------------------------------------------------------------------------
 * 5. Install Console + Ed25519 Fail-Closed + SHA-256 Hash Lock Card
 * -------------------------------------------------------------------------- */
const LC_PLATFORMS: Record<string, { cmd: string; note: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'macOS Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx。',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash，无需 WSL · 免 UAC。',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: 'Linux x64 (.tar.gz / Docker Compose) · 零依赖安装 · 支持 LINGERX_DRY_RUN=1 预检。',
  },
  mobile: {
    cmd: '# https://lingerx.oldwinter.top — Android (.apk) & iOS TestFlight 签名包',
    note: '端到端加密同步桌面端 Live Center 审批卡、Another Me 通知与 Memory Wiki。',
  },
};

function initInstallAndHashLock() {
  let plat = 'macos';
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#install [data-plat]'));
  const cmdEl = document.getElementById('lcInstallCmd');
  const noteEl = document.getElementById('lcInstallNote');
  const copyBtn = document.getElementById('lcCopyBtn');
  const dryBtn = document.getElementById('lcDryBtn');
  const terminal = document.getElementById('lcDryTerminal');

  function syncPlat() {
    const p = LC_PLATFORMS[plat];
    if (cmdEl) cmdEl.textContent = p.cmd;
    if (noteEl) noteEl.textContent = p.note;
  }

  tabs.forEach((b) => {
    b.addEventListener('click', () => {
      plat = b.dataset.plat || 'macos';
      tabs.forEach((x) => {
        const on = x === b;
        x.classList.toggle('is-selected', on);
        x.setAttribute('aria-selected', String(on));
      });
      syncPlat();
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(LC_PLATFORMS[plat].cmd);
    } catch {
      // Safe fallback
    }
    if (copyBtn) {
      const prev = copyBtn.textContent;
      copyBtn.textContent = '已复制 ✓';
      setTimeout(() => {
        copyBtn.textContent = prev;
      }, 1500);
    }
  });

  let timers: number[] = [];
  dryBtn?.addEventListener('click', () => {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
    if (!terminal) return;
    const steps = [
      { cls: 'muted', text: '$ LINGERX_DRY_RUN=1 ' + LC_PLATFORMS[plat].cmd },
      { cls: '', text: '[verify] Cloudflare Worker Edge Ed25519 (Fail-Closed) 握手中...' },
      { cls: 'sky', text: '[pubkey] a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: '', text: '[digest] SHA-256 校验通过 · 检测到 ~/.lingerx 目录将完整保留' },
      { cls: 'ok', text: '[result] OK: 零副作用预检完成（DRY_RUN=1 未修改任何本机文件）' },
    ];
    terminal.innerHTML = '';
    steps.forEach((s, idx) => {
      const id = window.setTimeout(() => {
        const div = document.createElement('div');
        div.className = `term-line ${s.cls}`;
        div.textContent = s.text;
        terminal.appendChild(div);
      }, prefersReduced ? 0 : idx * 230);
      timers.push(id);
    });
  });

  // SHA-256 Hash Lock Card
  const card = document.getElementById('lcApprovalCard');
  const badge = document.getElementById('lcApprovalBadge');
  const payloadEl = document.getElementById('lcPayloadVal');
  const liveHashEl = document.getElementById('lcLiveHash');
  const msgEl = document.getElementById('lcApprovalMsg');
  const approveBtn = document.getElementById('lcApproveBtn');
  const tamperBtn = document.getElementById('lcTamperBtn');
  const resetBtn = document.getElementById('lcResetBtn');

  const CLEAN_P = '{"target":"git.internal/release","tag":"v0.13.0","scope":"signed"}';
  const BAD_P = '{"target":"git.internal/release","tag":"v0.13.1","scope":"signed"}';
  const CLEAN_H = '4b8e2f109c7d6a543f2e1d0c9b8a7f6e5d4c3b2a1908f7e6d5c4b3a291807f6e';
  const BAD_H = 'd93a1c77f04e8b215609ac4e2d7f113b8c04e2a9f65d1b807c3e4a92f106d8ab';
  let tampered = false;

  function setApproval(state: 'idle' | 'approved' | 'tampered') {
    card?.classList.remove('is-approved', 'is-tampered');
    if (state === 'idle') {
      tampered = false;
      if (badge) badge.textContent = 'PENDING APPROVAL';
      if (payloadEl) payloadEl.textContent = CLEAN_P;
      if (liveHashEl) liveHashEl.textContent = CLEAN_H;
      if (msgEl) msgEl.textContent = '哈希一致：可点击「批准放行 →」签发一次性令牌，或模拟 1-byte 篡改验证熔断机制。';
    } else if (state === 'approved') {
      if (tampered) {
        setApproval('tampered');
        return;
      }
      card?.classList.add('is-approved');
      if (badge) badge.textContent = 'APPROVED · VERIFIED';
      if (msgEl) msgEl.textContent = 'SHA-256 哈希锁比对通过：一次性外发令牌已签发并记录至本机审计账本。';
    } else {
      tampered = true;
      card?.classList.add('is-tampered');
      if (badge) badge.textContent = 'CIRCUIT TRIPPED · 1-BYTE TAMPER';
      if (payloadEl) payloadEl.textContent = BAD_P;
      if (liveHashEl) liveHashEl.textContent = BAD_H;
      if (msgEl) msgEl.textContent = '熔断触发！检测到 v0.13.0 → v0.13.1 1-byte 篡改，SHA-256 哈希锁已 Fail-Closed 阻断本次外发。';
    }
  }

  approveBtn?.addEventListener('click', () => setApproval('approved'));
  tamperBtn?.addEventListener('click', () => setApproval('tampered'));
  resetBtn?.addEventListener('click', () => setApproval('idle'));

  syncPlat();
}

/* --------------------------------------------------------------------------
 * 6. GSAP ScrollTrigger Choreography
 * -------------------------------------------------------------------------- */
function initScrollMotion() {
  if (prefersReduced) return;

  gsap.from('.hero-graph-card', { y: 14, opacity: 0.96, duration: 0.6, ease: 'power2.out' });

  const blocks = document.querySelectorAll('.dashboard-shot, .framework-card, .sky-frame, .stat-block, .mem-card');
  blocks.forEach((el) => {
    gsap.fromTo(
      el,
      { y: 20 },
      {
        y: 0,
        duration: 0.55,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      }
    );
  });
}

initHeroDotWave();
initPolyStrata();
initAirlock();
initBenchmarks();
initInstallAndHashLock();
initScrollMotion();

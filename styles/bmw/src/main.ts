import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================================
   1. BMW PRECISION AERODYNAMIC TELEMETRY & TACHOMETER HERO CANVAS
   Crisp vector wind-tunnel lines, chassis silhouette, and live 399 tok/s gauge
   ============================================================================ */
function initBmwHeroCanvas(): void {
  const canvas = document.getElementById('bmwHeroCanvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;

  const draw = (ts: number) => {
    const t = ts * 0.001;
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#141a21';
    ctx.fillRect(0, 0, w, h);

    // Architectural metric grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Precision aerodynamic wind-tunnel streamlines across the chassis
    for (let i = 0; i < 7; i++) {
      const baseY = 92 + i * 32;
      ctx.beginPath();
      for (let x = 20; x <= w - 20; x += 12) {
        const nx = (x - w * 0.44) / 220;
        const lift = Math.exp(-nx * nx * 1.45) * (i < 4 ? -48 + i * 8 : 14);
        const ripple = Math.sin(x * 0.018 - t * 3.2 + i * 0.6) * 2.5;
        const y = baseY + lift + ripple;
        if (x === 20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = i === 2 ? 'rgba(28, 105, 212, 0.85)' : 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = i === 2 ? 2 : 1;
      ctx.stroke();
    }

    // Sculpted German precision coupe / compute-chassis vector silhouette
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(96, 266);
    ctx.lineTo(132, 232);
    ctx.quadraticCurveTo(212, 212, 290, 174);
    ctx.quadraticCurveTo(376, 154, 466, 178);
    ctx.lineTo(548, 214);
    ctx.lineTo(598, 236);
    ctx.lineTo(598, 268);
    ctx.lineTo(96, 268);
    ctx.closePath();
    ctx.stroke();

    // Inner BMW Blue power-strata core inside chassis
    const coreGrad = ctx.createLinearGradient(180, 220, 520, 260);
    coreGrad.addColorStop(0, 'rgba(28, 105, 212, 0.08)');
    coreGrad.addColorStop(0.5, 'rgba(28, 105, 212, 0.42)');
    coreGrad.addColorStop(1, 'rgba(0, 102, 177, 0.12)');
    ctx.fillStyle = coreGrad;
    ctx.fill();

    // Precision wheels / dual compute rotors
    [206, 492].forEach((cx) => {
      ctx.fillStyle = '#141a21';
      ctx.beginPath();
      ctx.arc(cx, 268, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.strokeStyle = '#1c69d4';
      ctx.lineWidth = 2;
      for (let s = 0; s < 5; s++) {
        const ang = t * 2.2 + (s * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.moveTo(cx, 268);
        ctx.lineTo(cx + Math.cos(ang) * 24, 268 + Math.sin(ang) * 24);
        ctx.stroke();
      }
    });
    ctx.restore();

    // Top-right Precision Tachometer Arc (399 tok/s)
    const gx = w - 110;
    const gy = 98;
    const gr = 58;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, Math.PI * 0.75, Math.PI * 2.25);
    ctx.stroke();

    const sweep = 0.84 + Math.sin(t * 1.8) * 0.06;
    ctx.strokeStyle = '#1c69d4';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * sweep));
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('399', gx, gy + 4);
    ctx.fillStyle = '#bbbbbb';
    ctx.font = '400 10px "JetBrains Mono", monospace';
    ctx.fillText('TOK/S PEAK', gx, gy + 20);
    ctx.textAlign = 'left';

    // Bottom HUD telemetry callout bar (strictly 0px rectangular)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(24, h - 66, w - 48, 42);
    ctx.fillStyle = '#bbbbbb';
    ctx.font = '400 11px "JetBrains Mono", monospace';
    ctx.fillText('CHASSIS: POLYSTRATA 125B   |   BASINKV: 256K   |   AIRLOCK: 0 B READY   |   ED25519: VERIFIED', 40, h - 41);
  };

  draw(0);
  if (!prefersReducedMotion) {
    let raf = 0;
    const loop = (ts: number) => {
      draw(ts);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener('beforeunload', () => cancelAnimationFrame(raf));
  }
}

/* ============================================================================
   2. MODULE 1: BMW POLYSTRATA POWERTRAIN CONFIGURATOR (#polystrata)
   ============================================================================ */
interface BmwTier {
  model: string;
  hw: string;
  speed: number;
  range: string;
  ctx: string;
  vram: number;
  ram: number;
  nvme: number;
}

const BMW_TIERS: Record<'8gb' | '12gb' | '24gb' | 'm5', BmwTier> = {
  '8gb': {
    model: 'QWEN4-35B-A3B · BASINKV 128K',
    hw: '消费级 8 GB 显存 + 32 GB 系统内存协同',
    speed: 94.0,
    range: '实测区间 82–94 tok/s @ 128K',
    ctx: '128K',
    vram: 68,
    ram: 24,
    nvme: 8,
  },
  '12gb': {
    model: 'QWEN3.8-FLASH-NEXT (125B) · CLAUDE LEVEL',
    hw: 'RTX 3060 12 GB + 64 GB RAM + NVMe 三级调度',
    speed: 45.5,
    range: '125B 旗舰参数稳定 45.5 tok/s',
    ctx: '128K',
    vram: 42,
    ram: 44,
    nvme: 14,
  },
  '24gb': {
    model: 'QWEN4-35B-A3B + DFLASH2 SPECULATIVE',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM 满载输出',
    speed: 399.0,
    range: '基线 131–191 tok/s @ 256K · DFlash2 峰值 399 tok/s',
    ctx: '256K',
    vram: 84,
    ram: 13,
    nvme: 3,
  },
  m5: {
    model: 'QWEN4-35B-A3B · UNIFIED MEMORY',
    hw: 'Apple M5 Ultra 高带宽统一内存架构',
    speed: 105.0,
    range: '持续稳定 105 tok/s @ 256K',
    ctx: '256K',
    vram: 78,
    ram: 20,
    nvme: 2,
  },
};

function initConfigurator(): void {
  const canvas = document.getElementById('bmwPolyCanvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');
  const modelEl = document.getElementById('bmwPolyModel');
  const hwEl = document.getElementById('bmwPolyHw');
  const speedEl = document.getElementById('bmwPolySpeed');
  const rangeEl = document.getElementById('bmwPolyRange');
  const ctxEl = document.getElementById('bmwPolyCtx');
  const barVram = document.getElementById('bmwBarVram') as HTMLElement | null;
  const barRam = document.getElementById('bmwBarRam') as HTMLElement | null;
  const barNvme = document.getElementById('bmwBarNvme') as HTMLElement | null;
  const pctVram = document.getElementById('bmwPctVram');
  const pctRam = document.getElementById('bmwPctRam');
  const pctNvme = document.getElementById('bmwPctNvme');

  let active = BMW_TIERS['8gb'];
  const counter = { v: active.speed };

  const selectTier = (id: keyof typeof BMW_TIERS) => {
    active = BMW_TIERS[id];
    if (modelEl) modelEl.textContent = active.model;
    if (hwEl) hwEl.textContent = active.hw;
    if (rangeEl) rangeEl.textContent = active.range;
    if (ctxEl) ctxEl.textContent = active.ctx;
    if (barVram) barVram.style.width = `${active.vram}%`;
    if (barRam) barRam.style.width = `${active.ram}%`;
    if (barNvme) barNvme.style.width = `${active.nvme}%`;
    if (pctVram) pctVram.textContent = `${active.vram}%`;
    if (pctRam) pctRam.textContent = `${active.ram}%`;
    if (pctNvme) pctNvme.textContent = `${active.nvme}%`;

    if (speedEl) {
      if (prefersReducedMotion) {
        counter.v = active.speed;
        speedEl.textContent = active.speed.toFixed(1);
      } else {
        gsap.to(counter, {
          v: active.speed,
          duration: 0.6,
          ease: 'power2.out',
          onUpdate: () => {
            speedEl.textContent = counter.v.toFixed(1);
          },
        });
      }
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.config-tile').forEach((tile) => {
    tile.addEventListener('click', () => {
      document.querySelectorAll('.config-tile').forEach((t) => {
        t.classList.remove('is-selected');
        t.setAttribute('aria-selected', 'false');
      });
      tile.classList.add('is-selected');
      tile.setAttribute('aria-selected', 'true');
      selectTier((tile.dataset.tier || '8gb') as keyof typeof BMW_TIERS);
    });
  });

  // 24 GB Safe Decompress
  const decBtn = document.getElementById('bmwDecompressBtn');
  const ramText = document.getElementById('bmwRamText');
  const mgBar = document.getElementById('bmwMgBar');
  let decompressed = false;
  decBtn?.addEventListener('click', () => {
    decompressed = !decompressed;
    const segs = mgBar?.querySelectorAll<HTMLElement>('span');
    if (decompressed) {
      if (ramText) ramText.textContent = '已安全减压至 13.8 / 24.0 GB · 0 个活跃 Agent 被中断';
      decBtn.textContent = '恢复高负载状态';
      if (segs?.[1]) segs[1].style.width = '14%';
      if (segs?.[3]) segs[3].style.width = '3%';
    } else {
      if (ramText) ramText.textContent = '当前占用 18.4 / 24.0 GB · 活跃 Agent 受 L1 保护';
      decBtn.textContent = '安全减压防 OOM';
      if (segs?.[1]) segs[1].style.width = '24%';
      if (segs?.[3]) segs[3].style.width = '12%';
    }
  });

  if (canvas && ctx) {
    const pulses = Array.from({ length: 24 }, (_, i) => ({ u: i / 24, lane: i % 3, v: 0.003 + (i % 4) * 0.0008 }));
    const render = (ts: number) => {
      const t = ts * 0.001;
      const w = canvas.width;
      const h = canvas.height;

      ctx.fillStyle = '#fafafa';
      ctx.fillRect(0, 0, w, h);

      // Sharp hairline engineering grid
      ctx.strokeStyle = '#ececec';
      ctx.lineWidth = 1;
      for (let x = 24; x < w; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }

      const lanes = [
        { y: 56, label: `HOT VRAM (${active.vram}%)`, pct: active.vram, color: '#1c69d4' },
        { y: 112, label: `WARM RAM (${active.ram}%)`, pct: active.ram, color: '#262626' },
        { y: 168, label: `COLD NVME (${active.nvme}%)`, pct: active.nvme, color: '#6b6b6b' },
      ];

      ctx.font = '700 11px "JetBrains Mono", monospace';
      lanes.forEach((ln) => {
        ctx.fillStyle = '#262626';
        ctx.fillText(ln.label, 20, ln.y + 4);

        ctx.fillStyle = '#ebebeb';
        ctx.fillRect(174, ln.y - 11, w - 196, 22);

        const activeW = Math.max(24, ((w - 196) * ln.pct) / 100);
        ctx.fillStyle = ln.color;
        ctx.globalAlpha = 0.2;
        ctx.fillRect(174, ln.y - 11, activeW, 22);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = ln.color;
        ctx.strokeRect(174, ln.y - 11, activeW, 22);
      });

      const mult = Math.max(0.7, active.speed / 95);
      pulses.forEach((p) => {
        if (!prefersReducedMotion) p.u = (p.u + p.v * mult) % 1;
        const ln = lanes[p.lane];
        const px = 178 + p.u * (w - 208);
        ctx.fillStyle = ln.color;
        ctx.fillRect(px - 6, ln.y - 4, 12, 8);
      });

      // BasinKV crisp geometric curve
      ctx.fillStyle = '#6b6b6b';
      ctx.fillText(`BASINKV SPARSE CONTEXT PROFILE (${active.ctx})`, 20, 214);

      const baseY = 278;
      ctx.strokeStyle = '#e22718';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const u = i / 60;
        const x = 20 + u * (w - 40);
        const sink = Math.exp(-u * 9);
        const recent = Math.exp(-(1 - u) * 7.8);
        const mid = 0.14 + 0.06 * Math.sin(u * 18 - t * 2.2);
        const y = baseY - Math.min(1, sink * 0.9 + recent * 0.95 + mid) * 44;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    render(0);
    if (!prefersReducedMotion) {
      let raf = 0;
      const tick = (ts: number) => {
        render(ts);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      window.addEventListener('beforeunload', () => cancelAnimationFrame(raf));
    }
  }
}

/* ============================================================================
   3. MODULE 2: PRIVACY AIRLOCK BULKHEAD (#airlock)
   ============================================================================ */
const BMW_SCENARIOS = {
  apikey: {
    local: '使用凭证 <span class="m-secret">sk-proj-9f8a42c1e7b0d4</span> 检索生产网关 502 错误日志。',
    cloud: '使用凭证 <span class="m-mask">&lt;&lt;API_KEY_01&gt;&gt;</span> 检索生产网关 502 错误日志。',
    restored: '已定位异常：密钥 <span class="m-restored">sk-proj-9f8a42c1e7b0d4</span> 仅在本地易失 RAM 还原，未触碰任何磁盘。',
    bytes: '142 B',
  },
  ip: {
    local: '排查内网集群 <span class="m-secret">10.24.8.19</span> 的复制延迟并生成修复脚本。',
    cloud: '排查内网集群 <span class="m-mask">&lt;&lt;INTERNAL_IP_01&gt;&gt;</span> 的复制延迟并生成修复脚本。',
    restored: '已针对 <span class="m-restored">10.24.8.19</span> 生成只读诊断脚本，内网拓扑零暴露。',
    bytes: '128 B',
  },
  codename: {
    local: '汇总机密项目 <span class="m-secret">Project-Obsidian</span> 供应链交付清单。',
    cloud: '汇总机密项目 <span class="m-mask">&lt;&lt;CODENAME_01&gt;&gt;</span> 供应链交付清单。',
    restored: '已完成 <span class="m-restored">Project-Obsidian</span> 交付清单，待人工通过 SHA-256 哈希锁放行。',
    bytes: '136 B',
  },
};

function initAirlock(): void {
  const localEl = document.getElementById('bmwAirLocal');
  const cloudEl = document.getElementById('bmwAirCloud');
  const restoredEl = document.getElementById('bmwAirRestored');
  const cloudCell = document.getElementById('bmwAirCloudCell');
  const cloudTitle = document.getElementById('bmwAirCloudTitle');
  const cloudTag = document.getElementById('bmwAirCloudTag');
  const egressVal = document.getElementById('bmwEgressVal');
  const airgapBtn = document.getElementById('bmwAirgapBtn');
  const auditNote = document.getElementById('bmwAuditNote');

  let cur: keyof typeof BMW_SCENARIOS = 'apikey';
  let locked = false;

  const render = () => {
    const s = BMW_SCENARIOS[cur];
    if (localEl) localEl.innerHTML = s.local;

    if (locked) {
      cloudCell?.classList.add('is-sealed');
      if (cloudTitle) cloudTitle.textContent = '02 · 公网外发已硬闭锁 (0 B)';
      if (cloudTag) cloudTag.textContent = 'AIR-GAP SEALED';
      if (cloudEl) cloudEl.innerHTML = '<span class="m-secret">0 B PUBLIC EGRESS</span> Air-Gap 硬锁已切断公网出站，任务交由本地 PolyStrata 独立完成。';
      if (restoredEl) restoredEl.innerHTML = s.restored + ' <strong>[100% LOCAL EXECUTION]</strong>';
      if (egressVal) egressVal.textContent = '0 B';
      if (airgapBtn) airgapBtn.textContent = '解除 AIR-GAP 0 B 硬锁';
      if (auditNote) auditNote.textContent = 'AIR-GAP 0 B BULKHEAD ACTIVE · ALL 4 PROCESSES ISOLATED';
    } else {
      cloudCell?.classList.remove('is-sealed');
      if (cloudTitle) cloudTitle.textContent = '02 · 脱敏后云端可见载荷';
      if (cloudTag) cloudTag.textContent = 'REDACTED';
      if (cloudEl) cloudEl.innerHTML = s.cloud;
      if (restoredEl) restoredEl.innerHTML = s.restored;
      if (egressVal) egressVal.textContent = s.bytes;
      if (airgapBtn) airgapBtn.textContent = '启动 AIR-GAP 0 B 硬锁';
      if (auditNote) auditNote.textContent = 'FILL-NOT-REVEAL 凭据金库 + BROWSER OPEN KITCHEN 旁观已就绪';
    }

    document.querySelectorAll<HTMLElement>('.audit-proc').forEach((p) => {
      p.classList.toggle('is-airgap', locked);
      const d = p.querySelector<HTMLElement>('.ap-dest');
      const v = p.querySelector<HTMLElement>('.ap-vol');
      if (d) d.textContent = locked ? d.dataset.airgap || '' : d.dataset.normal || '';
      if (v) v.textContent = locked ? v.dataset.airgap || '' : v.dataset.normal || '';
    });
  };

  document.querySelectorAll<HTMLButtonElement>('.dark-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.dark-chip').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      cur = (btn.dataset.scenario || 'apikey') as keyof typeof BMW_SCENARIOS;
      render();
    });
  });

  airgapBtn?.addEventListener('click', () => {
    locked = !locked;
    airgapBtn.setAttribute('aria-pressed', String(locked));
    render();
  });

  render();
}

/* ============================================================================
   4. MODULE 3: INVENTORY BENCHMARKS + LOCOMO 95% + LINGER BENCHMARK
   ============================================================================ */
const BMW_HW = [
  { vendor: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, score: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, score: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6' },
];

const BMW_LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, text: '95.0%', leader: true },
  { name: 'Zep', val: 94.7, text: '94.7%' },
  { name: 'Mem0', val: 92.5, text: '92.5%' },
  { name: 'Hindsight', val: 92.0, text: '92.0%' },
  { name: 'GPT-4o-mini', val: 72.9, text: '72.9%' },
  { name: 'OpenAI Memory', val: 52.9, text: '52.9%' },
];

const BMW_LINGER = [
  { name: 'Inkling 2 Mini (RTX 5060 8 GB)', val: 55.6, text: '55.6% (20/36)', leader: true },
  { name: 'GPT-5.6-Sol', val: 41.7, text: '41.7%' },
  { name: 'GPT-5.6-Luna', val: 22.2, text: '22.2%' },
];

function initBenchmarks(): void {
  const grid = document.getElementById('bmwInventoryGrid');
  const locomoEl = document.getElementById('bmwLocomoChart');
  const lingerEl = document.getElementById('bmwLingerChart');

  const renderGrid = (filter: string) => {
    if (!grid) return;
    const rows = filter === 'all' ? BMW_HW : BMW_HW.filter((r) => r.vendor === filter);
    grid.innerHTML = rows
      .map(
        (r) => `
          <article class="inventory-card">
            <div class="inv-top">
              <strong>${r.name}</strong>
              <span class="inv-tier">${r.tier}</span>
            </div>
            <div class="inv-body">
              <div class="inv-model">${r.model}</div>
              <div class="inv-metrics">
                <div class="inv-tps">${r.tps} <small>tok/s</small></div>
                <div class="inv-score">SimplexAI <strong>${r.score}</strong></div>
              </div>
              <div class="inv-bar-track">
                <div class="inv-bar-fill" style="width:${Math.min(100, (r.tps / 135) * 100).toFixed(1)}%"></div>
              </div>
            </div>
          </article>
        `
      )
      .join('');

    if (!prefersReducedMotion) {
      gsap.fromTo(
        grid.querySelectorAll('.inv-bar-fill'),
        { scaleX: 0, transformOrigin: 'left center' },
        { scaleX: 1, duration: 0.5, stagger: 0.05, ease: 'power2.out' }
      );
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach((c) => {
        c.classList.remove('is-active');
        c.setAttribute('aria-selected', 'false');
      });
      chip.classList.add('is-active');
      chip.setAttribute('aria-selected', 'true');
      renderGrid(chip.dataset.filter || 'all');
    });
  });

  renderGrid('all');

  const renderChart = (el: HTMLElement | null, list: typeof BMW_LOCOMO, max: number) => {
    if (!el) return;
    el.innerHTML = list
      .map(
        (item) => `
          <div class="bmw-chart-row${item.leader ? ' is-leader' : ''}">
            <div class="bmw-chart-name" title="${item.name}">${item.name}</div>
            <div class="bmw-chart-track"><div class="bmw-chart-fill" style="width:${((item.val / max) * 100).toFixed(1)}%"></div></div>
            <div class="bmw-chart-val">${item.text}</div>
          </div>
        `
      )
      .join('');
  };

  renderChart(locomoEl, BMW_LOCOMO, 100);
  renderChart(lingerEl, BMW_LINGER, 65);
}

/* ============================================================================
   5. MODULE 4: INSTALL COMMANDER + ED25519 DRY-RUN + SHA-256 HASH-LOCK UNIT
   ============================================================================ */
const BMW_PLATS = {
  macos: {
    title: 'MACOS APPLE SILICON (.DMG / SHELL)',
    sub: '免 sudo · 强制 SHA-256 · 保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    title: 'WINDOWS X64 (SETUP.EXE / PORTABLE.ZIP)',
    sub: '免 UAC · 内置 PowerShell & Git Bash · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    title: 'LINUX X64 (.TAR.GZ / DOCKER COMPOSE)',
    sub: '免 root · 支持 LINGERX_DRY_RUN=1 零副作用预检',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    title: 'MOBILE (ANDROID APK / IOS TESTFLIGHT)',
    sub: '局域网直连本机 Another Me 与外发审批流',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/mobile-manifest.json',
  },
};

const PUBKEY = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

async function sha256(str: string): Promise<string> {
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0').repeat(8);
}

function initDeploy(): void {
  const titleEl = document.getElementById('bmwPlatTitle');
  const subEl = document.getElementById('bmwPlatSub');
  const cmdEl = document.getElementById('bmwInstallCmd');
  const copyBtn = document.getElementById('bmwCopyBtn');
  const dryBtn = document.getElementById('bmwDryRunBtn');
  const verifyBox = document.getElementById('bmwVerifyBox');

  let curPlat: keyof typeof BMW_PLATS = 'macos';

  document.querySelectorAll<HTMLButtonElement>('.category-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.category-tab').forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      curPlat = (tab.dataset.plat || 'macos') as keyof typeof BMW_PLATS;
      const p = BMW_PLATS[curPlat];
      if (titleEl) titleEl.textContent = p.title;
      if (subEl) subEl.textContent = p.sub;
      if (cmdEl) cmdEl.textContent = p.cmd;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(BMW_PLATS[curPlat].cmd);
    } catch {
      // ignore in headless
    }
    copyBtn.textContent = '已复制命令 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制安装命令';
    }, 1800);
  });

  let timers: number[] = [];
  dryBtn?.addEventListener('click', () => {
    if (!verifyBox) return;
    timers.forEach((id) => clearTimeout(id));
    timers = [];
    verifyBox.innerHTML = '';

    const lines = [
      { cls: 'muted', text: `$ LINGERX_DRY_RUN=1 ${BMW_PLATS[curPlat].cmd}` },
      { cls: '', text: '[CLOUDFLARE-WORKER] fetching signed release manifest v0.13.0...' },
      { cls: 'blue', text: `[ED25519] PINNED PUBKEY: ${PUBKEY}` },
      { cls: 'ok', text: '[ED25519] FAIL-CLOSED SIGNATURE VERIFIED ✓' },
      { cls: 'ok', text: '[SHA-256] ARCHIVE CHECKSUM PASSED ✓ · ~/.lingerx PRESERVED' },
      { cls: 'blue', text: '[DRY-RUN] ZERO SIDE EFFECTS · SYSTEM READY FOR DEPLOYMENT' },
    ];

    lines.forEach((ln, idx) => {
      const id = window.setTimeout(() => {
        const div = document.createElement('div');
        div.className = `vb-line ${ln.cls}`;
        div.textContent = ln.text;
        verifyBox.appendChild(div);
      }, prefersReducedMotion ? 0 : idx * 200);
      timers.push(id);
    });
  });

  // SHA-256 Payload Hash-Lock Unit
  const ORIG = '{"release":"v0.13.0","ed25519":"verified","redacted":true,"airgap":"enforced"}';
  const TAMP = '{"release":"v0.13.0","ed25519":"verified","redacted":false,"airgap":"enforced"}';

  const payloadEl = document.getElementById('bmwPayloadField');
  const lockedEl = document.getElementById('bmwLockedHash');
  const liveEl = document.getElementById('bmwLiveHash');
  const statusEl = document.getElementById('bmwLockStatus');
  const logEl = document.getElementById('bmwApprovalLog');
  const approveBtn = document.getElementById('bmwApproveBtn');
  const tamperBtn = document.getElementById('bmwTamperBtn');
  const resetBtn = document.getElementById('bmwResetBtn');

  let lockedHash = '';
  let payload = ORIG;

  const sync = async () => {
    if (!lockedHash) lockedHash = await sha256(ORIG);
    const liveHash = await sha256(payload);
    if (payloadEl) payloadEl.textContent = payload;
    if (lockedEl) lockedEl.textContent = lockedHash;
    if (liveEl) {
      liveEl.textContent = liveHash;
      liveEl.classList.toggle('is-mismatch', liveHash !== lockedHash);
    }
    return liveHash === lockedHash;
  };

  void sync();

  approveBtn?.addEventListener('click', async () => {
    const ok = await sync();
    if (!statusEl || !logEl) return;
    if (ok) {
      statusEl.className = 'status-flag flag-approved';
      statusEl.textContent = 'APPROVED & DISPATCHED';
      logEl.textContent = 'SHA-256 载荷摘要核验一致，外发操作已签名放行。';
    } else {
      statusEl.className = 'status-flag flag-tripped';
      statusEl.textContent = 'REJECTED · HASH MISMATCH';
      logEl.textContent = '熔断阻断：实时载荷摘要与锁定时不符，禁止外发！请重置后重新核验。';
    }
  });

  tamperBtn?.addEventListener('click', async () => {
    payload = TAMP;
    payloadEl?.classList.add('is-tampered');
    await sync();
    if (statusEl && logEl) {
      statusEl.className = 'status-flag flag-tripped';
      statusEl.textContent = '1-BYTE TAMPER TRIPPED';
      logEl.textContent = '检测到 redacted 字节遭 1 字节篡改，SHA-256 哈希锁立即熔断外发通路！';
    }
  });

  resetBtn?.addEventListener('click', async () => {
    payload = ORIG;
    payloadEl?.classList.remove('is-tampered');
    await sync();
    if (statusEl && logEl) {
      statusEl.className = 'status-flag flag-pending';
      statusEl.textContent = 'AWAITING APPROVAL';
      logEl.textContent = 'SHA-256 哈希锁已重置并重新绑定原始安全字节载荷。';
    }
  });
}

/* ============================================================================
   6. GSAP SCROLL REVEAL (Never leaves sections at opacity: 0)
   ============================================================================ */
function initScroll(): void {
  if (prefersReducedMotion) return;
  gsap.utils.toArray<HTMLElement>('.model-card, .config-workbench, .airlock-deck, .bench-panel, .deploy-unit').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 18 },
      {
        y: 0,
        duration: 0.6,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initBmwHeroCanvas();
  initConfigurator();
  initAirlock();
  initBenchmarks();
  initDeploy();
  initScroll();
});

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. MOBILE DRAWER
   ========================================================================== */
const menuBtn = document.getElementById('sb-menu-btn');
const drawer = document.getElementById('sb-drawer');
if (menuBtn && drawer) {
  menuBtn.addEventListener('click', () => {
    const hidden = drawer.hasAttribute('hidden');
    if (hidden) {
      drawer.removeAttribute('hidden');
      menuBtn.setAttribute('aria-expanded', 'true');
    } else {
      drawer.setAttribute('hidden', '');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });
  drawer.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      drawer.setAttribute('hidden', '');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ==========================================================================
   2. HERO COMPOSITED DEVELOPER STUDIO MOCKUP + 60FPS TELEMETRY CANVAS
   ========================================================================== */
const HERO_VIEWS: Record<
  string,
  { query: string; cells: Array<[string, string]>; logs: string[] }
> = {
  wiki: {
    query: 'SELECT node_id, source, recall_score, agents_synced FROM memory_wiki WHERE mode = \'plaintext_md\';',
    cells: [
      ['LoCoMo Recall', '95.0% (#1)'],
      ['Storage Format', 'Plaintext .md'],
      ['Shared Agents', '4 / 4 Synced'],
      ['Dreaming Cost', '0 Token Idle'],
    ],
    logs: [
      '[08:14:02] wiki.sync   Claude Code + Codex + Pi + Antigravity',
      '[08:14:03] dreaming    quiet contract active -> 0 token spent',
      '[08:14:04] ed25519     manifest verified (Fail-Closed PASS)',
    ],
  },
  moe: {
    query: 'EXPLAIN ANALYZE SELECT expert_tier, vram_pct, tps FROM polystrata_router WHERE model = \'Qwen3.8-Flash-Next\';',
    cells: [
      ['12 GB 125B', '45.5 tok/s'],
      ['4090 D DFlash2', '399 tok/s'],
      ['M5 Ultra 256K', '105 tok/s'],
      ['Cloud API Bill', '¥0.00 / mo'],
    ],
    logs: [
      '[08:14:05] polystrata  hot experts pinned in GPU VRAM (78%)',
      '[08:14:06] basinkv     256K sparse offload -> 0 OOM events',
      '[08:14:07] dflash2     speculative decode ready (399 tok/s)',
    ],
  },
  net: {
    query: 'SELECT process_name, ram_redactions, disk_writes, public_egress FROM network_activity;',
    cells: [
      ['Volatile RAM', 'Active Scrub'],
      ['Disk Writes', '0 Bytes'],
      ['Air-Gap Lock', '4 Processes'],
      ['SHA-256 Lock', 'Anti-TOCTOU'],
    ],
    logs: [
      '[08:14:08] airlock     masked 10.24.8.19 -> {{INTERNAL_IP_01}}',
      '[08:14:09] sse.stream  restored inline in 0.4ms (RAM only)',
      '[08:14:10] l1.kernel   hot desktop reload · 0 agents killed',
    ],
  },
};

function initHeroStudio() {
  const queryEl = document.getElementById('sb-hero-query');
  const rowsEl = document.getElementById('sb-hero-rows');
  const logEl = document.getElementById('sb-live-log');
  const canvas = document.getElementById('sb-hero-canvas') as HTMLCanvasElement | null;

  let activeView = 'wiki';

  const applyView = (key: string) => {
    activeView = key;
    const v = HERO_VIEWS[key] || HERO_VIEWS.wiki;
    if (queryEl) queryEl.textContent = v.query;
    if (rowsEl) {
      rowsEl.innerHTML = v.cells
        .map(([k, val]) => `<div class="sb-mini-cell"><span>${k}</span><strong>${val}</strong></div>`)
        .join('');
    }
    if (logEl) logEl.textContent = v.logs.join('\n');
  };

  document.querySelectorAll<HTMLButtonElement>('.sb-pane-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.sb-pane-tab').forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      applyView(tab.dataset.view || 'wiki');
    });
  });

  applyView('wiki');

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 800;
  let h = 156;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(260, Math.floor(rect.width));
    h = 156;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let phase = 0;
  const draw = () => {
    phase += prefersReducedMotion ? 0 : 0.024;
    ctx.clearRect(0, 0, w, h);

    // Subtle Supabase hairline-cool gridlines
    ctx.strokeStyle = '#ededed';
    ctx.lineWidth = 1;
    for (let y = 32; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    for (let x = 64; x < w; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Crisp emerald realtime observability area + stroke
    const amp = activeView === 'moe' ? 24 : activeView === 'net' ? 14 : 18;
    const base = h * 0.62;

    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 8) {
      const n = x / w;
      const y =
        base -
        Math.sin(n * 9 - phase) * amp -
        Math.cos(n * 4.5 + phase * 0.6) * (amp * 0.45) -
        (activeView === 'moe' ? 18 : 8);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = 'rgba(62, 207, 142, 0.14)';
    ctx.fill();

    ctx.beginPath();
    for (let x = 0; x <= w; x += 8) {
      const n = x / w;
      const y =
        base -
        Math.sin(n * 9 - phase) * amp -
        Math.cos(n * 4.5 + phase * 0.6) * (amp * 0.45) -
        (activeView === 'moe' ? 18 : 8);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#24b47e';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Secondary near-black step telemetry series
    ctx.beginPath();
    for (let x = 0; x <= w; x += 16) {
      const n = x / w;
      const y = h * 0.78 - Math.sin(n * 6 + phase * 0.8) * 10;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#171717';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Chart legend top-left
    ctx.fillStyle = '#707070';
    ctx.font = '500 11px ui-monospace, Menlo, monospace';
    ctx.fillText(
      activeView === 'moe'
        ? 'REALTIME TOK/S · POLYSTRATA + BASINKV'
        : activeView === 'net'
          ? 'VOLATILE RAM REDACTION LATENCY (0.4ms)'
          : 'LOCAL MEMORY WIKI GRAPH RECALL (95.0%)',
      12,
      20
    );

    if (!prefersReducedMotion) requestAnimationFrame(draw);
  };
  draw();
}

/* ==========================================================================
   3. POLYSTRATA + BASINKV INTERACTIVE CONSOLE
   ========================================================================== */
interface SbTier {
  id: string;
  tag: string;
  model: string;
  hardware: string;
  tps: number;
  dflashTps: number;
  ctx: string;
  vram: number;
  ram: number;
  nvme: number;
  desc: string;
}

const SB_TIERS: Record<string, SbTier> = {
  '8gb': {
    id: '8gb',
    tag: '8 GB · 128K BasinKV',
    model: 'Qwen4-35B-A3B',
    hardware: 'Consumer GPU 8 GB VRAM + 32 GB RAM',
    tps: 94.0,
    dflashTps: 142.0,
    ctx: '128K',
    vram: 64,
    ram: 28,
    nvme: 8,
    desc: 'Qwen4-35B-A3B 在消费级 8 GB 显存下结合 BasinKV 稀疏卸载飙至 82–94 tok/s @ 128K，零云端 API 费用。',
  },
  '12gb': {
    id: '12gb',
    tag: '125B Claude-Class',
    model: 'Qwen3.8-Flash-Next (125B)',
    hardware: 'RTX 3060 12 GB + 64 GB RAM',
    tps: 45.5,
    dflashTps: 74.2,
    ctx: '128K',
    vram: 78,
    ram: 18,
    nvme: 4,
    desc: 'Qwen3.8-Flash-Next 在 RTX 3060 12 GB + 64 GB RAM 协同下达 45.5 tok/s，热专家驻留显存，冷专家按需零阻塞调入。',
  },
  '24gb': {
    id: '24gb',
    tag: '4090 D · 399 tok/s Peak',
    model: 'Qwen4-35B-A3B / Qwen3.8-Flash-Next',
    hardware: 'RTX 4090 D 24 GB + 64 GB RAM',
    tps: 191.0,
    dflashTps: 399.0,
    ctx: '256K',
    vram: 92,
    ram: 7,
    nvme: 1,
    desc: 'RTX 4090 D 24 GB 原生输出 131–191 tok/s @ 256K，开启 DFlash2 投机解码峰值直冲 399 tok/s。',
  },
  m5: {
    id: 'm5',
    tag: 'M5 Ultra · 256K Unified',
    model: 'Qwen4-35B-A3B Unified',
    hardware: 'Apple M5 Ultra Unified Memory',
    tps: 105.0,
    dflashTps: 158.0,
    ctx: '256K',
    vram: 88,
    ram: 12,
    nvme: 0,
    desc: 'Apple M5 Ultra 高带宽统一内存免 PCIe 搬运，BasinKV 256K 上下文持续稳定 105 tok/s。',
  },
};

function initSbPoly() {
  const tpsEl = document.getElementById('sb-tps-val');
  const ctxEl = document.getElementById('sb-ctx-val');
  const vramTxt = document.getElementById('sb-vram-txt');
  const ramTxt = document.getElementById('sb-ram-txt');
  const nvmeTxt = document.getElementById('sb-nvme-txt');
  const vramBar = document.getElementById('sb-vram-bar');
  const ramBar = document.getElementById('sb-ram-bar');
  const nvmeBar = document.getElementById('sb-nvme-bar');
  const tagEl = document.getElementById('sb-tier-tag');
  const jsonEl = document.getElementById('sb-poly-json');
  const descEl = document.getElementById('sb-poly-desc');
  const dflashBtn = document.getElementById('sb-dflash-btn');
  const canvas = document.getElementById('sb-poly-canvas') as HTMLCanvasElement | null;

  let active = SB_TIERS['12gb'];
  let dflash = false;
  let anim = { v: active.tps };

  const updateTier = (key: string) => {
    active = SB_TIERS[key] || SB_TIERS['12gb'];
    const target = dflash ? active.dflashTps : active.tps;
    if (ctxEl) ctxEl.textContent = active.ctx;
    if (vramTxt) vramTxt.textContent = `${active.vram}%`;
    if (ramTxt) ramTxt.textContent = `${active.ram}%`;
    if (nvmeTxt) nvmeTxt.textContent = `${active.nvme}%`;
    if (vramBar) vramBar.style.width = `${active.vram}%`;
    if (ramBar) ramBar.style.width = `${active.ram}%`;
    if (nvmeBar) nvmeBar.style.width = `${active.nvme}%`;
    if (tagEl) tagEl.textContent = active.tag;
    if (descEl) descEl.textContent = active.desc;

    if (jsonEl) {
      jsonEl.textContent = JSON.stringify(
        {
          engine: 'PolyStrata-MoE + BasinKV',
          hardware: active.hardware,
          model: active.model,
          context_window: active.ctx,
          dflash2_speculative: dflash,
          throughput_tok_s: target,
          tiers: {
            hot_vram_pct: active.vram,
            warm_ram_pct: active.ram,
            cold_nvme_pct: active.nvme,
          },
          cloud_token_cost_cny: 0.0,
        },
        null,
        2
      );
    }

    if (tpsEl) {
      gsap.to(anim, {
        v: target,
        duration: prefersReducedMotion ? 0 : 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          tpsEl.textContent = anim.v >= 100 ? anim.v.toFixed(0) : anim.v.toFixed(1);
        },
      });
    }
  };

  document.querySelectorAll<HTMLButtonElement>('#polystrata .sb-seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#polystrata .sb-seg-btn').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      updateTier(btn.dataset.tier || '12gb');
    });
  });

  dflashBtn?.addEventListener('click', () => {
    dflash = !dflash;
    dflashBtn.textContent = dflash ? 'DFlash2 投机解码：已开启' : 'DFlash2 投机解码：关闭';
    dflashBtn.classList.toggle('btn-green', dflash);
    dflashBtn.classList.toggle('btn-outline', !dflash);
    updateTier(active.id);
  });

  updateTier('12gb');

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 640;
  let h = 196;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(260, Math.floor(rect.width));
    h = 196;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let tick = 0;
  const drawPoly = () => {
    const speed = Math.max(0.6, Math.min(2.6, (dflash ? active.dflashTps : active.tps) / 85));
    tick += prefersReducedMotion ? 0 : 0.02 * speed;
    ctx.clearRect(0, 0, w, h);

    // Clean hairline grid
    ctx.strokeStyle = '#efefef';
    ctx.lineWidth = 1;
    for (let y = 36; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // 3 expert channel tracks + moving emerald packets
    const lanes = [
      { y: 46, pct: active.vram, color: '#3ecf8e', label: 'HOT VRAM' },
      { y: 102, pct: active.ram, color: '#171717', label: 'WARM RAM' },
      { y: 158, pct: active.nvme, color: '#9a9a9a', label: 'COLD NVMe' },
    ];
    const startX = 96;
    const span = Math.max(100, w - startX - 20);

    lanes.forEach((ln, idx) => {
      ctx.fillStyle = '#707070';
      ctx.font = '500 10.5px ui-monospace, Menlo, monospace';
      ctx.fillText(ln.label, 12, ln.y + 4);

      ctx.fillStyle = '#f5f5f5';
      ctx.fillRect(startX, ln.y - 10, span, 20);

      const n = Math.max(1, Math.round(ln.pct / 15));
      for (let i = 0; i < n; i++) {
        const p = (tick * (idx === 0 ? 1 : idx === 1 ? 0.65 : 0.35) + i / n) % 1;
        const px = startX + p * (span - 24);
        ctx.fillStyle = ln.color;
        ctx.fillRect(px, ln.y - 6, 20, 12);
      }
    });

    if (!prefersReducedMotion) requestAnimationFrame(drawPoly);
  };
  drawPoly();
}

/* ==========================================================================
   4. PRIVACY AIRLOCK + AIR-GAP 0 B SWITCH
   ========================================================================== */
const SB_SCENES: Record<
  string,
  { raw: string; masked: string; restored: string; map: Array<[string, string]>; note: string }
> = {
  apikey: {
    raw: '修复生产数据库迁移脚本：\nSUPABASE_KEY=<span class="sb-tok-sec">sbp_live_84c19f02a7</span>\nOPENAI_KEY=<span class="sb-tok-sec">sk-proj-99a0e41b2c</span>',
    masked:
      '修复生产数据库迁移脚本：\nSUPABASE_KEY=<span class="sb-tok-mask">{{AIRLOCK_KEY_01}}</span>\nOPENAI_KEY=<span class="sb-tok-mask">{{AIRLOCK_KEY_02}}</span>',
    restored:
      '迁移脚本已生成。请在本地使用 <span class="sb-tok-ok">sbp_live_84c19f02a7</span> 与 <span class="sb-tok-ok">sk-proj-99a0e41b2c</span> 执行 Dry-Run。',
    map: [
      ['sbp_live_84c1…', '{{AIRLOCK_KEY_01}}'],
      ['sk-proj-99a0…', '{{AIRLOCK_KEY_02}}'],
    ],
    note: '2 项 API 密钥在易失内存中脱敏，云端 0 字节明文可见。',
  },
  ip: {
    raw: '优化内网 PostgreSQL 连接池：\nPRIMARY=<span class="sb-tok-sec">10.24.8.19</span>:5432\nREPLICA=<span class="sb-tok-sec">10.24.8.25</span>:5432',
    masked:
      '优化内网 PostgreSQL 连接池：\nPRIMARY=<span class="sb-tok-mask">{{PRIVATE_IP_01}}</span>:5432\nREPLICA=<span class="sb-tok-mask">{{PRIVATE_IP_02}}</span>:5432',
    restored:
      '建议将主库 <span class="sb-tok-ok">10.24.8.19</span> PgBouncer 切为 transaction 模式，只读分流至 <span class="sb-tok-ok">10.24.8.25</span>。',
    map: [
      ['10.24.8.19', '{{PRIVATE_IP_01}}'],
      ['10.24.8.25', '{{PRIVATE_IP_02}}'],
    ],
    note: '私网拓扑仅驻留易失 RAM，永不写入磁盘日志。',
  },
  codename: {
    raw: '整理 <span class="sb-tok-sec">Project-Emerald-V3</span> 架构评审纪要，涉及未公开合作方 <span class="sb-tok-sec">VectorDB-Core</span>。',
    masked:
      '整理 <span class="sb-tok-mask">{{CODENAME_01}}</span> 架构评审纪要，涉及未公开合作方 <span class="sb-tok-mask">{{PARTNER_02}}</span>。',
    restored:
      '已完成 <span class="sb-tok-ok">Project-Emerald-V3</span> 评审纪要，标注了 <span class="sb-tok-ok">VectorDB-Core</span> 接口边界与时间表。',
    map: [
      ['Project-Emerald-V3', '{{CODENAME_01}}'],
      ['VectorDB-Core', '{{PARTNER_02}}'],
    ],
    note: '项目代号与敏感实体双向替换，SSE 流式返回毫秒级原位还原。',
  },
};

function initSbAirlock() {
  const card = document.getElementById('sb-airlock-card');
  const rawEl = document.getElementById('sb-raw-code');
  const maskedEl = document.getElementById('sb-masked-code');
  const restoredEl = document.getElementById('sb-restored-code');
  const mapEl = document.getElementById('sb-map-tags');
  const noteEl = document.getElementById('sb-egress-note');
  const egressTitle = document.getElementById('sb-egress-title');
  const egressPill = document.getElementById('sb-egress-pill');
  const ssePill = document.getElementById('sb-sse-pill');
  const auditText = document.getElementById('sb-audit-text');
  const airgapBtn = document.getElementById('sb-airgap-btn');
  const airgapTxt = document.getElementById('sb-airgap-txt');
  const replayBtn = document.getElementById('sb-replay-btn');

  let scene = 'apikey';
  let airgap = false;
  let timer: number | null = null;

  const render = (animate = false) => {
    const s = SB_SCENES[scene];
    if (!s || !rawEl || !maskedEl || !restoredEl || !mapEl || !noteEl) return;
    if (timer) window.clearTimeout(timer);

    rawEl.innerHTML = s.raw;
    mapEl.innerHTML = s.map.map(([k, v]) => `<span class="sb-map-tag">${k} ⇄ ${v}</span>`).join('');

    if (airgap) {
      maskedEl.textContent =
        '[AIR-GAP 0 B PURE LOCAL LOCK]\nAll 4 processes disconnected from public egress (0 B).\nInference routed locally via PolyStrata MoE.';
      noteEl.textContent = '四进程纯本地离线硬锁：公网出站硬阻断归零 0 B。';
      if (egressTitle) egressTitle.textContent = '02 · 公网通道已阻断';
      if (egressPill) {
        egressPill.textContent = 'BLOCKED · 0 B';
        egressPill.style.background = '#e2005a';
        egressPill.style.color = '#ffffff';
      }
      if (auditText) auditText.textContent = 'Air-Gap 0 B 已锁死 · 四进程纯本地运行中';
    } else {
      maskedEl.innerHTML = s.masked;
      noteEl.textContent = s.note;
      if (egressTitle) egressTitle.textContent = '02 · 云端出站载荷';
      if (egressPill) {
        egressPill.textContent = '已脱敏 · 0 B 原文';
        egressPill.style.background = '';
        egressPill.style.color = '';
      }
      if (auditText) auditText.textContent = 'Network Activity：明文出站 0 B · 易失内存映射生效';
    }

    if (animate && !prefersReducedMotion) {
      if (ssePill) ssePill.textContent = 'SSE 还原中…';
      restoredEl.innerHTML = '<span style="color:#707070">正在从易失内存字典原位回填 SSE 流…</span>';
      timer = window.setTimeout(() => {
        restoredEl.innerHTML = s.restored;
        if (ssePill) ssePill.textContent = airgap ? '本地直出' : '已还原';
      }, 320);
    } else {
      restoredEl.innerHTML = s.restored;
      if (ssePill) ssePill.textContent = airgap ? '本地直出' : '已还原';
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.sb-scene-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sb-scene-btn').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      scene = btn.dataset.scene || 'apikey';
      render(true);
    });
  });

  if (airgapBtn && airgapTxt && card) {
    airgapBtn.addEventListener('click', () => {
      airgap = !airgap;
      airgapBtn.classList.toggle('is-airgap', airgap);
      airgapBtn.setAttribute('aria-pressed', String(airgap));
      card.classList.toggle('is-airgap', airgap);
      airgapTxt.textContent = airgap ? 'Air-Gap 0 B 硬锁：已锁死' : 'Air-Gap 0 B 硬锁：关闭';
      render(true);
    });
  }

  replayBtn?.addEventListener('click', () => render(true));
  render(false);
}

/* ==========================================================================
   5. BENCHMARKS: 6 HARDWARE TIERS + LOCOMO 95.0% + LINGER BENCHMARK 55.6%
   ========================================================================== */
const SB_HW = [
  { hw: 'Mac 16 GB', v: 'mac', model: 'Spark-X2.6-4B Q4_K_M', tps: 41.0, score: 31.5, parity: '≈ Gemini 2.5 Pro' },
  { hw: 'Mac 24 GB', v: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: 53.4, parity: '≈ Claude Sonnet 4.6' },
  { hw: 'Mac 32 GB', v: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30.0, score: 54.2, parity: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 8 GB + 32 GB', v: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50.0, score: 53.9, parity: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 12 GB + 32 GB', v: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68.0, score: 53.9, parity: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 24 GB + 64 GB', v: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: 58.8, parity: '≈ Claude Opus 4.6' },
];

const SB_LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, win: true },
  { name: 'Zep', val: 94.7, win: false },
  { name: 'Mem0', val: 92.5, win: false },
  { name: 'Hindsight', val: 92.0, win: false },
  { name: 'GPT-4o-mini', val: 72.9, win: false },
  { name: 'OpenAI Memory', val: 52.9, win: false },
];

const SB_LINGER = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, lbl: '55.6% (20/36)', win: true },
  { name: 'GPT-5.6-Sol', val: 41.7, lbl: '41.7%', win: false },
  { name: 'GPT-5.6-Luna', val: 22.2, lbl: '22.2%', win: false },
];

function initSbBenchmarks() {
  const tbody = document.getElementById('sb-bench-body');
  const locomoEl = document.getElementById('sb-locomo-bars');
  const lingerEl = document.getElementById('sb-linger-bars');

  const drawTable = (filter: string) => {
    if (!tbody) return;
    tbody.innerHTML = SB_HW.filter((r) => filter === 'all' || r.v === filter)
      .map((r) => {
        const pct = Math.min(100, Math.round((r.tps / 135) * 100));
        return `
        <tr>
          <td class="sb-td-hw">${r.hw}</td>
          <td class="sb-td-model">${r.model}</td>
          <td>
            <div class="sb-td-bar">
              <span>${r.tps} tok/s</span>
              <div class="sb-td-track"><div class="sb-td-fill" style="width:${pct}%"></div></div>
            </div>
          </td>
          <td class="sb-td-hw">${r.score.toFixed(1)}</td>
          <td><span class="pill-tag-soft">${r.parity}</span></td>
        </tr>`;
      })
      .join('');
  };

  document.querySelectorAll<HTMLButtonElement>('.sb-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sb-filter-btn').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      drawTable(btn.dataset.filter || 'all');
    });
  });

  drawTable('all');

  if (locomoEl) {
    locomoEl.innerHTML = SB_LOCOMO.map(
      (d) => `
      <div class="sb-bar-item ${d.win ? 'is-win' : ''}">
        <div class="sb-bar-top"><span>${d.name}</span><span>${d.val.toFixed(1)}%</span></div>
        <div class="sb-bar-rail"><div class="sb-bar-val" style="width:${d.val}%"></div></div>
      </div>`
    ).join('');
  }

  if (lingerEl) {
    lingerEl.innerHTML = SB_LINGER.map(
      (d) => `
      <div class="sb-bar-item ${d.win ? 'is-win' : ''}">
        <div class="sb-bar-top"><span>${d.name}</span><span>${d.lbl}</span></div>
        <div class="sb-bar-rail"><div class="sb-bar-val" style="width:${Math.round((d.val / 65) * 100)}%"></div></div>
      </div>`
    ).join('');
  }
}

/* ==========================================================================
   6. CLI INSTALL + LINGERX_DRY_RUN=1 + SHA-256 PAYLOAD HASH LOCK APPROVAL
   ========================================================================== */
const SB_OS: Record<string, { cmd: string; meta: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'macOS Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    meta: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 内置 PowerShell & Git Bash，无需 WSL',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'Linux x64 (.tar.gz / Docker Compose) · 免 root · Ed25519 Fail-Closed 边缘验签',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/#mobile  # Android .apk & iOS TestFlight',
    meta: 'Android (.apk) + iOS TestFlight · 随时随地查看 Live Center 与审批 SHA-256 载荷锁',
  },
};

async function digestSha256(text: string): Promise<string> {
  if (window.crypto && window.crypto.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let x = 0x12345678 ^ text.length;
  let y = 0x9e3779b9 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    x = Math.imul(x ^ text.charCodeAt(i), 2654435761);
    y = Math.imul(y ^ text.charCodeAt(i), 1597334677);
  }
  return (((x >>> 0).toString(16).padStart(8, '0') + (y >>> 0).toString(16).padStart(8, '0')).repeat(4)).slice(0, 64);
}

function initSbInstall() {
  const cmdEl = document.getElementById('sb-cmd-code');
  const metaEl = document.getElementById('sb-os-meta');
  const copyBtn = document.getElementById('sb-copy-btn');
  const dryBtn = document.getElementById('sb-dry-btn');
  const dryTerm = document.getElementById('sb-dry-term');

  let os = 'macos';
  document.querySelectorAll<HTMLButtonElement>('.sb-os-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sb-os-btn').forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      os = btn.dataset.os || 'macos';
      const item = SB_OS[os] || SB_OS.macos;
      if (cmdEl) cmdEl.textContent = item.cmd;
      if (metaEl) metaEl.textContent = item.meta;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(SB_OS[os].cmd);
    } catch {
      // headless fallback
    }
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1500);
  });

  const dryLines = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[cf-edge] Fetching Ed25519 signature for LingerX v0.13.0...',
    '[pubkey]  a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
    '[verify]  Ed25519 signature VALID (Fail-Closed policy satisfied)',
    '[sha256]  Artifact digest verified · ~/.lingerx preserved · 0 disk mutations',
  ];

  let timers: number[] = [];
  const playDry = (instant = false) => {
    if (!dryTerm) return;
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    if (instant || prefersReducedMotion) {
      dryTerm.textContent = dryLines.join('\n');
      return;
    }
    dryTerm.textContent = dryLines[0];
    dryLines.slice(1).forEach((ln, idx) => {
      timers.push(
        window.setTimeout(() => {
          dryTerm.textContent += '\n' + ln;
        }, (idx + 1) * 240)
      );
    });
  };
  dryBtn?.addEventListener('click', () => playDry(false));
  playDry(true);

  // SHA-256 Approval Card
  const badge = document.getElementById('sb-sha-badge');
  const payloadEl = document.getElementById('sb-sha-payload');
  const expEl = document.getElementById('sb-hash-exp');
  const curEl = document.getElementById('sb-hash-cur');
  const msgEl = document.getElementById('sb-sha-msg');
  const approveBtn = document.getElementById('sb-approve-btn');
  const tamperBtn = document.getElementById('sb-tamper-btn');
  const resetBtn = document.getElementById('sb-reset-btn');

  const clean = JSON.stringify(
    {
      rpc: 'github.merge_pull_request',
      repo: 'oldwinter/linger',
      pr_number: 130,
      force_push: false,
      airlock_clean: true,
    },
    null,
    2
  );
  const tampered = clean.replace('"force_push": false', '"force_push": true ');

  let expected = '';
  let active = clean;

  const sync = async (mode: 'pending' | 'ok' | 'bad') => {
    if (!expected) expected = await digestSha256(clean);
    const cur = await digestSha256(active);
    const matched = cur === expected;

    if (payloadEl) payloadEl.textContent = active;
    if (expEl) expEl.textContent = expected;
    if (curEl) {
      curEl.textContent = cur;
      curEl.classList.toggle('is-mismatch', !matched);
    }

    if (badge && msgEl) {
      badge.classList.remove('is-pending', 'is-ok', 'is-bad');
      if (!matched || mode === 'bad') {
        badge.classList.add('is-bad');
        badge.textContent = '1-BYTE 篡改 · 已熔断';
        msgEl.textContent =
          'FAIL-CLOSED 阻断：检测到载荷字段 force_push 被篡改，SHA-256 校验失配，已拒绝本次外发执行。';
      } else if (mode === 'ok') {
        badge.classList.add('is-ok');
        badge.textContent = 'SHA-256 一致 · 已放行';
        msgEl.textContent = '载荷哈希核验完全一致，外发指令已放行并记录只读审计日志。';
      } else {
        badge.classList.add('is-pending');
        badge.textContent = '待审批';
        msgEl.textContent =
          '载荷摘要一致，点击“批准放行”授权执行，或点击“模拟 1 字节篡改”触发 Fail-Closed 熔断。';
      }
    }
  };

  approveBtn?.addEventListener('click', () => void sync(active === clean ? 'ok' : 'bad'));
  tamperBtn?.addEventListener('click', () => {
    active = tampered;
    void sync('bad');
  });
  resetBtn?.addEventListener('click', () => {
    active = clean;
    void sync('pending');
  });
  void sync('pending');
}

/* ==========================================================================
   7. GSAP SCROLL CHOREOGRAPHY (Hero visible at 0ms!)
   ========================================================================== */
function initMotion() {
  if (prefersReducedMotion) return;
  gsap.from('.card-feature-light, .card-feature-dark, .card-pricing, .card-pricing-featured', {
    y: 18,
    duration: 0.55,
    stagger: 0.06,
    ease: 'power2.out',
    clearProps: 'transform',
    scrollTrigger: {
      trigger: '#architecture',
      start: 'top 86%',
      once: true,
    },
  });
}

initHeroStudio();
initSbPoly();
initSbAirlock();
initSbBenchmarks();
initSbInstall();
initMotion();

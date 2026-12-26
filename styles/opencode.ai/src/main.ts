import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. Mobile Navigation Drawer                                                */
/* -------------------------------------------------------------------------- */
const menuBtn = document.getElementById('mobile-menu-toggle');
const mobileDrawer = document.getElementById('mobile-drawer');
if (menuBtn && mobileDrawer) {
  menuBtn.addEventListener('click', () => {
    const isOpen = !mobileDrawer.hidden;
    mobileDrawer.hidden = isOpen;
    menuBtn.setAttribute('aria-expanded', String(!isOpen));
    menuBtn.textContent = isOpen ? '[=]' : '[x]';
  });
  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.hidden = true;
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.textContent = '[=]';
    });
  });
}

/* -------------------------------------------------------------------------- */
/* 2. Hero Live TUI Canvas (60fps ASCII Telemetry + Interactive Modes)        */
/* -------------------------------------------------------------------------- */
type TuiModeKey = 'polystrata' | 'airlock' | 'wiki' | 'herdr';

interface TuiModeConfig {
  badge: string;
  prompt: string;
  readout: string;
  accent: string;
  lines: string[];
}

const TUI_MODES: Record<TuiModeKey, TuiModeConfig> = {
  polystrata: {
    badge: 'PolyStrata',
    prompt: 'Qwen3.8-Flash-Next (125B) · RTX 3060 12GB + 64GB RAM → 45.5 tok/s · ¥0.00',
    readout: 'VRAM 9.8/12GB · 45.5 tok/s · BASINKV 128K',
    accent: '#30d158',
    lines: [
      '[SYS] PolyStrata MoE router online :: 125B active (Hot VRAM 28% | Warm RAM 54% | Cold NVMe 18%)',
      '[KV ] BasinKV sparse offload engaged :: 128K context compressed -72% VRAM footprint',
      '[TOK] stream_out :: 45.5 tok/s (RTX 3060 12GB) | 399 tok/s peak (4090 D + DFlash2)',
      '[FEE] cloud_api_cost = ¥0.00 :: 100% local inference verified',
    ],
  },
  airlock: {
    badge: 'Airlock',
    prompt: 'Privacy Airlock :: Volatile RAM scrub active :: Air-Gap 0 B ready',
    readout: 'AIR-GAP 0 B · 0 SECRETS LEAKED · RAM-ONLY',
    accent: '#007aff',
    lines: [
      '[RAM] Scrubbing sk-live-9f81... → [REDACTED_API_KEY_01] (volatile RAM, 0 disk writes)',
      '[RAM] Scrubbing 10.24.8.19     → [REDACTED_INTRANET_IP_02]',
      '[SSE] Stream rehydrate < 1.1ms :: original tokens restored strictly in local memory',
      '[NET] Air-Gap 4-process hard lock available :: egress=0 B enforced',
    ],
  },
  wiki: {
    badge: 'AnotherMe',
    prompt: 'Memory Wiki (LoCoMo 95.0%) :: synced across Claude Code / Codex / Pi / Antigravity',
    readout: 'LOCOMO 95.0% · MARKDOWN GRAPH · 0 TOK IDLE',
    accent: '#ff9f0a',
    lines: [
      '[WKI] ~/.lingerx/wiki/2026-12-26.md indexed :: plain-text, grep-able, git-versioned',
      '[MEM] Shared context broadcast → Claude Code, Codex, Pi, Antigravity (4/4 synced)',
      '[DRM] Nightly Dreaming ruleset refined :: Quiet Automation Contract = 0 Token on no-op',
      '[BCH] LoCoMo #1: LingerX 95.0% > Zep 94.7% > Mem0 92.5% > OpenAI Memory 52.9%',
    ],
  },
  herdr: {
    badge: 'HerdrCore',
    prompt: 'L1 Hot-Upgrade Keepalive + L2 Crash Resume :: 24 GB 4-tier RAM attribution',
    readout: 'L1/L2 ALIVE · 4 AGENTS · OOM-GUARD ON',
    accent: '#30d158',
    lines: [
      '[L1 ] Desktop shell upgraded v0.12.9 → v0.13.0 :: 0 running agents terminated',
      '[L2 ] Checkpoint journal healthy :: zero-loss resume armed for unexpected reboot',
      '[UI ] Herdr-Core WebGL split terminal + structured diff chat active (60fps)',
      '[MEM] 24 GB 4-tier profiler: Active Agents locked protected · safe reclaim 7.5 GB ready',
    ],
  },
};

let currentTuiMode: TuiModeKey = 'polystrata';
const heroCanvas = document.getElementById('hero-tui-canvas') as HTMLCanvasElement | null;
const tuiBadgeEl = document.getElementById('tui-mode-badge');
const tuiPromptEl = document.getElementById('tui-prompt-text');
const tuiReadoutEl = document.getElementById('tui-clock-readout');

document.querySelectorAll<HTMLButtonElement>('[data-tui-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.tuiMode as TuiModeKey;
    if (!TUI_MODES[mode]) return;
    currentTuiMode = mode;
    document.querySelectorAll<HTMLButtonElement>('[data-tui-mode]').forEach((b) => {
      const active = b.dataset.tuiMode === mode;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    const cfg = TUI_MODES[mode];
    if (tuiBadgeEl) tuiBadgeEl.textContent = cfg.badge;
    if (tuiPromptEl) tuiPromptEl.textContent = cfg.prompt;
    if (tuiReadoutEl) tuiReadoutEl.textContent = cfg.readout;
  });
});

function initHeroTuiCanvas() {
  if (!heroCanvas) return;
  const ctx = heroCanvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = heroCanvas.getBoundingClientRect();
    width = Math.max(300, Math.floor(rect.width));
    height = Math.max(160, Math.floor(rect.height));
    heroCanvas.width = Math.floor(width * dpr);
    heroCanvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const experts = Array.from({ length: 32 }, (_, idx) => ({
    id: idx,
    heat: (idx * 37) % 100,
    tier: idx < 10 ? 0 : idx < 24 ? 1 : 2,
  }));

  let frame = 0;
  const draw = () => {
    frame += 1;
    const cfg = TUI_MODES[currentTuiMode];
    ctx.fillStyle = '#181616';
    ctx.fillRect(0, 0, width, height);

    // Subtle terminal grid hairlines
    ctx.strokeStyle = 'rgba(253, 252, 252, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 24; x < width; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Left panel: live monospaced TUI log lines
    const isNarrow = width < 640;
    const logMaxW = isNarrow ? width - 24 : Math.floor(width * 0.62);
    ctx.font = '12px "JetBrains Mono", "IBM Plex Mono", monospace';
    ctx.textBaseline = 'top';

    ctx.fillStyle = '#9a9898';
    ctx.fillText(`// SESSION :: ${cfg.badge.toUpperCase()} [PID 4820 · LOCAL]`, 14, 12);

    cfg.lines.forEach((line, i) => {
      const y = 36 + i * 24;
      const prefix = line.slice(0, 5);
      const rest = line.slice(5);
      ctx.fillStyle = i === 0 ? cfg.accent : i === 2 ? '#007aff' : '#ff9f0a';
      ctx.fillText(prefix, 14, y);
      ctx.fillStyle = '#fdfcfc';
      const maxChars = Math.max(24, Math.floor((logMaxW - 56) / 7.3));
      const trimmed = rest.length > maxChars ? rest.slice(0, maxChars - 1) + '…' : rest;
      ctx.fillText(trimmed, 56, y);
    });

    // Bottom live ASCII wave stream
    const waveY = height - 42;
    ctx.fillStyle = '#646262';
    ctx.fillText('BUS:', 14, waveY);
    const bars = Math.min(44, Math.floor((logMaxW - 60) / 10));
    const glyphs = ['▁', '▂', '▃', '▄', '▅', '▆', '▇', '█'];
    for (let i = 0; i < bars; i++) {
      const phase = prefersReducedMotion ? i * 0.4 : frame * 0.07 + i * 0.38;
      const val = Math.floor(((Math.sin(phase) + Math.cos(phase * 0.55) + 2) / 4) * (glyphs.length - 1));
      ctx.fillStyle = val >= 5 ? cfg.accent : '#9a9898';
      ctx.fillText(glyphs[val], 56 + i * 10, waveY);
    }

    // Right panel (desktop): 8x4 MoE Expert Matrix in ASCII block cells
    if (!isNarrow) {
      const matrixX = Math.floor(width * 0.65);
      ctx.strokeStyle = '#302c2c';
      ctx.beginPath();
      ctx.moveTo(matrixX - 16, 12);
      ctx.lineTo(matrixX - 16, height - 12);
      ctx.stroke();

      ctx.fillStyle = '#9a9898';
      ctx.fillText('EXPERT_ROUTING_MATRIX [32x]', matrixX, 12);

      const cols = 8;
      const cellW = Math.min(34, Math.floor((width - matrixX - 24) / cols));
      const cellH = 26;
      experts.forEach((ex, idx) => {
        const c = idx % cols;
        const r = Math.floor(idx / cols);
        const cx = matrixX + c * cellW;
        const cy = 36 + r * (cellH + 6);
        const pulse = prefersReducedMotion
          ? (ex.heat % 100) / 100
          : (Math.sin(frame * 0.05 + idx * 0.65) + 1) / 2;

        const isHot = pulse > 0.72;
        const isWarm = pulse > 0.38 && !isHot;
        ctx.fillStyle = isHot ? cfg.accent : isWarm ? '#302c2c' : '#201d1d';
        ctx.fillRect(cx, cy, cellW - 4, cellH);
        ctx.strokeStyle = isHot ? cfg.accent : '#424245';
        ctx.strokeRect(cx + 0.5, cy + 0.5, cellW - 5, cellH - 1);

        ctx.fillStyle = isHot ? '#0f0000' : '#9a9898';
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText(`E${String(idx).padStart(2, '0')}`, cx + 4, cy + 7);
      });

      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#9a9898';
      ctx.fillText('■ HOT(VRAM)  □ WARM(RAM)  · COLD(NVMe)', matrixX, height - 24);
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(draw);
    }
  };

  draw();
}

initHeroTuiCanvas();

/* -------------------------------------------------------------------------- */
/* 3. Interactive Module 1: PolyStrata MoE + BasinKV Canvas                   */
/* -------------------------------------------------------------------------- */
type PolyTierKey = 'tier-8g' | 'tier-12g' | 'tier-24g' | 'tier-m5';

interface PolyTier {
  hw: string;
  model: string;
  speedBase: number;
  speedRange: string;
  ctx: string;
  vramPct: number;
  ramPct: number;
  nvmePct: number;
  kvSave: number;
  note: string;
  supportsDflash: boolean;
}

const POLY_TIERS: Record<PolyTierKey, PolyTier> = {
  'tier-8g': {
    hw: '消费级 8 GB VRAM GPU',
    model: 'Qwen4-35B-A3B',
    speedBase: 88,
    speedRange: '82–94 tok/s',
    ctx: '128K · ¥0.00/tok',
    vramPct: 36,
    ramPct: 48,
    nvmePct: 16,
    kvSave: 68,
    note: '[+] BasinKV 稀疏长上下文卸载让 8 GB 消费级显卡也能在 128K 上下文中飙至 82–94 tok/s，全程 ¥0.00 云端费。',
    supportsDflash: false,
  },
  'tier-12g': {
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    speedBase: 45.5,
    speedRange: '45.5 tok/s',
    ctx: '128K · ¥0.00/tok',
    vramPct: 28,
    ramPct: 54,
    nvmePct: 18,
    kvSave: 72,
    note: '[+] 12 GB 消费级显存 + 64 GB 系统内存协同运行 125B Claude 级模型，热/温/冷三级专家零阻塞预取。',
    supportsDflash: false,
  },
  'tier-24g': {
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    model: 'Qwen4-35B-A3B / Qwen3.8-Flash-Next',
    speedBase: 191,
    speedRange: '131–191 tok/s',
    ctx: '256K · ¥0.00/tok',
    vramPct: 62,
    ramPct: 30,
    nvmePct: 8,
    kvSave: 79,
    note: '[+] RTX 4090 D 24 GB 在 256K 超长上下文跑出 131–191 tok/s；开启 DFlash2 投机解码峰值直冲 399 tok/s。',
    supportsDflash: true,
  },
  'tier-m5': {
    hw: 'Apple M5 Ultra Unified Memory',
    model: 'Qwen4-35B-A3B / 125B Unified',
    speedBase: 105,
    speedRange: '105 tok/s',
    ctx: '256K · ¥0.00/tok',
    vramPct: 78,
    ramPct: 18,
    nvmePct: 4,
    kvSave: 75,
    note: '[+] Apple M5 Ultra 统一内存架构配合 BasinKV 在 256K 上下文保持 105 tok/s 稳定输出，静音低功耗。',
    supportsDflash: false,
  },
};

let activePolyTier: PolyTierKey = 'tier-12g';
let dflashEnabled = false;

const polyHwEl = document.getElementById('poly-hw-name');
const polyModelEl = document.getElementById('poly-model-name');
const polySpeedEl = document.getElementById('poly-speed-val');
const polyCtxEl = document.getElementById('poly-ctx-val');
const polyVramEl = document.getElementById('poly-vram-pct');
const polyRamEl = document.getElementById('poly-ram-pct');
const polyNvmeEl = document.getElementById('poly-nvme-pct');
const polyKvEl = document.getElementById('poly-kv-save');
const polyNoteEl = document.getElementById('poly-note');
const dflashBtn = document.getElementById('dflash-toggle');

function updatePolyUI() {
  const tier = POLY_TIERS[activePolyTier];
  const isDflashActive = dflashEnabled && tier.supportsDflash;
  if (polyHwEl) polyHwEl.textContent = tier.hw;
  if (polyModelEl) polyModelEl.textContent = tier.model;
  if (polySpeedEl) {
    polySpeedEl.textContent = isDflashActive ? '399 tok/s (DFlash2)' : tier.speedRange;
  }
  if (polyCtxEl) polyCtxEl.textContent = tier.ctx;
  if (polyVramEl) polyVramEl.textContent = `${tier.vramPct}%`;
  if (polyRamEl) polyRamEl.textContent = `${tier.ramPct}%`;
  if (polyNvmeEl) polyNvmeEl.textContent = `${tier.nvmePct}%`;
  if (polyKvEl) polyKvEl.textContent = `-${tier.kvSave}%`;
  if (polyNoteEl) {
    polyNoteEl.textContent = isDflashActive
      ? '[+] DFlash2 投机解码已开启！RTX 4090 D 24 GB @ 256K 峰值飙至 399 tok/s，本地零云端成本。'
      : tier.note;
  }
  if (dflashBtn) {
    dflashBtn.setAttribute('aria-pressed', String(dflashEnabled));
    dflashBtn.textContent = dflashEnabled
      ? '[x] DFlash2 投机解码已激活 (4090 D 399 tok/s)'
      : '[ ] 切换 DFlash2 投机解码 (4090 D 399 tok/s)';
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.polyTier as PolyTierKey;
    if (!POLY_TIERS[key]) return;
    activePolyTier = key;
    document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]').forEach((b) => {
      const active = b.dataset.polyTier === key;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    updatePolyUI();
  });
});

if (dflashBtn) {
  dflashBtn.addEventListener('click', () => {
    dflashEnabled = !dflashEnabled;
    if (dflashEnabled && activePolyTier !== 'tier-24g') {
      activePolyTier = 'tier-24g';
      document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]').forEach((b) => {
        const active = b.dataset.polyTier === 'tier-24g';
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
    }
    updatePolyUI();
  });
}

updatePolyUI();

const polyCanvas = document.getElementById('polystrata-canvas') as HTMLCanvasElement | null;
function initPolyCanvas() {
  if (!polyCanvas) return;
  const ctx = polyCanvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = polyCanvas.getBoundingClientRect();
    w = Math.max(300, Math.floor(rect.width));
    h = Math.max(220, Math.floor(rect.height));
    polyCanvas.width = Math.floor(w * dpr);
    polyCanvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let tick = 0;
  const render = () => {
    tick += 1;
    const tier = POLY_TIERS[activePolyTier];
    const boost = dflashEnabled && tier.supportsDflash ? 2.1 : 1;

    ctx.fillStyle = '#f8f7f7';
    ctx.fillRect(0, 0, w, h);

    // Draw 1px editorial grid
    ctx.strokeStyle = 'rgba(15, 0, 0, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 48) {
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

    const isMobile = w < 580;
    const leftW = isMobile ? w - 32 : Math.floor(w * 0.52);

    // Left: 3-tier PolyStrata Memory Lanes (VRAM / RAM / NVMe)
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillStyle = '#201d1d';
    ctx.textBaseline = 'top';
    ctx.fillText('POLYSTRATA_3-TIER_ROUTING', 16, 14);

    const lanes = [
      { label: 'HOT  GPU VRAM', pct: tier.vramPct, fill: '#201d1d', speed: 2.2 * boost },
      { label: 'WARM SYS RAM ', pct: tier.ramPct, fill: '#646262', speed: 1.3 * boost },
      { label: 'COLD NVMe SSD', pct: tier.nvmePct, fill: '#9a9898', speed: 0.7 * boost },
    ];

    lanes.forEach((lane, idx) => {
      const y = 44 + idx * 68;
      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.fillStyle = '#424245';
      ctx.fillText(`${lane.label}  [${lane.pct}%]`, 16, y);

      const barX = 16;
      const barY = y + 20;
      const barW = leftW - 24;
      const barH = 26;

      ctx.strokeStyle = '#646262';
      ctx.strokeRect(barX + 0.5, barY + 0.5, barW, barH);

      const activeW = Math.floor((barW * lane.pct) / 100);
      ctx.fillStyle = lane.fill;
      ctx.fillRect(barX + 1, barY + 1, activeW, barH - 1);

      // Moving ASCII token packets along the lane
      for (let p = 0; p < 5; p++) {
        const offset = prefersReducedMotion
          ? ((p * 0.21) % 1) * (barW - 16)
          : ((tick * 0.008 * lane.speed + p * 0.21) % 1) * (barW - 16);
        const px = barX + 6 + offset;
        ctx.fillStyle = px < barX + activeW ? '#fdfcfc' : '#201d1d';
        ctx.fillRect(px, barY + 8, 8, 10);
      }
    });

    // Right: BasinKV Sparse Context Curve vs Dense KV
    if (!isMobile) {
      const gx = leftW + 20;
      const gw = w - gx - 20;
      const gy = 44;
      const gh = h - 76;

      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillStyle = '#201d1d';
      ctx.fillText(`BASINKV_SPARSE_CURVE (${tier.ctx.split(' ')[0]})`, gx, 14);

      ctx.strokeStyle = '#646262';
      ctx.strokeRect(gx + 0.5, gy + 0.5, gw, gh);

      // Dense KV baseline (dashed high growth)
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#9a9898';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(gx + 8, gy + gh - 12);
      ctx.lineTo(gx + gw - 10, gy + 14);
      ctx.stroke();

      // BasinKV sparse flat plateau curve
      ctx.setLineDash([]);
      ctx.strokeStyle = '#201d1d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const steps = 28;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = gx + 8 + t * (gw - 18);
        const ripple = prefersReducedMotion ? 0 : Math.sin(tick * 0.08 + i * 0.5) * 2;
        const plateau = Math.pow(t, 0.42) * (1 - tier.kvSave / 100) * (gh - 28);
        const py = gy + gh - 12 - plateau + ripple;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.font = '400 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#6e6e73';
      ctx.fillText('--- Dense KV (OOM risk)', gx + 10, gy + 12);
      ctx.fillStyle = '#201d1d';
      ctx.fillText(`─── BasinKV (-${tier.kvSave}% VRAM)`, gx + 10, gy + 30);
    }

    if (!prefersReducedMotion) {
      requestAnimationFrame(render);
    }
  };

  render();
}
initPolyCanvas();

/* -------------------------------------------------------------------------- */
/* 4. 24 GB 4-Tier RAM Attribution Safe Trim                                  */
/* -------------------------------------------------------------------------- */
const ramTrimBtn = document.getElementById('ram-trim-btn');
const ramL2 = document.getElementById('ram-l2');
const ramL3 = document.getElementById('ram-l3');
const ramFoot = document.getElementById('ram-audit-foot');
let ramTrimmed = false;

if (ramTrimBtn && ramL2 && ramL3 && ramFoot) {
  ramTrimBtn.addEventListener('click', () => {
    ramTrimmed = !ramTrimmed;
    if (ramTrimmed) {
      ramL2.textContent = '█░░░░░░░░░░░░░░░ 0.8 GB (TRIMMED)';
      ramL3.textContent = '░░░░░░░░░░░░░░░░ 0.2 GB (RECLAIMED)';
      ramFoot.textContent = 'STATUS: TOTAL 15.6 / 24.0 GB · 已安全释放 6.5 GB · 0 活跃 Agent 被中断';
      ramTrimBtn.textContent = '[↻] 还原负载演练状态';
    } else {
      ramL2.textContent = '█████░░░░░░░░░░░ 4.6 GB';
      ramL3.textContent = '███░░░░░░░░░░░░░ 2.9 GB';
      ramFoot.textContent = 'STATUS: TOTAL 22.1 / 24.0 GB · 活跃 Agent 锁定保护中';
      ramTrimBtn.textContent = '[x] 一键安全减压 (保护活跃 Agent)';
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 5. Interactive Module 2: Privacy Airlock + Air-Gap 0 B                     */
/* -------------------------------------------------------------------------- */
type AirlockSceneKey = 'apikey' | 'intranet' | 'codename';

interface AirlockScene {
  localHtml: string;
  cloudHtml: string;
  restoredHtml: string;
  bytes: string;
}

const AIRLOCK_SCENES: Record<AirlockSceneKey, AirlockScene> = {
  apikey: {
    localHtml:
      'curl -H "Authorization: Bearer <span class="tok-secret">sk-live-lx94a8f0c2e71b3d</span>" \\\n  https://api.stripe.com/v1/charges\n# 请帮我排查 401 鉴权失败原因并生成重试逻辑',
    cloudHtml:
      'curl -H "Authorization: Bearer <span class="tok-mask">[REDACTED_KEY_01]</span>" \\\n  https://api.stripe.com/v1/charges\n# 请帮我排查 401 鉴权失败原因并生成重试逻辑',
    restoredHtml:
      'SSE_REHYDRATE[1.1ms] → 建议使用幂等键并将 Bearer <span class="tok-secret">sk-live-lx94a8f0c2e71b3d</span> 注入 Fill-Not-Reveal 金库引用，不在日志中打印明文。',
    bytes: '412 B (0 SECRETS)',
  },
  intranet: {
    localHtml:
      'ssh ops@<span class="tok-secret">10.24.8.19</span> -p 2202 "tail -n 80 /var/log/pg-wal.log"\n# 对比主库 <span class="tok-secret">10.24.8.19</span> 与备库延迟并写出巡检脚本',
    cloudHtml:
      'ssh ops@<span class="tok-mask">[REDACTED_IP_01]</span> -p 2202 "tail -n 80 /var/log/pg-wal.log"\n# 对比主库 <span class="tok-mask">[REDACTED_IP_01]</span> 与备库延迟并写出巡检脚本',
    restoredHtml:
      'SSE_REHYDRATE[0.9ms] → 已生成只读巡检命令：pg_stat_replication 目标锁定本机还原地址 <span class="tok-secret">10.24.8.19</span>，云端全程零拓扑感知。',
    bytes: '386 B (0 SECRETS)',
  },
  codename: {
    localHtml:
      '总结 <span class="tok-secret">Project-Helios-Q4</span> 并购尽调纪要，关联合同号 <span class="tok-secret">NDA-2026-8841</span>\n# 提炼 3 条核心风险并同步到 Memory Wiki',
    cloudHtml:
      '总结 <span class="tok-mask">[REDACTED_PROJ_01]</span> 并购尽调纪要，关联合同号 <span class="tok-mask">[REDACTED_DOC_02]</span>\n# 提炼 3 条核心风险并同步到 Memory Wiki',
    restoredHtml:
      'SSE_REHYDRATE[1.0ms] → <span class="tok-secret">Project-Helios-Q4</span> (<span class="tok-secret">NDA-2026-8841</span>) 三项尽调风险已写入 ~/.lingerx/wiki/helios.md，原词零出境。',
    bytes: '448 B (0 SECRETS)',
  },
};

let activeAirlockScene: AirlockSceneKey = 'apikey';
let airGapLocked = false;

const airlockLocalEl = document.getElementById('airlock-local');
const airlockCloudEl = document.getElementById('airlock-cloud');
const airlockRestoredEl = document.getElementById('airlock-restored');
const airlockStageEl = document.getElementById('airlock-stage');
const airlockPipeLabel = document.getElementById('airlock-pipe-label');
const airlockBytesEl = document.getElementById('airlock-bytes');
const airlockCloudHead = document.getElementById('airlock-cloud-head');
const airlockCloudFoot = document.getElementById('airlock-cloud-foot');
const airgapToggleBtn = document.getElementById('airgap-toggle');

function renderAirlock() {
  const scene = AIRLOCK_SCENES[activeAirlockScene];
  if (airlockLocalEl) airlockLocalEl.innerHTML = scene.localHtml;

  if (airGapLocked) {
    airlockStageEl?.classList.add('airlock-stage-locked');
    if (airlockPipeLabel) airlockPipeLabel.textContent = '---[X]--- HARD-LOCKED (4 PROCESSES LOCAL)';
    if (airlockBytesEl) airlockBytesEl.textContent = 'EGRESS: 0 B · AIR-GAPPED';
    if (airlockCloudHead) airlockCloudHead.textContent = '02. CLOUD PAYLOAD (SEVERED · 0 B EGRESS)';
    if (airlockCloudEl) {
      airlockCloudEl.innerHTML =
        '<span class="tok-blocked">[AIR-GAP ENGAGED :: 0 BYTES SENT]</span>\n所有公网套接字已由 LingerX 四进程内核硬阻断。\n当前请求已自动路由至本机 PolyStrata 125B / Inkling 2 Mini 引擎完成推理。';
    }
    if (airlockCloudFoot) airlockCloudFoot.textContent = '物理级纯本地模式 · 0 B 公网出站流量';
    if (airlockRestoredEl) {
      airlockRestoredEl.innerHTML =
        '[LOCAL_POLYSTRATA_REPLY] → 本机推理完成（0 B 外发）。结果直接写入 ~/.lingerx/wiki/，无需云端往返。';
    }
  } else {
    airlockStageEl?.classList.remove('airlock-stage-locked');
    if (airlockPipeLabel) airlockPipeLabel.textContent = 'RAM SCRUBBING ──▶ TLS OUTBOUND';
    if (airlockBytesEl) airlockBytesEl.textContent = `EGRESS: ${scene.bytes}`;
    if (airlockCloudHead) airlockCloudHead.textContent = '02. CLOUD PAYLOAD (REDACTED PLACEHOLDERS)';
    if (airlockCloudEl) airlockCloudEl.innerHTML = scene.cloudHtml;
    if (airlockCloudFoot) airlockCloudFoot.textContent = '云端仅见不可逆临时占位符 · 零明文泄露';
    if (airlockRestoredEl) airlockRestoredEl.innerHTML = scene.restoredHtml;
  }

  document.querySelectorAll<HTMLElement>('.audit-metric').forEach((el) => {
    const val = airGapLocked ? el.dataset.airgap : el.dataset.normal;
    if (val) el.textContent = val;
    el.classList.toggle('is-blocked', airGapLocked && (val?.includes('BLOCKED') || val?.includes('OFFLINE') || false));
  });

  if (airgapToggleBtn) {
    airgapToggleBtn.setAttribute('aria-pressed', String(airGapLocked));
    airgapToggleBtn.textContent = airGapLocked
      ? '[x] Air-Gap 0 B 已锁定 (点击切回易失脱敏)'
      : '[ ] 开启 Air-Gap 0 B 纯本地硬锁';
  }
}

document.querySelectorAll<HTMLButtonElement>('[data-airlock-scene]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const scene = btn.dataset.airlockScene as AirlockSceneKey;
    if (!AIRLOCK_SCENES[scene]) return;
    activeAirlockScene = scene;
    document.querySelectorAll<HTMLButtonElement>('[data-airlock-scene]').forEach((b) => {
      const active = b.dataset.airlockScene === scene;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    renderAirlock();
  });
});

if (airgapToggleBtn) {
  airgapToggleBtn.addEventListener('click', () => {
    airGapLocked = !airGapLocked;
    renderAirlock();
  });
}

renderAirlock();

/* -------------------------------------------------------------------------- */
/* 6. Interactive Module 3: 6-Tier Hardware Benchmarks                        */
/* -------------------------------------------------------------------------- */
interface BenchRow {
  platform: 'mac' | 'nvidia';
  hw: string;
  model: string;
  speed: number;
  speedText: string;
  score: string;
  tier: string;
}

const BENCH_DATA: BenchRow[] = [
  { platform: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, speedText: '41 tok/s', score: '31.5', tier: '≈ Gemini 2.5 Pro' },
  { platform: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, speedText: '29.9 tok/s', score: '53.4', tier: '≈ Claude Sonnet 4.6' },
  { platform: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, speedText: '30 tok/s', score: '54.2', tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, speedText: '50 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, speedText: '68 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, speedText: '128.5 tok/s', score: '58.8', tier: '≈ Claude Opus 4.6' },
];

const benchTbody = document.getElementById('bench-tbody');

function renderBenchTable(filter: 'all' | 'mac' | 'nvidia') {
  if (!benchTbody) return;
  const rows = filter === 'all' ? BENCH_DATA : BENCH_DATA.filter((r) => r.platform === filter);
  benchTbody.innerHTML = rows
    .map((r) => {
      const blocks = Math.max(2, Math.round((r.speed / 128.5) * 10));
      const asciiBar = '█'.repeat(blocks) + '░'.repeat(10 - blocks);
      return `<tr>
        <td><strong>${r.hw}</strong></td>
        <td><code>${r.model}</code></td>
        <td class="speed-cell">${r.speedText}<span class="ascii-bar-inline" aria-hidden="true">${asciiBar}</span></td>
        <td><strong>${r.score}</strong></td>
        <td>${r.tier}</td>
      </tr>`;
    })
    .join('');
}

document.querySelectorAll<HTMLButtonElement>('[data-bench-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.benchFilter as 'all' | 'mac' | 'nvidia';
    document.querySelectorAll<HTMLButtonElement>('[data-bench-filter]').forEach((b) => {
      const active = b.dataset.benchFilter === f;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    renderBenchTable(f);
  });
});

renderBenchTable('all');

/* -------------------------------------------------------------------------- */
/* 7. Interactive Module 4: Install + Ed25519 Dry-Run + SHA-256 Approval      */
/* -------------------------------------------------------------------------- */
type PlatformKey = 'macos' | 'windows' | 'linux' | 'mobile';

const PLATFORM_INSTALLS: Record<PlatformKey, { cmd: string; note: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '[+] 原生包：macOS Apple Silicon (.dmg) · 免 sudo · 支持 LINGERX_DRY_RUN=1 · 升级保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '[+] 原生包：Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash · 无需 WSL · 免 UAC',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '[+] 原生包：Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 + Ed25519 边缘验签',
  },
  mobile: {
    cmd: 'lingerx pair --mobile --qr # Android .apk + iOS TestFlight 端到端加密配对',
    note: '[+] 移动端：Android (.apk) + iOS TestFlight · 随时随地审批 SHA-256 哈希锁与查看 Live Center',
  },
};

let currentPlatform: PlatformKey = 'macos';
const installCmdEl = document.getElementById('install-cmd');
const installNoteEl = document.getElementById('install-pkg-note');
const copyCmdBtn = document.getElementById('copy-cmd-btn');

document.querySelectorAll<HTMLButtonElement>('[data-platform]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const p = btn.dataset.platform as PlatformKey;
    if (!PLATFORM_INSTALLS[p]) return;
    currentPlatform = p;
    document.querySelectorAll<HTMLButtonElement>('[data-platform]').forEach((b) => {
      const active = b.dataset.platform === p;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
    if (installCmdEl) installCmdEl.textContent = PLATFORM_INSTALLS[p].cmd;
    if (installNoteEl) installNoteEl.textContent = PLATFORM_INSTALLS[p].note;
    if (copyCmdBtn) copyCmdBtn.textContent = 'Copy';
  });
});

if (copyCmdBtn) {
  copyCmdBtn.addEventListener('click', async () => {
    const text = PLATFORM_INSTALLS[currentPlatform].cmd;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for non-secure context
    }
    copyCmdBtn.textContent = '[✓] Copied';
    window.setTimeout(() => {
      copyCmdBtn.textContent = 'Copy';
    }, 1800);
  });
}

// Ed25519 Fail-Closed Dry-Run Animation
const dryrunBtn = document.getElementById('dryrun-btn') as HTMLButtonElement | null;
const dryrunOutput = document.getElementById('dryrun-output');
const ED25519_FP = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

if (dryrunBtn && dryrunOutput) {
  let dryRunTimer: number | null = null;
  dryrunBtn.addEventListener('click', () => {
    if (dryRunTimer) window.clearInterval(dryRunTimer);
    const steps = [
      `$ LINGERX_DRY_RUN=1 ${PLATFORM_INSTALLS[currentPlatform].cmd}`,
      '[1/5] Fetching release manifest via Cloudflare Worker edge...',
      `[2/5] Verifying pinned Ed25519 key: ${ED25519_FP}`,
      '[3/5] Signature check (Fail-Closed policy): VALID [sig_ok=true]',
      '[4/5] Checking SHA-256 checksum & ~/.lingerx preservation...',
      '[5/5] DRY-RUN PASS :: 0 files modified · 0 sudo/UAC required.',
    ];

    if (prefersReducedMotion) {
      dryrunOutput.textContent = steps.join('\n');
      return;
    }

    let idx = 1;
    dryrunOutput.textContent = steps[0];
    dryRunTimer = window.setInterval(() => {
      if (idx >= steps.length) {
        if (dryRunTimer) window.clearInterval(dryRunTimer);
        return;
      }
      dryrunOutput.textContent += '\n' + steps[idx];
      idx += 1;
    }, 260);
  });
}

// SHA-256 Payload Hash-Lock Approval Card
const LOCKED_HASH = '8f4e2a91c0b74d3e6a15c8b2f9041d7e23a6c5b8e1f04d9a7c3b2e6f8a1d4c90';
const TAMPERED_HASH = '3c91b7e4f208a6d19e54b2c7018f6a3d9c2e4b7a1f58d3e06a4c9b1e7f2d5a84';

const hashCurrentEl = document.getElementById('hash-current');
const approvalStatusEl = document.getElementById('approval-status');
const approvalLogEl = document.getElementById('approval-log');
const approveBtn = document.getElementById('approve-btn') as HTMLButtonElement | null;
const tamperBtn = document.getElementById('tamper-btn');
const resetHashBtn = document.getElementById('reset-hash-btn');

let isTampered = false;

function setApprovalState(state: 'pending' | 'approved' | 'tampered') {
  if (!hashCurrentEl || !approvalStatusEl || !approvalLogEl || !approveBtn) return;
  approvalStatusEl.classList.remove('is-approved', 'is-tampered');
  hashCurrentEl.classList.remove('is-mismatch');

  if (state === 'pending') {
    isTampered = false;
    hashCurrentEl.textContent = LOCKED_HASH;
    approvalStatusEl.textContent = 'PENDING_REVIEW';
    approveBtn.disabled = false;
    approvalLogEl.textContent = '等待人工审批：执行前再次比对 SHA-256，防止 TOCTOU 竞态篡改。';
  } else if (state === 'approved') {
    if (isTampered) return;
    approvalStatusEl.textContent = 'APPROVED_DISPATCHED';
    approvalStatusEl.classList.add('is-approved');
    approvalLogEl.textContent = '[✓] SHA-256 哈希锁精确一致，外发指令已签发放行，审计记录写入本机日志。';
  } else {
    isTampered = true;
    hashCurrentEl.textContent = TAMPERED_HASH;
    hashCurrentEl.classList.add('is-mismatch');
    approvalStatusEl.textContent = 'CIRCUIT_BROKEN';
    approvalStatusEl.classList.add('is-tampered');
    approveBtn.disabled = true;
    approvalLogEl.textContent = '[!] 检测到载荷 1-bit 篡改！CURRENT_SHA256 与 LOCKED_SHA256 不匹配，外发动作已自动熔断拦截。';
  }
}

approveBtn?.addEventListener('click', () => setApprovalState('approved'));
tamperBtn?.addEventListener('click', () => setApprovalState('tampered'));
resetHashBtn?.addEventListener('click', () => setApprovalState('pending'));

/* -------------------------------------------------------------------------- */
/* 8. FAQ Plain-Text (+/-) Toggles                                            */
/* -------------------------------------------------------------------------- */
document.querySelectorAll<HTMLButtonElement>('.faq-trigger').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const expanded = trigger.getAttribute('aria-expanded') === 'true';
    const answer = trigger.nextElementSibling as HTMLElement | null;
    const sign = trigger.querySelector('.faq-sign');
    trigger.setAttribute('aria-expanded', String(!expanded));
    if (answer) answer.hidden = expanded;
    if (sign) sign.textContent = expanded ? '+' : '−';
  });
});

/* -------------------------------------------------------------------------- */
/* 9. GSAP + ScrollTrigger Motion (Never leaves any section stuck at 0)       */
/* -------------------------------------------------------------------------- */
if (!prefersReducedMotion) {
  gsap.from('.chart-tile', {
    y: 12,
    duration: 0.45,
    stagger: 0.08,
    ease: 'power2.out',
    clearProps: 'transform',
  });

  document.querySelectorAll<HTMLElement>('.man-section').forEach((sec) => {
    const children = sec.querySelectorAll('.section-head, .poly-workbench, .list-row, .airlock-grid, .bench-table-scroll, .compare-block, .verify-card');
    if (children.length === 0) return;
    gsap.from(children, {
      y: 14,
      duration: 0.45,
      stagger: 0.05,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: sec,
        start: 'top 86%',
        once: true,
      },
    });
  });

  document.querySelectorAll<HTMLElement>('.bar-fill').forEach((bar) => {
    const targetPct = bar.dataset.pct || '50';
    gsap.fromTo(
      bar,
      { width: '0%' },
      {
        width: `${targetPct}%`,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: bar.closest('.compare-block') || bar,
          start: 'top 88%',
          once: true,
        },
      }
    );
  });
}

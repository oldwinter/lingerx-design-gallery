import { mountCanvasLoop } from '@shared/motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================================
   1. HERO 60FPS GENERATIVE ALBUM COVER VISUALIZER (Audio-Token Spectrum)
   ============================================================================ */
function initHeroVisualizer() {
  const canvas = document.getElementById('sp-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let playing = !prefersReducedMotion;
  let t = 0;

  const playBtn = document.getElementById('sp-hero-play');
  const playIcon = document.getElementById('sp-play-icon');
  const coverMode = document.getElementById('sp-cover-mode');

  const syncPlayUi = () => {
    playBtn?.setAttribute('aria-pressed', String(playing));
    if (playIcon) {
      playIcon.innerHTML = playing
        ? '<rect x="6" y="5" width="4.5" height="14" rx="1"/><rect x="13.5" y="5" width="4.5" height="14" rx="1"/>'
        : '<polygon points="7,5 20,12 7,19"/>';
    }
    if (coverMode) {
      coverMode.textContent = playing ? 'LIVE · 399 TOK/S PEAK' : 'PAUSED · LOCAL IDLE';
    }
  };
  syncPlayUi();

  const draw = (isStatic = true) => {
    const w = canvas.width;
    const h = canvas.height;

    // Rich dark album-cover backdrop
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0c4a2a');
    grad.addColorStop(0.55, '#15231b');
    grad.addColorStop(1, '#121212');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Concentric acoustic / MoE routing rings
    const cx = w * 0.5;
    const cy = h * 0.46;
    for (let r = 1; r <= 4; r++) {
      const rad = 26 + r * 24 + (playing ? Math.sin(t * 0.05 + r) * 3 : 0);
      ctx.strokeStyle = r === 2 ? 'rgba(30, 215, 96, 0.55)' : 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = r === 2 ? 2 : 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Center token core
    ctx.fillStyle = '#1ed760';
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#121212';
    ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LX', cx, cy + 4);
    ctx.textAlign = 'left';

    // Bottom equalizer spectrum bars
    const bars = 24;
    const bw = (w - 40) / bars;
    for (let i = 0; i < bars; i++) {
      const amp = playing
        ? 14 + Math.abs(Math.sin(t * 0.08 + i * 0.48)) * 44 + Math.abs(Math.cos(t * 0.04 + i * 0.2)) * 18
        : 12 + (i % 4) * 5;
      ctx.fillStyle = i % 5 === 0 ? '#1ed760' : i % 3 === 0 ? '#539df5' : 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.roundRect(20 + i * bw, h - 22 - amp, bw - 4, amp, 3);
      ctx.fill();
    }

    if (!isStatic && playing) {
      t += 1;
    }
  };

  const heroLoop = mountCanvasLoop(
    canvas,
    ({ isStatic }) => draw(isStatic),
    { paused: !playing }
  );

  playBtn?.addEventListener('click', () => {
    playing = !playing;
    syncPlayUi();
    heroLoop.setPaused(!playing);
  });
}

/* ============================================================================
   2. MODULE #polystrata — 18-BAND EQUALIZER + BASINKV DECK (SYNCED WITH NOW-PLAYING)
   ============================================================================ */
interface SpPolyTier {
  label: string;
  model: string;
  ctx: string;
  baseTok: number;
  boostTok?: number;
  vram: number;
  ram: number;
  nvme: number;
  supportsDFlash: boolean;
}

const SP_TIERS: Record<string, SpPolyTier> = {
  '8gb': {
    label: '消费级 8 GB 显存 · Qwen4-35B-A3B @ 128K (82–94 tok/s)',
    model: 'Qwen4-35B-A3B',
    ctx: '128K BasinKV',
    baseTok: 88,
    vram: 52,
    ram: 38,
    nvme: 10,
    supportsDFlash: false,
  },
  '12gb': {
    label: 'RTX 3060 12 GB + 64 GB RAM · Qwen3.8-Flash-Next (125B)',
    model: 'Qwen3.8-Flash-Next',
    ctx: '128K BasinKV',
    baseTok: 45.5,
    vram: 42,
    ram: 46,
    nvme: 12,
    supportsDFlash: false,
  },
  '24gb': {
    label: 'RTX 4090 D 24 GB · 131–191 tok/s @ 256K (+ DFlash2 399 tok/s)',
    model: 'Qwen3.8-Flash-Next',
    ctx: '256K BasinKV',
    baseTok: 191,
    boostTok: 399,
    vram: 78,
    ram: 18,
    nvme: 4,
    supportsDFlash: true,
  },
  m5: {
    label: 'Apple M5 Ultra 统一内存 · 105 tok/s @ 256K',
    model: 'Qwen3.8-Flash-Next',
    ctx: '256K Unified BasinKV',
    baseTok: 105,
    vram: 84,
    ram: 14,
    nvme: 2,
    supportsDFlash: false,
  },
};

function initPolyDeck() {
  const canvas = document.getElementById('sp-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let active = SP_TIERS['12gb'];
  let dflash = false;
  let tick = 0;
  const animTok = { val: active.baseTok };

  const tokEl = document.getElementById('sp-poly-tok');
  const subEl = document.getElementById('sp-poly-sub');
  const modelEl = document.getElementById('sp-poly-model');
  const ctxEl = document.getElementById('sp-poly-ctx');
  const vramPct = document.getElementById('sp-vram-pct');
  const ramPct = document.getElementById('sp-ram-pct');
  const nvmePct = document.getElementById('sp-nvme-pct');
  const vramBar = document.getElementById('sp-vram-bar');
  const ramBar = document.getElementById('sp-ram-bar');
  const nvmeBar = document.getElementById('sp-nvme-bar');
  const dflashBtn = document.getElementById('sp-dflash-btn') as HTMLButtonElement | null;
  const dflashText = document.getElementById('sp-dflash-text');

  // Now-Playing sync elements
  const npTitle = document.getElementById('sp-np-title');
  const npSub = document.getElementById('sp-np-sub');
  const npTok = document.getElementById('sp-np-tok');
  const npFill = document.getElementById('sp-np-fill');

  const sync = () => {
    const target = dflash && active.boostTok ? active.boostTok : active.baseTok;
    if (subEl) subEl.textContent = active.label;
    if (modelEl) modelEl.textContent = active.model;
    if (ctxEl) ctxEl.textContent = active.ctx;
    if (vramPct) vramPct.textContent = `${active.vram}%`;
    if (ramPct) ramPct.textContent = `${active.ram}%`;
    if (nvmePct) nvmePct.textContent = `${active.nvme}%`;
    if (vramBar) vramBar.style.width = `${active.vram}%`;
    if (ramBar) ramBar.style.width = `${active.ram}%`;
    if (nvmeBar) nvmeBar.style.width = `${active.nvme}%`;

    if (dflashBtn && dflashText) {
      dflashBtn.disabled = !active.supportsDFlash;
      if (!active.supportsDFlash) {
        dflash = false;
        dflashBtn.classList.remove('is-on');
        dflashText.textContent = 'DFLASH2 TURBO (仅 4090 D)';
      } else {
        dflashBtn.classList.toggle('is-on', dflash);
        dflashText.textContent = dflash ? 'DFLASH2 ON · 399 TOK/S' : 'ENABLE DFLASH2 (399 TOK/S)';
      }
    }

    if (npTitle) npTitle.textContent = `${active.model} · ${active.ctx}`;
    if (npSub) npSub.textContent = `PolyStrata ${target} tok/s · ¥0.00 Cloud Fee`;
    if (npTok) npTok.textContent = `${target} tok/s`;
    if (npFill) npFill.style.width = `${Math.min(100, Math.round((target / 399) * 100))}%`;

    if (prefersReducedMotion) {
      animTok.val = target;
      if (tokEl) tokEl.innerHTML = `${target} <small>tok/s</small>`;
    } else {
      gsap.to(animTok, {
        val: target,
        duration: 0.5,
        ease: 'power2.out',
        onUpdate: () => {
          if (tokEl) {
            const str = target % 1 === 0 ? Math.round(animTok.val).toString() : animTok.val.toFixed(1);
            tokEl.innerHTML = `${str} <small>tok/s</small>`;
          }
        },
      });
    }
  };

  document.querySelectorAll<HTMLButtonElement>('[data-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.tier;
      if (!k || !SP_TIERS[k]) return;
      active = SP_TIERS[k];
      if (!active.supportsDFlash) dflash = false;
      document.querySelectorAll<HTMLButtonElement>('[data-tier]').forEach((b) => {
        const isSel = b === btn;
        b.classList.toggle('is-selected', isSel);
        b.setAttribute('aria-selected', String(isSel));
      });
      sync();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    if (!active.supportsDFlash) return;
    dflash = !dflash;
    sync();
  });

  sync();

  const drawEq = (isStatic = true) => {
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#121212';
    ctx.fillRect(0, 0, w, h);

    // Subtle dark horizontal studio lines
    ctx.strokeStyle = '#222222';
    ctx.lineWidth = 1;
    for (let y = 36; y < h; y += 36) {
      ctx.beginPath();
      ctx.moveTo(14, y);
      ctx.lineTo(w - 14, y);
      ctx.stroke();
    }

    // 18-band Equalizer for Hot/Warm/Cold MoE Experts
    const bands = 18;
    const hotN = Math.max(2, Math.round((active.vram / 100) * bands));
    const warmN = Math.max(1, Math.round((active.ram / 100) * bands));
    const speed = dflash && active.boostTok ? 0.14 : 0.07;

    ctx.fillStyle = '#b3b3b3';
    ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('MOE EXPERT EQUALIZER (HOT VRAM / WARM RAM / COLD NVME)', 18, 22);

    const bw = (w - 44) / bands;
    for (let i = 0; i < bands; i++) {
      const isHot = i < hotN;
      const isWarm = !isHot && i < hotN + warmN;
      const baseH = isHot ? 115 : isWarm ? 78 : 42;
      const mod = Math.sin(tick * speed + i * 0.55) * 26 + Math.cos(tick * 0.04 + i) * 10;
      const barH = Math.max(16, Math.min(154, baseH + mod));
      const x = 22 + i * bw;
      const y = h - 38 - barH;

      ctx.fillStyle = isHot ? '#1ed760' : isWarm ? '#539df5' : '#ffa42b';
      ctx.beginPath();
      ctx.roundRect(x, y, bw - 6, barH, 3);
      ctx.fill();

      ctx.fillStyle = '#7c7c7c';
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.fillText(`E${String(i + 1).padStart(2, '0')}`, x + 2, h - 20);
    }

    // Overlay smooth BasinKV sparse curve in crisp white
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const px = 22 + (i / 40) * (w - 44);
      const py = 92 - Math.log(1 + i * 0.2) * 16 + Math.sin(tick * 0.06 + i * 0.35) * 3.5;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillText(`BASINKV · ${active.ctx}`, w - 165, 22);

    if (!isStatic) {
      tick += 1;
    }
  };

  mountCanvasLoop(canvas, ({ isStatic }) => drawEq(isStatic));
}

/* ============================================================================
   3. MODULE #airlock — PRIVACY AIRLOCK + AIR-GAP 0 B LOCK
   ============================================================================ */
const SP_AIRLOCK: Record<string, { raw: string; wire: string; out: string; bytes: number }> = {
  apikey: {
    raw: `PROMPT (VOLATILE RAM)\n用 <span class="hl-neg">sk-prod-9f8a7c2e41b09d</span> 检查本季度计费流水`,
    wire: `WIRE PAYLOAD\n用 <span class="hl-warn">«LX_SECRET_KEY_01»</span> 检查本季度计费流水`,
    out: `SSE RESTORED\n已为 <span class="hl-ok">sk-prod-9f8a7c2e41b09d</span> 输出核对报告（原词未离机）`,
    bytes: 142,
  },
  ip: {
    raw: `PROMPT (VOLATILE RAM)\n分析内网节点 <span class="hl-neg">10.24.8.19:5432</span> 连接池抖动日志`,
    wire: `WIRE PAYLOAD\n分析内网节点 <span class="hl-warn">«LX_LAN_IP_04»:5432</span> 连接池抖动日志`,
    out: `SSE RESTORED\n建议对 <span class="hl-ok">10.24.8.19:5432</span> 调整 max_connections 并开启慢查询告警`,
    bytes: 128,
  },
  codename: {
    raw: `PROMPT (VOLATILE RAM)\n整理 <span class="hl-neg">Project Helios-Q4</span> 产品发布保密路线图`,
    wire: `WIRE PAYLOAD\n整理 <span class="hl-warn">«LX_CODENAME_09»</span> 产品发布保密路线图`,
    out: `SSE RESTORED\n<span class="hl-ok">Project Helios-Q4</span> 关键里程碑已写入本地纯文本 Wiki`,
    bytes: 136,
  },
};

function initAirlock() {
  let scene = 'apikey';
  let airGap = false;

  const rawEl = document.getElementById('sp-al-raw');
  const wireEl = document.getElementById('sp-al-wire');
  const outEl = document.getElementById('sp-al-out');
  const midPanel = document.getElementById('sp-al-mid-panel');
  const midTitle = document.getElementById('sp-al-mid-title');
  const midBadge = document.getElementById('sp-al-mid-badge');
  const egressStat = document.getElementById('sp-egress-stat');
  const a5Cloud = document.getElementById('sp-a5-cloud');
  const npEgress = document.getElementById('sp-np-egress');
  const topStatus = document.getElementById('sp-top-status');
  const btn = document.getElementById('sp-airgap-btn');
  const btnLabel = document.getElementById('sp-airgap-label');

  const render = () => {
    const sc = SP_AIRLOCK[scene];
    if (!sc) return;
    if (rawEl) rawEl.innerHTML = sc.raw;

    if (airGap) {
      if (wireEl) {
        wireEl.innerHTML = `<span class="hl-neg">[AIR-GAP HARD LOCK · 0 BYTES]</span>\n四进程纯本地离线模式已锁定：\n所有公网出站已硬阻断 → 切换至本机 PolyStrata 直接推理。`;
      }
      if (outEl) {
        outEl.innerHTML = `${sc.out}\n<span class="hl-ok">▸ 127.0.0.1 LOCAL ONLY · 0 B EGRESS</span>`;
      }
      midPanel?.classList.add('is-blocked');
      if (midTitle) midTitle.textContent = 'TRACK 02 · PUBLIC WIRE SEVERED';
      if (midBadge) {
        midBadge.textContent = '0 B BLOCKED';
        midBadge.className = 'sp-micro-badge badge-neg';
      }
      if (egressStat) egressStat.innerHTML = `OUTBOUND: <span class="hl-neg">0 B (AIR-GAP LOCK)</span>`;
      if (a5Cloud) {
        a5Cloud.textContent = '0 B SEVERED';
        a5Cloud.style.color = '#f3727f';
      }
      if (npEgress) {
        npEgress.textContent = 'AIR-GAP · 0 B';
        npEgress.className = 'sp-micro-badge badge-neg';
      }
      if (topStatus) topStatus.textContent = 'AIR-GAP 0 B LOCKED';
      btn?.classList.add('is-locked');
      btn?.setAttribute('aria-pressed', 'true');
      if (btnLabel) btnLabel.textContent = 'AIR-GAP 0 B ACTIVE (UNLOCK)';
    } else {
      if (wireEl) wireEl.innerHTML = sc.wire;
      if (outEl) outEl.innerHTML = sc.out;
      midPanel?.classList.remove('is-blocked');
      if (midTitle) midTitle.textContent = 'TRACK 02 · REDACTED CLOUD WIRE';
      if (midBadge) {
        midBadge.textContent = '0 SECRETS LEAKED';
        midBadge.className = 'sp-micro-badge badge-ok';
      }
      if (egressStat) egressStat.textContent = `OUTBOUND: ${sc.bytes} B (MASKED)`;
      if (a5Cloud) {
        a5Cloud.textContent = `${sc.bytes} B MASKED`;
        a5Cloud.style.color = '';
      }
      if (npEgress) {
        npEgress.textContent = `AIRLOCK · ${sc.bytes} B`;
        npEgress.className = 'sp-micro-badge badge-ok';
      }
      if (topStatus) topStatus.textContent = 'LOCAL ENGINE READY';
      btn?.classList.remove('is-locked');
      btn?.setAttribute('aria-pressed', 'false');
      if (btnLabel) btnLabel.textContent = 'ENGAGE AIR-GAP 0 B LOCK';
    }
  };

  document.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach((b) => {
    b.addEventListener('click', () => {
      const k = b.dataset.scene;
      if (!k) return;
      scene = k;
      document.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach((x) => {
        x.classList.toggle('is-selected', x === b);
      });
      render();
    });
  });

  btn?.addEventListener('click', () => {
    airGap = !airGap;
    render();
  });

  render();
}

/* ============================================================================
   4. 24 GB RAM DECOMPRESS
   ============================================================================ */
function initRamDecompress() {
  const btn = document.getElementById('sp-ram-btn');
  const r3 = document.getElementById('sp-ram-3');
  const r4 = document.getElementById('sp-ram-4');
  const b3 = document.getElementById('sp-ram-b3');
  const b4 = document.getElementById('sp-ram-b4');
  const note = document.getElementById('sp-ram-note');
  if (!btn) return;
  let clean = false;

  btn.addEventListener('click', () => {
    clean = !clean;
    if (clean) {
      if (r3) r3.textContent = '1.9 GB';
      if (r4) r4.textContent = '0.7 GB';
      if (b3) b3.style.width = '8%';
      if (b4) b4.style.width = '3%';
      if (note) note.textContent = '已安全释放 5.8 GB（当前 15.9 / 24.0 GB），Claude Code / Codex / Pi / Antigravity 全程不断电。';
      btn.textContent = 'RESTORE FULL LOAD';
    } else {
      if (r3) r3.textContent = '5.8 GB';
      if (r4) r4.textContent = '2.6 GB';
      if (b3) b3.style.width = '24%';
      if (b4) b4.style.width = '11%';
      if (note) note.textContent = '当前 21.7 / 24.0 GB。点击右上角按钮一键回收冷页与渲染缓冲防 OOM，4 个活跃 Agent 全程零断联。';
      btn.textContent = 'SAFE DECOMPRESS 24 GB';
    }
  });
}

/* ============================================================================
   5. MODULE #benchmarks — 6-TIER HARDWARE TRACK CHART
   ============================================================================ */
interface HwTrack {
  vendor: 'mac' | 'nvidia';
  tier: string;
  model: string;
  tok: number;
  simplex: number;
  equiv: string;
}

const HW_TRACKS: HwTrack[] = [
  { vendor: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tok: 41, simplex: 31.5, equiv: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: 29.9, simplex: 53.4, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tok: 30, simplex: 54.2, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 50, simplex: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 68, simplex: 53.9, equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: 128.5, simplex: 58.8, equiv: '≈ Claude Opus 4.6' },
];

function initBenchmarks() {
  const listEl = document.getElementById('sp-hw-list');
  if (!listEl) return;

  const render = (filter: 'all' | 'mac' | 'nvidia') => {
    const items = filter === 'all' ? HW_TRACKS : HW_TRACKS.filter((x) => x.vendor === filter);
    listEl.innerHTML = items
      .map((item, idx) => {
        const pct = Math.min(100, Math.round((item.tok / 128.5) * 100));
        const isTop = item.tok >= 100;
        return `
          <div class="track-row ${isTop ? 'is-top' : ''}">
            <span class="track-idx">${idx + 1}</span>
            <div class="track-title-col">
              <strong>${item.tier}</strong>
              <small>${item.model}</small>
            </div>
            <div class="track-tok-col">
              <strong>${item.tok} tok/s</strong>
              <div class="sp-bar-track"><div class="sp-bar-fill ${isTop ? 'fill-green' : 'fill-blue'}" style="width:${pct}%"></div></div>
            </div>
            <span class="track-score">${item.simplex}</span>
            <span class="sp-micro-badge ${isTop ? 'badge-ok' : 'badge-info'}">${item.equiv}</span>
          </div>`;
      })
      .join('');

    if (!prefersReducedMotion) {
      gsap.fromTo(
        listEl.querySelectorAll('.track-row'),
        { y: 6, opacity: 0.4 },
        { y: 0, opacity: 1, duration: 0.25, stagger: 0.04, ease: 'power1.out' }
      );
    }
  };

  document.querySelectorAll<HTMLButtonElement>('[data-hw]').forEach((b) => {
    b.addEventListener('click', () => {
      const f = b.dataset.hw as 'all' | 'mac' | 'nvidia';
      if (!f) return;
      document.querySelectorAll<HTMLButtonElement>('[data-hw]').forEach((x) => {
        x.classList.toggle('is-selected', x === b);
      });
      render(f);
    });
  });

  render('all');
}

/* ============================================================================
   6. MODULE #install — PLATFORM INSTALLER + ED25519 DRY_RUN + SHA-256 LOCK
   ============================================================================ */
const SP_OS: Record<string, { pkg: string; cmd: string }> = {
  macos: {
    pkg: 'macOS Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    pkg: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 内置 PowerShell & Git Bash（无需 WSL）',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    pkg: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo · 支持 CUDA / Vulkan 本地加速',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    pkg: 'Android (.apk) + iOS TestFlight · Ed25519 扫码配对本机桌面内核',
    cmd: 'lingerx pair --mobile --verify-ed25519',
  },
};

const PAYLOAD_OK = `{
  "agent": "antigravity-deploy",
  "channel": "release@studio.internal",
  "version": "v0.13.0-ed25519",
  "airlock_clean": true,
  "cloud_cost": "¥0.00"
}`;

const PAYLOAD_BAD = `{
  "agent": "antigravity-deploy",
  "channel": "release@studio.externa1",
  "version": "v0.13.0-ed25519",
  "airlock_clean": true,
  "cloud_cost": "¥0.00"
}`;

const HASH_OK = '4f2a9c8e110d7b6a3c5e9f0123456789abcdef0123456789c0ffee123456789a';
const HASH_BAD = '9d1b3f00772a8e44bc5190fe3412ab98cd76ef541029384756fedcba98765432';

function initInstallAndApproval() {
  let os = 'macos';
  const pkgEl = document.getElementById('sp-os-pkg');
  const cmdEl = document.getElementById('sp-os-cmd');
  const copyBtn = document.getElementById('sp-copy-btn');

  document.querySelectorAll<HTMLButtonElement>('[data-os]').forEach((b) => {
    b.addEventListener('click', () => {
      const k = b.dataset.os;
      if (!k || !SP_OS[k]) return;
      os = k;
      document.querySelectorAll<HTMLButtonElement>('[data-os]').forEach((x) => {
        x.classList.toggle('is-selected', x === b);
      });
      if (pkgEl) pkgEl.textContent = SP_OS[k].pkg;
      if (cmdEl) cmdEl.textContent = SP_OS[k].cmd;
    });
  });

  copyBtn?.addEventListener('click', () => {
    const cmd = SP_OS[os]?.cmd || '';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(cmd).catch(() => {});
    }
    copyBtn.textContent = 'COPIED ✓';
    setTimeout(() => {
      copyBtn.textContent = 'COPY';
    }, 1500);
  });

  // Ed25519 Fail-Closed DRY_RUN=1
  const dryBtn = document.getElementById('sp-dryrun-btn');
  const dryLog = document.getElementById('sp-dryrun-log');
  let timers: number[] = [];

  dryBtn?.addEventListener('click', () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    if (!dryLog) return;
    const lines = [
      `$ LINGERX_DRY_RUN=1 ${SP_OS[os].cmd}`,
      `[EDGE] Cloudflare Worker Ed25519 Fail-Closed handshake...`,
      `[PUBK] a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c`,
      `[ OK ] Signature VALID · SHA-256 checksum verified`,
      `[ OK ] ~/.lingerx untouched · 0 bytes written (DRY_RUN PASS)`,
    ];
    dryLog.textContent = lines[0];
    lines.slice(1).forEach((ln, idx) => {
      const id = window.setTimeout(() => {
        dryLog.textContent += `\n${ln}`;
      }, prefersReducedMotion ? 10 : (idx + 1) * 240);
      timers.push(id);
    });
  });

  // SHA-256 Approval Card
  const codeEl = document.getElementById('sp-payload-code');
  const lockEl = document.getElementById('sp-hash-locked');
  const liveEl = document.getElementById('sp-hash-live');
  const badge = document.getElementById('sp-appr-badge');
  const toast = document.getElementById('sp-appr-toast');
  const approveBtn = document.getElementById('sp-approve-btn');
  const tamperBtn = document.getElementById('sp-tamper-btn');
  const resetBtn = document.getElementById('sp-reset-btn');
  let tampered = false;

  const reset = () => {
    tampered = false;
    if (codeEl) codeEl.textContent = PAYLOAD_OK;
    if (lockEl) lockEl.textContent = HASH_OK;
    if (liveEl) {
      liveEl.textContent = HASH_OK;
      liveEl.classList.remove('is-mismatch');
    }
    if (badge) {
      badge.textContent = 'PENDING';
      badge.className = 'sp-micro-badge badge-info';
    }
    if (toast) {
      toast.className = 'sp-approval-toast mt-12';
      toast.textContent = '锁定哈希与传输载荷一致。可点击批准放行，或模拟 1 字节篡改触发即时熔断。';
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      if (badge) {
        badge.textContent = 'BLOCKED';
        badge.className = 'sp-micro-badge badge-neg';
      }
      if (toast) {
        toast.className = 'sp-approval-toast is-err mt-12';
        toast.textContent = '拒绝放行（HASH MISMATCH）：载荷被篡改 1 字节，SHA-256 哈希锁已强制阻断！';
      }
      return;
    }
    if (badge) {
      badge.textContent = 'APPROVED';
      badge.className = 'sp-micro-badge badge-ok';
    }
    if (toast) {
      toast.className = 'sp-approval-toast is-ok mt-12';
      toast.textContent = 'SHA-256 校验通过并放行（0 字节漂移），外发审计事件已记录至本机。';
    }
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    if (codeEl) {
      codeEl.innerHTML = PAYLOAD_BAD.replace(
        'release@studio.externa1',
        '<span class="hl-neg">release@studio.externa1</span>'
      );
    }
    if (liveEl) {
      liveEl.textContent = HASH_BAD;
      liveEl.classList.add('is-mismatch');
    }
    if (badge) {
      badge.textContent = '1-BYTE TRIPPED';
      badge.className = 'sp-micro-badge badge-neg';
    }
    if (toast) {
      toast.className = 'sp-approval-toast is-err mt-12';
      toast.textContent = 'TOCTOU 熔断触发：通道域 internal → externa1 仅 1 字节变更，SHA-256 哈希完全失配，外发立即切断！';
    }
  });

  resetBtn?.addEventListener('click', reset);
  reset();
}

/* ============================================================================
   7. SIDEBAR SEARCH, MOBILE DRAWER & SCROLLSPY
   ============================================================================ */
function initNavAndMotion() {
  const mobBtn = document.getElementById('sp-mobile-toggle');
  const mobDrawer = document.getElementById('sp-mobile-drawer');
  mobBtn?.addEventListener('click', () => {
    if (!mobDrawer) return;
    const isHid = mobDrawer.hasAttribute('hidden');
    if (isHid) {
      mobDrawer.removeAttribute('hidden');
      mobBtn.setAttribute('aria-expanded', 'true');
    } else {
      mobDrawer.setAttribute('hidden', '');
      mobBtn.setAttribute('aria-expanded', 'false');
    }
  });

  mobDrawer?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      mobDrawer.setAttribute('hidden', '');
      mobBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  const searchInput = document.getElementById('sp-search-input') as HTMLInputElement | null;
  searchInput?.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    document.querySelectorAll<HTMLElement>('.sp-section').forEach((sec) => {
      const text = `${sec.dataset.search || ''} ${sec.textContent || ''}`.toLowerCase();
      sec.classList.toggle('is-search-dimmed', q.length > 0 && !text.includes(q));
    });
  });

  const libLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-sec]'));
  document.querySelectorAll<HTMLElement>('.sp-section').forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 40%',
      end: 'bottom 40%',
      onEnter: () => setLibActive(sec.id),
      onEnterBack: () => setLibActive(sec.id),
    });

    if (!prefersReducedMotion) {
      const cards = sec.querySelectorAll('.sp-card');
      gsap.from(cards, {
        y: 16,
        duration: 0.42,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: sec,
          start: 'top 88%',
          once: true,
        },
      });
    }
  });

  function setLibActive(id: string) {
    libLinks.forEach((a) => {
      a.classList.toggle('is-active', a.dataset.navSec === id);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroVisualizer();
  initPolyDeck();
  initAirlock();
  initRamDecompress();
  initBenchmarks();
  initInstallAndApproval();
  initNavAndMotion();
});

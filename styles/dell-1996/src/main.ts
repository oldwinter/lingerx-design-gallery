import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. Hero 1996 CRT BIOS Telemetry Canvas (Crisp Stepped 8-bit Graphics)
   ========================================================================== */
function initHeroCrtCanvas(): void {
  const canvas = document.getElementById('d96-hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = 360;
  const H = 225;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);

  let tick = 0;

  function draw(isStatic = true): void {
    if (!ctx) return;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    // Subtle 1996 CRT scanlines (crisp 1px)
    ctx.fillStyle = '#0d190d';
    for (let y = 0; y < H; y += 4) {
      ctx.fillRect(0, y, W, 1);
    }

    // Green CRT BIOS Header
    ctx.fillStyle = '#c0d4a7';
    ctx.font = '700 11px "Courier New", monospace';
    ctx.fillText('LINGERX BIOS v0.13.0 [OK]', 12, 20);
    ctx.fillStyle = '#fcc20f';
    ctx.fillText('125B 45.5t/s', 194, 20);

    // 1px frame box inside CRT
    ctx.strokeStyle = '#8e8a25';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 30, 340, 128);

    // Rotating 3D wireframe cube (authentic 1996 hardware workstation motif)
    const cx = 74;
    const cy = 94;
    const size = 28;
    const angle = REDUCED_MOTION ? 0.5 : tick * 0.025;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    const verts = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
    ].map(([x, y, z]) => {
      const rx = x * cos - z * sin;
      const rz = x * sin + z * cos;
      const ry = y * 0.85 - rz * 0.3;
      return [cx + rx * size, cy + ry * size];
    });

    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];

    ctx.strokeStyle = '#fcc20f';
    ctx.lineWidth = 1.5;
    edges.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(verts[a][0], verts[a][1]);
      ctx.lineTo(verts[b][0], verts[b][1]);
      ctx.stroke();
    });

    // Right side of CRT: 4-Agent Status & Stepped Memory Meters
    const agents = [
      { name: 'CLAUDE CODE', pct: 86, col: '#c0d4a7' },
      { name: 'CODEX AGENT', pct: 74, col: '#9ab6c8' },
      { name: 'PI MEMORY', pct: 95, col: '#fcc20f' },
      { name: 'ANTIGRAVITY', pct: 68, col: '#e6915d' },
    ];

    agents.forEach((ag, idx) => {
      const y = 44 + idx * 28;
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 10px "Courier New", monospace';
      ctx.fillText(ag.name, 134, y + 10);

      // Stepped 8-bit LED blocks
      const activeBlocks = Math.round(
        ((ag.pct + (REDUCED_MOTION ? 0 : Math.sin(tick * 0.08 + idx) * 6)) / 100) * 12
      );
      for (let b = 0; b < 12; b++) {
        ctx.fillStyle = b < activeBlocks ? ag.col : '#222222';
        ctx.fillRect(218 + b * 10, y + 1, 8, 12);
      }
    });

    // Bottom CRT Ticker
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 10.5px "Courier New", monospace';
    ctx.fillText('BASINKV: 256K SPARSE   AIR-GAP: 0 B READY', 12, 180);

    // Classic 1996 stepped oscilloscope bar
    for (let i = 0; i < 34; i++) {
      const h = 8 + Math.round(Math.abs(Math.sin(i * 0.35 + (REDUCED_MOTION ? 0 : tick * 0.08))) * 16);
      ctx.fillStyle = i % 3 === 0 ? '#fcc20f' : '#c0d4a7';
      ctx.fillRect(12 + i * 10, 214 - h, 7, h);
    }

    if (!isStatic) {
      tick += 1;
    }
  }

  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic));
}

/* ==========================================================================
   2. Module 1: PolyStrata BIOS Memory-Block Map + BasinKV Stepped Graph
   ========================================================================== */
interface D96Poly {
  toks: string;
  model: string;
  ctx: string;
  note: string;
  vramBlocks: number;
  ramBlocks: number;
  nvmeBlocks: number;
  curveFactor: number;
}

const D96_POLY: Record<string, D96Poly> = {
  '8gb': {
    toks: '82–94 tok/s',
    model: 'Qwen4-35B-A3B',
    ctx: '128K SPARSE',
    note: '消费级 8 GB 显存运行 Qwen4-35B-A3B 飙至 82–94 tok/s @ 128K；BasinKV 稀疏卸载防止 OOM。',
    vramBlocks: 18,
    ramBlocks: 10,
    nvmeBlocks: 4,
    curveFactor: 0.6,
  },
  '12gb': {
    toks: '45.5 tok/s',
    model: 'Qwen3.8-Flash-Next (125B)',
    ctx: '125B CLAUDE LEVEL',
    note: 'RTX 3060 12 GB + 64 GB RAM 协同驱动 125B 旗舰模型达 45.5 tok/s，零云端 Token 费（¥0.00）。',
    vramBlocks: 14,
    ramBlocks: 14,
    nvmeBlocks: 4,
    curveFactor: 0.76,
  },
  '24gb': {
    toks: '131–191 / 399 tok/s',
    model: 'Qwen4-35B + DFlash2',
    ctx: '256K + DFLASH2',
    note: 'RTX 4090 D 24 GB 飙至 131–191 tok/s @ 256K，开启 DFlash2 投机解码峰值 399 tok/s。',
    vramBlocks: 25,
    ramBlocks: 5,
    nvmeBlocks: 2,
    curveFactor: 0.94,
  },
  m5: {
    toks: '105 tok/s',
    model: 'Qwen4-35B Unified',
    ctx: '256K UNIFIED',
    note: 'Apple M5 Ultra 统一内存直通架构稳定输出 105 tok/s @ 256K，零 PCIe 拷贝开销。',
    vramBlocks: 24,
    ramBlocks: 6,
    nvmeBlocks: 2,
    curveFactor: 0.85,
  },
};

function initPolyCanvas(): void {
  const canvas = document.getElementById('d96-poly-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = 960;
  const H = 280;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);

  let active = D96_POLY['8gb'];
  let tick = 0;

  const elToks = document.getElementById('d96-poly-toks');
  const elModel = document.getElementById('d96-poly-model');
  const elCtx = document.getElementById('d96-poly-ctx');
  const elNote = document.getElementById('d96-poly-note');

  function sync(p: D96Poly): void {
    if (elToks) elToks.textContent = p.toks;
    if (elModel) elModel.textContent = p.model;
    if (elCtx) elCtx.textContent = p.ctx;
    if (elNote) elNote.textContent = p.note;
  }

  document.querySelectorAll<HTMLButtonElement>('[data-poly]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.poly || '8gb';
      if (!D96_POLY[k]) return;
      active = D96_POLY[k];
      document.querySelectorAll<HTMLButtonElement>('[data-poly]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      sync(active);
      if (REDUCED_MOTION) draw();
    });
  });

  sync(active);

  function draw(isStatic = true): void {
    if (!ctx) return;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    // Left: 32-Block Defrag-Style 1996 Memory Allocator Grid (x: 16..460)
    ctx.fillStyle = '#fcc20f';
    ctx.font = '700 12px "Courier New", monospace';
    ctx.fillText('POLYSTRATA 32-EXPERT MEMORY MAP (DEFRAG VIEW)', 18, 24);

    const cols = 8;
    const cellW = 50;
    const cellH = 38;
    const activePulse = REDUCED_MOTION ? 0 : Math.floor(tick / 12) % 32;

    for (let i = 0; i < 32; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 18 + col * (cellW + 5);
      const y = 40 + row * (cellH + 6);

      let fill = '#a5b8c0';
      let tag = 'NVME';
      if (i < active.vramBlocks) {
        fill = '#c0d4a7';
        tag = 'VRAM';
      } else if (i < active.vramBlocks + active.ramBlocks) {
        fill = '#fcc20f';
        tag = 'RAM';
      }
      if (i === activePulse) {
        fill = '#e91d2a';
      }

      ctx.fillStyle = fill;
      ctx.fillRect(x, y, cellW, cellH);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, cellW, cellH);

      ctx.fillStyle = i === activePulse ? '#ffffff' : '#000000';
      ctx.font = '700 10px "Courier New", monospace';
      ctx.fillText(`E${String(i + 1).padStart(2, '0')}`, x + 6, y + 15);
      ctx.fillText(tag, x + 6, y + 30);
    }

    // Legend below blocks
    ctx.fillStyle = '#c0d4a7';
    ctx.fillRect(18, 232, 12, 12);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 11px "Courier New", monospace';
    ctx.fillText('HOT VRAM', 36, 242);

    ctx.fillStyle = '#fcc20f';
    ctx.fillRect(126, 232, 12, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('WARM RAM', 144, 242);

    ctx.fillStyle = '#a5b8c0';
    ctx.fillRect(234, 232, 12, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('COLD NVME', 252, 242);

    // Right: Stepped 1996 BasinKV Chart (x: 492..942)
    ctx.fillStyle = '#fcc20f';
    ctx.font = '700 12px "Courier New", monospace';
    ctx.fillText('BASINKV 128K-256K SPARSE CURVE (STEPPED)', 494, 24);

    const gx = 494;
    const gy = 40;
    const gw = 446;
    const gh = 186;

    ctx.strokeStyle = '#8e8a25';
    ctx.strokeRect(gx, gy, gw, gh);

    // Grid lines
    ctx.strokeStyle = '#222222';
    for (let i = 1; i < 4; i++) {
      const y = gy + (gh / 4) * i;
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx + gw, y);
      ctx.stroke();
    }

    // Full KV Red Line
    ctx.strokeStyle = '#e91d2a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, gy + gh - 10);
    ctx.lineTo(gx + gw * 0.6, gy + 18);
    ctx.lineTo(gx + gw, gy + 10);
    ctx.stroke();
    ctx.fillStyle = '#e91d2a';
    ctx.font = '700 11px "Courier New", monospace';
    ctx.fillText('FULL KV (OOM)', gx + 200, gy + 24);

    // BasinKV Stepped Green Line
    ctx.strokeStyle = '#c0d4a7';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    const steps = 16;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const x = gx + t * gw;
      const jitter = REDUCED_MOTION ? 0 : Math.sin(s * 0.9 + tick * 0.08) * 3;
      const y = gy + gh - 18 - (Math.log1p(t * 4) / Math.log(5)) * (gh * 0.56 * active.curveFactor) + jitter;
      if (s === 0) ctx.moveTo(x, y);
      else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();

    ctx.fillStyle = '#c0d4a7';
    ctx.fillText(`BASINKV ACTIVE · ${active.ctx}`, gx + 12, gy + gh - 14);

    ctx.fillStyle = '#ffffff';
    ['0K', '64K', '128K', '192K', '256K'].forEach((lbl, idx) => {
      ctx.fillText(lbl, gx + idx * (gw / 4) - (idx === 4 ? 30 : 0), gy + gh + 18);
    });

    if (!isStatic) {
      tick += 1;
    }
  }

  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic));
}

/* ==========================================================================
   3. Module 2: Privacy Airlock & Air-Gap 0 B Switch
   ========================================================================== */
const D96_SCENES: Record<string, { raw: string; masked: string; restored: string; blocked: string }> = {
  apikey: {
    raw: 'KEY=<span class="d96-mark-sec">sk-live-1996dell88c2</span>\nCMD: 审计鉴权脚本中的硬编码密钥并替换。',
    masked: 'KEY=<span class="d96-mark-tok">[AIRLOCK_SECRET_01]</span>\nCMD: 审计鉴权脚本中的硬编码密钥并替换。',
    restored: 'SSE RESTORED:\n已识别 <span class="d96-mark-ok">sk-live-1996dell88c2</span>，建议接入 Fill-Not-Reveal 凭据金库。',
    blocked: '*** MODEM LINE SEVERED ***\nAIR-GAP 0 B 硬锁生效！\n四进程纯本地运行 · 公网出站: 0 BYTES。',
  },
  ip: {
    raw: 'HOST=<span class="d96-mark-sec">10.24.8.19</span>:8443\nCMD: 排查内网主机连接池超时并输出修复补丁。',
    masked: 'HOST=<span class="d96-mark-tok">[AIRLOCK_IPV4_01]</span>:8443\nCMD: 排查内网主机连接池超时并输出修复补丁。',
    restored: 'SSE RESTORED:\n<span class="d96-mark-ok">10.24.8.19</span>:8443 补丁已生成，预计降低 62% 重试延迟。',
    blocked: '*** MODEM LINE SEVERED ***\nAIR-GAP 0 B 硬锁生效！\n内网 IP 10.24.8.19 零字节离开本机 RAM。',
  },
  codename: {
    raw: 'CODE=<span class="d96-mark-sec">PROJECT-OPTIPLEX-AI</span>\nCMD: 汇总研发日志并写入本机 Memory Wiki。',
    masked: 'CODE=<span class="d96-mark-tok">[AIRLOCK_CODE_01]</span>\nCMD: 汇总研发日志并写入本机 Memory Wiki。',
    restored: 'SSE RESTORED:\n<span class="d96-mark-ok">PROJECT-OPTIPLEX-AI</span> 已同步至本机 Markdown 知识图谱。',
    blocked: '*** MODEM LINE SEVERED ***\nAIR-GAP 0 B 硬锁生效！\n项目代号仅在本地纯文本目录流转，0 B 外泄。',
  },
};

function initAirlock(): void {
  let scene = 'apikey';
  let locked = false;

  const rawEl = document.getElementById('d96-raw');
  const maskedEl = document.getElementById('d96-masked');
  const restoredEl = document.getElementById('d96-restored');
  const cloudCard = document.getElementById('d96-cloud-card');
  const cloudTitle = document.getElementById('d96-cloud-title');
  const modemBar = document.getElementById('d96-modem-bar');
  const modemText = document.getElementById('d96-modem-text');
  const bytesBadge = document.getElementById('d96-bytes-badge');
  const btn = document.getElementById('d96-airgap-btn');

  function render(): void {
    const s = D96_SCENES[scene];
    if (!s) return;
    if (rawEl) rawEl.innerHTML = s.raw;
    if (maskedEl) maskedEl.innerHTML = locked ? s.blocked : s.masked;
    if (restoredEl) restoredEl.innerHTML = s.restored;

    cloudCard?.classList.toggle('is-blocked', locked);
    modemBar?.classList.toggle('is-locked', locked);
    btn?.classList.toggle('is-locked', locked);
    btn?.setAttribute('aria-pressed', String(locked));

    if (cloudTitle) cloudTitle.textContent = locked ? '[2] OUTBOUND BLOCKED (0 B)' : '[2] CLOUD MASKED PACKET';
    if (modemText) {
      modemText.textContent = locked
        ? 'AIR-GAP 物理断网已锁定 · 四进程纯本地闭环 · 0 B 公网出站'
        : 'RAM 易失脱敏已就绪 · 敏感原词出站 0 B（仅发占位符）';
    }
    if (bytesBadge) bytesBadge.textContent = locked ? 'AIR-GAP: 0 B SENT' : 'OUTBOUND SECRETS: 0 B';
    if (btn) btn.textContent = locked ? 'AIR-GAP 0 B 闸刀：ON' : 'AIR-GAP 0 B 闸刀：OFF';
  }

  document.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach((b) => {
    b.addEventListener('click', () => {
      scene = b.dataset.scene || 'apikey';
      document.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach((x) => {
        x.classList.toggle('is-active', x === b);
      });
      render();
    });
  });

  btn?.addEventListener('click', () => {
    locked = !locked;
    render();
  });

  render();
}

/* ==========================================================================
   4. Module 3: 6-Tier Verified Hardware Spec Sheet Table
   ========================================================================== */
const D96_HW = [
  { p: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, text: '41 tok/s', score: '31.5', eq: '≈ Gemini 2.5 Pro' },
  { p: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, text: '29.9 tok/s', score: '53.4', eq: '≈ Claude Sonnet 4.6' },
  { p: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, text: '30 tok/s', score: '54.2', eq: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, text: '50 tok/s', score: '53.9', eq: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, text: '68 tok/s', score: '53.9', eq: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, text: '128.5 tok/s', score: '58.8', eq: '≈ Claude Opus 4.6' },
];

function initBenchmarks(): void {
  const tbody = document.getElementById('d96-bench-tbody');

  function render(filter: string): void {
    if (!tbody) return;
    const list = filter === 'all' ? D96_HW : D96_HW.filter((r) => r.p === filter);
    tbody.innerHTML = list
      .map((r) => {
        const pct = Math.min(100, Math.round((r.speed / 128.5) * 100));
        return `
          <tr>
            <td><strong>${r.tier}</strong></td>
            <td class="d96-mono">${r.model}</td>
            <td>
              <div class="d96-bar-inline">
                <div class="d96-bar-rail"><div class="d96-bar-fill" style="width:${pct}%"></div></div>
                <strong class="d96-mono">${r.text}</strong>
              </div>
            </td>
            <td class="d96-mono"><strong>${r.score}</strong></td>
            <td>${r.eq}</td>
          </tr>
        `;
      })
      .join('');
  }

  document.querySelectorAll<HTMLButtonElement>('[data-hw]').forEach((b) => {
    b.addEventListener('click', () => {
      const f = b.dataset.hw || 'all';
      document.querySelectorAll<HTMLButtonElement>('[data-hw]').forEach((x) => {
        x.classList.toggle('is-active', x === b);
      });
      render(f);
    });
  });

  render('all');
}

/* ==========================================================================
   5. Module 4: Install Form, DOS Ed25519 Dry-Run & SHA-256 Order Hash Lock
   ========================================================================== */
const D96_OS: Record<string, { desc: string; cmd: string }> = {
  macos: {
    desc: 'macOS Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    desc: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    desc: 'Linux x64 (.tar.gz / Docker Compose) · 边缘 Ed25519 Fail-Closed 强制验签',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    desc: 'Android (.apk) + iOS TestFlight · 局域网端到端直连本机 LingerX',
    cmd: 'https://lingerx.oldwinter.top/downloads (Android .apk / iOS TestFlight)',
  },
};

const D96_ORIG =
  'ACTION: release.deploy\nTARGET: prod-local-cluster\nAGENT : Claude Code (LingerX v0.13.0)\nCOST  : ¥0.00 (LOCAL)';

const D96_TAMPER =
  'ACTION: release.deploy\nTARGET: prod-ext99-cluster\nAGENT : Claude Code (LingerX v0.13.0)\nCOST  : ¥0.00 (LOCAL)';

async function sha256(str: string): Promise<string> {
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0').repeat(8);
}

function initInstall(): void {
  let curOs = 'macos';
  const descEl = document.getElementById('d96-os-desc');
  const cmdInput = document.getElementById('d96-cmd-input') as HTMLInputElement | null;
  const copyBtn = document.getElementById('d96-copy-btn');

  document.querySelectorAll<HTMLButtonElement>('[data-os]').forEach((b) => {
    b.addEventListener('click', () => {
      curOs = b.dataset.os || 'macos';
      document.querySelectorAll<HTMLButtonElement>('[data-os]').forEach((x) => {
        x.classList.toggle('is-active', x === b);
      });
      const cfg = D96_OS[curOs];
      if (cfg && descEl && cmdInput) {
        descEl.textContent = cfg.desc;
        cmdInput.value = cfg.cmd;
      }
      if (copyBtn) copyBtn.textContent = 'COPY CMD';
    });
  });

  copyBtn?.addEventListener('click', () => {
    const val = D96_OS[curOs]?.cmd || '';
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(val).catch(() => {});
    }
    copyBtn.textContent = 'COPIED!';
    setTimeout(() => {
      copyBtn.textContent = 'COPY CMD';
    }, 1800);
  });

  // DOS Ed25519 Fail-Closed Dry-Run
  const dryBtn = document.getElementById('d96-dryrun-btn');
  const dryLog = document.getElementById('d96-dryrun-log');
  let timer: number | null = null;

  dryBtn?.addEventListener('click', () => {
    if (!dryLog) return;
    if (timer) window.clearInterval(timer);

    const lines = [
      'C:\\LINGERX> LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      '[EDGE] Connecting to Cloudflare Worker Ed25519 verifier (FAIL-CLOSED)...',
      '[KEY ] Pinned PubKey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[OK  ] Signature VERIFIED · SHA-256 MATCH · ~/.lingerx PRESERVED',
      '[DONE] DRY_RUN=1 complete: 0 bytes written, no sudo/UAC required.',
    ];

    if (REDUCED_MOTION) {
      dryLog.textContent = lines.join('\n');
      return;
    }

    let i = 1;
    dryLog.textContent = lines[0];
    timer = window.setInterval(() => {
      dryLog.textContent = lines.slice(0, i + 1).join('\n');
      i += 1;
      if (i >= lines.length && timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }, 300);
  });

  // SHA-256 Hash Lock
  const payloadPre = document.getElementById('d96-payload-pre');
  const expectedEl = document.getElementById('d96-hash-expected');
  const computedEl = document.getElementById('d96-hash-computed');
  const statusEl = document.getElementById('d96-hash-status');
  const msgEl = document.getElementById('d96-approval-msg');

  let expectedHash = '';
  let curPayload = D96_ORIG;
  let tampered = false;

  async function renderHash(mode: 'idle' | 'ok' | 'fail'): Promise<void> {
    if (!expectedHash) expectedHash = await sha256(D96_ORIG);
    const liveHash = await sha256(curPayload);
    const bad = liveHash !== expectedHash;

    if (payloadPre) payloadPre.textContent = curPayload;
    if (expectedEl) expectedEl.textContent = expectedHash;
    if (computedEl) {
      computedEl.textContent = liveHash;
      computedEl.classList.toggle('is-mismatch', bad);
    }

    statusEl?.classList.remove('is-ok', 'is-fail');

    if (bad || mode === 'fail') {
      statusEl?.classList.add('is-fail');
      if (statusEl) statusEl.textContent = 'ABORTED';
      if (msgEl) {
        msgEl.textContent =
          'FAIL-CLOSED 熔断！检测到 1 字节篡改（prod-local → prod-ext99），SHA-256 哈希不一致，已强制终止执行。';
      }
    } else if (mode === 'ok') {
      statusEl?.classList.add('is-ok');
      if (statusEl) statusEl.textContent = 'APPROVED';
      if (msgEl) msgEl.textContent = 'SHA-256 摘要 100% 匹配，本次受控外发已安全放行。';
    } else {
      if (statusEl) statusEl.textContent = 'PENDING';
      if (msgEl) msgEl.textContent = '哈希摘要完全匹配。点击「批准并放行执行」或模拟 1-bit 篡改熔断。';
    }
  }

  document.getElementById('d96-approve-btn')?.addEventListener('click', () => {
    void renderHash(tampered ? 'fail' : 'ok');
  });

  document.getElementById('d96-tamper-btn')?.addEventListener('click', () => {
    tampered = true;
    curPayload = D96_TAMPER;
    void renderHash('fail');
  });

  document.getElementById('d96-reset-btn')?.addEventListener('click', () => {
    tampered = false;
    curPayload = D96_ORIG;
    void renderHash('idle');
  });

  void renderHash('idle');
}

/* ==========================================================================
   6. Crisp 1996 Stepped GSAP Scroll Choreography (No modern floaty blur)
   ========================================================================== */
function initGsap(): void {
  if (REDUCED_MOTION) return;

  gsap.from('.d96-mini-ribbons .d96-ribbon-card', {
    y: 12,
    duration: 0.35,
    stagger: 0.08,
    ease: 'steps(4)',
    scrollTrigger: {
      trigger: '.d96-mini-ribbons',
      start: 'top 92%',
      once: true,
    },
  });

  gsap.from('.d96-dual-ribbons .d96-ribbon-card', {
    y: 14,
    duration: 0.4,
    stagger: 0.1,
    ease: 'steps(5)',
    scrollTrigger: {
      trigger: '.d96-dual-ribbons',
      start: 'top 86%',
      once: true,
    },
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHeroCrtCanvas();
  initPolyCanvas();
  initAirlock();
  initBenchmarks();
  initInstall();
  initGsap();
});

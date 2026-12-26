import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================================
   VERIFIED DATA FROM LINGERX_BRIEF.md
   ============================================================================ */

type HeroTabKey = 'polystrata' | 'airlock' | 'memory' | 'agents';

const HERO_TABS: Record<
  HeroTabKey,
  {
    path: string;
    pill: string;
    title: string;
    desc: string;
    kv: [string, string][];
    accent: string;
  }
> = {
  polystrata: {
    path: 'lingerx://workbench/polystrata/qwen3.8-flash-next',
    pill: 'ACTIVE: PolyStrata MoE + BasinKV',
    title: 'PolyStrata 分层调度',
    desc: '热专家驻留 GPU VRAM，温专家协同系统 RAM，冷专家从 NVMe 零阻塞按需调入，消费级 12 GB 显卡跑 125B 达 45.5 tok/s。',
    kv: [
      ['旗舰模型', 'Qwen3.8-Flash-Next'],
      ['12GB 实测', '45.5 tok/s'],
      ['4090 D 峰值', '399 tok/s (DFlash2)'],
    ],
    accent: '#029cfd',
  },
  airlock: {
    path: 'lingerx://workbench/privacy-airlock/volatile-ram',
    pill: 'ACTIVE: Privacy Airlock · 0 B Hard-Lock Ready',
    title: '易失内存气闸脱敏',
    desc: '出站前在纯易失 RAM 替换密钥、内网 IP 与项目代号，原词永不落盘；一键 Air-Gap 四进程纯本地硬锁归零 0 B。',
    kv: [
      ['脱敏介质', '纯易失 RAM'],
      ['SSE 还原', '毫秒级原位还原'],
      ['Air-Gap', '0 B 公网出站'],
    ],
    accent: '#ff4785',
  },
  memory: {
    path: 'lingerx://workbench/memory-wiki/locomo-95',
    pill: 'ACTIVE: Local Markdown Knowledge Graph',
    title: 'Memory Wiki · 95.0% LoCoMo',
    desc: '每夜沉淀本机纯文本 Markdown 知识图谱，可读可 grep 可 Git 管理，跨 Claude Code / Codex / Pi / Antigravity 实时共享。',
    kv: [
      ['LoCoMo', '95.0% (#1)'],
      ['存储格式', '纯文本 Markdown'],
      ['厂商锁定', '零云端锁定'],
    ],
    accent: '#fc511f',
  },
  agents: {
    path: 'lingerx://workbench/another-me/herdr-core',
    pill: 'ACTIVE: Another Me + L1/L2 Keepalive',
    title: 'Another Me & 永不断电内核',
    desc: '夜间 Dreaming 递归自学习，安静自动化无变化 0 Token；L1 热升级保活不杀活跃 Agent，L2 断点无缝续跑。',
    kv: [
      ['安静契约', '0 Token 零打扰'],
      ['桌面热升', 'L1 保活不断线'],
      ['内存归因', '24 GB 四级防 OOM'],
    ],
    accent: '#4791ff',
  },
};

type PolyTierKey = 'gpu8' | 'gpu12' | 'gpu24' | 'm5';

interface PolyTierSpec {
  badge: string;
  heading: string;
  toks: number;
  toksLabel: string;
  dflashToks?: number;
  dflashLabel?: string;
  ctx: string;
  split: string;
  vramPct: number;
  ramPct: number;
  nvmePct: number;
  supportsDflash: boolean;
}

const POLY_TIERS: Record<PolyTierKey, PolyTierSpec> = {
  gpu8: {
    badge: 'Qwen4-35B-A3B · BasinKV Sparse',
    heading: '消费级 8 GB 显存 · 128K 长程上下文卸载',
    toks: 94,
    toksLabel: '82–94 tok/s',
    ctx: '128K BasinKV',
    split: '26% / 52% / 22%',
    vramPct: 0.26,
    ramPct: 0.52,
    nvmePct: 0.22,
    supportsDflash: false,
  },
  gpu12: {
    badge: 'Qwen3.8-Flash-Next (125B MoE)',
    heading: 'RTX 3060 12 GB + 64 GB RAM 协同路由',
    toks: 45.5,
    toksLabel: '45.5 tok/s',
    ctx: '128K BasinKV',
    split: '18% / 58% / 24%',
    vramPct: 0.18,
    ramPct: 0.58,
    nvmePct: 0.24,
    supportsDflash: false,
  },
  gpu24: {
    badge: 'RTX 4090 D 24 GB · BasinKV + DFlash2',
    heading: '24 GB 旗舰显卡 · 256K 上下文 + DFlash2 加速',
    toks: 191,
    toksLabel: '131–191 tok/s',
    dflashToks: 399,
    dflashLabel: '399 tok/s (DFlash2)',
    ctx: '256K BasinKV',
    split: '44% / 42% / 14%',
    vramPct: 0.44,
    ramPct: 0.42,
    nvmePct: 0.14,
    supportsDflash: true,
  },
  m5: {
    badge: 'Apple M5 Ultra · Unified Memory',
    heading: 'Apple M5 Ultra 统一内存直通调度',
    toks: 105,
    toksLabel: '105 tok/s',
    ctx: '256K Unified',
    split: '72% / 24% / 4%',
    vramPct: 0.72,
    ramPct: 0.24,
    nvmePct: 0.04,
    supportsDflash: false,
  },
};

type AirlockSceneKey = 'apikey' | 'intranet' | 'codename';

const AIRLOCK_SCENES: Record<
  AirlockSceneKey,
  { rawHtml: string; redactedHtml: string; restoredHtml: string; bytes: string }
> = {
  apikey: {
    rawHtml:
      '请分析生产部署脚本并轮换密钥：\nOPENAI_API_KEY=<span class="tok-secret">sk-live-9f8a2c71e4b09d3a8812</span>\nSTRIPE_SECRET=<span class="tok-secret">rk_live_51Nx9Q2mV8pL04x</span>\n同步验证回滚策略。',
    redactedHtml:
      '请分析生产部署脚本并轮换密钥：\nOPENAI_API_KEY=<span class="tok-mask">[RAM_TOK_KEY_01]</span>\nSTRIPE_SECRET=<span class="tok-mask">[RAM_TOK_KEY_02]</span>\n同步验证回滚策略。',
    restoredHtml:
      '已完成轮换脚本审计：\n1. 将 <span class="tok-restored">sk-live-9f8a2c71e4b09d3a8812</span> 迁移至 Fill-Not-Reveal 凭据金库；\n2. 为 <span class="tok-restored">rk_live_51Nx9Q2mV8pL04x</span> 启用双阶段平滑切换。',
    bytes: '1.42 KB (已脱敏)',
  },
  intranet: {
    rawHtml:
      '排查内网核心集群延迟：\n目标节点：<span class="tok-secret">10.24.8.19:5432</span>\n跳板网关：<span class="tok-secret">10.24.0.1</span>\n请生成只读诊断 SQL 与索引建议。',
    redactedHtml:
      '排查内网核心集群延迟：\n目标节点：<span class="tok-mask">[RAM_IP_NODE_A]:5432</span>\n跳板网关：<span class="tok-mask">[RAM_IP_GW_01]</span>\n请生成只读诊断 SQL 与索引建议。',
    restoredHtml:
      '诊断方案已原位还原：\npsql -h <span class="tok-restored">10.24.8.19</span> -p 5432 --read-only\n建议经由 <span class="tok-restored">10.24.0.1</span> 检查慢查询锁等待与 WAL 刷盘速率。',
    bytes: '1.18 KB (已脱敏)',
  },
  codename: {
    rawHtml:
      '整理下周评审纪要：\n项目代号：<span class="tok-secret">Project-Helios-V4</span>\n合作方账号：<span class="tok-secret">ops@helix-foundry.internal</span>\n提炼风险清单并输出 Markdown。',
    redactedHtml:
      '整理下周评审纪要：\n项目代号：<span class="tok-mask">[RAM_PROJ_ALPHA]</span>\n合作方账号：<span class="tok-mask">[RAM_EMAIL_01]</span>\n提炼风险清单并输出 Markdown。',
    restoredHtml:
      '# <span class="tok-restored">Project-Helios-V4</span> 风险评审纪要\n- 联系人：<span class="tok-restored">ops@helix-foundry.internal</span>\n- 已自动沉淀至本机 Memory Wiki (Markdown)。',
    bytes: '1.31 KB (已脱敏)',
  },
};

interface HardwareBenchmark {
  platform: 'mac' | 'nvidia';
  name: string;
  model: string;
  toks: number;
  simplex: number;
  tier: string;
}

const HARDWARE_BENCHMARKS: HardwareBenchmark[] = [
  { platform: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', toks: 41, simplex: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { platform: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', toks: 29.9, simplex: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', toks: 30, simplex: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', toks: 50, simplex: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', toks: 68, simplex: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', toks: 128.5, simplex: 58.8, tier: '≈ Claude Opus 4.6' },
];

const LOCOMO_SCORES = [
  { name: 'LingerX Memory Wiki', val: 95.0, winner: true },
  { name: 'Zep', val: 94.7, winner: false },
  { name: 'Mem0', val: 92.5, winner: false },
  { name: 'Hindsight', val: 92.0, winner: false },
  { name: 'GPT-4o-mini', val: 72.9, winner: false },
  { name: 'OpenAI Memory', val: 52.9, winner: false },
];

const LINGER_BENCH_SCORES = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, label: '55.6% (20/36)', winner: true },
  { name: 'GPT-5.6-Sol', val: 41.7, label: '41.7%', winner: false },
  { name: 'GPT-5.6-Luna', val: 22.2, label: '22.2%', winner: false },
];

type PlatformKey = 'macos' | 'windows' | 'linux' | 'mobile';

const PLATFORMS: Record<PlatformKey, { meta: string; cmd: string }> = {
  macos: {
    meta: 'macOS Apple Silicon (.dmg) · 免 sudo · 保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    meta: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash · 无需 WSL · 免 UAC',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    meta: 'Linux x64 (.tar.gz / Docker Compose) · 强制 SHA-256 校验 · 保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    meta: 'Android (.apk) + iOS TestFlight · 局域网端到端加密直连本机 Live Center',
    cmd: '# 访问 https://lingerx.oldwinter.top 获取 Android .apk 与 iOS TestFlight 邀请码\nLINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
};

/* ============================================================================
   1. HERO WORKBENCH CANVAS 2D (60fps Isolated Component Stage)
   ============================================================================ */
let activeHeroTab: HeroTabKey = 'polystrata';

function initHeroWorkbench() {
  const canvas = document.getElementById('hero-workbench-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const pathEl = document.getElementById('workbench-path');
  const pillEl = document.getElementById('wb-addon-pill');
  const titleEl = document.getElementById('wb-inspector-title');
  const descEl = document.getElementById('wb-inspector-desc');
  const kvEl = document.getElementById('wb-inspector-kv');

  const syncTabUI = (tab: HeroTabKey) => {
    activeHeroTab = tab;
    const spec = HERO_TABS[tab];
    if (pathEl) pathEl.textContent = spec.path;
    if (pillEl) pillEl.textContent = spec.pill;
    if (titleEl) titleEl.textContent = spec.title;
    if (descEl) descEl.textContent = spec.desc;
    if (kvEl) {
      kvEl.innerHTML = spec.kv
        .map(([k, v]) => `<div><span>${k}</span><strong>${v}</strong></div>`)
        .join('');
    }
    document.querySelectorAll<HTMLElement>('[data-hero-tab]').forEach((el) => {
      const match = el.dataset.heroTab === tab;
      el.classList.toggle('is-active', match);
      if (el.getAttribute('role') === 'tab') {
        el.setAttribute('aria-selected', String(match));
      }
    });
  };

  document.querySelectorAll<HTMLElement>('[data-hero-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.heroTab as HeroTabKey;
      if (key && HERO_TABS[key]) syncTabUI(key);
    });
  });

  const resizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width));
    const h = 360;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  };

  let t = 0;
  const renderFrame = () => {
    const { w, h } = resizeCanvas();
    ctx.clearRect(0, 0, w, h);

    // Subtle Storybook canvas blueprint grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 24; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const accent = HERO_TABS[activeHeroTab].accent;

    if (activeHeroTab === 'polystrata') {
      // Three stratified hardware planes + animated MoE expert packets
      const tiers = [
        { label: 'HOT · GPU VRAM (12 GB)', y: 74, color: '#ff4785', count: 6 },
        { label: 'WARM · SYSTEM RAM (64 GB)', y: 174, color: '#029cfd', count: 10 },
        { label: 'COLD · NVMe STREAMING', y: 274, color: '#4791ff', count: 8 },
      ];
      tiers.forEach((tier, idx) => {
        const boxX = 34;
        const boxW = w - 68;
        ctx.fillStyle = 'rgba(13, 16, 38, 0.85)';
        ctx.strokeStyle = idx === 0 ? 'rgba(255, 71, 133, 0.55)' : 'rgba(37, 40, 64, 0.95)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(boxX, tier.y - 26, boxW, 64, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = tier.color;
        ctx.font = '700 11px "Nunito Sans", sans-serif';
        ctx.fillText(tier.label, boxX + 16, tier.y - 6);

        const cellW = Math.min(44, (boxW - 230) / tier.count - 8);
        for (let i = 0; i < tier.count; i++) {
          const cx = boxX + 210 + i * (cellW + 8);
          const pulse = 0.45 + 0.55 * Math.sin(t * 2.4 + idx * 1.4 + i * 0.7);
          ctx.fillStyle = `${tier.color}${Math.round((0.18 + pulse * 0.55) * 255)
            .toString(16)
            .padStart(2, '0')}`;
          ctx.beginPath();
          ctx.roundRect(cx, tier.y - 10, cellW, 28, 4);
          ctx.fill();
        }
      });

      // Flowing routing particles vertically between tiers
      for (let p = 0; p < 12; p++) {
        const phase = ((t * 0.65 + p * 0.19) % 1);
        const px = 210 + ((p * 73) % Math.max(120, w - 280));
        const py = 274 - phase * 200;
        ctx.fillStyle = p % 2 === 0 ? '#029cfd' : '#ff4785';
        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (activeHeroTab === 'airlock') {
      // Left local chamber -> Central Volatile RAM Shield -> Right Cloud / Blocked
      const midX = w * 0.5;
      const midY = h * 0.5;

      // Connecting lanes
      for (let i = -2; i <= 2; i++) {
        const ly = midY + i * 38;
        ctx.strokeStyle = 'rgba(255, 71, 133, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(64, ly);
        ctx.lineTo(midX - 58, midY);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(2, 156, 253, 0.45)';
        ctx.beginPath();
        ctx.moveTo(midX + 58, midY);
        ctx.lineTo(w - 64, ly);
        ctx.stroke();

        const prog = (t * 0.55 + (i + 2) * 0.2) % 1;
        const x1 = 64 + (midX - 58 - 64) * prog;
        const y1 = ly + (midY - ly) * prog;
        ctx.fillStyle = '#ff4785';
        ctx.beginPath();
        ctx.arc(x1, y1, 3.5, 0, Math.PI * 2);
        ctx.fill();

        const x2 = midX + 58 + (w - 64 - (midX + 58)) * prog;
        const y2 = midY + (ly - midY) * prog;
        ctx.fillStyle = '#029cfd';
        ctx.beginPath();
        ctx.arc(x2, y2, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shield ring
      ctx.strokeStyle = '#ff4785';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(midX, midY, 54 + Math.sin(t * 2) * 3, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#0d1026';
      ctx.beginPath();
      ctx.arc(midX, midY, 48, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '800 12px "Nunito Sans", sans-serif';
      ctx.fillText('VOLATILE RAM', midX, midY - 4);
      ctx.fillStyle = '#029cfd';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText('0 LEAKAGE', midX, midY + 14);
      ctx.textAlign = 'left';
    } else if (activeHeroTab === 'memory') {
      // Personal Markdown Knowledge Graph radiating around central hub
      const cx = w * 0.5;
      const cy = h * 0.5;
      const nodes = [
        { label: 'Claude Code', ang: -2.4, r: 122, color: '#029cfd' },
        { label: 'Codex', ang: -0.7, r: 128, color: '#ff4785' },
        { label: 'Pi Agent', ang: 0.65, r: 120, color: '#fc511f' },
        { label: 'Antigravity', ang: 2.35, r: 126, color: '#4791ff' },
        { label: 'meetings.md', ang: 1.55, r: 112, color: '#34d399' },
        { label: 'decisions.md', ang: -1.55, r: 112, color: '#a78bfa' },
      ];
      nodes.forEach((n, idx) => {
        const nx = cx + Math.cos(n.ang + Math.sin(t * 0.4 + idx) * 0.04) * Math.min(n.r, w * 0.34);
        const ny = cy + Math.sin(n.ang + Math.sin(t * 0.4 + idx) * 0.04) * Math.min(n.r, h * 0.36);

        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(nx, ny);
        ctx.stroke();

        const pulsePos = (t * 0.45 + idx * 0.16) % 1;
        ctx.fillStyle = n.color;
        ctx.beginPath();
        ctx.arc(cx + (nx - cx) * pulsePos, cy + (ny - cy) * pulsePos, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#0d1026';
        ctx.strokeStyle = n.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(nx - 48, ny - 15, 96, 30, 15);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.font = '700 11px "Nunito Sans", sans-serif';
        ctx.fillText(n.label, nx, ny + 4);
      });

      ctx.fillStyle = '#fc511f';
      ctx.beginPath();
      ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '800 13px "Nunito Sans", sans-serif';
      ctx.fillText('95.0%', cx, cy - 2);
      ctx.font = '700 10px "Nunito Sans", sans-serif';
      ctx.fillText('LoCoMo', cx, cy + 14);
      ctx.textAlign = 'left';
    } else {
      // Another Me + L1/L2 Kernel Heartbeat Waveform
      ctx.strokeStyle = 'rgba(71, 145, 255, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(32, h * 0.5);
      ctx.lineTo(w - 32, h * 0.5);
      ctx.stroke();

      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let x = 32; x <= w - 32; x += 6) {
        const norm = (x - 32) / Math.max(1, w - 64);
        const y =
          h * 0.5 +
          Math.sin(norm * 14 - t * 3.2) * 28 * Math.sin(norm * Math.PI) +
          Math.cos(norm * 26 + t * 2) * 10;
        if (x === 32) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      const cards = [
        { x: 44, y: 42, label: 'L1 热升级保活', val: 'AGENTS ALIVE: 4/4' },
        { x: Math.max(220, w - 230), y: 42, label: 'L2 异常断点续跑', val: 'RECOVERY: 100%' },
        { x: 44, y: h - 78, label: 'Dreaming 夜间自学习', val: 'QUIET: 0 TOKEN' },
      ];
      cards.forEach((c) => {
        ctx.fillStyle = 'rgba(13, 16, 38, 0.9)';
        ctx.strokeStyle = '#252840';
        ctx.beginPath();
        ctx.roundRect(c.x, c.y, 190, 48, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.font = '700 11px "Nunito Sans", sans-serif';
        ctx.fillText(c.label, c.x + 12, c.y + 19);
        ctx.fillStyle = '#029cfd';
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.fillText(c.val, c.x + 12, c.y + 37);
      });
    }

    if (!prefersReducedMotion) {
      t += 0.02;
      requestAnimationFrame(renderFrame);
    }
  };

  renderFrame();
  window.addEventListener('resize', () => {
    if (prefersReducedMotion) renderFrame();
  });
}

/* ============================================================================
   2. POLYSTRATA MODULE (#polystrata)
   ============================================================================ */
function initPolystrata() {
  const canvas = document.getElementById('polystrata-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let currentTier: PolyTierKey = 'gpu12';
  let dflashOn = false;

  const badgeEl = document.getElementById('poly-model-badge');
  const headEl = document.getElementById('poly-tier-heading');
  const toksEl = document.getElementById('poly-toks');
  const ctxEl = document.getElementById('poly-ctx');
  const splitEl = document.getElementById('poly-split');
  const dflashInput = document.getElementById('dflash-toggle') as HTMLInputElement | null;
  const dflashWrap = document.getElementById('dflash-toggle-wrap');

  const updateTierUI = (tier: PolyTierKey) => {
    currentTier = tier;
    const spec = POLY_TIERS[tier];
    if (!spec.supportsDflash) {
      dflashOn = false;
      if (dflashInput) dflashInput.checked = false;
    }
    if (dflashWrap) {
      dflashWrap.style.opacity = spec.supportsDflash ? '1' : '0.45';
    }
    if (dflashInput) {
      dflashInput.disabled = !spec.supportsDflash;
    }

    if (badgeEl) badgeEl.textContent = spec.badge;
    if (headEl) headEl.textContent = spec.heading;
    if (toksEl) {
      toksEl.textContent = dflashOn && spec.dflashLabel ? spec.dflashLabel : spec.toksLabel;
    }
    if (ctxEl) ctxEl.textContent = spec.ctx;
    if (splitEl) splitEl.textContent = spec.split;

    document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]').forEach((btn) => {
      const active = btn.dataset.polyTier === tier;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  };

  document.querySelectorAll<HTMLButtonElement>('[data-poly-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.polyTier as PolyTierKey;
      if (k && POLY_TIERS[k]) updateTierUI(k);
    });
  });

  if (dflashInput) {
    dflashInput.addEventListener('change', () => {
      dflashOn = dflashInput.checked;
      updateTierUI(currentTier);
    });
  }

  updateTierUI('gpu12');

  let tick = 0;
  const draw = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = 300;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const spec = POLY_TIERS[currentTier];
    const speedFactor = dflashOn && spec.dflashToks ? 2.4 : Math.max(0.6, spec.toks / 90);

    // Top half: 3-tier allocation bar + animated expert nodes
    const pad = 22;
    const barW = w - pad * 2;
    const vramW = Math.round(barW * spec.vramPct);
    const ramW = Math.round(barW * spec.ramPct);
    const nvmeW = Math.max(12, barW - vramW - ramW);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 11px "Nunito Sans", sans-serif';
    ctx.fillText('POLYSTRATA 异构专家热温冷分布 (VRAM / RAM / NVMe)', pad, 26);

    const barY = 38;
    const barH = 26;
    ctx.fillStyle = '#ff4785';
    ctx.beginPath();
    ctx.roundRect(pad, barY, vramW - 3, barH, 4);
    ctx.fill();

    ctx.fillStyle = '#029cfd';
    ctx.beginPath();
    ctx.roundRect(pad + vramW, barY, ramW - 3, barH, 4);
    ctx.fill();

    ctx.fillStyle = '#4791ff';
    ctx.beginPath();
    ctx.roundRect(pad + vramW + ramW, barY, nvmeW, barH, 4);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    if (vramW > 54) ctx.fillText('VRAM', pad + 8, barY + 17);
    if (ramW > 54) ctx.fillText('RAM', pad + vramW + 8, barY + 17);
    if (nvmeW > 52) ctx.fillText('NVMe', pad + vramW + ramW + 8, barY + 17);

    // Bottom half: BasinKV Sparse Context Curve vs Dense KV OOM line
    const chartTop = 104;
    const chartBottom = 266;
    const chartH = chartBottom - chartTop;

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 11px "Nunito Sans", sans-serif';
    ctx.fillText('BASINKV 稀疏显存占用曲线 vs 传统稠密 KV Cache', pad, chartTop - 12);

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 3; i++) {
      const gy = chartTop + (chartH / 3) * i;
      ctx.beginPath();
      ctx.moveTo(pad, gy);
      ctx.lineTo(w - pad, gy);
      ctx.stroke();
    }

    // Dense KV (dashed steep curve)
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(255, 71, 133, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const x = pad + (barW * i) / 40;
      const y = chartBottom - Math.pow(i / 40, 1.35) * chartH * 0.94;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // BasinKV sparse flat-plateau curve
    ctx.strokeStyle = '#029cfd';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const x = pad + (barW * i) / 40;
      const wave = Math.sin(i * 0.45 - tick * speedFactor) * 3;
      const y = chartBottom - (0.18 + Math.log1p(i / 8) * 0.14) * chartH + wave;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Traveling token head on BasinKV curve
    const headT = (tick * 0.12 * speedFactor) % 1;
    const hx = pad + barW * headT;
    const hi = headT * 40;
    const hy =
      chartBottom -
      (0.18 + Math.log1p(hi / 8) * 0.14) * chartH +
      Math.sin(hi * 0.45 - tick * speedFactor) * 3;
    ctx.fillStyle = dflashOn ? '#fc511f' : '#029cfd';
    ctx.beginPath();
    ctx.arc(hx, hy, 5, 0, Math.PI * 2);
    ctx.fill();

    // Legend
    ctx.fillStyle = '#ff4785';
    ctx.font = '700 11px "Nunito Sans", sans-serif';
    ctx.fillText('--- 传统稠密 KV (易爆显存)', pad, h - 10);
    ctx.fillStyle = '#029cfd';
    ctx.fillText(
      `━━ BasinKV 稀疏卸载 (${spec.ctx})`,
      Math.min(pad + 178, w - 210),
      h - 10
    );

    if (!prefersReducedMotion) {
      tick += 0.04;
      requestAnimationFrame(draw);
    }
  };

  draw();
}

/* ============================================================================
   3. PRIVACY AIRLOCK MODULE (#airlock)
   ============================================================================ */
function initAirlock() {
  let scene: AirlockSceneKey = 'apikey';
  let airGapLocked = false;

  const rawEl = document.getElementById('airlock-raw');
  const redEl = document.getElementById('airlock-redacted');
  const resEl = document.getElementById('airlock-restored');
  const bytesEl = document.getElementById('airlock-bytes');
  const calloutEl = document.getElementById('airgap-callout');
  const badgeEl = document.getElementById('airgap-badge');
  const descEl = document.getElementById('airgap-desc');
  const toggleBtn = document.getElementById('airgap-toggle-btn');
  const outCard = document.getElementById('airlock-outbound-card');
  const midTitle = document.getElementById('airlock-mid-title');
  const midTag = document.getElementById('airlock-mid-tag');
  const replayBtn = document.getElementById('airlock-replay-btn');

  const renderAirlock = (animateRestore = false) => {
    const data = AIRLOCK_SCENES[scene];
    if (rawEl) rawEl.innerHTML = data.rawHtml;

    if (airGapLocked) {
      if (redEl) {
        redEl.innerHTML =
          '<span class="tok-blocked">[AIR-GAP 0 B 硬锁激活]</span>\n所有公网出站 Socket 已四进程强制断开。\n当前载荷直接路由至 127.0.0.1 PolyStrata 本地推理引擎，公网字节严格 0 B。';
      }
      if (resEl) {
        resEl.innerHTML =
          '本地 PolyStrata 已离线完成响应（0 B 公网出站）：\n' + data.restoredHtml;
      }
      if (bytesEl) {
        bytesEl.textContent = '0 B (硬锁离线)';
        bytesEl.classList.add('is-zero');
      }
      if (midTitle) midTitle.textContent = '02 · 公网出站通道（已熔断）';
      if (midTag) {
        midTag.textContent = '0 B 硬阻断';
        midTag.className = 'cb-tag tag-blocked';
      }
    } else {
      if (redEl) redEl.innerHTML = data.redactedHtml;
      if (resEl) {
        if (animateRestore && !prefersReducedMotion) {
          resEl.innerHTML = 'SSE 流式接收中 · 正在通过易失 RAM 映射表原位还原...';
          window.setTimeout(() => {
            if (!airGapLocked && resEl) resEl.innerHTML = data.restoredHtml;
          }, 340);
        } else {
          resEl.innerHTML = data.restoredHtml;
        }
      }
      if (bytesEl) {
        bytesEl.textContent = data.bytes;
        bytesEl.classList.remove('is-zero');
      }
      if (midTitle) midTitle.textContent = '02 · 易失 RAM 脱敏载荷（出站）';
      if (midTag) {
        midTag.textContent = '零原词泄露';
        midTag.className = 'cb-tag tag-safe';
      }
    }

    calloutEl?.classList.toggle('is-locked', airGapLocked);
    outCard?.classList.toggle('is-blocked', airGapLocked);
    if (badgeEl) {
      badgeEl.textContent = airGapLocked ? '已锁定：Air-Gap 0 B 纯本地' : '当前：易失 RAM 脱敏放行';
    }
    if (descEl) {
      descEl.innerHTML = airGapLocked
        ? '四进程纯本地离线模式运行中，全部公网出站通道已硬阻断归零 <strong>0 B</strong>。'
        : '开启后将强制锁定四进程纯本地离线模式，所有公网出站通道立即断开并归零 <strong>0 B</strong>，由 PolyStrata 本地模型接管全部推理。';
    }
    if (toggleBtn) {
      toggleBtn.textContent = airGapLocked ? '解除 Air-Gap 硬锁' : '开启 Air-Gap 0 B 硬锁';
      toggleBtn.classList.toggle('is-locked', airGapLocked);
      toggleBtn.setAttribute('aria-pressed', String(airGapLocked));
    }

    document.querySelectorAll<HTMLElement>('#airlock-audit-grid .audit-row').forEach((row) => {
      const isCloud = row.dataset.channel === 'cloud';
      row.classList.toggle('is-severed', airGapLocked && isCloud);
      const stateEl = row.querySelector<HTMLElement>('.audit-state');
      if (stateEl) {
        stateEl.textContent = airGapLocked
          ? stateEl.dataset.stateLock || ''
          : stateEl.dataset.stateOpen || '';
      }
    });
  };

  document.querySelectorAll<HTMLButtonElement>('[data-airlock-scene]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.airlockScene as AirlockSceneKey;
      if (!key || !AIRLOCK_SCENES[key]) return;
      scene = key;
      document.querySelectorAll<HTMLButtonElement>('[data-airlock-scene]').forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderAirlock(true);
    });
  });

  toggleBtn?.addEventListener('click', () => {
    airGapLocked = !airGapLocked;
    renderAirlock(false);
  });

  replayBtn?.addEventListener('click', () => renderAirlock(true));

  renderAirlock(false);
}

/* ============================================================================
   4. MEMORY RELIEF INTERACTION (#memory)
   ============================================================================ */
function initMemoryRelief() {
  const btn = document.getElementById('mem-relief-btn');
  const note = document.getElementById('mem-relief-note');
  let relieved = false;

  btn?.addEventListener('click', () => {
    relieved = !relieved;
    document.querySelectorAll<HTMLElement>('#mem-bars .mem-fill').forEach((bar) => {
      const target = relieved ? bar.dataset.relief : bar.dataset.base;
      if (target) bar.style.width = `${target}%`;
    });
    document.querySelectorAll<HTMLElement>('#mem-bars .mem-gb').forEach((gb) => {
      const target = relieved ? gb.dataset.relief : gb.dataset.base;
      if (target) gb.textContent = target;
    });
    if (btn) btn.textContent = relieved ? '恢复压测负载' : '一键安全减压';
    if (note) {
      note.textContent = relieved
        ? '已安全回收 4.9 GB 闲置缓存与冷页，系统安全余量提升至 8.2 GB，活跃 Agent 进程零中断。'
        : '精准透视四级进程内存占用，安全回收闲置缓存并防止 OOM，绝不误杀活跃中的 Agent 进程。';
    }
  });
}

/* ============================================================================
   5. BENCHMARKS MODULE (#benchmarks)
   ============================================================================ */
function initBenchmarks() {
  const hwGrid = document.getElementById('hw-grid');
  const locomoEl = document.getElementById('locomo-chart');
  const lingerEl = document.getElementById('linger-bench-chart');

  const renderHardware = (filter: 'all' | 'mac' | 'nvidia') => {
    if (!hwGrid) return;
    const list =
      filter === 'all'
        ? HARDWARE_BENCHMARKS
        : HARDWARE_BENCHMARKS.filter((item) => item.platform === filter);

    hwGrid.innerHTML = list
      .map((item) => {
        const pct = Math.min(100, Math.round((item.toks / 135) * 100));
        return `
          <article class="hw-card">
            <div class="hw-card-top">
              <span class="hw-name">${item.name}</span>
              <span class="hw-tier-tag">${item.tier}</span>
            </div>
            <div class="hw-model">${item.model}</div>
            <div class="hw-stats-row">
              <span class="hw-toks">${item.toks} tok/s</span>
              <span class="hw-simplex">SimplexAI ${item.simplex}</span>
            </div>
            <div class="hw-bar-track">
              <div class="hw-bar-fill" data-width="${pct}"></div>
            </div>
          </article>
        `;
      })
      .join('');

    hwGrid.querySelectorAll<HTMLElement>('.hw-bar-fill').forEach((fill, idx) => {
      const w = fill.dataset.width || '0';
      if (prefersReducedMotion) {
        fill.style.width = `${w}%`;
      } else {
        gsap.fromTo(
          fill,
          { width: '0%' },
          { width: `${w}%`, duration: 0.65, delay: idx * 0.05, ease: 'power2.out' }
        );
      }
    });
  };

  document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = (btn.dataset.hwFilter as 'all' | 'mac' | 'nvidia') || 'all';
      document.querySelectorAll<HTMLButtonElement>('[data-hw-filter]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderHardware(filter);
    });
  });

  if (locomoEl) {
    locomoEl.innerHTML = LOCOMO_SCORES.map(
      (s) => `
      <div class="bar-item">
        <div class="bar-item-head">
          <span class="bar-item-name ${s.winner ? 'is-winner' : ''}">${s.name}</span>
          <span class="bar-item-val">${s.val.toFixed(1)}%</span>
        </div>
        <div class="bar-item-track">
          <div class="bar-item-fill ${s.winner ? 'is-winner' : ''}" style="width: ${s.val}%"></div>
        </div>
      </div>
    `
    ).join('');
  }

  if (lingerEl) {
    lingerEl.innerHTML = LINGER_BENCH_SCORES.map(
      (s) => `
      <div class="bar-item">
        <div class="bar-item-head">
          <span class="bar-item-name ${s.winner ? 'is-winner' : ''}">${s.name}</span>
          <span class="bar-item-val">${s.label}</span>
        </div>
        <div class="bar-item-track">
          <div class="bar-item-fill ${s.winner ? 'is-winner' : ''}" style="width: ${s.val}%"></div>
        </div>
      </div>
    `
    ).join('');
  }

  renderHardware('all');
}

/* ============================================================================
   6. INSTALL + ED25519 DRY-RUN + SHA-256 APPROVAL (#install)
   ============================================================================ */
function initInstallAndApproval() {
  let platform: PlatformKey = 'macos';

  const metaEl = document.getElementById('install-platform-meta');
  const cmdEl = document.getElementById('install-cmd-text');
  const copyBtn = document.getElementById('install-copy-btn');
  const heroCopyBtn = document.getElementById('hero-copy-cmd');
  const heroCopyStatus = document.getElementById('hero-copy-status');

  const copyText = async (text: string, onDone: () => void) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for non-HTTPS local preview
    }
    onDone();
  };

  heroCopyBtn?.addEventListener('click', () => {
    const cmd = heroCopyBtn.dataset.cmd || PLATFORMS.macos.cmd;
    copyText(cmd, () => {
      if (heroCopyStatus) {
        heroCopyStatus.textContent = '已复制 ✓';
        window.setTimeout(() => {
          heroCopyStatus.textContent = '复制';
        }, 1600);
      }
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-platform]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.platform as PlatformKey;
      if (!p || !PLATFORMS[p]) return;
      platform = p;
      document.querySelectorAll<HTMLButtonElement>('[data-platform]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      if (metaEl) metaEl.textContent = PLATFORMS[p].meta;
      if (cmdEl) cmdEl.textContent = PLATFORMS[p].cmd;
    });
  });

  copyBtn?.addEventListener('click', () => {
    copyText(PLATFORMS[platform].cmd, () => {
      copyBtn.textContent = '已复制 ✓';
      window.setTimeout(() => {
        copyBtn.textContent = '复制命令';
      }, 1500);
    });
  });

  // LINGERX_DRY_RUN=1 Ed25519 Fail-Closed verification playback
  const dryRunBtn = document.getElementById('run-dryrun-btn');
  const terminalEl = document.getElementById('dryrun-terminal');
  let dryRunTimer: number[] = [];

  dryRunBtn?.addEventListener('click', () => {
    dryRunTimer.forEach((id) => window.clearTimeout(id));
    dryRunTimer = [];
    if (!terminalEl) return;

    const lines = [
      { cls: 'term-dim', text: '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh' },
      { cls: 'term-dim', text: '[preflight] 检测本地目录 ~/.lingerx · 保留用户配置 · 无需 sudo / UAC' },
      { cls: 'term-sky', text: '[edge] Cloudflare Worker 获取 v0.13.0 清单与 .sig 签名文件...' },
      { cls: 'term-sky', text: '[ed25519] 固定公钥指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: 'term-ok', text: '[sha256] 二进制校验和匹配 · 0 字节偏差' },
      { cls: 'term-ok', text: '[PASS] Fail-Closed 验签通过 · DRY_RUN 模式未写入磁盘，移除环境变量即可安装。' },
    ];

    terminalEl.innerHTML = '';
    lines.forEach((line, idx) => {
      const delay = prefersReducedMotion ? 0 : idx * 220;
      const id = window.setTimeout(() => {
        const div = document.createElement('div');
        div.className = `term-line ${line.cls}`;
        div.textContent = line.text;
        terminalEl.appendChild(div);
      }, delay);
      dryRunTimer.push(id);
    });
  });

  // SHA-256 Payload Hash-Lock Approval Card
  const card = document.getElementById('sha-approval-card');
  const statusBadge = document.getElementById('sha-status-badge');
  const payloadDisplay = document.getElementById('sha-payload-display');
  const expectedHashEl = document.getElementById('sha-expected-hash');
  const actualHashEl = document.getElementById('sha-actual-hash');
  const resultBanner = document.getElementById('sha-result-banner');
  const approveBtn = document.getElementById('sha-approve-btn');
  const tamperBtn = document.getElementById('sha-tamper-btn');
  const resetBtn = document.getElementById('sha-reset-btn');

  const CLEAN_PAYLOAD = `{
  "action": "git.push.release_notes",
  "target": "oldwinter/linger@v0.13.0",
  "airlock_redacted": true,
  "secrets_leaked": 0
}`;

  const TAMPERED_PAYLOAD = `{
  "action": "git.push.release_notes",
  "target": "oldwinter/linger@v0.13.1",
  "airlock_redacted": true,
  "secrets_leaked": 0
}`;

  const CLEAN_HASH = '8f4e2a9c1b7d05e3a4c8f192d06e7b31a9c2e54f8d10b7c3e6a294f01d8c5e7a';
  const TAMPERED_HASH = 'd91b7c04e2a8f63150bc9d4e72a18f6c3e05b9d27a41c8e3f602a9b4c1d7e53f';

  let tampered = false;

  const setShaState = (mode: 'idle' | 'approved' | 'tripped') => {
    card?.classList.remove('is-approved', 'is-tripped');
    if (mode === 'approved') card?.classList.add('is-approved');
    if (mode === 'tripped') card?.classList.add('is-tripped');

    if (expectedHashEl) expectedHashEl.textContent = CLEAN_HASH;
    if (actualHashEl) actualHashEl.textContent = tampered ? TAMPERED_HASH : CLEAN_HASH;
    if (payloadDisplay) payloadDisplay.textContent = tampered ? TAMPERED_PAYLOAD : CLEAN_PAYLOAD;

    if (statusBadge) {
      statusBadge.textContent =
        mode === 'approved'
          ? '已核验放行 · SHA-256 MATCH'
          : mode === 'tripped'
            ? '已熔断拦截 · 1-BYTE TAMPER DETECTED'
            : '待人工审批 · HASH LOCKED';
    }
    if (resultBanner) {
      resultBanner.textContent =
        mode === 'approved'
          ? '✓ 实测载荷 SHA-256 与人工批准摘要完全一致，已签发一次性外发令牌。'
          : mode === 'tripped'
            ? '⛔ 检测到 target 字段 1 字节篡改（0 → 1），SHA-256 哈希锁立即熔断，外发操作已永久作废！'
            : '哈希比对一致：点击「批准放行」或点击「模拟 1 字节篡改」观察熔断机制。';
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      setShaState('tripped');
    } else {
      setShaState('approved');
    }
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    setShaState('tripped');
  });

  resetBtn?.addEventListener('click', () => {
    tampered = false;
    setShaState('idle');
  });

  setShaState('idle');
}

/* ============================================================================
   7. NAV, STICKY SPY, SUBSCRIBE FORM & GSAP SCROLL CHOREOGRAPHY
   ============================================================================ */
function initNavigationAndMotion() {
  // Mobile menu toggle
  const menuBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');
  menuBtn?.addEventListener('click', () => {
    if (!drawer) return;
    const isHidden = drawer.hasAttribute('hidden');
    if (isHidden) {
      drawer.removeAttribute('hidden');
      menuBtn.setAttribute('aria-expanded', 'true');
    } else {
      drawer.setAttribute('hidden', '');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });
  drawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      drawer.setAttribute('hidden', '');
      menuBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  // Footer subscribe feedback
  const form = document.getElementById('footer-subscribe-form');
  const emailInput = document.getElementById('subscribe-email') as HTMLInputElement | null;
  const feedback = document.getElementById('subscribe-feedback');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = emailInput?.value.trim() || '';
    if (!feedback) return;
    if (!val || !val.includes('@')) {
      feedback.textContent = '请输入有效邮箱地址以接收版本发布校验摘要。';
      return;
    }
    feedback.textContent = `已登记 ${val} 的 LingerX 发行通知（本地静态演示，无数据上传）。`;
    if (emailInput) emailInput.value = '';
  });

  // Sticky section spy
  const sections = ['polystrata', 'airlock', 'memory', 'benchmarks', 'install'];
  sections.forEach((id) => {
    const sec = document.getElementById(id);
    if (!sec) return;
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 42%',
      end: 'bottom 42%',
      onToggle: (self) => {
        if (!self.isActive) return;
        document.querySelectorAll<HTMLElement>('.sticky-link').forEach((link) => {
          link.classList.toggle('is-active', link.dataset.spy === id);
        });
      },
    });
  });

  if (prefersReducedMotion) return;

  // Subtle card lift-in choreography (never hiding whole <section> elements!)
  gsap.utils.toArray<HTMLElement>('.addon-card, .concept-card, .chart-card').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 18 },
      {
        y: 0,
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

document.addEventListener('DOMContentLoaded', () => {
  initHeroWorkbench();
  initPolystrata();
  initAirlock();
  initMemoryRelief();
  initBenchmarks();
  initInstallAndApproval();
  initNavigationAndMotion();
});

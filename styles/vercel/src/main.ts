import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================================
 * 1. MOBILE NAV
 * ========================================================================= */
function initNav(): void {
  const btn = document.getElementById('vcMenuBtn');
  const nav = document.getElementById('vcMobileNav');
  if (!btn || !nav) return;

  btn.addEventListener('click', () => {
    const open = !nav.hidden;
    nav.hidden = open;
    btn.setAttribute('aria-expanded', String(!open));
  });
  nav.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      nav.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* =========================================================================
 * 2. HERO 60FPS CANVAS 2D — VERCEL 3-PAIR ATMOSPHERIC MESH + BLUEPRINT GRID
 *    Develop (#007cf0 -> #00dfd8) · Preview (#7928ca -> #ff0080) · Ship (#ff4d4d -> #f9cb28)
 * ========================================================================= */
function initHeroMesh(): void {
  const canvas = document.getElementById('vcHeroMeshCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, r.width);
    h = Math.max(1, r.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let t = 0.8;
  const draw = (time: number) => {
    ctx.clearRect(0, 0, w, h);

    // 1. Geist 1px architectural blueprint grid
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.045)';
    ctx.lineWidth = 1;
    const cols = w < 640 ? 6 : 12;
    const cellW = w / cols;
    for (let i = 1; i < cols; i++) {
      const x = Math.round(i * cellW) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    const rowH = 72;
    for (let y = rowH; y < h; y += rowH) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
      ctx.stroke();
    }

    // 2. Luminous 3-pair atmospheric mesh clouds (soft top/bottom radiant aura, crisp center legibility)
    const blobs = [
      // Develop pair (blue -> teal)
      { x: w * (0.2 + Math.sin(time * 0.45) * 0.06), y: h * 0.16, r: Math.max(w, h) * 0.34, c: 'rgba(0, 124, 240, 0.22)' },
      { x: w * (0.36 + Math.cos(time * 0.4) * 0.06), y: h * 0.24, r: Math.max(w, h) * 0.28, c: 'rgba(0, 223, 216, 0.22)' },
      // Preview pair (violet -> pink)
      { x: w * (0.56 + Math.sin(time * 0.5 + 1.2) * 0.06), y: h * 0.18, r: Math.max(w, h) * 0.32, c: 'rgba(121, 40, 202, 0.18)' },
      { x: w * (0.72 + Math.cos(time * 0.48) * 0.05), y: h * 0.26, r: Math.max(w, h) * 0.28, c: 'rgba(255, 0, 128, 0.18)' },
      // Ship pair (coral -> amber)
      { x: w * (0.84 + Math.sin(time * 0.42 + 2.4) * 0.05), y: h * 0.54, r: Math.max(w, h) * 0.26, c: 'rgba(255, 77, 77, 0.16)' },
      { x: w * (0.16 + Math.cos(time * 0.38 + 1.8) * 0.05), y: h * 0.58, r: Math.max(w, h) * 0.26, c: 'rgba(249, 203, 40, 0.22)' },
    ];

    for (const b of blobs) {
      const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      grad.addColorStop(0, b.c);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Crisp geometric Vercel prism wireframe centered behind headline
    const cx = w * 0.5;
    const cy = h * 0.38;
    const size = Math.min(w * 0.24, 175);
    const pulse = 1 + Math.sin(time * 0.9) * 0.025;
    const s = size * pulse;

    ctx.save();
    ctx.translate(cx, cy);
    const triGrad = ctx.createLinearGradient(-s, -s, s, s);
    triGrad.addColorStop(0, 'rgba(0, 124, 240, 0.32)');
    triGrad.addColorStop(0.5, 'rgba(255, 0, 128, 0.28)');
    triGrad.addColorStop(1, 'rgba(249, 203, 40, 0.34)');

    ctx.strokeStyle = triGrad;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.85);
    ctx.lineTo(s * 0.95, s * 0.72);
    ctx.lineTo(-s * 0.95, s * 0.72);
    ctx.closePath();
    ctx.stroke();

    // Inner nested prism
    ctx.strokeStyle = 'rgba(23, 23, 23, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.52);
    ctx.lineTo(s * 0.58, s * 0.44);
    ctx.lineTo(-s * 0.58, s * 0.44);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  };

  draw(t);
  if (!prefersReducedMotion) {
    const loop = () => {
      t += 0.015;
      draw(t);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}

/* =========================================================================
 * 3. MODULE 1: POLYSTRATA + BASINKV LIVE COMPUTE ROUTER (#polystrata)
 * ========================================================================= */
const VC_TIERS: Record<
  string,
  {
    tag: string;
    base: number;
    boost?: number;
    sub: string;
    boostSub?: string;
    vram: [number, string];
    ram: [number, string];
    nvme: [number, string];
    dflash: boolean;
    log: (boosted: boolean) => string;
  }
> = {
  '8gb': {
    tag: 'QWEN4-35B-A3B · 128K BASINKV SPARSE',
    base: 88.0,
    sub: '消费级 8 GB 显存跑 Qwen4-35B-A3B：实测 82–94 tok/s @ 128K。',
    vram: [72, '72% · 6.8 GB'],
    ram: [22, '22% · 14.4 GB'],
    nvme: [6, '6% · 0-STALL'],
    dflash: false,
    log: () =>
      `engine    polystrata-moe v0.13.0\nmodel     Qwen4-35B-A3B (8 GB VRAM)\ncontext   128K BasinKV sparse offload\nhot_gpu   72% | warm_ram 22% | cold_nvme 6%\nstatus    ready · 82–94 tok/s · ¥0.00`,
  },
  '12gb': {
    tag: 'QWEN3.8-FLASH-NEXT 125B · RTX 3060 12 GB + 64 GB RAM',
    base: 45.5,
    sub: '12 GB 显卡协同 64 GB RAM 稳跑 125B Claude 级模型：实测 45.5 tok/s。',
    vram: [48, '48% · 11.4 GB'],
    ram: [38, '38% · 46.2 GB'],
    nvme: [14, '14% · DEMAND'],
    dflash: false,
    log: () =>
      `engine    polystrata-moe v0.13.0\nmodel     Qwen3.8-Flash-Next (125B)\nhardware  RTX 3060 12 GB + 64 GB RAM\nhot_gpu   48% | warm_ram 38% | cold_nvme 14%\nstatus    ready · 45.5 tok/s · Claude-class`,
  },
  '24gb': {
    tag: 'RTX 4090 D 24 GB · BASINKV 256K + DFLASH2',
    base: 191.0,
    boost: 399.0,
    sub: 'RTX 4090 D 24 GB 稳跑 131–191 tok/s @ 256K（可开启 DFlash2）。',
    boostSub: '已启用 DFlash2 投机解码：RTX 4090 D 24 GB @ 256K 峰值 399 tok/s。',
    vram: [86, '86% · 22.4 GB'],
    ram: [11, '11% · 18.6 GB'],
    nvme: [3, '3% · ARCHIVE'],
    dflash: true,
    log: (boosted) =>
      `engine    polystrata-moe + ${boosted ? 'DFlash2 ON' : 'BasinKV'}\nhardware  RTX 4090 D 24 GB + 64 GB RAM\ncontext   256K sparse KV-cache\nspeed     ${boosted ? '399.0 tok/s (speculative peak)' : '131–191 tok/s @ 256K'}\nstatus    ready · zero cloud token tax`,
  },
  'm5': {
    tag: 'APPLE M5 ULTRA · UNIFIED MEMORY @ 256K',
    base: 105.0,
    sub: 'Apple M5 Ultra 统一内存架构稳定 105 tok/s @ 256K。',
    vram: [80, '80% · UNIFIED'],
    ram: [18, '18% · METAL'],
    nvme: [2, '2% · APFS'],
    dflash: false,
    log: () =>
      `engine    polystrata-metal v0.13.0\nhardware  Apple M5 Ultra Unified Memory\ncontext   256K BasinKV sparse offload\nhot_gpu   80% | warm_ram 18% | cold_nvme 2%\nstatus    ready · 105.0 tok/s · ¥0.00`,
  },
};

function initPoly(): void {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-vc-tier]'));
  const toggle = document.getElementById('vcDflashToggle') as HTMLInputElement | null;
  const wrap = document.getElementById('vcDflashWrap');
  const tagEl = document.getElementById('vcPolyTag');
  const tokEl = document.getElementById('vcTokNum');
  const subEl = document.getElementById('vcTokSub');
  const logEl = document.getElementById('vcTelemetryPre');
  const vramTxt = document.getElementById('vcVramTxt');
  const ramTxt = document.getElementById('vcRamTxt');
  const nvmeTxt = document.getElementById('vcNvmeTxt');
  const vramBar = document.getElementById('vcVramBar');
  const ramBar = document.getElementById('vcRamBar');
  const nvmeBar = document.getElementById('vcNvmeBar');
  const canvas = document.getElementById('vcPolyCanvas') as HTMLCanvasElement | null;

  let active = '8gb';
  let dflashOn = false;
  const animVal = { n: 88.0 };

  const apply = (id: string) => {
    active = id;
    const t = VC_TIERS[id] || VC_TIERS['8gb'];
    tabs.forEach((b) => {
      const act = b.dataset.vcTier === id;
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', String(act));
    });

    if (toggle && wrap) {
      toggle.disabled = !t.dflash;
      wrap.classList.toggle('is-disabled', !t.dflash);
      if (!t.dflash) {
        toggle.checked = false;
        dflashOn = false;
      } else {
        toggle.checked = dflashOn;
      }
    }

    const boosted = t.dflash && dflashOn;
    const speed = boosted && t.boost ? t.boost : t.base;

    if (tagEl) tagEl.textContent = t.tag;
    if (subEl) subEl.textContent = boosted && t.boostSub ? t.boostSub : t.sub;
    if (logEl) logEl.textContent = t.log(boosted);
    if (vramTxt) vramTxt.textContent = t.vram[1];
    if (ramTxt) ramTxt.textContent = t.ram[1];
    if (nvmeTxt) nvmeTxt.textContent = t.nvme[1];
    if (vramBar) vramBar.style.width = `${t.vram[0]}%`;
    if (ramBar) ramBar.style.width = `${t.ram[0]}%`;
    if (nvmeBar) nvmeBar.style.width = `${t.nvme[0]}%`;

    if (tokEl) {
      if (prefersReducedMotion) {
        animVal.n = speed;
        tokEl.textContent = speed.toFixed(1);
      } else {
        gsap.to(animVal, {
          n: speed,
          duration: 0.5,
          ease: 'power2.out',
          onUpdate: () => {
            tokEl.textContent = animVal.n.toFixed(1);
          },
        });
      }
    }
  };

  tabs.forEach((b) => {
    b.addEventListener('click', () => {
      const k = b.dataset.vcTier || '8gb';
      if (k === '24gb') dflashOn = true;
      apply(k);
    });
  });

  toggle?.addEventListener('change', () => {
    dflashOn = toggle.checked;
    apply(active);
  });

  apply('8gb');

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, r.width);
    h = Math.max(1, r.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  let tick = 0;
  const draw = () => {
    const tier = VC_TIERS[active];
    ctx.clearRect(0, 0, w, h);

    // Subtle Geist dot grid
    ctx.fillStyle = '#e0e0e0';
    for (let x = 18; x < w; x += 22) {
      for (let y = 18; y < h; y += 22) {
        ctx.fillRect(x, y, 1.2, 1.2);
      }
    }

    // 3 Active Compute Lanes (Vercel blue / violet / teal)
    const lanes = [
      { y: h * 0.22, pct: tier.vram[0], color: '#0070f3', label: 'HOT · GPU VRAM' },
      { y: h * 0.45, pct: tier.ram[0], color: '#7928ca', label: 'WARM · SYS RAM' },
      { y: h * 0.68, pct: tier.nvme[0], color: '#29bc9b', label: 'COLD · NVME' },
    ];

    lanes.forEach((lane, idx) => {
      ctx.strokeStyle = '#e6e6e6';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(16, lane.y);
      ctx.lineTo(w - 16, lane.y);
      ctx.stroke();

      ctx.fillStyle = '#666666';
      ctx.font = '400 10px "JetBrains Mono", monospace';
      ctx.fillText(lane.label, 16, lane.y - 10);

      const n = Math.max(2, Math.round(lane.pct / 15));
      const spd = dflashOn && idx === 0 ? 2.5 : 1.15 - idx * 0.25;
      for (let i = 0; i < n; i++) {
        const u = (tick * 0.0085 * spd + i / n + idx * 0.23) % 1;
        const bx = 18 + u * (w - 66);
        ctx.fillStyle = lane.color;
        ctx.beginPath();
        ctx.roundRect(bx, lane.y - 7, 30, 14, 4);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '500 9px "JetBrains Mono", monospace';
        ctx.fillText(`E${idx * 6 + i + 1}`, bx + 7, lane.y + 3);
      }
    });

    // BasinKV curve at bottom
    const baseY = h * 0.92;
    const amp = h * 0.14;
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const u = i / 48;
      const x = 16 + u * (w - 32);
      const uCurve = Math.pow(Math.abs(u - 0.5) * 2, 2.1);
      const ripple = Math.sin(u * 12 + tick * 0.055) * 0.06;
      const y = baseY - (0.14 + uCurve * 0.8 + ripple) * amp;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#171717';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = '#171717';
    ctx.font = '400 10px "JetBrains Mono", monospace';
    ctx.fillText(`BASINKV SPARSE KV · ${active === '24gb' || active === 'm5' ? '256K' : '128K'} WINDOW`, 16, h - 6);
  };

  draw();
  if (!prefersReducedMotion) {
    const loop = () => {
      tick += 1;
      draw();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}

/* =========================================================================
 * 4. MODULE 2: PRIVACY AIRLOCK SANDBOX + AIR-GAP 0 B LOCK (#airlock)
 * ========================================================================= */
const VC_SCENARIOS: Record<
  string,
  {
    raw: string;
    pairs: Array<[string, string]>;
    masked: string;
    sse: string;
    local: string;
    bytes: string;
  }
> = {
  apikey: {
    raw: '审计网关回调签名，使用生产密钥 <span class="vc-tag-secret">sk_live_lx98f2a4c7d019e3</span> 生成修复 PR 并写入本机 Wiki。',
    pairs: [['sk_live_lx98f2a4c7d019e3', '{{RAM_KEY_01}}']],
    masked: '审计网关回调签名，使用生产密钥 <span class="vc-tag-token">{{RAM_KEY_01}}</span> 生成修复 PR 并写入本机 Wiki。',
    sse: 'SSE 0.4ms 原位还原：已生成签名修复 diff，建议通过 Fill-Not-Reveal 金库代填 sk_live_lx98f2a4c7d019e3。',
    local: 'Air-Gap 0 B 本地推理：PolyStrata 本地引擎已输出签名修复 PR，公网出站字节严格归零（0 B）。',
    bytes: '1.42 KB',
  },
  ip: {
    raw: '诊断内网核心库 <span class="vc-tag-secret">10.24.8.19</span> 到备库 <span class="vc-tag-secret">10.24.8.23</span> 的复制延迟与慢查询。',
    pairs: [
      ['10.24.8.19', '{{RAM_IP_01}}'],
      ['10.24.8.23', '{{RAM_IP_02}}'],
    ],
    masked: '诊断内网核心库 <span class="vc-tag-token">{{RAM_IP_01}}</span> 到备库 <span class="vc-tag-token">{{RAM_IP_02}}</span> 的复制延迟与慢查询。',
    sse: 'SSE 0.3ms 原位还原：已定位 10.24.8.19 → 10.24.8.23 WAL 堆积，建议启用压缩并调优同步槽参数。',
    local: 'Air-Gap 0 B 本地推理：已在纯本地完成 10.24.8.19 慢查询根因分析，四进程全程离线。',
    bytes: '1.16 KB',
  },
  codename: {
    raw: '整理未公开项目 <span class="vc-tag-secret">Project-Helios-Q4</span> 本周架构评审结论，同步至所有本地 Agent 记忆。',
    pairs: [['Project-Helios-Q4', '{{RAM_PROJ_01}}']],
    masked: '整理未公开项目 <span class="vc-tag-token">{{RAM_PROJ_01}}</span> 本周架构评审结论，同步至所有本地 Agent 记忆。',
    sse: 'SSE 0.5ms 原位还原：已将 Project-Helios-Q4 架构结论写入 ~/.lingerx/wiki/helios.md，全员即时共享。',
    local: 'Air-Gap 0 B 本地推理：已在离线状态下完成 Project-Helios-Q4 纯文本知识图谱归档（0 B Outbound）。',
    bytes: '1.28 KB',
  },
};

function initAirlock(): void {
  const stage = document.getElementById('vcAirlockStage');
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-vc-scen]'));
  const airgapBtn = document.getElementById('vcAirgapBtn');
  const airgapTxt = document.getElementById('vcAirgapTxt');
  const egressBytes = document.getElementById('vcEgressBytes');
  const rawEl = document.getElementById('vcRawPrompt');
  const mapEl = document.getElementById('vcVaultMap');
  const maskedEl = document.getElementById('vcMaskedPrompt');
  const sseEl = document.getElementById('vcSseOut');
  const replayBtn = document.getElementById('vcReplayBtn');
  const gateState = document.getElementById('vcGateState');
  const gateSymbol = document.getElementById('vcGateSymbol');
  const gateDesc = document.getElementById('vcGateDesc');
  const wireTitle = document.getElementById('vcWireTitle');
  const wireChip = document.getElementById('vcWireChip');
  const sseHead = document.getElementById('vcSseHead');
  const proxyLine = document.getElementById('vcProxyLine');

  let cur = 'apikey';
  let airgap = false;
  let timer: number | null = null;

  const stream = (txt: string) => {
    if (!sseEl) return;
    if (timer) window.clearInterval(timer);
    if (prefersReducedMotion) {
      sseEl.textContent = txt;
      return;
    }
    sseEl.textContent = '';
    let i = 0;
    timer = window.setInterval(() => {
      i += 3;
      sseEl.textContent = txt.slice(0, i);
      if (i >= txt.length && timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }, 18);
  };

  const render = () => {
    const s = VC_SCENARIOS[cur];
    tabs.forEach((b) => {
      const act = b.dataset.vcScen === cur;
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', String(act));
    });

    if (stage) stage.setAttribute('data-airgap', String(airgap));
    if (airgapBtn) airgapBtn.setAttribute('aria-pressed', String(airgap));
    if (airgapTxt) airgapTxt.textContent = airgap ? '已锁定：Air-Gap 0 B 纯本地' : '开启 Air-Gap 0 B 硬锁';
    if (egressBytes) egressBytes.textContent = airgap ? 'EGRESS: 0 B (ALL PUBLIC BLOCKED)' : `EGRESS: ${s.bytes} (REDACTED ONLY)`;
    if (rawEl) rawEl.innerHTML = s.raw;
    if (mapEl) {
      mapEl.innerHTML = s.pairs
        .map(([k, v]) => `<div class="vc-map-line"><span class="vc-tag-secret">${k}</span><span>→</span><span class="vc-tag-token">${v}</span></div>`)
        .join('');
    }
    if (gateState) gateState.textContent = airgap ? '0 B LOCKED' : 'SCRUBBING';
    if (gateSymbol) gateSymbol.textContent = airgap ? '✕' : '⇄';
    if (gateDesc) gateDesc.textContent = airgap ? 'AIR-GAPPED' : 'SSE RESTORE';
    if (wireTitle) wireTitle.textContent = airgap ? 'PUBLIC EGRESS · 已硬切断' : 'CLOUD WIRE · 仅安全占位符';
    if (wireChip) {
      wireChip.textContent = airgap ? '0 B BLOCKED' : '0 SECRET LEAK';
      wireChip.className = `vc-chip ${airgap ? 'vc-chip--red' : 'vc-chip--cyan'}`;
    }
    if (sseHead) sseHead.textContent = airgap ? '四进程纯本地引擎输出' : 'SSE 毫秒级原位还原';
    if (proxyLine) proxyLine.textContent = airgap ? '公网硬阻断 · 0 B' : `易失脱敏代理 · ${s.bytes}`;
    if (maskedEl) {
      maskedEl.innerHTML = airgap
        ? '<span class="vc-tag-secret">AIRGAP_0B_ENFORCED</span> 所有公网出站已硬阻断（0 B），请求已路由至本机 PolyStrata 引擎。'
        : s.masked;
    }

    stream(airgap ? s.local : s.sse);
  };

  tabs.forEach((b) => {
    b.addEventListener('click', () => {
      cur = b.dataset.vcScen || 'apikey';
      render();
    });
  });

  airgapBtn?.addEventListener('click', () => {
    airgap = !airgap;
    render();
  });

  replayBtn?.addEventListener('click', () => {
    const s = VC_SCENARIOS[cur];
    stream(airgap ? s.local : s.sse);
  });

  render();
}

/* =========================================================================
 * 5. MODULE 3: BENCHMARKS TABLE + LOCOMO 95.0% + LINGER BENCHMARK 55.6%
 * ========================================================================= */
const VC_HW = [
  { p: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tok: 41, score: '31.5', eq: '≈ Gemini 2.5 Pro' },
  { p: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: 29.9, score: '53.4', eq: '≈ Claude Sonnet 4.6' },
  { p: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tok: 30, score: '54.2', eq: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 50, score: '53.9', eq: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 68, score: '53.9', eq: '≈ Claude Sonnet 4.6' },
  { p: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: 128.5, score: '58.8', eq: '≈ Claude Opus 4.6' },
];

const VC_LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, text: '95.0%', lead: true },
  { name: 'Zep', val: 94.7, text: '94.7%', lead: false },
  { name: 'Mem0', val: 92.5, text: '92.5%', lead: false },
  { name: 'Hindsight', val: 92.0, text: '92.0%', lead: false },
  { name: 'GPT-4o-mini', val: 72.9, text: '72.9%', lead: false },
  { name: 'OpenAI Memory', val: 52.9, text: '52.9%', lead: false },
];

const VC_LINGER = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, text: '55.6% (20/36)', lead: true },
  { name: 'GPT-5.6-Sol', val: 41.7, text: '41.7%', lead: false },
  { name: 'GPT-5.6-Luna', val: 22.2, text: '22.2%', lead: false },
];

function initBenchmarks(): void {
  const tbody = document.getElementById('vcBenchBody');
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-vc-filter]'));
  const locomoEl = document.getElementById('vcLocomoBars');
  const lingerEl = document.getElementById('vcLingerBars');

  const renderRows = (f: string) => {
    if (!tbody) return;
    const rows = f === 'all' ? VC_HW : VC_HW.filter((r) => r.p === f);
    tbody.innerHTML = rows
      .map((r) => {
        const pct = Math.round((r.tok / 128.5) * 100);
        return `
          <tr>
            <td class="vc-td-strong">${r.tier}</td>
            <td class="vc-td-mono">${r.model}</td>
            <td>
              <div class="vc-speed-bar">
                <span>${r.tok} tok/s</span>
                <div class="vc-speed-rail"><div class="vc-speed-fill" style="width:${pct}%"></div></div>
              </div>
            </td>
            <td class="vc-td-mono">${r.score}</td>
            <td><span class="${r.eq.includes('Opus') ? 'vc-badge-link' : 'vc-badge-soft'}">${r.eq}</span></td>
          </tr>
        `;
      })
      .join('');
  };

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      const f = b.dataset.vcFilter || 'all';
      btns.forEach((x) => {
        const act = x.dataset.vcFilter === f;
        x.classList.toggle('is-active', act);
        x.setAttribute('aria-selected', String(act));
      });
      renderRows(f);
    });
  });
  renderRows('all');

  if (locomoEl) {
    locomoEl.innerHTML = VC_LOCOMO.map(
      (i) => `
      <div class="vc-bar-item ${i.lead ? 'is-lead' : ''}">
        <div class="vc-bar-item__top"><span>${i.name}</span><span class="vc-caption-mono">${i.text}</span></div>
        <div class="vc-bar-track"><div class="vc-bar-fill" style="width:${i.val}%"></div></div>
      </div>`
    ).join('');
  }

  if (lingerEl) {
    lingerEl.innerHTML = VC_LINGER.map(
      (i) => `
      <div class="vc-bar-item ${i.lead ? 'is-lead' : ''}">
        <div class="vc-bar-item__top"><span>${i.name}</span><span class="vc-caption-mono">${i.text}</span></div>
        <div class="vc-bar-track"><div class="vc-bar-fill vc-bar-fill--dark" style="width:${i.val}%"></div></div>
      </div>`
    ).join('');
  }
}

/* =========================================================================
 * 6. MODULE 4: INSTALL + ED25519 DRY-RUN + SHA-256 HASH-LOCK APPROVAL
 * ========================================================================= */
const VC_PLATS: Record<string, { meta: string; cmd: string }> = {
  macos: {
    meta: 'MACOS APPLE SILICON (.DMG) · 免 SUDO · 保留 ~/.LINGERX',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    meta: 'WINDOWS X64 (SETUP.EXE / PORTABLE.ZIP) · 内置 POWERSHELL & GIT BASH · 免 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    meta: 'LINUX X64 (.TAR.GZ / DOCKER COMPOSE) · 强制 SHA-256 与 ED25519 验签',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    meta: 'ANDROID (.APK) + IOS TESTFLIGHT · 配对本机 LIVE CENTER 移动审批',
    cmd: 'lingerx pair --mobile --verify-ed25519 # Android APK / iOS TestFlight',
  },
};

function initInstall(): void {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-vc-plat]'));
  const metaEl = document.getElementById('vcPlatMeta');
  const codeEl = document.getElementById('vcCmdCode');
  const copyBtn = document.getElementById('vcCopyBtn');
  const dryBtn = document.getElementById('vcDryRunBtn');
  const dryOut = document.getElementById('vcDryRunOut');

  let curPlat = 'macos';
  const setPlat = (p: string) => {
    curPlat = p;
    const d = VC_PLATS[p] || VC_PLATS.macos;
    btns.forEach((b) => {
      const act = b.dataset.vcPlat === p;
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', String(act));
    });
    if (metaEl) metaEl.textContent = d.meta;
    if (codeEl) codeEl.textContent = d.cmd;
  };
  btns.forEach((b) => b.addEventListener('click', () => setPlat(b.dataset.vcPlat || 'macos')));
  setPlat('macos');

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(VC_PLATS[curPlat].cmd);
    } catch {
      // ignore
    }
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1500);
  });

  const lines = [
    '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    '[dry-run] zero side-effects · preserves existing ~/.lingerx',
    '[worker]  Cloudflare Worker edge fetch: v0.13.0 manifest + sig',
    '[ed25519] pubkey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
    '[ed25519] Fail-Closed signature verification: VALID ✓',
    '[sha256]  archive checksum verified 100% ✓',
    '[ready]   privilege-free install ready (no sudo / no UAC).',
  ];

  let timer: number | null = null;
  const playDry = () => {
    if (!dryOut) return;
    if (timer) window.clearInterval(timer);
    if (prefersReducedMotion) {
      dryOut.textContent = lines.join('\n');
      return;
    }
    dryOut.textContent = '';
    let i = 0;
    timer = window.setInterval(() => {
      dryOut.textContent += (i === 0 ? '' : '\n') + lines[i];
      i += 1;
      if (i >= lines.length && timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }, 180);
  };
  if (dryOut) dryOut.textContent = lines.join('\n');
  dryBtn?.addEventListener('click', playDry);

  // SHA-256 Approval Card
  const card = document.getElementById('vcApprovalCard');
  const status = document.getElementById('vcApprovalStatus');
  const payload = document.getElementById('vcPayloadBytes');
  const nowHash = document.getElementById('vcHashNow');
  const alertEl = document.getElementById('vcApprovalAlert');
  const approveBtn = document.getElementById('vcApproveBtn');
  const tamperBtn = document.getElementById('vcTamperBtn');
  const resetBtn = document.getElementById('vcResetBtn');

  const OK_P = '{"release":"v0.13.0","ed25519":"fail-closed","egress":"0B"}';
  const BAD_P = '{"release":"v0.13.0","ed25519":"fail-closed","egress":"0b"}';
  const OK_H = '3b91f4d08c2e7a15d6094b2f8e3c1a70d52b9e41c80f6a37e2d1590b4c8e7a12';
  const BAD_H = 'f812a6c90e47b53d1208e4a97c31b60f8d4e2a59c7b1306e9a45f2c8d107e3b9';

  const setState = (st: 'pending' | 'approved' | 'tampered') => {
    if (!card || !status || !payload || !nowHash || !alertEl) return;
    card.setAttribute('data-state', st);
    if (st === 'pending') {
      status.textContent = '等待审批';
      payload.textContent = OK_P;
      nowHash.textContent = OK_H;
      alertEl.textContent = '字节摘要一致 · 点击“批准放行”或“模拟 1 字节篡改”检验 Fail-Closed 熔断机制。';
    } else if (st === 'approved') {
      status.textContent = '已放行 · SHA-256 锁定 ✓';
      payload.textContent = OK_P;
      nowHash.textContent = OK_H;
      alertEl.textContent = '放行成功：载荷与锁定 SHA-256 100% 匹配，经 Fill-Not-Reveal 金库代填后完成外发。';
    } else {
      status.textContent = '1-BYTE 篡改熔断 ✕';
      payload.textContent = BAD_P;
      nowHash.textContent = BAD_H;
      alertEl.textContent = 'Fail-Closed 熔断：载荷发生 1 字节变更（"0B" → "0b"），SHA-256 哈希失配，外发请求已即刻终止！';
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (card?.getAttribute('data-state') === 'tampered') {
      if (alertEl) alertEl.textContent = '拒绝放行：当前载荷处于 1 字节篡改熔断态，请先点击“重置”恢复洁净载荷。';
      return;
    }
    setState('approved');
  });
  tamperBtn?.addEventListener('click', () => setState('tampered'));
  resetBtn?.addEventListener('click', () => setState('pending'));
}

/* =========================================================================
 * 7. GSAP + SCROLLTRIGGER CHOREOGRAPHY
 * ========================================================================= */
function initScroll(): void {
  if (prefersReducedMotion) return;
  gsap.utils.toArray<HTMLElement>('.vc-reveal').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 18, opacity: 0.96 },
      {
        y: 0,
        opacity: 1,
        duration: 0.6,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initHeroMesh();
  initPoly();
  initAirlock();
  initBenchmarks();
  initInstall();
  initScroll();
});

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* --------------------------------------------------------------------------
 * 1. Signature Stripe Atmospheric Gradient Mesh Backdrop (60fps Canvas 2D)
 *    Cream / Sherbet Orange / Lavender / Electric Indigo / Ruby / Magenta
 * -------------------------------------------------------------------------- */
function initGradientMesh(): void {
  const canvas = document.getElementById('stripeMeshCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10) return;
    // Lower internal resolution gives buttery silky organic gradient blending at 60fps
    canvas.width = Math.max(320, Math.round(rect.width * 0.5));
    canvas.height = Math.max(180, Math.round(rect.height * 0.5));
  };
  resize();

  const blobs = [
    { x: 0.12, y: 0.25, r: 0.58, color: '#f5e9d4', sx: 0.4, sy: 0.3, ph: 0.2 },
    { x: 0.34, y: 0.18, r: 0.52, color: '#f59e0b', sx: 0.5, sy: 0.4, ph: 1.3 },
    { x: 0.58, y: 0.26, r: 0.58, color: '#533afd', sx: 0.35, sy: 0.5, ph: 2.1 },
    { x: 0.84, y: 0.24, r: 0.54, color: '#ea2261', sx: 0.45, sy: 0.35, ph: 3.4 },
    { x: 0.72, y: 0.62, r: 0.50, color: '#f96bee', sx: 0.55, sy: 0.45, ph: 4.7 },
    { x: 0.26, y: 0.68, r: 0.52, color: '#b9b9f9', sx: 0.3, sy: 0.4, ph: 5.5 },
  ];

  let t = 0;
  const render = (isStatic = true) => {
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#f5e9d4';
    ctx.fillRect(0, 0, w, h);

    blobs.forEach((b) => {
      const cx = (b.x + Math.sin(t * b.sx + b.ph) * 0.08) * w;
      const cy = (b.y + Math.cos(t * b.sy + b.ph) * 0.1) * h;
      const rad = b.r * Math.max(w, h);
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      grad.addColorStop(0, b.color);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.globalAlpha = 0.84;
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    });
    ctx.globalAlpha = 1;

    if (!isStatic) {
      t += 0.012;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic), { onResize: resize });
}

/* --------------------------------------------------------------------------
 * 2. Mobile Nav Drawer & 24 GB Memory Attribution Relief
 * -------------------------------------------------------------------------- */
function initNavAndMemory(): void {
  const btn = document.getElementById('stripeMenuBtn');
  const drawer = document.getElementById('stripeDrawer');
  if (btn && drawer) {
    btn.addEventListener('click', () => {
      const hidden = drawer.hasAttribute('hidden');
      if (hidden) {
        drawer.removeAttribute('hidden');
        btn.setAttribute('aria-expanded', 'true');
      } else {
        drawer.setAttribute('hidden', '');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
    drawer.querySelectorAll('a').forEach((a) =>
      a.addEventListener('click', () => {
        drawer.setAttribute('hidden', '');
        btn.setAttribute('aria-expanded', 'false');
      })
    );
  }

  const trimBtn = document.getElementById('stripeTrimBtn');
  const readout = document.getElementById('stripeMemReadout');
  const v3 = document.getElementById('smVal3');
  const v4 = document.getElementById('smVal4');
  const sm3 = document.getElementById('sm3');
  const sm4 = document.getElementById('sm4');
  const note = document.getElementById('stripeMemNote');
  let trimmed = false;

  trimBtn?.addEventListener('click', () => {
    trimmed = !trimmed;
    if (trimmed) {
      if (readout) readout.textContent = '15.4 / 24.0 GB (64%) · 已释放 4.4 GB';
      if (v3) v3.textContent = '1.0 GB';
      if (v4) v4.textContent = '0.4 GB';
      if (sm3) sm3.style.width = '4%';
      if (sm4) sm4.style.width = '2%';
      if (note) note.textContent = '安全减压完成：L3/L4 回收 4.4 GB，L1 活跃 Agent 与 L2 BasinKV 全程零中断。';
      trimBtn.textContent = '恢复高负载';
    } else {
      if (readout) readout.textContent = '19.8 / 24.0 GB (82%)';
      if (v3) v3.textContent = '3.8 GB';
      if (v4) v4.textContent = '2.0 GB';
      if (sm3) sm3.style.width = '16%';
      if (sm4) sm4.style.width = '8%';
      if (note) note.textContent = '精准透视 24 GB 宿主机内存分布，一键释放 4.4 GB 冗余缓存，0 中断活跃 Agent。';
      trimBtn.textContent = '一键安全减压';
    }
  });
}

/* --------------------------------------------------------------------------
 * 3. #polystrata — 4 Hardware Tiers + DFlash2 399 tok/s + Dark Navy Canvas
 * -------------------------------------------------------------------------- */
interface StripePolyTier {
  header: string;
  speed: number;
  dflash?: number;
  speedSub: string;
  ctx: string;
  ctxSub: string;
  hot: number;
  hotTxt: string;
  warm: number;
  warmTxt: string;
  cold: number;
  coldTxt: string;
  note: string;
}

const SPOLY_TIERS: Record<string, StripePolyTier> = {
  tier8: {
    header: '消费级 8 GB 显存 · Qwen4-35B-A3B · BasinKV 128K',
    speed: 88.0,
    speedSub: 'tok/s · 实测 82–94 tok/s',
    ctx: '128K',
    ctxSub: 'BasinKV 稀疏卸载',
    hot: 54,
    hotTxt: '54% · 7.1 GB VRAM',
    warm: 36,
    warmTxt: '36% · 14.4 GB RAM',
    cold: 10,
    coldTxt: '10% · NVMe',
    note: '消费级 8 GB 显存在 BasinKV 稀疏长上下文卸载下，驱动 Qwen4-35B-A3B 飙至 82–94 tok/s @ 128K。',
  },
  tier12: {
    header: 'RTX 3060 12 GB + 64 GB RAM · Qwen3.8-Flash-Next (125B)',
    speed: 45.5,
    speedSub: 'tok/s · 125B 本地吞吐',
    ctx: '128K',
    ctxSub: '三层零阻塞路由',
    hot: 38,
    hotTxt: '38% · 10.6 GB VRAM',
    warm: 48,
    warmTxt: '48% · 46.2 GB RAM',
    cold: 14,
    coldTxt: '14% · 按需预取',
    note: '12 GB RTX 3060 + 64 GB RAM 协同运行 125B Qwen3.8-Flash-Next 达 45.5 tok/s；切换至 4090 D 24 GB 可开启 DFlash2 冲击 399 tok/s。',
  },
  tier24: {
    header: 'RTX 4090 D 24 GB · BasinKV 256K 旗舰栈',
    speed: 191.0,
    dflash: 399.0,
    speedSub: 'tok/s · 实测 131–191 tok/s',
    ctx: '256K',
    ctxSub: '支持 DFlash2 投机解码',
    hot: 76,
    hotTxt: '76% · 21.8 GB VRAM',
    warm: 20,
    warmTxt: '20% · 18.0 GB RAM',
    cold: 4,
    coldTxt: '4% · 冷专家归档',
    note: 'RTX 4090 D 24 GB 在 256K 上下文达 131–191 tok/s，点击右上角开启 DFlash2 投机解码即可飙至 399 tok/s 峰值。',
  },
  tierM5: {
    header: 'Apple M5 Ultra 统一内存 · 256K 稳定输出',
    speed: 105.0,
    speedSub: 'tok/s · 统一内存稳定值',
    ctx: '256K',
    ctxSub: '统一内存零拷贝',
    hot: 82,
    hotTxt: '82% · Unified GPU',
    warm: 15,
    warmTxt: '15% · Shared Pool',
    cold: 3,
    coldTxt: '3% · SSD',
    note: 'Apple M5 Ultra 统一内存无需 PCIe 专家迁移，在 256K 超长窗口下持续稳定 105 tok/s，全本地零云端费。',
  },
};

function initPolystrata(): void {
  let active = 'tier12';
  let dflash = false;
  let dispSpeed = 45.5;

  const pills = document.querySelectorAll<HTMLButtonElement>('[data-spoly]');
  const dflashBtn = document.getElementById('stripeDflashBtn') as HTMLButtonElement | null;
  const header = document.getElementById('sPolyHeader');
  const speedEl = document.getElementById('sPolySpeed');
  const speedSub = document.getElementById('sPolySpeedSub');
  const ctxEl = document.getElementById('sPolyCtx');
  const ctxSub = document.getElementById('sPolyCtxSub');
  const hotTxt = document.getElementById('sHotTxt');
  const warmTxt = document.getElementById('sWarmTxt');
  const coldTxt = document.getElementById('sColdTxt');
  const hotBar = document.getElementById('sHotBar');
  const warmBar = document.getElementById('sWarmBar');
  const coldBar = document.getElementById('sColdBar');
  const note = document.getElementById('sPolyNote');

  const apply = (k: string) => {
    active = k;
    const t = SPOLY_TIERS[k];
    pills.forEach((p) => p.classList.toggle('is-active', p.dataset.spoly === k));

    if (dflashBtn) {
      if (!t.dflash) {
        dflash = false;
        dflashBtn.disabled = true;
        dflashBtn.classList.remove('is-active');
        dflashBtn.setAttribute('aria-pressed', 'false');
      } else {
        dflashBtn.disabled = false;
        dflashBtn.classList.toggle('is-active', dflash);
        dflashBtn.setAttribute('aria-pressed', dflash ? 'true' : 'false');
      }
    }

    const target = dflash && t.dflash ? t.dflash : t.speed;
    if (header) header.textContent = t.header;
    if (speedSub) speedSub.textContent = dflash && t.dflash ? 'tok/s · DFlash2 投机解码峰值' : t.speedSub;
    if (ctxEl) ctxEl.textContent = t.ctx;
    if (ctxSub) ctxSub.textContent = t.ctxSub;
    if (hotTxt) hotTxt.textContent = t.hotTxt;
    if (warmTxt) warmTxt.textContent = t.warmTxt;
    if (coldTxt) coldTxt.textContent = t.coldTxt;
    if (hotBar) hotBar.style.width = `${t.hot}%`;
    if (warmBar) warmBar.style.width = `${t.warm}%`;
    if (coldBar) coldBar.style.width = `${t.cold}%`;
    if (note) {
      note.textContent =
        dflash && t.dflash
          ? 'DFlash2 投机解码已激活！RTX 4090 D 24 GB @ 256K 实测吞吐飙升至 399 tok/s 峰值，全本地零云端费。'
          : t.note;
    }

    if (speedEl) {
      if (REDUCED) {
        dispSpeed = target;
        speedEl.textContent = target.toFixed(1);
      } else {
        const obj = { v: dispSpeed };
        gsap.to(obj, {
          v: target,
          duration: 0.5,
          ease: 'power2.out',
          onUpdate: () => {
            dispSpeed = obj.v;
            speedEl.textContent = obj.v.toFixed(1);
          },
        });
      }
    }
  };

  pills.forEach((p) => p.addEventListener('click', () => apply(p.dataset.spoly || 'tier12')));
  dflashBtn?.addEventListener('click', () => {
    dflash = !dflash;
    apply(active);
  });
  apply('tier12');

  // Deep Navy Financial-Grade Telemetry & BasinKV Canvas
  const canvas = document.getElementById('stripePolyCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10) return;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let tick = 0;
  const draw = (isStatic = true) => {
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;
    if (w < 10 || h < 10) return;

    const t = SPOLY_TIERS[active];
    const mult = dflash && t.dflash ? 2.5 : Math.max(0.65, t.speed / 65);

    ctx.clearRect(0, 0, w, h);

    // Subtle navy grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let y = 30; y < h; y += 42) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Smooth ribbon streams for VRAM (Indigo), RAM (Magenta), NVMe (Soft blue)
    const streams = [
      { y: 58, color: '#665efd', count: Math.max(4, Math.round(t.hot / 9)), spd: 58, lbl: 'VRAM HOT' },
      { y: 112, color: '#f96bee', count: Math.max(2, Math.round(t.warm / 9)), spd: 32, lbl: 'RAM WARM' },
      { y: 162, color: '#a8c3de', count: Math.max(1, Math.round(t.cold / 5)), spd: 16, lbl: 'NVMe COLD' },
    ];

    streams.forEach((st) => {
      ctx.font = '500 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(255,255,255,0.58)';
      ctx.textAlign = 'left';
      ctx.fillText(st.lbl, 16, st.y - 12);

      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(16, st.y);
      ctx.lineTo(w - 16, st.y);
      ctx.stroke();

      for (let i = 0; i < st.count; i++) {
        const span = w - 64;
        const x = 20 + (((i * (span / st.count)) + tick * st.spd * mult) % span);
        ctx.fillStyle = st.color;
        ctx.beginPath();
        ctx.roundRect(x, st.y - 5, 24, 10, 5);
        ctx.fill();
      }
    });

    // Bottom BasinKV Ruby Curve
    const baseY = h - 18;
    ctx.beginPath();
    ctx.moveTo(16, baseY);
    for (let x = 16; x <= w - 16; x += 6) {
      const n = (x - 16) / Math.max(1, w - 32);
      const basin = 0.2 + 0.72 * Math.pow(Math.abs(n - 0.5) * 2, 2.2);
      const wave = Math.sin(n * 14 - tick * 3 * mult) * 0.04;
      ctx.lineTo(x, baseY - (basin + wave) * 44);
    }
    ctx.lineTo(w - 16, baseY);
    ctx.closePath();
    ctx.fillStyle = 'rgba(234, 34, 97, 0.16)';
    ctx.fill();

    ctx.beginPath();
    for (let x = 16; x <= w - 16; x += 6) {
      const n = (x - 16) / Math.max(1, w - 32);
      const basin = 0.2 + 0.72 * Math.pow(Math.abs(n - 0.5) * 2, 2.2);
      const wave = Math.sin(n * 14 - tick * 3 * mult) * 0.04;
      const py = baseY - (basin + wave) * 44;
      if (x === 16) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    }
    ctx.strokeStyle = '#ea2261';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    ctx.fillStyle = '#f96bee';
    ctx.textAlign = 'center';
    ctx.fillText(`BASINKV SPARSE RETENTION (${t.ctx})`, w * 0.5, h - 42);

    if (!isStatic) {
      tick += 0.016;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* --------------------------------------------------------------------------
 * 4. #airlock — 3 Scenarios + SSE Restore + Air-Gap 0 B Hard Lock
 * -------------------------------------------------------------------------- */
const S_SCENES = [
  {
    local:
      '检查结算网关密钥 <span class="tok-r">sk-live-lx94f82c10e7a9</span> 的突发限流规则并给出修复代码。',
    cloud:
      '检查结算网关密钥 <span class="tok-m">[RAM_SECRET_KEY_01]</span> 的突发限流规则并给出修复代码。',
    sse: [
      { t: '已生成限流修复：针对 ' },
      { t: 'sk-live-lx94f82c10e7a9', g: true },
      { t: ' 启用 120 req/s 令牌桶，并绑定 Fill-Not-Reveal 凭据金库。' },
    ],
    map: [
      ['sk-live-lx94f82c10e7a9', '[RAM_SECRET_KEY_01]'],
      ['磁盘持久化写入', '0 B (纯易失内存)'],
    ],
    bytes: 412,
  },
  {
    local:
      '分析内网清算节点 <span class="tok-r">10.24.8.19</span> 在凌晨的延迟毛刺并输出排障脚本。',
    cloud:
      '分析内网清算节点 <span class="tok-m">[RAM_LAN_HOST_07]</span> 在凌晨的延迟毛刺并输出排障脚本。',
    sse: [
      { t: '节点 ' },
      { t: '10.24.8.19', g: true },
      { t: ' 的延迟源自连接池回收竞争，排障与熔断补丁已输出至 Herdr-Core。' },
    ],
    map: [
      ['10.24.8.19', '[RAM_LAN_HOST_07]'],
      ['内网拓扑泄露', '0 B'],
    ],
    bytes: 386,
  },
  {
    local:
      '汇总代号 <span class="tok-r">PROJECT-HELIOS-V3</span> 与集群 <span class="tok-r">10.24.8.19</span> 的发布风险审计。',
    cloud:
      '汇总代号 <span class="tok-m">[RAM_CODENAME_03]</span> 与集群 <span class="tok-m">[RAM_LAN_HOST_07]</span> 的发布风险审计。',
    sse: [
      { t: '已完成 ' },
      { t: 'PROJECT-HELIOS-V3', g: true },
      { t: ' (@ ' },
      { t: '10.24.8.19', g: true },
      { t: ') 三项发布风险核验，并等待 SHA-256 哈希锁审批。' },
    ],
    map: [
      ['PROJECT-HELIOS-V3', '[RAM_CODENAME_03]'],
      ['10.24.8.19', '[RAM_LAN_HOST_07]'],
    ],
    bytes: 448,
  },
];

function initAirlock(): void {
  let idx = 0;
  let airGap = false;
  let timer: number | undefined;

  const sceneBtns = document.querySelectorAll<HTMLButtonElement>('[data-sscene]');
  const airgapBtn = document.getElementById('sAirgapBtn');
  const airgapTxt = document.getElementById('sAirgapText');
  const replayBtn = document.getElementById('sReplaySseBtn');
  const localEl = document.getElementById('sAirLocal');
  const mapEl = document.getElementById('sAirMap');
  const cloudEl = document.getElementById('sAirCloud');
  const sseEl = document.getElementById('sAirSse');
  const badgeEl = document.getElementById('sAirBadge');
  const sseTitle = document.getElementById('sAirSseTitle');

  const topoMode = document.getElementById('sTopoMode');
  const topoEgress = document.getElementById('sTopoEgress');
  const topoLine = document.getElementById('sTopoLine');
  const topoCut = document.getElementById('sTopoCut');
  const topoCloudRect = document.getElementById('sTopoCloudRect');
  const topoCloudTxt = document.getElementById('sTopoCloudTxt');
  const topoCloudBytes = document.getElementById('sTopoCloudBytes');

  const render = (stream = false) => {
    const s = S_SCENES[idx];
    if (timer) window.clearInterval(timer);
    sceneBtns.forEach((b, i) => b.classList.toggle('is-active', i === idx));

    if (localEl) localEl.innerHTML = s.local;
    if (mapEl) {
      mapEl.innerHTML = s.map
        .map(
          ([k, v]) =>
            `<div class="air-map-row"><span class="tok-r">${esc(k)}</span><span>→</span><span class="mono">${esc(v)}</span></div>`
        )
        .join('');
    }

    if (airGap) {
      airgapBtn?.classList.add('is-ruby');
      airgapBtn?.setAttribute('aria-pressed', 'true');
      if (airgapTxt) airgapTxt.textContent = 'Air-Gap 0 B 硬锁：已开启';
      if (badgeEl) {
        badgeEl.textContent = 'BLOCKED · 0 B EGRESS';
        badgeEl.style.background = 'rgba(234, 34, 97, 0.25)';
        badgeEl.style.color = '#ffffff';
      }
      if (sseTitle) sseTitle.textContent = 'LOCAL POLYSTRATA · 0 B PUBLIC TRAFFIC';
      if (cloudEl) {
        cloudEl.innerHTML =
          '<span class="tok-r">[AIR-GAP 0 B HARD LOCK]</span>\n四进程纯本地硬锁生效，所有公网出站已切断归零 0 B。';
      }

      topoLine?.setAttribute('stroke', '#ea2261');
      topoCut?.setAttribute('opacity', '1');
      topoCloudRect?.setAttribute('stroke', '#ea2261');
      if (topoMode) topoMode.textContent = '四进程纯本地离线模式';
      if (topoEgress) topoEgress.textContent = 'EGRESS: 0 B (HARD LOCKED)';
      if (topoCloudTxt) topoCloudTxt.textContent = '公网连线已物理切断 · 零出站';
      if (topoCloudBytes) {
        topoCloudBytes.textContent = 'OUTBOUND: 0 B';
        topoCloudBytes.setAttribute('fill', '#ea2261');
      }
    } else {
      airgapBtn?.classList.remove('is-ruby');
      airgapBtn?.setAttribute('aria-pressed', 'false');
      if (airgapTxt) airgapTxt.textContent = 'Air-Gap 0 B 硬锁：关闭';
      if (badgeEl) {
        badgeEl.textContent = `MASKED · ${s.bytes} B`;
        badgeEl.style.background = 'rgba(185, 185, 249, 0.16)';
        badgeEl.style.color = '#b9b9f9';
      }
      if (sseTitle) sseTitle.textContent = 'SSE STREAM RESTORED · 0.8ms';
      if (cloudEl) cloudEl.innerHTML = s.cloud;

      topoLine?.setAttribute('stroke', '#533afd');
      topoCut?.setAttribute('opacity', '0');
      topoCloudRect?.setAttribute('stroke', '#e3e8ee');
      if (topoMode) topoMode.textContent = '易失内存脱敏 · 0 落盘';
      if (topoEgress) topoEgress.textContent = `EGRESS: ${s.bytes} B (MASKED)`;
      if (topoCloudTxt) topoCloudTxt.textContent = '仅可见 [RAM_*] 占位符';
      if (topoCloudBytes) {
        topoCloudBytes.textContent = `OUTBOUND: ${s.bytes} B (原词 0 B)`;
        topoCloudBytes.setAttribute('fill', '#533afd');
      }
    }

    if (!sseEl) return;
    const html = s.sse.map((p) => (p.g ? `<span class="tok-g">${esc(p.t)}</span>` : esc(p.t))).join('');
    if (!stream || REDUCED) {
      sseEl.innerHTML = html;
      return;
    }

    const pieces = s.sse.flatMap((p) =>
      p.g ? [`<span class="tok-g">${esc(p.t)}</span>`] : Array.from(p.t).map((c) => esc(c))
    );
    let pos = 0;
    sseEl.innerHTML = '';
    timer = window.setInterval(() => {
      if (pos >= pieces.length) {
        if (timer) window.clearInterval(timer);
        return;
      }
      sseEl.innerHTML += pieces[pos++];
    }, 22);
  };

  sceneBtns.forEach((b, i) =>
    b.addEventListener('click', () => {
      idx = i;
      render(true);
    })
  );
  airgapBtn?.addEventListener('click', () => {
    airGap = !airGap;
    render(false);
  });
  replayBtn?.addEventListener('click', () => render(true));
  render(false);
}

/* --------------------------------------------------------------------------
 * 5. #benchmarks — 6 Real Hardware Rows + LoCoMo 95.0% + Linger Benchmark
 * -------------------------------------------------------------------------- */
const S_BENCH_ROWS = [
  { hw: 'Mac 16 GB', fam: 'mac', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: '31.5', tier: '≈ Gemini 2.5 Pro' },
  { hw: 'Mac 24 GB', fam: 'mac', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: '53.4', tier: '≈ Claude Sonnet 4.6' },
  { hw: 'Mac 32 GB', fam: 'mac', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: '54.2', tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 8 GB + 32 GB', fam: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 12 GB + 32 GB', fam: 'nvidia', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: '53.9', tier: '≈ Claude Sonnet 4.6' },
  { hw: 'NVIDIA 24 GB + 64 GB', fam: 'nvidia', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: '58.8', tier: '≈ Claude Opus 4.6' },
];

const S_LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, top: true },
  { name: 'Zep', val: 94.7, top: false },
  { name: 'Mem0', val: 92.5, top: false },
  { name: 'Hindsight', val: 92.0, top: false },
  { name: 'GPT-4o-mini', val: 72.9, top: false },
  { name: 'OpenAI Memory', val: 52.9, top: false },
];

const S_LINGER_BM = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, lbl: '55.6% (20/36)', top: true },
  { name: 'GPT-5.6-Sol', val: 41.7, lbl: '41.7%', top: false },
  { name: 'GPT-5.6-Luna', val: 22.2, lbl: '22.2%', top: false },
];

function initBenchmarks(): void {
  const wrap = document.getElementById('sBenchRows');
  const btns = document.querySelectorAll<HTMLButtonElement>('[data-sbench]');

  const render = (f: string) => {
    if (!wrap) return;
    const list = f === 'all' ? S_BENCH_ROWS : S_BENCH_ROWS.filter((r) => r.fam === f);
    wrap.innerHTML = list
      .map((r) => {
        const pct = Math.min(100, Math.round((r.speed / 135) * 100));
        return `
        <div class="ledger-table-row">
          <span class="hw-strong">${esc(r.hw)}</span>
          <span class="mono">${esc(r.model)}</span>
          <div class="speed-cell">
            <span class="hw-strong mono">${r.speed} tok/s</span>
            <div class="speed-mini"><i style="width:${pct}%"></i></div>
          </div>
          <span class="hw-strong mono">${r.score}</span>
          <span class="tier-tag mono">${esc(r.tier)}</span>
        </div>`;
      })
      .join('');
  };

  btns.forEach((b) =>
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('is-active'));
      b.classList.add('is-active');
      render(b.dataset.sbench || 'all');
    })
  );
  render('all');

  const locEl = document.getElementById('sLocomoBars');
  if (locEl) {
    locEl.innerHTML = S_LOCOMO.map(
      (d) => `
      <div class="sb-row ${d.top ? 'is-top' : ''}">
        <div class="sb-head"><span>${esc(d.name)}</span><span class="mono">${d.val.toFixed(1)}%</span></div>
        <div class="sb-track"><div class="sb-fill" style="width:${d.val}%"></div></div>
      </div>`
    ).join('');
  }

  const lbEl = document.getElementById('sLingerBenchBars');
  if (lbEl) {
    lbEl.innerHTML = S_LINGER_BM.map(
      (d) => `
      <div class="sb-row ${d.top ? 'is-top' : ''}">
        <div class="sb-head"><span>${esc(d.name)}</span><span class="mono">${esc(d.lbl)}</span></div>
        <div class="sb-track"><div class="sb-fill" style="width:${d.val}%"></div></div>
      </div>`
    ).join('');
  }
}

/* --------------------------------------------------------------------------
 * 6. #install — 4 Platforms + Ed25519 Fail-Closed Dry-Run + SHA-256 Lock
 * -------------------------------------------------------------------------- */
const S_PLATS: Record<string, { cmd: string; meta: string }> = {
  macos: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'macOS Apple Silicon 原生 .dmg · 免 sudo · 强制 SHA-256 校验 · 升级完整保留 ~/.lingerx',
  },
  windows: {
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    meta: 'Windows x64 setup.exe / portable.zip · 免 UAC · 内置 PowerShell & Git Bash（无需 WSL）',
  },
  linux: {
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    meta: 'Linux x64 .tar.gz / Docker Compose · 免 sudo · 支持 LINGERX_DRY_RUN=1 零副作用预检',
  },
  mobile: {
    cmd: 'https://lingerx.oldwinter.top/downloads#mobile  # Android .apk & iOS TestFlight',
    meta: 'Android .apk 与 iOS TestFlight 移动端原生伴侣，远程核验并审批本机 SHA-256 哈希锁',
  },
};

const PUBKEY = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

async function sha256(text: string): Promise<string> {
  if (window.crypto && window.crypto.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(64, '0');
}

function initInstall(): void {
  const platBtns = document.querySelectorAll<HTMLButtonElement>('[data-splat]');
  const cmdEl = document.getElementById('sInstallCmd');
  const metaEl = document.getElementById('sInstallMeta');
  const copyBtn = document.getElementById('sCopyBtn');
  let active = 'macos';

  const select = (k: string) => {
    active = k;
    const p = S_PLATS[k] || S_PLATS.macos;
    platBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.splat === k));
    if (cmdEl) cmdEl.textContent = p.cmd;
    if (metaEl) metaEl.textContent = p.meta;
  };
  platBtns.forEach((b) => b.addEventListener('click', () => select(b.dataset.splat || 'macos')));
  select('macos');

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(S_PLATS[active].cmd);
    } catch {
      // ignore
    }
    copyBtn.textContent = '已复制 ✓';
    window.setTimeout(() => (copyBtn.textContent = '复制命令'), 1400);
  });

  // Ed25519 Dry-run
  const dryBtn = document.getElementById('sDryRunBtn');
  const dryLog = document.getElementById('sDryRunLog');
  let timer: number | undefined;

  dryBtn?.addEventListener('click', () => {
    if (!dryLog) return;
    if (timer) window.clearInterval(timer);
    const lines = [
      `$ LINGERX_DRY_RUN=1 ${S_PLATS[active].cmd}`,
      '[1/4] Cloudflare Worker Edge: GET /v0.13.0/release.sig',
      `[2/4] Ed25519 Pinned PubKey: ${PUBKEY}`,
      '[3/4] Verify Ed25519 Fail-Closed Signature... VALID ✓',
      '[4/4] SHA-256 Artifact Verify & Keep ~/.lingerx... DRY-RUN PASS (0 writes) ✓',
    ];
    if (REDUCED) {
      dryLog.innerHTML = lines
        .map((l, i) => `<div class="${i >= 3 ? 'c-ok' : ''}">${esc(l)}</div>`)
        .join('');
      return;
    }
    dryLog.innerHTML = '';
    let i = 0;
    timer = window.setInterval(() => {
      if (i >= lines.length) {
        if (timer) window.clearInterval(timer);
        return;
      }
      const d = document.createElement('div');
      if (i >= 3) d.className = 'c-ok';
      d.textContent = lines[i++];
      dryLog.appendChild(d);
    }, 240);
  });

  // SHA-256 Payload Hash Lock Approval Card
  const origPayload = JSON.stringify(
    {
      channel: 'outbound.release.dispatch',
      release: 'v0.13.0',
      airlock_ram_only: true,
      outbound_secrets: 0,
    },
    null,
    2
  );
  const badPayload = origPayload.replace('"outbound_secrets": 0', '"outbound_secrets": 1');

  const pre = document.getElementById('sPayloadPre');
  const expEl = document.getElementById('sHashExpected');
  const cmpEl = document.getElementById('sHashComputed');
  const badge = document.getElementById('sApproveBadge');
  const msg = document.getElementById('sApproveMsg');
  const approveBtn = document.getElementById('sApproveBtn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('sTamperBtn');
  const resetBtn = document.getElementById('sResetBtn');

  let expected = '';
  let tampered = false;

  const update = async () => {
    if (!expected) expected = await sha256(origPayload);
    const cur = tampered ? badPayload : origPayload;
    const comp = await sha256(cur);

    if (pre) pre.textContent = cur;
    if (expEl) expEl.textContent = expected.slice(0, 32) + '…';
    if (cmpEl) {
      cmpEl.textContent = comp.slice(0, 32) + '…';
      cmpEl.classList.toggle('is-err', comp !== expected);
    }

    if (comp !== expected) {
      if (badge) {
        badge.textContent = 'CIRCUIT BROKEN · 1 字节篡改熔断';
        badge.className = 'pill-tag-soft mono is-ruby';
      }
      if (approveBtn) approveBtn.disabled = true;
      if (msg) {
        msg.textContent =
          '熔断触发：检测到载荷 1 字节篡改（outbound_secrets: 0 -> 1），SHA-256 不匹配，已强制拒绝签发。';
        msg.className = 'caption mono mt-12 approval-msg is-err';
      }
    } else {
      if (badge) {
        badge.textContent = 'HASH LOCKED · 待审批';
        badge.className = 'pill-tag-soft mono';
      }
      if (approveBtn) approveBtn.disabled = false;
      if (msg) {
        msg.textContent = '摘要完全一致，等待人工点击放行。';
        msg.className = 'caption mono mt-12 approval-msg';
      }
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (tampered) return;
    if (badge) badge.textContent = 'APPROVED · 哈希验签放行 ✓';
    if (msg) {
      msg.textContent = `放行成功：SHA-256 哈希锁校验通过 (${expected.slice(0, 16)}…)。`;
      msg.className = 'caption mono mt-12 approval-msg';
    }
  });
  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    void update();
  });
  resetBtn?.addEventListener('click', () => {
    tampered = false;
    void update();
  });
  void update();
}

function initScrollMotion(): void {
  if (REDUCED) return;
  document
    .querySelectorAll<HTMLElement>(
      '.card-cream-band, .dark-telemetry-panel, .card-dashboard-mockup, .card-pricing, .card-pricing-featured'
    )
    .forEach((el) => {
      gsap.from(el, {
        y: 18,
        duration: 0.55,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      });
    });
}

document.addEventListener('DOMContentLoaded', () => {
  initGradientMesh();
  initNavAndMemory();
  initPolystrata();
  initAirlock();
  initBenchmarks();
  initInstall();
  initScrollMotion();
});

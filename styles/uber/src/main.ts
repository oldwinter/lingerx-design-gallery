import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { manageInfiniteTween, mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. MOBILE NAVIGATION
   ========================================================================== */
const navToggle = document.getElementById('nav-toggle');
const mobileMenu = document.getElementById('mobile-menu');
if (navToggle && mobileMenu) {
  navToggle.addEventListener('click', () => {
    const open = !mobileMenu.hidden;
    mobileMenu.hidden = open;
    navToggle.setAttribute('aria-expanded', String(!open));
  });
  mobileMenu.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      mobileMenu.hidden = true;
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ==========================================================================
   2. HERO DISPATCH CARD + MONOCHROME URBAN MOBILITY CANVAS
   ========================================================================== */
const HERO_ROUTE_INFO: Record<string, { compute: string; airgap: string; speed: number }> = {
  gpu12: {
    compute: 'Qwen3.8-Flash-Next 125B · 45.5 tok/s · ¥0.00',
    airgap: 'Air-Gap 0 B 纯本地 125B · 45.5 tok/s · 0 出站',
    speed: 1.0,
  },
  gpu8: {
    compute: 'Qwen4-35B-A3B 128K · 82–94 tok/s · ¥0.00',
    airgap: 'Air-Gap 0 B 纯本地 128K · 82–94 tok/s · 0 出站',
    speed: 1.35,
  },
  gpu24: {
    compute: 'RTX 4090 D 256K · DFlash2 399 tok/s · ¥0.00',
    airgap: 'Air-Gap 0 B 纯本地 256K · 399 tok/s · 0 出站',
    speed: 2.1,
  },
  m5: {
    compute: 'Apple M5 Ultra 256K · 105 tok/s · ¥0.00',
    airgap: 'Air-Gap 0 B 统一内存 256K · 105 tok/s · 0 出站',
    speed: 1.5,
  },
};

let heroMode: 'compute' | 'airgap' = 'compute';
let heroHwKey = 'gpu12';

function initHeroDispatch() {
  const select = document.getElementById('hero-hw-select') as HTMLSelectElement | null;
  const resultEl = document.getElementById('hero-dispatch-result');
  const captionEl = document.getElementById('map-live-caption');

  const sync = () => {
    const info = HERO_ROUTE_INFO[heroHwKey] || HERO_ROUTE_INFO.gpu12;
    if (resultEl) resultEl.textContent = heroMode === 'airgap' ? info.airgap : info.compute;
    if (captionEl) {
      captionEl.textContent =
        heroMode === 'airgap'
          ? 'Air-Gap 0 B 模式已就绪 · 四进程公网硬阻断 · 全本地动脉闭环'
          : '本地动脉运行中 · 4 个进程 0 越界 · 零云端 Token 费';
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.btn-tab-translucent').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.btn-tab-translucent').forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      heroMode = tab.dataset.mode === 'airgap' ? 'airgap' : 'compute';
      sync();
    });
  });

  select?.addEventListener('change', () => {
    heroHwKey = select.value;
    sync();
  });
  sync();
}

function initCityCanvas() {
  const canvas = document.getElementById('uber-city-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;

  const hubs = [
    { x: 112, y: 138, label: 'VRAM HUB', shape: 'circle' },
    { x: 320, y: 138, label: 'POLYSTRATA', shape: 'square' },
    { x: 520, y: 138, label: 'RAM DEPOT', shape: 'circle' },
    { x: 112, y: 288, label: 'MEMORY WIKI', shape: 'square' },
    { x: 320, y: 288, label: 'AIRLOCK', shape: 'circle' },
    { x: 520, y: 288, label: 'HERDR-CORE', shape: 'square' },
    { x: 320, y: 412, label: 'ED25519 GATE', shape: 'square' },
  ];

  const routes: [number, number][] = [
    [0, 1],
    [1, 2],
    [0, 3],
    [1, 4],
    [2, 5],
    [3, 4],
    [4, 5],
    [4, 6],
  ];

  const cars = routes.map(([a, b], idx) => ({
    a,
    b,
    t: (idx * 0.19) % 1,
    dir: idx % 2 === 0 ? 1 : -1,
    baseSpeed: 0.0055 + (idx % 3) * 0.002,
  }));

  let frame = 0;
  const draw = () => {
    frame += 1;
    const speedMul = (HERO_ROUTE_INFO[heroHwKey]?.speed || 1) * (heroMode === 'airgap' ? 1.15 : 1);

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#efefef';
    ctx.fillRect(0, 0, W, H);

    // Crisp monochrome city blocks
    ctx.fillStyle = '#ffffff';
    const blocks = [
      [34, 82, 160, 112],
      [218, 82, 198, 112],
      [440, 82, 166, 112],
      [34, 218, 160, 152],
      [218, 218, 198, 152],
      [440, 218, 166, 152],
      [34, 394, 250, 96],
      [350, 394, 256, 96],
    ];
    for (const [bx, by, bw, bh] of blocks) {
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 12);
      ctx.fill();
    }

    // Secondary street grid lines
    ctx.strokeStyle = '#e2e2e2';
    ctx.lineWidth = 1.5;
    for (let x = 112; x < W; x += 208) {
      ctx.beginPath();
      ctx.moveTo(x, 60);
      ctx.lineTo(x, H - 40);
      ctx.stroke();
    }

    // Primary arterial routes (Uber black route lines)
    for (const [aIdx, bIdx] of routes) {
      const a = hubs[aIdx];
      const b = hubs[bIdx];
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // Moving monochrome dispatch capsules
    for (const car of cars) {
      if (!prefersReduced) {
        car.t += car.baseSpeed * speedMul * car.dir;
        if (car.t > 1) {
          car.t = 1;
          car.dir = -1;
        } else if (car.t < 0) {
          car.t = 0;
          car.dir = 1;
        }
      }
      const a = hubs[car.a];
      const b = hubs[car.b];
      const x = a.x + (b.x - a.x) * car.t;
      const y = a.y + (b.y - a.y) * car.t;

      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hub pickup/dropoff pins + labels
    for (let i = 0; i < hubs.length; i++) {
      const h = hubs[i];
      const pulse = prefersReduced ? 0 : Math.sin(frame * 0.05 + i) * 2;
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.beginPath();
      ctx.arc(h.x, h.y, 18 + pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      if (h.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(h.x, h.y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillRect(h.x - 9, h.y - 9, 18, 18);
        ctx.strokeRect(h.x - 9, h.y - 9, 18, 18);
      }

      // Label pill
      ctx.font = '600 11px Inter, sans-serif';
      const tw = ctx.measureText(h.label).width;
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.roundRect(h.x - tw / 2 - 10, h.y + 16, tw + 20, 22, 999);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(h.label, h.x, h.y + 31);
    }
  };
  mountCanvasLoop(canvas, () => draw());
}

/* ==========================================================================
   3. POLYSTRATA INTERACTIVE ROUTING DECK
   ========================================================================== */
interface UberPolyTier {
  hw: string;
  model: string;
  tps: number;
  tpsStr: string;
  dflashTps?: number;
  ctx: string;
  kv: string;
  hot: number;
  warm: number;
  cold: number;
  desc: string;
  hasDflash?: boolean;
}

const UBER_POLY: Record<string, UberPolyTier> = {
  gpu8: {
    hw: '消费级 8 GB 显存 · BasinKV 128K',
    model: 'Qwen4-35B-A3B',
    tps: 88,
    tpsStr: '82–94',
    ctx: '128K',
    kv: '-78%',
    hot: 58,
    warm: 30,
    cold: 12,
    desc: 'BasinKV 稀疏上下文卸载让 8 GB 消费级显卡也能在 128K 上下文下稳定达到 82–94 tok/s。',
  },
  gpu12: {
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    tps: 45.5,
    tpsStr: '45.5',
    ctx: '128K',
    kv: '-74%',
    hot: 42,
    warm: 46,
    cold: 12,
    desc: '12 GB 显卡协同 64 GB 内存跑通 125B Claude 级大模型，热专家驻留 VRAM、冷专家零阻塞预取。',
  },
  gpu24: {
    hw: 'RTX 4090 D 24 GB · 旗舰档位',
    model: 'Qwen4-35B-A3B · 256K + DFlash2',
    tps: 191,
    tpsStr: '131–191',
    dflashTps: 399,
    ctx: '256K',
    kv: '-82%',
    hot: 74,
    warm: 20,
    cold: 6,
    desc: 'RTX 4090 D 24 GB 在 256K 上下文原生 131–191 tok/s，开启 DFlash2 投机解码后峰值飙升至 399 tok/s。',
    hasDflash: true,
  },
  m5: {
    hw: 'Apple M5 Ultra · 统一高带宽内存',
    model: 'Qwen4-35B-A3B · 256K',
    tps: 105,
    tpsStr: '105',
    ctx: '256K',
    kv: '-76%',
    hot: 68,
    warm: 28,
    cold: 4,
    desc: 'Apple M5 Ultra 统一内存架构与 PolyStrata 协同调度，256K 超长上下文持续稳定 105 tok/s。',
  },
};

function initPolyStrata() {
  let current = 'gpu12';
  let dflashOn = true;
  const tweenObj = { val: 45.5 };

  const hwLabel = document.getElementById('poly-hw-label');
  const modelName = document.getElementById('poly-model-name');
  const dflashBtn = document.getElementById('dflash-btn') as HTMLButtonElement | null;
  const tpsNum = document.getElementById('poly-tps-num');
  const descEl = document.getElementById('poly-desc');
  const ctxVal = document.getElementById('poly-ctx-val');
  const kvVal = document.getElementById('poly-kv-val');
  const barHot = document.getElementById('bar-hot');
  const barWarm = document.getElementById('bar-warm');
  const barCold = document.getElementById('bar-cold');
  const txtHot = document.getElementById('bar-hot-txt');
  const txtWarm = document.getElementById('bar-warm-txt');
  const txtCold = document.getElementById('bar-cold-txt');

  const update = (key: string) => {
    current = key;
    const p = UBER_POLY[key];
    const activeDflash = Boolean(p.hasDflash && dflashOn);
    const numTarget = activeDflash && p.dflashTps ? p.dflashTps : p.tps;

    if (hwLabel) hwLabel.textContent = p.hw;
    if (modelName) modelName.textContent = p.model;
    if (descEl) descEl.textContent = p.desc;
    if (ctxVal) ctxVal.textContent = p.ctx;
    if (kvVal) kvVal.textContent = p.kv;
    if (dflashBtn) {
      dflashBtn.hidden = !p.hasDflash;
      dflashBtn.setAttribute('aria-pressed', String(dflashOn));
      dflashBtn.textContent = dflashOn
        ? 'DFlash2 投机解码：已开启 (399 tok/s)'
        : 'DFlash2 投机解码：已关闭 (131–191 tok/s)';
    }
    if (barHot) barHot.style.width = `${p.hot}%`;
    if (barWarm) barWarm.style.width = `${p.warm}%`;
    if (barCold) barCold.style.width = `${p.cold}%`;
    if (txtHot) txtHot.textContent = `${p.hot}%`;
    if (txtWarm) txtWarm.textContent = `${p.warm}%`;
    if (txtCold) txtCold.textContent = `${p.cold}%`;

    if (tpsNum) {
      if (prefersReduced) {
        tpsNum.textContent = activeDflash ? '399' : p.tpsStr;
      } else {
        gsap.to(tweenObj, {
          val: numTarget,
          duration: 0.5,
          ease: 'power2.out',
          onUpdate: () => {
            tpsNum.textContent =
              numTarget % 1 !== 0 ? tweenObj.val.toFixed(1) : Math.round(tweenObj.val).toString();
          },
          onComplete: () => {
            if (!activeDflash) tpsNum.textContent = p.tpsStr;
          },
        });
      }
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.poly-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.poly-pill').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      update(btn.dataset.tier || 'gpu12');
    });
  });

  dflashBtn?.addEventListener('click', () => {
    dflashOn = !dflashOn;
    update(current);
  });

  update('gpu12');

  const canvas = document.getElementById('poly-route-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;

  let t = 0;
  const shuttles = Array.from({ length: 18 }, (_, i) => ({
    lane: i % 3,
    pos: (i * 0.17) % 1,
    spd: 0.0045 + (i % 3) * 0.0022,
  }));

  const drawPoly = () => {
    t += 1;
    const p = UBER_POLY[current];
    const W = canvas.width;
    const H = canvas.height;
    const mult = p.hasDflash && dflashOn ? 2.5 : p.tps / 55;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#f3f3f3';
    ctx.fillRect(0, 0, W, H);

    const lanes = [
      { y: 58, name: 'EXPRESS LANE · GPU VRAM', pct: p.hot, color: '#000000' },
      { y: 122, name: 'COLLECTOR LANE · SYSTEM RAM', pct: p.warm, color: '#5e5e5e' },
      { y: 186, name: 'RESERVE LANE · NVME ZERO-BLOCK', pct: p.cold, color: '#8f8f8f' },
    ];

    lanes.forEach((lane) => {
      ctx.fillStyle = '#5e5e5e';
      ctx.font = '600 11px Inter, sans-serif';
      ctx.fillText(`${lane.name} (${lane.pct}%)`, 20, lane.y - 14);

      ctx.fillStyle = '#e2e2e2';
      ctx.beginPath();
      ctx.roundRect(20, lane.y - 4, W - 40, 10, 999);
      ctx.fill();

      const activeW = ((W - 40) * lane.pct) / 100;
      ctx.fillStyle = lane.color;
      ctx.beginPath();
      ctx.roundRect(20, lane.y - 4, Math.max(24, activeW), 10, 999);
      ctx.fill();
    });

    // Moving monochrome transit markers
    for (const s of shuttles) {
      if (!prefersReduced) {
        s.pos = (s.pos + s.spd * Math.max(0.65, mult)) % 1;
      }
      const lane = lanes[s.lane];
      const x = 24 + s.pos * (W - 48);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, lane.y + 1, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // BasinKV Sparse Curve Footer
    ctx.fillStyle = '#000000';
    ctx.font = '700 11px Inter, sans-serif';
    ctx.fillText(`BASINKV 稀疏上下文曲线 (${p.ctx} · 节省 ${p.kv} 显存)`, 20, 226);

    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 20; x <= W - 20; x += 8) {
      const r = (x - 20) / (W - 40);
      const y = 252 - Math.sin(r * 9 + (prefersReduced ? 0 : t * 0.05)) * 5 - (1 - r) * 14;
      if (x === 20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };
  mountCanvasLoop(canvas, () => drawPoly());
}

/* ==========================================================================
   4. PRIVACY AIRLOCK + AIR-GAP 0 B LOCK
   ========================================================================== */
const AIRLOCK_DATA: Record<string, { raw: string; scrubbed: string; restored: string }> = {
  apikey: {
    raw: '使用密钥 <span class="tok-raw">sk-live-9f8a44c2e1b77d09xK</span> 校验生产支付网关的异常日志。',
    scrubbed: '使用密钥 <span class="tok-ph">[LX_KEY_01]</span> 校验生产支付网关的异常日志。',
    restored: '已定位回调超时根因，建议本地使用 sk-live-9f8a44c2e1b77d09xK 刷新签名（原词 0 落盘）。',
  },
  intranet: {
    raw: '排查内网主库 <span class="tok-raw">10.24.8.19:5432</span> 连接池抖动，并核对跳板机 <span class="tok-raw">10.24.8.204</span>。',
    scrubbed: '排查内网主库 <span class="tok-ph">[LX_IP_01]:5432</span> 连接池抖动，并核对跳板机 <span class="tok-ph">[LX_IP_02]</span>。',
    restored: '建议为 10.24.8.19:5432 开启连接复用，并限制 10.24.8.204 闲置会话时长。',
  },
  codename: {
    raw: '汇总 <span class="tok-raw">Project-Helios-Q4</span> 财报测算并准备外发至 <span class="tok-raw">lin.chen@corp.internal</span>。',
    scrubbed: '汇总 <span class="tok-ph">[LX_PROJ_01]</span> 财报测算并准备外发至 <span class="tok-ph">[LX_EMAIL_01]</span>。',
    restored: 'Project-Helios-Q4 摘要已还原，发往 lin.chen@corp.internal 的外发载荷已锁定 SHA-256。',
  },
};

function initAirlock() {
  let scene = 'apikey';
  let locked = false;

  const rawEl = document.getElementById('uber-airlock-raw');
  const scrubEl = document.getElementById('uber-airlock-scrubbed');
  const restoreEl = document.getElementById('uber-airlock-restored');
  const cloudTitle = document.getElementById('uber-cloud-title');
  const cloudMeta = document.getElementById('uber-cloud-meta');
  const restoreHead = document.getElementById('uber-restore-head');
  const meterEl = document.getElementById('airgap-meter');
  const panelEl = document.getElementById('airgap-panel');
  const toggleBtn = document.getElementById('airgap-btn');
  const bridgeStatus = document.getElementById('bridge-status');
  const lockMark = document.getElementById('bridge-lock');
  const car1 = document.getElementById('bridge-car-1');
  const car2 = document.getElementById('bridge-car-2');
  const proxyStat = document.getElementById('proc-proxy-stat');

  const render = () => {
    const item = AIRLOCK_DATA[scene];
    if (rawEl) rawEl.innerHTML = item.raw;

    if (locked) {
      panelEl?.classList.add('is-locked');
      if (toggleBtn) {
        toggleBtn.textContent = 'Air-Gap 0 B 已锁死 · 点击恢复脱敏模式';
        toggleBtn.setAttribute('aria-pressed', 'true');
      }
      if (meterEl) meterEl.textContent = '0 B · 全部公网已硬阻断';
      if (cloudTitle) cloudTitle.textContent = '02 · 公网通道已物理断开 (0 B)';
      if (cloudMeta) cloudMeta.textContent = '四进程纯本地离线';
      if (scrubEl) {
        scrubEl.innerHTML =
          '<span class="tok-raw">AIR-GAP 0 B ACTIVE</span> 全部外部网络出站强制阻断，当前任务自动交由本地 PolyStrata MoE 完成。';
      }
      if (restoreHead) restoreHead.textContent = '03 · 本地推理直出';
      if (restoreEl) restoreEl.textContent = '纯本地离线输出完成 · 全程 0 B 外发流量。';
      if (bridgeStatus) bridgeStatus.textContent = '公网已切断 · 0 B';
      lockMark?.setAttribute('opacity', '1');
      car1?.setAttribute('opacity', '0');
      car2?.setAttribute('opacity', '0');
      if (proxyStat) proxyStat.textContent = 'BLOCKED · 0 B';
    } else {
      panelEl?.classList.remove('is-locked');
      if (toggleBtn) {
        toggleBtn.textContent = '开启 Air-Gap 0 B 纯本地硬锁';
        toggleBtn.setAttribute('aria-pressed', 'false');
      }
      if (meterEl) meterEl.textContent = '1.42 KB/s · 已脱敏';
      if (cloudTitle) cloudTitle.textContent = '02 · 云端占位符 & SSE 还原';
      if (cloudMeta) cloudMeta.textContent = '0 原词泄露';
      if (scrubEl) scrubEl.innerHTML = item.scrubbed;
      if (restoreHead) restoreHead.textContent = '03 · 本机毫秒还原输出';
      if (restoreEl) restoreEl.textContent = item.restored;
      if (bridgeStatus) bridgeStatus.textContent = 'RAM 脱敏 ⇄ SSE 还原';
      lockMark?.setAttribute('opacity', '0');
      car1?.setAttribute('opacity', '1');
      car2?.setAttribute('opacity', '1');
      if (proxyStat) proxyStat.textContent = 'SCRUBBED · 1.42 KB/s';
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.dark-scene-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.dark-scene-pill').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      scene = btn.dataset.scene || 'apikey';
      render();
    });
  });

  const car1Tween = car1
    ? manageInfiniteTween(
        car1,
        gsap.to(car1, { attr: { cx: 92 }, duration: 1.5, repeat: -1, ease: 'none' })
      )
    : null;
  const car2Tween = car2
    ? manageInfiniteTween(
        car2,
        gsap.to(car2, { attr: { x: 14 }, duration: 1.5, repeat: -1, ease: 'none' })
      )
    : null;

  toggleBtn?.addEventListener('click', () => {
    locked = !locked;
    car1Tween?.setPaused(locked);
    car2Tween?.setPaused(locked);
    render();
  });

  render();
}

/* ==========================================================================
   5. 6-TIER REAL HARDWARE BENCHMARKS
   ========================================================================== */
const HW_LIST = [
  { platform: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tps: 41, score: 31.5, eq: '≈ Gemini 2.5 Pro' },
  { platform: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tps: 29.9, score: 53.4, eq: '≈ Claude Sonnet 4.6' },
  { platform: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tps: 30, score: 54.2, eq: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 50, score: 53.9, eq: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tps: 68, score: 53.9, eq: '≈ Claude Sonnet 4.6' },
  { platform: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tps: 128.5, score: 58.8, eq: '≈ Claude Opus 4.6', flagship: true },
];

function initBenchmarks() {
  const grid = document.getElementById('uber-hw-grid');
  if (!grid) return;

  const render = (filter: string) => {
    const rows = filter === 'all' ? HW_LIST : HW_LIST.filter((r) => r.platform === filter);
    grid.innerHTML = rows
      .map(
        (r) => `
      <article class="hw-tier-card ${r.flagship ? 'is-flagship' : ''}">
        <div>
          <span class="hw-pill-tag">${r.platform === 'mac' ? 'Apple Mac' : 'NVIDIA GPU'}${r.flagship ? ' · Flagship' : ''}</span>
          <h3 class="display-md">${r.name}</h3>
          <div class="hw-big-tps">${r.tps} <small>tok/s</small></div>
          <span class="hw-model-mono">${r.model}</span>
        </div>
        <div class="hw-foot-meta">
          <span>SimplexAI ${r.score}</span>
          <span>${r.eq}</span>
        </div>
      </article>`
      )
      .join('');

    if (!prefersReduced) {
      gsap.from(grid.children, {
        y: 12,
        opacity: 0,
        duration: 0.35,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }
  };

  document.querySelectorAll<HTMLButtonElement>('.bench-filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.bench-filter').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      render(btn.dataset.filter || 'all');
    });
  });

  render('all');
}

/* ==========================================================================
   6. INSTALL + ED25519 DRY-RUN + SHA-256 HASH-LOCK APPROVAL
   ========================================================================== */
const ED25519_KEY = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

const PLATFORMS: Record<string, { title: string; cmd: string; note: string }> = {
  macos: {
    title: 'macOS Apple Silicon (.dmg) · 一行安装',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
  },
  windows: {
    title: 'Windows x64 (setup.exe / portable.zip) · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '免 UAC · 内置 PowerShell & Git Bash · 升级保留 ~/.lingerx',
  },
  linux: {
    title: 'Linux x64 (.tar.gz / Docker Compose) · 一行安装',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '免 sudo · 支持 .tar.gz 与 Docker Compose · 强制 SHA-256',
  },
  mobile: {
    title: 'Android (.apk) + iOS TestFlight · 移动远程控制',
    cmd: '# 前往官方发布页获取 Android (.apk) 与 iOS TestFlight：\n# https://github.com/oldwinter/linger/releases',
    note: '原生移动端实时旁观 Live Center 与 SHA-256 外发审批',
  },
};

function initInstall() {
  let plat = 'macos';
  const titleEl = document.getElementById('uber-plat-title');
  const codeEl = document.getElementById('uber-cmd-code');
  const noteEl = document.getElementById('uber-plat-note');
  const copyBtn = document.getElementById('uber-copy-btn');
  const dryBtn = document.getElementById('uber-dryrun-btn');
  const dryLog = document.getElementById('uber-dryrun-log');

  const syncPlat = () => {
    const p = PLATFORMS[plat];
    if (titleEl) titleEl.textContent = p.title;
    if (codeEl) codeEl.textContent = p.cmd;
    if (noteEl) noteEl.textContent = p.note;
  };

  document.querySelectorAll<HTMLButtonElement>('.plat-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.plat-pill').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      plat = btn.dataset.plat || 'macos';
      syncPlat();
    });
  });
  syncPlat();

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(codeEl?.textContent || '');
    } catch {
      // ignore local clipboard restriction
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1500);
  });

  let timers: number[] = [];
  dryBtn?.addEventListener('click', () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    if (!dryLog) return;

    const steps = [
      '<div>$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh</div>',
      '<div class="log-muted">[1/4] 连接 Cloudflare Worker 边缘签名清单 (LingerX v0.13.0)...</div>',
      `<div>[2/4] 校验固定 Ed25519 公钥：${ED25519_KEY}</div>`,
      '<div class="log-muted">[3/4] 核对二进制 SHA-256 摘要 &amp; 保留 ~/.lingerx 配置目录...</div>',
      '<div><strong>[FAIL-CLOSED 验签通过]</strong> 零副作用预检完成，签名有效且未被篡改。</div>',
    ];
    dryLog.innerHTML = '';
    steps.forEach((line, idx) => {
      const id = window.setTimeout(() => {
        dryLog.insertAdjacentHTML('beforeend', line);
      }, prefersReduced ? 0 : idx * 260);
      timers.push(id);
    });
  });

  // SHA-256 Hash Lock Approval Card
  const originalPayload = JSON.stringify(
    {
      action: 'dispatch_invoice_email',
      recipient: 'finance@partner.io',
      release: 'LingerX-v0.13.0',
      total_cny: 4800,
    },
    null,
    2
  );
  const tamperedPayload = originalPayload.replace('4800', '4808');

  const preEl = document.getElementById('uber-payload-pre');
  const lockedEl = document.getElementById('uber-hash-locked');
  const liveEl = document.getElementById('uber-hash-live');
  const pillEl = document.getElementById('uber-approval-pill');
  const msgEl = document.getElementById('uber-approval-msg');
  const cardEl = document.getElementById('uber-approval-card');

  const sha256 = async (str: string) => {
    if (window.crypto?.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    return str === originalPayload
      ? '4b2f8d01a9c4e763150b8f2d4a6c9e1038f5a7b2c4d6e8f0123456789abcdef0'
      : '9c1e5a77b3d8f012468a0c2e4f6b8d0192837465a1b2c3d4e5f60718293a4b5c';
  };

  let lockedHash = '';
  let currentText = originalPayload;
  let isTampered = false;

  const updateApproval = async (mode: 'pending' | 'ok' | 'fail') => {
    if (!lockedHash) lockedHash = await sha256(originalPayload);
    const liveHash = await sha256(currentText);
    if (preEl) preEl.textContent = currentText;
    if (lockedEl) lockedEl.textContent = lockedHash;
    if (liveEl) {
      liveEl.textContent = liveHash;
      liveEl.classList.toggle('hash-mismatch', liveHash !== lockedHash);
    }
    cardEl?.classList.toggle('is-broken', mode === 'fail');
    if (pillEl) {
      pillEl.className = 'status-pill';
      if (mode === 'ok') {
        pillEl.classList.add('is-ok');
        pillEl.textContent = '已放行 ✓';
      } else if (mode === 'fail') {
        pillEl.classList.add('is-fail');
        pillEl.textContent = '1-Byte 熔断拦截';
      } else {
        pillEl.textContent = '待审批';
      }
    }
    if (msgEl) {
      if (mode === 'ok') {
        msgEl.textContent = '哈希锁校验通过：审批态与发包态 SHA-256 完全一致，外发指令已签发。';
      } else if (mode === 'fail') {
        msgEl.textContent = '检测到 1 字节篡改（4800 -> 4808）！SHA-256 哈希锁不匹配，已立即触发 Fail-Closed 熔断。';
      } else {
        msgEl.textContent = '当前载荷完整，等待点击「批准放行」或测试 1 字节篡改熔断。';
      }
    }
  };

  document.getElementById('uber-approve-btn')?.addEventListener('click', () => {
    void updateApproval(isTampered ? 'fail' : 'ok');
  });
  document.getElementById('uber-tamper-btn')?.addEventListener('click', () => {
    isTampered = true;
    currentText = tamperedPayload;
    void updateApproval('fail');
  });
  document.getElementById('uber-reset-btn')?.addEventListener('click', () => {
    isTampered = false;
    currentText = originalPayload;
    void updateApproval('pending');
  });

  void updateApproval('pending');
}

/* ==========================================================================
   7. GSAP SCROLL CHOREOGRAPHY
   ========================================================================== */
function initScroll() {
  if (prefersReduced) return;

  gsap.utils.toArray<HTMLElement>('.promo-row, .dark-elevated-card, .app-download-pill').forEach((el) => {
    gsap.from(el, {
      y: 18,
      duration: 0.55,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        once: true,
      },
    });
  });

  gsap.utils.toArray<HTMLElement>('.cbar-row').forEach((row) => {
    const fill = row.querySelector<HTMLElement>('.cbar-fill, .cbar-fill-white, .cbar-fill-gray');
    if (!fill) return;
    const w = fill.style.width;
    gsap.fromTo(
      fill,
      { width: '0%' },
      {
        width: w,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: row,
          start: 'top 90%',
          once: true,
        },
      }
    );
  });
}

initHeroDispatch();
initCityCanvas();
initPolyStrata();
initAirlock();
initBenchmarks();
initInstall();
initScroll();

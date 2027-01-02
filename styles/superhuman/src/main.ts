import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createVisibleInterval, mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function sha256Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const H = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const W = new Uint32Array(64);
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) W[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, W[i - 15]) ^ rotr(18, W[i - 15]) ^ (W[i - 15] >>> 3);
      const s1 = rotr(17, W[i - 2]) ^ rotr(19, W[i - 2]) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return H.map((v) => v.toString(16).padStart(8, '0')).join('');
}

/* ==========================================================================
   1. Nav Polarity Flip (Dark Indigo on Hero -> Quiet White on Body)
   ========================================================================== */
function initNavPolarity() {
  const nav = document.getElementById('sh-nav');
  const hero = document.getElementById('sh-hero');
  if (!nav || !hero) return;

  ScrollTrigger.create({
    trigger: hero,
    start: 'bottom top+=140',
    onEnter: () => {
      nav.classList.remove('is-dark');
      nav.classList.add('is-light');
    },
    onLeaveBack: () => {
      nav.classList.remove('is-light');
      nav.classList.add('is-dark');
    },
  });
}

/* ==========================================================================
   2. Hero Twilight Violet-Sky Atmospheric Backdrop Canvas
   ========================================================================== */
function initTwilightHero() {
  const canvas = document.getElementById('sh-hero-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');
  const liveEl = document.getElementById('sh-hero-live');
  if (!canvas || !ctx) return;

  let w = 0;
  let h = 0;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  let t = 0;
  const draw = (isStatic = true) => {
    ctx.clearRect(0, 0, w, h);

    const driftX = prefersReducedMotion ? 0 : Math.sin(t * 0.012) * 32;
    const driftY = prefersReducedMotion ? 0 : Math.cos(t * 0.01) * 20;

    // Soft violet-sky atmospheric bloom behind right portrait subject
    const g1 = ctx.createRadialGradient(w * 0.72 + driftX, h * 0.36 + driftY, 20, w * 0.72 + driftX, h * 0.36 + driftY, w * 0.48);
    g1.addColorStop(0, 'rgba(201, 180, 250, 0.28)');
    g1.addColorStop(0.42, 'rgba(116, 134, 232, 0.14)');
    g1.addColorStop(1, 'rgba(14, 12, 31, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    // Subtle twilight horizon ribbon lines
    ctx.strokeStyle = 'rgba(201, 180, 250, 0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      const yBase = h * (0.24 + i * 0.17);
      ctx.beginPath();
      for (let x = 0; x <= w; x += 40) {
        const y = yBase + Math.sin(x * 0.004 + t * 0.018 + i) * 14;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    if (!isStatic) {
      t++;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });

  if (liveEl) {
    let k = 0;
    createVisibleInterval(
      canvas,
      () => {
        k++;
        const v = (396.8 + Math.sin(k * 0.8) * 2.2).toFixed(1);
        liveEl.textContent = `${v} tok/s · DFlash2`;
      },
      1500
    );
  }
}

/* ==========================================================================
   3. Module #1: PolyStrata + BasinKV Precision Velocity Visualizer
   ========================================================================== */
interface ShTier {
  id: string;
  model: string;
  hw: string;
  desc: string;
  ctx: string;
  kvSave: string;
  tokBase: number;
  tokDflash: number;
  hot: number;
  warm: number;
  cold: number;
  canDflash: boolean;
}

const SH_TIERS: Record<string, ShTier> = {
  gpu8: {
    id: 'gpu8',
    model: 'Qwen4-35B-A3B · BasinKV Sparse',
    hw: 'NVIDIA 8 GB VRAM + 32 GB RAM',
    desc: '8 GB 消费级显卡运行 128K 超长上下文，BasinKV 稀疏卸载稳守 82–94 tok/s。',
    ctx: '128K · BasinKV -79%',
    kvSave: '-79%',
    tokBase: 88.2,
    tokDflash: 94.0,
    hot: 32,
    warm: 48,
    cold: 20,
    canDflash: false,
  },
  gpu12: {
    id: 'gpu12',
    model: 'Qwen3.8-Flash-Next 125B',
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    desc: 'RTX 3060 12 GB + 64 GB RAM 协同调度 125B Claude 级模型，三层专家无感零阻塞切换，达 45.5 tok/s。',
    ctx: '128K · BasinKV -76%',
    kvSave: '-76%',
    tokBase: 45.5,
    tokDflash: 45.5,
    hot: 38,
    warm: 44,
    cold: 18,
    canDflash: false,
  },
  gpu24: {
    id: 'gpu24',
    model: 'Qwen4-35B-A3B + DFlash2',
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    desc: '24 GB 4090 D 在 256K 上下文下实测 131–191 tok/s，启用 DFlash2 投机解码瞬间冲至 399 tok/s。',
    ctx: '256K · BasinKV -82%',
    kvSave: '-82%',
    tokBase: 191.0,
    tokDflash: 399.0,
    hot: 68,
    warm: 24,
    cold: 8,
    canDflash: true,
  },
  m5ultra: {
    id: 'm5ultra',
    model: 'Qwen4-35B-A3B · Apple Silicon',
    hw: 'Apple M5 Ultra Unified Memory',
    desc: '统一内存零拷贝直通热/温专家权重，256K 长上下文恒定 105 tok/s 静音巡航。',
    ctx: '256K · BasinKV -80%',
    kvSave: '-80%',
    tokBase: 105.0,
    tokDflash: 105.0,
    hot: 76,
    warm: 20,
    cold: 4,
    canDflash: false,
  },
};

function initPolyStrata() {
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-sh-tier]'));
  const dflashBtn = document.getElementById('sh-dflash-toggle');
  const modelEl = document.getElementById('sh-poly-model');
  const descEl = document.getElementById('sh-poly-desc');
  const tokEl = document.getElementById('sh-poly-tok');
  const hwEl = document.getElementById('sh-poly-hw');
  const ctxEl = document.getElementById('sh-poly-ctx');
  const barHot = document.getElementById('sh-bar-hot');
  const barWarm = document.getElementById('sh-bar-warm');
  const barCold = document.getElementById('sh-bar-cold');
  const pctHot = document.getElementById('sh-pct-hot');
  const pctWarm = document.getElementById('sh-pct-warm');
  const pctCold = document.getElementById('sh-pct-cold');
  const canvas = document.getElementById('sh-poly-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');

  let cur = SH_TIERS.gpu12;
  let dflash = false;
  const state = { tok: 45.5 };

  const apply = (id: string, forceDflash?: boolean) => {
    cur = SH_TIERS[id] || SH_TIERS.gpu12;
    if (typeof forceDflash === 'boolean') dflash = cur.canDflash && forceDflash;
    else if (!cur.canDflash) dflash = false;

    btns.forEach((b) => {
      const on = b.dataset.shTier === cur.id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });

    if (dflashBtn) {
      dflashBtn.classList.toggle('is-active', dflash);
      dflashBtn.setAttribute('aria-pressed', String(dflash));
      dflashBtn.textContent = dflash ? 'DFlash2 已启用 · 399 tok/s' : 'DFlash2 投机解码 (399 tok/s)';
    }

    if (modelEl) modelEl.textContent = cur.model;
    if (descEl) descEl.textContent = cur.desc;
    if (hwEl) hwEl.textContent = cur.hw;
    if (ctxEl) ctxEl.textContent = cur.ctx;
    if (barHot) barHot.style.width = `${cur.hot}%`;
    if (barWarm) barWarm.style.width = `${cur.warm}%`;
    if (barCold) barCold.style.width = `${cur.cold}%`;
    if (pctHot) pctHot.textContent = `${cur.hot}%`;
    if (pctWarm) pctWarm.textContent = `${cur.warm}%`;
    if (pctCold) pctCold.textContent = `${cur.cold}%`;

    const target = dflash && cur.canDflash ? cur.tokDflash : cur.tokBase;
    if (prefersReducedMotion) {
      state.tok = target;
      if (tokEl) tokEl.textContent = target.toFixed(1);
    } else {
      gsap.to(state, {
        tok: target,
        duration: 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          if (tokEl) tokEl.textContent = state.tok.toFixed(1);
        },
      });
    }
  };

  btns.forEach((b) => b.addEventListener('click', () => apply(b.dataset.shTier || 'gpu12')));
  dflashBtn?.addEventListener('click', () => {
    if (cur.id !== 'gpu24') apply('gpu24', true);
    else apply('gpu24', !dflash);
  });

  apply('gpu12');

  if (!canvas || !ctx) return;
  let w = 680;
  let h = 280;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(300, rect.width);
    h = 280;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const pulses = Array.from({ length: 18 }, (_, i) => ({
    lane: i % 3,
    u: (i * 0.16) % 1,
    spd: 0.005 + (i % 4) * 0.0018,
  }));

  let frame = 0;
  const render = (isStatic = true) => {
    ctx.clearRect(0, 0, w, h);

    // Subtle editorial horizontal rules
    ctx.strokeStyle = '#e8e4dd';
    ctx.lineWidth = 1;
    for (let y = 48; y < h; y += 56) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const leftPad = 18;
    const gateW = Math.min(106, w * 0.19);
    const laneX = leftPad + gateW + Math.max(36, w * 0.09);
    const curveX = Math.max(laneX + 135, w * 0.67);
    const laneW = Math.max(110, curveX - laneX - 20);
    const curveW = Math.max(92, w - curveX - 18);

    // Indigo Gate Pillar
    ctx.fillStyle = '#1b1938';
    ctx.beginPath();
    ctx.roundRect(leftPad, 88, gateW, 102, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 11.5px "JetBrains Mono", monospace';
    ctx.fillText('POLYSTRATA', leftPad + 10, 124);
    ctx.fillStyle = '#c9b4fa';
    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    ctx.fillText(dflash ? 'DFlash2 ON' : 'MoE Gate', leftPad + 10, 146);
    ctx.fillStyle = '#bcbac9';
    ctx.fillText(cur.ctx.split(' ')[0], leftPad + 10, 168);

    const lanes = [
      { y: 56, label: 'HOT · VRAM', pct: cur.hot, color: '#1b1938' },
      { y: 140, label: 'WARM · RAM', pct: cur.warm, color: '#7b66d6' },
      { y: 224, label: 'COLD · NVMe', pct: cur.cold, color: '#155555' },
    ];
    const sx = leftPad + gateW;
    const sy = 139;

    lanes.forEach((ln, idx) => {
      ctx.strokeStyle = ln.color;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(sx + 30, sy, laneX - 30, ln.y, laneX, ln.y);
      ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#e8e4dd';
      ctx.beginPath();
      ctx.roundRect(laneX, ln.y - 26, laneW, 52, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#292827';
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.fillText(`${ln.label} · ${ln.pct}%`, laneX + 10, ln.y - 8);

      // Velocity bar inside lane
      const barW = laneW - 20;
      ctx.fillStyle = '#f2efe9';
      ctx.beginPath();
      ctx.roundRect(laneX + 10, ln.y + 4, barW, 12, 4);
      ctx.fill();

      const activeW = barW * (ln.pct / 100) * (0.94 + 0.06 * Math.sin(frame * 0.06 + idx));
      ctx.fillStyle = ln.color;
      ctx.beginPath();
      ctx.roundRect(laneX + 10, ln.y + 4, activeW, 12, 4);
      ctx.fill();
    });

    const boost = dflash ? 2.3 : cur.tokBase / 68;
    pulses.forEach((p) => {
      if (!prefersReducedMotion) p.u = (p.u + p.spd * Math.max(0.7, Math.min(2.6, boost))) % 1;
      const ln = lanes[p.lane];
      const u = p.u;
      const mu = 1 - u;
      const px = mu * mu * mu * sx + 3 * mu * mu * u * (sx + 30) + 3 * mu * u * u * (laneX - 30) + u * u * u * laneX;
      const py = mu * mu * mu * sy + 3 * mu * mu * u * sy + 3 * mu * u * u * ln.y + u * u * u * ln.y;
      ctx.fillStyle = dflash && p.lane === 0 ? '#155555' : ln.color;
      ctx.beginPath();
      ctx.arc(px, py, dflash ? 4 : 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // BasinKV Envelope Curve
    if (curveW > 86) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#e8e4dd';
      ctx.beginPath();
      ctx.roundRect(curveX, 24, curveW, 232, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#292827';
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.fillText('BASINKV CURVE', curveX + 10, 44);

      const gx = curveX + 12;
      const gy = 228;
      const gw = curveW - 24;
      const gh = 152;

      ctx.strokeStyle = '#d6d1c8';
      ctx.beginPath();
      ctx.moveTo(gx, gy - gh);
      ctx.lineTo(gx, gy);
      ctx.lineTo(gx + gw, gy);
      ctx.stroke();

      // Dense OOM dashed line
      ctx.strokeStyle = '#b91c1c';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(gx, gy - 8);
      ctx.lineTo(gx + gw, gy - gh + 8);
      ctx.stroke();
      ctx.setLineDash([]);

      // BasinKV Teal Envelope
      ctx.strokeStyle = '#155555';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const u = i / 20;
        const x = gx + u * gw;
        const y = gy - 12 - Math.log1p(u * 5.2) * 20 - Math.sin(frame * 0.04 + u * 4) * 1.4;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.fillStyle = '#155555';
      ctx.fillText(`Sparse ${cur.kvSave}`, gx + 6, gy - 58);
    }

    if (!isStatic) {
      frame++;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic), { onResize: resize });
}

/* ==========================================================================
   4. 24 GB Safe Memory Relief
   ========================================================================== */
function initMemoryRelief() {
  const btn = document.getElementById('sh-relief-btn');
  const status = document.getElementById('sh-mem-status');
  const mv2 = document.getElementById('sh-mv2');
  const mv3 = document.getElementById('sh-mv3');
  const mv4 = document.getElementById('sh-mv4');
  const mb2 = document.getElementById('sh-mb2');
  const mb3 = document.getElementById('sh-mb3');
  const mb4 = document.getElementById('sh-mb4');

  let relieved = false;
  btn?.addEventListener('click', () => {
    relieved = !relieved;
    if (relieved) {
      if (status) status.textContent = '13.8 / 24.0 GB (释放 7.6 GB)';
      if (mv2) mv2.textContent = '5.4 GB';
      if (mv3) mv3.textContent = '1.6 GB';
      if (mv4) mv4.textContent = '0.6 GB';
      if (mb2) mb2.style.width = '22.5%';
      if (mb3) mb3.style.width = '6.7%';
      if (mb4) mb4.style.width = '2.5%';
      if (btn) btn.textContent = '恢复高负载快照';
    } else {
      if (status) status.textContent = '21.4 / 24.0 GB';
      if (mv2) mv2.textContent = '7.8 GB';
      if (mv3) mv3.textContent = '4.9 GB';
      if (mv4) mv4.textContent = '2.5 GB';
      if (mb2) mb2.style.width = '32.5%';
      if (mb3) mb3.style.width = '20.4%';
      if (mb4) mb4.style.width = '10.4%';
      if (btn) btn.textContent = '一键安全减压 (不杀活跃 Agent)';
    }
  });
}

/* ==========================================================================
   5. Module #2: Privacy Airlock & Air-Gap 0 B Hard Lock
   ========================================================================== */
function initAirlock() {
  const shell = document.getElementById('sh-airlock-shell');
  const rawEl = document.getElementById('sh-al-raw');
  const cloudEl = document.getElementById('sh-al-cloud');
  const resEl = document.getElementById('sh-al-restored');
  const cloudCard = document.getElementById('sh-al-cloud-card');
  const midTitle = document.getElementById('sh-al-mid-title');
  const midPill = document.getElementById('sh-al-mid-pill');
  const midFoot = document.getElementById('sh-al-mid-foot');
  const resPill = document.getElementById('sh-al-res-pill');
  const outBytes = document.getElementById('sh-out-bytes');
  const outDesc = document.getElementById('sh-out-desc');
  const airgapBtn = document.getElementById('sh-airgap-btn');
  const sceneBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-sh-scene]'));
  const procs = [1, 2, 3, 4].map((n) => document.getElementById(`sh-p${n}`));

  const scenes: Record<string, { raw: string; cloud: string; restored: string }> = {
    apikey: {
      raw: `发布边缘路由并写入密钥 <span class="sh-hi-raw">sk-live-9f8a7c4e2b11d03x</span>\n同步至新加坡生产集群。`,
      cloud: `发布边缘路由并写入密钥 <span class="sh-hi-red">[AIRLOCK_KEY_01]</span>\n同步至新加坡生产集群。`,
      restored: `✓ SSE 毫秒原位还原并由金库代填：\nexport API_KEY="<span class="sh-hi-res">sk-live-9f8a7c4e2b11d03x</span>"`,
    },
    ip: {
      raw: `诊断内网核心库 <span class="sh-hi-raw">10.24.8.19:5432</span> 慢查询，\n核对跳板 <span class="sh-hi-raw">10.24.0.4</span> 连接池。`,
      cloud: `诊断内网核心库 <span class="sh-hi-red">[INT_IP_01]:5432</span> 慢查询，\n核对跳板 <span class="sh-hi-red">[INT_IP_02]</span> 连接池。`,
      restored: `✓ 还原可执行排查指令：\npsql -h <span class="sh-hi-res">10.24.8.19</span> -p 5432 -c "EXPLAIN ANALYZE..."`,
    },
    codename: {
      raw: `审阅 <span class="sh-hi-raw">Project-Helios-V4</span> 流片报价，\n复核 <span class="sh-hi-raw">Wafer-Slot-Q3-SH</span> 排期风险。`,
      cloud: `审阅 <span class="sh-hi-red">[CODENAME_ALPHA]</span> 流片报价，\n复核 <span class="sh-hi-red">[SCHEDULE_02]</span> 排期风险。`,
      restored: `✓ 已汇总并写回本机 Memory Wiki：\n- <span class="sh-hi-res">Project-Helios-V4</span> 风险项 2 条\n- <span class="sh-hi-res">Wafer-Slot-Q3-SH</span> 建议双源备选`,
    },
  };

  let curScene = 'apikey';
  let airgap = false;

  const render = () => {
    const s = scenes[curScene] || scenes.apikey;
    if (rawEl) rawEl.innerHTML = s.raw;
    if (resEl) resEl.innerHTML = s.restored;

    if (airgap) {
      shell?.classList.add('is-airgap');
      cloudCard?.classList.add('is-blocked');
      airgapBtn?.classList.add('is-danger');
      airgapBtn?.setAttribute('aria-pressed', 'true');
      if (airgapBtn) airgapBtn.textContent = 'Air-Gap 0 B 已锁死 (点击恢复)';
      if (midTitle) midTitle.textContent = '02 · OUTBOUND CHANNEL (BLOCKED)';
      if (midPill) {
        midPill.textContent = '0 B 硬阻断';
        midPill.className = 'sh-air-pill pill-blocked';
      }
      if (cloudEl) {
        cloudEl.innerHTML = `<span class="sh-hi-raw">[AIR-GAP 0 B HARD LOCK]</span>\n四进程全部公网出站已硬阻断归零。\n推理请求已切换至本地 PolyStrata 引擎。`;
      }
      if (midFoot) midFoot.textContent = '四进程纯本地离线运行，0 字节触达公网。';
      if (resPill) resPill.textContent = 'LOCAL 0 B';
      if (outBytes) outBytes.textContent = '0 B';
      if (outDesc) outDesc.textContent = '四进程纯本地硬锁 · 0 B 公网出站';
      procs.forEach((p) => {
        if (p) p.textContent = '0 B';
      });
    } else {
      shell?.classList.remove('is-airgap');
      cloudCard?.classList.remove('is-blocked');
      airgapBtn?.classList.remove('is-danger');
      airgapBtn?.setAttribute('aria-pressed', 'false');
      if (airgapBtn) airgapBtn.textContent = '开启 Air-Gap 0 B 纯本地硬锁';
      if (midTitle) midTitle.textContent = '02 · CLOUD PAYLOAD (REDACTED)';
      if (midPill) {
        midPill.textContent = '0 明文泄漏';
        midPill.className = 'sh-air-pill pill-indigo';
      }
      if (cloudEl) cloudEl.innerHTML = s.cloud;
      if (midFoot) midFoot.textContent = '云端端点仅见脱敏占位符。';
      if (resPill) resPill.textContent = '0.4 ms 还原';
      if (outBytes) outBytes.textContent = '2.0 KB';
      if (outDesc) outDesc.textContent = '仅脱敏占位符 · 原词 0 B 离机';
      if (procs[0]) procs[0].textContent = '1.2 KB';
      if (procs[1]) procs[1].textContent = '0 B';
      if (procs[2]) procs[2].textContent = '0.8 KB';
      if (procs[3]) procs[3].textContent = '0 B';
    }
  };

  sceneBtns.forEach((b) => {
    b.addEventListener('click', () => {
      sceneBtns.forEach((x) => {
        x.classList.remove('is-active');
        x.setAttribute('aria-selected', 'false');
      });
      b.classList.add('is-active');
      b.setAttribute('aria-selected', 'true');
      curScene = b.dataset.shScene || 'apikey';
      render();
    });
  });

  airgapBtn?.addEventListener('click', () => {
    airgap = !airgap;
    render();
  });

  render();
}

/* ==========================================================================
   6. Module #3: Hardware Table & LoCoMo / Linger Benchmark Bars
   ========================================================================== */
const SH_HW = [
  { v: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: '41 tok/s', score: '31.5', tier: '≈ Gemini 2.5 Pro', opus: false },
  { v: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: '29.9 tok/s', score: '53.4', tier: '≈ Claude Sonnet 4.6', opus: false },
  { v: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: '30 tok/s', score: '54.2', tier: '≈ Claude Sonnet 4.6', opus: false },
  { v: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: '50 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6', opus: false },
  { v: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: '68 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6', opus: false },
  { v: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: '128.5 tok/s', score: '58.8', tier: '≈ Claude Opus 4.6', opus: true },
];

function initBenchmarks() {
  const tbody = document.getElementById('sh-hw-body');
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-sh-hw]'));

  const draw = (f: string) => {
    if (!tbody) return;
    const rows = f === 'all' ? SH_HW : SH_HW.filter((r) => r.v === f);
    tbody.innerHTML = rows
      .map(
        (r) => `
        <tr>
          <td><strong>${r.hw}</strong></td>
          <td class="sh-mono">${r.model}</td>
          <td class="sh-mono"><strong>${r.speed}</strong></td>
          <td class="sh-mono"><strong>${r.score}</strong></td>
          <td><span class="sh-tier-pill ${r.opus ? 'is-opus' : ''}">${r.tier}</span></td>
        </tr>`
      )
      .join('');
  };

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => {
        x.classList.remove('is-active');
        x.setAttribute('aria-selected', 'false');
      });
      b.classList.add('is-active');
      b.setAttribute('aria-selected', 'true');
      draw(b.dataset.shHw || 'all');
    });
  });

  draw('all');

  const bars = Array.from(document.querySelectorAll<HTMLElement>('.sh-eval-bar'));
  if (prefersReducedMotion) {
    bars.forEach((b) => (b.style.width = `${b.dataset.w || '0'}%`));
  } else {
    ScrollTrigger.create({
      trigger: '#benchmarks',
      start: 'top 76%',
      once: true,
      onEnter: () => {
        bars.forEach((b, i) => {
          gsap.to(b, { width: `${b.dataset.w || '0'}%`, duration: 0.75, delay: i * 0.05, ease: 'power3.out' });
        });
      },
    });
  }
}

/* ==========================================================================
   7. Module #4: Deep-Teal Closing Band Install + Ed25519 + SHA-256 Approval
   ========================================================================== */
function initTealInstall() {
  const osTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-sh-os]'));
  const cmdEl = document.getElementById('sh-install-cmd');
  const noteEl = document.getElementById('sh-pkg-note');
  const copyBtn = document.getElementById('sh-copy-btn');
  const dryBtn = document.getElementById('sh-dryrun-btn');
  const term = document.getElementById('sh-dryrun-term');

  const map: Record<string, { cmd: string; note: string }> = {
    macos: {
      cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      note: 'macOS Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 · 升级保留 ~/.lingerx',
    },
    windows: {
      cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
      note: 'Windows x64 (setup.exe / portable.zip) · 内置 PowerShell & Git Bash · 无需 WSL · 免 UAC',
    },
    linux: {
      cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      note: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo · 强制 SHA-256 校验',
    },
    mobile: {
      cmd: 'https://lingerx.oldwinter.top/downloads#mobile',
      note: 'Android (.apk) + iOS TestFlight · 局域网加密直连本机 Live Center',
    },
  };

  let curCmd = map.macos.cmd;
  osTabs.forEach((t) => {
    t.addEventListener('click', () => {
      osTabs.forEach((x) => {
        x.classList.remove('is-active');
        x.setAttribute('aria-selected', 'false');
      });
      t.classList.add('is-active');
      t.setAttribute('aria-selected', 'true');
      const d = map[t.dataset.shOs || 'macos'] || map.macos;
      curCmd = d.cmd;
      if (cmdEl) cmdEl.textContent = d.cmd;
      if (noteEl) noteEl.textContent = d.note;
      if (copyBtn) copyBtn.textContent = '复制命令';
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(curCmd);
    } catch {
      // silent
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => (copyBtn.textContent = '复制命令'), 1800);
  });

  let timer: number | null = null;
  dryBtn?.addEventListener('click', () => {
    if (!term) return;
    if (timer) window.clearTimeout(timer);
    term.innerHTML = '';
    const steps = [
      { cls: 'sh-tt-muted', txt: '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh' },
      { cls: '', txt: '[1/4] 连接 Cloudflare Worker 边缘验签节点 (Fail-Closed)...' },
      { cls: '', txt: '[2/4] 核对固定 Ed25519 公钥指纹: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: 'sh-tt-ok', txt: '[3/4] ✓ Ed25519 验签通过 · v0.13.0 二进制 SHA-256 一致' },
      { cls: 'sh-tt-ok', txt: '[4/4] ✓ DRY_RUN 零副作用预检完成（完整保留 ~/.lingerx）' },
    ];
    let i = 0;
    const next = () => {
      if (i >= steps.length) return;
      const d = document.createElement('div');
      d.className = steps[i].cls;
      d.textContent = steps[i].txt;
      term.appendChild(d);
      i++;
      if (i < steps.length) timer = window.setTimeout(next, prefersReducedMotion ? 10 : 300);
    };
    next();
  });

  // SHA-256 Payload Hash-Lock Approval Card
  const orig = `{
  "channel": "outbound.email_send",
  "recipient": "eng-leads@acme.internal",
  "airlock_redacted": true,
  "verify_mode": "ed25519-fail-closed",
  "attachments": 1
}`;
  const bad = `{
  "channel": "outbound.email_send",
  "recipient": "eng-leads@acme.internal",
  "airlock_redacted": true,
  "verify_mode": "ed25519-fail-closed",
  "attachments": 2
}`;

  const hOrig = sha256Hex(orig);
  const hBad = sha256Hex(bad);

  const panel = document.getElementById('sh-approval-panel');
  const badge = document.getElementById('sh-ap-badge');
  const pre = document.getElementById('sh-payload-pre');
  const lockEl = document.getElementById('sh-hash-lock');
  const nowEl = document.getElementById('sh-hash-now');
  const alertEl = document.getElementById('sh-meltdown-alert');
  const approveBtn = document.getElementById('sh-approve-btn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('sh-tamper-btn');
  const resetBtn = document.getElementById('sh-reset-btn');

  let state: 'pending' | 'approved' | 'tampered' = 'pending';

  const draw = () => {
    if (lockEl) lockEl.textContent = hOrig;
    panel?.classList.remove('is-tampered', 'is-approved');

    if (state === 'tampered') {
      panel?.classList.add('is-tampered');
      if (badge) {
        badge.textContent = '哈希失配 · 已熔断';
        badge.className = 'sh-ap-badge is-tampered';
      }
      if (pre) pre.innerHTML = bad.replace(': 2', ': <span class="sh-tamper-hi">2</span>');
      if (nowEl) {
        nowEl.textContent = hBad;
        nowEl.className = 'sh-hash-bad';
      }
      if (alertEl) alertEl.hidden = false;
      if (approveBtn) {
        approveBtn.disabled = true;
        approveBtn.textContent = '已熔断：禁止放行 (SHA-256 失配)';
      }
    } else if (state === 'approved') {
      panel?.classList.add('is-approved');
      if (badge) {
        badge.textContent = '已验签放行 ✓';
        badge.className = 'sh-ap-badge is-approved';
      }
      if (pre) pre.textContent = orig;
      if (nowEl) {
        nowEl.textContent = hOrig;
        nowEl.className = 'sh-hash-ok';
      }
      if (alertEl) alertEl.hidden = true;
      if (approveBtn) {
        approveBtn.disabled = false;
        approveBtn.textContent = 'SHA-256 一致 · 已签名放行 ✓';
      }
    } else {
      if (badge) {
        badge.textContent = '待签名审批';
        badge.className = 'sh-ap-badge is-pending';
      }
      if (pre) pre.textContent = orig;
      if (nowEl) {
        nowEl.textContent = hOrig;
        nowEl.className = 'sh-hash-ok';
      }
      if (alertEl) alertEl.hidden = true;
      if (approveBtn) {
        approveBtn.disabled = false;
        approveBtn.textContent = '核验 SHA-256 并批准放行';
      }
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (state !== 'tampered') {
      state = 'approved';
      draw();
    }
  });
  tamperBtn?.addEventListener('click', () => {
    state = 'tampered';
    draw();
  });
  resetBtn?.addEventListener('click', () => {
    state = 'pending';
    draw();
  });

  draw();
}

function initScrollMotion() {
  if (prefersReducedMotion) return;
  const groups = ['.sh-feature-trio > div', '.sh-editorial-two > article', '.sh-tier-grid > div'];
  groups.forEach((sel) => {
    const els = gsap.utils.toArray<HTMLElement>(sel);
    if (!els.length) return;
    gsap.fromTo(
      els,
      { y: 18, opacity: 0.92 },
      {
        y: 0,
        opacity: 1,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: { trigger: els[0], start: 'top 88%', once: true },
      }
    );
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initNavPolarity();
  initTwilightHero();
  initPolyStrata();
  initMemoryRelief();
  initAirlock();
  initBenchmarks();
  initTealInstall();
  initScrollMotion();
});

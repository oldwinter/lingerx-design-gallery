import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. Navigation Drawer
   ========================================================================== */
function initNav(): void {
  const btn = document.getElementById('sfMenuBtn');
  const drawer = document.getElementById('sfMobileDrawer');
  btn?.addEventListener('click', () => {
    const open = drawer?.classList.toggle('is-open') ?? false;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    drawer?.setAttribute('aria-hidden', open ? 'false' : 'true');
  });
  drawer?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      drawer.classList.remove('is-open');
      btn?.setAttribute('aria-expanded', 'false');
      drawer.setAttribute('aria-hidden', 'true');
    });
  });
}

/* ==========================================================================
   2. Hero Faint Blue Grid + Crystalline Lattice Canvas + Signature Pause Button
   ========================================================================== */
function initHeroGridCanvas(): void {
  const canvas = document.getElementById('sfHeroCanvas') as HTMLCanvasElement | null;
  const pauseBtn = document.getElementById('sfPauseBtn');
  const pauseGlyph = document.getElementById('sfPauseGlyph');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0;
  let h = 0;
  let paused = prefersReduced;
  let elapsed = 0;
  let lastTs = performance.now();

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    w = Math.max(1, r.width);
    h = Math.max(1, r.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const draw = (t: number) => {
    ctx.clearRect(0, 0, w, h);

    // Faint blue architectural square grid (Snowflake hero aesthetic)
    const step = 48;
    ctx.strokeStyle = 'rgba(36, 158, 220, 0.085)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Soft radial sky glow behind center
    const halo = ctx.createRadialGradient(w * 0.5, h * 0.3, 10, w * 0.5, h * 0.3, Math.max(w, h) * 0.48);
    halo.addColorStop(0, 'rgba(36, 158, 220, 0.11)');
    halo.addColorStop(0.55, 'rgba(196, 232, 248, 0.06)');
    halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h);

    // Dashed connector boxes on left & right flanks (Snowflake architectural blueprint motif)
    const boxes = [
      { x: w * 0.06, y: 74, bw: 96, bh: 64 },
      { x: w * 0.84, y: 84, bw: 112, bh: 72 },
      { x: w * 0.08, y: 268, bw: 108, bh: 68 },
      { x: w * 0.82, y: 256, bw: 98, bh: 64 },
    ];
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(36, 158, 220, 0.28)';
    ctx.lineWidth = 1.2;
    boxes.forEach((b, i) => {
      const dy = Math.sin(t * 0.9 + i * 1.4) * 5;
      ctx.strokeRect(b.x, b.y + dy, b.bw, b.bh);
      // Crystalline pulse dot traveling along grid perimeter
      const p = (t * 0.35 + i * 0.23) % 1;
      const px = b.x + p * b.bw;
      ctx.fillStyle = '#249edc';
      ctx.beginPath();
      ctx.arc(px, b.y + dy, 3, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Subtle rotating 6-point snowflake lattice rings on far sides
    [
      { cx: w * 0.09, cy: h * 0.36, r: 58 },
      { cx: w * 0.91, cy: h * 0.34, r: 66 },
    ].forEach((s, idx) => {
      ctx.save();
      ctx.translate(s.cx, s.cy);
      ctx.rotate(t * (idx === 0 ? 0.12 : -0.1));
      ctx.strokeStyle = 'rgba(36, 158, 220, 0.16)';
      ctx.lineWidth = 1.4;
      for (let a = 0; a < 6; a++) {
        const ang = (Math.PI / 3) * a;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang) * s.r, Math.sin(ang) * s.r);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, s.r * 0.55, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });
  };

  draw(0);

  let rafId = 0;
  const loop = (now: number) => {
    if (paused) {
      rafId = 0;
      return;
    }
    elapsed += (now - lastTs) * 0.001;
    draw(elapsed);
    lastTs = now;
    rafId = requestAnimationFrame(loop);
  };

  pauseBtn?.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
    if (pauseGlyph) pauseGlyph.textContent = paused ? '▶' : '❚❚';
    if (!paused && !rafId) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  });

  if (prefersReduced && pauseGlyph) {
    pauseGlyph.textContent = '▶';
    pauseBtn?.setAttribute('aria-pressed', 'true');
  }

  if (!paused) {
    rafId = requestAnimationFrame(loop);
  }
}

/* ==========================================================================
   3. Interactive Module 1: PolyStrata + BasinKV Orbit Canvas
   ========================================================================== */
interface SfTier {
  hw: string;
  speedLabel: string;
  model: string;
  ctx: string;
  split: string;
  vram: string;
  hot: number;
  warm: number;
  cold: number;
  note: string;
}

const SF_TIERS: Record<string, SfTier> = {
  rtx8: {
    hw: '消费级 8 GB 显卡 + 32 GB RAM',
    speedLabel: '82–94',
    model: 'Qwen4-35B-A3B · BasinKV 稀疏长上下文',
    ctx: '128K 稀疏卸载',
    split: '32% VRAM · 50% RAM · 18% NVMe',
    vram: '7.4 / 8.0 GB 零溢出',
    hot: 0.32,
    warm: 0.5,
    cold: 0.18,
    note: '消费级 8 GB 显存在 BasinKV 稀疏卸载加持下稳定 82–94 tok/s @ 128K。',
  },
  rtx12: {
    hw: 'RTX 3060 12 GB + 64 GB RAM',
    speedLabel: '45.5',
    model: 'Qwen3.8-Flash-Next (125B MoE)',
    ctx: '128K 稀疏卸载',
    split: '18% VRAM · 56% RAM · 26% NVMe',
    vram: '11.4 / 12.0 GB 零阻塞',
    hot: 0.18,
    warm: 0.56,
    cold: 0.26,
    note: '热专家常驻显存，温专家驻留系统内存，冷专家从 NVMe 按需异步预取，12 GB 显卡驱动 125B 模型。',
  },
  rtx24: {
    hw: 'RTX 4090 D 24 GB + 64 GB RAM',
    speedLabel: '131–191',
    model: 'Qwen4-35B-A3B · 256K + DFlash2',
    ctx: '256K 工程级上下文',
    split: '64% VRAM · 28% RAM · 8% NVMe',
    vram: '21.8 / 24.0 GB 满速',
    hot: 0.64,
    warm: 0.28,
    cold: 0.08,
    note: '开启左侧「DFLASH2 投机解码」按钮，RTX 4090 D 峰值跃升至 399 tok/s @ 256K。',
  },
  m5: {
    hw: 'Apple M5 Ultra 统一内存',
    speedLabel: '105',
    model: 'Qwen4-35B-A3B · Unified Memory',
    ctx: '256K 恒定长上下文',
    split: '78% Unified Hot · 22% Warm',
    vram: '统一内存零拷贝直通',
    hot: 0.78,
    warm: 0.2,
    cold: 0.02,
    note: 'Apple M5 Ultra 统一高带宽内存配合 BasinKV，在 256K 上下文下恒定输出 105 tok/s。',
  },
};

function initPolyStrata(): void {
  const hwEl = document.getElementById('sfPolyHw');
  const speedEl = document.getElementById('sfPolySpeed');
  const modelEl = document.getElementById('sfPolyModel');
  const ctxEl = document.getElementById('sfPolyCtx');
  const splitEl = document.getElementById('sfPolySplit');
  const vramEl = document.getElementById('sfPolyVram');
  const noteEl = document.getElementById('sfPolyNote');
  const dflashBtn = document.getElementById('sfDflashBtn');
  const dflashText = document.getElementById('sfDflashText');
  const tabs = document.querySelectorAll<HTMLButtonElement>('#polystrata [data-tier]');

  let current = 'rtx12';
  let dflashOn = false;
  const anim = { hot: 0.18, warm: 0.56, cold: 0.26, pace: 1 };

  const sync = () => {
    const t = SF_TIERS[current];
    const boost = current === 'rtx24' && dflashOn;
    if (hwEl) hwEl.textContent = t.hw;
    if (modelEl) modelEl.textContent = boost ? 'Qwen4-35B-A3B · DFlash2 投机解码 ON' : t.model;
    if (ctxEl) ctxEl.textContent = t.ctx;
    if (splitEl) splitEl.textContent = t.split;
    if (vramEl) vramEl.textContent = t.vram;
    if (noteEl) {
      noteEl.textContent = boost
        ? 'DFlash2 投机解码已激活：RTX 4090 D 24 GB 实测峰值 399 tok/s @ 256K。'
        : t.note;
    }
    if (dflashBtn && dflashText) {
      dflashBtn.setAttribute('aria-pressed', boost ? 'true' : 'false');
      dflashText.textContent = boost ? '已开启 (399 tok/s)' : current === 'rtx24' ? '点击开启' : '仅 4090 D 可用';
    }
    if (speedEl) {
      const targetStr = boost ? '399' : t.speedLabel;
      if (prefersReduced || targetStr.includes('–')) {
        speedEl.textContent = targetStr;
      } else {
        const targetNum = parseFloat(targetStr);
        const startNum = parseFloat(speedEl.textContent || '45') || 45;
        const o = { v: startNum };
        gsap.to(o, {
          v: targetNum,
          duration: 0.5,
          ease: 'power2.out',
          onUpdate: () => {
            speedEl.textContent = Number.isInteger(targetNum) ? Math.round(o.v).toString() : o.v.toFixed(1);
          },
        });
      }
    }

    gsap.to(anim, {
      hot: t.hot,
      warm: t.warm,
      cold: t.cold,
      pace: boost ? 2.5 : current === 'rtx24' ? 1.6 : 1,
      duration: prefersReduced ? 0 : 0.55,
      ease: 'power2.out',
    });
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      current = tab.dataset.tier || 'rtx12';
      if (current !== 'rtx24') dflashOn = false;
      tabs.forEach((b) => {
        const on = b === tab;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      sync();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    if (current !== 'rtx24') {
      current = 'rtx24';
      tabs.forEach((b) => {
        const on = b.dataset.tier === 'rtx24';
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      dflashOn = true;
    } else {
      dflashOn = !dflashOn;
    }
    sync();
  });

  sync();

  // Snowflake Platform Orbit Diagram + BasinKV Curve Canvas
  const canvas = document.getElementById('sfPolyCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let cw = 0;
  let ch = 0;

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    cw = Math.max(1, r.width);
    ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const draw = (ms: number) => {
    const t = ms * 0.001;
    ctx.fillStyle = '#fbfbfb';
    ctx.fillRect(0, 0, cw, ch);

    // Left Half: Snowflake Radial Blue Halo + Dotted Orbit Diagram
    const cx = cw * 0.28;
    const cy = ch * 0.44;
    const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, 110);
    halo.addColorStop(0, 'rgba(36, 158, 220, 0.28)');
    halo.addColorStop(0.65, 'rgba(196, 232, 248, 0.16)');
    halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, 110, 0, Math.PI * 2);
    ctx.fill();

    // Dotted orbital rings
    ctx.save();
    ctx.setLineDash([4, 5]);
    [46, 82].forEach((rad, i) => {
      ctx.strokeStyle = i === 0 ? '#249edc' : '#a0bbcc';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();

    // Center Hot VRAM Snowflake Core
    ctx.fillStyle = '#249edc';
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 10px Figtree, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VRAM', cx, cy + 3);

    // Orbiting Satellite Nodes (Snowflake orbit-node style)
    const sats = [
      { label: 'HOT', r: 46, speed: 0.7, off: 0 },
      { label: 'RAM', r: 82, speed: 0.45, off: 2.1 },
      { label: 'NVMe', r: 82, speed: 0.45, off: 4.2 },
    ];
    sats.forEach((s) => {
      const ang = t * s.speed * anim.pace + s.off;
      const sx = cx + Math.cos(ang) * s.r;
      const sy = cy + Math.sin(ang) * s.r;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#249edc';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(sx, sy, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#11567f';
      ctx.font = '800 9px Figtree, sans-serif';
      ctx.fillText(s.label, sx, sy + 3);
    });
    ctx.textAlign = 'left';

    // Right Half: 3-Tier Strata Bars + BasinKV Sparse Attention Curve
    const rx = cw * 0.54;
    const rw = cw - rx - 22;
    const tiers = [
      { name: 'Hot VRAM', ratio: anim.hot, y: 42, col: '#249edc' },
      { name: 'Warm RAM', ratio: anim.warm, y: 94, col: '#11567f' },
      { name: 'Cold NVMe', ratio: anim.cold, y: 146, col: '#68777f' },
    ];
    tiers.forEach((tr) => {
      ctx.fillStyle = '#ecf1f5';
      ctx.beginPath();
      ctx.roundRect(rx, tr.y, rw, 18, 45);
      ctx.fill();

      ctx.fillStyle = tr.col;
      ctx.beginPath();
      ctx.roundRect(rx, tr.y, Math.max(24, rw * tr.ratio), 18, 45);
      ctx.fill();

      ctx.fillStyle = '#101314';
      ctx.font = '800 11px Figtree, sans-serif';
      ctx.fillText(`${tr.name} · ${Math.round(tr.ratio * 100)}%`, rx, tr.y - 6);
    });

    // BasinKV Curve along bottom
    const bx = 22;
    const bw = cw - 44;
    const by = 224;
    const bh = ch - by - 16;
    ctx.fillStyle = '#11567f';
    ctx.font = '800 11px Figtree, sans-serif';
    ctx.fillText('BASINKV SPARSE KV-CACHE CURVE (128K–256K)', bx, by - 6);

    ctx.beginPath();
    ctx.moveTo(bx, by + bh);
    for (let x = 0; x <= bw; x += 6) {
      const u = x / bw;
      const v = Math.min(1, Math.exp(-u * 8.5) * 0.8 + Math.exp(-(1 - u) * 7) * 0.88 + 0.14 + Math.sin(u * 16 - t * 2.4 * anim.pace) * 0.035);
      ctx.lineTo(bx + x, by + bh * (1 - v));
    }
    ctx.lineTo(bx + bw, by + bh);
    ctx.closePath();
    ctx.fillStyle = 'rgba(36, 158, 220, 0.18)';
    ctx.fill();
    ctx.strokeStyle = '#249edc';
    ctx.lineWidth = 2;
    ctx.stroke();
  };

  draw(0);
  if (!prefersReduced) {
    const tick = (ms: number) => {
      draw(ms);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

/* ==========================================================================
   4. Interactive Module 2: Privacy Airlock + Air-Gap 0 B
   ========================================================================== */
const SF_SCENARIOS: Record<string, { raw: string; mask: string; restore: string; bytes: string }> = {
  apikey: {
    raw: '核验并轮换生产凭据 <span class="sf-secret">sk-prod-77a9e04c1b82f60a</span>，同步刷新本地部署配置。',
    mask: '核验并轮换生产凭据 <span class="sf-mask">{{RAM_CREDENTIAL_01}}</span>，同步刷新本地部署配置。',
    restore: '本机 SSE 已毫秒级原位还原 <span class="sf-secret">sk-prod-77a9e04c1b82f60a</span>，明文密钥全程零离机。',
    bytes: '384 B',
  },
  intranet: {
    raw: '诊断内网核心集群节点 <span class="sf-secret">10.24.8.19:5432</span> 慢查询日志并生成索引方案。',
    mask: '诊断内网核心集群节点 <span class="sf-mask">{{RAM_INTRANET_IP_02}}</span> 慢查询日志并生成索引方案。',
    restore: '索引脚本已在本地原位绑定至 <span class="sf-secret">10.24.8.19:5432</span>，企业内网拓扑对外零暴露。',
    bytes: '412 B',
  },
  codename: {
    raw: '整理机密代号 <span class="sf-secret">Project-Polaris-26</span> 的季度评审纪要并归档至 Memory Wiki。',
    mask: '整理机密代号 <span class="sf-mask">{{RAM_PROJECT_CODE_03}}</span> 的季度评审纪要并归档至 Memory Wiki。',
    restore: '已写入本机 Markdown 知识图谱并原位还原 <span class="sf-secret">Project-Polaris-26</span>，外发受哈希锁管控。',
    bytes: '356 B',
  },
};

function initAirlock(): void {
  const card = document.getElementById('sfAirlockCard');
  const btn = document.getElementById('sfAirgapBtn');
  const label = document.getElementById('sfAirgapLabel');
  const stat = document.getElementById('sfOutboundStat');
  const desc = document.getElementById('sfOutboundDesc');
  const rawEl = document.getElementById('sfAirlockRaw');
  const maskEl = document.getElementById('sfAirlockMask');
  const restEl = document.getElementById('sfAirlockRestore');
  const midTag = document.getElementById('sfMidTag');
  const midCap = document.getElementById('sfMidCaption');
  const restTag = document.getElementById('sfRestoreTag');
  const auditProxy = document.getElementById('sfAuditProxy');
  const chips = document.querySelectorAll<HTMLButtonElement>('#airlock [data-sc]');

  let scKey = 'apikey';
  let airgap = false;

  const update = () => {
    const s = SF_SCENARIOS[scKey];
    if (rawEl) rawEl.innerHTML = s.raw;
    if (restEl) restEl.innerHTML = s.restore;
    card?.classList.toggle('is-airgap', airgap);
    btn?.setAttribute('aria-pressed', airgap ? 'true' : 'false');

    if (airgap) {
      if (label) label.textContent = 'AIR-GAP 0 B 已锁定（点击解除）';
      if (stat) stat.textContent = '0 B';
      if (desc) desc.textContent = '四进程纯本地离线硬锁生效 · 公网出站归零';
      if (midTag) midTag.textContent = 'STEP 02 · AIR-GAP 0 B 熔断';
      if (maskEl) {
        maskEl.innerHTML =
          '所有公网出站通道已被四进程纯本地硬锁彻底切断（0 B）。当前任务由本机 PolyStrata 100% 离线推理闭环完成。';
      }
      if (midCap) midCap.textContent = '0 B 公网字节 · 零云端依赖';
      if (restTag) restTag.textContent = 'STEP 03 · 纯本地闭环 0 B';
      if (auditProxy) auditProxy.textContent = '0 B (已硬阻断)';
      document.querySelectorAll('.sf-proc-tag').forEach((el) => {
        el.textContent = 'Air-Gap 硬锁 · 0 B';
        el.classList.add('text-sf-blue');
      });
    } else {
      if (label) label.textContent = '开启 AIR-GAP 0 B 四进程硬锁';
      if (stat) stat.textContent = s.bytes;
      if (desc) desc.textContent = '公网出站流量（仅无意义占位符）';
      if (midTag) midTag.textContent = 'STEP 02 · 出站占位符载荷';
      if (maskEl) maskEl.innerHTML = s.mask;
      if (midCap) midCap.textContent = '云端全程零可见明文密钥与内网地址';
      if (restTag) restTag.textContent = 'STEP 03 · SSE 毫秒级还原';
      if (auditProxy) auditProxy.textContent = `${s.bytes} (仅占位符)`;
      document.querySelectorAll('.sf-proc-tag').forEach((el, idx) => {
        el.textContent = idx === 0 ? '气闸脱敏托管' : '实时旁观 · 可接管';
        el.classList.remove('text-sf-blue');
      });
    }
  };

  chips.forEach((c) => {
    c.addEventListener('click', () => {
      scKey = c.dataset.sc || 'apikey';
      chips.forEach((x) => {
        const active = x === c;
        x.classList.toggle('is-active', active);
        x.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      update();
    });
  });

  btn?.addEventListener('click', () => {
    airgap = !airgap;
    update();
  });

  update();
}

/* ==========================================================================
   5. Interactive Module 3: 6 Hardware Tiers + LoCoMo 95.0% + Linger Benchmark
   ========================================================================== */
const SF_HW = [
  { vendor: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: 41, score: 31.5, eq: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: 29.9, score: 53.4, eq: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: 30, score: 54.2, eq: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 50, score: 53.9, eq: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: 68, score: 53.9, eq: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: 128.5, score: 58.8, eq: '≈ Claude Opus 4.6' },
];

const SF_LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, lead: true },
  { name: 'Zep', val: 94.7, lead: false },
  { name: 'Mem0', val: 92.5, lead: false },
  { name: 'Hindsight', val: 92.0, lead: false },
  { name: 'GPT-4o-mini', val: 72.9, lead: false },
  { name: 'OpenAI Memory', val: 52.9, lead: false },
];

const SF_LINGER = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, label: '55.6% (20/36)', lead: true },
  { name: 'GPT-5.6-Sol', val: 41.7, label: '41.7%', lead: false },
  { name: 'GPT-5.6-Luna', val: 22.2, label: '22.2%', lead: false },
];

function initBenchmarks(): void {
  const table = document.getElementById('sfHwTable');
  const tabs = document.querySelectorAll<HTMLButtonElement>('#benchmarks [data-hw]');

  const renderTable = (filter: string) => {
    if (!table) return;
    const rows = filter === 'all' ? SF_HW : SF_HW.filter((r) => r.vendor === filter);
    table.innerHTML =
      `<div class="sf-hw-row sf-hw-head">
        <span>硬件档位</span><span>实测模型与量化</span><span>吞吐速度</span><span>SimplexAI</span><span>能力对标层级</span>
      </div>` +
      rows
        .map(
          (r) => `
      <div class="sf-hw-row">
        <strong>${r.tier}</strong>
        <span class="sf-mono">${r.model}</span>
        <div class="sf-speed-wrap">
          <strong class="text-sf-blue">${r.speed} tok/s</strong>
          <div class="sf-bar-bg"><div class="sf-bar-fill" data-w="${((r.speed / 128.5) * 100).toFixed(1)}%"></div></div>
        </div>
        <strong>${r.score.toFixed(1)}</strong>
        <span class="content-tag">${r.eq}</span>
      </div>`
        )
        .join('');

    table.querySelectorAll<HTMLElement>('.sf-bar-fill').forEach((bar) => {
      const w = bar.dataset.w || '0%';
      if (prefersReduced) bar.style.width = w;
      else gsap.to(bar, { width: w, duration: 0.6, ease: 'power2.out' });
    });
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((x) => {
        const active = x === tab;
        x.classList.toggle('is-active', active);
        x.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      renderTable(tab.dataset.hw || 'all');
    });
  });

  renderTable('all');

  const locEl = document.getElementById('sfLocomoBars');
  if (locEl) {
    locEl.innerHTML = SF_LOCOMO.map(
      (d) => `
      <div class="sf-bar-item ${d.lead ? 'is-lead' : ''}">
        <div class="sf-bar-meta"><span>${d.name}</span><strong>${d.val.toFixed(1)}%</strong></div>
        <div class="sf-bar-bg"><div class="sf-bar-fill-muted" style="width:${d.val}%"></div></div>
      </div>`
    ).join('');
  }

  const lbEl = document.getElementById('sfLingerBars');
  if (lbEl) {
    lbEl.innerHTML = SF_LINGER.map(
      (d) => `
      <div class="sf-bar-item ${d.lead ? 'is-lead' : ''}">
        <div class="sf-bar-meta"><span>${d.name}</span><strong>${d.label}</strong></div>
        <div class="sf-bar-bg"><div class="sf-bar-fill-muted" style="width:${Math.min(100, d.val * 1.45).toFixed(1)}%"></div></div>
      </div>`
    ).join('');
  }
}

/* ==========================================================================
   6. Interactive Module 4: 4-Platform Install + Ed25519 + SHA-256 Approval
   ========================================================================== */
const SF_OS: Record<string, { desc: string; cmd: string }> = {
  macos: {
    desc: 'macOS Apple Silicon (.dmg) · 免 sudo · 强制 SHA-256 · 升级保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  windows: {
    desc: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 内置 PowerShell & Git Bash，无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
  },
  linux: {
    desc: 'Linux x64 (.tar.gz / Docker Compose) · 原生支持 LINGERX_DRY_RUN=1 预检',
    cmd: 'LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  },
  mobile: {
    desc: 'Android (.apk) + iOS TestFlight · 局域网安全配对桌面主控实例',
    cmd: 'https://lingerx.oldwinter.top/#mobile-downloads  (Android APK / iOS TestFlight)',
  },
};

function initInstallAndApproval(): void {
  const osBtns = document.querySelectorAll<HTMLButtonElement>('#install [data-os]');
  const descEl = document.getElementById('sfOsDesc');
  const cmdEl = document.getElementById('sfCmdText');
  const copyBtn = document.getElementById('sfCopyBtn');
  const dryBtn = document.getElementById('sfDryRunBtn');
  const dryLog = document.getElementById('sfDryRunLog');
  let activeOs = 'macos';

  osBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeOs = btn.dataset.os || 'macos';
      osBtns.forEach((x) => {
        const active = x === btn;
        x.classList.toggle('is-active', active);
        x.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      if (descEl) descEl.textContent = SF_OS[activeOs].desc;
      if (cmdEl) cmdEl.textContent = SF_OS[activeOs].cmd;
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(SF_OS[activeOs].cmd);
    } catch {
      // ignore in headless
    }
    copyBtn.textContent = '已复制';
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1500);
  });

  let timers: number[] = [];
  dryBtn?.addEventListener('click', () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    if (!dryLog) return;
    dryLog.innerHTML = '';

    const steps = [
      `[dry-run] LINGERX_DRY_RUN=1 启动零副作用验签 (${activeOs})...`,
      '[edge] 连接 Cloudflare Worker 边缘验签节点 (Fail-Closed)...',
      '[ed25519] 固定公钥匹配: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[sha256] 安装包摘要一致 · ~/.lingerx 用户数据完整保留',
      '[PASS] Ed25519 Fail-Closed 验签通过，未修改任何系统文件。',
    ];

    steps.forEach((line, i) => {
      const tid = window.setTimeout(() => {
        const d = document.createElement('div');
        if (i === steps.length - 1) d.className = 'sf-term-pass';
        d.textContent = line;
        dryLog.appendChild(d);
      }, prefersReduced ? 0 : i * 220);
      timers.push(tid);
    });
  });

  // SHA-256 Approval Card
  const card = document.getElementById('sfApprovalCard');
  const status = document.getElementById('sfApprovalStatus');
  const actualHash = document.getElementById('sfActualHash');
  const payloadInfo = document.getElementById('sfPayloadInfo');
  const msg = document.getElementById('sfApprovalMsg');
  const approveBtn = document.getElementById('sfApproveBtn');
  const tamperBtn = document.getElementById('sfTamperBtn');
  const resetBtn = document.getElementById('sfResetBtn');

  let tampered = false;

  const reset = () => {
    tampered = false;
    card?.classList.remove('is-approved', 'is-tripped');
    if (status) status.textContent = '等待批准';
    if (actualHash) actualHash.textContent = '9b3e1a7f4c20...6d88e104ab72';
    if (payloadInfo) payloadInfo.textContent = '214 bytes · secrets=0 · verified';
    if (msg) msg.textContent = '摘要核对一致：载荷与展示内容逐字节相同，等待你的单次点击批准。';
  };

  approveBtn?.addEventListener('click', () => {
    if (tampered) {
      if (msg) msg.textContent = '拒绝放行：检测到 1 字节哈希突变，SHA-256 载荷锁已强制熔断外发。请先重置并重新审核。';
      return;
    }
    card?.classList.remove('is-tripped');
    card?.classList.add('is-approved');
    if (status) status.textContent = '已放行';
    if (msg) msg.textContent = '授权放行成功：SHA-256 哈希完全吻合，已执行单次外发并落盘审计记录。';
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    card?.classList.remove('is-approved');
    card?.classList.add('is-tripped');
    if (status) status.textContent = '篡改熔断';
    if (actualHash) actualHash.textContent = 'f4120c8b99e3...002a7e51d49c (MISMATCH)';
    if (payloadInfo) payloadInfo.textContent = '215 bytes · 1-byte tamper detected!';
    if (msg) msg.textContent = '熔断警报：载荷发生 1 字节篡改，SHA-256 哈希锁已立即切断本次外发动作。';
  });

  resetBtn?.addEventListener('click', reset);
}

/* ==========================================================================
   7. GSAP Scroll Choreography (Hero 0s visible)
   ========================================================================== */
function initMotion(): void {
  if (prefersReduced) return;

  gsap.from('.sf-enter', {
    y: 16,
    duration: 0.65,
    stagger: 0.08,
    ease: 'power3.out',
    clearProps: 'transform',
  });

  document.querySelectorAll<HTMLElement>('.sf-reveal').forEach((el) => {
    gsap.from(el, {
      y: 22,
      duration: 0.6,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: el,
        start: 'top 90%',
        once: true,
      },
    });
  });
}

initNav();
initHeroGridCanvas();
initPolyStrata();
initAirlock();
initBenchmarks();
initInstallAndApproval();
initMotion();

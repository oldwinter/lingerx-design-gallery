import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. Mobile Navigation                                                        */
/* -------------------------------------------------------------------------- */
const wdNavToggle = document.getElementById('wdNavToggle');
const wdMobileNav = document.getElementById('wdMobileNav');
if (wdNavToggle && wdMobileNav) {
  wdNavToggle.addEventListener('click', () => {
    const hidden = wdMobileNav.hasAttribute('hidden');
    if (hidden) {
      wdMobileNav.removeAttribute('hidden');
      wdNavToggle.setAttribute('aria-expanded', 'true');
    } else {
      wdMobileNav.setAttribute('hidden', '');
      wdNavToggle.setAttribute('aria-expanded', 'false');
    }
  });
  wdMobileNav.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      wdMobileNav.setAttribute('hidden', '');
      wdNavToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* -------------------------------------------------------------------------- */
/* 2. Hero 60fps Monochrome Kinetic Halftone & Oscilloscope Print Artwork      */
/* -------------------------------------------------------------------------- */
const wdHeroCanvas = document.getElementById('wdHeroCanvas') as HTMLCanvasElement | null;
let heroSignalMode = 0;

document.getElementById('wdHeroPulseBtn')?.addEventListener('click', () => {
  heroSignalMode = (heroSignalMode + 1) % 3;
});

if (wdHeroCanvas) {
  const ctx = wdHeroCanvas.getContext('2d');
  let w = 0;
  let h = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = wdHeroCanvas.getBoundingClientRect();
    w = Math.max(300, rect.width);
    h = Math.max(240, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    wdHeroCanvas.width = Math.round(w * dpr);
    wdHeroCanvas.height = Math.round(h * dpr);
  };
  resize();
  window.addEventListener('resize', resize);

  let t = 0;
  const draw = () => {
    if (!ctx) return;
    t += 0.022;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    // Editorial halftone dot matrix driven by harmonic interference field
    const spacing = w > 600 ? 15 : 13;
    const cx = w * 0.52;
    const cy = h * 0.5;

    ctx.fillStyle = '#000000';
    for (let y = spacing * 0.6; y < h - 8; y += spacing) {
      for (let x = spacing * 0.6; x < w - 8; x += spacing) {
        const dx = (x - cx) / 110;
        const dy = (y - cy) / 95;
        const dist = Math.hypot(dx, dy);

        let energy = 0;
        if (heroSignalMode === 0) {
          energy =
            Math.sin(dist * 3.4 - t * 1.6) * 0.5 +
            Math.cos(x * 0.022 + t * 0.9) * 0.3 +
            Math.sin(y * 0.03 - t * 0.7) * 0.2;
        } else if (heroSignalMode === 1) {
          energy = Math.sin(x * 0.045 - t * 2) * Math.cos(y * 0.045 + t);
        } else {
          energy = Math.cos(dist * 5.2 - t * 2.4) * Math.exp(-dist * 0.28);
        }

        const radius = Math.max(0.6, ((energy + 1) * 0.5) * 4.4);
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Crisp editorial white plate strip with real-time oscilloscope trace
    const bandY = h * 0.5;
    const bandH = 68;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.fillRect(0, bandY - bandH / 2, w, bandH);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, bandY - bandH / 2);
    ctx.lineTo(w, bandY - bandH / 2);
    ctx.moveTo(0, bandY + bandH / 2);
    ctx.lineTo(w, bandY + bandH / 2);
    ctx.stroke();

    // High-contrast monochrome oscilloscope waveform
    ctx.beginPath();
    for (let x = 0; x <= w; x += 4) {
      const env = Math.sin((x / w) * Math.PI);
      const wave =
        (Math.sin(x * 0.04 - t * 3.1) * 16 + Math.sin(x * 0.11 + t * 2.1) * 7) * env;
      const y = bandY + wave;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Editorial corner registration marks & telemetry stamp
    ctx.fillStyle = '#000000';
    ctx.fillRect(14, 14, 152, 24);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 10.5px Inter, Arial, sans-serif';
    ctx.fillText('LOCAL 125B · 45.5 TOK/S', 22, 30);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(w - 142, 14, 128, 24);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
    ctx.strokeRect(w - 142, 14, 128, 24);
    ctx.fillStyle = '#000000';
    ctx.fillText('AIR-GAP: 0 B READY', w - 134, 30);

    ctx.restore();
    if (!prefersReducedMotion) requestAnimationFrame(draw);
  };
  draw();
}

/* -------------------------------------------------------------------------- */
/* 3. #polystrata — Print Schematic Canvas + 4-Tier Hardware Switcher          */
/* -------------------------------------------------------------------------- */
interface WdTier {
  id: string;
  label: string;
  speed: number;
  range?: string;
  dflash?: number;
  model: string;
  desc: string;
  hot: number;
  warm: number;
  cold: number;
  ctx: string;
  vel: number;
}

const wdTiers: Record<string, WdTier> = {
  '8gb': {
    id: '8gb',
    label: 'CONSUMER 8 GB VRAM',
    speed: 88,
    range: '82–94',
    model: 'Qwen4-35B-A3B',
    desc: '在消费级 8 GB 显存下借助 BasinKV 稀疏长上下文卸载跑出 82–94 tok/s @ 128K，零云端 Token 费。',
    hot: 52,
    warm: 36,
    cold: 12,
    ctx: 'BasinKV 128K',
    vel: 1.25,
  },
  '12gb': {
    id: '12gb',
    label: 'RTX 3060 12 GB + 64 GB RAM',
    speed: 45.5,
    model: 'Qwen3.8-Flash-Next (125B)',
    desc: 'Claude 级旗舰本地推理：热专家常驻 12 GB VRAM、温专家协同 64 GB RAM、冷专家按需零阻塞调入 NVMe，云端 Token 账单恒为 ¥0.00。',
    hot: 62,
    warm: 28,
    cold: 10,
    ctx: 'BasinKV 128K',
    vel: 1.0,
  },
  '24gb': {
    id: '24gb',
    label: 'RTX 4090 D 24 GB',
    speed: 191,
    range: '131–191',
    dflash: 399,
    model: 'Qwen4-35B-A3B / Qwen3.8-Flash-Next',
    desc: '24 GB 显存直驱 256K 稀疏长上下文达 131–191 tok/s；点击上方开启 DFlash2 投机解码后峰值飙升至 399 tok/s。',
    hot: 78,
    warm: 18,
    cold: 4,
    ctx: 'BasinKV 256K',
    vel: 1.85,
  },
  m5: {
    id: 'm5',
    label: 'APPLE M5 ULTRA · UNIFIED MEMORY',
    speed: 105,
    model: 'Qwen4-35B-A3B Unified',
    desc: 'Apple M5 Ultra 高带宽统一内存下，256K 长程上下文稳态维持 105 tok/s，全程静音零云端依赖。',
    hot: 86,
    warm: 12,
    cold: 2,
    ctx: 'BasinKV 256K',
    vel: 1.45,
  },
};

let wdActiveTier = wdTiers['12gb'];
let wdDflashOn = false;

const wdPolyTierLabel = document.getElementById('wdPolyTierLabel');
const wdPolySpeed = document.getElementById('wdPolySpeed');
const wdPolyModel = document.getElementById('wdPolyModel');
const wdPolyDesc = document.getElementById('wdPolyDesc');
const wdHotVal = document.getElementById('wdHotVal');
const wdWarmVal = document.getElementById('wdWarmVal');
const wdColdVal = document.getElementById('wdColdVal');
const wdCtxVal = document.getElementById('wdCtxVal');
const wdDflashBtn = document.getElementById('wdDflashBtn') as HTMLButtonElement | null;
const wdTierTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#polystrata .wd-tab'));

function renderWdTier(id: string) {
  const tier = wdTiers[id] || wdTiers['12gb'];
  wdActiveTier = tier;
  if (id !== '24gb') wdDflashOn = false;

  const target = id === '24gb' && wdDflashOn && tier.dflash ? tier.dflash : tier.speed;

  if (wdPolyTierLabel) {
    wdPolyTierLabel.textContent =
      id === '24gb' && wdDflashOn ? 'RTX 4090 D 24 GB · DFLASH2 ACTIVE' : tier.label;
  }
  if (wdPolyModel) wdPolyModel.textContent = tier.model;
  if (wdPolyDesc) wdPolyDesc.textContent = tier.desc;
  if (wdHotVal) wdHotVal.textContent = `${tier.hot}%`;
  if (wdWarmVal) wdWarmVal.textContent = `${tier.warm}%`;
  if (wdColdVal) wdColdVal.textContent = `${tier.cold}%`;
  if (wdCtxVal) wdCtxVal.textContent = tier.ctx;

  if (wdPolySpeed) {
    if (prefersReducedMotion) {
      wdPolySpeed.textContent =
        id === '24gb' && wdDflashOn ? '399' : tier.range || String(tier.speed);
    } else {
      const start = parseFloat(wdPolySpeed.textContent || '45.5') || 45.5;
      const obj = { v: start };
      gsap.to(obj, {
        v: target,
        duration: 0.42,
        ease: 'power2.out',
        onUpdate: () => {
          if (wdPolySpeed) {
            wdPolySpeed.textContent =
              target % 1 !== 0 ? obj.v.toFixed(1) : String(Math.round(obj.v));
          }
        },
        onComplete: () => {
          if (wdPolySpeed && tier.range && !(id === '24gb' && wdDflashOn)) {
            wdPolySpeed.textContent = tier.range;
          }
        },
      });
    }
  }

  if (wdDflashBtn) {
    if (id === '24gb') {
      wdDflashBtn.hidden = false;
      wdDflashBtn.textContent = wdDflashOn ? 'DFlash2 已开启 · 399 tok/s' : '开启 DFlash2 (399 tok/s)';
      wdDflashBtn.classList.toggle('wd-btn--primary', wdDflashOn);
      wdDflashBtn.classList.toggle('wd-btn--outline', !wdDflashOn);
    } else {
      wdDflashBtn.hidden = true;
    }
  }

  wdTierTabs.forEach((b) => {
    const active = b.dataset.tier === id;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-selected', String(active));
  });
}

wdTierTabs.forEach((b) => b.addEventListener('click', () => renderWdTier(b.dataset.tier || '12gb')));
wdDflashBtn?.addEventListener('click', () => {
  wdDflashOn = !wdDflashOn;
  renderWdTier('24gb');
});

// Monochrome Print-Style Schematic Canvas
const wdPolyCanvas = document.getElementById('wdPolyCanvas') as HTMLCanvasElement | null;
if (wdPolyCanvas) {
  const pCtx = wdPolyCanvas.getContext('2d');
  let pw = 0;
  let ph = 0;
  let pdpr = Math.min(window.devicePixelRatio || 1, 2);

  const resizePoly = () => {
    const rect = wdPolyCanvas.getBoundingClientRect();
    pw = Math.max(280, rect.width);
    ph = Math.max(280, rect.height);
    pdpr = Math.min(window.devicePixelRatio || 1, 2);
    wdPolyCanvas.width = Math.round(pw * pdpr);
    wdPolyCanvas.height = Math.round(ph * pdpr);
  };
  resizePoly();
  window.addEventListener('resize', resizePoly);

  let pt = 0;
  const drawPoly = () => {
    if (!pCtx) return;
    const boost = wdActiveTier.id === '24gb' && wdDflashOn ? 2.4 : wdActiveTier.vel;
    pt += 0.022 * boost;

    pCtx.save();
    pCtx.scale(pdpr, pdpr);
    pCtx.fillStyle = '#ffffff';
    pCtx.fillRect(0, 0, pw, ph);

    // Subtle vertical print-column hairlines
    pCtx.strokeStyle = '#efefef';
    pCtx.lineWidth = 1;
    for (let x = 24; x < pw; x += 48) {
      pCtx.beginPath();
      pCtx.moveTo(x, 0);
      pCtx.lineTo(x, ph);
      pCtx.stroke();
    }

    const lanes = [
      { label: `TIER 01 · GPU VRAM HOT (${wdActiveTier.hot}%)`, y: ph * 0.2, pct: wdActiveTier.hot, style: 'solid' },
      { label: `TIER 02 · SYSTEM RAM WARM (${wdActiveTier.warm}%)`, y: ph * 0.43, pct: wdActiveTier.warm, style: 'hatch' },
      { label: `TIER 03 · NVME ZERO-BLOCK COLD (${wdActiveTier.cold}%)`, y: ph * 0.65, pct: wdActiveTier.cold, style: 'outline' },
    ];

    pCtx.font = '700 10.5px Inter, Arial, sans-serif';
    lanes.forEach((lane, idx) => {
      pCtx.fillStyle = '#000000';
      pCtx.fillText(lane.label, 18, lane.y - 10);

      pCtx.strokeStyle = '#000000';
      pCtx.lineWidth = 1;
      pCtx.beginPath();
      pCtx.moveTo(18, lane.y + 4);
      pCtx.lineTo(pw - 18, lane.y + 4);
      pCtx.stroke();

      const count = Math.max(2, Math.round((lane.pct / 100) * 9));
      for (let i = 0; i < count; i++) {
        const prog = (((pt * (0.25 + idx * 0.04) + i / count) % 1) + 1) % 1;
        const bx = 20 + prog * (pw - 64);
        const by = lane.y - 3;
        const bw = 26;
        const bh = 14;

        if (lane.style === 'solid') {
          pCtx.fillStyle = '#000000';
          pCtx.fillRect(bx, by, bw, bh);
        } else if (lane.style === 'hatch') {
          pCtx.fillStyle = '#f5f5f5';
          pCtx.fillRect(bx, by, bw, bh);
          pCtx.strokeStyle = '#000000';
          pCtx.strokeRect(bx, by, bw, bh);
          for (let s = 4; s < bw; s += 5) {
            pCtx.beginPath();
            pCtx.moveTo(bx + s, by);
            pCtx.lineTo(bx + s - 4, by + bh);
            pCtx.stroke();
          }
        } else {
          pCtx.fillStyle = '#ffffff';
          pCtx.fillRect(bx, by, bw, bh);
          pCtx.strokeStyle = '#000000';
          pCtx.strokeRect(bx, by, bw, bh);
        }
      }
    });

    // Bottom BasinKV Sparse Compression Schematic Curve
    const baseLine = ph * 0.94;
    pCtx.fillStyle = '#000000';
    pCtx.fillText(`BASINKV SPARSE CONTEXT PROFILE · ${wdActiveTier.ctx}`, 18, ph * 0.78);

    pCtx.beginPath();
    for (let x = 18; x <= pw - 18; x += 5) {
      const n = (x - 18) / (pw - 36);
      const decay = Math.exp(-n * 2.3) * 24;
      const osc = Math.sin(n * 16 - pt * 2.2) * 3;
      const y = baseLine - decay - osc - 2;
      if (x === 18) pCtx.moveTo(x, y);
      else pCtx.lineTo(x, y);
    }
    pCtx.strokeStyle = '#000000';
    pCtx.lineWidth = 2;
    pCtx.stroke();

    pCtx.restore();
    if (!prefersReducedMotion) requestAnimationFrame(drawPoly);
  };
  drawPoly();
}

/* -------------------------------------------------------------------------- */
/* 4. #airlock — Investigative Black-Marker Redaction & Air-Gap 0 B Switch     */
/* -------------------------------------------------------------------------- */
const wdAirData: Record<
  string,
  { local: string; masked: string; restored: string; blocked: string; offline: string; bytes: string }
> = {
  apikey: {
    local:
      '检查生产部署脚本中的 <span class="wd-redact-orig">sk-live-9f84a2c0e71b448d9a</span> 令牌权限范围，并核对 Webhook 回调配置。',
    masked:
      '检查生产部署脚本中的 <span class="wd-redact-bar">[REDACTED_KEY_01]</span> 令牌权限范围，并核对 Webhook 回调配置。',
    restored:
      'SSE 还原结果：已建议将 <span class="wd-redact-restored">sk-live-9f84a2c0e71b448d9a</span> 收敛至最小只读权限并纳入 Fill-Not-Reveal 金库托管。',
    blocked:
      '[AIR-GAP 0 B HARD LOCK]\n四进程公网出站通道全部物理切断。本次审计已无缝交由本机 PolyStrata 离线模型执行，公网出站字节严格归零：0 B。',
    offline:
      '[本机离线完成 · 0 B 公网] 已审查 <span class="wd-redact-restored">sk-live-9f84a2c0e71b448d9a</span> 权限并输出最小化配置补丁。',
    bytes: '0 B 明文 / 218 B 脱敏占位',
  },
  ip: {
    local:
      '分析内网核心数据库 <span class="wd-redact-orig">10.24.8.19:5432</span> 凌晨慢查询日志与连接池锁等待峰值。',
    masked:
      '分析内网核心数据库 <span class="wd-redact-bar">[REDACTED_HOST_A]:5432</span> 凌晨慢查询日志与连接池锁等待峰值。',
    restored:
      'SSE 还原结果：<span class="wd-redact-restored">10.24.8.19:5432</span> 缺少联合索引导致全表扫描，已输出在线无锁建索引脚本。',
    blocked:
      '[AIR-GAP 0 B HARD LOCK]\n内网拓扑绝不外发。所有公网套接字已被硬锁阻断，本机 125B 模型正在离线定位锁等待。',
    offline:
      '[本机离线完成 · 0 B 公网] 已完成 <span class="wd-redact-restored">10.24.8.19:5432</span> 慢查询诊断与 SQL 优化。',
    bytes: '0 B 明文 / 194 B 脱敏占位',
  },
  codename: {
    local:
      '汇总 <span class="wd-redact-orig">Project-Helios-Q4</span> 芯片流片排期与风险项，起草内部管理层周报。',
    masked:
      '汇总 <span class="wd-redact-bar">[REDACTED_PROJ_07]</span> 芯片流片排期与风险项，起草内部管理层周报。',
    restored:
      'SSE 还原结果：<span class="wd-redact-restored">Project-Helios-Q4</span> 关键里程碑提前 3 天，外发前须通过 SHA-256 审批单。',
    blocked:
      '[AIR-GAP 0 B HARD LOCK]\n机密项目代号纯本地闭环。Memory Wiki 与 PolyStrata 在 0 B 离线模式下完成周报草拟。',
    offline:
      '[本机离线完成 · 0 B 公网] 已结合本地 Memory Wiki 输出 <span class="wd-redact-restored">Project-Helios-Q4</span> 周报摘要。',
    bytes: '0 B 明文 / 206 B 脱敏占位',
  },
};

let wdAirScene = 'apikey';
let wdAirgapLocked = false;

const wdAirLocal = document.getElementById('wdAirLocal');
const wdAirMasked = document.getElementById('wdAirMasked');
const wdAirRestored = document.getElementById('wdAirRestored');
const wdAirMid = document.getElementById('wdAirMid');
const wdAirWireTag = document.getElementById('wdAirWireTag');
const wdAirBytes = document.getElementById('wdAirBytes');
const wdAirSseTag = document.getElementById('wdAirSseTag');
const wdAirgapBox = document.getElementById('wdAirgapBox');
const wdAirgapState = document.getElementById('wdAirgapState');
const wdAirgapBtn = document.getElementById('wdAirgapBtn');
const wdProxyDest = document.getElementById('wdProxyDest');
const wdProxyPolicy = document.getElementById('wdProxyPolicy');
const wdProxyBytes = document.getElementById('wdProxyBytes');
const wdAirTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#airlock .wd-tab'));

function renderWdAirlock(animate = false) {
  const s = wdAirData[wdAirScene] || wdAirData.apikey;
  if (wdAirLocal) wdAirLocal.innerHTML = s.local;

  if (wdAirgapLocked) {
    if (wdAirMasked) wdAirMasked.textContent = s.blocked;
    if (wdAirRestored) wdAirRestored.innerHTML = s.offline;
    if (wdAirWireTag) wdAirWireTag.textContent = 'AIR-GAP 0 B 硬锁阻断';
    if (wdAirBytes) wdAirBytes.textContent = '0 B（四进程纯本地）';
    if (wdAirSseTag) wdAirSseTag.textContent = '100% 本地推理';
    if (wdAirgapState) wdAirgapState.textContent = '当前：Air-Gap 0 B 四进程硬锁生效';
    if (wdAirgapBtn) {
      wdAirgapBtn.textContent = '解除 Air-Gap 0 B 硬锁';
      wdAirgapBtn.setAttribute('aria-pressed', 'true');
    }
    if (wdProxyDest) wdProxyDest.textContent = '公网套接字已熔断';
    if (wdProxyPolicy) wdProxyPolicy.textContent = 'Air-Gap 0 B 绝对离线';
    if (wdProxyBytes) wdProxyBytes.textContent = '0 B';
  } else {
    if (wdAirMasked) wdAirMasked.innerHTML = s.masked;
    if (wdAirRestored) wdAirRestored.innerHTML = s.restored;
    if (wdAirWireTag) wdAirWireTag.textContent = '公网仅见匿名占位符';
    if (wdAirBytes) wdAirBytes.textContent = s.bytes;
    if (wdAirSseTag) wdAirSseTag.textContent = '毫秒原位还原';
    if (wdAirgapState) wdAirgapState.textContent = '当前：易失 RAM 双向脱敏';
    if (wdAirgapBtn) {
      wdAirgapBtn.textContent = '启用 Air-Gap 0 B 四进程硬锁';
      wdAirgapBtn.setAttribute('aria-pressed', 'false');
    }
    if (wdProxyDest) wdProxyDest.textContent = '受控云端占位符通道';
    if (wdProxyPolicy) wdProxyPolicy.textContent = '易失 RAM 双向替换';
    if (wdProxyBytes) wdProxyBytes.textContent = s.bytes;
  }

  wdAirMid?.classList.toggle('is-locked', wdAirgapLocked);
  wdAirgapBox?.classList.toggle('is-locked', wdAirgapLocked);

  wdAirTabs.forEach((b) => {
    const active = b.dataset.scene === wdAirScene;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-selected', String(active));
  });

  if (animate && !prefersReducedMotion) {
    gsap.fromTo(
      '.wd-dossier-col',
      { y: 8, opacity: 0.72 },
      { y: 0, opacity: 1, duration: 0.34, stagger: 0.06, ease: 'power2.out' }
    );
  }
}

wdAirTabs.forEach((b) =>
  b.addEventListener('click', () => {
    wdAirScene = b.dataset.scene || 'apikey';
    renderWdAirlock(true);
  })
);
wdAirgapBtn?.addEventListener('click', () => {
  wdAirgapLocked = !wdAirgapLocked;
  renderWdAirlock(true);
});
document.getElementById('wdReplayAir')?.addEventListener('click', () => renderWdAirlock(true));
renderWdAirlock(false);

/* -------------------------------------------------------------------------- */
/* 5. 24 GB 4-Level Memory Ledger Safe Relief                                  */
/* -------------------------------------------------------------------------- */
let wdRamRelieved = false;
const wdRamBtn = document.getElementById('wdRamBtn');
const wdRamNote = document.getElementById('wdRamNote');

wdRamBtn?.addEventListener('click', () => {
  wdRamRelieved = !wdRamRelieved;
  const vals = wdRamRelieved
    ? ['8.2 GB', '6.2 GB', '2.4 GB', '0.6 GB']
    : ['8.2 GB', '6.8 GB', '5.3 GB', '2.6 GB'];
  document.querySelectorAll('#wdRamList [data-ram]').forEach((el, i) => {
    el.textContent = vals[i];
  });
  if (wdRamBtn) wdRamBtn.textContent = wdRamRelieved ? '恢复模拟负载' : '一键安全减压';
  if (wdRamNote) {
    wdRamNote.textContent = wdRamRelieved
      ? '已安全回收 5.5 GB · 当前 17.4 / 24.0 GB · 活跃 Agent 零中断。'
      : '已用 22.9 / 24.0 GB · 安全减压只释放 L3/L4 缓存，绝不终止活跃 Agent。';
  }
});

/* -------------------------------------------------------------------------- */
/* 6. #benchmarks — 6-Tier Table Filter + Monochrome Bar Charts                */
/* -------------------------------------------------------------------------- */
const wdHwRows = [
  { vendor: 'mac', tier: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tok: '41 tok/s', score: '31.5', equiv: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', tier: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: '29.9 tok/s', score: '53.4', equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', tier: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tok: '30 tok/s', score: '54.2', equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: '50 tok/s', score: '53.9', equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: '68 tok/s', score: '53.9', equiv: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', tier: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: '128.5 tok/s', score: '58.8', equiv: '≈ Claude Opus 4.6' },
];

const wdHwTbody = document.getElementById('wdHwTbody');
const wdFilterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('#benchmarks .wd-tab'));

function renderWdBench(filter: string) {
  const list = filter === 'all' ? wdHwRows : wdHwRows.filter((r) => r.vendor === filter);
  if (wdHwTbody) {
    wdHwTbody.innerHTML = list
      .map(
        (r) => `<tr>
          <td><strong>${r.tier}</strong></td>
          <td><code>${r.model}</code></td>
          <td><strong>${r.tok}</strong></td>
          <td>${r.score}</td>
          <td>${r.equiv}</td>
        </tr>`
      )
      .join('');
  }
  wdFilterBtns.forEach((b) => {
    const active = b.dataset.filter === filter;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-selected', String(active));
  });
}

wdFilterBtns.forEach((b) =>
  b.addEventListener('click', () => renderWdBench(b.dataset.filter || 'all'))
);
renderWdBench('all');

const fillWdBars = () => {
  document.querySelectorAll<HTMLElement>('.wd-bar__fill[data-w]').forEach((el) => {
    el.style.width = `${el.dataset.w}%`;
  });
};

if (prefersReducedMotion) {
  fillWdBars();
} else {
  ScrollTrigger.create({
    trigger: '#benchmarks',
    start: 'top 80%',
    once: true,
    onEnter: fillWdBars,
  });
}

/* -------------------------------------------------------------------------- */
/* 7. #install — 4 Platforms + Dry-Run Ed25519 + SHA-256 Voucher               */
/* -------------------------------------------------------------------------- */
const wdPlats: Record<string, { meta: string; cmd: string; note: string }> = {
  macos: {
    meta: 'macOS Apple Silicon (.dmg) · 免 sudo · 保留 ~/.lingerx',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '支持 LINGERX_DRY_RUN=1 零副作用预检 · 强制 SHA-256 校验 · 升级完整保留 ~/.lingerx',
  },
  windows: {
    meta: 'Windows x64 (setup.exe / portable.zip) · 免 UAC · 无需 WSL',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '内置 PowerShell & Git Bash，无需 WSL · 支持 $env:LINGERX_DRY_RUN="1" 预检',
  },
  linux: {
    meta: 'Linux x64 (.tar.gz / Docker Compose) · 免 sudo',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '原生 x64 二进制与 Docker Compose 均可用 · 升级保留 ~/.lingerx 本地知识图谱',
  },
  mobile: {
    meta: 'Android (.apk) + iOS TestFlight · 移动审批端',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh -s -- --pair-mobile',
    note: '局域网直接配对审批 SHA-256 外发哈希锁，无须中转云服务器',
  },
};

const wdPlatMeta = document.getElementById('wdPlatMeta');
const wdCmdInput = document.getElementById('wdCmdInput') as HTMLInputElement | null;
const wdPlatNote = document.getElementById('wdPlatNote');
const wdCopyBtn = document.getElementById('wdCopyBtn');
const wdPlatTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-plat]'));

wdPlatTabs.forEach((btn) => {
  btn.addEventListener('click', () => {
    const k = btn.dataset.plat || 'macos';
    const cfg = wdPlats[k] || wdPlats.macos;
    if (wdPlatMeta) wdPlatMeta.textContent = cfg.meta;
    if (wdCmdInput) wdCmdInput.value = cfg.cmd;
    if (wdPlatNote) wdPlatNote.textContent = cfg.note;
    wdPlatTabs.forEach((b) => {
      const active = b.dataset.plat === k;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
  });
});

wdCopyBtn?.addEventListener('click', async () => {
  const val = wdCmdInput?.value || '';
  try {
    await navigator.clipboard.writeText(val);
    wdCopyBtn.textContent = '已复制 ✓';
  } catch {
    wdCopyBtn.textContent = '已选中';
  }
  setTimeout(() => {
    if (wdCopyBtn) wdCopyBtn.textContent = '复制命令';
  }, 1800);
});

const wdDryRunPre = document.getElementById('wdDryRunPre');
const wdDryRunBtn = document.getElementById('wdDryRunBtn');
let wdDryTimers: number[] = [];

const wdDryLines = [
  '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
  '[1/5] PREFLIGHT  零副作用预检（免 sudo / 免 UAC / 保护 ~/.lingerx）',
  '[2/5] EDGE       连接 Cloudflare Worker Ed25519 验签节点（Fail-Closed）',
  '[3/5] PUBKEY     a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c [VERIFIED]',
  '[4/5] DIGEST     LingerX v0.13.0 发行签名与 SHA-256 校验和 [MATCH]',
  '[5/5] COMPLETE   DRY-RUN 通过：0 文件写入，验签链完整可信。',
];

wdDryRunBtn?.addEventListener('click', () => {
  wdDryTimers.forEach((id) => window.clearTimeout(id));
  wdDryTimers = [];
  if (!wdDryRunPre) return;
  wdDryRunPre.textContent = '';
  if (prefersReducedMotion) {
    wdDryRunPre.textContent = wdDryLines.join('\n');
    return;
  }
  wdDryLines.forEach((line, i) => {
    const id = window.setTimeout(() => {
      if (wdDryRunPre) wdDryRunPre.textContent += (i === 0 ? '' : '\n') + line;
    }, i * 210);
    wdDryTimers.push(id);
  });
});

// SHA-256 Voucher
const ORIG_VOUCHER = `{
  "dispatch": "release.announcement",
  "repo": "oldwinter/linger",
  "version": "v0.13.0",
  "destination": "verified-press-wire",
  "secrets_redacted": true
}`;

const TAMPER_VOUCHER = `{
  "dispatch": "release.announcement",
  "repo": "oldwinter/linger",
  "version": "v0.13.0",
  "destination": "unverified-drop-host",
  "secrets_redacted": true
}`;

async function digestSha256(str: string): Promise<string> {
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

let wdLockedHash = '';
let wdCurrentPayload = ORIG_VOUCHER;
let wdTampered = false;

const wdVoucher = document.getElementById('wdVoucher');
const wdStamp = document.getElementById('wdStamp');
const wdPayloadPre = document.getElementById('wdPayloadPre');
const wdHashLockedEl = document.getElementById('wdHashLocked');
const wdHashLiveEl = document.getElementById('wdHashLive');
const wdVoucherMsg = document.getElementById('wdVoucherMsg');

async function syncVoucher(act: 'init' | 'approve' | 'tamper' | 'reset') {
  if (act === 'init') {
    wdLockedHash = await digestSha256(ORIG_VOUCHER);
    if (wdHashLockedEl) wdHashLockedEl.textContent = wdLockedHash;
  }
  if (act === 'reset') {
    wdCurrentPayload = ORIG_VOUCHER;
    wdTampered = false;
  } else if (act === 'tamper') {
    wdCurrentPayload = TAMPER_VOUCHER;
    wdTampered = true;
  }

  if (wdPayloadPre) wdPayloadPre.textContent = wdCurrentPayload;
  const live = await digestSha256(wdCurrentPayload);
  if (wdHashLiveEl) wdHashLiveEl.textContent = live;

  if (live !== wdLockedHash || wdTampered) {
    wdVoucher?.classList.add('is-void');
    if (wdStamp) {
      wdStamp.textContent = 'VOID · 已熔断';
      wdStamp.className = 'wd-stamp is-void';
    }
    if (wdVoucherMsg) {
      wdVoucherMsg.textContent =
        'FAIL-CLOSED 熔断触发：检测到 destination 字段被篡改，SHA-256 哈希失配，本次外发凭单已作废阻断。';
    }
  } else if (act === 'approve') {
    wdVoucher?.classList.remove('is-void');
    if (wdStamp) {
      wdStamp.textContent = 'APPROVED ✓';
      wdStamp.className = 'wd-stamp is-approved';
    }
    if (wdVoucherMsg) {
      wdVoucherMsg.textContent =
        'SHA-256 载荷哈希锁完全一致 · 外发已获签批准并归档至本地审计记录。';
    }
  } else {
    wdVoucher?.classList.remove('is-void');
    if (wdStamp) {
      wdStamp.textContent = '待审批';
      wdStamp.className = 'wd-stamp';
    }
    if (wdVoucherMsg) {
      wdVoucherMsg.textContent =
        '摘要一致 · 可安全批准放行，或点击「模拟 1 字节篡改」验证 1-bit 熔断。';
    }
  }
}

document.getElementById('wdApproveBtn')?.addEventListener('click', () => syncVoucher('approve'));
document.getElementById('wdTamperBtn')?.addEventListener('click', () => syncVoucher('tamper'));
document.getElementById('wdResetBtn')?.addEventListener('click', () => syncVoucher('reset'));
syncVoucher('init');

/* -------------------------------------------------------------------------- */
/* 8. GSAP Editorial Scroll Reveal (Hero always opacity 1 at 0s)               */
/* -------------------------------------------------------------------------- */
if (!prefersReducedMotion) {
  gsap.from('.wd-story-row', {
    y: 14,
    duration: 0.5,
    stagger: 0.06,
    ease: 'power2.out',
    clearProps: 'transform',
  });

  gsap.from('.wd-story-card-lg, .wd-chart-box', {
    y: 18,
    duration: 0.6,
    stagger: 0.08,
    ease: 'power2.out',
    clearProps: 'transform',
    scrollTrigger: {
      trigger: '#memory',
      start: 'top 84%',
      once: true,
    },
  });
}

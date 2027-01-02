import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------- */
/* 1. Mobile Nav Toggle                                                       */
/* -------------------------------------------------------------------------- */
const navToggle = document.getElementById('navToggle');
const mobileNav = document.getElementById('mobileNav');
if (navToggle && mobileNav) {
  navToggle.addEventListener('click', () => {
    const isHidden = mobileNav.hasAttribute('hidden');
    if (isHidden) {
      mobileNav.removeAttribute('hidden');
      navToggle.setAttribute('aria-expanded', 'true');
    } else {
      mobileNav.setAttribute('hidden', '');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });
  mobileNav.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      mobileNav.setAttribute('hidden', '');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* -------------------------------------------------------------------------- */
/* 2. Photographic Architectural Strata Hero Canvas (Monochrome + Teal/Green) */
/* -------------------------------------------------------------------------- */
function initHeroPhotoCanvas() {
  const canvas = document.getElementById('heroPhotoCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 1440;
  let h = 560;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    w = rect.width || window.innerWidth;
    h = rect.height || 540;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  };
  resize();

  // Architectural glass-tower facade & rocky geological contour layers
  const towers = Array.from({ length: 18 }, (_, i) => ({
    x: i / 18,
    width: 0.045 + (i % 3) * 0.015,
    height: 0.35 + ((i * 37) % 55) / 100,
    shade: 18 + (i % 5) * 9,
  }));

  let t = 0;
  const draw = (isStatic = true) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Deep charcoal photographic sky gradient
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#07090b');
    bg.addColorStop(0.55, '#111d24');
    bg.addColorStop(1, '#081b24');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle photographic architectural skyline monoliths
    towers.forEach((b, idx) => {
      const bx = b.x * w;
      const bw = b.width * w;
      const bh = b.height * h;
      const by = h - bh;
      ctx.fillStyle = `rgb(${b.shade}, ${b.shade + 5}, ${b.shade + 10})`;
      ctx.fillRect(bx, by, bw - 3, bh);

      // Architectural window mullions
      ctx.strokeStyle = 'rgba(208, 208, 206, 0.08)';
      ctx.lineWidth = 1;
      for (let wy = by + 16; wy < h; wy += 22) {
        ctx.beginPath();
        ctx.moveTo(bx + 4, wy);
        ctx.lineTo(bx + bw - 8, wy);
        ctx.stroke();
      }

      // Subtle teal architectural edge reflection on select towers
      if (idx % 4 === 1) {
        ctx.fillStyle = 'rgba(0, 124, 176, 0.22)';
        ctx.fillRect(bx, by, 2, bh);
      }
    });

    // Topological landscape contour lines sweeping across the foreground
    for (let layer = 0; layer < 5; layer++) {
      ctx.beginPath();
      const baseY = h * (0.48 + layer * 0.11);
      for (let x = 0; x <= w; x += 24) {
        const phase = reducedMotion ? 0 : t * 0.4;
        const y =
          baseY +
          Math.sin(x * 0.004 + layer * 1.1 + phase) * 20 +
          Math.cos(x * 0.008 - layer * 0.7) * 10;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle =
        layer === 2
          ? 'rgba(0, 124, 176, 0.45)'
          : layer === 4
            ? 'rgba(196, 233, 173, 0.28)'
            : 'rgba(208, 208, 206, 0.14)';
      ctx.lineWidth = layer === 2 ? 1.8 : 1;
      ctx.stroke();
    }

    // Deloitte top-right geometric architectural cube accents (strictly Teal & Insight Green)
    const cubes = [
      { x: w * 0.74, y: 48, s: 26, c: 'rgba(0, 124, 176, 0.35)' },
      { x: w * 0.88, y: 34, s: 18, c: 'rgba(196, 233, 173, 0.38)' },
      { x: w * 0.92, y: h - 72, s: 22, c: 'rgba(0, 124, 176, 0.28)' },
    ];
    cubes.forEach((c, i) => {
      const dy = reducedMotion ? 0 : Math.sin(t + i * 1.6) * 5;
      ctx.fillStyle = c.c;
      ctx.fillRect(c.x, c.y + dy, c.s, c.s);
    });

    if (!isStatic) {
      t += 0.012;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic), { onResize: resize });
}

/* -------------------------------------------------------------------------- */
/* 3. PolyStrata MoE + BasinKV 4-Tier Editorial Telemetry                     */
/* -------------------------------------------------------------------------- */
interface DPolyPreset {
  model: string;
  ctx: string;
  tok: number;
  tokBoost: number;
  desc: string;
  descBoost: string;
  vram: string;
  vramPct: number;
  ram: string;
  ramPct: number;
  nvme: string;
  nvmePct: number;
  basin: string;
  basinPct: number;
}

const D_POLY: Record<string, DPolyPreset> = {
  gb8: {
    model: 'Qwen4-35B-A3B · 消费级 8 GB 显存',
    ctx: 'BasinKV 128K Active · 全本地 ¥0.00',
    tok: 89.4,
    tokBoost: 94.0,
    desc: 'Qwen4-35B-A3B 在消费级 8 GB 显存下持续达到 82–94 tok/s @ 128K，彻底消除长上下文显存焦虑。',
    descBoost: 'Qwen4-35B-A3B 在消费级 8 GB 显存下持续达到 82–94 tok/s @ 128K。',
    vram: '6.8 / 8 GB',
    vramPct: 85,
    ram: '18.4 / 32 GB',
    ramPct: 58,
    nvme: '按需预取 3.2 GB/s',
    nvmePct: 18,
    basin: '128K · 节省 76%',
    basinPct: 76,
  },
  gb12: {
    model: 'Qwen3.8-Flash-Next (125B) · RTX 3060 12 GB + 64 GB RAM',
    ctx: 'BasinKV 128K Active · 全本地 ¥0.00',
    tok: 45.5,
    tokBoost: 45.5,
    desc: '消费级 12 GB 显卡协同 64 GB 系统内存稳跑 125B Claude 级大模型，全程零云端 Token 费。',
    descBoost: '消费级 12 GB 显卡协同 64 GB 系统内存稳跑 125B Claude 级大模型。',
    vram: '10.8 / 12 GB',
    vramPct: 90,
    ram: '42.0 / 64 GB',
    ramPct: 66,
    nvme: '零阻塞按需预取',
    nvmePct: 24,
    basin: '128K · 节省 78%',
    basinPct: 78,
  },
  gb24: {
    model: 'RTX 4090 D 24 GB · Qwen4 / Qwen3.8',
    ctx: 'BasinKV 256K Active · 全本地 ¥0.00',
    tok: 191.0,
    tokBoost: 399.0,
    desc: 'RTX 4090 D 24 GB 飙至 131–191 tok/s @ 256K；点击右侧按钮启用 DFlash2 投机解码可冲至 399 tok/s。',
    descBoost: 'DFlash2 投机解码已激活：RTX 4090 D 24 GB 峰值冲至 399 tok/s @ 256K。',
    vram: '21.4 / 24 GB',
    vramPct: 89,
    ram: '24.6 / 64 GB',
    ramPct: 38,
    nvme: '热缓存命中 99.2%',
    nvmePct: 8,
    basin: '256K · 节省 84%',
    basinPct: 84,
  },
  m5: {
    model: 'Apple M5 Ultra · 统一内存架构',
    ctx: 'BasinKV 256K Active · 零 PCIe 拷贝',
    tok: 105.0,
    tokBoost: 105.0,
    desc: 'Apple M5 Ultra 统一内存稳定维持 105 tok/s @ 256K，热温专家共享高带宽统一池。',
    descBoost: 'Apple M5 Ultra 统一内存稳定维持 105 tok/s @ 256K。',
    vram: 'Unified · 零拷贝共享',
    vramPct: 74,
    ram: '统一池 512 GB/s+',
    ramPct: 74,
    nvme: 'NVMe 冷归档待命',
    nvmePct: 10,
    basin: '256K · 节省 82%',
    basinPct: 82,
  },
};

function initPolyStrata() {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#polyTabs .pill-tab'));
  const dflashBtn = document.getElementById('dflashToggleBtn');
  const modelEl = document.getElementById('dPolyModel');
  const ctxEl = document.getElementById('dPolyCtx');
  const tokEl = document.getElementById('dPolyTok');
  const descEl = document.getElementById('dPolyDesc');
  const vramT = document.getElementById('dVramText');
  const vramB = document.getElementById('dVramBar');
  const ramT = document.getElementById('dRamText');
  const ramB = document.getElementById('dRamBar');
  const nvmeT = document.getElementById('dNvmeText');
  const nvmeB = document.getElementById('dNvmeBar');
  const basinT = document.getElementById('dBasinText');
  const basinB = document.getElementById('dBasinBar');
  const canvas = document.getElementById('dPolyCanvas') as HTMLCanvasElement | null;

  let curKey = 'gb12';
  let dflashOn = false;
  let dispTok = 45.5;
  let targetTok = 45.5;

  const apply = (key: string) => {
    const p = D_POLY[key];
    if (!p) return;
    curKey = key;
    tabs.forEach((b) => {
      const on = b.dataset.preset === key;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (key !== 'gb24') dflashOn = false;
    const boosted = key === 'gb24' && dflashOn;
    targetTok = boosted ? p.tokBoost : p.tok;

    if (dflashBtn) {
      dflashBtn.setAttribute('aria-pressed', boosted ? 'true' : 'false');
      dflashBtn.textContent = boosted ? 'DFlash2 已激活 (399 tok/s)' : '启用 DFlash2 投机解码 (399 tok/s)';
      dflashBtn.style.background = boosted ? '#007cb0' : '#ffffff';
      dflashBtn.style.color = boosted ? '#ffffff' : '#007cb0';
    }
    if (modelEl) modelEl.textContent = p.model;
    if (ctxEl) ctxEl.textContent = p.ctx;
    if (descEl) descEl.textContent = boosted ? p.descBoost : p.desc;
    if (vramT) vramT.textContent = p.vram;
    if (vramB) vramB.style.width = `${p.vramPct}%`;
    if (ramT) ramT.textContent = p.ram;
    if (ramB) ramB.style.width = `${p.ramPct}%`;
    if (nvmeT) nvmeT.textContent = p.nvme;
    if (nvmeB) nvmeB.style.width = `${p.nvmePct}%`;
    if (basinT) basinT.textContent = p.basin;
    if (basinB) basinB.style.width = `${p.basinPct}%`;

    if (reducedMotion && tokEl) {
      dispTok = targetTok;
      tokEl.textContent = targetTok.toFixed(1);
    }
  };

  tabs.forEach((b) => {
    b.addEventListener('click', () => {
      if (b.dataset.preset) apply(b.dataset.preset);
    });
  });

  dflashBtn?.addEventListener('click', () => {
    if (curKey !== 'gb24') {
      dflashOn = true;
      apply('gb24');
    } else {
      dflashOn = !dflashOn;
      apply('gb24');
    }
  });

  apply('gb12');

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let frame = 0;
  const render = (isStatic = true) => {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, rect.width || 720);
    const h = 290;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    // Clean annual-report gridlines (#ededed)
    ctx.strokeStyle = '#ededed';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 56) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 36; y < h; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const speed = curKey === 'gb24' && dflashOn ? 2.1 : curKey === 'gb24' ? 1.45 : 1;
    const lanes = [
      { y: 48, label: 'HOT · GPU VRAM', color: '#007cb0' },
      { y: 108, label: 'WARM · SYS RAM', color: '#000000' },
      { y: 168, label: 'COLD · NVMe', color: '#707070' },
    ];

    const leftPad = 16;
    const startX = Math.min(134, w * 0.28);
    const endX = w - 20;

    lanes.forEach((lane, li) => {
      ctx.fillStyle = '#53565a';
      ctx.font = '600 11px "Open Sans", sans-serif';
      ctx.fillText(lane.label, leftPad, lane.y + 4);

      ctx.strokeStyle = '#d0d0ce';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(startX, lane.y);
      ctx.lineTo(endX, lane.y);
      ctx.stroke();

      const count = w < 420 ? 5 : 8;
      const step = (endX - startX - 24) / (count - 1);
      for (let i = 0; i < count; i++) {
        const cx = startX + 12 + i * step;
        const active = ((Math.floor(frame * 0.055 * speed) + i + li) % 3) === 0;
        ctx.fillStyle = active ? lane.color : '#ffffff';
        ctx.strokeStyle = lane.color;
        ctx.lineWidth = 1.5;
        ctx.fillRect(cx - 9, lane.y - 9, 18, 18);
        ctx.strokeRect(cx - 9, lane.y - 9, 18, 18);
      }

      // Signal dot
      const prog = reducedMotion ? 0.45 : (frame * 0.011 * speed + li * 0.32) % 1;
      const px = startX + prog * (endX - startX);
      ctx.fillStyle = '#007cb0';
      ctx.beginPath();
      ctx.arc(px, lane.y, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    // Bottom BasinKV Curve
    ctx.strokeStyle = '#d0d0ce';
    ctx.beginPath();
    ctx.moveTo(leftPad, 206);
    ctx.lineTo(endX, 206);
    ctx.stroke();

    ctx.fillStyle = '#53565a';
    ctx.font = '600 11px "Open Sans", sans-serif';
    ctx.fillText('BasinKV 稀疏上下文显存占用曲线（对比传统线性暴涨虚线）', leftPad, 224);

    // Traditional linear baseline (dashed #d23939)
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(210, 57, 57, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(leftPad, h - 18);
    ctx.lineTo(endX, 232);
    ctx.stroke();
    ctx.restore();

    // BasinKV sparse curve (solid Deloitte Teal #007cb0)
    ctx.strokeStyle = '#007cb0';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const r = i / 40;
      const x = leftPad + r * (endX - leftPad);
      const y = h - 18 - Math.log1p(r * 3.8) * 12 + (reducedMotion ? 0 : Math.sin(r * 7 + frame * 0.05) * 1.8);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    if (!reducedMotion && tokEl) {
      dispTok += (targetTok - dispTok) * 0.14;
      tokEl.textContent = dispTok.toFixed(1);
    }

    if (!isStatic) {
      frame += 1;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => render(isStatic));
}

/* -------------------------------------------------------------------------- */
/* 4. Privacy Airlock Sandbox + Air-Gap 0 B Switch                            */
/* -------------------------------------------------------------------------- */
const D_AIRLOCK_SCENES: Record<string, { local: string; cloud: string; restore: string; bytes: string }> = {
  apikey: {
    local: `> 审查结算接口异常并轮换生产密钥\nAPI_KEY = <span class="dt-sec">sk-live-77a4d2c9e10f8b31</span>\nSERVICE = https://settlement.internal/v3`,
    cloud: `> 审查结算接口异常并轮换生产密钥\nAPI_KEY = <span class="dt-mask">[AIRLOCK_SECRET_01]</span>\nSERVICE = https://settlement.internal/v3`,
    restore: `✓ SSE 毫秒级原位还原：\n已为 <span class="dt-ok">sk-live-77a4d2c9e10f8b31</span> 完成安全轮换并托管至 Fill-Not-Reveal 金库。`,
    bytes: '312 B（全占位符，0 敏感字节）',
  },
  ip: {
    local: `> 核查内网核心库主备同步延迟\nPRIMARY = <span class="dt-sec">10.24.8.19</span>:5432\nSTANDBY = <span class="dt-sec">10.24.8.25</span>:5432`,
    cloud: `> 核查内网核心库主备同步延迟\nPRIMARY = <span class="dt-mask">[AIRLOCK_IP_01]</span>:5432\nSTANDBY = <span class="dt-mask">[AIRLOCK_IP_02]</span>:5432`,
    restore: `✓ SSE 毫秒级原位还原：\n已针对 <span class="dt-ok">10.24.8.19</span> 与 <span class="dt-ok">10.24.8.25</span> 输出零中断 WAL 参数建议。`,
    bytes: '284 B（全占位符，0 敏感字节）',
  },
  project: {
    local: `> 起草年度并购尽调总结并写入知识库\nCODENAME = <span class="dt-sec">Project-Meridian-Q4</span>\nVALUATION = <span class="dt-sec">¥52,000,000</span>`,
    cloud: `> 起草年度并购尽调总结并写入知识库\nCODENAME = <span class="dt-mask">[AIRLOCK_PROJ_01]</span>\nVALUATION = <span class="dt-mask">[AIRLOCK_VAL_02]</span>`,
    restore: `✓ SSE 毫秒级原位还原：\n已将 <span class="dt-ok">Project-Meridian-Q4</span>（<span class="dt-ok">¥52,000,000</span>）纪要归档至本机 Memory Wiki。`,
    bytes: '330 B（全占位符，0 敏感字节）',
  },
};

function initAirlock() {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#dAirlockTabs .pill-tab'));
  const localEl = document.getElementById('dLocalCode');
  const cloudEl = document.getElementById('dCloudCode');
  const restoreEl = document.getElementById('dRestoreCode');
  const cloudHead = document.getElementById('dCloudHead');
  const cloudBadge = document.getElementById('dCloudBadge');
  const outboundStat = document.getElementById('dOutboundStat');
  const airgapBtn = document.getElementById('dAirgapToggle');
  const replayBtn = document.getElementById('dReplayAirlock');
  const netCells = Array.from(document.querySelectorAll<HTMLElement>('.d-net-cell'));
  const canvas = document.getElementById('dAirlockCanvas') as HTMLCanvasElement | null;

  let curScene = 'apikey';
  let airgap = false;

  const update = () => {
    const s = D_AIRLOCK_SCENES[curScene];
    if (!s) return;
    tabs.forEach((b) => {
      const on = b.dataset.scene === curScene;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    if (localEl) localEl.innerHTML = s.local;

    if (airgap) {
      if (cloudHead) cloudHead.textContent = '02 · 公网链路（四进程硬阻断）';
      if (cloudBadge) cloudBadge.textContent = '0 B 阻断';
      if (cloudEl) {
        cloudEl.innerHTML = `<span class="dt-sec">[AIR-GAP 0 B 硬锁已启用]</span>\n所有外部出站连接已切断，请求由本机 PolyStrata 离线闭环处理。`;
      }
      if (restoreEl) {
        restoreEl.innerHTML = s.restore.replace('SSE 毫秒级原位还原', '本机 PolyStrata 0 B 离线完成');
      }
      if (outboundStat) {
        outboundStat.textContent = '公网出站：0 B（Air-Gap 四进程纯本地硬锁生效）';
        outboundStat.style.color = '#d23939';
      }
      netCells.forEach((c) => {
        c.textContent = c.dataset.off || '0 B · 硬阻断';
        c.classList.add('td-err');
      });
    } else {
      if (cloudHead) cloudHead.textContent = '02 · 云端仅见占位符';
      if (cloudBadge) cloudBadge.textContent = '已脱敏';
      if (cloudEl) cloudEl.innerHTML = s.cloud;
      if (restoreEl) restoreEl.innerHTML = s.restore;
      if (outboundStat) {
        outboundStat.textContent = `公网出站：${s.bytes}`;
        outboundStat.style.color = '#0076a8';
      }
      netCells.forEach((c) => {
        c.textContent = c.dataset.on || '已脱敏';
        c.classList.remove('td-err');
      });
    }
  };

  tabs.forEach((b) => {
    b.addEventListener('click', () => {
      if (b.dataset.scene) {
        curScene = b.dataset.scene;
        update();
      }
    });
  });

  airgapBtn?.addEventListener('click', () => {
    airgap = !airgap;
    airgapBtn.setAttribute('aria-pressed', airgap ? 'true' : 'false');
    airgapBtn.textContent = airgap ? 'Air-Gap 0 B：已开启' : 'Air-Gap 0 B：关闭';
    airgapBtn.style.background = airgap ? '#d23939' : '#007cb0';
    airgapBtn.style.borderColor = airgap ? '#d23939' : '#007cb0';
    update();
  });

  replayBtn?.addEventListener('click', () => {
    update();
    if (!reducedMotion && cloudEl && restoreEl) {
      gsap.fromTo([cloudEl, restoreEl], { backgroundColor: '#e6f4fa' }, { backgroundColor: '#ffffff', duration: 0.65 });
    }
  });

  update();

  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let t = 0;
  const draw = (isStatic = true) => {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, rect.width || 500);
    const h = 68;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cy = h / 2;
    const cx = w / 2;

    if (airgap) {
      ctx.strokeStyle = '#d23939';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(12, cy);
      ctx.lineTo(cx - 54, cy);
      ctx.moveTo(cx + 54, cy);
      ctx.lineTo(w - 12, cy);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#d23939';
      ctx.fillRect(cx - 52, cy - 18, 104, 36);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 12px "Open Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('AIR-GAP · 0 B', cx, cy + 4);
    } else {
      ctx.strokeStyle = '#d0d0ce';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(12, cy - 10);
      ctx.lineTo(w - 12, cy - 10);
      ctx.moveTo(12, cy + 10);
      ctx.lineTo(w - 12, cy + 10);
      ctx.stroke();

      ctx.fillStyle = '#000000';
      ctx.fillRect(cx - 58, cy - 22, 116, 44);
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 11px "Open Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('VOLATILE RAM GATE', cx, cy + 4);

      const p1 = reducedMotion ? 0.3 : (t * 0.014) % 1;
      const x1 = 16 + p1 * (w - 32);
      ctx.fillStyle = x1 < cx ? '#d23939' : '#007cb0';
      ctx.beginPath();
      ctx.arc(x1, cy - 10, 4.5, 0, Math.PI * 2);
      ctx.fill();

      const p2 = reducedMotion ? 0.7 : (t * 0.014 + 0.5) % 1;
      const x2 = w - 16 - p2 * (w - 32);
      ctx.fillStyle = x2 > cx ? '#007cb0' : '#3a7a22';
      ctx.beginPath();
      ctx.arc(x2, cy + 10, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.textAlign = 'left';
    if (!isStatic) {
      t += 1;
    }
  };
  mountCanvasLoop(canvas, ({ isStatic }) => draw(isStatic));
}

/* -------------------------------------------------------------------------- */
/* 5. 6-Tier Verified Hardware Data Table                                     */
/* -------------------------------------------------------------------------- */
const D_HW = [
  { vendor: 'mac', hw: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', tok: 41, score: 31.5, tier: '≈ Gemini 2.5 Pro' },
  { vendor: 'mac', hw: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', tok: 29.9, score: 53.4, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'mac', hw: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', tok: 30, score: 54.2, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', hw: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 50, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', hw: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', tok: 68, score: 53.9, tier: '≈ Claude Sonnet 4.6' },
  { vendor: 'nvidia', hw: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', tok: 128.5, score: 58.8, tier: '≈ Claude Opus 4.6' },
];

function initBenchTable() {
  const tbody = document.getElementById('dHwTableBody');
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#dHwFilter .pill-tab'));
  if (!tbody) return;

  const render = (filter: string) => {
    tabs.forEach((b) => {
      const on = b.dataset.hw === filter;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    const rows = D_HW.filter((r) => filter === 'all' || r.vendor === filter);
    tbody.innerHTML = rows
      .map((r) => {
        const tokW = Math.min(100, Math.round((r.tok / 135) * 100));
        const scW = Math.min(100, Math.round((r.score / 65) * 100));
        return `
          <tr>
            <td class="td-strong">${r.hw}</td>
            <td><code>${r.model}</code></td>
            <td>
              <div class="inline-metric">
                <strong>${r.tok} tok/s</strong>
                <div class="d-bar-track"><div class="d-bar-fill fill-teal" style="width: ${tokW}%"></div></div>
              </div>
            </td>
            <td>
              <div class="inline-metric">
                <strong>${r.score}</strong>
                <div class="d-bar-track"><div class="d-bar-fill fill-ink" style="width: ${scW}%"></div></div>
              </div>
            </td>
            <td class="td-teal">${r.tier}</td>
          </tr>
        `;
      })
      .join('');
  };

  tabs.forEach((t) => {
    t.addEventListener('click', () => {
      if (t.dataset.hw) render(t.dataset.hw);
    });
  });

  render('all');
}

/* -------------------------------------------------------------------------- */
/* 6. 24 GB 4-Tier Memory Relief                                              */
/* -------------------------------------------------------------------------- */
function initMemRelief() {
  const btn = document.getElementById('dMemBtn');
  const seg = document.getElementById('dMemIdleSeg');
  const text = document.getElementById('dMemText');
  if (!btn || !seg || !text) return;

  let done = false;
  btn.addEventListener('click', () => {
    done = !done;
    if (done) {
      seg.style.width = '4%';
      text.textContent = '已安全回收 5.5 GB 闲置冷缓存 · 当前占用 15.1 / 24.0 GB（全部活跃 Agent 0 中断）。';
      btn.textContent = '恢复模拟负载 →';
    } else {
      seg.style.width = '28%';
      text.textContent = '当前内存占用 20.6 / 24.0 GB（含 6.7 GB 可回收冷缓存），安全减压绝不误杀活跃 Agent。';
      btn.textContent = '一键安全减压 →';
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 7. Enterprise Deployment + Ed25519 Dry-Run + SHA-256 Hash Lock             */
/* -------------------------------------------------------------------------- */
const D_OS: Record<string, { pkg: string; cmd: string; note: string }> = {
  macos: {
    pkg: 'Apple Silicon (.dmg)',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '支持 LINGERX_DRY_RUN=1 零副作用预检 · 免 sudo · 强制 SHA-256 校验 · 升级保留 ~/.lingerx',
  },
  windows: {
    pkg: 'Windows x64 (setup.exe / portable.zip)',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    note: '内置 PowerShell & Git Bash，无需 WSL · 免 UAC · 强制 SHA-256 与 Ed25519 验签',
  },
  linux: {
    pkg: 'Linux x64 (.tar.gz / Docker Compose)',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    note: '支持原生 systemd 与 Docker Compose · 免 root · 升级保留 ~/.lingerx',
  },
  mobile: {
    pkg: 'Android (.apk) · iOS TestFlight',
    cmd: 'https://lingerx.oldwinter.top/#mobile-releases',
    note: '官方签名 Android .apk 与 iOS TestFlight 客户端，安全直连本机桌面节点',
  },
};

function initDeployAndHashLock() {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#dOsTabs .pill-tab'));
  const pkgEl = document.getElementById('dOsPackage');
  const cmdEl = document.getElementById('dInstallCmd');
  const noteEl = document.getElementById('dOsNote');
  const copyBtn = document.getElementById('dCopyBtn');
  const dryBtn = document.getElementById('dDryRunBtn');
  const dryOut = document.getElementById('dDryRunOut');

  let curOs = 'macos';
  const select = (os: string) => {
    const info = D_OS[os];
    if (!info) return;
    curOs = os;
    tabs.forEach((b) => {
      const on = b.dataset.os === os;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (pkgEl) pkgEl.textContent = info.pkg;
    if (cmdEl) cmdEl.textContent = info.cmd;
    if (noteEl) noteEl.textContent = info.note;
  };

  tabs.forEach((b) => {
    b.addEventListener('click', () => {
      if (b.dataset.os) select(b.dataset.os);
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(cmdEl?.textContent || '');
    } catch {
      // ignore in headless
    }
    copyBtn.textContent = '已复制 ✓';
    setTimeout(() => {
      copyBtn.textContent = '复制命令';
    }, 1500);
  });

  let timer: number | null = null;
  dryBtn?.addEventListener('click', () => {
    if (!dryOut) return;
    if (timer) window.clearInterval(timer);
    const lines = [
      curOs === 'windows'
        ? 'PS> $env:LINGERX_DRY_RUN="1"; irm https://lingerx.oldwinter.top/install.ps1 | iex'
        : '$ LINGERX_DRY_RUN=1 curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
      `[preflight] Target=${curOs} · Dry-run active (0 files written, ~/.lingerx intact)`,
      '[edge]      Cloudflare Worker Fail-Closed release manifest fetched',
      '[ed25519]   Pinned pubkey: a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c',
      '[ed25519]   Signature verification: VALID · SHA-256 binary digest MATCH',
      '[verdict]   PASS — 移除 LINGERX_DRY_RUN=1 即可免 sudo / 免 UAC 正式部署。',
    ];
    dryOut.textContent = '';
    if (reducedMotion) {
      dryOut.textContent = lines.join('\n');
      return;
    }
    let idx = 0;
    timer = window.setInterval(() => {
      dryOut.textContent += (idx > 0 ? '\n' : '') + lines[idx];
      idx += 1;
      if (idx >= lines.length && timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }, 230);
  });

  // SHA-256 Hash Lock Card
  const payloadEl = document.getElementById('dPayloadText');
  const lockEl = document.getElementById('dLockedHash');
  const liveEl = document.getElementById('dLiveHash');
  const badgeEl = document.getElementById('dHashBadge');
  const verdictEl = document.getElementById('dVerdict');
  const approveBtn = document.getElementById('dApproveBtn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('dTamperBtn');
  const resetBtn = document.getElementById('dResetBtn');

  const CLEAN_P = '{"action":"release","ver":"0.13.0","ed25519":"strict"}';
  const BAD_P = '{"action":"release","ver":"0.13.1","ed25519":"strict"}';
  const CLEAN_H = '7a4b9c2d1e0f8a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f3a2b';
  const BAD_H = 'd23939fa8b1c409e2a7f6c1189e04b33a5f2c8d19e703b44f1a2c9e8d7b6a501';

  let tampered = false;
  const reset = () => {
    tampered = false;
    if (payloadEl) payloadEl.textContent = CLEAN_P;
    if (lockEl) lockEl.textContent = CLEAN_H;
    if (liveEl) {
      liveEl.textContent = CLEAN_H;
      liveEl.className = '';
    }
    if (badgeEl) {
      badgeEl.textContent = '待审批';
      badgeEl.className = 'hash-badge is-pending';
    }
    if (verdictEl) {
      verdictEl.textContent = '哈希一致 · 可点击“批准放行”，或点击“模拟 1 字节篡改”触发熔断验证。';
      verdictEl.className = 'verdict-strip';
    }
    if (approveBtn) approveBtn.disabled = false;
  };

  approveBtn?.addEventListener('click', () => {
    if (tampered) return;
    if (liveEl) liveEl.className = 'is-match';
    if (badgeEl) {
      badgeEl.textContent = '已放行 ✓';
      badgeEl.className = 'hash-badge is-approved';
    }
    if (verdictEl) {
      verdictEl.textContent = 'SHA-256 载荷哈希锁核验一致，已按原始载荷放行并记入审计账本。';
      verdictEl.className = 'verdict-strip';
    }
  });

  tamperBtn?.addEventListener('click', () => {
    tampered = true;
    if (payloadEl) payloadEl.textContent = BAD_P;
    if (liveEl) {
      liveEl.textContent = BAD_H;
      liveEl.className = 'is-mismatch';
    }
    if (badgeEl) {
      badgeEl.textContent = '1-bit 篡改熔断';
      badgeEl.className = 'hash-badge is-error';
    }
    if (verdictEl) {
      verdictEl.textContent = 'FAIL-CLOSED 熔断！载荷版本号被静默改动 1 字节 (0.13.0 → 0.13.1)，SHA-256 失配，外发通道已强制阻断。';
      verdictEl.className = 'verdict-strip is-err';
    }
    if (approveBtn) approveBtn.disabled = true;
  });

  resetBtn?.addEventListener('click', reset);
  reset();
}

/* -------------------------------------------------------------------------- */
/* 8. GSAP Scroll Choreography                                                */
/* -------------------------------------------------------------------------- */
function initScrollAnim() {
  if (reducedMotion) return;

  gsap.utils.toArray<HTMLElement>('.feature-card, .shared-values-card').forEach((card) => {
    gsap.fromTo(
      card,
      { y: 16 },
      {
        y: 0,
        duration: 0.5,
        ease: 'power2.out',
        scrollTrigger: { trigger: card, start: 'top 90%', once: true },
      }
    );
  });

  gsap.utils.toArray<HTMLElement>('.d-bar-fill[data-w]').forEach((bar) => {
    const w = bar.dataset.w;
    if (!w) return;
    gsap.fromTo(
      bar,
      { width: '0%' },
      {
        width: `${w}%`,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: bar, start: 'top 92%', once: true },
      }
    );
  });
}

initHeroPhotoCanvas();
initPolyStrata();
initAirlock();
initBenchTable();
initMemRelief();
initDeployAndHashLock();
initScrollAnim();

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountCanvasLoop } from '@shared/motion';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
 * 1. Hero In-Product Live Center Telemetry Canvas (Report Palette inside UI)
 * -------------------------------------------------------------------------- */
function initHeroProductCanvas() {
  const canvas = document.getElementById('icHeroCanvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let tick = 0;

  function resize() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(260, rect.width);
    h = Math.max(190, rect.height);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function render() {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#faf8f5';
    ctx.fillRect(0, 0, w, h);

    // Subtle warm grid lines
    ctx.strokeStyle = '#ebe7e1';
    ctx.lineWidth = 1;
    for (let y = 36; y < h; y += 44) {
      ctx.beginPath();
      ctx.moveTo(14, y);
      ctx.lineTo(w - 14, y);
      ctx.stroke();
    }

    // 3 live in-product analytics curves using Intercom Report Palette
    const series = [
      { color: '#65b5ff', amp: 24, base: h * 0.42, freq: 0.022, speed: 0.045, label: 'PolyStrata tok/s' },
      { color: '#0bdf50', amp: 16, base: h * 0.58, freq: 0.018, speed: 0.032, label: 'Memory Wiki Hit' },
      { color: '#03b2cb', amp: 12, base: h * 0.74, freq: 0.026, speed: 0.04, label: 'BasinKV Compression' },
    ];

    series.forEach((s, idx) => {
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let x = 16; x <= w - 16; x += 4) {
        const y =
          s.base +
          Math.sin(x * s.freq + tick * s.speed + idx * 1.4) * s.amp +
          Math.cos(x * 0.01 - tick * 0.02) * 6;
        if (x === 16) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Trailing active indicator dot
      const endX = w - 16;
      const endY =
        s.base +
        Math.sin(endX * s.freq + tick * s.speed + idx * 1.4) * s.amp +
        Math.cos(endX * 0.01 - tick * 0.02) * 6;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(endX, endY, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    // Subtle top-left product legend inside canvas
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillStyle = '#626260';
    ctx.fillText('LOCAL TELEMETRY · 0 CLOUD TOKENS', 16, 22);
  }

  mountCanvasLoop(
    canvas,
    ({ isStatic }) => {
      render();
      if (!isStatic) {
        tick += 1;
      }
    },
    { onResize: resize }
  );
}

/* --------------------------------------------------------------------------
 * 2. PolyStrata MoE + BasinKV Product Telemetry Showcase
 * -------------------------------------------------------------------------- */
interface IcHwProfile {
  hardware: string;
  model: string;
  ctx: string;
  speed: number;
  dflashSpeed?: number;
  vram: number;
  ram: number;
  nvme: number;
  desc: string;
}

const IC_PROFILES: Record<string, IcHwProfile> = {
  '8gb': {
    hardware: '消费级 8 GB 显存 · BasinKV 128K',
    model: 'Qwen4-35B-A3B · 稀疏长上下文',
    ctx: 'BasinKV 128K',
    speed: 88.2,
    vram: 62,
    ram: 28,
    nvme: 10,
    desc: 'BasinKV 动态压缩历史注意力槽位，在消费级 8 GB 显存即可稳定维持 82–94 tok/s @ 128K，零云端账单。',
  },
  '12gb': {
    hardware: 'RTX 3060 12 GB + 64 GB RAM',
    model: 'Qwen3.8-Flash-Next · 125B MoE',
    ctx: 'BasinKV 128K',
    speed: 45.5,
    vram: 54,
    ram: 34,
    nvme: 12,
    desc: '热专家常驻 12 GB VRAM，温专家协同 64 GB 主存零拷贝运行，冷专家按需零阻塞预取自 NVMe，消费级 12 GB 显卡直跑 125B 旗舰模型。',
  },
  '24gb': {
    hardware: 'RTX 4090 D 24 GB · 256K 超长窗',
    model: 'Qwen4-35B-A3B + DFlash2',
    ctx: 'BasinKV 256K',
    speed: 191.0,
    dflashSpeed: 399.0,
    vram: 84,
    ram: 13,
    nvme: 3,
    desc: '24 GB 显存下 256K 上下文稳跑 131–191 tok/s；点击开启 DFlash2 投机解码后瞬时飙升至 399 tok/s 峰值。',
  },
  m5: {
    hardware: 'Apple M5 Ultra · 256K 静音稳态',
    model: 'Qwen4-35B-A3B · 统一内存',
    ctx: 'BasinKV 256K',
    speed: 105.0,
    vram: 90,
    ram: 8,
    nvme: 2,
    desc: '统一内存高带宽协同 BasinKV 稀疏卸载，在 256K 超长窗口下持续稳定输出 105 tok/s。',
  },
};

function initPolyStrata() {
  let key = '12gb';
  let dflash = false;
  let liveSpeed = 45.5;
  let polyLoop: ReturnType<typeof mountCanvasLoop> | null = null;
  const speedObj = { val: 45.5 };

  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#polystrata [data-hw]'));
  const dflashBtn = document.getElementById('icDflashBtn');
  const heroRate = document.getElementById('icHeroRate');

  const els = {
    hw: document.getElementById('icPolyHardware'),
    model: document.getElementById('icPolyModelTag'),
    ctx: document.getElementById('icPolyCtxPill'),
    speed: document.getElementById('icPolySpeed'),
    desc: document.getElementById('icPolyDesc'),
    vramVal: document.getElementById('icVramVal'),
    ramVal: document.getElementById('icRamVal'),
    nvmeVal: document.getElementById('icNvmeVal'),
    vramBar: document.getElementById('icVramBar'),
    ramBar: document.getElementById('icRamBar'),
    nvmeBar: document.getElementById('icNvmeBar'),
  };

  function update() {
    const p = IC_PROFILES[key];
    const target = key === '24gb' && dflash && p.dflashSpeed ? p.dflashSpeed : p.speed;

    if (els.hw) els.hw.textContent = p.hardware;
    if (els.model) els.model.textContent = p.model;
    if (els.ctx) els.ctx.textContent = key === '24gb' && dflash ? 'BasinKV 256K · DFlash2' : p.ctx;
    if (els.desc) els.desc.textContent = p.desc;

    if (els.vramVal) els.vramVal.textContent = `${p.vram}%`;
    if (els.ramVal) els.ramVal.textContent = `${p.ram}%`;
    if (els.nvmeVal) els.nvmeVal.textContent = `${p.nvme}%`;
    if (els.vramBar) els.vramBar.style.width = `${p.vram}%`;
    if (els.ramBar) els.ramBar.style.width = `${p.ram}%`;
    if (els.nvmeBar) els.nvmeBar.style.width = `${p.nvme}%`;

    dflashBtn?.setAttribute('aria-pressed', String(dflash));
    if (dflashBtn) {
      dflashBtn.textContent = dflash
        ? 'DFlash2 已加速 · 399 tok/s 峰值（点击关闭）'
        : '开启 DFlash2 投机解码 (399 tok/s)';
    }

    if (heroRate) heroRate.textContent = `${target.toFixed(1)} tok/s · ${p.ctx}`;

    if (prefersReduced) {
      liveSpeed = target;
      if (els.speed) els.speed.textContent = target.toFixed(1);
    } else {
      gsap.to(speedObj, {
        val: target,
        duration: 0.55,
        ease: 'power2.out',
        onUpdate: () => {
          liveSpeed = speedObj.val;
          if (els.speed) els.speed.textContent = speedObj.val.toFixed(1);
        },
      });
    }
    polyLoop?.redraw();
  }

  tabs.forEach((b) => {
    b.addEventListener('click', () => {
      key = b.dataset.hw || '12gb';
      tabs.forEach((x) => {
        const on = x === b;
        x.classList.toggle('is-selected', on);
        x.setAttribute('aria-selected', String(on));
      });
      update();
    });
  });

  dflashBtn?.addEventListener('click', () => {
    dflash = !dflash;
    if (dflash && key !== '24gb') {
      key = '24gb';
      tabs.forEach((x) => {
        const on = x.dataset.hw === '24gb';
        x.classList.toggle('is-selected', on);
        x.setAttribute('aria-selected', String(on));
      });
    }
    update();
  });

  // PolyStrata 60fps In-Product Report-Palette Canvas
  const canvas = document.getElementById('icPolyCanvas') as HTMLCanvasElement | null;
  if (canvas) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      let w = 260;
      let h = 240;
      let frame = 0;
      const resize = () => {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = Math.max(260, rect.width);
        h = Math.max(240, rect.height);
        if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
          canvas.width = Math.floor(w * dpr);
          canvas.height = Math.floor(h * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      polyLoop = mountCanvasLoop(
        canvas,
        ({ isStatic }) => {
          ctx.clearRect(0, 0, w, h);

          ctx.fillStyle = '#faf8f5';
          ctx.fillRect(0, 0, w, h);

          const p = IC_PROFILES[key];
          const vel = Math.min(3, Math.max(0.7, liveSpeed / 70));

          const rows = [
            { y: h * 0.22, pct: p.vram, color: '#65b5ff', label: 'GPU VRAM 热专家' },
            { y: h * 0.48, pct: p.ram, color: '#03b2cb', label: '系统 RAM 温专家' },
            { y: h * 0.72, pct: p.nvme, color: '#b3e01c', label: 'NVMe 冷专家' },
          ];

          rows.forEach((row, rIdx) => {
            ctx.fillStyle = '#626260';
            ctx.font = '11px "Inter", system-ui, sans-serif';
            ctx.fillText(row.label, 16, row.y - 12);

            const count = 9;
            const lit = Math.max(1, Math.round((row.pct / 100) * count));
            const gap = (w - 36) / count;
            for (let i = 0; i < count; i++) {
              const x = 18 + i * gap;
              const beat = Math.sin(frame * 0.06 * vel + i * 0.7 + rIdx) > 0.25;
              ctx.fillStyle = i < lit ? (beat ? row.color : `${row.color}99`) : '#ebe7e1';
              ctx.beginPath();
              ctx.roundRect(x, row.y - 5, gap - 6, 12, 4);
              ctx.fill();
            }

            const dotX = 18 + ((frame * 2.0 * vel + rIdx * 130) % (w - 36));
            ctx.fillStyle = '#111111';
            ctx.beginPath();
            ctx.arc(dotX, row.y + 1, 3.5, 0, Math.PI * 2);
            ctx.fill();
          });

          // BasinKV sparse efficiency curve in report-green
          ctx.strokeStyle = '#0bdf50';
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let x = 16; x <= w - 16; x += 4) {
            const nx = (x - 16) / (w - 32);
            const curve = 1 - Math.sin(nx * Math.PI) * 0.65;
            const y = h - 14 - curve * 22 + Math.sin(nx * 14 + frame * 0.05 * vel) * 2;
            if (x === 16) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          if (!isStatic) {
            frame += 1;
          }
        },
        { onResize: resize }
      );
    }
  }

  update();
}

/* --------------------------------------------------------------------------
 * 3. Privacy Airlock Sandbox + Air-Gap 0 B Hard Lock
 * -------------------------------------------------------------------------- */
const IC_SCENARIOS: Record<string, { raw: string; mid: string; out: string; bytes: string }> = {
  key: {
    raw: '使用密钥 <span class="tok-hi">sk-live-98f2a7c4e1b0</span> 校验生产日志并定位 502 超时原因。',
    mid: '使用密钥 <span class="tok-mask">[RAM_KEY_01]</span> 校验生产日志并定位 502 超时原因。',
    out: '定位完成，请立即轮换 <span class="tok-hi">sk-live-98f2a7c4e1b0</span> 并扩容网关连接池。',
    bytes: '284 B',
  },
  ip: {
    raw: '分析内网集群 <span class="tok-hi">10.24.8.19:5432</span> 夜间慢查询并生成索引迁移 SQL。',
    mid: '分析内网集群 <span class="tok-mask">[RAM_IP_04]:5432</span> 夜间慢查询并生成索引迁移 SQL。',
    out: '迁移脚本已就绪，请在 <span class="tok-hi">10.24.8.19:5432</span> 非高峰期执行。',
    bytes: '312 B',
  },
  codename: {
    raw: '整理机密项目 <span class="tok-hi">Project-Helios-Q4</span> 复盘纪要并写入本机 Memory Wiki。',
    mid: '整理机密项目 <span class="tok-mask">[RAM_PROJ_09]</span> 复盘纪要并写入本机 Memory Wiki。',
    out: '已归档至本机 Markdown：<span class="tok-hi">Project-Helios-Q4</span> 摘要同步完成。',
    bytes: '268 B',
  },
};

function initAirlock() {
  let sc = 'key';
  let airgap = false;

  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#airlock [data-sc]'));
  const toggleBtn = document.getElementById('icAirgapToggle');
  const toggleLabel = document.getElementById('icAirgapLabel');
  const rawEl = document.getElementById('icAirRaw');
  const midEl = document.getElementById('icAirMid');
  const outEl = document.getElementById('icAirOut');
  const midPane = document.getElementById('icAirMidPane');
  const midTitle = document.getElementById('icAirMidTitle');
  const midBadge = document.getElementById('icAirMidBadge');
  const midNote = document.getElementById('icAirMidNote');
  const dot = document.getElementById('icAirDot');
  const statusText = document.getElementById('icAirStatusText');
  const auditBytes = document.getElementById('icAuditBytes');

  function render() {
    const s = IC_SCENARIOS[sc];
    if (rawEl) rawEl.innerHTML = s.raw;
    if (outEl) outEl.innerHTML = s.out;

    midPane?.classList.toggle('is-locked', airgap);
    toggleBtn?.setAttribute('aria-pressed', String(airgap));

    if (airgap) {
      if (toggleLabel) toggleLabel.textContent = '已开启 (0 B)';
      if (midTitle) midTitle.textContent = '2. 公网已硬阻断 (0 B)';
      if (midBadge) midBadge.textContent = '0 B LOCKED';
      if (midEl) {
        midEl.innerHTML =
          '<span class="tok-mask">OUTBOUND BLOCKED · 0 B</span> 四进程公网连接全部切断，所有推理完全回环本机 PolyStrata。';
      }
      if (midNote) midNote.textContent = 'Air-Gap 0 B 纯本地硬锁生效中，0 字节公网出站。';
      dot?.classList.remove('green');
      dot?.classList.add('red');
      if (statusText) statusText.textContent = 'Air-Gap 0 B 四进程纯本地硬锁已生效';
      if (auditBytes) auditBytes.textContent = '0 B (硬锁)';
    } else {
      if (toggleLabel) toggleLabel.textContent = '关闭';
      if (midTitle) midTitle.textContent = '2. 气闸出站载荷';
      if (midBadge) midBadge.textContent = s.bytes;
      if (midEl) midEl.innerHTML = s.mid;
      if (midNote) midNote.textContent = '已替换为不可逆会话令牌，原词永不离机。';
      dot?.classList.remove('red');
      dot?.classList.add('green');
      if (statusText) statusText.textContent = `脱敏通道在线 · 出站仅含占位符 (${s.bytes})`;
      if (auditBytes) auditBytes.textContent = s.bytes;
    }
  }

  tabs.forEach((b) => {
    b.addEventListener('click', () => {
      sc = b.dataset.sc || 'key';
      tabs.forEach((x) => {
        const on = x === b;
        x.classList.toggle('is-selected', on);
        x.setAttribute('aria-selected', String(on));
      });
      render();
    });
  });

  toggleBtn?.addEventListener('click', () => {
    airgap = !airgap;
    render();
  });

  render();
}

/* --------------------------------------------------------------------------
 * 4. Benchmarks (Pricing Cards + Report-Palette LoCoMo & Linger Benchmark)
 * -------------------------------------------------------------------------- */
const IC_HW = [
  { group: 'mac', name: 'Mac 16 GB', model: 'Spark-X2.6-4B Q4_K_M', speed: '41 tok/s', score: '31.5', tier: '≈ Gemini 2.5 Pro', featured: false },
  { group: 'mac', name: 'Mac 24 GB', model: 'Inkling 2 Mini UD-IQ3_XXS', speed: '29.9 tok/s', score: '53.4', tier: '≈ Claude Sonnet 4.6', featured: false },
  { group: 'mac', name: 'Mac 32 GB', model: 'Inkling 2 Mini UD-Q4_K_M', speed: '30 tok/s', score: '54.2', tier: '≈ Claude Sonnet 4.6', featured: false },
  { group: 'nvidia', name: 'NVIDIA 8 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: '50 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6', featured: false },
  { group: 'nvidia', name: 'NVIDIA 12 GB + 32 GB', model: 'Inkling 2 Mini UD-Q3_K_XL', speed: '68 tok/s', score: '53.9', tier: '≈ Claude Sonnet 4.6', featured: false },
  { group: 'nvidia', name: 'NVIDIA 24 GB + 64 GB', model: 'Qwen3.8-Flash-Next GSQ-RCO IQ2_XS', speed: '128.5 tok/s', score: '58.8', tier: '≈ Claude Opus 4.6', featured: true },
];

const IC_LOCOMO = [
  { name: 'LingerX Memory Wiki', val: 95.0, color: '#0bdf50' },
  { name: 'Zep', val: 94.7, color: '#65b5ff' },
  { name: 'Mem0', val: 92.5, color: '#03b2cb' },
  { name: 'Hindsight', val: 92.0, color: '#b3e01c' },
  { name: 'GPT-4o-mini', val: 72.9, color: '#d3cec6' },
  { name: 'OpenAI Memory', val: 52.9, color: '#d3cec6' },
];

const IC_LINGER = [
  { name: 'Inkling 2 Mini (本地 RTX 5060 8 GB)', val: 55.6, label: '55.6% (20/36)', color: '#65b5ff' },
  { name: 'GPT-5.6-Sol', val: 41.7, label: '41.7%', color: '#fe4c02' },
  { name: 'GPT-5.6-Luna', val: 22.2, label: '22.2%', color: '#d3cec6' },
];

function initBenchmarks() {
  const grid = document.getElementById('icHwGrid');
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#benchmarks [data-filter]'));

  function renderGrid(filter: string) {
    if (!grid) return;
    const rows = filter === 'all' ? IC_HW : IC_HW.filter((r) => r.group === filter);
    grid.innerHTML = rows
      .map(
        (r) => `
      <article class="pricing-card ${r.featured ? 'is-featured' : ''}">
        <div class="hw-head">
          <h3 class="hw-name">${r.name}</h3>
          <span class="hw-badge">${r.featured ? '旗舰实测' : r.group === 'mac' ? 'Apple Mac' : 'NVIDIA'}</span>
        </div>
        <div class="hw-speed-val">${r.speed}</div>
        <p class="hw-model-txt">${r.model}</p>
        <div class="hw-meta-foot">
          <span>SimplexAI ${r.score}</span>
          <strong>${r.tier}</strong>
        </div>
      </article>`
      )
      .join('');
  }

  tabs.forEach((b) => {
    b.addEventListener('click', () => {
      const f = b.dataset.filter || 'all';
      tabs.forEach((x) => {
        const on = x === b;
        x.classList.toggle('is-selected', on);
        x.setAttribute('aria-selected', String(on));
      });
      renderGrid(f);
    });
  });

  renderGrid('all');

  const locEl = document.getElementById('icLocomoChart');
  if (locEl) {
    locEl.innerHTML = IC_LOCOMO.map(
      (i) => `
      <div class="chart-row">
        <div class="chart-meta"><span>${i.name}</span><strong>${i.val.toFixed(1)}%</strong></div>
        <div class="chart-track"><div class="chart-fill" style="width:${i.val}%;background:${i.color}"></div></div>
      </div>`
    ).join('');
  }

  const linEl = document.getElementById('icLingerChart');
  if (linEl) {
    linEl.innerHTML = IC_LINGER.map(
      (i) => `
      <div class="chart-row">
        <div class="chart-meta"><span>${i.name}</span><strong>${i.label}</strong></div>
        <div class="chart-track"><div class="chart-fill" style="width:${(i.val / 65) * 100}%;background:${i.color}"></div></div>
      </div>`
    ).join('');
  }

  const reliefBtn = document.getElementById('icReliefBtn');
  const reliefDesc = document.getElementById('icReliefDesc');
  let relieved = false;
  reliefBtn?.addEventListener('click', () => {
    relieved = !relieved;
    if (reliefDesc) {
      reliefDesc.textContent = relieved
        ? '安全减压完成：已回收 4.1 GB 冷缓存 → 当前 14.5 / 24.0 GB · 4 个活跃 Agent 全程零中断。'
        : '当前内存水位：18.6 / 24.0 GB（PolyStrata 8.2G · 4 活跃 Agent 5.6G · 冷缓存 4.8G）· L1/L2 永不断电内核在线。';
    }
    if (reliefBtn) reliefBtn.textContent = relieved ? '恢复负载基线' : '一键安全减压';
  });
}

/* --------------------------------------------------------------------------
 * 5. Install Command + Ed25519 Fail-Closed + SHA-256 Hash Lock Approval
 * -------------------------------------------------------------------------- */
const IC_PLATS: Record<string, { name: string; cmd: string; desc: string }> = {
  macos: {
    name: 'macOS Apple Silicon (.dmg)',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    desc: '原生 Apple Silicon 安装包，免 sudo，强制 SHA-256 校验，升级自动保留 ~/.lingerx。',
  },
  windows: {
    name: 'Windows x64 (setup.exe / portable.zip)',
    cmd: 'powershell -c "irm https://lingerx.oldwinter.top/install.ps1 | iex"',
    desc: '内置 PowerShell & Git Bash，无需 WSL，免 UAC，支持 LINGERX_DRY_RUN=1 预检。',
  },
  linux: {
    name: 'Linux x64 (.tar.gz / Docker Compose)',
    cmd: 'curl -fsSL https://lingerx.oldwinter.top/install.sh | sh',
    desc: '原生 .tar.gz 与 Docker Compose 双形态，升级无损保留 ~/.lingerx 本地知识图谱。',
  },
  mobile: {
    name: 'Android (.apk) & iOS TestFlight',
    cmd: '# 访问 https://lingerx.oldwinter.top 下载签名 Android .apk 或加入 iOS TestFlight',
    desc: '随时随地端到端审批桌面端 SHA-256 哈希锁任务与检阅 Memory Wiki。',
  },
};

function initInstall() {
  let plat = 'macos';
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('#install [data-plat]'));
  const nameEl = document.getElementById('icPlatName');
  const cmdEl = document.getElementById('icCmdText');
  const descEl = document.getElementById('icPlatDesc');
  const copyBtn = document.getElementById('icCopyBtn');
  const dryBtn = document.getElementById('icDryRunBtn');
  const dryOut = document.getElementById('icDryOut');

  function sync() {
    const p = IC_PLATS[plat];
    if (nameEl) nameEl.textContent = p.name;
    if (cmdEl) cmdEl.textContent = p.cmd;
    if (descEl) descEl.textContent = p.desc;
  }

  tabs.forEach((b) => {
    b.addEventListener('click', () => {
      plat = b.dataset.plat || 'macos';
      tabs.forEach((x) => {
        const on = x === b;
        x.classList.toggle('is-selected', on);
        x.setAttribute('aria-selected', String(on));
      });
      sync();
    });
  });

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(IC_PLATS[plat].cmd);
    } catch {
      // Safe fallback
    }
    if (copyBtn) {
      const old = copyBtn.textContent;
      copyBtn.textContent = '已复制 ✓';
      setTimeout(() => {
        copyBtn.textContent = old;
      }, 1500);
    }
  });

  let timers: number[] = [];
  dryBtn?.addEventListener('click', () => {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
    if (!dryOut) return;
    const rows = [
      { cls: 'dim', text: '$ LINGERX_DRY_RUN=1 ' + IC_PLATS[plat].cmd },
      { cls: '', text: '[1/4] 连接 Cloudflare Worker 边缘 Ed25519 Fail-Closed 验签端点…' },
      { cls: '', text: '[2/4] 校验固定公钥：a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c' },
      { cls: '', text: '[3/4] 核验 v0.13.0 二进制 SHA-256 摘要 & 保护 ~/.lingerx 数据目录…' },
      { cls: 'ok', text: '[4/4] PASS：Ed25519 验签通过 · DRY_RUN 零副作用预检完成。' },
    ];
    dryOut.innerHTML = '';
    rows.forEach((r, idx) => {
      const id = window.setTimeout(() => {
        const div = document.createElement('div');
        div.className = `dry-line ${r.cls}`;
        div.textContent = r.text;
        dryOut.appendChild(div);
      }, prefersReduced ? 0 : idx * 220);
      timers.push(id);
    });
  });

  // SHA-256 Hash Lock Approval
  const box = document.getElementById('icApprovalBox');
  const statusEl = document.getElementById('icApprovalStatus');
  const payloadEl = document.getElementById('icPayload');
  const liveHashEl = document.getElementById('icLiveHash');
  const noteEl = document.getElementById('icApprovalNote');
  const approveBtn = document.getElementById('icApproveBtn');
  const tamperBtn = document.getElementById('icTamperBtn');
  const resetBtn = document.getElementById('icResetBtn');

  const CLEAN_P = '{"action":"webhook_notify","version":"v0.13.0","audit":true}';
  const BAD_P = '{"action":"webhook_notify","version":"v0.13.0","audit":fals}';
  const CLEAN_H = '7c2a9f41e8b30d5612a4f9c8e7b1032d5f6a89c0e1b2d3f4a5c6e7b8091a2b3c';
  const BAD_H = 'e84f1029a7c3d6b50129f4a8c3e7d102b6a948c1d5e2f304a7b8c9d0e1f2a3b4';
  let tampered = false;

  function setApproval(state: 'idle' | 'approved' | 'tampered') {
    box?.classList.remove('is-approved', 'is-tampered');
    if (state === 'idle') {
      tampered = false;
      if (statusEl) statusEl.textContent = '待审批';
      if (payloadEl) payloadEl.textContent = CLEAN_P;
      if (liveHashEl) liveHashEl.textContent = CLEAN_H;
      if (noteEl) noteEl.textContent = '当前载荷与锁定哈希一致。可点击「批准放行」或模拟「1-byte 篡改」测试熔断器。';
    } else if (state === 'approved') {
      if (tampered) {
        setApproval('tampered');
        return;
      }
      box?.classList.add('is-approved');
      if (statusEl) statusEl.textContent = '已放行 ✓';
      if (noteEl) noteEl.textContent = 'SHA-256 哈希锁比对通过，已签发一次性执行令牌并写入本地审计日志。';
    } else {
      tampered = true;
      box?.classList.add('is-tampered');
      if (statusEl) statusEl.textContent = '熔断阻断 · HASH MISMATCH';
      if (payloadEl) payloadEl.textContent = BAD_P;
      if (liveHashEl) liveHashEl.textContent = BAD_H;
      if (noteEl) noteEl.textContent = '检测到 1-byte 载荷篡改！实时 SHA-256 不匹配，Fail-Closed 熔断器已立即中止外发。';
    }
  }

  approveBtn?.addEventListener('click', () => setApproval('approved'));
  tamperBtn?.addEventListener('click', () => setApproval('tampered'));
  resetBtn?.addEventListener('click', () => setApproval('idle'));

  sync();
}

/* --------------------------------------------------------------------------
 * 6. GSAP ScrollTrigger Choreography
 * -------------------------------------------------------------------------- */
function initScroll() {
  if (prefersReduced) return;

  gsap.from('.hero-mockup', { y: 14, opacity: 0.96, duration: 0.55, ease: 'power2.out' });

  const targets = document.querySelectorAll('.poly-mockup, .airlock-mockup, .pricing-card, .analytics-mockup, .cta-banner');
  targets.forEach((el) => {
    gsap.fromTo(
      el,
      { y: 16 },
      {
        y: 0,
        duration: 0.5,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      }
    );
  });
}

initHeroProductCanvas();
initPolyStrata();
initAirlock();
initBenchmarks();
initInstall();
initScroll();

type KernelTabId = 'l1l2' | 'herdr' | 'oom';

export function initKernelDemo(): void {
  const panel = document.getElementById('kernelPanel');
  const tabs = document.querySelectorAll<HTMLButtonElement>('[data-kernel-tab]');
  if (!panel || tabs.length === 0) return;

  let activeTab: KernelTabId = 'l1l2';
  let decompressed = false;

  const render = () => {
    tabs.forEach((btn) => {
      const isAct = btn.dataset.kernelTab === activeTab;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });

    if (activeTab === 'l1l2') {
      panel.innerHTML = `
        <div class="panel-head">
          <div>
            <span class="t-eyebrow" style="display:block;margin-bottom:2px">L1 HOT-UPGRADE · L2 CHECKPOINT</span>
            <strong class="t-body-sm">双层永不断电多 Agent 守护内核</strong>
          </div>
          <span class="panel-badge">ACTIVE WORKERS: 4</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:14px">
          <div class="oom-tier-item">
            <span><strong>Claude Code</strong> · 重构任务</span>
            <span class="mono" style="color:var(--color-primary)">L1 保活中</span>
          </div>
          <div class="oom-tier-item">
            <span><strong>Codex</strong> · 单元测试</span>
            <span class="mono" style="color:var(--color-primary)">L1 保活中</span>
          </div>
          <div class="oom-tier-item">
            <span><strong>Pi</strong> · 知识图谱巡检</span>
            <span class="mono" style="color:var(--color-primary)">L2 可续跑</span>
          </div>
          <div class="oom-tier-item">
            <span><strong>Antigravity</strong> · 前端验证</span>
            <span class="mono" style="color:var(--color-primary)">L2 可续跑</span>
          </div>
        </div>
        <p class="t-body-sm" style="color:var(--color-text)">
          升级桌面客户端或重启 UI 壳时，L1 守护内核持续托管正在干活的子进程与终端会话，零中断；即使遭遇意外断电或系统重启，L2 状态快照自动接续未完成任务链。
        </p>
      `;
      return;
    }

    if (activeTab === 'herdr') {
      panel.innerHTML = `
        <div class="panel-head">
          <div>
            <span class="t-eyebrow" style="display:block;margin-bottom:2px">HERDR-CORE · WEBGL SPLIT TERMINAL</span>
            <strong class="t-body-sm">内置 WebGL 分屏终端 + 结构化代码 Diff 对话视图</strong>
          </div>
          <span class="panel-badge">60 FPS GPU RENDER</span>
        </div>
        <div style="background:var(--color-deep-blue);color:#fff;padding:14px 16px;font-family:var(--font-mono);font-size:12px;line-height:1.65;margin-bottom:12px">
          <div style="color:var(--color-accent-pale-blue);margin-bottom:6px">herdr-core :: split[0] src/airlock/scrubber.rs · +14 -3</div>
          <div style="color:rgba(255,255,255,0.6)">@@ -84,6 +84,12 @@ pub fn scrub_volatile_ram(...)</div>
          <div style="color:#ff9ba6">- let raw = payload.to_disk_cache()?;</div>
          <div style="color:#8cf0ff">+ let mut vault = VolatileRamMap::zeroize_on_drop();</div>
          <div style="color:#8cf0ff">+ vault.mask_in_place(payload, Policy::AirGapAware)?;</div>
        </div>
        <p class="t-body-sm" style="color:var(--color-text)">
          将高频命令行输出与结构化 Diff 审查融合在同一原生视口，不再在十几个杂乱终端标签页之间来回切换。
        </p>
      `;
      return;
    }

    // OOM 4-tier attribution interactive view
    const totalPct = decompressed ? 54 : 91;
    const t1 = 22;
    const t2 = 18;
    const t3 = decompressed ? 10 : 28;
    const t4 = decompressed ? 4 : 23;

    panel.innerHTML = `
      <div class="panel-head">
        <div>
          <span class="t-eyebrow" style="display:block;margin-bottom:2px">24 GB MEMORY GUARD · 四级进程归因</span>
          <strong class="t-body-sm">当前内存占用：${totalPct}% (${decompressed ? '13.0' : '21.8'} / 24.0 GB)</strong>
        </div>
        <span class="panel-badge" style="${decompressed ? '' : 'background:#fdecef;color:#d51f31'}">
          ${decompressed ? 'HEALTHY · L1 SAFE' : 'HIGH PRESSURE'}
        </span>
      </div>

      <div class="oom-meter-bar" aria-label="24GB 内存四级占比条">
        <div class="oom-seg" style="width:${t1}%;background:var(--color-deep-blue)"></div>
        <div class="oom-seg" style="width:${t2}%;background:var(--color-primary)"></div>
        <div class="oom-seg" style="width:${t3}%;background:var(--color-cyan)"></div>
        <div class="oom-seg" style="width:${t4}%;background:var(--color-error)"></div>
      </div>

      <div class="oom-tier-list">
        <div class="oom-tier-item">
          <span>T1 · L1 核心 Agent 守护</span>
          <span class="mono">5.3 GB (锁定保护)</span>
        </div>
        <div class="oom-tier-item">
          <span>T2 · BasinKV 热上下文</span>
          <span class="mono">4.3 GB (常驻)</span>
        </div>
        <div class="oom-tier-item">
          <span>T3 · 闲置浏览器标签</span>
          <span class="mono">${decompressed ? '2.4 GB (已休眠)' : '6.7 GB'}</span>
        </div>
        <div class="oom-tier-item">
          <span>T4 · 可回收构建缓存</span>
          <span class="mono">${decompressed ? '1.0 GB (已释放)' : '5.5 GB'}</span>
        </div>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
        <span class="t-caption" style="color:var(--color-text-muted)">
          ${decompressed ? '安全减压完成：释放 8.8 GB 闲置与缓存内存，4 个运行中 Agent 零中断。' : '点击按钮体验按四级归因精准回收 T3/T4 内存，绝不误杀 L1 任务。'}
        </span>
        <button class="btn btn-primary btn-compact" id="oomDecompressBtn" type="button">
          ${decompressed ? '恢复高负载状态' : '一键安全减压防 OOM'}
        </button>
      </div>
    `;

    const btn = document.getElementById('oomDecompressBtn');
    btn?.addEventListener('click', () => {
      decompressed = !decompressed;
      render();
    });
  };

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = (btn.dataset.kernelTab as KernelTabId) || 'l1l2';
      render();
    });
  });

  render();
}

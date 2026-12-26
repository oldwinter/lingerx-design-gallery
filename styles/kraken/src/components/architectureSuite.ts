export function initArchitectureSuite(): void {
  const root = document.getElementById('architecture-root');
  if (!root) return;

  let memoryRelieved = false;
  let hotUpgrading = false;

  root.innerHTML = `
    <div class="arch-bento">
      <!-- Card 1: 95% LoCoMo Memory Wiki & Another Me -->
      <article class="k-card arch-card gs-reveal">
        <div class="arch-card-top">
          <span class="badge-purple">95.0% LoCoMo · #1</span>
          <span class="badge-success t-mono">0 Token 安静契约</span>
        </div>
        <h3 class="t-subheading">个人记忆 Wiki &amp; 主动式 Another Me</h3>
        <p class="t-body" style="margin: 0;">
          <strong>告诉一个助手，全员都知道。</strong> 每夜自动将邮件、聊天与会议沉淀为本机纯文本 Markdown 知识图谱；夜间 <strong>Dreaming</strong> 递归自学习你的偏好规则，配合 <code>--on</code> 持续事件监听，无变化 0 Token 零打扰。
        </p>

        <div class="arch-visual">
          <div class="t-small t-mono" style="color: var(--kraken-cool-gray); display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
            <span>~/.lingerx/memory-wiki/*.md</span>
            <span style="color: var(--kraken-green-dark); font-weight: 600;">DREAMING SYNCED</span>
          </div>
          <div class="wiki-flow">
            <div class="wiki-node">
              <strong>多源输入</strong>
              <span>邮件 · 聊天 · 会议</span>
            </div>
            <div class="wiki-node" style="border-color: var(--kraken-purple);">
              <strong style="color: var(--kraken-purple);">Markdown 图谱</strong>
              <span>纯文本可读可 Git 版本化</span>
            </div>
            <div class="wiki-node">
              <strong>全员共享</strong>
              <span>--on 事件触发 · 无变 0 Token</span>
            </div>
          </div>
        </div>
      </article>

      <!-- Card 2: L1/L2 Unstoppable Kernel -->
      <article class="k-card arch-card gs-reveal">
        <div class="arch-card-top">
          <span class="badge-success">L1 热升级保活 · L2 断点续跑</span>
          <button type="button" class="btn btn-subtle btn-sm" id="btn-sim-hot-upgrade">
            模拟桌面壳热升级
          </button>
        </div>
        <h3 class="t-subheading">L1/L2 永不断电双级保活内核</h3>
        <p class="t-body" style="margin: 0;">
          桌面 UI 壳升级或重启时，<strong>L1 保活层</strong>绝不杀掉正在干活的 Claude Code / Codex / Pi / Antigravity；遭遇意外断电或系统重启，<strong>L2 断点续跑</strong>自动恢复上下文与作业状态。
        </p>

        <div class="arch-visual">
          <div class="daemon-shell-bar" id="l1-shell-bar">
            <span class="t-mono" id="l1-shell-status">Desktop Shell v0.13.0 · RUNNING</span>
            <span class="badge-success t-mono" id="l1-shell-badge">0ms DROP</span>
          </div>
          <div class="daemon-grid">
            <div class="daemon-item">
              <span class="t-mono"><strong>Claude Code</strong></span>
              <span style="color: var(--kraken-green-dark); font-weight: 600;">● ALIVE</span>
            </div>
            <div class="daemon-item">
              <span class="t-mono"><strong>Codex CLI</strong></span>
              <span style="color: var(--kraken-green-dark); font-weight: 600;">● ALIVE</span>
            </div>
            <div class="daemon-item">
              <span class="t-mono"><strong>Pi Agent</strong></span>
              <span style="color: var(--kraken-green-dark); font-weight: 600;">● ALIVE</span>
            </div>
            <div class="daemon-item">
              <span class="t-mono"><strong>Antigravity</strong></span>
              <span style="color: var(--kraken-green-dark); font-weight: 600;">● ALIVE</span>
            </div>
          </div>
        </div>
      </article>

      <!-- Card 3: Herdr-Core WebGL Split Terminal + Diff Chat -->
      <article class="k-card arch-card gs-reveal">
        <div class="arch-card-top">
          <span class="badge-purple">Herdr-Core</span>
          <span class="badge-neutral t-mono">WebGL 分屏 + Diff 对话</span>
        </div>
        <h3 class="t-subheading">内置 WebGL 分屏终端与结构化 Diff 对话</h3>
        <p class="t-body" style="margin: 0;">
          无需在十几个终端窗口间来回切换：Herdr-Core 将高帧率 WebGL 多路分屏终端与结构化代码 Diff 审查视图融为一体，每一步改动清晰可控、一键回滚。
        </p>

        <div class="arch-visual">
          <div class="herdr-split">
            <div class="herdr-pane">
              <div class="herdr-pane-label">WEBGL TERMINAL · PANE 01</div>
              <div>$ lingerx run --on pr-merged</div>
              <div style="color: var(--kraken-purple);">[herdr] 4 agents attached · 60fps</div>
              <div style="color: var(--kraken-green-dark);">✓ 36/36 regression checks passed</div>
            </div>
            <div class="herdr-pane">
              <div class="herdr-pane-label">STRUCTURED DIFF · airlock.rs</div>
              <span class="diff-del">- log::debug!("raw: {}", secret);</span>
              <span class="diff-add">+ volatile_ram_map.seal(secret);</span>
              <span class="diff-add">+ assert_eq!(disk_writes(), 0);</span>
            </div>
          </div>
        </div>
      </article>

      <!-- Card 4: 24 GB 4-Tier Process Attribution & OOM Relief -->
      <article class="k-card arch-card gs-reveal">
        <div class="arch-card-top">
          <span class="badge-neutral">24 GB 消费级内存防 OOM</span>
          <button type="button" class="btn btn-outlined btn-sm" id="btn-oom-relief">
            一键安全减压
          </button>
        </div>
        <h3 class="t-subheading">四级进程归因监控 &amp; 一键安全减压</h3>
        <p class="t-body" style="margin: 0;">
          精确穿透每一 MB 内存归属（推理引擎 / 编程 Agent / 浏览器沙箱 / 宿主 UI），高负载时点击安全减压即可回收闲置页缓存与休眠沙箱，绝不误杀活跃任务。
        </p>

        <div class="arch-visual">
          <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; flex-wrap: wrap;">
            <span class="t-small t-mono" style="font-weight: 700;" id="mem-total-label">总占用：21.6 / 24.0 GB (90%)</span>
            <span class="badge-neutral t-mono" id="mem-state-badge">高压预警</span>
          </div>
          <div class="mem-bar-track" aria-label="四级进程内存占用条">
            <div class="mem-seg" id="seg-infer" style="width: 44%; background: #7132f5;"></div>
            <div class="mem-seg" id="seg-agent" style="width: 19%; background: #5741d8;"></div>
            <div class="mem-seg" id="seg-browser" style="width: 18%; background: #9497a9;"></div>
            <div class="mem-seg" id="seg-ui" style="width: 9%; background: #149e61;"></div>
          </div>
          <div class="mem-legend-grid">
            <div class="mem-tier-pill">
              <span>L1 推理引擎</span>
              <strong class="t-mono" id="val-infer">10.6 GB</strong>
            </div>
            <div class="mem-tier-pill">
              <span>L2 Agent 工作集</span>
              <strong class="t-mono" id="val-agent">4.5 GB</strong>
            </div>
            <div class="mem-tier-pill">
              <span>L3 浏览器沙箱</span>
              <strong class="t-mono" id="val-browser">4.3 GB</strong>
            </div>
            <div class="mem-tier-pill">
              <span>L4 宿主 UI / 缓存</span>
              <strong class="t-mono" id="val-ui">2.2 GB</strong>
            </div>
          </div>
        </div>
      </article>
    </div>
  `;

  // L1 Hot Upgrade micro-interaction
  const btnHot = document.getElementById('btn-sim-hot-upgrade') as HTMLButtonElement | null;
  const shellBar = document.getElementById('l1-shell-bar');
  const shellStatus = document.getElementById('l1-shell-status');
  const shellBadge = document.getElementById('l1-shell-badge');

  btnHot?.addEventListener('click', () => {
    if (hotUpgrading) return;
    hotUpgrading = true;
    shellBar?.classList.add('restarting');
    if (shellStatus) shellStatus.textContent = 'Desktop Shell 热替换至 v0.13.1 中... (L1 守护进程隔离保活)';
    if (shellBadge) shellBadge.textContent = 'SWAPPING UI';

    window.setTimeout(() => {
      shellBar?.classList.remove('restarting');
      if (shellStatus) shellStatus.textContent = 'Desktop Shell v0.13.1 · 热升级完成 · 4 个 Agent 零中断';
      if (shellBadge) shellBadge.textContent = '0ms DROP · OK';
      hotUpgrading = false;
    }, 1150);
  });

  // 4-Tier Memory Relief micro-interaction
  const btnOom = document.getElementById('btn-oom-relief') as HTMLButtonElement | null;
  const updateMemoryView = () => {
    const totalLabel = document.getElementById('mem-total-label');
    const stateBadge = document.getElementById('mem-state-badge');
    const segInfer = document.getElementById('seg-infer');
    const segAgent = document.getElementById('seg-agent');
    const segBrowser = document.getElementById('seg-browser');
    const segUi = document.getElementById('seg-ui');
    const valInfer = document.getElementById('val-infer');
    const valAgent = document.getElementById('val-agent');
    const valBrowser = document.getElementById('val-browser');
    const valUi = document.getElementById('val-ui');

    if (memoryRelieved) {
      if (totalLabel) totalLabel.textContent = '总占用：14.2 / 24.0 GB (59%) · 已释放 7.4 GB';
      if (stateBadge) {
        stateBadge.className = 'badge-success t-mono';
        stateBadge.textContent = '安全充裕 · 活跃任务 0 中断';
      }
      if (segInfer) segInfer.style.width = '36%';
      if (segAgent) segAgent.style.width = '14%';
      if (segBrowser) segBrowser.style.width = '5%';
      if (segUi) segUi.style.width = '4%';
      if (valInfer) valInfer.textContent = '8.6 GB';
      if (valAgent) valAgent.textContent = '3.4 GB';
      if (valBrowser) valBrowser.textContent = '1.2 GB';
      if (valUi) valUi.textContent = '1.0 GB';
      if (btnOom) btnOom.textContent = '还原高压演示';
    } else {
      if (totalLabel) totalLabel.textContent = '总占用：21.6 / 24.0 GB (90%)';
      if (stateBadge) {
        stateBadge.className = 'badge-neutral t-mono';
        stateBadge.textContent = '高压预警';
      }
      if (segInfer) segInfer.style.width = '44%';
      if (segAgent) segAgent.style.width = '19%';
      if (segBrowser) segBrowser.style.width = '18%';
      if (segUi) segUi.style.width = '9%';
      if (valInfer) valInfer.textContent = '10.6 GB';
      if (valAgent) valAgent.textContent = '4.5 GB';
      if (valBrowser) valBrowser.textContent = '4.3 GB';
      if (valUi) valUi.textContent = '2.2 GB';
      if (btnOom) btnOom.textContent = '一键安全减压';
    }
  };

  btnOom?.addEventListener('click', () => {
    memoryRelieved = !memoryRelieved;
    updateMemoryView();
  });
}

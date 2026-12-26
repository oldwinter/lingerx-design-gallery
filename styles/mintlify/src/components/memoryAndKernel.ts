export function renderMemoryAndKernelSections(): string {
  return `
    <!-- BAND 4: 95% LOCOMO MEMORY WIKI & ANOTHER ME + SIGNATURE CORAL-ORANGE CARD -->
    <section id="memory-wiki" class="section-light">
      <div class="container">
        <div class="section-header">
          <div class="section-kicker">
            <span class="hero-kpi-dot"></span>
            03 · PERSONAL MEMORY WIKI &amp; ANOTHER ME
          </div>
          <h2 class="t-display">告诉一个助手，全员都知道。</h2>
          <p class="t-subtitle section-lead">
            每夜自动将邮件、聊天与会议沉淀为本机纯文本 Markdown 知识图谱（LoCoMo <strong style="color:var(--color-ink);">95.0%</strong>），配合夜间 Dreaming 递归自学习与安静自动化契约（无变化 0 Token 零打扰）。
          </p>
        </div>

        <div class="memory-grid">
          <!-- Left: Local Markdown Knowledge Graph + Dreaming + --on Quiet Contract -->
          <div class="card-base">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div>
                <span class="badge-mint-soft">LoCoMo 95.0% · 纯本地 Markdown</span>
                <h3 class="t-h3" style="margin-top:8px;">~/.lingerx/wiki/ 统一记忆中枢</h3>
              </div>
              <code class="code-inline">0 厂商锁定 · Git 可版本化</code>
            </div>

            <p class="t-body-sm" style="color:var(--color-steel);margin-top:10px;">
              不是黑盒向量库，而是你随时可用任意编辑器打开审阅的纯文本 Markdown 图谱。你在 Slack / 会议 / 终端对一个 Agent 说过的决策，夜间经 Dreaming 提炼规则后，所有助手即刻同步掌握。
            </p>

            <!-- Interactive Knowledge Graph SVG -->
            <div class="wiki-graph-box">
              <svg viewBox="0 0 600 175" width="100%" role="img" aria-label="Memory Wiki Markdown 知识图谱与 Dreaming 流">
                <defs>
                  <linearGradient id="wikiEdge" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#00d4a4" stop-opacity="0.25" />
                    <stop offset="50%" stop-color="#00d4a4" stop-opacity="0.95" />
                    <stop offset="100%" stop-color="#3772cf" stop-opacity="0.45" />
                  </linearGradient>
                </defs>
                <!-- Edges -->
                <path d="M128 38 C 205 38, 225 88, 290 88" fill="none" stroke="url(#wikiEdge)" stroke-width="2" />
                <path d="M128 88 L 290 88" fill="none" stroke="url(#wikiEdge)" stroke-width="2" />
                <path d="M128 138 C 205 138, 225 88, 290 88" fill="none" stroke="url(#wikiEdge)" stroke-width="2" />
                <path d="M402 88 C 445 88, 455 48, 486 48" fill="none" stroke="#00d4a4" stroke-width="2" />
                <path d="M402 88 C 445 88, 455 126, 486 126" fill="none" stroke="#3772cf" stroke-width="2" />

                <!-- Input sources -->
                <rect x="12" y="20" width="116" height="36" rx="8" fill="#ffffff" stroke="#e5e5e5" />
                <text x="70" y="42" text-anchor="middle" fill="#0a0a0a" font-size="12" font-weight="600" font-family="Inter, sans-serif">邮件与日程</text>

                <rect x="12" y="70" width="116" height="36" rx="8" fill="#ffffff" stroke="#e5e5e5" />
                <text x="70" y="92" text-anchor="middle" fill="#0a0a0a" font-size="12" font-weight="600" font-family="Inter, sans-serif">聊天与会议</text>

                <rect x="12" y="120" width="116" height="36" rx="8" fill="#ffffff" stroke="#e5e5e5" />
                <text x="70" y="142" text-anchor="middle" fill="#0a0a0a" font-size="12" font-weight="600" font-family="Inter, sans-serif">代码与终端</text>

                <!-- Center Wiki Hub -->
                <rect x="290" y="52" width="112" height="72" rx="12" fill="#0a0a0a" stroke="#00d4a4" stroke-width="2" />
                <text x="346" y="80" text-anchor="middle" fill="#00d4a4" font-size="11" font-weight="600" font-family="Geist Mono, monospace">MEMORY WIKI</text>
                <text x="346" y="99" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="600" font-family="Geist Mono, monospace">LoCoMo 95%</text>
                <text x="346" y="114" text-anchor="middle" fill="#b3b3b3" font-size="9" font-family="Geist Mono, monospace">Dreaming .md</text>

                <!-- Right Outputs -->
                <rect x="486" y="24" width="102" height="48" rx="8" fill="#ffffff" stroke="#00d4a4" />
                <text x="537" y="45" text-anchor="middle" fill="#0a0a0a" font-size="11" font-weight="600" font-family="Inter, sans-serif">全员助手同步</text>
                <text x="537" y="61" text-anchor="middle" fill="#00b48a" font-size="10" font-family="Geist Mono, monospace">Another Me</text>

                <rect x="486" y="102" width="102" height="48" rx="8" fill="#ffffff" stroke="#e5e5e5" />
                <text x="537" y="123" text-anchor="middle" fill="#0a0a0a" font-size="11" font-weight="600" font-family="Inter, sans-serif">安静自动化</text>
                <text x="537" y="139" text-anchor="middle" fill="#5a5a5c" font-size="10" font-family="Geist Mono, monospace">无变化 0 Token</text>
              </svg>
            </div>

            <!-- Quiet Automation CLI -->
            <div class="code-block-shell" style="margin-top:16px;">
              <div class="code-block-header">
                <span>another-me · quiet-automation-contract</span>
                <span style="color:var(--color-brand-green-soft);">IDLE = 0 TOKEN</span>
              </div>
              <pre class="code-block-pre">lingerx agent watch --on "mail.urgent,ci.fail,calendar.prep" \
  --wiki ~/.lingerx/wiki --dreaming nightly
# 无事件变化时消耗 0 Token、零弹窗打扰；触发阈值后自动唤醒 Another Me</pre>
            </div>
          </div>

          <!-- Right: Mintlify Signature Coral-Orange Feature Card (#f55a3c) -->
          <article class="testimonial-orange-card">
            <div>
              <div style="display:inline-flex;align-items:center;gap:8px;padding:4px 12px;border-radius:var(--rounded-full);background:rgba(10,10,10,0.2);font-family:var(--font-mono);font-size:12px;font-weight:600;">
                LINGER BENCHMARK · 36 项真实工作流实测
              </div>
              <h3 class="t-h2" style="color:#ffffff;margin-top:18px;line-height:1.25;">
                “一块 8 GB 消费级显卡，跑赢云端闭源旗舰。”
              </h3>
              <p style="margin-top:14px;font-size:16px;line-height:1.6;color:rgba(255,255,255,0.94);">
                在涵盖代码重构、邮件归纳、跨工具检索与故障排障的 36 项端到端真实任务中，本地 RTX 5060 8 GB 运行 <strong>Inkling 2 Mini</strong> 配合 LingerX Memory Wiki 拿到 <strong>55.6% (20/36)</strong> 通关率，正面超越 GPT-5.6-Sol（41.7%）与 GPT-5.6-Luna（22.2%）。
              </p>
            </div>

            <div>
              <div class="orange-metric-row">
                <div class="orange-metric-pill">
                  <strong>55.6%</strong>
                  <span>Inkling 2 Mini (8 GB)</span>
                </div>
                <div class="orange-metric-pill">
                  <strong>95.0%</strong>
                  <span>LoCoMo 记忆得分</span>
                </div>
                <div class="orange-metric-pill">
                  <strong>$0.00</strong>
                  <span>云端 API Token 费</span>
                </div>
              </div>
              <div style="margin-top:18px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:13px;color:rgba(255,255,255,0.9);">
                <span>RTX 5060 8 GB · 完全离线复现 · 开源验证集</span>
                <a href="#benchmarks" class="btn btn-on-dark" style="min-height:36px;padding:7px 16px;font-size:13px;">
                  查看完整基准数据 →
                </a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- BAND 5: L1/L2 UNKILLABLE KERNEL · HERDR-CORE · 24GB 4-TIER ATTRIBUTION -->
    <section id="kernel" class="section-soft">
      <div class="container">
        <div class="section-header">
          <div class="section-kicker">
            <span class="hero-kpi-dot"></span>
            04 · L1/L2 UNKILLABLE KERNEL &amp; HERDR-CORE
          </div>
          <h2 class="t-display">桌面壳热升级不断电，24 GB 内存跑满团队也不爆。</h2>
          <p class="t-subtitle section-lead">
            为长时间并发跑 Claude Code、Codex、Pi 与 Antigravity 的硬核工作流而生：内核与界面解耦、内置 WebGL 终端结构化 Diff，以及四级进程内存归因减压。
          </p>
        </div>

        <div class="kernel-grid" data-kernel-root>
          <!-- Card 1: L1/L2 Keepalive & Resume Simulator -->
          <div class="kernel-card">
            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
                <span class="badge-type">L1 / L2 KERNEL</span>
                <span class="badge-mint-soft" data-kernel-state-badge>L1 守护中 · 0 中断</span>
              </div>
              <h3 class="t-h4">永不断电内核</h3>
              <p class="t-body-sm" style="color:var(--color-steel);margin-top:6px;">
                桌面端热升级（L1 保活）绝不杀掉正在干活的编码 Agent；遭遇系统意外重启，L2 断点快照自动接管续跑。
              </p>
            </div>

            <div class="worker-proc-list" data-kernel-workers>
              <div class="worker-proc-row">
                <span>claude-code · refactor-auth</span>
                <span class="worker-status-pill" data-proc-status>L1 ALIVE</span>
              </div>
              <div class="worker-proc-row">
                <span>codex · perf-benchmark</span>
                <span class="worker-status-pill" data-proc-status>L1 ALIVE</span>
              </div>
              <div class="worker-proc-row">
                <span>pi / antigravity · wiki-sync</span>
                <span class="worker-status-pill" data-proc-status>L1 ALIVE</span>
              </div>
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" style="min-height:36px;padding:7px 14px;font-size:12px;" data-sim-hotupgrade>
                模拟 L1 热升级
              </button>
              <button type="button" class="btn btn-secondary" style="min-height:36px;padding:7px 14px;font-size:12px;" data-sim-crashresume>
                模拟 L2 断点续跑
              </button>
            </div>
          </div>

          <!-- Card 2: Herdr-Core WebGL Split Terminal & Structured Diff -->
          <div class="kernel-card">
            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
                <span class="badge-type">HERDR-CORE</span>
                <span class="badge-tag">&lt;WebGLDiff /&gt;</span>
              </div>
              <h3 class="t-h4">终端对话 + 结构化 Diff</h3>
              <p class="t-body-sm" style="color:var(--color-steel);margin-top:6px;">
                告别混乱纯文本滚屏。内置 GPU 加速分屏终端与行级结构化 Diff 对话视图，一眼审阅多 Agent 代码改动。
              </p>
            </div>

            <div class="herdr-split">
              <div class="herdr-split-head">
                <span>herdr-core · split #2 · src/airlock/ram_vault.rs</span>
                <span style="color:var(--color-brand-green-soft);">60fps WebGL</span>
              </div>
              <div class="herdr-split-body">
                <div style="color:#888888;">@@ -42,4 +42,5 @@ pub fn scrub_on_drop()</div>
                <div class="diff-del">- let map = HashMap::new(); // heap page</div>
                <div class="diff-add">+ let map = ZeroizeVault::mlock_ram()?; // 0 B swap</div>
                <div class="diff-add">+ assert_eq!(map.disk_bytes(), 0);</div>
                <div style="color:#6ea8fe;margin-top:4px;">✓ 14 tests passed in 0.18s · Ready to merge</div>
              </div>
            </div>

            <div style="font-size:12px;color:var(--color-steel);display:flex;justify-content:space-between;">
              <span>支持多路分屏协作</span>
              <span class="mono" style="color:var(--color-ink);">Live Center Sync</span>
            </div>
          </div>

          <!-- Card 3: 24GB 4-Tier Memory Attribution & One-Click Safe Relief -->
          <div class="kernel-card">
            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
                <span class="badge-type">24 GB GUARD</span>
                <span class="mono" style="font-size:12px;font-weight:600;color:var(--color-ink);" data-ram-total-label>21.4 / 24.0 GB</span>
              </div>
              <h3 class="t-h4">四级进程归因 &amp; 一键减压</h3>
              <p class="t-body-sm" style="color:var(--color-steel);margin-top:6px;">
                专为 24 GB 消费级内存设计的四级归因账本。点击安全减压立即回收闲置浏览器与冷缓存，绝不误杀活跃推理。
              </p>
            </div>

            <div class="ram-tier-bars" data-ram-bars></div>

            <button type="button" class="btn btn-accent-green" style="width:100%;min-height:38px;font-size:13px;" data-ram-relieve-btn>
              一键安全减压（释放闲置沙盒内存）
            </button>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function initMemoryAndKernel(container: HTMLElement): () => void {
  const root = container.querySelector<HTMLElement>('[data-kernel-root]');
  if (!root) return () => {};

  const offs: Array<() => void> = [];

  // L1/L2 Kernel Simulator
  const stateBadge = root.querySelector<HTMLElement>('[data-kernel-state-badge]');
  const procPills = Array.from(root.querySelectorAll<HTMLElement>('[data-proc-status]'));
  const hotBtn = root.querySelector<HTMLButtonElement>('[data-sim-hotupgrade]');
  const crashBtn = root.querySelector<HTMLButtonElement>('[data-sim-crashresume]');

  if (hotBtn) {
    const fn = () => {
      if (stateBadge) stateBadge.textContent = '桌面壳正在热升级 v0.13.0...';
      procPills.forEach((p) => (p.textContent = 'L1 DETACHED · RUNNING'));
      window.setTimeout(() => {
        if (stateBadge) stateBadge.textContent = '✓ 热升级完成 · 0 Agent 被终止';
        procPills.forEach((p) => (p.textContent = 'L1 REATTACHED ✓'));
      }, 650);
    };
    hotBtn.addEventListener('click', fn);
    offs.push(() => hotBtn.removeEventListener('click', fn));
  }

  if (crashBtn) {
    const fn = () => {
      if (stateBadge) stateBadge.textContent = '模拟断电重启 · 加载 L2 WAL 快照...';
      procPills.forEach((p) => (p.textContent = 'L2 RECOVERING...'));
      window.setTimeout(() => {
        if (stateBadge) stateBadge.textContent = '✓ L2 断点续跑成功 · 任务零丢失';
        procPills.forEach((p) => (p.textContent = 'L2 RESUMED ✓'));
      }, 750);
    };
    crashBtn.addEventListener('click', fn);
    offs.push(() => crashBtn.removeEventListener('click', fn));
  }

  // 24 GB 4-Tier Memory Attribution Interactive Relief
  let relieved = false;
  const ramBarsEl = root.querySelector<HTMLElement>('[data-ram-bars]');
  const ramTotalLabel = root.querySelector<HTMLElement>('[data-ram-total-label]');
  const relieveBtn = root.querySelector<HTMLButtonElement>('[data-ram-relieve-btn]');

  const renderRam = () => {
    const tiers = relieved
      ? [
          { name: 'T0 · LingerX Core & Airlock', gb: 0.6, color: '#0a0a0a' },
          { name: 'T1 · PolyStrata Local Inference', gb: 11.4, color: '#00d4a4' },
          { name: 'T2 · Active Agents (4 Workers)', gb: 1.8, color: '#3772cf' },
          { name: 'T3 · Idle Browser / Cold Cache', gb: 0.4, color: '#a8a8aa' },
        ]
      : [
          { name: 'T0 · LingerX Core & Airlock', gb: 0.6, color: '#0a0a0a' },
          { name: 'T1 · PolyStrata Local Inference', gb: 11.4, color: '#00d4a4' },
          { name: 'T2 · Active Agents (4 Workers)', gb: 2.2, color: '#3772cf' },
          { name: 'T3 · Idle Browser / Cold Cache', gb: 7.2, color: '#d45656' },
        ];

    const sum = tiers.reduce((acc, t) => acc + t.gb, 0);
    if (ramTotalLabel) {
      ramTotalLabel.textContent = `${sum.toFixed(1)} / 24.0 GB`;
      ramTotalLabel.style.color = relieved ? 'var(--color-brand-green-deep)' : 'var(--color-brand-error)';
    }
    if (ramBarsEl) {
      ramBarsEl.innerHTML = tiers
        .map(
          (t) => `
          <div class="ram-tier-item">
            <div class="ram-tier-meta">
              <span>${t.name}</span>
              <span class="mono" style="font-weight:600;color:var(--color-ink);">${t.gb.toFixed(1)} GB</span>
            </div>
            <div class="ram-tier-track">
              <div class="ram-tier-fill" style="width:${Math.min(100, (t.gb / 13) * 100).toFixed(1)}%;background:${t.color};"></div>
            </div>
          </div>`
        )
        .join('');
    }
    if (relieveBtn) {
      relieveBtn.textContent = relieved
        ? '✓ 已释放 7.2 GB 闲置内存（点击恢复负载）'
        : '一键安全减压（释放闲置沙盒内存）';
    }
  };

  if (relieveBtn) {
    const fn = () => {
      relieved = !relieved;
      renderRam();
    };
    relieveBtn.addEventListener('click', fn);
    offs.push(() => relieveBtn.removeEventListener('click', fn));
  }

  renderRam();

  return () => {
    offs.forEach((off) => off());
  };
}

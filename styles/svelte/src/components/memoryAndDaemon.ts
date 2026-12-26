import { WIKI_NODES, type WikiNode } from '../data/content';

export function initMemoryAndDaemon(): void {
  initMemoryWiki();
  initDaemonInspector();
}

function initMemoryWiki(): void {
  const graphContainer = document.getElementById('wiki-graph-container');
  const pillsContainer = document.getElementById('wiki-node-pills');
  const filePathEl = document.getElementById('wiki-file-path');
  const mdPreviewEl = document.getElementById('wiki-md-preview');
  const quietBtn = document.getElementById('quiet-event-trigger');
  const quietStrip = document.getElementById('quiet-status-strip');
  const quietText = document.getElementById('quiet-status-text');

  if (!graphContainer || !pillsContainer || !mdPreviewEl) return;

  let activeNode: WikiNode = WIKI_NODES[2]; // Central Memory Wiki node

  const edges: Array<[string, string]> = [
    ['meetings', 'vault'],
    ['email', 'vault'],
    ['chat', 'vault'],
    ['dreaming', 'vault'],
    ['meetings', 'dreaming'],
    ['chat', 'meetings'],
  ];

  function renderGraph() {
    if (!graphContainer || !pillsContainer || !mdPreviewEl) return;

    const nodeMap = new Map(WIKI_NODES.map((n) => [n.id, n]));
    const edgeSvg = edges
      .map(([aId, bId]) => {
        const a = nodeMap.get(aId)!;
        const b = nodeMap.get(bId)!;
        const connected = aId === activeNode.id || bId === activeNode.id;
        return `
          <line
            x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
            stroke="${connected ? '#d43008' : '#d8d8d8'}"
            stroke-width="${connected ? '2' : '1.2'}"
            stroke-dasharray="${connected ? 'none' : '4 4'}"
          />
        `;
      })
      .join('');

    const nodesSvg = WIKI_NODES.map((n) => {
      const isSelected = n.id === activeNode.id;
      const boxW = n.id === 'vault' ? 148 : 132;
      const boxH = 54;
      const rx = n.x - boxW / 2;
      const ry = n.y - boxH / 2;
      return `
        <g class="wiki-svg-node" data-node-id="${n.id}" style="cursor:pointer;">
          <rect x="${rx + 2}" y="${ry + 2}" width="${boxW}" height="${boxH}" rx="4" fill="${isSelected ? '#d43008' : '#dcdcdc'}" />
          <rect x="${rx}" y="${ry}" width="${boxW}" height="${boxH}" rx="4" fill="${isSelected ? '#fff7f5' : '#ffffff'}" stroke="${isSelected ? '#d43008' : '#ebebeb'}" stroke-width="1.2" />
          <text x="${n.x}" y="${n.y - 4}" text-anchor="middle" font-family="Fira Sans, Noto Sans SC, sans-serif" font-size="13" font-weight="500" fill="${isSelected ? '#d43008' : '#141414'}">${n.label}</text>
          <text x="${n.x}" y="${n.y + 15}" text-anchor="middle" font-family="Fira Mono, monospace" font-size="10.5" fill="#666666">${n.sub}</text>
        </g>
      `;
    }).join('');

    graphContainer.innerHTML = `
      <svg viewBox="0 0 512 324" role="img" aria-label="Memory Wiki 双向 Markdown 知识图谱">
        ${edgeSvg}
        ${nodesSvg}
      </svg>
    `;

    graphContainer.querySelectorAll<SVGGElement>('.wiki-svg-node').forEach((g) => {
      g.addEventListener('click', () => {
        const found = WIKI_NODES.find((item) => item.id === g.dataset.nodeId);
        if (found) {
          activeNode = found;
          renderGraph();
        }
      });
    });

    // Update pills
    pillsContainer.innerHTML = '';
    WIKI_NODES.forEach((n) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `button-raised${n.id === activeNode.id ? ' is-active' : ''}`;
      btn.textContent = n.label;
      btn.addEventListener('click', () => {
        activeNode = n;
        renderGraph();
      });
      pillsContainer.appendChild(btn);
    });

    if (filePathEl) filePathEl.textContent = activeNode.filePath;
    mdPreviewEl.textContent = activeNode.content;
  }

  let eventCycle = 0;
  quietBtn?.addEventListener('click', () => {
    eventCycle = (eventCycle + 1) % 3;
    if (!quietStrip || !quietText) return;
    if (eventCycle === 1) {
      quietStrip.classList.add('is-active');
      quietText.textContent =
        '[WAKE --on pr-comment] 检测到核心仓库 PR 变更 -> Another Me 读取 wiki/preferences 起草回复（已挂起待审批）';
    } else if (eventCycle === 2) {
      quietStrip.classList.add('is-active');
      quietText.textContent =
        '[DREAMING 02:30] 本地 PolyStrata 递归提炼 2 条新规则写入 wiki/rules/ · 云端消耗 0 Token';
    } else {
      quietStrip.classList.remove('is-active');
      quietText.textContent =
        '[IDLE] 过去 4h 监听 3 路通道 · 无变化 · 消耗 0 Token · 0 打扰';
    }
  });

  renderGraph();
}

function initDaemonInspector(): void {
  const stageEl = document.getElementById('daemon-stage');
  const tabBtns = document.querySelectorAll<HTMLButtonElement>('[data-daemon-tab]');
  if (!stageEl) return;

  let activeTab: 'l1l2' | 'herdr' | 'ram' = 'l1l2';
  let ramCompressed = false;
  let shellMessage = 'L1 桌面壳在线 (v0.13.0) · 全部 4 路代理会话由独立内核守护';
  let shellReloading = false;

  function renderStage() {
    if (!stageEl) return;

    if (activeTab === 'l1l2') {
      stageEl.innerHTML = `
        <div class="daemon-grid">
          <div>
            <span class="ui-sm-upper accent-text">L1 热升级保活 / L2 断点续跑</span>
            <h3 class="heading-sm" style="margin-top:6px;">桌面壳与执行内核解耦，绝不误杀长任务</h3>
            <p class="body" style="margin-top:10px;">
              点击下方物理按键模拟桌面壳热升级（L1）或意外断电恢复（L2）：右侧正在干活的 Claude Code、Codex、Pi 与 Antigravity 代理会话全程零中断。
            </p>
            <div class="daemon-actions-row">
              <button type="button" class="button-raised" id="sim-l1-btn">模拟 L1 桌面壳热升级</button>
              <button type="button" class="button-raised" id="sim-l2-btn">模拟 L2 异常重启续跑</button>
            </div>
            <div class="shell-box${shellReloading ? ' is-reloading' : ''}" id="daemon-shell-box">
              <div class="ui-sm-upper">DESKTOP UI SHELL</div>
              <div class="mono-inline" style="margin-top:4px;">${shellMessage}</div>
            </div>
          </div>

          <div class="worker-list">
            <div class="worker-chip">
              <div class="worker-chip-top">
                <strong class="ui-sm-upper">Claude Code</strong>
                <span class="worker-state">● ALIVE · 0 DROP</span>
              </div>
              <span class="mono-inline ui-sm-muted">task: refactor-auth.ts (Step 4/6)</span>
            </div>
            <div class="worker-chip">
              <div class="worker-chip-top">
                <strong class="ui-sm-upper">Codex</strong>
                <span class="worker-state">● ALIVE · 0 DROP</span>
              </div>
              <span class="mono-inline ui-sm-muted">task: rust-kv-tests (passing)</span>
            </div>
            <div class="worker-chip">
              <div class="worker-chip-top">
                <strong class="ui-sm-upper">Pi Agent</strong>
                <span class="worker-state">● ALIVE · 0 DROP</span>
              </div>
              <span class="mono-inline ui-sm-muted">task: nightly-wiki-sync</span>
            </div>
            <div class="worker-chip">
              <div class="worker-chip-top">
                <strong class="ui-sm-upper">Antigravity</strong>
                <span class="worker-state">● ALIVE · 0 DROP</span>
              </div>
              <span class="mono-inline ui-sm-muted">task: browser-qa-suite</span>
            </div>
          </div>
        </div>
      `;

      document.getElementById('sim-l1-btn')?.addEventListener('click', () => {
        shellReloading = true;
        shellMessage = '正在热替换桌面壳二进制 (v0.13.0 -> v0.13.1)... 4 路代理套接字保持挂载';
        renderStage();
        window.setTimeout(() => {
          shellReloading = false;
          shellMessage = 'L1 热升级完成（耗时 380 ms）· 全部 4 路代理零断线、零 Token 丢失';
          renderStage();
        }, 900);
      });

      document.getElementById('sim-l2-btn')?.addEventListener('click', () => {
        shellReloading = true;
        shellMessage = '检测到主机异常重启 -> 从 ~/.lingerx/wal 恢复 L2 检查点...';
        renderStage();
        window.setTimeout(() => {
          shellReloading = false;
          shellMessage = 'L2 断点续跑就绪 · 已精准恢复 4 路任务上下文与终端缓冲';
          renderStage();
        }, 900);
      });
    } else if (activeTab === 'herdr') {
      stageEl.innerHTML = `
        <div class="herdr-split">
          <div class="code-block">
            <div class="code-block-bar">
              <span class="mono-inline">herdr-core · WebGL 分屏终端 (60fps)</span>
              <span class="ui-sm-upper accent-text">PTY MUX LIVE</span>
            </div>
            <pre class="code-pre">$ lingerx herd attach --split 2x2
[pane-1:claude] cargo test --workspace  ✓ 42 passed (1.8s)
[pane-2:codex ] vitest run airlock.spec ✓ 19 passed (0.4s)
[pane-3:wiki  ] dreaming daemon idle · 0 cloud tokens
[pane-4:shell ] git diff --stat -> 3 files changed (+64 -12)</pre>
          </div>

          <div class="code-block">
            <div class="code-block-bar">
              <span class="mono-inline">结构化代码 Diff 对话视图 · airlock/redact.ts</span>
              <span class="ui-sm-muted">INLINE REVIEW</span>
            </div>
            <pre class="code-pre">export function redactInRam(input: string, vault: VolatileMap) {
<span class="diff-del">-  fs.writeFileSync('/tmp/map.json', JSON.stringify(vault));</span>
<span class="diff-add">+  // Strictly volatile RAM only — never persist raw secrets to disk</span>
<span class="diff-add">+  return scrubTokens(input, vault, { zeroDisk: true, sseRestore: true });</span>
}</pre>
          </div>
        </div>
      `;
    } else {
      const t1 = 1.4;
      const t2 = 10.6;
      const t3 = ramCompressed ? 2.8 : 5.2;
      const t4 = ramCompressed ? 0.9 : 4.8;
      const total = (t1 + t2 + t3 + t4).toFixed(1);
      const pct = (v: number) => ((v / 24) * 100).toFixed(1);

      stageEl.innerHTML = `
        <div>
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
            <div>
              <span class="ui-sm-upper accent-text">24 GB 消费级内存守卫</span>
              <h3 class="heading-sm" style="margin-top:4px;">四级进程归因：当前占用 ${total} / 24.0 GB</h3>
            </div>
            <button type="button" class="button-raised" id="ram-decompress-btn">
              ${ramCompressed ? '恢复满载场景演示' : '一键安全减压 (释放闲置 6.3 GB)'}
            </button>
          </div>

          <div class="ram-bar-track" aria-label="24 GB 内存四级归因分布条">
            <div class="ram-seg ram-seg-t1" style="width:${pct(t1)}%"></div>
            <div class="ram-seg ram-seg-t2" style="width:${pct(t2)}%"></div>
            <div class="ram-seg ram-seg-t3" style="width:${pct(t3)}%"></div>
            <div class="ram-seg ram-seg-t4" style="width:${pct(t4)}%"></div>
          </div>

          <div class="ram-tier-grid">
            <div class="ram-tier-card">
              <div class="ui-sm-upper"><span class="ram-tier-swatch" style="background:#141414;"></span>T1 核心守护</div>
              <div class="mono-inline" style="margin-top:6px;">${t1.toFixed(1)} GB · 永不驱逐</div>
            </div>
            <div class="ram-tier-card">
              <div class="ui-sm-upper"><span class="ram-tier-swatch" style="background:#d43008;"></span>T2 PolyStrata 推理</div>
              <div class="mono-inline" style="margin-top:6px;">${t2.toFixed(1)} GB · 锁页保护</div>
            </div>
            <div class="ram-tier-card">
              <div class="ui-sm-upper"><span class="ram-tier-swatch" style="background:#666666;"></span>T3 代理沙箱</div>
              <div class="mono-inline" style="margin-top:6px;">${t3.toFixed(1)} GB · ${ramCompressed ? '已收缩闲置堆' : '活跃并发'}</div>
            </div>
            <div class="ram-tier-card">
              <div class="ui-sm-upper"><span class="ram-tier-swatch" style="background:#b8c4ce;"></span>T4 浏览器/冷缓存</div>
              <div class="mono-inline" style="margin-top:6px;">${t4.toFixed(1)} GB · ${ramCompressed ? '已安全卸载' : '可安全回收'}</div>
            </div>
          </div>
        </div>
      `;

      document.getElementById('ram-decompress-btn')?.addEventListener('click', () => {
        ramCompressed = !ramCompressed;
        renderStage();
      });
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.daemonTab as 'l1l2' | 'herdr' | 'ram' | undefined;
      if (!target) return;
      activeTab = target;
      tabBtns.forEach((b) => b.classList.toggle('editor-tab-active', b === btn));
      renderStage();
    });
  });

  renderStage();
}

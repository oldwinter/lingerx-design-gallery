import { mountCanvasLoop } from '@shared/motion';
import {
  AIRLOCK_PRESETS,
  NETWORK_AUDIT_ROWS,
  type AirlockPreset,
} from '../data/content';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function initAirlockWorkbench(): void {
  const presetContainer = document.getElementById('airlock-preset-chips');
  const airgapBtn = document.getElementById('airgap-toggle-btn');
  const airgapLabel = document.getElementById('airgap-toggle-label');
  const conduitEl = document.getElementById('airlock-conduit');
  const vaultCountEl = document.getElementById('airlock-vault-count');
  const conduitBadgeEl = document.getElementById('conduit-status-badge');
  const egressStatEl = document.getElementById('airlock-egress-stat');
  const inputEditorEl = document.getElementById('airlock-input-editor');
  const outputViewEl = document.getElementById('airlock-output-view');
  const latencyEl = document.getElementById('airlock-scan-latency');
  const rescanBtn = document.getElementById('airlock-rescan-btn');
  const takeoverBtn = document.getElementById('airlock-takeover-btn');
  const packetEl = document.getElementById('conduit-packet');
  const tabBtns = document.querySelectorAll<HTMLButtonElement>('[data-airlock-tab]');

  if (!presetContainer || !inputEditorEl || !outputViewEl) return;

  let activePreset: AirlockPreset = AIRLOCK_PRESETS[0];
  let activeTab: 'outbound' | 'restored' | 'audit' = 'outbound';
  let airgapped = false;
  let takeoverActive = false;
  let scanStep = 99;
  let scanTimer: number | null = null;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Animate packet sliding along conduit SVG wire when online
  let packetX = 180;
  const conduitTarget = conduitEl || packetEl;
  const conduitLoop = conduitTarget
    ? mountCanvasLoop(
        conduitTarget,
        ({ isStatic }) => {
          if (!packetEl) return;
          if (!isStatic && !airgapped) {
            packetX = (packetX + 2.8) % 360;
          }
          packetEl.setAttribute('cx', packetX.toFixed(1));
        },
        { shouldRun: () => !airgapped }
      )
    : null;

  function renderPresetChips() {
    if (!presetContainer) return;
    presetContainer.innerHTML = '';
    AIRLOCK_PRESETS.forEach((preset) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `button-raised${preset.id === activePreset.id ? ' is-active' : ''}`;
      btn.textContent = preset.label;
      btn.addEventListener('click', () => {
        activePreset = preset;
        runWordByWordScan();
      });
      presetContainer.appendChild(btn);
    });
  }

  function highlightRawLine(line: string): string {
    let html = escapeHtml(line);
    activePreset.replacements.forEach((rep, idx) => {
      const escapedRaw = escapeHtml(rep.raw);
      const isScanning = scanStep === idx;
      html = html.replace(
        escapedRaw,
        `<span class="secret-token-raw${isScanning ? ' is-scanning' : ''}" title="${rep.category} -> ${rep.token}">${escapedRaw}</span>`
      );
    });
    return html;
  }

  function redactLine(line: string): string {
    let html = escapeHtml(line);
    activePreset.replacements.forEach((rep, idx) => {
      const escapedRaw = escapeHtml(rep.raw);
      if (idx <= scanStep) {
        html = html.replace(
          escapedRaw,
          `<span class="secret-token-redacted" title="已于本机 RAM 替换为易失占位符">${escapeHtml(rep.token)}</span>`
        );
      } else {
        html = html.replace(
          escapedRaw,
          `<span class="secret-token-raw">${escapedRaw}</span>`
        );
      }
    });
    return html;
  }

  function highlightRestoredLine(line: string): string {
    let html = escapeHtml(line);
    activePreset.replacements.forEach((rep) => {
      const escapedRaw = escapeHtml(rep.raw);
      html = html.replace(
        escapedRaw,
        `<span class="secret-token-restored" title="由 RAM 易失映射表即时还原">${escapedRaw}</span>`
      );
    });
    return html;
  }

  function renderEditors() {
    if (!inputEditorEl || !outputViewEl) return;

    // Left Pane: Raw local prompt with 50px Svelte editor gutter
    inputEditorEl.innerHTML = activePreset.rawLines
      .map(
        (line, i) => `
          <div class="editor-line">
            <span class="editor-gutter-num">${i + 1}</span>
            <span class="editor-line-code">${highlightRawLine(line)}</span>
          </div>
        `
      )
      .join('');

    if (vaultCountEl) {
      vaultCountEl.textContent = `${activePreset.replacements.length} 组敏感词驻留 RAM · 0 B 落盘`;
    }
    if (latencyEl) {
      latencyEl.textContent = `脱敏耗时 ${activePreset.latencyMs} · 原词零出境`;
    }

    // Update conduit visual state
    conduitEl?.classList.toggle('is-airgapped', airgapped);
    if (conduitBadgeEl) {
      conduitBadgeEl.textContent = airgapped
        ? 'CIRCUIT OPEN · 四进程纯本地硬锁'
        : 'RAM 双向脱敏在线 · 原词永不离机';
    }
    if (egressStatEl) {
      egressStatEl.textContent = airgapped
        ? '0 B 出站字节 · 全本地 PolyStrata 接管'
        : '0 明文泄露 · SSE 即时还原';
    }

    // Right Pane content depends on activeTab & airgapped
    let mainHtml = '';
    if (activeTab === 'audit') {
      mainHtml = `
        <div style="overflow-x:auto; flex:1;">
          <table class="audit-table">
            <thead>
              <tr>
                <th>流量分类</th>
                <th>端点 / 进程</th>
                <th>${airgapped ? '当前流量 (AIR-GAP)' : '当前流量 (AIRLOCK)'}</th>
                <th>边界策略</th>
              </tr>
            </thead>
            <tbody>
              ${NETWORK_AUDIT_ROWS.map(
                (r) => `
                  <tr>
                    <td><strong>${r.category}</strong></td>
                    <td><code>${r.endpoint}</code></td>
                    <td class="${airgapped && r.airgapBytes.startsWith('0 B') ? 'accent-text' : ''}"><code>${airgapped ? r.airgapBytes : r.airlockBytes}</code></td>
                    <td>${r.policy}</td>
                  </tr>
                `
              ).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else if (airgapped) {
      mainHtml = `
        <div class="airgap-block-banner">
          <div class="ui-sm-upper accent-text">AIR-GAPPED 0 B HARD LOCK ENGAGED</div>
          <h4 class="heading-sm">所有出站连线已物理熔断，自动回落本机 PolyStrata 推理</h4>
          <p class="body">
            当前没有任何字节离开本机网卡。四组核心进程全部锁定于 <code>127.0.0.1</code> 回环接口：
          </p>
          <div class="airgap-proc-grid">
            <div class="airgap-proc-chip"><span>polystrata-infer</span><span class="accent-text">0 B OUT</span></div>
            <div class="airgap-proc-chip"><span>memory-wiki-idx</span><span class="accent-text">0 B OUT</span></div>
            <div class="airgap-proc-chip"><span>herdr-sandbox</span><span class="accent-text">0 B OUT</span></div>
            <div class="airgap-proc-chip"><span>lingerx-daemon</span><span class="accent-text">0 B OUT</span></div>
          </div>
        </div>
      `;
    } else if (activeTab === 'outbound') {
      mainHtml = `
        <div class="code-editor-view">
          ${activePreset.rawLines
            .map(
              (line, i) => `
                <div class="editor-line">
                  <span class="editor-gutter-num">${i + 1}</span>
                  <span class="editor-line-code">${redactLine(line)}</span>
                </div>
              `
            )
            .join('')}
        </div>
      `;
    } else {
      mainHtml = `
        <div class="code-editor-view">
          ${activePreset.cloudReplyTemplate
            .map(
              (line, i) => `
                <div class="editor-line">
                  <span class="editor-gutter-num">${i + 1}</span>
                  <span class="editor-line-code">${highlightRestoredLine(line)}</span>
                </div>
              `
            )
            .join('')}
        </div>
      `;
    }

    const takeoverHtml = takeoverActive
      ? `
        <div class="takeover-banner">
          <span><strong>Browser Open Kitchen 已切换为人工接管 (TAKE OVER)</strong>：Agent 暂停键鼠输入，待您完成确认后一键交还。</span>
          <button type="button" class="button-raised-quiet" id="takeover-resume-btn">交还 Agent</button>
        </div>
      `
      : '';

    outputViewEl.innerHTML = mainHtml + takeoverHtml;

    const resumeBtn = document.getElementById('takeover-resume-btn');
    resumeBtn?.addEventListener('click', () => {
      takeoverActive = false;
      if (takeoverBtn) takeoverBtn.textContent = '演示人工接管';
      renderEditors();
    });
  }

  function runWordByWordScan() {
    renderPresetChips();
    if (scanTimer !== null) window.clearInterval(scanTimer);

    if (reducedMotion || airgapped) {
      scanStep = activePreset.replacements.length;
      renderEditors();
      return;
    }

    scanStep = -1;
    renderEditors();
    scanTimer = window.setInterval(() => {
      scanStep += 1;
      renderEditors();
      if (scanStep >= activePreset.replacements.length) {
        if (scanTimer !== null) window.clearInterval(scanTimer);
        scanTimer = null;
      }
    }, 240);
  }

  // Bind tabs
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.airlockTab as 'outbound' | 'restored' | 'audit' | undefined;
      if (!tab) return;
      activeTab = tab;
      tabBtns.forEach((b) => b.classList.toggle('editor-tab-active', b === btn));
      renderEditors();
    });
  });

  // Bind Air-Gap mechanical switch
  airgapBtn?.addEventListener('click', () => {
    airgapped = !airgapped;
    airgapBtn.setAttribute('aria-pressed', String(airgapped));
    if (airgapLabel) {
      airgapLabel.textContent = airgapped
        ? 'AIR-GAP 0 B 纯本地硬锁：开'
        : 'AIR-GAP 0 B 纯本地硬锁：关';
    }
    conduitLoop?.sync();
    renderEditors();
  });

  rescanBtn?.addEventListener('click', () => {
    if (airgapped) {
      airgapped = false;
      airgapBtn?.setAttribute('aria-pressed', 'false');
      if (airgapLabel) airgapLabel.textContent = 'AIR-GAP 0 B 纯本地硬锁：关';
      conduitLoop?.sync();
    }
    activeTab = 'outbound';
    tabBtns.forEach((b) =>
      b.classList.toggle('editor-tab-active', b.dataset.airlockTab === 'outbound')
    );
    runWordByWordScan();
  });

  takeoverBtn?.addEventListener('click', () => {
    takeoverActive = !takeoverActive;
    takeoverBtn.textContent = takeoverActive ? '人工接管中...' : '演示人工接管';
    renderEditors();
  });

  // Initial fully redacted render (immediate readability on first load)
  scanStep = activePreset.replacements.length;
  renderPresetChips();
  renderEditors();
}

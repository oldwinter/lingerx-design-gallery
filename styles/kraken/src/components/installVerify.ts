import {
  APPROVAL_ACTIONS,
  ED25519_FINGERPRINT,
  OS_INSTALL_OPTIONS,
  type ApprovalActionItem,
  type OsInstallOption,
} from '../data/lingerxData';

export function initInstallVerify(): void {
  const root = document.getElementById('install-root');
  if (!root) return;

  let activeOs: OsInstallOption = OS_INSTALL_OPTIONS[0];
  let activeAction: ApprovalActionItem = APPROVAL_ACTIONS[0];
  let verifyTimers: number[] = [];
  let approvalState: 'pending' | 'approved' | 'tampered' = 'pending';

  root.innerHTML = `
    <div class="install-grid">
      <!-- Left: All-Platform Install & Ed25519 Fail-Closed Live Verification -->
      <div class="k-card install-card">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
          <div>
            <div class="t-small t-mono" style="color: var(--kraken-silver-blue); font-weight: 600;">
              ONE-LINE INSTALLER · ED25519 FAIL-CLOSED
            </div>
            <h3 class="t-feature" style="margin-top: 4px;">全端原生安装 &amp; 边缘公钥实时验签</h3>
          </div>
          <span class="badge-success t-mono">v0.13.0 SIGNED</span>
        </div>

        <div class="os-tabs" role="tablist" aria-label="选择操作系统">
          ${OS_INSTALL_OPTIONS.map(
            (os, idx) => `
              <button
                type="button"
                class="btn ${idx === 0 ? 'btn-primary' : 'btn-white'} btn-sm os-tab-btn"
                data-os-id="${os.id}"
                role="tab"
                aria-selected="${idx === 0 ? 'true' : 'false'}"
              >
                ${os.label}
              </button>
            `,
          ).join('')}
        </div>

        <div>
          <div class="t-small" id="os-arch-label" style="color: var(--kraken-cool-gray); margin-bottom: 8px;">
            ${activeOs.arch} · ${activeOs.notes}
          </div>
          <div class="cmd-box" id="os-cmd-box">
            <span class="cmd-prefix">$</span><span id="os-cmd-text">${activeOs.command}</span>
          </div>
        </div>

        <div class="install-actions">
          <button type="button" class="btn btn-primary btn-sm" id="btn-copy-cmd">
            复制安装命令
          </button>
          <button type="button" class="btn btn-outlined btn-sm" id="btn-run-dryrun">
            运行 LINGERX_DRY_RUN=1 验签预检
          </button>
        </div>

        <div class="artifact-chips" id="os-artifacts"></div>

        <!-- Ed25519 Live Verification Console -->
        <div class="ed25519-console">
          <div class="ed25519-header">
            <div class="ed25519-ring-wrap">
              <span class="ed25519-ring" id="ed25519-ring">✓</span>
              <span class="t-small" style="font-weight: 700; color: var(--kraken-black);">
                Cloudflare Worker Ed25519 固定公钥指纹
              </span>
            </div>
            <span class="badge-success t-mono" id="ed25519-status-badge">PINNED · READY</span>
          </div>
          <div class="fingerprint-line">${ED25519_FINGERPRINT}</div>
          <div class="verify-log" id="verify-log">
            <div class="verify-step done">
              <span>[READY] 点击上方按钮模拟 LINGERX_DRY_RUN=1 完整供应链验签链</span>
              <span class="verify-step-tag">FAIL-CLOSED</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: SHA-256 Outbound Payload Hash Lock Approval Card -->
      <div class="k-card install-card">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
          <div>
            <div class="t-small t-mono" style="color: var(--kraken-silver-blue); font-weight: 600;">
              OUTBOUND SHA-256 PAYLOAD HASH LOCK
            </div>
            <h3 class="t-feature" style="margin-top: 4px;">外发前 SHA-256 哈希锁审批卡</h3>
          </div>
          <span class="badge-purple t-mono" id="approval-status-badge">等待人工批准</span>
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
          ${APPROVAL_ACTIONS.map(
            (act, idx) => `
              <button
                type="button"
                class="btn ${idx === 0 ? 'btn-subtle' : 'btn-secondary'} btn-sm approval-action-btn"
                data-action-id="${act.id}"
              >
                ${act.label}
              </button>
            `,
          ).join('')}
        </div>

        <div class="t-small" style="color: var(--kraken-cool-gray);">
          发起方：<strong id="approval-agent" style="color: var(--kraken-black);">${activeAction.agent}</strong><br />
          目标接口：<code class="t-mono" id="approval-endpoint">${activeAction.endpoint}</code>
        </div>

        <div>
          <div class="t-small t-mono" style="color: var(--kraken-silver-blue); margin-bottom: 6px;">
            LOCKED OUTBOUND PAYLOAD
          </div>
          <div class="approval-payload" id="approval-payload-text">${activeAction.payload}</div>
        </div>

        <div class="hash-lock-box" id="hash-lock-box">
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
            <span class="t-small t-mono" style="font-weight: 700; color: var(--kraken-purple-dark);" id="hash-lock-title">
              SHA-256 PAYLOAD FINGERPRINT (LOCKED)
            </span>
            <span class="t-small t-mono" id="hash-match-indicator" style="color: var(--kraken-cool-gray);">
              待校验放行
            </span>
          </div>
          <div class="hash-code" id="approval-sha256">${activeAction.sha256}</div>
          <div class="t-small" id="approval-explain" style="color: var(--kraken-cool-gray);">
            审批弹窗展示的载荷与内核最终放行载荷强绑定 SHA-256；若期间被篡改哪怕 1 字节，内核立即 Fail-Closed 熔断拒绝发送。
          </div>
        </div>

        <div class="install-actions" style="margin-top: auto;">
          <button type="button" class="btn btn-primary btn-sm" id="btn-approve-payload">
            批准并验签放行
          </button>
          <button type="button" class="btn btn-subtle btn-sm" id="btn-tamper-payload">
            模拟 1 字节篡改
          </button>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-reset-approval">
            重置
          </button>
        </div>
      </div>
    </div>
  `;

  const renderOs = () => {
    const archEl = document.getElementById('os-arch-label');
    const cmdEl = document.getElementById('os-cmd-text');
    const artEl = document.getElementById('os-artifacts');
    if (archEl) archEl.textContent = `${activeOs.arch} · ${activeOs.notes}`;
    if (cmdEl) cmdEl.textContent = activeOs.command;
    if (artEl) {
      artEl.innerHTML = activeOs.artifacts
        .map((a) => `<span class="badge-neutral t-mono">${a}</span>`)
        .join('');
    }
  };

  const clearVerifyTimers = () => {
    verifyTimers.forEach((t) => window.clearTimeout(t));
    verifyTimers = [];
  };

  const runDryRunVerification = () => {
    clearVerifyTimers();
    const logEl = document.getElementById('verify-log');
    const ringEl = document.getElementById('ed25519-ring');
    const statusBadge = document.getElementById('ed25519-status-badge');
    if (!logEl) return;

    const steps = [
      {
        msg: `[1/4] $ ${activeOs.dryRunCommand}`,
        tag: 'FETCH',
      },
      {
        msg: `[2/4] Cloudflare Worker Ed25519 签名头校验 · 指纹 a567f3d3...fb151f2c`,
        tag: 'ED25519 MATCH',
      },
      {
        msg: `[3/4] 强制 SHA-256 制品摘要核验 · 免 sudo / 免 UAC 用户路径检查`,
        tag: 'SHA-256 OK',
      },
      {
        msg: `[4/4] 检测到 ~/.lingerx 配置目录保留策略 · 零破坏升级就绪`,
        tag: 'FAIL-CLOSED PASS',
      },
    ];

    logEl.innerHTML = '';
    ringEl?.classList.add('pulsing');
    if (statusBadge) statusBadge.textContent = 'VERIFYING...';

    steps.forEach((st, index) => {
      const id = window.setTimeout(() => {
        const row = document.createElement('div');
        row.className = 'verify-step done';
        row.innerHTML = `<span>${st.msg}</span><span class="verify-step-tag">${st.tag}</span>`;
        logEl.appendChild(row);

        if (index === steps.length - 1) {
          if (statusBadge) statusBadge.textContent = 'VERIFIED · 100% PASS';
          window.setTimeout(() => ringEl?.classList.remove('pulsing'), 700);
        }
      }, index * 360);
      verifyTimers.push(id);
    });
  };

  const renderApproval = () => {
    const agentEl = document.getElementById('approval-agent');
    const endpointEl = document.getElementById('approval-endpoint');
    const payloadEl = document.getElementById('approval-payload-text');
    const shaEl = document.getElementById('approval-sha256');
    const statusBadge = document.getElementById('approval-status-badge');
    const lockBox = document.getElementById('hash-lock-box');
    const lockTitle = document.getElementById('hash-lock-title');
    const matchInd = document.getElementById('hash-match-indicator');
    const explainEl = document.getElementById('approval-explain');
    const approveBtn = document.getElementById('btn-approve-payload') as HTMLButtonElement | null;

    if (agentEl) agentEl.textContent = activeAction.agent;
    if (endpointEl) endpointEl.textContent = activeAction.endpoint;
    if (approveBtn) approveBtn.disabled = approvalState === 'tampered';

    lockBox?.classList.remove('verified', 'tampered');

    if (approvalState === 'pending') {
      if (payloadEl) payloadEl.textContent = activeAction.payload;
      if (shaEl) shaEl.textContent = activeAction.sha256;
      if (statusBadge) {
        statusBadge.className = 'badge-purple t-mono';
        statusBadge.textContent = '等待人工批准';
      }
      if (lockTitle) lockTitle.textContent = 'SHA-256 PAYLOAD FINGERPRINT (LOCKED)';
      if (matchInd) {
        matchInd.style.color = 'var(--kraken-cool-gray)';
        matchInd.textContent = '待校验放行';
      }
      if (explainEl) {
        explainEl.textContent =
          '审批弹窗展示的载荷与内核最终放行载荷强绑定 SHA-256；若期间被篡改哪怕 1 字节，内核立即 Fail-Closed 熔断拒绝发送。';
      }
    } else if (approvalState === 'approved') {
      lockBox?.classList.add('verified');
      if (payloadEl) payloadEl.textContent = activeAction.payload;
      if (shaEl) shaEl.textContent = activeAction.sha256;
      if (statusBadge) {
        statusBadge.className = 'badge-success t-mono';
        statusBadge.textContent = 'HASH MATCHED · 已放行';
      }
      if (lockTitle) lockTitle.textContent = 'SHA-256 VERIFIED · ZERO TAMPER';
      if (matchInd) {
        matchInd.style.color = 'var(--kraken-green-dark)';
        matchInd.textContent = '✓ 哈希一致 · 已安全外发';
      }
      if (explainEl) {
        explainEl.textContent =
          '内核已完成外发前最终 SHA-256 复核，载荷与人工批准快照逐字节一致，已签名放行并记入 Network Activity 审计日志。';
      }
    } else {
      lockBox?.classList.add('tampered');
      if (payloadEl) payloadEl.textContent = activeAction.tamperedPayload;
      if (shaEl) shaEl.textContent = `EXPECTED: ${activeAction.sha256.slice(0, 28)}... | ACTUAL: ${activeAction.tamperedSha256.slice(0, 28)}...`;
      if (statusBadge) {
        statusBadge.className = 'badge-danger t-mono';
        statusBadge.textContent = 'FAIL-CLOSED · 已熔断';
      }
      if (lockTitle) lockTitle.textContent = 'SHA-256 MISMATCH DETECTED';
      if (matchInd) {
        matchInd.style.color = 'var(--kraken-danger)';
        matchInd.textContent = '✕ 检测到 1 字节篡改 · 阻断';
      }
      if (explainEl) {
        explainEl.textContent =
          '检测到外发载荷与已批准哈希不匹配！LingerX 内核已触发 Fail-Closed 阻断，0 字节数据离开本机。';
      }
    }
  };

  // Bind OS Tabs
  root.querySelectorAll<HTMLButtonElement>('.os-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.osId;
      const found = OS_INSTALL_OPTIONS.find((o) => o.id === id);
      if (!found) return;
      activeOs = found;
      root.querySelectorAll<HTMLButtonElement>('.os-tab-btn').forEach((b) => {
        b.classList.toggle('btn-primary', b === btn);
        b.classList.toggle('btn-white', b !== btn);
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      renderOs();
    });
  });

  // Copy button
  const copyBtn = document.getElementById('btn-copy-cmd') as HTMLButtonElement | null;
  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(activeOs.command);
    } catch {
      // Fallback for non-HTTPS local preview
      const ta = document.createElement('textarea');
      ta.value = activeOs.command;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    const prev = copyBtn.textContent;
    copyBtn.textContent = '✓ 已复制到剪贴板';
    copyBtn.style.backgroundColor = 'var(--kraken-green)';
    window.setTimeout(() => {
      copyBtn.textContent = prev ?? '复制安装命令';
      copyBtn.style.backgroundColor = '';
    }, 1800);
  });

  document.getElementById('btn-run-dryrun')?.addEventListener('click', runDryRunVerification);

  // Approval card bindings
  root.querySelectorAll<HTMLButtonElement>('.approval-action-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.actionId;
      const found = APPROVAL_ACTIONS.find((a) => a.id === id);
      if (!found) return;
      activeAction = found;
      approvalState = 'pending';
      root.querySelectorAll<HTMLButtonElement>('.approval-action-btn').forEach((b) => {
        b.classList.toggle('btn-subtle', b === btn);
        b.classList.toggle('btn-secondary', b !== btn);
      });
      renderApproval();
    });
  });

  document.getElementById('btn-approve-payload')?.addEventListener('click', () => {
    if (approvalState === 'tampered') return;
    approvalState = 'approved';
    renderApproval();
  });

  document.getElementById('btn-tamper-payload')?.addEventListener('click', () => {
    approvalState = 'tampered';
    renderApproval();
  });

  document.getElementById('btn-reset-approval')?.addEventListener('click', () => {
    approvalState = 'pending';
    renderApproval();
  });

  renderOs();
  renderApproval();
}

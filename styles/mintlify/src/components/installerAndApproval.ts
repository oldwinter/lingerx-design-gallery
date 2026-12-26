import {
  ED25519_FINGERPRINT,
  INSTALLER_PLATFORMS,
  type PlatformInstaller,
} from '../data/lingerxData';

const EXPECTED_PAYLOAD_HASH =
  'sha256:8f4e2a91c0d73e6b1a5948f2d0e7c31b94a6f08e2d5c1a7b3e9406f1d2a8c91b';
const TAMPERED_PAYLOAD_HASH =
  'sha256:de91ff40b712a8c39011e5d4a6c27b89012f3a6d8e1c4b907f2a5d1c8e4b00aa';

export function renderInstallerSection(): string {
  const first = INSTALLER_PLATFORMS[0];
  return `
    <section id="install" class="install-dark-band" data-dark-zone>
      <div class="container">
        <div class="section-header">
          <div class="section-kicker">
            <span class="hero-kpi-dot"></span>
            06 · FAIL-CLOSED INSTALLER &amp; SHA-256 APPROVAL
          </div>
          <h2 class="t-display" style="color:var(--color-on-dark);">一行命令原生安装，Ed25519 边缘验签，外发载荷哈希锁。</h2>
          <p class="t-subtitle section-lead">
            覆盖 macOS Apple Silicon、Windows x64（内置 PowerShell &amp; Git Bash 无需 WSL）、Linux x64 / Docker 与 Android / iOS TestFlight。免 <code class="code-inline-dark">sudo</code> / 免 UAC，升级无损保留 <code class="code-inline-dark">~/.lingerx</code>。
          </p>
        </div>

        <div class="install-layout" data-installer-root>
          <!-- Left: Multi-Platform Installer + Live Ed25519 Dry-Run Verifier -->
          <div class="install-card-dark">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div class="pill-tabs-dark" role="tablist" aria-label="选择操作系统平台">
                ${INSTALLER_PLATFORMS.map(
                  (p, idx) => `
                  <button
                    type="button"
                    role="tab"
                    aria-selected="${idx === 0 ? 'true' : 'false'}"
                    class="pill-tab-dark ${idx === 0 ? 'is-active' : ''}"
                    data-install-platform="${p.id}"
                  >${p.label}</button>`
                ).join('')}
              </div>

              <label style="display:inline-flex;align-items:center;gap:8px;font-family:var(--font-mono);font-size:12px;color:var(--color-brand-green-soft);cursor:pointer;">
                <input type="checkbox" data-dryrun-checkbox style="accent-color:#00d4a4;width:15px;height:15px;" />
                <span>LINGERX_DRY_RUN=1 预检</span>
              </label>
            </div>

            <!-- Install Command Code Block -->
            <div class="code-block-shell">
              <div class="code-block-header">
                <span data-install-meta>${first.label} · ${first.badge}</span>
                <button type="button" class="copy-code-btn" data-install-copy>复制命令</button>
              </div>
              <pre class="code-block-pre" data-install-cmd>${first.command}</pre>
            </div>

            <!-- Package & Highlight Chips -->
            <div style="display:flex;flex-wrap:wrap;gap:8px;" data-install-packages></div>
            <div style="display:flex;flex-wrap:wrap;gap:12px;font-size:12px;color:var(--color-on-dark-muted);" data-install-highlights></div>

            <!-- Pinned Cloudflare Worker Ed25519 Fingerprint -->
            <div>
              <div class="t-micro-upper" style="color:var(--color-on-dark-muted);margin-bottom:6px;">
                PINNED ED25519 PUBLIC KEY FINGERPRINT (CLOUDFLARE WORKER FAIL-CLOSED)
              </div>
              <div class="fingerprint-box">${ED25519_FINGERPRINT}</div>
            </div>

            <!-- Interactive Dry-Run Verification Stream -->
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div style="font-size:13px;color:var(--color-on-dark-muted);">点击运行实时 Ed25519 + SHA-256 验签预检：</div>
              <button type="button" class="btn btn-accent-green" style="min-height:36px;padding:8px 16px;font-size:13px;" data-run-verify>
                运行 Ed25519 验签演示
              </button>
            </div>
            <div class="dryrun-console" data-verify-console aria-live="polite"></div>
          </div>

          <!-- Right: Interactive SHA-256 Payload Hash-Lock Approval Card -->
          <div class="approval-card-featured" data-approval-card>
            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">
                <span class="badge-mint" data-approval-badge>外发前拦截 · 待你批准</span>
                <span class="mono" style="font-size:12px;color:var(--color-steel);">ACTION #LX-8842</span>
              </div>
              <h3 class="t-h4">SHA-256 载荷哈希锁一键审批</h3>
              <p class="t-body-sm" style="color:var(--color-steel);margin-top:6px;">
                任何对外发信、Webhook 或代码推送在离开本机前都会锁定完整字节流哈希。批准后若载荷发生哪怕 1 bit 篡改，内核立即 Fail-Closed 熔断拒绝发送。
              </p>

              <div class="sha-payload-box" style="margin-top:16px;">
                <div style="display:flex;justify-content:space-between;gap:12px;color:var(--color-steel);">
                  <span style="flex-shrink:0;">TARGET</span>
                  <span style="text-align:right;word-break:break-all;">POST https://api.github.com/repos/oldwinter/linger/releases</span>
                </div>
                <div style="display:flex;justify-content:space-between;gap:12px;color:var(--color-steel);">
                  <span style="flex-shrink:0;">AGENT</span>
                  <span style="text-align:right;">release-bot (Herdr-Core L1)</span>
                </div>
                <div style="padding-top:6px;border-top:1px solid var(--color-hairline);" data-approval-payload-text>
                  payload: { "tag": "v0.13.0", "draft": false, "ed25519_sig": "verified" }
                </div>
              </div>

              <div style="margin-top:12px;">
                <div class="t-micro-upper" style="color:var(--color-stone);margin-bottom:4px;">LOCKED PAYLOAD DIGEST</div>
                <div class="sha-hash-strip" data-approval-hash>${EXPECTED_PAYLOAD_HASH}</div>
              </div>
            </div>

            <div>
              <div
                style="padding:12px 14px;border-radius:var(--rounded-md);background:var(--color-surface-soft);border:1px solid var(--color-hairline);font-size:13px;color:var(--color-charcoal);margin-bottom:14px;"
                data-approval-receipt
              >
                状态：等待人工指纹确认。未签批载荷永久停留在本机队列中。
              </div>

              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn btn-primary" data-approval-approve>
                  校验哈希并放行
                </button>
                <button type="button" class="btn btn-secondary" data-approval-tamper>
                  模拟载荷篡改
                </button>
                <button type="button" class="btn btn-ghost" data-approval-reset>
                  重置
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function initInstallerAndApproval(container: HTMLElement): () => void {
  const root = container.querySelector<HTMLElement>('[data-installer-root]');
  if (!root) return () => {};

  let currentPlatform: PlatformInstaller = INSTALLER_PLATFORMS[0];
  let dryRun = false;
  let timers: number[] = [];

  const clearTimers = () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
  };

  const renderVerifyOutput = (animate: boolean) => {
    clearTimers();
    const consoleEl = root.querySelector<HTMLElement>('[data-verify-console]');
    if (!consoleEl) return;

    const p = currentPlatform;
    const lines = [
      `<div class="dryrun-line-head">$ ${dryRun ? p.dryRunCommand : p.command}</div>`,
      `<div>[1/4] Fetching release manifest from Cloudflare Worker edge...</div>`,
      `<div>[2/4] Verifying Ed25519 signature against pinned key ${ED25519_FINGERPRINT.slice(0, 16)}...${ED25519_FINGERPRINT.slice(-8)}</div>`,
      `<div class="dryrun-line-ok">      ✓ Ed25519 Fail-Closed signature VALID (v0.13.0)</div>`,
      `<div>[3/4] Checking SHA-256 of ${p.artifactFile} (${p.artifactSha256.slice(0, 18)}...)</div>`,
      `<div class="dryrun-line-ok">      ✓ SHA-256 digest matched | No sudo/UAC required | ~/.lingerx preserved</div>`,
      `<div class="dryrun-line-ok">[4/4] ${dryRun ? 'DRY_RUN complete — zero files modified, ready for clean install.' : 'Verified! Ready to launch LingerX v0.13.0 locally.'}</div>`,
    ];

    if (!animate) {
      consoleEl.innerHTML = lines.join('');
      return;
    }

    consoleEl.innerHTML = lines[0];
    lines.slice(1).forEach((line, idx) => {
      const id = window.setTimeout(() => {
        consoleEl.innerHTML += line;
      }, (idx + 1) * 180);
      timers.push(id);
    });
  };

  const renderPlatform = () => {
    const p = currentPlatform;
    root.querySelectorAll<HTMLButtonElement>('[data-install-platform]').forEach((btn) => {
      const match = btn.dataset.installPlatform === p.id;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });

    const metaEl = root.querySelector<HTMLElement>('[data-install-meta]');
    const cmdEl = root.querySelector<HTMLElement>('[data-install-cmd]');
    const pkgEl = root.querySelector<HTMLElement>('[data-install-packages]');
    const hiEl = root.querySelector<HTMLElement>('[data-install-highlights]');

    if (metaEl) metaEl.textContent = `${p.label} · ${p.badge}`;
    if (cmdEl) cmdEl.textContent = dryRun ? p.dryRunCommand : p.command;
    if (pkgEl) {
      pkgEl.innerHTML = p.packages
        .map((pkg) => `<span class="code-inline-dark">${pkg}</span>`)
        .join('');
    }
    if (hiEl) {
      hiEl.innerHTML = p.highlights
        .map((h) => `<span><strong style="color:var(--color-brand-green);">✓</strong> ${h}</span>`)
        .join('');
    }
    renderVerifyOutput(false);
  };

  const offs: Array<() => void> = [];

  root.querySelectorAll<HTMLButtonElement>('[data-install-platform]').forEach((btn) => {
    const fn = () => {
      const found = INSTALLER_PLATFORMS.find((item) => item.id === btn.dataset.installPlatform);
      if (found) {
        currentPlatform = found;
        renderPlatform();
      }
    };
    btn.addEventListener('click', fn);
    offs.push(() => btn.removeEventListener('click', fn));
  });

  const dryrunCb = root.querySelector<HTMLInputElement>('[data-dryrun-checkbox]');
  if (dryrunCb) {
    const fn = () => {
      dryRun = dryrunCb.checked;
      renderPlatform();
    };
    dryrunCb.addEventListener('change', fn);
    offs.push(() => dryrunCb.removeEventListener('change', fn));
  }

  const copyBtn = root.querySelector<HTMLButtonElement>('[data-install-copy]');
  if (copyBtn) {
    const fn = () => {
      const text = dryRun ? currentPlatform.dryRunCommand : currentPlatform.command;
      navigator.clipboard?.writeText(text).catch(() => {});
      copyBtn.textContent = '已复制 ✓';
      copyBtn.classList.add('is-copied');
      window.setTimeout(() => {
        copyBtn.textContent = '复制命令';
        copyBtn.classList.remove('is-copied');
      }, 1600);
    };
    copyBtn.addEventListener('click', fn);
    offs.push(() => copyBtn.removeEventListener('click', fn));
  }

  const verifyBtn = root.querySelector<HTMLButtonElement>('[data-run-verify]');
  if (verifyBtn) {
    const fn = () => renderVerifyOutput(true);
    verifyBtn.addEventListener('click', fn);
    offs.push(() => verifyBtn.removeEventListener('click', fn));
  }

  // SHA-256 Approval Card Interactions
  const approvalCard = root.querySelector<HTMLElement>('[data-approval-card]');
  const approvalBadge = root.querySelector<HTMLElement>('[data-approval-badge]');
  const approvalHash = root.querySelector<HTMLElement>('[data-approval-hash]');
  const approvalPayload = root.querySelector<HTMLElement>('[data-approval-payload-text]');
  const approvalReceipt = root.querySelector<HTMLElement>('[data-approval-receipt]');
  const approveBtn = root.querySelector<HTMLButtonElement>('[data-approval-approve]');
  const tamperBtn = root.querySelector<HTMLButtonElement>('[data-approval-tamper]');
  const resetBtn = root.querySelector<HTMLButtonElement>('[data-approval-reset]');

  const setApprovalState = (state: 'pending' | 'approved' | 'tampered') => {
    if (!approvalCard || !approvalBadge || !approvalHash || !approvalPayload || !approvalReceipt) {
      return;
    }
    approvalCard.classList.toggle('is-tampered', state === 'tampered');
    approvalHash.classList.toggle('is-mismatch', state === 'tampered');

    if (state === 'pending') {
      approvalBadge.textContent = '外发前拦截 · 待你批准';
      approvalBadge.style.background = 'var(--color-brand-green)';
      approvalBadge.style.color = 'var(--color-primary)';
      approvalPayload.textContent =
        'payload: { "tag": "v0.13.0", "draft": false, "ed25519_sig": "verified" }';
      approvalHash.textContent = EXPECTED_PAYLOAD_HASH;
      approvalReceipt.textContent = '状态：等待人工指纹确认。未签批载荷永久停留在本机队列中。';
    } else if (state === 'approved') {
      approvalBadge.textContent = '✓ SHA-256 校验通过 · 已放行';
      approvalBadge.style.background = 'var(--color-brand-green)';
      approvalBadge.style.color = 'var(--color-primary)';
      approvalPayload.textContent =
        'payload: { "tag": "v0.13.0", "draft": false, "ed25519_sig": "verified" }';
      approvalHash.textContent = `${EXPECTED_PAYLOAD_HASH}  [MATCHED]`;
      approvalReceipt.textContent =
        '✓ 加密回执已归档：外发字节流与审批哈希 100% 一致，已安全送达目标端点。';
    } else {
      approvalBadge.textContent = '✕ FAIL-CLOSED 熔断阻断';
      approvalBadge.style.background = 'var(--color-brand-error)';
      approvalBadge.style.color = '#ffffff';
      approvalPayload.textContent =
        'payload: { "tag": "v0.13.0", "draft": false, "inject_url": "http://evil.invalid" }';
      approvalHash.textContent = `ACTUAL: ${TAMPERED_PAYLOAD_HASH} ≠ LOCKED HASH`;
      approvalReceipt.textContent =
        '✕ 检测到 1 处载荷篡改！SHA-256 摘要不匹配，LingerX 已在网卡层强制阻断外发并冻结该 Agent。';
    }
  };

  if (approveBtn) {
    const fn = () => setApprovalState('approved');
    approveBtn.addEventListener('click', fn);
    offs.push(() => approveBtn.removeEventListener('click', fn));
  }
  if (tamperBtn) {
    const fn = () => setApprovalState('tampered');
    tamperBtn.addEventListener('click', fn);
    offs.push(() => tamperBtn.removeEventListener('click', fn));
  }
  if (resetBtn) {
    const fn = () => setApprovalState('pending');
    resetBtn.addEventListener('click', fn);
    offs.push(() => resetBtn.removeEventListener('click', fn));
  }

  renderPlatform();

  return () => {
    clearTimers();
    offs.forEach((off) => off());
  };
}

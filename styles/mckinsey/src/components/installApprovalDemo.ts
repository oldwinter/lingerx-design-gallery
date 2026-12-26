import { ED25519_FINGERPRINT, INSTALL_PLATFORMS, type InstallPlatform } from '../data/content';

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    return true;
  } catch {
    return false;
  }
}

export function initInstallAndApprovalDemo(): void {
  const tabsEl = document.getElementById('installPlatformTabs');
  const shellLabelEl = document.getElementById('installShellLabel');
  const cmdTextEl = document.getElementById('installCmdText');
  const copyBtn = document.getElementById('copyInstallBtn');
  const dryRunBtn = document.getElementById('runDryRunBtn');
  const dryRunOutput = document.getElementById('dryRunOutput');
  const packagesEl = document.getElementById('installPackagePills');
  const notesEl = document.getElementById('installPlatformNotes');
  const keyTextEl = document.getElementById('ed25519KeyText');
  const copyKeyBtn = document.getElementById('copyKeyBtn');

  const approvalCard = document.getElementById('approvalCard');
  const approvalStatusBar = document.getElementById('approvalStatusBar');
  const approvalPayloadBox = document.getElementById('approvalPayloadBox');
  const approvalHashText = document.getElementById('approvalHashText');
  const approveBtn = document.getElementById('approveHashBtn');
  const tamperBtn = document.getElementById('tamperHashBtn');
  const resetBtn = document.getElementById('resetHashBtn');

  if (!tabsEl || !cmdTextEl || !dryRunOutput) return;

  let activePlatform: InstallPlatform = INSTALL_PLATFORMS[0];
  let dryRunTimers: number[] = [];

  if (keyTextEl) keyTextEl.textContent = ED25519_FINGERPRINT;

  tabsEl.innerHTML = INSTALL_PLATFORMS.map(
    (p, idx) => `
      <button
        type="button"
        class="platform-tab ${idx === 0 ? 'is-active' : ''}"
        role="tab"
        aria-selected="${idx === 0 ? 'true' : 'false'}"
        data-platform-id="${p.id}"
      >
        ${p.label}
      </button>
    `,
  ).join('');

  const clearDryRunTimers = () => {
    dryRunTimers.forEach((id) => window.clearTimeout(id));
    dryRunTimers = [];
  };

  const renderPlatform = (platform: InstallPlatform) => {
    clearDryRunTimers();
    activePlatform = platform;

    if (shellLabelEl) shellLabelEl.textContent = platform.shellLabel;
    cmdTextEl.textContent = platform.command;
    if (notesEl) notesEl.textContent = platform.notes;
    if (packagesEl) {
      packagesEl.innerHTML = platform.packages
        .map((pkg) => `<span class="package-pill">${pkg}</span>`)
        .join('');
    }
    if (copyBtn) copyBtn.textContent = '复制安装命令';

    dryRunOutput.innerHTML =
      '<div style="color:var(--color-accent-pale-blue)"># 点击上方「运行 LINGERX_DRY_RUN=1 模拟预检」查看 Ed25519 边缘验签与 SHA-256 校验流程</div>';

    tabsEl.querySelectorAll<HTMLButtonElement>('.platform-tab').forEach((btn) => {
      const isAct = btn.dataset.platformId === platform.id;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
  };

  const runDryRunSimulation = () => {
    clearDryRunTimers();
    dryRunOutput.innerHTML = '';

    activePlatform.dryRunLines.forEach((line, idx) => {
      const timer = window.setTimeout(() => {
        const div = document.createElement('div');
        div.textContent = line;
        if (line.includes('PASS') || line.includes('MATCH') || line.includes('VERIFIED') || line.includes('succeeded')) {
          div.className = 'dryrun-line-ok';
        }
        dryRunOutput.appendChild(div);
      }, idx * 140);
      dryRunTimers.push(timer);
    });
  };

  tabsEl.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.platform-tab');
    if (!btn) return;
    const found = INSTALL_PLATFORMS.find((p) => p.id === btn.dataset.platformId);
    if (found) renderPlatform(found);
  });

  copyBtn?.addEventListener('click', async () => {
    const ok = await copyText(activePlatform.command);
    copyBtn.textContent = ok ? '已复制到剪贴板 ✓' : '命令已选中';
    window.setTimeout(() => {
      copyBtn.textContent = '复制安装命令';
    }, 2000);
  });

  copyKeyBtn?.addEventListener('click', async () => {
    const ok = await copyText(ED25519_FINGERPRINT);
    copyKeyBtn.textContent = ok ? '已复制指纹 ✓' : '已选中';
    window.setTimeout(() => {
      copyKeyBtn.textContent = '复制公钥指纹';
    }, 2000);
  });

  dryRunBtn?.addEventListener('click', runDryRunSimulation);

  // SHA-256 Outbound Hash-Lock Approval Card Logic
  const ORIGINAL_HASH = '9f4e2a18c7d3b60e551a89c4d2e7b10f63c8a912e4b7d019c5f28e64a8c1f02b';
  const TAMPERED_HASH = '3b91d40f7a82e110c44b71a9e602c88d1054f3c29a1b6e44028d1f73c90e44a1';

  const setApprovalState = (state: 'pending' | 'approved' | 'tampered') => {
    if (!approvalCard || !approvalStatusBar || !approvalPayloadBox || !approvalHashText) return;

    approvalCard.classList.remove('is-approved', 'is-tampered');

    if (state === 'pending') {
      approvalStatusBar.innerHTML = '<span>PENDING OWNER APPROVAL</span><span>WAIT · 0 B SENT</span>';
      approvalPayloadBox.innerHTML = `
        <div><strong>ACTION:</strong> POST /mail/dispatch (Outbound)</div>
        <div><strong>TO:</strong> board-advisors@partner-firm.org</div>
        <div><strong>BODY:</strong> Q4 本地算力降本复盘摘要（0 条密钥 / 已过气闸审计）</div>
      `;
      approvalHashText.textContent = ORIGINAL_HASH;
      if (approveBtn) approveBtn.textContent = '核验 SHA-256 哈希并一键批准放行';
    } else if (state === 'approved') {
      approvalCard.classList.add('is-approved');
      approvalStatusBar.innerHTML = '<span>APPROVED · SHA-256 MATCHED</span><span>DISPATCHED ✓</span>';
      approvalPayloadBox.innerHTML = `
        <div><strong>ACTION:</strong> POST /mail/dispatch (Verified &amp; Signed)</div>
        <div><strong>TO:</strong> board-advisors@partner-firm.org</div>
        <div><strong>AUDIT:</strong> 载荷哈希完全一致，已按主人批准内容精确外发。</div>
      `;
      approvalHashText.textContent = `${ORIGINAL_HASH}  [VERIFIED == LOCK]`;
      if (approveBtn) approveBtn.textContent = '已核验放行 · 点击再次核验';
    } else {
      approvalCard.classList.add('is-tampered');
      approvalStatusBar.innerHTML = '<span>HASH MISMATCH · BLOCKED BY AIRLOCK</span><span>0 B SENT</span>';
      approvalPayloadBox.innerHTML = `
        <div><strong>ACTION:</strong> POST /mail/dispatch (<span style="color:#d51f31">MUTATED +1 BIT</span>)</div>
        <div><strong>TO:</strong> board-advisors@partner-firm.org, <span style="color:#d51f31">leak@evil.test</span></div>
        <div><strong>RESULT:</strong> 载荷摘要与锁定时不符，气闸已硬熔断拒绝发送。</div>
      `;
      approvalHashText.innerHTML = `EXPECTED: ${ORIGINAL_HASH.slice(0, 32)}...<br/><span style="color:#ffb8bf">COMPUTED: ${TAMPERED_HASH.slice(0, 32)}... [MISMATCH]</span>`;
      if (approveBtn) approveBtn.textContent = '拒绝放行（请先重置载荷）';
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (approvalCard?.classList.contains('is-tampered')) {
      return;
    }
    setApprovalState('approved');
  });

  tamperBtn?.addEventListener('click', () => setApprovalState('tampered'));
  resetBtn?.addEventListener('click', () => setApprovalState('pending'));

  renderPlatform(INSTALL_PLATFORMS[0]);
  setApprovalState('pending');
}

import { prefersReducedMotion } from '@shared/motion';
import { INSTALL_PLATFORMS, type InstallPlatform } from '../data/content';

/**
 * Compute real SHA-256 hex digest using Web Crypto SubtleCrypto,
 * with a deterministic pure-JS fallback if SubtleCrypto is unavailable on insecure origins.
 */
async function computeSha256Hex(message: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Pure-JS SHA-256 fallback (standard FIPS 180-4)
  return sha256Fallback(message);
}

function sha256Fallback(ascii: string): string {
  const rightRotate = (value: number, amount: number) =>
    (value >>> amount) | (value << (32 - amount));
  const maxWord = Math.pow(2, 32);
  let result = '';
  const words: number[] = [];
  const bytes = new TextEncoder().encode(ascii);
  const bitLength = bytes.length * 8;

  const hash: number[] = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];
  const k: number[] = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];

  for (let i = 0; i < bytes.length; i++) {
    words[i >> 2] |= bytes[i] << ((3 - (i % 4)) * 8);
  }
  words[bytes.length >> 2] |= 0x80 << ((3 - (bytes.length % 4)) * 8);
  const totalWords = (((bytes.length + 8) >> 6) + 1) * 16;
  while (words.length < totalWords - 1) words.push(0);
  words[totalWords - 2] = Math.floor(bitLength / maxWord);
  words[totalWords - 1] = bitLength >>> 0;

  for (let j = 0; j < words.length; j += 16) {
    const w = words.slice(j, j + 16);
    for (let i = 16; i < 64; i++) {
      const s0 = rightRotate(w[i - 15], 7) ^ rightRotate(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rightRotate(w[i - 2], 17) ^ rightRotate(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, h] = hash;
    for (let i = 0; i < 64; i++) {
      const S1 = rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + k[i] + w[i]) | 0;
      const S0 = rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + temp1) | 0;
      d = c; c = b; b = a; a = (temp1 + temp2) | 0;
    }
    hash[0] = (hash[0] + a) | 0; hash[1] = (hash[1] + b) | 0;
    hash[2] = (hash[2] + c) | 0; hash[3] = (hash[3] + d) | 0;
    hash[4] = (hash[4] + e) | 0; hash[5] = (hash[5] + f) | 0;
    hash[6] = (hash[6] + g) | 0; hash[7] = (hash[7] + h) | 0;
  }
  for (let i = 0; i < hash.length; i++) {
    result += (hash[i] >>> 0).toString(16).padStart(8, '0');
  }
  return result;
}

export function initInstallAndApproval(): void {
  initInstallWorkbench();
  initApprovalCard();
}

function initInstallWorkbench(): void {
  const osChipsEl = document.getElementById('install-os-chips');
  const pkgHintEl = document.getElementById('install-pkg-hint');
  const filenameEl = document.getElementById('install-filename');
  const cmdTextEl = document.getElementById('install-cmd-text');
  const metaNotesEl = document.getElementById('install-meta-notes');
  const copyBtn = document.getElementById('install-copy-btn');
  const copyToast = document.getElementById('install-copy-toast');
  const runDryrunBtn = document.getElementById('run-dryrun-btn');
  const dryrunBadge = document.getElementById('dryrun-state-badge');
  const dryrunOutput = document.getElementById('dryrun-output');

  if (!osChipsEl || !cmdTextEl || !dryrunOutput) return;

  let activePlatform: InstallPlatform = INSTALL_PLATFORMS[0];
  let dryRunTimer: number | null = null;

  function renderPlatform() {
    if (!osChipsEl || !cmdTextEl || !metaNotesEl || !dryrunOutput) return;
    osChipsEl.innerHTML = '';
    INSTALL_PLATFORMS.forEach((plat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `button-raised${plat.id === activePlatform.id ? ' is-active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(plat.id === activePlatform.id));
      btn.textContent = plat.label;
      btn.addEventListener('click', () => {
        activePlatform = plat;
        renderPlatform();
      });
      osChipsEl.appendChild(btn);
    });

    if (pkgHintEl) pkgHintEl.textContent = activePlatform.pkgHint;
    if (filenameEl) filenameEl.textContent = activePlatform.filename;
    cmdTextEl.textContent = activePlatform.command;
    metaNotesEl.innerHTML = activePlatform.notes.map((n) => `<div>• ${n}</div>`).join('');

    if (dryRunTimer !== null) {
      window.clearInterval(dryRunTimer);
      dryRunTimer = null;
    }
    if (dryrunBadge) {
      dryrunBadge.textContent = 'READY';
      dryrunBadge.classList.remove('accent-text');
    }
    dryrunOutput.textContent = `# 点击上方按钮模拟 ${activePlatform.label} 的 LINGERX_DRY_RUN=1 实时验签输出\n$ ${activePlatform.dryRunLines[0].replace(/^(\$ |PS> )/, '')}`;
  }

  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(activePlatform.command);
    } catch {
      // Clipboard fallback for non-HTTPS local preview
      const ta = document.createElement('textarea');
      ta.value = activePlatform.command;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    if (copyToast) {
      copyToast.textContent = '已复制命令';
      window.setTimeout(() => {
        if (copyToast) copyToast.textContent = '';
      }, 1800);
    }
  });

  runDryrunBtn?.addEventListener('click', () => {
    if (!dryrunOutput) return;
    if (dryRunTimer !== null) window.clearInterval(dryRunTimer);
    const lines = activePlatform.dryRunLines;
    let idx = 0;
    dryrunOutput.textContent = '';
    if (dryrunBadge) {
      dryrunBadge.textContent = 'VERIFYING...';
      dryrunBadge.classList.add('accent-text');
    }

    if (prefersReducedMotion()) {
      dryrunOutput.textContent = lines.join('\n');
      dryrunOutput.scrollTop = dryrunOutput.scrollHeight;
      if (dryrunBadge) dryrunBadge.textContent = 'ED25519 PASS';
      return;
    }

    dryRunTimer = window.setInterval(() => {
      if (idx >= lines.length) {
        if (dryRunTimer !== null) window.clearInterval(dryRunTimer);
        dryRunTimer = null;
        if (dryrunBadge) dryrunBadge.textContent = 'ED25519 PASS';
        return;
      }
      dryrunOutput.textContent += (idx === 0 ? '' : '\n') + lines[idx];
      dryrunOutput.scrollTop = dryrunOutput.scrollHeight;
      idx += 1;
    }, 155);
  });

  renderPlatform();
}

function initApprovalCard(): void {
  const inputEl = document.getElementById('approval-payload-input') as HTMLTextAreaElement | null;
  const hashValEl = document.getElementById('approval-hash-value');
  const matchEl = document.getElementById('hash-match-indicator');
  const statusPill = document.getElementById('approval-status-pill');
  const approveBtn = document.getElementById('approval-approve-btn');
  const tamperBtn = document.getElementById('approval-tamper-btn');
  const rejectBtn = document.getElementById('approval-reject-btn');
  const auditLog = document.getElementById('approval-audit-log');

  if (!inputEl || !hashValEl || !statusPill || !auditLog) return;

  let currentHash = '';
  let approvedHash: string | null = null;

  async function refreshHash() {
    if (!inputEl || !hashValEl || !matchEl || !statusPill || !auditLog) return;
    currentHash = await computeSha256Hex(inputEl.value);
    hashValEl.textContent = currentHash;

    if (approvedHash && approvedHash !== currentHash) {
      statusPill.textContent = '哈希已失效 · 需重审';
      statusPill.className = 'approval-status-pill is-invalidated';
      matchEl.textContent = '载荷已被修改 · 旧锁作废';
      auditLog.textContent = `拦截提示：原批准哈希 ${approvedHash.slice(0, 16)}... 与当前载荷不匹配，外发通道已自动熔断，需重新批准。`;
    } else if (approvedHash && approvedHash === currentHash) {
      statusPill.textContent = '已锁死放行';
      statusPill.className = 'approval-status-pill is-approved';
      matchEl.textContent = 'SHA-256 完全匹配';
    } else {
      statusPill.textContent = '待确认';
      statusPill.className = 'approval-status-pill';
      matchEl.textContent = '等待人工确认锁定';
    }
  }

  inputEl.addEventListener('input', () => {
    void refreshHash();
  });

  approveBtn?.addEventListener('click', async () => {
    await refreshHash();
    approvedHash = currentHash;
    statusPill.textContent = '已锁死放行';
    statusPill.className = 'approval-status-pill is-approved';
    if (matchEl) matchEl.textContent = 'SHA-256 已签发执行令牌';
    auditLog.textContent = `已批准执行：令牌绑定摘要 ${currentHash.slice(0, 24)}...，执行器仅允许发送字节级完全一致的载荷。`;
  });

  tamperBtn?.addEventListener('click', async () => {
    if (!approvedHash) {
      await refreshHash();
      approvedHash = currentHash;
    }
    inputEl.value = inputEl.value.includes('"draft":false')
      ? inputEl.value.replace('"draft":false', '"draft":false,"exfil":"unauthorized-webhook"')
      : `${inputEl.value}\n// tampered-byte`;
    await refreshHash();
  });

  rejectBtn?.addEventListener('click', () => {
    approvedHash = null;
    statusPill.textContent = '已拦截退回';
    statusPill.className = 'approval-status-pill is-rejected';
    if (matchEl) matchEl.textContent = '0 B 外发 · 已记入审计';
    auditLog.textContent = '操作已拦截：外发请求已丢弃，Agent 收到本地拒绝回执。';
  });

  void refreshHash();
}

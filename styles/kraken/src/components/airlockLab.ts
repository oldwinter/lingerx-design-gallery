import { AIRLOCK_SCENARIOS, type AirlockScenario } from '../data/lingerxData';

function escapeHtml(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function highlightEntities(text: string, tokens: { value: string; cls: string }[]): string {
  // Single-pass longest-first matching prevents nested substring corruption (e.g. IP inside DB URI)
  const sorted = [...tokens].sort((a, b) => b.value.length - a.value.length);
  const pattern = sorted
    .map((t) => t.value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|');
  if (!pattern) return escapeHtml(text);

  const clsByVal = new Map(sorted.map((t) => [t.value, t.cls]));
  const regex = new RegExp(pattern, 'g');
  let out = '';
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      out += escapeHtml(text.slice(lastIdx, match.index));
    }
    const matched = match[0];
    const cls = clsByVal.get(matched) ?? 'hl-secret';
    out += `<span class="${cls}">${escapeHtml(matched)}</span>`;
    lastIdx = match.index + matched.length;
  }

  if (lastIdx < text.length) {
    out += escapeHtml(text.slice(lastIdx));
  }
  return out;
}

export function initAirlockLab(): void {
  const root = document.getElementById('airlock-root');
  if (!root) return;

  let activeScenario: AirlockScenario = AIRLOCK_SCENARIOS[0];
  let airGapEnabled = false;
  let runningTimer: number | null = null;

  root.innerHTML = `
    <div class="airlock-toolbar">
      <div class="airlock-scenarios" role="tablist" aria-label="脱敏演练场景">
        ${AIRLOCK_SCENARIOS.map(
          (s, idx) => `
            <button
              type="button"
              class="btn ${idx === 0 ? 'btn-primary' : 'btn-white'} btn-sm airlock-scenario-btn"
              data-scenario-id="${s.id}"
            >
              ${s.title}
            </button>
          `,
        ).join('')}
      </div>

      <button type="button" class="airgap-switch" id="airgap-toggle-btn" aria-pressed="false">
        <span class="airgap-indicator" aria-hidden="true"></span>
        <span id="airgap-toggle-label">Air-Gap 0 B 纯本地硬锁：关闭</span>
      </button>
    </div>

    <div class="k-card airlock-action-bar">
      <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
        <span class="badge-success" id="airlock-mode-badge">
          <span class="live-dot"></span>
          易失 RAM 双向脱敏就绪 · 0 B 落盘
        </span>
        <span class="t-small t-mono" id="airlock-egress-stat" style="color: var(--kraken-cool-gray);">
          出站密文敏感原词：0 字节 · 云端仅见占位符
        </span>
      </div>
      <button type="button" class="btn btn-primary btn-sm" id="airlock-run-btn">
        运行实时脱敏与 SSE 还原演练
      </button>
    </div>

    <div class="airlock-stage">
      <!-- Stage 1 -->
      <div class="k-card airlock-col" id="airlock-col-1">
        <div class="airlock-col-head">
          <span class="airlock-step-num">STEP 01 · LOCAL RAM</span>
          <span class="badge-neutral">本机明文输入</span>
        </div>
        <div class="t-small" style="color: var(--kraken-cool-gray);">
          自动识别密钥、内网 IP 与项目代号（紫底标出）
        </div>
        <div class="airlock-text-box" id="airlock-raw-box"></div>
        <div class="ram-map-list" id="airlock-ram-map"></div>
      </div>

      <!-- Stage 2 -->
      <div class="k-card airlock-col" id="airlock-col-2">
        <div class="airlock-col-head">
          <span class="airlock-step-num" id="airlock-step2-num">STEP 02 · EGRESS GATE</span>
          <span class="badge-purple" id="airlock-step2-badge">易失 RAM 脱敏出站</span>
        </div>
        <div class="t-small" id="airlock-step2-desc" style="color: var(--kraken-cool-gray);">
          原词永久锁定本机易失内存，仅匿名占位符离开本机
        </div>
        <div class="airlock-text-box" id="airlock-sanitized-box"></div>
        <div class="badge-success t-mono" id="airlock-audit-pill" style="justify-content: space-between; width: 100%;">
          <span>DISK WRITE: 0 B</span>
          <span id="airlock-outbound-bytes">RAW LEAK: 0 B</span>
        </div>
      </div>

      <!-- Stage 3 -->
      <div class="k-card airlock-col" id="airlock-col-3">
        <div class="airlock-col-head">
          <span class="airlock-step-num">STEP 03 · SSE RESTORE</span>
          <span class="badge-success" id="airlock-step3-badge">本机实时流式还原</span>
        </div>
        <div class="t-small" id="airlock-step3-desc" style="color: var(--kraken-cool-gray);">
          SSE 流式返回瞬间在 RAM 原位替换回真实参数
        </div>
        <div class="airlock-text-box" id="airlock-restored-box"></div>
        <div class="t-small t-mono" style="color: var(--kraken-green-dark); font-weight: 600;" id="airlock-step3-foot">
          ✓ 还原仅发生在用户本机屏幕，映射表随会话销毁
        </div>
      </div>
    </div>
  `;

  const renderState = (stepHighlight: 0 | 1 | 2 | 3 = 0) => {
    const rawBox = document.getElementById('airlock-raw-box');
    const ramMap = document.getElementById('airlock-ram-map');
    const sanBox = document.getElementById('airlock-sanitized-box');
    const resBox = document.getElementById('airlock-restored-box');
    const col1 = document.getElementById('airlock-col-1');
    const col2 = document.getElementById('airlock-col-2');
    const col3 = document.getElementById('airlock-col-3');

    const modeBadge = document.getElementById('airlock-mode-badge');
    const egressStat = document.getElementById('airlock-egress-stat');
    const step2Badge = document.getElementById('airlock-step2-badge');
    const step2Desc = document.getElementById('airlock-step2-desc');
    const outboundBytes = document.getElementById('airlock-outbound-bytes');
    const step3Badge = document.getElementById('airlock-step3-badge');
    const step3Desc = document.getElementById('airlock-step3-desc');
    const step3Foot = document.getElementById('airlock-step3-foot');
    const toggleBtn = document.getElementById('airgap-toggle-btn');
    const toggleLabel = document.getElementById('airgap-toggle-label');

    [col1, col2, col3].forEach((c) => {
      c?.classList.remove('is-active', 'is-airgap');
    });

    if (stepHighlight === 1) col1?.classList.add(airGapEnabled ? 'is-airgap' : 'is-active');
    if (stepHighlight === 2) col2?.classList.add(airGapEnabled ? 'is-airgap' : 'is-active');
    if (stepHighlight === 3) col3?.classList.add(airGapEnabled ? 'is-airgap' : 'is-active');

    if (rawBox) {
      rawBox.innerHTML = highlightEntities(
        activeScenario.rawPrompt,
        activeScenario.tokens.map((t) => ({ value: t.original, cls: 'hl-secret' })),
      );
    }

    if (ramMap) {
      ramMap.innerHTML = activeScenario.tokens
        .map(
          (t) => `
            <div class="ram-map-row">
              <span class="ram-map-orig" title="${escapeHtml(t.original)}">${escapeHtml(t.original)}</span>
              <span style="color: var(--kraken-silver-blue);">⇄</span>
              <span class="ram-map-placeholder">${escapeHtml(t.placeholder)}</span>
            </div>
          `,
        )
        .join('');
    }

    if (toggleBtn && toggleLabel) {
      toggleBtn.classList.toggle('enabled', airGapEnabled);
      toggleBtn.setAttribute('aria-pressed', String(airGapEnabled));
      toggleLabel.textContent = airGapEnabled
        ? 'Air-Gap 0 B 纯本地硬锁：已开启'
        : 'Air-Gap 0 B 纯本地硬锁：关闭';
    }

    if (airGapEnabled) {
      if (modeBadge) {
        modeBadge.innerHTML = '<span class="live-dot"></span> Air-Gap 0 B 四进程硬锁已激活 · 零外网连接';
      }
      if (egressStat) {
        egressStat.textContent = '外网出站总计：0 B · 已直连本机 PolyStrata 引擎';
      }
      if (step2Badge) {
        step2Badge.className = 'badge-success';
        step2Badge.textContent = '0 B 外网物理阻断';
      }
      if (step2Desc) {
        step2Desc.textContent = '所有外部云端 API 路由已硬锁熔断，请求直接进入本机四进程离线环路';
      }
      if (sanBox) {
        sanBox.innerHTML = `
          <div class="t-mono" style="color: var(--kraken-green-dark); font-weight: 600; margin-bottom: 8px;">
            [AIR-GAP KERNEL LOCK · 4-PROCESS ISOLATION]
          </div>
          <div style="color: var(--kraken-cool-gray); font-size: 13px;">
            • 云端出站 Socket：<strong>BLOCKED (0 B)</strong><br/>
            • 本地推理路由：<strong>127.0.0.1 PolyStrata MoE</strong><br/>
            • 敏感实体处理：<strong>免脱敏直通本机易失内存</strong>
          </div>
        `;
      }
      if (outboundBytes) outboundBytes.textContent = 'OUTBOUND: 0 B';
      if (step3Badge) step3Badge.textContent = '本机模型离线闭环输出';
      if (step3Desc) step3Desc.textContent = '全程零外网流量，本地旗舰模型直接给出可执行排障方案';
      if (resBox) {
        resBox.innerHTML = highlightEntities(
          activeScenario.airgapLocalResponse,
          activeScenario.tokens.map((t) => ({ value: t.original, cls: 'hl-restored' })),
        );
      }
      if (step3Foot) {
        step3Foot.textContent = '✓ Air-Gap 0 B 审计通过 · 四进程隔离边界零越界';
      }
    } else {
      if (modeBadge) {
        modeBadge.innerHTML = '<span class="live-dot"></span> 易失 RAM 双向脱敏就绪 · 0 B 落盘';
      }
      if (egressStat) {
        egressStat.textContent = '出站密文敏感原词：0 字节 · 云端仅见匿名占位符';
      }
      if (step2Badge) {
        step2Badge.className = 'badge-purple';
        step2Badge.textContent = '易失 RAM 脱敏出站';
      }
      if (step2Desc) {
        step2Desc.textContent = '原词永久锁定本机易失内存，仅匿名占位符发往云端 API';
      }
      if (sanBox) {
        sanBox.innerHTML = highlightEntities(
          activeScenario.sanitizedPrompt,
          activeScenario.tokens.map((t) => ({ value: t.placeholder, cls: 'hl-token' })),
        );
      }
      if (outboundBytes) outboundBytes.textContent = 'RAW LEAK: 0 B';
      if (step3Badge) step3Badge.textContent = '本机 SSE 流式原位还原';
      if (step3Desc) step3Desc.textContent = '云端返回占位符流，抵达本机 RAM 后毫秒级无缝还原真实明文';
      if (resBox) {
        resBox.innerHTML = highlightEntities(
          activeScenario.localRestoredResponse,
          activeScenario.tokens.map((t) => ({ value: t.original, cls: 'hl-restored' })),
        );
      }
      if (step3Foot) {
        step3Foot.textContent = '✓ 还原仅发生在用户本机内存，会话结束即刻清零';
      }
    }
  };

  const runLiveDemo = () => {
    if (runningTimer !== null) {
      window.clearTimeout(runningTimer);
      runningTimer = null;
    }

    const resBox = document.getElementById('airlock-restored-box');
    renderState(1);

    runningTimer = window.setTimeout(() => {
      renderState(2);
      if (resBox) {
        resBox.innerHTML = `<span class="t-mono" style="color: var(--kraken-purple);">${
          airGapEnabled
            ? '正在本地 PolyStrata 四进程环路推理 (0 B 出站)...'
            : '正在接收云端 SSE 脱敏流并在易失 RAM 实时还原...'
        }</span>`;
      }
      runningTimer = window.setTimeout(() => {
        renderState(3);
      }, 680);
    }, 620);
  };

  root.querySelectorAll<HTMLButtonElement>('.airlock-scenario-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.scenarioId;
      const found = AIRLOCK_SCENARIOS.find((s) => s.id === id);
      if (!found) return;
      activeScenario = found;
      root.querySelectorAll<HTMLButtonElement>('.airlock-scenario-btn').forEach((b) => {
        b.classList.toggle('btn-primary', b === btn);
        b.classList.toggle('btn-white', b !== btn);
      });
      runLiveDemo();
    });
  });

  document.getElementById('airgap-toggle-btn')?.addEventListener('click', () => {
    airGapEnabled = !airGapEnabled;
    renderState(2);
  });

  document.getElementById('airlock-run-btn')?.addEventListener('click', () => {
    runLiveDemo();
  });

  renderState(0);
}

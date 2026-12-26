import { AIRLOCK_SCENARIOS, type AirlockScenario } from '../data/lingerxData';

export function renderPrivacyAirlockSection(): string {
  return `
    <section id="airlock" class="band-dark-atmosphere" data-dark-zone>
      <div class="container">
        <div class="section-header">
          <div class="section-kicker">
            <span class="hero-kpi-dot"></span>
            02 · PRIVACY AIRLOCK &amp; ZERO-TRUST BOUNDARY
          </div>
          <h2 class="t-display" style="color:var(--color-on-dark);">原词永不离机，云端只见密文，一键硬锁 0 B 出站。</h2>
          <p class="t-subtitle section-lead">
            需要调用云端模型时，<code class="code-inline-dark">Privacy Airlock</code> 在纯易失 RAM 中完成毫秒级双向脱敏，SSE 返回即时还原、永不落盘；开启 <code class="code-inline-dark">Air-Gap 0 B</code> 硬锁后，四进程纯本地闭环运行。
          </p>
        </div>

        <div data-airlock-root>
          <div class="airlock-toolbar">
            <div class="pill-tabs-dark" role="tablist" aria-label="敏感提示词示例">
              ${AIRLOCK_SCENARIOS.map(
                (sc, idx) => `
                <button
                  type="button"
                  role="tab"
                  aria-selected="${idx === 0 ? 'true' : 'false'}"
                  class="pill-tab-dark ${idx === 0 ? 'is-active' : ''}"
                  data-airlock-scenario="${sc.id}"
                >${sc.label} · ${sc.tag}</button>`
              ).join('')}
            </div>

            <button type="button" class="airgap-switch-btn" data-airgap-toggle aria-pressed="false">
              <span class="switch-track"><span class="switch-thumb"></span></span>
              <span data-airgap-label>Air-Gap 0 B 纯本地硬锁：关闭</span>
            </button>
          </div>

          <!-- 3-Stage Interactive Pipeline -->
          <div class="airlock-pipeline">
            <!-- Stage 1: Local Raw Input -->
            <div class="airlock-panel">
              <div class="airlock-panel-head">
                <span class="t-micro-upper" style="color:var(--color-on-dark-muted);">STAGE 01 · 本机原始上下文</span>
                <span class="badge-required">含敏感实体</span>
              </div>
              <div class="airlock-text-box" data-airlock-raw></div>
              <div style="font-size:12px;color:var(--color-on-dark-muted);">
                自动识别 API 密钥、内网 IP/端口与内部项目代号，拦截先于任何网络栈调用。
              </div>
            </div>

            <!-- Stage 2: Volatile RAM Airlock Core -->
            <div class="airlock-core-chamber" data-airlock-chamber>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <span class="t-micro-upper" style="color:var(--color-brand-green-soft);">VOLATILE RAM AIRLOCK</span>
                <span class="mono" style="font-size:11px;color:var(--color-brand-green);" data-airlock-mode-pill>RAM REDACT</span>
              </div>
              <div class="ram-map-list" data-airlock-ram-map></div>
              <div style="font-family:var(--font-mono);font-size:11px;color:var(--color-on-dark-muted);display:flex;justify-content:space-between;">
                <span>Disk Write: 0 B</span>
                <span style="color:var(--color-brand-green-soft);" data-airlock-ram-status>会话结束自动擦除</span>
              </div>
            </div>

            <!-- Stage 3: Sanitized Outbound + SSE Restored View -->
            <div class="airlock-panel" data-airlock-output-panel>
              <div class="airlock-panel-head">
                <span class="t-micro-upper" style="color:var(--color-on-dark-muted);" data-airlock-out-title>STAGE 03 · 脱敏载荷与 SSE 还原</span>
                <span class="badge-mint" data-airlock-out-badge>脱敏出站 + 本机还原</span>
              </div>
              <div>
                <div style="font-size:11px;font-family:var(--font-mono);color:var(--color-on-dark-muted);margin-bottom:6px;" data-airlock-wire-label>
                  OUTBOUND WIRE PAYLOAD（云端实际可见）
                </div>
                <div class="airlock-text-box" data-airlock-wire></div>
              </div>
              <div>
                <div style="font-size:11px;font-family:var(--font-mono);color:var(--color-brand-green-soft);margin-bottom:6px;">
                  LOCAL SSE RESTORED（你本机看到的实时回复）
                </div>
                <div class="airlock-text-box" style="border-color:rgba(0,212,164,0.34);" data-airlock-restored></div>
              </div>
            </div>
          </div>

          <!-- Bottom Telemetry: 5-Category Network Audit + Open Kitchen & Vault -->
          <div class="airlock-bottom-grid">
            <div class="airlock-panel" data-airlock-audit-panel>
              <div class="airlock-panel-head">
                <div>
                  <div class="t-h5" style="color:var(--color-on-dark);font-size:16px;">Network Activity 五类实时边界流量审计</div>
                  <div style="font-size:13px;color:var(--color-on-dark-muted);">每一字节出站均可追踪归因；Air-Gap 开启后四进程（Inference / Wiki / Broker / UI）全链路锁死为 0 B。</div>
                </div>
                <span class="mono" style="font-size:13px;font-weight:600;color:var(--color-brand-green);" data-audit-total>Total: 2.1 KB</span>
              </div>
              <div class="network-audit-grid" data-network-audit-grid></div>
            </div>

            <div class="airlock-panel">
              <div class="airlock-panel-head">
                <div class="t-h5" style="color:var(--color-on-dark);font-size:16px;">Fill-Not-Reveal 金库 &amp; Browser Open Kitchen</div>
                <span class="badge-mint-soft" style="color:var(--color-brand-green-soft);background:rgba(0,212,164,0.14);">可控透明</span>
              </div>
              <p style="font-size:13px;color:var(--color-on-dark-muted);line-height:1.55;">
                Agent 填表永不读取明文密码（Fill-Not-Reveal）；浏览器自动化全程透明旁观，任何关键节点可一键人工接管。
              </p>
              <div class="open-kitchen-bar">
                <div>
                  <div class="mono" style="font-size:12px;color:var(--color-on-dark);" data-kitchen-status>Open Kitchen: Agent 正在操作发布表单 (密码已隔离)</div>
                  <div style="font-size:11px;color:var(--color-on-dark-muted);" data-kitchen-sub>实时视图同步中 · 按下接管立即冻结 Agent 键鼠控制</div>
                </div>
                <button type="button" class="btn btn-on-dark" style="padding:7px 14px;min-height:34px;font-size:12px;" data-takeover-btn>
                  一键 Take Over
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function initPrivacyAirlock(container: HTMLElement): () => void {
  const root = container.querySelector<HTMLElement>('[data-airlock-root]');
  if (!root) return () => {};

  let currentScenario: AirlockScenario = AIRLOCK_SCENARIOS[0];
  let airGapLocked = false;
  let takenOver = false;

  const auditCategories = [
    { name: 'Model API', normal: '1.4 KB' },
    { name: 'Browser', normal: '0.5 KB' },
    { name: 'MCP Tools', normal: '0.2 KB' },
    { name: 'Update Check', normal: '0 B' },
    { name: 'Telemetry', normal: '0 B' },
  ];

  const renderState = () => {
    const sc = currentScenario;

    root.querySelectorAll<HTMLButtonElement>('[data-airlock-scenario]').forEach((btn) => {
      const match = btn.dataset.airlockScenario === sc.id;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });

    const rawEl = root.querySelector<HTMLElement>('[data-airlock-raw]');
    if (rawEl) {
      rawEl.innerHTML = sc.promptSegments
        .map((seg) =>
          seg.secretIndex !== undefined
            ? `<span class="secret-chip">${seg.text}</span>`
            : seg.text
        )
        .join('');
    }

    const ramMapEl = root.querySelector<HTMLElement>('[data-airlock-ram-map]');
    if (ramMapEl) {
      ramMapEl.innerHTML = sc.replacements
        .map(
          (r) => `
          <div class="ram-map-row">
            <span class="from">${r.kind}: ${r.original}</span>
            <span class="to">→ ${airGapLocked ? 'LOCAL_ONLY_SEALED' : r.token}</span>
          </div>`
        )
        .join('');
    }

    const wireEl = root.querySelector<HTMLElement>('[data-airlock-wire]');
    const restoredEl = root.querySelector<HTMLElement>('[data-airlock-restored]');
    const outBadge = root.querySelector<HTMLElement>('[data-airlock-out-badge]');
    const modePill = root.querySelector<HTMLElement>('[data-airlock-mode-pill]');
    const wireLabel = root.querySelector<HTMLElement>('[data-airlock-wire-label]');
    const outputPanel = root.querySelector<HTMLElement>('[data-airlock-output-panel]');
    const auditPanel = root.querySelector<HTMLElement>('[data-airlock-audit-panel]');

    if (airGapLocked) {
      if (modePill) modePill.textContent = 'AIR-GAP 0 B LOCK';
      if (outBadge) outBadge.textContent = '0 B 出站 · 纯本地闭环';
      if (wireLabel) wireLabel.textContent = 'OUTBOUND NETWORK BOUNDARY（四进程硬锁已切断）';
      if (wireEl) {
        wireEl.innerHTML = `<span class="redacted-chip">OUTBOUND BLOCKED · 0 B</span> 所有请求强制路由至本机 PolyStrata / Inkling 引擎，网卡外发流量为 0 字节。`;
      }
      if (restoredEl) {
        restoredEl.innerHTML = sc.cloudRawResponse
          .map((seg) =>
            seg.secretIndex !== undefined
              ? `<span class="restored-chip">${sc.replacements[seg.secretIndex].original}</span>`
              : seg.text
          )
          .join('');
      }
    } else {
      if (modePill) modePill.textContent = 'RAM REDACT';
      if (outBadge) outBadge.textContent = '脱敏出站 + 本机还原';
      if (wireLabel) wireLabel.textContent = 'OUTBOUND WIRE PAYLOAD（云端实际可见）';
      if (wireEl) {
        wireEl.innerHTML = sc.promptSegments
          .map((seg) =>
            seg.secretIndex !== undefined
              ? `<span class="redacted-chip">${sc.replacements[seg.secretIndex].token}</span>`
              : seg.text
          )
          .join('');
      }
      if (restoredEl) {
        restoredEl.innerHTML = sc.cloudRawResponse
          .map((seg) =>
            seg.secretIndex !== undefined
              ? `<span class="restored-chip">${sc.replacements[seg.secretIndex].original}</span>`
              : seg.text
          )
          .join('');
      }
    }

    outputPanel?.classList.toggle('is-airgap-active', airGapLocked);
    auditPanel?.classList.toggle('is-airgap-active', airGapLocked);

    const toggleBtn = root.querySelector<HTMLButtonElement>('[data-airgap-toggle]');
    const toggleLabel = root.querySelector<HTMLElement>('[data-airgap-label]');
    if (toggleBtn) {
      toggleBtn.classList.toggle('is-locked', airGapLocked);
      toggleBtn.setAttribute('aria-pressed', airGapLocked ? 'true' : 'false');
    }
    if (toggleLabel) {
      toggleLabel.textContent = airGapLocked
        ? 'Air-Gap 0 B 纯本地硬锁：已开启'
        : 'Air-Gap 0 B 纯本地硬锁：关闭';
    }

    const auditTotal = root.querySelector<HTMLElement>('[data-audit-total]');
    if (auditTotal) {
      auditTotal.textContent = airGapLocked ? 'Total: 0 B (4 Processes Locked)' : 'Total: 2.1 KB (Redacted)';
    }

    const auditGrid = root.querySelector<HTMLElement>('[data-network-audit-grid]');
    if (auditGrid) {
      auditGrid.innerHTML = auditCategories
        .map((c) => {
          const val = airGapLocked ? '0 B' : c.normal;
          const isZero = val === '0 B';
          return `
            <div class="net-cat-tile">
              <div class="net-cat-name">${c.name}</div>
              <div class="net-cat-bytes ${isZero ? 'is-zero' : ''}">${val}</div>
            </div>`;
        })
        .join('');
    }
  };

  const offs: Array<() => void> = [];

  root.querySelectorAll<HTMLButtonElement>('[data-airlock-scenario]').forEach((btn) => {
    const fn = () => {
      const found = AIRLOCK_SCENARIOS.find((s) => s.id === btn.dataset.airlockScenario);
      if (found) {
        currentScenario = found;
        renderState();
      }
    };
    btn.addEventListener('click', fn);
    offs.push(() => btn.removeEventListener('click', fn));
  });

  const airgapBtn = root.querySelector<HTMLButtonElement>('[data-airgap-toggle]');
  if (airgapBtn) {
    const fn = () => {
      airGapLocked = !airGapLocked;
      renderState();
    };
    airgapBtn.addEventListener('click', fn);
    offs.push(() => airgapBtn.removeEventListener('click', fn));
  }

  const takeoverBtn = root.querySelector<HTMLButtonElement>('[data-takeover-btn]');
  const kitchenStatus = root.querySelector<HTMLElement>('[data-kitchen-status]');
  const kitchenSub = root.querySelector<HTMLElement>('[data-kitchen-sub]');
  if (takeoverBtn) {
    const fn = () => {
      takenOver = !takenOver;
      if (takenOver) {
        takeoverBtn.textContent = '交还 Agent 继续';
        takeoverBtn.classList.remove('btn-on-dark');
        takeoverBtn.classList.add('btn-accent-green');
        if (kitchenStatus) kitchenStatus.textContent = 'Human Take Over 已激活 · Agent 输入已冻结';
        if (kitchenSub) kitchenSub.textContent = '当前由你直接控制浏览器会话，完成后一键恢复自动执行';
      } else {
        takeoverBtn.textContent = '一键 Take Over';
        takeoverBtn.classList.remove('btn-accent-green');
        takeoverBtn.classList.add('btn-on-dark');
        if (kitchenStatus) kitchenStatus.textContent = 'Open Kitchen: Agent 正在操作发布表单 (密码已隔离)';
        if (kitchenSub) kitchenSub.textContent = '实时视图同步中 · 按下接管立即冻结 Agent 键鼠控制';
      }
    };
    takeoverBtn.addEventListener('click', fn);
    offs.push(() => takeoverBtn.removeEventListener('click', fn));
  }

  renderState();

  return () => {
    offs.forEach((off) => off());
  };
}

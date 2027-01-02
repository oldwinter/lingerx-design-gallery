import { manageInfiniteTween, type ManagedTweenHandle } from '@shared/motion';
import gsap from 'gsap';
import { AIRLOCK_PRESETS, type AirlockPreset } from '../data/content';

export function initAirlockDemo(): void {
  const presetsEl = document.getElementById('airlockPresets');
  const rawBox = document.getElementById('airlockRawBox');
  const cloudBox = document.getElementById('airlockCloudBox');
  const restoredBox = document.getElementById('airlockRestoredBox');
  const conduitSvg = document.getElementById('airlockConduitSvg');
  const airgapBtn = document.getElementById('airgapLockBtn');
  const airgapLabel = document.getElementById('airgapLockLabel');
  const replayBtn = document.getElementById('airlockReplayBtn');
  const statusPill = document.getElementById('airlockStatusPill');
  const netAuditList = document.getElementById('netAuditList');
  const takeoverBtn = document.getElementById('takeoverToggleBtn');
  const takeoverDesc = document.getElementById('takeoverDesc');

  if (
    !presetsEl ||
    !rawBox ||
    !cloudBox ||
    !restoredBox ||
    !conduitSvg ||
    !airgapBtn ||
    !airgapLabel ||
    !statusPill ||
    !netAuditList
  ) {
    return;
  }

  let activePreset: AirlockPreset = AIRLOCK_PRESETS[0];
  let airGapLocked = false;
  let takeoverActive = false;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let conduitTweens: ManagedTweenHandle[] = [];

  const clearConduitTweens = () => {
    for (const handle of conduitTweens) {
      handle.destroy();
    }
    conduitTweens = [];
  };

  presetsEl.innerHTML = AIRLOCK_PRESETS.map(
    (p, idx) => `
      <button
        type="button"
        class="airlock-preset-btn ${idx === 0 ? 'is-active' : ''}"
        role="tab"
        aria-selected="${idx === 0 ? 'true' : 'false'}"
        data-preset-id="${p.id}"
      >
        ${p.label}
      </button>
    `,
  ).join('');

  const renderConduitSvg = () => {
    clearConduitTweens();
    if (airGapLocked) {
      conduitSvg.innerHTML = `
        <rect x="8" y="16" width="84" height="122" fill="#08263b" stroke="#00a9f4" stroke-width="1.5" />
        <text x="50" y="38" text-anchor="middle" fill="#aae6f0" font-size="9" font-family="JetBrains Mono, monospace">LOCAL 4 PROCS</text>
        <text x="50" y="58" text-anchor="middle" fill="#ffffff" font-size="9" font-family="JetBrains Mono, monospace">Kernel</text>
        <text x="50" y="76" text-anchor="middle" fill="#ffffff" font-size="9" font-family="JetBrains Mono, monospace">PolyStrata</text>
        <text x="50" y="94" text-anchor="middle" fill="#ffffff" font-size="9" font-family="JetBrains Mono, monospace">Memory Wiki</text>
        <text x="50" y="112" text-anchor="middle" fill="#ffffff" font-size="9" font-family="JetBrains Mono, monospace">Live UI</text>

        <line x1="94" y1="54" x2="210" y2="54" stroke="#d51f31" stroke-width="2" stroke-dasharray="5 4" />
        <line x1="94" y1="100" x2="210" y2="100" stroke="#d51f31" stroke-width="2" stroke-dasharray="5 4" />
        <rect x="138" y="30" width="28" height="94" fill="#d51f31" />
        <text x="152" y="74" text-anchor="middle" fill="#ffffff" font-size="9" font-weight="700" font-family="JetBrains Mono, monospace">0 B</text>
        <text x="152" y="90" text-anchor="middle" fill="#ffffff" font-size="8" font-family="JetBrains Mono, monospace">CUT</text>

        <rect x="218" y="24" width="94" height="106" fill="rgba(213,31,49,0.12)" stroke="#d51f31" stroke-width="1.5" />
        <text x="265" y="66" text-anchor="middle" fill="#ffb8bf" font-size="10" font-weight="700" font-family="JetBrains Mono, monospace">PUBLIC CLOUD</text>
        <text x="265" y="86" text-anchor="middle" fill="#ffffff" font-size="10" font-family="JetBrains Mono, monospace">BLOCKED · 0 B</text>
        <text x="265" y="106" text-anchor="middle" fill="#ffb8bf" font-size="9" font-family="JetBrains Mono, monospace">NO EGRESS</text>
      `;
    } else {
      conduitSvg.innerHTML = `
        <rect x="8" y="24" width="84" height="106" fill="#08263b" stroke="#2251ff" stroke-width="1.5" />
        <text x="50" y="54" text-anchor="middle" fill="#aae6f0" font-size="9" font-weight="700" font-family="JetBrains Mono, monospace">VOLATILE RAM</text>
        <text x="50" y="76" text-anchor="middle" fill="#ffffff" font-size="10" font-family="JetBrains Mono, monospace">双向脱敏表</text>
        <text x="50" y="98" text-anchor="middle" fill="#00a9f4" font-size="9" font-family="JetBrains Mono, monospace">0 B ON DISK</text>

        <line x1="92" y1="54" x2="218" y2="54" stroke="#2251ff" stroke-width="2" />
        <polygon points="218,54 209,49 209,59" fill="#2251ff" />
        <rect class="airlock-packet-out" x="108" y="48" width="14" height="12" fill="#2251ff" />
        <text x="155" y="42" text-anchor="middle" fill="#aae6f0" font-size="9" font-family="JetBrains Mono, monospace">仅占位符上行 →</text>

        <line x1="218" y1="100" x2="92" y2="100" stroke="#00a9f4" stroke-width="2" />
        <polygon points="92,100 101,95 101,105" fill="#00a9f4" />
        <rect class="airlock-packet-in" x="188" y="94" width="14" height="12" fill="#00a9f4" />
        <text x="155" y="120" text-anchor="middle" fill="#00a9f4" font-size="9" font-family="JetBrains Mono, monospace">← SSE 实时还原</text>

        <rect x="218" y="24" width="94" height="106" fill="#08263b" stroke="rgba(255,255,255,0.32)" stroke-width="1.5" />
        <text x="265" y="56" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="700" font-family="JetBrains Mono, monospace">CLOUD LLM</text>
        <text x="265" y="78" text-anchor="middle" fill="#aae6f0" font-size="9" font-family="JetBrains Mono, monospace">&lt;LX_TOKEN&gt;</text>
        <text x="265" y="98" text-anchor="middle" fill="rgba(255,255,255,0.72)" font-size="9" font-family="JetBrains Mono, monospace">原词可见: 0 B</text>
      `;

      const outEl = conduitSvg.querySelector('.airlock-packet-out');
      const inEl = conduitSvg.querySelector('.airlock-packet-in');
      if (outEl) {
        conduitTweens.push(
          manageInfiniteTween(
            conduitSvg,
            gsap.to(outEl, { x: 84, duration: 1.15, repeat: -1, ease: 'none' })
          )
        );
      }
      if (inEl) {
        conduitTweens.push(
          manageInfiniteTween(
            conduitSvg,
            gsap.to(inEl, { x: -84, duration: 1.15, repeat: -1, ease: 'none' })
          )
        );
      }
    }
  };

  const renderAuditTable = () => {
    const rows = airGapLocked
      ? [
          ['Local IPC (4 Procs)', '18.4 KB/s'],
          ['Local PolyStrata Weights', '100% Local'],
          ['Cloud Scrubbed Transit', '0 B (LOCKED)'],
          ['Browser Open Kitchen', '0 B (OFFLINE)'],
          ['Telemetry / Analytics', '0 B'],
        ]
      : [
          ['Local IPC (4 Procs)', '14.2 KB/s'],
          ['Local PolyStrata Weights', 'Local Cache'],
          ['Cloud Scrubbed Transit', '1.4 KB (0 B Raw)'],
          ['Browser Open Kitchen', 'Live Audited'],
          ['Telemetry / Analytics', '0 B'],
        ];

    netAuditList.innerHTML = rows
      .map(
        ([k, v]) => `
        <div class="net-audit-row">
          <span style="color:var(--color-dark-muted)">${k}</span>
          <span style="color:${v.includes('0 B') ? (airGapLocked && k.includes('Cloud') ? '#ffb8bf' : '#aae6f0') : '#ffffff'}">${v}</span>
        </div>
      `,
      )
      .join('');
  };

  const renderPreset = (animate = false) => {
    const scenarioEl = document.getElementById('airlockScenarioText');
    const latencyEl = document.getElementById('airlockRamLatency');
    const outboundBadge = document.getElementById('airlockOutboundBadge');
    const stage3Title = document.getElementById('airlockStage3Title');
    const cloudViewLabel = document.getElementById('airlockCloudViewLabel');
    const finalViewLabel = document.getElementById('airlockFinalViewLabel');

    if (scenarioEl) scenarioEl.textContent = `场景：${activePreset.scenario}`;
    if (latencyEl) latencyEl.textContent = airGapLocked ? 'LOCAL ONLY' : activePreset.ramLatencyMs;
    if (outboundBadge) {
      outboundBadge.textContent = airGapLocked ? '公网出站 0 B · 硬锁生效' : '原词离机 0 B';
      outboundBadge.style.color = airGapLocked ? '#ffb8bf' : '#aae6f0';
    }

    rawBox.innerHTML = activePreset.rawSegments
      .map((seg) =>
        seg.secretType
          ? `<span class="token-secret" title="${seg.secretType}">${seg.text}</span>`
          : `<span>${seg.text}</span>`,
      )
      .join('');

    if (airGapLocked) {
      if (stage3Title) stage3Title.textContent = '03 / Air-Gap 纯本地四进程直出';
      if (cloudViewLabel) cloudViewLabel.textContent = '公网云端出站状态：';
      if (finalViewLabel) finalViewLabel.textContent = '本机 PolyStrata 离线推理直接返回：';

      cloudBox.innerHTML =
        '<span class="token-secret">AIR-GAP LOCK ACTIVE · 0 BYTES SENT TO EXTERNAL NETWORK</span><br/>所有公网套接字已被气闸内核阻断，当前任务自动路由至本机 PolyStrata 推理引擎。';
      restoredBox.innerHTML = activePreset.cloudResponseSegments
        .map((seg) =>
          seg.restored
            ? `<span class="token-restored">${seg.restored}</span>`
            : `<span>${seg.text ?? ''}</span>`,
        )
        .join('');
    } else {
      if (stage3Title) stage3Title.textContent = '03 / 云端视角 → SSE 原位还原';
      if (cloudViewLabel) cloudViewLabel.textContent = '云端模型实际收到的脱敏载荷（仅占位符）：';
      if (finalViewLabel) finalViewLabel.textContent = 'SSE 流式返回后本机易失 RAM 实时还原：';

      cloudBox.innerHTML = activePreset.rawSegments
        .map((seg) =>
          seg.placeholder
            ? `<span class="token-placeholder">${seg.placeholder.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span>`
            : `<span>${seg.text}</span>`,
        )
        .join('');

      restoredBox.innerHTML = activePreset.cloudResponseSegments
        .map((seg) =>
          seg.restored
            ? `<span class="token-restored">${seg.restored}</span>`
            : `<span>${seg.text ?? ''}</span>`,
        )
        .join('');
    }

    airgapBtn.classList.toggle('is-locked', airGapLocked);
    airgapBtn.setAttribute('aria-pressed', airGapLocked ? 'true' : 'false');
    airgapLabel.textContent = airGapLocked
      ? 'Air-Gap 0 B 纯本地锁：已锁定'
      : 'Air-Gap 0 B 纯本地锁：关闭';

    statusPill.classList.toggle('is-blocked', airGapLocked);
    statusPill.textContent = airGapLocked
      ? 'AIR-GAPPED 0 B HARD LOCK · 公网红线熔断 · 四进程 100% 本机闭环'
      : `HYBRID AIRLOCK ACTIVE · 已在易失 RAM 脱敏 ${activePreset.scrubbedCount} 处敏感实体 · 原词离机 0 B`;

    presetsEl.querySelectorAll<HTMLButtonElement>('.airlock-preset-btn').forEach((btn) => {
      const isAct = btn.dataset.presetId === activePreset.id;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });

    renderConduitSvg();
    renderAuditTable();

    if (animate && !prefersReduced) {
      gsap.fromTo(
        [rawBox, cloudBox, restoredBox],
        { y: 8 },
        { y: 0, duration: 0.35, stagger: 0.08, ease: 'power2.out' },
      );
    }
  };

  presetsEl.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('.airlock-preset-btn');
    if (!btn) return;
    const found = AIRLOCK_PRESETS.find((p) => p.id === btn.dataset.presetId);
    if (found) {
      activePreset = found;
      renderPreset(true);
    }
  });

  airgapBtn.addEventListener('click', () => {
    airGapLocked = !airGapLocked;
    renderPreset(true);
  });

  replayBtn?.addEventListener('click', () => {
    renderPreset(true);
  });

  takeoverBtn?.addEventListener('click', () => {
    takeoverActive = !takeoverActive;
    takeoverBtn.textContent = takeoverActive
      ? '已由人类接管 (LIVE) · 点击交还 Agent'
      : '模拟一键 Take Over 人工接管';
    takeoverBtn.classList.toggle('btn-primary', takeoverActive);
    takeoverBtn.classList.toggle('btn-light', !takeoverActive);
    if (takeoverDesc) {
      takeoverDesc.textContent = takeoverActive
        ? '当前状态：HUMAN IN CONTROL — Agent 浏览器输入已暂停，你可以直接输入密码或点击支付确认，完成后无缝恢复执行。'
        : 'Agent 执行浏览器操作全程透明直播；遇到支付、验证码或高敏审批，人类一键接管键盘鼠标，完成后无缝交还。';
    }
  });

  renderPreset(false);
}

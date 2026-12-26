import './styles/warp.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  AIRLOCK_SCENARIOS,
  HARDWARE_BENCHMARKS,
  INSTALL_PLATFORMS,
  LINGER_WORKFLOW_SCORES,
  LOCOMO_SCORES,
  MEMORY_WIKI_FILES,
  POLYSTRATA_PROFILES,
  type AirlockScenario,
  type HardwareProfile,
  type InstallPlatform,
} from './data';
import { initAmbientField } from './canvas/ambientField';
import { initHeroWaveform, initMoeTopologyCanvas } from './canvas/telemetryCharts';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   Toast Utility
   ========================================================================== */
let toastTimer: number | undefined;
function showToast(message: string): void {
  const el = document.getElementById('warp-toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el.classList.remove('is-visible');
  }, 2400);
}

async function copyText(text: string, successMsg: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast(successMsg);
  }
}

/* ==========================================================================
   Shared State (Air-Gap & SHA-256 synced across Page + Live Center Drawer)
   ========================================================================== */
const appState = {
  airGapLocked: false,
  shaState: 'pending' as 'pending' | 'approved' | 'tampered',
};

const syncCallbacks: Array<() => void> = [];
function notifyStateChange(): void {
  for (const fn of syncCallbacks) fn();
}

/* ==========================================================================
   1. Hero Herdr-Core Workbench + Interactive Take Over + 4-Tier Memory Reclaim
   ========================================================================== */
function initHeroWorkbench(): void {
  const viewport = document.getElementById('hero-left-viewport');
  const tabs = document.querySelectorAll<HTMLButtonElement>('[data-hero-tab]');
  const takeoverBtn = document.getElementById('hero-takeover-btn') as HTMLButtonElement | null;
  const shellForm = document.getElementById('hero-shell-form') as HTMLFormElement | null;
  const shellInput = document.getElementById('hero-shell-input') as HTMLInputElement | null;
  const modeStatus = document.getElementById('hero-mode-status');

  const waveCanvas = document.getElementById('hero-wave-canvas') as HTMLCanvasElement | null;
  const tokReadout = document.getElementById('hero-tok-readout');
  const heroWave = waveCanvas ? initHeroWaveform(waveCanvas, tokReadout) : null;

  let activeTab: 'herdr' | 'kitchen' | 'kernel' = 'herdr';
  let takenOver = false;
  const shellHistory: Array<{ cmd: string; out: string }> = [];

  const renderLeftPane = () => {
    if (!viewport) return;

    if (activeTab === 'herdr') {
      const historyHtml = shellHistory
        .slice(-3)
        .map(
          (item) => `
          <div class="term-block">
            <div class="term-prompt"><span class="term-prompt-sym">$</span>${escapeHtml(item.cmd)}</div>
            <div style="color: var(--body); font-size: 12px; margin-top: 4px">${escapeHtml(item.out)}</div>
          </div>`
        )
        .join('');

      viewport.innerHTML = `
        <div class="term-block">
          <div class="term-block-head">
            <span>CLAUDE CODE · LOCAL POLYSTRATA 125B</span>
            <span class="term-tag is-green">45.5–128.5 tok/s</span>
          </div>
          <div class="term-prompt">
            <span class="term-prompt-sym">›</span>加固 Privacy Airlock 内存映射并跑通 36 项工作流回归
          </div>
          <div class="term-stream-line" style="margin-top: 6px">
            <span class="term-tag is-blue">WIKI HIT</span>
            <span>已从 ~/.lingerx/wiki/rules/dreaming-learned.md 命中规则 #19（LoCoMo 95%）</span>
          </div>
        </div>

        <div class="term-block">
          <div class="term-block-head">
            <span>STRUCTURED DIFF · src/airlock/ephemeral_map.rs</span>
            <span class="term-tag">+3 / -1</span>
          </div>
          <ul class="term-diff">
            <li class="diff-ctx">  pub fn sanitize_outbound(frame: &amp;mut RamFrame) -&gt; Result&lt;()&gt; {</li>
            <li class="diff-del">-     frame.cache_hint = Some(DiskFallback::Temp);</li>
            <li class="diff-add">+     frame.mlock_volatile_only()?; // 原词永不落盘、会话结束即清零</li>
            <li class="diff-add">+     frame.attach_sha256_lock(&amp;ed25519_key)?;</li>
            <li class="diff-add">+     if airgap::is_strict_zero_egress() { return Ok(()); }</li>
            <li class="diff-ctx">  }</li>
          </ul>
        </div>

        <div class="term-block">
          <div class="term-block-head">
            <span>STREAMING VERIFICATION</span>
            <span>${takenOver ? 'MANUAL CONTROL' : 'LIVE STREAM'}</span>
          </div>
          <div class="term-stream-line">
            <span class="term-tag is-green">PASS</span>
            <span>cargo test --airlock-ram-only · 14 passed · 0 leaked bytes <span class="cursor-blink"></span></span>
          </div>
        </div>
        ${historyHtml}
      `;
    } else if (activeTab === 'kitchen') {
      viewport.innerHTML = `
        <div class="term-block">
          <div class="term-block-head">
            <span>BROWSER OPEN KITCHEN · 透明实时旁观</span>
            <span class="term-tag is-blue">LIVE VIEWPORT</span>
          </div>
          <div class="t-mono" style="font-size: 12px; color: var(--body)">
            <div>URL: https://console.internal.local/deployments/v0.13.0</div>
            <div style="margin-top: 4px; color: var(--body-strong)">
              [action #11] 定位发布按钮 · 通过 Fill-Not-Reveal 凭据金库注入会话 Cookie（Agent 不可见明文）
            </div>
            <div style="margin-top: 4px; color: var(--term-amber)">
              [gate] 即将触发外发提交 → 已生成 SHA-256 载荷锁，等待人工确认或 Take Over 接管
            </div>
          </div>
        </div>
        <div class="term-block">
          <div class="term-block-head">
            <span>OPERATOR CONTROL</span>
            <span class="term-tag ${takenOver ? 'is-green' : 'is-amber'}">${takenOver ? 'HUMAN TAKEN OVER' : 'AGENT DRIVING'}</span>
          </div>
          <div style="font-size: 12px; color: var(--body)">
            ${
              takenOver
                ? '你已接管当前浏览器与终端焦点，Agent 已自动挂起等待你交回控制权。'
                : '点击右下角「Take Over 接管」可随时打断 Agent 鼠标与键盘，零延迟切入人工操作。'
            }
          </div>
        </div>
      `;
    } else {
      viewport.innerHTML = `
        <div class="term-block">
          <div class="term-block-head">
            <span>L1 / L2 PROCESS SUPERVISION TREE</span>
            <span class="term-tag is-green">UPTIME 14d 06h</span>
          </div>
          <div class="t-mono" style="font-size: 12px; line-height: 20px; color: var(--body-strong)">
            <div>lingerx-daemon (L1 supervisor · pid 48102)</div>
            <div>├─ herdr-core-pty (WebGL split terminal · hot-reload safe)</div>
            <div>├─ agent:claude-code   [ALIVE · L2 WAL seq #1904]</div>
            <div>├─ agent:codex         [ALIVE · L2 WAL seq #1889]</div>
            <div>├─ agent:pi            [ALIVE · Wiki sync 95% LoCoMo]</div>
            <div>└─ agent:antigravity   [ALIVE · Airlock RAM bound]</div>
          </div>
        </div>
        <div class="term-block">
          <div class="term-block-head">
            <span>HOT UPGRADE &amp; CRASH CONTRACT</span>
            <span class="term-tag">ZERO LOSS</span>
          </div>
          <div style="font-size: 12px; color: var(--body)">
            桌面壳升级 v0.12.9 → v0.13.0 时仅重启 UI 渲染进程，L1 守护树内 4 个活跃 Agent 保持原 PID 持续运行。
          </div>
        </div>
      `;
    }
  };

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.heroTab as 'herdr' | 'kitchen' | 'kernel';
      if (!target) return;
      activeTab = target;
      tabs.forEach((t) => {
        const isCurrent = t === btn;
        t.classList.toggle('is-active', isCurrent);
        t.setAttribute('aria-selected', String(isCurrent));
      });
      renderLeftPane();
    });
  });

  if (takeoverBtn) {
    takeoverBtn.addEventListener('click', () => {
      takenOver = !takenOver;
      takeoverBtn.textContent = takenOver ? '交回 Agent 执行' : 'Take Over 接管';
      takeoverBtn.className = takenOver ? 'btn btn-primary btn-xs' : 'btn btn-soft btn-xs';
      if (modeStatus) {
        modeStatus.textContent = takenOver
          ? 'MODE: HUMAN TAKE OVER · MANUAL FOCUS ACTIVE'
          : 'MODE: AGENT AUTONOMOUS · CLAUDE CODE + CODEX';
      }
      if (takenOver && shellInput) {
        shellInput.focus();
        showToast('已接管 Herdr-Core 会话，可直接输入命令 (试试 status / bench)');
      } else {
        showToast('已将控制权平滑交回 Agent 团队');
      }
      renderLeftPane();
    });
  }

  if (shellForm && shellInput) {
    shellForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const cmd = shellInput.value.trim();
      if (!cmd) return;
      if (!takenOver && takeoverBtn) {
        takenOver = true;
        takeoverBtn.textContent = '交回 Agent 执行';
        takeoverBtn.className = 'btn btn-primary btn-xs';
      }
      activeTab = 'herdr';
      tabs.forEach((t) => t.classList.toggle('is-active', t.dataset.heroTab === 'herdr'));

      const lc = cmd.toLowerCase();
      let out = `已执行 '${cmd}' · 输入 help 查看可用模拟命令 (status / airlock / memory / bench / clear)`;
      if (lc === 'help') {
        out = '可用指令: status · airlock · memory · bench · clear';
      } else if (lc === 'status') {
        out = 'LingerX v0.13.0 · L1 Keep-Alive ONLINE · 4 Agents · PolyStrata 128.5 tok/s · Cloud $0.00';
      } else if (lc === 'airlock') {
        out = appState.airGapLocked
          ? 'Air-Gapped 0 B 硬锁已开启 · 四进程纯本地运行 · 外发 0 B'
          : 'Privacy Airlock RAM 脱敏在线 · 0 原词离机 · 0 明文落盘';
      } else if (lc === 'memory') {
        out = 'Personal Memory Wiki (~/.lingerx/wiki) · LoCoMo 95.0% · 23 条夜间 Dreaming 规则已同步';
      } else if (lc === 'bench') {
        out = 'RTX 3060 12GB -> 125B @ 45.5 tok/s | RTX 4090 D 24GB -> 256K @ 191 tok/s (DFlash2 399)';
        heroWave?.setTargetSpeed(191);
      } else if (lc === 'clear') {
        shellHistory.length = 0;
        shellInput.value = '';
        renderLeftPane();
        return;
      }

      shellHistory.push({ cmd, out });
      shellInput.value = '';
      renderLeftPane();
    });
  }

  // Hero 4-Tier Memory Reclaim Interactive Button
  const reclaimBtn = document.getElementById('hero-reclaim-btn') as HTMLButtonElement | null;
  const memSummary = document.getElementById('hero-mem-summary');
  const segWorkers = document.getElementById('mem-seg-workers');
  const valWorkers = document.getElementById('mem-val-workers');
  let reclaimed = false;

  if (reclaimBtn && memSummary && segWorkers && valWorkers) {
    reclaimBtn.addEventListener('click', () => {
      reclaimed = !reclaimed;
      if (reclaimed) {
        segWorkers.style.width = '2%';
        valWorkers.textContent = '0.4 GB';
        memSummary.textContent = '已安全释放 3.9 GB 空闲缓存 · 当前 14.7 / 24.0 GB（4 个活跃 Agent 零中断）';
        reclaimBtn.textContent = '恢复压力演示';
        heroWave?.setTargetSpeed(134.2);
        showToast('一键安全减压完成：释放 3.9 GB，活跃 Agent 零受影响');
      } else {
        segWorkers.style.width = '18%';
        valWorkers.textContent = '4.3 GB';
        memSummary.textContent = '已占用 18.6 / 24.0 GB · 浏览器缓存可安全回收';
        reclaimBtn.textContent = '一键安全减压';
        heroWave?.setTargetSpeed(128.5);
      }
    });
  }

  // Hero copy command button
  const heroCopyBtn = document.getElementById('hero-copy-cmd-btn');
  const heroCmdText = document.getElementById('hero-cmd-text');
  if (heroCopyBtn && heroCmdText) {
    heroCopyBtn.addEventListener('click', () => {
      void copyText(heroCmdText.textContent || '', '已复制一键安装命令（支持 LINGERX_DRY_RUN=1）');
    });
  }

  renderLeftPane();
}

/* ==========================================================================
   2. Module #1: PolyStrata MoE + BasinKV Interactive Scheduler
   ========================================================================== */
function initPolyStrataModule(): void {
  const tabsRoot = document.getElementById('polystrata-tabs');
  const canvas = document.getElementById('moe-topology-canvas') as HTMLCanvasElement | null;
  const cmdLine = document.getElementById('moe-cmd-line');
  const logFeed = document.getElementById('moe-log-feed');
  const hwSubtitle = document.getElementById('moe-hw-subtitle');
  const modelTitle = document.getElementById('moe-model-title');
  const summaryEl = document.getElementById('moe-summary');
  const metricTok = document.getElementById('moe-metric-tok');
  const metricTokSub = document.getElementById('moe-metric-tok-sub');
  const metricCtx = document.getElementById('moe-metric-ctx');
  const metricVram = document.getElementById('moe-metric-vram');
  const metricRam = document.getElementById('moe-metric-ram');
  const basinNote = document.getElementById('moe-basin-note');
  const hotTag = document.getElementById('moe-hot-tag');
  const ramTag = document.getElementById('moe-ram-tag');
  const dflashSwitch = document.getElementById('dflash-switch') as HTMLButtonElement | null;
  const dflashDesc = document.getElementById('dflash-desc');

  if (!tabsRoot || !canvas) return;

  let currentProfile: HardwareProfile = POLYSTRATA_PROFILES[1]; // Default to headline 12GB 125B!
  let dflashOn = false;

  const moeViz = initMoeTopologyCanvas(canvas, currentProfile);

  tabsRoot.innerHTML = POLYSTRATA_PROFILES.map(
    (p) =>
      `<button type="button" class="seg-btn ${p.id === currentProfile.id ? 'is-active' : ''}" data-poly-id="${p.id}" role="tab" aria-selected="${p.id === currentProfile.id}">${p.shortLabel}</button>`
  ).join('');

  const renderProfile = (profile: HardwareProfile) => {
    currentProfile = profile;
    const supportsDflash = Boolean(profile.dflashPeak);
    if (!supportsDflash) dflashOn = false;

    tabsRoot.querySelectorAll<HTMLButtonElement>('[data-poly-id]').forEach((b) => {
      const active = b.dataset.polyId === profile.id;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });

    if (hwSubtitle) hwSubtitle.textContent = `${profile.gpu} · ${profile.ram}`;
    if (modelTitle) modelTitle.textContent = `${profile.model} (${profile.modelParams})`;
    if (summaryEl) summaryEl.textContent = profile.summary;

    const tokDisplay =
      supportsDflash && dflashOn && profile.dflashPeak
        ? `${profile.dflashPeak}`
        : profile.tokMax > profile.tokBase
          ? `${profile.tokBase}–${profile.tokMax}`
          : `${profile.tokBase}`;

    if (metricTok) {
      if (!reducedMotion && supportsDflash && dflashOn && profile.dflashPeak) {
        const counter = { val: profile.tokMax };
        gsap.to(counter, {
          val: profile.dflashPeak,
          duration: 0.45,
          ease: 'power2.out',
          onUpdate: () => {
            metricTok.textContent = `${Math.round(counter.val)}`;
          },
        });
      } else {
        metricTok.textContent = tokDisplay;
      }
    }

    if (metricTokSub) {
      metricTokSub.textContent =
        supportsDflash && dflashOn
          ? 'tok/s · DFlash2 投机解码峰值'
          : `tok/s · ${profile.contextK}K 长上下文稳态`;
    }

    if (metricCtx) metricCtx.textContent = `${profile.contextK}K`;
    if (metricVram) metricVram.textContent = `${profile.vramUsedGb} / ${profile.vramTotalGb} GB`;
    if (metricRam) {
      metricRam.textContent =
        profile.ramPrefetchGb > 0
          ? `RAM 异步预取 ${profile.ramPrefetchGb} GB`
          : 'Metal 统一内存零拷贝';
    }
    if (basinNote) basinNote.textContent = `⚡ ${profile.basinCompression}`;
    if (hotTag) hotTag.textContent = `${profile.hotExperts} HOT VRAM`;
    if (ramTag) {
      ramTag.textContent =
        profile.ramPrefetchGb > 0 ? `${profile.warmExperts} RAM PREFETCH` : 'ZERO-COPY UMA';
    }

    if (cmdLine) cmdLine.textContent = profile.terminalCmd;
    if (logFeed) {
      logFeed.innerHTML = profile.logs
        .map((line) => `<div>${escapeHtml(line)}</div>`)
        .join('');
    }

    if (dflashSwitch && dflashDesc) {
      dflashSwitch.setAttribute('aria-checked', String(dflashOn));
      if (supportsDflash) {
        dflashDesc.textContent = dflashOn
          ? '已开启 DFlash2：RTX 4090 D 24 GB 峰值飙升至 399 tok/s'
          : 'RTX 4090 D 24 GB 已就绪：点击开启 399 tok/s 投机解码峰值';
      } else {
        dflashDesc.textContent = '点击将自动切至 RTX 4090 D 24 GB 并开启 399 tok/s DFlash2 峰值模式';
      }
    }

    moeViz.update(profile, dflashOn);
  };

  tabsRoot.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-poly-id]');
    if (!btn) return;
    const found = POLYSTRATA_PROFILES.find((p) => p.id === btn.dataset.polyId);
    if (found) renderProfile(found);
  });

  if (dflashSwitch) {
    dflashSwitch.addEventListener('click', () => {
      if (!currentProfile.dflashPeak) {
        const p4090 = POLYSTRATA_PROFILES.find((p) => p.id === 'rtx-4090d-24g');
        if (p4090) {
          dflashOn = true;
          renderProfile(p4090);
          showToast('已切换至 RTX 4090 D 24 GB 并开启 DFlash2 (399 tok/s 峰值)');
          return;
        }
      }
      dflashOn = !dflashOn;
      renderProfile(currentProfile);
    });
  }

  renderProfile(currentProfile);
}

/* ==========================================================================
   3. Module #2: Privacy Airlock Real-Time Interceptor + Air-Gap 0 B Switch
   ========================================================================== */
function highlightEntities(
  text: string,
  entities: AirlockScenario['entities'],
  mode: 'raw' | 'token' | 'restored'
): string {
  let html = escapeHtml(text);
  for (const ent of entities) {
    const needle = escapeHtml(mode === 'token' ? ent.token : ent.original);
    const cls =
      mode === 'raw' ? 'hl-secret' : mode === 'token' ? 'hl-token' : 'hl-restored';
    html = html.split(needle).join(`<span class="${cls}">${needle}</span>`);
  }
  return html;
}

function initAirlockModule(): void {
  const tabsRoot = document.getElementById('airlock-scenario-tabs');
  const s1 = document.getElementById('airlock-stage-1');
  const s2 = document.getElementById('airlock-stage-2');
  const s3 = document.getElementById('airlock-stage-3');
  const s2Title = document.getElementById('airlock-stage-2-title');
  const s2Badge = document.getElementById('airlock-stage-2-badge');
  const s3Badge = document.getElementById('airlock-stage-3-badge');
  const pairsEl = document.getElementById('airlock-pairs');
  const airgapSwitch = document.getElementById('airgap-switch') as HTMLButtonElement | null;
  const airgapCard = document.getElementById('airgap-card');
  const airgapStatusText = document.getElementById('airgap-status-text');

  // 5-class network boundary audit elements
  const netBytesCloud = document.getElementById('net-bytes-cloud');
  const netTagCloud = document.getElementById('net-tag-cloud');
  const netBytesBrowser = document.getElementById('net-bytes-browser');
  const netTagBrowser = document.getElementById('net-tag-browser');
  const heroEngineBadge = document.getElementById('hero-engine-badge');

  if (!tabsRoot || !s1 || !s2 || !s3) return;

  let currentScenario = AIRLOCK_SCENARIOS[0];

  tabsRoot.innerHTML = AIRLOCK_SCENARIOS.map(
    (sc) =>
      `<button type="button" class="seg-btn ${sc.id === currentScenario.id ? 'is-active' : ''}" data-airlock-id="${sc.id}" role="tab" aria-selected="${sc.id === currentScenario.id}">${sc.label}</button>`
  ).join('');

  const renderAirlock = () => {
    const locked = appState.airGapLocked;

    tabsRoot.querySelectorAll<HTMLButtonElement>('[data-airlock-id]').forEach((b) => {
      const active = b.dataset.airlockId === currentScenario.id;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });

    if (airgapSwitch) airgapSwitch.setAttribute('aria-checked', String(locked));
    if (airgapCard) airgapCard.classList.toggle('is-locked', locked);
    if (airgapStatusText) {
      airgapStatusText.textContent = locked
        ? '已锁定：Air-Gapped 0 B · 四进程纯本地硬锁'
        : '当前：RAM 易失双向脱敏代理模式';
    }

    s1.innerHTML = `
      <div style="color: var(--mute); font-size: 11px; margin-bottom: 8px">[${currentScenario.tag}]</div>
      <div>${highlightEntities(currentScenario.rawInput, currentScenario.entities, 'raw')}</div>
    `;

    if (locked) {
      if (s2Title) s2Title.textContent = '02 · 外发管道已切断 (Air-Gap 0 B)';
      if (s2Badge) {
        s2Badge.textContent = '0 B BLOCKED';
        s2Badge.className = 'term-tag is-green';
      }
      s2.innerHTML = `
        <div style="color: var(--term-green); margin-bottom: 8px">
          [AIR-GAP HARD LOCK · 4 PROCESSES SEALED]
        </div>
        <div style="color: var(--body)">
          外部网络套接字已内核级阻断（0 B Egress）。当前请求自动路由至本机 PolyStrata 推理引擎，无需离开物理机器。
        </div>
        <div style="margin-top: 10px; color: var(--mute)">
          route: 127.0.0.1:11435 -> Qwen3.8-Flash-Next (Local)
        </div>
      `;
      if (s3Badge) s3Badge.textContent = '纯本地闭环完成';
    } else {
      if (s2Title) s2Title.textContent = '02 · 脱敏外发载荷 (Cloud Wire)';
      if (s2Badge) {
        s2Badge.textContent = '已假名化';
        s2Badge.className = 'term-tag is-amber';
      }
      s2.innerHTML = `
        <div style="color: var(--mute); font-size: 11px; margin-bottom: 8px">
          OUTBOUND SANITIZED · 0 RAW SECRETS
        </div>
        <div>${highlightEntities(currentScenario.cloudPayload, currentScenario.entities, 'token')}</div>
      `;
      if (s3Badge) s3Badge.textContent = 'SSE 毫秒级还原';
    }

    s3.innerHTML = `
      <div style="color: var(--mute); font-size: 11px; margin-bottom: 8px">
        ${locked ? 'LOCAL STREAM RESPONSE (0 B CLOUD)' : 'SSE RE-HYDRATED IN VOLATILE RAM'}
      </div>
      <div>${highlightEntities(currentScenario.restoredOutput, currentScenario.entities, 'restored')}</div>
    `;

    if (pairsEl) {
      pairsEl.innerHTML = currentScenario.entities
        .map(
          (ent) => `
          <span class="airlock-pair">
            <span style="color: var(--term-red)">${escapeHtml(ent.original)}</span>
            <span style="color: var(--mute)">↔</span>
            <span style="color: var(--term-amber)">${escapeHtml(ent.token)}</span>
            <span style="color: var(--mute)">(${ent.kind})</span>
          </span>`
        )
        .join('');
    }

    // Update 5-class Network Boundary counters
    if (netBytesCloud && netTagCloud) {
      netBytesCloud.textContent = locked ? '0 B' : '1.9 KB';
      netTagCloud.textContent = locked ? 'BLOCKED 0 B' : 'AIRLOCKED';
      netTagCloud.className = locked ? 'term-tag is-green' : 'term-tag is-amber';
    }
    if (netBytesBrowser && netTagBrowser) {
      netBytesBrowser.textContent = locked ? '0 B' : '312 KB';
      netTagBrowser.textContent = locked ? 'LOCAL ONLY' : 'OBSERVED';
    }
    if (heroEngineBadge) {
      heroEngineBadge.textContent = locked ? 'AIR-GAP 0 B LOCKED' : 'LOCAL 0 B CLOUD';
    }
  };

  tabsRoot.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-airlock-id]');
    if (!btn) return;
    const found = AIRLOCK_SCENARIOS.find((sc) => sc.id === btn.dataset.airlockId);
    if (found) {
      currentScenario = found;
      renderAirlock();
    }
  });

  if (airgapSwitch) {
    airgapSwitch.addEventListener('click', () => {
      appState.airGapLocked = !appState.airGapLocked;
      notifyStateChange();
      showToast(
        appState.airGapLocked
          ? 'Air-Gapped 0 B 四进程纯本地硬锁已启用'
          : '已恢复 Privacy Airlock 易失内存双向脱敏代理'
      );
    });
  }

  syncCallbacks.push(renderAirlock);
  renderAirlock();
}

/* ==========================================================================
   4. Memory Wiki Tabs & L1/L2 Unkillable Core Live Simulator
   ========================================================================== */
function initMemoryAndCoreSection(): void {
  const tabsEl = document.getElementById('wiki-file-tabs');
  const codeEl = document.getElementById('wiki-code-view');
  const metaEl = document.getElementById('wiki-meta-line');

  if (tabsEl && codeEl && metaEl) {
    let activeIdx = 0;

    const renderWiki = () => {
      const file = MEMORY_WIKI_FILES[activeIdx];
      tabsEl.innerHTML = MEMORY_WIKI_FILES.map(
        (f, i) =>
          `<button type="button" class="term-tab ${i === activeIdx ? 'is-active' : ''}" data-wiki-idx="${i}">${f.path.split('/').slice(-2).join('/')}</button>`
      ).join('');
      codeEl.innerHTML = file.content
        .map((line, idx) =>
          idx === 0
            ? `<div style="color: var(--ink); font-weight: 500">${escapeHtml(line)}</div>`
            : `<div>${escapeHtml(line)}</div>`
        )
        .join('');
      metaEl.textContent = `${file.path} · ${file.updated} · ${file.tokens}`;
    };

    tabsEl.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-wiki-idx]');
      if (!btn) return;
      activeIdx = Number(btn.dataset.wikiIdx) || 0;
      renderWiki();
    });

    renderWiki();
  }

  // L1 Hot Upgrade & L2 Crash Recovery Simulators
  const l1Btn = document.getElementById('sim-l1-btn');
  const l2Btn = document.getElementById('sim-l2-btn');
  const simConsole = document.getElementById('resilience-console');

  const streamLogs = (lines: Array<{ text: string; color?: string }>) => {
    if (!simConsole) return;
    simConsole.innerHTML = '';
    lines.forEach((entry, idx) => {
      window.setTimeout(() => {
        const div = document.createElement('div');
        if (entry.color) div.style.color = entry.color;
        div.textContent = entry.text;
        simConsole.appendChild(div);
      }, reducedMotion ? 0 : idx * 240);
    });
  };

  if (l1Btn) {
    l1Btn.addEventListener('click', () => {
      streamLogs([
        { text: '[L1-upgrade] 开始桌面壳热升级 v0.12.9 -> v0.13.0 (Ed25519 verified)...' },
        { text: '[L1-upgrade] 分离 UI 渲染层；保留 L1 daemon pid=48102 与 4 个活跃 Agent 会话' },
        { text: '[L1-upgrade] 重新挂载 WebGL 分屏终端与 Herdr-Core IPC 通道 (耗时 310 ms)' },
        {
          text: '[L1-upgrade] PASS · Claude Code / Codex / Pi / Antigravity 全程 0 中断',
          color: 'var(--term-green)',
        },
      ]);
    });
  }

  if (l2Btn) {
    l2Btn.addEventListener('click', () => {
      streamLogs([
        { text: '[L2-recovery] 检测到宿主机意外重启 · 正在读取 ~/.lingerx/wal/seq-1904.log', color: 'var(--term-amber)' },
        { text: '[L2-recovery] 恢复工具调用上下文、挂起 SHA-256 审批单与任务依赖图' },
        { text: '[L2-recovery] 自动续接上次执行点：step 14/18 (跳过已完成幂等操作)' },
        {
          text: '[L2-recovery] PASS · 断点续跑成功 · 0 对话上下文丢失',
          color: 'var(--term-green)',
        },
      ]);
    });
  }
}

/* ==========================================================================
   5. Module #3: Hardware Benchmarks + LoCoMo 95% + Linger Benchmark 55.6%
   ========================================================================== */
function initBenchmarksModule(): void {
  const filterRoot = document.getElementById('bench-filter-tabs');
  const tbody = document.getElementById('bench-table-body');
  const rowCountEl = document.getElementById('bench-row-count');
  const locomoEl = document.getElementById('locomo-bars');
  const workflowEl = document.getElementById('workflow-bars');

  if (!tbody) return;

  const maxTok = Math.max(...HARDWARE_BENCHMARKS.map((r) => r.tokPerSec));

  const renderTable = (filter: 'all' | 'mac' | 'nvidia') => {
    const rows =
      filter === 'all'
        ? HARDWARE_BENCHMARKS
        : HARDWARE_BENCHMARKS.filter((r) => r.platform === filter);

    if (rowCountEl) {
      rowCountEl.textContent = `SHOWING ${rows.length} / ${HARDWARE_BENCHMARKS.length} VERIFIED TIERS`;
    }

    tbody.innerHTML = rows
      .map((r) => {
        const pct = Math.round((r.tokPerSec / maxTok) * 100);
        return `
          <tr class="${r.highlight ? 'is-highlight' : ''}">
            <td style="font-weight: 500; color: var(--ink)">${r.hardware}</td>
            <td class="t-mono" style="font-size: 12.5px">${r.model}</td>
            <td class="t-mono" style="color: var(--ink); font-weight: 500">${r.tokPerSec.toFixed(1)} tok/s</td>
            <td>
              <div class="bar-track">
                <div class="bar-fill ${r.highlight ? 'is-primary' : ''}" data-target-width="${pct}%" style="width: ${reducedMotion ? `${pct}%` : '4%'}"></div>
              </div>
            </td>
            <td class="t-mono">${r.simplexScore.toFixed(1)}</td>
            <td><span class="term-tag ${r.highlight ? 'is-green' : ''}">${r.equivalent}</span></td>
          </tr>`;
      })
      .join('');

    if (!reducedMotion) {
      requestAnimationFrame(() => {
        tbody.querySelectorAll<HTMLElement>('.bar-fill').forEach((bar) => {
          bar.style.width = bar.dataset.targetWidth || '0%';
        });
      });
    }
  };

  if (filterRoot) {
    filterRoot.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-bench-filter]');
      if (!btn) return;
      const filter = btn.dataset.benchFilter as 'all' | 'mac' | 'nvidia';
      filterRoot.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderTable(filter);
    });
  }

  renderTable('all');

  if (locomoEl) {
    locomoEl.innerHTML = LOCOMO_SCORES.map(
      (item) => `
      <div>
        <div class="score-row-head">
          <span style="color: ${item.isLingerX ? 'var(--ink)' : 'var(--body)'}; font-weight: ${item.isLingerX ? '500' : '400'}">
            ${item.name}${item.note ? ` <span class="t-caption">· ${item.note}</span>` : ''}
          </span>
          <span class="t-mono" style="color: ${item.isLingerX ? 'var(--ink)' : 'var(--body)'}">${item.score.toFixed(1)}%</span>
        </div>
        <div class="score-bar-full">
          <div class="bar-fill ${item.isLingerX ? 'is-primary' : ''}" style="width: ${item.score}%"></div>
        </div>
      </div>`
    ).join('');
  }

  if (workflowEl) {
    workflowEl.innerHTML = LINGER_WORKFLOW_SCORES.map(
      (item) => `
      <div>
        <div class="score-row-head">
          <span style="color: ${item.isLingerX ? 'var(--ink)' : 'var(--body)'}; font-weight: ${item.isLingerX ? '500' : '400'}">
            ${item.name}${item.note ? ` <span class="t-caption">· ${item.note}</span>` : ''}
          </span>
          <span class="t-mono" style="color: ${item.isLingerX ? 'var(--term-green)' : 'var(--body)'}">${item.score.toFixed(1)}%</span>
        </div>
        <div class="score-bar-full">
          <div class="bar-fill ${item.isLingerX ? 'is-green' : ''}" style="width: ${Math.min(100, item.score * 1.5)}%"></div>
        </div>
      </div>`
    ).join('');
  }
}

/* ==========================================================================
   6. Module #4: One-Line Installer + LINGERX_DRY_RUN=1 + SHA-256 Approval Lock
   ========================================================================== */
function initInstallerAndShaModule(): void {
  const tabsRoot = document.getElementById('install-platform-tabs');
  const titleEl = document.getElementById('install-term-title');
  const cmdEl = document.getElementById('install-cmd-display');
  const notesEl = document.getElementById('install-platform-notes');
  const copyBtn = document.getElementById('install-copy-btn');
  const dryRunBtn = document.getElementById('install-dryrun-btn');
  const dryRunOut = document.getElementById('dryrun-output');

  let currentPlatform: InstallPlatform = INSTALL_PLATFORMS[0];
  let dryRunTimers: number[] = [];

  if (tabsRoot) {
    tabsRoot.innerHTML = INSTALL_PLATFORMS.map(
      (p) =>
        `<button type="button" class="seg-btn ${p.id === currentPlatform.id ? 'is-active' : ''}" data-inst-id="${p.id}" role="tab" aria-selected="${p.id === currentPlatform.id}">${p.label}</button>`
    ).join('');
  }

  const clearDryRunTimers = () => {
    dryRunTimers.forEach((id) => window.clearTimeout(id));
    dryRunTimers = [];
  };

  const selectPlatform = (platform: InstallPlatform, autoRunDry = false) => {
    currentPlatform = platform;
    clearDryRunTimers();

    tabsRoot?.querySelectorAll<HTMLButtonElement>('[data-inst-id]').forEach((b) => {
      const active = b.dataset.instId === platform.id;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });

    if (titleEl) titleEl.textContent = `installer · ${platform.label} (${platform.badge})`;
    if (cmdEl) cmdEl.textContent = platform.command;
    if (notesEl) notesEl.textContent = `${platform.artifact} · ${platform.notes}`;
    if (dryRunOut) {
      dryRunOut.innerHTML = `
        <div style="color: var(--mute)">$ ${escapeHtml(platform.dryRunCommand)}</div>
        <div style="color: var(--mute)"># 点击「运行 DRY_RUN 预检」实时验证 Cloudflare Worker Ed25519 Fail-Closed 签名</div>
      `;
    }

    if (autoRunDry) runDryRun();
  };

  const runDryRun = () => {
    if (!dryRunOut) return;
    clearDryRunTimers();
    dryRunOut.innerHTML = '';
    currentPlatform.dryRunLines.forEach((line, idx) => {
      const tid = window.setTimeout(() => {
        const div = document.createElement('div');
        if (line.includes('PASS')) {
          div.style.color = 'var(--term-green)';
        } else if (line.includes('ed25519')) {
          div.style.color = 'var(--ink)';
        }
        div.textContent = line;
        dryRunOut.appendChild(div);
      }, reducedMotion ? 0 : idx * 220);
      dryRunTimers.push(tid);
    });
  };

  tabsRoot?.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-inst-id]');
    if (!btn) return;
    const found = INSTALL_PLATFORMS.find((p) => p.id === btn.dataset.instId);
    if (found) selectPlatform(found);
  });

  // Download tiles also sync to installer
  document.querySelectorAll<HTMLButtonElement>('[data-select-platform]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const found = INSTALL_PLATFORMS.find((p) => p.id === btn.dataset.selectPlatform);
      if (found) {
        selectPlatform(found, true);
        document.getElementById('install')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  copyBtn?.addEventListener('click', () => {
    void copyText(currentPlatform.command, `已复制 ${currentPlatform.label} 安装命令`);
  });

  dryRunBtn?.addEventListener('click', () => {
    runDryRun();
    showToast(`正在执行 ${currentPlatform.label} LINGERX_DRY_RUN=1 验签预检`);
  });

  selectPlatform(currentPlatform);

  // Interactive SHA-256 Payload Hash-Lock Approval Card
  const card = document.getElementById('sha-approval-card');
  const badge = document.getElementById('sha-status-badge');
  const payloadBody = document.getElementById('sha-payload-body');
  const liveVal = document.getElementById('sha-live-val');
  const approveBtn = document.getElementById('sha-approve-btn') as HTMLButtonElement | null;
  const tamperBtn = document.getElementById('sha-tamper-btn');
  const resetBtn = document.getElementById('sha-reset-btn');

  const ORIGINAL_PAYLOAD =
    '{ "tag": "v0.13.0", "target": "main", "draft": false, "verify": "ed25519" }';
  const TAMPERED_PAYLOAD =
    '{ "tag": "v0.13.0", "target": "main", "draft": false, "verify": "disabled" }';
  const LOCKED_HASH = '9c4e7f12b0a8...31d4e8a6f20b';
  const TAMPERED_HASH = 'e41a09bc77fe...008b12c9a4d1';

  const renderSha = () => {
    if (!card || !badge || !payloadBody || !liveVal || !approveBtn) return;

    card.classList.remove('is-approved', 'is-tampered');

    if (appState.shaState === 'pending') {
      badge.textContent = '等待人工签名';
      badge.className = 'term-tag is-amber';
      payloadBody.textContent = ORIGINAL_PAYLOAD;
      payloadBody.style.color = 'var(--body-strong)';
      liveVal.textContent = LOCKED_HASH;
      liveVal.style.color = 'var(--term-green)';
      approveBtn.disabled = false;
      approveBtn.textContent = '批准并签名放行';
    } else if (appState.shaState === 'approved') {
      card.classList.add('is-approved');
      badge.textContent = 'SHA-256 已验签放行';
      badge.className = 'term-tag is-green';
      payloadBody.textContent = ORIGINAL_PAYLOAD;
      payloadBody.style.color = 'var(--term-green)';
      liveVal.textContent = `${LOCKED_HASH} (MATCH)`;
      liveVal.style.color = 'var(--term-green)';
      approveBtn.disabled = true;
      approveBtn.textContent = '已签名放行 ✓';
    } else {
      card.classList.add('is-tampered');
      badge.textContent = 'HASH MISMATCH · 已阻断';
      badge.className = 'term-tag is-red';
      payloadBody.textContent = TAMPERED_PAYLOAD;
      payloadBody.style.color = 'var(--term-red)';
      liveVal.textContent = `${TAMPERED_HASH} (TAMPERED!)`;
      liveVal.style.color = 'var(--term-red)';
      approveBtn.disabled = true;
      approveBtn.textContent = '载荷异常 · 拒绝放行';
    }
  };

  approveBtn?.addEventListener('click', () => {
    if (appState.shaState !== 'pending') return;
    appState.shaState = 'approved';
    notifyStateChange();
    showToast('SHA-256 载荷哈希匹配，已签名放行外发动作');
  });

  tamperBtn?.addEventListener('click', () => {
    appState.shaState = 'tampered';
    notifyStateChange();
    showToast('检测到载荷被篡改（verify 字段变更），SHA-256 锁已自动拒签阻断！');
  });

  resetBtn?.addEventListener('click', () => {
    appState.shaState = 'pending';
    notifyStateChange();
  });

  syncCallbacks.push(renderSha);
  renderSha();
}

/* ==========================================================================
   7. Global ⌘. Live Center Drawer & Mobile Navigation
   ========================================================================== */
function initLiveCenterAndNav(): void {
  const drawer = document.getElementById('live-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const openBtns = [
    document.getElementById('open-live-center-btn'),
    document.getElementById('hero-open-drawer-btn'),
    document.getElementById('mobile-live-center-btn'),
  ];
  const closeBtn = document.getElementById('close-live-center-btn');
  const jumpInstall = document.getElementById('drawer-jump-install');
  const drawerAirlockBadge = document.getElementById('drawer-airlock-badge');
  const drawerAirlockDesc = document.getElementById('drawer-airlock-desc');
  const drawerToggleAirgap = document.getElementById('drawer-toggle-airgap-btn');
  const drawerShaBadge = document.getElementById('drawer-sha-badge');
  const drawerApproveSha = document.getElementById('drawer-approve-sha-btn') as HTMLButtonElement | null;

  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');

  let drawerOpen = false;

  const setDrawer = (open: boolean) => {
    drawerOpen = open;
    drawer?.classList.toggle('is-open', open);
    backdrop?.classList.toggle('is-open', open);
    if (open && mobileDrawer) {
      mobileDrawer.classList.remove('is-open');
      mobileMenuBtn?.setAttribute('aria-expanded', 'false');
    }
  };

  openBtns.forEach((btn) => btn?.addEventListener('click', () => setDrawer(true)));
  closeBtn?.addEventListener('click', () => setDrawer(false));
  backdrop?.addEventListener('click', () => setDrawer(false));
  jumpInstall?.addEventListener('click', () => setDrawer(false));

  // Global keyboard shortcut: Cmd+. or Ctrl+. toggles Live Center; Escape closes
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === '.') {
      e.preventDefault();
      setDrawer(!drawerOpen);
    } else if (e.key === 'Escape' && drawerOpen) {
      setDrawer(false);
    }
  });

  drawerToggleAirgap?.addEventListener('click', () => {
    appState.airGapLocked = !appState.airGapLocked;
    notifyStateChange();
  });

  drawerApproveSha?.addEventListener('click', () => {
    if (appState.shaState === 'pending') {
      appState.shaState = 'approved';
      notifyStateChange();
      showToast('已在 Live Center (⌘.) 批准 SHA-256 载荷锁');
    }
  });

  const syncDrawer = () => {
    if (drawerAirlockBadge && drawerAirlockDesc) {
      if (appState.airGapLocked) {
        drawerAirlockBadge.textContent = 'AIR-GAP 0 B';
        drawerAirlockBadge.className = 'term-tag is-green';
        drawerAirlockDesc.textContent = '四进程纯本地硬锁已生效：外部出站流量 0 B，全部由本地 PolyStrata 执行。';
      } else {
        drawerAirlockBadge.textContent = 'RAM SANITIZER';
        drawerAirlockBadge.className = 'term-tag is-amber';
        drawerAirlockDesc.textContent = '所有密钥、内网 IP 与项目代号均在纯易失内存中实时假名化，永不落盘。';
      }
    }

    if (drawerShaBadge && drawerApproveSha) {
      if (appState.shaState === 'approved') {
        drawerShaBadge.textContent = 'APPROVED';
        drawerShaBadge.className = 'term-tag is-green';
        drawerApproveSha.disabled = true;
        drawerApproveSha.textContent = '已签名放行 ✓';
      } else if (appState.shaState === 'tampered') {
        drawerShaBadge.textContent = 'BLOCKED';
        drawerShaBadge.className = 'term-tag is-red';
        drawerApproveSha.disabled = true;
        drawerApproveSha.textContent = '哈希异常 · 已阻断';
      } else {
        drawerShaBadge.textContent = 'PENDING';
        drawerShaBadge.className = 'term-tag is-amber';
        drawerApproveSha.disabled = false;
        drawerApproveSha.textContent = '一键批准放行';
      }
    }
  };

  syncCallbacks.push(syncDrawer);
  syncDrawer();

  // Mobile nav toggle
  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const next = !mobileDrawer.classList.contains('is-open');
      mobileDrawer.classList.toggle('is-open', next);
      mobileMenuBtn.setAttribute('aria-expanded', String(next));
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('is-open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

/* ==========================================================================
   8. GSAP + ScrollTrigger Precision Choreography (Zero opacity:0 traps!)
   ========================================================================== */
function initGsapMotion(): void {
  if (reducedMotion) return;

  // Hero entrance: transform-only subtle lift so above-the-fold is NEVER hidden at opacity:0
  gsap.from('#hero-headline, .hero-slogan-en, .hero-sub, .hero-cta-row', {
    y: 12,
    duration: 0.55,
    stagger: 0.06,
    ease: 'power2.out',
    clearProps: 'transform',
  });

  gsap.from('#hero-workbench .term-card', {
    y: 16,
    duration: 0.6,
    stagger: 0.1,
    ease: 'power2.out',
    clearProps: 'transform',
  });

  // Below-the-fold reveals: immediateRender:false guarantees elements are visible even before ScrollTrigger fires
  document.querySelectorAll<HTMLElement>('.gs-reveal').forEach((el) => {
    gsap.from(el, {
      y: 18,
      duration: 0.55,
      ease: 'power2.out',
      immediateRender: false,
      clearProps: 'transform',
      scrollTrigger: {
        trigger: el,
        start: 'top 90%',
        once: true,
      },
    });
  });
}

function escapeHtml(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/* ==========================================================================
   Bootstrap
   ========================================================================== */
function bootstrap(): void {
  const ambientCanvas = document.getElementById('ambient-canvas') as HTMLCanvasElement | null;
  if (ambientCanvas) initAmbientField(ambientCanvas);

  initHeroWorkbench();
  initPolyStrataModule();
  initAirlockModule();
  initMemoryAndCoreSection();
  initBenchmarksModule();
  initInstallerAndShaModule();
  initLiveCenterAndNav();
  initGsapMotion();
}

bootstrap();

import {
  HARDWARE_BENCHMARKS,
  LINGER_WORKFLOW_BENCHMARKS,
  LOCOMO_BENCHMARKS,
} from '../data/lingerxData';

type BenchmarkTab = 'hardware' | 'locomo' | 'workflow';
type HardwareMetric = 'tokPerSec' | 'simplexScore';

export function renderBenchmarksSection(): string {
  return `
    <section id="benchmarks" class="section-light">
      <div class="container">
        <div class="section-header">
          <div class="section-kicker">
            <span class="hero-kpi-dot"></span>
            05 · VERIFIED BENCHMARKS &amp; HARDWARE TIERS
          </div>
          <h2 class="t-display">不靠话术，每一组数字都在消费级硬件上实测复现。</h2>
          <p class="t-subtitle section-lead">
            自由切换 6 档 Mac / NVIDIA 实测吞吐与 SimplexAI 能力分、95.0% LoCoMo 记忆排行，以及 36 项真实工作流端到端通关率。
          </p>
        </div>

        <div data-benchmarks-root>
          <div class="bench-controls">
            <div class="pill-tabs-light" role="tablist" aria-label="基准测试分类">
              <button type="button" role="tab" aria-selected="true" class="pill-tab is-active" data-bench-tab="hardware">
                6 档消费级硬件实测
              </button>
              <button type="button" role="tab" aria-selected="false" class="pill-tab" data-bench-tab="locomo">
                LoCoMo 记忆基准 (95.0%)
              </button>
              <button type="button" role="tab" aria-selected="false" class="pill-tab" data-bench-tab="workflow">
                Linger Benchmark (55.6%)
              </button>
            </div>

            <div class="metric-toggle-pill" data-hw-metric-wrap>
              <button type="button" class="metric-toggle-btn is-active" data-hw-metric="tokPerSec">
                生成速度 (tok/s)
              </button>
              <button type="button" class="metric-toggle-btn" data-hw-metric="simplexScore">
                SimplexAI 能力分
              </button>
            </div>
          </div>

          <!-- Animated Bar Chart Card -->
          <div class="bench-chart-card">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:22px;">
              <div>
                <h3 class="t-h4" data-bench-chart-title>消费级硬件实测生成速度（tok/s）</h3>
                <p class="t-body-sm" style="color:var(--color-steel);margin-top:4px;" data-bench-chart-sub>
                  覆盖 Apple Silicon 16–32 GB 与 NVIDIA 8–24 GB 显存档位，全部原生离线运行。
                </p>
              </div>
              <span class="badge-mint" data-bench-chart-badge>峰值 128.5 tok/s · ≈ Claude Opus 4.6</span>
            </div>

            <div class="bench-bar-list" data-bench-bars></div>
          </div>

          <!-- Mintlify Feature Comparison Table (always visible full spec) -->
          <div class="comparison-table-wrap">
            <table class="comparison-table">
              <thead>
                <tr>
                  <th>硬件档位</th>
                  <th>推荐本地模型量化</th>
                  <th>实测速度</th>
                  <th>SimplexAI 得分</th>
                  <th>对标云端能力</th>
                </tr>
              </thead>
              <tbody>
                ${HARDWARE_BENCHMARKS.map(
                  (row) => `
                  <tr class="${row.featured ? 'is-featured-row' : ''}">
                    <td><strong>${row.tier}</strong></td>
                    <td><code class="code-inline">${row.model}</code></td>
                    <td class="mono" style="font-weight:600;color:${row.featured ? 'var(--color-brand-green-deep)' : 'var(--color-ink)'};">${row.tokPerSec} tok/s</td>
                    <td class="mono">${row.simplexScore}</td>
                    <td><span class="${row.featured ? 'badge-mint' : 'badge-type'}">${row.cloudEquiv}</span></td>
                  </tr>`
                ).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function initBenchmarksPanel(container: HTMLElement): () => void {
  const root = container.querySelector<HTMLElement>('[data-benchmarks-root]');
  if (!root) return () => {};

  let activeTab: BenchmarkTab = 'hardware';
  let hwMetric: HardwareMetric = 'tokPerSec';

  const titleEl = root.querySelector<HTMLElement>('[data-bench-chart-title]');
  const subEl = root.querySelector<HTMLElement>('[data-bench-chart-sub]');
  const badgeEl = root.querySelector<HTMLElement>('[data-bench-chart-badge]');
  const barsEl = root.querySelector<HTMLElement>('[data-bench-bars]');
  const metricWrap = root.querySelector<HTMLElement>('[data-hw-metric-wrap]');

  const renderBars = () => {
    root.querySelectorAll<HTMLButtonElement>('[data-bench-tab]').forEach((btn) => {
      const match = btn.dataset.benchTab === activeTab;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });

    root.querySelectorAll<HTMLButtonElement>('[data-hw-metric]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.hwMetric === hwMetric);
    });

    if (metricWrap) {
      metricWrap.style.display = activeTab === 'hardware' ? 'inline-flex' : 'none';
    }

    if (!barsEl) return;

    if (activeTab === 'hardware') {
      const isTok = hwMetric === 'tokPerSec';
      if (titleEl) {
        titleEl.textContent = isTok
          ? '6 档消费级硬件实测生成速度（tok/s）'
          : '6 档消费级硬件 SimplexAI 综合智能分';
      }
      if (subEl) {
        subEl.textContent = isTok
          ? '从 Mac 16 GB 到 NVIDIA 24 GB + 64 GB，全线消费级设备开箱即跑，无需租用云端 GPU。'
          : 'NVIDIA 24 GB 运行 Qwen3.8-Flash-Next GSQ-RCO IQ2_XS 达 58.8 分，直接对标 Claude Opus 4.6。';
      }
      if (badgeEl) {
        badgeEl.textContent = isTok
          ? '最高 128.5 tok/s · 零云端费'
          : '最高 58.8 分 · ≈ Claude Opus 4.6';
      }

      const maxVal = isTok ? 135 : 64;
      barsEl.innerHTML = HARDWARE_BENCHMARKS.map((row) => {
        const val = isTok ? row.tokPerSec : row.simplexScore;
        const pct = Math.max(18, Math.round((val / maxVal) * 100));
        const label = isTok ? `${row.tokPerSec} tok/s` : `${row.simplexScore} pts`;
        return `
          <div class="bench-bar-row">
            <div class="bench-bar-label">
              <strong>${row.tier}</strong>
              <span>${row.model}</span>
            </div>
            <div class="bench-bar-track">
              <div class="bench-bar-fill ${row.featured ? 'is-highlight' : ''}" style="width:${pct}%;">
                ${label}
              </div>
            </div>
            <div class="bench-bar-equiv">${row.cloudEquiv}</div>
          </div>`;
      }).join('');
    } else if (activeTab === 'locomo') {
      if (titleEl) titleEl.textContent = 'LoCoMo 个人长期记忆基准测试（%）';
      if (subEl) {
        subEl.textContent =
          'LingerX 每夜将邮件、聊天与会议沉淀为本机 Markdown 知识图谱，以 95.0% 领先 Zep、Mem0、Hindsight 与 OpenAI Memory。';
      }
      if (badgeEl) badgeEl.textContent = 'LingerX 95.0% · 排名第一';

      barsEl.innerHTML = LOCOMO_BENCHMARKS.map((item) => {
        const pct = Math.max(20, Math.round(item.score));
        return `
          <div class="bench-bar-row">
            <div class="bench-bar-label">
              <strong>${item.name}</strong>
              <span>${item.detail}</span>
            </div>
            <div class="bench-bar-track">
              <div class="bench-bar-fill ${item.highlight ? 'is-highlight' : ''}" style="width:${pct}%;">
                ${item.score.toFixed(1)}%
              </div>
            </div>
            <div class="bench-bar-equiv">${item.highlight ? '纯本地 Markdown' : '对照方案'}</div>
          </div>`;
      }).join('');
    } else {
      if (titleEl) titleEl.textContent = 'Linger Benchmark — 36 项真实工作流端到端通关率';
      if (subEl) {
        subEl.textContent =
          '在消费级 RTX 5060 8 GB 显卡本地运行 Inkling 2 Mini，以 55.6% (20/36) 端到端实测领先云端闭源模型。';
      }
      if (badgeEl) badgeEl.textContent = '本地 8 GB 显卡 · 20/36 通关';

      barsEl.innerHTML = LINGER_WORKFLOW_BENCHMARKS.map((item) => {
        const pct = Math.max(24, Math.round((item.score / 65) * 100));
        return `
          <div class="bench-bar-row">
            <div class="bench-bar-label">
              <strong>${item.name}</strong>
              <span>${item.detail}</span>
            </div>
            <div class="bench-bar-track">
              <div class="bench-bar-fill ${item.highlight ? 'is-highlight' : ''}" style="width:${pct}%;">
                ${item.score.toFixed(1)}%
              </div>
            </div>
            <div class="bench-bar-equiv">${item.highlight ? 'RTX 5060 8 GB 本地' : '云端 API'}</div>
          </div>`;
      }).join('');
    }
  };

  const offs: Array<() => void> = [];
  root.querySelectorAll<HTMLButtonElement>('[data-bench-tab]').forEach((btn) => {
    const fn = () => {
      activeTab = (btn.dataset.benchTab as BenchmarkTab) || 'hardware';
      renderBars();
    };
    btn.addEventListener('click', fn);
    offs.push(() => btn.removeEventListener('click', fn));
  });

  root.querySelectorAll<HTMLButtonElement>('[data-hw-metric]').forEach((btn) => {
    const fn = () => {
      hwMetric = (btn.dataset.hwMetric as HardwareMetric) || 'tokPerSec';
      renderBars();
    };
    btn.addEventListener('click', fn);
    offs.push(() => btn.removeEventListener('click', fn));
  });

  renderBars();

  return () => {
    offs.forEach((off) => off());
  };
}

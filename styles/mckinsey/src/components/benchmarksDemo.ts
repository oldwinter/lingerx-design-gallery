import {
  HARDWARE_BENCHMARKS,
  LINGER_WORKFLOW_BENCHMARKS,
  LOCOMO_BENCHMARKS,
  type HardwareBenchmarkRow,
} from '../data/content';

type PlatformFilter = 'all' | 'mac' | 'nvidia';

export function initBenchmarksDemo(): void {
  const filterGroup = document.getElementById('benchFilterGroup');
  const tbody = document.getElementById('benchTableBody');
  const summaryEl = document.getElementById('benchSelectionSummary');
  const locomoEl = document.getElementById('locomoChart');
  const workflowEl = document.getElementById('workflowChart');
  const metricToggle = document.getElementById('benchMetricToggle');

  if (!filterGroup || !tbody || !locomoEl || !workflowEl) return;

  let currentFilter: PlatformFilter = 'all';
  let showTaskCount = false;

  const renderHardwareRows = (filter: PlatformFilter) => {
    const rows: HardwareBenchmarkRow[] =
      filter === 'all'
        ? HARDWARE_BENCHMARKS
        : HARDWARE_BENCHMARKS.filter((r) => r.platform === filter);

    const maxTok = 130;
    const maxSimplex = 65;

    tbody.innerHTML = rows
      .map(
        (r) => `
        <tr class="${r.highlight ? 'is-highlight' : ''}">
          <td><strong>${r.hardware}</strong></td>
          <td class="mono" style="font-size:13px">${r.model}</td>
          <td>
            <div class="bar-cell">
              <div class="bar-track">
                <div class="bar-fill" data-bar-width="${Math.min(100, (r.tokPerSec / maxTok) * 100).toFixed(1)}%"></div>
              </div>
              <span class="mono" style="min-width:80px;text-align:right;font-weight:500">${r.tokPerSecLabel}</span>
            </div>
          </td>
          <td>
            <div class="bar-cell">
              <div class="bar-track">
                <div class="bar-fill is-navy" data-bar-width="${Math.min(100, (r.simplexScore / maxSimplex) * 100).toFixed(1)}%"></div>
              </div>
              <span class="mono" style="min-width:44px;text-align:right">${r.simplexScore.toFixed(1)}</span>
            </div>
          </td>
          <td>
            <span style="display:inline-block;padding:3px 8px;background:${r.highlight ? 'var(--color-primary)' : 'var(--color-canvas-soft)'};color:${r.highlight ? '#ffffff' : 'var(--color-ink)'};font-size:12px;font-weight:500">
              ${r.equivalent}
            </span>
          </td>
        </tr>
      `,
      )
      .join('');

    requestAnimationFrame(() => {
      tbody.querySelectorAll<HTMLElement>('[data-bar-width]').forEach((bar) => {
        bar.style.width = bar.dataset.barWidth || '0%';
      });
    });

    if (summaryEl) {
      if (filter === 'all') {
        summaryEl.textContent = '全平台 6 档实测 · 最高 128.5 tok/s (≈ Claude Opus 4.6)';
      } else if (filter === 'mac') {
        summaryEl.textContent = 'Apple Mac 3 档 · 16–32 GB 统一内存覆盖 Gemini 2.5 Pro 至 Claude Sonnet 4.6';
      } else {
        summaryEl.textContent = 'NVIDIA 独显 3 档 · 8–24 GB 显存最高达 128.5 tok/s';
      }
    }
  };

  const renderLocomo = () => {
    locomoEl.innerHTML = LOCOMO_BENCHMARKS.map(
      (item) => `
      <div class="compare-row ${item.isLeader ? 'is-leader' : ''}">
        <div class="compare-row-head">
          <span class="compare-name">${item.name}${item.subLabel ? ` · <span style="font-weight:400;font-size:12px;color:var(--color-text-muted)">${item.subLabel}</span>` : ''}</span>
          <span class="compare-val">${item.display}</span>
        </div>
        <div class="bar-track" style="height:10px">
          <div class="bar-fill ${item.isLeader ? '' : 'is-muted'}" data-bar-width="${item.value}%"></div>
        </div>
      </div>
    `,
    ).join('');

    requestAnimationFrame(() => {
      locomoEl.querySelectorAll<HTMLElement>('[data-bar-width]').forEach((bar) => {
        bar.style.width = bar.dataset.barWidth || '0%';
      });
    });
  };

  const renderWorkflow = () => {
    const taskCounts = [20, 15, 8];
    workflowEl.innerHTML = LINGER_WORKFLOW_BENCHMARKS.map((item, idx) => {
      const displayVal = showTaskCount ? `${taskCounts[idx]} / 36 项` : item.display;
      const pctWidth = ((item.value / 65) * 100).toFixed(1);
      return `
        <div class="compare-row ${item.isLeader ? 'is-leader' : ''}">
          <div class="compare-row-head">
            <span class="compare-name">${item.name}</span>
            <span class="compare-val">${displayVal}</span>
          </div>
          <div class="bar-track" style="height:12px">
            <div class="bar-fill ${item.isLeader ? '' : 'is-navy'}" data-bar-width="${pctWidth}%"></div>
          </div>
          ${item.subLabel ? `<div class="t-caption" style="color:var(--color-text-muted);margin-top:4px">${item.subLabel}</div>` : ''}
        </div>
      `;
    }).join('');

    requestAnimationFrame(() => {
      workflowEl.querySelectorAll<HTMLElement>('[data-bar-width]').forEach((bar) => {
        bar.style.width = bar.dataset.barWidth || '0%';
      });
    });
  };

  filterGroup.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-filter]');
    if (!btn) return;
    currentFilter = (btn.dataset.filter as PlatformFilter) || 'all';

    filterGroup.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((b) => {
      b.classList.toggle('is-checked', b.dataset.filter === currentFilter);
    });

    renderHardwareRows(currentFilter);
  });

  metricToggle?.addEventListener('click', () => {
    showTaskCount = !showTaskCount;
    metricToggle.textContent = showTaskCount ? '切换显示：通过任务数 (X/36)' : '切换显示：完成率 %';
    renderWorkflow();
  });

  renderHardwareRows('all');
  renderLocomo();
  renderWorkflow();
}

import {
  HARDWARE_BENCHMARKS,
  LINGER_BENCHMARK_SCORES,
  LOCOMO_SCORES,
} from '../data/content';

export function initBenchmarksSection(): void {
  const hwRowsEl = document.getElementById('bench-hw-rows');
  const filterBtns = document.querySelectorAll<HTMLButtonElement>('[data-bench-filter]');
  const locomoEl = document.getElementById('locomo-bars');
  const lingerEl = document.getElementById('linger-bench-bars');

  if (!hwRowsEl || !locomoEl || !lingerEl) return;

  const maxToks = Math.max(...HARDWARE_BENCHMARKS.map((b) => b.toks));

  function renderHardwareRows(filter: 'all' | 'mac' | 'nvidia') {
    if (!hwRowsEl) return;
    const rows =
      filter === 'all'
        ? HARDWARE_BENCHMARKS
        : HARDWARE_BENCHMARKS.filter((r) => r.platform === filter);

    hwRowsEl.innerHTML = rows
      .map((row) => {
        const widthPct = Math.max(18, (row.toks / maxToks) * 100);
        return `
          <div class="bench-row">
            <div class="bench-hw-name">${row.hardware}</div>
            <div class="bench-model-name">${row.model}</div>
            <div class="bench-speed-cell">
              <div class="bench-speed-top">
                <strong>${row.toks} tok/s</strong>
                <span>${Math.round(widthPct)}% peak</span>
              </div>
              <div class="bench-bar-track">
                <div class="bench-bar-fill" style="width: 0%" data-target-width="${widthPct.toFixed(1)}%"></div>
              </div>
            </div>
            <div class="bench-simplex">${row.simplex.toFixed(1)}</div>
            <div><span class="bench-equiv">${row.equivalent}</span></div>
          </div>
        `;
      })
      .join('');

    // Animate elastic bar expansion on next frame
    requestAnimationFrame(() => {
      hwRowsEl.querySelectorAll<HTMLElement>('.bench-bar-fill').forEach((bar) => {
        bar.style.width = bar.dataset.targetWidth || '0%';
      });
    });
  }

  function renderStaticLeaderboards() {
    if (locomoEl) {
      locomoEl.innerHTML = LOCOMO_SCORES.map(
        (item) => `
          <div class="bar-item">
            <div class="bar-item-head">
              <span class="bar-item-name${item.highlight ? ' is-winner' : ''}">${item.name}</span>
              <span class="bar-item-score${item.highlight ? ' is-winner' : ''}">${item.score.toFixed(1)}%</span>
            </div>
            <div class="bench-bar-track">
              <div class="bench-bar-fill${item.highlight ? '' : ' is-muted'}" style="width: ${item.score}%"></div>
            </div>
            <div class="bar-item-note">${item.note}</div>
          </div>
        `
      ).join('');
    }

    if (lingerEl) {
      lingerEl.innerHTML = LINGER_BENCHMARK_SCORES.map(
        (item) => `
          <div class="bar-item">
            <div class="bar-item-head">
              <span class="bar-item-name${item.highlight ? ' is-winner' : ''}">${item.name}</span>
              <span class="bar-item-score${item.highlight ? ' is-winner' : ''}">${item.score.toFixed(1)}%</span>
            </div>
            <div class="bench-bar-track">
              <div class="bench-bar-fill${item.highlight ? '' : ' is-muted'}" style="width: ${(item.score / 60) * 100}%"></div>
            </div>
            <div class="bar-item-note">${item.detail}</div>
          </div>
        `
      ).join('');
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = (btn.dataset.benchFilter || 'all') as 'all' | 'mac' | 'nvidia';
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      renderHardwareRows(filter);
    });
  });

  renderHardwareRows('all');
  renderStaticLeaderboards();
}

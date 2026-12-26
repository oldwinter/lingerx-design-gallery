import gsap from 'gsap';
import {
  HARDWARE_BENCHMARKS,
  LINGER_WORKFLOW_BENCHMARK,
  LOCOMO_BENCHMARK,
  type ComparisonBarItem,
} from '../data/lingerxData';

function renderBarList(items: ComparisonBarItem[], maxScore: number): string {
  return items
    .map((item) => {
      const pct = Math.min(100, (item.score / maxScore) * 100);
      return `
        <div class="bar-row">
          <div class="bar-row-head">
            <span class="bar-row-name ${item.isLingerX ? '' : 'muted'}">
              ${item.name}
              ${
                item.isLingerX
                  ? '<span class="badge-success" style="margin-left: 6px; padding: 2px 7px; font-size: 11px;">#1 实测领先</span>'
                  : ''
              }
            </span>
            <span class="bar-row-val ${item.isLingerX ? 'purple' : ''} t-num">${item.label}</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill ${item.isLingerX ? 'primary' : ''}" data-target-width="${pct.toFixed(1)}%"></div>
          </div>
        </div>
      `;
    })
    .join('');
}

export function initMarketBenchmarks(): void {
  const root = document.getElementById('benchmarks-root');
  if (!root) return;

  let activeFilter: 'all' | 'mac' | 'nvidia' = 'all';
  let sortBy: 'tok' | 'score' = 'tok';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  root.innerHTML = `
    <div class="market-toolbar">
      <div class="market-filters" role="group" aria-label="按平台筛选硬件">
        <button type="button" class="btn btn-primary btn-sm market-filter-btn" data-filter="all">全部档位 (6)</button>
        <button type="button" class="btn btn-white btn-sm market-filter-btn" data-filter="mac">Apple Silicon (3)</button>
        <button type="button" class="btn btn-white btn-sm market-filter-btn" data-filter="nvidia">NVIDIA RTX (3)</button>
      </div>
      <div class="market-sorts" role="group" aria-label="排序维度">
        <button type="button" class="btn btn-subtle btn-sm market-sort-btn" data-sort="tok">按吞吐 tok/s ↓</button>
        <button type="button" class="btn btn-secondary btn-sm market-sort-btn" data-sort="score">按 SimplexAI 分数 ↓</button>
      </div>
    </div>

    <div class="k-card market-board">
      <div class="market-table-wrap">
        <table class="market-table" aria-label="LingerX 实测硬件档位基准表">
          <thead>
            <tr>
              <th>硬件档位</th>
              <th>实测本地模型</th>
              <th>吞吐速度 (tok/s)</th>
              <th>SimplexAI 评分</th>
              <th>云端对标档位</th>
            </tr>
          </thead>
          <tbody id="market-tbody"></tbody>
        </table>
      </div>
    </div>

    <div class="charts-dual">
      <div class="k-card chart-card">
        <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
          <div>
            <div class="t-small t-mono" style="color: var(--kraken-silver-blue); font-weight: 600;">
              LOCOMO LONG-TERM MEMORY BENCHMARK
            </div>
            <h3 class="t-feature" style="margin-top: 4px;">LoCoMo 个人记忆准确率对比</h3>
          </div>
          <span class="badge-purple t-mono">LingerX 95.0%</span>
        </div>
        <div class="bar-list" id="locomo-bars">${renderBarList(LOCOMO_BENCHMARK, 100)}</div>
      </div>

      <div class="k-card chart-card">
        <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
          <div>
            <div class="t-small t-mono" style="color: var(--kraken-silver-blue); font-weight: 600;">
              LINGER BENCHMARK · 36 END-TO-END TASKS
            </div>
            <h3 class="t-feature" style="margin-top: 4px;">36 项真实工作流端到端实测</h3>
          </div>
          <span class="badge-success t-mono">8 GB 本地胜云端</span>
        </div>
        <div class="bar-list" id="workflow-bars">${renderBarList(LINGER_WORKFLOW_BENCHMARK, 70)}</div>
        <div class="t-small" style="color: var(--kraken-cool-gray); border-top: 1px solid var(--kraken-border); padding-top: 12px;">
          消费级 <strong>RTX 5060 8 GB</strong> 本地运行 <strong>Inkling 2 Mini</strong> 拿下 <strong>20/36 (55.6%)</strong>，直接领先云端 GPT-5.6-Sol (41.7%) 与 GPT-5.6-Luna (22.2%)。
        </div>
      </div>
    </div>
  `;

  const renderTable = () => {
    const tbody = document.getElementById('market-tbody');
    if (!tbody) return;

    const filtered = HARDWARE_BENCHMARKS.filter((row) =>
      activeFilter === 'all' ? true : row.platform === activeFilter,
    ).sort((a, b) => (sortBy === 'tok' ? b.tokPerSec - a.tokPerSec : b.simplexScore - a.simplexScore));

    const maxTok = 135;

    tbody.innerHTML = filtered
      .map((row) => {
        const barPct = Math.min(100, (row.tokPerSec / maxTok) * 100);
        return `
          <tr class="${row.highlight ? 'is-flagship' : ''}">
            <td>
              <span class="market-tier-title">${row.tier}</span>
              <span class="market-tier-sub">${row.memorySpec}</span>
            </td>
            <td class="t-mono" style="font-size: 13px; color: var(--kraken-black); font-weight: 500;">
              ${row.model}
            </td>
            <td>
              <div class="speed-cell">
                <span class="speed-num t-num" data-target-num="${row.tokPerSec}">${row.tokPerSec.toFixed(1)} tok/s</span>
                <div class="speed-bar-bg">
                  <div class="speed-bar-fill" style="width: ${barPct.toFixed(1)}%;"></div>
                </div>
              </div>
            </td>
            <td class="t-mono t-num" style="font-weight: 700; color: var(--kraken-black);">
              ${row.simplexScore.toFixed(1)}
            </td>
            <td>
              <span class="badge-success t-mono">${row.cloudEquivalent}</span>
            </td>
          </tr>
        `;
      })
      .join('');

    if (!prefersReduced) {
      tbody.querySelectorAll<HTMLElement>('.speed-num').forEach((el) => {
        const target = Number(el.dataset.targetNum ?? '0');
        const obj = { v: 0 };
        gsap.to(obj, {
          v: target,
          duration: 0.55,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = `${obj.v.toFixed(1)} tok/s`;
          },
        });
      });
    }
  };

  // Animate comparison bars right away (and re-trigger gracefully on view)
  const fillComparisonBars = () => {
    root.querySelectorAll<HTMLElement>('.bar-fill').forEach((el) => {
      const target = el.dataset.targetWidth ?? '0%';
      el.style.width = target;
    });
  };

  root.querySelectorAll<HTMLButtonElement>('.market-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = (btn.dataset.filter as 'all' | 'mac' | 'nvidia') ?? 'all';
      root.querySelectorAll<HTMLButtonElement>('.market-filter-btn').forEach((b) => {
        b.classList.toggle('btn-primary', b === btn);
        b.classList.toggle('btn-white', b !== btn);
      });
      renderTable();
    });
  });

  root.querySelectorAll<HTMLButtonElement>('.market-sort-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      sortBy = (btn.dataset.sort as 'tok' | 'score') ?? 'tok';
      root.querySelectorAll<HTMLButtonElement>('.market-sort-btn').forEach((b) => {
        b.classList.toggle('btn-subtle', b === btn);
        b.classList.toggle('btn-secondary', b !== btn);
      });
      renderTable();
    });
  });

  renderTable();
  requestAnimationFrame(fillComparisonBars);
}

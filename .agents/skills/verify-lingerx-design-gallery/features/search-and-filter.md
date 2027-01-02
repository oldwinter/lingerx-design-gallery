# Search and visual filters

Search and visual filters let a visitor narrow the 134 design systems by keyword (brand, slug, typography, hex swatch, summary) and multi-dimensional chips (status, polarity, corner radius, aesthetic category, primary hue), inspect empty states, reset all criteria, and switch grid density or gallery theme.

## Sub-features

- `search-query` filters the card grid live by brand, slug, font, palette hex, or tagline.
- `search-shortcut` focuses the search input when pressing `/` outside form controls.
- `search-clear` clears the active query via the inline `×` button and restores all 134 cards.
- `search-empty` shows the empty-state panel with a reset CTA when zero styles match.
- `filter-chips` intersects status, polarity (`light`/`dark`/`dual`), radius (`sharp`/`tight`/`rounded`/`pill`), category, and hue filters.
- `filter-reset` clears all active filters and search text from the topbar reset button.
- `gallery-theme` toggles the gallery chrome between light (`data-theme="light"`) and dark (`data-theme="dark"`).

## How to get to it (user POV)

- Type into the topbar search box (`搜索品牌、字体、色值、风格关键词…`) or press `/` anywhere outside an input.
- Click any chip in the two-row filter ribbon (`状态`, `极性`, `圆角`, `气质`, `色系`).
- Click `重置全部筛选` in the filter ribbon (or inside the empty-state panel when zero styles match).
- Click `2 列大图` / `3 列标准` / `4 列全览` or `深色画廊` / `浅色画廊` in the topbar right actions.

## Driving it with e2e

Preconditions:

- `npx --no-install e2e doctor` exits `0`.
- `catalog.json` contains `134` ready styles including `McKinsey` (`mckinsey`, `editorial` + `dual`), `Svelte` (`svelte`, `ai-dev` + `light`), and `Kraken` (`kraken`).

- **Run full deterministic spec.** Run `npx --no-install e2e run tests/e2e/search-and-filter.e2e.ts --strict-cache`. All 6 tests exit `0`.
- **Search by style name.** Open `/` and fill `screen.getByLabel('搜索设计风格')` with `'kraken'`. Grid count drops to `1`, `McKinsey` is absent, `Kraken kraken` is visible, summary shows `当前显示 1 / 134`, and the topbar `重置全部筛选` button appears.
- **Clear search.** With `'kraken'` active, tap `screen.getByRole('button', '清空搜索')`. Search input value resets to `''` and grid restores all `134` cards.
- **Empty state.** Fill `screen.getByLabel('搜索设计风格')` with `'nonexistent-design-system-xyz'`. Grid shows `0` articles, text `没有匹配当前筛选条件的设计风格` is visible, and `screen.getByRole('main').getByRole('button', '重置全部筛选')` is visible.
- **Multi-chip intersection.** Tap `screen.getByRole('button', '咨询与出版')` and `screen.getByRole('button', '双模态 Dual')`. Grid shows only styles matching both (`editorial` AND `dual`), including `McKinsey` and excluding `Svelte`.
- **Reset filters.** After tapping `screen.getByRole('button', '复古与实验')`, tap `screen.getByRole('banner').getByRole('button', '重置全部筛选')`. Grid restores `134` cards and the topbar reset button hides.
- **Theme toggle.** Tap `screen.getByRole('button', '切换浅色与深色画廊主题')`. Button text switches to `浅色画廊` and `document.documentElement.getAttribute('data-theme')` becomes `'dark'`.
- **Proof capture.** Run `npx --no-install e2e run tests/e2e/search-and-filter.e2e.ts --strict-cache --trace on --output .e2e/proof/search-and-filter` and verify `.e2e/proof/search-and-filter/report.json` shows `6 passed`.

## Gotchas

- When the empty state is visible, **two** buttons are named `重置全部筛选`: `#resetFiltersBtn` inside `<header>` (`banner`) and `#emptyResetBtn` inside `<main>` (`main`). Always scope to `banner` or `main` to avoid `LOCATOR_AMBIGUOUS`.
- Clicking an already-active polarity/radius/category/hue chip toggles it off; clicking a status chip switches between `all`, `ready`, `queued`, and `starred`.
- On viewports `<= 640px`, `.density-control` (`2/3/4 列`) is hidden by CSS media query.

## Explore charter

```powershell
npx --no-install e2e explore "Starting at /, exercise search by brand name, font family, and hex color, test keyboard '/' focus and clear button, combine polarity, radius, category, and hue filter chips including a zero-match combination, verify counts match rendered cards, reset filters, and toggle density and light/dark theme; report any count mismatch, stuck chip state, or broken layout" --target chromium --max-steps 8 --output .e2e/bugbash/search-and-filter --reporter list,markdown
```

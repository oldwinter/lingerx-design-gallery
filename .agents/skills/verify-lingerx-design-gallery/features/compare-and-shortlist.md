# Side-by-side compare and shortlist

Side-by-side compare lets a visitor queue up to 4 styles in the floating compare tray and inspect them simultaneously in live interactive desktop or 390px mobile iframes, while the shortlist lets a visitor star preferred styles, record persistent evaluation notes in `localStorage`, remove entries, and export or compare starred choices.

## Sub-features

- `compare-tray` tracks up to 4 selected styles in the floating bottom tray with removable chips and a clear action.
- `compare-modal` opens 2–4 live style iframes side by side inside `#compareModal`.
- `compare-pane-switch` switches any individual compare pane to another ready style via its `<select>` combobox without altering sibling panes.
- `compare-mobile` switches all compare panes between desktop width and 390px mobile layout.
- `shortlist-star-persist` stars styles, writes per-style notes, and persists both in `localStorage` (`lingerx_gallery_shortlist_v1`) across full page reloads.
- `shortlist-remove` removes a single starred style from the shortlist drawer while preserving other starred entries.
- `shortlist-export` copies or downloads the shortlist as Markdown/JSON or launches compare directly from starred styles.

## How to get to it (user POV)

- Click `+ 对比` on two or more cards (or inside the fullscreen live viewer), then click `打开 N 屏实时对比` in the floating bottom tray.
- Inside the compare modal, switch a pane's dropdown (`切换第 N 格风格`), click `+ 增加一格`, click `×` on a pane, toggle `桌面对比` / `移动 390px 对比`, or click `关闭对比 (Esc)`.
- Click `★` on any card (or `☆ 收藏` inside the viewer), then click `★ 收藏清单` in the topbar to edit notes, remove items, export `.md`/`.json`, or click `对比已收藏成品`.

## Driving it with e2e

Preconditions:

- `npx --no-install e2e doctor` exits `0`.
- Clean isolated browser context (empty `localStorage`) so shortlist counts start at `0`.

- **Run full deterministic spec.** Run `npx --no-install e2e run tests/e2e/compare-and-shortlist.e2e.ts --strict-cache`. All 5 tests exit `0`.
- **Open 2-pane live compare.** Tap `+ 对比` on `McKinsey mckinsey` and `+ 对比` on `Warp warp`, then tap `打开 2 屏实时对比` in `screen.getByRole('region', '多屏对比托盘')`. `screen.getByRole('dialog', '多屏同屏实时对比')` opens with 2 `.compare-pane` iframes pointing to `./styles/mckinsey/index.html` and `./styles/warp/index.html`.
- **Switch second compare pane.** Inside the 2-pane compare modal, call `compareDialog.getByRole('combobox', '切换第 2 格风格').selectOption({ value: 'kraken' })`. Slot `0` stays on `./styles/mckinsey/index.html` while slot `1` updates to `./styles/kraken/index.html`.
- **Toggle mobile compare layout.** Inside the open compare modal, tap `compareDialog.getByRole('button', '移动 390px 对比')`. `#compareStage` gains class `is-mobile` while keeping both panes rendered.
- **Persist starred styles and notes across reload.** Star `McKinsey` and `Kraken`, open `screen.getByRole('button', /^★ 收藏清单/)`, fill `textarea[data-note-slug="kraken"]` with a non-empty note, call `browser.reload()`, wait for cards, and reopen `★ 收藏清单`. `#shortlistCountBadge` reads `2`, Kraken's note matches the saved text, and McKinsey's note remains empty.
- **Remove second shortlisted item.** With `McKinsey` and `Kraken` starred and the shortlist drawer open, tap `移除` inside `.shortlist-item[data-shortlist-slug="kraken"]`. `#shortlistCountBadge` drops to `1`, Kraken is removed (`toHaveCount(0)`), and McKinsey remains visible.
- **Proof capture.** Run `npx --no-install e2e run tests/e2e/compare-and-shortlist.e2e.ts --strict-cache --trace on --output .e2e/proof/compare-and-shortlist` and verify `.e2e/proof/compare-and-shortlist/report.json` shows `5 passed`.

## Gotchas

- `e2e`'s `locator.selectOption('kraken')` matches `<option>` label text (`Kraken (kraken)`), NOT the `value` attribute. Always pass `{ value: 'kraken' }` or the full label `'Kraken (kraken)'`.
- The floating compare tray enforces a maximum of 4 styles (adding a 5th shows a toast and leaves the tray at 4).
- `#openShortlistBtn`'s accessible name includes the numeric count badge (`★ 收藏清单 0`, `★ 收藏清单 2`), so match it with regex `/^★ 收藏清单/`.

## Explore charter

```powershell
npx --no-install e2e explore "Starting at /, add 2 styles to the floating compare tray, open the side-by-side compare modal, switch the second pane to a different style via its dropdown, add a third pane, toggle mobile 390px compare layout, close compare and clear the tray, then star 2 styles, open the shortlist drawer, add a note to the second style, reload the page to verify persistence, remove the second style, and launch compare from starred styles; report any lost state, broken iframe, or stale count badge" --target chromium --max-steps 10 --output .e2e/bugbash/compare-and-shortlist --reporter list,markdown
```

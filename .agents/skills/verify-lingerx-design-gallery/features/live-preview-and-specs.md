# Live preview and DESIGN.md reader

Live preview and the DESIGN.md reader let a visitor inspect any style's 4 pre-captured sections directly on its card, open the full interactive single-file landing page inside a fullscreen modal with desktop/mobile viewport switching and keyboard navigation, and read the underlying `DESIGN.md` specification in a slide-over drawer.

## Sub-features

- `card-shot-switch` swaps a card's preview image between `Hero`, `PolyStrata`, `Airlock`, and `Mobile` screenshots.
- `viewer-open` opens the fullscreen live iframe modal (`#viewerModal`) pointing at `./styles/<slug>/index.html`.
- `viewer-viewport` switches the live viewer iframe between `桌面 100%` and `移动 390px` framed mode.
- `viewer-step` navigates to the previous/next ready style via `←`/`→` buttons or `ArrowLeft`/`ArrowRight` keys.
- `viewer-close` closes the modal via `关闭 (Esc)` or pressing `Escape`, resetting the iframe to `about:blank`.
- `design-drawer` opens the slide-over `DESIGN.md` drawer from either a card or the live viewer and fetches `./styles/<slug>/DESIGN.md`.

## How to get to it (user POV)

- Hover or click `Hero` / `PolyStrata` / `Airlock` / `Mobile` pills at the top-left of any style card stage.
- Click a card's preview image stage or its `活页体验` button to open the fullscreen live viewer.
- Inside the live viewer, click `移动 390px` / `桌面 100%`, click `←` / `→` (or press `ArrowLeft` / `ArrowRight`), click `DESIGN.md`, or click `关闭 (Esc)` (or press `Escape`).
- Click `DESIGN.md` on any card (or inside the viewer/compare modals) to open the slide-over specification drawer.

## Driving it with e2e

Preconditions:

- `npx --no-install e2e doctor` exits `0`.
- `styles/mckinsey/index.html`, `styles/mckinsey/DESIGN.md`, `styles/mckinsey/screenshots/airlock.webp`, and `styles/svelte/index.html` exist and pass `npm run verify`.

- **Run full deterministic spec.** Run `npx --no-install e2e run tests/e2e/preview-and-specs.e2e.ts --strict-cache`. All 5 tests exit `0`.
- **Switch card micro-preview.** On the `McKinsey mckinsey` card, tap `card.getByRole('button', 'Airlock')`. `.style-card[data-slug="mckinsey"] .card-stage` updates `data-shot="airlock"` and its `<img>` `src` becomes `./styles/mckinsey/screenshots/airlock.webp`.
- **Open fullscreen live viewer.** Tap `card.getByRole('button', '活页体验')`. `screen.getByRole('dialog', '全屏实时活页体验')` becomes visible, `#viewerTitle` reads `McKinsey (mckinsey)`, `#viewerIframe` has `src="./styles/mckinsey/index.html"`, and `browser.frameLocator('#viewerIframe').locator('body')` is visible.
- **Toggle mobile 390px frame.** Inside the open viewer dialog, tap `viewerDialog.getByRole('button', '移动 390px')`. `#viewerFrameWrap` gains class `is-mobile`.
- **Step with keyboard.** With `McKinsey` open in the viewer, call `browser.keyboard.press('ArrowRight')`. `#viewerTitle` advances to `Svelte (svelte)` and `#viewerIframe` updates `src` to `./styles/svelte/index.html`.
- **Read DESIGN.md drawer.** Tap `card.getByRole('button', 'DESIGN.md')`. `screen.getByRole('dialog', 'DESIGN.md 规范阅读器')` becomes visible, `#designDrawerTitle` contains `McKinsey`, and `#designDrawerContent` loads the real markdown text (neither `加载中` nor `加载失败`).
- **Proof capture.** Run `npx --no-install e2e run tests/e2e/preview-and-specs.e2e.ts --strict-cache --trace on --output .e2e/proof/preview-and-specs` and confirm `.e2e/proof/preview-and-specs/report.json` shows `5 passed`.

## Gotchas

- Clicking a `.shot-btn` stops propagation so it does not open the fullscreen viewer, whereas clicking anywhere else on `.card-stage` opens `#viewerModal`.
- While `#designDrawer` is open on top of `#viewerModal`, pressing `Escape` closes the `DESIGN.md` drawer first (leaving `#viewerModal` open), and `ArrowLeft`/`ArrowRight` are intentionally suppressed until the drawer closes.
- Every style iframe loads Google Fonts `<link>` tags; `tests/e2e/helpers.ts` stubs `fonts.googleapis.com` and `fonts.gstatic.com` so iframe load and Chromium teardown never hang on restricted networks.

## Explore charter

```powershell
npx --no-install e2e explore "Starting at /, test the 4-shot screenshot switcher (Hero, PolyStrata, Airlock, Mobile) on multiple cards, open the fullscreen live viewer modal, toggle desktop vs 390px mobile frame, step forward and backward with toolbar buttons and ArrowRight/ArrowLeft keys, open the DESIGN.md drawer from both a card and the viewer, verify markdown loads cleanly, and close drawers and modals with Escape; report any blank iframe, broken image, failed markdown fetch, or stuck overlay" --target chromium --max-steps 8 --output .e2e/bugbash/live-preview --reporter list,markdown
```

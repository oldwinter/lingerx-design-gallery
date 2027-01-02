# LingerX Design Gallery Verification Map

This directory is the maintained feature verification map for `oldwinter/lingerx-design-gallery` (134-style interactive LingerX v0.13.0 screening gallery). Read this index before driving the app, then open the matching feature file.

## Baseline preconditions

- Dependencies installed via `npm ci` (including `e2e@0.26.1`, `@e2e-dev/web@0.17.2`, `@e2e-dev/acp@0.1.5`).
- Chromium browser installed for `@e2e-dev/web` (`npx --no-install e2e doctor` exits `0`).
- `catalog.json` reports `totalCount: 134`, `readyCount: 134`, `queuedCount: 0`, and all 134 `styles/<slug>/index.html` bundles exist.
- `e2e.config.ts` serves the repository root via `node tests/e2e/serve-gallery.mjs --port {port}` on `http://127.0.0.1:0` (ephemeral loopback port; concurrent runs are isolated).
- Deterministic verification runs use `--strict-cache` (zero LLM calls, zero `agy` dependency). Local `e2e explore` runs require `agy` on `PATH` and `CI` unset.

## Driving conventions

- Start every test or manual check at `/` and wait for the first card in `screen.getByRole('region', '设计风格卡片列表').getByRole('article')` to become visible.
- Prefer ARIA roles, labels, and accessible names over CSS selectors. Scope card actions to the target card's `h2` heading (`<Title> <slug>`).
- Use `{ value: '<slug>' }` with `locator.selectOption(...)` because `e2e`'s string form matches option label text (`Kraken (kraken)`), not the `<option value="...">` attribute.
- For list/collection mutations (compare panes, shortlist items), arrange at least two items, act on the **second item shown**, and assert the first item remains unchanged.
- Never use fixed sleeps (`setTimeout` / `waitForTimeout`). Wait for locator state or `expect.poll(...)`.
- Stub only third-party Google Fonts CDN routes (`https://fonts.googleapis.com/**`, `https://fonts.gstatic.com/**`) via `stubExternalFonts(browser)` in `tests/e2e/helpers.ts`; serve all gallery and style files live.
- Do not delete `.e2e/proof/` artifacts during cleanup.

## Proof and skip reporting

- Every UI proof records the user action and the resulting observable state (not just an initial load screenshot).
- Save durable proof runs under `.e2e/proof/<feature>/` using `--trace on --output .e2e/proof/<feature>`.
- Persistence proofs (shortlist stars and notes) must call `browser.reload()`, reopen the drawer, and verify restored values.
- If a path cannot be driven (for example `e2e explore` in a headless CI environment without `agy`), report the skipped path and its exact unmet precondition; never claim a skipped path as verified.

## Feature entry contract

Each feature file begins with an H1 title and one-paragraph user-facing summary, followed by four ordered H2 sections (`Sub-features`, `How to get to it (user POV)`, `Driving it with e2e`, `Gotchas`) plus a concrete `Explore charter` section for `e2e explore` bug bashes.

## Features

| Feature | File | Deterministic spec | Primary explore focus |
| --- | --- | --- | --- |
| Search & visual filters | [search-and-filter.md](./search-and-filter.md) | `tests/e2e/search-and-filter.e2e.ts` | Query matching, clear, empty state, multi-chip intersections, reset, density, light/dark theme |
| Live preview & DESIGN.md reader | [live-preview-and-specs.md](./live-preview-and-specs.md) | `tests/e2e/preview-and-specs.e2e.ts` | 4-shot micro-switcher, fullscreen iframe viewer, 390px mobile toggle, keyboard stepping, `DESIGN.md` drawer |
| Side-by-side compare & shortlist | [compare-and-shortlist.md](./compare-and-shortlist.md) | `tests/e2e/compare-and-shortlist.e2e.ts` | Floating compare tray, 2–4 pane live iframes, pane switcher, mobile compare, shortlist stars, notes persistence across reload, export |

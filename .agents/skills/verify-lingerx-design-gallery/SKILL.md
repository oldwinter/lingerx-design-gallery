---
name: verify-lingerx-design-gallery
description: Verify LingerX Design Gallery (134-style interactive web showcase) end-to-end with e2e (Playwright Chromium), live e2e MCP sessions, and Antigravity ACP exploration charters. Use when checking gallery UI changes, proving bug fixes, verifying catalog/filter/preview/compare/shortlist flows, or running exploratory bug bashes.
---

# Verify LingerX Design Gallery

LingerX Design Gallery is a static multi-dimensional screening gallery (`index.html` + `catalog.json`) showcasing 134 self-contained LingerX v0.13.0 landing page bundles (`styles/<slug>/index.html`, `DESIGN.md`, and 4 WebP screenshots per style).

## Read first

1. Read [features/README.md](features/README.md) for baseline preconditions, locator rules, and the maintained feature index.
2. Read the matching feature recipe under `features/` before driving or modifying tests:
   - [features/search-and-filter.md](features/search-and-filter.md)
   - [features/live-preview-and-specs.md](features/live-preview-and-specs.md)
   - [features/compare-and-shortlist.md](features/compare-and-shortlist.md)
3. Inspect `e2e.config.ts` and `tests/e2e/helpers.ts` for target setup, error capture, and shared locators. For framework API rules, run `npx --no-install e2e guide <topic>` or read `node_modules/e2e/skills/e2e/SKILL.md`.
4. Know the dual-mode execution split:
   - **Default & CI (`--strict-cache`)**: deterministic exact locators and assertions only — zero LLM calls, zero API keys, and zero `agy` CLI dependency.
   - **Local Explore (`e2e explore`)**: wired in `e2e.config.ts` (when `CI` is unset) to Antigravity ACP (`agy acp --stdio --disable-telemetry`) via `@e2e-dev/acp`'s `acp()` factory.

## Launch

`e2e` starts and tears down the gallery HTTP server automatically through `e2e.config.ts`:

- **Target**: `chromium` (`@e2e-dev/web`, 1440x900 default viewport, clipboard read/write permissions granted).
- **URL**: `http://127.0.0.1:0` (OS-allocated free loopback port per run; safe for parallel worktrees).
- **Command**: `node tests/e2e/serve-gallery.mjs --port {port}` (pure Node ESM static server rooted at the repository root, `Cache-Control: no-store`, logs appended to `.e2e/logs/gallery-server.log`).
- **State**: No database, backend, or auth service is required. All 134 styles and `catalog.json` are committed static files; shortlist and theme preferences live per-context in `localStorage` (`lingerx_gallery_shortlist_v1`, `lingerx_gallery_theme_v1`).

To launch the static server manually (for ad-hoc inspection or `APP_URL` runs):

```powershell
node tests/e2e/serve-gallery.mjs --port 4173
```

The server is ready when stdout prints `[serve-gallery] Listening on http://127.0.0.1:4173/` and `GET http://127.0.0.1:4173/catalog.json` returns HTTP `200` with `totalCount: 134`. Point `e2e` at an already-running server with `APP_URL`:

```powershell
$env:APP_URL = 'http://127.0.0.1:4173'
npx --no-install e2e run --strict-cache
Remove-Item Env:APP_URL
```

## Doctor

Run these read-only checks before driving when anything looks off or on a fresh checkout:

```powershell
npx --no-install e2e doctor
npx --no-install e2e list
```

Expected healthy state:

- `e2e doctor` exits `0`: Node.js `^22.22.3 || >=24.8.0`, `e2e.config.ts` valid with target `chromium (web)`, and Chromium installed. Locally, `[default]` reports `? model executor "antigravity" brings its own agent, which doctor does not check` (expected, exit `0`); with `CI=true`, `agents` is omitted completely.
- `e2e list` exits `0` and lists all 18 tests across `tests/e2e/smoke.e2e.ts`, `tests/e2e/search-and-filter.e2e.ts`, `tests/e2e/preview-and-specs.e2e.ts`, and `tests/e2e/compare-and-shortlist.e2e.ts` without starting a server or browser.
- If Chromium is missing (for example on a fresh Linux runner), install it for `@e2e-dev/web`'s pinned Playwright version:

```bash
npx --no-install e2e-web install chromium --with-deps
```

For repo-wide static integrity (HTML script check, `catalog.json` 134/134 ready, Vite singlefile builds, TypeScript check):

```powershell
npm run typecheck
npm run verify
```

## Drive

### 1. Deterministic E2E suite (zero-model, default)

```powershell
# Full 18-test suite (strict-cache, zero model calls)
npx --no-install e2e run --strict-cache
# Equivalent npm script:
npm run test:e2e

# Fast smoke subset (catalog load, 134 cards, desktop & mobile overflow, zero console/page errors)
npm run test:e2e:smoke

# Single spec or single test by line number while iterating
npx --no-install e2e run tests/e2e/compare-and-shortlist.e2e.ts:29 --action-timeout 5000 --retries 0 --strict-cache

# Verify exact CI parity (omits Antigravity ACP executor, workers=1, retries=1)
$env:CI = 'true'; npx --no-install e2e run --strict-cache; Remove-Item Env:CI
```

### 2. Live interactive session (`e2e mcp`)

When inspecting a UI defect or prototyping new locators against the live gallery:

1. Start/connect to `npx --no-install e2e mcp` and call `open_session { target: "chromium" }`.
2. `e2e.config.ts` starts `tests/e2e/serve-gallery.mjs` on a free loopback port automatically and returns its URL.
3. Prefer accessible handles verified against `index.html`:
   - Search box: `screen.getByLabel('搜索设计风格')`
   - Style grid and cards: `screen.getByRole('region', '设计风格卡片列表').getByRole('article')` filtered by `screen.getByRole('heading', '<Title> <slug>', { level: 2 })`
   - Live viewer modal: `screen.getByRole('dialog', '全屏实时活页体验')`
   - Multi-pane compare modal: `screen.getByRole('dialog', '多屏同屏实时对比')` and floating tray `screen.getByRole('region', '多屏对比托盘')`
   - `DESIGN.md` drawer: `screen.getByRole('dialog', 'DESIGN.md 规范阅读器')`
   - Shortlist drawer: `screen.getByRole('dialog', '收藏与筛选清单导出')`
4. Close the MCP session when finished so its static server shuts down cleanly.

Note on external network boundary: `tests/e2e/helpers.ts` (`stubExternalFonts`) stubs only third-party `https://fonts.googleapis.com/**` and `https://fonts.gstatic.com/**` with empty 200 responses so tests do not stall 10–30s on external font CDNs on restricted networks; every gallery and style asset is served live from `serve-gallery.mjs`.

## Evidence

- **Automatic failure traces**: `e2e.config.ts` sets `trace: 'retain-on-failure'`. On any failure, inspect `.e2e/results/<test-dir>/trace.md` and `.e2e/results/<test-dir>/attempt-1/screenshots/` before re-running.
- **Structured report**: `.e2e/report.json` (plus `.e2e/junit.xml` when run with `--reporter list,junit`).
- **Durable proof artifacts**: save explicit before/after proof traces and screenshots under `.e2e/proof/<feature>/` (gitignored, never removed by server teardown):

```powershell
npx --no-install e2e run tests/e2e/smoke.e2e.ts --strict-cache --trace on --output .e2e/proof/smoke
```

Proof standards:

- Drive the real UI controls (never mutate `localStorage` or DOM state directly to skip a flow).
- Confirm persistence across `browser.reload()` for stateful flows (shortlist stars and notes).
- Confirm zero `console.error`, `window` `error`, and `unhandledrejection` events alongside visual state.
- Run every new or modified test **twice consecutively** to rule out order dependence or flake.

## Explore / bug bash

Local exploratory runs use the Antigravity ACP executor (`agy acp --stdio --disable-telemetry`), active automatically when `CI` is unset. Verify `agy` is on `PATH` and signed in before running:

```powershell
# Run a single feature charter (see features/*.md for ready-to-use charters)
npx --no-install e2e explore "Starting at /, test search, multi-chip filtering, empty state, reset, density switcher, and light/dark theme toggle; report mismatched counts, broken resets, or clipped controls" --target chromium --max-steps 8 --output .e2e/bugbash/search-filter --reporter list,markdown

# Or explore only what the current branch changed relative to origin/main
npx --no-install e2e explore --changed-since origin/main --target chromium --output .e2e/bugbash/branch --reporter list,markdown
```

For a multi-charter bug bash:

1. Fan out the charters listed in `features/README.md`, each writing to its own `.e2e/bugbash/<slug>` output directory (every `e2e explore` run gets its own ephemeral port via `http://127.0.0.1:0`, so parallel explorers never collide).
2. Read `.e2e/bugbash/<slug>/summary.md` and verify every reported `issue` against its screenshot in `.e2e/bugbash/<slug>/results/`.
3. Reject explorer artifacts (e.g., `target="_blank"` links leaving the current tab unchanged, lazy-loaded offscreen images before scrolling, or external Google Fonts fallback).
4. Promote confirmed defects into deterministic regression tests under `tests/e2e/`.

## Cleanup

- **Automatic**: `e2e run`, `e2e explore`, and `e2e mcp` terminate the `tests/e2e/serve-gallery.mjs` process they spawned (the server calls `server.closeAllConnections()` on `SIGTERM`/`SIGINT`).
- **Manual server**: if you launched `node tests/e2e/serve-gallery.mjs --port 4173` directly, stop only that PID (`Stop-Process -Id <pid>` in PowerShell or `kill <pid>` on POSIX). Never kill all `node` processes by name.
- **Scratch vs. proof**: you may delete `.e2e/logs/`, `.e2e/results/`, and `.e2e/bugbash/` between runs. Never delete `.e2e/proof/` evidence you collected for verification, and never delete committed `.e2e/cache/` files.

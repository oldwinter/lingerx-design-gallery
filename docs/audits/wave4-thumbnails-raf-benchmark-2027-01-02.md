# LingerX Design Gallery — Wave 4 Benchmark Ledger: WebP Thumbnail Pipeline, Shared Offscreen RAF Pausing & Reduced-Motion Canvas Hooks

- **Date:** 2027-01-02
- **Repository:** `oldwinter/lingerx-design-gallery` (`v0.13.0`, 134 / 134 DESIGN.md landing pages)
- **Closes Wave 3 Backlog From:** `docs/audits/gallery-ux-perf-audit-2027-01-02.md` (**M7b** WebP card thumbnails, **H14** reduced-motion interactive canvas redraws, **H15** always-on offscreen/background RAF pausing)
- **Zero-Conflict Boundary:** Strictly disjoint from open PR #5 (`oldwinter/e2e-gallery-integration`); **0 overlapping files** (`package.json`, `package-lock.json`, `.gitignore`, `e2e.config.ts`, `tests/e2e/**`, `.agents/skills/**`, `.github/workflows/e2e.yml` untouched).
- **Constraint Respected:** Zero headless-browser batch storms or GPU workloads launched; all thumbnail generation uses already-installed `sharp@0.35.5` and all verification runs deterministically in Node.js + Vite + TypeScript.

---

## 1. WebP Grid Thumbnail Pipeline Benchmark (`#09` / `#35`)

### Configuration & Architecture
- **Generator:** `scripts/generate-thumbnails.mjs` (standalone ESM CLI + exported `generateThumbnailsForSlug` hook called automatically by `scripts/qa-style.mjs`).
- **Target Specs (`THUMB_RECIPE = v1:desktop=720x450:mobile=390x844:fit=cover:q=80:e=5`):**
  - Desktop shots (`hero`, `poly`, `airlock`): **`1440×900` → `720×450`** (exact 16:10, 0.5× scale, WebP quality 80, effort 5) — matches `.card-stage` CSS display bounds (`338–788px` wide across 4/3/2-col desktop and mobile breakpoints) while remaining razor-sharp on high-density UI typography and ASCII canvas renders.
  - Mobile shot (`mobile`): **`780×1688` → `390×844`** (exact 0.5× scale, WebP quality 80, effort 5).
- **Full-Resolution Preservation & Additive Schema:**
  - All 536 full-resolution screenshots at `styles/<slug>/screenshots/{hero,poly,airlock,mobile}.webp` remain **100% untouched** and byte-identical.
  - `catalog.json` adds a backwards-compatible sibling `thumbs` object (`styles/<slug>/screenshots/thumbs/{hero,poly,airlock,mobile}.webp`) alongside untouched `screenshots`.
  - `index.html` resolves card media via `item.thumbs?.[key] || item.screenshots?.[key]` (with fallback to full-res if `thumbs` is absent), preserves `data-full-src` on card images/pills, updates intrinsic `width`/`height` attributes (`720×450` desktop / `390×844` mobile), and leaves fullscreen Live Viewer, 2–4 pane Compare, and external links pointing to live `./styles/<slug>/index.html`.
- **Deterministic Zero-Flake Freshness Enforcement (`scripts/verify.mjs`):**
  - Uses SHA-256 content-hash manifest `scripts/thumbnails-manifest.json` (`recipe`, `srcSha256`, `thumbSha256`, `width`, `height`) rather than git-checkout-fragile `mtime` comparisons or SIMD-sensitive cross-OS WebP re-encoding.
  - Enforces 1:1 coverage across all 536 shots, `RIFF:WEBP` magic bytes, `sharp.metadata()` exact `width×height`, `thumbBytes < srcBytes`, and exact `srcSha256` / `thumbSha256` freshness on both Windows 11 and Ubuntu CI.

### Exact Before / After Byte Ledger (All 134 Styles · 536 Shots)

| Workload / Shot Type | Baseline Full-Res (Bytes) | Baseline (MB) | Wave 4 Thumbs (Bytes) | Wave 4 (MB) | Exact Savings (Bytes) | Reduction |
|---|---:|---:|---:|---:|---:|---:|
| **All 536 gallery images (`hero+poly+airlock+mobile`)** | **44,192,646** | **42.145 MB** | **14,135,954** | **13.481 MB** | **-30,056,692 B** | **-68.01%** |
| **All 134 `hero` grid cards** | **10,905,088** | **10.400 MB** | **3,387,450** | **3.231 MB** | **-7,517,638 B** | **-68.94%** |
| First-screen 6 eager cards (`fetchpriority="high"`) | 496,934 | 0.474 MB | 157,906 | 0.151 MB | -339,028 B | **-68.22%** |
| First-screen 12-card grid (3×4 / 4×3 initial browse) | 1,002,382 | 0.956 MB | 318,884 | 0.304 MB | -683,498 B | **-68.19%** |
| All 134 `poly` hover/switch shots | 10,030,250 | 9.566 MB | 3,076,482 | 2.934 MB | -6,953,768 B | **-69.33%** |
| All 134 `airlock` hover/switch shots | 11,205,118 | 10.686 MB | 3,313,906 | 3.160 MB | -7,891,212 B | **-70.43%** |
| All 134 `mobile` hover/switch shots | 12,052,190 | 11.494 MB | 4,358,116 | 4.156 MB | -7,694,074 B | **-63.84%** |

### Distribution Breakdown (`hero` Grid Cards, `n = 134`)

| Percentile / Stat | Baseline `hero.webp` (1440×900) | Wave 4 `thumbs/hero.webp` (720×450) | Delta |
|---|---:|---:|---:|
| Min | 35,982 B (`ysl`) | 10,020 B (`tesla`) | -72.15% |
| **Median (p50)** | **79,504 B** | **25,020 B** | **-68.53%** |
| Mean | 81,381 B | 25,279 B | -68.94% |
| **p95** | **113,006 B** | **34,250 B** | **-69.69%** |
| Max | 155,462 B (`midjourney`) | 52,584 B (`wired`) | -66.18% |

| Shot Type | Median Before → After | p95 Before → After |
|---|---|---|
| `poly` | 73,686 B → 22,624 B (-69.30%) | 95,612 B → 29,326 B (-69.33%) |
| `airlock` | 82,616 B → 24,740 B (-70.05%) | 106,190 B → 30,554 B (-71.23%) |
| `mobile` | 89,042 B → 32,456 B (-63.55%) | 113,264 B → 39,962 B (-64.72%) |

- **Generation speed (`node scripts/generate-thumbnails.mjs`):** 536 thumbnails generated from scratch in **10.02s** (`--check` incremental check: **0.08s**).

---

## 2. Shared Offscreen RAF Pausing & Reduced-Motion Canvas Hooks (`#47`)

### Shared Runtime Module (`src/shared/motion.ts` via `@shared/motion`)
Wired into `scripts/build-style.mjs` (`resolve.alias['@shared']`) and `tsconfig.json` (`paths['@shared/*']`, `include: ['styles/*/src', 'src']`) so Vite + `vite-plugin-singlefile` tree-shakes and inlines only the primitives each style uses (zero external scripts):

1. **`mountCanvasLoop(element, draw, options)`**:
   - **Offscreen pausing:** Observes target element via `IntersectionObserver` (`rootMargin: '80px', threshold: 0.01`) plus initial viewport rect check (`isInitiallyNearViewport`) so below-the-fold PolyStrata/Airlock canvases paint one static frame and schedule **0 RAF calls** until scrolled near view.
   - **Background tab / iframe pausing:** Listens to `document` `visibilitychange`, `window` `pagehide`, and `pageshow` — immediately calls `cancelAnimationFrame(rafId)` when hidden and resumes smoothly with clamped `dtMs <= 50ms` (eliminating multi-second phase jumps after tab switching).
   - **Strict `prefers-reduced-motion: reduce` zero-RAF mode + live `matchMedia('change')`:** Paints **1 synchronous static frame** (`elapsedMs: 0, dtMs: 0, isStatic: true`) with **0 `requestAnimationFrame` calls**; automatically repaints crisp static frames on `window.resize` (plus optional `ResizeObserver`) and on interactive `click`/`change`/`input` events inside the enclosing section without advancing animation time (`!isStatic` guard).
   - **Manual Pause/Play coordination:** Exposes `.setPaused(bool)` so user-initiated pauses truly cancel RAF and stay paused across offscreen/visibility transitions.
2. **`createVisibleInterval(element, callback, intervalMs)`**:
   - Suspends ambient `setInterval` telemetry tickers / rotating words / auto-carousels when hidden, scrolled offscreen, or under `prefers-reduced-motion: reduce`.
3. **`manageInfiniteTween(element, tween)`**:
   - Pauses infinite GSAP `repeat: -1` SVG/sticker tweens when hidden, scrolled offscreen, under `prefers-reduced-motion: reduce`, or manually locked (e.g., Privacy Airlock Air-Gap 0 B hard lock).

### Before / After Idle CPU & Motion Hardening Ledger (All 134 Styles)

| Metric | Before (Wave 3 Baseline) | After (Wave 4 Hardened) | Verification Proof |
|---|---:|---:|---|
| Styles hardened with `@shared/motion` | 0 / 134 (only `mckinsey` had local IO) | **134 / 134 (100%)** | Enforced permanently by `scripts/verify.mjs` |
| Continuous `requestAnimationFrame` loops managed by `mountCanvasLoop` | 0 / 283 (353 raw RAF call sites) | **283 / 283 (100%)** | 0 raw continuous RAF loops left; only 8 legitimate 1-shot layout/bar RAFs remain |
| Styles pausing RAF on `document.hidden` / `visibilitychange` | **0 / 134** | **134 / 134 (100%)** | Runtime proof + static guard |
| Styles pausing below-fold canvases via `IntersectionObserver` | **1 / 134** (`mckinsey`) | **134 / 134 (100%)** | Runtime proof + static guard |
| Styles scheduling 0 RAF on initial load under `prefers-reduced-motion: reduce` | 123 / 134 (11 styles fired 1 initial RAF) | **134 / 134 (100%)** | Fixed `airbnb`, `figma`, `ghost`, `gitbook`, `meta`, `mintlify`, `monday`, `mongodb`, `theverge`, `voltagent`, `warp` |
| Styles redrawing canvases on `resize` & interactive controls under reduced motion | 4 / 134 | **134 / 134 (100%)** | Auto-redraw + synchronous GSAP state snap in `chase`, `deepseek`, `gitbook`, `mixpanel`, `monday`, `openai`, `oracle`, `perplexity`, `resend`, `snowflake`, `voltagent`, `x.ai` |
| Ambient `setInterval` timers paused offscreen & hidden (`createVisibleInterval`) | 0 / 13 | **13 / 13 across 11 styles** | `algolia`, `cohere`, `cursor`, `dribbble`, `huggingface`, `jenkins` (×2), `kraken`, `mintlify`, `replicate`, `revolut`, `superhuman` |
| Infinite GSAP `repeat: -1` tweens paused offscreen, hidden & Air-Gap locked (`manageInfiniteTween`) | 0 / 20 | **20 / 20 across 11 styles** | `chase` (×2), `docker` (×1, also fixed invalid `from:` key), `mckinsey` (×2, also fixed detached-SVG tween leak), `nike` (×1), `oracle` (×2), `runwayml` (×1), `sanity` (×2), `sentry` (×4), `sketch` (×1), `uber` (×2), `x.ai` (×2) |
| Manual Play/Pause & Air-Gap idle-spin bugs eliminated | 6 active 60fps spin bugs | **0 spin bugs** | Fixed `anthropic`, `bmw-m`, `elevenlabs`, `loom`, `spotify`, `svelte` Airlock SVG loop; unified `lamborghini`, `retool`, `snowflake`, `vodafone` |
| Singlefile HTML bundle overhead (all 134 styles) | 26,393,761 B | 26,824,240 B | **+3,213 B avg/style** (+3.1 KB raw / ~1.1 KB gz) |

### Full Inventory of All 134 Hardened Styles
- **Batch 1 (45 styles):** `1win`, `airbnb`, `airtable`, `algolia`, `aljazeera`, `anthropic`, `apple`, `arc`, `basecamp`, `binance`, `bitbucket`, `bmw`, `bmw-m`, `bugatti`, `cal`, `character`, `chase`, `circleci`, `claude`, `clay`, `clickhouse`, `cohere`, `coinbase`, `composio`, `cursor`, `databricks`, `deepseek`, `dell-1996`, `deloitte`, `dji`, `docker`, `dribbble`, `elevenlabs`, `expo`, `ferrari`, `figma`, `framer`, `gamma`, `gemini`, `ghost`, `gitbook`, `github`, `gitlab`, `hashicorp`, `hp`
- **Batch 2 (45 styles):** `huggingface`, `ibm`, `intercom`, `jenkins`, `jobright`, `kraken`, `lamborghini`, `langchain`, `linear.app`, `loom`, `lovable`, `mastercard`, `mckinsey`, `mercury`, `meta`, `midjourney`, `minimax`, `mintlify`, `miro`, `mistral.ai`, `mixpanel`, `monday`, `mongodb`, `mydealz`, `nerdwallet`, `netlify`, `nike`, `nintendo-2001`, `notion`, `nuxt`, `nvidia`, `ollama`, `openai`, `opencode.ai`, `oracle`, `oura`, `palantir`, `paypal`, `perplexity`, `pinterest`, `planetscale`, `playstation`, `posthog`, `prisma`, `ramp`
- **Batch 3 (44 styles):** `raycast`, `renault`, `replicate`, `replit`, `resend`, `retool`, `revolut`, `runwayml`, `sanity`, `sap`, `sentry`, `shopify`, `sketch`, `slack`, `snowflake`, `spacex`, `spotify`, `squareup`, `starbucks`, `storybook`, `stripe`, `suno`, `supabase`, `superhuman`, `svelte`, `tailwindcss`, `tesla`, `theverge`, `threads`, `todoist`, `together.ai`, `uber`, `v0`, `vercel`, `vite`, `vodafone`, `voltagent`, `warp`, `webflow`, `wired`, `wise`, `x.ai`, `ysl`, `zapier`

---

## 3. Build & Verification Speed Optimization (`scripts/build-style.mjs` + `scripts/verify.mjs`)

To keep full 134-style rebuilds and CI verification comfortably under the `<90s` target on both Windows 11 and Ubuntu CI:
- Switched `compileStyle()` in `scripts/build-style.mjs` to in-memory Vite `build.write: false` (eliminating 134 temporary directory write/delete cycles and Windows AV `EBUSY` locks; verified byte-identical singlefile HTML output).
- Added a bounded multi-process worker pool (`runStyleWorkerPool()`, capped at `min(6, availableParallelism)`) shared by `node scripts/build-style.mjs --all` and `npm run verify`.

| Command (Windows 11, 12 vCPU, Node v26.15.1) | Before Wave 4 | After Wave 4 | Speedup |
|---|---:|---:|---:|
| `npm run verify` (syntax + root audit + catalog + 536 thumbnails + 134 fresh Vite builds) | 125.2 s (sequential) | **16.8 s** | **7.45×** |
| `node scripts/build-style.mjs --all` (134 fresh Vite singlefile builds) | ~130 s | **16.0 s** | **8.1×** |
| `node scripts/generate-thumbnails.mjs` (536 WebP resizes via `sharp`) | n/a | **10.02 s** (check: **0.08 s**) | — |
| `npm run typecheck` (`tsc --noEmit` across all 134 styles + `src/shared/motion.ts`) | ~11.8 s | **~11 s** (0 errors) | — |

---

## 4. Runtime Proof & Verification Gate (`#68`)

1. **Deterministic `@shared/motion` Runtime Harness:** Executed transpiled `src/shared/motion.ts` against a DOM/IO/RAF/visibility harness verifying all 7 invariants:
   - `reduced-motion-0-raf-and-static-redraw-on-resize-and-click` (PASS — 0 RAF calls, synchronous frame 0, static redraw on `resize` and section `click`)
   - `below-fold-0-raf-until-visible` (PASS — 0 RAF scheduled while below viewport)
   - `visibilitychange-pause-and-clamped-dt-resume` (PASS — cancels active RAF on `document.hidden`, clamps `dtMs` on resume)
   - `intersection-observer-offscreen-pause` (PASS — cancels active RAF on scroll offscreen)
   - `manual-pause-preserved-across-visibility` (PASS — user pause survives offscreen/onscreen transitions)
   - `createVisibleInterval-offscreen-and-hidden-pause` (PASS)
   - `manageInfiniteTween-offscreen-and-airgap-pause` (PASS)
2. **Static & Build Gates Passed Locally on Windows 11:**
   - `for f in scripts/*.mjs: node --check` → PASS
   - `npm run typecheck` (`tsc --noEmit`) → PASS (0 diagnostics across all 134 styles + `src/shared/motion.ts`)
   - `node scripts/generate-thumbnails.mjs --check` → PASS (536/536 fresh, 0 stale)
   - `npm run verify` → PASS (`134/134 ready`, `536 WebP thumbnails & QA parity`, `134 fresh singlefile builds` in **16.8s**)
3. **Zero-Conflict Boundary Verified:** `git diff --name-only origin/main...HEAD` has **0** files in common with open PR #5 (`oldwinter/e2e-gallery-integration`).

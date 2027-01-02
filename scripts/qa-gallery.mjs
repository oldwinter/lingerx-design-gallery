#!/usr/bin/env node
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { launchChromium } from './qa-style.mjs';
import { isDirectRun } from './build-style.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const SUBPATH = '/lingerx-design-gallery';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.md': 'text/markdown; charset=utf-8',
};

function startSubpathServer() {
  const rootPrefix = REPO_ROOT.endsWith(path.sep) ? REPO_ROOT : REPO_ROOT + path.sep;
  return new Promise((resolve, reject) => {
    const server = http.createServer(async (req, res) => {
      try {
        const u = new URL(req.url || '/', 'http://127.0.0.1');
        if (u.pathname !== SUBPATH && !u.pathname.startsWith(`${SUBPATH}/`)) {
          res.writeHead(404);
          res.end('Outside simulated GitHub Pages subpath');
          return;
        }
        let decodedRel;
        try {
          decodedRel = decodeURIComponent(u.pathname.slice(SUBPATH.length));
        } catch {
          res.writeHead(400);
          res.end('Bad Request');
          return;
        }
        let rel = decodedRel.replace(/^\/+/, '');
        if (!rel || rel.endsWith('/')) rel += 'index.html';
        const full = path.resolve(REPO_ROOT, rel);
        if (full !== REPO_ROOT && !full.startsWith(rootPrefix)) {
          res.writeHead(403);
          res.end('Forbidden');
          return;
        }
        let st;
        try {
          st = await fs.stat(full);
        } catch {
          res.writeHead(404);
          res.end('Not Found');
          return;
        }
        const target = st.isDirectory() ? path.join(full, 'index.html') : full;
        let buf;
        try {
          buf = await fs.readFile(target);
        } catch (err) {
          if (err && err.code === 'ENOENT') {
            res.writeHead(404);
            res.end('Not Found');
            return;
          }
          throw err;
        }
        const ext = path.extname(target).toLowerCase();
        res.writeHead(200, {
          'Content-Type': MIME[ext] || 'application/octet-stream',
          'Cache-Control': 'no-store',
        });
        res.end(buf);
      } catch (e) {
        res.writeHead(500);
        res.end(String(e));
      }
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

export async function runGalleryQa({ updatePreview = false } = {}) {
  const catalogJson = JSON.parse(
    await fs.readFile(path.join(REPO_ROOT, 'catalog.json'), 'utf8')
  );
  const expectedTotal = catalogJson.totalCount;
  const expectedReady = catalogJson.readyCount;
  const { server, port } = await startSubpathServer();
  const baseUrl = `http://127.0.0.1:${port}${SUBPATH}/`;
  let browser = null;

  const consoleErrors = [];
  const pageErrors = [];
  const local404s = [];

  try {
    browser = await launchChromium();
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();

    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => pageErrors.push(e.message || String(e)));
    page.on('response', (r) => {
      if (r.url().startsWith(`http://127.0.0.1:${port}`) && r.status() >= 400) {
        local404s.push(`${r.status()} ${r.url()}`);
      }
    });

    await page.goto(baseUrl, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForSelector('.style-card');
    await page.waitForTimeout(500);

    const initial = await page.evaluate(() => ({
      totalCards: document.querySelectorAll('.style-card').length,
      readyCards: document.querySelectorAll('.card-stage').length,
      overflowPx: Math.max(0, Math.round(document.documentElement.scrollWidth - window.innerWidth)),
      progressText: document.getElementById('progressText')?.textContent?.trim(),
    }));

    // Capture crisp gallery-preview.webp only when explicitly requested
    if (updatePreview) {
      const previewPng = await page.screenshot({ type: 'png' });
      await sharp(previewPng)
        .webp({ quality: 86, effort: 4 })
        .toFile(path.join(REPO_ROOT, 'gallery-preview.webp'));
    }

    // 1. Test filter chip: ready only
    await page.click('.chip[data-filter="status"][data-val="ready"]');
    await page.waitForTimeout(150);
    const readyFilterCount = await page.locator('.style-card').count();

    // 2. Test 4-shot preview micro-switcher on first card
    const initialHeroSrc = await page.getAttribute('.style-card[data-slug="mckinsey"] .card-stage img', 'src');
    await page.click('.style-card[data-slug="mckinsey"] .shot-btn[data-shot-key="airlock"]');
    await page.waitForTimeout(250);
    const switchedShotSrc = await page.getAttribute('.style-card[data-slug="mckinsey"] .card-stage img', 'src');

    // 3. Test search
    await page.click('#resetFiltersBtn');
    await page.fill('#searchInput', 'kraken');
    await page.waitForTimeout(150);
    const searchCount = await page.locator('.style-card').count();
    await page.click('#searchClear');
    await page.waitForTimeout(150);

    // 4. Test Live Viewer modal + mobile toggle + keyboard next + DESIGN.md drawer
    await page.click('.style-card[data-slug="mckinsey"] button[data-open-viewer]');
    await page.waitForTimeout(600);
    const viewerTitle1 = await page.textContent('#viewerTitle');
    await page.click('#viewerMobileBtn');
    const isMobileFrame = await page.evaluate(() =>
      document.getElementById('viewerFrameWrap')?.classList.contains('is-mobile')
    );
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(450);
    const viewerTitle2 = await page.textContent('#viewerTitle');
    await page.click('#viewerDesignBtn');
    await page.waitForTimeout(350);
    const designTextLen = await page.evaluate(
      () => (document.getElementById('designDrawerContent')?.textContent || '').length
    );
    await page.click('#closeDesignDrawerBtn');
    await page.click('#viewerCloseBtn');
    await page.waitForTimeout(200);

    // 5. Test 2-pane Side-by-Side Compare mode
    await page.click('.style-card[data-slug="mckinsey"] button[data-toggle-compare]');
    await page.click('.style-card[data-slug="warp"] button[data-toggle-compare]');
    await page.waitForTimeout(150);
    await page.click('#openCompareModalBtn');
    await page.waitForTimeout(650);
    const comparePaneCount = await page.locator('#compareStage .compare-pane').count();
    await page.click('#compareMobileBtn');
    const compareIsMobile = await page.evaluate(() =>
      document.getElementById('compareStage')?.classList.contains('is-mobile')
    );
    await page.click('#compareCloseBtn');
    await page.click('#clearCompareBtn');

    // 6. Test Star Shortlist + localStorage + Drawer note
    await page.click('.style-card[data-slug="mckinsey"] .star-icon-btn');
    await page.click('.style-card[data-slug="kraken"] .star-icon-btn');
    await page.click('#openShortlistBtn');
    await page.waitForTimeout(200);
    await page.fill('textarea[data-note-slug="mckinsey"]', '咨询级高权威感，首推');
    const shortlistStoredCount = await page.evaluate(() => {
      const obj = JSON.parse(localStorage.getItem('lingerx_gallery_shortlist_v1') || '{}');
      return Object.keys(obj).length;
    });
    await page.click('#closeShortlistDrawerBtn');

    await ctx.close();

    // 7. Mobile viewport overflow check
    const mCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
    });
    const mPage = await mCtx.newPage();
    mPage.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(`[mobile] ${m.text()}`);
    });
    mPage.on('pageerror', (e) => pageErrors.push(`[mobile] ${e.message || String(e)}`));
    mPage.on('response', (r) => {
      if (r.url().startsWith(`http://127.0.0.1:${port}`) && r.status() >= 400) {
        local404s.push(`[mobile] ${r.status()} ${r.url()}`);
      }
    });
    await mPage.goto(baseUrl, { waitUntil: 'networkidle', timeout: 30000 });
    await mPage.waitForSelector('.style-card');
    await mPage.waitForTimeout(350);
    const mobileOverflowPx = await mPage.evaluate(() =>
      Math.max(0, Math.round(document.documentElement.scrollWidth - window.innerWidth))
    );
    await mCtx.close();

    const expectsThumbs = Boolean(catalogJson.items.find((i) => i.slug === 'mckinsey')?.thumbs);
    const checks = {
      initialTotalMatchesCatalog: initial.totalCards === expectedTotal,
      initialReadyMatchesCatalog: initial.readyCards === expectedReady,
      readyFilterMatchesCatalog: readyFilterCount === expectedReady,
      initialHeroUsesThumb: !expectsThumbs || Boolean(initialHeroSrc && initialHeroSrc.includes('screenshots/thumbs/hero.webp')),
      shotSwitchAirlock: Boolean(switchedShotSrc && switchedShotSrc.includes('airlock.webp')),
      shotSwitchUsesThumb: !expectsThumbs || Boolean(switchedShotSrc && switchedShotSrc.includes('screenshots/thumbs/airlock.webp')),
      searchKraken1: searchCount === 1,
      viewerStepped: Boolean(viewerTitle1 && viewerTitle2 && viewerTitle1 !== viewerTitle2),
      viewerMobileToggle: Boolean(isMobileFrame),
      designDrawerLoaded: designTextLen > 1000,
      compare2Panes: comparePaneCount === 2,
      compareMobileToggle: Boolean(compareIsMobile),
      shortlistPersisted2: shortlistStoredCount === 2,
      desktopOverflowZero: initial.overflowPx === 0,
      mobileOverflowZero: mobileOverflowPx === 0,
      zeroConsoleErrors: consoleErrors.length === 0,
      zeroPageErrors: pageErrors.length === 0,
      zeroLocal404s: local404s.length === 0,
    };

    const allPassed = Object.values(checks).every(Boolean);
    console.log(
      JSON.stringify(
        {
          passed: allPassed,
          simulatedUrl: baseUrl,
          initial,
          mobileOverflowPx,
          viewerTitle1,
          viewerTitle2,
          switchedShotSrc,
          designTextLen,
          checks,
          consoleErrors,
          pageErrors,
          local404s,
        },
        null,
        2
      )
    );

    if (!allPassed) process.exit(1);
  } finally {
    if (browser) await browser.close().catch(() => {});
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(() => resolve()));
  }
}

if (isDirectRun(import.meta.url)) {
  const updatePreview = process.argv.includes('--update-preview');
  runGalleryQa({ updatePreview }).catch((err) => {
    console.error('[qa-gallery] ERROR:', err);
    process.exit(1);
  });
}

#!/usr/bin/env node
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { buildStyle, countExternalScripts, isDirectRun, normalizeLf, syncDesignMd, validateSlug } from './build-style.mjs';
import { generateThumbnailsForSlug } from './generate-thumbnails.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.md': 'text/markdown; charset=utf-8',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

export async function findChromiumExecutable() {
  const roots = [
    process.env.PLAYWRIGHT_BROWSERS_PATH,
    process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'ms-playwright') : null,
    path.join(os.homedir(), '.cache', 'ms-playwright'),
  ].filter(Boolean);

  const candidates = [];
  for (const root of roots) {
    let entries = [];
    try {
      entries = await fs.readdir(root, { withFileTypes: true });
    } catch {
      continue;
    }
    const chromiumDirs = entries
      .filter((e) => e.isDirectory() && /^(?:chromium|chromium_headless_shell)-\d+$/.test(e.name))
      .map((e) => ({ name: e.name, num: Number(e.name.split('-')[1]) || 0 }))
      .sort((a, b) => b.num - a.num);

    for (const dir of chromiumDirs) {
      const possible = [
        path.join(root, dir.name, 'chrome-win', 'chrome.exe'),
        path.join(root, dir.name, 'chrome-win64', 'chrome.exe'),
        path.join(root, dir.name, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe'),
        path.join(root, dir.name, 'chrome-linux', 'chrome'),
        path.join(root, dir.name, 'chrome-linux', 'headless_shell'),
        path.join(root, dir.name, 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'),
        path.join(root, dir.name, 'chrome-mac-arm64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing'),
      ];
      for (const p of possible) {
        try {
          await fs.access(p);
          candidates.push(p);
        } catch {
          // continue
        }
      }
    }
  }
  return candidates[0] || undefined;
}

export async function launchChromium() {
  try {
    return await chromium.launch({ headless: true });
  } catch (err) {
    const executablePath = await findChromiumExecutable();
    if (!executablePath) throw err;
    return await chromium.launch({ headless: true, executablePath });
  }
}

export function startStaticServer(rootDir) {
  const resolvedRoot = path.resolve(rootDir);
  const rootPrefix = resolvedRoot.endsWith(path.sep) ? resolvedRoot : resolvedRoot + path.sep;
  return new Promise((resolve, reject) => {
    const server = http.createServer(async (req, res) => {
      try {
        const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
        let decodedPath;
        try {
          decodedPath = decodeURIComponent(reqUrl.pathname);
        } catch {
          res.writeHead(400);
          res.end('Bad Request');
          return;
        }
        let relPath = decodedPath.replace(/^\/+/, '');
        if (!relPath || relPath.endsWith('/')) relPath += 'index.html';
        const fullPath = path.resolve(resolvedRoot, relPath);
        if (fullPath !== resolvedRoot && !fullPath.startsWith(rootPrefix)) {
          res.writeHead(403);
          res.end('Forbidden');
          return;
        }
        let stat;
        try {
          stat = await fs.stat(fullPath);
        } catch {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        const target = stat.isDirectory() ? path.join(fullPath, 'index.html') : fullPath;
        let data;
        try {
          data = await fs.readFile(target);
        } catch (err) {
          if (err && err.code === 'ENOENT') {
            res.writeHead(404);
            res.end('Not found');
            return;
          }
          throw err;
        }
        const ext = path.extname(target).toLowerCase();
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          'Cache-Control': 'no-store',
        });
        res.end(data);
      } catch (e) {
        res.writeHead(500);
        res.end(String(e));
      }
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function saveWebp(pngBuffer, destPath) {
  await fs.mkdir(path.dirname(destPath), { recursive: true });
  await sharp(pngBuffer).webp({ quality: 86, effort: 4 }).toFile(destPath);
}

async function waitForPageReady(page) {
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((r) => setTimeout(r, 2500)),
      ]);
    }
  });
  await page.waitForTimeout(750);
}

async function scrollToSectionOrRatio(page, selectors, ratio) {
  const y = await page.evaluate(
    ({ selectors, ratio }) => {
      for (const sel of selectors) {
        const el = document.querySelector(sel);
        if (el) {
          const rect = el.getBoundingClientRect();
          const absY = Math.max(0, window.scrollY + rect.top - 72);
          return absY;
        }
      }
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      return Math.round(maxScroll * ratio);
    },
    { selectors, ratio }
  );
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
  await page.waitForTimeout(650);
}

export async function qaStyle(slug, { skipBuild = false } = {}) {
  if (!slug) {
    throw new Error('Usage: node scripts/qa-style.mjs <slug> [--skip-build]');
  }

  const styleDir = validateSlug(slug);
  const htmlPath = path.join(styleDir, 'index.html');
  const screenshotsDir = path.join(styleDir, 'screenshots');

  if (!skipBuild) {
    await buildStyle(slug);
  } else {
    await syncDesignMd(slug);
    await fs.access(htmlPath);
  }

  const html = normalizeLf(await fs.readFile(htmlPath, 'utf8'));
  const htmlBytes = Buffer.byteLength(html, 'utf8');
  const { count: externalScriptCount } = countExternalScripts(html);

  const { server, port } = await startStaticServer(styleDir);
  const baseUrl = `http://127.0.0.1:${port}/index.html`;
  let browser = null;

  const consoleErrorMessages = [];
  const pageErrorMessages = [];
  const local404Urls = [];

  try {
    browser = await launchChromium();
    // 1. Desktop 1440x900 pass
    const desktopCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    });
    const page = await desktopCtx.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrorMessages.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrorMessages.push(err.message || String(err));
    });
    page.on('response', (res) => {
      const url = res.url();
      if (url.startsWith(`http://127.0.0.1:${port}`) && res.status() >= 400) {
        local404Urls.push(`${res.status()} ${url}`);
      }
    });

    await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await waitForPageReady(page);

    const heroMetrics = await page.evaluate(() => {
      const h1 = document.querySelector('h1');
      const heroSec = document.querySelector('main section, section, header + *');
      const h1Op = h1 ? parseFloat(getComputedStyle(h1).opacity || '1') : 1;
      const secOp = heroSec ? parseFloat(getComputedStyle(heroSec).opacity || '1') : 1;
      const bodyOp = parseFloat(getComputedStyle(document.body).opacity || '1');
      const heroOpacity = Math.min(h1Op, secOp, bodyOp);
      const desktopOverflowPx = Math.max(
        0,
        Math.round(document.documentElement.scrollWidth - window.innerWidth)
      );
      return { heroOpacity, desktopOverflowPx };
    });

    const heroPng = await page.screenshot({ type: 'png' });
    await saveWebp(heroPng, path.join(screenshotsDir, 'hero.webp'));

    // Progressive scroll to trigger ScrollTriggers across the full document
    const docHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let pos = 0; pos <= docHeight; pos += 650) {
      await page.evaluate((y) => window.scrollTo(0, y), pos);
      await page.waitForTimeout(120);
    }
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(400);

    const stuckSections = await page.evaluate(() => {
      const secs = Array.from(document.querySelectorAll('main > section, section'));
      const stuck = [];
      for (const s of secs) {
        const style = getComputedStyle(s);
        if (style.display === 'none' || style.visibility === 'hidden') continue;
        const rect = s.getBoundingClientRect();
        if (rect.height < 80) continue;
        const op = parseFloat(style.opacity || '1');
        if (op < 0.1) {
          stuck.push(s.id || s.className || 'section');
        }
      }
      return stuck;
    });

    // PolyStrata screenshot
    await scrollToSectionOrRatio(
      page,
      ['#polystrata', '[id*="polystrata" i]', '[id*="poly" i]', '[data-section="polystrata"]'],
      0.28
    );
    const polyPng = await page.screenshot({ type: 'png' });
    await saveWebp(polyPng, path.join(screenshotsDir, 'poly.webp'));

    // Privacy Airlock screenshot
    await scrollToSectionOrRatio(
      page,
      ['#airlock', '[id*="airlock" i]', '[id*="privacy" i]', '[data-section="airlock"]'],
      0.52
    );
    const airlockPng = await page.screenshot({ type: 'png' });
    await saveWebp(airlockPng, path.join(screenshotsDir, 'airlock.webp'));

    await desktopCtx.close();

    // 2. Mobile 390x844 pass
    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const mPage = await mobileCtx.newPage();
    mPage.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrorMessages.push(`[mobile] ${msg.text()}`);
      }
    });
    mPage.on('pageerror', (err) => {
      pageErrorMessages.push(`[mobile] ${err.message || String(err)}`);
    });
    mPage.on('response', (res) => {
      const url = res.url();
      if (url.startsWith(`http://127.0.0.1:${port}`) && res.status() >= 400) {
        local404Urls.push(`[mobile] ${res.status()} ${url}`);
      }
    });

    await mPage.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await waitForPageReady(mPage);

    const mobileOverflowPx = await mPage.evaluate(() =>
      Math.max(0, Math.round(document.documentElement.scrollWidth - window.innerWidth))
    );

    const mobilePng = await mPage.screenshot({ type: 'png' });
    await saveWebp(mobilePng, path.join(screenshotsDir, 'mobile.webp'));
    await mobileCtx.close();

    // Keep grid thumbnails & freshness manifest synchronized with fresh screenshots
    await generateThumbnailsForSlug(slug, { force: true, saveManifest: true });

    const passed =
      externalScriptCount === 0 &&
      consoleErrorMessages.length === 0 &&
      pageErrorMessages.length === 0 &&
      local404Urls.length === 0 &&
      heroMetrics.desktopOverflowPx <= 0 &&
      mobileOverflowPx <= 0 &&
      heroMetrics.heroOpacity >= 0.9 &&
      stuckSections.length === 0;

    const qaReport = {
      slug,
      passed,
      htmlBytes,
      externalScriptCount,
      consoleErrors: consoleErrorMessages.length,
      pageErrors: pageErrorMessages.length,
      local404s: local404Urls.length,
      desktopOverflowPx: heroMetrics.desktopOverflowPx,
      mobileOverflowPx,
      heroOpacity: Number(heroMetrics.heroOpacity.toFixed(2)),
      stuckSectionCount: stuckSections.length,
      stuckSections,
      consoleErrorMessages,
      pageErrorMessages,
      local404Urls,
      screenshots: {
        hero: `styles/${slug}/screenshots/hero.webp`,
        poly: `styles/${slug}/screenshots/poly.webp`,
        airlock: `styles/${slug}/screenshots/airlock.webp`,
        mobile: `styles/${slug}/screenshots/mobile.webp`,
      },
      verifiedAt: new Date().toISOString(),
    };

    await fs.writeFile(
      path.join(styleDir, 'qa.json'),
      JSON.stringify(qaReport, null, 2) + '\n',
      'utf8'
    );

    const tag = passed ? 'PASS' : 'FAIL';
    console.log(
      `[qa-style] ${tag} ${slug}: bytes=${(htmlBytes / 1024).toFixed(1)}KB consoleErr=${qaReport.consoleErrors} pageErr=${qaReport.pageErrors} local404=${qaReport.local404s} overflow=${qaReport.desktopOverflowPx}/${qaReport.mobileOverflowPx} heroOp=${qaReport.heroOpacity} stuck=${qaReport.stuckSectionCount}`
    );

    if (!passed) {
      if (consoleErrorMessages.length) console.error('  consoleErrors:', consoleErrorMessages);
      if (pageErrorMessages.length) console.error('  pageErrors:', pageErrorMessages);
      if (local404Urls.length) console.error('  local404s:', local404Urls);
      if (stuckSections.length) console.error('  stuckSections:', stuckSections);
    }

    return qaReport;
  } finally {
    if (browser) await browser.close().catch(() => {});
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(() => resolve()));
  }
}

if (isDirectRun(import.meta.url)) {
  const args = process.argv.slice(2);
  const slug = args.find((a) => !a.startsWith('--'));
  const skipBuild = args.includes('--skip-build');
  qaStyle(slug, { skipBuild })
    .then((report) => {
      if (!report.passed) process.exit(1);
    })
    .catch((err) => {
      console.error(`[qa-style] ERROR: ${err.message}`);
      process.exit(1);
    });
}

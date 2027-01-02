#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import {
  auditBuiltHtml,
  isDirectRun,
  normalizeLf,
  runStyleWorkerPool,
} from './build-style.mjs';
import {
  MANIFEST_ABS_PATH,
  MANIFEST_REL_PATH,
  SHOT_KEYS,
  THUMB_RECIPE,
  THUMB_SPECS,
  getSourceRelPath,
  getThumbRelPath,
} from './generate-thumbnails.mjs';
import { CATEGORY_MAP, DISPLAY_TITLE_OVERRIDES } from './rebuild-catalog.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const DESIGN_MDS_DIR = path.join(REPO_ROOT, 'design-mds');
const STYLES_DIR = path.join(REPO_ROOT, 'styles');
const SCRIPTS_DIR = path.join(REPO_ROOT, 'scripts');

const VALID_POLARITIES = new Set(['light', 'dark', 'dual']);
const VALID_RADII = new Set(['sharp', 'tight', 'rounded', 'pill']);
const VALID_CATEGORIES = new Set([
  'ai-dev',
  'editorial',
  'fintech',
  'hardware-auto',
  'consumer',
  'enterprise',
  'retro',
]);
const VALID_HUES = new Set(['blue', 'orange-red', 'green-teal', 'purple', 'neutral', 'amber-gold']);
const HEX_COLOR_RE = /^#[0-9a-f]{6}$/;
const PINNED_ED25519 = 'a567f3d300e29dcfae274629069c93f36d3f33f96fb941ef67596518fb151f2c';

function compareCodePoint(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

async function runPool(items, concurrency, worker) {
  const limit = Math.max(1, Math.min(concurrency, items.length || 1));
  let idx = 0;
  const runners = Array.from({ length: limit }, async () => {
    while (idx < items.length) {
      const current = items[idx++];
      await worker(current);
    }
  });
  await Promise.all(runners);
}

async function isNonEmptyFile(relPath) {
  if (typeof relPath !== 'string' || !relPath) return false;
  const fullPath = path.resolve(REPO_ROOT, relPath);
  if (!fullPath.startsWith(REPO_ROOT + path.sep)) {
    return false;
  }
  try {
    const stat = await fs.stat(fullPath);
    return stat.isFile() && stat.size > 0;
  } catch {
    return false;
  }
}

async function isValidWebp(relPath) {
  if (typeof relPath !== 'string' || !relPath) return false;
  const fullPath = path.resolve(REPO_ROOT, relPath);
  if (!fullPath.startsWith(REPO_ROOT + path.sep)) return false;
  let fh;
  try {
    fh = await fs.open(fullPath, 'r');
    const buf = Buffer.alloc(12);
    const { bytesRead } = await fh.read(buf, 0, 12, 0);
    if (bytesRead < 12) return false;
    return buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
  } catch {
    return false;
  } finally {
    if (fh) await fh.close().catch(() => {});
  }
}

async function collectFiles(dir, ext) {
  const out = [];
  const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      out.push(...(await collectFiles(full, ext)));
    } else if (ent.name.endsWith(ext)) {
      out.push(full);
    }
  }
  return out;
}

async function verifyScriptsSyntax(errors) {
  const entries = await fs.readdir(SCRIPTS_DIR, { withFileTypes: true });
  const mjsFiles = entries
    .filter((e) => e.isFile() && e.name.endsWith('.mjs'))
    .map((e) => e.name)
    .sort(compareCodePoint);
  for (const file of mjsFiles) {
    const full = path.join(SCRIPTS_DIR, file);
    try {
      execFileSync(process.execPath, ['--check', full], { stdio: 'pipe' });
    } catch (err) {
      const detail = err.stderr ? String(err.stderr).trim() : err.message;
      errors.push(`scripts/${file}: syntax check failed (${detail})`);
    }
  }
}

async function verifyRootGallery(errors) {
  const indexPath = path.join(REPO_ROOT, 'index.html');
  let html;
  try {
    html = await fs.readFile(indexPath, 'utf8');
  } catch (err) {
    errors.push(`root index.html unreadable: ${err.message}`);
    return;
  }
  if (!html.trim()) {
    errors.push('root index.html is empty');
    return;
  }

  for (const issue of auditBuiltHtml(html, { isRoot: true })) {
    errors.push(`root index.html ${issue}`);
  }

  const inlineScripts = [...html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
  if (inlineScripts.length === 0) {
    errors.push('root index.html contains no inline <script> block');
    return;
  }
  for (let i = 0; i < inlineScripts.length; i++) {
    try {
      new vm.Script(inlineScripts[i][1], { filename: `index.html#script-${i}` });
    } catch (err) {
      errors.push(`root index.html inline script #${i} syntax error: ${err.message}`);
    }
  }

  if (!(await isValidWebp('gallery-preview.webp'))) {
    errors.push('gallery-preview.webp is missing or not a valid RIFF/WEBP image');
  }
}

function verifyBuiltStyleContent(html, slug, errors) {
  for (const issue of auditBuiltHtml(html, { isRoot: false })) {
    errors.push(`${slug}: committed index.html ${issue}`);
  }

  const requiredSnippets = [
    { label: 'version 0.13.0', test: (h) => h.includes('0.13.0') },
    { label: 'install.sh URL', test: (h) => h.includes('lingerx.oldwinter.top/install.sh') },
    { label: 'install.ps1 URL', test: (h) => h.includes('lingerx.oldwinter.top/install.ps1') },
    { label: 'pinned Ed25519 pubkey', test: (h) => h.includes(PINNED_ED25519) },
    { label: 'Modified Apache 2.0 license', test: (h) => /Modified Apache 2\.0/i.test(h) },
    { label: 'SIMPLEX AI TECHNOLOGIES attribution', test: (h) => /SIMPLEX\s+AI\s+TECHNOLOGIES/i.test(h) },
    { label: 'awesome-design-md attribution', test: (h) => /awesome-design-md/i.test(h) },
  ];
  for (const req of requiredSnippets) {
    if (!req.test(html)) {
      errors.push(`${slug}: committed index.html missing required ${req.label}`);
    }
  }

  for (const anchor of ['polystrata', 'airlock', 'benchmarks', 'install']) {
    const idRe = new RegExp(`(?:\\s|^)id\\s*=\\s*["']${anchor}["']`, 'i');
    // Also permit dynamically mounted client-rendered styles (e.g., mintlify) that inject id="..." from script
    if (!idRe.test(html)) {
      errors.push(`${slug}: committed index.html missing interactive section anchor #${anchor}`);
    }
  }
}

async function verifyStyleSourceGuards(slug, errors) {
  const srcDir = path.join(STYLES_DIR, slug, 'src');

  // Disallow orphaned per-style src/tsconfig.json that shadows root tsconfig.json
  const nestedTsconfig = path.join(srcDir, 'tsconfig.json');
  try {
    await fs.access(nestedTsconfig);
    errors.push(`${slug}: stray styles/${slug}/src/tsconfig.json should be removed (root tsconfig.json covers styles/*/src)`);
  } catch {
    // Expected absent
  }

  // Guard against overflow-x: hidden on html/body breaking position: sticky
  const cssFiles = await collectFiles(srcDir, '.css');
  let combinedCss = '';
  for (const f of cssFiles) {
    combinedCss += '\n' + (await fs.readFile(f, 'utf8'));
  }
  const hasSticky = /position\s*:\s*sticky\b/.test(combinedCss);
  if (hasSticky) {
    // Match top-level html or body blocks (excluding comments)
    const cssNoComments = combinedCss.replace(/\/\*[\s\S]*?\*\//g, '');
    const htmlBodyBlocks = [...cssNoComments.matchAll(/(?:^|[}\s,])(?:html|body)(?:\s*,\s*(?:html|body))*\s*\{([^}]*)\}/gm)];
    for (const m of htmlBodyBlocks) {
      if (/overflow-x\s*:\s*hidden\b/.test(m[1])) {
        errors.push(`${slug}: html/body uses overflow-x: hidden with position: sticky (use overflow-x: clip instead)`);
        break;
      }
    }
  }

  // Guard against ScrollTrigger gsap.from(..., { opacity: 0 }) trapping cards invisible
  // and verify animated canvases / infinite GSAP tweens use @shared/motion lifecycle hooks
  const tsFiles = await collectFiles(srcDir, '.ts');
  let styleHasCanvas = false;
  let styleUsesSharedMotion = false;
  for (const f of tsFiles) {
    if (path.basename(f) === 'vite.config.ts') continue;
    const src = await fs.readFile(f, 'utf8');
    const rel = path.relative(REPO_ROOT, f).replace(/\\/g, '/');
    if (src.includes('@shared/motion')) styleUsesSharedMotion = true;
    if (src.includes('.getContext(')) styleHasCanvas = true;

    // Inspect each gsap.from(...) call body up to its closing brace
    const calls = [...src.matchAll(/gsap\.from\([^,]+,\s*\{([\s\S]*?)\}\s*\)/g)];
    for (const m of calls) {
      const body = m[1];
      if (/scrollTrigger\s*:/.test(body) && /\bopacity\s*:\s*0(?:\s*,|\s*$|\s*\})/m.test(body)) {
        errors.push(`${slug}: ${rel} uses gsap.from(..., { opacity: 0, scrollTrigger }) — use opacity >= 0.9 to avoid stuck invisible elements`);
        break;
      }
    }

    // Disallow unmanaged infinite GSAP tweens (must use manageInfiniteTween from @shared/motion)
    if (/\brepeat\s*:\s*-1\b/.test(src) && !src.includes('manageInfiniteTween')) {
      errors.push(`${slug}: ${rel} uses GSAP repeat: -1 without manageInfiniteTween from @shared/motion`);
    }

    // Disallow raw continuous RAF loops in canvas files (must use mountCanvasLoop from @shared/motion)
    if (src.includes('.getContext(') && /\brequestAnimationFrame\s*\(\s*[A-Za-z_$][\w$]*\s*\)/.test(src)) {
      errors.push(`${slug}: ${rel} uses raw requestAnimationFrame loop in a canvas module — use mountCanvasLoop from @shared/motion`);
    }
  }
  if (styleHasCanvas && !styleUsesSharedMotion) {
    errors.push(`${slug}: canvas module does not import @shared/motion offscreen/reduced-motion lifecycle hooks`);
  }
}

async function verifyCatalogAndAssets(errors) {
  const pkg = JSON.parse(await fs.readFile(path.join(REPO_ROOT, 'package.json'), 'utf8'));

  const designEntries = await fs.readdir(DESIGN_MDS_DIR, { withFileTypes: true });
  const designSlugs = [];
  for (const entry of designEntries) {
    if (!entry.isDirectory()) continue;
    if (await isNonEmptyFile(path.join('design-mds', entry.name, 'DESIGN.md'))) {
      designSlugs.push(entry.name);
    } else {
      errors.push(`design-mds/${entry.name}/DESIGN.md missing or empty`);
    }
  }
  designSlugs.sort(compareCodePoint);
  const designSlugSet = new Set(designSlugs);

  // Verify rebuild-catalog.mjs lookup maps stay in 1:1 parity with design-mds/
  for (const mapName of ['CATEGORY_MAP', 'DISPLAY_TITLE_OVERRIDES']) {
    const mapObj = mapName === 'CATEGORY_MAP' ? CATEGORY_MAP : DISPLAY_TITLE_OVERRIDES;
    for (const key of Object.keys(mapObj)) {
      if (!designSlugSet.has(key)) {
        errors.push(`scripts/rebuild-catalog.mjs ${mapName} has unknown slug "${key}"`);
      }
    }
    for (const slug of designSlugs) {
      if (!Object.prototype.hasOwnProperty.call(mapObj, slug)) {
        errors.push(`scripts/rebuild-catalog.mjs ${mapName} missing slug "${slug}"`);
      }
    }
  }

  const styleEntries = await fs.readdir(STYLES_DIR, { withFileTypes: true });
  const styleSlugs = styleEntries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort(compareCodePoint);

  for (const slug of styleSlugs) {
    if (!designSlugSet.has(slug)) {
      errors.push(`styles/${slug} has no matching design-mds/${slug}/DESIGN.md`);
    }
  }

  let catalog;
  try {
    catalog = JSON.parse(await fs.readFile(path.join(REPO_ROOT, 'catalog.json'), 'utf8'));
  } catch (err) {
    errors.push(`catalog.json invalid JSON: ${err.message}`);
    return { totalCount: 0, readyCount: 0, buildSlugs: [] };
  }

  if (catalog.version !== pkg.version) {
    errors.push(`catalog.json version="${catalog.version}" != package.json version="${pkg.version}"`);
  }

  if (!Array.isArray(catalog.items)) {
    errors.push('catalog.json items must be an array');
    return { totalCount: 0, readyCount: 0, buildSlugs: [] };
  }

  const seenSlugs = new Set();
  const seenOrders = new Map();
  for (const item of catalog.items) {
    if (!item || typeof item.slug !== 'string' || !item.slug) {
      errors.push('catalog.json contains item without valid slug');
      continue;
    }
    if (seenSlugs.has(item.slug)) {
      errors.push(`catalog.json duplicate slug: ${item.slug}`);
    }
    seenSlugs.add(item.slug);
    if (!designSlugSet.has(item.slug)) {
      errors.push(`catalog.json references unknown slug: ${item.slug}`);
    }

    // Enum & schema contract checks
    if (!VALID_POLARITIES.has(item.polarity)) {
      errors.push(`catalog.json ${item.slug}: invalid polarity "${item.polarity}"`);
    }
    if (!VALID_RADII.has(item.radius)) {
      errors.push(`catalog.json ${item.slug}: invalid radius "${item.radius}"`);
    }
    if (!VALID_CATEGORIES.has(item.category)) {
      errors.push(`catalog.json ${item.slug}: invalid category "${item.category}"`);
    }
    if (!VALID_HUES.has(item.hue)) {
      errors.push(`catalog.json ${item.slug}: invalid hue "${item.hue}"`);
    }
    if (!Array.isArray(item.palette) || item.palette.length < 3 || item.palette.length > 5) {
      errors.push(`catalog.json ${item.slug}: palette must have 3-5 colors (got ${item.palette?.length})`);
    } else if (item.palette.some((hex) => typeof hex !== 'string' || !HEX_COLOR_RE.test(hex))) {
      errors.push(`catalog.json ${item.slug}: palette contains invalid hex color(s): ${JSON.stringify(item.palette)}`);
    }
    if (!Array.isArray(item.fonts) || item.fonts.length === 0) {
      errors.push(`catalog.json ${item.slug}: fonts must be a non-empty array`);
    }
    if (typeof item.title !== 'string' || !item.title.trim()) {
      errors.push(`catalog.json ${item.slug}: missing title`);
    }
    if (typeof item.summary !== 'string' || !item.summary.trim()) {
      errors.push(`catalog.json ${item.slug}: missing summary`);
    }
    if (typeof item.order === 'number') {
      if (seenOrders.has(item.order)) {
        errors.push(`catalog.json duplicate order=${item.order} on "${seenOrders.get(item.order)}" and "${item.slug}"`);
      } else {
        seenOrders.set(item.order, item.slug);
      }
    }
  }

  for (const slug of designSlugs) {
    if (!seenSlugs.has(slug)) {
      errors.push(`catalog.json missing slug from design-mds/: ${slug}`);
    }
  }

  const readyItems = catalog.items.filter((item) => item.status === 'ready');
  const queuedItems = catalog.items.filter((item) => item.status !== 'ready');
  if (catalog.totalCount !== catalog.items.length) {
    errors.push(`catalog.json totalCount=${catalog.totalCount} != items.length=${catalog.items.length}`);
  }
  if (catalog.readyCount !== readyItems.length) {
    errors.push(`catalog.json readyCount=${catalog.readyCount} != actual ready=${readyItems.length}`);
  }
  if (catalog.queuedCount !== queuedItems.length) {
    errors.push(`catalog.json queuedCount=${catalog.queuedCount} != actual queued=${queuedItems.length}`);
  }

  for (const item of readyItems) {
    const slug = item.slug;

    // Mandatory fields — NEVER silently drop falsy entries with .filter(Boolean)
    const expectedIndexUrl = `styles/${slug}/index.html`;
    const expectedDesignUrl = `styles/${slug}/DESIGN.md`;
    if (item.indexUrl !== expectedIndexUrl) {
      errors.push(`${slug}: catalog indexUrl="${item.indexUrl}" (expected "${expectedIndexUrl}")`);
    }
    if (item.designMdUrl !== expectedDesignUrl) {
      errors.push(`${slug}: catalog designMdUrl="${item.designMdUrl}" (expected "${expectedDesignUrl}")`);
    }

    const shotKeys = ['hero', 'poly', 'airlock', 'mobile'];
    for (const key of shotKeys) {
      const expectedShot = `styles/${slug}/screenshots/${key}.webp`;
      const actualShot = item.screenshots?.[key];
      if (actualShot !== expectedShot) {
        errors.push(`${slug}: catalog screenshots.${key}="${actualShot}" (expected "${expectedShot}")`);
      } else if (!(await isValidWebp(actualShot))) {
        errors.push(`${slug}: invalid or missing WebP screenshot ${actualShot}`);
      }

      const expectedThumb = getThumbRelPath(slug, key);
      const actualThumb = item.thumbs?.[key];
      if (actualThumb !== expectedThumb) {
        errors.push(`${slug}: catalog thumbs.${key}="${actualThumb}" (expected "${expectedThumb}")`);
      }
    }

    const requiredFiles = [
      expectedIndexUrl,
      expectedDesignUrl,
      `styles/${slug}/meta.json`,
      `styles/${slug}/qa.json`,
      `styles/${slug}/src/index.html`,
    ];
    if (item.reportUrl) {
      requiredFiles.push(item.reportUrl);
    }

    for (const relPath of requiredFiles) {
      if (!(await isNonEmptyFile(relPath))) {
        errors.push(`${slug}: missing or empty ${relPath}`);
      }
    }

    try {
      const builtHtml = normalizeLf(await fs.readFile(path.join(STYLES_DIR, slug, 'index.html'), 'utf8'));
      verifyBuiltStyleContent(builtHtml, slug, errors);
    } catch {
      // Reported by requiredFiles check above.
    }

    await verifyStyleSourceGuards(slug, errors);

    try {
      const [srcMd, syncedMd] = await Promise.all([
        fs.readFile(path.join(DESIGN_MDS_DIR, slug, 'DESIGN.md'), 'utf8'),
        fs.readFile(path.join(STYLES_DIR, slug, 'DESIGN.md'), 'utf8'),
      ]);
      if (normalizeLf(srcMd) !== normalizeLf(syncedMd)) {
        errors.push(`${slug}: styles/${slug}/DESIGN.md drifted from design-mds/${slug}/DESIGN.md`);
      }
    } catch {
      // Reported by requiredFiles check above.
    }

    try {
      const meta = JSON.parse(await fs.readFile(path.join(STYLES_DIR, slug, 'meta.json'), 'utf8'));
      if (meta.slug && meta.slug !== slug) {
        errors.push(`${slug}: meta.json slug="${meta.slug}" mismatches directory`);
      }
      if (meta.hue && !VALID_HUES.has(meta.hue)) {
        errors.push(`${slug}: meta.json hue="${meta.hue}" is not a canonical gallery hue`);
      }
      if (Array.isArray(meta.palette) && (meta.palette.length < 3 || meta.palette.length > 5)) {
        errors.push(`${slug}: meta.json palette length=${meta.palette.length} (expected 3-5)`);
      }
    } catch (err) {
      errors.push(`${slug}: invalid meta.json (${err.message})`);
    }

    try {
      const qa = JSON.parse(await fs.readFile(path.join(STYLES_DIR, slug, 'qa.json'), 'utf8'));
      if (qa.slug !== slug) errors.push(`${slug}: qa.json slug="${qa.slug}" mismatch`);
      if (qa.passed !== true) errors.push(`${slug}: qa.json passed=${qa.passed} (expected true)`);
      if (qa.externalScriptCount !== 0) errors.push(`${slug}: qa.json externalScriptCount=${qa.externalScriptCount}`);
      if (qa.consoleErrors !== 0) errors.push(`${slug}: qa.json consoleErrors=${qa.consoleErrors}`);
      if (qa.pageErrors !== 0) errors.push(`${slug}: qa.json pageErrors=${qa.pageErrors}`);
      if (qa.local404s !== 0) errors.push(`${slug}: qa.json local404s=${qa.local404s}`);
      if (qa.desktopOverflowPx !== 0) errors.push(`${slug}: qa.json desktopOverflowPx=${qa.desktopOverflowPx}`);
      if (qa.mobileOverflowPx !== 0) errors.push(`${slug}: qa.json mobileOverflowPx=${qa.mobileOverflowPx}`);
      if (typeof qa.heroOpacity !== 'number' || qa.heroOpacity < 0.9) {
        errors.push(`${slug}: qa.json heroOpacity=${qa.heroOpacity} (expected >= 0.9)`);
      }
      if (qa.stuckSectionCount !== 0) errors.push(`${slug}: qa.json stuckSectionCount=${qa.stuckSectionCount}`);

      // Verify catalog.json mirrors qa.json faithfully
      const mirroredKeys = [
        'passed',
        'htmlBytes',
        'consoleErrors',
        'pageErrors',
        'local404s',
        'desktopOverflowPx',
        'mobileOverflowPx',
        'verifiedAt',
      ];
      for (const k of mirroredKeys) {
        if (!item.qa || item.qa[k] !== qa[k]) {
          errors.push(`${slug}: catalog.json qa.${k}=${JSON.stringify(item.qa?.[k])} != qa.json ${JSON.stringify(qa[k])}`);
        }
      }
    } catch (err) {
      errors.push(`${slug}: invalid qa.json (${err.message})`);
    }
  }

  // Verify README.md table matches catalog ready items
  try {
    const readme = await fs.readFile(path.join(REPO_ROOT, 'README.md'), 'utf8');
    const rowSlugs = [...readme.matchAll(/^\|\s*\d+\s*\|\s*\*\*[^*]+\*\*\s*\(`([^`]+)`\)/gm)].map(
      (m) => m[1]
    );
    const expectedRowSlugs = readyItems.map((i) => i.slug);
    if (rowSlugs.length !== expectedRowSlugs.length) {
      errors.push(`README.md lists ${rowSlugs.length} ready styles != catalog.json readyCount=${expectedRowSlugs.length}`);
    } else {
      for (let i = 0; i < expectedRowSlugs.length; i++) {
        if (rowSlugs[i] !== expectedRowSlugs[i]) {
          errors.push(`README.md row #${i + 1} slug="${rowSlugs[i]}" != catalog.json "${expectedRowSlugs[i]}" (run npm run catalog)`);
          break;
        }
      }
    }
  } catch (err) {
    errors.push(`README.md unreadable: ${err.message}`);
  }

  const buildSlugs = [];
  for (const slug of styleSlugs) {
    if (await isNonEmptyFile(path.join('styles', slug, 'src', 'index.html'))) {
      buildSlugs.push(slug);
    }
  }

  return {
    totalCount: catalog.totalCount,
    readyCount: catalog.readyCount,
    readySlugs: readyItems.map((i) => i.slug),
    buildSlugs,
  };
}

async function verifyThumbnails(readySlugs, errors) {
  let manifest;
  try {
    manifest = JSON.parse(await fs.readFile(MANIFEST_ABS_PATH, 'utf8'));
  } catch (err) {
    errors.push(`${MANIFEST_REL_PATH} missing or invalid JSON (${err.message}); run node scripts/generate-thumbnails.mjs`);
    return 0;
  }

  if (manifest.recipe !== THUMB_RECIPE) {
    errors.push(
      `${MANIFEST_REL_PATH} recipe="${manifest.recipe}" != "${THUMB_RECIPE}" (run node scripts/generate-thumbnails.mjs --force)`
    );
  }

  const entries = manifest.entries && typeof manifest.entries === 'object' ? manifest.entries : {};
  const expectedKeys = new Set();
  const jobs = [];
  for (const slug of readySlugs) {
    for (const key of SHOT_KEYS) {
      const srcRel = getSourceRelPath(slug, key);
      expectedKeys.add(srcRel);
      jobs.push({ slug, key, srcRel, thumbRel: getThumbRelPath(slug, key) });
    }
  }

  for (const existingKey of Object.keys(entries)) {
    if (!expectedKeys.has(existingKey)) {
      errors.push(`${MANIFEST_REL_PATH} has orphaned thumbnail entry "${existingKey}"`);
    }
  }

  const concurrency = Math.min(4, Math.max(2, os.availableParallelism ? os.availableParallelism() : 4));
  let verifiedCount = 0;
  await runPool(jobs, concurrency, async ({ slug, key, srcRel, thumbRel }) => {
    const entry = entries[srcRel];
    if (!entry) {
      errors.push(`${slug}: missing thumbnail manifest entry for ${srcRel} (run node scripts/generate-thumbnails.mjs)`);
      return;
    }
    if (entry.thumb !== thumbRel) {
      errors.push(`${slug}: manifest thumb="${entry.thumb}" != "${thumbRel}"`);
      return;
    }
    if (!(await isValidWebp(thumbRel))) {
      errors.push(`${slug}: missing or invalid RIFF/WEBP thumbnail ${thumbRel}`);
      return;
    }
    const srcAbs = path.join(REPO_ROOT, srcRel);
    const thumbAbs = path.join(REPO_ROOT, thumbRel);
    const [srcBuf, thumbBuf] = await Promise.all([fs.readFile(srcAbs), fs.readFile(thumbAbs)]);
    if (thumbBuf.length === 0 || thumbBuf.length >= srcBuf.length) {
      errors.push(
        `${slug}: thumbnail ${thumbRel} (${thumbBuf.length} B) must be smaller than source (${srcBuf.length} B)`
      );
    }
    const actualSrcSha = crypto.createHash('sha256').update(srcBuf).digest('hex');
    if (actualSrcSha !== entry.srcSha256) {
      errors.push(`${slug}: thumbnail ${thumbRel} is stale relative to ${srcRel} (run node scripts/generate-thumbnails.mjs)`);
    }
    const actualThumbSha = crypto.createHash('sha256').update(thumbBuf).digest('hex');
    if (actualThumbSha !== entry.thumbSha256) {
      errors.push(`${slug}: thumbnail ${thumbRel} checksum drifted from ${MANIFEST_REL_PATH}`);
    }
    const spec = THUMB_SPECS[key];
    const meta = await sharp(thumbBuf).metadata();
    if (meta.format !== 'webp' || meta.width !== spec.width || meta.height !== spec.height) {
      errors.push(
        `${slug}: thumbnail ${thumbRel} metadata ${meta.format} ${meta.width}x${meta.height} != webp ${spec.width}x${spec.height}`
      );
    }
    verifiedCount++;
  });
  return verifiedCount;
}

async function verifyStyleBuilds(slugs, errors) {
  const results = await runStyleWorkerPool(slugs, { mode: 'verify' });
  let builtCount = 0;
  for (const res of results) {
    if (!res) continue;
    if (!res.ok) {
      errors.push(`${res.slug}: Vite build failed (${res.error})`);
      continue;
    }
    if (!res.match) {
      errors.push(
        `${res.slug}: committed styles/${res.slug}/index.html is stale relative to styles/${res.slug}/src/ (run npm run build:style -- ${res.slug})`
      );
    }
    builtCount++;
  }
  return builtCount;
}

export async function verifyRepo() {
  const startedAt = Date.now();
  const errors = [];

  await verifyScriptsSyntax(errors);
  await verifyRootGallery(errors);
  const { totalCount, readyCount, readySlugs, buildSlugs } = await verifyCatalogAndAssets(errors);
  const thumbCount = await verifyThumbnails(readySlugs, errors);
  const builtCount = await verifyStyleBuilds(buildSlugs, errors);

  const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(1);
  if (errors.length > 0) {
    console.error(`[verify] FAILED with ${errors.length} issue(s) in ${elapsedSec}s:`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `[verify] OK: scripts syntax, root index.html, catalog.json & README (${readyCount}/${totalCount} ready), ${thumbCount} WebP thumbnails & QA parity, ${builtCount} fresh singlefile builds in ${elapsedSec}s`
  );
}

if (isDirectRun(import.meta.url)) {
  verifyRepo().catch((err) => {
    console.error(`[verify] ERROR: ${err.message}`);
    process.exit(1);
  });
}

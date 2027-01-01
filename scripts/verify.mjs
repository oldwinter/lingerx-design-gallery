#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { compileStyle, countExternalScripts } from './build-style.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const DESIGN_MDS_DIR = path.join(REPO_ROOT, 'design-mds');
const STYLES_DIR = path.join(REPO_ROOT, 'styles');

async function isNonEmptyFile(relPath) {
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

  const { count: extCount, matches } = countExternalScripts(html);
  if (extCount > 0) {
    errors.push(`root index.html has ${extCount} external script(s): ${matches.join(', ')}`);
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
}

async function verifyCatalogAndAssets(errors) {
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
  designSlugs.sort((a, b) => a.localeCompare(b));
  const designSlugSet = new Set(designSlugs);

  const styleEntries = await fs.readdir(STYLES_DIR, { withFileTypes: true });
  const styleSlugs = styleEntries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));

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

  if (!Array.isArray(catalog.items)) {
    errors.push('catalog.json items must be an array');
    return { totalCount: 0, readyCount: 0, buildSlugs: [] };
  }

  const seenSlugs = new Set();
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
    const requiredFiles = [
      item.indexUrl,
      item.designMdUrl,
      item.reportUrl,
      item.screenshots?.hero,
      item.screenshots?.poly,
      item.screenshots?.airlock,
      item.screenshots?.mobile,
      `styles/${slug}/meta.json`,
      `styles/${slug}/qa.json`,
      `styles/${slug}/src/index.html`,
    ].filter(Boolean);

    for (const relPath of requiredFiles) {
      if (!(await isNonEmptyFile(relPath))) {
        errors.push(`${slug}: missing or empty ${relPath}`);
      }
    }

    try {
      const builtHtml = await fs.readFile(path.join(STYLES_DIR, slug, 'index.html'), 'utf8');
      const { count, matches } = countExternalScripts(builtHtml);
      if (count > 0) {
        errors.push(`${slug}: committed index.html has ${count} external script(s): ${matches.join(', ')}`);
      }
    } catch {
      // Reported by requiredFiles check above.
    }

    try {
      const [srcMd, syncedMd] = await Promise.all([
        fs.readFile(path.join(DESIGN_MDS_DIR, slug, 'DESIGN.md'), 'utf8'),
        fs.readFile(path.join(STYLES_DIR, slug, 'DESIGN.md'), 'utf8'),
      ]);
      if (srcMd !== syncedMd) {
        errors.push(`${slug}: styles/${slug}/DESIGN.md drifted from design-mds/${slug}/DESIGN.md`);
      }
    } catch {
      // Reported by requiredFiles check above.
    }

    try {
      JSON.parse(await fs.readFile(path.join(STYLES_DIR, slug, 'meta.json'), 'utf8'));
    } catch (err) {
      errors.push(`${slug}: invalid meta.json (${err.message})`);
    }

    try {
      const qa = JSON.parse(await fs.readFile(path.join(STYLES_DIR, slug, 'qa.json'), 'utf8'));
      if (qa.passed !== true) {
        errors.push(`${slug}: qa.json passed=${qa.passed} (expected true)`);
      }
    } catch (err) {
      errors.push(`${slug}: invalid qa.json (${err.message})`);
    }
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
    buildSlugs,
  };
}

async function verifyStyleBuilds(slugs, errors) {
  let builtCount = 0;
  for (const slug of slugs) {
    try {
      await compileStyle(slug, { logLevel: 'error' });
      builtCount++;
    } catch (err) {
      errors.push(`${slug}: Vite build failed (${err.message})`);
    }
  }
  await fs.rmdir(path.join(REPO_ROOT, 'tmp')).catch(() => {});
  return builtCount;
}

export async function verifyRepo() {
  const startedAt = Date.now();
  const errors = [];

  await verifyRootGallery(errors);
  const { totalCount, readyCount, buildSlugs } = await verifyCatalogAndAssets(errors);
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
    `[verify] OK: root index.html, catalog.json (${readyCount}/${totalCount} ready), ${builtCount} style builds (0 external scripts) in ${elapsedSec}s`
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  verifyRepo().catch((err) => {
    console.error(`[verify] ERROR: ${err.message}`);
    process.exit(1);
  });
}

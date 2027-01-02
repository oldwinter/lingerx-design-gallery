#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { isDirectRun, validateSlug } from './build-style.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const STYLES_DIR = path.join(REPO_ROOT, 'styles');

export const SHOT_KEYS = ['hero', 'poly', 'airlock', 'mobile'];
export const THUMB_SPECS = {
  hero: { width: 720, height: 450 },
  poly: { width: 720, height: 450 },
  airlock: { width: 720, height: 450 },
  mobile: { width: 390, height: 844 },
};
export const THUMB_QUALITY = 80;
export const THUMB_EFFORT = 5;
export const THUMB_RECIPE = `v1:desktop=720x450:mobile=390x844:fit=cover:q=${THUMB_QUALITY}:e=${THUMB_EFFORT}`;
export const MANIFEST_REL_PATH = 'scripts/thumbnails-manifest.json';
export const MANIFEST_ABS_PATH = path.join(REPO_ROOT, MANIFEST_REL_PATH);

function compareCodePoint(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function getSourceRelPath(slug, key) {
  return `styles/${slug}/screenshots/${key}.webp`;
}

export function getThumbRelPath(slug, key) {
  return `styles/${slug}/screenshots/thumbs/${key}.webp`;
}

export async function sha256File(absPath) {
  const buf = await fs.readFile(absPath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

export async function readManifest() {
  try {
    const raw = await fs.readFile(MANIFEST_ABS_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.entries && typeof parsed.entries === 'object') {
      return parsed;
    }
  } catch {
    // Missing or unreadable manifest
  }
  return { recipe: THUMB_RECIPE, entries: {} };
}

export async function writeManifest(entriesObj) {
  const sortedEntries = {};
  for (const key of Object.keys(entriesObj).sort(compareCodePoint)) {
    sortedEntries[key] = entriesObj[key];
  }
  const payload = {
    recipe: THUMB_RECIPE,
    entries: sortedEntries,
  };
  await fs.writeFile(MANIFEST_ABS_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  return payload;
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

async function processShot(slug, key, existingEntry, recipeMatches, { force = false, checkOnly = false } = {}) {
  const srcRel = getSourceRelPath(slug, key);
  const thumbRel = getThumbRelPath(slug, key);
  const srcAbs = path.join(REPO_ROOT, srcRel);
  const thumbAbs = path.join(REPO_ROOT, thumbRel);
  const spec = THUMB_SPECS[key];

  const srcBuf = await fs.readFile(srcAbs);
  const srcSha256 = crypto.createHash('sha256').update(srcBuf).digest('hex');

  let isFresh = false;
  if (!force && recipeMatches && existingEntry && existingEntry.srcSha256 === srcSha256 && existingEntry.thumb === thumbRel) {
    try {
      const thumbBuf = await fs.readFile(thumbAbs);
      const thumbSha256 = crypto.createHash('sha256').update(thumbBuf).digest('hex');
      if (
        thumbSha256 === existingEntry.thumbSha256 &&
        existingEntry.width === spec.width &&
        existingEntry.height === spec.height &&
        thumbBuf.length > 0 &&
        thumbBuf.length < srcBuf.length
      ) {
        isFresh = true;
        return {
          srcRel,
          entry: existingEntry,
          status: 'skipped',
          srcBytes: srcBuf.length,
          thumbBytes: thumbBuf.length,
        };
      }
    } catch {
      // Missing thumbnail on disk
    }
  }

  if (checkOnly) {
    return {
      srcRel,
      entry: existingEntry || null,
      status: isFresh ? 'skipped' : 'stale',
      srcBytes: srcBuf.length,
      thumbBytes: 0,
    };
  }

  const outBuf = await sharp(srcBuf)
    .resize(spec.width, spec.height, { fit: 'cover', position: 'top' })
    .webp({ quality: THUMB_QUALITY, effort: THUMB_EFFORT })
    .toBuffer();

  if (outBuf.length >= srcBuf.length) {
    throw new Error(
      `Generated thumbnail for ${srcRel} (${outBuf.length} B) is not smaller than source (${srcBuf.length} B)`
    );
  }

  await fs.mkdir(path.dirname(thumbAbs), { recursive: true });
  await fs.writeFile(thumbAbs, outBuf);

  const thumbSha256 = crypto.createHash('sha256').update(outBuf).digest('hex');
  return {
    srcRel,
    entry: {
      thumb: thumbRel,
      srcSha256,
      thumbSha256,
      width: spec.width,
      height: spec.height,
    },
    status: 'generated',
    srcBytes: srcBuf.length,
    thumbBytes: outBuf.length,
  };
}

export async function generateThumbnailsForSlug(
  slug,
  { force = false, saveManifest = true } = {}
) {
  validateSlug(slug);
  const manifest = await readManifest();
  const recipeMatches = manifest.recipe === THUMB_RECIPE;
  const entries = { ...(manifest.entries || {}) };
  let generated = 0;
  let skipped = 0;

  for (const key of SHOT_KEYS) {
    const srcRel = getSourceRelPath(slug, key);
    const res = await processShot(slug, key, entries[srcRel], recipeMatches, { force });
    entries[res.srcRel] = res.entry;
    if (res.status === 'generated') generated++;
    else skipped++;
  }

  if (saveManifest) {
    await writeManifest(entries);
  }
  return { slug, generated, skipped };
}

export async function generateAllThumbnails({
  force = false,
  checkOnly = false,
  slugs = null,
  concurrency = Math.min(4, Math.max(2, os.availableParallelism ? os.availableParallelism() : 4)),
} = {}) {
  const startedAt = Date.now();
  let targetSlugs = slugs;
  if (!targetSlugs) {
    const dirEntries = await fs.readdir(STYLES_DIR, { withFileTypes: true });
    targetSlugs = [];
    for (const ent of dirEntries) {
      if (!ent.isDirectory()) continue;
      const heroPath = path.join(STYLES_DIR, ent.name, 'screenshots', 'hero.webp');
      try {
        await fs.access(heroPath);
        targetSlugs.push(ent.name);
      } catch {
        // Style has no screenshots yet
      }
    }
  }
  targetSlugs = [...targetSlugs].sort(compareCodePoint);
  for (const s of targetSlugs) validateSlug(s);

  const manifest = await readManifest();
  const recipeMatches = manifest.recipe === THUMB_RECIPE;
  const existingEntries = manifest.entries || {};
  const nextEntries = slugs ? { ...existingEntries } : {};

  const jobs = [];
  for (const slug of targetSlugs) {
    for (const key of SHOT_KEYS) {
      jobs.push({ slug, key });
    }
  }

  let generated = 0;
  let skipped = 0;
  let stale = 0;
  let totalSrcBytes = 0;
  let totalThumbBytes = 0;

  await runPool(jobs, concurrency, async ({ slug, key }) => {
    const srcRel = getSourceRelPath(slug, key);
    const res = await processShot(slug, key, existingEntries[srcRel], recipeMatches, {
      force,
      checkOnly,
    });
    totalSrcBytes += res.srcBytes;
    totalThumbBytes += res.thumbBytes;
    if (res.status === 'generated') generated++;
    else if (res.status === 'skipped') skipped++;
    else stale++;
    if (res.entry) {
      nextEntries[res.srcRel] = res.entry;
    }
  });

  if (!checkOnly) {
    await writeManifest(nextEntries);
  }

  const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(2);
  const savingPct =
    totalSrcBytes > 0 && !checkOnly
      ? (((totalSrcBytes - totalThumbBytes) / totalSrcBytes) * 100).toFixed(1)
      : '0.0';

  if (checkOnly) {
    console.log(
      `[generate-thumbnails] CHECK: ${targetSlugs.length} styles (${jobs.length} shots) — fresh=${skipped}, stale=${stale} in ${elapsedSec}s`
    );
  } else {
    console.log(
      `[generate-thumbnails] OK: ${targetSlugs.length} styles (${jobs.length} shots) — generated=${generated}, skipped=${skipped}, ${(totalSrcBytes / 1024 / 1024).toFixed(2)} MB -> ${(totalThumbBytes / 1024 / 1024).toFixed(2)} MB (-${savingPct}%) in ${elapsedSec}s`
    );
  }

  return {
    styles: targetSlugs.length,
    shots: jobs.length,
    generated,
    skipped,
    stale,
    totalSrcBytes,
    totalThumbBytes,
    elapsedSec: Number(elapsedSec),
  };
}

if (isDirectRun(import.meta.url)) {
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const checkOnly = args.includes('--check');
  const slugIdx = args.indexOf('--slug');
  const slugArg = slugIdx >= 0 ? args[slugIdx + 1] : null;

  generateAllThumbnails({
    force,
    checkOnly,
    slugs: slugArg ? [slugArg] : null,
  })
    .then((res) => {
      if (checkOnly && res.stale > 0) {
        process.exit(1);
      }
    })
    .catch((err) => {
      console.error(`[generate-thumbnails] ERROR: ${err.message}`);
      process.exit(1);
    });
}

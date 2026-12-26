#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { rebuildCatalog } from './rebuild-catalog.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

const COMPLETED_BASELINE = new Set(['mckinsey', 'svelte', 'mintlify', 'warp', 'kraken']);

export async function generateBatches() {
  const catalogPath = path.join(REPO_ROOT, 'catalog.json');
  let catalog;
  try {
    catalog = JSON.parse(await fs.readFile(catalogPath, 'utf8'));
  } catch {
    catalog = await rebuildCatalog();
  }

  const remaining = catalog.items.filter(
    (item) => item.status !== 'ready' && !COMPLETED_BASELINE.has(item.slug)
  );

  // Group by category, and within each category interleave by polarity (dark / light / dual)
  const byCategory = new Map();
  for (const item of remaining) {
    if (!byCategory.has(item.category)) byCategory.set(item.category, []);
    byCategory.get(item.category).push(item);
  }

  // Inside each category, alternate dark, light, dual for maximum local diversity
  for (const [cat, list] of byCategory.entries()) {
    const darks = list.filter((i) => i.polarity === 'dark');
    const lights = list.filter((i) => i.polarity === 'light');
    const duals = list.filter((i) => i.polarity === 'dual');
    const interleaved = [];
    while (darks.length || lights.length || duals.length) {
      if (lights.length) interleaved.push(lights.shift());
      if (darks.length) interleaved.push(darks.shift());
      if (duals.length) interleaved.push(duals.shift());
    }
    byCategory.set(cat, interleaved);
  }

  // Round-robin across categories sorted by size descending, picking next item that maximizes
  // category + polarity + hue diversity inside each batch of 3.
  const pool = [...remaining];
  const batches = [];
  const batchSize = 3;
  const totalBatches = Math.ceil(pool.length / batchSize);

  // Track category counts so large buckets (like ai-dev) spread evenly across all 43 batches
  const catOrder = Array.from(byCategory.keys()).sort(
    (a, b) => byCategory.get(b).length - byCategory.get(a).length
  );

  // Build balanced stream using Bresenham-style proportional spreading across all categories
  const spreadQueues = catOrder.map((cat) => {
    const items = byCategory.get(cat);
    return {
      cat,
      items,
      total: items.length,
      used: 0,
    };
  });

  for (let b = 0; b < totalBatches; b++) {
    const chosen = [];
    const usedCats = new Set();
    const usedPolarities = new Set();
    const usedHues = new Set();

    for (let slot = 0; slot < batchSize; slot++) {
      const remainingTotal = spreadQueues.reduce((sum, q) => sum + q.items.length, 0);
      if (remainingTotal === 0) break;

      let bestQueue = null;
      let bestItemIdx = 0;
      let bestScore = -Infinity;

      for (const q of spreadQueues) {
        if (q.items.length === 0) continue;
        // Urgency: how far behind proportional schedule this category is
        const progressRatio = (b + 1) / totalBatches;
        const expectedUsed = q.total * progressRatio;
        const urgency = expectedUsed - q.used;
        const catBonus = usedCats.has(q.cat) ? -3.0 : 2.5;

        for (let idx = 0; idx < Math.min(q.items.length, 6); idx++) {
          const cand = q.items[idx];
          const polBonus = usedPolarities.has(cand.polarity) ? -0.8 : 1.4;
          const hueBonus = usedHues.has(cand.hue) ? -0.4 : 0.8;
          const score = urgency * 2.0 + catBonus + polBonus + hueBonus - idx * 0.05;
          if (score > bestScore) {
            bestScore = score;
            bestQueue = q;
            bestItemIdx = idx;
          }
        }
      }

      if (!bestQueue) break;
      const [picked] = bestQueue.items.splice(bestItemIdx, 1);
      bestQueue.used += 1;
      chosen.push(picked);
      usedCats.add(picked.category);
      usedPolarities.add(picked.polarity);
      usedHues.add(picked.hue);
    }

    const batchNum = String(b + 1).padStart(2, '0');
    batches.push({
      batchId: `batch-${batchNum}`,
      wave: Math.ceil((b + 1) / 5),
      size: chosen.length,
      categories: Array.from(new Set(chosen.map((c) => c.category))),
      polarities: Array.from(new Set(chosen.map((c) => c.polarity))),
      slugs: chosen.map((c) => c.slug),
      styles: chosen.map((c) => ({
        slug: c.slug,
        title: c.title,
        category: c.category,
        polarity: c.polarity,
        radius: c.radius,
        hue: c.hue,
        palette: c.palette.slice(0, 4),
      })),
    });
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    totalCatalogCount: catalog.totalCount,
    completedBaseline: Array.from(COMPLETED_BASELINE),
    remainingCount: remaining.length,
    batchSize,
    totalBatches: batches.length,
    strategy:
      'Proportional cross-category & cross-polarity interleaved scheduling for high visual diversity per wave',
    batches,
  };

  const outDir = path.join(REPO_ROOT, 'batches');
  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(
    path.join(outDir, 'manifest.json'),
    JSON.stringify(manifest, null, 2) + '\n',
    'utf8'
  );

  console.log(
    `[generate-batches] OK: remaining=${remaining.length} -> ${batches.length} batches (size ${batchSize}) written to batches/manifest.json`
  );
  return manifest;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  generateBatches().catch((err) => {
    console.error(`[generate-batches] ERROR: ${err.message}`);
    process.exit(1);
  });
}

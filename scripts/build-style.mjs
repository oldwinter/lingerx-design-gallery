#!/usr/bin/env node
import { fork } from 'node:child_process';
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const SLUG_RE = /^[a-z0-9][a-z0-9.-]*$/;

export function normalizeLf(text) {
  return String(text).replace(/\r/g, '');
}

export function isDirectRun(metaUrl) {
  if (!process.argv[1]) return false;
  try {
    const argvReal = fsSync.realpathSync.native(path.resolve(process.argv[1]));
    const metaReal = fsSync.realpathSync.native(fileURLToPath(metaUrl));
    if (process.platform === 'win32') {
      return argvReal.toLowerCase() === metaReal.toLowerCase();
    }
    return argvReal === metaReal;
  } catch {
    const argvPath = path.resolve(process.argv[1]);
    const metaPath = fileURLToPath(metaUrl);
    if (process.platform === 'win32') {
      return argvPath.toLowerCase() === metaPath.toLowerCase();
    }
    return argvPath === metaPath;
  }
}

export function validateSlug(slug) {
  if (typeof slug !== 'string' || !SLUG_RE.test(slug) || slug.includes('..')) {
    throw new Error(`Invalid style slug "${slug}"`);
  }
  const styleDir = path.resolve(REPO_ROOT, 'styles', slug);
  const stylesRoot = path.resolve(REPO_ROOT, 'styles') + path.sep;
  if (!styleDir.startsWith(stylesRoot)) {
    throw new Error(`Slug "${slug}" resolves outside styles/`);
  }
  return styleDir;
}

export async function syncDesignMd(slug) {
  validateSlug(slug);
  const srcDesign = path.join(REPO_ROOT, 'design-mds', slug, 'DESIGN.md');
  const destDesign = path.join(REPO_ROOT, 'styles', slug, 'DESIGN.md');
  try {
    await fs.access(srcDesign);
  } catch {
    throw new Error(`Missing source DESIGN.md at ${srcDesign}`);
  }
  await fs.mkdir(path.dirname(destDesign), { recursive: true });
  const srcNormalized = normalizeLf(await fs.readFile(srcDesign, 'utf8'));
  try {
    const existingNormalized = normalizeLf(await fs.readFile(destDesign, 'utf8'));
    if (existingNormalized === srcNormalized) return destDesign;
  } catch {
    // Destination missing; write below
  }
  await fs.writeFile(destDesign, srcNormalized, 'utf8');
  return destDesign;
}

export function countExternalScripts(html) {
  const regex = /<script\b[^>]*\bsrc\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)[^>]*>/gi;
  const matches = html.match(regex) || [];
  return { count: matches.length, matches };
}

export function auditBuiltHtml(html, { isRoot = false } = {}) {
  const issues = [];
  const { count: scriptSrcCount, matches: scriptSrcMatches } = countExternalScripts(html);
  if (scriptSrcCount > 0) {
    issues.push(`has ${scriptSrcCount} <script src> tag(s): ${scriptSrcMatches.join(', ')}`);
  }

  // Strip scripts, styles, and comments for DOM-level tag inspection
  const markupOnly = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');

  // Check <link href=...> allowlist
  const linkTags = [...markupOnly.matchAll(/<link\b[^>]*>/gi)];
  for (const [tag] of linkTags) {
    const hrefMatch = tag.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    if (!hrefMatch) continue;
    const href = (hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3] ?? '').trim();
    const allowed =
      href.startsWith('data:') ||
      href.startsWith('https://fonts.googleapis.com') ||
      href.startsWith('https://fonts.gstatic.com') ||
      (isRoot && href === './catalog.json');
    if (!allowed) {
      issues.push(`disallowed <link href="${href}">`);
    }
  }

  // Built singlefile styles must not reference external or relative media src
  if (!isRoot) {
    const mediaTags = [...markupOnly.matchAll(/<(?:img|iframe|video|audio|source)\b[^>]*>/gi)];
    for (const [tag] of mediaTags) {
      const srcMatch = tag.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      if (!srcMatch) continue;
      const src = (srcMatch[1] ?? srcMatch[2] ?? srcMatch[3] ?? '').trim();
      if (src && !src.startsWith('data:')) {
        issues.push(`non-inlined media src="${src}"`);
      }
    }
  }

  if (!/data:image\/svg\+xml/i.test(markupOnly)) {
    issues.push('missing inline SVG favicon (data:image/svg+xml)');
  }
  if (!/prefers-reduced-motion/i.test(html)) {
    issues.push('missing prefers-reduced-motion handling');
  }
  if (!/<html\b[^>]*\blang\s*=/i.test(markupOnly)) {
    issues.push('missing <html lang="...">');
  }
  if (!/<meta\b[^>]*\bname\s*=\s*["']?viewport["']?/i.test(markupOnly)) {
    issues.push('missing <meta name="viewport">');
  }
  if (!/<title>[\s\S]*?<\/title>/i.test(markupOnly)) {
    issues.push('missing <title>');
  }
  const isClientMountedApp = !isRoot && /<div\b[^>]*\bid\s*=\s*["']app["'][^>]*>\s*<\/div>/i.test(markupOnly);
  const landmarkScope = isClientMountedApp ? html : markupOnly;

  if (!/<main\b/i.test(landmarkScope)) {
    issues.push('missing <main> landmark');
  }

  const h1Count = (landmarkScope.match(/<h1\b/gi) || []).length;
  if (h1Count !== 1) {
    issues.push(`expected exactly 1 <h1>, found ${h1Count}`);
  }

  // Duplicate HTML id check (ignore data-*-id attributes via leading whitespace lookbehind)
  const seenIds = new Set();
  const dupIds = new Set();
  for (const m of markupOnly.matchAll(/(?<=\s)id\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)) {
    const id = m[1] ?? m[2];
    if (seenIds.has(id)) dupIds.add(id);
    else seenIds.add(id);
  }
  if (dupIds.size > 0) {
    issues.push(`duplicate HTML id(s): ${[...dupIds].join(', ')}`);
  }

  return issues;
}

export async function compileStyle(slug, { logLevel = 'info' } = {}) {
  if (!slug) {
    throw new Error('Usage: node scripts/build-style.mjs <slug>');
  }

  const styleDir = validateSlug(slug);
  const styleSrcDir = path.join(styleDir, 'src');
  const entryHtml = path.join(styleSrcDir, 'index.html');

  try {
    await fs.access(entryHtml);
  } catch {
    throw new Error(
      `Missing Vite entry HTML at ${entryHtml}. Ensure styles/${slug}/src/index.html exists.`
    );
  }

  const result = await build({
    root: styleSrcDir,
    base: './',
    configFile: false,
    logLevel,
    plugins: [viteSingleFile()],
    resolve: {
      alias: {
        '@shared': path.join(REPO_ROOT, 'src', 'shared'),
      },
      dedupe: ['gsap'],
    },
    build: {
      target: 'es2022',
      write: false,
      assetsInlineLimit: 100_000_000,
      cssCodeSplit: false,
      rollupOptions: {
        output: {
          inlineDynamicImports: true,
        },
      },
    },
  });

  const outputs = Array.isArray(result) ? result : [result];
  let rawHtml = '';
  for (const out of outputs) {
    if (!out || !Array.isArray(out.output)) continue;
    const htmlAsset = out.output.find(
      (chunk) => chunk.type === 'asset' && chunk.fileName === 'index.html'
    );
    if (htmlAsset && typeof htmlAsset.source !== 'undefined') {
      rawHtml =
        typeof htmlAsset.source === 'string'
          ? htmlAsset.source
          : Buffer.from(htmlAsset.source).toString('utf8');
      break;
    }
  }

  const html = normalizeLf(rawHtml);
  if (!html.trim()) {
    throw new Error(`Build gate failed for "${slug}": empty output HTML`);
  }

  const { count: extCount, matches } = countExternalScripts(html);
  if (extCount > 0) {
    throw new Error(
      `Build gate failed for "${slug}": found ${extCount} <script src> tag(s): ${matches.join(', ')}`
    );
  }

  return { html, bytes: Buffer.byteLength(html, 'utf8'), externalScripts: 0 };
}

export async function buildStyle(slug, { quiet = false } = {}) {
  if (!slug) {
    throw new Error('Usage: node scripts/build-style.mjs <slug>');
  }

  validateSlug(slug);
  await syncDesignMd(slug);
  const { html, bytes } = await compileStyle(slug, { logLevel: quiet ? 'error' : 'info' });

  const destHtmlPath = path.join(REPO_ROOT, 'styles', slug, 'index.html');
  await fs.writeFile(destHtmlPath, html, 'utf8');

  if (!quiet) {
    console.log(
      `[build-style] OK: styles/${slug}/index.html (${(bytes / 1024).toFixed(1)} KB, externalScripts=0)`
    );
  }
  return { destHtmlPath, bytes, externalScripts: 0 };
}

export async function runStyleWorkerPool(
  slugs,
  {
    mode = 'verify',
    concurrency = Math.min(6, Math.max(2, os.availableParallelism ? os.availableParallelism() : 4)),
  } = {}
) {
  if (!Array.isArray(slugs) || slugs.length === 0) return [];
  const workerCount = Math.min(concurrency, slugs.length);
  const results = new Array(slugs.length);
  let nextIdx = 0;

  await new Promise((resolve, reject) => {
    let settled = false;
    let activeWorkers = workerCount;
    const children = [];

    const failAll = (err) => {
      if (settled) return;
      settled = true;
      for (const ch of children) {
        try {
          ch.kill();
        } catch {
          // ignore
        }
      }
      reject(err);
    };

    const assignNext = (child) => {
      if (settled) return;
      if (nextIdx >= slugs.length) {
        child.send({ type: 'shutdown' });
        return;
      }
      const idx = nextIdx++;
      child.send({ type: 'task', idx, slug: slugs[idx], mode });
    };

    for (let i = 0; i < workerCount; i++) {
      const child = fork(__filename, ['--worker'], {
        cwd: REPO_ROOT,
        stdio: ['ignore', 'inherit', 'inherit', 'ipc'],
      });
      children.push(child);

      child.on('message', (msg) => {
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'ready') {
          assignNext(child);
        } else if (msg.type === 'result') {
          results[msg.idx] = msg;
          assignNext(child);
        }
      });

      child.on('error', (err) => failAll(err));
      child.on('exit', (code) => {
        if (settled) return;
        if (code !== 0) {
          failAll(new Error(`build-style worker exited unexpectedly with code ${code}`));
          return;
        }
        activeWorkers--;
        if (activeWorkers === 0) {
          settled = true;
          resolve();
        }
      });
    }
  });

  return results;
}

async function runWorkerLoop() {
  process.on('message', async (msg) => {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'shutdown') {
      process.exit(0);
    }
    if (msg.type !== 'task') return;
    const { idx, slug, mode } = msg;
    try {
      if (mode === 'build') {
        const { bytes } = await buildStyle(slug, { quiet: true });
        process.send?.({ type: 'result', idx, slug, ok: true, bytes });
      } else {
        const { html: builtHtml, bytes } = await compileStyle(slug, { logLevel: 'error' });
        const committedHtml = normalizeLf(
          await fs.readFile(path.join(REPO_ROOT, 'styles', slug, 'index.html'), 'utf8')
        );
        process.send?.({
          type: 'result',
          idx,
          slug,
          ok: true,
          match: builtHtml === committedHtml,
          bytes,
        });
      }
    } catch (err) {
      process.send?.({
        type: 'result',
        idx,
        slug,
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  });
  process.send?.({ type: 'ready' });
}

if (isDirectRun(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.includes('--worker')) {
    runWorkerLoop().catch((err) => {
      console.error(`[build-style:worker] ERROR: ${err.message}`);
      process.exit(1);
    });
  } else if (args.includes('--all')) {
    const startedAt = Date.now();
    fs.readdir(path.join(REPO_ROOT, 'styles'), { withFileTypes: true })
      .then(async (entries) => {
        const slugs = entries
          .filter((e) => e.isDirectory())
          .map((e) => e.name)
          .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
        const results = await runStyleWorkerPool(slugs, { mode: 'build' });
        const failures = results.filter((r) => !r || !r.ok);
        const sec = ((Date.now() - startedAt) / 1000).toFixed(1);
        if (failures.length > 0) {
          for (const f of failures) {
            console.error(`[build-style] FAILED ${f?.slug}: ${f?.error}`);
          }
          process.exit(1);
        }
        console.log(`[build-style] OK: rebuilt ${results.length} styles in ${sec}s`);
      })
      .catch((err) => {
        console.error(`[build-style] ERROR: ${err.message}`);
        process.exit(1);
      });
  } else {
    const slug = args[0];
    buildStyle(slug).catch((err) => {
      console.error(`[build-style] ERROR: ${err.message}`);
      process.exit(1);
    });
  }
}

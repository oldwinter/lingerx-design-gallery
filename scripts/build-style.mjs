#!/usr/bin/env node
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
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

  const tmpRoot = path.join(REPO_ROOT, 'tmp');
  const tmpOutDir = path.join(
    tmpRoot,
    `build-${slug}-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  );

  try {
    await build({
      root: styleSrcDir,
      base: './',
      configFile: false,
      logLevel,
      plugins: [viteSingleFile()],
      resolve: {
        dedupe: ['gsap'],
      },
      build: {
        target: 'es2022',
        outDir: tmpOutDir,
        emptyOutDir: true,
        assetsInlineLimit: 100_000_000,
        cssCodeSplit: false,
        rollupOptions: {
          output: {
            inlineDynamicImports: true,
          },
        },
      },
    });

    const builtHtmlPath = path.join(tmpOutDir, 'index.html');
    const rawHtml = await fs.readFile(builtHtmlPath, 'utf8');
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
  } finally {
    await fs.rm(tmpOutDir, { recursive: true, force: true }).catch(() => {});
    await fs.rmdir(tmpRoot).catch(() => {});
  }
}

export async function buildStyle(slug) {
  if (!slug) {
    throw new Error('Usage: node scripts/build-style.mjs <slug>');
  }

  validateSlug(slug);
  await syncDesignMd(slug);
  const { html, bytes } = await compileStyle(slug);

  const destHtmlPath = path.join(REPO_ROOT, 'styles', slug, 'index.html');
  await fs.writeFile(destHtmlPath, html, 'utf8');

  console.log(
    `[build-style] OK: styles/${slug}/index.html (${(bytes / 1024).toFixed(1)} KB, externalScripts=0)`
  );
  return { destHtmlPath, bytes, externalScripts: 0 };
}

if (isDirectRun(import.meta.url)) {
  const slug = process.argv[2];
  buildStyle(slug).catch((err) => {
    console.error(`[build-style] ERROR: ${err.message}`);
    process.exit(1);
  });
}

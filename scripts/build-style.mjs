#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

export async function syncDesignMd(slug) {
  const srcDesign = path.join(REPO_ROOT, 'design-mds', slug, 'DESIGN.md');
  const destDesign = path.join(REPO_ROOT, 'styles', slug, 'DESIGN.md');
  try {
    await fs.access(srcDesign);
  } catch {
    throw new Error(`Missing source DESIGN.md at ${srcDesign}`);
  }
  await fs.mkdir(path.dirname(destDesign), { recursive: true });
  await fs.copyFile(srcDesign, destDesign);
  return destDesign;
}

export function countExternalScripts(html) {
  const regex = /<script\b[^>]*\bsrc\s*=\s*["']\s*(?:https?:)?\/\/[^"']+["'][^>]*>/gi;
  const matches = html.match(regex) || [];
  return { count: matches.length, matches };
}

export async function compileStyle(slug, { logLevel = 'info' } = {}) {
  if (!slug) {
    throw new Error('Usage: node scripts/build-style.mjs <slug>');
  }

  const styleDir = path.join(REPO_ROOT, 'styles', slug);
  const styleSrcDir = path.join(styleDir, 'src');
  const entryHtml = path.join(styleSrcDir, 'index.html');

  try {
    await fs.access(entryHtml);
  } catch {
    throw new Error(
      `Missing Vite entry HTML at ${entryHtml}. Ensure styles/${slug}/src/index.html exists.`
    );
  }

  const tmpOutDir = path.join(REPO_ROOT, 'tmp', `build-${slug}`);
  await fs.rm(tmpOutDir, { recursive: true, force: true });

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
    const html = await fs.readFile(builtHtmlPath, 'utf8');
    if (!html.trim()) {
      throw new Error(`Build gate failed for "${slug}": empty output HTML`);
    }

    const { count: extCount, matches } = countExternalScripts(html);
    if (extCount > 0) {
      throw new Error(
        `Build gate failed for "${slug}": found ${extCount} external <script src="..."> tag(s): ${matches.join(', ')}`
      );
    }

    return { html, bytes: Buffer.byteLength(html, 'utf8'), externalScripts: 0 };
  } finally {
    await fs.rm(tmpOutDir, { recursive: true, force: true }).catch(() => {});
  }
}

export async function buildStyle(slug) {
  if (!slug) {
    throw new Error('Usage: node scripts/build-style.mjs <slug>');
  }

  await syncDesignMd(slug);
  const { html, bytes } = await compileStyle(slug);

  const destHtmlPath = path.join(REPO_ROOT, 'styles', slug, 'index.html');
  await fs.writeFile(destHtmlPath, html, 'utf8');

  console.log(
    `[build-style] OK: styles/${slug}/index.html (${(bytes / 1024).toFixed(1)} KB, externalScripts=0)`
  );
  return { destHtmlPath, bytes, externalScripts: 0 };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const slug = process.argv[2];
  buildStyle(slug).catch((err) => {
    console.error(`[build-style] ERROR: ${err.message}`);
    process.exit(1);
  });
}

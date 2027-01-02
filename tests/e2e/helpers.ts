import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { App, Locator, Screen } from 'e2e';
import type { Browser } from '@e2e-dev/web';

export interface CatalogItem {
  slug: string;
  title: string;
  polarity: string;
  radius: string;
  category: string;
  hue: string;
  status: string;
  indexUrl: string;
  designMdUrl: string;
  screenshots: {
    hero: string;
    poly: string;
    airlock: string;
    mobile: string;
  };
}

export interface CatalogData {
  version: string;
  totalCount: number;
  readyCount: number;
  queuedCount: number;
  items: CatalogItem[];
}

export type CapturedErrors = {
  consoleErrors: string[];
  pageErrors: string[];
};

const CATALOG_PATH = resolve(process.cwd(), 'catalog.json');

export function loadCatalog(): CatalogData {
  return JSON.parse(readFileSync(CATALOG_PATH, 'utf8')) as CatalogData;
}

export async function installErrorCapture(browser: Browser): Promise<void> {
  await browser.addInitScript(() => {
    const bucket = { consoleErrors: [] as string[], pageErrors: [] as string[] };
    (window as unknown as { __e2eErrors?: typeof bucket }).__e2eErrors = bucket;

    const originalError = console.error.bind(console);
    console.error = (...args: unknown[]) => {
      bucket.consoleErrors.push(args.map((arg) => String(arg)).join(' '));
      originalError(...args);
    };

    window.addEventListener('error', (event) => {
      bucket.pageErrors.push(event.message || String(event.error || 'window.error'));
    });

    window.addEventListener('unhandledrejection', (event) => {
      bucket.pageErrors.push(String(event.reason || 'unhandledrejection'));
    });
  });
}

export async function readCapturedErrors(browser: Browser): Promise<CapturedErrors> {
  return browser.evaluate<CapturedErrors>(() => {
    const bucket = (window as unknown as { __e2eErrors?: CapturedErrors }).__e2eErrors;
    return bucket ?? { consoleErrors: [], pageErrors: [] };
  });
}

export function galleryCards(screen: Screen): Locator {
  return screen.getByRole('region', '设计风格卡片列表').getByRole('article');
}

export function styleCard(screen: Screen, title: string, slug: string): Locator {
  return galleryCards(screen).filter({
    has: screen.getByRole('heading', `${title} ${slug}`, { level: 2 }),
  });
}

export async function stubExternalFonts(browser: Browser): Promise<void> {
  await browser.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css; charset=utf-8', body: '' }),
  );
  await browser.route('https://fonts.gstatic.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'font/woff2', body: '' }),
  );
}

export async function openGallery(app: App, browser: Browser, screen: Screen): Promise<void> {
  await stubExternalFonts(browser);
  await app.open('/');
  await galleryCards(screen).first().waitFor();
}

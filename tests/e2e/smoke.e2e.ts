import { describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';
import {
  galleryCards,
  installErrorCapture,
  loadCatalog,
  readCapturedErrors,
  stubExternalFonts,
  styleCard,
} from './helpers.ts';

describe('gallery smoke', { tags: ['smoke'] }, () => {
  const catalog = loadCatalog();

  test('loads catalog.json and renders all style cards without runtime errors', async ({
    app,
    browser,
    screen,
  }) => {
    await stubExternalFonts(browser);
    await installErrorCapture(browser);

    const [catalogResponse] = await Promise.all([
      browser.waitForResponse('**/catalog.json'),
      app.open('/'),
    ]);
    await galleryCards(screen).first().waitFor();

    const payload = await catalogResponse.json<{
      totalCount: number;
      readyCount: number;
      items: unknown[];
    }>();
    const errors = await readCapturedErrors(browser);
    const overflowPx = await browser.evaluate(() =>
      Math.max(0, Math.round(document.documentElement.scrollWidth - window.innerWidth)),
    );

    expect(catalogResponse.status).toBe(200);
    expect(payload.totalCount).toBe(catalog.totalCount);
    expect(payload.readyCount).toBe(catalog.readyCount);
    expect(payload.items).toHaveLength(catalog.totalCount);
    await expect(galleryCards(screen)).toHaveCount(catalog.totalCount);
    await expect(styleCard(screen, 'McKinsey', 'mckinsey')).toBeVisible();
    await expect(screen.getByText(`${catalog.readyCount} / ${catalog.totalCount} 已交付`, { exact: false })).toBeVisible();
    expect(overflowPx).toBe(0);
    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });

  test('renders cleanly on a mobile viewport without horizontal overflow', async ({
    app,
    browser,
    screen,
  }) => {
    await browser.setViewport({ width: 390, height: 844 });
    await stubExternalFonts(browser);
    await installErrorCapture(browser);

    await app.open('/');
    await galleryCards(screen).first().waitFor();

    const errors = await readCapturedErrors(browser);
    const overflowPx = await browser.evaluate(() =>
      Math.max(0, Math.round(document.documentElement.scrollWidth - window.innerWidth)),
    );

    await expect(galleryCards(screen)).toHaveCount(catalog.totalCount);
    expect(overflowPx).toBe(0);
    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });
});

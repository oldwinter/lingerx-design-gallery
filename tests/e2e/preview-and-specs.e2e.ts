import { describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { openGallery, styleCard } from './helpers.ts';

describe('style preview and DESIGN.md reader', { tags: ['gallery', 'preview'] }, () => {
  test.beforeEach(async ({ app, browser, screen }) => {
    await openGallery(app, browser, screen);
  });

  test('switches card micro-preview screenshot from Hero to Airlock', async ({
    browser,
    screen,
  }) => {
    const card = styleCard(screen, 'McKinsey', 'mckinsey');

    await card.getByRole('button', 'Airlock').tap();

    await expect(browser.locator('.style-card[data-slug="mckinsey"] .card-stage')).toHaveAttribute(
      'data-shot',
      'airlock',
    );
    await expect(
      browser.locator('.style-card[data-slug="mckinsey"] .card-stage img'),
    ).toHaveAttribute('src', './styles/mckinsey/screenshots/airlock.webp');
  });

  test('opens fullscreen live viewer modal and loads the style iframe', async ({
    browser,
    screen,
  }) => {
    const viewerDialog = screen.getByRole('dialog', '全屏实时活页体验');

    await styleCard(screen, 'McKinsey', 'mckinsey').getByRole('button', '活页体验').tap();

    await expect(viewerDialog).toBeVisible();
    await expect(browser.locator('#viewerTitle')).toHaveText('McKinsey (mckinsey)');
    await expect(browser.locator('#viewerIframe')).toHaveAttribute(
      'src',
      './styles/mckinsey/index.html',
    );
    await expect(browser.frameLocator('#viewerIframe').locator('body')).toBeVisible();
  });

  test('switches fullscreen live viewer to the 390px mobile frame', async ({ browser, screen }) => {
    const viewerDialog = screen.getByRole('dialog', '全屏实时活页体验');
    await styleCard(screen, 'McKinsey', 'mckinsey').getByRole('button', '活页体验').tap();
    await viewerDialog.waitFor();

    await viewerDialog.getByRole('button', '移动 390px').tap();

    await expect
      .poll(() =>
        browser.evaluate(
          () => document.getElementById('viewerFrameWrap')?.classList.contains('is-mobile') ?? false,
        ),
      )
      .toBe(true);
  });

  test('steps to the next ready style in the live viewer using ArrowRight', async ({
    browser,
    screen,
  }) => {
    const viewerDialog = screen.getByRole('dialog', '全屏实时活页体验');
    await styleCard(screen, 'McKinsey', 'mckinsey').getByRole('button', '活页体验').tap();
    await viewerDialog.waitFor();
    await browser.locator('#viewerTitle').filter({ hasText: 'McKinsey (mckinsey)' }).waitFor();

    await browser.keyboard.press('ArrowRight');

    await expect(browser.locator('#viewerTitle')).toHaveText('Svelte (svelte)');
    await expect(browser.locator('#viewerIframe')).toHaveAttribute(
      'src',
      './styles/svelte/index.html',
    );
  });

  test('opens DESIGN.md slide-over drawer and loads specification content', async ({
    browser,
    screen,
  }) => {
    const drawer = screen.getByRole('dialog', 'DESIGN.md 规范阅读器');

    await styleCard(screen, 'McKinsey', 'mckinsey').getByRole('button', 'DESIGN.md').tap();

    await expect(drawer).toBeVisible();
    await expect(browser.locator('#designDrawerTitle')).toContainText('McKinsey');
    await expect(browser.locator('#designDrawerContent')).not.toContainText('加载中');
    await expect(browser.locator('#designDrawerContent')).not.toContainText('加载失败');
    await expect(browser.locator('#designDrawerContent')).toContainText('McKinsey');
  });
});

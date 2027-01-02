import { describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { galleryCards, loadCatalog, openGallery, styleCard } from './helpers.ts';

describe('search and visual filters', { tags: ['gallery', 'filter'] }, () => {
  test.beforeEach(async ({ app, browser, screen }) => {
    await openGallery(app, browser, screen);
  });

  const catalog = loadCatalog();
  const editorialDualCount = catalog.items.filter(
    (item) => item.category === 'editorial' && item.polarity === 'dual',
  ).length;
  const retroCount = catalog.items.filter((item) => item.category === 'retro').length;

  test('filters cards by style name search query', async ({ screen }) => {
    const search = screen.getByLabel('搜索设计风格');

    await search.fill('kraken');

    await expect(galleryCards(screen)).toHaveCount(1);
    await expect(styleCard(screen, 'Kraken', 'kraken')).toBeVisible();
    await expect(screen.getByText(`当前显示 1 / ${catalog.totalCount}`, { exact: false })).toBeVisible();
    await expect(screen.getByRole('banner').getByRole('button', '重置全部筛选')).toBeVisible();
  });

  test('clears an active search query via the clear button', async ({ screen }) => {
    const search = screen.getByLabel('搜索设计风格');
    await search.fill('kraken');
    await screen.getByText(`当前显示 1 / ${catalog.totalCount}`, { exact: false }).waitFor();

    await screen.getByRole('button', '清空搜索').tap();

    await expect(search).toHaveValue('');
    await expect(galleryCards(screen)).toHaveCount(catalog.totalCount);
    await expect(
      screen.getByText(`当前显示 ${catalog.totalCount} / ${catalog.totalCount}`, { exact: false }),
    ).toBeVisible();
  });

  test('displays empty state when search matches no style', async ({ screen }) => {
    await screen.getByLabel('搜索设计风格').fill('nonexistent-design-system-xyz');

    await expect(galleryCards(screen)).toHaveCount(0);
    await expect(screen.getByText('没有匹配当前筛选条件的设计风格')).toBeVisible();
    await expect(screen.getByRole('main').getByRole('button', '重置全部筛选')).toBeVisible();
  });

  test('combines category and polarity filter chips', async ({ screen }) => {
    await screen.getByRole('button', '咨询与出版').tap();
    await screen.getByRole('button', '双模态 Dual').tap();

    await expect(galleryCards(screen)).toHaveCount(editorialDualCount);
    await expect(styleCard(screen, 'McKinsey', 'mckinsey')).toBeVisible();
    await expect(styleCard(screen, 'Svelte', 'svelte')).toHaveCount(0);
  });

  test('resets active visual filters back to the full catalog', async ({ screen }) => {
    const resetBtn = screen.getByRole('banner').getByRole('button', '重置全部筛选');
    await screen.getByRole('button', '复古与实验').tap();
    await screen.getByText(`当前显示 ${retroCount} / ${catalog.totalCount}`, { exact: false }).waitFor();

    await resetBtn.tap();

    await expect(galleryCards(screen)).toHaveCount(catalog.totalCount);
    await expect(resetBtn).toBeHidden();
  });

  test('switches gallery theme between light and dark', async ({ browser, screen }) => {
    const toggleBtn = screen.getByRole('button', '切换浅色与深色画廊主题');

    await toggleBtn.tap();

    await expect(toggleBtn).toHaveText('浅色画廊');
    await expect
      .poll(() => browser.evaluate(() => document.documentElement.getAttribute('data-theme')))
      .toBe('dark');
  });
});

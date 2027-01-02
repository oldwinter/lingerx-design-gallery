import { describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { openGallery, styleCard } from './helpers.ts';

describe('side-by-side compare and shortlist', { tags: ['gallery', 'compare'] }, () => {
  test.beforeEach(async ({ app, browser, screen }) => {
    await openGallery(app, browser, screen);
  });

  test('compares two selected styles side by side in live iframes', async ({ browser, screen }) => {
    const tray = screen.getByRole('region', '多屏对比托盘');
    const compareDialog = screen.getByRole('dialog', '多屏同屏实时对比');
    await styleCard(screen, 'McKinsey', 'mckinsey').getByRole('button', '+ 对比').tap();
    await styleCard(screen, 'Warp', 'warp').getByRole('button', '+ 对比').tap();
    await tray.getByRole('button', '打开 2 屏实时对比').waitFor();

    await tray.getByRole('button', '打开 2 屏实时对比').tap();

    await expect(compareDialog).toBeVisible();
    await expect(browser.locator('#compareStage .compare-pane')).toHaveCount(2);
    await expect(
      browser.locator('#compareStage .compare-pane[data-slot="0"] iframe'),
    ).toHaveAttribute('src', './styles/mckinsey/index.html');
    await expect(
      browser.locator('#compareStage .compare-pane[data-slot="1"] iframe'),
    ).toHaveAttribute('src', './styles/warp/index.html');
  });

  test('switches the second compare pane to a different style while keeping the first unchanged', async ({
    browser,
    screen,
  }) => {
    const tray = screen.getByRole('region', '多屏对比托盘');
    const compareDialog = screen.getByRole('dialog', '多屏同屏实时对比');
    await styleCard(screen, 'McKinsey', 'mckinsey').getByRole('button', '+ 对比').tap();
    await styleCard(screen, 'Warp', 'warp').getByRole('button', '+ 对比').tap();
    await tray.getByRole('button', '打开 2 屏实时对比').tap();
    await compareDialog.waitFor();

    await compareDialog.getByRole('combobox', '切换第 2 格风格').selectOption({ value: 'kraken' });

    await expect(
      browser.locator('#compareStage .compare-pane[data-slot="0"] iframe'),
    ).toHaveAttribute('src', './styles/mckinsey/index.html');
    await expect(
      browser.locator('#compareStage .compare-pane[data-slot="1"] iframe'),
    ).toHaveAttribute('src', './styles/kraken/index.html');
  });

  test('switches side-by-side compare stage to 390px mobile layout', async ({ browser, screen }) => {
    const tray = screen.getByRole('region', '多屏对比托盘');
    const compareDialog = screen.getByRole('dialog', '多屏同屏实时对比');
    await styleCard(screen, 'McKinsey', 'mckinsey').getByRole('button', '+ 对比').tap();
    await styleCard(screen, 'Warp', 'warp').getByRole('button', '+ 对比').tap();
    await tray.getByRole('button', '打开 2 屏实时对比').tap();
    await compareDialog.waitFor();

    await compareDialog.getByRole('button', '移动 390px 对比').tap();

    await expect(browser.locator('#compareStage .compare-pane')).toHaveCount(2);
    await expect
      .poll(() =>
        browser.evaluate(
          () => document.getElementById('compareStage')?.classList.contains('is-mobile') ?? false,
        ),
      )
      .toBe(true);
  });

  test('persists starred styles and shortlist notes across page reload', async ({
    browser,
    screen,
  }) => {
    const shortlistBtn = screen.getByRole('button', /^★ 收藏清单/);
    const shortlistDialog = screen.getByRole('dialog', '收藏与筛选清单导出');
    const krakenNote = browser.locator('textarea[data-note-slug="kraken"]');
    const mckinseyNote = browser.locator('textarea[data-note-slug="mckinsey"]');
    const noteText = 'Dark fintech candidate with strong purple contrast';

    await styleCard(screen, 'McKinsey', 'mckinsey').getByRole('button', '收藏 McKinsey').tap();
    await styleCard(screen, 'Kraken', 'kraken').getByRole('button', '收藏 Kraken').tap();
    await shortlistBtn.tap();
    await krakenNote.waitFor();

    // Edit the second shortlisted item's note, then reload to verify localStorage persistence.
    await krakenNote.fill(noteText);
    await browser.reload();
    await styleCard(screen, 'McKinsey', 'mckinsey').waitFor();
    await shortlistBtn.tap();
    await shortlistDialog.waitFor();

    await expect(browser.locator('#shortlistCountBadge')).toHaveText('2');
    await expect(krakenNote).toHaveValue(noteText);
    await expect(mckinseyNote).toHaveValue('');
  });

  test('removes the second shortlisted style without affecting the first', async ({
    browser,
    screen,
  }) => {
    const shortlistBtn = screen.getByRole('button', /^★ 收藏清单/);
    const mckinseyItem = browser.locator('#shortlistBody .shortlist-item[data-shortlist-slug="mckinsey"]');
    const krakenItem = browser.locator('#shortlistBody .shortlist-item[data-shortlist-slug="kraken"]');

    await styleCard(screen, 'McKinsey', 'mckinsey').getByRole('button', '收藏 McKinsey').tap();
    await styleCard(screen, 'Kraken', 'kraken').getByRole('button', '收藏 Kraken').tap();
    await shortlistBtn.tap();
    await krakenItem.waitFor();

    await krakenItem.getByRole('button', '移除').tap();

    await expect(browser.locator('#shortlistCountBadge')).toHaveText('1');
    await expect(krakenItem).toHaveCount(0);
    await expect(mckinseyItem).toBeVisible();
  });
});

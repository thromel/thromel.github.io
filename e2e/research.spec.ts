import { expect, test } from '@playwright/test';

test('Research finds the homepage paper by acronym and restores the filter on Back', async ({
  page,
}) => {
  await page.goto('/publications/');
  const search = page.getByRole('searchbox', { name: 'Search publications' });
  await expect(search).toHaveAttribute('data-hydrated', 'true');
  await search.fill('SHIFT');
  await expect(page.locator('.pub-count')).toContainText('Showing 1 of');
  const article = page.locator('#romel2026shift');
  await article.getByRole('button', { name: 'Abstract' }).click();
  await expect(article.locator('.pub-panel.abstract')).toContainText('SHIFT');
  await article.getByRole('heading').getByRole('link').click();
  await expect(page).toHaveURL(/\/publications\/romel2026shift\/$/);
  await page.goBack();
  await expect(search).toHaveValue('SHIFT');
  await expect(page.locator('.bibliography li')).toHaveCount(1);
  await page.getByRole('button', { name: 'Clear search' }).press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await expect(page.locator('.pub-count')).toBeEmpty();
});

for (const detail of [false, true]) {
  test(`Copy BibTeX works with and without clipboard access on the ${detail ? 'paper' : 'list'} page`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 810 });
    await page.goto(detail ? '/publications/romel2026shift/' : '/publications/');
    if (!detail) {
      await expect(page.getByRole('searchbox')).toHaveAttribute('data-hydrated', 'true');
      await page.locator('#romel2026shift').getByRole('button', { name: 'BibTeX' }).click();
    }
    const block = page.locator(
      detail ? '.pub-section:has(#pub-bibtex-code)' : '#romel2026shift .pub-panel.bibtex',
    );
    const code = await block.locator('pre').textContent();
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: () => Promise.reject(new Error('Clipboard unavailable')) },
      });
    });
    const copy = block.getByRole('button', { name: 'Copy BibTeX' });
    await copy.click();
    await expect(block.getByRole('status')).toContainText('manually');
    expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(code);
    expect(await block.locator('pre').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    );
    await page.evaluate(() => {
      navigator.clipboard.writeText = async (value) => {
        document.body.dataset.copied = value;
      };
    });
    await copy.click();
    await expect(block.getByRole('status')).toHaveText('Copied');
    expect(await page.locator('body').getAttribute('data-copied')).toBe(code);
  });
}

test('large text leaves the navigation and research controls within reach', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Toggle navigation' });
  await expect(menu).toBeHidden();
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  await expect(menu).toBeVisible();
  await menu.click();
  await expect(page.locator('#navbar-collapse [data-search-toggle]')).toBeVisible();
  await menu.press('Escape');
  await page.setViewportSize({ width: 320, height: 800 });
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 320);
  await page.getByText('Full bio', { exact: true }).click();
  await expect(page.locator('#home-about p').first()).toBeVisible();
  const stops = page.getByRole('tablist', { name: 'Education and experience' }).getByRole('tab');
  await expect(stops).toHaveCount(4);
  for (const stop of await stops.all()) {
    const label = await stop.locator('.place-label').boundingBox();
    const date = await stop.locator('.date').boundingBox();
    expect(label!.y + label!.height).toBeLessThanOrEqual(date!.y);
  }
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 320);
  for (const path of ['/publications/', '/publications/romel2026shift/']) {
    await page.goto(path);
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    await expect(page.locator('html')).toHaveCSS('font-size', '32px');
    await expect(page.locator('.post-header img')).toBeHidden();
    await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 320);
  }
});

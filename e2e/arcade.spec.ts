import { expect, test } from '@playwright/test';

test('the homepage prompt links to the arcade and the two games link to each other', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('[data-ask-toggle]').click();
  const input = page.locator('#portfolio-ask').getByRole('textbox');
  await input.fill('/play');
  await input.press('Enter');
  await page.getByRole('link', { name: 'Open the arcade' }).click();
  await expect(page.locator('branch-hop')).toBeVisible();
  await page.getByRole('link', { name: 'Memory Bits' }).click();
  await expect(page.locator('memory-bits')).toBeVisible();
  await page.getByRole('link', { name: 'Portfolio' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('Branch Hop pauses, offers retries and resets after the last life', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 760 });
  await page.goto('/arcade/branch-hop/');
  const game = page.locator('branch-hop');
  await expect(game).toHaveAttribute('data-state', 'ready');
  await game.locator('.primary').click();
  await page.keyboard.press('Escape');
  await expect(game).toHaveAttribute('data-state', 'paused');
  for (const left of [2, 1, 0]) {
    await game.locator('.primary').click();
    await expect(game).toHaveAttribute('data-state', left ? 'hit' : 'lost');
    await expect(page.locator('[data-spent]')).toHaveCount(3 - left);
  }
  await game.locator('.primary').click();
  await expect(game).toHaveAttribute('data-state', 'playing');
  await expect(page.locator('[data-spent]')).toHaveCount(0);
});

test('all ten jumps are reachable, and the record persists after replay', async ({ page }) => {
  const time = new Date('2026-01-01T12:00:00Z');
  await page.clock.install({ time });
  await page.addInitScript(() => {
    Math.random = () => 0.5;
  });
  await page.goto('/arcade/branch-hop/');
  await page.clock.pauseAt(new Date(time.getTime() + 30000));
  const game = page.locator('branch-hop');
  await page.keyboard.press('Space');
  // Jump just before each crossing with a fixed gap between successive bugs.
  await page.clock.runFor(1170);
  for (let n = 0; n < 10; n++) {
    await page.keyboard.press('Space');
    await page.clock.runFor(n === 9 ? 800 : Math.round(231000 / (132 + n * 7)));
    await expect(game.locator('[data-count]')).toHaveText(String(n + 1));
  }
  await expect(game).toHaveAttribute('data-state', 'won');
  await page.keyboard.press('Space');
  await expect(game.locator('[data-count]')).toHaveText('0');
  await page.reload();
  await expect(game.locator('[data-best]')).toHaveText('10');
});

test('Memory Bits handles a miss, six matches and replay on a narrow screen', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0.999;
  });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/arcade/memory-bits/');
  const game = page.locator('memory-bits');
  const tiles = game.locator('[data-tile]');
  await expect(tiles).toHaveCount(12);
  await tiles.first().press('Enter');
  await page.keyboard.press('ArrowRight');
  await expect(tiles.nth(1)).toBeFocused();
  await page.keyboard.press('Space');
  await expect(game.locator('[data-moves]')).toHaveText('1');
  await expect(game.locator('[data-state="open"]')).toHaveCount(2);
  for (let i = 0; i < 6; i++) {
    await tiles.nth(6 + i).click();
    await tiles.nth(i).click();
  }
  await expect(game).toHaveAttribute('data-won', '');
  await expect(game.locator('[data-moves]')).toHaveText('7');
  await expect(game.locator('[data-pairs]')).toHaveText('6');
  await game.locator('[data-restart]').click();
  await expect(game.locator('[data-state="hidden"]')).toHaveCount(12);
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 320);
});

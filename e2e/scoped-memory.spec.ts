import { expect, test } from '@playwright/test';

const article = '/blog/scoped-memory/';

test('a bedtime exception changes the music and stays out of the morning run', async ({ page }) => {
  await page.goto(article);
  const player = page.locator('#player');
  const edit = player.locator('.primary[data-edit]');
  const audio = player.locator('audio');
  const track = player.locator('.song strong');
  const save = player.getByRole('button', { name: 'Save rule' });
  await expect(track).toHaveText('Midnight Kick');
  await player.locator('.disc').click();
  await expect
    .poll(() => audio.evaluate((a) => (a as HTMLAudioElement).currentTime))
    .toBeGreaterThan(0);
  await edit.click();
  await expect(page.getByRole('radio', { name: /winding down/ })).toBeChecked();
  await save.click();
  await expect(track).toHaveText('Moon Drift');
  await expect(player.locator('[data-memory]')).toHaveText('Memory left out');
  await player.locator('[data-scene-choice=run]').click();
  await expect(track).toHaveText('Sunrise Sprint');
  await expect(player.locator('[data-memory]')).toHaveText('Memory included');
  await edit.click();
  await page.getByRole('radio', { name: 'For every playlist' }).check();
  await save.click();
  await expect(track).toHaveText('Soft Horizon');
  await expect(audio).toHaveJSProperty('paused', false);
  await player.getByRole('button', { name: 'Mute', exact: true }).click();
  await expect(audio).toHaveJSProperty('muted', true);
  await edit.click();
  await player.locator('[data-remove]').click();
  await expect(track).toHaveText('Sunrise Sprint');
  await player.locator('[data-reset]').click();
  await expect(track).toHaveText('Midnight Kick');
  await expect(audio).toHaveJSProperty('paused', true);
  await expect(audio).toHaveJSProperty('muted', false);
});

test('the study comparison and walkthrough are usable on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(article);
  await expect(page.locator('video')).toHaveAttribute('controls', '');
  await expect(page.locator('video source')).toHaveAttribute('src', /scoped-memory.mp4$/);
  await expect(page.locator('#compare strong').last()).toHaveText('Memory left out');
  await page.locator('#compare').getByText('Morning run').click();
  await expect(page.locator('#compare strong').last()).toHaveText('Memory included');
  await page.getByRole('button', { name: 'Did it work?' }).click();
  await expect(page.locator('.bars:visible b')).toHaveText(['6/20', '3/20']);
  await page.getByRole('button', { name: 'After an initial mistake' }).click();
  await expect(page.locator('.bars:visible b')).toHaveText(['2/12', '2/14']);
  await page.getByRole('button', { name: 'Where did people click?' }).click();
  await expect(page.locator('.dots span')).toHaveCount(20);
  await expect(page.locator('#result-2')).toBeVisible();
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 360);
});

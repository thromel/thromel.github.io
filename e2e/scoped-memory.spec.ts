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
  const video = page.locator('#walkthrough iframe');
  await expect(video).toHaveAttribute(
    'src',
    /^https:\/\/www\.youtube-nocookie\.com\/embed\/Xi0ozHsIn8o\?/,
  );
  await expect(video).toHaveAccessibleName(/Right Memory, Wrong Time/);
  await expect(page.getByRole('link', { name: 'Watch on YouTube' })).toHaveAttribute(
    'href',
    'https://youtu.be/Xi0ozHsIn8o',
  );
  await expect(page.locator('#compare strong').last()).toHaveText('Memory left out');
  await page.locator('#compare').getByText('Morning run').click();
  await expect(page.locator('#compare strong').last()).toHaveText('Memory included');
  await page.getByRole('button', { name: 'What carried over?' }).click();
  await expect(page.locator('.bars:visible b')).toHaveText(['6/20', '4/20']);
  await page.getByRole('button', { name: 'After initial misuse' }).click();
  await expect(page.locator('.bars:visible b')).toHaveText(['6/20', '3/19']);
  await page.getByRole('button', { name: 'Which suggestions appeared?' }).click();
  await expect(page.locator('.dots span')).toHaveCount(20);
  await expect(page.locator('#result-2 .key span')).toHaveText([
    '7 displayed',
    '12 hidden',
    '1 never generated',
  ]);
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 360);
});

test('the walkthrough link stops the sample music and opens the inline player', async ({
  page,
}) => {
  await page.goto(article);
  await page.locator('#player .disc').click();
  const audio = page.locator('#player audio');
  await expect(audio).toHaveJSProperty('paused', false);
  await page.getByRole('link', { name: 'Watch the study demo (2:58)' }).click();
  await expect(page.locator('#walkthrough iframe')).toBeInViewport();
  await expect(audio).toHaveJSProperty('paused', true);
});

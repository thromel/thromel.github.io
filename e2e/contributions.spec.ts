import { expect, test } from '@playwright/test';

import pulls from '../src/data/contributions.json' with { type: 'json' };

const route = '/projects/open-source/';
const repos = new Set(pulls.map((pr) => pr.repo));

test('Projects and the homepage open the illustrated contribution archive', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/projects/');
  await page.getByRole('link', { name: 'Open source', exact: true }).click();
  await expect(page).toHaveURL(route);
  await expect(page).toHaveTitle(/^Open source/);
  await expect(page.locator('main h1')).toHaveText('Open source');
  await expect(page.locator('.intro p')).toHaveText(
    `${pulls.length} merged pull requests across ${repos.size} repositories.`,
  );
  await expect(page.locator('.story h3')).toHaveText([
    'RefactoringMiner',
    'TypeScript Go',
    'Entity Framework Core',
  ]);
  await expect(page.locator('.history span')).toHaveCount(repos.size);
  for (const image of await page.locator('.river img, .story img').all()) {
    await expect
      .poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(0);
  }
  const pulse = page.locator('.river .pulse').first();
  await expect(pulse).not.toHaveCSS('animation-name', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(pulse).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.history span').first()).toHaveCSS('animation-name', 'none');
  await page.locator('[data-ask-toggle]').click();
  const dialog = page.locator('#portfolio-ask');
  await dialog.getByRole('button', { name: '/oss' }).click();
  await dialog.getByRole('link', { name: 'Browse contributions' }).click();
  await expect(page).toHaveURL(route + '#by-repository');
  await expect(dialog).toBeHidden();
  await page.locator('#site-navbar .nav-brand').click();
  await page.getByRole('link', { name: /Open source contributions|merged pull requests/ }).click();
  await expect(page).toHaveURL(route);
  await page.locator('[data-ascii-toggle]').click();
  await expect(page.locator('main .ascii-print[data-printed]')).toHaveCount(4);
  expect(errors).toEqual([]);
});

test('the mobile archive includes every saved PR and works without client scripts', async ({
  browser,
}) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 760 },
  });
  try {
    await page.goto(route);
    const toggle = page.locator('.more > summary');
    await toggle.press('Enter');
    await expect(page.locator('.repo:visible')).toHaveCount(repos.size);
    const summaries = page.locator('.repo > summary');
    await summaries.first().press('Space');
    await expect(page.locator('.repo').first().locator('.pull').first()).toBeVisible();
    await summaries.first().press('Enter');
    await expect(page.locator('.repo').first().locator('.pull').first()).toBeHidden();
    const links = await page.locator('.repo .pull').evaluateAll((anchors) =>
      anchors.map((a) => ({
        href: a.getAttribute('href'),
        mergedAt: a.querySelector('time')?.dateTime,
        title: a.querySelector('.title')?.textContent?.trim(),
      })),
    );
    expect(links).toHaveLength(pulls.length);
    for (const { repo, number, title, mergedAt } of pulls) {
      expect(links).toContainEqual({
        href: `https://github.com/${repo}/pull/${number}`,
        title,
        mergedAt,
      });
    }
    await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 320);
    await toggle.click();
    await expect(page.locator('.more .repo').first()).toBeHidden();
  } finally {
    await page.close();
  }
});

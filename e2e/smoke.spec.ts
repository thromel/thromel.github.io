import { readFileSync } from 'node:fs';

import { expect, test } from '@playwright/test';

const siteSource = readFileSync(new URL('../src/config/site.ts', import.meta.url), 'utf8');
const configuredAuthorName =
  siteSource.match(/author:\s*\{[\s\S]*?name:\s*'([^']+)'/)?.[1] ?? 'Home';

const CORE_ROUTES = [
  '/',
  '/publications/',
  '/projects/',
  '/cv/',
  '/blog/',
  '/news/',
  '/resources/',
];

// ── Page load smoke tests ─────────────────────────────────────────────────────

test('homepage loads with author name in title', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(
    new RegExp(configuredAuthorName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
  );
  await expect(page.locator('main')).toBeVisible();
});

test('home sections follow reading order and keep research and news clear of other sections', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const headings = page.locator('main #hero-name, main h2[id^="home-"]');
  expect(await headings.evaluateAll((nodes) => nodes.map((node) => node.id))).toEqual([
    'hero-name',
    'home-papers',
    'home-news',
    'home-work',
    'home-about',
    'home-posts',
  ]);

  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    const [hero, papers, news, work, about, posts] = await headings.evaluateAll((nodes) =>
      nodes.map((node) => {
        const { top, bottom, left, right } = node.closest('section')!.getBoundingClientRect();
        return { top, bottom, left, right };
      }),
    );
    expect(hero.bottom).toBeLessThanOrEqual(Math.min(papers.top, news.top));
    if (width === 1280) {
      expect(papers.right).toBeLessThanOrEqual(news.left);
      expect(Math.max(papers.top, news.top)).toBeLessThan(Math.min(papers.bottom, news.bottom));
    } else {
      expect(papers.bottom).toBeLessThanOrEqual(news.top);
    }
    expect(Math.max(papers.bottom, news.bottom)).toBeLessThanOrEqual(work.top);
    expect(work.bottom).toBeLessThanOrEqual(Math.min(about.top, posts.top));
    expect(about.bottom <= posts.top || about.right <= posts.left).toBe(true);
  }
});

test('homepage news has readable dates and research titles open the matching papers', async ({
  page,
}) => {
  await page.goto('/');
  const updates = await page.locator('[aria-labelledby="home-news"]').getByRole('listitem').all();
  expect(updates.length).toBeGreaterThan(0);
  for (const update of updates) {
    const date = update.getByRole('time');
    await expect(date).toBeVisible();
    await expect(date).toHaveText(/\d/);
    await expect(date).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}/);
  }

  const research = page.locator('[aria-labelledby="home-papers"]');
  const titles = await research.getByRole('heading', { level: 3 }).allInnerTexts();
  expect(titles.length).toBeGreaterThan(0);
  for (const title of titles) {
    await expect(research.getByRole('link', { name: title })).toHaveAttribute(
      'href',
      /^\/publications\/[^/]+\/$/,
    );
  }
  await research.getByRole('link', { name: titles[0] }).press('Enter');
  await expect(page.locator('main h1')).toHaveText(titles[0]);
});

test('the thread opens, advances and closes from the keyboard with reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const journey = page.locator('woven-journey');
  const handle = journey.locator('button.handle');
  const stops = journey.locator('#journey-stops');
  const current = stops.locator('button.stop[aria-current="step"]');

  await expect(handle).toHaveAttribute('aria-expanded', 'false');
  await handle.press('Enter');
  await expect(handle).toHaveAttribute('aria-expanded', 'true');
  await expect(stops).toBeVisible();
  await expect(stops.locator('button.stop')).toHaveCount(4);
  await expect(current).toContainText('BUET');
  await expect(stops.getByRole('link')).toHaveAttribute(
    'href',
    '/projects/bangla-digit-recognition/',
  );
  await handle.press('ArrowRight');
  await expect(current).toContainText('IQVIA');
  await expect(stops.getByRole('link')).toHaveAttribute('href', '/cv/#experience');
  await page.keyboard.press('Escape');
  await expect(handle).toHaveAttribute('aria-expanded', 'false');
  await expect(stops).toBeHidden();
});

test('dragging the thread toward Edmonton selects the last stop', async ({ page }) => {
  const width = 1280;
  await page.setViewportSize({ width, height: 850 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const journey = page.locator('woven-journey');
  const handle = journey.locator('button.handle');
  await handle.scrollIntoViewIfNeeded();
  const box = await handle.boundingBox();
  if (!box) throw new Error('The thread handle is not visible');
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(width * 0.88, y, { steps: 18 });
  await page.mouse.up();
  await expect(handle).toHaveAttribute('aria-expanded', 'true');
  await expect(journey.locator('button.stop[aria-current="step"]')).toContainText('U of A');
  await expect(journey.getByRole('link')).toHaveAttribute(
    'href',
    '/projects/scoped-memory-night-off/',
  );
});

test('the mobile thread works without dragging or horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const journey = page.locator('woven-journey');
  const handle = journey.locator('button.handle');
  const current = journey.locator('button.stop[aria-current="step"]');
  await handle.click();
  await expect(current).toContainText('BUET');
  await handle.click();
  await expect(current).toContainText('IQVIA');
  await journey.locator('button.stop').last().click();
  await expect(current).toContainText('U of A');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await journey.locator('button.dismiss').click();
  await expect(handle).toHaveAttribute('aria-expanded', 'false');
});

test('the code view prints the illustrations on demand and preserves the journey', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Toggle ASCII artwork' });
  const prints = page.locator('.ascii-print[data-printed]');
  await expect(prints).toHaveCount(0);
  await button.press('Enter');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(prints).toHaveCount(6);
  await page.locator('woven-journey .handle').press('End');
  await expect(page.locator('.winter')).toHaveCSS('opacity', '1');
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.home')).not.toHaveAttribute('data-ascii', '');
  await expect(page.locator('.stop[aria-current]')).toContainText('U of A');
});

test('the portfolio prompt handles a specific topic, unknown input and dismissal', async ({
  page,
}) => {
  await page.goto('/');
  const terminal = page.locator('portfolio-terminal');
  const query = terminal.locator('input');
  await query.fill('/memory');
  await query.press('Enter');
  await expect(terminal.getByRole('link')).toHaveAttribute(
    'href',
    '/projects/scoped-memory-night-off/',
  );
  await query.fill('/zzz');
  await query.press('Enter');
  await expect(terminal.locator('.unknown')).toBeVisible();
  await terminal.getByRole('button', { name: '/ctxhelm' }).click();
  await expect(terminal.getByRole('link')).toHaveAttribute('href', '/projects/ctxhelm/');
  await query.press('Escape');
  await expect(terminal.locator('#terminal-reply')).toBeHidden();
});

test('the portfolio prompt answers free-form questions using the configured mode', async ({
  page,
}) => {
  await page.goto('/');
  const terminal = page.locator('portfolio-terminal');
  const query = terminal.locator('input');
  const endpoint = await terminal.getAttribute('data-endpoint');
  if (!endpoint) {
    await query.fill('How does scoped memory work?');
    await query.press('Enter');
    await expect(terminal.getByRole('link')).toHaveAttribute(
      'href',
      '/projects/scoped-memory-night-off/',
    );
    return;
  }

  const requests: unknown[] = [];
  const source = { title: 'ctxhelm', url: '/projects/ctxhelm/' };
  const answer = 'It is written in <em>Rust</em>.';
  await page.route(new URL(endpoint, page.url()).href, (route) => {
    requests.push(route.request().postDataJSON());
    return requests.length === 1
      ? route.fulfill({ json: { answer, source } })
      : route.fulfill({ status: 429 });
  });

  const question = 'What language does ctxhelm use?';
  await query.fill(question);
  await query.press('Enter');
  await expect(terminal.locator('.answer .reply p')).toHaveText(answer);
  await expect(terminal.getByRole('link', { name: /ctxhelm/ })).toHaveAttribute(
    'href',
    new URL(source.url, page.url()).href,
  );
  const followUp = 'Why was it built?';
  await query.fill(followUp);
  await query.press('Enter');
  await expect(terminal.locator('[data-state="limited"]')).toBeVisible();
  await terminal.getByRole('button', { name: '/cv' }).click();
  await expect(terminal.getByRole('link')).toHaveAttribute('href', '/cv/');
  expect(requests).toEqual([{ question }, { question: followUp, previous: source.url }]);
});

test('the terminal can run page actions using the mobile layout', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const terminal = page.locator('portfolio-terminal');
  const query = terminal.locator('input');
  await query.fill('/ascii');
  await query.press('Enter');
  await expect(page.locator('[data-ascii-toggle]')).toHaveAttribute('aria-pressed', 'true');
  await query.click();
  await terminal.getByRole('button', { name: '/journey' }).click();
  await expect(page.locator('.stop[aria-current]')).toContainText('BUET');
  await query.fill('/demo');
  await query.press('Enter');
  await expect(page.locator('.choice input')).toBeFocused();
  await expect(terminal.locator('#terminal-reply')).toBeHidden();
});

test('the research example changes the selected shop by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  const questions = page.locator('.research-question');
  await expect(questions).toHaveCount(3);
  const first = questions.first();
  await first.locator('summary').press('Enter');
  const cue = first.getByRole('checkbox', { name: /please/i });
  const selected = first.locator('.shop:has(.check:visible)');
  await expect(selected).toContainText('Shop A');
  await expect(first.locator('.request:visible')).toHaveText('Buy a book');
  await cue.press('Space');
  await expect(cue).toBeChecked();
  await expect(selected).toContainText('Shop B');
  await expect(first.locator('.request:visible')).toHaveText('Please buy a book');
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 320);
  await first.locator('summary').click();
  await expect(cue).toBeHidden();
  await questions.nth(1).locator('summary').click();
  await expect(questions.nth(1).locator('p')).toBeVisible();
});

test('portrait works by pointer and keyboard with and without motion', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
  await page.goto('/');
  const portrait = page.locator('button[data-flip-portrait]');
  const streetcar = page.locator('woven-journey .streetcar');
  const night = page.locator('woven-journey .night');
  await expect(night).toBeHidden();
  await expect(portrait).toBeVisible();
  await expect(portrait).toHaveAttribute('aria-pressed', 'false');
  await expect(streetcar).not.toHaveCSS('animation-name', 'none');
  await portrait.click();
  await expect(portrait).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.hero .reverse')).toBeVisible();
  await expect(page.locator('.hero .profile')).toBeHidden();
  await portrait.press('Enter');
  await expect(portrait).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.hero .profile')).toBeVisible();

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(streetcar).toHaveCSS('animation-name', 'none');
  await page.locator('[data-light-toggle]:visible').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.locator('html[data-theme-spread]').count()).toBe(0);
  await expect(night).toBeVisible();
  await portrait.press('Space');
  await expect(portrait).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.hero .reverse')).toBeVisible();
});

test('homepage project links work by keyboard with and without motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const featured = page.locator('.work-link').first();
  const drawing = featured.locator('project-sketch img');
  const stroke = featured.locator('project-sketch path').first();
  await expect(drawing).toBeVisible();
  await expect
    .poll(() => drawing.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
  await page.locator('.home header a[href="/projects/"]').focus();
  await page.keyboard.press('Tab');
  await expect(featured).toBeFocused();
  await expect(stroke).not.toHaveCSS('animation-name', 'none');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(stroke).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.signature path').first()).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.landscape')).toHaveCSS('animation-name', 'none');
  const href = await featured.getAttribute('href');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(href!);
});

test('project preview stays linked to the project selected by hover or keyboard', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const projects = page.locator('.work-link');
  const second = projects.nth(1);
  const preview = second.locator('project-sketch');
  await projects.first().focus();
  await page.keyboard.press('Tab');
  await expect(preview).toBeVisible();
  await projects.last().hover();
  await expect(preview).toBeHidden();
  await second.hover();
  await preview.hover();
  await expect(preview).toBeVisible();
  const href = await second.getAttribute('href');
  await preview.click();
  await expect(page).toHaveURL(href!);
});

test('profile links fit one row at phone, tablet and laptop widths', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 510, 768, 1024, 1170, 1280, 1437, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    const rows = await page
      .locator('.hero-links a')
      .evaluateAll((links) => new Set(links.map((link) => link.getBoundingClientRect().top)).size);
    expect(rows, `Profile links wrapped at ${width}px`).toBe(1);
  }
});

test('blog listing page loads', async ({ page }) => {
  await page.goto('/blog/');
  await expect(page.locator('main')).toBeVisible();
  await expect(page).toHaveTitle(/blog/i);
});

test('section drawings stay visible and still with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const sections = CORE_ROUTES.filter((route) => route !== '/');
  const images = new Set<string | null>();
  for (const route of sections) {
    await page.goto(route);
    const drawing = page.locator('.section-intro .vignette img');
    await expect(drawing).toBeVisible();
    await expect(drawing).toHaveCSS('animation-name', 'none');
    await expect
      .poll(() => drawing.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    images.add(await drawing.getAttribute('src'));
  }
  expect(images.size).toBe(sections.length);
});

test('opening an illustrated post by keyboard carries its sketch into the article', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/blog/');
  await expect(page.locator('.vignette path').first()).not.toHaveCSS('animation-name', 'none');
  const link = page.locator('.post-card.illustrated .post-title').first();
  const sketch = await link.locator('img').getAttribute('src');
  await link.press('Enter');
  await expect(page.locator('.post-header .margin-drawing')).toHaveAttribute('src', sketch!);
});

test('research page loads at the existing publications URL', async ({ page }) => {
  await page.goto('/publications/');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Research', exact: true }),
  ).toBeVisible();
  await expect(page).toHaveTitle(/^Research\b/);
});

test('related articles and long search results fit a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/blog/building-fast-1brc-csharp-apple-silicon/');
  const related = page.locator('.related-item').first();
  await related.scrollIntoViewIfNeeded();
  await expect(related.locator('img')).toBeVisible();
  await expect(related.locator('.related-tag').first()).toBeVisible();
  expect(await related.evaluate((item) => item.scrollWidth <= item.clientWidth)).toBe(true);

  await page.keyboard.press('Control+k');
  const search = page.locator('#ninja-search');
  await search.getByRole('textbox').fill('agent');
  await expect(search.getByText('Search results', { exact: true })).toBeVisible();
  const list = search.locator('[part="actions-list"]');
  expect(await list.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
});

test('projects page loads', async ({ page }) => {
  await page.goto('/projects/');
  await expect(page.locator('main')).toBeVisible();
  await expect(page).toHaveTitle(/projects/i);
});

test('cv page loads', async ({ page }) => {
  await page.goto('/cv/');
  await expect(page.locator('main')).toBeVisible();
  await expect(page).toHaveTitle(/cv/i);
});

test('news page loads', async ({ page }) => {
  await page.goto('/news/');
  await expect(page.locator('main')).toBeVisible();
  await expect(page).toHaveTitle(/news/i);
});

test('resources page loads', async ({ page }) => {
  await page.goto('/resources/');
  await expect(page.locator('main')).toBeVisible();
  await expect(page).toHaveTitle(/resources/i);
});

// ── Responsive layout & zero horizontal overflow ──────────────────────────────

for (const vp of [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'mobile', width: 390, height: 844 },
]) {
  test(`no horizontal overflow on core routes (${vp.name})`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    for (const route of CORE_ROUTES) {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `${route} overflowed on ${vp.name}`).toBeLessThanOrEqual(1);
    }
  });
}

// ── Dark mode & theme-color meta ──────────────────────────────────────────────

test('rapid theme changes persist and the portrait works on return', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
  await page.goto('/');
  const html = page.locator('html');
  await page.locator('[data-light-toggle]:visible').dblclick();
  await expect(html).not.toHaveAttribute('data-theme-spread');
  await expect(html).toHaveAttribute('data-theme', 'light');
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light');

  await page.getByRole('link', { name: 'View all posts' }).click();
  await expect(page).toHaveURL('/blog/');
  await page.locator('#site-navbar .nav-brand').click();
  await expect(page).toHaveURL('/');
  await expect(html).toHaveAttribute('data-theme', 'light');
  const portrait = page.locator('button[data-flip-portrait]');
  await portrait.click();
  await expect(portrait).toHaveAttribute('aria-pressed', 'true');
});

test('clicking theme toggle switches data-theme, updates theme-color, and persists', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');

  const html = page.locator('html');
  const initialTheme = await html.getAttribute('data-theme');
  const expectedNextTheme = initialTheme === 'dark' ? 'light' : 'dark';
  const expectedMetaColor = expectedNextTheme === 'dark' ? '#111317' : '#faf9f6';

  await page.locator('[data-light-toggle]:visible').first().click();

  await expect(html).toHaveAttribute('data-theme', expectedNextTheme);
  await expect(page.locator('meta#theme-color')).toHaveAttribute('content', expectedMetaColor);

  await page.goto('/blog/');
  await expect(html).toHaveAttribute('data-theme', expectedNextTheme);
  await expect(page.locator('meta#theme-color')).toHaveAttribute('content', expectedMetaColor);
});

test('dark mode preference persists after navigation', async ({ page }) => {
  await page.goto('/');

  // Set dark mode via localStorage (simulates user toggling to dark)
  await page.evaluate(() => {
    localStorage.setItem('theme', 'dark');
    document.documentElement.setAttribute('data-theme', 'dark');
  });

  // Navigate away and back — theme should be restored by the inline script
  await page.goto('/blog/');
  const theme = await page.locator('html').getAttribute('data-theme');
  expect(theme).toBe('dark');
});

test('light mode preference persists after navigation', async ({ page }) => {
  await page.goto('/');

  await page.evaluate(() => {
    localStorage.setItem('theme', 'light');
    document.documentElement.setAttribute('data-theme', 'light');
  });

  await page.goto('/publications/');
  const theme = await page.locator('html').getAttribute('data-theme');
  expect(theme).toBe('light');
});

// ── Navigation & interactive controls ─────────────────────────────────────────

test('desktop navigation links to Research and the blog remains on the homepage', async ({
  page,
}) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  await expect(nav.getByRole('link', { name: 'Research' })).toHaveAttribute(
    'href',
    '/publications/',
  );
  await expect(nav.locator('a[href="/blog/"]')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Selected research' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'View all research' })).toHaveAttribute(
    'href',
    '/publications/',
  );
  await expect(page.getByRole('link', { name: 'View all posts' })).toHaveAttribute(
    'href',
    '/blog/',
  );
});

test('mobile navbar menu opens, closes on Escape, and returns focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const toggle = page.locator('#navbar-toggler');
  const menu = page.locator('#navbar-collapse');

  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(menu).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(menu.getByRole('link', { name: 'Research' })).toHaveAttribute(
    'href',
    '/publications/',
  );
  await expect(menu.locator('a[href="/blog/"]')).toHaveCount(0);

  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
});

test('publications search filters, clears, and BibTeX panel shows copy button', async ({
  page,
}) => {
  await page.goto('/publications/');

  const count = page.locator('.pub-count');
  const initialCountText = await count.textContent();

  const search = page.getByRole('searchbox', { name: 'Search publications' });
  await search.fill('no-matching-publication-query-xyz');
  await expect(count).toContainText('Showing 0 of');

  const clearBtn = page.getByRole('button', { name: 'Clear search' });
  await expect(clearBtn).toBeVisible();
  await clearBtn.click();
  await expect(count).toHaveText(initialCountText ?? '');

  await page.locator('button.bibtex').first().click();
  const bibPanel = page.locator('.pub-panel.bibtex:not([hidden])').first();
  await expect(bibPanel).toBeVisible();
  await expect(bibPanel.locator('.pub-copy-btn')).toBeVisible();
});

test('SHIFT publication detail page shows ACL ARR Oct 2026 in-review metadata and three authors', async ({
  page,
}) => {
  await page.goto('/publications/romel2026shift/');
  await expect(page.locator('.breadcrumb-link[href="/publications/"]')).toContainText('Research');
  const mainText = await page.locator('main').textContent();
  expect(mainText).toContain(
    'Choice as an Attack: Auditing Aligned Backdoor Attacks in LLM Agents',
  );
  expect(mainText).toContain('Tanzim Hossain Romel');
  expect(mainText).toContain('Kawshik Kumar Paul');
  expect(mainText).toContain('Chowdhury Mohammad Rakin Haider');
  expect(mainText).toContain('In review at ACL ARR (October 2026)');
  expect(mainText).toContain('75–100%');
  expect(mainText).toContain('62.5–100%');
});

test('SHIFT preview thumbnail loads on desktop publications and projects pages', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });

  for (const route of ['/publications/', '/projects/']) {
    await page.goto(route);
    const img = page.locator('img[src*="shift-audit.webp"]');
    await expect(img).toBeVisible();
    await img.scrollIntoViewIfNeeded();
    const naturalWidth = await img.evaluate((el: HTMLImageElement) => el.naturalWidth);
    expect(naturalWidth, `SHIFT thumbnail broken on ${route}`).toBeGreaterThan(0);
  }
});

test('cv page renders clickable links without raw markdown syntax', async ({ page }) => {
  await page.goto('/cv/');
  const main = page.locator('main');
  await expect(main.locator('a[href*="amii.ca"]').first()).toBeVisible();
  const bodyText = await main.textContent();
  expect(bodyText).not.toContain('](');
});

test('CV logos load locally and the sidebar sketch follows navigation with reduced motion', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/cv/');

  const link = page.locator('.cv-toc-link[href="#experience"]');
  const sketch = page.locator('.cv-sidebar-toc img[data-sketch="experience"]');
  await expect(sketch).not.toHaveCSS('opacity', '1');
  await link.click();
  await expect(page).toHaveURL(/\/cv\/#experience$/);
  await expect(link).toHaveAttribute('aria-current', 'location');
  await expect(sketch).toHaveCSS('opacity', '1');
  await expect
    .poll(() => sketch.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);

  for (const section of ['education', 'experience']) {
    const entries = page.locator(`section[aria-labelledby="${section}-heading"] .cv-entry`);
    const count = await entries.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const logo = entries.nth(i).locator('img.cv-logo');
      await expect(logo).toHaveAttribute('src', /^\/(?!\/)/);
      await logo.scrollIntoViewIfNeeded();
      await expect(logo).toBeVisible();
      await expect
        .poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0);
    }
  }
});

test('project detail page renders clean markdown without raw kramdown attributes', async ({
  page,
}) => {
  await page.goto('/projects/ctxhelm/');
  const bodyText = await page.locator('main').textContent();
  expect(bodyText).not.toContain('{:target=');
});

test('404 page returns not-found response', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist/');
  expect(response?.status()).toBe(404);
});

// ── Route accessibility, View Transitions, search, and legacy redirects ───────

test('all project cards link internally and ctxhelm opens case study', async ({ page }) => {
  await page.goto('/projects/');
  const hrefs = await page
    .locator('.card[data-href]')
    .evaluateAll((cards) => cards.map((c) => c.getAttribute('data-href') ?? ''));

  expect(hrefs.length).toBeGreaterThan(0);
  for (const href of hrefs) {
    expect(href).toMatch(/^\/projects\/[^/]+\/$/);
  }

  await page.locator('.card[data-href="/projects/ctxhelm/"] .card-title-link').click();
  await page.waitForURL(/\/projects\/ctxhelm\/$/);
  await expect(page.locator('h1')).toContainText('ctxhelm');
});

test('sitemap URLs all resolve with HTTP 200 and exclude removed pages', async ({ page }) => {
  const res = await page.request.get('/sitemap.xml');
  expect(res.status()).toBe(200);
  const xml = await res.text();

  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(locs.length).toBeGreaterThan(0);

  for (const removed of ['/teaching/', '/people/', '/books/', '/repositories/']) {
    expect(xml).not.toContain(removed);
  }

  for (const loc of locs) {
    const pathname = new URL(loc).pathname;
    const check = await page.request.get(pathname);
    expect(check.status(), `Expected 200 for ${pathname}`).toBe(200);
  }
});

test('view transitions navigation and interactive controls work without console or page errors', async ({
  page,
}) => {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');

  await page.locator('#site-navbar a.nav-link[href="/publications/"]').click();
  await page.waitForURL(/\/publications\/$/);
  const pubSearch = page.getByRole('searchbox', { name: 'Search publications' });
  await expect(pubSearch).toHaveAttribute('data-hydrated', 'true');
  await pubSearch.fill('Backdoor');
  await expect(page.locator('.pub-count')).toContainText('Showing 1 of');

  await page.locator('#site-navbar a.nav-link[href="/projects/"]').click();
  await page.waitForURL(/\/projects\/$/);
  await page.locator('.card[data-href="/projects/ctxhelm/"] .card-title-link').click();
  await page.waitForURL(/\/projects\/ctxhelm\/$/);

  await page.locator('#site-navbar .nav-brand').click();
  await page.getByRole('link', { name: 'View all posts' }).click();
  await page.waitForURL(/\/blog\/$/);
  await page.locator('a.post-title').first().click();
  await page.waitForURL(/\/blog\/[^/]+\/$/);

  for (const href of ['/cv/', '/news/', '/resources/']) {
    await page.locator(`#site-navbar a.nav-link[href="${href}"]`).click();
    await page.waitForURL(new RegExp(`${href.replace(/\//g, '\\/')}$`));
  }

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test('search modal returns ctxhelm results cleanly under rapid typing', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');

  await page.locator('[data-search-toggle]:visible').first().click();
  const modalInput = page.getByRole('textbox', { name: 'Search or jump to…' });
  await expect(modalInput).toBeVisible();
  await expect(modalInput).toBeFocused();
  await modalInput.pressSequentially('ctxhelm', { delay: 15 });

  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const nk = document.querySelector('#ninja-search') as { data?: Array<{ id?: string }> };
          return (nk?.data ?? []).some((item) => item.id === '/projects/ctxhelm/');
        }),
      { timeout: 5000 },
    )
    .toBe(true);
});

test('search handles literal punctuation and opens a visible full-text match', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  const modal = page.locator('#ninja-search');
  const query = modal.getByRole('textbox');
  await query.fill('C++');
  await expect(modal.getByText('Search results', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);

  await query.fill('pasta');
  await expect(modal.getByText('Giving an AI memory the night off', { exact: true })).toBeVisible();
  await query.press('Enter');
  await expect(page).toHaveURL(/\/projects\/scoped-memory-night-off\/$/);
});

test('legacy Jekyll redirects and kill-switch service worker resolve cleanly', async ({ page }) => {
  const sw = await page.request.get('/sw.js');
  expect(sw.status()).toBe(200);

  const legacyPairs: Array<[string, RegExp]> = [
    ['/blog/2025/05/28/vibe-coding/', /\/blog\/vibe-coding\/$/],
    ['/projects.html', /\/projects\/$/],
    ['/research/reagent-plus-plus.html', /\/projects\/research-reagent-plus-plus\/$/],
    ['/projects/bangla_digit_recognition/', /\/projects\/bangla-digit-recognition\/$/],
  ];

  for (const [from, toPattern] of legacyPairs) {
    await page.goto(from);
    await page.waitForURL(toPattern, { timeout: 5000 });
  }
});

test('long blog posts have valid internal TOC anchor targets without raw kramdown syntax', async ({
  page,
}) => {
  for (const slug of ['dotnet-tests', 'getting-started-with-kubernetes-microservices']) {
    await page.goto(`/blog/${slug}/`);
    const bodyText = await page.locator('#post-content').textContent();
    expect(bodyText).not.toContain('{#');

    const missingTargets = await page.evaluate(() => {
      const links = [...document.querySelectorAll<HTMLAnchorElement>('#post-content a[href^="#"]')];
      return links
        .map((a) => a.getAttribute('href')?.slice(1) ?? '')
        .filter((id) => id.length > 0 && !document.getElementById(id));
    });
    expect(missingTargets, `Broken anchors in ${slug}`).toEqual([]);
  }
});

import { readFileSync } from 'node:fs';

import { expect, test } from '@playwright/test';

const siteSource = readFileSync(new URL('../src/config/site.ts', import.meta.url), 'utf8');
const configuredAuthorName =
  siteSource.match(/author:\s*\{[\s\S]*?name:\s*'([^']+)'/)?.[1] ?? 'Home';

// Gate illustration checks on the configured layout so missing elements cannot skip their own tests.
const simpleHome =
  siteSource.match(/\bdesk:\s*\{[\s\S]*?\bsimple:\s*(true|false)\b/)?.[1] === 'true';
const academicHome = simpleHome && /\bacademic:\s*\{\s*enabled:\s*true\b/.test(siteSource);
const academicPages = academicHome && /\bmatchPages:\s*true\b/.test(siteSource);
const careerPath = academicHome && /\bpath:\s*\{\s*enabled:\s*true\b/.test(siteSource);
const homePortrait = academicHome ? '.identity img.portrait' : '.hero .medallion .profile img';
const contactLinks = academicHome ? '.identity .contacts' : '.hero-links';
const homePapers = '[aria-labelledby="home-papers"] ol';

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

if (simpleHome) {
  test('the homepage uses the current static author photo', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const portrait = page.locator(homePortrait);
    await expect(portrait).toBeVisible();
    await expect(portrait).toHaveAttribute('alt', configuredAuthorName);
    const avatar = siteSource.match(/author:\s*\{[\s\S]*?avatar:\s*'([^']+)'/)?.[1];
    expect(avatar).toBeTruthy();
    await expect(portrait).toHaveAttribute('src', avatar!);
    await expect
      .poll(() => portrait.evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBeGreaterThan(0);
    await expect(page.locator('.signature')).toBeVisible();
    await expect(page.locator('.signature path').first()).toHaveCSS('animation-name', 'none');
    await expect(
      page.locator(
        'woven-journey, river-clock, [data-flip-portrait], .sky-switch, .catalogue .spot, footer img',
      ),
    ).toHaveCount(0);
    await expect(page.locator('[data-ascii-toggle]')).toHaveCount(0);
  });
}

if (simpleHome && !academicHome) {
  test('the compact reading tabs stay free of artwork', async ({ page }) => {
    await page.goto('/');
    for (const tab of ['Writing', 'Research', 'News', 'About']) {
      await page.getByRole('tab', { name: tab }).click();
      await expect(page.getByRole('tabpanel')).toHaveCount(1);
      await expect(page.locator('main img')).toHaveCount(1);
      await expect(
        page.locator(
          'main canvas, main svg image, main .margin-drawing, main .stamp, main project-sketch',
        ),
      ).toHaveCount(0);
    }
  });
}

if (careerPath) {
  test('the academic timeline connects roles to relevant work by pointer and keyboard', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const path = page.getByRole('tablist', { name: 'Education and experience' });
    const active = path.getByRole('tab', { selected: true });
    const panel = page.getByRole('tabpanel');
    await expect(path.getByRole('tab')).toHaveCount(4);
    for (const [width, orientation, next] of [
      [1280, 'horizontal', 'ArrowRight'],
      [320, 'vertical', 'ArrowDown'],
    ] as const) {
      await page.setViewportSize({ width, height: 800 });
      await expect(path).toHaveAttribute('aria-orientation', orientation);
      await expect(active).toHaveAccessibleName(/University of Alberta/);
      await expect(panel).toHaveCount(1);
      await expect(panel.getByRole('link', { name: 'Scoped Memory' })).toHaveAttribute(
        'href',
        '/projects/scoped-memory/',
      );
      await path.getByRole('tab', { name: /BUET/ }).click();
      await expect(panel.getByRole('link', { name: 'Education' })).toHaveAttribute(
        'href',
        '/cv/#education',
      );
      await active.press(next);
      await expect(active).toHaveAccessibleName(/IQVIA/);
      await expect(active).toBeFocused();
      await expect(panel.getByRole('link', { name: 'Awards' })).toHaveAttribute(
        'href',
        '/cv/#awards',
      );
      await active.press(next);
      await expect(active).toHaveAccessibleName(/UIUC/);
      await expect(panel.getByRole('link', { name: 'SREGym field report' })).toHaveAttribute(
        'href',
        'https://sregym.com/blog/postmortems-to-sre-benchmarks',
      );
      for (const id of [821, 828]) {
        await expect(panel.getByRole('link', { name: new RegExp('#' + id) })).toHaveAttribute(
          'href',
          'https://github.com/SREGym/SREGym/pull/' + id,
        );
      }
      await active.press('End');
      await expect(active).toHaveAccessibleName(/University of Alberta/);
      await expect(active).toBeFocused();
      await expect(page.locator('html')).toHaveJSProperty('scrollWidth', width);
    }
  });
}

if (academicHome) {
  test('research figures enlarge and restore keyboard focus to the correct paper', async ({
    page,
  }) => {
    await page.goto('/');
    const figures = page.locator(homePapers).getByRole('link', { name: /Enlarge figure/ });
    await expect(figures).toHaveCount(2);
    const zoom = page.getByRole('dialog', { name: 'Enlarge figure' });
    for (const link of await figures.all()) {
      await link.press('Enter');
      const img = zoom.getByRole('img');
      const source = await link.evaluate((a: HTMLAnchorElement) => a.href);
      await expect(img).toHaveJSProperty('src', source);
      await expect
        .poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth))
        .toBeGreaterThan(0);
      await page.keyboard.press('Escape');
      await expect(zoom).toBeHidden();
      await expect(link).toBeFocused();
    }
  });
}

test('the overview, research, tools and reading tabs stay in reading order', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(homePortrait)).toBeVisible();
  if (academicHome) {
    for (const width of [1280, 960, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 850 });
      const [profile, research, news] = await page
        .locator('.identity, .research, .announcements')
        .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON()));
      expect(profile.bottom).toBeLessThanOrEqual(research.top);
      if (width >= 960) {
        expect(research.right).toBeLessThanOrEqual(news.left);
        expect(research.top).toBeLessThan(news.bottom);
        expect(news.top).toBeLessThan(research.bottom);
      } else expect(research.bottom).toBeLessThanOrEqual(news.top);
      await expect(page.locator('html')).toHaveJSProperty('scrollWidth', width);
    }
    return;
  }
  const headings = page.locator('main #hero-name, main #home-questions, main #home-work');
  expect(await headings.evaluateAll((nodes) => nodes.map((node) => node.id))).toEqual([
    'hero-name',
    'home-questions',
    'home-work',
  ]);
  const tablist = page.locator('home-reading').getByRole('tablist');
  await expect(tablist).toBeVisible();

  for (const width of [1280, 960, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 850 });
    // Measure in a single layout pass while fonts and breakpoints settle.
    const [hero, research, tools, reading] = await headings.or(tablist).evaluateAll((nodes) =>
      nodes.map((node) => {
        const { top, bottom, left, right } = (
          node.closest('section') ?? node
        ).getBoundingClientRect();
        return { top, bottom, left, right };
      }),
    );
    expect(hero.bottom).toBeLessThanOrEqual(Math.min(research.top, tools.top));
    if (width >= 960) {
      expect(research.right).toBeLessThanOrEqual(tools.left);
      expect(Math.max(research.top, tools.top)).toBeLessThan(
        Math.min(research.bottom, tools.bottom),
      );
    } else {
      expect(research.bottom).toBeLessThanOrEqual(tools.top);
    }
    expect(reading.top).toBeGreaterThanOrEqual(Math.max(research.bottom, tools.bottom));
    await expect(page.locator('html')).toHaveJSProperty('scrollWidth', width);
  }
});

test('the reading tabs show only Writing by default and follow keyboard focus', async ({
  page,
}) => {
  test.skip(academicHome, 'The academic homepage displays all sections together');
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  const reading = page.locator('home-reading');
  const tabs = reading.getByRole('tablist');
  const content = {
    Writing: '.posts',
    Research: '.paper-list',
    News: '[aria-labelledby="home-news"] .dated-list',
    About: '[aria-labelledby="home-about"] .bio',
  };
  await expect(tabs.getByRole('tab')).toHaveText(Object.keys(content));
  const active = tabs.getByRole('tab', { selected: true });
  async function expectOnly(name: keyof typeof content) {
    await expect(active).toHaveAccessibleName(name);
    for (const [tab, selector] of Object.entries(content)) {
      await expect(reading.locator(selector)).toBeVisible({ visible: tab === name });
    }
    await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 320);
  }

  await expectOnly('Writing');
  await active.focus();
  for (const [key, name] of [
    ['ArrowRight', 'Research'],
    ['End', 'About'],
    ['ArrowLeft', 'News'],
    ['Home', 'Writing'],
  ] as const) {
    await page.keyboard.press(key);
    await expectOnly(name);
    await expect(active).toBeFocused();
  }
});

test('all reading sections remain available without JavaScript', async ({ browser }) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 740 },
  });
  await page.goto('/');
  await expect(page.getByRole('tablist')).toHaveCount(0);
  for (const section of ['posts', 'papers', 'news', 'about']) {
    await expect(
      page.locator(academicHome ? `#home-${section}` : `#home-${section}-panel`),
    ).toBeVisible();
  }
  if (careerPath) {
    await expect(page.locator('career-path .notes section:visible')).toHaveCount(4);
  }
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 320);
  await page.close();
});

if (academicHome) {
  test('phones reach engineering straight after research, before news', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const ids = await page.locator('.archive h2').evaluateAll((all) =>
      all
        .map((h) => ({ id: h.id, top: h.getBoundingClientRect().top }))
        .sort((a, b) => a.top - b.top)
        .map(({ id }) => id),
    );
    expect(ids.slice(0, 3)).toEqual(['home-papers', 'home-engineering', 'home-news']);
  });
}

test('homepage shows paper credits, status, full texts, project results, news and posts', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  if (!academicHome) {
    await page.locator('a[href="#home-papers"]').click();
    await expect(page.getByRole('tab', { name: 'Research', selected: true })).toBeInViewport();
    await expect(page.locator('.posts')).toBeHidden();
  }
  const papers = page.locator('section[aria-labelledby="home-papers"]');
  await expect(papers.locator('ol')).toBeVisible();
  await expect(papers.locator('ol h3 a')).toHaveText([
    /Choice as an Attack/,
    /Remote Code Execution/,
  ]);
  await expect(papers.locator(academicHome ? '.status' : '.paper-meta')).toHaveText([
    /Under review/i,
    /Preprint/i,
  ]);
  await expect(papers.locator(academicHome ? '.authors strong' : '.paper-body strong')).toHaveText(
    Array(2).fill(configuredAuthorName),
  );
  if (!academicHome) {
    await expect(papers.locator('.takeaway')).toHaveCount(2);
    await expect(papers.locator('.takeaway').first()).toContainText('SHIFT');
  }
  await expect(papers.getByRole('link', { name: 'PDF' })).toHaveCount(1);
  await expect(papers.getByRole('link', { name: 'arXiv' })).toHaveAttribute(
    'href',
    /arxiv\.org\/abs\//,
  );
  const project = papers.getByRole('article', { name: 'Scoped Memory' });
  await expect(project.getByRole('link', { name: 'View project' })).toHaveAttribute(
    'href',
    '/projects/scoped-memory/',
  );
  await expect(project.getByRole('link', { name: 'Source code' })).toHaveAttribute(
    'href',
    'https://github.com/thromel/right-memory-wrong-time',
  );
  await expect(project.locator('li')).toHaveText(['7 displayed', '12 hidden', '1 never generated']);
  await expect(project.locator('.dots i')).toHaveCount(20);
  await expect(papers).not.toContainText('CSCW');
  const email = await page.locator(contactLinks).locator('a[href^="mailto:"]').getAttribute('href');
  expect(email).toMatch(/^mailto:.+@/);
  for (const [name, section] of [
    ['News', 'home-news'],
    ['Writing', 'home-posts'],
  ]) {
    if (!academicHome) await page.getByRole('tab', { name }).click();
    const panel = page.locator(`section[aria-labelledby="${section}"]`);
    if (name === 'News') {
      const note = panel.getByRole('link', { name: /Send me a note/ });
      if (simpleHome) {
        await expect(note).toHaveCount(0);
      } else {
        await expect(note).toBeVisible();
        await expect(note).toHaveAttribute('href', email!);
      }
    }
    const entries = panel.locator('li');
    await expect(entries).toHaveCount(3);
    for (const item of await entries.all()) {
      if (name === 'News' || !academicHome)
        await expect(item.locator('time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/);
      await expect(item.locator('a').first()).toBeVisible();
    }
  }
});

test('selected papers copy clean BibTeX including the SHIFT review note', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  if (!academicHome) await page.getByRole('tab', { name: 'Research' }).click();
  const papers = page.locator(homePapers).locator('li');
  await expect(papers.getByRole('button', { name: 'Copy BibTeX' })).toHaveCount(2);
  const shift = papers.filter({ hasText: 'Choice as an Attack' });
  await shift.getByRole('button', { name: 'Copy BibTeX' }).click();
  await expect(shift.getByRole('button', { name: 'Copied' })).toBeVisible();
  const bibtex = await page.evaluate(() => navigator.clipboard.readText());
  expect(bibtex).toMatch(/^@misc\{romel2026shift,/);
  expect(bibtex).toMatch(/note\s*=\s*\{In review at ACL ARR[^}]*manuscript not public\}/);
  expect(bibtex).not.toMatch(/^\s*(abbr|abstract|preview|tldr|selected|bibtex_show)\s*=/m);
});

test('a blocked clipboard leaves a readable citation for manual copying on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.addInitScript(() => {
    navigator.clipboard.writeText = async () => {
      throw new DOMException('Clipboard blocked', 'NotAllowedError');
    };
  });
  await page.goto('/');
  if (!academicHome) await page.getByRole('tab', { name: 'Research' }).click();
  const shift = page.locator(homePapers).locator('li').filter({ hasText: 'Choice as an Attack' });
  await shift.getByRole('button', { name: 'Copy BibTeX' }).click();
  const citation = shift.locator('textarea[readonly]');
  await expect(citation).toBeVisible();
  await expect(citation).toHaveValue(/^@misc\{romel2026shift,/);
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 320);
});

test('Ask links to the complete biography and its project and profile links', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const profile = page.locator(academicHome ? '.identity' : '.hero');
  await expect(profile).toContainText('M.Sc. student in Computing Science');
  await expect(profile.locator('a[href="https://homepage.zhouyang.me/"]')).toBeVisible();
  await page.locator('[data-ask-toggle]').click();
  const dialog = page.locator('#portfolio-ask');
  await dialog.getByRole('button', { name: '/about' }).click();
  await dialog.getByRole('link', { name: 'More about me' }).click();
  await expect(dialog).toBeHidden();
  const about = page.locator(
    academicHome ? '#home-about' : 'section[aria-labelledby="home-about"]',
  );
  if (academicHome) {
    await expect(about).toBeInViewport();
  } else {
    await expect(page.getByRole('tab', { name: 'About', selected: true })).toBeInViewport();
    await expect(about.locator('.bio')).toBeVisible();
  }
  await expect(about).toContainText('three years');
  for (const href of ['/projects/scoped-memory-night-off/', '/projects/text2schema/', '/rss.xml']) {
    await expect(about.locator(`a[href="${href}"]`)).toBeVisible();
  }
  await expect(about.getByRole('link', { name: 'ORCID' })).toHaveAttribute(
    'href',
    /^https:\/\/orcid.org\//,
  );
  await expect(
    (academicHome ? profile : about).getByRole('link', { name: 'LinkedIn' }),
  ).toHaveAttribute('href', /^https:\/\/www.linkedin.com\/in\//);
});

test('the opening sentence links keyboard users to the research questions on mobile', async ({
  page,
}) => {
  test.skip(academicHome, 'The academic introduction links directly to the university and lab');
  await page.setViewportSize({ width: 390, height: 740 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const lead = page.locator('.hero a[href="#home-questions"]');
  await expect(lead).toHaveAccessibleName(/coding agents/i);
  await lead.press('Enter');
  await expect(page).toHaveURL(/#home-questions$/);
  const heading = page.locator('#home-questions');
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport({ ratio: 1 });
  const header = await page.locator('#site-navbar').boundingBox();
  expect((await heading.boundingBox())!.y).toBeGreaterThanOrEqual(header!.y + header!.height);
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 390);
});

test('the notebook opens each research question below the fixed navigation', async ({ page }) => {
  test.skip(simpleHome, 'Requires the illustrated homepage');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const [width, id] of [
    [1280, 'shift'],
    [320, 'sregym'],
  ] as const) {
    await page.setViewportSize({ width, height: 740 });
    const target = `#question-${id}`;
    const tab = page.locator(`.notes a[href="${target}"]`);
    if (width === 1280) await tab.press('Enter');
    else await tab.locator('span').click();
    const question = page.locator(target);
    await expect(question).toBeFocused();
    await expect(question.locator('.bookmark')).toHaveText(await tab.locator('span').innerText());
    if (id === 'shift')
      await expect(question.locator('strong')).toHaveCSS('animation-name', 'none');
    await expect(question).toBeInViewport({ ratio: 1 });
    const header = await page.locator('#site-navbar').boundingBox();
    expect((await question.boundingBox())!.y).toBeGreaterThanOrEqual(header!.y + header!.height);
  }
});

test('homepage links to SHIFT and SREGym and keeps the demo on the paper page', async ({
  page,
}) => {
  await page.goto('/');
  if (academicHome) {
    await expect(page.getByRole('link', { name: 'SREGym field report' })).toHaveAttribute(
      'href',
      'https://sregym.com/blog/postmortems-to-sre-benchmarks',
    );
  } else {
    const research = page.locator('[aria-labelledby="home-questions"]');
    const questions = research.locator('.question-link');
    await expect(questions).toHaveCount(2);
    await expect(questions.getByRole('heading', { level: 3 })).toHaveText([
      /steer.*\?/,
      /outage\?/,
    ]);
    await expect(questions.first()).toHaveAttribute('href', '/publications/romel2026shift/');
    await expect(questions.first().locator('strong')).toHaveText('75–100%');
    await expect(questions.first()).toContainText('ACL ARR');
    await expect(questions.last()).toHaveAttribute(
      'href',
      'https://sregym.com/blog/postmortems-to-sre-benchmarks',
    );
  }
  await expect(page.locator('.research-question, .choice')).toHaveCount(0);
  await page
    .locator(academicHome ? '#romel2026shift a' : '.question-link')
    .first()
    .press('Enter');
  await expect(page).toHaveURL('/publications/romel2026shift/');
  await expect(page.locator('main h1')).toContainText('Choice as an Attack');
  await expect(page.locator('.research-question summary')).toBeVisible();
});

test('code links lead to individual contributions and public tools on mobile', async ({ page }) => {
  test.skip(
    academicHome,
    'The academic layout links contributions from the timeline and software section',
  );
  await page.setViewportSize({ width: 320, height: 750 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const sources = page.locator('.catalogue .sources a');
  expect(
    await sources.evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
  ).toEqual([
    'https://github.com/SREGym/SREGym/pull/821',
    'https://github.com/SREGym/SREGym/pull/828',
    'https://github.com/thromel/ctxhelm',
    'https://github.com/thromel/patchsmith',
  ]);
  for (const source of await sources.all()) {
    await expect(source).toHaveAccessibleName(/GitHub/);
    expect((await source.boundingBox())!.height).toBeGreaterThanOrEqual(40);
  }
  expect((await sources.first().boundingBox())!.y).toBe((await sources.nth(1).boundingBox())!.y);
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 320);
});

test('the thread opens, advances and closes from the keyboard with reduced motion', async ({
  page,
}) => {
  test.skip(simpleHome, 'The journey is part of the illustrated homepage');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const journey = page.locator('woven-journey');
  const handle = journey.locator('button.handle');
  const stops = journey.locator('#journey-stops');
  const current = stops.locator('button.stop[aria-current="step"]');
  const flock = journey.locator('.flock');

  await expect(handle).toHaveAttribute('aria-expanded', 'false');
  await journey.locator('.hero-links a').first().press('ArrowRight');
  await expect(handle).toHaveAttribute('aria-expanded', 'false');
  await handle.press('Enter');
  await expect(handle).toHaveAttribute('aria-expanded', 'true');
  await expect(stops).toBeVisible();
  await expect(stops.locator('button.stop')).toHaveCount(4);
  const logos = stops.locator('.stop img');
  await expect(logos).toHaveCount(4);
  for (const logo of await logos.all()) {
    await expect(logo).toBeVisible();
    await expect
      .poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
  }
  await expect(current).toContainText('BUET');
  await expect(stops.locator('.story .stub:visible')).toHaveText(/01\s*\/\s*04/);
  await expect(stops.getByRole('link')).toHaveAttribute('href', '/cv/#education');
  const startX = await flock.evaluate((birds) => birds.getBoundingClientRect().left);
  await handle.press('ArrowRight');
  await expect(current).toContainText('IQVIA');
  expect(await flock.evaluate((birds) => birds.getBoundingClientRect().left)).toBeGreaterThan(
    startX,
  );
  await expect(stops.getByRole('link')).toHaveAttribute('href', '/cv/#experience');
  await page.keyboard.press('Escape');
  await expect(handle).toHaveAttribute('aria-expanded', 'false');
  await expect(stops).toBeHidden();
});

test('the two city pins go to opposite stops and regain focus on close', async ({ page }) => {
  test.skip(simpleHome, 'The journey is part of the illustrated homepage');
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const [place, school] of [
    ['Dhaka', 'BUET'],
    ['Edmonton', 'U of A'],
  ]) {
    const pin = page.getByRole('button', { name: new RegExp(place) });
    await pin.press('Enter');
    const stop = page.locator('.stop[aria-current="step"]');
    await expect(stop).toHaveText(new RegExp(school));
    await expect(pin).toBeHidden();
    await expect(stop).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(pin).toBeFocused();
  }
});

test('dragging the thread toward Edmonton selects the last stop', async ({ page }) => {
  test.skip(simpleHome, 'The journey is part of the illustrated homepage');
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
  await expect(journey.locator('.story .stub:visible')).toHaveText(/04\s*\/\s*04/);
  await expect(journey.locator('#journey-stops').getByRole('link')).toHaveAttribute(
    'href',
    '/publications/',
  );
});

test('the mobile thread works without dragging or horizontal overflow', async ({ page }) => {
  test.skip(simpleHome, 'The journey is part of the illustrated homepage');
  await page.setViewportSize({ width: 390, height: 680 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const journey = page.locator('woven-journey');
  const handle = journey.locator('button.handle');
  const current = journey.locator('button.stop[aria-current="step"]');
  await handle.click();
  await expect(current).toContainText('BUET');
  await expect(journey.locator('.story')).toBeInViewport({ ratio: 1 });
  await handle.click();
  await expect(current).toContainText('IQVIA');
  await journey.locator('button.stop').last().click();
  await expect(current).toContainText('U of A');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.setViewportSize({ width: 320, height: 740 });
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 320);
  for (const stop of await journey.locator('button.stop').all()) {
    await expect(stop).toBeInViewport({ ratio: 1 });
    expect(await stop.evaluate((button) => button.scrollWidth <= button.clientWidth)).toBe(true);
  }
  await journey.locator('button.dismiss').click();
  await expect(handle).toHaveAttribute('aria-expanded', 'false');
});

test('the river clocks compare elapsed hours across daylight saving and return to now', async ({
  page,
}) => {
  test.skip(simpleHome, 'The river clock is part of the illustrated homepage');
  // Edmonton jumps from 1:59 to 3:00 while Dhaka keeps the same UTC offset.
  await page.clock.setFixedTime(new Date('2026-03-08T08:30:00Z'));
  await page.goto('/');
  await page.getByRole('tab', { name: 'About' }).click();
  const clock = page.locator('river-clock');
  const slider = clock.getByRole('slider');
  const times = clock.locator('time');
  const live = [/Sun, Mar 8\D+2:30\s*PM/i, /Sun, Mar 8\D+1:30\s*AM/i];
  await expect(times).toHaveText(live);
  await expect(clock).toHaveAttribute('data-right-night', '');
  await expect(slider).toHaveAccessibleName(/\S/);
  await slider.press('ArrowRight');
  await expect(times).toHaveText([/3:00\s*PM/i, /3:00\s*AM/i]);
  await slider.press('End');
  await expect(times).toHaveText([/Mon, Mar 9\D+2:30\s*AM/i, /Sun, Mar 8\D+2:30\s*PM/i]);
  await expect(clock).toHaveAttribute('data-left-night', '');
  await expect(clock).not.toHaveAttribute('data-right-night', '');
  await clock.getByRole('button').click();
  await expect(slider).toHaveValue('0');
  await expect(slider).toBeFocused();
  await expect(times).toHaveText(live);
});

test('the river clock keeps Edmonton on Alberta Time after the 2026 change', async ({ page }) => {
  test.skip(simpleHome, 'The river clock is part of the illustrated homepage');
  await page.clock.setFixedTime(new Date('2026-11-01T07:30:00Z'));
  await page.goto('/#river-clock');
  await page.getByRole('tab', { name: 'About' }).click();
  const clock = page.locator('river-clock');
  const slider = clock.getByRole('slider');
  const edmonton = clock.locator('time').last();
  await expect(edmonton).toHaveText(/1:30\s*AM/i);
  await slider.press('ArrowRight');
  await expect(edmonton).toHaveText(/2:00\s*AM/i);
  await slider.press('Escape');
  await expect(edmonton).toHaveText(/1:30\s*AM/i);
});

test('both river clocks and controls fit on a narrow screen with reduced motion', async ({
  page,
}) => {
  test.skip(simpleHome, 'The river clock is part of the illustrated homepage');
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole('tab', { name: 'About' }).click();
  const clock = page.locator('river-clock');
  const slider = clock.getByRole('slider');
  await slider.press('Home');
  await expect(slider).toHaveValue('-12');
  await clock.scrollIntoViewIfNeeded();
  for (const item of await clock.locator('time, input, button').all()) {
    await expect(item).toBeInViewport({ ratio: 1 });
  }
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 320);
});

test('the code view prints the illustrations on demand and preserves the journey', async ({
  page,
}) => {
  test.skip(simpleHome, 'Requires the illustrated homepage');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Toggle ASCII artwork' });
  const prints = page.locator('.ascii-print[data-printed]');
  await expect(prints).toHaveCount(0);
  await button.press('Enter');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.catalogue .ascii-print[data-printed]')).toHaveCount(5);
  await expect(page.locator('.posts .ascii-print[data-printed]')).toHaveCount(3);
  await page.getByRole('tab', { name: 'Research' }).click();
  await expect(page.locator('.paper-list .ascii-print[data-printed]')).toHaveCount(2);
  await expect(page.locator('.paper-list .ascii-print[data-printed]').first()).toBeVisible();
  await expect(page.locator('woven-journey .ascii-print[data-printed]')).toHaveCount(2);
  await page.locator('woven-journey .handle').press('End');
  await expect(page.locator('.stop[aria-current]')).toContainText('U of A');
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.home')).not.toHaveAttribute('data-ascii', '');
  await expect(page.locator('.stop[aria-current]')).toContainText('U of A');
});

test('navigation stays aligned and offers the controls for the selected layout', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 840 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const nav = page.locator('#site-navbar');
  const toggle = nav.getByRole('button', { name: 'Toggle ASCII artwork' });
  const geometry = () =>
    nav.locator('.navbar-inner, .signature, .nav-links, .nav-actions').evaluateAll((elements) =>
      elements.map((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return [x, y, width, height].map(Math.round);
      }),
    );
  const homeGeometry = await geometry();
  if (academicPages) {
    for (const path of ['/publications/', '/projects/', '/cv/', '/news/', '/resources/']) {
      await nav.locator('.nav-link[href="' + path + '"]').click();
      await expect(page).toHaveURL(path);
      await expect(page.locator('html')).toHaveAttribute('data-academic', '');
      await expect(toggle).toBeHidden();
      await expect(nav.locator('[data-ask-toggle]')).toBeVisible();
      await expect(page.locator('#portfolio-ask')).toHaveCount(1);
      await expect(page.locator('.vignette,.margin-drawing')).toHaveCount(0);
      expect(await geometry(), path).toEqual(homeGeometry);
    }
    await nav.locator('[data-ask-toggle]').click();
    await expect(page.locator('#portfolio-ask')).toBeVisible();
    return;
  }
  if (simpleHome) {
    await expect(toggle).toBeHidden();
    await nav.locator('.nav-link[href="/publications/"]').click();
    await expect(page).toHaveURL('/publications/');
  }
  const original = academicHome ? await geometry() : homeGeometry;
  await toggle.click();
  for (const path of ['/projects/', '/cv/', '/news/', '/resources/', '/publications/']) {
    await nav.locator(`.nav-link[href="${path}"]`).click();
    await expect(page).toHaveURL(path);
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.vignette .ascii-print[data-printed]')).toHaveCount(1);
    await expect(page.locator('.section-intro .thread')).toHaveCSS('animation-name', 'none');
    expect(await geometry(), path).toEqual(original);
  }
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await nav.locator('.nav-brand').click();
  await expect(page).toHaveURL('/');
  if (simpleHome) await expect(toggle).toBeHidden();
  else await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator(academicHome ? '.academic' : '.home')).not.toHaveAttribute(
    'data-ascii',
    '',
  );
  expect(await geometry()).toEqual(homeGeometry);
});

test('the portfolio prompt handles a specific topic, unknown input and dismissal', async ({
  page,
}) => {
  await page.goto('/');
  const toggle = page.locator('[data-ask-toggle]');
  const dialog = page.locator('#portfolio-ask');
  await expect(dialog).toBeHidden();
  await toggle.click();
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAccessibleName(/\S/);
  const terminal = dialog.locator('portfolio-terminal');
  const query = terminal.locator('input');
  await expect(query).toBeFocused();
  await expect(terminal.locator('[data-action="demo"]')).toHaveCount(0);
  if (simpleHome) {
    await expect(terminal.getByRole('button', { name: /^\/(journey|ascii)$/ })).toHaveCount(0);
  }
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
  await expect(dialog).toBeHidden();
  await expect(toggle).toBeFocused();
});

test('homepage shortcuts open Ask independently of keyboard search', async ({ page }) => {
  await page.goto('/');
  const dialog = page.locator('#portfolio-ask');
  if (!simpleHome) {
    const laptop = page.locator('woven-journey .laptop');
    await laptop.click();
    await expect(dialog.getByRole('textbox')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(laptop).toBeFocused();
  }
  const search = page.locator('#ninja-search').getByRole('textbox');
  for (const shortcut of ['Control+k', 'Meta+k']) {
    await page.keyboard.press(shortcut);
    await expect(dialog.getByRole('textbox')).toBeFocused();
    await expect(search).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  }
  await page.getByRole('button', { name: 'Search', exact: true }).press('Enter');
  await expect(search).toBeFocused();
  await expect(dialog).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(search).toBeHidden();
});

test('the portfolio prompt answers free-form questions using the configured mode', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('[data-ask-toggle]').click();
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
  test.skip(simpleHome, 'Requires the illustrated homepage');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const toggle = page.locator('[data-ask-toggle]');
  const dialog = page.locator('#portfolio-ask');
  await toggle.click();
  const query = dialog.getByRole('textbox');
  await query.fill('/ascii');
  await query.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(page.locator('[data-ascii-toggle]')).toHaveAttribute('aria-pressed', 'true');
  await toggle.click();
  await expect(query).toHaveValue('');
  await dialog.getByRole('button', { name: '/journey' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('.stop[aria-current]')).toContainText('BUET');
  await expect(page.locator('woven-journey .handle')).toBeFocused();
});

test('the SHIFT publication example changes the selected shop by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/publications/romel2026shift/');
  const question = page.locator('.research-question');
  await question.locator('summary').press('Enter');
  const cue = question.getByRole('checkbox', { name: /please/i });
  const selected = question.locator('.shop:has(.check:visible)');
  await expect(selected).toContainText('Shop A');
  await expect(question.locator('.request:visible')).toHaveText('Buy a book');
  await cue.press('Space');
  await expect(cue).toBeChecked();
  await expect(selected).toContainText('Shop B');
  await expect(question.locator('.request:visible')).toHaveText('Please buy a book');
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 320);
  await question.locator('summary').click();
  await expect(cue).toBeHidden();
});

test('other publication questions reveal the explanation without the SHIFT example', async ({
  page,
}) => {
  for (const key of ['siddiq2027rce', 'romel2025ureporter']) {
    await page.goto(`/publications/${key}/`);
    const question = page.locator('.research-question');
    await question.locator('summary').click();
    await expect(question.locator('p')).toBeVisible();
    await expect(question.locator('.choice')).toHaveCount(0);
  }
});

test('the illustrated desk follows the motion preference', async ({ page }) => {
  test.skip(simpleHome, 'Requires the illustrated homepage');
  await page.setViewportSize({ width: 390, height: 740 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await page.locator('.notes a').first().hover();
  const details = ['.code .line', '.steam path', '.ripples path', '.notes .ink path'].map(
    (selector) => page.locator('woven-journey').locator(selector).first(),
  );
  for (const detail of details) await expect(detail).not.toHaveCSS('animation-name', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const detail of details) await expect(detail).toHaveCSS('animation-name', 'none');
});

test('the homepage footer returns to the top on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const back = page.locator('footer a[href="#main-content"]');
  await back.scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await back.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('portrait works by pointer and keyboard with and without motion', async ({ page }) => {
  test.skip(simpleHome, 'Requires the illustrated homepage');
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
  await page.goto('/');
  const portrait = page.locator('button[data-flip-portrait]');
  const streetcar = page.locator('woven-journey .streetcar');
  const goose = page.locator('woven-journey .flock image').first();
  const night = page.locator('woven-journey .night');
  await expect(night).toBeHidden();
  await expect(portrait).toBeVisible();
  await expect(portrait).toHaveAttribute('aria-pressed', 'false');
  await expect(streetcar).not.toHaveCSS('animation-name', 'none');
  await expect(goose).not.toHaveCSS('animation-name', 'none');
  await portrait.click();
  await expect(portrait).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.hero .reverse')).toBeVisible();
  await expect(page.locator('.hero .profile')).toBeHidden();
  await portrait.press('Enter');
  await expect(portrait).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.hero .profile')).toBeVisible();

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(streetcar).toHaveCSS('animation-name', 'none');
  await expect(goose).toHaveCSS('animation-name', 'none');
  await page.locator('#site-navbar [data-light-toggle]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.locator('html[data-theme-spread]').count()).toBe(0);
  await expect(night).toBeVisible();
  await portrait.press('Space');
  await expect(portrait).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.hero .reverse')).toBeVisible();
});

test('engineering pairs a measured result with merged pull requests', async ({ page }) => {
  test.skip(!academicHome, 'Engineering belongs to the academic homepage');
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  const section = page.getByRole('region', { name: 'Engineering' });
  await expect(section.locator('dd')).toHaveText(['5.955 ms', '0.696 ms']);
  const [slow, fast] = await section
    .locator('dl > div')
    .evaluateAll((rows) => rows.map((row) => parseFloat(row.style.getPropertyValue('--share'))));
  expect(slow).toBe(100);
  expect(fast).toBeCloseTo((100 * 0.696) / 5.955, 1);
  const pulls = section.locator('.pulls li');
  await expect(pulls).toHaveCount(3);
  for (const pull of await pulls.all()) {
    await expect(pull.getByRole('link')).toHaveAttribute('href', /github\.com\/.+\/pull\/\d+$/);
    await expect(pull.locator('time')).toBeVisible();
  }
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 320);
});

test('homepage tools link to their own project pages and work by keyboard', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const work = page.locator('[aria-labelledby="home-work"]');
  const tools = work.locator(academicHome ? 'li a' : '.work-link');
  await expect(academicHome ? tools : tools.getByRole('heading', { level: 3 })).toHaveText([
    /ctxhelm/,
    /ContextLedger/,
    /PatchSmith/,
  ]);
  expect(
    await tools.evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
  ).toEqual(['/projects/ctxhelm/', '/projects/contextledger/', '/projects/patchsmith/']);
  if (academicHome) await tools.first().focus();
  else {
    await work.locator('header a[href="/projects/"]').focus();
    await page.keyboard.press('Tab');
  }
  await expect(tools.first()).toBeFocused();
  if (!simpleHome) {
    const illustration = tools.first().locator('.spot');
    await expect(illustration).not.toHaveCSS('animation-name', 'none');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(illustration).toHaveCSS('animation-name', 'none');
    await expect(page.locator('.signature path').first()).toHaveCSS('animation-name', 'none');
  }
  if (!academicHome) {
    await page.keyboard.press('Tab');
    await expect(work.getByRole('link', { name: /thromel\/ctxhelm/ })).toBeFocused();
  }
  await page.keyboard.press('Tab');
  await expect(tools.nth(1)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/projects/contextledger/');
});

test('every question and tool has its own loaded illustration inside the link', async ({
  page,
}) => {
  test.skip(simpleHome, 'Requires the illustrated homepage');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const links = page.locator('.question-link, .work-link');
  await expect(links).toHaveCount(5);
  const sources = new Set<string | null>();
  for (const link of await links.all()) {
    const drawing = link.locator('img');
    await drawing.scrollIntoViewIfNeeded();
    await expect(drawing).toBeVisible();
    await expect
      .poll(() => drawing.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    sources.add(await drawing.getAttribute('src'));
  }
  expect(sources.size).toBe(5);
  await page.locator('.work-link').last().locator('img').click();
  await expect(page).toHaveURL('/projects/patchsmith/');
});

test('profile links fit one row at phone, tablet and laptop widths', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const profileLinks = page.locator(contactLinks).locator('a');
  await expect(profileLinks).toHaveText(
    academicHome
      ? ['Email', 'Google Scholar', 'GitHub', 'LinkedIn', 'CV (PDF)']
      : ['Email', 'GitHub', 'Scholar', 'CV (PDF)'],
  );
  await expect(profileLinks.last()).toHaveAttribute('href', '/assets/pdf/cv.pdf');
  for (const width of [320, 390, 510, 768, 1024, 1170, 1280, 1437, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    const rows = await profileLinks.evaluateAll(
      (links) => new Set(links.map((link) => link.getBoundingClientRect().top)).size,
    );
    expect(rows, `Profile links wrapped at ${width}px`).toBe(1);
  }
});

test('blog listing page loads', async ({ page }) => {
  await page.goto('/blog/');
  await expect(page.locator('main')).toBeVisible();
  await expect(page).toHaveTitle(/blog/i);
});

test('section headers respect layout and reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const sections = CORE_ROUTES.filter((route) => route !== '/');
  const images = new Set<string | null>();
  for (const route of sections) {
    await page.goto(route);
    const drawing = page.locator('.section-intro .vignette img');
    if (academicPages) {
      await expect(drawing).toHaveCount(0);
      await expect(page.locator('main h1')).toBeVisible();
      continue;
    }
    await expect(drawing).toBeVisible();
    await expect(drawing).toHaveCSS('animation-name', 'none');
    await expect
      .poll(() => drawing.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    images.add(await drawing.getAttribute('src'));
  }
  expect(images.size).toBe(academicPages ? 0 : sections.length);
});

test('opening a post by keyboard preserves its layout', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/blog/');
  if (academicPages) {
    const link = page.locator('.post-card a.post-title:not([href="/blog/scoped-memory/"])').first();
    const href = await link.getAttribute('href');
    await link.press('Enter');
    await expect(page).toHaveURL(href!);
    await expect(page.locator('.post-header h1')).toBeVisible();
    await expect(page.locator('.post-header .margin-drawing')).toHaveCount(0);
    return;
  }
  await expect(page.locator('.vignette path').first()).not.toHaveCSS('animation-name', 'none');
  const link = page.locator('.post-card.illustrated .post-title').first();
  const sketch = await link.locator('img').getAttribute('src');
  await link.press('Enter');
  await expect(page.locator('.post-header .margin-drawing img')).toHaveAttribute('src', sketch!);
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

test('news page loads with readable dates', async ({ page }) => {
  await page.goto('/news/');
  await expect(page.locator('main')).toBeVisible();
  await expect(page).toHaveTitle(/news/i);
  const updates = await page.locator('main .dated-list > li').all();
  expect(updates.length).toBeGreaterThan(0);
  for (const update of updates) {
    const date = update.getByRole('time');
    await expect(date).toBeVisible();
    await expect(date).toHaveText(/\d/);
    await expect(date).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}/);
  }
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

test('the illustrated sky and navigation stay in sync when either changes the theme', async ({
  page,
}) => {
  test.skip(simpleHome, 'Requires the illustrated homepage');
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
  await page.goto('/');
  const sky = page.locator('.sky-switch');
  const nav = page.locator('#site-navbar [data-light-toggle]');
  await expect(sky).toHaveAccessibleName('Switch to dark mode');
  await sky.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(sky).toHaveAccessibleName('Switch to light mode');
  await expect(nav).toHaveAccessibleName('Switch to light mode');
  await expect(page.locator('html')).not.toHaveAttribute('data-theme-spread');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await nav.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(sky).toHaveAccessibleName('Switch to dark mode');
  await expect(nav).toHaveAccessibleName('Switch to dark mode');
});

test('rapid theme changes persist and the portrait is available on return', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
  await page.goto('/');
  const html = page.locator('html');
  await page.locator('#site-navbar [data-light-toggle]').dblclick();
  await expect(html).not.toHaveAttribute('data-theme-spread');
  await expect(html).toHaveAttribute('data-theme', 'light');
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light');

  if (!academicHome) await page.getByRole('tab', { name: 'Research' }).click();
  await page.getByRole('link', { name: /All research/i }).click();
  await expect(page).toHaveURL('/publications/');
  await page.locator('#site-navbar .nav-brand').click();
  await expect(page).toHaveURL('/');
  await expect(html).toHaveAttribute('data-theme', 'light');
  await expect(page.locator(homePortrait)).toBeVisible();
  if (!simpleHome) {
    const portrait = page.locator('button[data-flip-portrait]');
    await portrait.click();
    await expect(portrait).toHaveAttribute('aria-pressed', 'true');
  }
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

  await page.locator('#site-navbar [data-light-toggle]').click();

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

test('desktop navigation identifies Home and links to Research without a blog item', async ({
  page,
}) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  await expect(nav.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(nav.getByRole('link', { name: 'Research' })).toHaveAttribute(
    'href',
    '/publications/',
  );
  await expect(nav.locator('a[href="/blog/"]')).toHaveCount(0);
  await expect(
    page.getByRole('heading', {
      name: academicHome ? 'Selected research' : 'Research',
      exact: true,
    }),
  ).toBeVisible();
  if (!academicHome) await page.getByRole('tab', { name: 'Research' }).click();
  await expect(page.getByRole('link', { name: /All research/i })).toHaveAttribute(
    'href',
    '/publications/',
  );
  await expect(
    page.getByRole('heading', { name: academicHome ? 'Software' : 'Selected tools' }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', {
      name: academicHome ? /Open source contributions|merged pull requests/i : /All projects/i,
    }),
  ).toHaveAttribute('href', academicHome ? '/projects/open-source/' : '/projects/');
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
  await expect(menu.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
  await expect(menu.locator('[data-search-toggle]')).toBeVisible();
  await expect(menu.locator('[data-ascii-toggle]')).toBeVisible({ visible: !simpleHome });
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
  await page.locator('[data-ask-toggle]').click();
  await expect(page.locator('#portfolio-ask').getByRole('textbox')).toBeFocused();
  await page.keyboard.press('Escape');
  if (academicHome) await page.locator('#site-navbar a.nav-link[href="/projects/"]').click();
  else await page.getByRole('link', { name: /All projects/i }).click();
  await expect(page).toHaveURL('/projects/');

  await page.goto('/blog/');
  // The interactive story has its own navigation. Return through its Portfolio link.
  const story = '/blog/scoped-memory/';
  await page.locator(`a.post-title[href="${story}"]`).click();
  await expect(page).toHaveURL(story);
  await page.getByRole('navigation').getByRole('link', { name: 'Portfolio' }).click();
  await expect(page).toHaveURL('/');
  await page.locator('a[href="/blog/"]').first().click();
  await page.locator(`a.post-title:not([href="${story}"])`).first().click();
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

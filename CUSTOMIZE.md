# Customization Guide

This guide walks through every aspect of personalizing your as-folio site.

---

## Table of contents

1. [Deployment config](#1-deployment-config)
2. [Site identity](#2-site-identity)
3. [Profile photo](#3-profile-photo)
4. [Social links](#4-social-links)
5. [About page content](#5-about-page-content)
6. [Blog posts](#6-blog-posts)
7. [Publications (BibTeX)](#7-publications-bibtex) — BibTeX fields, co-author links, citation badges
8. [Projects](#8-projects)
9. [CV](#9-cv)
10. [Books](#10-books)
11. [Teaching](#11-teaching)
12. [People / Lab members](#12-people--lab-members)
13. [Repositories page](#13-repositories-page)
14. [Announcements](#14-announcements)
15. [Dark mode](#15-dark-mode)
16. [Comments (Giscus / Disqus)](#16-comments-giscus--disqus)
17. [Analytics](#17-analytics)
18. [Newsletter](#18-newsletter)
19. [Cookie consent](#19-cookie-consent)
20. [Search](#20-search)
21. [Deployment base path](#21-deployment-base-path)
22. [Enabling / disabling features](#22-enabling--disabling-features)
23. [Custom styles](#23-custom-styles)
24. [Footer position](#24-footer-position)

---

## 1. Deployment config

Deployment is env-first. These values flow through the app like this:

```text
ASTRO_SITE / ASTRO_BASE
→ astro.config.mjs
→ import.meta.env.SITE / import.meta.env.BASE_URL
→ src/config/site.ts
```

That means `src/config/site.ts` reads the resolved deployment values, but it is not the
source of truth for them.

### Local development

Copy `.env.example` to `.env`, then set:

```dotenv
ASTRO_SITE=https://username.github.io
ASTRO_BASE=
```

For a project page:

```dotenv
ASTRO_SITE=https://username.github.io
ASTRO_BASE=/repo-name
```

Rules:

- `ASTRO_SITE` should be the site origin only, with no trailing slash
- use `ASTRO_BASE=` for root deployments
- if you accidentally set `ASTRO_BASE=/`, the config normalizes it back to `''`

### GitHub Pages

In your fork, set repository variables in **Settings** → **Secrets and variables** → **Actions**:

- `ASTRO_SITE`
- `ASTRO_BASE`

The deploy workflow reads those variables and passes them to the Astro build.

---

## 2. Site identity

Edit `src/config/site.ts`:

```typescript
export const site = {
  title: 'Your Name',
  description: 'Brief description of your site',
  lang: 'en',

  author: {
    name: 'Your Name',
    email: 'you@example.com',
    subtitle: 'Professor of Physics · MIT',
    moreInfo: `
      <p>Department of Physics</p>
      <p>77 Massachusetts Avenue</p>
      <p>Cambridge, MA 02139</p>
    `,
  },
};
```

`subtitle` and `moreInfo` support HTML.

`url` and `base` in `site.ts` are derived from Astro's resolved environment, so you normally
should not edit them directly. Use `ASTRO_SITE` and `ASTRO_BASE` instead.

---

## 3. Profile photo

Replace `public/assets/img/prof_pic.jpg` (or `.svg`, `.png`, `.webp`) with your own photo.

Update the path in `site.ts`:

```typescript
author: {
  avatar: '/assets/img/prof_pic.jpg',
}
```

The homepage shows the photo at a 3:4 portrait ratio (cropped with `object-fit: cover`).
Recommended: 480×640 px WebP, plus a JPEG of the same photo at `public/assets/img/prof_pic.jpg`,
which is used as the fallback if the main image fails to load.

---

## 4. Social links

Set any platform to `undefined` to hide it:

```typescript
socials: {
  email: 'you@example.com',
  github_username: 'your-github',
  x_username: undefined,               // hide X/Twitter
  linkedin_username: 'your-linkedin',
  scholar_userid: 'YOUR_SCHOLAR_ID',   // part after user= in Scholar URL
  orcid_id: '0000-0000-0000-0000',
  inspire_id: undefined,
  researchgate_username: undefined,
  arxiv_id: undefined,
  youtube_id: undefined,
  instagram_username: undefined,
  mastodon_url: undefined,
  bluesky_handle: 'you.bsky.social',
  medium_username: undefined,
  cv_pdf: '/assets/pdf/cv.pdf',        // link to your CV PDF
  rss_icon: true,
},
```

---

## 5. About page content

Edit `src/data/about.mdx` to change the biography. The homepage draws from these sources.

- **Selected research** uses entries with `selected = {true}` in `src/data/papers.bib`. Keep submission status in `note` for papers without a venue. Drawings are optional and keyed by BibTeX identifier in `site.artwork.papers`.
- **Featured project** follows the selected papers on the homepage. Set `site.selectedWork.featuredProject.enabled` to `false` to hide it. The `id` points to a project in `src/content/projects/` and supplies the title and GitHub link. Edit `summary`, `caption` and `outcomes` together when switching studies. The chart uses one dot per task and lists the count for each outcome. The default counts come from `src/config/scoped-memory.ts`.
- **News** appears alongside research on wide screens and follows it on narrow screens. The timeline uses up to `site.announcements.limit` items from `src/content/announcements/`. A section spans the full width when the other one is hidden.
- **Selected work** uses the ordered project IDs in `site.selectedWork.projects`. Each ID matches a filename in `src/content/projects/`. Set `site.selectedWork.summaries[id]` to override its description on the homepage.
- **Latest posts** appears next to About and shows up to `site.latestPosts.limit` published, visible posts from `src/content/posts/`.

With `site.selectedWork.interactivePreview` enabled, hovering or focusing a project on a wide
screen updates the large drawing. The drawing and title open the same project. Set the flag to
`false` for a thumbnail beside each entry. This layout also applies on touchscreens, on narrow
screens, when JavaScript is unavailable or when any selected project lacks a drawing.

Each section has an `enabled` flag, a `title` and a `viewAllLabel` for its archive link.
The shorter `site.viewAllLabel` fits these links on small screens.
Set `scrollable: true` on `announcements` / `latestPosts` to cap the list in a scroll box.

### Hero, lead, and links

The homepage displays `site.title` with the last word in italic, followed by
`site.author.subtitle`, the research statement in `site.hero.lead` and the profile links.
Wrap a phrase in `<em>` to set it in the accent color. The list in `site.hero.currently`
appears at the start of About. An empty array hides it.
Keys for `primaryLinks` match `socials` field names. Unset platforms are skipped. The skyline
layout emphasizes the first link. Adjust button and icon labels in `site.socialLabels` and
`site.navbar.labels`.

```typescript
hero: {
  lead: 'I study how X works, and how to make it <em>reliable</em>.',
  currently: ['Current project or focus (HTML supported).'],
  primaryLinks: ['cv_pdf', 'scholar_userid', 'github_username', 'linkedin_username', 'orcid_id', 'email'],
},
```

`<SocialLinks />` accepts the same keys elsewhere. Use `variant="inline"` for the woven
homepage links, `"buttons"` to emphasize the first action or `"icons"` for icons alone.
Use `include={[...]}` to pick and order the platforms.

### Woven theme

In `src/config/site.ts`, enable `site.artwork.enabled`, `site.artwork.scenes` and
`site.artwork.weave.enabled` together. This shares the navigation, colors and margins
across pages. Illustrated section headings use the homepage flower and a red thread.
Turn off just `weave.enabled` to restore the skyline and pen marks.
The following settings live under `site.artwork.weave`.

- Set **`desk.enabled`** to lead with the introduction, research questions
  and selected tools. Turn it off to use the original woven project list. Both layouts
  keep selected papers, news, About and latest posts. Edit `desk.lead`
  (the opening sentence, split around the highlighted `topic`), `desk.bio`
  (trusted HTML paragraphs), `desk.links` (social keys), `desk.location` and `desk.back`
  to customize the introduction and footer. The longer biography comes from
  `src/data/about.mdx`. Set `desk.aboutLinks` to choose which social links follow it.
- **`desk.simple`** is on by default. It keeps the author portrait, profile links,
  Ask, research and tools. It omits the animated desk, journey, river clock and
  decorative drawings on the homepage. Set it to `false` for the illustrated
  version, including the interactive shortcuts described below. Neither setting
  changes the artwork on other pages.
- **`desk.academic.enabled`** uses a portrait, academic affiliations, linked profile, dated news and illustrated research entries on the simple homepage. Use `academic.path.enabled` for the interactive timeline. Each entry in `academic.path.stops` includes the organization key from `site.cv.logos`, name, role, date, description and links. The last entry opens first. Use `academic.practice` for a sentence on engineering experience after the research focus. Each paper shows its `tldr` from the bibliography. Figure paths and descriptions use bibliography keys in `academic.studies`. The bibliography supplies titles, credits, year and resources. Set this option to false to return to the compact version.
- **`desk.academic.engineering`** adds a section below the research with one measured result and the pull requests in `openSource.featured`. Take `result.bars` from the project’s write-up; they share a scale that starts at zero. Set `enabled` to false to hide the section. Project cards list the first four items from a `- **Technologies:** …` or `- **Methods:** …` line in the write-up, or from `technologies` in its frontmatter.
- **`desk.academic.matchPages`** extends the academic layout to portfolio pages. It shares the profile photo, headings, navigation, theme and footer. Set it to `false` to restore the separate notebook layout on interior pages. The article reader, games and interactive study keep their own controls.
- **`desk.readingTabs.enabled`** groups writing, papers, news and the biography below
  the research and tools. The first available section opens by default. Edit
  `desk.readingTabs.label`, `writing` and `papers` for the tab labels. The other
  labels follow the existing News and About settings. Links to a heading, paper
  or river clock reveal its section. Without JavaScript, or with this option
  disabled, the sections appear together.
- **`desk.researchLead`** highlights the opening sentence and links it to the research
  questions. With this off, or without research questions, the sentence is part of the
  first biography paragraph.
- The **coding desk** uses matching 2060 × 763 WebP illustrations in `desk.day` and
  `desk.night`. Keep the left third clear for the introduction. The mobile layout
  places the bio above the right side of this scene. Edit `desk.code` for the short
  decorative lines on the laptop. Screen, steam and ripple positions are in
  `src/components/about/DeskScene.astro`. The geese and streetcar follow the thread
  in `thread-motion.ts`. Set `site.artwork.motion` to `false` to disable motion.
- Set **`desk.shortcuts`** to let the sun and moon change themes and turn the open notebook
  into links to the first two research questions. The tabs use each entry’s `bookmark`
  for the short label and `id` for the link to `#question-<id>`. Keep IDs unique and stable.
  The sky button follows `site.features.darkmode`. Edit `DeskNotebook.astro` to align the
  two animated ink paths if the artwork changes. Matching tabs appear on the question
  illustrations. A pencil circle marks the linked question until the URL fragment changes.
- Set **`desk.sourceLinks`** to include direct links to code below questions and tools.
  Add optional `sources` to a research entry as an array of GitHub links with a
  `label` and `href`. Tools use the project's `github` field (`owner/repository`).
  Leave it unset for projects with only a write-up.
- Set **`desk.paperStamps`** to frame the corresponding `site.artwork.papers` drawings
  beside the selected paper titles. **`desk.copyCitations`** adds a BibTeX copy button
  for entries with `bibtex_show = {true}`. A successful copy adds a temporary postmark.
  If the clipboard is blocked, readers can select the citation manually.
  The button and fallback use `site.publications.labels`.
- Set **`desk.airMail`** to link the News drawing and `desk.contactLabel` to
  `site.author.email`. The plane follows its trail when `site.artwork.paperPlane`
  and motion are enabled. The layers in `AirMail.astro` use coordinates from the
  original 860 × 418 sketch. Turn off `desk.airMail` for a plain replacement image.
- The **research questions** in `desk.research.entries` also have a `title`, `summary`,
  `detail` (source or status), `image` and `href`. Set `summary` to plain text or
  supply `before`, `highlight` and `after` strings to mark a short result in the text.
  The heading `desk.papersTitle` introduces
  the bibliography below. With `showStories` enabled, each listed paper uses its
  `questions` entry’s optional `takeaway` or falls back to the entry’s `answer`.
  Interactive examples open on their publication pages.
  For `desk.tools.entries`, set a project `id`, a short `detail` and an `image`.
  The title comes from the project name up to the first colon. Switch each column
  on or off with `site.selectedPapers.enabled` and `site.selectedWork.enabled`.
  Use transparent illustrations that work on both light and dark backgrounds.
  Set each illustration's `height` in pixels at a width of 540 pixels and choose
  `fork`, `pulse`, `steer`, `underline` or `strike` for its `animation`. The paths
  in `DeskIndex.astro` follow the original artwork. Adjust them for new drawings.
- Set `origin` and `destination` for the ends of the **thread**. List `stops` from
  left to right, each with `date`, `title`, `detail`, `link` (link text) and `href`.
  An empty array hides the thread. Edit `pull`, `hint` and `close` for the controls.
  Pull down or press the loop to advance. Drag sideways, select a stop or use the arrow
  keys to explore. Escape closes the journey. With reduced motion or `site.artwork.motion`
  set to `false`, the controls still work and the thread settles instantly.
- **`desk.tickets`** displays the active stop on a numbered streetcar ticket and adds
  a logo to each stop with an `organization` matching a key in `site.cv.logos`.
  The number follows the order of `stops`. Select either city to open the first or
  last ticket directly. Turn this setting off for text-only stops and city labels.
- **`desk.riverClock.enabled`** ends the About section with a time comparison.
  Match `originZone` and `destinationZone` to the two city labels using IANA time zone
  names. The browser calculates both dates from the same instant, including daylight
  saving changes. On browsers with time zone data from before IANA 2026c, the
  Edmonton clock accounts for [Alberta's move to permanent UTC−6](https://www.alberta.ca/albertas-new-time-system-abt).
  Drag or use arrow keys to move up to 12 hours either way in 30-minute
  steps. The reset button or Escape returns to live time. Edit `label`, `hint` and
  `reset` for the controls. The skies use 6 a.m. to 6 p.m. as daytime for each city,
  independent of the page theme. The winter drawing is used from December to February
  at the destination. These are illustrations, not local weather or sunrise data.
- Keep the **panoramas** `day`, `winter` and `night` aligned on the same 2172 × 724 canvas.
  The transparent overlays are `goose` (240 × 127), `streetcar` (340 × 119) and `loop`
  (264 × 115). If you move the bridge or sun, adjust the paths in
  `src/components/about/thread-motion.ts`.
- Enable `ascii` for the **code view** button in the navbar. `asciiLabel` sets its
  accessible name and tooltip. The browser converts the panoramas, homepage project
  illustrations and illustrated page headers into colored characters. The setting
  follows navigation until the tab reloads. Use local images for canvas access.
- Set `terminal.enabled` to show the **portfolio terminal**. On the desk homepage,
  the navigation's Ask button, the laptop screen and ⌘ K or Ctrl K open a dialog.
  Escape closes it. The magnifying glass still opens site search. On small screens
  search and ASCII mode are in the navigation menu. The original woven layout
  shows the terminal below the contact links.
  Customize `terminal.prompt`, `placeholder` and the other labels beside them.
  Each entry in `terminal.topics` has a `command`, lowercase `keywords`, an `answer`,
  a `link` label and an `href`. The longest matching phrase selects the local reply.
  With no hosted endpoint, questions stay in the browser. The exact commands in
  `terminal.actions` pull the thread or toggle ASCII mode. The research demo command
  is available only in the original layout.
- Enable `arcade.enabled` to build **Branch Hop** at `/arcade/branch-hop/` and **Memory Bits**
  at `/arcade/memory-bits/`. The `/play` prompt links to the first game. The two direct
  links also work without the homepage prompt. Disabling this flag removes the game routes
  and that prompt topic, so update any links in your GitHub profile at the same time.
  Set the artwork in `arcade.marquee` and `arcade.night`. Keep the instructions in sync
  with `arcade.hop.goal` and set `arcade.hop.chances` to the number of lives. Branch Hop
  saves only the best score in local storage. Space or Up jumps, and P or Escape pauses.
  Memory Bits supports the arrow keys, Enter, Space and touch. Its six sprite names
  and controls live under `arcade.memory`.
- Enable `showStories` for **woven project previews** and **expandable research questions**.
  Match `projects[id]` to `site.selectedWork.projects` and set `image` (1024 × 512 with
  transparency), `line`, a short `trace` of illustrative code and `animation` (`dinner`,
  `library` or `sail`). Use BibTeX keys
  for `firstPaper`, `statuses` and `questions`. Each question has `question` and `answer`.
  Add `choice: true` to include the example configured in `weave.choice`.
- To shorten **news** on the homepage, key `news` by announcement ID and supply `before`,
  `label`, `href` and `after`. The archive keeps the original text.
  Edit `researchLabel`, `newsLabel` and `workLabel` for archive links.

### Hosted portfolio questions

The GitHub Pages workflow sets `PUBLIC_PORTFOLIO_API` to the portfolio Worker's
`/ask` URL. To use a different Worker, set the Actions repository variable
`PUBLIC_PORTFOLIO_API` to its full HTTPS URL ending in `/ask` and rebuild the site.
Local builds use browser-only topic matching unless you supply an endpoint.
Set `site.artwork.weave.terminal.ai.enabled` to `false` to use local matching everywhere.
Slash commands always run in the browser. Edit the hint and response labels in
`terminal.ai` if you change providers. Only the endpoint URL belongs in the site build.

1. Run `yarn build` at the site root. The Worker bundles the generated
   `dist/portfolio-context.json` containing public project descriptions, selected papers,
   CV entries and homepage topics. Rebuild and redeploy the Worker to refresh this snapshot.
2. In `agent/`, use Node 24.22 or newer on the Node 24 line and run
   `yarn install --frozen-lockfile`. Set `PORTFOLIO_ORIGIN` in `cloudflare.config.ts`
   to the site's exact origin, without a trailing slash. Run `cf auth login` if needed,
   then `cf deploy --dry-run` to check the bundle.
3. For the first deploy or a key rotation, run
   `cf deploy --prebuilt --secrets-file /path/to/private.env` with a file outside the
   checkout containing only `ALEPH_API_KEY`. Keep this key in the Worker secret binding.
   Subsequent deployments can use `cf deploy --prebuilt` after a fresh dry run.
   Check that `/health` returns `{"ok":true}` and submit a question from the allowed site.

For a local preview, build the site first, supply `ALEPH_API_KEY` only to
`node agent/server.mjs`, then run
`PUBLIC_PORTFOLIO_API=http://127.0.0.1:4372/ask yarn dev --host 127.0.0.1`
in a separate shell. Open `http://127.0.0.1:4321`. Set `PORTFOLIO_ORIGIN` on the API
process if you use another preview origin. Run `node --test agent/aleph.test.mjs`
to test the API without credentials.

The Worker sends the submitted question and relevant public excerpts to the AI service.
A follow-up also provides the previous source path to the Worker. The SQLite Durable
Object stores usage counters keyed by a daily hash of the visitor's IP address.
It stores no questions or answers. Limits in `agent/handler.mjs` allow four requests
per minute and 20 per UTC day per IP, with a shared cap of 100 per UTC day.

### Illustrations and motion

Set `site.artwork.enabled` to `false` for a text masthead, plain portrait and text-only
project links. To keep the illustrations still, set `site.artwork.motion` to `false`.
The site also respects the visitor's reduced-motion preference.

- `site.artwork.paper` sets the repeating paper texture on the homepage and its navigation.
  Set it to an empty string for a plain background.
- `site.artwork.paperPlane` adds a flight path beside the name when scenes are enabled.
  The plane is a crop of the News drawing. If you replace `site.artwork.sections.news`,
  adjust the crop in `src/components/about/PaperPlane.astro` or turn off the plane.
- Set `site.artwork.scenes` to `false` to keep the original drawings without the
  interactive portrait, day and night effects, writing desk or animated ink accents.
  With scenes enabled, the theme switch uses a circular reveal in browsers supporting
  View Transitions. With motion disabled, switching themes and flipping the portrait are instant.
- Set `site.artwork.interiors` to `false` to turn off the notebook styling on inner pages
  and in search while keeping the homepage illustrations. This setting is independent of
  `scenes` and respects both `enabled` and `motion`.
- The six section headers use `site.artwork.sections`. Leave a path empty to omit a drawing.
  When replacing the supplied 860 × 418 images, adjust the matching stroke coordinates
  in `src/components/notebook/NotebookHeader.astro`. Search also uses the Resources drawing.
- Key `site.artwork.posts` and `site.artwork.projectPreviews` by content ID and
  `site.artwork.papers` by BibTeX key. These optional drawings appear in article headers.
  Post listings prefer a frontmatter image, and related posts reuse the smaller drawings.
  Project listings prefer a preview, then a homepage sketch, then the original figure.
  Project articles keep their full figures. Set `archives`, `photography` and `notFound`
  to customize the drawings on archive, gallery and error pages.
- Edit `site.sectionTitles` for navigation and heading labels, `site.pages.resources.items`
  for the reading list and `site.navbar.labels.searchPanel` for search controls.
- Set `site.blog.relatedPosts` to choose whether articles suggest up to three other posts
  with shared tags. Override this on any post with `relatedPosts: true` or `relatedPosts: false`
  in its frontmatter. Posts without matches have no suggestions.
- `portraitBack` is the alternative portrait. Set it to an empty string for a plain
  photograph, or replace it when changing `site.author.avatar`. Set `flipLabel` to the
  accessible name for the flip button. The button appears only once the sketch has loaded.
- `sun`, `aurora` and `streetcar` sit over `landscape`. The streetcar moves behind the
  portrait when the sketch is showing. Set any path to an empty string to omit that layer.
  The overlay positions in `CityScene.astro` assume the supplied 1774 × 887 bridge drawing.
- `writingDesk` appears beside the About heading.
  Its steam follows the mug in the supplied 828 × 414 image. Adjust the `steam` paths
  in `ProjectSketch.astro` for a new drawing, or leave the image path empty to omit it.
- The supplied WebP images are in `public/assets/img/notebook/`. Assign root-relative paths to
  `signature`, `landscape`, `tape` and `caption`. Leave any of those paths empty to omit that element.
  Update `captionText` with the accessible text of the handwritten caption.
- The signature mask in `Navbar.astro` follows the supplied lettering. For a different
  wordmark, adjust the mask paths or turn off motion. The portrait comes from `site.author.avatar`.
- Add an entry such as `myproject: { image: '/assets/img/sketch.webp' }` to `site.artwork.projects`.
  Sketches use blue ink on white, which blends into the page in both themes.
  With interiors disabled, the Projects archive uses a sketch only if the project has no image.
  The optional `animation` values `sleep`, `flow` and `waves` trace paths specific to the three
  supplied drawings. They play on hover or keyboard focus, and once as the drawing enters
  view on touchscreens. For new art, omit `animation` or adapt the paths in `ProjectSketch.astro`.

---

## 6. Blog posts

The Scoped Memory article at `/blog/scoped-memory/` pairs an MDX research post with
a record player and interactive study figures. Set `site.scopedMemory.enabled` in
`src/config/site.ts` to `false` for the standard post layout without demo links.
The two project pages that link to it, UI copy and track names live in
`src/config/scoped-memory.ts`. Artwork and audio live in `public/assets/scoped-memory/`.
The player reads 56 normalized RMS samples per track from
`src/components/scoped-memory/waves.json`. The music clips and rule changes run locally.
Set `videoId` in `src/config/scoped-memory.ts` to change the captioned YouTube
walkthrough and its direct link. Update the duration in the watch label and post caption
when you replace the video.

Create `.md` or `.mdx` files in `src/content/posts/`:

```yaml
---
title: "Post Title"
date: 2024-06-01
lastmod: 2024-09-01  # optional: last modified date — shown in header and JSON-LD
description: "Shown in listings and meta tags"
tags: [physics, math]
categories: [science]
math: true           # enable KaTeX rendering
toc: true            # sidebar table of contents (default: true)
pinned: false        # pin to top of blog listing
hidden: false        # hide from listing (accessible via URL)
draft: false         # exclude from listings and search index until published
image: /assets/img/post-thumb.jpg
---

Post body in Markdown/MDX.

Inline math: $E = mc^2$

Display math:
$$
\int_{-\infty}^{\infty} e^{-x^2} dx = \sqrt{\pi}
$$
```

### Blog listing options

Control reading-speed estimate and the empty-state message:

```typescript
blog: {
  wordsPerMinute: 200,              // used to calculate estimated reading time
  emptyMessage: 'No posts yet. Check back soon!',
},
```

Posts in the listing are grouped by year automatically.

### MDX components available in posts

```mdx
import VideoEmbed from '@components/VideoEmbed.astro';
import AudioPlayer from '@components/AudioPlayer.astro';
import Tabs from '@components/Tabs.astro';

<VideoEmbed src="https://www.youtube.com/watch?v=..." />
<AudioPlayer src="/assets/audio/demo.mp3" />
```

### Per-post CDN widgets

Enable in frontmatter:

| Flag                   | What it loads           |
| ---------------------- | ----------------------- |
| `mermaid: true`        | Mermaid diagrams        |
| `chart_js: true`       | Chart.js                |
| `echarts: true`        | Apache ECharts          |
| `vega: true`           | Vega/Vega-Lite          |
| `plotly: true`         | Plotly.js               |
| `pseudocode: true`     | pseudocode.js           |
| `typograms: true`      | Typograms               |
| `tikzjax: true`        | TikzJax                 |
| `map: true`            | Leaflet maps            |
| `img_comparison: true` | Image comparison slider |
| `code_diff: true`      | Diff2Html               |
| `gallery: true`        | PhotoSwipe gallery      |

---

## 6. Publications (BibTeX)

Edit `src/data/papers.bib`. Standard BibTeX format with extra as-folio fields:

```bibtex
@article{yourkey2024,
  % ── Standard BibTeX fields ──────────────────────────────────────────────
  title    = {Your Paper Title},
  author   = {Your Name and Coauthor Name},
  journal  = {Journal of Example},
  year     = {2024},
  volume   = {42},
  pages    = {1--10},
  doi      = {10.1000/xyz123},

  % ── Display / layout ────────────────────────────────────────────────────
  selected    = {true},               % show on About page under Selected Publications
  abbr        = {J. Ex.},             % short venue badge (e.g. NeurIPS, Nature)
  abstract    = {Your abstract.},
  annotation  = {Short note shown below authors as italic tooltip.},
  additional_info = {Workshop version also presented at ICML.},
  preview     = {paper-thumb.jpg},    % relative to publications.previewDir
  award       = {Best Paper Award},
  award_name  = {Best Paper},         % short badge label (defaults to award text)
  bibtex_show = {true},               % show Bib button (copies clean BibTeX)

  % ── Links ───────────────────────────────────────────────────────────────
  html    = {https://journal.example.com/article},  % landing page
  pdf     = {https://arxiv.org/pdf/...},            % URL or local path (relative to pdfDir)
  arxiv   = {2400.00001},                           % arXiv ID — auto-links to arxiv.org
  hal     = {hal-00000000},                         % HAL ID — auto-links to hal.science
  code    = {https://github.com/you/repo},
  slides  = {/assets/pdf/talk.pdf},
  poster  = {/assets/pdf/poster.pdf},
  supp    = {/assets/pdf/supplemental.pdf},
  video   = {https://www.youtube.com/watch?v=...},
  blog    = {https://example.com/blog-post},
  website = {https://project-page.example.com},

  % ── Citation metric badges (all optional) ───────────────────────────────
  google_scholar_id = {PAPER_ID},   % paper-level Scholar ID (from citation_for_view= in URL)
  altmetric         = {true},       % {true} uses DOI; or supply an explicit Altmetric ID
  dimensions        = {true},       % {true} uses DOI
  inspirehep_id     = {12345},      % InspireHEP literature record ID
}
```

The publication page groups entries by year, newest first. BibTeX is parsed at build time — no runtime dependency.

When an entry has no venue (`journal`, `booktitle`, `publisher`, or `howpublished`), its `note`
field is shown in the venue line instead — useful for statuses such as "Submitted to …".

The text under the page heading comes from `site.pages.publications.description`; when
`socials.scholar_userid` is set, a link labelled `site.pages.publications.scholarLinkLabel` is
appended. The Altmetric and Dimensions badge scripts are only loaded when at least one entry sets
the matching `altmetric` / `dimensions` field.

Research search also matches abstract text, keywords, DOI and arXiv IDs. With
`site.publications.rememberSearch` enabled, going Back from a paper restores the filter from
the current tab’s history entry. The query stays out of the URL. Set this flag to `false` to
start with an empty search on each visit. Edit the search and copy text in
`site.publications.labels`, keeping the `{count}` and `{total}` placeholders in `resultCount`.

### Author highlighting and asset paths

The publication list italicises **your name** in author lists. Configure in `site.ts`:

```typescript
publications: {
  /** Last name used to italicise your name in author lists.
   *  Defaults to the last word of site.author.name — usually correct without setting. */
  authorLastName: undefined,   // e.g. 'Einstein' — omit to auto-derive

  /** Max authors shown before "and N more..." link. undefined = always show all. */
  maxAuthorLimit: 3,

  /** Show thumbnail images when `preview` is set in BibTeX. */
  thumbnails: true,

  /** Directory prefix for thumbnail images (value of the `preview` BibTeX field). */
  previewDir: '/assets/img/publication_preview/',

  /** Directory prefix for local PDF files (value of the `pdf` BibTeX field). */
  pdfDir: '/assets/pdf/',

  /** Enable or disable metric badge types globally. */
  badges: {
    altmetric: true,
    dimensions: true,
    googleScholar: true,
    inspirehep: true,
  },

  /** UI labels — override to translate or rename buttons. */
  labels: {
    abstract: 'Abs',
    bibtex: 'Bib',
    supp: 'Supp',
    searchPlaceholder: 'Search publications…',
    noResults: 'No publications match your search.',
  },
},
```

`authorLastName` auto-derives from `site.author.name`, so most users never need to set it explicitly.

### Co-author links

Add co-author profile links to `src/data/coauthors.yml`. Any author whose last name matches a key will get a hyperlink on the publications page:

```yaml
# src/data/coauthors.yml
# Key is the author's last name as it appears in the BibTeX `author` field.
Einstein:
  url: https://en.wikipedia.org/wiki/Albert_Einstein
  scholar: qc6CJjYAAAAJ
  orcid: 0000-0000-0000-0000

Podolsky:
  url: https://en.wikipedia.org/wiki/Boris_Podolsky
```

Supported keys per entry: `url` (profile link), `scholar` (Google Scholar ID), `orcid`.

### Citation counts

Citation counts for Google Scholar badges come from `src/data/citations.yml`, keyed by the `google_scholar_id` BibTeX field:

```yaml
# src/data/citations.yml — auto-generated, do not edit by hand
qyhmnyLat1gC: 14200 # EPR paper
```

**Refreshing counts:**

```bash
yarn citations:update
```

This calls the [OpenAlex API](https://openalex.org) (free, no auth) to fetch current counts for every paper that has both `doi` and `google_scholar_id` set. Results are written back to `citations.yml`.

`citations.yml` is also refreshed automatically before every production build (`prebuild` hook) and by the weekly GitHub Actions workflow (`.github/workflows/update-citations.yml`). The workflow commits the updated file back to the repo if any counts changed.

---

## 7. Projects

Create `.md` files in `src/content/projects/`:

```yaml
---
title: 'Project Name'
description: 'What this project does'
img: /assets/img/projects/my-project.jpg
img_alt: 'Screenshot of the project'
github: username/repo # links to GitHub
github_stars: username/repo # shows live star count
url: https://project-website.com # external URL
importance: 1 # sort order (lower = first)
category: open source # groups cards under this heading
redirect: https://external-url.com # redirect instead of showing project page
related_publications: [key1, key2] # cite from papers.bib
giscus_comments: false
---
Project description content (Markdown).
```

Add images to `public/assets/img/projects/`.

Set the subtitle shown below the page heading in `site.ts`:

```typescript
pages: {
  projects: {
    description: 'A growing collection of your cool projects.',
    detailsLabel: 'Details',
  },
},
```

### Open source contributions

Set `site.openSource.enabled` to publish `/projects/open-source/` and link to it
from Projects and the illustrated homepage. Ask accepts `/oss` on both the homepage
and the archive. The Git river draws one marker per repository. Its animation follows
`site.artwork.motion` and the visitor's reduced-motion preference.

- Edit `site.openSource.featured` to choose the illustrated stories. Each one uses
  a repository slug, pull request number, title, summary and image.
- List repository slugs in `visibleRepos` in the order you want them to appear.
  All other repositories are available under **Show all**. Use `repoNames` to
  override a repository's display name.
- The page reads `src/data/contributions.json` at build time. It includes merged
  public pull requests the author opened outside their personal account. Each row
  stores only the repository, pull request number, title and UTC merge time.

The **Update contributions** workflow runs daily at 06:17 UTC and can also run
manually on the default branch. It uses the repository owner's GitHub login.
For an organization site, change the login argument in
`.github/workflows/update-contributions.yml` to match `site.socials.github_username`.
To refresh locally with Node 24, replace `GITHUB_LOGIN` below with that username.

```bash
node --strip-types scripts/update-contributions.ts GITHUB_LOGIN
yarn build
```

The search runs anonymously. The workflow uses the built-in GitHub token to commit
only a changed snapshot and send `contributions-updated` to the Pages deployment
workflow. The default branch must allow those commits. Failed, incomplete, empty,
shrinking or over-1,000-result searches leave the file untouched. If a project was
removed or made private, review its saved rows and any featured story before removing
them and rerunning the workflow. To stop scheduled updates, disable **Update
contributions** in GitHub Actions independently of the page flag.

---

## 8. CV

The CV page supports two formats — switch with `site.cv.format`.

### Artwork and institution logos

The web CV groups contact details and the summary under Profile. The portrait uses
`site.artwork.portraitBack` when the name in the CV matches `site.author.name`.
The existing `#contact` and `#summary` links still work.

- Set `site.cv.illustrated` to `false` to hide the CV portrait, logos, timeline and section drawings.
  The CV also respects `site.artwork.enabled`, `interiors`, `motion` and the reader's reduced-motion preference.
- Add a logo to `site.cv.logos` using the exact school or employer name from your CV.
  Each entry takes a root-relative `src` and an optional `shape`. Use `crest` for a transparent
  mark that needs a light backing at night, `circle` for a round logo, or `padded` for a
  logo with excess whitespace. Missing logos leave the text column free to expand.
- Replace paths in `site.cv.drawings` to change the margin art. On narrow screens the drawings
  appear beside section headings. Set a path to an empty string to omit that illustration.
  Edit `site.cv.labels` for the section names and navigation labels.
- Browser printing omits the decorative artwork. Download PDF still links to the separate file below.

### RenderCV format (`src/data/cv.yml`)

```yaml
cv:
  name: Your Name
  label: Professor of Physics
  email: you@example.com

  sections:
    education:
      - institution: MIT
        area: Physics
        degree: PhD
        start_date: '2010-09-01'
        end_date: '2015-06-01'
    experience:
      - company: Your University
        position: Professor
        start_date: '2015-09-01'
        end_date: 'present'
        highlights:
          - Teaching and research
```

### JSONResume format (`src/data/resume.json`)

Standard [JSONResume](https://jsonresume.org/) schema.

### CV PDF

Place your CV PDF in `public/assets/pdf/` and set:

```typescript
cv: {
  pdfPath: '/assets/pdf/your-cv.pdf',
  downloadLabel: 'Download PDF',
}
```

---

## 9. Books

Create `.md` files in `src/content/books/`:

```yaml
---
title: 'Book Title'
author: Author Name
isbn: '9780000000000' # for Open Library cover lookup
olid: 'OL00000000M' # Open Library ID (alternative to ISBN)
cover: /assets/img/book_covers/mybook.jpg # or use ISBN/OLID
status: finished # reading | finished | queued | paused | abandoned | interested | reread
stars: 5 # 1–5
started: 2024-01-01
finished: 2024-03-15
released: 1984 # original publication year
categories: science fiction
buy_link: https://bookshop.org/...
goodreads_review: '123456789'
importance: 1 # sort order within the same year
---
Optional personal notes about the book.
```

Books are grouped by year read (most recent first). Books without dates go in a "To Read" section.

---

## 10. Teaching

Create `.md` files in `src/content/teaching/`:

```yaml
---
title: 'Introduction to Quantum Mechanics'
code: 'PHYS 401'
description: 'Undergraduate course covering wave functions and operators'
term: 'Spring 2024'
institution: 'Your University'
url: https://course-website.example.com
importance: 1
category: current # 'current' or 'past'
---
Course description content (optional).
```

Set the subtitle shown below the page heading in `site.ts`:

```typescript
pages: {
  teaching: {
    description: 'Course materials, schedules, and resources for classes taught.',
  },
},
```

---

## 11. People / Lab members

Create `.md` files in `src/content/people/`:

```yaml
---
name: 'Lab Member Name'
role: 'PhD Student'
photo: /assets/img/people/member.jpg
description: 'Research interests: quantum computing, information theory'
website: https://member-site.com
github: github-username
scholar: SCHOLAR_ID
orcid: 0000-0000-0000-0000
importance: 1
group: current # 'current' or 'alumni'
---
```

---

## 12. Repositories page

Edit `src/data/repositories.yml`:

```yaml
github_users:
  - your-github-username
  - collaborator-username

github_repos:
  - username/repo-name
  - username/another-repo
```

The page renders GitHub user stat cards and repo pins via `github-readme-stats` (image URLs, no API key required).

Themes are configured in `site.ts`:

```typescript
repositories: {
  githubUsers: true,
  githubRepos: true,
  trophies: true,
  themeLight: 'default',      // github-readme-stats theme for light mode
  themeDark: 'dark',          // github-readme-stats theme for dark mode
  trophyThemeLight: 'flat',   // github-profile-trophy theme for light mode
  trophyThemeDark: 'gitdimmed', // github-profile-trophy theme for dark mode
},
```

Browse available themes at [github-readme-stats themes](https://github.com/anuraghazra/github-readme-stats/blob/master/themes/README.md) and [github-profile-trophy themes](https://github.com/ryo-ma/github-profile-trophy#themes).

---

## 13. Announcements

Create `.md` files in `src/content/announcements/`:

```yaml
---
date: 2024-06-01
pinned: false
---
Announcement text here. HTML and Markdown are supported.
[Link text](https://example.com) works too.
```

Announcements appear on the About page (if `site.announcements.enabled: true`) and on the dedicated `/news` page.

---

## 14. Dark mode

Dark mode is enabled by default (`site.features.darkmode: true`). The initial theme follows the OS preference.

To default to a specific theme:

```typescript
theme: {
  default: 'light',   // 'light' | 'dark' | 'system'
},
```

Users can always toggle with the sun/moon button in the navbar.

### Theme color

Override the primary accent color (used for links, active nav items, buttons, and badges)
in `site.ts`:

```typescript
theme: {
  default: 'system',
  color: {
    light: '#b509ac',  // accent color in light mode (any CSS color string)
    dark: '#2698ba',   // accent color in dark mode
  },
},
```

Set either value to `'auto'` to keep the built-in default for that mode.

**Preset palettes:**

| Name              | `light`   | `dark`    |
| ----------------- | --------- | --------- |
| Oxblood (default) | `#8a2b1f` | `#e59a82` |
| Purple            | `#b509ac` | `#2698ba` |
| Blue              | `#0076df` | `#68c0d9` |
| Red               | `#ff3636` | `#f29105` |
| Green             | `#009f06` | `#b7d12a` |
| Orange            | `#f29105` | `#efcc00` |

---

## 15. Comments (Giscus / Disqus)

### Giscus (GitHub Discussions — recommended)

1. Go to [giscus.app](https://giscus.app) and follow the setup instructions
2. Copy the values into `site.ts`:

```typescript
giscus: {
  enabled: true,
  repo: 'username/repo',
  repoId: 'R_...',
  category: 'Comments',
  categoryId: 'DIC_...',
  mapping: 'title',
  strict: true,
  reactionsEnabled: true,
  inputPosition: 'bottom',
  darkTheme: 'dark',
  lightTheme: 'light',
  lang: 'en',
},
```

Giscus appears on all blog posts. Enable per-project with `giscus_comments: true` in project frontmatter.

### Disqus

Set your Disqus shortname in `site.ts` (leave empty to disable):

```typescript
comments: {
  disqusShortname: 'your-disqus-shortname',
},
```

Find your shortname in your Disqus admin dashboard → Settings → General → Shortname. Disqus and Giscus can coexist — both will appear on posts if both are configured.

---

## 16. Analytics

Set any analytics provider in `site.ts` (leave others as empty string `''`):

```typescript
analytics: {
  ga4: 'G-XXXXXXXXXX',          // Google Analytics 4
  cronitor: 'YOUR_SITE_ID',     // Cronitor RUM
  pirsch: 'YOUR_CODE',          // Pirsch.io
  openpanel: 'YOUR_CLIENT_ID',  // OpenPanel
  googleVerification: '',       // Google Search Console
  bingVerification: '',         // Bing Webmaster
},
```

All analytics scripts are loaded via Partytown (web worker) to avoid blocking the main thread. Only non-empty strings are injected.

---

## 17. Newsletter

Integration with [Loops.so](https://loops.so):

1. Create a form in Loops and copy the form endpoint
2. Enable in `site.ts`:

```typescript
features: {
  newsletter: true,
},
newsletter: {
  endpoint: 'https://app.loops.so/api/newsletter-form/YOUR_ID',
},
```

The newsletter form appears in the footer.

---

## 18. Cookie consent

Enable GDPR-compliant cookie consent:

```typescript
features: {
  cookieConsent: true,
},
```

The dialog uses [vanilla-cookieconsent](https://github.com/orestbida/cookieconsent) loaded from CDN. Users must accept before analytics scripts run.

---

## 19. Search

Search is enabled by default. It's powered by [Pagefind](https://pagefind.app) (build-time index) with [ninja-keys](https://github.com/ssleptsov/ninja-keys) for the ⌘K command palette UI.

To disable:

```typescript
features: {
  search: false,
},
```

The search index is rebuilt on every `yarn build` run.

---

## 20. Deployment base path

**User/org pages** (`username.github.io`):

```dotenv
ASTRO_SITE=https://username.github.io
ASTRO_BASE=
```

**Project pages** (`username.github.io/repo-name`):

```dotenv
ASTRO_SITE=https://username.github.io
ASTRO_BASE=/repo-name
```

`ASTRO_SITE` should not include the repo path or a trailing slash.

---

## 21. Enabling / disabling features

All feature flags live in the `features` block of `site.ts`:

```typescript
features: {
  darkmode: true,       // dark/light toggle in navbar
  search: true,         // ⌘K search
  progressBar: true,    // reading progress bar on posts
  backToTop: true,      // floating back-to-top button
  masonry: true,        // auto masonry layout for projects
  mediumZoom: true,     // click-to-zoom on images
  cookieConsent: false, // GDPR cookie dialog
  newsletter: false,    // newsletter form in footer
  videoEmbedding: false,// embed video links in bib entries
},
```

---

## 22. Custom styles

All theming is done through CSS custom properties defined in `src/styles/_colors.css`. Override them to change colors, fonts, and spacing site-wide.

The default design uses blue ink on warm white, hairline rules, and self-hosted Newsreader
and Inter fonts. `_colors.css` defines the type scale (`--text-xs` … `--text-display`), spacing
scale (`--space-1` … `--space-16`), radii and `--folio-width` for the homepage and navigation.

```css
:root {
  --global-theme-color: #003dad;
  --global-bg-color: #ffffff;
  --global-text-color: #000000;
  /* ... see _colors.css for full list */
}

[data-theme='dark'] {
  --global-theme-color: #b509ac;
  --global-bg-color: #1a1a1a;
  --global-text-color: #e0e0e0;
}
```

The easiest way to change the accent color is via `site.ts` (see §14 — Dark mode → Theme color). For other CSS variable overrides (background, text, borders, fonts, etc.), edit `src/styles/_colors.css` directly.

---

## 23. Footer position

Control where and whether the footer appears with `site.footer.position`:

```typescript
footer: {
  text: 'Powered by as-folio.',
  lastUpdated: false,
  impressum: undefined,
  position: 'sticky',   // 'sticky' | 'normal' | 'hidden'
},
```

| Value      | Behaviour                                                |
| ---------- | -------------------------------------------------------- |
| `'sticky'` | Footer is always visible at the bottom of the viewport   |
| `'normal'` | Quiet colophon at the natural bottom of the page content |
| `'hidden'` | Footer is not rendered at all                            |

When `'sticky'`, the body automatically gains `padding-bottom` to prevent page content from being obscured by the footer. The back-to-top button is also repositioned to sit above it.

## 24. Photography

Edit `photography` in `src/config/site.ts` to curate the page and toggle its visibility. Add
photos in display order to `photography.photos`. Each item uses a larger `image` and a smaller
`thumbnail` under `public/assets/photography/`, plus original aspect-ratio dimensions
(`width`, `height`), descriptive `alt` text, and an optional `caption`. Use web-ready WebP copies
with matching aspect ratios and strip location and other embedded metadata before putting them
in the repository. Keep originals and rejected photos out of the public directory.
The first photo opens the gallery at full width; subsequent photos use a responsive grid.
An empty or disabled gallery is excluded from navigation and the sitemap and marked noindex.

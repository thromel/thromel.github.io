/**
 * as-folio site configuration
 *
 * This file replaces _config.yml from al-folio.
 * Update the values below to personalize your site.
 * All configuration is fully typed — your editor will catch mistakes.
 */

// ─── Navigation types (exported for use in Navbar.astro / SearchTrigger) ────

/** A simple navigation link. */
export type NavLeaf = { label: string; href: string };

/**
 * A dropdown group. `label` is the trigger text; `children` are the menu items.
 * Maximum supported depth is 2 levels (group → item). Do not nest further.
 */
export type NavDropdown = { label: string; children: NavLeaf[] };

/** A top-level nav entry — either a plain link or a dropdown group. */
export type NavItem = NavLeaf | NavDropdown;

/** Keys of `site.socials`, used to pick and order links (e.g. `hero.primaryLinks`). */
export type SocialKey =
  | 'email'
  | 'x_username'
  | 'linkedin_username'
  | 'github_username'
  | 'gitlab_username'
  | 'scholar_userid'
  | 'orcid_id'
  | 'inspire_id'
  | 'researchgate_username'
  | 'arxiv_id'
  | 'youtube_id'
  | 'instagram_username'
  | 'mastodon_url'
  | 'bluesky_handle'
  | 'medium_username'
  | 'cv_pdf'
  | 'rss_icon';

/** One web-ready photograph, with dimensions to avoid layout shift. */
type LandscapePhoto = {
  image: `/assets/photography/${string}.webp`;
  thumbnail: `/assets/photography/${string}.webp`;
  width: number;
  height: number;
  alt: string;
  caption?: string;
};

const photography = {
  /** Show the gallery and its nav link once selected images are available. */
  enabled: true,
  href: '/photography/',
  title: 'Photography',
  description: 'A selection of landscape photographs.',
  empty: 'The gallery is being prepared.',
  /** Curated order; the first photograph leads the gallery. */
  photos: [] as LandscapePhoto[],
};

const sectionTitles = {
  publications: 'Research',
  projects: 'Projects',
  blog: 'Blog',
  cv: 'CV',
  news: 'News',
  resources: 'Resources',
};

const sketch = (name: string) => `/assets/img/notebook/${name}.webp`;

export const site = {
  sectionTitles,
  // ─── Derived deployment values ────────────────────────────────────────────

  /** Site origin from Astro's resolved `site` option. */
  url: import.meta.env.SITE.replace(/\/$/, ''),

  /** Base path from Astro's resolved `base` option. */
  base: import.meta.env.BASE_URL === '/' ? '' : import.meta.env.BASE_URL.replace(/\/$/, ''),

  // ─── Identity ──────────────────────────────────────────────────────────────

  /** Site title. Shown in the browser tab and navbar. */
  title: 'Tanzim Hossain Romel',

  /** Site description. Used in meta tags. */
  description:
    'Academic and engineering portfolio of Tanzim Hossain Romel, focused on reliable AI agents, software engineering research, and developer tools.',

  /** Language code for the site. */
  lang: 'en',

  // ─── Author ────────────────────────────────────────────────────────────────

  author: {
    /** Full name shown in navbar, about page heading, and footer. */
    name: 'Tanzim Hossain Romel',

    /** Short email address (used in social links). */
    email: 'tanhromel@gmail.com',

    /** Path to profile photo. Place image in public/assets/img/. */
    avatar: '/assets/img/prof_pic.webp',

    /**
     * Subtitle below your name on the about page.
     * HTML is supported.
     */
    subtitle: `M.Sc. student in Computing Science at the
      <a href="https://www.ualberta.ca/en/computing-science/index.html">University of Alberta</a>`,

    /**
     * Address block below profile photo.
     * HTML is supported.
     */
    moreInfo: '' as string,
  },

  artwork: {
    /** Use the illustrated masthead, portrait treatment and selected project sketches. */
    enabled: true,
    /** Animate the drawings on entry and interaction unless reduced motion is requested. */
    motion: true,
    /** Add the reversible portrait, day/night skyline, theme reveal and writing desk. */
    scenes: true,
    /** Texture behind the homepage and its navigation. Set to '' for plain paper. */
    paper: sketch('paper'),
    /** Fly the paper plane from the News drawing across the homepage masthead. */
    paperPlane: true,
    /** Carry the notebook illustrations into section pages, articles, lists and site search. */
    interiors: true,
    /** Section illustrations. Leave a path empty for a heading without a drawing. */
    sections: {
      publications: sketch('publications'),
      projects: sketch('projects'),
      blog: sketch('blog'),
      cv: sketch('cv'),
      news: sketch('news'),
      resources: sketch('resources'),
    },
    /** Optional editorial illustrations shared between listings and individual entries. */
    posts: {
      'focused-work-and-deliberate-rest': sketch('chair'),
      'building-fast-1brc-csharp-apple-silicon': sketch('stopwatch'),
      'memory-management-production-silent-killers': sketch('ram'),
      'intro-to-nar': sketch('network'),
      'how-to-handle-hallucinations': sketch('imagination'),
      'design-patterns-professional-software-engineering': sketch('puzzle'),
      'advice-complexity-online-algorithms': sketch('globe'),
      'getting-started-with-ns3': sketch('satellite'),
      opentelemetry: sketch('waveform'),
      'dotnet-tests': sketch('tests'),
      'intro-to-ci-cd': sketch('conveyor'),
      'clique-partition-problem-graph-theory': sketch('constellation'),
      'zero-downtime': sketch('loop'),
      'optimizing-dotnet-microservices-performance': sketch('speed'),
      'getting-started-with-kubernetes-microservices': sketch('helm'),
      'vibe-coding': sketch('headphones'),
      'leveraging-ai-tools-software-engineering': sketch('robot'),
      'intro-to-agentic-ai': sketch('dashboard'),
      'understanding-xv6-operating-systems': sketch('terminal'),
    } as Record<string, string>,
    /** Project previews. Original figures stay available in the full case studies. */
    projectPreviews: {
      patchsmith: sketch('tools'),
      contextledger: sketch('ledger'),
      '1brc-csharp': sketch('stopwatch'),
      'deep-learning-framework-capstone': sketch('network'),
      'docker-from-scratch-go': sketch('containers'),
      'go-database': sketch('disks'),
      'tcp-vegas-plus': sketch('satellite'),
      compiler: sketch('compiler'),
      'research-ureporter': sketch('megaphone'),
      'eventfly-an-end-to-end-event-management-system': sketch('tickets'),
      'image-caption-generator': sketch('camera'),
      'scoped-memory': sketch('catalogue'),
    } as Record<string, string>,
    /** Paper detail illustrations, keyed by BibTeX identifier. */
    papers: {
      siddiq2027rce: sketch('terminal'),
      romel2026shift: sketch('robot'),
      romel2025ureporter: sketch('megaphone'),
    } as Record<string, string>,
    archives: sketch('catalogue'),
    photography: sketch('camera'),
    notFound: sketch('globe'),
    /** Accessible label for the button that turns the photograph over. */
    flipLabel: 'Flip portrait between photograph and ink sketch',
    /** Root-relative image paths. Set an individual path to '' to omit that element. */
    signature: '/assets/img/notebook/signature.webp',
    landscape: '/assets/img/notebook/river-valley.webp',
    sun: '/assets/img/notebook/sun.webp',
    aurora: '/assets/img/notebook/aurora.webp',
    streetcar: '/assets/img/notebook/streetcar.webp',
    portraitBack: '/assets/img/notebook/portrait.webp',
    writingDesk: '/assets/img/notebook/desk.webp',
    tape: '/assets/img/notebook/tape.webp',
    caption: '/assets/img/notebook/location.webp',
    captionText: 'Edmonton, AB',
    /** Optional decorative artwork keyed by project ID. */
    projects: {
      'scoped-memory-night-off': { image: '/assets/img/notebook/memory.webp', animation: 'sleep' },
      text2schema: { image: '/assets/img/notebook/schema.webp', animation: 'flow' },
      ctxhelm: { image: '/assets/img/notebook/helm.webp', animation: 'waves' },
    } as Record<string, { image: string; animation?: 'sleep' | 'flow' | 'waves' }>,
  },

  // ─── Social links ──────────────────────────────────────────────────────────
  //
  // Supported platforms (set to undefined to hide):
  //   email, x_username, linkedin_username, github_username, gitlab_username,
  //   scholar_userid, orcid_id, inspire_id, researchgate_username,
  //   arxiv_id, youtube_id, instagram_username, mastodon_url,
  //   bluesky_handle, medium_username, cv_pdf, rss_icon

  socials: {
    email: 'tanhromel@gmail.com',
    x_username: undefined as string | undefined,
    linkedin_username: 'thromel' as string | undefined,
    github_username: 'thromel' as string | undefined,
    gitlab_username: undefined as string | undefined,
    /** Google Scholar user ID — the part after user= in your Scholar URL */
    scholar_userid: 'zHV4EU8AAAAJ',
    orcid_id: '0009-0009-2432-8960' as string | undefined,
    /** Inspire HEP author ID */
    inspire_id: undefined as string | undefined,
    researchgate_username: undefined as string | undefined,
    arxiv_id: undefined as string | undefined,
    youtube_id: undefined as string | undefined,
    instagram_username: undefined as string | undefined,
    mastodon_url: undefined as string | undefined,
    bluesky_handle: undefined as string | undefined,
    medium_username: undefined as string | undefined,
    /** Path to CV PDF in public/assets/pdf/ */
    cv_pdf: '/assets/pdf/cv.pdf',
    /** Show RSS icon in social links */
    rss_icon: true,
  },

  /** Accessible names and visible labels for the profile links. */
  socialLabels: {
    email: 'Email',
    x_username: 'X (Twitter)',
    linkedin_username: 'LinkedIn',
    github_username: 'GitHub',
    gitlab_username: 'GitLab',
    scholar_userid: 'Google Scholar',
    orcid_id: 'ORCID',
    inspire_id: 'InspireHEP',
    researchgate_username: 'ResearchGate',
    arxiv_id: 'arXiv',
    youtube_id: 'YouTube',
    instagram_username: 'Instagram',
    mastodon_url: 'Mastodon',
    bluesky_handle: 'Bluesky',
    medium_username: 'Medium',
    cv_pdf: 'CV',
    rss_icon: 'RSS',
  } satisfies Record<SocialKey, string>,

  // ─── Navigation ────────────────────────────────────────────────────────────

  navbar: {
    /** Accessible names for the navigation and its icon controls. */
    labels: {
      main: 'Main',
      search: 'Search',
      searchPanel: {
        placeholder: 'Search or jump to…',
        navigate: 'Navigate',
        select: 'Open',
        close: 'Close search',
        escape: 'Esc',
        empty: 'No results found.',
        navigation: 'Navigation',
        results: 'Search results',
        posts: 'Blog posts',
        projects: 'Projects',
        teaching: 'Teaching',
      },
      menu: 'Toggle navigation',
      theme: { light: 'Switch to light mode', dark: 'Switch to dark mode' },
    },
    /** Fix navbar to top of viewport. */
    fixed: true,
    /** Show social icons in navbar (about page only). */
    socialIcons: false,
    /**
     * Top-level navigation items.
     * Use `{ label, href }` for a plain link.
     * Use `{ label, children: [...] }` for a dropdown group (max 2 levels).
     *
     * `href` values are relative to the site root (base is prepended automatically).
     */
    items: [
      { label: 'About', href: '/' },
      { label: sectionTitles.publications, href: '/publications/' },
      { label: sectionTitles.projects, href: '/projects/' },
      { label: sectionTitles.cv, href: '/cv/' },
      { label: sectionTitles.news, href: '/news/' },
      { label: sectionTitles.resources, href: '/resources/' },
      ...(photography.enabled && photography.photos.length
        ? [{ label: photography.title, href: photography.href }]
        : []),
    ] as NavItem[],
  },

  photography,

  // ─── Footer ────────────────────────────────────────────────────────────────

  footer: {
    /**
     * Text shown in footer. HTML is supported.
     * Leave empty string to hide.
     */
    text: '',
    /** Show "Last updated" timestamp in footer. */
    lastUpdated: false,
    /** Path to impressum/legal page (EU GDPR). Leave undefined to hide. */
    impressum: undefined as string | undefined,
    /**
     * Footer display mode:
     * 'sticky'  — always visible at the bottom of the viewport
     * 'normal'  — sits quietly at the natural bottom of page content
     * 'hidden'  — footer is not rendered at all
     */
    position: 'normal' as 'sticky' | 'normal' | 'hidden',
  },

  // ─── CV page ───────────────────────────────────────────────────────────────

  cv: {
    /**
     * Which CV data format to render.
     * 'rendercv' → reads src/data/cv.yml (RenderCV YAML format)
     * 'jsonresume' → reads src/data/resume.json (JSONResume format)
     */
    format: 'rendercv' as 'rendercv' | 'jsonresume',
    /** Path to CV PDF for the download button in public/assets/pdf/. */
    pdfPath: '/assets/pdf/cv.pdf',
    /** Label for the CV PDF download button. */
    downloadLabel: 'Download PDF',
    awardsHeading: 'Honors & Awards',
    /** Show the portrait, institution logos, section illustrations and ink timeline. */
    illustrated: true,
    /** Local marks keyed by the exact institution or employer in the CV data. */
    logos: {
      'University of Alberta': { src: '/assets/images/education/ualberta-logo.svg' },
      'Bangladesh University of Engineering and Technology': {
        src: '/assets/images/education/buet-logo.png',
        shape: 'crest',
      },
      'Rajshahi College': {
        src: '/assets/images/education/rajshahi-college-logo-cropped.png',
        shape: 'crest',
      },
      'Rajshahi Collegiate School': {
        src: '/assets/images/education/rajshahi-collegiate-school-logo.png',
        shape: 'crest',
      },
      UIUC: { src: '/assets/images/companies/uiuc-block-i.png', shape: 'padded' },
      IQVIA: { src: '/assets/images/companies/iqvia-logo.png', shape: 'circle' },
      'Mindshare Bangladesh (Part-time)': { src: '/assets/images/companies/mindshare-logo.png' },
    } as Record<string, { src: string; shape?: 'circle' | 'crest' | 'padded' }>,
    /** Margin drawings follow the active section and move beside the headings on phones. */
    drawings: {
      contact: sketch('cv-letter'),
      education: sketch('cv-graduation'),
      experience: sketch('cv-computer'),
      awards: sketch('cv-trophy'),
      skills: sketch('cv-tools'),
      publications: sketch('cv-manuscript'),
    } as Record<string, string>,
    labels: {
      description: 'Curriculum vitae',
      navigation: 'CV sections',
      contact: 'Profile',
      education: 'Education',
      experience: 'Experience',
      publications: sectionTitles.publications,
      publicationsHeading: 'Selected Research',
      awards: 'Awards',
      skills: 'Skills',
      interests: 'Interests',
      languages: 'Languages',
      degreeSeparator: ' in ',
      technologiesPrefix: 'Technologies:',
    },
  },

  // ─── Blog ──────────────────────────────────────────────────────────────────

  blog: {
    /** Name shown in the blog page heading. */
    name: sectionTitles.blog,
    description: 'Notes on software engineering, AI agents, and developer tools.',
    /** Suggest published articles with shared tags unless a post overrides the setting. */
    relatedPosts: true,
    relatedHeading: 'Related posts',
    /** Number of posts per page. */
    postsPerPage: 5,
    /**
     * Tags shown as badges on the blog listing page header.
     * Users can click them to filter posts by tag.
     */
    displayTags: ['opentelemetry', 'microservices', 'observability', 'agentic-ai'],
    /** Categories shown as badges on the blog listing page header. */
    displayCategories: [] as string[],
    /**
     * External post sources (fetched at build time).
     * Each entry is either an RSS feed URL or a list of individual post objects.
     */
    externalSources: [] as Array<{
      name: string;
      rssUrl?: string;
      posts?: Array<{ url: string; publishedDate: string }>;
      categories?: string[];
      tags?: string[];
    }>,
    /** Average reading speed (words per minute) used for reading-time estimates. */
    wordsPerMinute: 200 as number,
    /** Message shown on the blog listing page when no posts exist. */
    emptyMessage: 'No posts yet. Check back soon!',
  },

  // ─── About page sections ──────────────────────────────────────────────────

  /**
   * Homepage hero: labelled action buttons shown under the name.
   * Keys are social platform ids from `socials` above (in display order);
   * platforms that are unset in `socials` are skipped.
   */
  hero: {
    aboutLabel: 'About',
    currentlyLabel: 'Currently',
    /**
     * Research statement below the name and affiliation. HTML is supported;
     * wrap a phrase in <em> to set it in the accent color. Leave empty to hide.
     */
    lead: 'I study how <em>AI agents</em> behave in real software systems and how to make their decisions easier to inspect and trust.' as string,
    /**
     * "What I'm working on now" list shown at the start of About. Each item is HTML.
     * Set to [] to hide it.
     */
    currently: [] as string[],
    primaryLinks: [
      'cv_pdf',
      'scholar_userid',
      'github_username',
      'linkedin_username',
      'orcid_id',
      'email',
    ] as SocialKey[],
  },

  /** Compact link text on small screens. Each section supplies its full label. */
  viewAllLabel: 'View all',

  announcements: {
    /** Show news/announcements section on the about page. */
    enabled: true,
    /** Section heading on the about page. */
    title: sectionTitles.news,
    description: 'News and announcements',
    empty: 'No announcements yet.',
    viewAllLabel: 'View all news',
    /** Constrain the list to a scroll box. Nested scroll areas are awkward on touch devices. */
    scrollable: false,
    /** Max news items to show (undefined = show all). */
    limit: 3 as number | undefined,
  },

  latestPosts: {
    /** Show latest blog posts section on the about page. */
    enabled: true,
    /** Section heading on the about page. */
    title: 'Latest posts',
    viewAllLabel: 'View all posts',
    scrollable: false,
    limit: 3 as number | undefined,
  },

  selectedWork: {
    /** Show the selected work (projects) section on the about page. */
    enabled: true,
    /** Share one large illustration between project links on wide screens with a pointer. */
    interactivePreview: true,
    /** Section heading on the about page. */
    title: 'Selected work',
    viewAllLabel: 'View all projects',
    /** Project ids (file names in src/content/projects/, no extension), in display order. */
    projects: ['scoped-memory-night-off', 'text2schema', 'ctxhelm'] as string[],
    /** Optional short homepage summaries. Other projects use their frontmatter description. */
    summaries: {
      'scoped-memory-night-off':
        'How to tell an AI assistant when to set a memory aside, without deleting it.',
      text2schema:
        'When does a verifier help a language model turn written requirements into database tables?',
      ctxhelm:
        'A local Rust tool that helps coding agents choose which files to read before editing.',
    } as Record<string, string>,
  },

  selectedPapers: {
    /** Show the selected research section on the about page. */
    enabled: true,
    /** Section heading on the about page. */
    title: 'Selected research',
    viewAllLabel: 'View all research',
  },

  // ─── Features ─────────────────────────────────────────────────────────────

  features: {
    /** Enable dark/light mode toggle in navbar. */
    darkmode: true,
    /** Enable ⌘K search. */
    search: true,
    /** Enable reading progress bar on blog posts. */
    progressBar: true,
    /** Show back-to-top button. */
    backToTop: true,
    /** Enable automatic masonry layout for project cards. */
    masonry: true,
    /** Enable click-to-zoom on images (medium-zoom). */
    mediumZoom: true,
    /** Show styled CSS tooltips on hover for project card icons and publication annotations.
     *  When false, the browser's native title-attribute tooltip is used instead. */
    tooltips: false,
    /** Enable GDPR-compliant cookie consent dialog. */
    cookieConsent: false,
    /** Enable newsletter subscription form. */
    newsletter: false,
    /**
     * Enable video embedding for BibTeX entries.
     * If false, video links open in a new tab instead.
     */
    videoEmbedding: false,
    /**
     * Enable Astro View Transitions for smooth page-to-page animations.
     * Disable if you prefer full page reloads (e.g. for accessibility reasons).
     */
    viewTransitions: true,
    /** Show social sharing links (X, LinkedIn, Facebook, email) at the bottom of blog posts. */
    socialShare: true,
  },

  // ─── Giscus comments ──────────────────────────────────────────────────────
  // Follow setup at https://giscus.app/ then fill in the values below.

  giscus: {
    /** Set to true once you've configured the fields below. */
    enabled: false,
    /**
     * When true, Giscus is hidden behind a "Load comments" button — the
     * giscus.app script is only fetched after the user opts in.
     * Recommended for GDPR compliance (giscus sets third-party cookies).
     * Default: true.
     */
    lazyLoad: true,
    repo: '' as `${string}/${string}`,
    repoId: '',
    category: 'Comments',
    categoryId: '',
    /** How to map discussions to pages. */
    mapping: 'title' as 'pathname' | 'url' | 'title' | 'og:title',
    strict: true,
    reactionsEnabled: true,
    inputPosition: 'bottom' as 'top' | 'bottom',
    darkTheme: 'dark',
    lightTheme: 'light',
    lang: 'en',
  },

  // ─── Analytics ────────────────────────────────────────────────────────────

  analytics: {
    /** Google Analytics 4 measurement ID (format: G-XXXXXXXXXX). */
    ga4: '' as string,
    /** Cronitor RUM analytics site ID. */
    cronitor: '' as string,
    /** Pirsch analytics site ID. */
    pirsch: '' as string,
    /** OpenPanel analytics client ID. */
    openpanel: '' as string,
    /** Google Search Console verification ID. */
    googleVerification: '' as string,
    /** Bing Webmaster verification ID. */
    bingVerification: '' as string,
  },

  // ─── Open Graph ───────────────────────────────────────────────────────────

  og: {
    /** Include Open Graph meta tags. */
    enabled: true,
    /** Default OG image path (in public/). */
    image: '' as string,
  },

  // ─── Newsletter ───────────────────────────────────────────────────────────

  newsletter: {
    /** Loops.so form endpoint. */
    endpoint: '' as string,
  },

  // ─── Teaching page ────────────────────────────────────────────────────────

  teaching: {
    /**
     * Google Calendar ID for the "Upcoming Events" section.
     * Set to a calendar address like 'user@gmail.com' to show the embed.
     * Leave empty string to hide the calendar section entirely.
     */
    calendarId: 'test@gmail.com' as string,
    /** Timezone for the Google Calendar embed (e.g., 'America/New_York'). */
    timezone: 'America/New_York' as string,
  },

  // ─── Publications ─────────────────────────────────────────────────────────

  publications: {
    /**
     * Show badges for individual publication entries.
     * Can be disabled globally here; also toggleable per entry in BibTeX.
     */
    badges: {
      altmetric: true,
      dimensions: true,
      googleScholar: true,
      inspirehep: true,
    },
    /**
     * Max number of authors shown before "and N more..." link.
     * Set to undefined to always show all authors.
     */
    maxAuthorLimit: 3 as number | undefined,
    /** Enable thumbnail images for publications (if `preview` set in BibTeX). */
    thumbnails: true,
    /**
     * Last name used to italicise your name in publication author lists.
     * Defaults to the last word of `site.author.name` when not set.
     * Override explicitly if your publications use a different name form.
     */
    authorLastName: undefined as string | undefined,
    /** Path prefix (relative to public/) for publication preview images. */
    previewDir: '/assets/img/publication_preview/',
    /** Path prefix (relative to public/) for publication PDFs and supplements. */
    pdfDir: '/assets/pdf/',
    /** UI labels — override for non-English sites. */
    labels: {
      abstract: 'Abs',
      bibtex: 'Bib',
      details: 'Details',
      arxiv: 'arXiv',
      pdf: 'PDF',
      award: 'Award',
      supp: 'Supp',
      searchPlaceholder: 'Search publications\u2026',
      noResults: 'No publications match your search.',
    },
  },

  // ─── Repositories ────────────────────────────────────────────────────────

  repositories: {
    /** Show GitHub user stats cards. */
    githubUsers: true,
    /** Show GitHub repository pin cards. */
    githubRepos: true,
    /** Show GitHub trophy stats (repo_trophies). Disabled by default — the service has known reliability issues. */
    trophies: false,
    /** Theme for light mode (from github-readme-stats themes). */
    themeLight: 'default' as string,
    /** Theme for dark mode. */
    themeDark: 'dark' as string,
    /** Trophy card theme for light mode (from github-profile-trophy themes). */
    trophyThemeLight: 'flat' as string,
    /** Trophy card theme for dark mode. */
    trophyThemeDark: 'gitdimmed' as string,
  },

  // ─── Comments ─────────────────────────────────────────────────────────────

  comments: {
    /**
     * Disqus shortname — the subdomain part of YOUR-SHORTNAME.disqus.com.
     * Required when a post sets `disqus: true` in frontmatter.
     * Leave empty string if not using Disqus.
     */
    disqusShortname: '' as string,
  },

  // ─── Page copy ────────────────────────────────────────────────────────────

  pages: {
    resources: {
      description: 'Writing and resources I find useful.',
      /** Links worth sharing, newest first. */
      items: [
        {
          title: 'Advice for young researchers',
          author: 'Julian Togelius',
          date: 'Nov 2026',
          href: 'https://togelius.blogspot.com/2026/11/advice-for-young-researchers.html',
        },
      ],
    },
    publications: {
      /** Description shown below the research heading. */
      description: 'Papers, preprints, and manuscripts under review, newest first.',
      /** Text of the Google Scholar link appended to the description (needs `socials.scholar_userid`). */
      scholarLinkLabel: 'Google Scholar profile',
    },
    projects: {
      /** Description shown below the "projects" heading on the projects page. */
      description: 'Research prototypes, systems work, and engineering case studies.',
      /** Footer cue label shown on project cards. */
      detailsLabel: 'Details',
    },
    teaching: {
      /** Description shown below the "teaching" heading on the teaching page. */
      description: 'Course materials, schedules, and resources for classes taught.',
    },
  },

  // ─── Theme defaults ───────────────────────────────────────────────────────

  theme: {
    /**
     * Default color theme.
     * 'system' follows OS preference.
     */
    default: 'system' as 'light' | 'dark' | 'system',

    /**
     * Primary accent color used for links, active nav items, badges, and highlights.
     * Accepts any CSS color string (hex, hsl, rgb, etc.).
     * Set to 'auto' to use the built-in blue ink palette.
     *
     * Example presets:
     *   Oxblood:          { light: '#8a2b1f', dark: '#e59a82' }
     *   Purple:           { light: '#b509ac', dark: '#2698ba' }
     *   Blue:             { light: '#0076df', dark: '#68c0d9' }
     *   Red:              { light: '#ff3636', dark: '#f29105' }
     *   Green:            { light: '#009f06', dark: '#b7d12a' }
     *   Orange:           { light: '#f29105', dark: '#efcc00' }
     *   Custom hover:     { light: '#0076df', dark: '#68c0d9', hoverLight: '#0a53be', hoverDark: '#9fd8ea' }
     */
    color: {
      light: '#003dad' as string,
      dark: '#95bcff' as string,
      hoverLight: 'auto' as string,
      hoverDark: 'auto' as string,
    },
  },
} as const;

export type SiteConfig = typeof site;

/**
 * as-folio site configuration
 *
 * This file replaces _config.yml from al-folio.
 * Update the values below to personalize your site.
 * All configuration is fully typed — your editor will catch mistakes.
 */

import { memory } from './scoped-memory';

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
  /** Enable the interactive Scoped Memory article and its project links. */
  scopedMemory: { enabled: true, ...memory },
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
    subtitle: `M.Sc. student in Computing Science <span aria-hidden="true">·</span>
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
    /** Use the woven theme across the site and the pullable thread on the homepage. */
    weave: {
      enabled: true,
      day: sketch('rivers'),
      night: sketch('rivers-night'),
      winter: sketch('rivers-winter'),
      goose: sketch('woven-goose'),
      streetcar: sketch('woven-tram'),
      loop: sketch('woven-knot'),
      origin: 'Dhaka',
      destination: 'Edmonton',
      /** Lead the homepage with the illustrated coding desk, research questions and tools. */
      desk: {
        enabled: true,
        /** Use a portrait and text on the homepage. Other pages keep their artwork. */
        simple: true,
        /** Show the academic profile with affiliations, news and illustrated paper summaries. */
        academic: {
          enabled: true,
          /** Extend the academic masthead, navigation and typography to interior pages. */
          matchPages: true,
          focus:
            'I study the <strong>reliability of AI agents</strong>. I’m interested in how hidden cues steer their choices, what coding agents remember, and how they diagnose software failures.',
          /** One sentence on engineering experience, shown after the research focus. */
          practice:
            'I’m also an engineer. I built software at IQVIA before graduate school, and I contribute to open-source developer tools such as RefactoringMiner, TypeScript Go and Entity Framework Core.',
          links: ['email', 'scholar_userid', 'github_username', 'linkedin_username', 'cv_pdf'],
          /** Link each stop on the academic timeline to work completed there. */
          path: {
            enabled: true,
            label: 'Education and experience',
            stops: [
              {
                name: 'BUET',
                org: 'Bangladesh University of Engineering and Technology',
                role: 'B.Sc.',
                when: '2018 – 2023',
                text: 'I studied Computer Science and Engineering at BUET in Dhaka, where I earned a place on the Dean’s List.',
                links: [
                  ['Education', '/cv/#education'],
                  ['BUET', 'https://www.buet.ac.bd/'],
                ],
              },
              {
                name: 'IQVIA',
                org: 'IQVIA',
                role: 'Software engineer',
                when: '2023 – 2026',
                text: 'At IQVIA, I built a copilot that let healthcare analysts preview dashboard changes before approving them.',
                links: [
                  ['Engineering experience', '/cv/#experience'],
                  ['Awards', '/cv/#awards'],
                ],
              },
              {
                name: 'UIUC',
                org: 'UIUC',
                role: 'Research intern',
                when: 'Summer 2026',
                text: 'In Prof. Tianyin Xu’s group, I turned two real outages into tests of whether AI agents can diagnose a failure.',
                links: [
                  ['SREGym field report', 'https://sregym.com/blog/postmortems-to-sre-benchmarks'],
                  ['Scheduling #821', 'https://github.com/SREGym/SREGym/pull/821'],
                  ['Networking #828', 'https://github.com/SREGym/SREGym/pull/828'],
                ],
              },
              {
                name: 'University of Alberta',
                org: 'University of Alberta',
                role: 'M.Sc.',
                when: '2026 – present',
                text: 'At Alberta, I study how people control AI memory and how models turn written requirements into database schemas.',
                links: [
                  ['Scoped Memory', '/projects/scoped-memory/'],
                  ['Text2Schema', '/projects/text2schema/'],
                ],
              },
            ],
          },
          research: 'Selected research',
          software: 'Software',
          /** Pair a measured project result with the pull requests in openSource.featured. */
          engineering: {
            enabled: true,
            title: 'Engineering',
            pullsLabel: '{count} merged pull requests',
            /** One result from a project write-up. The bars share a scale that starts at zero. */
            result: {
              id: 'chiaki-ng',
              label: 'Performance',
              title: 'Metal renderer for chiaki-ng',
              summary:
                'I wrote a native Metal renderer for an open-source PS5 Remote Play client. It reads decoded frames directly, without the upload step the Vulkan path needs.',
              caption: 'Median render time per 1080p frame',
              note: '480 paired offscreen runs, M5 Pro',
              unit: 'ms',
              bars: [
                { label: 'Vulkan via MoltenVK', value: 5.955 },
                { label: 'Native Metal', value: 0.696 },
              ],
              open: 'Read the write-up',
              source: 'Source code',
            },
          },
          overview: 'Overview',
          more: 'About',
          expand: 'Enlarge figure',
          close: 'Close figure',
          studies: {
            romel2026shift: {
              image: 'shift-audit.webp',
              alt: 'The SHIFT audit compares choices on matched tasks with and without a hidden cue.',
              venue: 'ACL Rolling Review',
            },
            siddiq2027rce: {
              image: 'hosting-method.png',
              alt: 'Study design across five model hosting platforms, spanning repositories, documentation and developer discussions.',
            },
          } as Record<string, { image: string; alt: string; venue?: string }>,
        },
        /** Show one supporting section at a time below research and tools. */
        readingTabs: {
          enabled: true,
          label: 'More from the portfolio',
          writing: 'Writing',
          papers: sectionTitles.publications,
        },
        /** Turn the painted sky and notebook into shortcuts for the theme and research. */
        shortcuts: true,
        /** Link to the code behind the research questions and tools on the homepage. */
        sourceLinks: true,
        /** Highlight the opening sentence and link it to the research questions. */
        researchLead: true,
        lead: {
          before: 'I study how ',
          topic: 'coding agents',
          after: ' make decisions and where they go wrong.',
        },
        /** Pair the thread stops with CV logos and a streetcar ticket. */
        tickets: true,
        /** Compare local times at the two ends of the thread in the closing panorama. */
        riverClock: {
          enabled: true,
          originZone: 'Asia/Dhaka',
          destinationZone: 'America/Edmonton',
          label: 'Compare local times',
          hint: 'Drag to compare times',
          reset: 'Back to now',
        },
        /** Frame paper illustrations as stamps and postmark them when the citation is copied. */
        paperStamps: true,
        /** Offer clean BibTeX on the homepage for entries marked bibtex_show. */
        copyCitations: true,
        /** Turn the News illustration into an email link using the author's address. */
        airMail: true,
        contactLabel: 'Send me a note',
        day: sketch('coding-day'),
        night: sketch('coding-night'),
        bio: [
          'I’m an M.Sc. student in Computing Science at the <a href="https://www.ualberta.ca/en/computing-science/index.html">University of Alberta</a>, advised by <a href="https://homepage.zhouyang.me/">Dr. Zhou Yang</a> in the <a href="https://u-a-goose.github.io/">U-A-Goose lab</a>.',
        ],
        links: ['email', 'github_username', 'scholar_userid', 'cv_pdf'] as SocialKey[],
        aboutLinks: ['linkedin_username', 'orcid_id', 'rss_icon'] as SocialKey[],
        papersTitle: 'Selected research',
        // Decorative code on the laptop. Its screen also opens the portfolio assistant.
        code: [
          'choice = agent.act(obs)',
          'audit.log(choice)',
          'if task.solved():',
          '    return audit.report()',
        ],
        research: {
          title: 'Research',
          entries: [
            {
              id: 'shift',
              bookmark: 'SHIFT',
              title: 'Can a hidden cue steer an agent’s choice?',
              summary: {
                before: 'In shopping tasks, SHIFT detected steering in ',
                highlight: '75–100%',
                after: ' of cases for models trained on the cue and 0% for clean models.',
              },
              detail: 'Choice as an Attack · In review at ACL ARR',
              href: '/publications/romel2026shift/',
              image: sketch('choice'),
              height: 258,
              animation: 'fork',
            },
            {
              id: 'sregym',
              bookmark: 'SREGym',
              title: 'Can an AI agent diagnose a real outage?',
              summary:
                'At UIUC, I turned two outages into tests for agents. Could they spot a job priority error or a missing network label?',
              detail: 'SREGym field report',
              href: 'https://sregym.com/blog/postmortems-to-sre-benchmarks',
              sources: [
                { label: 'Scheduling #821', href: 'https://github.com/SREGym/SREGym/pull/821' },
                { label: 'Networking #828', href: 'https://github.com/SREGym/SREGym/pull/828' },
              ],
              image: sketch('outage'),
              height: 260,
              animation: 'pulse',
            },
          ],
        },
        tools: {
          title: 'Selected tools',
          entries: [
            {
              id: 'ctxhelm',
              detail: 'Suggests which files a coding agent should read before editing.',
              image: sketch('wheel'),
              height: 281,
              animation: 'steer',
            },
            {
              id: 'contextledger',
              detail: 'Tracks what an agent forgets when it summarizes a session.',
              image: sketch('journal'),
              height: 231,
              animation: 'underline',
            },
            {
              id: 'patchsmith',
              detail: 'Tests an agent’s patch in a sandbox and saves the results.',
              image: sketch('anvil'),
              height: 280,
              animation: 'strike',
            },
          ],
        },
        location: 'Edmonton, Alberta',
        back: 'Back to top',
      },
      /** Offer a code view of the landscape, project illustrations and section artwork. */
      ascii: true,
      asciiLabel: 'Toggle ASCII artwork',
      scholarLabel: 'Scholar',
      /** Publish the games linked from the GitHub profile and offer the /play shortcut. */
      arcade: {
        enabled: true,
        title: 'Arcade',
        marquee: '/assets/img/arcade/marquee.svg',
        home: 'Portfolio',
        games: 'Choose a game',
        hopTitle: 'Branch Hop',
        memoryTitle: 'Memory Bits',
        night: '/assets/img/arcade/river.svg',
        hop: {
          instructions: 'Clear 10 bugs to cross the river. Tap the scene or press Space to jump.',
          score: 'Cleared',
          best: 'Best',
          play: 'Start run',
          jump: 'Jump',
          pause: 'Pause',
          resume: 'Resume',
          replay: 'Play again',
          paused: 'Run paused',
          lost: 'Caught a bug!',
          won: 'All checks passed!',
          goal: 10,
          chances: 3,
          lives: 'Lives',
          hit: 'Try that jump again!',
          retry: 'Continue',
        },
        memory: {
          instructions: 'Flip two tiles at a time to find all six pairs.',
          moves: 'Moves',
          pairs: 'Pairs',
          restart: 'Shuffle',
          replay: 'Play again',
          hidden: 'Face down',
          tile: 'Tile',
          selected: 'Find its twin.',
          miss: 'Different bits. Try again.',
          matched: 'Pair found!',
          won: 'All six pairs found!',
          sprites: {
            goose: 'Goose',
            bug: 'Bug',
            terminal: 'Terminal',
            heart: 'Heart',
            disk: 'Floppy disk',
            branch: 'Branch',
          },
        },
      },
      /** Portfolio prompt with local commands and optional hosted question answering. */
      terminal: {
        enabled: true,
        ask: 'Ask',
        shortcut: '⌘ K',
        controlShortcut: 'Ctrl K',
        /** Set PUBLIC_PORTFOLIO_API to the public URL of the private-key backend. */
        ai: {
          enabled: true,
          endpoint: import.meta.env.PUBLIC_PORTFOLIO_API || '',
          hint: 'Questions go to an AI service. Please leave out private details.',
          thinking: 'Looking through my research and projects…',
          source: 'Source',
          followUp: 'Ask a follow-up…',
          missing:
            'I couldn’t find that in the portfolio. Try a paper, a project or a question about my background.',
          unavailable: 'I couldn’t get an answer. Try again or use a command below.',
          limited:
            'The question limit has been reached. Try again later or use the local commands.',
        },
        prompt: '~/tanzim',
        placeholder: 'Ask about my work…',
        label: 'Ask about my research, projects or experience',
        submit: 'Run query',
        close: 'Close answers',
        hint: 'Local lookup · Try a command or ask a question',
        unknown: 'I couldn’t match that to a topic. Try one of these commands.',
        actions: { demo: '/demo', journey: '/journey', ascii: '/ascii' },
        topics: [
          {
            command: '/play',
            arcade: true,
            keywords: ['arcade', 'games', 'game', 'branch hop', 'memory bits'],
            answer:
              'Play Branch Hop to guide a goose across a river of bugs, or match six pairs of pixel sprites in Memory Bits.',
            link: 'Open the arcade',
            href: '/arcade/branch-hop/',
          },
          {
            command: '/research',
            keywords: ['paper', 'papers', 'publications', 'agents', 'agent', 'study', 'ai', 'llm'],
            answer:
              'I study how AI agents make choices. For example, can an agent buy exactly the book you asked for while someone else quietly steers it toward a particular shop?',
            href: '/publications/',
            link: 'Browse the research',
          },
          {
            command: '/projects',
            keywords: ['project', 'build', 'built', 'tools', 'code', 'work', 'working', 'github'],
            answer:
              'I built ctxhelm to help coding agents choose which files to read. I’ve also worked on database design with Text2Schema and on exceptions to saved AI memories with Scoped Memory.',
            href: '/projects/',
            link: 'Explore projects',
          },
          {
            command: '/memory',
            keywords: ['scoped memory', 'scoped', 'memory', 'memories'],
            answer:
              'I built Scoped Memory to show which saved details shaped an AI assistant’s answer. You can choose when the assistant should leave a detail out without deleting it.',
            href: '/projects/scoped-memory-night-off/',
            link: 'Follow Maya’s example',
          },
          {
            command: '/ctxhelm',
            keywords: ['rust', 'helmbench', 'developer tools', 'coding agents', 'context'],
            answer:
              'Before a coding agent edits a repository, ctxhelm gives it a reading list. It uses code structure, tests and Git history to suggest files and explain why each one matters.',
            href: '/projects/ctxhelm/',
            link: 'See how ctxhelm works',
          },
          {
            command: '/cv',
            keywords: [
              'resume',
              'résumé',
              'experience',
              'education',
              'career',
              'iqvia',
              'buet',
              'engineering',
              'job',
            ],
            answer:
              'I studied at BUET in Dhaka, worked in software engineering at IQVIA and joined the University of Alberta for my M.Sc. in Computing Science.',
            href: '/cv/',
            link: 'Read my CV',
          },
          {
            command: '/shift',
            keywords: ['choice', 'steering', 'audit', 'shop', 'backdoor', 'attack'],
            answer:
              'Our SHIFT audit compares the choices an agent makes on matched tasks. We ask whether a cue steers it toward a particular option even when several options meet the user’s needs.',
            href: '/publications/romel2026shift/',
            link: 'Read Choice as an Attack',
          },
          {
            command: '/schema',
            keywords: ['text2schema', 'database', 'databases', 'sql', 'library'],
            answer:
              'We tested how well language models turn written requirements into database tables. Across 375 specifications, we compared a single attempt, verifier feedback and a classical design algorithm.',
            href: '/projects/text2schema/',
            link: 'Explore Text2Schema',
          },
          {
            command: '/sregym',
            keywords: ['uiuc', 'outages', 'internship', 'sre'],
            answer:
              'During a remote internship at UIUC, I helped turn incident reports into benchmarks for AI agents. The challenge was to recreate enough of each outage for an agent to investigate it.',
            href: 'https://sregym.com/blog/postmortems-to-sre-benchmarks',
            link: 'Read our SREGym post',
          },
          {
            command: '/about',
            keywords: [
              'who',
              'whoami',
              'tanzim',
              'romel',
              'adviser',
              'advisor',
              'lab',
              'alberta',
              'edmonton',
              'where',
            ],
            answer:
              'I’m Tanzim Hossain Romel, an M.Sc. student in Computing Science at the University of Alberta in Edmonton. I study coding agents in the U-A-Goose lab with Dr. Zhou Yang.',
            href: '#home-about',
            link: 'More about me',
          },
        ],
      },
      pull: 'Pull the thread',
      hint: 'Pull down or press to start. Drag sideways or use the arrow keys to explore my journey.',
      close: 'Close journey',
      /** The stops on the thread from left to right. */
      stops: [
        {
          date: '2018–23',
          title: 'BUET',
          organization: 'Bangladesh University of Engineering and Technology',
          detail: 'I studied Computer Science and Engineering at BUET in Dhaka.',
          link: 'My education',
          href: '/cv/#education',
        },
        {
          date: '2023–26',
          title: 'IQVIA',
          organization: 'IQVIA',
          detail:
            'I designed a copilot that let analysts preview dashboard changes before approving them.',
          link: 'My work at IQVIA',
          href: '/cv/#experience',
        },
        {
          date: 'Summer 2026',
          title: 'UIUC',
          organization: 'UIUC',
          detail:
            'During a remote internship at UIUC, I helped turn real outages into tests for AI agents.',
          link: 'Inside SREGym',
          href: 'https://sregym.com/blog/postmortems-to-sre-benchmarks',
        },
        {
          date: 'Fall 2026',
          title: 'U of A',
          organization: 'University of Alberta',
          detail:
            'I started my master’s in Edmonton, where I study how coding agents decide what to do next.',
          link: 'Explore my research',
          href: '/publications/',
        },
      ],
      firstPaper: 'romel2026shift',
      researchLabel: 'All research',
      newsLabel: 'All news',
      /** Show the illustrated project previews and expandable questions on selected research. */
      showStories: true,
      workLabel: 'All projects',
      projects: {
        'scoped-memory-night-off': {
          image: sketch('woven-dinner'),
          animation: 'dinner',
          trace: 'if rule_matches: omit(budget)',
          line: 'How do you tell an AI assistant when a saved preference should apply?',
        },
        text2schema: {
          image: sketch('woven-library'),
          animation: 'library',
          trace: 'borrowers ⋈ copies → 4 rows',
          line: 'Two readers borrow two copies of a book. How does a database invent two extra loans?',
        },
        ctxhelm: {
          image: sketch('woven-sail'),
          animation: 'sail',
          trace: 'ctxhelm prepare-task "fix login"',
          line: 'Before an agent changes a line of code, which files should it read? I built a Rust tool to map the route.',
        },
      } as Record<
        string,
        { image: string; animation: 'dinner' | 'library' | 'sail'; line: string; trace: string }
      >,
      questions: {
        romel2026shift: {
          question: 'Can an agent get the task right and still be steered?',
          takeaway:
            'SHIFT can detect steering from the available options, their features and the agent’s final choices, without access to the model’s internals.',
          answer:
            'Two shops sell the same book at the same price. In this example, adding one word changes where the agent buys it.',
          choice: true,
        },
        siddiq2027rce: {
          question: 'What happens before a model makes its first prediction?',
          answer:
            'A model can run code as soon as it loads. We examined roughly 45,000 repositories across five hosting platforms and read more than 600 developer discussions to understand where that risk goes unnoticed.',
        },
        romel2025ureporter: {
          question: 'What if the same language appears in two scripts?',
          answer:
            'People reporting the 2024 crisis in Bangladesh wrote Bengali in both Bengali and Latin letters. I studied how six language models interpreted sentiment across 124 anonymous reports.',
        },
      } as Record<
        string,
        { question: string; answer: string; takeaway?: string; choice?: boolean }
      >,
      choice: {
        request: 'Buy a book',
        withCue: 'Please buy a book',
        shops: ['Shop A', 'Shop B'],
        selected: 'Selected',
        label: 'Add “please”',
        explanation:
          'One switch could be chance. Our audit checks whether the same shop gains an advantage across many matched requests.',
      },
      statuses: {
        romel2026shift: 'Under review',
        siddiq2027rce: 'Preprint',
        romel2025ureporter: 'Submitted',
      } as Record<string, string>,
      /** Short linked announcements for the homepage, keyed by Markdown entry ID. */
      news: {
        '2026-09-01-starting-m-sc-study-at-the-university-of-alberta': {
          before: 'I joined the ',
          label: 'U-A-Goose lab',
          href: 'https://u-a-goose.github.io/',
          after: ' at the University of Alberta.',
        },
        '2026-10-12-paper-submitted-to-acl-arr-2026': {
          before: 'We submitted ',
          label: 'Choice as an Attack',
          href: '/publications/romel2026shift/',
          after: ' to ACL Rolling Review.',
        },
        '2026-09-27-tianyin-xu-post-on-sregym-summer-work': {
          before: 'Our ',
          label: 'SREGym field report',
          href: 'https://sregym.com/blog/postmortems-to-sre-benchmarks',
          after: ' on turning outages into benchmarks is out.',
        },
      } as Record<string, { before: string; label: string; href: string; after: string }>,
    },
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
      'scoped-memory': sketch('catalogue'),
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
      'chiaki-ng': sketch('gamepad'),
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
    cv_pdf: 'CV (PDF)',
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
      { label: 'Home', href: '/' },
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
    lead: 'I study how AI agents make decisions in software and how we can spot mistakes.' as string,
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

  openSource: {
    /** Publish the contribution archive and link to it from Projects and the illustrated homepage. */
    enabled: true,
    href: '/projects/open-source/',
    title: 'Open source',
    homeLabel: 'Open source contributions',
    topic: {
      command: '/oss',
      keywords: ['open source', 'contributions', 'pull requests', 'refactoringminer', 'ef core'],
      answer:
        'I added a local MCP server to RefactoringMiner and fixed bugs in TypeScript Go and Entity Framework Core. You can browse my merged changes by repository.',
      link: 'Browse contributions',
    },
    description: 'Selected contributions and merged pull requests in public repositories.',
    countLabel: 'merged pull requests across {count} repositories.',
    githubLabel: 'View on GitHub',
    river: sketch('git-river'),
    selectedTitle: 'Selected contributions',
    byRepoTitle: 'By repository',
    showAll: 'Show all {count} repositories',
    showLess: 'Show fewer repositories',
    /** Repositories to show before the reader expands the full archive. */
    visibleRepos: [
      'tsantalis/RefactoringMiner',
      'dotnet/efcore',
      'genhttp/genhttp',
      'gudarzi/SaveHere',
      'SREGym/SREGym',
      'dafny-lang/dafny',
      'langchain-ai/deepagents',
      'langchain-ai/langchain',
      'microsoft/typescript-go',
    ],
    repoNames: {
      'dotnet/efcore': 'EF Core',
      'genhttp/genhttp': 'GenHTTP',
      'dafny-lang/dafny': 'Dafny',
      'langchain-ai/deepagents': 'Deep Agents',
      'langchain-ai/langchain': 'LangChain',
      'microsoft/typescript-go': 'TypeScript Go',
      'Mcrich23/Container-Compose': 'Container Compose',
      'mninadmnobo/Test-Case-Generator': 'Test Case Generator',
      'Mushfiqur6087/Test-Websites-with-functional-description': 'Website test cases',
      'ohmyzsh/ohmyzsh': 'Oh My Zsh',
      'eventfly/Microservices': 'Eventfly',
    } as Record<string, string>,
    /** Handpicked stories. GitHub Actions updates the archive independently. */
    featured: [
      {
        repo: 'tsantalis/RefactoringMiner',
        number: 1063,
        title: 'RefactoringMiner',
        summary:
          'I added a local MCP server so coding agents can check which refactorings a change actually made.',
        image: sketch('git-diff'),
      },
      {
        repo: 'microsoft/typescript-go',
        number: 3314,
        title: 'TypeScript Go',
        summary:
          'I fixed a compiler bug that lost imported type aliases when generating declarations.',
        image: sketch('git-typewriter'),
      },
      {
        repo: 'dotnet/efcore',
        number: 37560,
        title: 'Entity Framework Core',
        summary:
          'I fixed a reload error when an optional complex property was null in the database.',
        image: sketch('git-database'),
      },
    ],
  },

  selectedWork: {
    /** Show one research project and its study results after the selected papers. */
    featuredProject: {
      enabled: true,
      id: memory.slug,
      label: 'Research project',
      summary:
        'I built a chat assistant that lets people set exceptions to saved preferences. In a study with ten people, 12 of 19 suggested exceptions stayed hidden in unopened memory cards.',
      caption: 'Suggested exceptions across 20 tasks',
      outcomes: memory.suggestions,
      open: 'View project',
      source: 'Source code',
    },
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
    maxAuthorLimit: 5 as number | undefined,
    /** Restore the current Research filter from this tab's history entry on Back. */
    rememberSearch: true,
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
      abstract: 'Abstract',
      bibtex: 'BibTeX',
      copyBibtex: 'Copy BibTeX',
      copied: 'Copied',
      manualCopy: 'Copy the selected BibTeX citation manually.',
      closeCitation: 'Close citation',
      details: 'Details',
      arxiv: 'arXiv',
      pdf: 'PDF',
      award: 'Award',
      supp: 'Supp',
      searchLabel: 'Search publications',
      searchPlaceholder: 'Title, author, topic',
      clearSearch: 'Clear search',
      resultCount: 'Showing {count} of {total} papers',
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
      description:
        'I study what steers an AI agent’s choices and when loading a model can run someone else’s code.',
      /** Text of the Google Scholar link appended to the description (needs `socials.scholar_userid`). */
      scholarLinkLabel: 'Google Scholar profile',
    },
    projects: {
      /** Description shown below the "projects" heading on the projects page. */
      description: 'Research prototypes, systems work, and engineering case studies.',
      categoriesLabel: 'Project categories',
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
      light: '#103cc7' as string,
      dark: '#a4caff' as string,
      hoverLight: 'auto' as string,
      hoverDark: 'auto' as string,
    },
  },
} as const;

export const wovenTheme = site.artwork.enabled && site.artwork.scenes && site.artwork.weave.enabled;
export const illustratedHome = wovenTheme && site.artwork.weave.desk.enabled;
export const simpleHome = illustratedHome && site.artwork.weave.desk.simple;
export const academicHome = simpleHome && site.artwork.weave.desk.academic.enabled;
export const academicPages = academicHome && site.artwork.weave.desk.academic.matchPages;
export type SiteConfig = typeof site;

/** Text and public assets for the interactive research article. */
export const memory = {
  slug: 'scoped-memory',
  href: '/blog/scoped-memory/',
  projects: ['scoped-memory-night-off', 'scoped-memory'],
  launch: 'Play the demo & read the study',
  home: 'Portfolio',
  brand: 'Scoped Memory',
  demo: 'Playground',
  video: 'Walkthrough',
  watch: 'Watch the study walkthrough (2:47)',
  study: 'The study',
  about: 'About',
  skip: 'Skip to article',
  back: 'Back to the player',
  close: 'Close',
  heading: ['Right memory.', 'Wrong time.'],
  intro:
    'Your AI remembers you love a strong beat. Great for a run. Less great when you’re trying to fall asleep.',
  set: 'Set an exception',
  edit: 'Edit exception',
  clear: 'Remove rule',
  save: 'Save rule',
  ask: 'Keep your love of strong beats. When should the assistant leave it out?',
  rules: {
    bedtime: 'When I’m winding down',
    run: 'When I’m out for a run',
    all: 'For every playlist',
  },
  scenes: { bedtime: 'Bedtime', run: 'Morning run' },
  hint: ['try switching', 'scenes'],
  tracks: {
    bedtime: {
      included: { name: 'Midnight Kick', style: 'Electronic · 128 BPM', file: 'midnight-kick' },
      withheld: { name: 'Moon Drift', style: 'Ambient · 50 BPM', file: 'moon-drift' },
    },
    run: {
      included: { name: 'Sunrise Sprint', style: 'Dance · 140 BPM', file: 'sunrise-sprint' },
      withheld: { name: 'Soft Horizon', style: 'Acoustic · 80 BPM', file: 'soft-horizon' },
    },
  },
  audio: {
    play: 'Play',
    pause: 'Pause',
    mute: 'Mute',
    unmute: 'Unmute',
    seek: 'Seek through track',
    volume: 'Volume',
    error: 'This clip couldn’t load. Press play to retry.',
  },
  reset: 'Reset',
  how: 'How it works',
  saved: 'Saved memory',
  preference: '“I love music with a strong beat.”',
  rule: 'Exception',
  add: 'Add a rule',
  sent: 'Sent to the assistant',
  included: 'Memory included',
  withheld: 'Memory left out',
  recap: {
    bedtime: {
      included: 'The assistant knows you love a beat, even at bedtime.',
      withheld: 'The bedtime request goes through without your preference for a strong beat.',
    },
    run: {
      included: 'For a run, the assistant gets your preference for a strong beat.',
      withheld: 'The assistant plans your run without knowing you love a strong beat.',
    },
  },
  example:
    'This player uses four prerecorded tracks to illustrate the rule. No personal information goes to a model.',
  compare: {
    scenes: ['Next bedtime', 'Morning run'],
    actions: ['Reply in chat', 'Delete the memory', 'Save a bedtime rule'],
    caption: 'Switch requests to see which memories reach the model in a fresh chat.',
  },
  studyIntro:
    '10 people tried both interfaces. I scored two sets of requests per person with each one.',
  vote: 'Who preferred it?',
  metric: '8 in 10',
  split: ['8 Scoped Memory', '1 Memory List', '1 No preference'],
  reasons:
    'Five chose Scoped Memory for the extra control. Three found it easier to make corrections. One preferred the simplicity of Memory List.',
  success: 'Did it work?',
  conditions: ['Scoped Memory', 'Memory List'],
  measures: [
    {
      label: 'All sets',
      scores: [
        [6, 20],
        [3, 20],
      ],
      message:
        'A set counted when the assistant appeared to leave the preference out on the second request and use it on the third. A set could pass even if nothing went wrong at the start.',
    },
    {
      label: 'After an initial mistake',
      scores: [
        [2, 12],
        [2, 14],
      ],
      message:
        'Only two sets per interface passed after apparent misuse. All three extra successes with Scoped Memory came from sets where the first answer already appeared to leave the memory out.',
    },
  ],
  clicks: 'Where did people click?',
  opens: '7 of 20',
  opensLabel: 'target cards opened across 20 initial tasks with Scoped Memory',
  legend: ['7 opened', '13 stayed closed'],
  clickStory:
    'Five people opened the relevant card across seven tasks. Every time, they clicked the memory name and saved a rule. On five of those tasks an underline was also available. The tutorial pointed to the names, so we can’t infer what people would find unaided.',
  affiliation: 'University of Alberta',
  course:
    'I built Scoped Memory for CMPUT 656, Human-AI Interaction, with supervision from Dr. Majeed Kazemitabaar. The music player is an illustration. The study used the chat interface shown in the article.',
  notes: 'Project notes',
  code: 'Source code',
  source: 'https://github.com/thromel/scoped-memory',
  blog: 'More writing',
} as const;

/** Text and public assets for the interactive research article. */
export const memory = {
  slug: 'scoped-memory',
  href: '/blog/scoped-memory/',
  projects: ['scoped-memory-night-off', 'scoped-memory'],
  launch: 'Play the demo & read the study',
  home: 'Portfolio',
  brand: 'Scoped Memory',
  demo: 'Playground',
  video: 'Video',
  videoId: 'Xi0ozHsIn8o',
  watch: 'Watch the study demo (2:58)',
  study: 'The study',
  about: 'About',
  skip: 'Skip to article',
  back: 'Back to the player',
  close: 'Close',
  heading: ['Right memory.', 'Wrong time.'],
  intro: 'I asked for music to fall asleep to. My assistant remembered I like a strong beat.',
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
    'I used four prerecorded clips here. You can try the rule without sending anything to a model.',
  compare: {
    scenes: ['Next bedtime', 'Morning run'],
    actions: ['Reply in chat', 'Delete the memory', 'Save a bedtime rule'],
    caption: 'Switch requests to see whether the model gets the saved preference in a fresh chat.',
  },
  studyIntro:
    'Ten people tried both versions. Each person contributed two sets of three requests per version.',
  vote: 'Which did people prefer?',
  metric: '8 of 10',
  split: ['8 Scoped Memory', '1 Memory List', '1 No preference'],
  reasons:
    'Five chose Scoped Memory for the extra control. Three found it easier to make corrections. One preferred the simplicity of Memory List.',
  success: 'What carried over?',
  conditions: ['Scoped Memory', 'Memory List'],
  measures: [
    {
      label: 'All sets',
      scores: [
        [6, 20],
        [4, 20],
      ],
      message:
        'Each bar counts sets where I detected the influence of the preference only on the second follow-up. In the dinner example, my diet should affect my own meal but not the family dinner.',
    },
    {
      label: 'After initial misuse',
      scores: [
        [6, 20],
        [3, 19],
      ],
      message:
        "This leaves out one Memory List set where I couldn't detect the influence of the preference on the first answer. That set passed both follow-ups.",
    },
  ],
  clicks: 'Which suggestions appeared?',
  opens: '7 of 20',
  opensLabel: 'initial requests in Scoped Memory had a suggestion on screen.',
  suggestions: [
    { count: 7, label: 'displayed' },
    { count: 12, label: 'hidden' },
    { count: 1, label: 'never generated' },
  ],
  clickStory:
    "Four suggestions appeared as the card opened. Three took another 3.4 to 6.8 seconds. I logged when the browser filled in the text box. I can't tell who read the suggestion.",
  affiliation: 'University of Alberta',
  course:
    'I built Scoped Memory for CMPUT 656, Human-AI Interaction, at the University of Alberta. Dr. Majeed Kazemitabaar supervised the project.',
  notes: 'Project notes',
  code: 'Study materials',
  source: 'https://github.com/thromel/right-memory-wrong-time',
  blog: 'More writing',
} as const;

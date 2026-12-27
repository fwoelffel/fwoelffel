/**
 * Appendix G's content: Constellation, a side project. Every fact here comes
 * from the project's repository (https://github.com/fwoelffel/constellation:
 * README, package.json, demo sky); never add one that isn't there.
 */
const repo = 'https://github.com/fwoelffel/constellation';
const demo = 'https://constellation.fwoelffel.me/?sky=demo-sky.json';

export const constellation = {
  repo,
  pitch:
    'Your goals as a night sky: link them, and watch constellations light up.',
  more: 'Made for the few times a year when you look up: one glance tells you where you are.',
  specs: [
    ['Platform', 'Web app', 'Works with the keyboard'],
    ['Built with', 'TypeScript, React', 'Node.js for the optional server'],
    ['Data', 'In your browser', 'Or a file on your server'],
    ['License', 'MIT', 'Open source'],
  ],
  pointsTitle: 'How it works',
  points: [
    ['Goals that connect.', 'One sub-goal can serve several goals.'],
    [
      'Progress without data entry.',
      'When the last sub-goal is done, the goal above it lights up too.',
    ],
    [
      'It never nags.',
      'No reminders, no notifications, no account, no tracking.',
    ],
  ],
  links: [
    { label: 'Source', name: 'GitHub', href: repo },
    { label: 'Demo', name: 'Try it', href: demo },
  ],
} as const;

/** A done star, as the app draws it: four long rays and four short ones. */
export const sparkle =
  'M0-13C.8-4.5 1.6-3 3.6-3.6 3-1.6 4.5-.8 13 0 4.5.8 3 1.6 3.6 3.6 1.6 3 .8 4.5 0 13-.8 4.5-1.6 3-3.6 3.6-3 1.6-4.5.8-13 0-4.5-.8-3-1.6-3.6-3.6-1.6-3-.8-4.5 0-13Z';

interface Star {
  x: number;
  y: number;
  /** One entry per line, with the place of the first one. */
  title: string[];
  label: { x: number; y: number; anchor?: 'middle' };
  /** The goals it serves. */
  serves: string[];
  done?: boolean;
}

/**
 * The page's drawing: part of the project's demo sky, laid out again to be
 * read small. A goal with a sub-goal left to do is not lit, as in the app.
 */
export const stars: Record<string, Star> = {
  marathon: {
    x: 95,
    y: 48,
    title: ['Run a marathon'],
    label: { x: 95, y: 24, anchor: 'middle' },
    serves: [],
  },
  japan: {
    x: 262,
    y: 48,
    title: ['Spend a month in Japan'],
    label: { x: 262, y: 24, anchor: 'middle' },
    serves: [],
  },
  half: {
    x: 38,
    y: 146,
    title: ['Run a half', 'marathon'],
    label: { x: 56, y: 137 },
    serves: ['marathon'],
  },
  cook: {
    x: 184,
    y: 132,
    title: ['Cook at home', 'on weekdays'],
    label: { x: 184, y: 160, anchor: 'middle' },
    serves: ['marathon', 'save'],
  },
  save: {
    x: 272,
    y: 146,
    title: ['Save for', 'the trip'],
    label: { x: 290, y: 143 },
    serves: ['japan'],
  },
  ten: {
    x: 58,
    y: 240,
    title: ['Run 10 km', 'without stopping'],
    label: { x: 58, y: 268, anchor: 'middle' },
    serves: ['half'],
    done: true,
  },
  plan: {
    x: 172,
    y: 240,
    title: ['Follow a', 'training plan'],
    label: { x: 172, y: 268, anchor: 'middle' },
    serves: ['half'],
  },
  car: {
    x: 292,
    y: 240,
    title: ['Sell the', 'old car'],
    label: { x: 292, y: 268, anchor: 'middle' },
    serves: ['save'],
    done: true,
  },
};

/**
 * Appendix G's mark, for its previews (the landing's appendices cell and the
 * appendices' index): a goal, one sub-goal done and one to do, on a 64-unit
 * grid.
 */
export const constellationMark = {
  viewBox: '0 0 64 64',
  todo: 'M36 23L49 45',
  done: 'M32 21L17 43',
  rings: [
    { cx: 33, cy: 18, r: 5.5 },
    { cx: 51, cy: 48, r: 4 },
  ],
  star: 'translate(15 46)',
} as const;

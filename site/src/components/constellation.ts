/**
 * Appendix D's content: Constellation, a side project. Every fact here comes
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

/**
 * Appendix D's mark, for its previews (the landing's appendices cell and the
 * appendices' index): a goal, one sub-goal done and one to do, over a
 * hill, on a 64-unit grid.
 */
export const constellationMark = {
  viewBox: '0 0 64 64',
  hill: 'M0 56Q22 46 40 53T64 52V64H0Z',
  todo: 'M36 20L48 36',
  done: 'M32 19L17 36',
  rings: [
    { cx: 34, cy: 15, r: 5.5 },
    { cx: 50, cy: 39, r: 4 },
  ],
  star: 'translate(15 38)',
} as const;

/**
 * Shared personal data, read by the pages and their metadata.
 *
 * To add a link (blog, Mastodon…), append an entry to `links`: the datasheet
 * and the structured data pick it up.
 */

const firstName = 'Frédéric';
const lastName = 'Woelffel';
const url = 'https://fwoelffel.me';
const city = 'Strasbourg';
/** Works remotely too: shown after the city on the datasheet. */
const remote = true;
const stack = ['TypeScript', 'Node.js', 'Agentic tooling'];
/** What he works on, shown before the stack on the datasheet. */
const focus = 'Backend architecture';
/** Industries he has built software for (no employer names). */
const domains = ['Health', 'Finance', 'Industry'];

export const identity = {
  firstName,
  lastName,
  fullName: `${firstName} ${lastName}`,
  initials: 'FW',
  role: 'Senior software engineer',
  city,
  country: 'France',
  remote,
  stack,
  focus,
  domains,
  description:
    'Frédéric Woelffel, senior software engineer, Strasbourg or remote: backend architecture and agentic tooling in TypeScript and Node.js for health, finance and industry.',
  url,
  host: new URL(url).host,
  /**
   * GitHub account id (not the username, so a rename doesn't break it).
   * The structured data points to this account's live avatar.
   */
  githubId: 5467696,
} as const;

/** Size of the avatar in the structured data (JSON-LD), in pixels. */
export const previewImageSize = 460;

/** URL of the live GitHub avatar at a given pixel size. */
export const githubAvatar = (size: number) =>
  `https://avatars.githubusercontent.com/u/${identity.githubId}?s=${size}`;

interface Link {
  label: string;
  /** Short line under the label. */
  caption: string;
  href: string;
}

export const links: Link[] = [
  {
    label: 'LinkedIn',
    caption: 'My career',
    href: 'https://www.linkedin.com/in/fwoelffel/',
  },
  {
    label: 'GitHub',
    caption: 'My code',
    href: 'https://github.com/fwoelffel',
  },
];

/**
 * Appendices: side work reached from the datasheet's "Appendices" cell,
 * listed on /appendices, each opening as a sheet over the datasheet.
 */
interface Annex {
  letter: string;
  title: string;
  /** What it is, in a few words (shown under the title). */
  kind: string;
  /** One sentence. */
  summary: string;
  href: string;
}

export const annexes: Annex[] = [
  {
    letter: 'A',
    title: 'ManyClaudes',
    kind: 'macOS app · Swift · open source',
    summary: 'Run several Claude Desktop accounts side by side on your Mac.',
    href: '/appendices/manyclaudes',
  },
  {
    letter: 'B',
    title: 'Mileage',
    kind: 'Training stats · Strava · open source',
    summary:
      'Twelve months of training, counted in bananas and pints of Météor Pils.',
    href: '/appendices/mileage',
  },
  {
    letter: 'C',
    title: 'Assets',
    kind: 'Logo · link previews · SVG, PNG',
    summary: 'The FW mark and the link previews, to view, download or link to.',
    href: '/appendices/assets',
  },
  {
    letter: 'D',
    title: 'Human in the loop',
    kind: 'Browser game · one button',
    summary:
      'Merge enough PRs, save your tokens, and don’t let the AI replace you.',
    href: '/appendices/human-in-the-loop',
  },
  {
    letter: 'E',
    title: 'Constellation',
    kind: 'Web app · TypeScript · open source',
    summary:
      'Your goals as a night sky: link them, and watch constellations light up.',
    href: '/appendices/constellation',
  },
  {
    letter: 'F',
    title: 'Memento Mori',
    kind: 'Web app · WebGL · open source',
    summary:
      'Your life as a plate of 3D bricks: one stud per week, one brick per moment worth keeping.',
    href: '/appendices/memento-mori',
  },
];

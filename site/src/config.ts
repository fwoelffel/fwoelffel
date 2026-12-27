/**
 * Shared personal data, read by every card variant and the page metadata.
 * Variant-specific content (stats, edition…) lives in `src/variants/<id>/`.
 *
 * To add a link (blog, Mastodon…), append an entry to `links`: every card,
 * its accessible labels and the structured data pick it up. The cards have
 * room for three links before they get crowded.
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
  /** One line of facts, printed on the back of every card. */
  tagline: [...stack, city].join(' · '),
  description:
    'Frédéric Woelffel, senior software engineer, Strasbourg or remote: backend architecture and agentic tooling in TypeScript and Node.js for health, finance and industry.',
  url,
  host: new URL(url).host,
  /**
   * GitHub account id (not the username, so a rename doesn't break it).
   * The card shows this account's live avatar: updating the GitHub avatar
   * updates the site within minutes, no deploy needed.
   */
  githubId: 5467696,
} as const;

/** Size of the avatar in the structured data (JSON-LD), in pixels. */
export const previewImageSize = 460;

/** URL of the live GitHub avatar at a given pixel size. */
export const githubAvatar = (size: number) =>
  `https://avatars.githubusercontent.com/u/${identity.githubId}?s=${size}`;

export type IconName = 'github' | 'linkedin';

interface Link {
  label: string;
  /** Short line under the label. */
  caption: string;
  href: string;
  icon: IconName;
}

export const links: Link[] = [
  {
    label: 'LinkedIn',
    caption: 'My career',
    href: 'https://www.linkedin.com/in/fwoelffel/',
    icon: 'linkedin',
  },
  {
    label: 'GitHub',
    caption: 'My code',
    href: 'https://github.com/fwoelffel',
    icon: 'github',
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
    title: 'Holo cards',
    kind: 'Interactive cards',
    summary:
      'My profile as a holographic trading card: tilt it, flip it, switch styles.',
    href: '/appendices/cards',
  },
  {
    letter: 'B',
    title: 'ManyClaudes',
    kind: 'macOS app · Swift · open source',
    summary: 'Run several Claude Desktop accounts side by side on your Mac.',
    href: '/appendices/manyclaudes',
  },
  {
    letter: 'C',
    title: 'Sky clock',
    kind: 'Astronomical clock · Strasbourg',
    summary:
      'The Sun and the Moon over Strasbourg, and the cathedral’s lost green ray.',
    href: '/appendices/clock',
  },
  {
    letter: 'D',
    title: 'Mileage',
    kind: 'Training stats · Strava',
    summary:
      'Twelve months of training, counted in bananas and pints of Météor Pils.',
    href: '/appendices/mileage',
  },
  {
    letter: 'E',
    title: 'Assets',
    kind: 'Logo · link previews · SVG, PNG',
    summary: 'The FW mark and the link previews, to view, download or link to.',
    href: '/appendices/assets',
  },
  {
    letter: 'F',
    title: 'Human in the loop',
    kind: 'Browser game · one button',
    summary:
      'Merge enough PRs, save your tokens, and don’t let the AI replace you.',
    href: '/appendices/human-in-the-loop',
  },
  {
    letter: 'G',
    title: 'Constellation',
    kind: 'Web app · TypeScript · open source',
    summary:
      'Your goals as a night sky: link them, and watch constellations light up.',
    href: '/appendices/constellation',
  },
];

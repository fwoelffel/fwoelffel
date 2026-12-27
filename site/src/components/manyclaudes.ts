/**
 * Appendix B's content: ManyClaudes, a side project. Every fact here comes
 * from the project's README (https://github.com/fwoelffel/ManyClaudes);
 * never add one that isn't there.
 */
const repo = 'https://github.com/fwoelffel/ManyClaudes';
const release = `${repo}/releases/latest`;

export const manyclaudes = {
  repo,
  release,
  pitch: 'Run several Claude Desktop accounts side by side on your Mac.',
  more: 'Work and personal, client A and client B: one click, separate sign-ins, no logging out.',
  specs: [
    ['Platform', 'macOS 15+', 'Apple silicon and Intel'],
    ['Built with', 'Swift, SwiftUI', 'About 1,000 lines'],
    ['Dependencies', 'None', 'No third-party packages'],
    ['License', 'MIT', 'Open source'],
  ],
  pointsTitle: 'Privacy',
  points: [
    ['No network access.', 'No telemetry, no analytics, no update checks.'],
    ['Never touches your credentials', 'or your conversations.'],
    [
      "Doesn't modify Claude.",
      'It starts the Claude Desktop you already have.',
    ],
  ],
  links: [
    { label: 'Source', name: 'GitHub', href: repo },
    { label: 'Latest release', name: 'Download', href: release },
  ],
  notice:
    'An independent open-source project, not affiliated with Anthropic. Claude is a trademark of Anthropic.',
} as const;

/**
 * The ManyClaudes symbol (the project's design/logo/symbol.svg), on a
 * 256-unit grid: a disc with an asterisk cut out, and a crescent behind it.
 */
export const mcDisc =
  'M128 56A72 72 0 1 1 128 200A72 72 0 1 1 128 56ZM121 100A7 7 0 0 1 135 100L135 115.88L148.75 107.94A7 7 0 0 1 155.75 120.06L142 128L155.75 135.94A7 7 0 0 1 148.75 148.06L135 140.12L135 156A7 7 0 0 1 121 156L121 140.12L107.25 148.06A7 7 0 0 1 100.25 135.94L114 128L100.25 120.06A7 7 0 0 1 107.25 107.94L121 115.88Z';
export const mcCrescent =
  'M118.09 44.59A66 66 0 0 1 211.41 137.91A84 84 0 0 0 118.09 44.59Z';

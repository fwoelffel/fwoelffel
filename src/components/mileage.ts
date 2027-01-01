/**
 * Appendix B's content: Mileage, a side project. Every fact here comes from
 * the project's repository (https://github.com/fwoelffel/mileage: README,
 * CLAUDE.md, PRODUCT.md); never add one that isn't there.
 */
const repo = 'https://github.com/fwoelffel/mileage';
const site = 'https://mileage.fwoelffel.me';

export const mileage = {
  pitch:
    'Twelve months of training, counted in bananas and pints of Météor Pils.',
  more: 'The numbers are real and come from Strava. The page is an orienteering map, drawn by code.',
  specs: [
    ['Platform', 'Web page', 'Works without JavaScript'],
    ['Built with', 'TypeScript, Astro', 'One static page'],
    ['Data', 'Strava', 'Read again every night'],
    ['License', 'MIT', 'Open source'],
  ],
  pointsTitle: 'On the map',
  points: [
    ['True numbers, absurd units.', 'The legend explains each one seriously.'],
    ['A countdown to my next races.', 'And the card of those I have run.'],
    [
      'No route, no start time.',
      'Only weekly totals and race results are published.',
    ],
  ],
  links: [
    { label: 'Source', name: 'GitHub', href: repo },
    { label: 'Website', name: 'See the map', href: site },
  ],
} as const;

/**
 * Appendix F's content: Memento Mori, a side project. Every fact here comes
 * from the project's repository (https://github.com/fwoelffel/memento-mori:
 * README, PRODUCT.md, DESIGN.md); never add one that isn't there.
 */
const repo = 'https://github.com/fwoelffel/memento-mori';
const demo = 'https://memento-mori.fwoelffel.me/?life=demo-life.json';

export const mementoMori = {
  pitch:
    'Your life as a plate of 3D bricks: one stud per week, one brick per moment worth keeping.',
  more: 'The Latin name recalls that life ends. Here it only sets the scale: 90 years, one row each.',
  specs: [
    ['Platform', 'Web app', 'Computers and phones'],
    ['Built with', 'TypeScript, WebGL', 'Works as text without it'],
    ['Data', 'In your browser', 'Or one file on your server'],
    ['License', 'MIT', 'Open source'],
  ],
  pointsTitle: 'On the plate',
  points: [
    [
      'White for the weeks lived.',
      'Six colours for the moments, from family to travel.',
    ],
    [
      'Room for what comes next.',
      'A plan is a see-through brick, solid once its week comes.',
    ],
    [
      'No account, no analytics.',
      'Export your life to a file, or open one from a link.',
    ],
  ],
  links: [
    { label: 'Source', name: 'GitHub', href: repo },
    { label: 'Demo', name: 'Try it', href: demo },
  ],
} as const;

/** The app's colours: a brick's front, top and side. */
const white = ['#f3f9fc', '#fff', '#e9f3f8'];
const red = ['#e2382c', '#f2594a', '#c92c22'];
const yellow = ['#ffd02e', '#ffdf66', '#fbbd14'];
const blue = ['#3d6fd6', '#5d8cea', '#2f5cbd'];
const green = ['#1b9a59', '#35b874', '#128049'];
const empty = ['#bfe6f8', '#cbecfa', '#bfe6f8'];

/** A point of the plate on the drawing: x runs down to the right, y down to
 * the left, z up. */
const at = (x: number, y: number, z: number) =>
  `${32 + (x - y) * 10} ${+(23 + (x + y) * 5.75 - z * 11.5).toFixed(2)}`;

/** A block `size` studs wide and deep, with its back corner at x, y. */
const block = (
  [front, top, side]: string[],
  [x, y, z]: number[],
  size = 1,
  height = 1,
) => {
  const [r, l, h] = [x + size, y + size, z + height];
  return [
    `<path fill="${front}" d="M${at(x, l, h)}L${at(r, l, h)}L${at(r, l, z)}L${at(x, l, z)}Z"/>`,
    `<path fill="${side}" d="M${at(r, y, h)}L${at(r, l, h)}L${at(r, l, z)}L${at(r, y, z)}Z"/>`,
    `<path fill="${top}" d="M${at(x, y, h)}L${at(r, y, h)}L${at(r, l, h)}L${at(x, l, h)}Z"/>`,
  ].join('');
};

/** The stud on top of a block's one square, or on an empty one (z = 0). */
const stud = ([front, top]: string[], [x, y, z]: number[]) =>
  `<g transform="translate(${at(x + 0.5, y + 0.5, z)})"><path fill="${front}" d="M-5-2.500V0A5 2.900 0 0 0 5 0V-2.500"/><ellipse cy="-2.500" rx="5" ry="2.900" fill="${top}"/></g>`;

const brick = (colours: string[], [x, y, z]: number[]) =>
  block(colours, [x, y, z]) + stud(colours, [x, y, z + 1]);

/**
 * Appendix F's mark, for its previews (the landing's appendices cell and the
 * appendices' index): a small plate, a row of weeks lived, a row of moments
 * and a row still empty. The same colours in light and dark, like the app, as
 * inline SVG markup.
 */
export const plateMark = {
  viewBox: '-2 -1 68 68',
  body: `<g stroke="#16242e" stroke-width="1.300" stroke-linejoin="round">${[
    block(empty, [0, 0, -0.25], 3, 0.25),
    ...[0, 1, 2].map((x) => brick(white, [x, 0, 0])),
    brick(blue, [0, 1, 0]),
    brick(red, [0, 1, 1]),
    brick(yellow, [1, 1, 0]),
    brick(green, [2, 1, 0]),
    ...[0, 1, 2].map((x) => stud(empty, [x, 2, 0])),
  ].join('')}</g>`,
} as const;

/**
 * Appendix D's map, drawn at build time: a hand-made course (no GPS data)
 * on the 160 × 90 grid of the wide layout, and the terrain under it, a few
 * hills of contour lines and patches of open land on a 100-unit square.
 */

type Point = readonly [number, number];

const f = (n: number) => +n.toFixed(2);

/** A smooth path through `points` (Catmull-Rom as cubic Béziers). */
function smooth(points: Point[], closed = false): string {
  const at = (i: number) =>
    closed
      ? points[(i + points.length) % points.length]
      : points[Math.max(0, Math.min(points.length - 1, i))];
  const segments = closed ? points.length : points.length - 1;
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 0; i < segments; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d +=
      `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)}` +
      ` ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)}` +
      ` ${f(p2[0])} ${f(p2[1])}`;
  }
  return closed ? `${d}Z` : d;
}

/** The wide layout's 160 × 90 grid: the start, the finish, and the five
 * controls in the order of the page's list, three across, then back the
 * other way under them to the finish, each with its number's place, clear
 * of the line. */
export const start: Point = [10, 3];
export const controls = [
  { at: [12, 14], number: [4.5, 16] },
  { at: [64, 8], number: [67.8, 4.6] },
  { at: [114, 12], number: [117.8, 8.6] },
  { at: [112, 56], number: [104.5, 53] },
  { at: [62, 60], number: [54.5, 65] },
] as const;
export const finish: Point = [14, 78];

/** The trace, wandering a little between the controls like a run does,
 * and keeping clear of the totals printed under each control. */
export const trace = smooth([
  start,
  [10.5, 8.5],
  controls[0].at,
  [22, 15.5],
  [35, 11],
  [44, 13],
  [52, 10.5],
  controls[1].at,
  [75, 9],
  [87, 4],
  [99, 5.5],
  [106, 9.5],
  controls[2].at,
  [125, 7.5],
  [141, 4.5],
  [152, 9],
  [156.5, 21],
  [153, 30],
  [155.5, 37],
  [147, 41.5],
  [136, 38.5],
  [124, 40.5],
  [116, 45.5],
  controls[3].at,
  [101, 57.5],
  [90, 58],
  [81, 55.5],
  [72, 58.5],
  controls[4].at,
  [53, 55],
  [43, 50],
  [30, 49.5],
  [22, 55],
  [18.5, 64],
  [15, 71],
  finish,
]);

/** The start triangle, pointing down to the first control. */
export const startMark = (x: number, y: number) =>
  `M${x - 3.4} ${y - 1.97}h6.8l-3.4 5.9z`;

/** The narrow layout's legs: from the start to control 1, then from each
 * control to the next stop, each wandering down a 20 × 100 box. */
export const legs = [
  [4, -3, 2.5],
  [-4.5, 3.5, -2],
  [3, -4.5, 4],
  [-2.5, 4.5, -3.5],
  [3.5, -3, 2.5],
  [4.5, -2.5, 2],
].map(([a, b, c]) =>
  smooth([
    [10, 0],
    [10 + a, 24],
    [10 + b, 50],
    [10 + c, 76],
    [10, 100],
  ]),
);

/** One hill: rings around a lumpy outline, every fifth one an index contour. */
const hill = (cx: number, cy: number, r: number, lumps: number[]) =>
  Array.from({ length: Math.floor(r / 2.4) }, (_, ring) => {
    const k = 1 - ring / Math.floor(r / 2.4);
    const outline = lumps.map((l, i): Point => {
      const a = (i / lumps.length) * 2 * Math.PI;
      // Each ring bends its own way a little: spurs and re-entrants.
      const rr = r * k * (1 + l * k + 0.05 * Math.sin(i * 2.3 + ring * 1.7));
      return [cx + rr * Math.cos(a), cy + rr * 0.8 * Math.sin(a)];
    });
    return { d: smooth(outline, true), index: ring % 5 === 0 };
  });

export const terrain = {
  /** Magnetic north lines, every 16 units, a little off true north. */
  north: Array.from(
    { length: 8 },
    (_, i) => `M${i * 16 - 4} 100L${i * 16 + 6} 0`,
  ),
  open: [
    smooth(
      [
        [70, 4],
        [88, 2],
        [99, 12],
        [96, 30],
        [80, 33],
        [68, 20],
      ],
      true,
    ),
    smooth(
      [
        [-2, 70],
        [16, 66],
        [30, 78],
        [24, 98],
        [4, 102],
        [-4, 88],
      ],
      true,
    ),
  ],
  contours: [
    ...hill(82, 18, 22, [0.12, -0.08, 0.15, 0.02, -0.12, 0.08, -0.05, 0.1]),
    ...hill(14, 86, 20, [-0.1, 0.12, 0.04, -0.14, 0.1, 0.06, -0.06, 0.02]),
    ...hill(46, 52, 11, [0.08, -0.1, 0.12, -0.04, 0.06, -0.12]),
  ],
};

/** The appendix's preview (index row, landing cell): a leg of a course. */
export const courseMark = {
  viewBox: '0 0 64 64',
  open: smooth(
    [
      [34, -4],
      [62, -2],
      [68, 30],
      [48, 38],
      [30, 22],
    ],
    true,
  ),
  contours: hill(50, 14, 14, [0.1, -0.08, 0.12, -0.1, 0.06, 0.02]).map(
    (c) => c.d,
  ),
  trace: smooth([
    [14, 52],
    [22, 44],
    [20, 34],
    [30, 26],
    [44, 24],
  ]),
  start: 'M14 45.5L19.6 55.2H8.4Z',
  control: { cx: 48, cy: 22, r: 5 },
};

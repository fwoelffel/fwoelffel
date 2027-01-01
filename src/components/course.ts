/**
 * Appendix B's mark, drawn at build time: a leg of a hand-made course (no
 * GPS data) on an orienteering map, a hill of contour lines and a patch of
 * open land.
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

/** One hill: rings around a lumpy outline. */
const hill = (cx: number, cy: number, r: number, lumps: number[]) =>
  Array.from({ length: Math.floor(r / 2.4) }, (_, ring) => {
    const k = 1 - ring / Math.floor(r / 2.4);
    const outline = lumps.map((l, i): Point => {
      const a = (i / lumps.length) * 2 * Math.PI;
      // Each ring bends its own way a little: spurs and re-entrants.
      const rr = r * k * (1 + l * k + 0.05 * Math.sin(i * 2.3 + ring * 1.7));
      return [cx + rr * Math.cos(a), cy + rr * 0.8 * Math.sin(a)];
    });
    return smooth(outline, true);
  });

/** Drawn on the appendix, and on its previews (index row, landing cell). */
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
  contours: hill(50, 14, 14, [0.1, -0.08, 0.12, -0.1, 0.06, 0.02]),
  /** From the triangle's side to the circle's edge. */
  trace: smooth([
    [16.6, 50],
    [22, 44],
    [20, 34],
    [30, 26],
    [43.1, 23.1],
  ]),
  start: 'M14 45.5L19.6 55.2H8.4Z',
  control: { cx: 48, cy: 22, r: 5 },
};

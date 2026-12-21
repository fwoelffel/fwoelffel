/**
 * The FW mark ("Ligature ouverte"): F and W drawn in one stroke, the F's stem
 * doubling as the W's first leg. Drawn on a 256-unit grid; the box below is
 * its ink extent. `public/favicon.svg` carries a heavier cut of the same mark
 * for 16–32 px.
 */
export const markPath =
  'M73 102A3 3 0 0 1 70 99V71A3 3 0 0 1 73 68H130A6 6 0 0 0 136 62V50A6 6 0 0 0 130 44H52A6 6 0 0 0 46 50V206A6 6 0 0 0 52 212H60.1A6 6 0 0 0 63.85 210.69L126.13 160.87A3 3 0 0 1 129.87 160.87L192.15 210.69A6 6 0 0 0 195.9 212H204A6 6 0 0 0 210 206V50A6 6 0 0 0 204 44H192A6 6 0 0 0 186 50V168.79A3 3 0 0 1 181.13 171.13L131.75 131.63A6 6 0 0 0 124.25 131.63L74.87 171.13A3 3 0 0 1 70 168.79V129A3 3 0 0 1 73 126H98A6 6 0 0 0 104 120V108A6 6 0 0 0 98 102Z';

/** Ink extent of the mark on its grid: x, y, width, height. */
export const markBox = { x: 46, y: 44, width: 164, height: 168 } as const;
/** The mark alone as a standalone SVG file, in one colour, on a square
 * canvas (served at /mark.svg, drawn in the link previews). */
export const markSvg = (color: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${markBox.x - (markBox.height - markBox.width) / 2} ${markBox.y} ${markBox.height} ${markBox.height}"><path fill="${color}" d="${markPath}"/></svg>`;
/** Side of the square profile picture, /mark.png, in pixels. */
export const avatarSize = 1024;
/** Radius of the mark's outer corners, on its grid. */
const markRadius = 6;

/** The datasheet's drawing of the mark (landing, 404): its grid, with room
 * around the mark for the dimension lines, in grid units. */
export const drawingBox = { x: 4, y: 14, width: 266, height: 232 } as const;
export const drawingViewBox = [
  drawingBox.x,
  drawingBox.y,
  drawingBox.width,
  drawingBox.height,
].join(' ');
/** Those sizes as CSS custom properties, for the drawing's styles. */
export const drawingVars = [
  `--box-w: ${drawingBox.width}`,
  `--box-h: ${drawingBox.height}`,
  `--ink-w: ${markBox.width}`,
  `--ink-h: ${markBox.height}`,
  `--ink-r: ${markRadius}`,
].join('; ');

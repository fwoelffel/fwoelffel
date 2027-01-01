import { drawingBox, markPath } from '../components/mark';

/**
 * The landing's lit listing: CSS masks it with the mark's outline, which
 * cuts characters on the edge in two. This swaps that mask for one made of
 * whole character cells, every cell that touches the mark, so the edge
 * runs ragged along the text grid. The cells stay put on screen while the
 * text slides under them: recompute on resize only.
 */
export function initGlow() {
  const drawing = document.querySelector<HTMLElement>('.title .drawing');
  const plate = drawing?.querySelector<HTMLElement>('.plate');
  const glow = plate?.querySelector<HTMLElement>('.glow');
  const listing = drawing?.querySelector<HTMLElement>('.listing:not(.lit)');
  if (!drawing || !plate || !glow || !listing) return;

  const mark = new Path2D(markPath);
  const ctx = document.createElement('canvas').getContext('2d')!;
  // Where a cell is tested, as shares of its width and height: its centre
  // and points just inside its edges (a cell is taller than wide).
  const ACROSS = [0.5, 0.15, 0.85];
  const DOWN = [0.5, 0.1, 0.9];
  const samples = ACROSS.flatMap((a) => DOWN.map((b) => [a, b]));

  const update = () => {
    const p = plate.getBoundingClientRect();
    if (!p.width) return;
    const l = listing.getBoundingClientRect();
    const style = getComputedStyle(listing);
    const lh = parseFloat(style.lineHeight);
    ctx.font = style.font;
    const cw = ctx.measureText('0').width;
    // shortcut: assumes every glyph is one '0' wide; a fallback-font glyph
    // (é, °) can shift its line a little. Measure per line if that shows.
    // Plate px to the drawing's grid.
    const u = p.width / drawingBox.width;
    const inMark = (x: number, y: number) =>
      ctx.isPointInPath(
        mark,
        drawingBox.x + (x - p.left) / u,
        drawingBox.y + (y - p.top) / u,
      );

    let cells = '';
    const x0 = l.left + Math.floor((p.left - l.left) / cw) * cw;
    const y0 = l.top + Math.floor((p.top - l.top) / lh) * lh;
    for (let y = y0; y < p.bottom; y += lh)
      for (let x = x0; x < p.right; x += cw)
        if (samples.some(([a, b]) => inMark(x + a * cw, y + b * lh)))
          cells += `<rect x='${(x - p.left).toFixed(2)}' y='${(y - p.top).toFixed(2)}' width='${cw.toFixed(2)}' height='${lh}'/>`;

    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${p.width} ${p.height}'>${cells}</svg>`;
    glow.style.setProperty(
      '--mark-mask',
      `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
    );
  };

  new ResizeObserver(update).observe(drawing);
}

/** A square profile picture: the FW mark in the accent colour on the
 * datasheet's paper, small enough to survive a round crop (listed on
 * /appendices/assets). */
import type { APIRoute } from 'astro';
import { Resvg } from '@resvg/resvg-js';
import { avatarSize, markPath } from '../components/mark';
import { datasheet } from '../components/og';

// The mark's ink is centred on its 256-unit grid; 24 units of margin keep
// its corners inside the circle a round crop leaves.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 -24 304 304"><rect x="-24" y="-24" width="304" height="304" fill="${datasheet.sheet}"/><path fill="${datasheet.accent}" d="${markPath}"/></svg>`;

export const GET: APIRoute = () =>
  new Response(
    new Uint8Array(
      new Resvg(svg, { fitTo: { mode: 'width', value: avatarSize } })
        .render()
        .asPng(),
    ),
    { headers: { 'Content-Type': 'image/png' } },
  );

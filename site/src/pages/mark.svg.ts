/** The FW mark as a standalone SVG file, in the datasheet's accent colour,
 * for use elsewhere (listed on /appendices/assets). */
import type { APIRoute } from 'astro';
import { markSvg } from '../components/mark';
import { datasheet } from '../components/og';

export const GET: APIRoute = () =>
  new Response(markSvg(datasheet.accent), {
    headers: { 'Content-Type': 'image/svg+xml' },
  });

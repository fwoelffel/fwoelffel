/**
 * The sitemap: the home page, the appendices' index and every appendix,
 * at the URLs they are served at (no .html). Old addresses (/cards) and the
 * 404 stay out.
 */
import type { APIRoute } from 'astro';
import { annexes } from '../config';

export const GET: APIRoute = ({ site }) => {
  const paths = ['/', '/appendices', ...annexes.map((a) => a.href)];
  const urls = paths
    .map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`)
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};

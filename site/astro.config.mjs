// @ts-check
import { execSync } from 'node:child_process';
import { defineConfig, fontProviders } from 'astro/config';
import { identity } from './src/config.ts';

/**
 * A self-hosted @fontsource file (Latin subset, woff2).
 * @param {string} pkg
 * @param {number} weight
 */
const face = (pkg, weight) => ({
  weight,
  style: /** @type {const} */ ('normal'),
  src: /** @type {[string]} */ ([
    `@fontsource/${pkg}/files/${pkg}-latin-${weight}-normal.woff2`,
  ]),
});

// Short hash of the commit being built, printed on the datasheet as its
// revision. CI sets GITHUB_SHA; locally, ask git; outside a checkout, 'dev'.
const head = () => {
  try {
    return execSync('git rev-parse HEAD', { encoding: 'utf8' });
  } catch {
    return 'dev';
  }
};
const revision = (process.env.GITHUB_SHA ?? head()).slice(0, 7);

export default defineConfig({
  site: identity.url,
  scopedStyleStrategy: 'class',
  // appendices/cards.html, which GitHub Pages serves at /appendices/cards
  // without a redirect.
  build: { inlineStylesheets: 'always', format: 'file' },
  trailingSlash: 'never',
  // Declared and preloaded by src/layouts/Base.astro. Astro adds a fallback
  // face sized to each font's metrics, so the swap does not move the page.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Bricolage Grotesque',
      cssVariable: '--font-body',
      fallbacks: ['system-ui', 'sans-serif'],
      options: {
        variants: [
          face('bricolage-grotesque', 300),
          face('bricolage-grotesque', 400),
          face('bricolage-grotesque', 800),
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Barlow Condensed',
      cssVariable: '--font-display',
      fallbacks: ['sans-serif'],
      options: {
        variants: [
          face('barlow-condensed', 600),
          face('barlow-condensed', 700),
        ],
      },
    },
  ],
  vite: { define: { __REVISION__: JSON.stringify(revision) } },
});

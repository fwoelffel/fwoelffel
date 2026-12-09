// @ts-check
import { defineConfig } from 'astro/config';
import { identity } from './src/config.ts';

export default defineConfig({
  site: identity.url,
  scopedStyleStrategy: 'class',
  // cartes.html, which GitHub Pages serves at /cartes without a redirect.
  build: { inlineStylesheets: 'always', format: 'file' },
  trailingSlash: 'never',
});

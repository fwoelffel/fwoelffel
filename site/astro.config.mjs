// @ts-check
import { execSync } from 'node:child_process';
import { defineConfig } from 'astro/config';
import { identity } from './src/config.ts';

// Short hash of the commit being built, printed on the datasheet as its
// revision. CI sets GITHUB_SHA; locally, ask git.
const revision = (
  process.env.GITHUB_SHA ?? execSync('git rev-parse HEAD', { encoding: 'utf8' })
).slice(0, 7);

export default defineConfig({
  site: identity.url,
  scopedStyleStrategy: 'class',
  // cartes.html, which GitHub Pages serves at /cartes without a redirect.
  build: { inlineStylesheets: 'always', format: 'file' },
  trailingSlash: 'never',
  vite: { define: { __REVISION__: JSON.stringify(revision) } },
});

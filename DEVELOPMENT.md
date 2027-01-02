# fwoelffel.me

> This repository is also my GitHub profile: its `README.md` shows on <https://github.com/fwoelffel>, so the development docs live here.

My corner of the web: a one-screen datasheet that points to my GitHub and LinkedIn (`/`), and its appendices, which open in sheets over it (`/appendices`): ManyClaudes, a side project (`/appendices/manyclaudes`), Mileage, a side project that counts my training in bananas and pints of Météor Pils (`/appendices/mileage`), the site's logo and link previews to download or link to (`/appendices/assets`), Human in the loop, a side project, a one-button browser game (`/appendices/human-in-the-loop`), Constellation, a side project that draws goals as a night sky (`/appendices/constellation`), and Memento Mori, a side project that builds a life in weeks with 3D bricks (`/appendices/memento-mori`).

Built with [Astro](https://astro.build) as a fully static page: inlined CSS, a few kB of JavaScript, self-hosted fonts.

## Develop

```bash
npm install
npm run dev       # http://localhost:4321
npm run check     # type-check
npm test          # link previews (node --test)
npm run build     # static site in dist/
npm run preview   # serve dist/
```

Node version: see [`.nvmrc`](.nvmrc).

## Edit the content

Shared personal data lives in [`src/config.ts`](src/config.ts): name, role, focus, stack, domains, city and links. Adding a link there adds it to the home page. Its `annexes` list the appendices (see `CLAUDE.md` to add one).

The favicon is `public/favicon.svg`. Link previews (Open Graph) are drawn at build time (`src/components/og.ts`).

## Pictures (appendices D, E and F)

The pictures in `src/assets/pictures/` are screenshots taken by hand and kept in the repository, each in the light and in the dark scheme, except Memento Mori's, which has only one.

- Human in the loop: the game's canvas, in a 1000 × 800 window at double density, at the same moment of the same run in both schemes (seed 20270607, near the end of sprint 2). Encoded with `cwebp -lossless`, which suits pixel art.
- Memento Mori: the app on [its demo](https://memento-mori.fwoelffel.me/?life=demo-life.json), after “Admire”, in a 1440 × 1000 window at 1.5 density, cropped to the 825 px around the plate, from 88 px down. Encoded with `cwebp -lossless`, which keeps the sky's exact colour.
- Constellation: with `cwebp` installed, run `npm install` in a checkout of [Constellation](https://github.com/fwoelffel/constellation), then:

```bash
node tools/constellation.mjs ../constellation
```

## Deploy

Every PR builds the site. Pushes to `main` (except those that only touch the root Markdown files or `LICENSE`) build it and publish `dist/` to GitHub Pages, served at <https://fwoelffel.me> (custom domain set in the repository's Pages settings).

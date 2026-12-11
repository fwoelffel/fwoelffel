# Conventions

Personal homepage of Frédéric Woelffel, served at https://fwoelffel.me. Its job is to own the domain and point visitors (recruiters and tech leads first, see `PRODUCT.md`) to his profiles (GitHub, LinkedIn, more later), with side work as appendices. The landing, the appendix sheets laid over it, and the 404:

- `/` (`src/pages/index.astro`): the landing, a one-screen engineer's datasheet (`src/components/Landing.astro`: name, role, focus with the stack, domains, location: the city, plus “Remote” when `remote` is set in `src/config.ts`, profile links) in plain HTML and CSS, styled by `src/styles/landing.css`. Its "Appendices" cell (naming each appendix) opens the appendices' index. Its scripts: one forwards old card links (`/#id`) to `/appendices/cards#id`; `src/scripts/glow.ts` lights the background code inside the mark by whole characters.
- `/appendices` (`src/pages/appendices/index.astro`): the appendices' index, a sheet laid over the datasheet in its palette, listing each appendix as a row of a parts list (letter, title, kind, one sentence, a preview in the appendix's colours).
- `/appendices/cards` (`src/pages/appendices/cards.astro`), appendix A: the interactive holographic trading card, available in several styles (variants) the visitor can switch between, shown in a sheet laid over the datasheet (drawn inert and dimmed behind it). The URL is the state: a shared `/appendices/cards` or `/appendices/cards#id` link opens straight onto the sheet, with or without JavaScript. Each visit starts on a random card. The sheet is styled by `src/styles/deck.css`, scoped to `.deck-world`. The cards' old address, `/cards` (`src/pages/cards.astro`), forwards there, hash included; keep it, links to it have been shared.
- `/appendices/manyclaudes` (`src/pages/appendices/manyclaudes.astro`), appendix B: a short fact sheet about ManyClaudes, a side project (macOS app, https://github.com/fwoelffel/ManyClaudes), in the app's own colours (whiteprint in light mode, cyanotype in dark). Its facts live in `src/components/manyclaudes.ts` and come from the project's README only.
- `/appendices/clock` (`src/pages/appendices/clock.astro`), appendix C: an astronomical clock for Strasbourg (`src/components/Clock.astro`), drawn like the datasheet on its graph paper: a 24-hour dial with day and night, the Sun and the Moon's phase, the figures in a table, and the cathedral's green ray with a countdown to the next equinox.
- `404` (`src/pages/404.astro`): a datasheet like the landing (same frame and title block, `src/components/Sheet.astro`), whose drawing is the mark in phantom line with unknown dimensions; its one cell leads home (to `/appendices` for a broken `/appendices/…` link, set by a tiny inline script).

## Repository layout

This repository is named after the GitHub username, so it is also the **GitHub profile repository**: the root `README.md` is rendered at the top of https://github.com/fwoelffel.

- `README.md` (root): profile content only, written for profile visitors. It is intentionally empty for now (an empty file hides the profile README). Never put development docs, badges or setup instructions there, and never add `.github/README.md` (it would take over the repository page).
- `site/`: the website (Astro project, its own `README.md` with dev instructions). All site commands run from `site/`.
- `.github/`: CI and Dependabot, both pointed at `site/`.
- Root stays minimal: profile README, `LICENSE`, `CLAUDE.md`, `PRODUCT.md` (audience and product principles), `.gitignore`, `.github/`, `site/`.
- Paths starting with `src/` or `public/` are relative to `site/`; other paths are relative to the repository root.

## Landing rules

- The whole sheet fits one screen without scrolling on every viewport listed under Card rules (it sizes from `100dvh`; tighter rhythm under 44rem and 30rem of height, where the name runs on one line). The specs read as label/value rows, labels back above their values when the table runs in one row. Links are whole table cells, well over 44 px.
- Content comes only from `src/config.ts`; never add claims (bio, employer, metrics) that are not there. The appendices come from `annexes` in `src/config.ts`. The title bar shows the build's revision (“Rev.” + short commit hash, `__REVISION__` defined in `astro.config.mjs`), so the deployed build can be identified.
- One palette per scheme (light and dark), one accent colour. Colours are `light-dark()` pairs driven by `color-scheme` (`src/styles/global.css`): they follow the system's scheme until the visitor picks the other one with the theme button, the title block's last cell (`src/scripts/theme.ts`; picking the system's scheme again drops the pick). The pick is kept in `localStorage` and applied before the first paint on every page by an inline script in `Base.astro` (`data-theme` on `<html>`, `theme-color` metas). Never add a `prefers-color-scheme` block: write a `light-dark()` pair. Without JavaScript the button stays hidden. Light and bold weights of Bricolage Grotesque, system monospace for labels.
- The FW mark (`src/components/mark.ts`, one path on a 256-unit grid) sits in the title block's first cell, and, where the name leaves room, is drawn as the sheet's part (a faint dashed outline, filled by the lit code) with its dimensions as drawn on screen (CSS px, computed in CSS from the drawing's container size and printed by counters, so they follow resizes). The drawing hides (`visibility`) below the size where its labels stay at 11 px or more (container query). `public/favicon.svg` carries a heavier cut of the same mark.
- No JavaScript beyond the hash forward, `src/scripts/theme.ts` and `src/scripts/glow.ts` (an enhancement: without it the CSS mask still lights the code, cut along the mark's line); hover effects are CSS only and switch off with `prefers-reduced-motion`.
- Behind the title row, the site's own source (`src/config.ts`, `src/scripts/sky.ts`, `src/scripts/dial.ts`, imported `?raw`, whitespace collapsed into one dense block, coloured like an editor: strings in the accent colour, keywords darker, comments paler, printed four times so three always cover the row up to 2560 px wide; the lit copy, which never twinkles, three times and without the twinkles' markup) scrolls in a loop, steadily (a registered `--listing-scroll` runs from 0 to 1 and drives `translate`, about a line a second), faint behind the name. It scrolls inside a still frame (`.scroll`) that carries its mask: the left fade, and the text drawn stronger than it shows, masked down to faint. Every 24 s the text moves a quarter of a line sideways (`listing-shift`: a negative `text-indent` by whole characters, so it wraps round and every part of every line comes out from behind the name in turn), hidden by a scramble: in the 0.9 s before the move each character cell, on its own random clock (one of 14 ranks), flickers into glowing glyphs that keep changing (`.glyphs`, a tile of glyphs shifted about 18 times a second) and goes; in the 0.9 s after it, it comes back through them, the last gone first back, so the text thins and thickens evenly and only a few cells show glyphs at once. The cells' ranks and the keyframes are written at build time (`dissolve` in `Landing.astro`, masks on still frames: `.dissolve`, `.glyphs`, `.lit-frame`). The text arrives with the same scramble. Hovering or focusing a cell of the datasheet (name, role, specs rows, links: `data-feeds`) lights the strings of `src/config.ts` that feed it wherever they show in the listing (`data-source`, tagged at build time from `sources` in `Landing.astro`; the rules are generated from the same list, CSS only, `:has`). They are on screen only part of the time, by design: a discovery, not a guide. Inside the drawn mark, a second copy, aligned on the first, lights it up in neon: CSS masks it with the mark's path, then `glow.ts` swaps that mask for whole character cells (every cell touching the mark, recomputed on resize; the cells stay put on screen while the text slides under them), so edge characters light whole and the edge runs ragged (accent colour, `text-shadow` halo; the drawing hides with `visibility`, so both copies keep step). One character in 60 (a seeded pick at build time) flashes in the accent colour now and then. A “Pause motion” checkbox in the row's top right corner stops it all with CSS alone (`:has`, WCAG 2.2.2); it comes after the links in the DOM (keyboard order) and shrinks to a pause/play icon under 24rem wide, clear of the name. Reduced motion: still, and no checkbox. Behind a sheet (`Landing as='div'`) the listing stands still too: three plain copies, no twinkles, no checkbox, so the dimmed datasheet costs nothing per frame.

## Sheet rules

Every appendix page, and their index, is a sheet laid over the datasheet. Sheets nest: `/` → `/appendices` → an appendix, always at `/appendices/<id>`.

- Moving between them is a real page navigation, animated by cross-document view transitions (`src/styles/global.css`): from `/`, the sheet slides up while the datasheet steps back, and the reverse on close; between the index and an appendix, the sheet stays and its content (`.annex-page`) turns like a page, forward into an appendix, backward up to the index (an inline script in `Base.astro`, on pages with `sheet`, sets the `back` type from the Navigation API; without it, it always turns forward). Browsers without view transitions just change page. Reduced motion: no animation.
- The back arrow at the sheet's top left (a “←” link) goes up one level: home from the index (“Back to home”, `data-close`), the index from an appendix (“Back to the appendices”, `data-up`). A click on the dimmed datasheet, or on touch screens a drag down from the sheet's top band (never from the card, and not in short landscape where the band overlaps it), close the sheet back to `/` from any level. Both go back in history when the page just behind in the tab's history is the one they lead to (Navigation API, the referrer where it is missing), so the browser's back button and ours agree; otherwise they load it (`src/scripts/sheet.ts`). Escape goes up one level, like the back arrow, and always loads that page, never `history.back()`, so every press does the same thing whatever the history holds.
- The appendix sheets share `src/components/AnnexSheet.astro` (datasheet behind, veil, top band, `.annex-page` content, centred when it fits, scrolling inside the sheet when it doesn't); the cards' page keeps its own markup for the card's sizing. A sheet's palette comes from its world class, which sets `--ink`, `--mute`, `--panel`, `--hover` and `--accent`, in light and dark, or inherits the datasheet's from `landing.css`.
- The index and appendix B fit one screen on phones (375×812, 393×659), cutting second lines of copy on small screens rather than shrinking type (the index drops its rows' kind line on short phones); they may scroll in 320×568 and short landscape. Appendix C scrolls on phones.
- The sheet reserves its own room above the card through `--card-chrome` (read by `Card.astro`), so the card-fit rule below holds inside it.

## Adding an appendix

1. Add an entry to `annexes` in `src/config.ts` (next letter, title, kind, one-sentence summary, route `/appendices/<id>`): the landing's cell and the index list it.
2. Add its page, `src/pages/appendices/<id>.astro`: `Base` with `sheet`, then `AnnexSheet` with its label (“Appendix C”), `back={{ href: '/appendices', label: 'Back to the appendices' }}` and its world class. Its content lives in its own module, facts only.
3. Draw its preview: a plate in its row on `/appendices` and a mini in the landing's cell (both pick it by letter), in the appendix's own colours, CSS or a small inline SVG, no image file.
4. Check the landing still fits one screen on every viewport listed under Card rules.

## Clock rules

- The sky is computed in the browser, with no request: `src/scripts/sky.ts` (pure: local time, sunrise and sunset, Moon phase, equinoxes, for the cathedral's coordinates), `src/scripts/dial.ts` (the drawing's numbers and path data for one instant), `src/scripts/clock.ts` (updates the page by `data-k` attributes once a second). `Clock.astro` renders the same drawing at build time, which is what visitors without JavaScript see (with a note giving the build date); the date slider and buttons stay hidden without JavaScript.
- It updates on the second and stops while the tab is hidden. A Pause button stops every update (WCAG 2.2.2).
- Colours come from the datasheet's palette (`landing.css` variables), so light and dark both work. Text in the drawings stays at 11 px or more on a 320 px screen: on phones the drawing takes the sheet's whole width and its labels grow to 19 units on the dial's 524-unit viewBox (20 under 22rem, so a scrollbar keeps them above 11 px).
- The green ray copy must stay true: it showed around both equinoxes and has been dark since its pane was replaced in 2022 (a 2023 court ruling declined to order it back; an appeal was announced). Its source link (AFP via France 24) must support every claim in it. Update it if that changes.

## Card rules

- The card must work as well on a phone as on a desktop: touch drag tilts it, a tap/click flips it, the tilt sensor drives the foil where available.
- No buttons or controls around the card: the card is the whole UI, apart from the sheet's top band (back arrow, annex label). The holo/tilt effect is on by default, never behind an opt-in button (on iOS, motion access is requested on the first touch that plays with the card: a tap or drag on it, never a link tap or a swipe). One exception: the style selector under the card on mouse/trackpad devices (see Variants). A one-time hint under the card says how to play (on the tab's first load, and once more on a later load after 8 s without input; fades out on its own, gone at the second interaction); it is text, not a control.
- The whole card, footer included, plus the selector or dots under it, must be visible without scrolling on phones (size it from `100dvh`; the deck reserves its room through `--card-reserve`).
- Keep it light. Static output only, no UI framework, no client-side dependency. JavaScript stays a few kB; prefer CSS for anything CSS can do.
- Animate only transforms, opacity and CSS custom properties. No `filter: blur()` or layout-triggering properties in per-frame updates. Pause work when the tab is hidden.
- Nothing moves forever: the idle drift settles after a few seconds and the loop stops until the next input (WCAG 2.2.2).
- Never block pinch-zoom (`touch-action: pinch-zoom` on the card, no `user-scalable=no`), and keep card text scaling with browser zoom (rem floor on the card width).
- Check every change on desktop, in portrait (375×812, 393×659, 320×568) and in short landscape (812×375), for every variant: links stay ≥ 44 px and the card footer is fully visible.
- Safari is the reference for the 3D flip: blend modes must stay isolated inside each face (`isolation: isolate`), otherwise Safari flattens the card (mirrored back, faces bleeding through). Faces are also hidden with `visibility` at the 90° mark.
- Arrival: the card named by the URL hash, otherwise a random one, never the one the tab showed last (`sessionStorage`, updated on every switch). A reload always deals another card, hash or not. Picked by the inline script in `Deck.astro` before the first paint (no flash of another card). That card plays the intro (turns over, foil sweep), once.
- Honour `prefers-reduced-motion` (no tilt loop, no flip/intro animation) and the colour scheme (light and dark backgrounds, `light-dark()` pairs).
- The page works without JavaScript: the front of the first card (`order` 0) and its links are plain HTML; the other variants and the switcher stay hidden.
- Accessibility: real links and buttons (a visually hidden button, shown on focus, flips the card from the keyboard; its label names the face it shows: “Show back” / “Show front”), visible focus, only the visible face of the active card is focusable (`inert` + `aria-hidden` on the other face and on inactive cards), touch targets at least 44 px.
- The card stats are made up for fun; keep them labelled as such for assistive tech.

## Variants

Each card style is a variant. Variant ids: `sport`, `creature`, `arcane`, `duel`, `hero`, `comic`, `heist`.

- Switching: on mouse/trackpad devices (`(hover: hover) and (pointer: fine)`, in a window at least 25rem wide; narrower, the dots below), a row of small pill options under the card (a native radio group named "Card style", with a visible “Style:” caption on a hairline track; as wide as the card, or just enough for one row when the window has room, else 4 + 3); on touch screens, a horizontal swipe anywhere on the page (left = next, right = previous, wrapping), with dots under the card (each dot is a label of its radio: a tap switches to that card, 44 px wide, its hit area reaching down below the row; the radios stay available to screen readers); from the first switch on, the card's name stays under the dots (and is announced, `aria-live`). ArrowLeft/ArrowRight switch too (not in text fields, not with modifiers). The URL hash names the active card (`#creature`, forgiving case, accents and a typo'd ending; no hash or an unknown one = a random card) so a style can be shared.
- Touch: |dx| ≥ 50 px (90 px when it starts on the card, where a quick drag is usually tilt), |dx| > 1.5·|dy| and < 700 ms is a swipe (never flips nor opens a link); a tap under the slop flips; anything else tilts (only when started on the card).
- Switch animation: the cards slide out/in horizontally with a slight rotation (~400 ms, transform/opacity only); the incoming card shows its front and the intro never replays. Reduced motion: instant swap.
- With a single variant, no selector, no dots.
- Intellectual property: variants are "inspired by" trading-card genres only. Never use the names, logos, trademarks, characters, set symbols, energy/mana symbols or exact frame designs of existing games or leagues (FIFA/EA, Pokémon, Magic: The Gathering…) anywhere: UI text, code identifiers, comments, file names. Original, generic designs and our own words only.

### Adding a variant

Add a folder `src/variants/<id>/`; no other file changes. The registry (`src/variants/index.ts`) finds it with `import.meta.glob` and sorts by `order` (0 = the card shown without JavaScript; orders unique; the folder name must equal the id).

- `index.ts`: `export default defineVariant({ id, label, order, ...data })` (`label` is the name shown in the selector; extra fields are the variant's own content, e.g. made-up stats).
- `Front.astro`: the front face. It declares `type Props = FrontProps` (from `../types`): `number` is its collector number (show it in the footer, after a `FlipCue`), `eager` goes to its `Portrait`. The footer also prints `madeUpNote` (“Made-up stats”, from `../types`); the site host lives on the back. Show `identity.role` right under or beside the name, at 0.72em or more, never in the footer. Text that carries meaning is at least `var(--fine)` (0.62em, never under 11px); cut copy at small sizes rather than shrink it. Root element: a `Frame` (fills the face, rounded, clipped, shadow).
- `Back.astro`: the back face, no props. It wraps its emblem in the shared `components/card/Back.astro` (Frame, centred panel, host line, foil), themed with `--back-*`; it never re-implements that layout.
- Read shared data (`identity`, `links`) from `src/config.ts` and own data from `./index`.
- Optional `theme.css`, imported by both faces, scoped to `[data-variant='<id>']`: the variant's palette and the tokens of the shared parts. Prefix keyframes and global names with the id.
- Compose the shared parts in `src/components/card/`, never re-implement them: `Frame`, `Back` (the back face layout), `Portrait` (live avatar + initials fallback, `eager` only on the card shown on load), `Links` (the profile links, 44 px, new tab), `Foil` (holo/glare/sweep, last child of a positioned box; text that must stay readable above it gets `z-index: 1`), `FlipCue` (the small "turn me over" mark in the footer), `Icon`. Each documents its `--frame-*`, `--back-*`, `--portrait-*`, `--link-*`, `--foil-*`/`--glare-*`/`--sweep-*` custom properties at the top of the file. Size everything in `em` (1 em = 1/21.25 of the card width, same 5:7 geometry for all variants), except touch targets (rem).
- The card shell (`Card.astro`) owns tilt, flip, faces, Safari fixes and sizing; the scripts (`src/scripts/`: `tilt`, `gyro`, `touch`, `flip`, `deck`) are shared and only drive the active card. Variants add no JavaScript.
- Check it on every viewport listed above, in light and dark, with reduced motion, and flipped.

## Code rules

- Site copy is in English, and only English: no translation, no language switch.

- This project's Baseline target is Baseline 2024: use web platform features that are Baseline 2024 or older without fallbacks; anything newer needs a progressive-enhancement fallback.
- Shared personal data and links live in `src/config.ts` only; components read from it. Variant-specific content lives in that variant's `index.ts`.
- SEO: `public/robots.txt`, `src/pages/sitemap.xml.ts` (the home page, the index and every entry of `annexes`), JSON-LD from `src/components/structured-data.ts` (passed to `Base` as `jsonLd`, facts from `src/config.ts` only). One h1 per page: the datasheet's name is an h1 only on `/` (a `p` behind the sheets), the card names are h2. `og:type` is `profile` on `/` only.
- Fonts are self-hosted through `@fontsource` (Latin subsets only), declared in `astro.config.mjs` with Astro's Fonts API (local provider): it adds metric-matched fallback faces so the font swap does not move the layout. Use them through `--body` / `--display`, never by family name. Each page preloads only the weights its first screen shows big (`preload` prop of `Base.astro`). The only third-party request at runtime is the live GitHub avatar (`avatars.githubusercontent.com`, by account id, so avatar changes show up without a deploy); if it fails to load, the `<img>` removes itself and the initials drawn underneath show instead (no local fallback photo). Nothing else: no Google Fonts, no analytics.
- Icons come from `@phosphor-icons/core`, inlined once at build time as an SVG sprite (`src/components/card/IconSprite.astro`, rendered by the deck); `Icon.astro` references it with `<use>`.
- The only image file is `public/favicon.svg`. No PNG favicons, no `og.png`, no local photo: link previews (`og:image`) also use the live GitHub avatar.
- Before committing: `npx prettier --check .`, `npm run check`, `npm test`, `npm run build`. CI runs the same.
- Pin exact versions for runtime dependencies.

## Git

- Commit directly on `main`.
- Commit messages follow Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `ci:`, `refactor:`…), with a short body: a few lines at most.
- Author: `Frédéric Woelffel <hello@fwoelffel.me>` (set in the repository's git config). No `Co-Authored-By` or other AI attribution trailer.

## Deployment

`.github/workflows/deploy.yml` builds on every push and PR that touches `site/` or the workflow itself (profile README edits don't trigger it), and on `main` publishes `site/dist/` to the `gh-pages` branch (GitHub Pages source). It can also be run by hand (`workflow_dispatch`).

Dependabot PRs auto-merge (squash) from the same workflow's `automerge` job once the build passes: patch and minor updates only, majors wait for review. The merge uses `GITHUB_TOKEN`, which doesn't trigger push workflows, so the job then dispatches the workflow on `main` to deploy. No PAT, no branch protection needed (direct pushes to `main` stay allowed).

`site/public/CNAME` and `site/public/.nojekyll` must stay: without `.nojekyll`, GitHub Pages runs Jekyll, which drops the `_astro/` folder (images and fonts 404).

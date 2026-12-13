# fwoelffel.me

> The repository root is my GitHub profile: its `README.md` shows on <https://github.com/fwoelffel>. The website lives here, in `site/`.

My corner of the web: a one-screen datasheet that points to my GitHub and LinkedIn (`/`), and its appendices, which open in sheets over it (`/appendices`): a holographic trading card in several styles (`/appendices/cards`: swipe on a phone, or use the selector under the card), ManyClaudes, a side project (`/appendices/manyclaudes`), an astronomical clock of Strasbourg with the cathedral's green ray (`/appendices/clock`), and my running over the last twelve months from Strava, in bananas and pints of Météor Pils (`/appendices/mileage`).

Built with [Astro](https://astro.build) as a fully static page: inlined CSS, a few kB of JavaScript, self-hosted fonts.

## Develop

```bash
cd site
npm install
npm run dev       # http://localhost:4321
npm run check     # type-check
npm test          # clock math and mileage totals (node --test)
npm run build     # static site in dist/
npm run preview   # serve dist/
```

Node version: see [`.nvmrc`](.nvmrc).

## Edit the content

Shared personal data lives in [`src/config.ts`](src/config.ts): name, role, focus, stack, domains, city and links. Adding a link there adds it to the home page and every card. Its `annexes` list the appendices (see the repository's `CLAUDE.md` to add one). The photo is the live GitHub avatar.

Each card style is a folder in [`src/variants/`](src/variants/) (`index.ts` with its label, order and own content such as made-up stats, plus `Front.astro` and `Back.astro`). Adding a folder adds a style; the shared building blocks are in [`src/components/card/`](src/components/card/). See the repository's `CLAUDE.md` for the full contract.

The favicon is `public/favicon.svg`. Link previews (Open Graph) use the GitHub avatar too.

## Strava data (appendix D)

The mileage appendix reads Strava at build time. Without credentials the build still works and the page shows its empty state. To fill it:

1. Create an API application at <https://www.strava.com/settings/api> (authorization callback domain: `localhost`).
2. Open this URL with your client id, approve, and copy the `code` parameter from the address you land on (the page itself fails to load, that's expected):
   `https://www.strava.com/oauth/authorize?client_id=YOUR_ID&response_type=code&redirect_uri=http://localhost&approval_prompt=force&scope=activity:read_all,profile:read_all`
3. Exchange it for a refresh token (the `refresh_token` field of the answer):

   ```bash
   curl -X POST https://www.strava.com/oauth/token -d client_id=YOUR_ID -d client_secret=YOUR_SECRET -d code=THE_CODE -d grant_type=authorization_code
   ```

4. Put `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET` and `STRAVA_REFRESH_TOKEN` in `site/.env` (see `.env.example`) and in the repository's Actions secrets. Your Strava profile needs a weight: calories are estimated from it.

### Renewing the refresh token

Do it when a build says `Strava issued a new refresh token`, or fails on `Strava /oauth/token`:

1. Redo steps 2 and 3 above (the client id and secret don't change).
2. Replace `STRAVA_REFRESH_TOKEN` in `site/.env`, and in the repository's secrets: `gh secret set STRAVA_REFRESH_TOKEN` (it asks for the value).
3. Run the deploy workflow again (Actions → Build & deploy → Run workflow), or push.

The live site keeps its last deployed version in the meantime.

## Deploy

Every push and PR touching `site/` (or the workflow) builds the site. Pushes to `main` publish `dist/` to the `gh-pages` branch, which GitHub Pages serves at <https://fwoelffel.me> (`public/CNAME`).

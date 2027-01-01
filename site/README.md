# fwoelffel.me

> The repository root is my GitHub profile: its `README.md` shows on <https://github.com/fwoelffel>. The website lives here, in `site/`.

My corner of the web: a one-screen datasheet that points to my GitHub and LinkedIn (`/`), and its appendices, which open in sheets over it (`/appendices`): ManyClaudes, a side project (`/appendices/manyclaudes`), my training over the last twelve months from Strava, in bananas and pints of Météor Pils (`/appendices/mileage`), the site's logo and link previews to download or link to (`/appendices/assets`), Human in the loop, a side project, a one-button browser game (`/appendices/human-in-the-loop`), and Constellation, a side project that draws goals as a night sky (`/appendices/constellation`).

Built with [Astro](https://astro.build) as a fully static page: inlined CSS, a few kB of JavaScript, self-hosted fonts.

## Develop

```bash
cd site
npm install
npm run dev       # http://localhost:4321
npm run check     # type-check
npm test          # mileage totals, race countdown (node --test)
npm run build     # static site in dist/
npm run preview   # serve dist/
```

Node version: see [`.nvmrc`](.nvmrc).

## Edit the content

Shared personal data lives in [`src/config.ts`](src/config.ts): name, role, focus, stack, domains, city and links. Adding a link there adds it to the home page. Its `annexes` list the appendices (see the repository's `CLAUDE.md` to add one).

The favicon is `public/favicon.svg`. Link previews (Open Graph) are drawn at build time (`src/components/og.ts`).

## Pictures (appendices D and E)

The pictures in `src/assets/pictures/` are screenshots taken by hand and kept in the repository, each in the light and in the dark scheme.

- Human in the loop: the game's canvas, in a 1000 × 800 window at double density, at the same moment of the same run in both schemes (seed 20270607, near the end of sprint 2). Encoded with `cwebp -lossless`, which suits pixel art.
- Constellation: with `cwebp` installed, run `npm install` in a checkout of [Constellation](https://github.com/fwoelffel/constellation), then:

```bash
node tools/constellation.mjs ../../constellation
```

## Strava data (appendix B)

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

## Updating the races (appendix B)

The next races under the map are kept by hand in [`src/components/races.ts`](src/components/races.ts): Garmin Connect has no API that serves its race calendar (its sign-in blocks scripts, and the Personal API answers 404 on it). Copy them from Garmin's race page, <https://connect.garmin.com/app/event-dashboard>.

To add a race, add an entry to `races`, in any order (the page sorts them by date):

```ts
{ name: 'Les Foulées du Schiebenberg', date: '2027-04-24', distance: 20_000 },
```

- `name`: the race's own name. Garmin sometimes shows only the distance (“20 km”): write the full name.
- `date`: the race day, `YYYY-MM-DD`. A test rejects any other form and impossible dates.
- `distance`: in metres (`42_195` for a marathon, `50_000` for 50 km), printed to 0.1 km.
- `trail: true` for a trail race (printed “, trail”).
- `main: true` for the season's main race, the one Garmin marks as main (“Principal”). Keep one at a time: it leads the countdown. Without a main race ahead, the soonest race leads.

Publish nothing else: never the goal time, the start time or the start point.

To change or drop a race (a new date, a cancelled race, another main race), edit or delete its entry. Past races need nothing: they drop out at the next build, and the block disappears when no race is left ahead. Once run, a race shows on the control card only if its activity is marked as a race on Strava (activity settings, run type “Race”): its name and finish time come from there.

Then run `npm test`, look at `/appendices/mileage` with `npm run dev`, and push to `main`. The countdown is counted at build time, in days in Strasbourg's calendar; the nightly build (23:15 UTC, just after midnight in Strasbourg) keeps it right, so the days going by need no commit.

## Deploy

Every push and PR touching `site/` (or the workflow) builds the site. Pushes to `main` publish `dist/` to GitHub Pages, served at <https://fwoelffel.me> (custom domain set in the repository's Pages settings).

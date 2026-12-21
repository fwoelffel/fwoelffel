/**
 * Appendix D's data: the last twelve months of every Strava activity
 * (runs, walks, weight training…) and the kudos they received,
 * fetched from the Strava API once per build and kept as weekly totals,
 * plus the races run (the activities Strava marks as a race): no route,
 * no start time, no other single activity.
 *
 * Credentials come from the environment (`.env` locally, repository
 * secrets in CI): STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET and
 * STRAVA_REFRESH_TOKEN, a token granted the activity:read_all and
 * profile:read_all scopes. Without them the build goes on with no data
 * and the page says so; with them, any API error fails the build, so a
 * broken token never deploys an empty page.
 */

const day = 86_400_000;
const week = 7 * day;
/** Weeks kept: twelve months, which also covers the year so far. */
export const weekCount = 52;
const runTypes = new Set(['Run', 'TrailRun']);
/**
 * METs (Compendium of Physical Activities) for the calories of everything
 * but runs, by the hour; any other sport counts as a moderate effort.
 */
const mets: Record<string, number> = { WeightTraining: 3.5, Walk: 3.5 };
const otherMet = 6;

/** Seven days of activities, summed. */
interface Week {
  /** First day of the week (UTC), YYYY-MM-DD. */
  start: string;
  /** Metres. */
  distance: number;
  /** Metres climbed. */
  elevation: number;
  /** Moving time, seconds. */
  time: number;
  /** Estimated kilocalories (see `weekly`). */
  calories: number;
  /** Kudos the week's activities have received by the time of the build. */
  kudos: number;
}

/** A race run: an activity marked as a race on Strava. */
export interface Result {
  /** As named on Strava. */
  name: string;
  /** The race's day, local to where it was run, YYYY-MM-DD. */
  date: string;
  /** Metres, as recorded. */
  distance: number;
  /** Metres climbed. */
  elevation: number;
  /** Elapsed time, seconds: the race clock, stops included. */
  time: number;
  trail: boolean;
}

interface RunData {
  /** When the data was fetched, ISO 8601: the weeks end there. */
  updated: string;
  /** Strava athlete id, for the link to the profile. */
  athlete: number;
  /** Oldest first, `weekCount` of them. */
  weeks: Week[];
  /** The races run in those weeks, oldest first. */
  results: Result[];
}

/** The fields read from Strava's SummaryActivity. */
interface Activity {
  name: string;
  sport_type: string;
  start_date: string;
  start_date_local: string;
  elapsed_time: number;
  /** 1 marks a race, for runs. */
  workout_type?: number | null;
  distance: number;
  total_elevation_gain: number;
  moving_time: number;
  kudos_count: number;
}

/**
 * Totals of `activities` for each of the `weekCount` weeks that end at
 * `now`, oldest first. Strava's activity list carries no calories, so
 * they are estimated: about 1 kcal per kilogram of body weight per
 * kilometre run, and for any other sport its MET in kcal per kilogram per
 * hour.
 */
export function weekly(
  activities: Activity[],
  now: Date,
  weight: number,
): Week[] {
  // Weeks run midnight to midnight (UTC), like the dates the page prints.
  const end = Math.ceil(now.getTime() / day) * day;
  const weeks = Array.from({ length: weekCount }, (_, i) => ({
    start: new Date(end - (weekCount - i) * week).toISOString().slice(0, 10),
    distance: 0,
    elevation: 0,
    time: 0,
    calories: 0,
    kudos: 0,
  }));
  for (const a of activities) {
    const i =
      weekCount - 1 - Math.floor((end - Date.parse(a.start_date)) / week);
    if (i < 0 || i >= weekCount) continue;
    weeks[i].distance += a.distance;
    weeks[i].elevation += a.total_elevation_gain;
    weeks[i].time += a.moving_time;
    weeks[i].calories += runTypes.has(a.sport_type)
      ? (weight * a.distance) / 1000
      : ((mets[a.sport_type] ?? otherMet) * weight * a.moving_time) / 3600;
    weeks[i].kudos += a.kudos_count;
  }
  return weeks.map((w) => ({
    ...w,
    distance: Math.round(w.distance),
    elevation: Math.round(w.elevation),
    calories: Math.round(w.calories),
  }));
}

/** The runs marked as a race, oldest first. */
export const results = (activities: Activity[]): Result[] =>
  activities
    .filter((a) => a.workout_type === 1 && runTypes.has(a.sport_type))
    .map((a) => ({
      name: a.name,
      date: a.start_date_local.slice(0, 10),
      distance: Math.round(a.distance),
      elevation: Math.round(a.total_elevation_gain),
      time: a.elapsed_time,
      trail: a.sport_type === 'TrailRun',
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

/** The periods the page offers, each a number of weeks back from `now`. */
export function periods(now: Date) {
  const sinceNewYear = now.getTime() - Date.UTC(now.getUTCFullYear(), 0, 1);
  return [
    { id: '30d', label: '30 days', weeks: 4 },
    { id: '60d', label: '60 days', weeks: 9 },
    { id: '90d', label: '90 days', weeks: 13 },
    { id: '12m', label: '12 months', weeks: 52 },
    {
      id: 'ytd',
      label: String(now.getUTCFullYear()),
      // Whole weeks inside the year, so the year's key never counts last
      // December: none in its first days, and the key waits for a week.
      weeks: Math.floor(sinceNewYear / week),
    },
  ].filter((p) => p.weeks > 0);
}

/** Sum of the last `count` weeks. */
export function total(weeks: Week[], count: number) {
  const last = weeks.slice(-count);
  const sum = (key: 'distance' | 'elevation' | 'time' | 'calories' | 'kudos') =>
    last.reduce((s, w) => s + w[key], 0);
  return {
    from: last[0].start,
    distance: sum('distance'),
    elevation: sum('elevation'),
    time: sum('time'),
    calories: sum('calories'),
    kudos: sum('kudos'),
  };
}

/**
 * What each total is counted in: `per` is one unit in the total's own
 * measure (metres, kilocalories, seconds).
 */
export const units = [
  {
    key: 'distance',
    per: 0.18,
    one: 'banana laid end to end',
    many: 'bananas laid end to end',
    note: 'A banana: 18 cm, a medium one.',
  },
  {
    key: 'elevation',
    per: 142,
    one: 'Strasbourg Cathedral climbed',
    many: 'Strasbourg Cathedrals climbed',
    note: 'Strasbourg Cathedral: 142 m to the tip of its spire.',
  },
  {
    key: 'calories',
    per: 220,
    one: 'pint of Météor Pils burnt',
    many: 'pints of Météor Pils burnt',
    note: 'A pint of Météor Pils: 50 cl at 44 kcal per 100 ml, so 220 kcal. Calories are estimated: 1 kcal per kilogram per kilometre run; per kilogram per hour, 3.5 for weight training and walks, 6 for anything else.',
  },
  {
    key: 'time',
    per: 726 * 60,
    one: 'Lord of the Rings marathon spent training',
    many: 'Lord of the Rings marathons spent training',
    note: 'A Lord of the Rings marathon: the three extended editions back to back, 726 min.',
  },
  {
    key: 'kudos',
    per: 20,
    one: 'second of a Mexican wave along one row',
    many: 'seconds of a Mexican wave along one row',
    note: 'A Mexican wave runs along a row at about 20 seats a second (Farkas, Helbing and Vicsek, Nature, 2002): one kudos stands up per seat. Kudos count as of the data’s date, in the week of the activity they cheer.',
  },
] as const;

const renew =
  ' (renew STRAVA_REFRESH_TOKEN: site/README.md, “Renewing the refresh token”)';

const get = async <T>(url: string, init?: RequestInit): Promise<T> => {
  const res = await fetch(url, init);
  const path = new URL(url).pathname;
  if (!res.ok)
    throw new Error(
      `Strava ${path}: HTTP ${res.status}` +
        (path === '/oauth/token' ? renew : ''),
    );
  return res.json() as Promise<T>;
};

async function fetchRuns(): Promise<RunData | null> {
  const env = import.meta.env;
  const id = env.STRAVA_CLIENT_ID;
  const secret = env.STRAVA_CLIENT_SECRET;
  const refresh = env.STRAVA_REFRESH_TOKEN;
  if (!id || !secret || !refresh) {
    console.warn('[mileage] No Strava credentials: appendix D has no data.');
    return null;
  }
  const token = await get<{ access_token: string; refresh_token: string }>(
    'https://www.strava.com/oauth/token',
    {
      method: 'POST',
      body: new URLSearchParams({
        client_id: id,
        client_secret: secret,
        refresh_token: refresh,
        grant_type: 'refresh_token',
      }),
    },
  );
  // Strava may hand out a new refresh token, and the old one then stops
  // working: the secret has to follow.
  if (token.refresh_token !== refresh)
    console.warn(
      '[mileage] Strava issued a new refresh token: the next build will fail on the current one' +
        renew,
    );
  const headers = { Authorization: `Bearer ${token.access_token}` };
  const athlete = await get<{ id: number; weight?: number | null }>(
    'https://www.strava.com/api/v3/athlete',
    { headers },
  );
  // Without profile:read_all, Strava's athlete has no weight field at all.
  if (!('weight' in athlete))
    throw new Error(
      `Strava: the token lacks the profile:read_all scope, so no weight to estimate calories${renew}`,
    );
  if (!athlete.weight)
    throw new Error(
      'Strava: no weight in the profile (strava.com/settings/profile), so calories cannot be estimated.',
    );
  const now = new Date();
  const after = Math.floor((now.getTime() - weekCount * week) / 1000);
  const perPage = 200;
  const activities: Activity[] = [];
  for (let page = 1; ; page++) {
    const batch = await get<Activity[]>(
      `https://www.strava.com/api/v3/athlete/activities?after=${after}&per_page=${perPage}&page=${page}`,
      { headers },
    );
    activities.push(...batch);
    if (batch.length < perPage) break;
  }
  return {
    updated: now.toISOString(),
    athlete: athlete.id,
    weeks: weekly(activities, now, athlete.weight),
    results: results(activities),
  };
}

let fetched: Promise<RunData | null> | undefined;
/** The build's data, fetched once and shared by the page and its JSON. */
export const runData = () => (fetched ??= fetchRuns());

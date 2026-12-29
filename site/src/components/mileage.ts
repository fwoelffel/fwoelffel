/**
 * Appendix D's data: the last twelve months of every Strava activity
 * (runs, walks, weight training…) and the kudos they received,
 * fetched from the Strava API once per build and kept as weekly totals,
 * plus the races run (the activities Strava marks as a race): no route,
 * no start time, no other single activity (but a day's progress is often
 * one activity's).
 *
 * Credentials come from the environment (`.env` locally, repository
 * secrets in CI): STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET and
 * STRAVA_REFRESH_TOKEN, a token granted the activity:read_all and
 * profile:read_all scopes. Without them the build goes on with no data
 * and the page says so; with them, any API error fails the build, so a
 * broken token never deploys an empty page.
 *
 * What was added since the day before is measured against the totals the
 * live site published then (`snapshots`, in /appendices/mileage.json).
 */
import { today } from './races.ts';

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

/** A build's running totals, published for later builds to compare with. */
interface Snapshot {
  /** When the build fetched its data, ISO 8601. */
  updated: string;
  /** First day counted (UTC), YYYY-MM-DD. */
  from: string;
  distance: number;
  elevation: number;
  time: number;
  /** Kilocalories per kilogram: a new body weight is not progress. */
  effort: number;
  kudos: number;
}

/** What the activities gained since an earlier build, in `Week`'s measures. */
interface Progress extends Omit<Week, 'start'> {
  /** When that build fetched its data, ISO 8601. */
  since: string;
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
  /** The first build of the day, then that of the last day with one before. */
  snapshots: Snapshot[];
  /** Gained since the older snapshot; null until there is one. */
  progress: Progress | null;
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

/** An activity's estimated kilocalories per kilogram of body weight. */
const effort = (a: Activity) =>
  runTypes.has(a.sport_type)
    ? a.distance / 1000
    : ((mets[a.sport_type] ?? otherMet) * a.moving_time) / 3600;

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
    weeks[i].calories += weight * effort(a);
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

/** Totals of the activities started since `from`, as of `updated`. */
export function snapshot(
  activities: Activity[],
  from: string,
  updated: string,
): Snapshot {
  const counted = activities.filter((a) => a.start_date >= from);
  const sum = (of: (a: Activity) => number) =>
    counted.reduce((s, a) => s + of(a), 0);
  return {
    updated,
    from,
    distance: Math.round(sum((a) => a.distance)),
    elevation: Math.round(sum((a) => a.total_elevation_gain)),
    time: sum((a) => a.moving_time),
    effort: +sum(effort).toFixed(2),
    kudos: sum((a) => a.kudos_count),
  };
}

/**
 * The snapshots to publish: `now` opens a new day (Strasbourg's), a later
 * build of the same day keeps the day's first. So a push does not wipe the
 * progress the nightly build showed.
 */
export const roll = (published: Snapshot[], now: Snapshot): Snapshot[] =>
  published[0] &&
  today(new Date(published[0].updated)) === today(new Date(now.updated))
    ? published
    : [now, ...published].slice(0, 2);

/**
 * Gained since `base`: new activities, and whatever older ones received
 * since (kudos, late uploads). At least the activities started after it: a
 * deleted one or a kudos taken back never hides them.
 */
export function progress(
  activities: Activity[],
  base: Snapshot,
  weight: number,
): Progress {
  const now = snapshot(activities, base.from, '');
  const fresh = snapshot(activities, base.updated, '');
  const gain = (key: 'distance' | 'elevation' | 'time' | 'effort' | 'kudos') =>
    Math.max(fresh[key], now[key] - base[key]);
  return {
    since: base.updated,
    distance: gain('distance'),
    elevation: gain('elevation'),
    time: gain('time'),
    calories: Math.round(weight * gain('effort')),
    kudos: gain('kudos'),
  };
}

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

/**
 * The snapshots the live site carries. Out of reach is no reason to fail a
 * build, though this one then replaces them: progress resumes the next day.
 */
async function published(): Promise<Snapshot[]> {
  try {
    const live = await fetch(
      new URL('/appendices/mileage.json', import.meta.env.SITE),
      { signal: AbortSignal.timeout(10_000) },
    );
    if (!live.ok) throw new Error(`HTTP ${live.status}`);
    return ((await live.json()) as RunData | null)?.snapshots ?? [];
  } catch (error) {
    console.warn(
      `[mileage] No progress until tomorrow, the live snapshots are out of reach: ${error}`,
    );
    return [];
  }
}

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
  const updated = now.toISOString();
  const weeks = weekly(activities, now, athlete.weight);
  // Counted from the last 26 weeks, so that the 52 a later build fetches
  // still hold every one of them.
  const snapshots = roll(
    await published(),
    snapshot(activities, weeks.at(-26)!.start, updated),
  );
  return {
    updated,
    athlete: athlete.id,
    weeks,
    results: results(activities),
    snapshots,
    progress: snapshots[1]
      ? progress(activities, snapshots[1], athlete.weight)
      : null,
  };
}

let fetched: Promise<RunData | null> | undefined;
/** The build's data, fetched once and shared by the page and its JSON. */
export const runData = () => (fetched ??= fetchRuns());

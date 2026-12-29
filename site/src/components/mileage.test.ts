/**
 * Appendix D's weekly totals and periods, run with `npm test` (node --test).
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  periods,
  progress,
  results,
  roll,
  snapshot,
  total,
  weekCount,
  weekly,
} from './mileage.ts';

const now = new Date('2026-12-13T12:00:00Z');
const activity = (start_date: string, sport_type = 'Run') => ({
  name: 'Lunch Run',
  sport_type,
  start_date,
  start_date_local: start_date,
  elapsed_time: 3_700,
  distance: 10_000,
  total_elevation_gain: 100,
  moving_time: 3_600,
  kudos_count: 3,
});

test('weekly sums every activity into the week it started in, oldest first', () => {
  // Weeks end at the midnight after `now`: the last one starts on 7 December.
  const weeks = weekly(
    [
      activity('2026-12-13T07:00:00Z'),
      activity('2026-12-07T07:00:00Z', 'TrailRun'),
      activity('2026-12-06T07:00:00Z'),
      activity('2026-12-12T07:00:00Z', 'Ride'),
      activity('2025-12-01T07:00:00Z'),
    ],
    now,
    70,
  );
  assert.equal(weeks.length, weekCount);
  assert.deepEqual(weeks.at(-1), {
    start: '2026-12-07',
    distance: 30_000,
    elevation: 300,
    time: 10_800,
    // Two runs by distance (700 each), the ride by the hour at 6 METs.
    calories: 1_820,
    kudos: 9,
  });
  assert.equal(weeks.at(-2)?.distance, 10_000);
  // Older than the weeks kept is left out.
  assert.equal(
    weeks.reduce((s, w) => s + w.distance, 0),
    40_000,
  );
});

test('weight training counts its calories by the hour', () => {
  const weeks = weekly(
    [activity('2026-12-13T07:00:00Z', 'WeightTraining')],
    now,
    70,
  );
  assert.equal(weeks.at(-1)?.calories, 245);
});

test('total sums the last weeks and says where they start', () => {
  const weeks = weekly([activity('2026-12-13T07:00:00Z')], now, 70);
  assert.deepEqual(total(weeks, 4), {
    from: '2026-11-16',
    distance: 10_000,
    elevation: 100,
    time: 3_600,
    calories: 700,
    kudos: 3,
  });
});

test('the year so far fits the weeks kept, on its last day too', () => {
  const ytd = (date: string) =>
    periods(new Date(date)).find((p) => p.id === 'ytd')?.weeks;
  assert.equal(ytd('2026-12-13T12:00:00Z'), 49);
  // On 16 December, 50 weeks back would start on 30 December 2025.
  assert.equal(ytd('2026-12-16T12:00:00Z'), 49);
  // In its first week the year has no key: it would count last December.
  assert.equal(ytd('2026-01-02T12:00:00Z'), undefined);
  assert.equal(ytd('2026-01-08T12:00:00Z'), 1);
  assert.ok((ytd('2028-12-31T23:59:00Z') ?? 0) <= weekCount);
});

test('results keeps the runs marked as a race, oldest first', () => {
  const race = (date: string, sport_type: string, name: string) => ({
    ...activity(date, sport_type),
    name,
    workout_type: 1,
  });
  assert.deepEqual(
    results([
      race('2026-11-29T09:00:00Z', 'TrailRun', 'Hill race'),
      activity('2026-11-15T09:00:00Z'),
      race('2026-05-10T08:00:00Z', 'Run', 'City half'),
      // A ride's workout type 1 is not a race.
      race('2026-06-01T08:00:00Z', 'Ride', 'Long ride'),
    ]),
    [
      {
        name: 'City half',
        date: '2026-05-10',
        distance: 10_000,
        elevation: 100,
        time: 3_700,
        trail: false,
      },
      {
        name: 'Hill race',
        date: '2026-11-29',
        distance: 10_000,
        elevation: 100,
        time: 3_700,
        trail: true,
      },
    ],
  );
});

test('progress counts what an earlier build had not seen', () => {
  const old = activity('2026-12-01T07:00:00Z');
  const base = snapshot([old], '2026-06-15', '2026-12-12T03:00:00Z');
  const next = [
    // Before the days counted: never progress.
    activity('2026-06-01T07:00:00Z'),
    { ...old, kudos_count: 5 },
    // Uploaded late: started before the earlier build.
    activity('2026-12-11T07:00:00Z'),
    activity('2026-12-12T07:00:00Z', 'WeightTraining'),
  ];
  assert.deepEqual(progress(next, base, 70), {
    since: '2026-12-12T03:00:00Z',
    distance: 20_000,
    elevation: 200,
    time: 7_200,
    calories: 945,
    kudos: 8,
  });
});

test('neither a new weight nor a deleted activity is progress', () => {
  const run = activity('2026-12-01T07:00:00Z');
  const base = snapshot([run], '2026-06-15', '2026-12-12T03:00:00Z');
  const none = { distance: 0, elevation: 0, time: 0, calories: 0, kudos: 0 };
  const since = base.updated;
  assert.deepEqual(progress([run], base, 75), { since, ...none });
  assert.deepEqual(progress([], base, 70), { since, ...none });
  // Nor does the deletion hide a run done since.
  const later = { ...activity('2026-12-12T07:00:00Z'), distance: 8_000 };
  assert.equal(progress([later], base, 70).distance, 8_000);
});

test('snapshots keep the first build of the day and of the day before', () => {
  const at = (updated: string) => snapshot([], '2026-06-15', updated);
  const monday = at('2026-12-14T03:00:00Z');
  // 00:20 on Tuesday in Strasbourg, still Monday in UTC.
  const nightly = at('2026-12-14T23:20:00Z');
  assert.deepEqual(roll([], monday), [monday]);
  assert.deepEqual(roll([monday], at('2026-12-14T18:00:00Z')), [monday]);
  assert.deepEqual(roll([monday], nightly), [nightly, monday]);
  assert.deepEqual(roll([nightly, monday], at('2026-12-15T21:00:00Z')), [
    nightly,
    monday,
  ]);
  const wednesday = at('2026-12-16T03:00:00Z');
  assert.deepEqual(roll([nightly, monday], wednesday), [wednesday, nightly]);
});

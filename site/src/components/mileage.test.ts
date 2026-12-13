/**
 * Appendix D's weekly totals and periods, run with `npm test` (node --test).
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { periods, total, weekCount, weekly } from './mileage.ts';

const now = new Date('2026-12-13T12:00:00Z');
const activity = (start_date: string, sport_type = 'Run') => ({
  sport_type,
  start_date,
  distance: 10_000,
  total_elevation_gain: 100,
  moving_time: 3_600,
});

test('weekly sums runs into the week they started in, oldest first', () => {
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
    start: '2026-12-06',
    distance: 20_000,
    elevation: 200,
    time: 7_200,
    calories: 1_400,
  });
  assert.equal(weeks.at(-2)?.distance, 10_000);
  // Older than 53 weeks, and rides, are left out.
  assert.equal(
    weeks.reduce((s, w) => s + w.distance, 0),
    30_000,
  );
});

test('weight training counts in time and calories only', () => {
  const weeks = weekly(
    [activity('2026-12-13T07:00:00Z', 'WeightTraining')],
    now,
    70,
  );
  assert.deepEqual(weeks.at(-1), {
    start: '2026-12-06',
    distance: 0,
    elevation: 0,
    time: 3_600,
    calories: 245,
  });
});

test('total sums the last weeks and says where they start', () => {
  const weeks = weekly([activity('2026-12-13T07:00:00Z')], now, 70);
  assert.deepEqual(total(weeks, 4), {
    from: '2026-11-15',
    distance: 10_000,
    elevation: 100,
    time: 3_600,
    calories: 700,
  });
});

test('the year so far fits the weeks kept, on its last day too', () => {
  const ytd = (date: string) =>
    periods(new Date(date)).find((p) => p.id === 'ytd')?.weeks;
  assert.equal(ytd('2026-12-13T12:00:00Z'), 49);
  // On 16 December, 50 weeks back would start on 30 December 2025.
  assert.equal(ytd('2026-12-16T12:00:00Z'), 49);
  assert.equal(ytd('2026-01-02T12:00:00Z'), 1);
  assert.ok((ytd('2026-12-31T23:00:00Z') ?? 0) <= weekCount);
});

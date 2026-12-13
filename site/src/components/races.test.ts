/**
 * Appendix D's race countdown, run with `npm test` (node --test).
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { races, upcoming, type Race } from './races.ts';

const list: Race[] = [
  { name: 'Later', date: '2027-10-17', distance: 50_000 },
  { name: 'Main', date: '2027-03-14', distance: 42_195, main: true },
  { name: 'Past', date: '2026-12-01', distance: 10_000 },
  { name: 'Today', date: '2026-12-14', distance: 10_000 },
];

test('upcoming keeps today and later, soonest first, the main race leading', () => {
  const { lead, then } = upcoming(list, new Date('2026-12-14T21:30:00Z'));
  assert.equal(lead?.name, 'Main');
  assert.equal(lead?.days, 90);
  assert.deepEqual(
    then.map((r) => [r.name, r.days]),
    [
      ['Today', 0],
      ['Later', 307],
    ],
  );
});

test('upcoming counts days in the calendar of Strasbourg, not of UTC', () => {
  // 23:30 UTC is already the next day in Strasbourg.
  const { lead } = upcoming(list, new Date('2027-03-13T23:30:00Z'));
  assert.equal(lead?.days, 0);
});

test('once the main race is past, the next race leads; none left, no lead', () => {
  assert.equal(
    upcoming(list, new Date('2027-03-15T12:00:00Z')).lead?.name,
    'Later',
  );
  assert.equal(
    upcoming(list, new Date('2028-01-01T12:00:00Z')).lead,
    undefined,
  );
});

test('every race in the list has a real date, written YYYY-MM-DD', () => {
  for (const r of races) {
    // A typo (30 February, 2027-3-14) would shift the race or drop it.
    assert.equal(new Date(r.date).toISOString().slice(0, 10), r.date, r.name);
  }
});

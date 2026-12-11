/**
 * The clock's sky math against almanac values for Strasbourg, run with
 * `npm test` (node --test, no dependency). Times are local wall-clock
 * minutes; the solstices are within the three minutes sky.ts promises.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays, moon, nextEquinox, sunTimes, utcOffset } from './sky.ts';

const day = (year: number, month: number, d: number) => ({
  year,
  month,
  day: d,
  hour: 12,
  minute: 0,
  second: 0,
});
const near = (actual: number, expected: number, within: number) =>
  assert.ok(
    Math.abs(actual - expected) <= within,
    `${actual} not within ${within} of ${expected}`,
  );
const min = (h: number, m: number) => h * 60 + m;

test('sunrise and sunset at the solstices', () => {
  const june = sunTimes(day(2026, 6, 21));
  near(june.rise, min(5, 26), 3);
  near(june.set, min(21, 35), 3);
  const december = sunTimes(day(2026, 12, 21));
  near(december.rise, min(8, 18), 3);
  near(december.set, min(16, 35), 3);
});

test('summer time moves sunrise an hour on the day it starts', () => {
  const before = sunTimes(day(2026, 3, 28)).rise;
  const after = sunTimes(day(2026, 3, 29)).rise;
  near(after - before, 60 - 2, 1);
});

test('UTC offset and a day later across the change', () => {
  const saturdayNoon = Date.UTC(2026, 2, 28, 11); // 12:00 CET
  assert.equal(utcOffset(saturdayNoon), 60);
  const sundayNoon = addDays(saturdayNoon, 1);
  assert.equal(utcOffset(sundayNoon), 120);
  assert.equal(sundayNoon, Date.UTC(2026, 2, 29, 10)); // 12:00 CEST
});

test('the next equinox', () => {
  const next = nextEquinox(Date.UTC(2026, 11, 11));
  assert.equal(next.name, 'spring equinox');
  near(next.ms, Date.UTC(2027, 2, 20, 20, 25), 60 * 6e4);
});

test('moon phases', () => {
  assert.equal(moon(Date.UTC(2026, 11, 24)).name, 'Full moon');
  assert.equal(moon(Date.UTC(2026, 11, 9, 12)).name, 'New moon');
});

/**
 * The green ray's countdown, run with `npm test` (node --test).
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { greenRay } from './dial.ts';
import { DAY, nextEquinox } from './sky.ts';

test('the countdown runs to the equinox, then shows its week', () => {
  const equinox = nextEquinox(Date.UTC(2026, 11, 11));
  assert.equal(greenRay(equinox.ms - DAY).countdown, '1 d 00:00:00');
  assert.equal(greenRay(equinox.ms + DAY).countdown, 'Equinox week');
  assert.equal(greenRay(equinox.ms + DAY).equinox.ms, equinox.ms);
});

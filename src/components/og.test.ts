/**
 * Link previews: each page finds its own, run with `npm test` (node --test).
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { previewFor, previews } from './og.ts';

test('each appendix gets its own preview, any other page the home one', () => {
  assert.equal(previewFor('/').id, 'home');
  assert.equal(previewFor('/appendices').id, 'home');
  assert.equal(previewFor('/appendices/mileage.html').id, 'mileage');
  assert.equal(previewFor('/appendices/assets').id, 'assets');
  assert.equal(previewFor('/appendices/manyclaudes').id, 'manyclaudes');
  assert.equal(
    previewFor('/appendices/human-in-the-loop').id,
    'human-in-the-loop',
  );
  assert.equal(previewFor('/appendices/constellation').id, 'constellation');
  assert.equal(previewFor('/appendices/memento-mori').id, 'memento-mori');
  assert.equal(previewFor('/404').id, 'home');
  assert.equal(new Set(previews.map((p) => p.id)).size, previews.length);
});

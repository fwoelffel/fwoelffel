/**
 * Link previews: each page finds its own, run with `npm test` (node --test).
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { previewFor, previews } from './og.ts';

test('each appendix gets its own preview, any other page the home one', () => {
  assert.equal(previewFor('/').id, 'home');
  assert.equal(previewFor('/appendices').id, 'home');
  assert.equal(previewFor('/appendices/clock').id, 'clock');
  assert.equal(previewFor('/appendices/cards.html').id, 'cards');
  assert.equal(previewFor('/appendices/assets').id, 'assets');
  assert.equal(
    previewFor('/appendices/human-in-the-loop').id,
    'human-in-the-loop',
  );
  assert.equal(previewFor('/appendices/constellation').id, 'constellation');
  assert.equal(previewFor('/404').id, 'home');
  assert.equal(new Set(previews.map((p) => p.id)).size, previews.length);
});

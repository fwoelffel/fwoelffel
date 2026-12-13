/**
 * The URL hash rule shared links depend on (#creature, #Créatures, #creat).
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findCard } from './find-card.ts';

const ids = ['sport', 'creature', 'arcane', 'duel', 'hero', 'comic', 'heist'];

test('names a card by its id, forgiving case, accents and ending', () => {
  assert.equal(findCard(ids, '#heist'), 6);
  assert.equal(findCard(ids, '#Créatures'), 1);
  assert.equal(findCard(ids, '#cr%C3%A9ature'), 1);
  assert.equal(findCard(ids, '#creat'), 1);
  assert.equal(findCard(ids, '#heroes'), 4);
});

test('names no card for a short, unknown or broken hash', () => {
  assert.equal(findCard(ids, ''), -1);
  assert.equal(findCard(ids, '#he'), -1);
  assert.equal(findCard(ids, '#contact'), -1);
  assert.equal(findCard(ids, '#%E0'), -1);
});

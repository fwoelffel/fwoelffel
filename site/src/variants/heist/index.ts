import { defineVariant } from '../types';

/**
 * Mission: an open-world city game card (on-screen HUD with an in-game
 * clock and objective markers, a sunset city scene, a mission subtitle,
 * energy and focus bars). Every shape is our own. The clock, the objectives
 * and the bars are made up, and the card says so to assistive tech.
 */
export default defineVariant({
  id: 'heist',
  label: 'Mission',
  order: 6,
  /** In-game clock, at sunset: a nod to coding since 2013. */
  clock: { h: 20, m: 13 },
  /** Objective markers: done out of total. */
  objectives: { done: 2, total: 3 },
  /** The mission subtitle reads "Retrouvez <first name> à <city>, <goal>"
   * (vous, like the rest of the site). */
  city: 'Strasbourg',
  goal: 'où il livre du TypeScript en production.',
  /** Out of 100. */
  bars: [
    { label: 'Énergie', value: 100, color: 'var(--heist-energy)' },
    { label: 'Focus', value: 75, color: 'var(--heist-focus)' },
  ],
  chapter: 'Chapitre 13',
});

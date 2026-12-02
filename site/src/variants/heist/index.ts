import { defineVariant } from '../types';

/**
 * Braquage: an open-world crime game card (on-screen HUD with a cash
 * counter and wanted stars, a sunset city scene, a mission subtitle, health
 * and armour bars). Every shape is our own. The cash, the wanted level and
 * the bars are made up, and the card says so to assistive tech.
 */
export default defineVariant({
  id: 'heist',
  label: 'Braquage',
  order: 6,
  /** Cash counter, in dollars: a nod to coding since 2013. */
  cash: 2013,
  wanted: 5,
  maxWanted: 6,
  /** The mission subtitle reads "Retrouve <first name> à <city>, <goal>". */
  city: 'Strasbourg',
  goal: 'il livre du TypeScript en production.',
  /** Out of 100. */
  bars: [
    { label: 'Santé', value: 100, color: 'var(--heist-health)' },
    { label: 'Armure', value: 75, color: 'var(--heist-armour)' },
  ],
  chapter: 'Chapitre 13',
});

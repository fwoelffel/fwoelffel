import { defineVariant } from '../types';

/**
 * Creature: a monster-collecting card. The developer is the creature and
 * the profile links are its attacks. Every number is made up, and the card
 * says so to assistive tech.
 */
export default defineVariant({
  id: 'creature',
  label: 'Creature',
  order: 1,
  stage: 'Base',
  level: 13,
  hp: 120,
  /** The creature's original element, drawn by `Emblem.astro`. */
  element: 'Code',
  habitat: 'Strasbourg',
  talent: {
    name: 'Job Queue',
    text: 'no task handed to it is ever lost.',
  },
  fears: 'Meetings',
  loves: 'Green tests',
  /** Fuel, in coffee cups. */
  fuel: 2,
  flavor:
    'Hatched in medical imaging research, this creature migrated to fintech, then to industry. Feeds on coffee and pull requests.',
  credit: 'Illus. GitHub avatar',
});

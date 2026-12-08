import { defineVariant } from '../types';

/**
 * Créature: a monster-collecting card. The developer is the creature and
 * the profile links are its attacks. Every number is made up, and the card
 * says so to assistive tech.
 */
export default defineVariant({
  id: 'creature',
  label: 'Créature',
  order: 1,
  stage: 'Base',
  level: 13,
  hp: 120,
  /** The creature's original element, drawn by `Emblem.astro`. */
  element: 'Code',
  habitat: 'Strasbourg',
  talent: {
    name: 'File d’attente',
    text: 'aucune tâche qu’on lui confie n’est jamais perdue.',
  },
  fears: 'Réunions',
  loves: 'Tests verts',
  /** Fuel, in coffee cups. */
  fuel: 2,
  flavor:
    'Éclose dans la recherche en imagerie médicale, cette créature a migré vers la fintech puis l’industrie. Se nourrit de café et de pull requests.',
  credit: 'Illus. avatar GitHub',
});

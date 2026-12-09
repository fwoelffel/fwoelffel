import { defineVariant } from '../types';

/**
 * Duel: a monster-duel card (name bar with an attribute medallion, square
 * art window, role line, effect box, rank/impact/guard badges). Every
 * glyph is our own. The stats are made up, and the card says so to
 * assistive tech.
 */
export default defineVariant({
  id: 'duel',
  label: 'Duel',
  order: 3,
  /** Attribute, spelled out for screen readers (the medallion draws "</>"). */
  attribute: 'Code',
  level: 13,
  effect:
    'When this card is revealed: summon a NestJS module. While it is in play, no queued job is ever lost.',
  attack: 2800,
  defence: 2500,
});

/**
 * Appendix C's mark, for its previews (the landing's appendices cell and the
 * appendices' index): a dial with the night below the horizon and the Sun on
 * its hand. Drawn around (0, 0) on a 40-unit grid (viewBox -20 -20 40 40).
 */
export const clockMark = {
  viewBox: '-20 -20 40 40',
  night: 'M-15.6 9A18 18 0 0 0 15.6 9L0 0Z',
  hand: 'M0 0L8.4 -11.2',
  sun: { cx: 8.4, cy: -11.2, r: 3.4 },
} as const;

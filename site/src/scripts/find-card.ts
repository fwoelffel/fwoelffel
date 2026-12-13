/**
 * The card a URL hash names, forgiving case, accents and a typo'd ending
 * (#Creatures, #creat): -1 when none. Used by deck.ts and, inlined, by Deck.astro's script.
 */
export function findCard(ids: string[], hash: string): number {
  let h = hash.slice(1);
  try {
    h = decodeURIComponent(h);
  } catch {}
  h = h
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  const exact = ids.indexOf(h);
  if (exact >= 0 || h.length < 3) return exact;
  return ids.findIndex((id) => h.startsWith(id) || id.startsWith(h));
}

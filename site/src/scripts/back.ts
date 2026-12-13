/**
 * Goes back to a page the caller names: through the browser's history when
 * that page is the one just behind in this tab (so the browser's back button
 * and ours agree), otherwise by loading it. It knows no address of its own.
 *
 * Repeated calls before the page changes never go further back: with the
 * Navigation API, it traverses to that history entry by key (twice to the
 * same entry is still one step); without it, `history.back()` runs once per
 * page.
 */

let leaving = false;
addEventListener('pageshow', () => {
  leaving = false; // back here from the bfcache: the next call counts again
});

const path = (url: URL) => url.pathname.replace(/(\.html|\/)$/, '');
const same = (a: URL, b: URL) => a.origin === b.origin && path(a) === path(b);

export function goBack(target: string) {
  const to = new URL(target, location.href);
  const nav = window.navigation;

  if (nav?.currentEntry) {
    const entry = nav.entries()[nav.currentEntry.index - 1];
    if (entry?.url && same(new URL(entry.url), to)) {
      // A traversal already under way to that key returns the same promises.
      const { committed, finished } = nav.traverseTo(entry.key);
      committed?.catch(() => {});
      finished?.catch(() => {});
    } else location.assign(to); // the same load again if called twice
    return;
  }

  // No Navigation API: the referrer is the best guess at what is behind.
  // Only `history.back()` needs the flag: loading the same page twice is
  // harmless, and a load stopped by the visitor leaves no flag behind.
  const from = document.referrer ? new URL(document.referrer) : null;
  if (from && history.length > 1 && same(from, to)) {
    if (leaving) return;
    leaving = true;
    history.back();
  } else location.assign(to);
}

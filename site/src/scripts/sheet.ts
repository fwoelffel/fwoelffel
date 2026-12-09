/**
 * The appendix sheets laid over the home page (/appendices and the
 * appendices under it): a click on the dimmed home page and, on touch
 * screens, dragging the sheet's top band down both close it, as does a back
 * link marked `data-close`. A back link marked `data-up` goes up one level
 * instead (an appendix → the appendices' index). Either way, the browser's
 * history is reused when that page is just behind in it, so the browser's
 * back button and ours agree; otherwise the page is loaded.
 *
 * Escape goes up one level too, where the back arrow leads (an appendix → the
 * index → home), and always loads that page, whatever the history holds, so
 * every press does the same thing.
 */

const DISMISS = 110; // px dragged down that closes the sheet
const FLICK = 0.6; // px/ms: a quick flick closes it from any distance

export function initSheet() {
  const sheet = document.querySelector<HTMLElement>('[data-sheet]');
  if (!sheet) return;

  // The page just behind in this tab's history, if known: the Navigation API
  // lists it (none when the visitor came back here and nothing is behind);
  // without it, the referrer is the best guess.
  const previous = () => {
    const nav = window.navigation;
    if (nav?.currentEntry) {
      const url = nav.entries()[nav.currentEntry.index - 1]?.url;
      return url ? new URL(url) : null;
    }
    return document.referrer && history.length > 1
      ? new URL(document.referrer)
      : null;
  };

  const go = (path: string) => {
    const from = previous();
    const same = (a: string, b: string) =>
      a.replace(/(\.html|\/)$/, '') === b.replace(/(\.html|\/)$/, '');
    if (from?.origin === location.origin && same(from.pathname, path))
      history.back();
    else location.assign(path);
  };
  const close = () => go('/');

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = e.target as Element;
    const up = target.closest<HTMLAnchorElement>('a[data-up]');
    if (up) {
      e.preventDefault();
      go(new URL(up.href).pathname);
    } else if (target.closest('[data-close]')) {
      e.preventDefault();
      close();
    }
  });

  const up = sheet.querySelector<HTMLAnchorElement>('a.back');
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented || !up) return;
    e.preventDefault(); // else the browser may stop the load a press started
    if (!e.repeat) location.assign(up.href);
  });

  // Drag to close, from the top band only (never from the card).
  const band = sheet.querySelector<HTMLElement>('[data-grab]');
  let id: number | null = null;
  let y0 = 0;
  let t0 = 0;
  let dy = 0;

  band?.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch' || (e.target as Element).closest('a')) return;
    id = e.pointerId;
    y0 = e.clientY;
    t0 = e.timeStamp;
    dy = 0;
    band.setPointerCapture(id);
    sheet.classList.remove('is-settling');
    sheet.classList.add('is-dragging');
  });

  band?.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    dy = Math.max(0, e.clientY - y0);
    sheet.style.translate = `0 ${dy}px`;
  });

  const release = (e: PointerEvent, cancelled: boolean) => {
    if (e.pointerId !== id) return;
    id = null;
    sheet.classList.remove('is-dragging');
    const speed = dy / Math.max(1, e.timeStamp - t0);
    if (!cancelled && (dy > DISMISS || (dy > 24 && speed > FLICK))) {
      close(); // the page transition carries the sheet on from here
      return;
    }
    sheet.classList.add('is-settling');
    sheet.style.translate = '';
  };

  band?.addEventListener('pointerup', (e) => release(e, false));
  band?.addEventListener('pointercancel', (e) => release(e, true));

  // Back from the bfcache after closing: show the sheet in place again.
  window.addEventListener('pageshow', () => {
    sheet.classList.remove('is-dragging', 'is-settling');
    sheet.style.translate = '';
  });
}

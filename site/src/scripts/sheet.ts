/**
 * The cards' sheet on /cartes: the back link, Escape, a click on the dimmed
 * home page and, on touch screens, dragging the sheet's top band down all
 * close it. Closing goes back in history when the visitor came from the
 * home page (so the browser's back button and ours agree), else loads it.
 */

const DISMISS = 110; // px dragged down that closes the sheet
const FLICK = 0.6; // px/ms: a quick flick closes it from any distance

export function initSheet() {
  const sheet = document.querySelector<HTMLElement>('[data-sheet]');
  if (!sheet) return;

  const close = () => {
    const from = document.referrer ? new URL(document.referrer) : null;
    if (
      from?.origin === location.origin &&
      from.pathname === '/' &&
      history.length > 1
    )
      history.back();
    else location.assign('/');
  };

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!(e.target as Element).closest('[data-close]')) return;
    e.preventDefault();
    close();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !e.defaultPrevented) close();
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

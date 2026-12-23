/**
 * The appendix sheets laid over the home page (/appendices and the
 * appendices under it). Every way out goes through `goBack` (back.ts), to
 * the page the markup names with `data-back`:
 *
 * - the back arrow (`a.back[data-back]`, to its `href`) and Escape go up one
 *   level (an appendix → the index → home);
 * - a click on the dimmed home page (the veil, `data-back="<home>"`) and, on
 *   touch screens, dragging the sheet's top band down close the sheet, to
 *   the veil's page.
 */

import { goBack } from './back';

const DISMISS = 110; // px dragged down that closes the sheet
const FLICK = 0.6; // px/ms: a quick flick closes it from a shorter drag
const FLICK_MIN = 24; // px: shorter than this is a slip, not a flick

/** Where an element marked `data-back` leads: its value, else its href. */
const targetOf = (el: Element | null) =>
  el?.getAttribute('data-back') || el?.getAttribute('href') || null;

export function initSheet() {
  const sheet = document.querySelector<HTMLElement>('[data-sheet]');
  if (!sheet) return;

  const up = targetOf(sheet.querySelector('a.back[data-back]'));
  const close = targetOf(document.querySelector('.veil[data-back]'));

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = targetOf((e.target as Element).closest('[data-back]'));
    if (!target) return;
    e.preventDefault();
    goBack(target);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented || !up) return;
    if (document.querySelector('dialog[open]')) return; // it closes that
    e.preventDefault(); // else the browser may stop the load a press started
    if (!e.repeat) goBack(up);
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
    if (
      close &&
      !cancelled &&
      (dy > DISMISS || (dy > FLICK_MIN && speed > FLICK))
    ) {
      goBack(close); // the page transition carries the sheet on from here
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

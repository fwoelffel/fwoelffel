/**
 * The deck: one card per variant, stacked; only the active one is shown,
 * interactive and driven by the tilt engine. Switch with the style selector
 * (radio group), ArrowLeft/ArrowRight, a horizontal swipe on touch screens,
 * or the URL hash (#id).
 *
 * Markup contract (src/components/Deck.astro): `[data-deck]` holds one
 * `[data-slot=id]` per variant, each wrapping a `[data-card]`; optional
 * radios (value = id) and `[data-dot]` markers. The deck's inline script
 * has already shown the starting card (the only slot not `hidden`).
 */
import { setFlipped } from './flip';
import { watchDeviceTilt } from './gyro';
import { createTilt } from './tilt';
import { trackTouches } from './touch';

type Step = 1 | -1;

/** Elements where ArrowLeft/ArrowRight edit text: leave them alone. */
const isTextField = (el: Element) =>
  (el as HTMLElement).isContentEditable ||
  el.matches(
    'textarea,select,input:not([type=radio],[type=checkbox],[type=button],[type=submit])',
  );

/**
 * The card a URL hash names, forgiving case, accents and a typo'd ending
 * (#Creatures, #creat): -1 when none. Same rule as Deck.astro's script.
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

/** Run a CSS animation class once, then drop it. Cancelled if removed. */
function play(el: HTMLElement, className: string, done?: () => void): void {
  el.classList.add(className);
  Promise.all(el.getAnimations().map((a) => a.finished)).then(
    () => {
      el.classList.remove(className);
      done?.();
    },
    () => {},
  );
}

/** ms without any input, on a later load, before the hint comes back once. */
const HINT_AGAIN_AFTER = 8000;

export function mountDeck(): void {
  const deck = document.querySelector<HTMLElement>('[data-deck]')!;
  const slots = [...deck.querySelectorAll<HTMLElement>('[data-slot]')];
  const ids = slots.map((slot) => slot.dataset.slot!);
  const cards = slots.map((slot) =>
    slot.querySelector<HTMLElement>('[data-card]')!,
  );
  const radios = [
    ...deck.querySelectorAll<HTMLInputElement>('input[type="radio"]'),
  ];
  const dots = [...deck.querySelectorAll<HTMLElement>('[data-dot]')];
  const now = deck.querySelector<HTMLElement>('[data-now]');
  const labels = radios.map((radio) => radio.labels![0].textContent!.trim());
  let naming = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const tilt = createTilt(reducedMotion);
  let active = slots.findIndex((slot) => !slot.hidden);
  let leaving: HTMLElement | null = null;

  function setLive(slot: HTMLElement, live: boolean): void {
    slot.inert = !live;
    slot.ariaHidden = live ? null : 'true';
  }

  /** Done leaving: stop painting it, and turn it back front side up. */
  function stash(slot: HTMLElement): void {
    slot.classList.remove('is-leaving');
    slot.hidden = true;
    setFlipped(cards[slots.indexOf(slot)], false);
  }

  function show(index: number, step: Step): void {
    const next = (index + slots.length) % slots.length;
    if (next === active) return;
    const from = slots[active];
    const to = slots[next];

    // Cut short a switch still in progress.
    for (const slot of slots) slot.classList.remove('is-entering');
    // Coming back to the card still leaving: stash it too, and apply that
    // (forced style) while it is hidden, so it does not play a flip-back.
    if (leaving) {
      stash(leaving);
      if (leaving === to) void to.offsetWidth;
    }
    leaving = null;

    // Keep keyboard focus with the selection: on the card it left, or on
    // the radios (the arrow keys bypass their native navigation).
    const hadFocus =
      from.contains(document.activeElement) ||
      radios.includes(document.activeElement as HTMLInputElement);
    // The intro only plays once, on the card shown on arrival.
    cards[active].classList.remove('is-intro');
    setLive(from, false);
    to.hidden = false;
    setLive(to, true);
    active = next;
    tilt.attach(cards[next]);

    radios.forEach((radio, i) => (radio.checked = i === next));
    dots.forEach((dot, i) => dot.classList.toggle('is-active', i === next));
    if (hadFocus) radios[next].focus();
    // Name the new card for a moment (touch screens show only dots), and
    // for screen readers (aria-live).
    if (now) {
      now.textContent = labels[next];
      deck.classList.remove('is-hinting');
      deck.classList.add('is-naming');
      clearTimeout(naming);
      naming = window.setTimeout(
        () => deck.classList.remove('is-naming'),
        1600,
      );
    }
    // The address names the card chosen, so it can be shared (#id).
    history.replaceState(null, '', `#${ids[next]}`);
    try {
      sessionStorage.card = ids[next]; // a reload deals another one
    } catch {}

    if (reducedMotion.matches) {
      stash(from);
      return;
    }
    deck.style.setProperty('--step', String(step));
    leaving = from;
    play(from, 'is-leaving', () => {
      if (leaving !== from) return;
      leaving = null;
      stash(from);
    });
    play(to, 'is-entering');
  }

  // A how-to-play hint shows on the tab's first load, until the second
  // interaction. On a later load it comes back once, if nothing has been
  // touched for a few seconds.
  let comeback = 0;
  try {
    if (!sessionStorage.hinted) {
      sessionStorage.hinted = '1';
      deck.classList.add('is-hinting');
    } else if (sessionStorage.hinted === '1') {
      comeback = window.setTimeout(() => {
        sessionStorage.hinted = '2';
        deck.classList.add('is-hinting');
      }, HINT_AGAIN_AFTER);
    }
  } catch {}
  let nudges = 0;
  const quiet = () => {
    clearTimeout(comeback);
    if (++nudges < 2) return;
    deck.classList.remove('is-hinting');
    document.removeEventListener('pointerdown', quiet);
    document.removeEventListener('keydown', quiet);
  };
  document.addEventListener('pointerdown', quiet);
  document.addEventListener('keydown', quiet);

  // ---- Inputs ---------------------------------------------------------------

  deck.addEventListener('change', (e) => {
    // The radios are the deck's only form controls.
    const index = radios.indexOf(e.target as HTMLInputElement);
    show(index, index > active ? 1 : -1);
  });

  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)
      return;
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step || slots.length < 2 || isTextField(e.target as Element)) return;
    e.preventDefault(); // also keeps a focused radio from moving on its own
    show(active + step, step);
  });

  window.addEventListener('hashchange', () => {
    const index = findCard(ids, location.hash);
    if (index >= 0) show(index, index > active ? 1 : -1);
  });

  // A click on the active card flips it, except on its links.
  deck.addEventListener('click', (e) => {
    const target = e.target as Element;
    const card = target.closest<HTMLElement>('[data-card]');
    if (card === cards[active] && !target.closest('a'))
      setFlipped(card, !card.classList.contains('is-flipped'));
  });

  const touches = trackTouches({
    canDrag: (target) => cards[active].contains(target),
    onDrag: tilt.pointAt,
    onSwipe: (step) => show(active + step, step),
  });

  watchDeviceTilt(
    reducedMotion,
    (x, y) => tilt.input(x, y, false), // brighter foil only for direct touch
    touches.touching,
    (target) => cards[active].contains(target) && !target.closest('a'),
  );

  // ---- Go -------------------------------------------------------------------

  tilt.attach(cards[active]);
}

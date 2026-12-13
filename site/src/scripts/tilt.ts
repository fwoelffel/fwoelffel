/**
 * Tilt and foil engine, shared by every card.
 *
 * Inputs (mouse hover handled here; touch drag and the tilt sensor call
 * `input`/`pointAt`) funnel into one target point that a single rAF loop
 * eases toward, writing the shell's CSS custom properties on the attached
 * (active) card only. Without input, a slow idle drift makes the foil
 * shimmer, then settles back to rest and the loop stops (WCAG 2.2.2). The
 * loop also stops while the tab is hidden and never runs under
 * prefers-reduced-motion.
 */

interface Tilt {
  /** Drive this card from now on, starting from rest. */
  attach(card: HTMLElement): void;
  /** Aim at a point in card units (0..1, may overshoot a little). */
  input(x: number, y: number, hot?: boolean): void;
  /** Aim at a viewport point. */
  pointAt(clientX: number, clientY: number): void;
}

const IDLE_AFTER = 2500; // ms without input before the idle drift resumes
const DRIFT_FOR = 4000; // ms of idle drift before the card settles and stops (with the settle, under the 5 s of WCAG 2.2.2)
const TILT_X = 22; // max rotateY, degrees
const TILT_Y = 18; // max rotateX, degrees
/** The pointer in card units: 0..1 across the card, 0.5 its centre. */
const CENTRE = 0.5;
/** How far past the card's edges the aim may go (card units). */
const OVERSHOOT = 0.3;
/** Foil strength: under a finger or pointer, and otherwise. */
const FOIL_HOT = 0.55;
const FOIL_COOL = 0.38;
/** Share of that strength on a card at rest; full at this distance from
 * the centre (card units). */
const FOIL_AT_REST = 0.35;
const FULL_LEAN = 0.35;
/** The idle drift: speeds (radians a second) and reach (card units). */
const DRIFT_SPEED = { x: 0.9, y: 0.7 } as const;
const DRIFT_REACH = { x: 0.32, y: 0.26 } as const;
/** Close enough to the centre to count as settled (card units). */
const SETTLED = 0.002;
/** Easing per 60 fps frame: the share of the way left after one frame,
 * lazy when idle, snappy under a finger. */
const FRAME_MS = 1000 / 60;
const EASE_LEFT = { idle: 0.94, active: 0.75 } as const;
/** A longer gap between frames (a stall) counts as this long. */
const MAX_FRAME_GAP = 100; // ms

export const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

export function createTilt(reducedMotion: MediaQueryList): Tilt {
  let card!: HTMLElement;
  const target = { x: CENTRE, y: CENTRE };
  const current = { x: CENTRE, y: CENTRE };
  let hot = false; // brighter foil while someone is interacting
  let lastInput = -Infinity;
  let frame = 0; // rAF id, 0 while the loop is stopped
  let lastFrame = 0;
  let driftStart: number | null = null;

  function input(x: number, y: number, isHot = true): void {
    target.x = clamp(x, -OVERSHOOT, 1 + OVERSHOOT);
    target.y = clamp(y, -OVERSHOOT, 1 + OVERSHOOT);
    hot = isHot;
    lastInput = performance.now();
    start();
  }

  function pointAt(clientX: number, clientY: number): void {
    // The card's slot: same box, but it does not tilt with the card.
    const r = card.parentElement!.getBoundingClientRect();
    input((clientX - r.left) / r.width, (clientY - r.top) / r.height);
  }

  function render(): void {
    const { x, y } = current;
    const style = card.style;
    style.setProperty('--rx', `${((y - CENTRE) * -TILT_Y).toFixed(2)}deg`);
    style.setProperty('--ry', `${((x - CENTRE) * TILT_X).toFixed(2)}deg`);
    style.setProperty('--px', `${(x * 100).toFixed(1)}%`);
    style.setProperty('--py', `${(y * 100).toFixed(1)}%`);
    style.setProperty('--bx', `${(clamp(x, 0, 1) * 100).toFixed(1)}%`);
    style.setProperty('--by', `${(clamp(y, 0, 1) * 100).toFixed(1)}%`);
    // The foil fades in with the tilt: faint on a card at rest, so the
    // portrait and text stay clean, full strength once it moves.
    const lean = Math.min(1, Math.hypot(x - CENTRE, y - CENTRE) / FULL_LEAN);
    const ho =
      (hot ? FOIL_HOT : FOIL_COOL) * (FOIL_AT_REST + (1 - FOIL_AT_REST) * lean);
    style.setProperty('--ho', ho.toFixed(3));
  }

  function tick(now: number): void {
    // Keyboard users inside the card count as active: no drift under focus,
    // but the loop still stops once the card has caught up with its target.
    const focused = card.contains(document.activeElement);
    const idle = !focused && now - lastInput > IDLE_AFTER;
    let settled = false;
    if (idle) {
      driftStart ??= now;
      hot = false;
      if (now - driftStart < DRIFT_FOR) {
        const t = now / 1000; // s
        target.x = CENTRE + Math.sin(t * DRIFT_SPEED.x) * DRIFT_REACH.x;
        target.y = CENTRE + Math.cos(t * DRIFT_SPEED.y) * DRIFT_REACH.y;
      } else {
        target.x = target.y = CENTRE;
        settled =
          Math.abs(current.x - CENTRE) < SETTLED &&
          Math.abs(current.y - CENTRE) < SETTLED;
      }
    } else {
      driftStart = null;
      settled =
        focused &&
        Math.abs(current.x - target.x) < SETTLED &&
        Math.abs(current.y - target.y) < SETTLED;
    }
    // Frame-rate independent easing: snappy under a finger, lazy when idle.
    const dt = Math.min(now - (lastFrame || now), MAX_FRAME_GAP);
    lastFrame = now;
    const left = idle ? EASE_LEFT.idle : EASE_LEFT.active;
    const ease = 1 - Math.pow(left, dt / FRAME_MS);
    current.x += (target.x - current.x) * ease;
    current.y += (target.y - current.y) * ease;
    render();
    if (settled) stop();
    else frame = requestAnimationFrame(tick);
  }

  function start(): void {
    if (frame || reducedMotion.matches || document.hidden) return;
    lastFrame = 0;
    frame = requestAnimationFrame(tick);
  }

  function stop(): void {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  /** Back to the flat pose. */
  function center(): void {
    current.x = target.x = CENTRE;
    current.y = target.y = CENTRE;
    hot = false;
    render();
  }

  function attach(next: HTMLElement): void {
    // The previous card keeps its pose while it leaves; the new one starts
    // flat, with its own short drift.
    card = next;
    lastInput = -Infinity;
    driftStart = null;
    center();
    start();
  }

  document.addEventListener('visibilitychange', () =>
    document.hidden ? stop() : start(),
  );
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      stop();
      center();
    } else start();
  });

  // Mouse and pen: hovering anywhere on the page tilts the card.
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'touch') pointAt(e.clientX, e.clientY);
    },
    { passive: true },
  );

  return { attach, input, pointAt };
}

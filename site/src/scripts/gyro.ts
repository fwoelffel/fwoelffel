/**
 * Device tilt sensor on phones and tablets: holding the phone at an angle
 * moves the foil. On iOS, motion access is requested on the first touch
 * that plays with the card (a tap or a drag on it, not a link or a swipe).
 */
import { clamp } from './tilt';
import { isSwipe } from './touch';

/** iOS 13+ gates motion sensors behind a permission prompt. */
type PermissionedOrientation = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

/** Card units: 0..1 across the card, 0.5 its centre. */
const CENTRE = 0.5;
const HALF = 0.5;
/** How the phone is usually held, tilted toward the user (degrees): the
 * starting baseline is kept within this range. */
const HELD = { min: 10, max: 70 } as const;
/** Share of the way the baseline moves toward the current tilt on each
 * reading, so it re-centres over a few seconds. */
const RECENTRE = 0.01;
/** Degrees of roll, and of tilt from the baseline, that reach the card's
 * edge. */
const FULL_ROLL = 30;
const FULL_TILT = 25;
/** Smaller moves (card units, x and y added) are sensor noise. */
const NOISE = 0.01;

export function watchDeviceTilt(
  reducedMotion: MediaQueryList,
  onTilt: (x: number, y: number) => void,
  /** Ignore the sensor while this returns true (a finger is on the screen). */
  paused: () => boolean,
  /** Whether a touch starting on this element plays with the card. */
  onCard: (target: Element) => boolean,
): void {
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const Orientation = window.DeviceOrientationEvent as
    PermissionedOrientation | undefined;
  if (!coarse || !Orientation || reducedMotion.matches) return;

  let baseline: number | null = null;
  let last = { x: CENTRE, y: CENTRE };
  screen.orientation.addEventListener('change', () => (baseline = null));

  window.addEventListener('deviceorientation', (e) => {
    if (e.beta === null || e.gamma === null || paused()) return;
    const { beta, gamma } = e;
    // Sensor angles are in the device frame: rotate them by the screen
    // angle. side: left/right roll as seen on screen; forward: tilt toward
    // the user.
    const a = (screen.orientation.angle * Math.PI) / 180; // radians
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const side = gamma * cos + beta * sin;
    const forward = beta * cos - gamma * sin;
    // Remember how the phone is held at first, and tilt relative to that,
    // easing the baseline so it re-centres over time.
    const held = clamp(forward, HELD.min, HELD.max);
    baseline ??= held;
    baseline += (held - baseline) * RECENTRE;
    const x = CENTRE + clamp(side / FULL_ROLL, -1, 1) * HALF;
    const y = CENTRE + clamp((forward - baseline) / FULL_TILT, -1, 1) * HALF;
    // The sensor reports ~60 times a second even when the phone lies
    // still: only a real move counts as input, so the loop can settle.
    if (Math.abs(x - last.x) + Math.abs(y - last.y) < NOISE) return;
    last = { x, y };
    onTilt(x, y);
  });

  // Android: events flow right away. iOS: they flow too if the visitor
  // already allowed motion access for this site. Otherwise iOS only grants
  // access from a user gesture, so ask at the end of the first touch that
  // plays with the card: a visitor going for a link or swiping to another
  // style is never interrupted. Until then (or if refused) touch drag and
  // the idle drift drive the foil.
  if (!Orientation.requestPermission) return;
  let start: { x: number; y: number; t: number } | null = null;
  document.addEventListener(
    'touchstart',
    (e) => {
      const touch = e.touches[0];
      start =
        e.touches.length === 1 && onCard(e.target as Element)
          ? { x: touch.clientX, y: touch.clientY, t: e.timeStamp }
          : null;
    },
    { passive: true },
  );
  document.addEventListener('touchend', function ask(e) {
    const end = e.changedTouches[0];
    if (!start || !end) return;
    const { x, y, t } = start;
    start = null;
    if (isSwipe(end.clientX - x, end.clientY - y, e.timeStamp - t, true))
      return;
    document.removeEventListener('touchend', ask);
    Orientation.requestPermission!().catch(() => {});
  });
}

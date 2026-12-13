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
  let last = { x: 0.5, y: 0.5 };
  screen.orientation.addEventListener('change', () => (baseline = null));

  window.addEventListener('deviceorientation', (e) => {
    if (e.beta === null || e.gamma === null || paused()) return;
    const { beta, gamma } = e;
    // Sensor angles are in the device frame: rotate them by the screen
    // angle. side: left/right roll as seen on screen; forward: tilt toward
    // the user.
    const a = (screen.orientation.angle * Math.PI) / 180;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const side = gamma * cos + beta * sin;
    const forward = beta * cos - gamma * sin;
    // Remember how the phone is held at first, and tilt relative to that,
    // easing the baseline so it re-centres over time.
    baseline ??= clamp(forward, 10, 70);
    baseline += (clamp(forward, 10, 70) - baseline) * 0.01;
    const x = 0.5 + clamp(side / 30, -1, 1) * 0.5;
    const y = 0.5 + clamp((forward - baseline) / 25, -1, 1) * 0.5;
    // The sensor reports ~60 times a second even when the phone lies
    // still: only a real move counts as input, so the loop can settle.
    if (Math.abs(x - last.x) + Math.abs(y - last.y) < 0.01) return;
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

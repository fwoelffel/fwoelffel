/**
 * The astronomical clock's drawing (/appendices/clock), as numbers and SVG
 * path data for one instant: a 24-hour dial with noon at the top, day and
 * night, the Sun on its hand, the Moon's phase in the middle and, around an
 * equinox, where the green ray used to fall. Rendered at build time by Clock.astro, then every second
 * by clock.ts. The dial is drawn around (0, 0); radii in SVG units.
 */
import {
  equinoxNear,
  localTime,
  moon,
  nextEquinox,
  place,
  sunTimes,
  type Equinox,
} from './sky';

const RAD = Math.PI / 180;
export const R = { rim: 230, ring: 192, disc: 186, moon: 46 } as const;

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: place.timeZone,
  weekday: 'short',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const whenFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: place.timeZone,
  weekday: 'short',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export const pad = (n: number) => String(Math.floor(n)).padStart(2, '0');

/** Local minutes as HH:MM. */
export function hm(min: number) {
  const m = ((Math.round(min) % 1440) + 1440) % 1440;
  return `${pad(m / 60)}:${pad(m % 60)}`;
}

const round = (n: number) => Math.round(n * 10) / 10;
/** Dial angle (degrees clockwise from the top) of a local time in minutes. */
const angle = (min: number) => (min / 1440) * 360 + 180;
const at = (a: number, r: number): [number, number] => [
  round(r * Math.sin(a * RAD)),
  round(-r * Math.cos(a * RAD)),
];
const p = (a: number, r: number) => at(a, r).join(' ');

/** Hour and quarter ticks around the ring. */
export const ticks = Array.from({ length: 96 }, (_, i) => {
  const a = i * 3.75 + 180;
  return `M${p(a, R.ring)}L${p(a, i % 4 ? R.ring + 8 : R.ring + 15)}`;
}).join('');

/** Hour numbers every three hours. */
export const hours = Array.from({ length: 8 }, (_, i) => {
  const [x, y] = at(i * 45 + 180, 218);
  return { x, y: round(y + 6), text: pad(i * 3) };
});

/** The lit part of the Moon's disc for a phase (0 new, 0.5 full). */
function moonLit(phase: number, r: number) {
  const rx = round(Math.abs(Math.cos(2 * Math.PI * phase)) * r);
  const waxing = phase < 0.5;
  const bulge = waxing ? (phase < 0.25 ? 0 : 1) : phase < 0.75 ? 0 : 1;
  return `M0 ${-r}A${r} ${r} 0 0 ${waxing ? 1 : 0} 0 ${r}A${rx} ${r} 0 0 ${bulge} 0 ${-r}Z`;
}

function label(a: number, r: number, text: string, dy = 6) {
  const [x, y] = at(a, r);
  const anchor = x > 4 ? 'start' : x < -4 ? 'end' : 'middle';
  return { x, y: round(y + dy), anchor, text };
}

export function dial(ms: number) {
  const t = localTime(ms);
  const sun = sunTimes(t);
  const sky = moon(ms);
  const now = t.hour * 60 + t.minute + t.second / 60;

  const rise = angle(sun.rise);
  let set = angle(sun.set);
  if (set < rise) set += 360;
  const large = set - rise > 180 ? 1 : 0;
  // From the rounded times, so the three figures agree.
  const length = Math.round(sun.set) - Math.round(sun.rise);
  const duration = `${Math.floor(length / 60)} h ${pad(length % 60)} min`;

  const hand = angle(now);
  const [sx, sy] = at(hand, 160);
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = i * 45 * RAD;
    const ray = (r: number) =>
      `${round(sx + r * Math.cos(a))} ${round(sy + r * Math.sin(a))}`;
    return `M${ray(18)}L${ray(25)}`;
  }).join('');

  const noon = angle(sun.noon);
  // The label goes on the beam's side away from the hand (and the Sun on
  // it), so the two never cross.
  const fromNoon = ((((hand - noon) % 360) + 540) % 360) - 180;
  const side = fromNoon > 0 ? -1 : 1;
  const ray = equinoxNear(ms)
    ? {
        beam: `M${p(noon - 1.4, R.moon + 6)}L${p(noon - 4, R.disc)}A${R.disc} ${R.disc} 0 0 1 ${p(noon + 4, R.disc)}L${p(noon + 1.4, R.moon + 6)}Z`,
        label: label(noon + side * 13, 120, 'Former green ray', 0),
      }
    : null;

  return {
    daySector: `M0 0L${p(rise, R.disc)}A${R.disc} ${R.disc} 0 ${large} 1 ${p(set, R.disc)}Z`,
    sunLines: `M${p(rise, R.moon + 6)}L${p(rise, R.disc)}M${p(set, R.moon + 6)}L${p(set, R.disc)}`,
    extLines: `M${p(rise, R.rim + 3)}L${p(rise, 254)}M${p(set, R.rim + 3)}L${p(set, 254)}`,
    dayArc: `M${p(rise + 0.8, 246)}A246 246 0 ${large} 1 ${p(set - 0.8, 246)}`,
    dayLabel: {
      ...label((rise + set) / 2, 256, `Day ${duration}`, -8),
      anchor: 'middle',
    },
    riseLabel: label(rise, 112, `↑ ${hm(sun.rise)}`, -8),
    setLabel: label(set, 112, `↓ ${hm(sun.set)}`, -8),
    hand: `M${p(hand, R.moon + 6)}L${p(hand, R.rim - 4)}`,
    sun: { x: sx, y: sy },
    rays,
    moon: moonLit(sky.phase, R.moon),
    ray,
    text: {
      time: `${pad(t.hour)}:${pad(t.minute)}:${pad(t.second)}`,
      date: dateFormat.format(ms),
      rise: hm(sun.rise),
      set: hm(sun.set),
      day: duration,
      moon: sky.name,
      moonDetail: `${sky.lit}% lit · ${round(sky.age)} days since new moon`,
    },
    label: `Dial for ${dateFormat.format(ms)}: sunrise ${hm(sun.rise)}, sunset ${hm(sun.set)}, ${sky.name.toLowerCase()}, ${sky.lit}% lit${ray ? ', equinox week' : ''}.`,
  };
}

/**
 * The equinox under way (within the green ray's window), else the next one,
 * with a countdown to its instant.
 */
export function greenRay(now: number): {
  equinox: Equinox;
  current: boolean;
  countdown: string;
  day: string;
  when: string;
} {
  const current = equinoxNear(now);
  const equinox = current ?? nextEquinox(now);
  const s = Math.max(0, equinox.ms - now) / 1000;
  return {
    equinox,
    current: !!current,
    countdown: !s
      ? 'Equinox week'
      : `${Math.floor(s / 86400)} d ${pad((s % 86400) / 3600)}:${pad((s % 3600) / 60)}:${pad(s % 60)}`,
    day: dateFormat.format(equinox.ms),
    when: whenFormat.format(equinox.ms),
  };
}

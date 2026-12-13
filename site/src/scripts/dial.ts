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
  MINUTES_PER_DAY,
  MINUTES_PER_HOUR,
  place,
  SECOND,
  sunTimes,
  type Equinox,
} from './sky.ts';

const RAD = Math.PI / 180;
const TURN = 360; // degrees
const HALF_TURN = TURN / 2;
/** Midnight sits at the bottom of the dial, noon at the top. */
const MIDNIGHT_ANGLE = HALF_TURN;
const HOURS_PER_DAY = 24;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = SECONDS_PER_MINUTE * MINUTES_PER_HOUR;
const SECONDS_PER_DAY = SECONDS_PER_HOUR * HOURS_PER_DAY;

/** Radii of the drawing's circles and of what sits on them, in SVG units
 * (the dial's viewBox in Clock.astro is 524 units wide). */
export const R = { rim: 230, ring: 192, disc: 186, moon: 46 } as const;
const AT = {
  /** Lines start just outside the Moon. */
  hub: R.moon + 6,
  /** The ring's ticks: quarter hours short, hours long. */
  tick: R.ring + 8,
  hourTick: R.ring + 15,
  /** The hour numbers, outside the ring. */
  hourNumber: 218,
  /** The hand stops short of the rim. */
  handEnd: R.rim - 4,
  /** The Sun rides its hand here. */
  sun: 160,
  /** Its rays, from its centre. */
  sunRayIn: 18,
  sunRayOut: 25,
  /** Sunrise and sunset: extension lines out of the rim, the day's arc
   * between them and its label beyond. */
  extStart: R.rim + 3,
  extEnd: 254,
  dayArc: 246,
  dayLabel: 256,
  /** The sunrise and sunset times, inside the disc. */
  riseSetLabel: 112,
  /** The green ray's label. */
  rayLabel: 120,
} as const;

const QUARTERS_PER_HOUR = 4;
const QUARTERS = HOURS_PER_DAY * QUARTERS_PER_HOUR;
/** An hour number every three hours. */
const HOUR_NUMBER_STEP = 3;
const SUN_RAYS = 8;
/** The day's arc stops this short of the extension lines (degrees). */
const ARC_INSET = 0.8;
/** The green ray's beam: half its width at the hub and at the disc's edge,
 * and how far to the side its label sits (degrees). */
const BEAM_HALF_WIDTH = { hub: 1.4, edge: 4 } as const;
const RAY_LABEL_OFFSET = 13;
/** Text baseline shifts, in SVG units: down to centre a label on its
 * point, up to set it above a line. */
const CENTRE_TEXT = 6;
const ABOVE_LINE = -8;
/** Labels this close to the vertical axis are centred on it. */
const AXIS_ZONE = 4;
/** Moon phases, as fractions of the month. */
const FIRST_QUARTER = 0.25;
const FULL_MOON = 0.5;
const LAST_QUARTER = 0.75;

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
  const m =
    ((Math.round(min) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  return `${pad(m / MINUTES_PER_HOUR)}:${pad(m % MINUTES_PER_HOUR)}`;
}

/** One decimal: enough for SVG coordinates, and short. */
const round = (n: number) => Math.round(n * 10) / 10;
/** Dial angle (degrees clockwise from the top) of a local time in minutes. */
const angle = (min: number) => (min / MINUTES_PER_DAY) * TURN + MIDNIGHT_ANGLE;
const at = (a: number, r: number): [number, number] => [
  round(r * Math.sin(a * RAD)),
  round(-r * Math.cos(a * RAD)),
];
const p = (a: number, r: number) => at(a, r).join(' ');

/** Hour and quarter ticks around the ring. */
export const ticks = Array.from({ length: QUARTERS }, (_, i) => {
  const a = i * (TURN / QUARTERS) + MIDNIGHT_ANGLE;
  const end = i % QUARTERS_PER_HOUR ? AT.tick : AT.hourTick;
  return `M${p(a, R.ring)}L${p(a, end)}`;
}).join('');

/** Hour numbers every three hours. */
export const hours = Array.from(
  { length: HOURS_PER_DAY / HOUR_NUMBER_STEP },
  (_, i) => {
    const hour = i * HOUR_NUMBER_STEP;
    const [x, y] = at(angle(hour * MINUTES_PER_HOUR), AT.hourNumber);
    return { x, y: round(y + CENTRE_TEXT), text: pad(hour) };
  },
);

/** The lit part of the Moon's disc for a phase (0 new, 0.5 full). */
function moonLit(phase: number, r: number) {
  const rx = round(Math.abs(Math.cos(2 * Math.PI * phase)) * r);
  const waxing = phase < FULL_MOON;
  // The terminator bulges outward past the quarters (gibbous), inward
  // before them (crescent).
  const bulge = waxing
    ? phase < FIRST_QUARTER
      ? 0
      : 1
    : phase < LAST_QUARTER
      ? 0
      : 1;
  return `M0 ${-r}A${r} ${r} 0 0 ${waxing ? 1 : 0} 0 ${r}A${rx} ${r} 0 0 ${bulge} 0 ${-r}Z`;
}

function label(a: number, r: number, text: string, dy = CENTRE_TEXT) {
  const [x, y] = at(a, r);
  const anchor = x > AXIS_ZONE ? 'start' : x < -AXIS_ZONE ? 'end' : 'middle';
  return { x, y: round(y + dy), anchor, text };
}

export function dial(ms: number) {
  const t = localTime(ms);
  const sun = sunTimes(t);
  const sky = moon(ms);
  const now =
    t.hour * MINUTES_PER_HOUR + t.minute + t.second / SECONDS_PER_MINUTE;

  const rise = angle(sun.rise);
  let set = angle(sun.set);
  if (set < rise) set += TURN;
  const large = set - rise > HALF_TURN ? 1 : 0;
  // From the rounded times, so the three figures agree.
  const length = Math.round(sun.set) - Math.round(sun.rise);
  const duration = `${Math.floor(length / MINUTES_PER_HOUR)} h ${pad(length % MINUTES_PER_HOUR)} min`;

  const hand = angle(now);
  const [sx, sy] = at(hand, AT.sun);
  const rays = Array.from({ length: SUN_RAYS }, (_, i) => {
    const a = i * (TURN / SUN_RAYS) * RAD;
    const ray = (r: number) =>
      `${round(sx + r * Math.cos(a))} ${round(sy + r * Math.sin(a))}`;
    return `M${ray(AT.sunRayIn)}L${ray(AT.sunRayOut)}`;
  }).join('');

  const noon = angle(sun.noon);
  // The label goes on the beam's side away from the hand (and the Sun on
  // it), so the two never cross.
  // The hand's angle from noon, between -180° and 180°.
  const fromNoon =
    ((((hand - noon) % TURN) + (TURN + HALF_TURN)) % TURN) - HALF_TURN;
  const side = fromNoon > 0 ? -1 : 1;
  const ray = equinoxNear(ms)
    ? {
        beam: `M${p(noon - BEAM_HALF_WIDTH.hub, AT.hub)}L${p(noon - BEAM_HALF_WIDTH.edge, R.disc)}A${R.disc} ${R.disc} 0 0 1 ${p(noon + BEAM_HALF_WIDTH.edge, R.disc)}L${p(noon + BEAM_HALF_WIDTH.hub, AT.hub)}Z`,
        label: label(
          noon + side * RAY_LABEL_OFFSET,
          AT.rayLabel,
          'Former green ray',
          0,
        ),
      }
    : null;

  return {
    daySector: `M0 0L${p(rise, R.disc)}A${R.disc} ${R.disc} 0 ${large} 1 ${p(set, R.disc)}Z`,
    sunLines: `M${p(rise, AT.hub)}L${p(rise, R.disc)}M${p(set, AT.hub)}L${p(set, R.disc)}`,
    extLines: `M${p(rise, AT.extStart)}L${p(rise, AT.extEnd)}M${p(set, AT.extStart)}L${p(set, AT.extEnd)}`,
    dayArc: `M${p(rise + ARC_INSET, AT.dayArc)}A${AT.dayArc} ${AT.dayArc} 0 ${large} 1 ${p(set - ARC_INSET, AT.dayArc)}`,
    dayLabel: {
      ...label((rise + set) / 2, AT.dayLabel, `Day ${duration}`, ABOVE_LINE),
      anchor: 'middle',
    },
    riseLabel: label(rise, AT.riseSetLabel, `↑ ${hm(sun.rise)}`, ABOVE_LINE),
    setLabel: label(set, AT.riseSetLabel, `↓ ${hm(sun.set)}`, ABOVE_LINE),
    hand: `M${p(hand, AT.hub)}L${p(hand, AT.handEnd)}`,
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
  countdown: string;
  day: string;
  when: string;
} {
  const equinox = equinoxNear(now) ?? nextEquinox(now);
  const s = Math.max(0, equinox.ms - now) / SECOND;
  return {
    equinox,
    countdown: !s
      ? 'Equinox week'
      : `${Math.floor(s / SECONDS_PER_DAY)} d ${pad((s % SECONDS_PER_DAY) / SECONDS_PER_HOUR)}:${pad((s % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE)}:${pad(s % SECONDS_PER_MINUTE)}`,
    day: dateFormat.format(equinox.ms),
    when: whenFormat.format(equinox.ms),
  };
}

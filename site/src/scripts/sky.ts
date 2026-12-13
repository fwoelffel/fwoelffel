/**
 * The sky over Strasbourg, computed without any request: local time, sunrise
 * and sunset (NOAA's approximation, within about three minutes), the Moon's
 * phase (mean synodic month) and the equinoxes (Meeus, mean terms, within
 * about an hour). Pure functions: the clock (/appendices/clock) renders with
 * them at build time and again in the browser.
 */

/** Strasbourg Cathedral, where the green ray used to show. */
export const place = {
  lat: 48.5818,
  lon: 7.7509,
  timeZone: 'Europe/Paris',
} as const;

export const DAY = 864e5;
const RAD = Math.PI / 180;
const SYNODIC = 29.530588853; // days
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14); // a reference new moon

const partsFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: place.timeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

export interface LocalTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

/** Wall-clock time in Strasbourg at a given instant. */
export function localTime(ms: number): LocalTime {
  const out: Record<string, number> = {};
  for (const p of partsFormat.formatToParts(ms))
    if (p.type !== 'literal') out[p.type] = Number(p.value);
  return out as unknown as LocalTime;
}

/** Minutes from UTC to Strasbourg's wall clock at an instant (60 or 120). */
export function utcOffset(ms: number) {
  const t = localTime(ms);
  const wall = Date.UTC(t.year, t.month - 1, t.day, t.hour, t.minute, t.second);
  return Math.round((wall - Math.floor(ms / 1000) * 1000) / 6e4);
}

/** The same wall-clock time a number of days away, across DST changes. */
export function addDays(ms: number, days: number) {
  const t = ms + days * DAY;
  return t + (utcOffset(ms) - utcOffset(t)) * 6e4;
}

/** Sunrise, sunset and solar noon on a local date, in local minutes. */
export function sunTimes({ year, month, day }: LocalTime) {
  const dayOfYear =
    (Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 0)) / DAY;
  const g = ((2 * Math.PI) / 365) * (dayOfYear - 1);
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(g) -
      0.032077 * Math.sin(g) -
      0.014615 * Math.cos(2 * g) -
      0.040849 * Math.sin(2 * g));
  const decl =
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) +
    0.00148 * Math.sin(3 * g);
  const lat = place.lat * RAD;
  const cosH =
    (Math.cos(90.833 * RAD) - Math.sin(lat) * Math.sin(decl)) /
    (Math.cos(lat) * Math.cos(decl));
  const hourAngle = Math.acos(Math.max(-1, Math.min(1, cosH))) / RAD;
  // The local offset that day (CET or CEST), read at noon UTC.
  const noonUtc = localTime(Date.UTC(year, month - 1, day, 12));
  const offset = (noonUtc.hour - 12) * 60 + noonUtc.minute;
  const at = (ha: number) => 720 - 4 * (place.lon + ha) - eqTime + offset;
  return { rise: at(hourAngle), set: at(-hourAngle), noon: at(0) };
}

const phases = [
  'New moon',
  'Waxing crescent',
  'First quarter',
  'Waxing gibbous',
  'Full moon',
  'Waning gibbous',
  'Last quarter',
  'Waning crescent',
];

/** The Moon's phase: 0 new, 0.5 full; lit share in %, age in days. */
export function moon(ms: number) {
  const age = ((((ms - NEW_MOON) / DAY) % SYNODIC) + SYNODIC) % SYNODIC;
  const phase = age / SYNODIC;
  return {
    phase,
    age,
    lit: Math.round(((1 - Math.cos(2 * Math.PI * phase)) / 2) * 100),
    name: phases[Math.floor(phase * 8 + 0.5) % 8],
  };
}

export interface Equinox {
  name: 'spring equinox' | 'autumn equinox';
  ms: number;
}

function equinoxesOf(year: number): Equinox[] {
  const y = (year - 2000) / 1000;
  const march =
    2451623.80984 +
    365242.37404 * y +
    0.05169 * y ** 2 -
    0.00411 * y ** 3 -
    0.00057 * y ** 4;
  const september =
    2451810.21715 +
    365242.01767 * y -
    0.11575 * y ** 2 +
    0.00337 * y ** 3 +
    0.00078 * y ** 4;
  const ms = (jde: number) => (jde - 2440587.5) * DAY;
  return [
    { name: 'spring equinox', ms: ms(march) },
    { name: 'autumn equinox', ms: ms(september) },
  ];
}

/** Equinoxes from the year before an instant to the year after. */
export function equinoxesAround(ms: number) {
  const year = new Date(ms).getUTCFullYear();
  return [year - 1, year, year + 1].flatMap(equinoxesOf);
}

/** The green ray showed for a few days on either side of an equinox. */
export const RAY_WINDOW = 3.5 * DAY;

/** The equinox within the ray's window of an instant, if any. */
export function equinoxNear(ms: number) {
  return equinoxesAround(ms).find((e) => Math.abs(e.ms - ms) < RAY_WINDOW);
}

/** The next equinox after an instant. */
export function nextEquinox(ms: number) {
  return equinoxesAround(ms).find((e) => e.ms > ms)!;
}

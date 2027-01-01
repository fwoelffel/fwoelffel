/**
 * Appendix B's next races, kept by hand: Garmin Connect has no API that
 * serves the race calendar (the Personal API answers 404 on it), so this
 * list mirrors its race page. Add a race here when you enter one; past
 * races drop out on their own at the next build. Steps and the meaning of
 * each field: DEVELOPMENT.md, “Updating the races”.
 */
export type Race = {
  name: string;
  /** The race's day, in Strasbourg's calendar. */
  date: string;
  /** In metres. */
  distance: number;
  trail?: boolean;
  /** The season's main race, which leads the countdown. */
  main?: boolean;
};

export const races: Race[] = [
  {
    name: 'Run Rome the Marathon',
    date: '2027-03-14',
    distance: 42_195,
    main: true,
  },
  { name: 'Les Foulées du Schiebenberg', date: '2027-04-24', distance: 20_000 },
  {
    name: 'Marathon du Vignoble d’Alsace',
    date: '2027-05-30',
    distance: 42_195,
  },
  {
    name: 'UTMB 50K Mont-Saint-Michel',
    date: '2027-10-17',
    distance: 50_000,
    trail: true,
  },
];

const day = 86_400_000;
/** The day `now` falls on in Strasbourg, as YYYY-MM-DD. */
export const today = (now: Date) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(now);

/**
 * The races from today on, soonest first, each with the days left; the
 * lead is the main race if one is ahead, else the next one.
 */
export function upcoming(list: Race[], now: Date) {
  const from = Date.parse(today(now));
  const ahead = list
    .map((r) => ({ ...r, days: (Date.parse(r.date) - from) / day }))
    .filter((r) => r.days >= 0)
    .sort((a, b) => a.days - b.days);
  const lead = ahead.find((r) => r.main) ?? ahead[0];
  return { lead, then: ahead.filter((r) => r !== lead) };
}

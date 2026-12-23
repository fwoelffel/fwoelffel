/**
 * Appendix F's game, its rules: pure and deterministic (one seed, one course),
 * so they run the same in the browser (game.ts) and in the test, whose solver
 * plays them (rules.test.ts). Distances are in the drawing's units; heights go
 * up from the ground line; time is counted in ticks of `DT` seconds.
 */
export type Kind =
  'bug' | 'conflict' | 'legacy' | 'prod' | 'meeting' | 'debt' | 'standup';
export type Perk = 'coffee' | 'tokens' | 'review' | 'fake' | 'context';
/** x, bottom, width, height. */
export type Box = [number, number, number, number];
export interface Obstacle {
  kind: Kind;
  x: number;
  w: number;
  hits: Box[];
  /** Where a bug paces. */ bug?: number;
  /** What the C-level did to a meeting. */ twist?: (typeof TWISTS)[number];
}
/** A PR worth `n`, or a bonus or a trap (`perk`, worth none). */
export interface Pr {
  x: number;
  y: number;
  w: number;
  h: number;
  n: number;
  perk?: Perk;
  /** The vibecoder spoils it. */ vibe?: boolean;
}
/** A colleague dropping by, between two distances. */
export interface Visit {
  n: number;
  kind: 'vibe' | 'exec';
  from: number;
  to: number;
}
export interface Course {
  items: Obstacle[];
  prs: Pr[];
  visit?(x: number): Visit | undefined;
  /** Draws the course up to `to`. */ need(to: number): void;
  /** PRs asked for in sprint `k`. */ quota(k: number): number;
}
/** The state of a run. `i` and `j` are the next obstacle and PR; `got` the PR taken in this tick, or -1; `press` the ticks the jump has been held, or -1. */
export interface Run {
  n: number;
  x: number;
  y: number;
  vy: number;
  ground: boolean;
  was: boolean;
  buffer: number;
  coyote: number;
  i: number;
  dead: '' | Kind | 'replaced' | 'quota';
  press: number;
  ai: boolean;
  tokens: number;
  lead: number;
  j: number;
  got: number;
  sprint: number;
  merged: number;
  total: number;
  byAi: number;
  slow: number;
  fog: number;
  guard: boolean;
  bad: boolean;
}

export const DT = 1 / 120,
  JUMP = 430,
  LEAP = 400,
  G_HOLD = 950,
  G = 2000,
  HALF = 7,
  TALL = 40,
  SPRINT = 3000;
export const TAP = 18, // ticks: held longer than that, the AI takes the jump over
  COST = 12,
  BURN = 20, // tokens (of 100): per leap, then per second held
  CREEP = 0.8,
  GAIN = 10,
  CHASE = 12,
  BACK = 10; // robot's lead (of 100): lost per second, per leap, per second held; won per PR by hand
export const COFFEE = 480,
  SLOW = 0.6, // ticks of slowed time, and its pace (applied by the game's clock, not here)
  RECHARGE = 40,
  REVIEW = 30; // tokens and lead won
export const PERKS = ['coffee', 'tokens', 'review'] as const;
export const FOG = 360,
  SIGHT = 0.65; // ticks of hidden scenery, and the seconds of course still in view
export const TRAPS = [
  [1500, 'fake'],
  [3500, 'context'],
] as const; // [unlocked at, trap]
export const speed = (x: number) => Math.min(370, 215 + x * 0.01);
const KINDS: [number, Kind][] = [
  // [unlocked at, kind]
  [0, 'bug'],
  [900, 'conflict'],
  [1500, 'legacy'],
  [2400, 'prod'],
  [3300, 'meeting'],
  [4500, 'debt'],
  [6000, 'standup'],
];
// A bug paces around its spot, by the tick, so every run of a course meets it at the same place.
export const PACE = 14,
  BUG = 16;
export const bugX = (at: number, n: number) =>
  at + PACE * Math.sin(n / 22 + at);
const dice = (a: number) => () => {
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// From sprint 2 on, colleagues drop by at random: who, when and for how long comes from the seed.
// A visit meddles with the course from ENTER units after it starts: the time to ride in and get ahead of the player.
export const ENTER = 650;
function makeVisits(seed: number) {
  const rnd = dice(seed ^ 0x5eed),
    visits: Visit[] = [];
  let end = SPRINT - 200;
  // The last visit started at x, over or not.
  return (x: number) => {
    while (end <= x + 4000) {
      const from = end + 500 + rnd() ** 2 * 5000; // often soon after the last one, sometimes after a long calm
      end = from + ENTER + 700 + rnd() * 800;
      visits.push({
        n: visits.length,
        kind: rnd() < 0.5 ? 'vibe' : 'exec',
        from,
        to: end,
      });
    }
    return visits.findLast((v) => v.from <= x);
  };
}
// The vibecoder rides AHEAD seconds before the player and spoils the green PRs marked `vibe`, unless a review was picked up in the sprint.
export const AHEAD = 0.75,
  turned = (p: Pr, s: Pick<Run, 'x' | 'guard'>) =>
    !!p.vibe && !s.guard && s.x + AHEAD * speed(s.x) >= p.x + p.w / 2;
// The C-level adds, moves or extends meetings (`twist`): settled(it, x) goes from 0 to 1 as the player gets near. Only the drawing waits, the rules use the final place.
export const TWISTS = ['add', 'move', 'extend'] as const;
export const MOVED = 170,
  drop = (v: number) => Math.min(v * 1.05, 300);
export const settled = (it: Obstacle, x: number) => {
  const v = speed(it.x);
  return Math.max(0, Math.min(1, (x - it.x + drop(v)) / (v * 0.2)));
};
// hits: [x, bottom, width, height]
export function obstacle(kind: Kind, x: number, gap: number) {
  const it: Obstacle = { kind, x, w: gap, hits: [] };
  if (kind === 'bug') ((it.w = BUG + 2 * PACE), (it.bug = x + PACE));
  if (kind === 'legacy') ((it.w = 26), (it.hits = [[x, 0, 26, 30]]));
  if (kind === 'prod') ((it.w = 22), (it.hits = [[x, 0, 22, 60]]));
  if (kind === 'debt') ((it.w = 52), (it.hits = [[x, 0, 52, 24]]));
  if (kind === 'meeting') ((it.w = 80), (it.hits = [[x, 50, 80, 900]]));
  if (kind === 'standup')
    ((it.w = 80), (it.hits = [[x, 92, 80, 900]]), (it.bug = x + 32));
  return it;
}
// The first run ever: each thing comes alone, with a line about it. Sprint 1 ends at SPRINT, as in a real course.
export const LESSONS: [number, string][] = [
  [0, 'Bugs ahead. Tap to hop over them.'],
  [900, 'Green PRs: hop into them to merge.'],
  [1520, 'Too high to hop. Hold, and the AI takes over.'],
  [
    2000,
    'That cost tokens, and the AI got closer. Merge by hand to push it back.',
  ],
  [2620, 'You need enough PRs before the dotted line.'],
  [3030, 'Meetings: stay down.'],
  [
    3520,
    'Good things: coffee slows time, coins are tokens, reviews stall the AI.',
  ],
  [
    4360,
    'Leave these alone: a sparkling PR is hallucinated, a pile of pages floods your context.',
  ],
];
export const ONBOARDED = 5080;
export function makeOnboarding(): Course {
  const low = (x: number, n: number, perk?: Perk): Pr => ({
    x: x - 13,
    y: 54,
    w: perk ? 24 : 26,
    h: 18,
    n,
    perk,
  });
  return {
    need() {},
    quota: (k) => (k ? 1 : 4),
    items: (
      [
        ['bug', 480],
        ['bug', 800],
        ['prod', 1850],
        ['meeting', 3280],
        ['bug', 99999],
      ] as [Kind, number][]
    ).map(([k, x]) => obstacle(k, x, 0)),
    prs: [
      low(1180, 1),
      low(1420, 1),
      { x: 1839, y: 112, w: 44, h: 18, n: 3 },
      low(2300, 1),
      low(2520, 1),
      low(3560, 1),
      low(3800, 0, 'coffee'),
      low(4030, 0, 'tokens'),
      low(4260, 0, 'review'),
      low(4660, 0, 'fake'),
      low(4900, 0, 'context'),
    ],
  };
}
// A course is endless: need(x) draws it from the seed up to x, always in the same order.
export function makeCourse(seed: number): Course {
  let end = 350;
  const items: Obstacle[] = [],
    prs: Pr[] = [],
    quotas: number[] = [];
  const rnd = dice(seed),
    visit = makeVisits(seed),
    meddles = (x: number, kind: Visit['kind']) => {
      const v = visit(x);
      return !!v && v.kind === kind && x > v.from + ENTER && x < v.to;
    };
  // Never on a sprint's line, where the count would be unclear.
  const pr = (x: number, y: number, w: number, n: number, perk?: Perk) => {
    if ((x + 60) % SPRINT > 120)
      prs.push({ x: x - w / 2, y, w, h: 18, n, perk });
  };
  const course: Course = {
    items,
    prs,
    visit,
    need(to) {
      while (end < to) {
        const v = speed(end),
          room = v * (0.85 + rnd() * 0.7),
          x = end + room,
          open = KINDS.filter((k) => k[0] <= x),
          twist = meddles(x, 'exec') && rnd() < 0.65,
          kind = twist ? 'meeting' : open[Math.floor(rnd() * open.length)][1];
        const pick = rnd(),
          low = end + room * 0.45,
          soon = visit(low + 500);
        if (soon?.kind === 'vibe' && low < soon.from + 300 && rnd() < 0.4)
          pr(low, 54, 24, 0, 'review');
        else if (pick < 0.65) {
          const n = prs.length;
          pr(low, 54, 26, 1);
          if (prs.length > n && meddles(low, 'vibe')) prs[n].vibe = rnd() < 0.8;
        } else if (pick < 0.83)
          pr(
            end + room * 0.45,
            54,
            24,
            0,
            PERKS[Math.floor(rnd() * PERKS.length)],
          );
        else {
          const t = TRAPS.filter((t) => t[0] <= end);
          if (t.length)
            pr(
              end + room * 0.45,
              54,
              24,
              0,
              t[Math.floor(rnd() * t.length)][1],
            );
        }
        const it = obstacle(
          kind,
          x,
          kind === 'conflict' ? v * (0.25 + rnd() * 0.35) : 0,
        );
        if (twist) {
          it.twist = TWISTS[Math.floor(rnd() * 3)];
          if (it.twist === 'extend') it.w = it.hits[0][2] = 150;
        }
        if (kind !== 'meeting' && kind !== 'standup' && rnd() < 0.5)
          pr(x + it.w / 2, 112, 44, 3);
        items.push(it);
        end = x + it.w;
      }
    },
    // What a sprint asks for: a growing share of the PRs it holds.
    quota(k) {
      course.need((k + 1) * SPRINT + 900);
      if (quotas[k] === undefined) {
        const held = prs.reduce(
          (t, p) =>
            p.x >= k * SPRINT && p.x < (k + 1) * SPRINT && !p.vibe
              ? t + p.n
              : t,
          0,
        );
        quotas[k] = Math.min(
          held,
          Math.max(2, Math.round(held * Math.min(0.55, 0.25 + k * 0.05))),
        );
      }
      return quotas[k];
    },
  };
  return course;
}
export const runner = (): Run => ({
  n: 0,
  x: 0,
  y: 0,
  vy: 0,
  ground: true,
  was: false,
  buffer: 0,
  coyote: 0,
  i: 0,
  dead: '',
  press: -1,
  ai: false,
  tokens: 100,
  lead: 80,
  j: 0,
  got: -1,
  sprint: 0,
  merged: 0,
  total: 0,
  byAi: 0,
  slow: 0,
  fog: 0,
  guard: false,
  bad: false,
});
// One tick. The jump is buffered just before landing and forgiven just after an edge.
export function step(s: Run, held: boolean, course: Course) {
  s.n++;
  s.x += speed(s.x) * DT;
  course.need(s.x + 900);
  s.buffer = held && !s.was ? 12 : Math.max(0, s.buffer - 1);
  s.was = held;
  const { items, prs } = course;
  while (items[s.i].x + items[s.i].w < s.x - HALF) s.i++;
  const it = items[s.i],
    over =
      it.kind === 'conflict' && s.x - HALF > it.x && s.x + HALF < it.x + it.w;
  s.coyote = s.ground ? 7 : Math.max(0, s.coyote - 1);
  if (s.ground && over) s.ground = false;
  if (s.buffer && s.coyote) {
    s.vy = JUMP;
    s.ground = false;
    s.buffer = s.coyote = s.press = 0;
  }
  if (!s.ground) {
    s.press = held && s.press >= 0 ? s.press + 1 : -1;
    if (s.press === TAP && s.tokens >= COST) {
      s.ai = true;
      s.vy = LEAP;
      s.tokens -= COST;
      s.lead -= GAIN;
    }
    const burn = s.ai && s.press > 0 && s.vy > 0 && s.tokens > 0;
    if (burn) {
      s.tokens = Math.max(0, s.tokens - BURN * DT);
      s.lead -= CHASE * DT;
    }
    s.vy -= (burn ? G_HOLD : G) * DT;
    s.y += s.vy * DT;
    if (s.y <= 0 && !over) {
      if (s.y < -10) s.dead = 'conflict';
      else {
        s.y = 0;
        s.vy = 0;
        s.ground = true;
        s.ai = false;
        s.press = -1;
      }
    }
    if (s.y < -60) s.dead = 'conflict';
  }
  s.got = -1;
  s.slow = Math.max(0, s.slow - 1);
  s.fog = Math.max(0, s.fog - 1);
  while (prs[s.j] && prs[s.j].x + prs[s.j].w < s.x - HALF) s.j++;
  const p = prs[s.j];
  if (p && s.x + HALF > p.x && s.y < p.y + p.h && s.y + TALL > p.y) {
    s.got = s.j++;
    s.bad = p.perk === 'fake' || turned(p, s);
    if (s.bad) {
      s.merged = Math.max(0, s.merged - 1);
      s.total = Math.max(0, s.total - 1);
      s.byAi = Math.min(s.byAi, s.total);
    } else {
      s.merged += p.n;
      s.total += p.n;
    }
    if (p.perk === 'coffee') s.slow = COFFEE;
    else if (p.perk === 'tokens') s.tokens = Math.min(100, s.tokens + RECHARGE);
    else if (p.perk === 'review') {
      s.lead = Math.min(100, s.lead + REVIEW);
      s.guard = true;
    } else if (p.perk === 'context') s.fog = FOG;
    else if (s.bad) {
      /* it only took a PR away */
    } else if (s.ai) s.byAi += p.n;
    else s.lead = Math.min(100, s.lead + BACK);
  }
  s.lead -= (CREEP + s.sprint * 0.2) * DT;
  const hits: Box[] = it.bug
    ? [...it.hits, [bugX(it.bug, s.n), 0, BUG, 20]]
    : it.hits;
  if (
    hits.some(
      ([x, b, w, h]) =>
        s.x + HALF > x && s.x - HALF < x + w && s.y < b + h && s.y + TALL > b,
    )
  )
    s.dead = it.kind;
  else if (s.lead <= 0) s.dead = 'replaced';
  else if (s.x >= (s.sprint + 1) * SPRINT) {
    if (s.merged < course.quota(s.sprint)) s.dead = 'quota';
    else {
      s.sprint++;
      s.merged = 0;
      s.tokens = 100;
      s.guard = false;
    }
  }
}

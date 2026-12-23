/**
 * Appendix F's rules, run with `npm test` (node --test). A solver plays whole
 * courses to check the game's dilemma: mixing hand and AI gets through six
 * sprints, either one alone does not. Five courses by default; after a change
 * to the rules, try more: `GAME_COURSES=30 npm test`.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  BUG,
  ENTER,
  LESSONS,
  ONBOARDED,
  SPRINT,
  bugX,
  makeCourse,
  makeOnboarding,
  runner,
  settled,
  speed,
  step,
  turned,
  type Course,
  type Run,
} from './rules.ts';

const SPRINTS = 6;
const WAIT = 6; // ticks between two decisions (50 ms)

/** How far the best run goes with the given holds (ticks): a beam search, keeping the few best states at each decision. */
function solve(
  course: Course,
  holds: number[],
  width = 10,
  goal = SPRINTS * SPRINT,
): Run {
  const at = new Map<number, Run[]>([[0, [runner()]]]);
  let best = runner();
  const value = (s: Run) =>
    s.sprint * 1000 + s.merged * 12 + s.tokens * 0.5 + s.lead;
  for (let n = 0; n < 12000; n += WAIT) {
    const here = at.get(n);
    if (!here) continue;
    at.delete(n);
    const kept = new Set(
      here.sort((a, b) => value(b) - value(a)).slice(0, width),
    );
    // And the best of each gauge, so that none is starved.
    kept.add(here.reduce((a, b) => (b.lead > a.lead ? b : a)));
    kept.add(here.reduce((a, b) => (b.merged > a.merged ? b : a)));
    for (const s of kept) {
      if (s.x > best.x) best = s;
      if (s.x >= goal) return best;
      for (const hold of holds) {
        const next = { ...s };
        let k = 0;
        do step(next, k < hold, course);
        while (!next.dead && (++k < WAIT || !next.ground || next.n % WAIT));
        if (!next.dead) at.set(next.n, [...(at.get(next.n) ?? []), next]);
      }
    }
  }
  return best;
}

test('a course needs both the hand and the AI', () => {
  const count = Number(process.env.GAME_COURSES) || 5;
  for (let i = 0; i < count; i++) {
    const seed = 20261224 + i * 7919;
    const play = (holds: number[], width: number) =>
      solve(makeCourse(seed), holds, width).sprint;
    // A narrow search can miss the way: look wider before calling a course lost.
    const mixed =
      play([0, 2, 20, 34, 60], 10) >= SPRINTS ||
      play([0, 2, 20, 27, 34, 46, 60], 60) >= SPRINTS;
    assert(mixed, `course ${seed} cannot be won`);
    assert(play([0, 2], 4) < SPRINTS, `course ${seed} does not need the AI`);
    assert(
      play([0, 20, 34, 60], 6) < SPRINTS,
      `course ${seed} does not need the hand`,
    );
  }
});

test('the onboarding can be finished, and needs the AI', () => {
  const sorted = (list: { x: number; w: number }[]) =>
    list.every((p, i) => !i || list[i - 1]!.x + list[i - 1]!.w < p.x);
  const course = makeOnboarding();
  assert(sorted(course.items) && sorted(course.prs));
  assert(LESSONS.every(([x], i) => !i || LESSONS[i - 1]![0] < x));
  assert(solve(course, [0, 2, 20, 34], 10, ONBOARDED).x >= ONBOARDED);
  assert(solve(course, [0, 2], 10, ONBOARDED).x < 1900);
});

test('each bonus or trap does its one thing, and is no PR', () => {
  for (const [perk, gauge, from, to] of [
    ['coffee', 'slow', 0, 480],
    ['tokens', 'tokens', 50, 90],
    ['tokens', 'tokens', 80, 100],
    ['review', 'lead', 40, 70],
    ['context', 'fog', 0, 360],
    ['fake', 'merged', 3, 2],
    ['fake', 'merged', 0, 0],
  ] as const) {
    const s = { ...runner(), [gauge]: from };
    step(s, false, {
      items: [{ kind: 'bug', x: 9999, w: 0, hits: [] }],
      prs: [{ x: 0, y: 0, w: 24, h: 18, n: 0, perk }],
      need() {},
      quota: () => 0,
    });
    assert.equal(Math.round(s[gauge]), to, perk);
    assert.equal(s.total, 0);
  }
});

test('a bug paces, inside the span its course keeps for it', () => {
  const course = makeCourse(1);
  course.need(20000);
  for (const { bug, x, w } of course.items) {
    if (!bug) continue;
    const xs = Array.from({ length: 200 }, (_, n) => bugX(bug, n));
    assert(Math.min(...xs) >= x && Math.max(...xs) + BUG <= x + w);
    assert(Math.max(...xs) - Math.min(...xs) > 20);
  }
});

test('colleagues change the course in view, and early enough', () => {
  const seen = { add: 0, move: 0, extend: 0, vibe: 0 };
  for (let seed = 20261223; seed < 20261253; seed++) {
    const course = makeCourse(seed);
    course.need(40000);
    assert.equal(course.visit!(SPRINT), undefined);
    for (const it of course.items) {
      if (!it.twist) continue;
      seen[it.twist]++;
      const visit = course.visit!(it.x)!;
      assert.equal(visit.kind, 'exec');
      assert(visit.from + ENTER < it.x);
      // In place half a second before the player, and never moved off screen.
      assert.equal(settled(it, it.x - 7 - speed(it.x) * 0.5), 1);
      assert.equal(settled(it, it.x - 355), 0);
    }
    for (const p of course.prs) {
      if (!p.vibe) continue;
      seen.vibe++;
      const near = { x: p.x - 7 - speed(p.x) * 0.6, guard: false };
      assert(turned(p, near) && !turned(p, { ...near, guard: true }));
      assert(!turned(p, { x: p.x - 330, guard: false }));
    }
  }
  assert(Object.values(seen).every((n) => n > 5));
});

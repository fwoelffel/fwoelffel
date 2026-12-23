/**
 * Appendix F's game, running: it draws the rules' state (rules.ts) with the
 * drawings (art.ts) in the dialog of src/components/Game.astro, and reads one
 * button. Loaded on the first press on Play only (src/scripts/play.ts).
 *
 * Inside the dialog, `data-k` names what the script fills or moves. Frames run
 * only during a run: waiting, paused or closed, nothing is computed.
 */
import {
  AHEAD,
  BUG,
  COFFEE,
  COST,
  DT,
  ENTER,
  LESSONS,
  MOVED,
  ONBOARDED,
  SIGHT,
  SLOW,
  SPRINT,
  bugX,
  drop,
  makeCourse,
  makeOnboarding,
  runner,
  settled,
  speed,
  step,
  turned,
  type Course,
  type Pr,
  type Run,
} from './rules';
import { CREW, HELLO, SAID, art, bend, perks, prArt, scene, sign } from './art';

const WHY: Record<Exclude<Run['dead'], ''>, string> = {
  bug: 'Stopped by a bug',
  conflict: 'Lost in a merge conflict',
  legacy: 'Tripped on legacy code',
  prod: 'Production is down',
  debt: 'Buried in tech debt',
  meeting: 'Stuck in a meeting',
  standup: 'The stand-up ran over',
  replaced: 'Replaced by the AI',
  quota: 'Not enough PRs',
};
const HOW = 'Tap to hop, hold for the AI.';
const HERO = 125; // where the player stands, from the left edge
const VIEW = 480; // least width in view
const GROUND = 0.76; // the ground line, down the height
const KEYS = [' ', 'ArrowUp', 'Enter'];
const KNOWN = 'human-in-the-loop:onboarded';

// Private browsing may refuse storage: the game then forgets, and goes on.
const memory = {
  get(k: string) {
    try {
      return Number(localStorage.getItem(k)) || 0;
    } catch {
      return 0;
    }
  },
  set(k: string, v: number) {
    try {
      localStorage.setItem(k, String(v));
    } catch {
      /* not kept */
    }
  },
};
const set = (e: Element, o: Record<string, string | number>) => {
  for (const k in o) e.setAttribute(k, String(o[k]));
};
const svgEl = (
  tag: string,
  o: Record<string, string | number>,
  text?: string,
) => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  set(e, o);
  if (text) e.textContent = text;
  return e;
};
const gone = (e: Element) =>
  e.addEventListener('animationend', () => e.remove());

let open: (() => void) | undefined;
/** Opens the game in its dialog, set up on the first call. */
export function openGame(dialog: HTMLDialogElement) {
  open ??= mount(dialog);
  open();
}

function mount(dialog: HTMLDialogElement) {
  const svg = dialog.querySelector<SVGSVGElement>('.board svg')!;
  svg.innerHTML = scene;
  const parts = new Map<string, HTMLElement>();
  for (const e of dialog.querySelectorAll<HTMLElement>('[data-k]'))
    parts.set(e.dataset.k!, e);
  const $ = (k: string) => parts.get(k)!;
  const prEl = (i: number) =>
    $('prs').querySelector<SVGElement>(`[data-pr="${i}"]`);
  const show = (k: string, on: boolean) => $(k).toggleAttribute('hidden', !on);
  const board = $('board');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  let custom = 0; // a seed asked for by hand; 0 plays the day's
  let seed = 0,
    date = '',
    key = '',
    best = 0;
  let s: Run, course: Course;
  let phase: 'ready' | 'run' | 'pause' | 'over' = 'ready';
  let held = false,
    tapped = false,
    last = 0,
    left = 0,
    overAt = -1e9;
  let trail: [number, number, boolean][] = [];
  let drawn = 0,
    drawnPrs = 0,
    gate = 0;
  let W = VIEW,
    H = 300;
  let intro = false,
    lesson = -1,
    saves: Run[] = [];
  let purse = 100,
    gulp = 0;
  let cents: {
    e: Element;
    from: number;
    last: number;
    x: number;
    dx: number;
    up: number;
    spin: number;
  }[] = [];
  let maw: [number, number] = [0, 0];
  let cast = '';

  const enter = (to: typeof phase) => {
    phase = to;
    board.dataset.phase = to;
  };

  const wipe = () => {
    trail = [];
    drawn = drawnPrs = gate = 0;
    for (const g of ['items', 'prs', 'gates', 'lit', 'fx', 'cents'])
      $(g).replaceChildren();
    cents = [];
    gulp = 0;
  };

  function newRun() {
    const d = new Date();
    seed =
      custom ||
      d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    date = d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    key = `human-in-the-loop:${seed}`;
    best = memory.get(key);
    course = intro ? makeOnboarding() : makeCourse(seed);
    s = runner();
    lesson = -1;
    saves = [];
    wipe();
    $('intro').textContent = intro ? 'Skip onboarding' : 'Onboarding';
    $('best').textContent = String(best);
    $('bestOf').textContent = custom ? 'Seed best' : 'Best today';
    $('seed').textContent = String(seed);
    $('seedOf').textContent = custom
      ? 'drawn at random'
      : 'today’s, the same for everyone';
    show('reseed', !intro);
    show('today', !intro);
    $('today').toggleAttribute('data-off', !custom);
  }

  // Bugs are side on, facing the way they walk, on six busy legs.
  function drawBugs() {
    for (const e of $('items').querySelectorAll<SVGElement>('[data-bug]')) {
      const at = Number(e.dataset.bug),
        x = bugX(at, s.n),
        back = Math.cos(s.n / 22 + at) < 0,
        k = Math.sin(s.n / 3) * 2.5;
      set(e, {
        transform: back
          ? `translate(${x + BUG} 0) scale(-1 1)`
          : `translate(${x} 0)`,
      });
      set(e.firstElementChild!, {
        d: `M3 -5L${-1 + k} -4L${-1.5 + k} 0M8 -5L${9 - k} -3.5L${8 - k} 0M13 -5L${15 + k} -4L${15.5 + k} 0M17 -13L${18 + k * 0.4} -18l3 -2M19 -13L${22 + k * 0.4} -17l3 0`,
      });
      set(e.lastElementChild!, {
        transform: `translate(0 ${-Math.abs(k) * 0.4})`,
      });
    }
  }

  // The visiting colleague rides ahead of the player: right over what is about to change.
  function drawCrew() {
    const visit = course.visit?.(s.x),
      here = !!visit && s.x < visit.to + 450;
    show('crew', here);
    for (const e of $('items').querySelectorAll<SVGElement>('[data-twist]')) {
      const it = course.items[Number(e.dataset.twist)]!,
        p = settled(it, s.x),
        q = 1 - p;
      if (it.twist === 'extend') {
        const w = String(Math.round(80 + (it.w - 80) * p));
        if (e.dataset.w !== w) {
          e.dataset.w = w;
          e.innerHTML = sign(it.x, Number(w), 50, 'Meeting');
        }
      } else
        set(e, {
          transform:
            it.twist === 'add'
              ? `translate(0 ${-400 * q * q})`
              : `translate(${MOVED * q} 0)`,
        });
    }
    // Only the PRs on screen have an element to change.
    for (const e of $('prs').querySelectorAll<SVGElement>('[data-vibe]')) {
      const p = course.prs[Number(e.dataset.pr)]!,
        bad = turned(p, s);
      if ((e.dataset.vibe === 'bad') === bad) continue;
      e.dataset.vibe = bad ? 'bad' : '';
      e.innerHTML = bad
        ? `<g transform="translate(${p.x + 1} ${-p.y - p.h})">${perks.fake.art}</g>`
        : prArt(p);
      if (bad) light(p.x + p.w / 2, -p.y - 9, 42, 'bad');
    }
    if (!visit || !here) return;
    const { kind, from, to, n } = visit,
      v = speed(s.x),
      at = s.x - from;
    const lead = kind === 'vibe' ? AHEAD * v : drop(v),
      t = Math.min(1, at / (v * 0.9)),
      out = Math.max(0, s.x - to + lead) * 1.6;
    const pick = (l: string[], i: number) => l[i % l.length]!;
    const next = course.items.findIndex((i) => i.twist && i.x + 60 > s.x),
      it = course.items[next];
    const text =
      kind === 'vibe' && s.guard
        ? pick(SAID.guard, n)
        : it?.twist && settled(it, s.x + v * 0.35)
          ? pick(SAID[it.twist], next)
          : kind === 'vibe' && at > ENTER - lead
            ? pick(SAID.vibe, n * 2 + Math.floor(at / 800))
            : pick(HELLO[kind], n);
    const x = s.x - 160 + (lead + 160) * t * (2 - t) + out;
    const y =
      (kind === 'vibe' ? -20 : Math.max(-128, 90 - H * GROUND)) +
      (calm.matches ? 0 : Math.sin(s.n / 14) * 3);
    if (cast !== kind + text) {
      cast = kind + text;
      const w = text.length * 7.2 + 16,
        up = kind === 'vibe' ? 88 : 82;
      $('crew').innerHTML =
        `<g class="cast">${CREW[kind]}</g><rect class="bubble" x="${-w / 2 - 40}" y="${-up}" width="${w}" height="22" rx="8"/><text class="talk" x="-40" y="${15 - up}">${text}</text>`;
    }
    set($('crew'), { transform: `translate(${x} ${y})` });
  }

  const pose = (k: string, d: string, x: number, y: number, a = 0) => {
    const [outline, cloth, end] = $(k).children;
    set(outline!, { d });
    set(cloth!, { d });
    if (end) set(end, { transform: `translate(${x} ${y}) rotate(${a})` });
  };
  function drawHero() {
    const f = s.x / 13,
      idle = phase === 'ready',
      air = !s.ground,
      cool = s.ai && !s.dead;
    const bob = idle || air ? 0 : Math.abs(Math.cos(f)) * 2;
    const foot = (o: number): [number, number, number] =>
      idle
        ? [o ? 4 : -4, -3, 0]
        : air
          ? o
            ? [7, -6, -10]
            : [-9, -5, 35]
          : [
              Math.sin(f + o) * 9,
              -3 - Math.max(0, Math.cos(f + o)) * 6,
              Math.max(0, Math.cos(f + o)) * 30,
            ];
    for (const [k, o] of [
      ['leg1', Math.PI],
      ['leg2', 0],
    ] as const) {
      const [x, y, a] = foot(o);
      pose(k, bend(o ? 1.5 : -1.5, -12 - bob, x, y, 7.2, 1), x, y + 0.5, a);
    }
    set($('torso'), { transform: `translate(0 ${-bob})` });
    // Types while running, throws the arms up in a jump, and flies like a superhero once the AI has the controls.
    const type = Math.sin(s.n / 4) * 1.2;
    const front: [number, number] = cool
      ? [17, -31]
      : air
        ? [13, -30]
        : [13, -19 - bob + type];
    const rear: [number, number] =
      air && !cool ? [-10, -32] : [15, -19 - bob - type];
    pose('arm2', bend(-1, -23 - bob, ...front, 8.5, -1), ...front);
    pose('arm1', bend(1, -23 - bob, ...rear, 8.5, -1), ...rear);
    show('laptop', !air);
    show('pack', s.ai);
    show('jet', s.ai && s.vy > 0);
    const scared = !cool && (s.lead < 30 || s.tokens < COST),
      look = scared ? -1 : 0.8,
      blink = s.n % 400 > 388;
    $('head').classList.toggle('cool', cool);
    show('sweat', scared || !!s.dead);
    set($('pupils'), {
      d: s.dead
        ? 'M1.500 -35l2 2m0 -2l-2 2M8 -35l2 2m0 -2l-2 2'
        : blink
          ? 'M1.500 -34h2M8 -34h2'
          : `M${2.5 + look} -34h.01M${9 + look} -34h.01`,
      'stroke-width': s.dead || blink ? 1.4 : 2.6,
    });
    set($('brows'), {
      d:
        scared || s.dead
          ? 'M.5 -39.500l3.500 -1.500M7.500 -41l3.500 1.500'
          : cool
            ? 'M0 -40l4 1M7.500 -39l3.500 -1'
            : 'M.5 -39.500q2 -1.500 4 0M7.500 -39.500q1.500 -1.500 3.500 0',
    });
    set($('lips'), {
      d: s.dead
        ? 'M3 -28q2 -2 4.500 0'
        : scared
          ? 'M4.500 -28.500q1.500 -1 2 0t-2 0'
          : cool
            ? 'M2.500 -29q4 2.500 7 -.5q-1.500 3.500 -4.500 3z'
            : 'M3 -29q3 2 5.500 0',
    });
  }

  // Spent tokens fly out of the gauge as small coins, one for every two, and the robot sucks them in.
  function drawTokens() {
    const w = Math.max(0, s.tokens * 0.27);
    set($('juice'), { width: w });
    if (s.tokens > purse || phase !== 'run' || calm.matches) purse = s.tokens;
    for (; purse - s.tokens >= 2; purse -= 2) {
      const e = svgEl('g', { class: 'cent' });
      e.innerHTML =
        '<circle class="o token" r="5.2"/><path class="bolt" d="M1 -3.600l-3.300 4.100h1.900l-.6 3.100l3.300 -4.100h-1.900z"/>';
      $('cents').append(e);
      cents.push({
        e,
        from: s.n,
        last: 80 + Math.random() * 45,
        x: w - 13.5,
        dx: Math.random() * 80 - 25,
        up: 15 + Math.random() * 38,
        spin: 0.2 + Math.random() * 0.15,
      });
    }
    gulp *= 0.86;
    // First a toss around the player, then a pull that takes over, down to the robot's mouth.
    cents = cents.filter((c) => {
      const t = (s.n - c.from) / c.last;
      if (t >= 1) {
        c.e.remove();
        gulp = 1;
        return false;
      }
      const out = 1 - (1 - t) ** 3,
        pull = t ** 3,
        k = 1 - 0.6 * pull;
      const x = s.x + c.x + c.dx * out,
        y = -s.y - 57 - c.up * out;
      set(c.e, {
        transform: `translate(${x + (maw[0] - x) * pull} ${y + (maw[1] - y) * pull}) scale(${k * Math.cos((s.n - c.from) * c.spin)} ${k})`,
      });
      return true;
    });
  }

  // The robot hovers behind, as far as the lead left, and turns nasty as it gains: m goes from 0 (far, friendly) to 1 (here).
  function drawRobot(cam: number) {
    const lead = Math.max(0, s.lead),
      m = Math.max(0, 1 - lead / 80),
      near = Math.max(0, m - 0.45) / 0.55;
    const shake = calm.matches ? 0 : near * Math.sin(s.n * 0.9) * 2.5,
      k = (0.8 + m * 0.9) * (1 + gulp * 0.16),
      reach = near * 26,
      lid = m * 5;
    const x = s.x - 24 - lead * 1.1 + shake,
      y = -14 - Math.sin(s.x / 40) * 4 + near * 8;
    const fed = cents.some((c) => s.n - c.from > c.last * 0.6);
    maw = [x + 2 * k, y - 12 * k];
    set($('robot'), { transform: `translate(${x} ${y}) scale(${k})` });
    $('robot').style.setProperty('--m', String(m));
    set($('eyes'), {
      d: `M-7 -23L0 ${-23 + lid}V-17H-7zM4 ${-23 + lid}L11 -23V-17H4z`,
    });
    set($('mouth'), {
      class: m > 0.62 ? 'teeth' : '',
      d:
        m > 0.62
          ? 'M-8 -14l2.500 4l2.500 -4l2.500 4l2.500 -4l2.500 4l2.500 -4l2.500 4l2.500 -4z'
          : fed
            ? 'M-3 -12.500a5 3.500 0 1 0 10 0a5 3.500 0 1 0 -10 0z'
            : m > 0.4
              ? 'M-4 -12h12'
              : 'M-4 -13q6 4 12 0',
    });
    set($('claws'), {
      d: near
        ? `M15 -22h${reach}m7 -6l-7 6l7 6M15 -9h${reach * 0.8}m7 -6l-7 6l7 6`
        : '',
    });
    set($('danger'), { x: cam, opacity: near });
  }

  // The rules' own source, as on the landing page: a faint listing that lights up by whole characters.
  const CW = 8,
    CH = 16,
    COLS = 60,
    ROWS = 20;
  const listing = dialog.dataset.listing!;
  const charAt = (c: number, l: number) =>
    listing[
      (((l % ROWS) + ROWS) % ROWS) * COLS + (((c % COLS) + COLS) % COLS)
    ] ?? ' ';
  for (let l = 0; l < ROWS; l++)
    svg
      .querySelector('#game-listing')!
      .append(
        svgEl(
          'text',
          { x: 0, y: l * CH + 12, textLength: COLS * CW },
          listing.slice(l * COLS, l * COLS + COLS),
        ),
      );
  const GLYPHS = '{}[]()<>=+*/&|!?;:#$%01',
    glyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]!;
  // Lights the code around a point in rings, from the middle out: scrambled first, then the real characters.
  function light(x: number, y: number, r: number, kind = '') {
    const c0 = Math.floor((x - r) / CW),
      c1 = Math.ceil((x + r) / CW);
    const rings = [0, 1, 2].map((i) => {
      const g = svgEl('g', { class: `lit ${kind}` });
      g.style.animationDelay = `${i * 70}ms`;
      return { g, rows: [] as [Element, string][] };
    });
    for (
      let l = Math.floor((y - r) / CH);
      l <= Math.min(-1, (y + r) / CH);
      l++
    ) {
      const real = ['', '', ''];
      // Each character belongs to one ring at most; the noise makes the edges ragged.
      for (let c = c0; c < c1; c++) {
        const d = Math.max(
          0,
          Math.hypot((c + 0.5) * CW - x, (l + 0.5) * CH - y) / r +
            (Math.random() - 0.5) * 0.25,
        );
        for (let i = 0; i < 3; i++)
          real[i] += Math.floor(d * 3) === i ? charAt(c, l) : ' ';
      }
      real.forEach((row, i) => {
        const t = row.trim();
        if (!t) return;
        const e = svgEl(
          'text',
          {
            x: (c0 + row.search(/\S/)) * CW,
            y: l * CH + 12,
            textLength: t.length * CW,
          },
          t,
        );
        rings[i]!.rows.push([e, t]);
        rings[i]!.g.append(e);
      });
    }
    rings.forEach(({ g, rows }, i) => {
      $('lit').append(g);
      gone(g);
      if (calm.matches) return;
      let n = 0;
      const scramble = () => {
        for (const [e, t] of rows)
          e.textContent = n < 6 + i ? t.replace(/\S/g, glyph) : t;
        if (n++ < 6 + i) setTimeout(scramble, 55);
      };
      scramble();
    });
  }
  function leap() {
    light(s.x, -s.y - 20, 56, 'it');
    if (calm.matches) return;
    const e = svgEl('circle', { class: 'ring', cx: s.x, cy: -s.y - 18, r: 60 });
    $('fx').append(e);
    gone(e);
  }
  // Characters blown out of the jet for as long as it burns.
  function exhaust() {
    if (calm.matches || Math.random() > 0.7) return;
    const e = svgEl(
      'text',
      { class: 'bit', x: s.x - 12, y: -s.y + 4 },
      glyph(),
    );
    e.style.setProperty('--dy', `${Math.random() * 44 - 6}px`);
    $('fx').append(e);
    gone(e);
  }

  const add = (g: string, end: number, html: string) =>
    $(g).insertAdjacentHTML('beforeend', `<g data-end="${end}">${html}</g>`);
  function draw() {
    const cam = s.x - HERO;
    set($('world'), { transform: `translate(${-cam} ${H * GROUND})` });
    for (const k of ['bg', 'code', 'floor']) set($(k), { x: cam, width: W });
    set($('top'), { d: `M${cam} 0h${W}` });
    course.need(cam + W + 100);
    for (; drawn < course.items.length; drawn++) {
      const it = course.items[drawn]!;
      add('items', it.x + it.w, art[it.kind](it, drawn));
    }
    for (; drawnPrs < course.prs.length; drawnPrs++) {
      const p = course.prs[drawnPrs]!;
      if (drawnPrs < s.j) continue;
      add(
        'prs',
        p.x + p.w,
        p.perk
          ? `<g data-pr="${drawnPrs}" transform="translate(${p.x} ${-p.y - p.h})">${perks[p.perk].art}</g>`
          : `<g data-pr="${drawnPrs}"${p.vibe ? ' data-vibe=""' : ''}>${prArt(p)}</g>`,
      );
    }
    for (; gate * SPRINT < cam + W; gate++)
      if (gate)
        add(
          'gates',
          gate * SPRINT + 90,
          `<path class="gate" d="M${gate * SPRINT} 0V-900"/><text class="t" x="${gate * SPRINT + 6}" y="-150">Sprint ${gate + 1}</text>`,
        );
    for (const k of ['items', 'prs', 'gates'])
      for (
        let e;
        (e = $(k).firstElementChild as SVGElement | null) &&
        Number(e.dataset.end) < cam - 30;
      )
        e.remove();
    drawHero();
    const lying = s.dead && !['replaced', 'quota', 'conflict'].includes(s.dead);
    set($('hero'), {
      transform: `translate(${s.x} ${-s.y}) rotate(${lying ? -75 : s.ground ? 0 : Math.max(-12, Math.min(16, -s.vy / 28))})`,
    });
    set($('bat'), {
      transform: `translate(${s.x} ${-s.y})`,
      class: s.tokens < COST ? 'low' : '',
    });
    set($('caf'), { width: (s.slow / COFFEE) * 30 });
    const wall = s.x + speed(s.x) * SIGHT;
    set($('fog'), { x: wall, width: s.fog ? Math.max(0, cam + W - wall) : 0 });
    drawBugs();
    drawCrew();
    drawRobot(cam);
    drawTokens();
    show('guard', s.guard);
    const flown = s.ai && !s.dead;
    show('aura', flown);
    board.classList.toggle('leap', flown);
    while (trail[0] && trail[0][0] < cam - 20) trail.shift();
    // One line for the hand, one for the AI: each lifts the pen where the other draws.
    for (const [k, ai] of [
      ['trail', false],
      ['trailAi', true],
    ] as const) {
      let d = '',
        pen = 'M';
      for (const p of trail) {
        if (p[2] === ai) {
          d += `${pen}${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
          pen = 'L';
        } else pen = 'M';
      }
      set($(k), { d });
    }
    $('sprint').textContent = `Sprint ${s.sprint + 1}`;
    $('quota').textContent = `${s.merged}/${course.quota(s.sprint)} PRs`;
    $('total').textContent = String(s.total);
  }

  const taken = (p: Pr, e: SVGElement) => {
    if (p.n || s.bad)
      light(
        p.x + p.w / 2,
        -p.y - 9,
        s.bad ? 60 : p.n > 1 ? 130 : 85,
        s.bad ? 'bad' : s.ai ? 'it' : '',
      );
    const said = s.bad ? 'fake' : p.perk;
    if (!said) return e.remove();
    delete e.dataset.vibe; // no longer the vibecoder's to redraw
    set(e, { transform: `translate(${p.x} ${-p.y - p.h})` });
    e.innerHTML = `<text class="said" x="12" y="-22">${perks[said].said}</text>`;
  };
  const panel = (big: string, small: string) => {
    show('panel', !!(big || small));
    show('big', !!big);
    $('big').textContent = big;
    $('small').textContent = small;
  };
  const report = () =>
    `${s.total} PR${s.total === 1 ? '' : 's'} merged, ${s.total ? Math.round((s.byAi / s.total) * 100) : 0}% with AI, sprint ${s.sprint + 1}`;

  function frame(now: number) {
    if (phase !== 'run') return;
    left +=
      (Math.min(50, Math.max(0, now - last)) / 1000) *
      (s.slow ? SLOW : 1) *
      (intro ? 0.8 : 1);
    last = now;
    while (left >= DT && !s.dead) {
      left -= DT;
      const flown = s.ai;
      step(s, held || tapped, course);
      tapped = false;
      if (s.ai && !flown) leap();
      const e = s.got >= 0 && prEl(s.got);
      if (e) taken(course.prs[s.got]!, e);
    }
    if (s.ai && s.vy > 0) exhaust();
    trail.push([s.x, -s.y - 14, s.ai]);
    if (intro) teach();
    if (phase !== 'run') return;
    if (s.dead) over();
    draw();
    requestAnimationFrame(frame);
  }
  function run() {
    enter('run');
    left = 0;
    last = performance.now();
    panel('', intro ? LESSONS[Math.max(0, lesson)]![1] : '');
    for (const k of ['copy', 'reseed', 'today']) show(k, false);
    show('intro', intro);
    requestAnimationFrame(frame);
  }
  function over() {
    if (!s.dead) return;
    enter('over');
    overAt = performance.now();
    held = false;
    const record = s.total > best;
    if (record) {
      best = s.total;
      memory.set(key, best);
      $('best').textContent = String(best);
    }
    panel(
      WHY[s.dead],
      `${report()}${record ? ': new best' : ''}. Press to run again.`,
    );
    $('copy').textContent = 'Copy';
    for (const k of ['copy', 'intro', 'reseed', 'today']) show(k, true);
  }
  // Follows the lessons; a mistake goes back to the start of the lesson, a missed quota to the first PRs.
  function teach() {
    if (s.dead) {
      const why = WHY[s.dead];
      if (s.dead === 'quota') lesson = 1;
      s = { ...saves[lesson]! };
      held = tapped = false;
      wipe();
      return panel('', `${why}. ${LESSONS[lesson]![1]}`);
    }
    const next = LESSONS[lesson + 1];
    if (next && s.ground && s.x >= next[0]) {
      saves[++lesson] = { ...s };
      panel('', next[1]);
    }
    if (s.x >= ONBOARDED)
      onboarded('You are onboarded', `${HOW} This run counts. Press to start.`);
  }
  /** A new run, waiting for the first press. */
  function ready(title: string, text = `${HOW} Press to start.`) {
    enter('ready');
    held = false;
    newRun();
    draw();
    show('copy', false);
    show('intro', true);
    panel(title, text);
  }
  function onboarded(title: string, text?: string) {
    intro = false;
    memory.set(KNOWN, 1);
    overAt = performance.now();
    ready(title, text);
  }
  function pause() {
    if (phase !== 'run') return;
    enter('pause');
    held = false;
    panel('Paused', 'Press to go on.');
  }
  function press() {
    if (phase === 'run') {
      held = tapped = true;
      return;
    }
    if (performance.now() - overAt < 450) return; // no restart on the press that came too late
    if (phase === 'over') {
      newRun();
      draw();
    }
    run();
  }

  board.addEventListener('pointerdown', (e) => {
    if (e.isPrimary && !e.button) press();
  });
  board.addEventListener('contextmenu', (e) => e.preventDefault());
  for (const type of ['pointerup', 'pointercancel'])
    addEventListener(type, () => {
      held = false;
    });
  addEventListener('keydown', (e) => {
    if (!dialog.open) return;
    if (e.key === 'Escape' && phase === 'run') {
      e.preventDefault(); // pauses first; once paused, Escape closes the dialog
      return pause();
    }
    if (!KEYS.includes(e.key) || e.metaKey || e.ctrlKey || e.altKey) return;
    const button = (e.target as Element).closest?.('button');
    if (button && button !== board) return;
    e.preventDefault();
    if (!e.repeat) press();
  });
  addEventListener('keyup', (e) => {
    if (KEYS.includes(e.key)) held = false;
  });
  addEventListener('blur', pause);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  dialog.addEventListener('close', pause);

  $('close').addEventListener('click', () => dialog.close());
  $('intro').addEventListener('click', () => {
    board.focus({ preventScroll: true });
    if (intro) return onboarded('Keep your job');
    intro = true;
    ready('');
    run();
  });
  const reseed = (to: number, title: string) => {
    custom = to;
    board.focus({ preventScroll: true });
    ready(title);
  };
  // Six digits, so that it never passes for a day's.
  $('reseed').addEventListener('click', () =>
    reseed(1e5 + Math.floor(Math.random() * 9e5), 'New course'),
  );
  $('today').addEventListener('click', () => reseed(0, 'Keep your job'));
  $('copy').addEventListener('click', async () => {
    if (!s.dead) return;
    const text = `Human in the loop, ${custom ? '' : `${date}, `}seed ${seed}\n${WHY[s.dead]}: ${report()}`;
    try {
      await navigator.clipboard.writeText(text);
      $('copy').textContent = 'Copied';
    } catch {
      $('small').textContent = text;
    }
  });

  // shortcut: at least 480 units in view, but a wide, short screen sees further ahead; letterbox it before comparing scores online.
  new ResizeObserver(() => {
    const r = svg.getBoundingClientRect();
    if (!r.height) return; // closed
    H = Math.max(250, (VIEW * r.height) / r.width);
    W = (H * r.width) / r.height;
    set(svg, { viewBox: `0 0 ${W} ${H}` });
    draw();
  }).observe(board);

  intro = !memory.get(KNOWN);
  ready(
    'Keep your job',
    intro
      ? 'You are a developer. Merge PRs, mind your tokens, and don’t let the AI replace you. Press to start.'
      : undefined,
  );
  return () => {
    if (!dialog.open) dialog.showModal();
  };
}

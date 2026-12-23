/**
 * Appendix F's game, its drawings: SVG markup only, no DOM, so the page also
 * draws its cover with them at build time (src/components/GameCover.astro).
 * Coloured by src/styles/game.css. Parts the game moves carry a `data-k`.
 */
import {
  RECHARGE,
  type Kind,
  type Obstacle,
  type Perk,
  type Pr,
  type Visit,
} from './rules.ts';

/** A limb held still: its path, then where its end goes (x, y, angle). */
type Limb = [string, number, number, number?];
const bones = (l?: Limb) => `<path d="${l?.[0] ?? ''}"/>`.repeat(2);
const at = (l?: Limb) =>
  l ? ` transform="translate(${l[1]} ${l[2]}) rotate(${l[3] ?? 0})"` : '';
/** The player, flown by the AI when a still pose is given; the game poses it otherwise. */
export const hero = (p?: {
  arm1: Limb;
  arm2: Limb;
  leg1: Limb;
  leg2: Limb;
  brows: string;
  lips: string;
}) => `<g data-k="hero"><circle data-k="aura" cy="-20" r="46" fill="url(#game-halo)"/>
<g data-k="arm1" class="limb hood far">${bones(p?.arm1)}</g>
<g data-k="leg1" class="limb jean far">${bones(p?.leg1)}<g${at(p?.leg1)}><path class="o white" style="stroke-width:1.8" d="M-3.500 -3h5.500q5 .5 5.500 5.500h-11z"/></g></g>
<g data-k="leg2" class="limb jean">${bones(p?.leg2)}<g${at(p?.leg2)}><path class="o white" style="stroke-width:1.8" d="M-3.500 -3h5.500q5 .5 5.500 5.500h-11z"/></g></g>
<g data-k="torso">
<g data-k="pack"><g data-k="jet"><path class="o flame" d="M-17 -13h8l-4 17z"/><path class="core" d="M-15 -12h4l-2 8z"/></g><rect class="o" x="-17" y="-28" width="9" height="16" rx="3" fill="var(--ai)"/><path class="shine" d="M-15 -25h2v9h-2z"/></g>
<path class="o hood" d="M-7.500 -23q0 -4 4 -4h6.500q4 0 4.500 4l1 10q0 2.500 -2.500 2.500h-11.500q-2.500 0 -2.500 -2.500z"/><path class="shade" d="M-7 -14h14.500l.5 1.500q0 1.500 -2 1.500h-11.500q-1.500 0 -1.500 -1.500zM-6.500 -23q0 -3 3 -3l-.5 12h-3z"/>
<path class="o hood" d="M-10 -27q-1 -4.500 4 -5h8l1 5q-3 3 -7 2.500q-5 0 -6 -2.500z"/>
<path class="fine" stroke="#fff" d="M3 -24v4M6 -24v3"/>
<g data-k="head"${p ? ' class="cool"' : ''}>
<path class="o skin" d="M-9 -36q0 -8.500 9.500 -8.500t9.500 8.500v3q0 7 -8.500 7.500q-10.500 0 -10.500 -7.500z"/>
<path class="hair o" d="M-10 -30.500Q-13 -36 -10.500 -40L-13 -41.500L-8.500 -43L-8.500 -46.500L-3.500 -45L0 -48L2.500 -45.500L8 -46.500L8 -43.500Q12 -41.500 11 -37Q7 -41 1 -39.500Q-3.500 -38.500 -4.500 -34L-6.500 -34.500z"/><path class="shine" d="M-6 -43q4 -2 8 -1.200q-4 1 -7 3.200z" style="opacity:.22"/>
<circle class="o skin" style="stroke-width:1.5" cx="-5.500" cy="-32.500" r="2.600"/><circle class="blush" cx="1" cy="-29.500" r="1.800"/>
<path class="fine" d="M-3.500 -34.500h3"/><circle class="lens" cx="2.500" cy="-34" r="3.600"/><circle class="lens" cx="9" cy="-34" r="3.200"/>
<path data-k="pupils" class="dot"/><path data-k="brows" class="fine" d="${p?.brows ?? ''}"/><path data-k="lips" class="fine" d="${p?.lips ?? ''}"/><path data-k="sweat"${p ? ' hidden' : ''} class="sweat" d="M-9.500 -46q4 5 0 6.500q-4 -1.500 0 -6.500z" transform="translate(-4 2)"/>
</g>
<g data-k="laptop"${p ? ' hidden' : ''}><path class="o lap" d="M8 -17h11l3.500 -10h2.500l-4 12.500h-13z"/><path class="shine" d="M10 -18l9.500 0l2.800 -8.500z" style="fill:var(--ai)"/></g>
</g>
<g data-k="arm2" class="limb hood">${bones(p?.arm2)}<circle class="o skin" style="stroke-width:1.5" r="2.700"${at(p?.arm2)}/></g></g>`;
/** The AI: `m` goes from 0 (friendly) to 1 (about to replace you). */
export const robot = (p?: { m: number; eyes: string; mouth: string }) =>
  `<g data-k="robot" style="--m:${p?.m ?? 0}"><path data-k="claws"/><path class="rail" style="stroke-width:2.5" d="M0 -30V-38"/><circle class="o glow" style="stroke-width:1.5" cy="-40" r="3.800"/><rect class="o steel" x="-20" y="-24" width="6" height="12" rx="2"/><rect class="o steel" x="14" y="-24" width="6" height="12" rx="2"/><rect class="bot" x="-16" y="-31" width="32" height="27" rx="7"/><rect class="face" x="-12" y="-27" width="25" height="19" rx="4"/><path data-k="eyes" class="glow" d="${p?.eyes ?? ''}"/><path data-k="mouth" d="${p?.mouth ?? ''}"/><path class="shade" d="M-15 -11h30v2q0 5 -6 5h-18q-6 0 -6 -5z"/><path class="shine" d="M-12 -29.500h14v1.500h-14z"/><circle class="shade" cx="-13" cy="-7" r="1.200"/><circle class="shade" cx="13" cy="-7" r="1.200"/><path class="o red" style="stroke-width:1.5" d="M-3 -4h6l-1.500 4l3 9l-4.500 5l-4.500 -5l3 -9z"/></g>`;
/** The whole scene, empty: the game fills it as the course goes by. */
export const scene = `<defs>
<pattern id="game-paper" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 0H20M0 0V20" stroke="var(--line)" fill="none" stroke-width="1.5"/></pattern>
<pattern id="game-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path fill="var(--sheet)" d="M0 0h7v7H0z"/><path stroke="var(--ink)" stroke-width="2" d="M0 0v7"/></pattern>
<pattern id="game-ctx" width="90" height="40" patternUnits="userSpaceOnUse"><path fill="var(--sheet)" d="M0 0h90v40H0z"/><path d="M4 6h30M39 6h14M58 6h28M4 16h12M21 16h40M66 16h16M4 26h24M33 26h20M58 26h26M4 36h44M53 36h18" stroke="var(--mute)" stroke-width="3" opacity=".55"/></pattern>
<pattern id="game-listing" width="480" height="320" patternUnits="userSpaceOnUse"></pattern>
<radialGradient id="game-halo"><stop offset=".2" stop-color="var(--ai)" stop-opacity=".6"/><stop offset="1" stop-color="var(--ai)" stop-opacity="0"/></radialGradient>
<linearGradient id="game-abyss" x2="0" y2="1"><stop stop-color="var(--red)" stop-opacity=".45"/><stop offset="1" stop-color="var(--red)" stop-opacity="0"/></linearGradient>
<linearGradient id="game-dread"><stop stop-color="var(--red)" stop-opacity=".75"/><stop offset="1" stop-color="var(--red)" stop-opacity="0"/></linearGradient>
</defs>
<g data-k="world">
<rect data-k="bg" y="-900" height="1400" fill="url(#game-paper)"/>
<rect data-k="code" y="-960" height="960" fill="url(#game-listing)"/><g data-k="lit"></g><g data-k="gates"></g>
<rect data-k="floor" y="0" height="16" fill="url(#game-hatch)"/><path data-k="top" class="edge"/>
<g data-k="items"></g><g data-k="crew" hidden></g><g data-k="prs"></g><path data-k="trail"/><path data-k="trailAi"/><g data-k="fx"></g>
<rect data-k="fog" y="-900" height="940" fill="url(#game-ctx)"/><rect data-k="danger" y="-900" width="190" height="1400" fill="url(#game-dread)"/>
${robot()}
${hero()}
<g data-k="bat"><rect x="-15" y="-60" width="30" height="8" rx="2"/><rect data-k="juice" x="-13.500" y="-58.500" height="5"/><rect data-k="caf" x="-15" y="-65" height="3"/><path data-k="guard" class="ok" d="M20 -56l3 3.500l6 -7"/></g>
<g data-k="cents"></g>
</g>
`;
export const bug = (
  at: number,
) => `<g data-bug="${at}"><path class="rail" style="stroke-width:2"/><g><path class="o red" d="M-1 -5Q-1 -17.500 8 -17.500T16 -5q-8 2 -17 0z"/><path class="shade" d="M-.5 -7.500q8 2.500 16 0l.5 2.500q-8 2 -16.800 0z"/>${Math.floor(at) % 2 ? '<path class="night" d="M3 -14.500l2 -1.700l1.500 10.200h-3zM9 -17l2.500 .8l1 9.500l-2.700 .4z"/>' : '<circle class="night" cx="4" cy="-9" r="2"/><circle class="night" cx="10.500" cy="-8.500" r="2.200"/><circle class="night" cx="8" cy="-14" r="1.700"/>'}<path class="shine" d="M1.500 -11q1.500 -4 5 -4.800q-2.500 2 -3.300 5.200z"/>
<path class="o night" style="stroke-width:1.6" d="M13 -9.500q0 -5 4.500 -5t4.500 5t-4.500 5t-4.500 -5z"/><circle class="white" cx="18.500" cy="-10" r="2.500"/><circle class="red" cx="19.200" cy="-9.700" r="1.300"/><path d="M15 -13.500l6.500 2" stroke="#1b2420" stroke-width="2"/><path class="fine" style="stroke:#fff;stroke-width:1.200" d="M17 -6l1.500 1l1.500 -1l1.300 .8"/></g></g>`;
// A calendar event hanging from above: hours, guests, title.
export const sign = (
  x: number,
  w: number,
  b: number,
  t: string,
  c = '',
) => `<rect class="o event ${c}" x="${x}" y="-900" width="${w}" height="${900 - b}" rx="7"/><path class="shade" d="M${x + 1} -900h6V${-b - 1}q-6 0 -6 -6z"/><path class="fine" style="opacity:.25" d="${[1, 2, 3, 4, 5, 6].map((i) => `M${x + 12} ${-b - 44 - i * 22}h${w - 18}`).join('')}"/>
<g transform="translate(${x + w / 2 + 3} ${-b})">${['#4a6fa8', '#9a6bff', '#2a9470'].map((f, i) => `<g transform="translate(${i * 15 - 15} -38)"><circle class="o skin" style="stroke-width:1.5" cy="-3" r="4"/><path class="o" style="stroke-width:1.5" fill="${f}" d="M-6 8q0 -7 6 -7t6 7z"/></g>`).join('')}<text class="s" y="-11">${t}</text></g>`;
// The drawings keep to the rules' boxes, bar a few flames.
export const art: Record<Kind, (it: Obstacle, index: number) => string> = {
  bug: (i) => bug(i.bug!),
  conflict: ({
    x,
    w,
  }) => `<rect class="hole" x="${x}" y="-2" width="${w}" height="20"/><rect class="pit" x="${x}" y="0" width="${w}" height="62"/><path class="hole edge" style="stroke-linejoin:round" d="M${x - 1} 0l5 4l-4 4l4 4l-5 5M${x + w + 1} 0l-5 4l4 4l-4 4l5 5"/>
<g class="diff"><text x="${x + w / 2}" y="22" style="fill:var(--accent)">&lt;&lt;&lt; you</text><text x="${x + w / 2}" y="36" style="fill:var(--mute)">=====</text><text x="${x + w / 2}" y="50" style="fill:var(--red)">&gt;&gt;&gt; main</text></g>`,
  // A machine nobody dares to switch off.
  legacy: ({ x }) =>
    `<g class="cast" transform="translate(${x} 0)"><rect class="o beige" x="0" y="-7" width="26" height="7" rx="1.500"/><path class="fine" d="M4 -3.500h9"/><circle class="led red" cx="21" cy="-3.500" r="1.500"/><path class="o beige" d="M1 -28q0 -2 2 -2h20q2 0 2 2v17q0 3 -3 3h-18q-3 0 -3 -3z"/><rect class="crt" x="4" y="-27" width="18" height="14" rx="3"/><path class="phos" d="M7 -23.500l3 2.500l-3 2.500"/><path class="phos led" d="M12.500 -18h4"/><path class="shine" d="M6 -25.500h7l-2 2h-5z"/><path class="shade" d="M2 -12h22v1q0 3 -3 3h-16q-3 0 -3 -3z"/></g>`,
  prod: ({ x }) =>
    `<g class="cast" transform="translate(${x} 0)"><g transform="translate(0 -58) scale(1 -1)"><path class="o flame hot" d="M2 0q-2 7 3 12q0 -4 3 -5q0 6 4 10q1 -6 4 -9q2 3 1 5q5 -5 3 -13z"/><path class="flame core" style="fill:#ffe08a" d="M7 0q0 4 3 6q3 -3 4 -6z"/></g><rect class="o rack" x="0" y="-60" width="22" height="60" rx="2"/>${[0, 1, 2, 3].map((i) => `<g transform="translate(0 ${-58 + i * 14.3})"><rect class="night" x="2.500" y="1" width="17" height="11.500" rx="1.500"/><circle class="red led" style="animation-delay:-${i * 0.13}s" cx="6" cy="4.500" r="1.800"/><circle class="red led" style="animation-delay:-${i * 0.31}s" cx="6" cy="9.200" r="1.300"/><path d="M10.500 4.500h6.500M10.500 9h6.500" stroke="#9aa3ad" stroke-width="1.500"/></g>`).join('')}<path class="shade" d="M17 -59h4v58h-4z"/></g>`,
  debt: ({ x }) =>
    `<g class="cast" transform="translate(${x} 0)"><rect class="o carton" x="0" y="-12" width="27" height="12" rx="1"/><rect class="o carton b" x="27" y="-12" width="25" height="12" rx="1"/><rect class="o carton b" x="3" y="-24" width="24" height="12" rx="1"/><rect class="o carton" x="27" y="-23" width="22" height="11" rx="1"/><path class="tape" d="M5 -11h5v4h-5zM44 -22h4v4h-4zM43 -11h5v4h-5z"/><text class="note" x="15" y="-15">TODO</text><text class="note" x="15" y="-2.500" style="font-size:6.500px">FIXME</text><text class="note" x="38" y="-14.500" style="font-size:7px">HACK</text><path class="shade" d="M1 -3h50v2h-50zM4 -14.500h44v1.500h-44z"/><path class="o" d="M33 -8l7 -1l1 6l-7 1z" fill="#ffe66b" style="stroke-width:1.200"/></g>`,
  meeting: (i, index) =>
    i.twist
      ? `<rect class="spot" x="${i.x}" y="-4" width="${i.w}" height="4"/><g class="cast" data-twist="${index}">${sign(i.x, i.w, 50, 'Meeting')}</g>`
      : `<g class="cast">${sign(i.x, i.w, 50, 'Meeting')}</g>`,
  standup: (i) =>
    `<g class="cast">${sign(i.x, i.w, 92, 'Stand-up', 'up')}</g>` + bug(i.bug!),
};
// A pull request, drawn around its middle: the branch that comes back, then its name; three of them make a pile.
export const chip = (n: number, fake = false) => {
  const w = n > 1 ? 62 : 42,
    x = -w / 2,
    box = (dx: number, dy: number, c = 'chip o') =>
      `<rect class="${c}" x="${x + dx}" y="${-11 + dy}" width="${w}" height="22" rx="6"/>`;
  return `<g class="bob"><g class="pr${n > 1 ? ' hi' : ''}">${fake ? `<g class="glitch">${box(-3, 1.5, 'ghost1')}${box(3, -1.5, 'ghost2')}</g>` : n > 1 ? box(6, -6) + box(3, -3) : ''}${box(0, 0)}
<path class="shade" d="M${x + 1} 5h${w - 2}q0 5 -5 5h${12 - w}q-5 0 -5 -5z"/><path class="shine" d="M${x + 6} -9h${w - 12}q3 0 3.500 2.500h${5 - w}q.5 -2.500 3.500 -2.500z"/>
<g transform="translate(${x + 8} 0)"><path class="git" d="M0 -2.500V3M7.500 3V0q0 -4.500 -5.500 -4.500"/><circle class="git" cy="-4.500" r="2"/><circle class="git" cy="5" r="2"/><circle class="git" cx="7.500" cy="5" r="2"/></g>
${fake ? `<text x="0" y="5">P</text><text transform="translate(18.500 5) scale(-1 1)">R</text>` : `<text x="${x + 20}" y="5">${n > 1 ? 'PR ×' + n : 'PR'}</text>`}</g>${fake ? `<path class="spark" d="M20 -20l2 6l6 2l-6 2l-2 6l-2-6l-6-2l6-2z"/><path class="spark" d="M-21 5l1.500 4l4 1.500l-4 1.500l-1.500 4l-1.500-4l-4-1.500l4-1.500z"/>` : ''}</g>`;
};
export const prArt = (p: Pr) =>
  `<g transform="translate(${p.x + p.w / 2} ${-p.y - p.h / 2})">${chip(p.n)}</g>`;
// Each is drawn around a 24 by 18 box; `said` takes its place once picked up.
export const perks: Record<Perk, { said: string; art: string }> = {
  coffee: {
    said: 'Coffee: slower',
    art: '<g class="bob"><path class="wisp" d="M7 -8q-2.500 -3 0 -5.500t0 -5M13 -8q-2.500 -3 0 -5.500t0 -5"/><path class="o" d="M18 0h3.500q4.500 0 4.500 4.500t-4.500 4.500h-3.500" fill="none" style="stroke-width:5"/><path d="M18 0h3.500q4.500 0 4.500 4.500t-4.500 4.500h-3.500" fill="none" stroke="#fff" stroke-width="2"/><path class="o white" d="M0 -5h19v18q0 6 -6 6h-7q-6 0 -6 -6z"/><ellipse class="o brew" cx="9.500" cy="-4.500" rx="9.500" ry="3"/><path class="badge" d="M9.500 13.500q-6 -4 -4.500 -7t4.500 -.5q3 -2.500 4.500 .5t-4.500 7z" style="fill:var(--red)"/><path class="shade" d="M15 -1.500l3 -1v15.500q0 5 -5 5h-2q4 -1 4 -6z"/></g>',
  },
  tokens: {
    said: '+' + RECHARGE + ' tokens',
    art: '<g class="bob"><g class="flip"><circle class="o token" cx="12" cy="9" r="14"/><circle class="rim" cx="12" cy="9" r="10.500"/><path class="o bolt" style="stroke-width:1.500" d="M14.500 -.5l-9 11h5.500l-1.500 8l9 -11h-5.500z"/><path class="shine" d="M1.500 5q1.500 -6 7.500 -8q-4 3.500 -5 8.500z"/></g></g>',
  },
  // Almost a green PR: the R is the wrong way round, and it sparkles.
  fake: {
    said: 'Hallucinated: −1',
    art: `<g transform="translate(12 9)">${chip(1, true)}</g>`,
  },
  // Pages without end, spilling out of the window.
  context: {
    said: 'Context full',
    art: '<g class="bob"><g transform="rotate(-9 12 9)"><rect class="o white" x="8" y="-8" width="18" height="24" rx="2"/></g><g transform="rotate(7 12 9)"><rect class="o white" x="2" y="-6" width="18" height="24" rx="2"/><path class="shade" d="M2 14h18v4h-18z"/></g><rect class="o white" x="-3" y="-3" width="19" height="25" rx="2"/><path d="M1 7h11M1 11h11M1 15h11M1 19h6" stroke="#9aa3ad" stroke-width="1.800"/><path class="o red" style="stroke-width:1.500" d="M6.500 -9l8 13h-16z"/><path d="M6.500 -4v3.500M6.500 1.500v.2" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>',
  },
  review: {
    said: 'Reviewed',
    art: '<g class="bob"><path class="o white" d="M-3 -6q0 -3 3 -3h24q3 0 3 3v16q0 3 -3 3h-13l-6 7v-7h-5q-3 0 -3 -3z"/><path d="M2 -3h12M2 2h7M2 7h6" stroke="#9aa3ad" stroke-width="2" stroke-linecap="round"/><circle class="o badge" cx="19" cy="7" r="8"/><path class="tick" d="M15 7l3 3l5 -6"/></g>',
  },
};
const limb = (c: string, d: string) =>
    `<g class="limb ${c}"><path d="${d}"/><path d="${d}"/></g>`,
  shoe = (x: number, y: number, c: string, a = 0) =>
    `<path class="o ${c}" style="stroke-width:1.8" transform="translate(${x} ${y}) rotate(${a})" d="M-3.500 -3h5.500q5 .5 5.500 5.500h-11z"/>`;
const hand = (x: number, y: number) =>
    `<circle class="o skin" style="stroke-width:1.5" cx="${x}" cy="${y}" r="2.800"/>`,
  wheel = (x: number) =>
    `<circle class="o night" cx="${x}" cy="5" r="5.500"/><g class="spin"><circle class="steel" cx="${x}" cy="5" r="3"/><path class="fine" d="M${x - 3} 5h6M${x} 2v6"/></g>`;
const face =
  '<path class="o skin" d="M-9 -36q0 -8.500 9.500 -8.500t9.500 8.500v3q0 7 -8.500 7.500q-10.500 0 -10.500 -7.500z"/>';
export const CREW: Record<Visit['kind'], string> = {
  // On a hovering scooter, wand in hand: that is how a PR gets its magic.
  vibe: `<ellipse class="under" cx="-1" cy="15" rx="24" ry="3.500"/>${limb('vibe far', 'M3 -28L10 -23L19 -31')}<path class="rail" d="M15 2L20 -31M15 -33.500L24 -31"/>${hand(19.5, -32)}
${limb('baggy far', 'M-3 -17L-10 -12L-11 -5')}${shoe(-11, -3.5, 'can')}${limb('baggy', 'M2 -17L8 -11L4 -5')}${shoe(4, -3.5, 'can')}
<rect class="o steel" x="-22" y="-1" width="37" height="4.500" rx="2"/>${wheel(-18)}${wheel(16)}
<path class="o vibe" d="M-8 -30q0 -4 4 -4h7q4 0 4.500 4l1 12q0 3 -3 3h-12q-3 0 -3 -3z"/><path class="shade" d="M-7.500 -19h15.500l0 1q0 2 -2 2h-11.500q-2 0 -2 -2z"/><path class="gold" d="M2 -30l1.500 4l4 1.500l-4 1.500l-1.500 4l-1.500 -4l-4 -1.500l4 -1.500z"/>
<g transform="translate(0 -7)">${face}<path class="o cap" d="M-10.500 -37Q-10.500 -48 0 -48T10.500 -38.500Q0 -41 -10.500 -37z"/><path class="o cap" d="M-9 -40l-8 1q-2 3 1 3.500l7 -1z"/><path class="shine" d="M-5 -44.500q4 -2.500 8 -1.500q-4 .5 -7 3z"/>
<path class="rail" d="M-5 -34Q-8 -49 1 -49.500"/><rect class="o can" x="-9" y="-37" width="7" height="9" rx="3"/>
<path class="night" d="M-2 -37.500h13v2.500h-1v1.500h-1v1h-3v-1h-1v-1.500h-1v1.500h-1v1h-3v-1h-1v-1.500h-1z"/><path class="white" d="M1.500 -36.500h1.500v1.500h-1.500zM7.500 -36.500h1.500v1.500h-1.500z"/>
<path class="white fine" style="fill:#fff;stroke-width:1.200" d="M2 -30.500q4 .5 7 -1q-.5 4 -4 4q-2.500 0 -3 -3z"/></g>
${limb('vibe', 'M-4 -29L-12 -25L-18 -31')}<path class="rail" style="stroke-width:2.500" d="M-18 -31L-24 -41"/><path class="spark" d="M-25 -52l2.500 6.500l6.500 2.500l-6.500 2.500l-2.500 6.500l-2.500 -6.500l-6.500 -2.500l6.500 -2.500z"/>${hand(-18, -31.5)}`,
  // Never leaves the leather armchair, which flies.
  exec: `<path class="o flame hot" d="M-12 6h8l-4 14zM4 6h8l-4 14z"/><path class="rail" d="M0 -10V2M-11 4Q0 -1 11 4"/><circle class="o night" cx="-11" cy="5" r="2.800"/><circle class="o night" cx="11" cy="5" r="2.800"/>
<path class="o wood" d="M-17 -38q0 -6 6 -6t6 6l1 25h-11q-2 -12 -2 -25z"/><path class="fine" d="M-14 -36h6M-13.500 -29h6.500M-13 -22h6.500"/><path class="shine" d="M-15 -38q0 -4 3 -4.500l-1 5z"/><rect class="o wood" x="-14" y="-14" width="25" height="6" rx="3"/>
${limb('suit far', 'M0 -16L11 -15L12 -4')}${shoe(12, -2.5, 'night')}
<path class="o suit" d="M-8 -26q0 -4 4 -4h6q4 0 4.500 4l1 13h-15.500z"/><path class="white" d="M-1 -29.500h6l.5 9z"/><path class="can" d="M2 -29.500h2.500l1.200 8l-1.700 2.500l-1.700 -3z"/><path class="fine" d="M-2 -29.500L4 -18"/>
${limb('suit', 'M-1 -15L13 -18L20 -10')}${shoe(21, -9, 'night', 35)}
<g transform="translate(0 -4)">${face}<path class="o silver" d="M-10 -31Q-13 -44 -4 -46.500Q6 -50 11 -42Q11.500 -40 10 -39Q4 -43 -2 -40.500Q-5 -38 -5.500 -33z"/><path class="fine" style="opacity:.5" d="M-7 -40q6 -5 13 -3"/>
<path class="fine" d="M1 -38.500l4 -1M8 -39.500l2.500 1M1.500 -35.500q1.500 -1.500 3 0M7.500 -35.500q1.200 -1.500 2.500 0"/><path class="fine" style="fill:#fff;stroke-width:1.200" d="M1 -31.500q4.500 1 8 -.5q-.5 4.500 -4.500 4.500q-3 0 -3.500 -4z"/></g>
${limb('suit', 'M-5 -26L-14 -28L-8 -37')}<rect class="o night" style="stroke-width:1.500" x="-9" y="-44" width="4.500" height="11" rx="1.500" transform="rotate(8 -7 -38)"/>${hand(-8, -37)}
${limb('suit far', 'M4 -25L12 -21L19 -26')}<path class="gold" d="M14.500 -26.500l3.500 4.500l2 -1.500l-3.500 -4.500z"/><path class="o skin" style="stroke-width:1.500" d="M18 -28.500h9v2.800h-4q0 3 -3 3t-3 -3z"/>`,
};
export const HELLO = {
  vibe: [
    'Hey, I\u2019m the new dev!',
    'Vibes only today',
    'I rewrote it overnight',
  ],
  exec: [
    'Back from a conference!',
    'I had an idea in the shower',
    'Our competitors do this',
  ],
};
export const SAID = {
  vibe: [
    'Shipped it, didn\u2019t read it',
    'It works on my prompt',
    'Tests? Vibes.',
    'LGTM, never opened it',
    'It compiles, I think',
    'Who is Git?',
  ],
  guard: ['You review these?!', 'You read the diff?!'],
  add: ['Quick sync?', 'Let\u2019s align', 'Everyone in a room, now'],
  move: ['Can we do it earlier?', 'My flight moved'],
  extend: ['5 more minutes!', 'One last slide'],
};
// Two bones of length l from a to b; the joint bends to one side.
export const bend = (
  ax: number,
  ay: number,
  bx: number,
  by: number,
  l: number,
  side: number,
) => {
  const dx = bx - ax,
    dy = by - ay,
    n = Math.hypot(dx, dy) || 1,
    h = side * Math.sqrt(Math.max(0, l * l - (n * n) / 4));
  return `M${ax} ${ay}L${(ax + bx) / 2 + (h * dy) / n} ${(ay + by) / 2 - (h * dx) / n}L${bx} ${by}`;
};

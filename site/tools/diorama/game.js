// Human in the loop as a small model: the neon street of the game, the robot
// behind, the developer leaping over a merge conflict. Uses the kit of
// Constellation's diorama (see make.mjs).
import * as T from 'three';
import { C, mix, NIGHT, P, reseed, rnd, rr } from './look.js';
import { ball, bake, box, group, limb, mesh } from './kit.js';

// The game's light: a pink dusk, a violet night. Set before render.js, which
// makes its lamps from it.
Object.assign(
  P,
  NIGHT
    ? { sun: '#b9a2ff', sunI: 1.5, sky: '#6a4fc0', skyI: 1.5, fog: '#3a2466' }
    : { sun: '#ffc9a0', sunI: 3.9, sky: '#e6c8f2', skyI: 2.9, fog: '#f0c4d8' },
);
const { canvasOf, finish, shoot } = await import('./render.js');

const bright = (color, k = NIGHT ? 1.5 : 1.15) =>
  new T.MeshBasicMaterial({ color: C(color).multiplyScalar(k), fog: false });
/** A part that gives light rather than takes it. */
const lit = (geometry, color, x, y, z, k) => {
  const m = new T.Mesh(geometry, bright(color, k));
  m.position.set(x, y, z);
  return m;
};
const bar = (w, h, d, color, x, y, z, k) =>
  lit(new T.BoxGeometry(w, h, d), color, x, y, z, k);
const lamp = (color, x, y, z, power = 60, reach = 16) => {
  const l = new T.PointLight(color, NIGHT ? power : power * 0.45, reach, 1.6);
  l.position.set(x, y, z);
  return l;
};
/** A flat picture drawn on a canvas, `draw` working in tenths of a metre. */
const board = (w, h, draw, x, y, z, k = 1) => {
  const c = Object.assign(document.createElement('canvas'), {
    width: w * 64,
    height: h * 64,
  });
  const pen = c.getContext('2d');
  pen.scale(6.4, 6.4);
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  draw(pen, w * 10, h * 10);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const material = new T.MeshBasicMaterial({ map, transparent: true });
  material.color.multiplyScalar(k);
  const m = new T.Mesh(new T.PlaneGeometry(w, h), material);
  m.position.set(x, y, z);
  return m;
};
const words = (pen, text, size, color, x, y) => {
  pen.fillStyle = color;
  pen.font = `800 ${size}px ui-monospace, Menlo, monospace`;
  pen.fillText(text, x, y);
};
const sign = (text, w, color, x, y, z) =>
  group(
    box(w + 0.5, 2.5, 0.4, '#2a1c4a', x, y - 1.25, z),
    board(
      w,
      2,
      (pen, a, b) => {
        pen.strokeStyle = color;
        pen.lineWidth = 1.2;
        pen.strokeRect(1, 1, a - 2, b - 2);
        words(pen, text, 12, color, a / 2, b / 2 + 0.5);
      },
      x,
      y,
      z + 0.23,
      NIGHT ? 1.5 : 1.15,
    ),
    lamp(color, x, y, z + 2, 30, 11),
  );

/** A block of flats over a lit shop. */
const block = (x, z, w, h, d, paint, shop) => {
  const color = NIGHT ? paint : mix(paint, '#ffc4cc', 0.3).getHex(),
    front = z + d / 2,
    solid = group(
      box(w, h, d, color, x, 0, z),
      box(w + 0.6, 0.6, d + 0.6, '#3b2a63', x, h, z),
      box(w + 0.5, 0.45, d + 0.8, '#3b2a63', x, 5, z),
      box(2.4, 1.6, 2, '#6c5a94', x - w / 4, h + 0.6, z),
      box(1.3, 1, 1.3, '#857099', x + w / 4, h + 0.6, z + 1),
      box(0.18, 4.5, 0.18, '#3b2a63', x + w / 3, h + 0.6, z - 1),
      box(1.5, 0.12, 0.12, '#3b2a63', x + w / 3, h + 3.8, z - 1),
    ),
    all = group(solid);
  const cols = Math.floor(w / 2.1);
  for (let y = 6.9; y < h - 1.4; y += 2.6)
    for (let i = 0; i < cols; i++) {
      const u = x + (i - (cols - 1) / 2) * 2.1,
        on = rnd() < 0.6;
      solid.add(box(1.5, 1.8, 0.2, '#35265a', u, y - 0.9, front));
      all.add(
        bar(
          1.15,
          1.4,
          0.1,
          on ? ['#ffc870', '#ff9db4', '#ffdf9a'][(rnd() * 3) | 0] : '#3a3468',
          u,
          y,
          front + 0.12,
          on ? undefined : 1,
        ),
      );
      if (rnd() < 0.22)
        solid.add(box(0.95, 0.6, 0.6, '#b3a5c4', u, y - 1.75, front + 0.3));
    }
  // The shop: a lit window, shelves, and an awning in two colours.
  all.add(
    bar(w - 1.4, 3.3, 0.1, '#ffc27a', x, 2.3, front + 0.06, NIGHT ? 1.25 : 1),
    lamp('#ffb066', x, 2.6, front + 2.4, 70, 13),
  );
  for (let u = -w / 2 + 1.3; u < w / 2 - 1; u += 0.55)
    all.add(
      bar(
        0.3,
        rr(0.35, 0.7),
        0.1,
        ['#e0457b', '#37b6c9', '#7a53d6', '#e8863a'][(rnd() * 4) | 0],
        x + u,
        3.1,
        front + 0.14,
        0.9,
      ),
    );
  for (let i = 0; i < w; i++) {
    const slat = box(
      1,
      0.16,
      2.1,
      i % 2 ? '#f3e6ee' : shop,
      x - w / 2 + 0.5 + i,
      4.1,
      front + 0.95,
    );
    slat.rotation.x = 0.38;
    solid.add(slat);
  }
  solid.add(
    box(0.22, 3.7, 0.3, '#3b2a63', x - w / 6, 0.5, front + 0.1),
    box(0.22, 3.7, 0.3, '#3b2a63', x + w / 5, 0.5, front + 0.1),
  );
  bake(solid);
  return all;
};

/** The developer: a green jacket, headphones, and the visor of a leap. */
const human = () => {
  const hair = '#4a3470',
    skin = '#f0bd95',
    coat = '#23a372',
    jean = '#31457c';
  const head = group(
    ball(1.5, skin, 0, 0, 0, 1, 0.95, 0.95),
    ball(1.68, hair, -0.28, 0.4, -0.12, 1, 0.92, 1),
    ball(0.62, hair, -1.5, 0.75, -0.3),
    ball(0.5, hair, -1.95, 0.15, -0.1),
    ball(0.55, hair, -1.45, -0.35, -0.5),
    ball(0.5, hair, 0.75, 1.35, 0.45, 1.3, 0.6, 1),
    limb([0.85, 0.12, 1.2], [1.5, 0.12, 0.2], 0.33, 0.33, '#1b2440'),
    limb([1.5, 0.12, 0.2], [1.2, 0.12, -1], 0.33, 0.33, '#1b2440'),
    lit(new T.BoxGeometry(1.15, 0.34, 0.1), '#6fd0ff', 1.46, 0.14, 0.88),
    mesh(
      new T.TorusGeometry(1.75, 0.16, 8, 24, Math.PI),
      '#26305a',
      -0.25,
      0.1,
      0,
    ),
    mesh(
      new T.CylinderGeometry(0.62, 0.62, 0.42, 18).rotateX(1.5708),
      '#3f6fe0',
      -0.25,
      -0.05,
      1.55,
    ),
    lit(
      new T.CylinderGeometry(0.34, 0.34, 0.1, 18).rotateX(1.5708),
      '#8fdcff',
      -0.25,
      -0.05,
      1.8,
    ),
  );
  head.children[8].rotation.y = 1.03;
  head.children[9].rotation.y = Math.PI / 2;
  head.position.set(0.7, 3.5, 0);
  const shoe = (x, y, z, turn) => {
    const s = group(
      box(1.25, 0.5, 0.72, '#f4f6fb', 0.25, 0, 0),
      box(1.35, 0.2, 0.78, '#4cb4ff', 0.25, -0.15, 0),
    );
    s.position.set(x, y, z);
    s.rotation.z = turn;
    return s;
  };
  const body = group(
    limb([-0.35, 0, 0], [0.35, 2, 0], 0.85, 0.72, coat),
    ball(0.86, coat, -0.35, 0.05, 0, 1, 0.8, 1),
    ball(0.74, coat, 0.35, 1.95, 0, 1, 0.8, 1),
    // Arms: one thrown forward, one back.
    limb([0.3, 1.8, 0.7], [1.5, 1.3, 1.2], 0.38, 0.34, coat),
    limb([1.5, 1.3, 1.2], [2.7, 2, 1], 0.34, 0.3, coat),
    ball(0.36, skin, 2.9, 2.15, 0.97),
    limb([0.1, 1.8, -0.7], [-1.2, 1.1, -1.1], 0.38, 0.34, coat),
    limb([-1.2, 1.1, -1.1], [-2.1, 1.9, -1.1], 0.34, 0.3, coat),
    ball(0.36, skin, -2.25, 2.05, -1.1),
    // Legs, in the middle of a stride.
    limb([-0.2, -0.2, 0.4], [1.35, -0.75, 0.5], 0.46, 0.4, jean),
    limb([1.35, -0.75, 0.5], [1.2, -2.15, 0.5], 0.4, 0.32, jean),
    ball(0.42, jean, 1.35, -0.75, 0.5),
    shoe(1.15, -2.7, 0.5, 0.15),
    limb([-0.4, -0.2, -0.4], [-1.3, -1.5, -0.45], 0.46, 0.4, jean),
    limb([-1.3, -1.5, -0.45], [-2.7, -1.75, -0.45], 0.4, 0.32, jean),
    ball(0.42, jean, -1.3, -1.5, -0.45),
    shoe(-3.05, -2.1, -0.45, -1.35),
    head,
  );
  return body;
};

/** The robot: a screen for a head, a suit, a red tie, and two jets. */
const robot = () => {
  const shellC = '#c9c6dc',
    suit = '#3a3a66';
  const hand = (x, y, z) => ball(0.45, shellC, x, y, z);
  return group(
    box(4.4, 3.5, 2.9, shellC, 0, 3.1, 0),
    box(3.8, 2.8, 0.2, '#14132c', 0, 3.45, 1.45),
    bar(0.95, 0.55, 0.1, '#6fc3ff', -0.9, 5.2, 1.6),
    bar(0.95, 0.55, 0.1, '#6fc3ff', 0.9, 5.2, 1.6),
    ...[-2, -1, 0, 1, 2].map((i) =>
      bar(0.16, 0.42, 0.1, '#6fc3ff', i * 0.36, 4.2, 1.6),
    ),
    box(0.4, 1.3, 1.3, '#8c88ad', -2.35, 4.2, 0),
    box(0.4, 1.3, 1.3, '#8c88ad', 2.35, 4.2, 0),
    limb([0, 6.6, 0], [0, 7.7, 0], 0.1, 0.1, '#8c88ad'),
    lit(new T.SphereGeometry(0.32, 12, 10), '#6fc3ff', 0, 7.9, 0),
    mesh(new T.CylinderGeometry(1.5, 1, 2.9, 18), suit, 0, 1.55, 0),
    box(1.05, 1.2, 0.3, '#f4f1fa', 0, 1.8, 1.15),
    box(0.46, 0.4, 0.3, '#e0343f', 0, 2.55, 1.36),
    box(0.58, 1.6, 0.25, '#e0343f', 0, 0.9, 1.38),
    limb([1.45, 2.4, 0.2], [2.7, 1.7, 0.9], 0.42, 0.36, suit),
    limb([2.7, 1.7, 0.9], [3.7, 2.7, 1.3], 0.36, 0.32, suit),
    hand(3.95, 2.95, 1.35),
    limb([-1.45, 2.4, 0.2], [-2.3, 1.1, 0.7], 0.42, 0.36, suit),
    hand(-2.35, 0.75, 0.8),
    ...[-0.55, 0.55].flatMap((x) => [
      mesh(new T.CylinderGeometry(0.42, 0.52, 0.6, 14), '#8c88ad', x, -0.1, 0),
      lit(
        new T.ConeGeometry(0.42, 1.9, 14).rotateX(Math.PI),
        '#6fc3ff',
        x,
        -1.35,
        0,
      ),
      lit(
        new T.ConeGeometry(0.2, 1.1, 12).rotateX(Math.PI),
        '#ffffff',
        x,
        -0.95,
        0.3,
      ),
    ]),
  );
};

/** A pull request: a plate with the sign of a branch. */
const pr = (text, w, color, edge, count = 1) => {
  const g = group();
  for (let i = count - 1; i >= 0; i--)
    g.add(
      box(w, 2.3, 0.5, edge, i * 0.35, i * 0.35 - 1.15, -i * 0.6),
      box(
        w - 0.35,
        1.95,
        0.1,
        color,
        i * 0.35,
        i * 0.35 - 0.98,
        0.28 - i * 0.6,
      ),
    );
  g.add(
    board(
      w,
      2.3,
      (pen, a, b) => {
        pen.strokeStyle = pen.fillStyle = '#fff';
        pen.lineWidth = 1.5;
        pen.beginPath();
        pen.moveTo(7, 7);
        pen.lineTo(7, 16);
        pen.moveTo(7, 7);
        pen.quadraticCurveTo(13, 8, 13, 16);
        pen.stroke();
        for (const [x, y] of [
          [7, 6],
          [7, 17],
          [13, 17],
        ]) {
          pen.beginPath();
          pen.arc(x, y, 2.1, 0, 7);
          pen.fill();
        }
        words(pen, text, 13, '#fff', a / 2 + 6, b / 2 + 0.5);
      },
      0,
      0,
      0.36,
    ),
  );
  return g;
};
const token = (x, y, z, turn) => {
  const g = group(
    mesh(
      new T.CylinderGeometry(0.72, 0.72, 0.26, 22).rotateX(1.5708),
      '#f5b62e',
    ),
    mesh(
      new T.CylinderGeometry(0.48, 0.48, 0.32, 22).rotateX(1.5708),
      '#ffdc6b',
    ),
  );
  g.position.set(x, y, z);
  g.rotation.y = turn;
  return g;
};
const bug = () =>
  group(
    ball(1.25, '#d8323f', 0, 1.2, 0, 1.2, 0.9, 1),
    ball(0.7, '#3a1730', -1.45, 1.05, 0.1),
    lit(new T.SphereGeometry(0.17, 8, 8), '#ffe27a', -1.9, 1.25, 0.5),
    ball(0.26, '#ffb24a', 0.3, 1.85, 0.75, 1, 0.6, 0.6),
    ball(0.26, '#ffb24a', -0.5, 1.65, 0.9, 1, 0.6, 0.6),
    ball(0.26, '#ffb24a', 0.8, 1.3, 0.88, 1, 0.8, 0.5),
    ...[-0.8, 0, 0.8].map((x) =>
      limb([x, 0.7, 0.8], [x - 0.2, 0, 1.45], 0.13, 0.1, '#3a1730'),
    ),
    limb([-1.7, 1.6, 0.2], [-2.3, 2.5, 0.3], 0.08, 0.06, '#3a1730'),
    limb([-1.6, 1.6, -0.2], [-2, 2.6, -0.3], 0.08, 0.06, '#3a1730'),
  );
/** Production, on fire. */
const server = () =>
  group(
    box(2.9, 7.2, 2.4, '#2c2850', 0, 0, 0),
    ...[0, 1, 2, 3].flatMap((i) => [
      box(2.5, 1.35, 0.15, '#3f3a6c', 0, 0.45 + i * 1.65, 1.2),
      bar(0.24, 0.24, 0.1, '#ff5a6a', -0.85, 1.1 + i * 1.65, 1.33),
      bar(0.9, 0.12, 0.1, '#8ea0e8', 0.45, 1.3 + i * 1.65, 1.33),
      bar(0.9, 0.12, 0.1, '#8ea0e8', 0.45, 0.95 + i * 1.65, 1.33),
    ]),
    ...[
      [-0.8, 1.9, '#ff6b2c'],
      [0.1, 2.9, '#ff8a2c'],
      [0.9, 1.7, '#ff6b2c'],
      [0.1, 1.6, '#ffe07a'],
    ].map(([x, h, color], i) =>
      lit(
        new T.ConeGeometry(0.62, h, 7),
        color,
        x,
        7.2 + h / 2 - 0.1,
        i === 3 ? 0.6 : 0,
      ),
    ),
    lamp('#ff7a30', 0, 8.6, 1.6, 90, 14),
  );

const [SLAB, ROAD] = NIGHT ? ['#463a76', '#77699f'] : ['#6a5796', '#b59cc0'];
const street = () => {
  reseed(5);
  const [L, R] = [-32, 32],
    gap = [-3.4, 5.2],
    all = group();
  // The slab, in two pieces: a merge conflict splits the street.
  for (const [from, to] of [
    [L, gap[0]],
    [gap[1], R],
  ]) {
    const [x, w] = [(from + to) / 2, to - from];
    all.add(
      box(w, 4.4, 17, SLAB, x, -4.6, 5.5),
      box(w, 0.25, 17, ROAD, x, -0.2, 5.5),
      box(w, 0.35, 0.5, '#9a8cc0', x, -0.1, 13.8),
      bar(w, 0.22, 0.12, '#4fe3f0', x, -1.1, 14.06),
      box(w, 0.3, 0.4, '#8a6fa8', x, -2.6, 14.1),
    );
    for (let u = from + 1.6; u < to - 1; u += 3.2)
      all.add(
        box(0.1, 0.06, 17, '#5f5288', u, 0.03, 5.5),
        box(2.3, 1.1, 0.12, '#3a2f66', u + 0.6, -4.2, 14.03),
      );
    for (let u = from + 2.6; u < to - 1.5; u += 6.4)
      all.add(
        bar(2, 0.16, 0.12, '#ffe2a4', u, -0.7, 14.08),
        lamp('#ffd28a', u, -0.6, 15.5, 14, 6),
      );
  }
  const [mid, wide] = [(gap[0] + gap[1]) / 2, gap[1] - gap[0]];
  all.add(
    box(64, 4.4, 15, SLAB, 0, -4.6, -10.4),
    box(64, 0.45, 15, '#8c7cae', 0, -0.2, -10.4),
    box(wide, 0.6, 17, '#3a0f38', mid, -4.6, 5.5),
    bar(wide, 0.12, 16.6, '#b3245e', mid, -3.95, 5.5, NIGHT ? 0.8 : 0.7),
    bar(0.14, 0.2, 17, '#ff4a6e', gap[0], 0.02, 5.5),
    bar(0.14, 0.2, 17, '#ff4a6e', gap[1], 0.02, 5.5),
    lamp('#ff4a7a', mid, -1.6, 9, 60, 11),
    board(
      7.4,
      3,
      (pen, a) => {
        words(pen, '<<< you', 10, '#57f0a8', a / 2, 5);
        words(pen, '=======', 10, '#d8d2ff', a / 2, 15);
        words(pen, '>>> main', 10, '#ffb0b8', a / 2, 25);
      },
      mid,
      -1.85,
      -2.7,
      NIGHT ? 1.4 : 1.15,
    ),
  );
  // The street behind.
  all.add(
    block(-26.4, -10.5, 10.5, 15.5, 9, '#7a5fa6', '#d94c86'),
    block(-14.6, -11, 11.5, 20.5, 9, '#5f5aa8', '#2fa9b8'),
    block(-2.6, -10.5, 10.5, 13, 9, '#9a5f9e', '#e0793c'),
    block(9.4, -11, 11.5, 17.5, 9, '#6a55a2', '#d94c86'),
    block(21, -10.5, 10, 12, 9, '#8a5a9c', '#2fa9b8'),
    sign('RAMEN', 5.2, '#ff7ab8', -26.4, 6.1, -5.2),
    sign('SUDO', 4.4, '#ffc15a', -14.6, 6.1, -5.7),
    sign('HOTEL', 5.2, '#62e6f2', -2.6, 6.1, -5.2),
    sign('BYTE', 4.4, '#ff9a6a', 9.4, 6.1, -5.7),
    sign('NOODLE', 6, '#ff7ab8', 21, 6.1, -5.2),
  );
  // Two hoardings on the roofs.
  const hoarding = (x, y, z, w, color, edge, lines) =>
    all.add(
      box(0.3, 3, 0.3, '#3b2a63', x - w / 3, y - 5, z),
      box(0.3, 3, 0.3, '#3b2a63', x + w / 3, y - 5, z),
      box(w + 0.6, 5.2, 0.5, edge, x, y - 2.6, z),
      board(
        w,
        4.6,
        (pen, a, b) => {
          pen.fillStyle = color;
          pen.fillRect(0, 0, a, b);
          pen.fillStyle = '#ffffff18';
          pen.beginPath();
          pen.moveTo(a * 0.3, 0);
          pen.lineTo(a * 0.55, 0);
          pen.lineTo(a * 0.35, b);
          pen.lineTo(a * 0.1, b);
          pen.fill();
          lines.forEach((text, i) =>
            words(pen, text, 11.5, '#fff', a / 2, b / 2 + (i - 0.5) * 16),
          );
        },
        x,
        y,
        z + 0.28,
        NIGHT ? 1.2 : 1.05,
      ),
      lamp(edge, x, y, z + 3, 40, 14),
    );
  hoarding(-2.6, 18.6, -9, 10.4, '#a82a78', '#ff8ac6', [
    'WE SHIP',
    'ON FRIDAYS',
  ]);
  hoarding(21, 17.6, -9, 11, '#2a4cc0', '#7ab8ff', ['YOUR JOB,', 'BUT FASTER']);
  // Lights strung over the street.
  for (const [a, b] of [
    [-20.5, -9],
    [3, 15.5],
  ])
    for (let i = 0; i <= 8; i++) {
      const t = i / 8,
        y = 10.6 - Math.sin(t * Math.PI) * 1.7;
      all.add(
        lit(
          new T.SphereGeometry(0.24, 10, 8),
          '#ffcf7a',
          a + (b - a) * t,
          y,
          -4.6,
        ),
      );
    }

  const put = (o, x, y, z, turn = 0, tilt = 0, size = 1) => {
    o.position.set(x, y, z);
    o.rotation.set(0, turn, tilt);
    o.scale.setScalar(size);
    all.add(o);
  };
  put(robot(), -21, 2.3, 7, 0.5, -0.07, 1.12);
  put(human(), 1, 9.9, 7, -0.35, 0.05, 1.12);
  put(pr('PR', 5.2, '#1f9d68', '#0f5f42'), -11, 4.4, 7, 0.1);
  put(pr('PR×3', 7, '#2f66dc', '#1b3c94', 3), 11.6, 11, 7, -0.1);
  put(bug(), 13, 0, 9);
  put(server(), 24.5, 0, 6, -0.25);
  // The arc of the leap, in the blue of the AI, and the tokens it costs.
  for (let i = 0; i < 20; i++) {
    const t = i / 19;
    all.add(
      bar(
        0.24 + t * 0.34,
        0.24 + t * 0.34,
        0.3,
        rnd() < 0.3 ? '#bfeaff' : '#4cb4ff',
        -12.5 + t * 10.2 + rr(-0.2, 0.2),
        0.6 + Math.sin((t * Math.PI) / 2) * 8 + rr(-0.35, 0.35),
        6.4 + rr(-0.5, 0.5),
      ),
    );
  }
  all.add(
    token(-3.2, 14.2, 7, 0.5),
    token(-5.1, 12.9, 7, -0.6),
    token(-1.6, 15.9, 6.5, 1),
    lamp('#4cb4ff', 0, 8, 10, 40, 12),
    lamp('#4cb4ff', -21, 1.2, 9, 40, 9),
    // A soft light on the cast, from the front.
    ...[-20, 2, 20].map((x) => lamp('#ffe3f2', x, 11, 19, NIGHT ? 75 : 20, 26)),
  );
  all.position.set(0, 0, -66);
  return all;
};

/** The whole model, on nothing: the page paints the sky behind it. */
window.game = async (passes) => {
  const view = { x: 172, y: 476, w: 1096, h: 552, scale: 1.5, passes };
  const image = finish(await shoot([street()], { ...view, aim: [0, 66, 46] }));
  return canvasOf(image).toDataURL('image/png');
};
window.ready = true;

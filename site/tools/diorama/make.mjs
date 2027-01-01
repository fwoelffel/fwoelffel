// Draws the pictures of the dioramas (appendices C and D), by day and by
// night, into src/assets/dioramas/. Run by hand, never by the build:
//
//   node tools/diorama/make.mjs <Constellation's checkout> [passes]
//
// The checkout (https://github.com/fwoelffel/constellation) lends its kit, its
// browser and its app: run `npm install` there and in its tools/diorama first.
// Needs a graphics card and `cwebp`.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';

const [checkout, passes = '96'] = process.argv.slice(2);
if (!checkout) throw new Error('Give the path of a Constellation checkout.');
const { chromium } = createRequire(path.resolve(checkout, 'package.json'))(
  '@playwright/test',
);
const here = import.meta.dirname;
const kit = path.resolve(checkout, 'tools/diorama');
const out = path.join(here, '../../src/assets/dioramas');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'diorama-'));
fs.mkdirSync(out, { recursive: true });
const save = (name, png) => {
  const file = path.join(temp, `${name}.png`);
  fs.writeFileSync(file, png);
  execFileSync('cwebp', [
    ...['-quiet', '-q', '82', '-m', '6', file],
    ...['-o', path.join(out, `${name}.webp`)],
  ]);
};

const page = `<!doctype html><script type="importmap">{"imports":{"three":"./node_modules/three/build/three.module.js","three/addons/":"./node_modules/three/examples/jsm/"}}</script><script type="module" src="game.js"></script>`;
const server = http.createServer((ask, answer) => {
  const { pathname } = new URL(ask.url, 'http://x');
  if (pathname === '/')
    return answer.writeHead(200, { 'content-type': 'text/html' }).end(page);
  const file = path.join(
    pathname === '/game.js' ? here : kit,
    path.normalize(pathname),
  );
  fs.readFile(file, (error, data) =>
    error
      ? answer.writeHead(404).end()
      : answer.writeHead(200, { 'content-type': 'text/javascript' }).end(data),
  );
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const port = 5198;
const app = spawn(
  'node',
  ['node_modules/vite/bin/vite.js', '--port', `${port}`, '--strictPort'],
  { cwd: checkout, stdio: 'ignore' },
);
const browser = await chromium.launch({
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'],
});

try {
  for (const light of ['day', 'night']) {
    // Human in the loop: the model in game.js.
    const game = await browser.newPage();
    game.on('pageerror', (error) => console.error(error));
    game.on('console', (message) => console.error(message.text()));
    await game.goto(
      `http://127.0.0.1:${server.address().port}/?light=${light}`,
    );
    await game.waitForFunction('window.ready');
    const url = await game.evaluate((n) => window.game(n), +passes);
    save(`game-${light}`, Buffer.from(url.split(',')[1], 'base64'));
    await game.close();

    // Constellation: the app itself, on its demo sky, without its words.
    const sky = await browser.newPage({
      viewport: { width: 1440, height: 860 },
      deviceScaleFactor: 1.5,
      colorScheme: light === 'day' ? 'light' : 'dark',
      reducedMotion: 'reduce',
    });
    await sky.addInitScript(() => {
      const choices = { style: 'diorama', season: 'summer' };
      Object.assign(choices, { valley: 'life', goals: 'hidden' });
      for (const [key, value] of Object.entries(choices))
        localStorage.setItem(`constellation:${key}`, value);
    });
    for (let tries = 0; ; tries++)
      try {
        await sky.goto(
          `http://localhost:${port}/?sky=https://constellation.fwoelffel.me/demo-sky.json`,
        );
        break;
      } catch (error) {
        if (tries === 20) throw error;
        await new Promise((done) => setTimeout(done, 500));
      }
    await sky.waitForSelector('.tn-stage[data-there]', { state: 'attached' });
    await sky.addStyleTag({
      content:
        '.tn-edge, .tn-voice, .tn-acts { visibility: hidden !important }',
    });
    await sky.waitForTimeout(2500);
    save(
      `constellation-${light}`,
      await sky.screenshot({ clip: { x: 0, y: 50, width: 1440, height: 800 } }),
    );
    await sky.close();
  }
} finally {
  await browser.close();
  app.kill();
  server.close();
  fs.rmSync(temp, { recursive: true });
}

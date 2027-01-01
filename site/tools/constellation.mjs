// Takes the pictures of Constellation (appendix E), by day and by night, into
// src/assets/pictures/. Run by hand, never by the build:
//
//   node tools/constellation.mjs <Constellation's checkout>
//
// The checkout (https://github.com/fwoelffel/constellation) lends its browser
// and its app: run `npm install` there first. Needs `cwebp`.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';

const [checkout] = process.argv.slice(2);
if (!checkout) throw new Error('Give the path of a Constellation checkout.');
const { chromium } = createRequire(path.resolve(checkout, 'package.json'))(
  '@playwright/test',
);
const out = path.join(import.meta.dirname, '../src/assets/pictures');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'constellation-'));
const save = (name, png) => {
  const file = path.join(temp, `${name}.png`);
  fs.writeFileSync(file, png);
  execFileSync('cwebp', [
    ...['-quiet', '-q', '82', '-m', '6', file],
    ...['-o', path.join(out, `${name}.webp`)],
  ]);
};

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
    // The app itself, in its diorama style, on its demo sky, without its words.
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
  fs.rmSync(temp, { recursive: true });
}

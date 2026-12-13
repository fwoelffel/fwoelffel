/**
 * Keeps the astronomical clock (/appendices/clock, src/components/Clock.astro)
 * current: once a second it redraws the dial for the chosen date and counts
 * down to the next equinox. The date slider moves the dial up to six months
 * either way, at the same wall-clock time. Pause stops every update (WCAG
 * 2.2.2), and nothing runs while the tab is hidden.
 */
import { dial, greenRay } from './dial';
import { addDays, DAY, SECOND } from './sky';

export function initClock() {
  const root = document.querySelector<HTMLElement>('[data-clock]');
  if (!root) return;
  const el = <T extends Element = Element>(k: string) =>
    root.querySelector<T>(`[data-k="${k}"]`)!;
  const text = (k: string, value: string) => {
    const node = el(k);
    if (node.textContent !== value) node.textContent = value;
  };
  const attrs = (k: string, values: Record<string, string | number>) => {
    const node = el(k);
    for (const [name, value] of Object.entries(values))
      node.setAttribute(name, String(value));
  };

  const slider = root.querySelector<HTMLInputElement>('#clock-date')!;
  const pause = el<HTMLButtonElement>('pause');

  let offset = 0; // days
  // The equinox's offset in days, from today.
  const toEquinox = (now: number) =>
    Math.round((greenRay(now).equinox.ms - now) / DAY);
  let paused = false;
  let timer = 0;

  function render() {
    const now = Date.now();
    const d = dial(addDays(now, offset));
    attrs('label', { 'aria-label': d.label });
    for (const k of [
      'daySector',
      'sunLines',
      'extLines',
      'dayArc',
      'hand',
      'rays',
      'moon',
    ] as const)
      attrs(k, { d: d[k] });
    attrs('sun', { cx: d.sun.x, cy: d.sun.y });
    for (const k of ['dayLabel', 'riseLabel', 'setLabel'] as const) {
      attrs(k, { x: d[k].x, y: d[k].y, 'text-anchor': d[k].anchor });
      text(k, d[k].text);
    }
    attrs('ray', { visibility: d.ray ? 'visible' : 'hidden' });
    if (d.ray) {
      attrs('rayBeam', { d: d.ray.beam });
      attrs('rayLabel', {
        x: d.ray.label.x,
        y: d.ray.label.y,
        'text-anchor': d.ray.label.anchor,
      });
    }
    for (const k of ['time', 'date', 'rise', 'set', 'day'] as const)
      text(k, d.text[k]);
    text('moonName', d.text.moon);
    text('moonDetail', d.text.moonDetail);

    const ray = greenRay(now);
    text('eqName', ray.equinox.name);
    text('countdown', ray.countdown);
    text('eqWhen', ray.when);
    // The button turns back once the dial shows the equinox.
    const atEquinox = offset !== 0 && offset === toEquinox(now);
    text('toEquinox', atEquinox ? 'Back to today' : 'Show it on the dial');
    const shift = offset
      ? `${offset > 0 ? '+' : '−'}${Math.abs(offset)} d`
      : 'today';
    text('offsetLabel', shift);
    slider.setAttribute(
      'aria-valuetext',
      offset ? `${d.text.date} (${shift})` : 'today',
    );
  }

  function stop() {
    clearTimeout(timer);
    timer = 0;
  }

  // On the second, so the clock never shows a second late.
  function start() {
    stop();
    if (paused || document.hidden) return;
    const untilNextSecond = () => SECOND - (Date.now() % SECOND);
    const loop = () => {
      render();
      timer = window.setTimeout(loop, untilNextSecond());
    };
    timer = window.setTimeout(loop, untilNextSecond());
  }

  const setOffset = (days: number) => {
    // The slider's range (Clock.astro) is the only one.
    offset = Math.max(Number(slider.min), Math.min(Number(slider.max), days));
    slider.value = String(offset);
    render();
  };

  slider.addEventListener('input', () => setOffset(Number(slider.value)));
  el('today').addEventListener('click', () => setOffset(0));
  el('toEquinox').addEventListener('click', () => {
    const days = toEquinox(Date.now());
    setOffset(offset !== 0 && offset === days ? 0 : days);
  });
  pause.addEventListener('click', () => {
    paused = !paused;
    pause.textContent = paused ? 'Resume' : 'Pause';
    render();
    start();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (!paused) {
      render();
      start();
    }
  });

  root.querySelectorAll<HTMLElement>('[data-js]').forEach((node) => {
    node.hidden = false;
  });
  render();
  start();
}

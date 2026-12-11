/**
 * The datasheet's theme button: switches between the light and dark
 * palettes. Pages follow the system's scheme until the visitor picks the
 * other one; picking the system's own scheme again drops the pick. The pick
 * lives in localStorage and is applied before the first paint by an inline
 * script in Base.astro (data-theme on <html>, browser UI colour).
 */
type Scheme = 'light' | 'dark';

const system = window.matchMedia('(prefers-color-scheme: dark)');
const root = document.documentElement;

const current = (): Scheme =>
  (root.dataset.theme as Scheme | undefined) ??
  (system.matches ? 'dark' : 'light');

function apply(theme: Scheme | null) {
  if (theme) root.dataset.theme = theme;
  else delete root.dataset.theme;
  for (const meta of document.querySelectorAll<HTMLMetaElement>(
    'meta[name=theme-color]',
  )) {
    const scheme = meta.dataset.scheme;
    meta.media = theme
      ? scheme === theme
        ? 'all'
        : 'not all'
      : `(prefers-color-scheme: ${scheme})`;
  }
  try {
    if (theme) localStorage.setItem('theme', theme);
    else localStorage.removeItem('theme');
  } catch {
    // Storage off: the pick holds for this page only.
  }
}

export function initTheme() {
  for (const button of document.querySelectorAll<HTMLButtonElement>(
    '[data-theme-toggle]',
  )) {
    const label = () => {
      const next = current() === 'dark' ? 'light' : 'dark';
      button.setAttribute('aria-label', `Switch to ${next} theme`);
      button.title = `Switch to ${next} theme`;
    };
    button.addEventListener('click', () => {
      const next: Scheme = current() === 'dark' ? 'light' : 'dark';
      apply(next === (system.matches ? 'dark' : 'light') ? null : next);
      label();
    });
    system.addEventListener('change', label);
    label();
    button.hidden = false;
  }
}

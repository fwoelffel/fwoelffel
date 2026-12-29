/**
 * Link previews (og:image): one 1200×630 PNG per page, drawn at build time
 * like a small datasheet in the page's own colours (satori lays it out,
 * resvg rasterises it). Served at /og/<id>.png (src/pages/og/[id].png.ts).
 */
import { readFile } from 'node:fs/promises';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { annexes, identity } from '../config.ts';
import { markSvg } from './mark.ts';

export const ogSize = { width: 1200, height: 630 } as const;

interface Palette {
  ground: string;
  grid: string;
  sheet: string;
  ink: string;
  mute: string;
  accent: string;
}

/** The datasheet's light palette (landing.css). */
export const datasheet: Palette = {
  ground: '#e4e8e3',
  grid: '#cfd6cf',
  sheet: '#f6f7f4',
  ink: '#1b2420',
  mute: '#5a6860',
  accent: '#1f7a5a',
};

/** Each appendix's world, light values (night skies in dark: the cards',
 * Constellation's). */
const worlds: Record<string, Palette> = {
  cards: {
    ground: '#06070f',
    grid: '#1b2150',
    sheet: '#10143a',
    ink: '#c9d0ff',
    mute: '#8c93c8',
    accent: '#ffb300',
  },
  manyclaudes: {
    ground: '#e9ebfa',
    grid: '#d4d7f3',
    sheet: '#f5f6fd',
    ink: '#1c1e3a',
    mute: '#4d5180',
    accent: '#4a51c9',
  },
  clock: datasheet,
  assets: datasheet,
  'human-in-the-loop': datasheet,
  constellation: {
    ground: '#0b1231',
    grid: '#1a2350',
    sheet: '#0f1632',
    ink: '#dfe5f7',
    mute: '#a3afd2',
    accent: '#a9c4ff',
  },
  mileage: {
    ground: '#e6e9e0',
    grid: '#d3d8cb',
    sheet: '#fbfcf7',
    ink: '#1c1f1a',
    mute: '#51564d',
    accent: '#bd1a82',
  },
};

interface Preview {
  id: string;
  /** Small caps label, top left (the sheet's own label). */
  label: string;
  title: string;
  /** The line under the title. */
  subtitle: string;
  /** Spec rows (label, value), or one paragraph. */
  rows?: [string, string][];
  text?: string;
  palette: Palette;
}

export const previews: Preview[] = [
  {
    id: 'home',
    label: 'Datasheet',
    title: identity.fullName,
    subtitle: identity.role,
    rows: [
      ['Focus', `${identity.focus} · ${identity.stack.join(', ')}`],
      ['Domains', identity.domains.join(' · ')],
      [
        'Location',
        identity.remote ? `${identity.city} · Remote` : identity.city,
      ],
    ],
    palette: datasheet,
  },
  ...annexes.map((a) => {
    const id = a.href.split('/').pop()!;
    return {
      id,
      label: `Appendix ${a.letter}`,
      title: a.title,
      subtitle: a.kind,
      text: a.summary,
      palette: worlds[id] ?? datasheet,
    };
  }),
];

/** The preview of a page, by its path; the home page's for any other
 * (the appendices' index included). */
export const previewFor = (pathname: string) => {
  const id = pathname
    .replace(/(\/index)?(\.html)?$/, '')
    .split('/')
    .pop();
  return previews.find((p) => p.id === id) ?? previews[0]!;
};

// A tiny hyperscript for satori's element tree (no JSX here).
const h = (
  type: string,
  style: Record<string, unknown>,
  children?: unknown,
  props: Record<string, unknown> = {},
) => ({ type, props: { ...props, style, children } });

const svgUri = (svg: string) =>
  `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

const mark = (color: string, size: number) =>
  h('img', { width: size, height: size }, undefined, {
    src: svgUri(markSvg(color)),
  });

/** Graph paper: 40 px squares, as on the datasheet. */
const paper = (p: Palette) =>
  svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><path d="M0 .5H40M.5 0V40" stroke="${p.grid}" fill="none"/></svg>`,
  );

const tree = (preview: Preview) => {
  const p = preview.palette;
  const label = {
    fontSize: 22,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: p.mute,
  };
  const body = preview.rows
    ? h(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          borderTop: `2px solid ${p.ink}`,
        },
        preview.rows.map(([key, value]) =>
          h(
            'div',
            {
              display: 'flex',
              alignItems: 'baseline',
              padding: '8px 0',
              borderBottom: `1px solid ${p.grid}`,
            },
            [
              h('div', { ...label, width: 180, flexShrink: 0 }, key),
              h('div', { fontSize: 30, color: p.ink }, value),
            ],
          ),
        ),
      )
    : h(
        'div',
        {
          fontSize: 38,
          lineHeight: 1.3,
          color: p.ink,
          borderTop: `2px solid ${p.ink}`,
          paddingTop: 28,
        },
        preview.text,
      );

  return h(
    'div',
    {
      width: ogSize.width,
      height: ogSize.height,
      display: 'flex',
      boxSizing: 'border-box',
      padding: 40,
      backgroundColor: p.ground,
      backgroundImage: `url(${paper(p)})`,
      backgroundSize: '40px 40px',
      fontFamily: 'Bricolage Grotesque',
      fontWeight: 300,
    },
    h(
      'div',
      {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '36px 56px',
        backgroundColor: p.sheet,
        border: `2px solid ${p.ink}`,
      },
      [
        h('div', { display: 'flex', flexDirection: 'column' }, [
          h(
            'div',
            { ...label, color: p.accent, marginBottom: 12 },
            preview.label,
          ),
          h(
            'div',
            {
              fontSize: 84,
              fontWeight: 800,
              lineHeight: 1,
              letterSpacing: '-0.04em',
              color: p.ink,
            },
            preview.title,
          ),
          h(
            'div',
            { fontSize: 40, color: p.mute, marginTop: 8, marginBottom: 24 },
            preview.subtitle,
          ),
          body,
        ]),
        h(
          'div',
          { display: 'flex', alignItems: 'center', gap: 16, color: p.ink },
          [
            mark(p.accent, 44),
            h('div', { fontSize: 28, fontWeight: 800 }, identity.fullName),
            h(
              'div',
              { fontSize: 28, color: p.mute, marginLeft: 'auto' },
              identity.host,
            ),
          ],
        ),
      ],
    ),
  );
};

// shortcut: read from node_modules relative to the working directory, which
// is site/ for every build and dev run.
const font = (weight: number) =>
  readFile(
    `node_modules/@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-${weight}-normal.woff2`,
  ).then((data) => ({
    name: 'Bricolage Grotesque',
    data,
    weight: weight as 300 | 800,
    style: 'normal' as const,
  }));

export const renderPreview = async (preview: Preview) => {
  const svg = await satori(tree(preview) as never, {
    ...ogSize,
    fonts: await Promise.all([font(300), font(800)]),
  });
  return new Uint8Array(new Resvg(svg).render().asPng());
};

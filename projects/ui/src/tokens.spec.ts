import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

type Rgb = readonly [number, number, number];
type Scheme = 'light' | 'dark';

const css = readFileSync(join(dirname(expect.getState().testPath ?? ''), '..', 'styles', 'tokens.css'), 'utf8');

const SCHEMES: Scheme[] = ['light', 'dark'];
const AISLES = ['r-fl', 'r-frais', 'r-epi', 'r-surg', 'r-hyg', 'r-boul', 'r-bois', 'r-entr'];
const NAMES = [
  'paper',
  'paper-2',
  'card',
  'ink',
  'muted',
  'rule',
  'die',
  'accent',
  'accent-ink',
  'focus',
  'mark',
  'mark-ink',
  'glass',
  'glass-edge',
  'scrim',
  'error',
  'danger',
  'danger-ink',
  'r-ink',
  'shadow-ink',
  ...AISLES,
];

const COLOR = /oklch\(\s*([\d.]+)%\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*[\d.]+\s*)?\)|#([\da-f]{6})\b/gi;

const clamp = (value: number): number => Math.min(1, Math.max(0, value));

const oklchToRgb = (lightness: number, chroma: number, hue: number): Rgb => {
  const l = lightness / 100;
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const lms = [
    l + 0.3963377774 * a + 0.2158037573 * b,
    l - 0.1055613458 * a - 0.0638541728 * b,
    l - 0.0894841775 * a - 1.291485548 * b,
  ].map((c) => c ** 3) as [number, number, number];
  const [x, y, z] = lms;

  return [
    clamp(4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z),
    clamp(-1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z),
    clamp(-0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z),
  ];
};

const hexToRgb = (hex: string): Rgb => {
  const channel = (offset: number): number => parseInt(hex.slice(offset, offset + 2), 16) / 255;
  const toLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

  return [toLinear(channel(0)), toLinear(channel(2)), toLinear(channel(4))];
};

const declaration = (name: string): string => {
  const match = css.match(new RegExp(String.raw`--${name}:\s*([^;]+);`));

  if (!match) {
    throw new Error(`Token --${name} not found in tokens.css`);
  }

  return match[1] ?? '';
};

const token = (name: string, scheme: Scheme): Rgb => {
  const colors = [...declaration(name).matchAll(COLOR)];
  const color = colors[colors.length === 1 || scheme === 'light' ? 0 : 1];

  if (!color) {
    throw new Error(`Token --${name} is not an oklch or hex color`);
  }

  return color[4] ? hexToRgb(color[4]) : oklchToRgb(Number(color[1]), Number(color[2]), Number(color[3]));
};

const luminance = ([r, g, b]: Rgb): number => 0.2126 * r + 0.7152 * g + 0.0722 * b;

const contrast = (a: Rgb, b: Rgb): number => {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];

  return (lighter + 0.05) / (darker + 0.05);
};

describe('Design tokens', () => {
  it.each(NAMES)('declares --%s', (name) => {
    expect(declaration(name)).not.toBe('');
  });

  it.each(['paper', 'paper-2', 'card', 'ink', 'muted', 'rule', 'die', 'focus', 'error'])(
    'declares --%s for both schemes with light-dark()',
    (name) => {
      expect(declaration(name)).toMatch(/^light-dark\(/);
    },
  );
});

describe('Layout tokens', () => {
  it('declares the column width', () => {
    expect(declaration('column')).toBe('448px');
  });
});

describe('Design tokens contrast', () => {
  it.each(
    SCHEMES.flatMap(
      (scheme) =>
        [
          ['ink', 'paper', 4.5, scheme],
          ['ink', 'card', 4.5, scheme],
          ['muted', 'paper', 4.5, scheme],
          ['muted', 'card', 4.5, scheme],
          ['accent-ink', 'accent', 4.5, scheme],
          ['mark-ink', 'mark', 4.5, scheme],
          ['danger-ink', 'danger', 4.5, scheme],
          ['focus', 'paper', 3, scheme],
          ['focus', 'card', 3, scheme],
        ] as const,
    ),
  )('keeps --%s on --%s at %s:1 in %s', (foreground, background, minimum, scheme) => {
    expect(contrast(token(foreground, scheme), token(background, scheme))).toBeGreaterThanOrEqual(minimum);
  });

  it.each(SCHEMES.flatMap((scheme) => AISLES.map((aisle) => [aisle, scheme] as const)))(
    'keeps --r-ink on --%s at 4.5:1 in %s',
    (aisle, scheme) => {
      expect(contrast(token('r-ink', scheme), token(aisle, scheme))).toBeGreaterThanOrEqual(4.5);
    },
  );
});

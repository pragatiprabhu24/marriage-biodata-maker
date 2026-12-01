import type { BiodataColor, BiodataFont } from '@vivahcraft/shared';

/**
 * Fonts and colours for the printed biodata. Templates read them through CSS variables
 * (see BiodataPreview and the `bd-*` colours and fonts in tailwind.config.js).
 *
 * Every font stack ends in Noto families for the Indian scripts, so each language still
 * renders properly whichever style is chosen; the Latin font sets the overall character.
 */
const NOTO_SANS = ['Noto Sans Devanagari', 'Noto Sans Gujarati', 'Noto Sans Tamil', 'Noto Sans Telugu', 'Noto Sans Bengali', 'Noto Sans Kannada', 'Noto Sans Malayalam'];
const NOTO_SERIF = ['Noto Serif Devanagari', 'Noto Serif Gujarati', 'Noto Serif Tamil', 'Noto Serif Telugu', 'Noto Serif Bengali', 'Noto Serif Kannada', 'Noto Serif Malayalam'];

const stack = (latin: string[], indic: string[], generic: 'serif' | 'sans-serif') =>
  [...latin, ...indic].map((f) => `"${f}"`).concat(generic).join(', ');

export const FONT_STACKS: Record<BiodataFont, { heading: string; body: string }> = {
  classic: { heading: stack(['Cormorant Garamond'], NOTO_SERIF, 'serif'), body: stack(['Inter'], NOTO_SANS, 'sans-serif') },
  modern: { heading: stack(['Poppins'], NOTO_SANS, 'sans-serif'), body: stack(['Poppins'], NOTO_SANS, 'sans-serif') },
  traditional: { heading: stack(['Noto Serif'], NOTO_SERIF, 'serif'), body: stack(['Noto Serif'], NOTO_SERIF, 'serif') },
  elegant: { heading: stack(['Playfair Display'], NOTO_SERIF, 'serif'), body: stack(['Lora'], NOTO_SERIF, 'serif') },
};

/** Main colour (headings, bands) and its companion (rules, borders, ornaments), as hex. */
export const COLOR_THEMES: Record<BiodataColor, { accent: string; gold: string }> = {
  maroon: { accent: '#7B263A', gold: '#C7A66A' },
  royalBlue: { accent: '#1F3A7A', gold: '#C7A66A' },
  emerald: { accent: '#0F5A47', gold: '#C9A44C' },
  rose: { accent: '#A8325E', gold: '#D9A38F' },
  saffron: { accent: '#B4480F', gold: '#D9A441' },
  purple: { accent: '#5A2C82', gold: '#C9A46A' },
  charcoal: { accent: '#2B2B2B', gold: '#9C9C9C' },
};

const channels = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};

/** CSS variables for a biodata page. Colours are RGB channels so Tailwind opacity modifiers work. */
export function themeVars(font: BiodataFont, color: BiodataColor): React.CSSProperties {
  const f = FONT_STACKS[font] ?? FONT_STACKS.classic;
  const c = COLOR_THEMES[color] ?? COLOR_THEMES.maroon;
  return {
    '--bd-accent': channels(c.accent),
    '--bd-gold': channels(c.gold),
    '--bd-heading': f.heading,
    '--bd-body': f.body,
  } as React.CSSProperties;
}

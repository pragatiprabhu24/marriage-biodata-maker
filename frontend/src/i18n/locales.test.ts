import { describe, expect, it } from 'vitest';
import en from './locales/en.json';
import hi from './locales/hi.json';
import mr from './locales/mr.json';
import gu from './locales/gu.json';
import ta from './locales/ta.json';
import te from './locales/te.json';
import bn from './locales/bn.json';
import kn from './locales/kn.json';
import ml from './locales/ml.json';

type Tree = { [key: string]: unknown };
const entries = (o: Tree, prefix = ''): [string, string][] =>
  Object.entries(o).flatMap(([k, v]) =>
    v && typeof v === 'object' && !Array.isArray(v) ? entries(v as Tree, `${prefix}${k}.`) : [[`${prefix}${k}`, String(v)]],
  );
/** Interpolations ({{count}}) and inline tags (<terms>…</terms>) must survive translation. */
const tokens = (s: string) => (s.match(/{{\w+}}|<\/?\w+>/g) ?? []).sort().join(',');

/**
 * Every visible section must be fully translated, so no page turns half-English.
 * Exceptions: pricing and billing are hidden while VivahCraft is free (BILLING_ENABLED), and the
 * legal pages are draft text that stays in English until a lawyer has approved it.
 */
const UNTRANSLATED = new Set(['price', 'billing', 'legal']);
const SECTIONS = Object.keys(en).filter((s) => !UNTRANSLATED.has(s));
const others = { hi, mr, gu, ta, te, bn, kn, ml } as Record<string, Tree>;

describe('translations', () => {
  for (const section of SECTIONS) {
    it(`every language has every "${section}" string with the same placeholders`, () => {
      const expected = entries((en as Tree)[section] as Tree);
      for (const [code, locale] of Object.entries(others)) {
        const actual = new Map(entries((locale[section] ?? {}) as Tree));
        expect([...actual.keys()].sort(), code).toEqual(expected.map(([k]) => k).sort());
        for (const [key, value] of expected) {
          expect(tokens(actual.get(key) ?? ''), `${code} ${section}.${key}`).toBe(tokens(value));
        }
      }
    });
  }
});

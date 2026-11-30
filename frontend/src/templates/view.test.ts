import { describe, expect, it } from 'vitest';
import { LANGUAGE_CODES, NAKSHATRAS, RASHIS, biodataContentSchema } from '@vivahcraft/shared';
import en from '@/i18n/locales/en.json';
import hi from '@/i18n/locales/hi.json';
import mr from '@/i18n/locales/mr.json';
import gu from '@/i18n/locales/gu.json';
import ta from '@/i18n/locales/ta.json';
import te from '@/i18n/locales/te.json';
import bn from '@/i18n/locales/bn.json';
import kn from '@/i18n/locales/kn.json';
import ml from '@/i18n/locales/ml.json';
import { astroName } from '@/i18n/astro';
import { buildSampleView, buildView, formatDate, formatHeight } from './view';

const content = (input: Record<string, unknown>) => biodataContentSchema.parse(input);

const keys = (o: object, prefix = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]));

describe('biodata labels', () => {
  it('every language has every printed label', () => {
    const expected = keys(en.bio).sort();
    for (const [code, locale] of Object.entries({ hi, mr, gu, ta, te, bn, kn, ml })) {
      expect(keys(locale.bio).sort(), code).toEqual(expected);
    }
  });

  it('every language names every rashi and nakshatra', () => {
    for (const lang of LANGUAGE_CODES) {
      for (const r of RASHIS) expect(astroName('rashi', r, lang), `${lang} ${r}`).not.toBe('');
      for (const n of NAKSHATRAS) expect(astroName('nakshatra', n, lang), `${lang} ${n}`).not.toBe('');
    }
  });
});

describe('buildView', () => {
  it('joins the name and leaves out empty fields and sections', () => {
    const v = buildView(content({ personal: { firstName: 'Ananya', lastName: 'Deshmukh' }, career: { education: 'MBA' } }), { lang: 'en' });
    expect(v.name).toBe('Ananya Deshmukh');
    expect(v.sections.map((s) => s.id)).toEqual(['career']);
    expect(v.sections[0]!.rows).toEqual([{ label: 'Education', value: 'MBA' }]);
    expect(v.about).toBeNull();
    expect(v.photo).toBeNull();
  });

  it('prints labels and choices in the biodata language', () => {
    const v = buildView(content({
      personal: { maritalStatus: 'neverMarried', religion: 'हिंदू', diet: 'vegetarian' },
      horoscope: { rashi: 'mithun', nakshatra: 'mrigashira', gan: 'dev' },
    }), { lang: 'mr' });
    expect(v.title).toBe('विवाह परिचय पत्र');
    expect(v.sections[0]!.rows).toEqual([
      { label: 'वैवाहिक स्थिती', value: 'अविवाहित' },
      { label: 'धर्म', value: 'हिंदू' },
      { label: 'आहार', value: 'शाकाहारी' },
    ]);
    expect(v.sections[1]!.rows).toEqual([
      { label: 'रास', value: 'मिथुन' },
      { label: 'नक्षत्र', value: 'मृग' },
      { label: 'गण', value: 'देव' },
    ]);
  });

  it('formats parents, siblings, weight and phone numbers', () => {
    const v = buildView(content({
      personal: { weight: '55' },
      family: { father: 'late', fatherName: 'Rajesh', fatherOccupation: 'Business', motherOccupation: 'Teacher', brothers: '2', marriedBrothers: '1', sisters: '0', marriedSisters: '0' },
      contact: { phone: '+91 98765 43210', phone3: '020 2345 6789', address: 'MG Road', state: 'Maharashtra', country: 'India' },
    }), { lang: 'en' });
    const rows = Object.fromEntries(v.sections.flatMap((s) => s.rows.map((r) => [r.label, r.value])));
    expect(rows.Weight).toBe('55 kg');
    expect(rows.Father).toBe('Late Rajesh (Business)');
    expect(rows.Mother).toBe('Teacher');
    expect(rows.Brothers).toBe('2 (1 married)');
    expect(rows.Sisters).toBe('0');
    expect(rows.Phone).toBe('+91 98765 43210, 020 2345 6789');
    expect(rows.Address).toBe('MG Road, Maharashtra, India');
  });

  it('prints partner expectations as rows plus free text', () => {
    const v = buildView(content({ expectations: { maxAgeDifference: '3', minHeight: '68', manglik: 'any', other: 'Kind and caring' } }), { lang: 'en' });
    const s = v.sections.find((x) => x.id === 'expectations')!;
    expect(s.rows).toEqual([
      { label: 'Age difference', value: 'Up to 3 years' },
      { label: 'Minimum height', value: '5 ft 8 in' },
      { label: 'Manglik', value: 'No preference' },
    ]);
    expect(s.text).toBe('Kind and caring');
  });

  it('respects hidden sections and the photo switch', () => {
    const c = content({
      horoscope: { rashi: 'mesh' }, contact: { phone: '+91 98765 43210' }, expectations: { other: 'Kind' },
      show: { horoscope: false, contact: false, expectations: false, photo: false },
    });
    const v = buildView(c, { lang: 'en', photoUrl: '/api/biodata/x/photo?v=1' });
    expect(v.sections).toEqual([]);
    expect(v.photo).toBeNull();
    const shown = buildView({ ...c, show: { horoscope: true, contact: true, expectations: true, photo: true } }, { lang: 'en', photoUrl: '/p' });
    expect(shown.sections.map((s) => s.id)).toEqual(['horoscope', 'expectations', 'contact']);
    expect(shown.photo).toEqual({ url: '/p' });
  });

  it('builds the marketing sample', () => {
    const v = buildSampleView('en');
    expect(v.name).toBe('Ananya Deshmukh');
    expect(v.photo).toBe('placeholder');
    expect(v.sections.map((s) => s.id)).toEqual(['personal', 'career', 'family']);
  });
});

describe('formatting', () => {
  it('formats dates in the biodata language', () => {
    expect(formatDate('1998-03-14', 'en')).toBe('14 March 1998');
    expect(formatDate('1998-03-14', 'hi')).toContain('मार्च');
  });

  it('formats heights stored in inches', () => {
    expect(formatHeight('64', 'en')).toBe('5 ft 4 in');
    expect(formatHeight('64', 'mr')).toBe('5 फूट 4 इंच');
    expect(formatHeight('5 ft 4 in', 'en')).toBe('5 ft 4 in');
  });
});

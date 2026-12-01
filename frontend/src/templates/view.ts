import { emptyBiodataContent, fullName, type BiodataColor, type BiodataContent, type BiodataFont, type LanguageCode } from '@vivahcraft/shared';
import i18n from '@/i18n';
import { astroName } from '@/i18n/astro';

/** Render-ready biodata, independent of where the data came from. */
export interface BiodataView {
  /** Language the biodata is printed in. */
  lang: LanguageCode;
  title: string;
  name: string;
  /** `placeholder` draws the illustrated portrait used on sample documents; null hides the photo frame. */
  photo: { url: string } | 'placeholder' | null;
  sections: ViewSection[];
  about: { heading: string; text: string } | null;
  /** Font style and colour chosen in the Design step. */
  style: { font: BiodataFont; color: BiodataColor };
}
export interface Row { label: string; value: string }
export interface ViewSection {
  id: 'personal' | 'horoscope' | 'career' | 'family' | 'expectations' | 'contact';
  heading: string;
  rows: Row[];
  /** Free text printed after the rows (e.g. other partner expectations). */
  text?: string;
}

/** Locale tag for Intl formatting; Indian conventions for every language. */
const locale = (lang: LanguageCode) => `${lang}-IN`;

export function formatDate(value: string, lang: LanguageCode): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const d = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat(locale(lang), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
}

export function formatTime(value: string, lang: LanguageCode): string {
  if (!/^\d{2}:\d{2}$/.test(value)) return value;
  return new Intl.DateTimeFormat(locale(lang), { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date(`1970-01-01T${value}:00Z`));
}

/** Height is stored in inches ("64"); anything else (sample text) is shown as is. */
export function formatHeight(value: string, lang: LanguageCode): string {
  if (!/^\d+$/.test(value)) return value;
  const inches = Number(value);
  return i18n.getFixedT(lang)('bio.heightValue', { ft: Math.floor(inches / 12), in: inches % 12 });
}

interface BuildOptions {
  lang: LanguageCode;
  photoUrl?: string | null;
  /** Sample documents show an illustrated portrait when there is no photo. */
  placeholderPhoto?: boolean;
}

/**
 * Turns entered details into what the templates print, in the given language.
 * Empty fields are left out, and so is any section that ends up empty or that the person hid.
 */
export function buildView(c: BiodataContent, { lang, photoUrl, placeholderPhoto }: BuildOptions): BiodataView {
  const t = i18n.getFixedT(lang);
  const rows = (pairs: [string, string][]): Row[] =>
    pairs.filter(([, value]) => value.trim() !== '').map(([key, value]) => ({ label: t(`bio.${key}`), value }));
  const opt = (group: string, value: string) => (value ? t(`bio.${group}.${value}`) : '');
  const yesNo = (v: string) => opt('yesNo', v);
  const number = (v: string, key: string, unit: 'kg' | 'count') => (v ? t(key, { [unit]: Number(v) }) : '');

  const p = c.personal;
  const h = c.horoscope;
  const k = c.career;
  const f = c.family;
  const e = c.expectations;

  const parent = (status: string, name: string, work: string) => {
    const who = status === 'late' && name ? `${t('bio.late')} ${name}` : name;
    if (who && work) return `${who} (${work})`;
    return who || work || (status === 'late' ? t('bio.late') : '');
  };
  const siblings = (count: string, married: string) => {
    if (count === '') return '';
    if (married === '' || count === '0') return count;
    return t('bio.siblingCount', { count: Number(count), married });
  };
  const phones = [c.contact.phone, c.contact.phone2, c.contact.phone3, c.contact.phone4].filter(Boolean).join(', ');
  const address = [c.contact.address, c.contact.state, c.contact.country].filter(Boolean).join(', ');

  const sections: ViewSection[] = [
    {
      id: 'personal', heading: t('bio.personal'),
      rows: rows([
        ['gender', opt('genderOpt', p.gender)],
        ['dob', formatDate(p.dateOfBirth, lang)],
        ['height', formatHeight(p.height, lang)],
        ['weight', number(p.weight, 'bio.weightValue', 'kg')],
        ['maritalStatus', opt('marital', p.maritalStatus)],
        ['religion', p.religion],
        ['caste', p.caste],
        ['subCaste', p.subCaste],
        ['motherTongue', p.motherTongue],
        ['bloodGroup', p.bloodGroup],
        ['complexion', opt('complexionOpt', p.complexion)],
        ['diet', opt('dietOpt', p.diet)],
        ['spectacles', yesNo(p.spectacles)],
        ['lenses', yesNo(p.lenses)],
        ['physicallyChallenged', yesNo(p.physicallyChallenged)],
      ]),
    },
    {
      id: 'horoscope', heading: t('bio.horoscope'),
      rows: c.show.horoscope ? rows([
        ['timeOfBirth', formatTime(h.timeOfBirth, lang)],
        ['placeOfBirth', h.placeOfBirth],
        ['rashi', astroName('rashi', h.rashi, lang)],
        ['nakshatra', astroName('nakshatra', h.nakshatra, lang)],
        ['charan', h.charan],
        ['nadi', astroName('nadi', h.nadi, lang)],
        ['gan', astroName('gan', h.gan, lang)],
        ['manglik', opt('manglikOpt', h.manglik)],
        ['gotra', h.gotra],
      ]) : [],
    },
    {
      id: 'career', heading: t('bio.career'),
      rows: rows([
        ['educationLevel', opt('educationLevelOpt', k.educationLevel)],
        ['education', k.education],
        ['occupationType', opt('occupationTypeOpt', k.occupationType)],
        ['occupation', k.occupation],
        ['income', k.income],
        ['workLocation', k.workLocation],
      ]),
    },
    {
      id: 'family', heading: t('bio.family'),
      rows: rows([
        ['father', parent(f.father, f.fatherName, f.fatherOccupation)],
        ['mother', parent(f.mother, f.motherName, f.motherOccupation)],
        ['brothers', siblings(f.brothers, f.marriedBrothers)],
        ['sisters', siblings(f.sisters, f.marriedSisters)],
        ['siblings', f.siblings],
        ['familyType', opt('familyTypeOpt', f.familyType)],
        ['parentsResidingIn', f.parentsResidingIn],
        ['hometown', f.hometown],
        ['nativeTaluka', f.nativeTaluka],
        ['mama', f.mama],
        ['interCaste', yesNo(f.interCaste)],
        ['relativeSurnames', f.relativeSurnames],
        ['familyWealth', f.familyWealth],
      ]),
    },
    {
      id: 'expectations', heading: t('bio.expectations'),
      rows: c.show.expectations ? rows([
        ['preferredCities', e.preferredCities],
        ['caste', e.caste],
        ['ageDifference', number(e.maxAgeDifference, 'bio.ageDifferenceValue', 'count')],
        ['minHeight', formatHeight(e.minHeight, lang)],
        ['education', e.education],
        ['occupation', e.occupation],
        ['income', e.income],
        ['manglik', opt('manglikOpt', e.manglik)],
      ]) : [],
      text: c.show.expectations ? e.other : '',
    },
    {
      id: 'contact', heading: t('bio.contact'),
      rows: c.show.contact ? rows([
        ['contactPerson', c.contact.contactPerson],
        ['phone', phones],
        ['email', c.contact.email],
        ['address', address],
      ]) : [],
    },
  ];

  const photo = c.show.photo && photoUrl ? { url: photoUrl } : placeholderPhoto ? 'placeholder' : null;
  return {
    lang,
    title: t('bio.title'),
    name: fullName(p),
    photo,
    sections: sections.filter((s) => s.rows.length > 0 || Boolean(s.text)),
    about: c.about.aboutMe ? { heading: t('bio.about'), text: c.about.aboutMe } : null,
    style: { font: c.style.font, color: c.style.color },
  };
}

/**
 * Sample biodata in the given language, used by marketing previews and the template picker.
 * `name` and `style` let the home page show a visitor's own name and chosen look on the sample.
 */
export function buildSampleView(lang: LanguageCode, overrides: { name?: string; style?: Partial<BiodataContent['style']> } = {}): BiodataView {
  const t = i18n.getFixedT(lang);
  const s = (key: string) => t(`bio.sample.${key}`);
  const c = emptyBiodataContent();
  c.style = { ...c.style, ...overrides.style };
  // Sample values are pre-translated display text, so they bypass the stored-value formats.
  c.personal = { ...c.personal, firstName: overrides.name?.trim() || s('name'), dateOfBirth: s('dob'), height: s('height'), religion: s('religion') };
  c.career = { ...c.career, education: s('education'), occupation: s('occupation'), income: s('income'), workLocation: s('location') };
  c.family = { ...c.family, fatherName: s('father'), motherName: s('mother'), siblings: s('siblings') };
  c.about = { aboutMe: s('about') };
  return buildView(c, { lang, placeholderPhoto: true });
}

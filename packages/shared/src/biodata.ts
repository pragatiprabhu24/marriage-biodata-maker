import { z } from 'zod';

/**
 * The details a person enters into a biodata. Shared by the editor (validation as you type)
 * and the API (validation on save), so both accept exactly the same data.
 *
 * Every field is optional and defaults to empty, so `{}` (a freshly created biodata) parses
 * to a complete, blank document. Empty fields are never printed on the biodata.
 * Choice fields store a language-neutral code; labels are translated when printed.
 */

const text = (max: number) => z.string().trim().max(max, 'editor.errors.tooLong').default('');
const choice = <T extends readonly [string, ...string[]]>(values: T) => z.enum(['', ...values]).default('');
const numberIn = (min: number, max: number, message: string) =>
  z.string().default('').refine((v) => v === '' || (/^\d{1,3}$/.test(v) && Number(v) >= min && Number(v) <= max), message);

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const PHONE = /^\+?[0-9][0-9 ()-]{5,18}[0-9]$/;

export const HEIGHT_MIN_IN = 48; // 4 ft 0 in
export const HEIGHT_MAX_IN = 84; // 7 ft 0 in
export const WEIGHT_MIN_KG = 35;
export const WEIGHT_MAX_KG = 150;
export const MAX_SIBLINGS = 9;
export const MAX_AGE_DIFFERENCE = 15;

export const YES_NO = ['yes', 'no'] as const;
export const GENDERS = ['female', 'male'] as const;
export const MARITAL_STATUSES = ['neverMarried', 'divorced', 'widowed', 'awaitingDivorce'] as const;
export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;
export const COMPLEXIONS = ['fair', 'wheatish', 'wheatishBrown', 'dark'] as const;
export const DIETS = ['vegetarian', 'nonVegetarian', 'eggetarian', 'vegan', 'jain'] as const;
export const RASHIS = ['mesh', 'vrishabh', 'mithun', 'kark', 'simha', 'kanya', 'tula', 'vrishchik', 'dhanu', 'makar', 'kumbh', 'meen'] as const;
export const NAKSHATRAS = [
  'ashwini', 'bharani', 'krittika', 'rohini', 'mrigashira', 'ardra', 'punarvasu', 'pushya', 'ashlesha',
  'magha', 'purvaPhalguni', 'uttaraPhalguni', 'hasta', 'chitra', 'swati', 'vishakha', 'anuradha', 'jyeshtha',
  'mula', 'purvaAshadha', 'uttaraAshadha', 'shravana', 'dhanishtha', 'shatabhisha', 'purvaBhadrapada', 'uttaraBhadrapada', 'revati',
] as const;
export const CHARANS = ['1', '2', '3', '4'] as const;
export const NADIS = ['adi', 'madhya', 'antya'] as const;
export const GANS = ['dev', 'manushya', 'rakshas'] as const;
export const MANGLIK_OPTIONS = ['yes', 'no', 'partial'] as const;
export const MANGLIK_PREFERENCES = ['yes', 'no', 'partial', 'any'] as const;
export const EDUCATION_LEVELS = ['highSchool', 'diploma', 'graduate', 'postGraduate', 'doctorate', 'engineering', 'medical', 'law', 'ca', 'other'] as const;
export const OCCUPATION_TYPES = ['privateJob', 'governmentJob', 'business', 'selfEmployed', 'professional', 'student', 'notWorking'] as const;
export const PARENT_STATUSES = ['alive', 'late'] as const;
export const FAMILY_TYPES = ['joint', 'nuclear'] as const;
/** Look of the printed biodata, chosen in the Design step. The first entry is the default. */
export const BIODATA_FONTS = ['classic', 'modern', 'traditional', 'elegant'] as const;
export const BIODATA_COLORS = ['maroon', 'royalBlue', 'emerald', 'rose', 'saffron', 'purple', 'charcoal'] as const;
export type BiodataFont = (typeof BIODATA_FONTS)[number];
export type BiodataColor = (typeof BIODATA_COLORS)[number];

const dateOfBirth = z
  .string()
  .default('')
  .refine((v) => {
    if (v === '') return true;
    if (!ISO_DATE.test(v)) return false;
    const d = new Date(`${v}T00:00:00Z`);
    if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v) return false;
    return d.getUTCFullYear() >= 1930 && d.getTime() <= Date.now();
  }, 'editor.errors.date');

/** Height in whole inches, 4 ft to 7 ft. */
const height = numberIn(HEIGHT_MIN_IN, HEIGHT_MAX_IN, 'editor.errors.height');
const siblingCount = numberIn(0, MAX_SIBLINGS, 'editor.errors.count');
const phone = z.string().trim().default('').refine((v) => v === '' || PHONE.test(v), 'editor.errors.phone');

export const biodataContentSchema = z.object({
  personal: z.object({
    firstName: text(40),
    middleName: text(40),
    lastName: text(40),
    gender: choice(GENDERS),
    dateOfBirth,
    height,
    weight: numberIn(WEIGHT_MIN_KG, WEIGHT_MAX_KG, 'editor.errors.weight'),
    maritalStatus: choice(MARITAL_STATUSES),
    religion: text(60),
    caste: text(60),
    subCaste: text(60),
    motherTongue: text(60),
    bloodGroup: choice(BLOOD_GROUPS),
    complexion: choice(COMPLEXIONS),
    diet: choice(DIETS),
    spectacles: choice(YES_NO),
    lenses: choice(YES_NO),
    physicallyChallenged: choice(YES_NO),
  }).default({}),
  horoscope: z.object({
    timeOfBirth: z.string().default('').refine((v) => v === '' || TIME.test(v), 'editor.errors.time'),
    placeOfBirth: text(80),
    rashi: choice(RASHIS),
    nakshatra: choice(NAKSHATRAS),
    charan: choice(CHARANS),
    nadi: choice(NADIS),
    gan: choice(GANS),
    manglik: choice(MANGLIK_OPTIONS),
    gotra: text(80),
  }).default({}),
  career: z.object({
    educationLevel: choice(EDUCATION_LEVELS),
    education: text(200),
    occupationType: choice(OCCUPATION_TYPES),
    occupation: text(200),
    income: text(60),
    workLocation: text(100),
  }).default({}),
  family: z.object({
    father: choice(PARENT_STATUSES),
    fatherName: text(80),
    fatherOccupation: text(80),
    mother: choice(PARENT_STATUSES),
    motherName: text(80),
    motherOccupation: text(80),
    brothers: siblingCount,
    marriedBrothers: siblingCount,
    sisters: siblingCount,
    marriedSisters: siblingCount,
    siblings: text(200),
    familyType: choice(FAMILY_TYPES),
    parentsResidingIn: text(100),
    hometown: text(100),
    nativeTaluka: text(80),
    mama: text(120),
    interCaste: choice(YES_NO),
    relativeSurnames: text(300),
    familyWealth: text(300),
  }).default({}).superRefine((f, ctx) => {
    const tooMany = (married: string, total: string) => married !== '' && Number(married) > Number(total || 0);
    if (tooMany(f.marriedBrothers, f.brothers)) ctx.addIssue({ code: 'custom', path: ['marriedBrothers'], message: 'editor.errors.married' });
    if (tooMany(f.marriedSisters, f.sisters)) ctx.addIssue({ code: 'custom', path: ['marriedSisters'], message: 'editor.errors.married' });
  }),
  expectations: z.object({
    preferredCities: text(150),
    caste: text(80),
    maxAgeDifference: numberIn(0, MAX_AGE_DIFFERENCE, 'editor.errors.count'),
    minHeight: height,
    education: text(200),
    occupation: text(200),
    income: text(60),
    manglik: choice(MANGLIK_PREFERENCES),
    other: text(500),
  }).default({}),
  contact: z.object({
    contactPerson: text(80),
    phone,
    phone2: phone,
    phone3: phone,
    phone4: phone,
    email: z.string().trim().max(120).default('').refine((v) => v === '' || z.string().email().safeParse(v).success, 'editor.errors.email'),
    address: text(250),
    state: text(60),
    country: text(60),
  }).default({}),
  about: z.object({
    aboutMe: text(800),
  }).default({}),
  /** Sections the person chose to leave off the printed biodata, even if filled in. */
  show: z.object({
    photo: z.boolean().default(true),
    horoscope: z.boolean().default(true),
    contact: z.boolean().default(true),
    expectations: z.boolean().default(true),
  }).default({}),
  style: z.object({
    font: z.enum(BIODATA_FONTS).catch('classic').default('classic'),
    color: z.enum(BIODATA_COLORS).catch('maroon').default('maroon'),
  }).default({}),
});

export type BiodataContent = z.output<typeof biodataContentSchema>;
export type BiodataContentInput = z.input<typeof biodataContentSchema>;

export const emptyBiodataContent = (): BiodataContent => biodataContentSchema.parse({});

/** Full name as printed: first, middle and last name, skipping blanks. */
export const fullName = (p: Pick<BiodataContent['personal'], 'firstName' | 'middleName' | 'lastName'>) =>
  [p.firstName, p.middleName, p.lastName].map((s) => s.trim()).filter(Boolean).join(' ');

/** Parses stored content; anything unreadable becomes a blank document instead of an error. */
export function parseBiodataContent(raw: unknown): BiodataContent {
  const value = typeof raw === 'string' ? safeJson(raw) : raw;
  const migrated = migrateLegacy(value);
  const parsed = biodataContentSchema.safeParse(migrated ?? {});
  if (parsed.success) return parsed.data;
  // Keep every section that is still valid rather than discarding the whole document.
  const base = emptyBiodataContent();
  const source = (migrated ?? {}) as Record<string, unknown>;
  const shape = biodataContentSchema.shape;
  for (const key of Object.keys(shape) as (keyof typeof shape)[]) {
    const section = shape[key].safeParse(source[key]);
    if (section.success) (base as Record<string, unknown>)[key] = section.data;
  }
  return base;
}

function safeJson(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch {
    return {};
  }
}

type Loose = Record<string, unknown>;
const obj = (v: unknown): Loose => (v && typeof v === 'object' ? { ...(v as Loose) } : {});

/**
 * Converts biodata saved by the first editor version (single full name, birth time/place and
 * education under "personal", free-text expectations under "about") to the current layout.
 */
function migrateLegacy(raw: unknown): unknown {
  const c = obj(raw);
  const personal = obj(c.personal);
  if (!('fullName' in personal) && !('education' in personal) && !('timeOfBirth' in personal)) return raw;

  const horoscope = obj(c.horoscope);
  const career = obj(c.career);
  const family = obj(c.family);
  const about = obj(c.about);
  const expectations = obj(c.expectations);
  const move = (from: Loose, fromKey: string, to: Loose, toKey: string) => {
    if (typeof from[fromKey] === 'string' && from[fromKey] !== '' && !to[toKey]) to[toKey] = from[fromKey];
    delete from[fromKey];
  };

  move(personal, 'fullName', personal, 'firstName');
  move(personal, 'timeOfBirth', horoscope, 'timeOfBirth');
  move(personal, 'placeOfBirth', horoscope, 'placeOfBirth');
  move(personal, 'education', career, 'education');
  move(personal, 'occupation', career, 'occupation');
  move(personal, 'income', career, 'income');
  move(personal, 'location', career, 'workLocation');
  move(family, 'nativePlace', family, 'hometown');
  move(about, 'expectations', expectations, 'other');

  // Rashi / nakshatra used to be free text; keep them only if they match a known name.
  for (const [key, list] of [['rashi', RASHIS], ['nakshatra', NAKSHATRAS]] as const) {
    const v = typeof horoscope[key] === 'string' ? (horoscope[key] as string).toLowerCase().replace(/\s+/g, '') : '';
    horoscope[key] = (list as readonly string[]).find((code) => code.toLowerCase() === v) ?? '';
  }

  return { ...c, personal, horoscope, career, family, about, expectations };
}

export const biodataTitleSchema = z.string().trim().min(1, 'biodata.titleRequired').max(120, 'biodata.titleTooLong');

import type { BiodataContent } from '@vivahcraft/shared';

/** Editor steps that hold details; Design only holds the look, so it never counts. */
export const COMPLETABLE_STEPS = ['personal', 'horoscope', 'career', 'family', 'expectations', 'contact', 'about', 'photo'] as const;
export type CompletableStep = (typeof COMPLETABLE_STEPS)[number];

const filled = (...values: string[]) => values.every((v) => v.trim() !== '');
const any = (...values: string[]) => values.some((v) => v.trim() !== '');

/**
 * Whether each step has its key details. Every field stays optional to save; this only drives
 * the ticks and the "Biodata completed" badge. A section the person hid from the biodata counts as done.
 */
export function stepCompletion(c: BiodataContent, hasPhoto: boolean): Record<CompletableStep, boolean> {
  const p = c.personal;
  const h = c.horoscope;
  return {
    personal: filled(p.firstName, p.lastName, p.gender, p.dateOfBirth, p.height, p.maritalStatus),
    horoscope: !c.show.horoscope || filled(h.timeOfBirth, h.placeOfBirth, h.rashi),
    career: any(c.career.educationLevel, c.career.education) && any(c.career.occupationType, c.career.occupation),
    family: filled(c.family.fatherName, c.family.motherName),
    expectations: !c.show.expectations || any(...Object.values(c.expectations)),
    contact: !c.show.contact || filled(c.contact.contactPerson, c.contact.phone),
    about: filled(c.about.aboutMe),
    photo: !c.show.photo || hasPhoto,
  };
}

export function completionSummary(c: BiodataContent, hasPhoto: boolean) {
  const steps = stepCompletion(c, hasPhoto);
  const done = COMPLETABLE_STEPS.filter((s) => steps[s]).length;
  return { steps, done, total: COMPLETABLE_STEPS.length, complete: done === COMPLETABLE_STEPS.length };
}

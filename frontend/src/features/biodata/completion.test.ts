import { describe, expect, it } from 'vitest';
import { biodataContentSchema } from '@vivahcraft/shared';
import { completionSummary } from './completion';

const content = (input: Record<string, unknown>) => biodataContentSchema.parse(input);

const full = {
  personal: { firstName: 'Ananya', lastName: 'Deshmukh', gender: 'female', dateOfBirth: '1998-03-14', height: '64', maritalStatus: 'neverMarried' },
  horoscope: { timeOfBirth: '06:30', placeOfBirth: 'Pune', rashi: 'mithun' },
  career: { educationLevel: 'postGraduate', occupation: 'Financial Analyst' },
  family: { fatherName: 'Rajesh Deshmukh', motherName: 'Sunita Deshmukh' },
  expectations: { preferredCities: 'Pune' },
  contact: { contactPerson: 'Rajesh Deshmukh', phone: '+91 98765 43210' },
  about: { aboutMe: 'Warm and family-oriented.' },
};

describe('completionSummary', () => {
  it('a blank biodata has nothing done', () => {
    const s = completionSummary(content({}), false);
    expect(s.done).toBe(0);
    expect(s.total).toBe(8);
    expect(s.complete).toBe(false);
  });

  it('is complete once every step has its key details and a photo', () => {
    expect(completionSummary(content(full), true).complete).toBe(true);
    const noPhoto = completionSummary(content(full), false);
    expect(noPhoto.complete).toBe(false);
    expect(noPhoto.steps.photo).toBe(false);
  });

  it('counts a hidden section as done', () => {
    const hidden = content({ ...full, horoscope: {}, expectations: {}, show: { horoscope: false, expectations: false, photo: false } });
    const s = completionSummary(hidden, false);
    expect(s.steps.horoscope).toBe(true);
    expect(s.steps.expectations).toBe(true);
    expect(s.steps.photo).toBe(true);
    expect(s.complete).toBe(true);
  });

  it('needs every key personal detail, not just a name', () => {
    const s = completionSummary(content({ personal: { firstName: 'Ananya', lastName: 'Deshmukh' } }), false);
    expect(s.steps.personal).toBe(false);
  });
});

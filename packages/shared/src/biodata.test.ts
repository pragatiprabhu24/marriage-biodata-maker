import { describe, expect, it } from 'vitest';
import { biodataContentSchema, emptyBiodataContent, fullName, parseBiodataContent } from './biodata';

const ok = (input: Record<string, unknown>) => biodataContentSchema.safeParse(input).success;
const withPersonal = (personal: Record<string, unknown>) => ok({ personal });

describe('biodataContentSchema', () => {
  it('turns an empty object into a complete blank document', () => {
    const c = emptyBiodataContent();
    expect(c.personal.firstName).toBe('');
    expect(c.family.relativeSurnames).toBe('');
    expect(c.expectations.manglik).toBe('');
    expect(c.show).toEqual({ photo: true, horoscope: true, contact: true, expectations: true });
  });

  it('trims text and drops unknown keys', () => {
    const r = biodataContentSchema.parse({ personal: { firstName: '  Ananya  ', hacker: 'x' }, extra: 1 });
    expect(r.personal.firstName).toBe('Ananya');
    expect(r).not.toHaveProperty('extra');
    expect(r.personal).not.toHaveProperty('hacker');
  });

  it('enforces maximum lengths', () => {
    expect(withPersonal({ firstName: 'a'.repeat(40) })).toBe(true);
    expect(withPersonal({ firstName: 'a'.repeat(41) })).toBe(false);
  });

  it('accepts only real, past dates of birth', () => {
    expect(withPersonal({ dateOfBirth: '1998-03-14' })).toBe(true);
    expect(withPersonal({ dateOfBirth: '' })).toBe(true);
    expect(withPersonal({ dateOfBirth: '1998-02-30' })).toBe(false);
    expect(withPersonal({ dateOfBirth: '14/03/1998' })).toBe(false);
    expect(withPersonal({ dateOfBirth: '1900-01-01' })).toBe(false);
    expect(withPersonal({ dateOfBirth: `${new Date().getFullYear() + 1}-01-01` })).toBe(false);
  });

  it('accepts heights from 4 ft to 7 ft and weights from 35 to 150 kg', () => {
    expect(withPersonal({ height: '64', weight: '55' })).toBe(true);
    expect(withPersonal({ height: '47' })).toBe(false);
    expect(withPersonal({ height: '85' })).toBe(false);
    expect(withPersonal({ height: '5.4' })).toBe(false);
    expect(withPersonal({ weight: '20' })).toBe(false);
    expect(ok({ expectations: { minHeight: '90' } })).toBe(false);
  });

  it('accepts only listed choices', () => {
    expect(withPersonal({ maritalStatus: 'divorced', bloodGroup: 'B+', diet: 'jain', spectacles: 'yes' })).toBe(true);
    expect(withPersonal({ maritalStatus: 'complicated' })).toBe(false);
    expect(withPersonal({ bloodGroup: 'C+' })).toBe(false);
    expect(ok({ horoscope: { rashi: 'mithun', nakshatra: 'mrigashira', charan: '3', nadi: 'madhya', gan: 'dev' } })).toBe(true);
    expect(ok({ horoscope: { charan: '5' } })).toBe(false);
    expect(ok({ expectations: { manglik: 'any' } })).toBe(true);
    expect(ok({ horoscope: { manglik: 'any' } })).toBe(false);
  });

  it('does not allow more married siblings than siblings', () => {
    expect(ok({ family: { brothers: '2', marriedBrothers: '1' } })).toBe(true);
    expect(ok({ family: { brothers: '1', marriedBrothers: '2' } })).toBe(false);
    expect(ok({ family: { marriedSisters: '1' } })).toBe(false);
    expect(ok({ family: { brothers: '10' } })).toBe(false);
  });

  it('validates phones and email when given', () => {
    const contact = (c: Record<string, unknown>) => ok({ contact: c });
    expect(contact({ phone: '+91 98765 43210', phone2: '022-2345-6789' })).toBe(true);
    expect(contact({ phone4: 'call me' })).toBe(false);
    expect(contact({ phone: '12' })).toBe(false);
    expect(contact({ email: 'family@example.com' })).toBe(true);
    expect(contact({ email: 'not-an-email' })).toBe(false);
  });

  it('validates time of birth', () => {
    expect(ok({ horoscope: { timeOfBirth: '19:15' } })).toBe(true);
    expect(ok({ horoscope: { timeOfBirth: '24:00' } })).toBe(false);
  });
});

describe('fullName', () => {
  it('joins the filled parts', () => {
    expect(fullName({ firstName: 'Ananya', middleName: '', lastName: 'Deshmukh' })).toBe('Ananya Deshmukh');
  });
});

describe('parseBiodataContent', () => {
  it('reads stored JSON', () => {
    expect(parseBiodataContent('{"personal":{"firstName":"Meera"}}').personal.firstName).toBe('Meera');
  });

  it('converts biodata saved by the first editor version', () => {
    const c = parseBiodataContent(JSON.stringify({
      personal: { fullName: 'Meera Iyer', timeOfBirth: '06:30', placeOfBirth: 'Chennai', education: 'B.Tech', occupation: 'Engineer', income: '₹10 LPA', location: 'Pune' },
      horoscope: { rashi: 'Mithun', nakshatra: 'unknown star' },
      family: { nativePlace: 'Madurai' },
      about: { aboutMe: 'Hi', expectations: 'Kind' },
    }));
    expect(c.personal.firstName).toBe('Meera Iyer');
    expect(c.horoscope).toMatchObject({ timeOfBirth: '06:30', placeOfBirth: 'Chennai', rashi: 'mithun', nakshatra: '' });
    expect(c.career).toMatchObject({ education: 'B.Tech', occupation: 'Engineer', income: '₹10 LPA', workLocation: 'Pune' });
    expect(c.family.hometown).toBe('Madurai');
    expect(c.about.aboutMe).toBe('Hi');
    expect(c.expectations.other).toBe('Kind');
  });

  it('keeps valid sections when one section is invalid', () => {
    const c = parseBiodataContent('{"personal":{"firstName":"Meera","height":"999"},"career":{"education":"MBA"}}');
    expect(c.personal.firstName).toBe('');
    expect(c.career.education).toBe('MBA');
  });

  it('falls back to a blank document for corrupt data', () => {
    expect(parseBiodataContent('{not json').personal.firstName).toBe('');
  });
});

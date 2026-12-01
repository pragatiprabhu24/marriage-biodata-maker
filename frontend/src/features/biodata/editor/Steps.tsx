import { Controller, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  BLOOD_GROUPS, CHARANS, COMPLEXIONS, DIETS, EDUCATION_LEVELS, FAMILY_TYPES, GENDERS, HEIGHT_MAX_IN, HEIGHT_MIN_IN,
  MANGLIK_OPTIONS, MANGLIK_PREFERENCES, MARITAL_STATUSES, MAX_AGE_DIFFERENCE, MAX_SIBLINGS, OCCUPATION_TYPES,
  PARENT_STATUSES, WEIGHT_MAX_KG, WEIGHT_MIN_KG, YES_NO, LANGUAGE_CODES, type LanguageCode,
} from '@vivahcraft/shared';
import { astroOptions } from '@/i18n/astro';
import { ColorPicker, FontPicker, TemplatePicker } from '../Pickers';
import type { EditorValues } from './editorSchema';
import { SelectInput, TextArea, TextInput, Toggle } from './fields';

const grid = 'grid gap-5 sm:grid-cols-2 xl:grid-cols-3';
const todayIso = () => new Date().toISOString().slice(0, 10);
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => String(from + i));

function useOptions() {
  const { t, i18n } = useTranslation();
  const uiLang = ((LANGUAGE_CODES as string[]).includes(i18n.language) ? i18n.language : 'en') as LanguageCode;
  const opts = (group: string, values: readonly string[]) => values.map((v) => ({ value: v, label: t(`bio.${group}.${v}`) }));
  const plain = (values: readonly string[]) => values.map((v) => ({ value: v, label: v }));
  const heights = range(HEIGHT_MIN_IN, HEIGHT_MAX_IN).map((v) => {
    const inches = Number(v);
    return { value: v, label: t('editor.heightOption', { ft: Math.floor(inches / 12), in: inches % 12, cm: Math.round(inches * 2.54) }) };
  });
  return {
    heights,
    weights: range(WEIGHT_MIN_KG, WEIGHT_MAX_KG).map((v) => ({ value: v, label: t('bio.weightValue', { kg: v }) })),
    counts: plain(range(0, MAX_SIBLINGS)),
    ageGaps: range(0, MAX_AGE_DIFFERENCE).map((v) => ({ value: v, label: t('bio.ageDifferenceValue', { count: Number(v) }) })),
    gender: opts('genderOpt', GENDERS),
    marital: opts('marital', MARITAL_STATUSES),
    bloodGroups: plain(BLOOD_GROUPS),
    complexion: opts('complexionOpt', COMPLEXIONS),
    diet: opts('dietOpt', DIETS),
    yesNo: opts('yesNo', YES_NO),
    rashi: astroOptions('rashi', uiLang),
    nakshatra: astroOptions('nakshatra', uiLang),
    charan: plain(CHARANS),
    nadi: astroOptions('nadi', uiLang),
    gan: astroOptions('gan', uiLang),
    manglik: opts('manglikOpt', MANGLIK_OPTIONS),
    manglikPreference: opts('manglikOpt', MANGLIK_PREFERENCES),
    educationLevel: opts('educationLevelOpt', EDUCATION_LEVELS),
    occupationType: opts('occupationTypeOpt', OCCUPATION_TYPES),
    parentStatus: PARENT_STATUSES.map((v) => ({ value: v, label: t(`editor.parentStatus.${v}`) })),
    familyType: opts('familyTypeOpt', FAMILY_TYPES),
  };
}

const usePlaceholder = () => {
  const { t } = useTranslation();
  return (k: string) => t(`editor.placeholders.${k}`);
};

export function PersonalStep() {
  const { t } = useTranslation();
  const o = useOptions();
  const ph = usePlaceholder();
  return (
    <div className={grid}>
      <TextInput name="content.personal.firstName" label={t('editor.firstName')} placeholder={ph('firstName')} maxLength={40} autoComplete="given-name" />
      <TextInput name="content.personal.middleName" label={t('editor.middleName')} placeholder={ph('middleName')} maxLength={40} autoComplete="additional-name" />
      <TextInput name="content.personal.lastName" label={t('editor.lastName')} placeholder={ph('lastName')} maxLength={40} autoComplete="family-name" />
      <SelectInput name="content.personal.gender" label={t('bio.gender')} options={o.gender} />
      <TextInput name="content.personal.dateOfBirth" label={t('bio.dob')} type="date" min="1930-01-01" max={todayIso()} />
      <SelectInput name="content.personal.maritalStatus" label={t('bio.maritalStatus')} options={o.marital} />
      <SelectInput name="content.personal.height" label={t('bio.height')} options={o.heights} />
      <SelectInput name="content.personal.weight" label={t('bio.weight')} options={o.weights} />
      <SelectInput name="content.personal.bloodGroup" label={t('bio.bloodGroup')} options={o.bloodGroups} />
      <TextInput name="content.personal.religion" label={t('bio.religion')} placeholder={ph('religion')} maxLength={60} />
      <TextInput name="content.personal.caste" label={t('bio.caste')} placeholder={ph('caste')} maxLength={60} />
      <TextInput name="content.personal.subCaste" label={t('bio.subCaste')} placeholder={ph('subCaste')} maxLength={60} />
      <TextInput name="content.personal.motherTongue" label={t('bio.motherTongue')} placeholder={ph('motherTongue')} maxLength={60} />
      <SelectInput name="content.personal.complexion" label={t('bio.complexion')} options={o.complexion} />
      <SelectInput name="content.personal.diet" label={t('bio.diet')} options={o.diet} />
      <SelectInput name="content.personal.spectacles" label={t('bio.spectacles')} options={o.yesNo} />
      <SelectInput name="content.personal.lenses" label={t('bio.lenses')} options={o.yesNo} />
      <SelectInput name="content.personal.physicallyChallenged" label={t('bio.physicallyChallenged')} options={o.yesNo} />
    </div>
  );
}

export function HoroscopeStep() {
  const { t } = useTranslation();
  const o = useOptions();
  const ph = usePlaceholder();
  return (
    <div className="space-y-6">
      <Toggle name="content.show.horoscope" label={t('editor.showSection')} />
      <div className={grid}>
        <TextInput name="content.horoscope.timeOfBirth" label={t('bio.timeOfBirth')} type="time" />
        <TextInput name="content.horoscope.placeOfBirth" label={t('bio.placeOfBirth')} placeholder={ph('placeOfBirth')} maxLength={80} />
        <SelectInput name="content.horoscope.rashi" label={t('bio.rashi')} options={o.rashi} />
        <SelectInput name="content.horoscope.nakshatra" label={t('bio.nakshatra')} options={o.nakshatra} />
        <SelectInput name="content.horoscope.charan" label={t('bio.charan')} options={o.charan} />
        <SelectInput name="content.horoscope.nadi" label={t('bio.nadi')} options={o.nadi} />
        <SelectInput name="content.horoscope.gan" label={t('bio.gan')} options={o.gan} />
        <SelectInput name="content.horoscope.manglik" label={t('bio.manglik')} options={o.manglik} />
        <TextInput name="content.horoscope.gotra" label={t('bio.gotra')} placeholder={ph('gotra')} maxLength={80} />
      </div>
      <p className="text-xs text-muted">{t('editor.dobNote')}</p>
    </div>
  );
}

export function CareerStep() {
  const { t } = useTranslation();
  const o = useOptions();
  const ph = usePlaceholder();
  return (
    <div className={grid}>
      <SelectInput name="content.career.educationLevel" label={t('bio.educationLevel')} options={o.educationLevel} />
      <TextArea name="content.career.education" label={t('editor.educationDetails')} placeholder={ph('education')} maxLength={200} rows={2} />
      <SelectInput name="content.career.occupationType" label={t('bio.occupationType')} options={o.occupationType} />
      <TextArea name="content.career.occupation" label={t('editor.occupationDetails')} placeholder={ph('occupation')} maxLength={200} rows={2} />
      <TextInput name="content.career.income" label={t('bio.income')} placeholder={ph('income')} maxLength={60} />
      <TextInput name="content.career.workLocation" label={t('bio.workLocation')} placeholder={ph('workLocation')} maxLength={100} />
    </div>
  );
}

export function FamilyStep() {
  const { t } = useTranslation();
  const o = useOptions();
  const ph = usePlaceholder();
  return (
    <div className={grid}>
      <SelectInput name="content.family.father" label={t('editor.fatherStatus')} options={o.parentStatus} />
      <TextInput name="content.family.fatherName" label={t('editor.fatherName')} placeholder={ph('fatherName')} maxLength={80} />
      <TextInput name="content.family.fatherOccupation" label={t('editor.fatherOccupation')} placeholder={ph('fatherOccupation')} maxLength={80} />
      <SelectInput name="content.family.mother" label={t('editor.motherStatus')} options={o.parentStatus} />
      <TextInput name="content.family.motherName" label={t('editor.motherName')} placeholder={ph('motherName')} maxLength={80} />
      <TextInput name="content.family.motherOccupation" label={t('editor.motherOccupation')} placeholder={ph('motherOccupation')} maxLength={80} />
      <SelectInput name="content.family.brothers" label={t('bio.brothers')} options={o.counts} />
      <SelectInput name="content.family.marriedBrothers" label={t('editor.marriedBrothers')} options={o.counts} />
      <SelectInput name="content.family.familyType" label={t('bio.familyType')} options={o.familyType} />
      <SelectInput name="content.family.sisters" label={t('bio.sisters')} options={o.counts} />
      <SelectInput name="content.family.marriedSisters" label={t('editor.marriedSisters')} options={o.counts} />
      <SelectInput name="content.family.interCaste" label={t('bio.interCaste')} options={o.yesNo} />
      <TextArea name="content.family.siblings" label={t('editor.siblingDetails')} placeholder={ph('siblings')} maxLength={200} rows={2} />
      <TextInput name="content.family.parentsResidingIn" label={t('bio.parentsResidingIn')} placeholder={ph('parentsResidingIn')} maxLength={100} />
      <TextInput name="content.family.hometown" label={t('bio.hometown')} placeholder={ph('hometown')} maxLength={100} />
      <TextInput name="content.family.nativeTaluka" label={t('bio.nativeTaluka')} placeholder={ph('nativeTaluka')} maxLength={80} />
      <TextInput name="content.family.mama" label={t('editor.mama')} placeholder={ph('mama')} maxLength={120} wide />
      <TextArea name="content.family.relativeSurnames" label={t('bio.relativeSurnames')} placeholder={ph('relativeSurnames')} maxLength={300} rows={2} />
      <TextArea name="content.family.familyWealth" label={t('bio.familyWealth')} placeholder={ph('familyWealth')} maxLength={300} rows={2} />
    </div>
  );
}

export function ExpectationsStep() {
  const { t } = useTranslation();
  const o = useOptions();
  const ph = usePlaceholder();
  return (
    <div className="space-y-6">
      <Toggle name="content.show.expectations" label={t('editor.showSection')} />
      <div className={grid}>
        <TextInput name="content.expectations.preferredCities" label={t('bio.preferredCities')} placeholder={ph('preferredCities')} maxLength={150} wide />
        <TextInput name="content.expectations.caste" label={t('editor.expectedCaste')} placeholder={ph('expectedCaste')} maxLength={80} />
        <SelectInput name="content.expectations.maxAgeDifference" label={t('editor.maxAgeDifference')} options={o.ageGaps} />
        <SelectInput name="content.expectations.minHeight" label={t('bio.minHeight')} options={o.heights} />
        <TextArea name="content.expectations.education" label={t('editor.expectedEducation')} placeholder={ph('expectedEducation')} maxLength={200} rows={2} />
        <TextArea name="content.expectations.occupation" label={t('editor.expectedOccupation')} placeholder={ph('expectedOccupation')} maxLength={200} rows={2} />
        <TextInput name="content.expectations.income" label={t('editor.expectedIncome')} placeholder={ph('expectedIncome')} maxLength={60} />
        <SelectInput name="content.expectations.manglik" label={t('editor.expectedManglik')} options={o.manglikPreference} />
        <TextArea name="content.expectations.other" label={t('editor.otherExpectations')} placeholder={ph('otherExpectations')} maxLength={500} rows={3} />
      </div>
    </div>
  );
}

export function ContactStep() {
  const { t } = useTranslation();
  const ph = usePlaceholder();
  const mobile = (n: number) => t('editor.mobile', { n });
  return (
    <div className="space-y-6">
      <Toggle name="content.show.contact" label={t('editor.showSection')} />
      <div className={grid}>
        <TextInput name="content.contact.contactPerson" label={t('bio.contactPerson')} placeholder={ph('contactPerson')} maxLength={80} wide />
        <TextInput name="content.contact.phone" label={mobile(1)} placeholder={ph('phone')} type="tel" inputMode="tel" maxLength={20} autoComplete="tel" />
        <TextInput name="content.contact.phone2" label={mobile(2)} type="tel" inputMode="tel" maxLength={20} />
        <TextInput name="content.contact.phone3" label={mobile(3)} type="tel" inputMode="tel" maxLength={20} />
        <TextInput name="content.contact.phone4" label={mobile(4)} type="tel" inputMode="tel" maxLength={20} />
        <TextInput name="content.contact.email" label={t('bio.email')} placeholder={ph('email')} type="email" maxLength={120} autoComplete="email" wide />
        <TextArea name="content.contact.address" label={t('bio.address')} placeholder={ph('address')} maxLength={250} rows={3} />
        <TextInput name="content.contact.state" label={t('bio.state')} placeholder={ph('state')} maxLength={60} autoComplete="address-level1" />
        <TextInput name="content.contact.country" label={t('bio.country')} placeholder={ph('country')} maxLength={60} autoComplete="country-name" />
      </div>
    </div>
  );
}

export function AboutStep() {
  const { t } = useTranslation();
  const ph = usePlaceholder();
  return <TextArea name="content.about.aboutMe" label={t('editor.aboutMe')} placeholder={ph('aboutMe')} maxLength={800} rows={7} />;
}

export function DesignStep() {
  const { t } = useTranslation();
  const { control } = useFormContext<EditorValues>();
  return (
    <div className="space-y-8">
      <TextInput name="title" label={t('biodata.titleLabel')} placeholder={t('biodata.titlePlaceholder')} maxLength={120} hint={t('biodata.titleHint')} />
      <Controller control={control} name="templateId" render={({ field }) => <TemplatePicker value={field.value} onChange={field.onChange} />} />
      <Controller control={control} name="content.style.font" render={({ field }) => <FontPicker value={field.value} onChange={field.onChange} />} />
      <Controller control={control} name="content.style.color" render={({ field }) => <ColorPicker value={field.value} onChange={field.onChange} />} />
    </div>
  );
}

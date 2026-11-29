import type { LanguageCode } from '@vivahcraft/shared';
import i18n from '@/i18n';

/** Render-ready biodata, independent of where the data came from. */
export interface BiodataView {
  title: string;
  name: string;
  photoUrl?: string;
  personal: { heading: string; rows: Row[] };
  family: { heading: string; rows: Row[] };
  about: { heading: string; text: string };
}
export interface Row { label: string; value: string }

/** Sample biodata in the given language, used by marketing previews. */
export function buildSampleView(lang: LanguageCode): BiodataView {
  const t = i18n.getFixedT(lang);
  const row = (key: string, sample = key): Row => ({ label: t(`bio.${key}`), value: t(`bio.sample.${sample}`) });
  return {
    title: t('bio.title'),
    name: t('bio.sample.name'),
    personal: {
      heading: t('bio.personal'),
      rows: [row('dob'), row('height'), row('religion'), row('education'), row('occupation'), row('income'), row('location')],
    },
    family: { heading: t('bio.family'), rows: [row('father'), row('mother'), row('siblings')] },
    about: { heading: t('bio.about'), text: t('bio.sample.about') },
  };
}

/** Single source of truth for pricing. Amounts are in paise (INR minor units). */
export interface PlanConfig {
  id: 'free' | 'premium' | 'creator';
  kind: 'free' | 'one-time' | 'subscription';
  amountPaise: number;
  currency: 'INR';
  durationDays?: number;
  featureKeys: string[];
  highlighted?: boolean;
}

export const PLANS: PlanConfig[] = [
  { id: 'free', kind: 'free', amountPaise: 0, currency: 'INR', featureKeys: ['freeTemplates', 'basicCreation', 'livePreview', 'limitedPdf'] },
  { id: 'premium', kind: 'one-time', amountPaise: 9900, currency: 'INR', highlighted: true, featureKeys: ['premiumTemplates', 'noWatermark', 'pdfAndImage', 'unlimitedEdits'] },
  { id: 'creator', kind: 'subscription', amountPaise: 19900, currency: 'INR', durationDays: 30, featureKeys: ['multipleProfiles', 'premiumTemplates', 'multipleDownloads', 'cloudManagement'] },
];

export const formatPrice = (paise: number, locale = 'en-IN') =>
  new Intl.NumberFormat(locale, { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(paise / 100);

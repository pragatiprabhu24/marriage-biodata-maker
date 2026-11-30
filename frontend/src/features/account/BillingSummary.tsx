import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CreditCard } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { FormNotice } from '@/components/form/Field';
import { billingKey, billingService } from '@/services/billingService';
import { errorMessage } from '@/services/http';
import { SettingsSection } from './SettingsSection';

export function useBilling(enabled = true) {
  return useQuery({ queryKey: billingKey, queryFn: billingService.overview, enabled });
}

/** Status line for the plan, e.g. "Active until 12 Jan 2027" or "Free forever". */
export function usePlanStatus() {
  const { t, i18n } = useTranslation();
  return (planValidUntil: string | null, plan: string) => {
    if (planValidUntil) return t('billing.activeUntil', { date: new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium' }).format(new Date(planValidUntil)) });
    return plan === 'free' ? t('billing.freeStatus') : t('billing.lifetimeStatus');
  };
}

export function BillingSummary() {
  const { t } = useTranslation();
  const billing = useBilling();
  const status = usePlanStatus();
  return (
    <SettingsSection id="billing" Icon={CreditCard} title={t('settings.billing')} desc={t('settings.billingDesc')}>
      {billing.isPending ? (
        <div className="h-16 animate-pulse rounded-2xl bg-cream" aria-hidden="true" />
      ) : billing.isError ? (
        <FormNotice>{errorMessage(billing.error, t('auth.unavailable'))}</FormNotice>
      ) : (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <dl className="grid grid-cols-3 gap-6 text-sm">
            <div><dt className="text-muted">{t('billing.currentPlan')}</dt><dd className="mt-1 font-semibold">{t(`price.${billing.data.plan}.name`)}</dd></div>
            <div><dt className="text-muted">{t('billing.status')}</dt><dd className="mt-1 font-semibold">{status(billing.data.planValidUntil, billing.data.plan)}</dd></div>
            <div><dt className="text-muted">{t('billing.purchases')}</dt><dd className="mt-1 font-semibold">{billing.data.payments.length}</dd></div>
          </dl>
          <Link to="/account/billing" className="btn-secondary shrink-0">{t('billing.manage')}</Link>
        </div>
      )}
    </SettingsSection>
  );
}

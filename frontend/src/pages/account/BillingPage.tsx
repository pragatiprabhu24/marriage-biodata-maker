import { Crown, Receipt } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatPrice } from '@vivahcraft/shared';
import { AccountPageHeader } from '@/components/AccountPageHeader';
import { Seo } from '@/components/Seo';
import { FormNotice } from '@/components/form/Field';
import { errorMessage } from '@/services/http';
import { PricingCards } from '@/features/pricing/PricingCards';
import { SettingsSection } from '@/features/account/SettingsSection';
import { useBilling, usePlanStatus } from '@/features/account/BillingSummary';

const STATUS_STYLES: Record<string, string> = {
  captured: 'bg-emerald-50 text-emerald-800',
  created: 'bg-gold-soft text-ink',
  failed: 'bg-wine-soft text-wine',
  refunded: 'bg-ink/10 text-ink/70',
};

export default function BillingPage() {
  const { t, i18n } = useTranslation();
  const billing = useBilling();
  const status = usePlanStatus();
  const date = (iso: string) => new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium' }).format(new Date(iso));

  return (
    <>
      <Seo title={t('menu.billing')} description={t('billing.subtitle')} />
      <AccountPageHeader
        title={t('menu.billing')}
        subtitle={t('billing.subtitle')}
        action={<a href="#plans" className="btn-primary">{t('billing.managePlan')}</a>}
      />
      <div className="container-page space-y-8 py-10">
        {billing.isPending ? (
          <div className="h-40 animate-pulse rounded-3xl bg-cream" aria-hidden="true" />
        ) : billing.isError ? (
          <FormNotice>{errorMessage(billing.error, t('auth.unavailable'))}</FormNotice>
        ) : (
          <>
            {!billing.data.paymentsEnabled && <p className="rounded-xl border border-gold/30 bg-gold-soft/50 px-4 py-3 text-sm">{t('billing.paymentsSoon')}</p>}

            <SettingsSection id="plan" Icon={Crown} title={t('billing.currentPlan')}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-6">
                <p className="font-display text-4xl font-semibold text-wine">{t(`price.${billing.data.plan}.name`)}</p>
                <span className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ${billing.data.plan === 'free' ? 'bg-ink/10 text-ink/70' : 'bg-gold-soft text-ink'}`}>
                  {billing.data.plan === 'free' ? t('billing.freeBadge') : t('billing.premiumBadge')}
                </span>
                <span className="text-sm text-muted">{status(billing.data.planValidUntil, billing.data.plan)}</span>
              </div>
            </SettingsSection>

            <SettingsSection id="history" Icon={Receipt} title={t('billing.history')}>
              {billing.data.payments.length === 0 ? (
                <p className="text-sm text-muted">{t('billing.noPayments')}</p>
              ) : (
                <div className="-mx-2 overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left text-sm">
                    <thead className="text-xs uppercase tracking-wider text-muted">
                      <tr>
                        <th scope="col" className="px-2 py-2 font-semibold">{t('billing.date')}</th>
                        <th scope="col" className="px-2 py-2 font-semibold">{t('billing.plan')}</th>
                        <th scope="col" className="px-2 py-2 font-semibold">{t('billing.amount')}</th>
                        <th scope="col" className="px-2 py-2 font-semibold">{t('billing.status')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gold/20">
                      {billing.data.payments.map((p) => (
                        <tr key={p.id}>
                          <td className="px-2 py-3">{date(p.createdAt)}</td>
                          <td className="px-2 py-3">{t(`price.${p.planId}.name`)}</td>
                          <td className="px-2 py-3 font-medium">{formatPrice(p.amountPaise)}</td>
                          <td className="px-2 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[p.status] ?? ''}`}>{t(`billing.paymentStatus.${p.status}`)}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </SettingsSection>
          </>
        )}

        <section id="plans" aria-labelledby="plans-title" className="scroll-mt-24 pt-6">
          <h2 id="plans-title" className="mb-8 text-center text-4xl font-semibold text-wine">{t('billing.available')}</h2>
          <PricingCards />
        </section>
      </div>
    </>
  );
}

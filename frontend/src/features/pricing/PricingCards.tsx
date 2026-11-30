import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PLANS, formatPrice, type PlanConfig } from '@vivahcraft/shared';
import { Reveal } from '@/components/Reveal';
import { useSession } from '@/features/auth/useSession';
import { useBilling } from '@/features/account/BillingSummary';

function PlanAction({ plan, highlighted }: { plan: PlanConfig; highlighted?: boolean }) {
  const { t } = useTranslation();
  const { user } = useSession();
  const billing = useBilling(Boolean(user));
  const cls = `${highlighted ? 'btn-primary' : 'btn-secondary'} mt-8 w-full`;

  if (!user) return <Link to="/register" className={cls}>{t(`price.cta.${plan.id}`)}</Link>;
  if (user.plan === plan.id) return <span className="btn mt-8 w-full cursor-default border border-gold/40 bg-gold-soft/60 text-ink">{t('price.current')}</span>;
  if (plan.id === 'free') return <span className="btn mt-8 w-full cursor-default text-muted">{t('price.included')}</span>;
  // TODO(payments): open Razorpay checkout via billingService.createOrder once the payment API exists.
  const enabled = billing.data?.paymentsEnabled ?? false;
  return (
    <>
      <button type="button" className={cls} disabled={!enabled} aria-describedby={enabled ? undefined : `plan-${plan.id}-soon`}>
        {t(`price.cta.${plan.id}`)}
      </button>
      {!enabled && <p id={`plan-${plan.id}-soon`} className="mt-2 text-center text-xs text-muted">{t('price.soon')}</p>}
    </>
  );
}

export function PricingCards() {
  const { t } = useTranslation();
  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-3">
        {PLANS.map((plan, i) => (
          <Reveal key={plan.id} delay={i * 0.1} className="h-full">
            <section
              className={`relative flex h-full flex-col rounded-3xl border p-8 ${plan.highlighted ? 'border-wine bg-white shadow-soft' : 'border-gold/30 bg-white/70 shadow-card'}`}
              aria-labelledby={`plan-${plan.id}`}
            >
              {plan.highlighted && (
                <span className="absolute -top-3 left-8 rounded-full bg-wine px-3 py-1 text-xs font-semibold text-ivory">{t('price.popular')}</span>
              )}
              <h3 id={`plan-${plan.id}`} className="text-3xl font-semibold text-wine">{t(`price.${plan.id}.name`)}</h3>
              <p className="mt-1 text-sm text-muted">{t(`price.${plan.id}.blurb`)}</p>
              <p className="mt-6 flex items-baseline gap-2">
                <span className="font-display text-5xl font-semibold">{formatPrice(plan.amountPaise)}</span>
                <span className="text-sm text-muted">{t(`price.per.${plan.kind}`)}</span>
              </p>
              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {plan.featureKeys.map((f) => (
                  <li key={f} className="flex gap-3"><Check size={18} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />{t(`price.features.${f}`)}</li>
                ))}
              </ul>
              <PlanAction plan={plan} highlighted={plan.highlighted} />
            </section>
          </Reveal>
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-muted">{t('price.note')}</p>
    </div>
  );
}

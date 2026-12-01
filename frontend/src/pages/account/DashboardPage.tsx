import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Crown, Download, FileText, Plus, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AccountPageHeader } from '@/components/AccountPageHeader';
import { Reveal } from '@/components/Reveal';
import { Seo } from '@/components/Seo';
import { FormNotice } from '@/components/form/Field';
import { biodataKeys, biodataService } from '@/services/biodataService';
import { errorMessage } from '@/services/http';
import { BiodataGrid, BiodataGridSkeleton, EmptyBiodata } from '@/features/biodata/BiodataGrid';
import { BILLING_ENABLED } from '@/config/features';

const RECENT = 3;

function StatCard({ Icon, label, value, loading, to }: { Icon: LucideIcon; label: string; value: string; loading: boolean; to?: string }) {
  const body = (
    <div className="card flex items-center gap-4 p-5 transition-shadow hover:shadow-soft">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-wine-soft text-wine"><Icon size={22} aria-hidden="true" /></span>
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-muted">{label}</p>
        {loading ? <span className="mt-1 block h-8 w-16 animate-pulse rounded bg-gold-soft" aria-hidden="true" /> : <p className="font-display text-3xl font-semibold text-ink">{value}</p>}
      </div>
    </div>
  );
  return to ? <Link to={to} className="block rounded-3xl">{body}</Link> : body;
}

export default function DashboardPage() {
  const { t } = useTranslation();
  const stats = useQuery({ queryKey: biodataKeys.stats, queryFn: biodataService.stats });
  const recent = useQuery({ queryKey: biodataKeys.list(RECENT), queryFn: () => biodataService.list(RECENT) });
  const unavailable = t('auth.unavailable');

  return (
    <>
      <Seo title={t('dashboard.title')} description={t('dashboard.subtitle')} />
      <AccountPageHeader
        title={t('dashboard.title')}
        subtitle={t('dashboard.subtitle')}
        action={<Link to="/biodata/new" className="btn-primary !px-7 !py-3.5 text-base"><Plus size={18} aria-hidden="true" />{t('dashboard.createNew')}</Link>}
      />
      <div className="container-page space-y-14 py-10">
        <section aria-label={t('dashboard.summary')}>
          {stats.isError ? (
            <FormNotice>{errorMessage(stats.error, unavailable)}</FormNotice>
          ) : (
            <div className={`grid gap-4 ${BILLING_ENABLED ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
              <Reveal><StatCard Icon={FileText} label={t('dashboard.saved')} value={String(stats.data?.savedBiodata ?? 0)} loading={stats.isPending} to="/biodata" /></Reveal>
              <Reveal delay={0.05}><StatCard Icon={Download} label={t('dashboard.downloads')} value={String(stats.data?.totalDownloads ?? 0)} loading={stats.isPending} /></Reveal>
              {BILLING_ENABLED && <Reveal delay={0.1}><StatCard Icon={Crown} label={t('dashboard.plan')} value={stats.data ? t(`price.${stats.data.plan}.name`) : ''} loading={stats.isPending} to="/account/billing" /></Reveal>}
            </div>
          )}
        </section>

        <section aria-labelledby="recent-heading">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 id="recent-heading" className="text-3xl font-semibold text-wine">{t('dashboard.recent')}</h2>
            {recent.data && recent.data.length > 0 && <Link to="/biodata" className="text-sm font-semibold text-wine hover:underline">{t('dashboard.viewAll')}</Link>}
          </div>
          {recent.isPending ? (
            <BiodataGridSkeleton />
          ) : recent.isError ? (
            <FormNotice>{errorMessage(recent.error, unavailable)}</FormNotice>
          ) : recent.data.length === 0 ? (
            <EmptyBiodata />
          ) : (
            <BiodataGrid items={recent.data} />
          )}
        </section>
      </div>
    </>
  );
}

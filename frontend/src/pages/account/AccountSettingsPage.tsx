import { useTranslation } from 'react-i18next';
import { AccountPageHeader } from '@/components/AccountPageHeader';
import { Seo } from '@/components/Seo';
import { useSession } from '@/features/auth/useSession';
import { ProfileSection } from '@/features/account/ProfileSection';
import { SecuritySection } from '@/features/account/SecuritySection';
import { PreferencesSection } from '@/features/account/PreferencesSection';
import { BillingSummary } from '@/features/account/BillingSummary';
import { DangerZone } from '@/features/account/DangerZone';
import { BILLING_ENABLED } from '@/config/features';

const SECTIONS = ['profile', 'security', 'preferences', ...(BILLING_ENABLED ? ['billing'] : []), 'danger'];

export default function AccountSettingsPage() {
  const { t } = useTranslation();
  const { user } = useSession();
  if (!user) return null; // ProtectedRoute guarantees a user; this narrows the type.

  return (
    <>
      <Seo title={t('menu.settings')} description={t('settings.subtitle')} />
      <AccountPageHeader title={t('menu.settings')} subtitle={t('settings.subtitle')} />
      <div className="container-page grid gap-10 py-10 lg:grid-cols-[200px_1fr]">
        <nav aria-label={t('settings.sectionsNav')} className="hidden lg:block">
          <ul className="sticky top-24 space-y-1 text-sm">
            {SECTIONS.map((s) => (
              <li key={s}><a href={`#${s}`} className="block rounded-lg px-3 py-2 text-ink/75 hover:bg-wine-soft hover:text-wine">{t(`settings.nav.${s}`)}</a></li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 space-y-8">
          <ProfileSection user={user} />
          <SecuritySection user={user} />
          <PreferencesSection user={user} />
          {BILLING_ENABLED && <BillingSummary />}
          <DangerZone user={user} />
        </div>
      </div>
    </>
  );
}

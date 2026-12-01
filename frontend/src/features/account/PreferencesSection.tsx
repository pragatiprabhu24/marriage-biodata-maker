import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LANGUAGES, type LanguageCode, type SessionUser } from '@vivahcraft/shared';
import { FormNotice } from '@/components/form/Field';
import { Select } from '@/components/form/Select';
import { userService } from '@/services/userService';
import { errorMessage } from '@/services/http';
import { useSessionActions } from '@/features/auth/useSession';
import { useLanguageStore } from '@/stores/languageStore';
import { SettingsSection } from './SettingsSection';

const LANGUAGE_OPTIONS = LANGUAGES.map((l) => ({ value: l.code, label: `${l.native} — ${l.name}` }));

function LanguageSelect({ id, label, value, onChange }: { id: string; label: string; value: LanguageCode; onChange: (v: LanguageCode) => void }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <Select id={id} value={value} onChange={(v) => onChange(v as LanguageCode)} options={LANGUAGE_OPTIONS} />
    </div>
  );
}

/** One language for the whole app: the interface and every printed biodata use it. */
export function PreferencesSection({ user }: { user: SessionUser }) {
  const { t } = useTranslation();
  const { updated } = useSessionActions();
  const { language: currentUi, setLanguage } = useLanguageStore();
  const [ui, setUi] = useState<LanguageCode>(user.preferredUiLanguage ?? currentUi);

  const save = useMutation({
    mutationFn: () => userService.updateProfile({ preferredUiLanguage: ui, preferredBiodataLanguage: ui }),
    onSuccess: (u) => {
      updated(u);
      setLanguage(ui);
    },
  });

  return (
    <SettingsSection id="preferences" Icon={SlidersHorizontal} title={t('settings.preferences')} desc={t('settings.preferencesDesc')}>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
        <LanguageSelect id="pref-ui" label={t('settings.uiLanguage')} value={ui} onChange={setUi} />
        <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
          <button type="submit" className="btn-primary" disabled={save.isPending}>{save.isPending ? t('common.saving') : t('common.saveChanges')}</button>
          {save.isSuccess && <span role="status" className="text-sm text-emerald-700">{t('common.saved')}</span>}
        </div>
        {save.isError && <div className="sm:col-span-2"><FormNotice>{errorMessage(save.error, t('auth.unavailable'))}</FormNotice></div>}
      </form>
    </SettingsSection>
  );
}

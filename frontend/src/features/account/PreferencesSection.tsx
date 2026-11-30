import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LANGUAGES, type LanguageCode, type SessionUser } from '@vivahcraft/shared';
import { FormNotice } from '@/components/form/Field';
import { userService } from '@/services/userService';
import { errorMessage } from '@/services/http';
import { useSessionActions } from '@/features/auth/useSession';
import { useLanguageStore } from '@/stores/languageStore';
import { SettingsSection } from './SettingsSection';

function LanguageSelect({ id, label, value, onChange }: { id: string; label: string; value: LanguageCode; onChange: (v: LanguageCode) => void }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value as LanguageCode)}>
        {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.native} — {l.name}</option>)}
      </select>
    </div>
  );
}

export function PreferencesSection({ user }: { user: SessionUser }) {
  const { t } = useTranslation();
  const { updated } = useSessionActions();
  const { language: currentUi, setLanguage } = useLanguageStore();
  const [ui, setUi] = useState<LanguageCode>(user.preferredUiLanguage ?? currentUi);
  const [biodata, setBiodata] = useState<LanguageCode>(user.preferredBiodataLanguage ?? user.preferredUiLanguage ?? currentUi);

  const save = useMutation({
    mutationFn: () => userService.updateProfile({ preferredUiLanguage: ui, preferredBiodataLanguage: biodata }),
    onSuccess: (u) => {
      updated(u);
      setLanguage(ui);
    },
  });

  return (
    <SettingsSection id="preferences" Icon={SlidersHorizontal} title={t('settings.preferences')} desc={t('settings.preferencesDesc')}>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
        <LanguageSelect id="pref-ui" label={t('settings.uiLanguage')} value={ui} onChange={setUi} />
        <LanguageSelect id="pref-biodata" label={t('settings.biodataLanguage')} value={biodata} onChange={setBiodata} />
        <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
          <button type="submit" className="btn-primary" disabled={save.isPending}>{save.isPending ? t('common.saving') : t('common.saveChanges')}</button>
          {save.isSuccess && <span role="status" className="text-sm text-emerald-700">{t('common.saved')}</span>}
        </div>
        {save.isError && <div className="sm:col-span-2"><FormNotice>{errorMessage(save.error, t('auth.unavailable'))}</FormNotice></div>}
      </form>
    </SettingsSection>
  );
}

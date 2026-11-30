import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { LANGUAGE_CODES, type LanguageCode } from '@vivahcraft/shared';
import { AccountPageHeader } from '@/components/AccountPageHeader';
import { Seo } from '@/components/Seo';
import { biodataKeys, biodataService } from '@/services/biodataService';
import { errorMessage } from '@/services/http';
import { BiodataSetupForm } from '@/features/biodata/BiodataSetupForm';
import { useSession } from '@/features/auth/useSession';
import { useLanguageStore } from '@/stores/languageStore';

export default function NewBiodataPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useSession();
  const uiLanguage = useLanguageStore((s) => s.language);
  const language: LanguageCode = user?.preferredBiodataLanguage ?? ((LANGUAGE_CODES as string[]).includes(uiLanguage) ? uiLanguage : 'en');

  const create = useMutation({
    mutationFn: biodataService.create,
    onSuccess: (b) => {
      void queryClient.invalidateQueries({ queryKey: biodataKeys.all });
      navigate(`/biodata/${b.id}`, { replace: true, state: { created: true } });
    },
  });

  return (
    <>
      <Seo title={t('biodata.newTitle')} description={t('biodata.newDesc')} />
      <AccountPageHeader title={t('biodata.newTitle')} subtitle={t('biodata.newDesc')} />
      <div className="container-page py-10">
        <BiodataSetupForm
          initial={{ title: '', language, templateId: 'classic-traditional' }}
          submitLabel={t('biodata.create')} pendingLabel={t('biodata.creating')}
          pending={create.isPending} error={create.error ? errorMessage(create.error, t('auth.unavailable')) : null}
          onSubmit={(v) => create.mutate(v)}
        />
      </div>
    </>
  );
}

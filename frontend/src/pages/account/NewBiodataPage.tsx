import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { AccountPageHeader } from '@/components/AccountPageHeader';
import { Seo } from '@/components/Seo';
import { biodataKeys, biodataService, type BiodataInput } from '@/services/biodataService';
import { errorMessage } from '@/services/http';
import { BiodataSetupForm } from '@/features/biodata/BiodataSetupForm';
import { AVAILABLE_TEMPLATES } from '@/features/biodata/templateLayout';
import { clearHeroDraft, contentFromDraft, readHeroDraft } from '@/features/home/heroDraft';
import { useLanguageStore } from '@/stores/languageStore';

export default function NewBiodataPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const language = useLanguageStore((s) => s.language);
  // Name, template and colour the visitor tried on the home page, if any.
  const [draft] = useState(readHeroDraft);
  const templateId = AVAILABLE_TEMPLATES.some((tpl) => tpl.id === draft?.templateId) ? draft!.templateId : 'classic-traditional';

  const create = useMutation({
    mutationFn: async (v: BiodataInput) => {
      const created = await biodataService.create(v);
      if (!draft) return created;
      clearHeroDraft();
      // The biodata exists either way; starting it with the draft is a bonus, so a failure here is ignored.
      return biodataService.update(created.id, { content: contentFromDraft(draft) }).catch(() => created);
    },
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
          initial={{ title: draft?.name ?? '', language, templateId }}
          submitLabel={t('biodata.create')} pendingLabel={t('biodata.creating')}
          pending={create.isPending} error={create.error ? errorMessage(create.error, t('auth.unavailable')) : null}
          onSubmit={(v) => create.mutate(v)}
        />
      </div>
    </>
  );
}

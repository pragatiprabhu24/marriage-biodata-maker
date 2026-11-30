import { Link, useLocation, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AccountPageHeader } from '@/components/AccountPageHeader';
import { Seo } from '@/components/Seo';
import { FormNotice } from '@/components/form/Field';
import { biodataKeys, biodataService } from '@/services/biodataService';
import { ApiError, errorMessage } from '@/services/http';
import { BiodataSetupForm } from '@/features/biodata/BiodataSetupForm';
import { SessionLoading } from '@/features/auth/RouteGuards';

export default function BiodataDetailPage() {
  const { t } = useTranslation();
  const { id = '' } = useParams();
  const location = useLocation();
  const queryClient = useQueryClient();
  const justCreated = Boolean((location.state as { created?: boolean } | null)?.created);

  const biodata = useQuery({ queryKey: biodataKeys.one(id), queryFn: () => biodataService.get(id), retry: false });
  const save = useMutation({
    mutationFn: (v: Parameters<typeof biodataService.update>[1]) => biodataService.update(id, v),
    onSuccess: (b) => {
      queryClient.setQueryData(biodataKeys.one(id), b);
      void queryClient.invalidateQueries({ queryKey: biodataKeys.all });
    },
  });

  const back = <Link to="/biodata" className="inline-flex items-center gap-1.5 text-sm font-semibold text-wine hover:underline"><ArrowLeft size={15} aria-hidden="true" />{t('biodata.backToList')}</Link>;

  if (biodata.isPending) return <SessionLoading />;
  if (biodata.isError) {
    const notFound = biodata.error instanceof ApiError && biodata.error.status === 404;
    return (
      <div className="container-page py-24 text-center">
        <FormNotice>{notFound ? t('biodata.notFound') : errorMessage(biodata.error, t('auth.unavailable'))}</FormNotice>
        <div className="mt-6">{back}</div>
      </div>
    );
  }

  const b = biodata.data;
  return (
    <>
      <Seo title={b.title} description={t('biodata.editDesc')} />
      <AccountPageHeader title={b.title} subtitle={t('biodata.editDesc')} action={back} />
      <div className="container-page space-y-6 py-10">
        {justCreated && !save.isSuccess && <FormNotice tone="success">{t('biodata.createdNotice')}</FormNotice>}
        <p className="rounded-xl border border-gold/30 bg-gold-soft/50 px-4 py-3 text-sm">{t('biodata.editorSoon')}</p>
        <BiodataSetupForm
          key={b.updatedAt}
          initial={{ title: b.title, language: b.language, templateId: b.templateId }}
          submitLabel={t('common.saveChanges')} pendingLabel={t('common.saving')}
          pending={save.isPending} error={save.error ? errorMessage(save.error, t('auth.unavailable')) : null}
          onSubmit={(v) => save.mutate(v)}
          footer={save.isSuccess && <span role="status" className="text-sm text-emerald-700">{t('common.saved')}</span>}
        />
      </div>
    </>
  );
}

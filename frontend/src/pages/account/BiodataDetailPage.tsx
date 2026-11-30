import { Link, useLocation, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { FormNotice } from '@/components/form/Field';
import { biodataKeys, biodataService } from '@/services/biodataService';
import { ApiError, errorMessage } from '@/services/http';
import { BiodataEditor } from '@/features/biodata/editor/BiodataEditor';
import { SessionLoading } from '@/features/auth/RouteGuards';

export default function BiodataDetailPage() {
  const { t } = useTranslation();
  const { id = '' } = useParams();
  const location = useLocation();
  const justCreated = Boolean((location.state as { created?: boolean } | null)?.created);

  // The editor owns the data once loaded: background refetches must not overwrite what is being typed.
  const biodata = useQuery({
    queryKey: biodataKeys.one(id), queryFn: () => biodataService.get(id), retry: false,
    refetchOnWindowFocus: false, refetchOnReconnect: false, staleTime: Infinity,
  });

  if (biodata.isPending) return <SessionLoading />;
  if (biodata.isError) {
    const notFound = biodata.error instanceof ApiError && biodata.error.status === 404;
    return (
      <div className="container-page py-24 text-center">
        <FormNotice>{notFound ? t('biodata.notFound') : errorMessage(biodata.error, t('auth.unavailable'))}</FormNotice>
        <div className="mt-6">
          <Link to="/biodata" className="inline-flex items-center gap-1.5 text-sm font-semibold text-wine hover:underline">
            <ArrowLeft size={15} aria-hidden="true" />{t('biodata.backToList')}
          </Link>
        </div>
      </div>
    );
  }
  return <BiodataEditor key={biodata.data.id} biodata={biodata.data} justCreated={justCreated} />;
}

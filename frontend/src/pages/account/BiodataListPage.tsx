import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AccountPageHeader } from '@/components/AccountPageHeader';
import { Seo } from '@/components/Seo';
import { FormNotice } from '@/components/form/Field';
import { biodataKeys, biodataService } from '@/services/biodataService';
import { errorMessage } from '@/services/http';
import { BiodataGrid, BiodataGridSkeleton, EmptyBiodata } from '@/features/biodata/BiodataGrid';

export default function BiodataListPage() {
  const { t } = useTranslation();
  const list = useQuery({ queryKey: biodataKeys.list(), queryFn: () => biodataService.list() });
  return (
    <>
      <Seo title={t('menu.biodata')} description={t('biodata.listDesc')} />
      <AccountPageHeader
        title={t('menu.biodata')}
        subtitle={t('biodata.listDesc')}
        action={<Link to="/biodata/new" className="btn-primary"><Plus size={18} aria-hidden="true" />{t('dashboard.createNew')}</Link>}
      />
      <div className="container-page py-10">
        {list.isPending ? <BiodataGridSkeleton count={6} />
          : list.isError ? <FormNotice>{errorMessage(list.error, t('auth.unavailable'))}</FormNotice>
          : list.data.length === 0 ? <EmptyBiodata />
          : <BiodataGrid items={list.data} />}
      </div>
    </>
  );
}

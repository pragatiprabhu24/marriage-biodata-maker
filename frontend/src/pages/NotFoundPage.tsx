import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Seo } from '@/components/Seo';

export default function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <div className="container-page py-32 text-center">
      <Seo title={t('notFound.title')} description={t('notFound.desc')} />
      <h1 className="text-6xl font-semibold text-wine">{t('notFound.title')}</h1>
      <p className="mt-4 text-muted">{t('notFound.desc')}</p>
      <Link to="/" className="btn-primary mt-8">{t('notFound.cta')}</Link>
    </div>
  );
}

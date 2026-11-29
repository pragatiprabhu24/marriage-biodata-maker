import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export function Logo() {
  const { t } = useTranslation();
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label={t('brand.name')}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-wine font-display text-xl text-gold">V</span>
      <span className="font-display text-2xl font-semibold text-wine">{t('brand.name')}</span>
    </Link>
  );
}

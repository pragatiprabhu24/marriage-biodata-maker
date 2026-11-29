import { useTranslation } from 'react-i18next';
import { Seo } from '@/components/Seo';
import { AuthForm } from '@/features/auth/AuthForm';

export default function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { t } = useTranslation();
  const prefix = mode === 'login' ? 'auth.login' : 'auth.register';
  return (
    <div className="pattern-dots px-5 py-16">
      <Seo title={t(`${prefix}Title`)} description={t(`${prefix}Desc`)} />
      <AuthForm mode={mode} />
    </div>
  );
}

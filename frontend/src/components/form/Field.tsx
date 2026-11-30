import { forwardRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { passwordStrength } from '@vivahcraft/shared';

type InputProps = { id: string; label: string; error?: string; hint?: ReactNode } & InputHTMLAttributes<HTMLInputElement>;

function describedBy(id: string, error?: string, hint?: ReactNode) {
  return [error && `${id}-err`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined;
}

function FieldMessages({ id, error, hint }: { id: string; error?: string; hint?: ReactNode }) {
  return (
    <>
      {hint && <div id={`${id}-hint`} className="mt-1.5">{hint}</div>}
      {error && <p id={`${id}-err`} role="alert" className="mt-1 text-xs text-wine">{error}</p>}
    </>
  );
}

// forwardRef is required: react-hook-form's register() passes a ref to read the input value.
export const TextField = forwardRef<HTMLInputElement, InputProps>(function TextField({ id, label, error, hint, ...rest }, ref) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <input ref={ref} id={id} className="input" aria-invalid={!!error} aria-describedby={describedBy(id, error, hint)} {...rest} />
      <FieldMessages id={id} error={error} hint={hint} />
    </div>
  );
});

export const PasswordField = forwardRef<HTMLInputElement, Omit<InputProps, 'type'> & { labelAside?: ReactNode }>(
  function PasswordField({ id, label, error, hint, labelAside, ...rest }, ref) {
    const { t } = useTranslation();
    const [visible, setVisible] = useState(false);
    return (
      <div>
        <div className="mb-1.5 flex items-baseline justify-between gap-2">
          <label htmlFor={id} className="block text-sm font-medium">{label}</label>
          {labelAside}
        </div>
        <div className="relative">
          <input
            ref={ref} id={id} type={visible ? 'text' : 'password'} className="input pr-12"
            aria-invalid={!!error} aria-describedby={describedBy(id, error, hint)} {...rest}
          />
          <button
            type="button" onClick={() => setVisible((v) => !v)} aria-controls={id} aria-pressed={visible}
            aria-label={visible ? t('auth.hidePassword') : t('auth.showPassword')}
            className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-xl text-muted hover:text-wine"
          >
            {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        </div>
        <FieldMessages id={id} error={error} hint={hint} />
      </div>
    );
  },
);

const STRENGTH_COLORS = ['bg-gold/20', 'bg-wine', 'bg-gold', 'bg-emerald-600', 'bg-emerald-700'];

export function PasswordStrengthMeter({ password }: { password: string }) {
  const { t } = useTranslation();
  const score = passwordStrength(password);
  if (!password) return <p className="text-xs text-muted">{t('auth.passwordRule')}</p>;
  return (
    <div aria-live="polite">
      <div className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= score ? STRENGTH_COLORS[score] : 'bg-gold/20'}`} />
        ))}
      </div>
      <p className="mt-1 text-xs text-muted">{t('auth.strength.label', { level: t(`auth.strength.${score}`) })}</p>
    </div>
  );
}

export function FormNotice({ tone = 'error', children }: { tone?: 'error' | 'success'; children: ReactNode }) {
  return (
    <p role={tone === 'error' ? 'alert' : 'status'} className={`rounded-xl px-4 py-3 text-sm ${tone === 'error' ? 'bg-wine-soft text-wine' : 'bg-emerald-50 text-emerald-800'}`}>
      {children}
    </p>
  );
}

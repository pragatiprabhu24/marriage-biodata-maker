import { Controller, useFormContext, useWatch, type FieldPath } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Select, type SelectOption } from '@/components/form/Select';
import type { EditorValues } from './editorSchema';

type Name = FieldPath<EditorValues>;

/** Reads a nested error message (an i18n key from the shared schema) for a field path. */
function useFieldError(name: Name): string | undefined {
  const { t } = useTranslation();
  const { formState: { errors } } = useFormContext<EditorValues>();
  let node: unknown = errors;
  for (const part of name.split('.')) node = (node as Record<string, unknown> | undefined)?.[part];
  const message = (node as { message?: string } | undefined)?.message;
  return message ? t(message) : undefined;
}

const fieldId = (name: Name) => `f-${name.replace(/\./g, '-')}`;

interface BaseProps {
  name: Name;
  label: string;
  hint?: string;
  wide?: boolean;
}

function Shell({ name, label, hint, wide, error, aside, children }: BaseProps & { error?: string; aside?: React.ReactNode; children: React.ReactNode }) {
  const id = fieldId(name);
  return (
    <div className={wide ? 'col-span-full' : undefined}>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-medium">{label}</label>
        {aside}
      </div>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-err`} role="alert" className="mt-1 text-xs text-wine">{error}</p>}
    </div>
  );
}

const describedBy = (name: Name, error?: string, hint?: string) =>
  error ? `${fieldId(name)}-err` : hint ? `${fieldId(name)}-hint` : undefined;

export function TextInput({ name, label, hint, wide, maxLength, type = 'text', placeholder, ...rest }: BaseProps & {
  maxLength?: number; type?: string; placeholder?: string; max?: string; min?: string; inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode']; autoComplete?: string;
}) {
  const { register } = useFormContext<EditorValues>();
  const error = useFieldError(name);
  return (
    <Shell name={name} label={label} hint={hint} wide={wide} error={error}>
      <input
        id={fieldId(name)} type={type} className="input" maxLength={maxLength} placeholder={placeholder}
        aria-invalid={!!error} aria-describedby={describedBy(name, error, hint)} {...rest} {...register(name)}
      />
    </Shell>
  );
}

export function TextArea({ name, label, hint, wide = true, maxLength, placeholder, rows = 4 }: BaseProps & { maxLength: number; placeholder?: string; rows?: number }) {
  const { t } = useTranslation();
  const { register, control } = useFormContext<EditorValues>();
  const value = useWatch({ control, name }) as string;
  const error = useFieldError(name);
  const left = maxLength - (value?.length ?? 0);
  return (
    <Shell
      name={name} label={label} hint={hint} wide={wide} error={error}
      aside={<span className={`text-xs ${left < 40 ? 'text-wine' : 'text-muted'}`} aria-live="polite">{t('editor.charsLeft', { count: left })}</span>}
    >
      <textarea
        id={fieldId(name)} rows={rows} className="input min-h-[6rem] resize-y" maxLength={maxLength} placeholder={placeholder}
        aria-invalid={!!error} aria-describedby={describedBy(name, error, hint)} {...register(name)}
      />
    </Shell>
  );
}

export function SelectInput({ name, label, hint, wide, options }: BaseProps & { options: SelectOption[] }) {
  const { t } = useTranslation();
  const { control } = useFormContext<EditorValues>();
  const error = useFieldError(name);
  return (
    <Shell name={name} label={label} hint={hint} wide={wide} error={error}>
      <Controller
        control={control} name={name}
        render={({ field }) => (
          <Select
            ref={field.ref} id={fieldId(name)} value={(field.value as string) ?? ''} onChange={field.onChange} onBlur={field.onBlur}
            options={options} placeholder={t('editor.select')} allowClear invalid={!!error} describedBy={describedBy(name, error, hint)}
          />
        )}
      />
    </Shell>
  );
}

/** On/off switch for a boolean field (section visibility). */
export function Toggle({ name, label }: { name: Name; label: string }) {
  const { register } = useFormContext<EditorValues>();
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-gold/30 bg-white/70 px-4 py-3 text-sm font-medium has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-wine">
      {label}
      <span className="relative inline-flex">
        <input type="checkbox" role="switch" className="peer sr-only" {...register(name)} />
        <span className="h-6 w-11 rounded-full bg-gold/30 transition-colors peer-checked:bg-wine" aria-hidden="true" />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" aria-hidden="true" />
      </span>
    </label>
  );
}

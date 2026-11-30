import { z } from 'zod';
import { LANGUAGE_CODES, biodataContentSchema, biodataTitleSchema, type BiodataSummary, type LanguageCode } from '@vivahcraft/shared';
import { AVAILABLE_TEMPLATES } from '../templateLayout';

/** Everything the editor autosaves, validated with the same rules the API applies. */
export const editorSchema = z.object({
  title: biodataTitleSchema,
  language: z.enum(LANGUAGE_CODES as [LanguageCode, ...LanguageCode[]]),
  templateId: z.string().refine((id) => AVAILABLE_TEMPLATES.some((t) => t.id === id)),
  content: biodataContentSchema,
});

export type EditorValues = z.output<typeof editorSchema>;

export const editorValuesFrom = (b: BiodataSummary): EditorValues => ({
  title: b.title,
  language: b.language,
  templateId: b.templateId,
  content: b.content,
});

/** The value to send to the API, or null while something is invalid. */
export function prepareForSave(v: EditorValues): EditorValues | null {
  const parsed = editorSchema.safeParse(v);
  return parsed.success ? parsed.data : null;
}

export const STEPS = ['personal', 'horoscope', 'career', 'family', 'expectations', 'contact', 'about', 'photo', 'design'] as const;
export type StepId = (typeof STEPS)[number];

import { TEMPLATES, type TemplateLayout } from '@vivahcraft/shared';

export const AVAILABLE_TEMPLATES = TEMPLATES.filter((t) => t.status === 'available' && t.layout);

export function layoutFor(templateId: string): TemplateLayout {
  return TEMPLATES.find((t) => t.id === templateId)?.layout ?? 'classic';
}

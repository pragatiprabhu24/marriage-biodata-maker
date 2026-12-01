import { TEMPLATES, type BiodataSummary, type LanguageCode, type TemplateLayout } from '@vivahcraft/shared';
import { buildView, type BiodataView } from '@/templates/view';
import { biodataService } from '@/services/biodataService';

export const AVAILABLE_TEMPLATES = TEMPLATES.filter((t) => t.status === 'available' && t.layout);

export function layoutFor(templateId: string): TemplateLayout {
  return TEMPLATES.find((t) => t.id === templateId)?.layout ?? 'classic';
}

/** What a saved biodata prints, for cards and previews. Biodata always print in the site language. */
export function viewForBiodata(b: BiodataSummary, lang: LanguageCode): BiodataView {
  return buildView(b.content, { lang, photoUrl: biodataService.photoUrl(b.id, b.photoVersion) });
}

export const isBlankView = (v: BiodataView) => !v.name && v.sections.length === 0 && !v.about && !v.photo;

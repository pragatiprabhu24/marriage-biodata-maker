import { BIODATA_COLORS, biodataContentSchema, type BiodataColor, type BiodataContent } from '@vivahcraft/shared';

/**
 * What a visitor tried on the home page (their name, template and colour), carried through
 * sign-up so their first biodata starts with it. Kept in sessionStorage: it is only a convenience.
 */
export interface HeroDraft { name: string; templateId: string; color: BiodataColor }

const KEY = 'vivahcraft.heroDraft';

export function saveHeroDraft(draft: HeroDraft) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch { /* storage unavailable: the visitor simply starts blank */ }
}

export function readHeroDraft(): HeroDraft | null {
  try {
    const raw = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Partial<HeroDraft> | null;
    if (!raw || typeof raw !== 'object') return null;
    return {
      name: typeof raw.name === 'string' ? raw.name.trim().slice(0, 120) : '',
      templateId: typeof raw.templateId === 'string' ? raw.templateId : '',
      color: (BIODATA_COLORS as readonly string[]).includes(raw.color ?? '') ? (raw.color as BiodataColor) : 'maroon',
    };
  } catch {
    return null;
  }
}

export function clearHeroDraft() {
  try {
    sessionStorage.removeItem(KEY);
  } catch { /* nothing to clear */ }
}

/** "Ananya Rajesh Deshmukh" → first, middle and last name, each within the field limit. */
export function splitName(full: string) {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  const cut = (s: string) => s.slice(0, 40);
  if (parts.length === 0) return { firstName: '', middleName: '', lastName: '' };
  if (parts.length === 1) return { firstName: cut(parts[0]!), middleName: '', lastName: '' };
  return { firstName: cut(parts[0]!), middleName: cut(parts.slice(1, -1).join(' ')), lastName: cut(parts[parts.length - 1]!) };
}

/** Starting content for a biodata created from a home-page draft. */
export function contentFromDraft(draft: HeroDraft): BiodataContent {
  return biodataContentSchema.parse({ personal: splitName(draft.name), style: { color: draft.color } });
}

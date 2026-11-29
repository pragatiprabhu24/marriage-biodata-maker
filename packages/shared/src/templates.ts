import type { LanguageCode } from './languages';

export type TemplateStatus = 'available' | 'coming-soon';
export type TemplateCategory = 'traditional' | 'modern' | 'regional' | 'minimal';
/** Which layout renderer implements this template. */
export type TemplateLayout = 'classic' | 'royal' | 'minimal';

export interface TemplateMeta {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
  premium: boolean;
  status: TemplateStatus;
  layout: TemplateLayout | null;
  /** Swatch colours used for the thumbnail of templates not yet built. */
  swatch: [string, string];
  languages: LanguageCode[] | 'all';
}

export const TEMPLATES: TemplateMeta[] = [
  { id: 'classic-traditional', name: 'Classic Traditional', description: 'Centered layout with an ornamental border and timeless serif type.', category: 'traditional', premium: false, status: 'available', layout: 'classic', swatch: ['#FFFCF7', '#C7A66A'], languages: 'all' },
  { id: 'royal-burgundy', name: 'Royal Burgundy', description: 'Deep burgundy header band with a two-column body.', category: 'traditional', premium: true, status: 'available', layout: 'royal', swatch: ['#7B263A', '#C7A66A'], languages: 'all' },
  { id: 'minimal-modern', name: 'Minimal Modern', description: 'Photo sidebar, generous whitespace, quiet typography.', category: 'minimal', premium: false, status: 'available', layout: 'minimal', swatch: ['#F8F1E8', '#2B2423'], languages: 'all' },
  { id: 'elegant-gold', name: 'Elegant Gold', description: 'Gold-foil accents on ivory.', category: 'traditional', premium: true, status: 'coming-soon', layout: null, swatch: ['#F8F1E8', '#C7A66A'], languages: 'all' },
  { id: 'floral-wedding', name: 'Floral Wedding', description: 'Soft floral corners and script headings.', category: 'traditional', premium: true, status: 'coming-soon', layout: null, swatch: ['#FBE9EC', '#B45A6E'], languages: 'all' },
  { id: 'maharashtrian-traditional', name: 'Maharashtrian Traditional', description: 'Inspired by Maharashtrian wedding motifs.', category: 'regional', premium: true, status: 'coming-soon', layout: null, swatch: ['#FFF3D6', '#9C2B2B'], languages: ['en', 'mr', 'hi'] },
  { id: 'south-indian-traditional', name: 'South Indian Traditional', description: 'Temple-border styling with kolam accents.', category: 'regional', premium: true, status: 'coming-soon', layout: null, swatch: ['#FFF8E1', '#2F5D50'], languages: ['en', 'ta', 'te', 'kn', 'ml'] },
  { id: 'modern-professional', name: 'Modern Professional', description: 'Structured, résumé-like layout.', category: 'modern', premium: false, status: 'coming-soon', layout: null, swatch: ['#FFFFFF', '#3C4A63'], languages: 'all' },
  { id: 'premium-ivory', name: 'Premium Ivory', description: 'Ivory paper texture with embossed headings.', category: 'minimal', premium: true, status: 'coming-soon', layout: null, swatch: ['#F6EFE3', '#8A7A5C'], languages: 'all' },
  { id: 'simple-clean', name: 'Simple Clean', description: 'Plain single-column layout, no ornament.', category: 'minimal', premium: false, status: 'coming-soon', layout: null, swatch: ['#FFFFFF', '#827773'], languages: 'all' },
];

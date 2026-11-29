export const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English', script: 'Latin', sample: 'Marriage Biodata' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', script: 'Devanagari', sample: 'विवाह बायोडाटा' },
  { code: 'mr', name: 'Marathi', native: 'मराठी', script: 'Devanagari', sample: 'विवाह परिचय पत्र' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', script: 'Gujarati', sample: 'લગ્ન બાયોડેટા' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', script: 'Tamil', sample: 'திருமண விவரம்' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', script: 'Telugu', sample: 'వివాహ బయోడేటా' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', script: 'Bengali', sample: 'বিবাহ বায়োডাটা' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', script: 'Kannada', sample: 'ವಿವಾಹ ಬಯೋಡೇಟಾ' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം', script: 'Malayalam', sample: 'വിവാഹ ബയോഡാറ്റ' },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]['code'];
export const LANGUAGE_CODES = LANGUAGES.map((l) => l.code) as LanguageCode[];

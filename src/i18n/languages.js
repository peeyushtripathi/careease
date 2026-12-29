export const LANGUAGES = [
  { code: 'en', nativeName: 'English', englishName: 'English', dir: 'ltr', speechLang: 'en-US', locale: 'en-US' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', dir: 'rtl', speechLang: 'ar-SA', locale: 'ar-SA' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', dir: 'ltr', speechLang: 'hi-IN', locale: 'hi-IN' },
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu', dir: 'rtl', speechLang: 'ur-PK', locale: 'ur-PK' },
  { code: 'pa', nativeName: 'ਪੰਜਾਬੀ', englishName: 'Punjabi', dir: 'ltr', speechLang: 'pa-IN', locale: 'pa-IN' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', dir: 'ltr', speechLang: 'es-ES', locale: 'es-ES' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', dir: 'ltr', speechLang: 'fr-FR', locale: 'fr-FR' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', dir: 'ltr', speechLang: 'de-DE', locale: 'de-DE' },
  { code: 'it', nativeName: 'Italiano', englishName: 'Italian', dir: 'ltr', speechLang: 'it-IT', locale: 'it-IT' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese', dir: 'ltr', speechLang: 'pt-PT', locale: 'pt-PT' },
  { code: 'nl', nativeName: 'Nederlands', englishName: 'Dutch', dir: 'ltr', speechLang: 'nl-NL', locale: 'nl-NL' },
  { code: 'pl', nativeName: 'Polski', englishName: 'Polish', dir: 'ltr', speechLang: 'pl-PL', locale: 'pl-PL' },
  { code: 'ro', nativeName: 'Română', englishName: 'Romanian', dir: 'ltr', speechLang: 'ro-RO', locale: 'ro-RO' },
  { code: 'el', nativeName: 'Ελληνικά', englishName: 'Greek', dir: 'ltr', speechLang: 'el-GR', locale: 'el-GR' },
  { code: 'sv', nativeName: 'Svenska', englishName: 'Swedish', dir: 'ltr', speechLang: 'sv-SE', locale: 'sv-SE' },
  { code: 'da', nativeName: 'Dansk', englishName: 'Danish', dir: 'ltr', speechLang: 'da-DK', locale: 'da-DK' },
  { code: 'fi', nativeName: 'Suomi', englishName: 'Finnish', dir: 'ltr', speechLang: 'fi-FI', locale: 'fi-FI' },
  { code: 'cs', nativeName: 'Čeština', englishName: 'Czech', dir: 'ltr', speechLang: 'cs-CZ', locale: 'cs-CZ' },
  { code: 'hu', nativeName: 'Magyar', englishName: 'Hungarian', dir: 'ltr', speechLang: 'hu-HU', locale: 'hu-HU' },
  { code: 'bg', nativeName: 'Български', englishName: 'Bulgarian', dir: 'ltr', speechLang: 'bg-BG', locale: 'bg-BG' },
  { code: 'hr', nativeName: 'Hrvatski', englishName: 'Croatian', dir: 'ltr', speechLang: 'hr-HR', locale: 'hr-HR' },
  { code: 'sk', nativeName: 'Slovenčina', englishName: 'Slovak', dir: 'ltr', speechLang: 'sk-SK', locale: 'sk-SK' },
  { code: 'sl', nativeName: 'Slovenščina', englishName: 'Slovenian', dir: 'ltr', speechLang: 'sl-SI', locale: 'sl-SI' },
  { code: 'lt', nativeName: 'Lietuvių', englishName: 'Lithuanian', dir: 'ltr', speechLang: 'lt-LT', locale: 'lt-LT' },
  { code: 'lv', nativeName: 'Latviešu', englishName: 'Latvian', dir: 'ltr', speechLang: 'lv-LV', locale: 'lv-LV' },
  { code: 'et', nativeName: 'Eesti', englishName: 'Estonian', dir: 'ltr', speechLang: 'et-EE', locale: 'et-EE' },
  { code: 'ga', nativeName: 'Gaeilge', englishName: 'Irish', dir: 'ltr', speechLang: 'ga-IE', locale: 'ga-IE' },
  { code: 'mt', nativeName: 'Malti', englishName: 'Maltese', dir: 'ltr', speechLang: 'mt-MT', locale: 'mt-MT' },
];

export function getLanguageMeta(code) {
  return LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
}

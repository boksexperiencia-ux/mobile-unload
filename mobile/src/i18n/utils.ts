import { SupportedLanguage, LanguageConfig } from './types';

// Language configurations
export const SUPPORTED_LANGUAGES: LanguageConfig[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇺🇸',
    rtl: false,
  },
  {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    flag: '🇪🇸',
    rtl: false,
  },
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    flag: '🇫🇷',
    rtl: false,
  },
];

// Default language
export const DEFAULT_LANGUAGE: SupportedLanguage = 'en';

// Fallback language
export const FALLBACK_LANGUAGE: SupportedLanguage = 'en';

// Get language config by code
export function getLanguageConfig(
  code: SupportedLanguage
): LanguageConfig | undefined {
  return SUPPORTED_LANGUAGES.find(lang => lang.code === code);
}

// Check if language is supported
export function isSupportedLanguage(code: string): code is SupportedLanguage {
  return SUPPORTED_LANGUAGES.some(lang => lang.code === code);
}

// Get browser/system language
export function getBrowserLanguage(): SupportedLanguage {
  if (typeof navigator === 'undefined') {
    return DEFAULT_LANGUAGE;
  }

  const browserLang = navigator.language.split('-')[0] as SupportedLanguage;
  return isSupportedLanguage(browserLang) ? browserLang : DEFAULT_LANGUAGE;
}

// Format number according to locale
export function formatNumber(
  value: number,
  locale: SupportedLanguage,
  options?: Intl.NumberFormatOptions
): string {
  const localeMap = {
    en: 'en-US',
    es: 'es-ES',
    fr: 'fr-FR',
  };

  return new Intl.NumberFormat(localeMap[locale], options).format(value);
}

// Format currency according to locale
export function formatCurrency(
  value: number,
  locale: SupportedLanguage,
  currency: string = 'USD'
): string {
  const localeMap = {
    en: 'en-US',
    es: 'es-ES',
    fr: 'fr-FR',
  };

  return new Intl.NumberFormat(localeMap[locale], {
    style: 'currency',
    currency,
  }).format(value);
}

// Format date according to locale
export function formatDate(
  date: Date,
  locale: SupportedLanguage,
  options?: Intl.DateTimeFormatOptions
): string {
  const localeMap = {
    en: 'en-US',
    es: 'es-ES',
    fr: 'fr-FR',
  };

  return new Intl.DateTimeFormat(localeMap[locale], options).format(date);
}

// Format relative time (e.g., "2 hours ago")
export function formatRelativeTime(
  date: Date,
  locale: SupportedLanguage,
  baseDate: Date = new Date()
): string {
  const localeMap = {
    en: 'en-US',
    es: 'es-ES',
    fr: 'fr-FR',
  };

  const rtf = new Intl.RelativeTimeFormat(localeMap[locale], {
    numeric: 'auto',
  });
  const diffInSeconds = (date.getTime() - baseDate.getTime()) / 1000;

  const intervals = [
    { unit: 'year' as const, seconds: 31536000 },
    { unit: 'month' as const, seconds: 2628000 },
    { unit: 'day' as const, seconds: 86400 },
    { unit: 'hour' as const, seconds: 3600 },
    { unit: 'minute' as const, seconds: 60 },
    { unit: 'second' as const, seconds: 1 },
  ];

  for (const interval of intervals) {
    const count = Math.floor(Math.abs(diffInSeconds) / interval.seconds);
    if (count >= 1) {
      return rtf.format(diffInSeconds < 0 ? -count : count, interval.unit);
    }
  }

  return rtf.format(0, 'second');
}

// Pluralization helper
export function getPlural(
  count: number,
  locale: SupportedLanguage
): 'zero' | 'one' | 'two' | 'few' | 'many' | 'other' {
  const pr = new Intl.PluralRules(locale);
  return pr.select(count) as 'zero' | 'one' | 'two' | 'few' | 'many' | 'other';
}

// Storage keys for language preferences
export const STORAGE_KEYS = {
  LANGUAGE: 'nestquest_language',
  LANGUAGE_PREFERENCE: 'nestquest_language_preference',
} as const;

// Validation helpers for translation keys
export function validateTranslationKey(key: string): boolean {
  // Check if key follows the expected pattern (namespace.section.key)
  const parts = key.split('.');
  return parts.length >= 2 && parts.every(part => part.length > 0);
}

// Extract namespace from translation key
export function getNamespaceFromKey(key: string): string | null {
  const parts = key.split('.');
  return parts.length > 0 ? parts[0] : null;
}

// Language direction helper
export function getLanguageDirection(locale: SupportedLanguage): 'ltr' | 'rtl' {
  const config = getLanguageConfig(locale);
  return config?.rtl ? 'rtl' : 'ltr';
}

// Get language display name
export function getLanguageDisplayName(
  locale: SupportedLanguage,
  displayLocale?: SupportedLanguage
): string {
  const config = getLanguageConfig(locale);
  if (!config) return locale;

  if (displayLocale && displayLocale !== locale) {
    // Return translated name if available
    const displayConfig = getLanguageConfig(displayLocale);
    if (displayConfig) {
      return config.name;
    }
  }

  return config.nativeName;
}
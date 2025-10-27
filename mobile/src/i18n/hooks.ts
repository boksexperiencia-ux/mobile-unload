import { useTranslation } from 'react-i18next';
import { SupportedLanguage } from './types';
import {
  SUPPORTED_LANGUAGES,
  formatCurrency,
  formatDate,
  formatNumber,
} from './utils';

// Custom hook for translations with type safety
export function useI18n() {
  const { t, i18n } = useTranslation();

  const changeLanguage = (language: SupportedLanguage) => {
    i18n.changeLanguage(language);
  };

  const currentLanguage = i18n.language as SupportedLanguage;

  // Format functions with current locale
  const format = {
    number: (value: number, options?: Intl.NumberFormatOptions) =>
      formatNumber(value, currentLanguage, options),

    currency: (value: number, currency?: string) =>
      formatCurrency(value, currentLanguage, currency),

    date: (date: Date, options?: Intl.DateTimeFormatOptions) =>
      formatDate(date, currentLanguage, options),
  };

  return {
    t,
    changeLanguage,
    currentLanguage,
    supportedLanguages: SUPPORTED_LANGUAGES,
    format,
    isRTL:
      SUPPORTED_LANGUAGES.find(lang => lang.code === currentLanguage)?.rtl ||
      false,
  };
}

// Hook for specific namespace translations
export function useNamespaceTranslation(namespace: string) {
  const { t } = useTranslation(namespace);
  return t;
}

// Hook for common translations (buttons, labels, etc.)
export function useCommonTranslation() {
  return useNamespaceTranslation('common');
}

// Hook for navigation translations
export function useNavigationTranslation() {
  return useNamespaceTranslation('navigation');
}

// Hook for mission translations
export function useMissionTranslation() {
  return useNamespaceTranslation('missions');
}

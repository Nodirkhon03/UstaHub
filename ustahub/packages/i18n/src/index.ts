export const locales = ['uz', 'ru', 'en'] as const;

export type AppLocale = (typeof locales)[number];

export const defaultLocale: AppLocale = 'uz';

export const localeLabels: Record<AppLocale, string> = {
  uz: "O'zbekcha",
  ru: 'Русский',
  en: 'English',
};

export const translations = {
  uz: {
    appName: 'UstaHub',
    welcome: 'UstaHub platformasiga xush kelibsiz',
  },
  ru: {
    appName: 'UstaHub',
    welcome: 'Добро пожаловать в платформу UstaHub',
  },
  en: {
    appName: 'UstaHub',
    welcome: 'Welcome to the UstaHub platform',
  },
} as const;


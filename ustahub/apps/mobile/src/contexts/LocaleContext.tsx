import { defaultLocale, localeLabels, locales, type AppLocale } from '@ustahub/i18n';
import * as Localization from 'expo-localization';
import { createContext, useEffect, useMemo, useState } from 'react';
import type { PropsWithChildren } from 'react';

import { getLocale, saveLocale } from '../services/secure-storage';

type Messages = typeof messages.uz;

type LocaleContextValue = {
  locale: AppLocale;
  setLocale: (locale: AppLocale) => Promise<void>;
  t: (key: keyof Messages) => string;
  localeOptions: Array<{ value: AppLocale; label: string }>;
};

export const LocaleContext = createContext<LocaleContextValue | null>(null);

const messages = {
  uz: {
    appName: 'UstaHub',
    homeTitle: 'Bosh sahifa',
    homeSubtitle: "Ishonchli ustani toping, takliflarni solishtiring va hammasini bitta joyda boshqaring.",
    jobsTitle: 'Ishlar lentasi',
    jobsSubtitle: "Yangi ishlarni ko'ring, hudud bo'yicha qidiring va tezda taklif yuboring.",
    smartFilters: 'Qulay filtrlar',
    clear: 'Tozalash',
    search: 'Qidiruv',
    district: 'Tuman',
    budgetMin: 'Min budjet',
    budgetMax: 'Max budjet',
    sort: 'Saralash',
    date: 'Sana',
    anyDate: 'Istalgan sana',
    today: 'Bugun',
    thisWeek: 'Shu hafta',
    newest: 'Eng yangi',
    highestBudget: 'Eng katta budjet',
    closest: 'Yaqin hudud',
    allCategories: 'Barcha kategoriyalar',
    allStatuses: 'Barcha holatlar',
    openResults: 'Ochiq ishlar',
    categories: 'Kategoriyalar',
    hireWithConfidence: 'Ishonch bilan yollang',
    verified: 'Tasdiqlangan',
    backgroundChecked: 'Tekshiruvdan o‘tgan',
    topRated: 'Eng yuqori baholangan',
    noJobsFound: 'Ish topilmadi',
    noJobsDescription: "Filtrlarni o'zgartiring yoki birinchi ishni joylang.",
    recommendedProviders: 'Tavsiya etilgan ustalar',
    notifyProviders: 'Ustalarni xabardor qilish',
    finishJob: 'Ishni yakunlash',
    markCompleted: 'Ish yakunlandi deb belgilash',
    reviewProvider: 'Ustaga baho bering',
    submitReview: 'Bahoni yuborish',
    callProvider: "Qo'ng'iroq qilish",
    telegram: 'Telegram',
    simpleInstructions: "Oddiy yo'riqnoma",
    simpleInstructionsBody: "1. Ustani tanlang  2. Qo'ng'iroq yoki Telegram orqali aniqlashtiring  3. Ishni tasdiqlang",
    profileTitle: 'Profil',
    profileSubtitle: 'Hisobingizni boshqaring va ko‘rinish rejimini almashtiring.',
    logout: 'Chiqish',
    customerMode: 'Mijoz rejimi',
    providerMode: 'Usta rejimi',
    language: 'Til',
    tashkentDistricts: 'Toshkent tumanlari',
    districtSearchHelp: "O'zingizga yaqin hududni tanlang.",
    preferredDate: 'Afzal sana',
    status: 'Holat',
    postJob: 'Ish joylash',
  },
  ru: {
    appName: 'UstaHub',
    homeTitle: 'Главная',
    homeSubtitle: 'Найдите надежного мастера, сравните предложения и управляйте всем в одном месте.',
    jobsTitle: 'Лента заказов',
    jobsSubtitle: 'Смотрите новые заказы, ищите по району и быстро отправляйте отклик.',
    smartFilters: 'Умные фильтры',
    clear: 'Очистить',
    search: 'Поиск',
    district: 'Район',
    budgetMin: 'Мин бюджет',
    budgetMax: 'Макс бюджет',
    sort: 'Сортировка',
    date: 'Дата',
    anyDate: 'Любая дата',
    today: 'Сегодня',
    thisWeek: 'Эта неделя',
    newest: 'Сначала новые',
    highestBudget: 'Самый высокий бюджет',
    closest: 'Ближайшие',
    allCategories: 'Все категории',
    allStatuses: 'Все статусы',
    openResults: 'Открытые заказы',
    categories: 'Категории',
    hireWithConfidence: 'Нанимайте с уверенностью',
    verified: 'Проверен',
    backgroundChecked: 'Проверка пройдена',
    topRated: 'Топ рейтинг',
    noJobsFound: 'Заказы не найдены',
    noJobsDescription: 'Попробуйте изменить фильтры или разместите первый заказ.',
    recommendedProviders: 'Рекомендуемые мастера',
    notifyProviders: 'Уведомить мастеров',
    finishJob: 'Завершить заказ',
    markCompleted: 'Отметить завершенным',
    reviewProvider: 'Оставить отзыв мастеру',
    submitReview: 'Отправить отзыв',
    callProvider: 'Позвонить',
    telegram: 'Telegram',
    simpleInstructions: 'Простая инструкция',
    simpleInstructionsBody: '1. Выберите мастера  2. Уточните по телефону или в Telegram  3. Подтвердите работу',
    profileTitle: 'Профиль',
    profileSubtitle: 'Управляйте аккаунтом и переключайте режим просмотра.',
    logout: 'Выйти',
    customerMode: 'Режим клиента',
    providerMode: 'Режим мастера',
    language: 'Язык',
    tashkentDistricts: 'Районы Ташкента',
    districtSearchHelp: 'Выберите ближайший район.',
    preferredDate: 'Предпочтительная дата',
    status: 'Статус',
    postJob: 'Разместить заказ',
  },
  en: {
    appName: 'UstaHub',
    homeTitle: 'Home',
    homeSubtitle: 'Find a trusted local usta, compare offers, and manage everything in one place.',
    jobsTitle: 'Jobs Feed',
    jobsSubtitle: 'Browse new jobs, search by district, and send offers quickly.',
    smartFilters: 'Smart filters',
    clear: 'Clear',
    search: 'Search',
    district: 'District',
    budgetMin: 'Budget min',
    budgetMax: 'Budget max',
    sort: 'Sort',
    date: 'Date',
    anyDate: 'Any date',
    today: 'Today',
    thisWeek: 'This week',
    newest: 'Newest',
    highestBudget: 'Highest budget',
    closest: 'Closest',
    allCategories: 'All categories',
    allStatuses: 'All statuses',
    openResults: 'Open jobs',
    categories: 'Categories',
    hireWithConfidence: 'Hire with confidence',
    verified: 'Verified',
    backgroundChecked: 'Background checked',
    topRated: 'Top rated',
    noJobsFound: 'No jobs found',
    noJobsDescription: 'Try changing filters or post the first job.',
    recommendedProviders: 'Recommended Providers',
    notifyProviders: 'Notify Providers',
    finishJob: 'Finish the job',
    markCompleted: 'Mark Job as Completed',
    reviewProvider: 'Review the provider',
    submitReview: 'Submit Review',
    callProvider: 'Call Provider',
    telegram: 'Telegram',
    simpleInstructions: 'Simple instructions',
    simpleInstructionsBody: '1. Pick a provider  2. Confirm details by phone or Telegram  3. Approve the job',
    profileTitle: 'Profile',
    profileSubtitle: 'Manage your account and switch your view mode.',
    logout: 'Logout',
    customerMode: 'Customer Mode',
    providerMode: 'Provider Mode',
    language: 'Language',
    tashkentDistricts: 'Tashkent districts',
    districtSearchHelp: 'Choose the district nearest to you.',
    preferredDate: 'Preferred date',
    status: 'Status',
    postJob: 'Post Job',
  },
} as const;

function normalizeLocale(value?: string | null): AppLocale {
  if (!value) {
    return defaultLocale;
  }

  const short = value.toLowerCase().slice(0, 2);
  return locales.includes(short as AppLocale) ? (short as AppLocale) : defaultLocale;
}

export function LocaleProvider({ children }: PropsWithChildren) {
  const [locale, setLocaleState] = useState<AppLocale>(defaultLocale);

  useEffect(() => {
    const bootstrap = async () => {
      const stored = await getLocale();
      const deviceLocale = Localization.getLocales?.()[0]?.languageCode ?? defaultLocale;
      setLocaleState(normalizeLocale(stored ?? deviceLocale));
    };

    void bootstrap();
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale: async (nextLocale) => {
        setLocaleState(nextLocale);
        await saveLocale(nextLocale);
      },
      t: (key) => messages[locale][key],
      localeOptions: locales.map((value) => ({
        value,
        label: localeLabels[value],
      })),
    }),
    [locale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

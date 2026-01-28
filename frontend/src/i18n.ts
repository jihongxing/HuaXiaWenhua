import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import translations
import zhCN from './locales/zh-CN/common.json';
import en from './locales/en/common.json';
import hi from './locales/hi/common.json';
import es from './locales/es/common.json';
import fr from './locales/fr/common.json';

const resources = {
  'zh-CN': { translation: zhCN },
  en: { translation: en },
  hi: { translation: hi },
  es: { translation: es },
  fr: { translation: fr },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('settings-storage')
      ? JSON.parse(localStorage.getItem('settings-storage')!).state?.language || 'zh-CN'
      : 'zh-CN',
    fallbackLng: 'zh-CN',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;

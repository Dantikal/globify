import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import ru from './ru.json'

const KEY = 'globify-lang'

i18n.use(initReactI18next).init({
  lng: 'ru',
  fallbackLng: 'ru',
  resources: { ru: { translation: ru } },
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
})

export function savedLang() {
  try {
    return localStorage.getItem(KEY) === 'ky' ? 'ky' : 'ru'
  } catch {
    return 'ru'
  }
}

// Кыргызский перевод загружается только при выборе
export async function setLang(lang) {
  if (lang === 'ky' && !i18n.hasResourceBundle('ky', 'translation')) {
    const { default: ky } = await import('./ky.json')
    i18n.addResourceBundle('ky', 'translation', ky)
  }
  await i18n.changeLanguage(lang)
  document.documentElement.lang = lang
  try {
    localStorage.setItem(KEY, lang)
  } catch {
    // приватный режим: язык просто не запомнится
  }
}

export default i18n

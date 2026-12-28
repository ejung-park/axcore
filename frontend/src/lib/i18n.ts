import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import en from '@/locales/en.json'
import ko from '@/locales/ko.json'

export const LANGUAGES = ['ko', 'en'] as const
export type Language = (typeof LANGUAGES)[number]

const STORAGE_KEY = 'axcore.language'

const stored = localStorage.getItem(STORAGE_KEY)
const initial: Language = stored === 'en' ? 'en' : 'ko'

void i18n.use(initReactI18next).init({
  resources: { ko: { translation: ko }, en: { translation: en } },
  lng: initial,
  fallbackLng: 'ko',
  interpolation: { escapeValue: false },
})

document.documentElement.lang = initial

/** 화면 언어를 바꾸고 다음에 열 때도 같은 언어로 보이게 저장한다. */
export function setLanguage(language: Language): void {
  localStorage.setItem(STORAGE_KEY, language)
  document.documentElement.lang = language
  void i18n.changeLanguage(language)
}

export default i18n

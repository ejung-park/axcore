import { useTranslation } from 'react-i18next'

import { LANGUAGES, setLanguage, type Language } from '@/lib/i18n'
import { cn } from '@/lib/utils'

/** 언어 이름은 그 언어로 적는다. 번역하지 않는다. */
const LABELS: Record<Language, string> = { ko: '한국어', en: 'English' }

/** 화면 언어를 고르는 버튼 묶음 */
export function LanguageToggle() {
  const { t, i18n } = useTranslation()
  return (
    <div role="group" aria-label={t('common.language')} className="flex gap-1">
      {LANGUAGES.map((language) => {
        const current = i18n.language === language
        return (
          <button
            key={language}
            type="button"
            aria-pressed={current}
            onClick={() => setLanguage(language)}
            className={cn(
              'min-h-9 rounded-md px-2.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
              // 배경색이 회사마다 달라질 수 있어 글자색을 따로 정하지 않는다.
              current ? 'font-semibold underline underline-offset-4' : 'opacity-70 hover:opacity-100',
            )}
          >
            {LABELS[language]}
          </button>
        )
      })}
    </div>
  )
}

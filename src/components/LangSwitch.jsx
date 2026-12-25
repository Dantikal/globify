import { useTranslation } from 'react-i18next'
import { setLang } from '../i18n'

const LANGS = [
  ['ru', 'RU', 'Русский'],
  ['ky', 'KG', 'Кыргызча'],
]

export default function LangSwitch() {
  const { t, i18n } = useTranslation()
  return (
    <div role="group" aria-label={t('nav.lang')} className="flex rounded-full bg-brand-mist p-1">
      {LANGS.map(([code, label, name]) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-label={`${label}, ${name}`}
          aria-pressed={i18n.language === code}
          onClick={() => setLang(code)}
          className="min-h-9 min-w-10 rounded-full px-2 text-sm font-bold text-ink-soft transition-colors aria-pressed:bg-brand aria-pressed:text-white"
        >
          {label}
        </button>
      ))}
    </div>
  )
}

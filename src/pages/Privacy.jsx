import { useTranslation } from 'react-i18next'
import Seo from '../lib/seo'

export default function Privacy() {
  const { t } = useTranslation()
  return (
    <article className="wrap section max-w-3xl">
      <Seo title={`${t('privacy.title')} | Globify`} description={t('seo.privacyD')} path="/privacy" />
      <h1 className="h2">{t('privacy.title')}</h1>
      <p className="mt-6 rounded-2xl bg-sun p-4 font-semibold">{t('privacy.draft')}</p>
      {t('privacy.sections', { returnObjects: true }).map((s) => (
        <section key={s.title} className="mt-8">
          <h2 className="text-xl">{s.title}</h2>
          <p className="mt-2 text-lg text-ink-soft">{s.text}</p>
        </section>
      ))}
    </article>
  )
}

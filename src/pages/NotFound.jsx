import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import Rocket from '../components/ui/Rocket'
import Seo from '../lib/seo'

export default function NotFound({ title }) {
  const { t } = useTranslation()
  return (
    <section className="on-dark grid min-h-[calc(100svh-4rem)] place-items-center bg-brand px-4 py-16 text-center text-white">
      <Seo title={`${t('seo.notFound')} | Globify`} path="/404" noindex />
      <div>
        <Rocket className="mx-auto w-20 rotate-[130deg]" />
        <p className="mt-6 text-lg font-bold text-sun">404</p>
        <h1 className="h2">{title ?? t('notFound.title')}</h1>
        <p className="mx-auto mt-4 max-w-md text-lg text-white/85">{t('notFound.text')}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn btn-sun">{t('common.home')}</Link>
          <Link to="/countries" className="btn btn-ghost">{t('home.allCountries')}</Link>
        </div>
      </div>
    </section>
  )
}

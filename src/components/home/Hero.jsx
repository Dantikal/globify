import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import ConsultButton from '../ConsultButton'
import Globe from '../globe/Globe'

export default function Hero() {
  const { t } = useTranslation()
  return (
    <section className="on-dark overflow-hidden bg-brand bg-[radial-gradient(60rem_40rem_at_85%_40%,#7a3fc4_0%,transparent_65%)] text-white">
      <div className="wrap grid items-center gap-4 pt-10 pb-8 lg:min-h-[min(46rem,calc(100svh-4.5rem))] lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:py-8">
        <div>
          <h1 className="h1">{t('hero.title')}</h1>
          <p className="mt-5 max-w-xl text-lg text-white/90 lg:text-xl">{t('hero.text')}</p>
          <div className="mt-8 flex flex-col gap-3 xs:flex-row">
            <ConsultButton className="btn btn-sun" />
            <Link to="/quiz" className="btn btn-ghost">{t('common.quiz')}</Link>
          </div>
        </div>
        <Globe />
      </div>
    </section>
  )
}

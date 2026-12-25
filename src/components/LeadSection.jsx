import { useTranslation } from 'react-i18next'
import LeadForm from './LeadForm'
import Picture from './ui/Picture'

export default function LeadSection({ title, source, country, quiz }) {
  const { t } = useTranslation()
  return (
    <section id="lead" className="section bg-sun" aria-labelledby="lead-title">
      <div className="wrap grid items-center gap-10 lg:grid-cols-[1fr_minmax(0,30rem)] lg:gap-16">
        <div>
          <h2 id="lead-title" className="h2">{title ?? t('form.title')}</h2>
          <p className="mt-4 max-w-md text-lg">{t('form.text')}</p>
          <Picture src="/images/photos/students3" sizes="(min-width: 1024px) 600px, 100vw" className="mt-8 hidden aspect-[16/9] w-full rounded-card object-cover object-bottom lg:block" />
        </div>
        <div className="rounded-3xl bg-white p-5 shadow-card xs:p-8">
          <LeadForm source={source} country={country} quiz={quiz} />
        </div>
      </div>
    </section>
  )
}

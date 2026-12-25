import { useTranslation } from 'react-i18next'
import { useServices } from '../api/queries'
import LeadSection from '../components/LeadSection'
import PageHero from '../components/PageHero'
import ServiceCard from '../components/ServiceCard'
import QueryState, { Skeleton } from '../components/ui/QueryState'
import Seo from '../lib/seo'

export default function Services() {
  const { t } = useTranslation()
  const query = useServices()
  return (
    <>
      <Seo title={`${t('servicesPage.title')} | Globify`} description={t('seo.servicesD')} path="/services" />
      <PageHero title={t('servicesPage.title')} text={t('servicesPage.text')} />
      <section className="section">
        <div className="wrap">
          <QueryState query={query} skeleton={<div className="grid gap-4 md:grid-cols-2">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-96" />)}</div>}>
            {(data) => <div className="grid gap-4 md:grid-cols-2">{data.map((s) => <ServiceCard key={s.id} service={s} full />)}</div>}
          </QueryState>
        </div>
      </section>
      <LeadSection source="services" />
    </>
  )
}

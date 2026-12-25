import { useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useMentors } from '../api/queries'
import LeadSection from '../components/LeadSection'
import MentorCard from '../components/MentorCard'
import PageHero from '../components/PageHero'
import Flag from '../components/ui/Flag'
import QueryState, { Skeleton } from '../components/ui/QueryState'
import { globeCountries } from '../config/site'
import Seo from '../lib/seo'

export default function Mentors() {
  const { t } = useTranslation()
  const query = useMentors()
  const [params, setParams] = useSearchParams()
  const active = params.get('country') ?? ''
  const pick = (slug) => setParams(slug ? { country: slug } : {}, { replace: true, preventScrollReset: true })
  return (
    <>
      <Seo title={`${t('mentorsPage.title')} | Globify`} description={t('seo.mentorsD')} path="/mentors" />
      <PageHero title={t('mentorsPage.title')} text={t('mentorsPage.text')} />
      <section className="section">
        <div className="wrap">
          <div role="group" aria-label={t('mentorsPage.filter')} className="mb-8 flex flex-wrap gap-2">
            <button type="button" className="chip" aria-pressed={!active} onClick={() => pick('')}>{t('common.all')}</button>
            {globeCountries.map((c) => (
              <button key={c.slug} type="button" className="chip" aria-pressed={active === c.slug} onClick={() => pick(c.slug)}>
                <Flag code={c.code} /> {t(`countries.${c.slug}`)}
              </button>
            ))}
          </div>
          <QueryState query={query} skeleton={<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-96" />)}</div>}>
            {(data) => {
              const list = data.filter((x) => !active || x.country === active)
              return list.length ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((x) => <MentorCard key={x.id} mentor={x} heading="h2" />)}</div>
              ) : (
                <p role="status" className="text-lg">{t('mentorsPage.empty')}</p>
              )
            }}
          </QueryState>
        </div>
      </section>
      <LeadSection source="mentors" />
    </>
  )
}

import { useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Search } from 'lucide-react'
import { useCountries } from '../api/queries'
import CountryCard from '../components/CountryCard'
import LeadSection from '../components/LeadSection'
import PageHero from '../components/PageHero'
import QueryState, { Skeleton } from '../components/ui/QueryState'
import Seo from '../lib/seo'

export default function Countries() {
  const { t } = useTranslation()
  const query = useCountries()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const search = (value) => setParams(value ? { q: value } : {}, { replace: true, preventScrollReset: true })
  const needle = q.trim().toLowerCase()

  return (
    <>
      <Seo title={`${t('countriesPage.title')} | Globify`} description={t('seo.countriesD')} path="/countries" />
      <PageHero title={t('countriesPage.title')} text={t('countriesPage.text')}>
        <div className="relative mt-8 max-w-xl">
          <Search className="pointer-events-none absolute top-1/2 left-4 z-10 -translate-y-1/2 text-brand" aria-hidden="true" />
          <input type="search" className="field pl-13" aria-label={t('countriesPage.search')} placeholder={t('countriesPage.search')} value={q} onChange={(e) => search(e.target.value)} />
        </div>
      </PageHero>
      <section className="section">
        <div className="wrap">
          <QueryState query={query} skeleton={<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="aspect-[4/5]" />)}</div>}>
            {(data) => {
              const found = data.filter((c) => [c.name, c.slug, c.tagline, ...c.languages].join(' ').toLowerCase().includes(needle))
              return (
                <>
                  <h2 role="status" className="mb-6 text-xl">{found.length ? t('countriesPage.found', { count: found.length }) : t('countriesPage.empty', { q })}</h2>
                  {found.length ? (
                    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {found.map((c, i) => <li key={c.slug}><CountryCard country={c} eager={i === 0} /></li>)}
                    </ul>
                  ) : (
                    <>
                      <p className="text-ink-soft">{t('countriesPage.emptyText')}</p>
                      <button type="button" className="btn btn-brand mt-5" onClick={() => search('')}>{t('countriesPage.reset')}</button>
                    </>
                  )}
                </>
              )
            }}
          </QueryState>
        </div>
      </section>
      <LeadSection source="countries" />
    </>
  )
}

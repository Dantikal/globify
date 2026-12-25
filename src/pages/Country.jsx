import { useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Check, Info } from 'lucide-react'
import { useCountry, useMentors, useReviews } from '../api/queries'
import ConsultButton from '../components/ConsultButton'
import LeadSection from '../components/LeadSection'
import MentorCard from '../components/MentorCard'
import ReviewCard from '../components/ReviewCard'
import Flag from '../components/ui/Flag'
import Picture from '../components/ui/Picture'
import QueryState, { ErrorCard, Skeleton } from '../components/ui/QueryState'
import { formatRange } from '../lib/budget'
import Seo from '../lib/seo'
import NotFound from './NotFound'

function PriceTable({ title, rows }) {
  return (
    <div className="card p-5 sm:p-6">
      <h3 className="text-xl">{title}</h3>
      <dl className="mt-3 divide-y divide-line">
        {rows.map(([label, range]) => (
          <div key={label} className="flex flex-wrap justify-between gap-x-4 py-3">
            <dt className="text-ink-soft">{label}</dt>
            <dd className="font-bold whitespace-nowrap">{formatRange(range)}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

const Cards = ({ children }) => <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
const skeleton = <Cards><Skeleton className="h-80" /><Skeleton className="h-80" /></Cards>

function Details({ country }) {
  const { t } = useTranslation()
  const mentors = useMentors()
  const reviews = useReviews()
  const { costs, visa } = country
  return (
    <>
      <Seo title={`${t('country.seo', { name: country.name })} | Globify`} description={`${country.name}. ${country.tagline}. ${t('home.countriesText')}`} path={`/countries/${country.slug}`} />
      <section className="on-dark relative isolate overflow-hidden bg-brand-night text-white">
        <Picture src={country.image} eager className="absolute inset-0 -z-10 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-brand-night via-brand-night/65 to-brand-night/25" />
        <div className="wrap flex min-h-[28rem] flex-col justify-end py-10 md:min-h-[34rem] md:py-16">
          <Flag code={country.code} className="mb-5 h-8 w-12" />
          <h1 className="h1">{country.name}</h1>
          <p className="mt-4 max-w-xl text-lg md:text-xl">{country.tagline}</p>
          <p className="mt-2 text-white/85">{t('country.langs')}: {country.languages.join(', ')}</p>
          <ConsultButton country={country.slug} className="btn btn-sun mt-7 xs:self-start" />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="h2 mb-8">{t('country.prices')}</h2>
          <div className="grid gap-4 lg:grid-cols-2">
            <PriceTable title={t('country.tuition')} rows={Object.entries(costs.tuition).map(([k, v]) => [t(`calc.levels.${k}`), v])} />
            <PriceTable title={t('country.housing')} rows={[...Object.entries(costs.housing).map(([k, v]) => [t(`calc.housings.${k}`), v]), [t('calc.living'), costs.living]]} />
          </div>
          <p className="mt-5 flex gap-3 rounded-2xl bg-brand-mist p-4 text-[15px]">
            <Info className="size-5 shrink-0 text-brand" aria-hidden="true" /> {t('country.note')}
          </p>
        </div>
      </section>

      <section className="section bg-brand-mist">
        <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="h2 mb-6">{t('country.requirements')}</h2>
            <ul className="space-y-4">
              {country.requirements.map((r) => (
                <li key={r} className="flex gap-3 text-lg leading-snug">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand text-white"><Check className="size-4" aria-hidden="true" /></span> {r}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="h2 mb-6">{t('country.grants')}</h2>
            <div className="space-y-4">
              {country.grants.map((g) => (
                <article key={g.name} className="card p-5 sm:p-6">
                  <h3 className="text-xl">{g.name}</h3>
                  <p className="mt-2 text-ink-soft">{g.text}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="h2 mb-6">{t('country.deadlines')}</h2>
            <ol className="border-l-3 border-brand-soft">
              {country.deadlines.map((d) => (
                <li key={d.period} className="relative pb-7 pl-7 last:pb-0 before:absolute before:top-1.5 before:-left-[9.5px] before:size-4 before:rounded-full before:border-3 before:border-brand before:bg-sun">
                  <p className="text-lg font-extrabold">{d.period}</p>
                  <p className="text-ink-soft">{d.text}</p>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="h2 mb-6">{t('country.visa')}</h2>
            <dl className="grid gap-4 xs:grid-cols-2">
              {[['visaType', visa.type], ['visaTime', visa.time]].map(([k, v]) => (
                <div key={k} className="rounded-card bg-brand p-5 text-white">
                  <dt className="text-sm text-white/85">{t(`country.${k}`)}</dt>
                  <dd className="mt-1 text-lg leading-snug font-bold">{v}</dd>
                </div>
              ))}
            </dl>
            <ol className="mt-6 space-y-3">
              {visa.steps.map((s, i) => (
                <li key={s} className="flex gap-4 text-lg leading-snug"><span className="font-extrabold text-brand">{i + 1}</span> {s}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="section bg-brand-mist">
        <div className="wrap">
          <h2 className="h2 mb-8">{t('country.mentor')}</h2>
          <QueryState query={mentors} skeleton={skeleton}>
            {(data) => {
              const own = data.filter((x) => x.country === country.slug)
              return own.length ? <Cards>{own.map((x) => <MentorCard key={x.id} mentor={x} />)}</Cards> : <p>{t('country.noMentor')}</p>
            }}
          </QueryState>
          <h2 className="h2 mt-16 mb-8">{t('country.reviews')}</h2>
          <QueryState query={reviews} skeleton={skeleton}>
            {(data) => {
              const own = data.filter((x) => x.country === country.slug)
              return own.length ? <Cards>{own.map((x) => <ReviewCard key={x.id} review={x} />)}</Cards> : <p>{t('country.noReviews')}</p>
            }}
          </QueryState>
        </div>
      </section>

      <LeadSection source={`country:${country.slug}`} country={country.slug} title={t('country.formTitle', { name: country.name })} />
    </>
  )
}

export default function Country() {
  const { t } = useTranslation()
  const { slug } = useParams()
  const query = useCountry(slug)
  if (query.data) return <Details key={slug} country={query.data} />
  if (query.error?.response?.status === 404) return <NotFound title={t('country.notFound')} />
  if (query.isError) return <div className="wrap section"><ErrorCard onRetry={query.refetch} /></div>
  return (
    <div role="status" className="wrap section space-y-6">
      <span className="sr-only">{t('common.loading')}</span>
      <Skeleton className="h-80" />
      <Skeleton className="h-12 max-w-md" />
      <div className="grid gap-4 lg:grid-cols-2"><Skeleton className="h-56" /><Skeleton className="h-56" /></div>
    </div>
  )
}

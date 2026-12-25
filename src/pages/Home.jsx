import { useTranslation } from 'react-i18next'
import { useCountries, useFaq, useMentors, useReviews, useServices } from '../api/queries'
import CountryCard from '../components/CountryCard'
import LeadSection from '../components/LeadSection'
import MentorCard from '../components/MentorCard'
import ReviewCard from '../components/ReviewCard'
import SectionHead from '../components/SectionHead'
import ServiceCard from '../components/ServiceCard'
import Slider from '../components/Slider'
import Calculator from '../components/home/Calculator'
import Faq from '../components/home/Faq'
import Hero from '../components/home/Hero'
import Stages from '../components/home/Stages'
import Picture from '../components/ui/Picture'
import QueryState, { Skeleton } from '../components/ui/QueryState'
import Reveal from '../components/ui/Reveal'
import Seo from '../lib/seo'

const row = (n, className) => Array.from({ length: n }, (_, i) => <Skeleton key={i} className={className} />)

export default function Home() {
  const { t } = useTranslation()
  const countries = useCountries()
  const mentors = useMentors()
  const services = useServices()
  const reviews = useReviews()
  const faq = useFaq()

  return (
    <>
      <Seo title={t('seo.home')} description={t('seo.homeD')} path="/" />
      <Hero />

      <section className="section">
        <div className="wrap">
          <SectionHead title={t('home.countriesTitle')} text={t('home.countriesText')} to="/countries" link={t('home.allCountries')} />
          <QueryState query={countries} skeleton={<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{row(5, 'h-80')}</div>}>
            {(data) => (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
                {data.map((c, i) => (
                  <Reveal as="li" key={c.slug} delay={(i % 3) * 0.06} className={`${i % 5 < 2 ? 'lg:col-span-3' : 'lg:col-span-2'} ${i === data.length - 1 && data.length % 2 ? 'sm:max-lg:col-span-2' : ''}`}>
                    <CountryCard country={c} className="h-80 lg:h-96" sizes="(min-width: 1024px) 590px, (min-width: 640px) 50vw, 100vw" />
                  </Reveal>
                ))}
              </ul>
            )}
          </QueryState>
        </div>
      </section>

      <section className="section overflow-hidden bg-brand-mist">
        <div className="wrap">
          <SectionHead title={t('home.mentorsTitle')} text={t('home.mentorsText')} to="/mentors" link={t('home.allMentors')} />
          <QueryState query={mentors} skeleton={<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{row(3, 'h-96')}</div>}>
            {(data) => <Slider label={t('nav.mentors')} items={data} render={(mentor) => <MentorCard mentor={mentor} />} />}
          </QueryState>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <SectionHead title={t('home.servicesTitle')} text={t('home.servicesText')} to="/services" link={t('home.allServices')} />
          <div className="grid gap-4 lg:grid-cols-[1fr_1.6fr]">
            <div className="relative h-64 overflow-hidden rounded-card sm:h-80 lg:h-auto">
              <Picture src="/images/photos/students2" sizes="(min-width: 1024px) 750px, 100vw" className="absolute inset-0 size-full object-cover" />
            </div>
            <QueryState query={services} skeleton={<div className="grid gap-4 sm:grid-cols-2">{row(4, 'h-56')}</div>}>
              {(data) => (
                <ul className="grid gap-4 sm:grid-cols-2">
                  {data.slice(0, 4).map((s, i) => <Reveal as="li" key={s.id} delay={(i % 2) * 0.06}><ServiceCard service={s} /></Reveal>)}
                </ul>
              )}
            </QueryState>
          </div>
        </div>
      </section>

      <Stages />

      <section className="section">
        <div className="wrap">
          <SectionHead title={t('calc.title')} text={t('calc.text')} />
          <Calculator />
        </div>
      </section>

      <section className="section overflow-hidden bg-brand-mist">
        <div className="wrap">
          <SectionHead title={t('home.reviewsTitle')} text={t('home.reviewsText')} to="/reviews" link={t('home.allReviews')} />
          <QueryState query={reviews} skeleton={<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{row(3, 'h-80')}</div>}>
            {(data) => <Slider label={t('nav.reviews')} items={data.slice(0, 6)} render={(review) => <ReviewCard review={review} />} />}
          </QueryState>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid gap-6 lg:grid-cols-[1fr_1.8fr] lg:gap-16">
          <h2 className="h2">{t('home.faqTitle')}</h2>
          <QueryState query={faq} skeleton={<div className="space-y-3">{row(5, 'h-16')}</div>}>{(data) => <div><Faq items={data} /></div>}</QueryState>
        </div>
      </section>

      <LeadSection source="home" />
    </>
  )
}

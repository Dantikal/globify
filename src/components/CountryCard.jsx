import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { formatFrom } from '../lib/budget'
import Flag from './ui/Flag'
import Picture from './ui/Picture'

export default function CountryCard({ country, className = 'aspect-[4/5]', sizes = '(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw', eager }) {
  const { t } = useTranslation()
  return (
    <Link to={`/countries/${country.slug}`} className={`on-dark group relative isolate flex overflow-hidden rounded-card bg-brand-night text-white ${className}`}>
      <Picture src={country.image} sizes={sizes} eager={eager} className="absolute inset-0 -z-10 size-full object-cover transition-transform duration-700 group-hover:scale-105" />
      <span className="absolute inset-0 -z-10 bg-linear-to-t from-brand-night via-brand-night/45 via-45% to-transparent" />
      <span className="mt-auto block w-full p-5 sm:p-6">
        <span className="flex items-center gap-3">
          <Flag code={country.code} className="h-5 w-[30px]" />
          <span className="text-2xl font-extrabold tracking-tight sm:text-3xl">{country.name}</span>
        </span>
        <span className="mt-2 block leading-snug text-white/90">{country.tagline}</span>
        <span className="mt-3 block font-bold text-sun">{t('home.from', { sum: formatFrom(country.costs.tuition.bachelor[0]) })}</span>
      </span>
    </Link>
  )
}

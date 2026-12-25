import { useTranslation } from 'react-i18next'
import { globeCountries } from '../config/site'
import DemoBadge from './DemoBadge'
import Flag from './ui/Flag'
import Picture from './ui/Picture'

export default function MentorCard({ mentor, heading: Heading = 'h3' }) {
  const { t } = useTranslation()
  const code = globeCountries.find((c) => c.slug === mentor.country)?.code
  return (
    <article className="card flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden bg-brand">
        {mentor.photo ? (
          <Picture src={mentor.photo} alt={mentor.name} sizes="(min-width: 640px) 380px, 85vw" className="size-full object-cover" />
        ) : (
          <div aria-hidden="true" className="grid size-full place-items-center">
            <svg viewBox="0 0 200 150" className="absolute inset-0 size-full">
              <circle cx="100" cy="75" r="52" fill="#8E55DA" />
              <ellipse cx="100" cy="75" rx="86" ry="22" transform="rotate(-22 100 75)" fill="none" stroke="#F9D342" strokeWidth="2" />
            </svg>
            <span className="relative text-6xl font-extrabold text-white">{mentor.name[0]}</span>
          </div>
        )}
        <DemoBadge show={mentor.isDemo} className="absolute top-3 left-3" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <Heading className="text-xl">{mentor.name}</Heading>
        <p className="mt-1.5 font-bold text-brand">{mentor.university}</p>
        <p className="mt-1 text-[15px] text-ink-soft">{mentor.program}</p>
        <p className="mt-3 mb-4 text-[15px]">{mentor.text}</p>
        <p className="mt-auto flex items-center gap-2 text-[15px] font-semibold">
          <Flag code={code} /> {t(`countries.${mentor.country}`, { defaultValue: mentor.country })}
        </p>
      </div>
    </article>
  )
}

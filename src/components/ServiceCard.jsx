import { Check, Compass } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import DemoBadge from './DemoBadge'
import { serviceIcons } from './ui/icons'

export default function ServiceCard({ service, full = false }) {
  const { t } = useTranslation()
  const Icon = serviceIcons[service.icon] ?? Compass
  const Heading = full ? 'h2' : 'h3'
  return (
    <article className="card flex h-full flex-col p-6 transition-colors duration-300 hover:border-brand/50 sm:p-7">
      <span className="grid size-13 place-items-center rounded-2xl bg-brand text-sun">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <Heading className="mt-5 text-xl sm:text-2xl">{service.title}</Heading>
      <p className="mt-2 text-ink-soft">{service.text}</p>
      {full && (
        <div className="mt-6 flex flex-1 flex-col">
          <p className="font-bold">{t('servicesPage.includes')}</p>
          <ul className="mt-2 mb-6 space-y-2">
            {service.includes.map((i) => (
              <li key={i} className="flex gap-2.5">
                <Check className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" /> {i}
              </li>
            ))}
          </ul>
          <p className="mt-auto flex flex-wrap items-center gap-3 border-t border-line pt-5 text-2xl font-extrabold text-brand">
            {service.price} <DemoBadge show={service.isDemo} />
          </p>
        </div>
      )}
    </article>
  )
}

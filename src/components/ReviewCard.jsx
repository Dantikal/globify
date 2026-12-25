import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Play } from 'lucide-react'
import DemoBadge from './DemoBadge'
import Modal from './ui/Modal'
import Picture from './ui/Picture'

function VideoCard({ review }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const label = t('reviewsPage.play', { name: review.name })
  return (
    <article className="card relative overflow-hidden">
      <button type="button" onClick={() => setOpen(true)} aria-label={label} className="group relative block aspect-[4/3] w-full overflow-hidden bg-brand-night">
        <Picture src={review.poster} sizes="(min-width: 640px) 380px, 85vw" className="size-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-105" />
        <span className="absolute inset-0 m-auto grid size-16 place-items-center rounded-full bg-sun text-ink transition-transform group-hover:scale-110">
          <Play className="ml-1 size-7 fill-current" aria-hidden="true" />
        </span>
      </button>
      <DemoBadge show={review.isDemo} className="absolute top-3 left-3" />
      <div className="p-5">
        <h3 className="text-lg">{review.name}</h3>
        <p className="mt-2 text-[15px] text-ink-soft">{review.text}</p>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} label={label} className="m-auto w-[min(56rem,calc(100vw-2rem))] max-w-none rounded-card">
        <div className="grid aspect-video place-items-center bg-brand-night text-white">
          {review.videoUrl ? (
            <iframe src={review.videoUrl} title={label} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen className="size-full" />
          ) : (
            <p className="text-lg font-bold">{t('reviewsPage.soon')}</p>
          )}
        </div>
      </Modal>
    </article>
  )
}

function InvitationCard({ review }) {
  const { t } = useTranslation()
  return (
    <article className="card relative flex flex-col overflow-hidden">
      <div className="grid aspect-[4/3] place-items-center overflow-hidden bg-brand-soft">
        {review.image ? (
          <Picture src={review.image} alt={`${t('reviewsPage.invitation')}, ${review.university}`} sizes="(min-width: 640px) 380px, 85vw" className="size-full object-cover" />
        ) : (
          // Макет письма: имя и номер закрыты плашками
          <div aria-hidden="true" className="h-[112%] w-[62%] translate-y-[14%] -rotate-3 rounded-md bg-white p-[7%] shadow-card">
            <p className="text-[11px] leading-tight font-extrabold text-brand sm:text-xs">{review.university}</p>
            <div className="mt-3 space-y-2">
              <div className="h-1.5 w-1/2 rounded bg-ink/60" />
              <div className="h-3 w-3/4 rounded-sm bg-ink" />
              {[100, 92, 97, 60].map((w) => <div key={w} className="h-1.5 rounded bg-line" style={{ width: `${w}%` }} />)}
              <div className="h-3 w-1/2 rounded-sm bg-ink" />
              {[95, 88, 98].map((w) => <div key={w} className="h-1.5 rounded bg-line" style={{ width: `${w}%` }} />)}
            </div>
          </div>
        )}
      </div>
      <DemoBadge show={review.isDemo} className="absolute top-3 left-3" />
      <div className="p-5">
        <h3 className="text-lg">{review.university}</h3>
        <p className="mt-2 text-[15px] text-ink-soft">
          {t('reviewsPage.invitation')}, {t(`countries.${review.country}`, { defaultValue: review.country })}. {t('reviewsPage.hidden')}.
        </p>
      </div>
    </article>
  )
}

export default function ReviewCard({ review }) {
  return review.type === 'video' ? <VideoCard review={review} /> : <InvitationCard review={review} />
}

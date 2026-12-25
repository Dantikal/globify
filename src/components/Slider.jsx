import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, ArrowRight } from 'lucide-react'

// Слайдер на scroll-snap: свайп, колесо и клавиатура работают без библиотек
export default function Slider({ label, items, render }) {
  const { t } = useTranslation()
  const track = useRef(null)
  const move = (dir) => track.current.scrollBy({ left: dir * track.current.firstElementChild.offsetWidth, behavior: 'smooth' })
  const button = 'grid size-12 place-items-center rounded-full border-2 border-brand/25 text-brand transition-colors hover:border-brand hover:bg-brand hover:text-white'
  return (
    <div role="group" aria-label={label}>
      <ul ref={track} tabIndex={0} aria-label={label} className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 overflow-x-auto px-2 sm:-mx-2 sm:scroll-px-0 sm:px-0">
        {items.map((item) => (
          <li key={item.id} className="w-[85%] shrink-0 snap-start px-2 sm:w-1/2 lg:w-1/3">{render(item)}</li>
        ))}
      </ul>
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={() => move(-1)} aria-label={t('common.prev')} className={button}><ArrowLeft aria-hidden="true" /></button>
        <button type="button" onClick={() => move(1)} aria-label={t('common.next')} className={button}><ArrowRight aria-hidden="true" /></button>
      </div>
    </div>
  )
}

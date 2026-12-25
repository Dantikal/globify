import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'

export default function SectionHead({ title, text, to, link, dark = false }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 md:mb-12">
      <div className="max-w-2xl">
        <h2 className="h2">{title}</h2>
        {text && <p className={`mt-3 text-lg ${dark ? 'text-white/80' : 'text-ink-soft'}`}>{text}</p>}
      </div>
      {to && (
        <Link to={to} className="group inline-flex min-h-11 items-center gap-2 font-bold text-brand">
          {link}
          <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}

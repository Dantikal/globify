import { useId, useState } from 'react'
import { ChevronDown } from 'lucide-react'

function Item({ item }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className="border-b border-line">
      <h3 className="text-lg tracking-normal sm:text-xl">
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex min-h-16 w-full items-center justify-between gap-4 py-4 text-left leading-snug font-bold hover:text-brand">
          {item.question}
          <ChevronDown className={`size-6 shrink-0 text-brand transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </h3>
      <div id={id} inert={!open} className={`grid transition-[grid-template-rows] duration-300 ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <p className="max-w-2xl pb-6 text-ink-soft">{item.answer}</p>
        </div>
      </div>
    </div>
  )
}

export default function Faq({ items }) {
  return items.map((item) => <Item key={item.id} item={item} />)
}

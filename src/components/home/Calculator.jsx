import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useCountries } from '../../api/queries'
import { HOUSING, LEVELS, calcBudget, formatRange } from '../../lib/budget'
import ConsultButton from '../ConsultButton'
import QueryState, { Skeleton } from '../ui/QueryState'
import Flag from '../ui/Flag'

function Options({ legend, options, value, onChange }) {
  const name = useId()
  return (
    <fieldset>
      <legend className="mb-3 text-lg font-bold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="chip cursor-pointer has-checked:border-brand has-checked:bg-brand has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand">
            <input type="radio" name={name} className="sr-only" checked={value === o.value} onChange={() => onChange(o.value)} />
            {o.code && <Flag code={o.code} />}
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function Form({ countries }) {
  const { t } = useTranslation()
  const [slug, setSlug] = useState(countries[0]?.slug)
  const [level, setLevel] = useState('bachelor')
  const [housing, setHousing] = useState('dorm')
  const country = countries.find((c) => c.slug === slug) ?? countries[0]
  if (!country) return null
  const budget = calcBudget(country.costs, level, housing)
  const rows = [
    ['tuition', t('calc.tuition')],
    ['housing', t('calc.housing')],
    ['living', t('calc.living')],
  ]
  return (
    <div className="grid overflow-hidden rounded-3xl border border-line lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-7 bg-white p-5 sm:p-8 lg:p-10">
        <Options legend={t('calc.country')} value={country.slug} onChange={setSlug} options={countries.map((c) => ({ value: c.slug, label: c.name, code: c.code }))} />
        <Options legend={t('calc.level')} value={level} onChange={setLevel} options={LEVELS.map((v) => ({ value: v, label: t(`calc.levels.${v}`) }))} />
        <Options legend={t('calc.housing')} value={housing} onChange={setHousing} options={HOUSING.map((v) => ({ value: v, label: t(`calc.housings.${v}`) }))} />
      </div>
      <div className="on-dark flex flex-col bg-ink p-5 text-white sm:p-8 lg:p-10">
        <div aria-live="polite" aria-atomic="true">
          <p className="font-bold text-white/80">{t('calc.total')}</p>
          <p className="mt-2 text-[clamp(1.75rem,1.2rem+2.4vw,2.75rem)] leading-tight font-extrabold tracking-tight text-sun">{formatRange(budget.total)}</p>
        </div>
        <dl className="mt-6 mb-8 divide-y divide-white/15 border-t border-white/15">
          {rows.map(([key, label]) => (
            <div key={key} className="flex flex-wrap justify-between gap-x-4 py-3">
              <dt className="text-white/80">{label}</dt>
              <dd className="font-bold whitespace-nowrap">{formatRange(budget[key])}</dd>
            </div>
          ))}
        </dl>
        <ConsultButton country={country.slug} className="btn btn-sun mt-auto">{t('calc.cta')}</ConsultButton>
      </div>
    </div>
  )
}

export default function Calculator() {
  const query = useCountries()
  return <QueryState query={query} skeleton={<Skeleton className="h-[34rem]" />}>{(countries) => <Form countries={countries} />}</QueryState>
}

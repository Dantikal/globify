import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react'
import { useCountries, useCreateLead } from '../api/queries'
import { globeCountries } from '../config/site'
import { DEFAULT_PREFIX, formatPhone, isValidPhone, normalizePhone } from '../lib/phone'
import { waLink } from '../lib/whatsapp'
import { useLead } from './lead-context'

function FieldError({ id, error }) {
  if (!error) return null
  return (
    <p id={id} className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-danger">
      <CircleAlert className="size-4 shrink-0" aria-hidden="true" /> {error.message}
    </p>
  )
}

export default function LeadForm({ source, country = '', quiz }) {
  const { t, i18n } = useTranslation()
  const lead = useLead()
  const { data: countries } = useCountries()
  const mutation = useCreateLead()
  const busy = useRef(false)
  const requestId = useRef(null)
  const successRef = useRef(null)
  const preset = lead.country || country

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm({
    defaultValues: { name: '', phone: DEFAULT_PREFIX, country: preset, consent: false },
  })

  useEffect(() => {
    if (preset) setValue('country', preset)
  }, [preset, setValue])

  useEffect(() => {
    if (mutation.isSuccess) successRef.current?.focus()
  }, [mutation.isSuccess])

  const options = countries ?? globeCountries.map((c) => ({ slug: c.slug, name: t(`countries.${c.slug}`) }))

  const onSubmit = (values) => {
    // Блокируем второй клик сразу, до перерисовки кнопки
    if (busy.current) return
    busy.current = true
    // При повторе после ошибки id тот же: бэкенд сможет отсеять дубль
    requestId.current ??= Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
    mutation.mutate(
      {
        requestId: requestId.current,
        name: values.name.trim(),
        phone: normalizePhone(values.phone),
        country: values.country || null,
        consent: values.consent,
        lang: i18n.language,
        source,
        ...(quiz && { quiz }),
      },
      {
        onSuccess: () => {
          requestId.current = null
          reset({ name: '', phone: DEFAULT_PREFIX, country: '', consent: false })
        },
        onSettled: () => {
          busy.current = false
        },
      },
    )
  }

  if (mutation.isSuccess) {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="flex flex-col items-center gap-3 py-10 text-center outline-none">
        <CircleCheck className="size-14 text-brand" aria-hidden="true" />
        <p className="text-2xl font-extrabold">{t('form.successTitle')}</p>
        <p className="text-ink-soft">{t('form.successText')}</p>
        <button type="button" className="btn btn-outline mt-3" onClick={() => mutation.reset()}>{t('form.again')}</button>
      </div>
    )
  }

  // Порядок регистрации важен: фокус уходит на первое поле с ошибкой
  const name = register('name', { validate: (v) => v.trim().length >= 2 || t('form.errName') })
  const phone = register('phone', { validate: (v) => isValidPhone(v) || t('form.errPhone') })

  return (
    // oxlint-disable-next-line react/refs -- ref читается в обработчике отправки, не при рендере
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div>
        <label htmlFor="lead-name" className="mb-1.5 block font-bold">{t('form.name')}</label>
        <input
          id="lead-name"
          className="field"
          autoComplete="given-name"
          maxLength={80}
          placeholder={t('form.namePh')}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? 'lead-name-err' : undefined}
          {...name}
        />
        <FieldError id="lead-name-err" error={errors.name} />
      </div>
      <div>
        <label htmlFor="lead-phone" className="mb-1.5 block font-bold">{t('form.phone')}</label>
        <input
          id="lead-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          className="field"
          aria-invalid={!!errors.phone}
          aria-describedby={errors.phone ? 'lead-phone-err' : 'lead-phone-hint'}
          {...phone}
          onChange={(e) => {
            const el = e.target
            const digitsBefore = el.value.slice(0, el.selectionStart).replace(/\D/g, '').length
            const atEnd = el.selectionStart === el.value.length
            el.value = formatPhone(el.value)
            // Правка в середине номера: возвращаем курсор к той же цифре
            if (!atEnd) {
              let pos = 0
              for (let seen = 0; pos < el.value.length && seen < digitsBefore; pos++) if (/\d/.test(el.value[pos])) seen++
              el.setSelectionRange(pos, pos)
            }
            return phone.onChange(e)
          }}
        />
        {errors.phone ? (
          <FieldError id="lead-phone-err" error={errors.phone} />
        ) : (
          <p id="lead-phone-hint" className="mt-1.5 text-sm text-ink-soft">{t('form.phoneHint')}</p>
        )}
      </div>
      <div>
        <label htmlFor="lead-country" className="mb-1.5 block font-bold">{t('form.country')}</label>
        <select id="lead-country" className="field" {...register('country')}>
          <option value="">{t('form.undecided')}</option>
          {options.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
      </div>
      <div>
        <div className="flex items-start gap-3">
          <input
            id="lead-consent"
            type="checkbox"
            className="mt-0.5 size-6 shrink-0 accent-brand"
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? 'lead-consent-err' : undefined}
            {...register('consent', { validate: (v) => v || t('form.errConsent') })}
          />
          <label htmlFor="lead-consent" className="text-[15px]">
            {t('form.consentA')} <Link to="/privacy" target="_blank" className="link">{t('form.consentLink')}</Link>
          </label>
        </div>
        <FieldError id="lead-consent-err" error={errors.consent} />
      </div>
      {mutation.isError && (
        <div role="alert" className="rounded-2xl bg-danger/8 p-4 text-[15px]">
          <p className="font-bold text-danger">{t('form.errorTitle')}</p>
          <p>{t('form.errorText')}</p>
          <a href={waLink(t('wa.message'))} target="_blank" rel="noopener noreferrer" className="link mt-1 inline-flex min-h-11 items-center">{t('form.whatsapp')}</a>
        </div>
      )}
      <button type="submit" disabled={mutation.isPending} className="btn btn-brand w-full">
        {mutation.isPending && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
        {t(mutation.isPending ? 'form.sending' : 'form.submit')}
      </button>
    </form>
  )
}

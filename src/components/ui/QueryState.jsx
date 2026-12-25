import { useTranslation } from 'react-i18next'
import { CloudOff } from 'lucide-react'

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-card bg-brand-soft/60 ${className}`} />
}

export function ErrorCard({ onRetry }) {
  const { t } = useTranslation()
  return (
    <div role="alert" className="card flex flex-col items-center gap-3 px-6 py-10 text-center text-ink">
      <CloudOff className="size-10 text-brand" aria-hidden="true" />
      <p className="text-lg font-bold">{t('error.title')}</p>
      <p className="text-ink-soft">{t('error.text')}</p>
      <button type="button" className="btn btn-brand mt-2" onClick={() => onRetry()}>
        {t('common.retry')}
      </button>
    </div>
  )
}

export default function QueryState({ query, skeleton, children }) {
  const { t } = useTranslation()
  if (query.data !== undefined) return children(query.data)
  if (query.isError) return <ErrorCard onRetry={query.refetch} />
  return (
    <div role="status">
      <span className="sr-only">{t('common.loading')}</span>
      {skeleton}
    </div>
  )
}

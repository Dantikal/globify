import { useTranslation } from 'react-i18next'

// Метка для вымышленных данных из src/mocks
export default function DemoBadge({ show, className = '' }) {
  const { t } = useTranslation()
  if (!show) return null
  return <span className={`rounded-full bg-sun px-2.5 py-0.5 text-xs font-bold text-ink ${className}`}>{t('common.demo')}</span>
}

import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useLead } from './lead-context'

export default function ConsultButton({ className = 'btn btn-sun', country, onClick, children }) {
  const { t } = useTranslation()
  const { goToLead } = useLead()
  return (
    <Link
      to="/contacts#lead"
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return
        e.preventDefault()
        onClick?.()
        goToLead(country)
      }}
    >
      {children ?? t('common.consult')}
    </Link>
  )
}

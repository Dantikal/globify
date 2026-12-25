import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { LeadContext } from './lead-context'

// Хранит страну, выбранную в калькуляторе или квизе, и ведёт к форме заявки
export default function LeadProvider({ children }) {
  const [country, setCountry] = useState('')
  const navigate = useNavigate()

  const goToLead = useCallback(
    (slug) => {
      if (slug) setCountry(slug)
      const form = document.getElementById('lead')
      if (form) form.scrollIntoView()
      else navigate('/contacts#lead')
    },
    [navigate],
  )
  const value = useMemo(() => ({ country, goToLead }), [country, goToLead])
  return <LeadContext value={value}>{children}</LeadContext>
}

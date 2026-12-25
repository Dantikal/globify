import IT from '../../assets/flags/IT.svg'
import KR from '../../assets/flags/KR.svg'
import CN from '../../assets/flags/CN.svg'
import US from '../../assets/flags/US.svg'
import ES from '../../assets/flags/ES.svg'

const flags = { IT, KR, CN, US, ES }

export default function Flag({ code, className = 'h-4 w-6' }) {
  if (!flags[code]) return null
  return <img src={flags[code]} alt="" width="24" height="16" className={`shrink-0 rounded-[3px] object-cover ring-1 ring-black/10 ${className}`} />
}

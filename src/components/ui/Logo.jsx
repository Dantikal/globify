// Временный знак: заменить на официальный логотип, когда появится файл
export default function Logo({ light = false }) {
  return (
    <span className={`inline-flex items-center gap-2 text-xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-brand'}`}>
      <svg viewBox="0 0 40 40" className="size-9" aria-hidden="true">
        <circle cx="19" cy="22" r="12.500" fill={light ? '#fff' : '#5B259F'} />
        <path d="M5 30C-1 36 9 37 21 29S42 9 35 8" fill="none" stroke="#F9D342" strokeWidth="3" strokeLinecap="round" />
        <path d="m38 2-9.500 4 5.500 5.500z" fill={light ? '#fff' : '#1A1D29'} />
      </svg>
      Globify
    </span>
  )
}

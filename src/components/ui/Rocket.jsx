// Ракета из фирменного мотива, смотрит вверх
export default function Rocket({ className = '', flame = true }) {
  return (
    <svg viewBox="0 0 48 72" className={className} aria-hidden="true">
      {flame && <path d="M17 53c0 8 4 11 7 18 3-7 7-10 7-18z" fill="#F9D342" />}
      <path d="M13 32 3 46v11l11-6zM35 32l10 14v11l-11-6z" fill="#F9D342" />
      <path d="M24 1c9 8 13 19 13 30 0 9-2 16-5 23H16c-3-7-5-14-5-23C11 20 15 9 24 1z" fill="#fff" />
      <path d="M24 1c4.500 4 7.800 8.800 10 14H14C16.200 9.800 19.500 5 24 1z" fill="#8E55DA" />
      <path d="M24 1c9 8 13 19 13 30 0 9-2 16-5 23h-8z" fill="#2A0D54" opacity=".12" />
      <circle cx="24" cy="28" r="6" fill="#5B259F" stroke="#D9C6F3" strokeWidth="2.500" />
    </svg>
  )
}

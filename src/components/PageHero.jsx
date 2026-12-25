export default function PageHero({ title, text, children }) {
  return (
    <section className="on-dark relative overflow-hidden bg-brand text-white">
      <svg viewBox="0 0 400 200" className="absolute -right-24 -bottom-24 w-[34rem] max-w-none opacity-50" aria-hidden="true">
        <circle cx="230" cy="130" r="80" fill="#3D1573" />
        <ellipse cx="230" cy="130" rx="150" ry="36" transform="rotate(-20 230 130)" fill="none" stroke="#F9D342" strokeWidth="1.500" strokeDasharray="4 6" />
      </svg>
      <div className="wrap relative py-12 md:py-20">
        <h1 className="h1 max-w-3xl">{title}</h1>
        {text && <p className="mt-4 max-w-xl text-lg text-white/85">{text}</p>}
        {children}
      </div>
    </section>
  )
}

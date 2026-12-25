import { useState } from 'react'
import { Link, NavLink } from 'react-router'
import { useTranslation } from 'react-i18next'
import { Menu } from 'lucide-react'
import Logo from './ui/Logo'
import Modal from './ui/Modal'
import LangSwitch from './LangSwitch'
import ConsultButton from './ConsultButton'

const LINKS = ['countries', 'services', 'mentors', 'reviews', 'contacts']

export default function Header() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="wrap flex h-16 items-center gap-2 sm:gap-4 lg:h-[4.5rem]">
        <Link to="/" aria-label={`Globify, ${t('common.home')}`} className="mr-auto flex rounded-lg">
          <Logo />
        </Link>
        <nav aria-label={t('nav.main')} className="hidden lg:block">
          <ul className="flex gap-1">
            {LINKS.map((key) => (
              <li key={key}>
                <NavLink to={`/${key}`} className="flex min-h-11 items-center rounded-full px-3.5 text-[15px] font-semibold text-ink transition-colors hover:bg-brand-mist aria-[current=page]:text-brand">
                  {t(`nav.${key}`)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <LangSwitch />
        <ConsultButton className="btn btn-sun hidden min-h-11 px-5 text-[15px] sm:inline-flex" />
        <button type="button" onClick={() => setOpen(true)} aria-label={t('nav.menu')} aria-haspopup="dialog" className="grid size-11 place-items-center rounded-full text-ink hover:bg-brand-mist lg:hidden">
          <Menu aria-hidden="true" />
        </button>
      </div>

      <Modal open={open} onClose={close} label={t('nav.menu')} className="m-0 ml-auto h-dvh max-h-none w-[min(22rem,100vw)] max-w-none">
        <nav aria-label={t('nav.main')} className="flex min-h-full flex-col p-5 pt-16">
          <ul className="flex flex-col">
            {[...LINKS, 'quiz'].map((key) => (
              <li key={key} className="border-b border-line">
                <NavLink to={`/${key}`} onClick={close} className="flex min-h-14 items-center text-xl font-bold aria-[current=page]:text-brand">
                  {key === 'quiz' ? t('common.quiz') : t(`nav.${key}`)}
                </NavLink>
              </li>
            ))}
          </ul>
          <ConsultButton className="btn btn-sun mt-8" onClick={close} />
        </nav>
      </Modal>
    </header>
  )
}

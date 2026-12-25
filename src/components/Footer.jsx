import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { contacts } from '../config/site'
import { waLink } from '../lib/whatsapp'
import Logo from './ui/Logo'
import { InstagramIcon, WhatsAppIcon } from './ui/icons'

const item = 'inline-flex min-h-11 items-center hover:text-sun'

const YEAR = new Date().getFullYear()

export default function Footer() {
  const { t } = useTranslation()
  return (
    <footer className="on-dark bg-ink pb-24 text-white sm:pb-10">
      <div className="wrap grid gap-10 pt-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-white/75">{t('footer.text')}</p>
          <div className="mt-5 flex gap-3">
            <a href={contacts.instagram} target="_blank" rel="noopener noreferrer" aria-label={`Instagram, ${t('common.opensNew')}`} className="grid size-11 place-items-center rounded-full bg-white/10 hover:bg-white/20">
              <InstagramIcon className="size-5" />
            </a>
            <a href={waLink(t('wa.message'))} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp, ${t('common.opensNew')}`} className="grid size-11 place-items-center rounded-full bg-white/10 hover:bg-white/20">
              <WhatsAppIcon className="size-5" />
            </a>
          </div>
        </div>
        <nav aria-label={t('footer.nav')}>
          <h2 className="text-lg">{t('footer.nav')}</h2>
          <ul className="mt-2 text-white/80">
            {['countries', 'services', 'mentors', 'reviews'].map((key) => (
              <li key={key}>
                <Link to={`/${key}`} className={item}>{t(`nav.${key}`)}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="text-lg">{t('footer.contacts')}</h2>
          <ul className="mt-2 text-white/80">
            <li><a className={item} href={`tel:${contacts.phone.replace(/\s/g, '')}`}>{contacts.phone}</a></li>
            <li><a className={item} href={`mailto:${contacts.email}`}>{contacts.email}</a></li>
            <li className="py-2">{t('footer.address')}</li>
          </ul>
        </div>
      </div>
      <div className="wrap mt-8">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-white/15 pt-5 text-sm text-white/75">
          <span>© {YEAR} Globify Education</span>
          <Link to="/privacy" className={item}>{t('footer.privacy')}</Link>
          <span>{t('footer.photos')}</span>
        </div>
      </div>
    </footer>
  )
}

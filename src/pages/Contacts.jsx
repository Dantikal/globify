import { useTranslation } from 'react-i18next'
import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import LeadSection from '../components/LeadSection'
import PageHero from '../components/PageHero'
import { contacts } from '../config/site'
import Seo from '../lib/seo'

const { lat, lon } = contacts.map
const MAP = `https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.012}%2C${lat - 0.006}%2C${lon + 0.012}%2C${lat + 0.006}&layer=mapnik&marker=${lat}%2C${lon}`

export default function Contacts() {
  const { t } = useTranslation()
  const rows = [
    [MapPin, 'address', t('footer.address')],
    [Phone, 'phone', <a key="p" className="link" href={`tel:${contacts.phone.replace(/\s/g, '')}`}>{contacts.phone}</a>],
    [Mail, 'email', <a key="m" className="link break-all" href={`mailto:${contacts.email}`}>{contacts.email}</a>],
    [Clock, 'hours', t('contactsPage.hoursText')],
  ]
  return (
    <>
      <Seo title={`${t('contactsPage.title')} | Globify`} description={t('seo.contactsD')} path="/contacts" />
      <PageHero title={t('contactsPage.title')} text={t('contactsPage.text')} />
      <section className="section">
        <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-14">
          <dl className="space-y-6">
            {rows.map(([Icon, key, value]) => (
              <div key={key} className="relative min-h-12 pl-16">
                <dt className="text-ink-soft">
                  <span className="absolute top-0 left-0 grid size-12 place-items-center rounded-2xl bg-brand text-sun"><Icon className="size-6" aria-hidden="true" /></span>
                  {t(`contactsPage.${key}`)}
                </dt>
                <dd className="text-lg font-bold">{value}</dd>
              </div>
            ))}
          </dl>
          <iframe src={MAP} title={t('contactsPage.map')} loading="lazy" className="h-80 w-full rounded-card border border-line bg-brand-mist lg:h-[26rem]" />
        </div>
      </section>
      <LeadSection source="contacts" />
    </>
  )
}

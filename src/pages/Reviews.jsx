import { useTranslation } from 'react-i18next'
import { useReviews } from '../api/queries'
import LeadSection from '../components/LeadSection'
import PageHero from '../components/PageHero'
import ReviewCard from '../components/ReviewCard'
import QueryState, { Skeleton } from '../components/ui/QueryState'
import Seo from '../lib/seo'

export default function Reviews() {
  const { t } = useTranslation()
  const query = useReviews()
  return (
    <>
      <Seo title={`${t('reviewsPage.title')} | Globify`} description={t('seo.reviewsD')} path="/reviews" />
      <PageHero title={t('reviewsPage.title')} text={t('reviewsPage.text')} />
      <div className="wrap section space-y-16">
        <QueryState query={query} skeleton={<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-80" />)}</div>}>
          {(data) =>
            [['videos', 'video'], ['invitations', 'invitation']].map(([key, type]) => {
              const list = data.filter((r) => r.type === type)
              return list.length > 0 && (
                <section key={key}>
                  <h2 className="h2 mb-8">{t(`reviewsPage.${key}`)}</h2>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((r) => <ReviewCard key={r.id} review={r} />)}</div>
                </section>
              )
            })
          }
        </QueryState>
      </div>
      <LeadSection source="reviews" />
    </>
  )
}

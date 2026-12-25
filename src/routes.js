import { matchPath } from 'react-router'
import { countriesQuery, countryQuery, faqQuery, mentorsQuery, reviewsQuery, servicesQuery } from './api/queries'
import { lazyPage } from './lib/lazyPage'

// queries: что загрузить заранее при пререндеринге
export const routes = [
  { path: '/', Page: lazyPage(() => import('./pages/Home')), queries: () => [countriesQuery, mentorsQuery, servicesQuery, reviewsQuery, faqQuery] },
  { path: '/countries', Page: lazyPage(() => import('./pages/Countries')), queries: () => [countriesQuery] },
  { path: '/countries/:slug', Page: lazyPage(() => import('./pages/Country')), queries: ({ slug }) => [countryQuery(slug), countriesQuery, mentorsQuery, reviewsQuery] },
  { path: '/services', Page: lazyPage(() => import('./pages/Services')), queries: () => [servicesQuery, countriesQuery] },
  { path: '/mentors', Page: lazyPage(() => import('./pages/Mentors')), queries: () => [mentorsQuery, countriesQuery] },
  { path: '/reviews', Page: lazyPage(() => import('./pages/Reviews')), queries: () => [reviewsQuery, countriesQuery] },
  { path: '/quiz', Page: lazyPage(() => import('./pages/Quiz')), queries: () => [countriesQuery] },
  { path: '/contacts', Page: lazyPage(() => import('./pages/Contacts')), queries: () => [countriesQuery] },
  { path: '/privacy', Page: lazyPage(() => import('./pages/Privacy')), queries: () => [] },
  { path: '*', Page: lazyPage(() => import('./pages/NotFound')), queries: () => [] },
]

export function matchRoute(pathname) {
  for (const route of routes) {
    const match = matchPath(route.path, pathname)
    if (match) return { ...route, params: match.params }
  }
}

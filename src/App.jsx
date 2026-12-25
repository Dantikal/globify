import { Suspense, useEffect, useRef } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router'
import { HydrationBoundary, QueryClientProvider } from '@tanstack/react-query'
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import ErrorBoundary from './components/ErrorBoundary'
import Footer from './components/Footer'
import Header from './components/Header'
import LeadProvider from './components/LeadProvider'
import { WhatsAppIcon } from './components/ui/icons'
import { waLink } from './lib/whatsapp'
import { routes } from './routes'

function useScrollOnNavigate() {
  const { pathname, hash } = useLocation()
  const type = useNavigationType()
  const first = useRef(true)
  useEffect(() => {
    if (hash) {
      // Страница может ещё загружаться: ждём появления блока
      let tries = 0
      const timer = setInterval(() => {
        const el = document.getElementById(hash.slice(1))
        if (el) el.scrollIntoView({ behavior: 'instant' })
        if (el || ++tries > 40) clearInterval(timer)
      }, 50)
      first.current = false
      return () => clearInterval(timer)
    }
    if (first.current) {
      first.current = false
      return
    }
    if (type !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' })
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname, hash, type])
}

function Layout() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  useScrollOnNavigate()
  return (
    <>
      <a href="#main" className="btn btn-sun fixed top-2 left-2 z-50 -translate-y-24 focus:translate-y-0">{t('common.skip')}</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<div className="min-h-svh" aria-busy="true" />}>
            <Routes>
              {routes.map(({ path, Page }) => <Route key={path} path={path} element={<Page />} />)}
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <a href={waLink(t('wa.message'))} target="_blank" rel="noopener noreferrer" aria-label={`${t('wa.label')}, ${t('common.opensNew')}`} className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 grid size-14 place-items-center rounded-full bg-[#128c4b] text-white shadow-lg ring-3 ring-white transition-transform hover:scale-105 sm:right-6 sm:bottom-6">
        <WhatsAppIcon className="size-7" />
      </a>
    </>
  )
}

export default function App({ queryClient, state }) {
  return (
    <QueryClientProvider client={queryClient}>
      <HydrationBoundary state={state}>
        <LazyMotion features={domAnimation} strict>
          <MotionConfig reducedMotion="user">
            <LeadProvider>
              <Layout />
            </LeadProvider>
          </MotionConfig>
        </LazyMotion>
      </HydrationBoundary>
    </QueryClientProvider>
  )
}

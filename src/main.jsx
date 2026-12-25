import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App'
import { createQueryClient } from './api/queryClient'
import { BASE } from './config/site'
import { savedLang, setLang } from './i18n'
import './index.css'
import { matchRoute } from './routes'

const container = document.getElementById('root')
const path = window.location.pathname.slice(BASE.length).replace(/(.)\/$/, '$1') || '/'
const lang = savedLang()

async function start() {
  // Гидрируем только HTML, пререндеренный именно для этого адреса и языка
  const prerendered = container.dataset.path
  const canHydrate = lang === 'ru' && (prerendered === path || (prerendered === '*' && matchRoute(path)?.path === '*'))

  await Promise.all([matchRoute(path)?.Page.preload(), lang === 'ky' && setLang('ky')]).catch(() => {})

  const app = (
    <StrictMode>
      <BrowserRouter basename={BASE || '/'}>
        <App queryClient={createQueryClient()} state={window.__STATE__} />
      </BrowserRouter>
    </StrictMode>
  )
  if (canHydrate) hydrateRoot(container, app)
  else {
    container.replaceChildren()
    createRoot(container).render(app)
  }
}

start()

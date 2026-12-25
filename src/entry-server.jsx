import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import { dehydrate } from '@tanstack/react-query'
import App from './App'
import { api } from './api/client'
import { createQueryClient } from './api/queryClient'
import { BASE, SITE_URL } from './config/site'
import './i18n'
import { SeoContext, seoTags } from './lib/seo'
import { matchRoute, routes } from './routes'

export { BASE, SITE_URL }

export async function getPaths() {
  const { data } = await api.get('/countries', { params: { lang: 'ru' } })
  return [...routes.map((r) => r.path).filter((p) => !/[:*]/.test(p)), ...data.map((c) => `/countries/${c.slug}`)]
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

export async function render(url) {
  const { Page, params, queries } = matchRoute(url)
  await Page.preload()
  const queryClient = createQueryClient()
  await Promise.all(queries(params).map((q) => queryClient.fetchQuery(q('ru'))))

  let seoProps
  const html = renderToString(
    <SeoContext value={(props) => { seoProps = props }}>
      <StrictMode>
        <StaticRouter basename={BASE || '/'} location={BASE + url}>
          <App queryClient={queryClient} />
        </StaticRouter>
      </StrictMode>
    </SeoContext>,
  )
  const seo = seoTags(seoProps)
  const head = [
    `<title>${esc(seo.title)}</title>`,
    ...seo.meta.map(([attr, key, value]) => `<meta ${attr}="${key}" content="${esc(value)}" />`),
    seo.canonical && `<link rel="canonical" href="${esc(seo.canonical)}" />`,
  ].filter(Boolean).join('\n    ')
  const state = JSON.stringify(dehydrate(queryClient)).replace(/</g, '\\u003c')
  queryClient.clear()
  return { html, head, state }
}

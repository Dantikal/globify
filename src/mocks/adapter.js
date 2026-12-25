import { AxiosError } from 'axios'
import { countries } from './countries'
import { mentors, services, reviews, faq } from './content'

const DELAY = import.meta.env.SSR ? 0 : 350

// { ru, ky } → строка на нужном языке
function localize(value, lang) {
  if (Array.isArray(value)) return value.map((v) => localize(v, lang))
  if (value && typeof value === 'object') {
    if ('ru' in value && 'ky' in value) return localize(value[lang] ?? value.ru, lang)
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localize(v, lang)]))
  }
  return value
}

const summary = ({ slug, code, name, tagline, image, costs, languages }) => ({
  slug, code, name, tagline, image, costs, languages,
})

function handle(method, path, body) {
  if (method === 'get') {
    if (path === '/countries') return [200, countries.map(summary)]
    if (path === '/mentors') return [200, mentors]
    if (path === '/services') return [200, services]
    if (path === '/reviews') return [200, reviews]
    if (path === '/faq') return [200, faq]
    const slug = path.match(/^\/countries\/([^/]+)$/)?.[1]
    const country = countries.find((c) => c.slug === slug)
    if (country) return [200, country]
  }
  if (method === 'post' && path === '/leads') {
    // +996 555 000 000 имитирует ошибку сервера: удобно проверять состояние формы
    if (body.phone === '+996555000000') return [500, { message: 'mock error' }]
    return [201, { id: body.requestId }]
  }
  if (method === 'post' && path === '/quiz/result') return [201, { ok: true }]
  return [404, { message: 'Not found' }]
}

export async function mockAdapter(config) {
  if (DELAY) await new Promise((r) => setTimeout(r, DELAY))
  const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data
  const [status, payload] = handle(config.method, config.url, body)
  const data = localize(payload, config.params?.lang ?? 'ru')
  const response = { data, status, statusText: '', headers: {}, config }
  if (status >= 400) throw new AxiosError(`Mock ${status}`, AxiosError.ERR_BAD_RESPONSE, config, null, response)
  return response
}

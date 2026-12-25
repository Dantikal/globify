// На Vercel без VITE_SITE_URL берётся основной домен проекта
const vercelDomain = import.meta.env.VITE_VERCEL_PROJECT_PRODUCTION_URL
export const SITE_URL = (import.meta.env.VITE_SITE_URL || (vercelDomain ? `https://${vercelDomain}` : 'https://globify.example')).replace(/\/$/, '')
// '' в корне домена или '/globify' в подпапке
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')
export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

// ЗАМЕНИТЬ на реальные контакты перед запуском
export const contacts = {
  phone: '+996 000 000 000',
  whatsapp: '996000000000',
  email: 'hello@globify.example',
  instagram: 'https://www.instagram.com/',
  map: { lat: 42.8746, lon: 74.6122 },
}

// Страны на глобусе: видны сразу, не дожидаясь ответа API
export const globeCountries = [
  { slug: 'italy', code: 'IT', lat: 42.5, lon: 12.5, side: 'below' },
  { slug: 'korea', code: 'KR', lat: 36.5, lon: 127.5, side: 'left', dy: -13 },
  { slug: 'china', code: 'CN', lat: 35, lon: 104, side: 'left', dy: -6 },
  { slug: 'usa', code: 'US', lat: 39, lon: -90, side: 'right' },
  { slug: 'spain', code: 'ES', lat: 40, lon: -3.7, side: 'left' },
]

import { createContext, useContext, useEffect } from 'react'
import { SITE_URL } from '../config/site'

// На сервере сюда складываются теги текущей страницы, см. entry-server.jsx
export const SeoContext = createContext(null)

const absolute = (path) => (path.startsWith('http') ? path : SITE_URL + path)

export function seoTags({ title, description, path, image = '/og.jpg', noindex }) {
  const url = absolute(path)
  return {
    title,
    meta: [
      ['name', 'description', description],
      ['name', 'robots', noindex ? 'noindex' : 'index, follow'],
      ['property', 'og:type', 'website'],
      ['property', 'og:site_name', 'Globify Education'],
      ['property', 'og:title', title],
      ['property', 'og:description', description],
      ['property', 'og:url', url],
      ['property', 'og:image', absolute(image)],
      ['name', 'twitter:card', 'summary_large_image'],
    ].filter(([, , v]) => v),
    canonical: noindex ? null : url,
  }
}

export default function Seo(props) {
  const collect = useContext(SeoContext)
  collect?.(props)

  const { title, description, path, image, noindex } = props
  useEffect(() => {
    const tags = seoTags({ title, description, path, image, noindex })
    document.title = tags.title
    for (const [attr, key, value] of tags.meta) {
      let el = document.head.querySelector(`meta[${attr}="${key}"]`)
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute(attr, key)
        document.head.append(el)
      }
      el.content = value
    }
    let link = document.head.querySelector('link[rel="canonical"]')
    if (!tags.canonical) link?.remove()
    else {
      if (!link) {
        link = document.createElement('link')
        link.rel = 'canonical'
        document.head.append(link)
      }
      link.href = tags.canonical
    }
  }, [title, description, path, image, noindex])
  return null
}

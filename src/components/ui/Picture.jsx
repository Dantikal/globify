import { BASE } from '../../config/site'

// Локальные фото (без расширения) имеют AVIF/WebP в трёх размерах,
// ссылка из API с расширением выводится обычным <img>.
export default function Picture({ src, alt = '', sizes = '100vw', className = '', eager = false }) {
  const attrs = { alt, className, loading: eager ? 'eager' : 'lazy', decoding: 'async' }
  if (/^https?:|\.\w+$/.test(src)) return <img src={src} {...attrs} />
  const set = (ext) => [480, 800, 1200].map((w) => `${BASE}${src}-${w}.${ext} ${w}w`).join(', ')
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <img src={`${BASE}${src}-800.webp`} srcSet={set('webp')} sizes={sizes} width="800" height="533" {...attrs} />
    </picture>
  )
}

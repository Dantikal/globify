import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { ArrowRight } from 'lucide-react'
import { useCountries } from '../../api/queries'
import { BASE, globeCountries } from '../../config/site'
import { formatFrom } from '../../lib/budget'
import { CANVAS_SCALE, GLOBE_CENTER, GLOBE_RADIUS, HOME, project } from '../../lib/globeMath'
import Flag from '../ui/Flag'
import Rocket from '../ui/Rocket'

const SIDES = { left: '-top-[18px] right-3', right: '-top-[18px] left-3', below: 'top-3.5 -left-6' }
const pos = ({ x, y }) => ({ left: `${50 + x * GLOBE_RADIUS * 100}%`, top: `${50 - y * GLOBE_RADIUS * 100}%` })
const layer = { inset: `${(1 - CANVAS_SCALE) * 50}%`, width: `${CANVAS_SCALE * 100}%`, height: `${CANVAS_SCALE * 100}%` }
const disc = { inset: `${(0.5 - GLOBE_RADIUS) * 100}%` }

// Слабым считаем устройство без WebGL2, с малым числом ядер или памяти,
// с экономией трафика или с просьбой уменьшить анимацию.
function canRun3d() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType ?? '')) return false
  if ((navigator.hardwareConcurrency ?? 8) < 4 || (navigator.deviceMemory ?? 8) < 4) return false
  const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return !!gl
}

export default function Globe() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { data } = useCountries()
  const canvasRef = useRef(null)
  const surfaceRef = useRef(null)
  const sceneRef = useRef(null)
  const labels = useRef({})
  const [live, setLive] = useState(false)
  const [active, setActive] = useState(globeCountries[0].slug)

  // Подписи двигаем напрямую, без перерисовки React на каждом кадре
  const onFrame = useCallback((center) => {
    const move = (el, lat, lon) => {
      if (!el) return
      const p = project(lat, lon, center)
      Object.assign(el.style, pos(p))
      el.style.opacity = Math.min(1, Math.max(0, p.z * 8))
      el.style.visibility = p.z > 0.02 ? 'visible' : 'hidden'
    }
    for (const c of globeCountries) move(labels.current[c.slug], c.lat, c.lon)
    move(labels.current.home, HOME.lat, HOME.lon)
  }, [])

  useEffect(() => {
    let cancelled = false
    const stop = () => {
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
    const start = async () => {
      cleanup()
      if (cancelled || !canRun3d()) return
      try {
        const { createGlobeScene } = await import('./scene')
        if (cancelled) return
        const scene = await createGlobeScene(canvasRef.current, surfaceRef.current, {
          countries: globeCountries,
          center: GLOBE_CENTER,
          isCancelled: () => cancelled,
          onFrame,
          onReady: () => setLive(true),
          onTarget: setActive,
          onPick: (slug) => navigate(`/countries/${slug}`),
          onSlow: () => {
            stop()
            setLive(false)
            onFrame(GLOBE_CENTER)
          },
        })
        sceneRef.current = scene
        if (cancelled) stop()
      } catch {
        // Остаётся статичная картинка
      }
    }
    // Не мешаем первой отрисовке: ждём первое действие или паузу после загрузки
    const events = ['pointerdown', 'pointermove', 'scroll', 'keydown']
    const timer = setTimeout(start, 4000)
    const cleanup = () => {
      clearTimeout(timer)
      events.forEach((e) => window.removeEventListener(e, start))
    }
    events.forEach((e) => window.addEventListener(e, start, { passive: true, once: true }))
    return () => {
      cancelled = true
      cleanup()
      stop()
    }
  }, [onFrame, navigate])

  const focus = (slug) => {
    setActive(slug)
    sceneRef.current?.hold(slug)
  }
  const release = () => sceneRef.current?.hold(null)
  const price = data?.find((c) => c.slug === active)?.costs.tuition.bachelor[0]

  return (
    <div className="mx-auto w-full max-w-[36rem] lg:max-w-[40rem]">
      <nav aria-label={t('hero.globe')} className="relative aspect-square w-full select-none">
        <div className={`transition-opacity duration-700 ${live ? 'opacity-0' : ''}`} aria-hidden="true">
          <picture>
            <source type="image/avif" srcSet={`${BASE}/images/globe.avif`} />
            <img src={`${BASE}/images/globe.webp`} alt="" width="900" height="900" fetchPriority="high" className="absolute max-w-none" style={layer} />
          </picture>
          <Rocket className="absolute top-[14%] left-[46%] w-[7%] -rotate-[70deg]" />
        </div>
        <canvas ref={canvasRef} style={layer} className={`pointer-events-none absolute max-w-none transition-opacity duration-700 ${live ? '' : 'opacity-0'}`} aria-hidden="true" />
        <div ref={surfaceRef} style={disc} className={`absolute rounded-full ${live ? 'cursor-grab touch-pan-y active:cursor-grabbing' : ''}`} />
        <span
          ref={(el) => {
            labels.current.home = el
          }}
          style={pos(project(HOME.lat, HOME.lon))}
          className="pointer-events-none absolute size-0"
        >
          <span className="absolute -top-[5px] -left-[5px] size-2.5 rounded-full bg-white ring-3 ring-white/30" />
          <span className="absolute -top-2.5 left-3 text-xs leading-5 font-bold whitespace-nowrap text-white [text-shadow:0_1px_4px_#2a0d54,0_0_2px_#2a0d54] sm:text-[13px]">{t('hero.home')}</span>
        </span>
        {globeCountries.map((c) => (
          <Link
            key={c.slug}
            to={`/countries/${c.slug}`}
            ref={(el) => {
              labels.current[c.slug] = el
            }}
            style={pos(project(c.lat, c.lon))}
            onMouseEnter={() => focus(c.slug)}
            onMouseLeave={release}
            onFocus={() => focus(c.slug)}
            onBlur={release}
            className={`absolute size-0 ${active === c.slug ? 'z-10' : ''}`}
          >
            <span className="absolute -top-1.5 -left-1.5 size-3 rounded-full border-2 border-brand-night bg-sun" />
            <span
              style={{ marginTop: c.dy }}
              className={`absolute flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-bold whitespace-nowrap text-ink shadow-card transition-colors duration-300 sm:px-3 sm:text-sm ${SIDES[c.side]} ${active === c.slug ? 'bg-sun' : 'bg-white'}`}
            >
              <Flag code={c.code} className="h-3 w-[18px]" />
              {t(`countries.${c.slug}`)}
            </span>
          </Link>
        ))}
      </nav>
      {/* Повторяет подписи глобуса, поэтому скрыто от скринридеров */}
      <Link to={`/countries/${active}`} tabIndex={-1} aria-hidden="true" className="group mx-auto flex min-h-12 w-fit flex-wrap items-center justify-center gap-x-2.5 text-center text-[15px] sm:text-base">
        <span className="font-bold">{t('hero.home')}</span>
        <ArrowRight className="size-4 text-sun" />
        <span className="font-bold">{t(`countries.${active}`)}</span>
        {price && <span className="text-white/85 underline decoration-white/30 underline-offset-4 group-hover:decoration-sun">{t('home.from', { sum: formatFrom(price) })}</span>}
      </Link>
    </div>
  )
}

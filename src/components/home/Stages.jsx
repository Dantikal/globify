import { useRef } from 'react'
import { useMotionTemplate, useScroll, useSpring, useTransform } from 'framer-motion'
import * as m from 'framer-motion/m'
import { useTranslation } from 'react-i18next'
import { usePrefersReducedMotion } from '../../lib/hooks'
import SectionHead from '../SectionHead'
import Rocket from '../ui/Rocket'

const WAVES = 3
const AMPLITUDE = 38
const wave = (p) => Math.sin(p * WAVES * 2 * Math.PI) * AMPLITUDE
const PATH = Array.from({ length: 121 }, (_, i) => `${i ? 'L' : 'M'}${(50 + wave(i / 120)).toFixed(2)} ${((i / 120) * 1000).toFixed(1)}`).join('')

function Track({ stroke, dash }) {
  return (
    <svg viewBox="0 0 100 1000" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
      <path d={PATH} fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round" strokeDasharray={dash} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export default function Stages() {
  const { t } = useTranslation()
  const ref = useRef(null)
  const reduced = usePrefersReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 55%', 'end 55%'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 28 })
  const p = reduced ? scrollYProgress : smooth

  // Обёртка размером с линию: проценты transform считаются от её высоты, без пересчёта layout
  const y = useTransform(p, (v) => `${v * 100}%`)
  const x = useTransform(p, (v) => `${wave(v)}%`)
  const rotate = useTransform(p, (v) => 180 - Math.cos(v * WAVES * 2 * Math.PI) * 38)
  const rest = useTransform(p, (v) => 100 - v * 100)
  const clipPath = useMotionTemplate`inset(-20px -20px ${rest}% -20px)`

  return (
    <section className="section bg-brand-mist">
      <div className="wrap">
        <SectionHead title={t('home.stagesTitle')} text={t('home.stagesText')} />
        <div ref={ref} className="relative">
          <div aria-hidden="true" className="absolute inset-y-0 left-0 w-12 md:left-1/2 md:w-28 md:-translate-x-1/2">
            <Track stroke="#CDB8EA" dash="2 12" />
            <m.div className="absolute inset-0" style={{ clipPath: reduced ? 'none' : clipPath }}>
              <Track stroke="#5B259F" />
            </m.div>
            {!reduced && (
              <m.div className="absolute inset-0" style={{ x, y }}>
                <m.div style={{ rotate }} className="absolute -top-8 left-1/2 -ml-5 w-10">
                  <Rocket className="w-full drop-shadow-[0_0_1px_#5b259f]" />
                </m.div>
              </m.div>
            )}
          </div>
          <ol className="space-y-5 pl-18 md:space-y-0 md:pl-0">
            {t('stages', { returnObjects: true }).map((s, i) => (
              <li key={i} className={`md:flex md:w-1/2 md:py-4 ${i % 2 ? 'md:ml-auto md:pl-24' : 'md:pr-24'}`}>
                <div className="card flex w-full gap-4 p-5 sm:p-6">
                  <span className="text-4xl leading-none font-extrabold text-brand" aria-hidden="true">{i + 1}</span>
                  <div>
                    <h3 className="text-xl">{s.title}</h3>
                    <p className="mt-1.5 text-ink-soft">{s.text}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

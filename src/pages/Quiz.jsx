import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import { sendQuizResult, useCountries } from '../api/queries'
import CountryCard from '../components/CountryCard'
import LeadSection from '../components/LeadSection'
import QueryState, { Skeleton } from '../components/ui/QueryState'
import { QUESTIONS, pickCountries } from '../lib/quiz'
import Seo from '../lib/seo'

function Result({ answers, result, onRestart }) {
  const { t } = useTranslation()
  const query = useCountries()
  return (
    <>
      <section className="section bg-brand-mist">
        <div className="wrap">
          <h1 id="quiz-title" tabIndex={-1} className="h1 outline-none">{t('quiz.resultTitle')}</h1>
          <p className="mt-4 mb-8 text-lg text-ink-soft">{t('quiz.resultText')}</p>
          <QueryState query={query} skeleton={<div className="grid gap-4 md:grid-cols-3">{result.map((s) => <Skeleton key={s} className="h-96" />)}</div>}>
            {(data) => (
              <ul className={`grid gap-4 ${result.length > 2 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
                {result.map((slug) => data.find((c) => c.slug === slug)).filter(Boolean).map((c, i) => (
                  <li key={c.slug} className="relative">
                    <CountryCard country={c} className="h-96" eager />
                    {i === 0 && <span className="pointer-events-none absolute top-4 left-4 rounded-full bg-sun px-3 py-1 text-sm font-bold">{t('quiz.best')}</span>}
                  </li>
                ))}
              </ul>
            )}
          </QueryState>
          <button type="button" className="btn btn-outline mt-8" onClick={onRestart}><RotateCcw className="size-5" aria-hidden="true" /> {t('quiz.restart')}</button>
        </div>
      </section>
      <LeadSection source="quiz" title={t('quiz.formTitle')} country={result[0]} quiz={{ answers, result }} />
    </>
  )
}

export default function Quiz() {
  const { t, i18n } = useTranslation()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState({})
  const moved = useRef(false)
  const total = QUESTIONS.length
  const done = step === total

  // После ответа фокус переходит на новый вопрос, чтобы его прочитал скринридер
  useEffect(() => {
    if (!moved.current) return
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.getElementById('quiz-title')?.focus({ preventScroll: true })
  }, [step])

  const go = (next) => {
    moved.current = true
    setStep(next)
  }
  const answer = (value) => {
    const next = { ...answers, [QUESTIONS[step].id]: value }
    setAnswers(next)
    go(step + 1)
    // Результат считается на клиенте; если отправка не удалась, квиз всё равно работает
    if (step + 1 === total) sendQuizResult({ answers: next, result: pickCountries(next), lang: i18n.language }).catch(() => {})
  }

  const seo = <Seo title={`${t('seo.quiz')} | Globify`} description={t('seo.quizD')} path="/quiz" />

  if (done) {
    return (
      <>
        {seo}
        <Result answers={answers} result={pickCountries(answers)} onRestart={() => { setAnswers({}); go(0) }} />
      </>
    )
  }

  const { id, options } = QUESTIONS[step]
  return (
    <section className="on-dark min-h-[calc(100svh-4rem)] bg-brand py-8 text-white md:py-16">
      {seo}
      <div className="wrap max-w-3xl">
        <h1 className="text-lg font-bold tracking-normal text-white/85">{t('quiz.title')}</h1>
        <p className="text-white/85">{t('quiz.text')}</p>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/20" role="progressbar" aria-label={t('quiz.title')} aria-valuemin={0} aria-valuemax={total} aria-valuenow={step + 1} aria-valuetext={t('quiz.progress', { n: step + 1, total })}>
          <div className="h-full origin-left rounded-full bg-sun transition-transform duration-500" style={{ transform: `scaleX(${(step + 1) / total})` }} />
        </div>
        <p className="mt-3 font-bold text-sun">{t('quiz.progress', { n: step + 1, total })}</p>
        <h2 id="quiz-title" tabIndex={-1} className="h2 mt-6 mb-7 outline-none">{t(`quiz.q.${id}.title`)}</h2>
        <ul className="grid gap-3">
          {Object.keys(options).map((value) => (
            <li key={value}>
              <button type="button" aria-pressed={answers[id] === value} onClick={() => answer(value)} className="group flex min-h-16 w-full items-center justify-between gap-4 rounded-card bg-white px-5 py-3 text-left text-lg leading-snug font-bold text-ink transition-colors hover:bg-brand-soft aria-pressed:bg-sun">
                {t(`quiz.q.${id}.o.${value}`)}
                <ArrowRight className="shrink-0 text-brand transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        {step > 0 && (
          <button type="button" className="btn btn-ghost mt-7" onClick={() => go(step - 1)}><ArrowLeft className="size-5" aria-hidden="true" /> {t('common.back')}</button>
        )}
      </div>
    </section>
  )
}

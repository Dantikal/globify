import test from 'node:test'
import assert from 'node:assert/strict'
import { formatPhone, isValidPhone, normalizePhone } from './phone.js'
import { QUESTIONS, pickCountries } from './quiz.js'
import { calcBudget, formatRange } from './budget.js'

test('телефон: маска +996 и другие коды', () => {
  assert.equal(formatPhone('+996555123456'), '+996 555 123 456')
  assert.equal(formatPhone('0555123456'), '+996 555 123 456')
  assert.equal(formatPhone('+996 0555123456'), '+996 555 123 456')
  assert.equal(formatPhone('+996 5551234569999'), '+996 555 123 456')
  assert.equal(formatPhone('+77011234567'), '+77011234567')
  assert.equal(formatPhone('+'), '+')
  assert.equal(formatPhone(''), '')
  assert.equal(normalizePhone('+996 555 123 456'), '+996555123456')
  assert.ok(isValidPhone('+996 555 123 456'))
  assert.ok(!isValidPhone('+996 555 12'))
  assert.ok(!isValidPhone(''))
  assert.ok(isValidPhone('+77011234567'))
})

test('квиз: любой набор ответов даёт 2–3 страны', () => {
  const walk = (i, answers) => {
    if (i === QUESTIONS.length) {
      const n = pickCountries(answers).length
      assert.ok(n === 2 || n === 3)
      return
    }
    for (const o of Object.keys(QUESTIONS[i].options)) walk(i + 1, { ...answers, [QUESTIONS[i].id]: o })
  }
  walk(0, {})
})

test('квиз: при малом бюджете США не предлагаются', () => {
  assert.ok(!pickCountries({ level: 'bachelor', budget: 'low', language: 'english', field: 'tech', city: 'metropolis', grant: 'must' }).includes('usa'))
})

test('калькулятор складывает год', () => {
  const costs = { tuition: { bachelor: [1000, 2000] }, housing: { dorm: [100, 200] }, living: [200, 300] }
  assert.deepEqual(calcBudget(costs, 'bachelor', 'dorm').total, [4600, 8000])
  assert.equal(formatRange([4600, 12000]), '$4\u00A0600\u00A0–\u00A012\u00A0000')
})

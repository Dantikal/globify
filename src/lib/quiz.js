// Баллы стран за каждый ответ. Тексты вопросов лежат в i18n: quiz.q.<id>
export const QUESTIONS = [
  {
    id: 'level',
    options: {
      bachelor: { italy: 2, korea: 2, china: 2, usa: 1, spain: 1 },
      master: { italy: 2, korea: 1, china: 2, usa: 2, spain: 2 },
      language: { korea: 3, china: 3, spain: 2, italy: 1 },
      unsure: { italy: 1, korea: 1, china: 1 },
    },
  },
  {
    id: 'budget',
    options: {
      low: { italy: 5, china: 6, spain: 1, korea: 0, usa: -8 },
      mid: { italy: 5, china: 5, korea: 4, spain: 4, usa: -6 },
      high: { korea: 5, spain: 5, italy: 4, china: 2, usa: 0 },
      top: { usa: 7, korea: 3, spain: 3, italy: 2, china: 1 },
    },
  },
  {
    id: 'language',
    options: {
      english: { usa: 4, italy: 4, korea: 1, china: 2, spain: 1 },
      learn: { korea: 3, china: 3, spain: 3, italy: 2 },
      none: { china: 3, korea: 2, italy: 1, spain: 1, usa: -2 },
    },
  },
  {
    id: 'field',
    options: {
      tech: { korea: 3, china: 3, usa: 3, italy: 1 },
      business: { usa: 3, china: 3, spain: 2, korea: 2, italy: 1 },
      art: { italy: 4, spain: 3, korea: 2, usa: 1 },
      medicine: { italy: 3, china: 3, spain: 1 },
      humanities: { italy: 2, spain: 3, usa: 2, korea: 1, china: 1 },
    },
  },
  {
    id: 'city',
    options: {
      metropolis: { usa: 3, china: 3, korea: 2 },
      sea: { spain: 4, italy: 3 },
      future: { korea: 4, china: 2, usa: 1 },
      any: {},
    },
  },
  {
    id: 'grant',
    options: {
      must: { italy: 4, china: 4, korea: 3, spain: -1, usa: -2 },
      nice: { italy: 2, china: 2, korea: 1 },
      no: { usa: 1, spain: 1 },
    },
  },
]

// 2–3 страны: третья попадает в результат, только если она близка к лидеру
export function pickCountries(answers) {
  const score = { italy: 0, korea: 0, china: 0, usa: 0, spain: 0 }
  for (const q of QUESTIONS) {
    for (const [slug, points] of Object.entries(q.options[answers[q.id]] ?? {})) score[slug] += points
  }
  const ranked = Object.entries(score).sort((a, b) => b[1] - a[1])
  return ranked.filter(([, s], i) => i < 2 || (i === 2 && s >= ranked[0][1] * 0.65)).map(([slug]) => slug)
}

export const LEVELS = ['language', 'bachelor', 'master']
export const HOUSING = ['dorm', 'shared', 'flat']

const year = ([min, max]) => [min * 12, max * 12]

// Все суммы в долларах США за год, [минимум, максимум]
export function calcBudget(costs, level, housing) {
  const parts = {
    tuition: costs.tuition[level],
    housing: year(costs.housing[housing]),
    living: year(costs.living),
  }
  const total = [0, 1].map((i) => Object.values(parts).reduce((sum, p) => sum + p[i], 0))
  return { ...parts, total }
}

const round = (n) => (n >= 1000 ? Math.round(n / 100) * 100 : n)
const fmt = (n) => String(round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0')
export const formatRange = ([min, max]) => `$${fmt(min)}\u00A0–\u00A0${fmt(max)}`
export const formatFrom = (n) => `$${fmt(n)}`

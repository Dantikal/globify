export const DEFAULT_PREFIX = '+996 '

// Форматирует ввод. Без кода страны (0555…) подставляет +996, другой код остаётся как есть.
export function formatPhone(input) {
  let digits = input.replace(/\D/g, '')
  if (!digits) return input.trim().startsWith('+') ? '+' : ''
  if (digits.startsWith('00')) digits = digits.slice(2)
  else if (digits.startsWith('0')) digits = `996${digits.slice(1)}`
  // «+996 0555…»: лишний ноль после кода
  digits = digits.replace(/^9960(?=\d)/, '996')
  if (digits.startsWith('996')) {
    const d = digits.slice(3, 12)
    return ['+996', d.slice(0, 3), d.slice(3, 6), d.slice(6, 9)].filter(Boolean).join(' ')
  }
  return `+${digits.slice(0, 15)}`
}

export const normalizePhone = (value) => {
  const digits = value.replace(/\D/g, '')
  return digits ? `+${digits}` : ''
}

export function isValidPhone(value) {
  const digits = value.replace(/\D/g, '')
  return digits.startsWith('996') ? digits.length === 12 : digits.length >= 9 && digits.length <= 15
}

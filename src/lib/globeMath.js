// Ортографическая проекция: одна и та же для 3D-глобуса и статичной картинки,
// поэтому подписи стран совпадают в обоих режимах.
export const GLOBE_CENTER = { lon: 20, lat: 48 }
// Радиус планеты как доля стороны сцены
export const GLOBE_RADIUS = 0.43
// Холст больше сцены: запас под атмосферу и дуги
export const CANVAS_SCALE = 1.24
export const HOME = { lat: 42.87, lon: 74.6 }

const rad = Math.PI / 180

// Единичный вектор: y к северному полюсу, z к пересечению экватора и нулевого меридиана
export const toVec = (lat, lon) => [Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad), Math.cos(lat * rad) * Math.cos(lon * rad)]

export function toView([x, y, z], center = GLOBE_CENTER) {
  const l = -center.lon * rad
  const p = center.lat * rad
  const x1 = x * Math.cos(l) + z * Math.sin(l)
  const z1 = -x * Math.sin(l) + z * Math.cos(l)
  return { x: x1, y: y * Math.cos(p) - z1 * Math.sin(p), z: y * Math.sin(p) + z1 * Math.cos(p) }
}

export const project = (lat, lon, center) => toView(toVec(lat, lon), center)

// Обратная задача: точка на видимом диске (в радиусах планеты) → широта и долгота
export function unproject(x, y, center = GLOBE_CENTER) {
  const r2 = x * x + y * y
  if (r2 > 1) return null
  const z = Math.sqrt(1 - r2)
  const p = center.lat * rad
  const y1 = y * Math.cos(p) + z * Math.sin(p)
  const z1 = -y * Math.sin(p) + z * Math.cos(p)
  const lon = Math.atan2(x, z1) / rad + center.lon
  return { lat: Math.asin(Math.max(-1, Math.min(1, y1))) / rad, lon: ((((lon + 180) % 360) + 360) % 360) - 180 }
}

// Точка дуги над поверхностью между двумя городами, t от 0 до 1
export function arcPoint(from, to, t) {
  const a = toVec(from.lat, from.lon)
  const b = toVec(to.lat, to.lon)
  const angle = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2])
  const ka = Math.sin((1 - t) * angle) / Math.sin(angle)
  const kb = Math.sin(t * angle) / Math.sin(angle)
  const h = 1.004 + Math.sin(t * Math.PI) * (0.05 + angle * 0.14)
  return a.map((v, i) => (v * ka + b[i] * kb) * h)
}

// Равномерная сетка точек на сфере
export function* fibonacciSphere(n) {
  for (let i = 0; i < n; i++) {
    yield [(Math.asin(1 - (2 * (i + 0.5)) / n)) / rad, ((i * 137.50776405) % 360) - 180]
  }
}

// Значения яркости в public/images/globe-mask.png
export const MASK = { land: 40, home: 80, italy: 120, korea: 150, china: 180, usa: 210, spain: 240 }

// Готовит данные глобуса: маску стран, границы и статичную картинку для слабых устройств.
// Запуск: npm run assets:globe
import { readFileSync, writeFileSync } from 'node:fs'
import { feature } from 'topojson-client'
import { geoEquirectangular, geoPath } from 'd3-geo'
import sharp from 'sharp'
import { CANVAS_SCALE, GLOBE_RADIUS, HOME, MASK, arcPoint, fibonacciSphere, project, toView } from '../src/lib/globeMath.js'

const IDS = { italy: '380', korea: '410', china: '156', usa: '840', spain: '724', home: '417' }
const TARGETS = { italy: [42.5, 12.5], korea: [36.5, 127.5], china: [35, 104], usa: [39, -90], spain: [40, -3.7] }
const out = (f) => new URL(`../public/images/${f}`, import.meta.url).pathname
const topo = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/countries-50m.json', import.meta.url)))
const world = feature(topo, topo.objects.countries).features

// 1. Маска: яркость пикселя = страна
const W = 1440
const H = 720
const path = geoPath(geoEquirectangular().scale(W / (2 * Math.PI)).translate([W / 2, H / 2]))
const slugOf = (id) => Object.keys(IDS).find((k) => IDS[k] === id)
const shapes = world
  .filter((f) => f.id !== '010')
  .sort((a, b) => !!slugOf(a.id) - !!slugOf(b.id))
  .map((f) => {
    const v = MASK[slugOf(f.id) ?? 'land']
    return `<path d="${path(f)}" fill="rgb(${v},${v},${v})"/>`
  })
const mask = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" shape-rendering="crispEdges"><rect width="100%" height="100%"/>${shapes.join('')}</svg>`
const raw = await sharp(Buffer.from(mask)).toColourspace('b-w').removeAlpha().raw().toBuffer({ resolveWithObject: true })
await sharp(raw.data, { raw: raw.info }).png({ compressionLevel: 9 }).toFile(out('globe-mask.png'))
const ch = raw.info.channels
const at = (lat, lon) => {
  const x = Math.min(W - 1, Math.floor(((lon + 180) / 360) * W))
  const y = Math.min(H - 1, Math.floor(((90 - lat) / 180) * H))
  return raw.data[(y * W + x) * ch]
}

// 2. Границы пяти стран и Кыргызстана: прореженные, без мелких островов
const borders = {}
for (const [slug, id] of Object.entries(IDS)) {
  const { type, coordinates } = world.find((f) => f.id === id).geometry
  borders[slug] = (type === 'Polygon' ? [coordinates] : coordinates)
    .map(([ring]) => {
      const kept = [ring[0]]
      for (const p of ring) if (Math.hypot(p[0] - kept.at(-1)[0], p[1] - kept.at(-1)[1]) > 0.35) kept.push(p)
      return [...kept, ring[0]].flatMap(([lon, lat]) => [+lat.toFixed(2), +lon.toFixed(2)])
    })
    .filter((r) => r.length > 14)
}
writeFileSync(new URL('../src/components/globe/borders.json', import.meta.url), JSON.stringify(borders))

// 3. Статичная картинка в той же проекции
const S = 1240
const R = (S * GLOBE_RADIUS) / CANVAS_SCALE
const px = ({ x, y }) => `${(S / 2 + x * R).toFixed(1)} ${(S / 2 - y * R).toFixed(1)}`
let land = ''
let gold = ''
for (const [lat, lon] of fibonacciSphere(24000)) {
  const id = at(lat, lon)
  if (!id) continue
  const p = project(lat, lon)
  if (p.z < 0.05) continue
  const [cx, cy] = px(p).split(' ')
  const angle = (Math.atan2(-p.y, p.x) * 180) / Math.PI
  const light = Math.max(0, p.x * -0.45 + p.y * 0.55 + p.z * 0.7)
  const dot = `<ellipse rx="${(3.3 * p.z).toFixed(1)}" ry="3.3" transform="translate(${cx} ${cy})rotate(${angle.toFixed(0)})" opacity="${(0.3 + 0.7 * light).toFixed(2)}"/>`
  if (id > MASK.home) gold += dot
  else land += dot
}
const line = (points) => {
  let d = ''
  let pen = false
  for (const p of points) {
    const visible = p.z > 0 || Math.hypot(p.x, p.y) > 1
    if (visible) d += `${pen ? 'L' : 'M'}${px(p)}`
    pen = visible
  }
  return d
}
const pairs = (r) => Array.from({ length: r.length / 2 }, (_, i) => project(r[i * 2], r[i * 2 + 1]))
const outlines = Object.entries(borders).filter(([k]) => k !== 'home').flatMap(([, rings]) => rings.map((r) => line(pairs(r)))).join('')
const arcs = Object.values(TARGETS)
  .map(([lat, lon]) => line(Array.from({ length: 61 }, (_, i) => toView(arcPoint(HOME, { lat, lon }, i / 60)))))
  .map((d) => `<path d="${d}"/>`).join('')
const c = S / 2
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">
<defs>
<radialGradient id="air" gradientUnits="userSpaceOnUse" cx="${c}" cy="${c}" r="${R * 1.3}"><stop offset=".76" stop-color="#C9A6FF" stop-opacity=".6"/><stop offset=".83" stop-color="#A874F5" stop-opacity=".24"/><stop offset="1" stop-color="#A874F5" stop-opacity="0"/></radialGradient>
<radialGradient id="sea" cx=".32" cy=".25" r=".85"><stop offset="0" stop-color="#8249D6"/><stop offset=".45" stop-color="#4A1C90"/><stop offset="1" stop-color="#1C0640"/></radialGradient>
<radialGradient id="rim"><stop offset=".82" stop-color="#D9BEFF" stop-opacity="0"/><stop offset="1" stop-color="#D9BEFF" stop-opacity=".32"/></radialGradient>
</defs>
<circle cx="${c}" cy="${c}" r="${R * 1.3}" fill="url(#air)"/><circle cx="${c}" cy="${c}" r="${R}" fill="url(#sea)"/>
<g fill="#D8C4F8">${land}</g><path d="${outlines}" fill="#F9D342" fill-opacity=".2" stroke="#F9D342" stroke-width="1.6"/><g fill="#F9D342">${gold}</g>
<circle cx="${c}" cy="${c}" r="${R}" fill="url(#rim)"/><g fill="none" stroke="#FFE68A" stroke-width="2.4" stroke-linecap="round" opacity=".8">${arcs}</g></svg>`
await sharp(Buffer.from(svg)).resize(900).avif({ quality: 50 }).toFile(out('globe.avif'))
await sharp(Buffer.from(svg)).resize(900).webp({ quality: 72 }).toFile(out('globe.webp'))
console.log('borders:', Object.entries(borders).map(([k, v]) => `${k} ${v.length}`).join(', '))

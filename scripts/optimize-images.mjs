// Готовит AVIF/WebP в трёх размерах.
// Запуск: npm run assets:images -- <папка с исходниками> [папка внутри public/images]
import { mkdirSync, readdirSync } from 'node:fs'
import { join, parse } from 'node:path'
import sharp from 'sharp'

const [src, sub = ''] = process.argv.slice(2)
if (!src) throw new Error('Укажите папку с исходными фото')
const out = new URL(`../public/images/${sub}`, import.meta.url).pathname
mkdirSync(out, { recursive: true })
await Promise.all(
  readdirSync(src)
    .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
    .flatMap((f) =>
      [480, 800, 1200].flatMap((w) => {
        const base = join(out, `${parse(f).name}-${w}`)
        const img = () => sharp(join(src, f)).rotate().resize({ width: w, withoutEnlargement: true })
        return [img().avif({ quality: 48 }).toFile(`${base}.avif`), img().webp({ quality: 72 }).toFile(`${base}.webp`)]
      }),
    ),
)

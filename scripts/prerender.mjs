// После сборки превращает публичные страницы в готовый HTML и создаёт sitemap.xml и robots.txt
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const dist = join(root, 'dist')
const { render, getPaths, BASE, SITE_URL } = await import('../dist-ssr/entry-server.js')

const fonts = readdirSync(join(dist, 'assets')).filter((f) => /^manrope-(cyrillic|latin)-wght.*\.woff2$/.test(f))
const preload = fonts.map((f) => `<link rel="preload" as="font" type="font/woff2" href="${BASE}/assets/${f}" crossorigin />`).join('\n    ')
const template = readFileSync(join(dist, 'index.html'), 'utf8').replace('</title>', `</title>\n    ${preload}`)

const paths = await getPaths()
for (const path of [...paths, '*']) {
  const { html, head, state } = await render(path === '*' ? '/404' : path)
  const page = template
    .replace(/<title>.*?<\/title>/s, () => head)
    .replace('<div id="root"></div>', () => `<div id="root" data-path="${path}">${html}</div>\n    <script>window.__STATE__=${state}</script>`)
  const file = join(dist, path === '/' ? 'index.html' : path === '*' ? '404.html' : `${path.slice(1)}.html`)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, page)
  // GitHub Pages может открыть /countries как папку, поэтому кладём страницу и туда
  if (BASE && path !== '/' && path !== '*') {
    mkdirSync(join(dist, path), { recursive: true })
    writeFileSync(join(dist, path, 'index.html'), page)
  }
}

const urls = paths.map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`).join('\n')
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`)
rmSync(join(root, 'dist-ssr'), { recursive: true })
console.log(`Prerendered ${paths.length} pages + 404`)

import { readFileSync as file, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { buildSync } from 'esbuild'

const read = (path) => file(path, 'utf8')
const sha = (str, enc = 'hex') => createHash('sha256').update(str).digest(enc)
const pq = read('vendor/pq.min.js')
if (sha(pq) !== 'c67db9ce7f5ddc8628dcbacebfb27810827779ae0d303d2594e246493ad0a1b9')
  throw Error('Verbindungsmodul prüfen')
const js = buildSync({
  entryPoints: ['src/app.js'],
  target: 'es2022',
  write: false,
  bundle: true,
  minify: true,
  charset: 'utf8',
}).outputFiles[0].text
const scripts = [pq, js].map((s) => s.replace(/<\/script/gi, '<\\/script'))
const hashes = scripts.map((s) => "'sha256-" + sha(s, 'base64') + "'").join(' ')
const css = read('src/style.css').replace(/url\(([^)]+)\)/g, (_, p) => {
  const font = p.endsWith('.woff2')
  return (
    'url(data:' +
    (font ? 'font/woff2' : 'image/webp') +
    ';base64,' +
    file((font ? 'vendor/' : 'src/') + p).toString('base64') +
    ')'
  )
})
const html = read('src/page.html')
  .replace('HASHES', hashes)
  .replace('STYLES', () => css)
  .replace('LICENSE', () => read('vendor/barlow.LICENSE.txt'))
  .replace('SCRIPTS', () => scripts.map((s) => '<script>' + s + '</script>').join('\n'))
if (process.argv.includes('--check')) {
  if (read('index.html') !== html) throw Error('Bitte neu bauen')
} else writeFileSync('index.html', html)
console.log(sha(html), Buffer.byteLength(html) + ' Bytes')

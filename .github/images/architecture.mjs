/**
 * Builds the diagrams the README links to.
 *
 *   node .github/images/architecture.mjs
 *
 * Writes the SVG and PNG of each diagram next to this file. The README links
 * the PNGs, not the SVGs: text in an SVG is drawn with whatever font the
 * reader's machine has, so a box sized around 'GitHub Actions' here is
 * overflowed by it elsewhere. Rasterising fixes the layout at the size it was
 * checked at.
 *
 * This lives under `.github/` rather than in `tools/`, which is gitignored:
 * the PNGs are committed, so the thing that produces them has to be too, or
 * the next person to change the architecture cannot redraw them. `.github/`
 * is not published by Pages, so none of it reaches visitors.
 *
 * Needs `sharp`, which comes in with `npm install` (via `@nuxt/image`).
 */
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { mkdir, writeFile } from 'node:fs/promises'

const require = createRequire(import.meta.url)
const sharp = require('sharp')

const OUT = dirname(fileURLToPath(import.meta.url))

/** Rendered at twice the logical width, which puts the PNGs at 1600px. */
const SCALE = 2

const FONT = "'Yu Gothic UI','Hiragino Sans','Noto Sans JP','Meiryo',sans-serif"
const MONO = "'Cascadia Code','Consolas','SFMono-Regular',monospace"

const BG = '#f6f8fa'
const CARD = '#ffffff'
const LINE = '#d6dee7'
const TEXT = '#17222d'
const SUB = '#5d6b7a'
const ACCENT = '#4f46e5'
const ACCENT_SOFT = '#eef0fe'
const ACCENT_LINE = '#c3c6f5'
const WARN = '#b4541b'
const WARN_SOFT = '#fcf1e8'
const WARN_LINE = '#edc9ad'
const GOOD = '#1f7a46'
const GOOD_SOFT = '#e9f4ee'

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

class Svg {
  constructor(w, h) {
    this.w = w
    this.h = h
    this.parts = []
  }

  add(s) {
    this.parts.push(s)
    return this
  }

  rect(x, y, w, h, o = {}) {
    const { fill = CARD, stroke = LINE, rx = 10, sw = 1.5, dash } = o
    return this.add(
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"`
      + ` stroke="${stroke}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`,
    )
  }

  text(x, y, s, o = {}) {
    const { size = 13, fill = TEXT, weight = 400, anchor = 'start', mono = false } = o
    return this.add(
      `<text x="${x}" y="${y}" font-family="${mono ? MONO : FONT}" font-size="${size}"`
      + ` font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(s)}</text>`,
    )
  }

  /** Several lines from one top-left corner. */
  lines(x, y, rows, o = {}) {
    const { size = 13, step = 19 } = o
    rows.forEach((row, i) => {
      if (row) this.text(x, y + i * step, row, { ...o, size })
    })
    return this
  }

  arrow(x1, y1, x2, y2, o = {}) {
    const { stroke = ACCENT, sw = 2, dash } = o
    return this.add(
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}"`
      + ` stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''} marker-end="url(#a)"/>`,
    )
  }

  toString() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" `
      + `viewBox="0 0 ${this.w} ${this.h}">`
      + '<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" '
      + `markerHeight="6" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="${ACCENT}"/>`
      + '</marker></defs>'
      + `<rect width="${this.w}" height="${this.h}" fill="${BG}"/>`
      + this.parts.join('')
      + '</svg>'
  }
}

/** A titled card with body lines, returning its own box for wiring arrows. */
function card(svg, x, y, w, h, title, rows, o = {}) {
  const { fill = CARD, stroke = LINE, accent = ACCENT, dash, mono = false } = o
  svg.rect(x, y, w, h, { fill, stroke, dash })
  svg.text(x + 16, y + 26, title, { size: 14, weight: 700, fill: accent })
  svg.lines(x + 16, y + 50, rows, { size: 12, fill: SUB, mono, step: 18 })
  return { x, y, w, h, cx: x + w / 2, cy: y + h / 2, r: x + w, b: y + h }
}

async function emit(name, svg) {
  const source = svg.toString()
  await writeFile(join(OUT, `${name}.svg`), source, 'utf8')
  await sharp(Buffer.from(source), { density: 72 * SCALE })
    .resize(svg.w * SCALE)
    .png({ compressionLevel: 9, palette: true })
    .toFile(join(OUT, `${name}.png`))
  return `${name}.png`
}

/* ------------------------------------------------------------------ 1 */
function buildPipeline() {
  const s = new Svg(800, 346)
  s.text(28, 36, 'ビルドと配信', { size: 17, weight: 700 })
  s.text(28, 58, 'main への push だけが公開の経路。検査が落ちればビルドに進まない。', {
    size: 12, fill: SUB,
  })

  const local = card(s, 28, 82, 196, 128, 'ローカル', [
    'npm run dev',
    'npm run generate',
    'npm run preview',
  ], { mono: true })
  s.text(44, 196, '生成物で確認してから push', { size: 11, fill: SUB })

  const ci = card(s, 272, 82, 268, 206, 'GitHub Actions', [], { stroke: ACCENT_LINE })
  const steps = [
    ['npm ci', CARD, LINE, TEXT],
    ['npm run typecheck', ACCENT_SOFT, ACCENT_LINE, ACCENT],
    ['npm run lint', ACCENT_SOFT, ACCENT_LINE, ACCENT],
    ['npm run generate', CARD, LINE, TEXT],
  ]
  steps.forEach(([label, fill, stroke, fg], i) => {
    const y = 98 + 26 + i * 34
    s.rect(288, y, 236, 26, { fill, stroke, rx: 6, sw: 1.2 })
    s.text(300, y + 18, label, { size: 12, mono: true, fill: fg })
  })
  s.text(288, 270, '色の付いた2つが門。落ちれば配信されない。', { size: 11, fill: ACCENT })

  const pages = card(s, 588, 82, 184, 128, 'GitHub Pages', [
    '.output/public を',
    'そのまま配信',
    '',
    'Source: GitHub Actions',
  ], { stroke: ACCENT_LINE, accent: GOOD })

  s.arrow(local.r + 8, 146, ci.x - 8, 146)
  s.text(236, 138, 'push', { size: 11, fill: ACCENT, anchor: 'middle' })
  s.arrow(ci.r + 8, 146, pages.x - 8, 146)
  s.text(564, 138, 'artifact', { size: 11, fill: ACCENT, anchor: 'middle' })

  s.rect(28, 306, 744, 26, { fill: WARN_SOFT, stroke: WARN_LINE, rx: 6, sw: 1.2 })
  s.text(44, 324, '開発サーバーだけで判断しない。描画をブロックする資産や content-visibility は生成物でしか再現しない。', {
    size: 11, fill: WARN,
  })
  return s
}

/* ------------------------------------------------------------------ 2 */
function buildRouting() {
  const s = new Svg(800, 350)
  s.text(28, 36, 'ページと生成', { size: 17, weight: 700 })
  s.text(28, 58, '静的生成なので、生成されなかったページは存在しない。', { size: 12, fill: SUB })

  const conf = card(s, 28, 82, 236, 150, 'nuxt.config.ts', [
    'crawlLinks: true',
    "routes: ['/', '/private',",
    "         '/playground']",
    'ignore: 外部アプリの path',
  ], { stroke: ACCENT_LINE, mono: true })
  s.text(44, 214, 'リンクを辿って見つける仕組み', { size: 11, fill: SUB })

  const pages = [
    ['/', 'index.html', 'ポートフォリオ本体', GOOD, GOOD_SOFT],
    ['/playground', 'playground/index.html', 'ドロワーからリンク', GOOD, GOOD_SOFT],
    ['/private', 'private/index.html', 'どこからもリンクしない', WARN, WARN_SOFT],
  ]
  pages.forEach(([route, file, note, fg, bg], i) => {
    const y = 82 + i * 56
    s.rect(324, y, 448, 46, { fill: bg, stroke: fg === GOOD ? LINE : WARN_LINE, rx: 8, sw: 1.2 })
    s.text(340, y + 20, route, { size: 13, weight: 700, mono: true, fill: fg })
    s.text(340, y + 37, file, { size: 11, mono: true, fill: SUB })
    s.text(756, y + 29, note, { size: 11, fill: SUB, anchor: 'end' })
    s.arrow(conf.r + 8, 105 + i * 56, 316, y + 23, { sw: 1.5 })
  })
  s.text(324, 268, 'リンクが無いページはクローラに見つからないので、routes に手で書く。消すと 404 になる。', {
    size: 11, fill: WARN,
  })

  s.rect(28, 286, 744, 46, { fill: ACCENT_SOFT, stroke: ACCENT_LINE, rx: 8, sw: 1.2 })
  s.text(44, 306, '/terraclue/ は同じオリジンに見えるが、別リポジトリの別アプリ', { size: 12, weight: 700, fill: ACCENT })
  s.text(44, 324, 'クローラが追うとビルドごと落ちるので ignore に入れる。ただし前方一致なので、自サイトのルートは除く。', {
    size: 11, fill: SUB,
  })
  return s
}

/* ------------------------------------------------------------------ 3 */
function buildData() {
  const s = new Svg(800, 332)
  s.text(28, 36, '表示内容の出どころ', { size: 17, weight: 700 })
  s.text(28, 58, '文言は1か所。肩書きが3通りに食い違っていたのを、ここに寄せて直した。', { size: 12, fill: SUB })

  const types = card(s, 28, 86, 212, 92, 'app/types/profile.ts', [
    'WorkId の union 型',
    '存在しない Works を',
    '参照するとビルドで落ちる',
  ])

  const data = card(s, 28, 198, 212, 104, 'app/data/profile.ts', [
    'プロフィール / Works',
    'スキル / 経歴',
    'Playground のタイル',
  ], { fill: ACCENT_SOFT, stroke: ACCENT_LINE })

  s.arrow(134, types.b + 6, 134, data.y - 6, { sw: 1.5 })

  const right = [
    ['app/components/', ['セクションごとの画面'], 164],
    ['nuxt.config.ts', ['<title> / description / og:*', 'Person の構造化データ'], 240],
  ]
  right.forEach(([title, rows, y]) => {
    card(s, 420, y, 352, rows.length > 1 ? 76 : 58, title, rows, { stroke: ACCENT_LINE })
    s.arrow(data.r + 8, 250, 412, y + 28, { sw: 1.5 })
  })

  s.rect(420, 86, 352, 62, { fill: WARN_SOFT, stroke: WARN_LINE, rx: 8, sw: 1.2 })
  s.text(436, 108, 'head タグを app.vue に書かない', { size: 12, weight: 700, fill: WARN })
  s.text(436, 128, 'error.vue は app.vue を置き換えて描画されるので、', { size: 11, fill: SUB })
  s.text(436, 142, 'そこに書いた head は 404 ページに届かない。', { size: 11, fill: SUB })
  return s
}

/* ------------------------------------------------------------------ 4 */
function buildFirstPaint() {
  const s = new Svg(800, 322)
  s.text(28, 36, '初回描画の短縮', { size: 17, weight: 700 })
  s.text(28, 58, '通信と CPU を絞ったモバイル環境（400kbps / 遅延400ms）で計測した。', { size: 12, fill: SUB })

  const x0 = 136
  const full = 580
  const bars = [
    ['対策前', 1628, '#c9cfd6', TEXT],
    ['対策後', 668, ACCENT, '#ffffff'],
  ]
  bars.forEach(([label, ms, fill, fg], i) => {
    const y = 86 + i * 44
    const w = Math.round((ms / 1628) * full)
    s.text(x0 - 14, y + 23, label, { size: 12, anchor: 'end', fill: SUB })
    s.rect(x0, y, w, 32, { fill, stroke: 'none', rx: 6, sw: 0 })
    s.text(x0 + w - 14, y + 22, `${ms}ms`, { size: 13, weight: 700, anchor: 'end', fill: fg })
  })

  s.text(28, 204, '内訳（それぞれ別に計測したもの）', { size: 12, weight: 700 })
  const rows = [
    ['CSS を HTML にインライン化', '描画をブロックする往復を1つ減らす', '初回描画 1612ms → 936ms'],
    ['画面外に content-visibility', '初回のレイアウト処理を遅らせる', 'レイアウト 約1.3s → 約0.5s'],
    ['modulepreload を外す', 'JS の先読みが本文の帯域を奪っていた', '低速回線でのみ効く'],
  ]
  rows.forEach(([what, why, num], i) => {
    const y = 218 + i * 32
    s.rect(28, y, 744, 26, { fill: CARD, stroke: LINE, rx: 6, sw: 1.2 })
    s.text(44, y + 18, what, { size: 12, weight: 700 })
    s.text(282, y + 18, why, { size: 11, fill: SUB })
    s.text(756, y + 18, num, { size: 11, fill: ACCENT, anchor: 'end' })
  })
  return s
}

await mkdir(OUT, { recursive: true })
const made = []
made.push(await emit('architecture-pipeline', buildPipeline()))
made.push(await emit('architecture-routing', buildRouting()))
made.push(await emit('architecture-data', buildData()))
made.push(await emit('architecture-first-paint', buildFirstPaint()))
console.log(`wrote ${made.length} diagrams to .github/images/`)

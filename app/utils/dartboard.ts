/**
 * The geometry of a dartboard, and nothing else.
 *
 * Colour is deliberately absent. A board's black, cream, red and green are the
 * object's own colours rather than the page's, so they do not belong in the
 * theme tokens — but they do belong in CSS, so each segment carries a `tone`
 * for the component to turn into a class.
 */

/** Clockwise from the top. 20 is at twelve o'clock. */
const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5] as const

/**
 * Standard radii in millimetres, used directly as viewBox units.
 *
 * A board is a fixed object: the bull is 6.35mm across the half, the treble
 * ring sits between 99 and 107, the double between 162 and 170. Drawing from
 * the real numbers costs nothing and means the proportions cannot drift.
 */
const R = {
  bull: 6.35,
  outerBull: 15.9,
  trebleIn: 99,
  trebleOut: 107,
  doubleIn: 162,
  doubleOut: 170,
} as const

/** The dark ring the numbers sit on, outside the scoring area. */
const RIM = R.doubleOut + 13
const LABEL_R = R.doubleOut + 6.5

export const BOARD_VIEWBOX = `${-RIM - 1} ${-RIM - 1} ${(RIM + 1) * 2} ${(RIM + 1) * 2}`

/** Which of the board's four colours a segment takes. */
export type BoardTone = 'single-a' | 'single-b' | 'ring-a' | 'ring-b'

export interface BoardSegment {
  /** `S20`, `T20`, `D20`, `BULL`, `OUTER`. Matches `Darts.picks[].id`. */
  readonly id: string
  readonly d: string
  readonly tone: BoardTone
}

export interface BoardLabel {
  readonly value: number
  readonly x: number
  readonly y: number
}

const rad = (deg: number): number => (deg * Math.PI) / 180
const round = (n: number): number => Math.round(n * 100) / 100
const point = (r: number, a: number): [number, number] => [round(r * Math.cos(a)), round(r * Math.sin(a))]

/** The slice of the ring between `r1` and `r2` running from angle `a1` to `a2`. */
function ringSegment(r1: number, r2: number, a1: number, a2: number): string {
  const [x1, y1] = point(r2, a1)
  const [x2, y2] = point(r2, a2)
  const [x3, y3] = point(r1, a2)
  const [x4, y4] = point(r1, a1)
  return `M${x1} ${y1}A${r2} ${r2} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${r1} ${r1} 0 0 0 ${x4} ${y4}Z`
}

export function buildDartboard(): { segments: BoardSegment[], labels: BoardLabel[], rim: number } {
  const segments: BoardSegment[] = []
  const labels: BoardLabel[] = []

  ORDER.forEach((value, i) => {
    /*
     * -90 puts the first sector at the top, and -9 more backs up by half a
     * sector so that 20 straddles twelve o'clock rather than starting there.
     */
    const a1 = rad(-90 - 9 + i * 18)
    const a2 = rad(-90 + 9 + i * 18)
    const even = i % 2 === 0
    const single: BoardTone = even ? 'single-a' : 'single-b'
    const ring: BoardTone = even ? 'ring-a' : 'ring-b'

    const bands: readonly [number, number, BoardTone, string][] = [
      [R.outerBull, R.trebleIn, single, `S${value}`],
      [R.trebleIn, R.trebleOut, ring, `T${value}`],
      [R.trebleOut, R.doubleIn, single, `S${value}`],
      [R.doubleIn, R.doubleOut, ring, `D${value}`],
    ]

    bands.forEach(([r1, r2, tone, id], band) => {
      // The two single bands share a score, so the ids would collide.
      segments.push({ id: band === 0 ? `${id}-in` : band === 2 ? `${id}-out` : id, d: ringSegment(r1, r2, a1, a2), tone })
    })

    const [x, y] = point(LABEL_R, rad(-90 + i * 18))
    labels.push({ value, x, y })
  })

  return { segments, labels, rim: RIM }
}

export const BOARD_RADII = R

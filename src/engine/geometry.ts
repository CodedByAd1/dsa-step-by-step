import { drawPlane, type Cut, type P, type Plane, readPoints, spotAt, writePoints } from './plane.ts'
import { pickInt, type Rnd } from './random.ts'
import { letter } from './table.ts'
import type { Topic } from './types.ts'

/** Pictures of geometry are wider than high: x from 0 to 100, y from 0 to 60. */
export const TOP = 60
/** Above 0 if the way from a over b to c turns left, below 0 if it turns right, and 0 if it goes straight on. */
export const turn = (a: P, b: P, c: P) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
export const apart = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1])
export const signed = (n: number) => String(n).replace('-', '−')
export const short = (n: number) => String(Math.round(n * 10) / 10)

/** Points that keep some distance from each other, as long as there is room. */
export function scatter(n: number, rnd: Rnd = Math.random) {
  const out: P[] = []
  for (let tries = 0; out.length < n; tries++) {
    const p: P = [pickInt(4, 96, rnd), pickInt(4, TOP - 4, rnd)]
    if (out.every(q => apart(p, q) > Math.max(1, 13 - tries / 20))) out.push(p)
  }
  return out
}

/** Settings for topics that need nothing but points. */
export const pointed = (most: number, phoneMax: number): Pick<Topic<P[], Plane>, 'input' | 'text' | 'start' | 'tall' | 'draw' | 'tap' | 'tapHint'> => ({
  input: { kind: 'text', min: 3, max: most, phoneMax, pairMax: 12 },
  text: {
    fields: ['Points: x y / next'],
    samples: [
      ['12 14 / 30 50 / 46 24 / 58 38 / 70 8 / 90 34 / 76 54 / 34 30 / 62 20'],
      ['10 30 / 50 30 / 90 30 / 50 6 / 50 54 / 30 30 / 70 30'],
      ['20 10 / 80 10 / 80 50 / 20 50 / 50 30 / 40 24 / 62 34'],
      ['8 8 / 20 36 / 26 12 / 36 48 / 42 18 / 50 34 / 56 6 / 60 52 / 66 26 / 74 40 / 80 14 / 88 50 / 94 24'],
    ].map(([t]) => [t.split(' / ').slice(0, most).join(' / ')]),
    read: ([text], max) => readPoints(text, 3, max, letter, TOP),
    show: points => [writePoints(points)],
    make: n => scatter(n),
    size: points => points.length,
  },
  start: [[12, 14], [30, 50], [46, 24], [58, 38], [70, 8], [90, 34], [76, 54], [34, 30], [62, 20]],
  tall: true,
  draw: drawPlane,
  tap(points, s, box, x, y) {
    const at = spotAt(s, box, x, y)
    if (!at) return null
    const near = points.findIndex(p => apart(p, at) < 5)
    if (near >= 0) return points.length > 3 ? points.filter((_, i) => i !== near) : null
    return points.length < (box.w < 420 ? phoneMax : most) ? [...points, at] : null
  },
  tapHint: 'Tap to add or remove a point.',
})
export const pointing = pointed(16, 10)

/** Lines along a list of points, and back to the first one if it is closed. */
export const path = (points: P[], names: string[], tone: Cut['tone'], closed = false, more: Partial<Cut> = {}): Cut[] =>
  names.slice(closed && names.length > 2 ? 0 : 1).map((_, k) => {
    const [i, j] = closed && names.length > 2 ? [k, (k + 1) % names.length] : [k, k + 1]
    return { id: `${names[i]}${names[j]}`, from: points[i], to: points[j], tone, width: 3, ...more }
  })

export type Seg = [P, P]
const between = (a: number, b: number, c: number) => Math.min(a, b) <= c && c <= Math.max(a, b)
export const onSeg = ([a, b]: Seg, p: P) => turn(a, b, p) === 0 && between(a[0], b[0], p[0]) && between(a[1], b[1], p[1])
/** Two lines share at least one point. */
export function touch(s: Seg, t: Seg) {
  const [d1, d2, d3, d4] = [turn(...s, t[0]), turn(...s, t[1]), turn(...t, s[0]), turn(...t, s[1])].map(Math.sign)
  return (d1 * d2 < 0 && d3 * d4 < 0) || onSeg(s, t[0]) || onSeg(s, t[1]) || onSeg(t, s[0]) || onSeg(t, s[1])
}
/** Where the endless lines through both meet. */
export function meeting([a, b]: Seg, [c, d]: Seg): P {
  const k = turn(c, d, a) / (turn(c, d, a) - turn(c, d, b))
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
}
/** A point that both lines share, if there is only one. */
export const shared = (s: Seg, t: Seg): P => (turn(s[0], s[1], t[0]) === 0 && turn(s[0], s[1], t[1]) === 0 ? [...s, ...t].find(p => onSeg(s, p) && onSeg(t, p))! : meeting(s, t))

/** Reads lines such as 10 20 50 40 / 30 5 60 55. */
export function readSegs(text: string, min: number, max: number): Seg[] | string {
  const parts = text.split('/').map(p => p.trim().split(/[\s,]+/).filter(Boolean))
  if (parts.length < min || parts.length > max) return min === max ? 'Write each line as x1 y1 x2 y2, such as 10 20 50 40.' : `Enter ${min} to ${max} lines, with a / between them. You have ${text.trim() ? parts.length : 0}.`
  const wrong = parts.findIndex(p => p.length !== 4 || p.some((v, k) => !/^\d{1,3}$/.test(v) || Number(v) > (k % 2 ? TOP : 100)))
  if (wrong >= 0) return `Line ${letter(wrong)} needs x1 y1 x2 y2, such as 10 20 50 40. Every x is 0 to 100, and every y is 0 to ${TOP}.`
  const segs = parts.map(p => p.map(Number)).map(([a, b, c, d]): Seg => [[a, b], [c, d]])
  const point = segs.findIndex(([a, b]) => a[0] === b[0] && a[1] === b[1])
  return point >= 0 ? `Line ${letter(point)} begins and ends at the same point. Move one of its ends.` : segs
}
export const writeSegs = (segs: Seg[]) => segs.map(s => s.flat().join(' ')).join(' / ')
/** The outline of a shape without holes. It may not cross or touch itself. */
export const isOutline = (corners: P[]) => {
  const sides = corners.map((p, i): Seg => [p, corners[(i + 1) % corners.length]])
  return sides.every((s, i) => sides.every((t, j) => {
    if (j <= i) return true
    const next = j === i + 1 || (i === 0 && j === sides.length - 1)
    if (!next) return !touch(s, t)
    // Neighbours share a corner, but one may not run back along the other.
    const [far, side] = j === i + 1 ? [t[1], s] : [s[1], t]
    return !onSeg(side, far) && !onSeg(j === i + 1 ? t : s, j === i + 1 ? s[0] : t[0])
  }))
}
export const areaOf = (corners: P[]) => corners.reduce((sum, [x, y], i) => sum + x * corners[(i + 1) % corners.length][1] - corners[(i + 1) % corners.length][0] * y, 0) / 2
/** The outline contains the point. Its border counts too, if asked for. */
export function holds(corners: P[], p: P, border = true) {
  let inside = false
  for (let i = 0; i < corners.length; i++) {
    const [a, b] = [corners[i], corners[(i + 1) % corners.length]]
    if (onSeg([a, b], p)) return border
    if ((a[1] > p[1]) !== (b[1] > p[1]) && (turn(a, b, p) > 0) === (b[1] > a[1])) inside = !inside
  }
  return inside
}

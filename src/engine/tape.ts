import type { Box, Shape, Tone } from './types.ts'
import { inside } from './record.ts'

/** A line of letters, codes or words. */
export interface TapeRow {
  name: string
  cells: { text: string; tone?: Tone }[]
  /** What the row holds in the end. Places are kept free for all of it, so nothing moves while it grows. */
  plan: string[]
  /** Left out where there is little room. */
  extra?: boolean
}
export interface Tape { rows: TapeRow[] }

const TITLE = 17
const wide = (text: string, u: number) => Math.max(u, (text.length * 0.36 + 0.5) * u)

/** Where each cell goes when the row is broken into lines. */
function flow(plan: string[], u: number, w: number) {
  const at: { x: number; line: number }[] = []
  let [x, line, right] = [0, 0, 0]
  for (const text of plan) {
    const own = wide(text, u)
    if (x && x + own > w) [x, line] = [0, line + 1]
    at.push({ x: x + own / 2, line })
    x += own
    right = Math.max(right, x)
  }
  return { at, lines: line + 1, right }
}

export function drawTape(s: Tape, box: Box): Shape[] {
  const w = box.w - 12
  const high = (rows: TapeRow[], u: number) => rows.reduce((sum, r) => sum + TITLE + flow(r.plan, u, w).lines * u * 0.9 + 7, 0)
  const best = (rows: TapeRow[]) => {
    let u = 46
    while (u > 11 && (high(rows, u) > box.h - 4 || rows.some(r => r.plan.some(t => wide(t, u) > w)))) u--
    return u
  }
  let rows = s.rows
  if (best(rows) < 20 && rows.some(r => r.extra)) rows = rows.filter(r => !r.extra)
  const u = best(rows)
  const h = u * 0.9
  // Every row begins at the same place, and the widest one is centred.
  const left = (box.w - Math.max(...rows.map(r => flow(r.plan, u, w).right))) / 2
  let y = (box.h - high(rows, u)) / 2 + 2
  const out: Shape[] = []
  for (const r of rows) {
    const k = s.rows.indexOf(r)
    const { at, lines } = flow(r.plan, u, w)
    out.push({ id: `t:${k}`, kind: 'text', x: inside(r.name, Math.max(left, 2) + r.name.length * 2.9, { x: 0, w: box.w }), y: y + 8, tone: 'soft', text: r.name, size: 12.5 })
    r.plan.forEach((text, i) => {
      const c = r.cells[i]
      const shown = c?.text ?? ''
      const own = wide(text, u)
      out.push({
        id: `c:${k}:${i}`, kind: 'box', x: left + at[i].x, y: y + TITLE + (at[i].line + 0.5) * h, w: own - 3, h: h - 3, r: 5,
        tone: c ? c.tone ?? 'idle' : 'line', hollow: !c, width: 1.5, text: shown, size: Math.min(18, u * 0.58, (own - 4) / Math.max(1, shown.length * 0.55)),
      })
    })
    y += TITLE + lines * h + 7
  }
  return out
}

export interface Letters { text: string }
/** What the pages about making a text shorter ask for. */
export const lettersText = {
  fields: ['Your text, letters only'],
  samples: [['BANANABANANA'], ['AAAAABBBCCDA'], ['ABRACADABRA'], ['ABABABABAB'], ['MISSISSIPPI'], ['NITRAIPUR']],
  read([text]: string[], max: number): { text: string } | string {
    const s = text.replace(/\s+/g, '').toUpperCase()
    return /^[A-Z]+$/.test(s) && s.length >= 2 && s.length <= max ? { text: s } : `Use 2 to ${max} letters from A to Z.`
  },
  show: ({ text }: Letters) => [text],
}

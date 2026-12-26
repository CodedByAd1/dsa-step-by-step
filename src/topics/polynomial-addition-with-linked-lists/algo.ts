import type { Topic } from '../../engine/types.ts'
import { drawChain, type Cell, type Chain, type Link } from '../../engine/links.ts'
import { recorder } from '../../engine/record.ts'

export type Term = [coef: number, exp: number]
export interface Sum { a: Term[]; b: Term[] }

const raised = (n: number) => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)])
/** One term as it is written by hand: 5x³, 4x, 7. */
export const term = ([c, e]: Term) => {
  const size = Math.abs(c)
  return `${c < 0 ? '−' : ''}${size === 1 && e ? '' : size}${e ? 'x' : ''}${e > 1 ? raised(e) : ''}`
}
const written = (p: Term[]) => p.map((t, i) => (i ? (t[0] < 0 ? ' − ' : ' + ') + term([Math.abs(t[0]), t[1]]) : term(t))).join('') || '0'
const typed = (p: Term[]) => p.map(([c, e], i) => `${c < 0 ? (i ? ' - ' : '-') : i ? ' + ' : ''}${Math.abs(c) === 1 && e ? '' : Math.abs(c)}${e ? 'x' : ''}${e > 1 ? `^${e}` : ''}`).join('')

/** Reads text such as 5x^3 + 4x - 2, or returns a sentence saying what is wrong. */
export function parsePolynomial(text: string, max: number): Term[] | string {
  const compact = text.replace(/\s+/g, '').replace(/−/g, '-').replace(/\*/g, '').toLowerCase().replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, d => `^${'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)}`)
  const parts = compact.match(/[+-]?[^+-]+/g)
  if (!parts || parts.join('') !== compact) return 'Write a polynomial such as 5x^3 + 4x - 2.'
  const byExp = new Map<number, number>()
  for (const part of parts) {
    const m = /^([+-]?)(\d{0,2})(x(?:\^(\d))?)?$/.exec(part)
    if (!m || (!m[2] && !m[3])) return `“${part.slice(0, 12)}” will not work. Use terms such as 5x^3, 4x or 7, with powers from 0 to 9.`
    const e = m[3] ? Number(m[4] ?? 1) : 0
    byExp.set(e, (byExp.get(e) ?? 0) + Number(m[1] + (m[2] || '1')))
  }
  const terms = [...byExp].filter(([, c]) => c).map(([e, c]): Term => [c, e]).sort((p, q) => q[1] - p[1])
  if (!terms.length) return 'Every term is 0. Enter at least one term that is not 0.'
  if (terms.length > max) return `Use up to ${max} terms. You have ${terms.length}.`
  return terms.some(t => Math.abs(t[0]) > 99) ? 'Keep each number between −99 and 99.' : terms
}

function run({ a, b }: Sum) {
  const lists = [a, b]
  const front = [0, 0]
  const sum: Term[] = []
  let marks: Record<string, Cell['tone']> = {}
  let hot = false
  let over = false

  const rec = recorder(['Terms read', 'Nodes made'], (): Chain => {
    const cells: Cell[] = []
    const links: Link[] = []
    ;[...lists, sum].forEach((list, lane) => {
      const id = (i: number) => (i < list.length ? `${lane}:${i}` : `end${lane}`)
      list.forEach((t, i) => {
        cells.push({ id: id(i), lane, slot: i, text: term(t), tone: marks[id(i)] ?? (lane === 2 ? (over ? 'done' : 'idle') : i < front[lane] ? 'dim' : 'idle'), name: lane < 2 && i === front[lane] ? 'ab'[lane] : undefined })
        links.push({ from: id(i), to: id(i + 1), tone: lane === 2 && hot && i === list.length - 2 ? 'move' : 'soft' })
      })
      cells.push({ id: `end${lane}`, lane, slot: list.length, text: 'null', none: true, tone: 'soft', name: lane < 2 && front[lane] >= list.length ? 'ab'[lane] : undefined })
    })
    return { cells, links, room: [a.length + 1, b.length + 1, a.length + b.length + 1], parts: 1, titles: ['first', 'second', 'sum'] }
  })

  rec.step(0, `Add ${written(a)} and ${written(b)}. Each node holds one term, with the highest power first.`)
  while (front[0] < a.length || front[1] < b.length) {
    const [p, q] = [a[front[0]], b[front[1]]] as (Term | undefined)[]
    const same = p && q && p[1] === q[1]
    const side = !q || (p && p[1] > q[1]) ? 0 : 1
    const made = `2:${sum.length}`
    marks = {}
    if (p && (same || side === 0)) marks[`0:${front[0]}`] = 'look'
    if (q && (same || side === 1)) marks[`1:${front[1]}`] = 'look'
    if (same) {
      const c = p[0] + q[0]
      rec.counts['Terms read'] += 2
      rec.step(7, `${term(p)} and ${term(q)} have the same power, so add the numbers in front: ${String(p[0]).replace('-', '−')} ${q[0] < 0 ? '−' : '+'} ${Math.abs(q[0])} = ${String(c).replace('-', '−')}.`)
      front[0]++
      front[1]++
      if (c) {
        sum.push([c, p[1]])
        rec.counts['Nodes made']++
        hot = true
        marks = { [made]: 'move' }
      } else marks = {}
      rec.step(c ? 8 : 9, c ? `Add ${term([c, p[1]])} to the end of the sum, and move both a and b on.` : 'The two terms cancel out, so the sum gets no node. Move both a and b on.')
    } else {
      const t = (side ? q : p)!
      const other = side ? p : q
      const name = side ? 'second' : 'first'
      rec.counts['Terms read']++
      rec.step(side ? 4 : 2, other ? `${term(t)} has a higher power than ${term(other)}, so it has no partner.` : `The ${side ? 'first' : 'second'} polynomial has no terms left, so ${term(t)} has no partner.`)
      front[side]++
      sum.push(t)
      rec.counts['Nodes made']++
      hot = true
      marks = { [made]: 'move' }
      rec.step(side ? 5 : 3, `Copy ${term(t)} to the end of the sum, and move on in the ${name} polynomial.`)
    }
    hot = false
  }
  marks = {}
  over = true
  rec.step(10, `Both polynomials are finished. The sum is ${written(sum)}.`)
  return rec.frames
}

const samples = [['5x^4 + 3x^2 - 7x + 2', '4x^3 + 6x^2 + 7x + 9'], ['x^2 + 2x + 1', 'x^2 - 2x + 1'], ['9x^5 + 4', '3x^4 + 2x^2 + x'], ['6x^3 - 2x', '2x - 6x^3']]

const topic: Topic<Sum, Chain> = {
  slug: 'polynomial-addition-with-linked-lists',
  title: 'Polynomial addition with linked lists',
  input: { kind: 'text', min: 1, max: 6, phoneMax: 5 },
  text: {
    fields: ['First polynomial', 'Second polynomial'],
    samples,
    read(texts, max) {
      const [a, b] = texts.map(t => parsePolynomial(t, max))
      if (typeof a === 'string') return a
      return typeof b === 'string' ? b : { a, b }
    },
    show: ({ a, b }) => [typed(a), typed(b)],
  },
  start: { a: [[5, 4], [3, 2], [-7, 1], [2, 0]], b: [[4, 3], [6, 2], [7, 1], [9, 0]] },
  tall: true,
  legend: [['look', 'Being read'], ['move', 'New term'], ['done', 'Sum'], ['dim', 'Finished']],
  pseudo: [
    'addPolynomials(a, b)',
    '  while a != null or b != null',
    '    if b = null or a.exp > b.exp',
    '      append(a.coef, a.exp), a = a.next',
    '    else if a = null or b.exp > a.exp',
    '      append(b.coef, b.exp), b = b.next',
    '    else',
    '      c = a.coef + b.coef',
    '      if c != 0, append(c, a.exp)',
    '      a = a.next, b = b.next',
    '  return sum',
  ],
  run,
  draw: (s, box) => drawChain(s, { x: 0, y: 0, ...box }),
}
export default topic

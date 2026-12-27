import type { Box, Shape, Topic } from '../../engine/types.ts'
import { drawPile, type Item } from '../../engine/cells.ts'
import { type Costs, drawCosts, saved } from '../../engine/chart.ts'
import { pickInt } from '../../engine/random.ts'
import { plural, recorder } from '../../engine/record.ts'

const ROOM = 8
const PAID = 2
/** 0 is a push. Any other number says how many items a multipop wants to take. */
type Jobs = number[]
interface State { items: Item[]; room: number; costs: Costs }

const grow = (size: number, job: number) => (job ? size - Math.min(job, size) : size + 1)
const highest = (jobs: Jobs) => { let size = 0; return Math.max(...jobs.map(j => (size = grow(size, j)))) }

function run(jobs: Jobs) {
  let items: Item[] = []
  const costs: number[] = []
  let now = ''
  let next = 1
  const most = Math.max(...jobs)
  const { step, frames, counts } = recorder(['Real cost', 'Paid'], (): State => ({
    items: items.map(i => ({ ...i })), room: Math.max(4, highest(jobs)), costs: { costs: costs.slice(), paid: PAID, now, all: jobs.length, most: Math.max(3, Math.min(most, ROOM)) },
  }))
  step(0, `A stack gets ${plural(jobs.length, 'operation')}. A push costs 1. But multipop(k) takes away k items at once and costs k. Can such a costly operation make the whole program slow?`)
  jobs.forEach(job => {
    const before = items.length
    now = 'on'
    if (!job) {
      items = [...items.map(i => ({ ...i, tone: 'focus' as const })), { id: `i${next}`, text: `${next++} ●`, tone: 'look' }]
      costs.push(1)
    } else {
      items = items.slice(0, before - Math.min(job, before)).map(i => ({ ...i, tone: 'focus' as const }))
      costs.push(Math.min(job, before))
    }
    const real = costs.at(-1)!
    counts['Real cost'] += real
    counts.Paid += PAID
    const bank = saved({ costs, paid: PAID, now, all: 0, most: 0 })
    if (!job) step(2, `Push ${next - 1}. It costs 1, but we pay ${PAID}. One coin does the work. The other coin stays on the item, and will pay for taking it away. Saved: ${bank}.`)
    else if (!real) step(4, `Multipop(${job}), but the stack is empty. Nothing happens, and it costs 0. Saved: ${bank}.`)
    else step(5, `Multipop(${job}) takes away ${real === 1 ? '1 item' : `${real} items`}${real < job ? ', because there are no more' : ''}. It costs ${real}. ${real === 1 ? 'The coin on it pays' : `The ${real} coins on them pay`} for this. Saved: ${bank}.`)
  })
  now = ''
  items = items.map(i => ({ ...i, tone: 'focus' }))
  const real = counts['Real cost']
  step(6, `The real cost of all ${jobs.length} operations is ${real}. We paid ${PAID} × ${jobs.length} = ${PAID * jobs.length}, so it was enough. Every item has a coin when it leaves, so this always works.`)
  step(6, `An item leaves only once, so n operations cost at most 2n. On average, each one costs O(1). This is the amortized cost, although a single one can be costly.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const w = Math.min(210, box.w * 0.36)
  const slots = { items: Array.from({ length: s.room }, (_, i) => s.items[i] ?? null), marks: [] as [string, number][], title: 'stack' }
  return [...drawPile(slots, { x: 0, y: 0, w, h: box.h }), ...drawCosts(s.costs, { x: w + 4, y: 0, w: box.w - w - 4, h: box.h })]
}

const write = (jobs: Jobs) => jobs.map(j => (j ? `-${j}` : '+')).join(' ')
const topic: Topic<Jobs, State> = {
  slug: 'amortized-analysis-stack-with-multipop',
  title: 'Amortized cost: stack with multipop',
  input: { kind: 'text', min: 1, max: 16, phoneMax: 10 },
  text: {
    fields: ['+ is a push, -3 is a multipop(3)'],
    samples: [['+ + + -2 + + + -4'], ['+ + + + + + + -7'], ['+ -1 + -1 + -1'], ['+ + -5 + + + -1 -1']],
    read([text], max) {
      const parts = text.replace(/−/g, '-').match(/\+|-\s*\d+|\S/g) ?? []
      if (!parts.length) return 'Write + for a push, and -3 to take away 3 items.'
      const wrong = parts.find(p => !/^(\+|-\s*[1-9])$/.test(p))
      if (wrong) return `“${wrong}” does not work here. Write + for a push, and -1 to -9 to take items away.`
      if (parts.length > max) return `Write up to ${max} operations.`
      const jobs = parts.map(p => (p === '+' ? 0 : Number(p.replace(/\D/g, ''))))
      return highest(jobs) > ROOM ? `The stack has room for ${ROOM} items. Take some away before you push more.` : jobs
    },
    show: jobs => [write(jobs)],
    make(n) {
      let size = 0
      return Array.from({ length: n }, () => {
        const job = size === ROOM || (size > 1 && Math.random() < 0.3) ? pickInt(1, size) : 0
        size = grow(size, job)
        return job
      })
    },
    size: jobs => jobs.length,
  },
  start: [0, 0, 0, 2, 0, 0, 0, 5],
  legend: [['look', 'New, or saved'], ['focus', 'Cheap'], ['move', 'Costly'], ['done', 'Paid']],
  pseudo: [
    'pay 2 for each operation',
    'push(item)',
    '  put it on the stack       // costs 1',
    'multipop(k)',
    '  while k > 0 and stack is not empty',
    '    take one item away      // costs 1',
    'total cost ≤ 2 × number of operations',
  ],
  tall: true,
  run,
  draw,
}
export default topic

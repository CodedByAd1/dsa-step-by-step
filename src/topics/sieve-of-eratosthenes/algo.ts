import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { names } from '../../engine/network.ts'
import { plural, recorder } from '../../engine/record.ts'

/** The colour of each number. Place 0 stands for the number 2. */
type State = Tone[]

function run(n: number) {
  const crossed = new Set<number>()
  const primes = new Set<number>()
  let now = 0
  let fresh: number[] = []
  const { step, counts, frames } = recorder(['Numbers crossed out'], (): State => Array.from({ length: n - 1 }, (_, i): Tone => {
    const v = i + 2
    return v === now ? 'look' : fresh.includes(v) ? 'move' : primes.has(v) ? 'done' : crossed.has(v) ? 'dim' : 'idle'
  }))
  step(0, `Find all prime numbers up to ${n}. A prime can only be divided by 1 and by itself. Write down every number from 2 on, and cross out those that are not prime.`)
  let p = 2
  for (; p * p <= n; p++) {
    now = p
    fresh = []
    if (crossed.has(p)) {
      step(3, `${p} is crossed out already. Its multiples were crossed out together with it, so skip it.`)
      continue
    }
    primes.add(p)
    step(3, `${p} is not crossed out. No smaller number divides it, so ${p} is a prime.`)
    for (let m = p * p; m <= n; m += p) {
      if (!crossed.has(m)) fresh.push(m)
      crossed.add(m)
      counts['Numbers crossed out']++
    }
    const all = Array.from({ length: Math.floor(n / p) - p + 1 }, (_, i) => String(p * (p + i)))
    step(5, `Cross out ${all.length > 5 ? `${all.slice(0, 4).join(', ')} and so on, in steps of ${p}` : names(all)}. ${p === 2 ? 'These are the even numbers.' : `Start at ${p} × ${p} = ${p * p}, because the smaller multiples of ${p} are already gone.`}`)
  }
  now = 0
  fresh = []
  for (let v = 2; v <= n; v++) if (!crossed.has(v)) primes.add(v)
  step(6, `${p} × ${p} = ${p * p} is more than ${n}, so stop. Any number that is left has no divisor, and it must be prime. There ${primes.size === 1 ? 'is' : 'are'} ${plural(primes.size, 'prime')} up to ${n}. The largest is ${Math.max(...primes)}.`)
  return frames
}

function draw(tones: State, box: Box): Shape[] {
  const count = tones.length + 1
  // Rows of ten are easy to read. Where the picture is wide, two or three tens stand in one row.
  const [w, h, cols] = [10, 20, 30].map(cols => [Math.min(46, (box.w - 8) / cols), Math.min(38, (box.h - 6) / Math.ceil(count / cols)), cols]).reduce((p, q) => (Math.min(q[0], q[1] * 1.3) > Math.min(p[0], p[1] * 1.3) ? q : p))
  const [x0, y0] = [(box.w - w * Math.min(cols, count)) / 2, (box.h - h * Math.ceil(count / cols)) / 2]
  const at = (v: number) => ({ x: x0 + (((v - 1) % cols) + 0.5) * w, y: y0 + (Math.floor((v - 1) / cols) + 0.5) * h })
  const size = Math.min(16, h * 0.6, w / 1.9)
  return [
    { id: 'n:1', kind: 'text', ...at(1), tone: 'soft', text: '1', size },
    ...tones.flatMap((tone, i): Shape[] => {
      const p = at(i + 2)
      const [dx, dy] = [w * 0.28, h * 0.26]
      return [
        { id: `n:${i + 2}`, kind: 'box', ...p, w: w - 3, h: h - 3, r: 5, tone, text: String(i + 2), size },
        ...(tone === 'dim' || tone === 'move' ? [{ id: `x:${i + 2}`, kind: 'line' as const, x: p.x - dx, y: p.y + dy, x2: p.x + dx, y2: p.y - dy, tone: tone === 'dim' ? 'soft' as const : 'ink' as const, width: 2 }] : []),
      ]
    }),
  ]
}

const topic: Topic<number, State> = {
  slug: 'sieve-of-eratosthenes',
  title: 'Sieve of Eratosthenes',
  input: { kind: 'text', min: 2, max: 150, phoneMax: 100 },
  text: {
    fields: ['Find primes up to'],
    samples: [['30'], ['100'], ['150'], ['49'], ['10']],
    read([text], max) {
      const n = /^\s*\d{1,4}\s*$/.test(text) ? Number(text) : 0
      return n < 2 || n > max ? `Choose a whole number from 2 to ${max}.` : n
    },
    show: n => [String(n)],
  },
  start: 60,
  legend: [['look', 'Being checked'], ['move', 'Just crossed out'], ['dim', 'Not prime'], ['done', 'Prime']],
  pseudo: [
    'sieve(n)',
    '  write down all numbers from 2 to n',
    '  for p = 2, 3, ... while p * p <= n',
    '    if p is crossed out, skip it',
    '    for m = p * p, p * p + p, ... up to n',
    '      cross out m',
    '  return the numbers that are left',
  ],
  tall: true,
  run,
  draw,
}
export default topic

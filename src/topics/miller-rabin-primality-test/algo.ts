import type { Topic } from '../../engine/types.ts'
import type { GridCell } from '../../engine/network.ts'
import { fromSeed, pickInt, readSeed, SEED } from '../../engine/random.ts'
import { nth, plural, recorder } from '../../engine/record.ts'
import { drawSheet, type Sheet } from '../../engine/table.ts'

export interface Test { n: number; rounds: number; seed: number }
export function power(a: number, e: number, n: number) {
  let out = 1
  for (; e; e >>= 1) {
    if (e & 1) out = (out * a) % n
    a = (a * a) % n
  }
  return out
}
const divisor = (n: number) => {
  for (let p = 2; p * p <= n; p++) if (n % p === 0) return p
  return n
}
const up = (k: number) => [...String(k)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('')

function run({ n, rounds, seed }: Test) {
  const rnd = fromSeed(seed)
  let d = n - 1
  let s = 0
  while (d % 2 === 0) { d /= 2; s++ }
  const rows: { a: number; cells: GridCell[] }[] = []
  let at: [number, number] | undefined
  const { step, counts, frames } = recorder(['Rounds', 'Squarings'], (): Sheet => ({
    grid: {
      name: `a to the power of the column, mod ${n}`, most: [70, 40], at,
      rows: Array.from({ length: rounds }, (_, i) => (rows[i] ? `a = ${rows[i].a}` : 'a = ?')),
      cols: Array.from({ length: Math.max(1, s) }, (_, k) => String(d * 2 ** k)),
      cells: Array.from({ length: rounds }, (_, i) => Array.from({ length: Math.max(1, s) }, (_, k) => ({ ...(rows[i]?.cells[k] ?? { text: '', open: true }) }))),
    },
    rows: [],
  }))
  step(0, `Is ${n} a prime number? Trying all divisors takes long for large numbers. Miller-Rabin asks random numbers instead. Each one can prove that ${n} is not prime.`)
  if (n % 2 === 0) {
    step(1, `${n} is even, so 2 divides it. It is not prime, and no random number is needed.`)
    return frames
  }
  const say = (v: number) => (v === n - 1 ? `${n - 1}, which is n − 1` : String(v))
  step(1, `Divide n − 1 = ${n - 1} by 2 as often as possible: ${n - 1} = 2${s > 1 ? up(s) : ''} × ${d}. For a prime n, the row of powers is either 1 at once, or it reaches n − 1.`)
  for (let round = 1; round <= rounds; round++) {
    const a = pickInt(2, n - 2, rnd)
    const row = { a, cells: [] as GridCell[] }
    rows.push(row)
    counts.Rounds++
    let x = power(a, d, n)
    const write = (k: number, good: boolean) => {
      row.cells[k] = { text: x === n - 1 ? 'n−1' : String(x), tone: good ? 'done' : 'look' }
      at = [round - 1, k]
    }
    let good = x === 1 || x === n - 1
    write(0, good)
    step(good ? 5 : 4, `Round ${round}: the random number is ${a}. ${a}${up(d)} mod ${n} is ${say(x)}. ${good ? `That fits a prime, so ${a} says “maybe prime”.` : s > 1 ? 'That is neither 1 nor n − 1, so go on.' : 'That is neither 1 nor n − 1.'}`)
    for (let k = 1; k < s && !good; k++) {
      const old = x
      x = (x * x) % n
      counts.Squarings++
      row.cells[k - 1].tone = 'dim'
      good = x === n - 1
      write(k, good)
      step(good ? 7 : 6, `Square it: ${old}² mod ${n} is ${say(x)}. ${good ? `So ${a} says “maybe prime”.` : k < s - 1 ? 'Go on.' : 'This was the last power to look at.'}`)
    }
    if (!good) {
      for (const c of row.cells) c.tone = 'red'
      at = undefined
      const p = divisor(n)
      step(8, `The row for ${a} never reached n − 1. With a prime that is impossible, so ${n} is not prime. This is certain. Indeed, ${n} = ${p} × ${n / p}.`)
      return frames
    }
  }
  at = undefined
  const p = divisor(n)
  step(9, `${rounds === 1 ? 'The round' : `All ${rounds} rounds`} said “maybe prime”, so the answer is: ${n} is probably prime. A number that is not prime passes ${rounds === 1 ? 'one round' : `${rounds} rounds`} with a chance of at most 1 in ${4 ** rounds}.`)
  if (p < n) step(9, `But this time the test was fooled: ${n} = ${p} × ${n / p}. That is rare. ${rounds < 5 ? 'More rounds make it rarer still. ' : ''}Try another seed.`)
  else step(9, `Is it true? For a number this small we can try all divisors up to ${Math.floor(Math.sqrt(n))}. None divides ${n}, so it really is prime.`)
  return frames
}

const topic: Topic<Test, Sheet> = {
  slug: 'miller-rabin-primality-test',
  title: 'Miller-Rabin primality test',
  input: { kind: 'text', min: 9999, max: 9999, phoneMax: 9999 },
  text: {
    fields: ['Number n', 'Rounds', 'Seed'],
    samples: [['561', '3', '4'], ['97', '3', '2'], ['7681', '2', '5'], ['7919', '4', '1'], ['2047', '2', '9'], ['49', '1', '27'], ['1000', '3', '6'], ['4097', '3', '3']],
    read([number, many, luck], max) {
      const n = /^\s*\d{1,5}\s*$/.test(number) ? Number(number) : 0
      if (n < 5 || n > max) return `Choose a whole number from 5 to ${max}.`
      if (!/^\s*[1-5]\s*$/.test(many)) return 'Choose 1 to 5 rounds.'
      return readSeed(luck) ? { n, rounds: Number(many), seed: readSeed(luck) } : SEED
    },
    show: ({ n, rounds, seed }) => [String(n), String(rounds), String(seed)],
    make: () => ({ n: pickInt(2, 4999) * 2 + 1, rounds: 3, seed: pickInt(1, 999) }),
    size: () => 9999,
  },
  start: { n: 561, rounds: 3, seed: 4 },
  legend: [['look', 'Being checked'], ['done', 'Fits a prime'], ['red', 'Proves: not prime']],
  pseudo: [
    'probablyPrime(n, rounds)',
    '  write n - 1 as 2^s * d, with d odd',
    '  repeat for each round',
    '    a = random number from 2 to n - 2',
    '    x = a^d mod n',
    '    if x = 1 or x = n - 1, next round',
    '    s - 1 times: x = x * x mod n',
    '      if x = n - 1, next round',
    '    return "not prime"   // certain',
    '  return "probably prime"',
  ],
  tall: true,
  run,
  draw: drawSheet,
}
export default topic

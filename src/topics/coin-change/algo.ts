import type { Tone, Topic } from '../../engine/types.ts'
import { far } from '../../engine/network.ts'
import { parseNumbers } from '../../engine/parse.ts'
import { plural, recorder } from '../../engine/record.ts'
import { drawSheet, type Sheet } from '../../engine/table.ts'

export interface Change { coins: number[]; amount: number }

/** What a hurried person pays: always the largest coin that fits. */
function largestFirst(coins: number[], left: number) {
  const paid: number[] = []
  for (const c of coins.slice().reverse()) while (c <= left) { paid.push(c); left -= c }
  return left ? null : paid
}

function run({ coins, amount }: Change) {
  const best: (number | null)[] = Array(amount + 1).fill(null)
  const last: number[] = Array(amount + 1).fill(0)
  let tones: Record<number, Tone> = {}
  let coinTones: Record<number, Tone> = {}
  let at: [number, number] | undefined
  const path = new Set<number>()
  const paid: number[] = []
  let room = 1
  const { step, counts, frames } = recorder(['Coins tried'], () => ({
    grid: {
      rows: ['coins', 'last'], cols: best.map((_, a) => String(a)), at, most: [46, 40],
      cells: [
        best.map((v, a) => (v === null ? { text: '', open: true } : { text: far(v), tone: tones[a] ?? (path.has(a) ? 'done' : 'dim') })),
        best.map((v, a) => (v === null || !last[a] ? { text: '', open: true } : { text: String(last[a]), tone: path.has(a) ? 'done' : tones[a] === 'look' ? 'look' : 'dim' })),
      ],
    },
    rows: [
      { name: 'Coins we have', items: coins.map(c => ({ id: `c${c}`, text: String(c), tone: coinTones[c] ?? 'idle' })), room: 5 },
      { name: 'Coins paid', items: paid.map((c, i) => ({ id: `p${i}`, text: String(c), tone: 'done' })), room },
    ],
  }) as Sheet & { grid: { at?: [number, number] } })
  step(0, `Pay ${amount} with coins of ${coins.join(', ')}. There are enough of each. What is the smallest number of coins? We solve every smaller amount first.`)
  best[0] = 0
  step(1, 'To pay 0 we need 0 coins.')
  for (let a = 1; a <= amount; a++) {
    const ways = coins.filter(c => c <= a).map(c => ({ c, n: best[a - c]! + 1 }))
    counts['Coins tried'] += ways.length
    const top = ways.length ? ways.reduce((p, q) => (q.n < p.n ? q : p)) : null
    best[a] = top?.n ?? Infinity
    last[a] = top && top.n < Infinity ? top.c : 0
    at = [0, a]
    tones = { [a]: 'look', ...Object.fromEntries(ways.map(w => [a - w.c, 'focus'])) }
    coinTones = Object.fromEntries(ways.map(w => [w.c, w.c === last[a] ? 'look' : 'focus']))
    if (!last[a]) step(5, `Pay ${a}. ${ways.length ? 'Every coin that fits leaves an amount that cannot be paid' : 'Every coin is too large'}, so ${a} cannot be paid. Write ∞.`)
    else step(6, `Pay ${a}. ${ways.map(w => `Coin ${w.c} leaves ${a - w.c}, so 1 + ${far(w.n - 1)}.`).join(' ')} The fewest is ${plural(best[a]!, 'coin')}, and the last one is ${last[a]}.`)
  }
  at = undefined
  coinTones = {}
  tones = {}
  if (best[amount] === Infinity) {
    step(7, `The last cell says ∞. These coins cannot pay ${amount}.`)
    return frames
  }
  room = best[amount]!
  for (let a = amount; a > 0; a -= last[a]) {
    path.add(a)
    paid.push(last[a])
    coinTones = { [last[a]]: 'done' }
    step(7, `For ${a}, the last coin was ${last[a]}. Pay it. That leaves ${a - last[a]}.`)
  }
  path.add(0)
  coinTones = {}
  const greedy = largestFirst(coins, amount)
  step(7, `${plural(best[amount]!, 'coin')}: ${paid.join(' + ')} = ${amount}. ${greedy && greedy.length === best[amount] ? 'Always taking the largest coin first would do as well here, but that is not true for all coins.' : greedy ? `Always taking the largest coin first would need ${greedy.length}: ${greedy.join(' + ')}.` : 'Always taking the largest coin first would get stuck here.'}`)
  return frames
}

const topic: Topic<Change, Sheet> = {
  slug: 'coin-change',
  title: 'Coin change',
  input: { kind: 'text', min: 1, max: 24, phoneMax: 12 },
  text: {
    fields: ['Your coins', 'Amount to pay'],
    samples: [['1 3 4', '6'], ['1 2 5', '11'], ['4 7', '9'], ['1 5 10', '18'], ['1 7 10', '14'], ['2 5 9', '24']],
    read([text, wanted], max) {
      const list = parseNumbers(text, 1, 5)
      if (typeof list === 'string') return list
      const coins = [...new Set(list)].sort((a, b) => a - b)
      const amount = /^\s*\d{1,2}\s*$/.test(wanted) ? Number(wanted) : 0
      return amount >= 1 && amount <= max ? { coins, amount } : `Choose an amount from 1 to ${max}.`
    },
    show: ({ coins, amount }) => [coins.join(' '), String(amount)],
  },
  start: { coins: [1, 5, 6], amount: 10 },
  legend: [['look', 'Amount being paid'], ['focus', 'What is left after one coin'], ['done', 'Used in the answer']],
  pseudo: [
    'coinChange(coins, amount)',
    '  fewest[0] = 0',
    '  for a = 1 to amount',
    '    fewest[a] = infinity',
    '    for each coin c with c <= a',
    '      try fewest[a - c] + 1',
    '    keep the smallest, and last[a] = c',
    '  pay last[amount], go on with the rest',
  ],
  tall: true,
  run,
  draw: drawSheet,
}
export default topic

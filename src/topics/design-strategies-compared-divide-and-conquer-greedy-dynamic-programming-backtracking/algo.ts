import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import type { Item } from '../../engine/cells.ts'
import { drawRows, type Row } from '../../engine/network.ts'
import { parseNumbers } from '../../engine/parse.ts'
import { plural, recorder } from '../../engine/record.ts'

export interface Pay { coins: number[]; amount: number }
interface Way { name: string; used: number[] | null; work: number; word: string; best?: boolean }
interface State { ways: Way[]; now: number; row: Row | null }

/** The four methods. Each one gives the coins that it uses, and counts its work. */
export function solve({ coins, amount }: Pay) {
  // Cutting: the calls are counted without making them all.
  const cut: { used: number[]; calls: number; parts: [number, number] | null }[] = [{ used: [], calls: 1, parts: null }]
  for (let a = 1; a <= amount; a++) {
    if (coins.includes(a)) { cut.push({ used: [a], calls: 1, parts: null }); continue }
    let best: number[] | null = null
    let parts: [number, number] | null = null
    let calls = 1
    for (let left = 1; left <= a / 2; left++) {
      const [x, y] = [cut[left], cut[a - left]]
      calls += x.calls + y.calls
      if (!best || x.used.length + y.used.length < best.length) [best, parts] = [[...x.used, ...y.used], [left, a - left]]
    }
    cut.push({ used: best!, calls, parts })
  }
  const falling = [...coins].sort((a, b) => b - a)
  const greedy: number[] = []
  let left = amount
  for (const c of falling) for (; left >= c; left -= c) greedy.push(c)

  const least = [0]
  const last = [0]
  let looks = 0
  for (let a = 1; a <= amount; a++) {
    least[a] = Infinity
    for (const c of coins) {
      looks++
      if (c <= a && least[a - c] + 1 < least[a]) [least[a], last[a]] = [least[a - c] + 1, c]
    }
  }
  const table: number[] = []
  for (let a = amount; a > 0; a -= last[a]) table.push(last[a])

  let tried = 0
  let stopped = 0
  const found: number[][] = []
  const search = (rest: number, from: number, used: number[]) => {
    if (rest === 0) return void found.push(used)
    // Even one more coin would not be better than the best one so far.
    if (found.length && used.length + 1 >= found.at(-1)!.length) return void stopped++
    for (let i = from; i < falling.length; i++) if (falling[i] <= rest) {
      tried++
      search(rest - falling[i], i, [...used, falling[i]])
    }
  }
  search(amount, 0, [])
  return { cut, greedy, least, last, looks, table, tried, stopped, found }
}

function run(input: Pay) {
  const { coins, amount } = input
  const s = solve(input)
  const best = s.least[amount]
  const ways: Way[] = [['Divide and conquer', 'calls'], ['Greedy', 'steps'], ['Dynamic programming', 'looks'], ['Backtracking', 'tries']].map(([name, word]) => ({ name, used: null, work: 0, word }))
  let now = -1
  let row: Row | null = null
  const { step, frames } = recorder([], (): State => ({ ways: ways.map(w => ({ ...w })), now, row }))
  const chips = (list: (number | string)[], tone: (i: number) => Tone = () => 'look'): Item[] => list.map((v, i) => ({ id: `w${i}`, text: String(v), tone: tone(i) }))
  const show = (name: string, list: (number | string)[], tone?: (i: number) => Tone) => { row = { name, items: chips(list, tone), room: amount + 1, chars: 2 } }
  const done = (used: number[], work: number) => Object.assign(ways[now], { used, work, best: used.length === best })
  const sum = (list: number[]) => list.join(' + ')
  step(0, `Pay ${amount} with as few coins as possible. There are coins of ${coins.join(', ')}, as many as you like. We solve this one problem in four ways, and compare the work.`)
  now = 0
  const cut = s.cut[amount]
  if (cut.parts) {
    show('the best cut', cut.parts)
    step(1, `Divide and conquer: cut ${amount} into two smaller amounts, solve both, and put the coins together. Try every cut. The best one here is ${sum(cut.parts)}.`)
  } else {
    show('no cut is needed', [amount])
    step(1, `Divide and conquer: cut the amount into two smaller ones. But ${amount} is a coin itself, so nothing has to be cut.`)
  }
  done(cut.used, cut.calls)
  step(2, `It finds ${sum(cut.used)}, which is ${plural(cut.used.length, 'coin')}. That took ${plural(cut.calls, 'call')}. ${cut.calls > 12 ? 'Why so many? It solves the same small amounts again and again.' : 'For larger amounts this grows very quickly.'}`)
  now = 1
  let left = amount
  const taken: number[] = []
  for (const c of [...coins].sort((a, b) => b - a)) {
    const k = Math.floor(left / c)
    if (!k) continue
    for (let i = 0; i < k; i++) taken.push(c)
    left -= k * c
    show('coins taken', taken)
    step(3, `${left === amount - k * c ? 'Greedy: always take the largest coin that fits. ' : 'Take the largest coin that still fits. '}${c} fits ${k === 1 ? 'once' : `${k} times`}. Now ${left ? `${left} is left` : 'nothing is left'}. It never changes its mind.`)
  }
  done(s.greedy, s.greedy.length)
  step(4, s.greedy.length === best ? `Greedy finds ${sum(s.greedy)} in only ${plural(s.greedy.length, 'step')}. This time it is the best answer. But that is not certain for other coins.` : `Greedy finds ${sum(s.greedy)}: ${s.greedy.length} coins in ${s.greedy.length} steps. That is very quick, but not the best answer. ${best} coins are enough.`)
  now = 2
  for (let a = 1; a <= amount; a++) {
    show('fewest coins for 0, 1, 2, …', Array.from({ length: amount + 1 }, (_, i) => (i <= a ? s.least[i] : '')), i => (i === a ? 'look' : i === a - s.last[a] ? 'focus' : 'dim'))
    step(5, `${a === 1 ? 'Dynamic programming: solve every amount once, from small to large. ' : ''}Amount ${a}: take coin ${s.last[a]}, then ${a - s.last[a]} is left, which needs ${s.least[a - s.last[a]]}. So ${a} needs ${plural(s.least[a], 'coin')}.`)
  }
  done(s.table, s.looks)
  step(6, `It finds ${sum(s.table)}, the best answer. It looked at ${plural(coins.length, 'coin')} for each of ${plural(amount, 'amount')}: ${s.looks} looks. No amount is solved twice.`)
  now = 3
  s.found.forEach((f, i) => {
    show('best way so far', f)
    step(7, i ? `It goes back and tries other coins. It finds a better way: ${sum(f)}, with ${plural(f.length, 'coin')}.` : `Backtracking: try a coin, go on, and go back if it does not work out. The first way that it finds is ${sum(f)}, with ${plural(f.length, 'coin')}.`)
  })
  done(s.found.at(-1)!, s.tried)
  step(8, `It has seen every way that could be better, so ${sum(s.found.at(-1)!)} is the best answer. That took ${plural(s.tried, 'try').replace('trys', 'tries')}. ${s.stopped ? `It gave up early ${s.stopped === 1 ? 'once' : `${s.stopped} times`}, because the way was already too long.` : ''}`.trim())
  now = -1
  row = null
  step(9, `Greedy is the quickest, but it can be wrong. Dynamic programming is always right, and its work grows slowly. The other two are right, but their work can explode.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const out: Shape[] = []
  const foot = 56
  const narrow = box.w < 480
  const w = Math.min(box.w - 8, 700)
  const left = (box.w - w) / 2
  const h = Math.min(58, (box.h - foot) / 4)
  const right = narrow ? 86 : 150
  const name = narrow ? 0 : 170
  s.ways.forEach((way, k) => {
    const y = 2 + (k + 0.5) * h
    const lit = k === s.now
    out.push({ id: `c${k}`, kind: 'box', x: box.w / 2, y, w, h: h - 5, r: 7, tone: lit ? 'look' : 'line', hollow: true, width: lit ? 3 : 1.5 })
    const size = narrow ? 12.5 : 14.5
    const wide = way.name.length * size * 0.54
    out.push({ id: `n${k}`, kind: 'text', x: left + 10 + wide / 2, y: narrow ? y - h * 0.2 : y, tone: 'ink', text: way.name, size })
    if (!way.used) return
    const room = w - right - name - 16
    const r = Math.min(narrow ? h * 0.17 : h * 0.3, 15, room / way.used.length / 2.2)
    way.used.forEach((c, i) => out.push({ id: `d${k}:${i}`, kind: 'dot', x: left + 12 + name + r + i * r * 2.2, y: narrow ? y + h * 0.2 : y, r, tone: way.best ? 'done' : 'red', text: String(c), size: r * (c > 9 ? 1 : 1.2) }))
    const x = left + w - right / 2 - 4
    const [a, b] = [`${way.work.toLocaleString('en-GB')} ${way.work === 1 ? (way.word === 'tries' ? 'try' : way.word.slice(0, -1)) : way.word}`, way.best ? 'best answer' : 'not the best']
    out.push({ id: `a${k}`, kind: 'text', x, y: y - h * 0.18, tone: 'ink', text: a, size: Math.min(13.5, h * 0.36, right / (a.length * 0.56)) }, { id: `b${k}`, kind: 'text', x, y: y + h * 0.2, tone: 'soft', text: b, size: Math.min(12.5, h * 0.34) })
  })
  if (s.row) out.push(...drawRows([s.row], { x: left - 4, y: box.h - foot + 2, w: w + 8, h: foot - 2 }))
  return out
}

const topic: Topic<Pay, State> = {
  slug: 'design-strategies-compared-divide-and-conquer-greedy-dynamic-programming-backtracking',
  title: 'Design strategies compared',
  input: { kind: 'text', min: 1, max: 15, phoneMax: 10 },
  text: {
    fields: ['Coins', 'Amount'],
    samples: [['1 3 4', '6'], ['1 5 8', '10'], ['1 2 5', '9'], ['1 4 5', '8'], ['1 6 7', '10']],
    read([text, sum], max) {
      const coins = parseNumbers(text, 1, 4)
      if (typeof coins === 'string') return coins
      if (new Set(coins).size < coins.length) return 'Write each coin only once.'
      if (!coins.includes(1)) return 'Coin 1 must be there. Otherwise some amounts cannot be paid.'
      if (!/^\s*\d+\s*$/.test(sum) || Number(sum) < 1 || Number(sum) > max) return `Choose an amount from 1 to ${max}.`
      return { coins: [...coins].sort((a, b) => a - b), amount: Number(sum) }
    },
    show: ({ coins, amount }) => [coins.join(' '), String(amount)],
    size: ({ amount }) => amount,
  },
  start: { coins: [1, 3, 4], amount: 6 },
  legend: [['look', 'At work now'], ['done', 'Best answer'], ['red', 'Not the best']],
  pseudo: [
    'fewest coins for an amount, four ways',
    'divide and conquer: try every cut in two,',
    '  solve both parts, join the best ones',
    'greedy: take the largest coin that fits,',
    '  again and again, never go back',
    'dynamic programming: solve 1, 2, 3, …',
    '  and look up the smaller amounts',
    'backtracking: try a coin, go on, go back,',
    '  give up when a way is too long',
    'compare the coins and the work',
  ],
  tall: true,
  run,
  draw,
}
export default topic

import type { Tone, Topic } from '../../engine/types.ts'
import { names } from '../../engine/network.ts'
import { pickInt, shuffle } from '../../engine/random.ts'
import { plural, recorder } from '../../engine/record.ts'
import { drawSheet, type Sheet } from '../../engine/table.ts'

const all = (sets: number[][]) => [...new Set(sets.flat())].sort((a, b) => a - b)
/** The fewest sets that hold everything, by trying all groups. */
function fewest(sets: number[][]) {
  const goal = all(sets).length
  let best = sets.map((_, i) => i)
  for (let group = 1; group < 1 << sets.length; group++) {
    const chosen = sets.map((_, i) => i).filter(i => group & (1 << i))
    if (chosen.length < best.length && new Set(chosen.flatMap(i => sets[i])).size === goal) best = chosen
  }
  return best
}

function run(sets: number[][]) {
  const goal = all(sets)
  const name = (i: number) => `S${i + 1}`
  const covered = new Set<number>()
  const chosen: number[] = []
  let now = -1
  let best: number[] = []
  const fresh = (i: number) => sets[i].filter(v => !covered.has(v))
  const { step, counts, frames } = recorder(['Sets chosen', 'Numbers covered'], (): Sheet => ({
    grid: {
      name: 'which set holds which number', most: [46, 32], rows: sets.map((_, i) => name(i)), cols: goal.map(String),
      cells: sets.map((s, i) => goal.map(v => {
        const tone: Tone = best.length ? (best.includes(i) ? 'red' : 'dim') : i === now && !covered.has(v) ? 'look' : chosen.includes(i) ? 'done' : covered.has(v) ? 'dim' : 'idle'
        return s.includes(v) ? { text: '●', tone } : { text: '', open: true }
      })),
      at: now >= 0 ? [now, -1] : undefined,
    },
    rows: [
      { name: 'new numbers in each set', room: sets.length, chars: 5, items: covered.size === goal.length ? [] : sets.map((_, i) => ({ id: `n${i}`, text: `${name(i)}: ${fresh(i).length}`, tone: i === now ? 'look' : chosen.includes(i) ? 'done' : 'idle' })) },
      { name: best.length ? 'fewest sets' : 'chosen', room: sets.length, chars: 2, items: (best.length ? best : chosen).map(i => ({ id: `c${i}`, text: name(i), tone: best.length ? 'red' : 'done' })) },
    ],
  }))
  step(1, `We need all numbers from the ${plural(goal.length, 'column')}, and we can only take whole sets. Which sets do we take, so that we need as few as possible?`)
  while (covered.size < goal.length) {
    now = sets.reduce((b, _, i) => (fresh(i).length > fresh(b).length ? i : b), 0)
    const list = fresh(now)
    const ties = sets.filter((_, i) => i !== now && fresh(i).length === list.length).length
    step(3, `${name(now)} has the most new numbers: ${list.length}, namely ${names(list.map(String))}.${ties ? ` ${ties === 1 ? 'Another set has' : 'Others have'} just as many, so take the first one.` : ''}`)
    chosen.push(now)
    for (const v of list) covered.add(v)
    counts['Sets chosen']++
    counts['Numbers covered'] = covered.size
    const left = goal.length - covered.size
    now = -1
    step(4, `Take it. ${left ? `${left === 1 ? 'One number is' : `${left} numbers are`} still missing: ${names(goal.filter(v => !covered.has(v)).map(String))}. Count the new numbers in each set again.` : 'Now every number is covered, so we are ready.'}`)
  }
  const right = fewest(sets)
  step(5, `The greedy choice needs ${plural(chosen.length, 'set')}: ${names(chosen.map(name))}. It was quick, because no choice was ever taken back.`)
  if (right.length < chosen.length) {
    best = right
    step(5, `But fewer are possible. Trying all groups finds ${plural(right.length, 'set')}: ${names(right.map(name))}. The largest first choice was not the best one.`)
  } else step(5, `Trying all groups shows that ${right.length === 1 ? 'one set is' : `${right.length} sets are`} really needed. So this time the greedy choice is as good as possible.`)
  return frames
}

const topic: Topic<number[][], Sheet> = {
  slug: 'set-cover-greedy-approximation',
  title: 'Set cover, greedy',
  input: { kind: 'text', min: 1, max: 8, phoneMax: 6 },
  text: {
    fields: ['Sets: 1 2 3 / next set'],
    samples: [
      ['1 2 3 / 4 5 6 / 1 2 4 5 / 3 4'],
      ['1 2 3 4 / 5 6 7 8 / 2 3 4 5 6 7 / 1 8'],
      ['1 2 3 / 2 4 / 3 4 / 4 5'],
      ['1 2 / 3 4 / 5 6 / 1 3 5 / 2 4 6'],
      ['1 2 3 4 5 / 6 7 8 9 10 / 1 6 / 2 7 / 3 8 / 4 5 9 10'],
      ['1 4 7 / 1 4 / 4 5 7 / 3 5 6 / 2 3 6 7 / 2 7 / 8 9 / 1 9'],
    ],
    read([text], max) {
      const sets = text.split('/').map(s => s.trim().split(/[\s,]+/).filter(Boolean))
      if (sets.length > max) return `Enter up to ${max} sets, with a / between them. You have ${sets.length}.`
      const empty = sets.findIndex(s => !s.length)
      if (empty >= 0) return `Set ${empty + 1} is empty. Write its numbers, such as 1 2 3.`
      const bad = sets.flat().find(v => !/^\d{1,2}$/.test(v) || Number(v) < 1)
      if (bad !== undefined) return `“${bad.slice(0, 12)}” will not work. Use whole numbers from 1 to 99.`
      const list = sets.map(s => [...new Set(s.map(Number))].sort((a, b) => a - b))
      const many = all(list).length
      return many > 10 ? `Use up to 10 different numbers. You have ${many}.` : list
    },
    show: sets => [sets.map(s => s.join(' ')).join(' / ')],
    make(n) {
      const top = Math.min(10, n + 3)
      return Array.from({ length: n }, () => shuffle(Array.from({ length: top }, (_, i) => i + 1)).slice(0, pickInt(2, 4)).sort((a, b) => a - b))
    },
    size: sets => sets.length,
  },
  start: [[1, 2, 3], [4, 5, 6], [1, 2, 4, 5], [3, 4]],
  legend: [['look', 'Most new numbers'], ['done', 'Chosen'], ['dim', 'Covered'], ['red', 'Fewest sets']],
  pseudo: [
    'setCover(sets)',
    '  missing = all numbers in the sets',
    '  while missing is not empty',
    '    S = set with the most missing numbers',
    '    take S, and remove its numbers',
    '  return the sets taken',
  ],
  tall: true,
  run,
  draw: drawSheet,
}
export default topic

import type { Tone, Topic } from '../../engine/types.ts'
import { type Board, type Boards, drawBoards } from '../../engine/boards.ts'
import { fromSeed, pickInt, readSeed, SEED, shuffle } from '../../engine/random.ts'
import { nth, plural, recorder } from '../../engine/record.ts'

export interface Game { boxes: number[]; tries: number; seed: number }
const GAMES = 1000

function run({ boxes, tries, seed }: Game) {
  const rnd = fromSeed(seed)
  const n = boxes.length
  const prizes = boxes.filter(b => b).length
  const open = () => pickInt(0, n - 1, rnd)
  const seen = [new Set<number>(), new Set<number>()]
  const now = [-1, -1]
  const over = [false, false]
  let table: string[][] | null = null
  const { step, counts, frames } = recorder(['Las Vegas picks', 'Monte Carlo picks'], (): Boards => {
    const line = (k: number, title: string): Board => ({
      id: `g${k}`, title,
      cells: [boxes.map((b, i) => (seen[k].has(i) || i === now[k]
        ? { text: b ? '1' : '0', tone: (i !== now[k] ? 'dim' : over[k] ? (b ? 'done' : 'red') : 'look') as Tone }
        : { text: '?', tone: 'idle' }))],
    })
    return { ways: [[
      [line(0, 'Las Vegas: open until you win')],
      [line(1, `Monte Carlo: stop after ${plural(tries, 'pick')}`)],
      ...(table ? [[{ id: 't', title: `${GAMES} games of each`, rows: ['Las Vegas', 'Monte Carlo'], cols: ['won', 'average', 'most'], cells: table.map((r, k) => r.map((text, c) => ({ text, tone: (c === 0 ? (text === String(GAMES) ? 'done' : 'red') : c === 2 && !k ? 'look' : 'dim') as Tone }))) } satisfies Board]] : []),
    ]] }
  })
  step(0, `${n} boxes, and ${prizes === n ? 'all of them hold' : prizes === 1 ? 'one of them holds' : `${prizes} of them hold`} a prize. Nobody knows which. Two programs look for a prize by opening boxes at random. They may even open the same box twice.`)
  for (let won = false; !won;) {
    const i = open()
    won = boxes[i] > 0
    counts['Las Vegas picks']++
    now[0] = i
    over[0] = won
    const k = counts['Las Vegas picks']
    // A very unlucky run would take many steps that all look the same.
    if (won || k < 9) step(won ? 3 : 1, `Las Vegas, ${nth(k)} pick: box ${i + 1}${won ? ` holds a prize. It stops only now, so its answer is always right. Nobody knew before how long it takes.` : ` is empty${seen[0].has(i) ? ' again' : ''}. Go on.`}`)
    seen[0].add(i)
  }
  let found = false
  for (let k = 1; k <= tries && !found; k++) {
    const i = open()
    found = boxes[i] > 0
    counts['Monte Carlo picks']++
    now[1] = i
    over[1] = found || k === tries
    step(found ? 7 : k === tries ? 8 : 6, `Monte Carlo, ${nth(k)} of ${plural(tries, 'pick')}: box ${i + 1}${found ? ' holds a prize. Lucky.' : k === tries ? ' is empty. Its time is up, so it says “nothing found”. That is wrong, but it was fast.' : ` is empty${seen[1].has(i) ? ' again' : ''}.`}`)
    seen[1].add(i)
  }
  const [first, second] = [{ all: 0, most: 0 }, { all: 0, won: 0, most: 0 }]
  for (let g = 0; g < GAMES; g++) {
    let k = 1
    while (!boxes[open()]) k++
    first.all += k
    first.most = Math.max(first.most, k)
    let won = false
    for (k = 0; k < tries && !won; k++) won = boxes[open()] > 0
    second.all += k
    second.won += won ? 1 : 0
    second.most = Math.max(second.most, k)
  }
  const mean = (sum: number) => (sum / GAMES).toFixed(1)
  table = [[String(GAMES), mean(first.all), String(first.most)], [String(second.won), mean(second.all), String(second.most)]]
  const miss = (1 - prizes / n) ** tries
  step(2, `Play ${GAMES} games of each. Las Vegas always won, but one game took ${plural(first.most, 'pick')}. On average, expect ${n} / ${prizes} = ${(n / prizes).toFixed(1)}.`)
  step(8, `Monte Carlo never took more than ${plural(tries, 'pick')}, but it won only ${second.won} games. ${miss ? `Each pick misses with chance ${n - prizes}/${n}, so ${tries === 1 ? 'it fails' : tries === 2 ? 'both miss' : `all ${tries} miss`} in about ${(miss * 100).toFixed(1)} % of the games. More picks help.` : 'Here every box holds a prize, so it cannot miss.'}`.replace('won only 1000 games', 'won all games, too'))
  return frames
}

const topic: Topic<Game, Boards> = {
  slug: 'las-vegas-and-monte-carlo-compared',
  title: 'Las Vegas and Monte Carlo',
  input: { kind: 'text', min: 2, max: 14, phoneMax: 10 },
  text: {
    fields: ['Boxes: 1 is a prize', 'Picks', 'Seed'],
    samples: [['0 1 0 0 1 0 0 1', '2', '4'], ['1 0 1 0 1 0 1 0', '3', '8'], ['0 0 0 0 0 0 0 0 0 1', '4', '2'], ['1 1 0 1 1 1', '1', '5'], ['0 0 1 0 0 0 1 0 0 0 0 1 0 0', '5', '9']],
    read([text, picks, luck], max) {
      const boxes = text.split(/[\s,]+/).filter(Boolean)
      if (boxes.some(b => b !== '0' && b !== '1')) return 'Write 1 for a box with a prize and 0 for an empty box, such as 0 1 0 0 1.'
      if (boxes.length < 2 || boxes.length > max) return `Enter 2 to ${max} boxes. You have ${boxes.length}.`
      if (!boxes.includes('1')) return 'Put a prize into at least one box. Without one, Las Vegas would search forever.'
      if (!/^\s*[1-6]\s*$/.test(picks)) return 'Give Monte Carlo 1 to 6 picks.'
      return readSeed(luck) ? { boxes: boxes.map(Number), tries: Number(picks), seed: readSeed(luck) } : SEED
    },
    show: ({ boxes, tries, seed }) => [boxes.join(' '), String(tries), String(seed)],
    make(n) {
      const prizes = pickInt(1, Math.ceil(n / 2))
      return { boxes: shuffle(Array.from({ length: n }, (_, i) => (i < prizes ? 1 : 0))), tries: pickInt(1, 4), seed: pickInt(1, 999) }
    },
    size: ({ boxes }) => boxes.length,
  },
  start: { boxes: [0, 1, 0, 0, 1, 0, 0, 1], tries: 2, seed: 4 },
  legend: [['idle', 'Closed'], ['look', 'Just opened'], ['done', 'Prize'], ['red', 'Wrong answer']],
  pseudo: [
    'lasVegas(boxes)',
    '  repeat: open a random box',
    '  until it holds a prize',
    '  return this box   // always right',
    '',
    'monteCarlo(boxes, k)',
    '  repeat k times: open a random box',
    '    if it holds a prize, return this box',
    '  return "nothing found"   // maybe wrong',
  ],
  tall: true,
  run,
  draw: (s, box) => drawBoards(s, box),
}
export default topic

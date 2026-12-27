import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { recorder } from '../../engine/record.ts'

type Place = 'P' | 'NP' | 'complete' | 'hard'
interface Problem { name: string; place: Place; ask: string; check: string; solve: string; all: string }
const notHard = 'Probably not. If every problem in NP could be turned into this quick one, then all of NP would be quick to solve.'
const noProof = 'Nobody has shown that, and most experts do not believe it.'
const problems: Problem[] = [
  { name: 'Shortest path', place: 'P', ask: 'Is there a way from S to T with length 20 or less?', check: 'Yes. Somebody shows a way, and we add up its edges.', solve: 'Yes. Dijkstra’s algorithm finds the shortest way quickly, even on large maps.', all: notHard },
  { name: 'Is n prime?', place: 'P', ask: 'Is the number n a prime number?', check: 'Yes. We can even find the answer quickly by ourselves.', solve: 'Yes. A quick method that is always right is known since 2002. Miller-Rabin is even faster.', all: notHard },
  { name: '2-SAT', place: 'P', ask: 'Can a formula with two literals in each clause become true?', check: 'Yes. Put in the values, and read the formula once.', solve: 'Yes. Draw the clauses as arrows, and look for strongly connected components.', all: notHard },
  { name: 'Factoring', place: 'NP', ask: 'Does n have a divisor from 2 to k?', check: 'Yes. Somebody names the divisor, and one division is enough.', solve: 'Nobody knows. No quick method for normal computers was ever found. Many secret keys rely on that.', all: noProof },
  { name: 'Graph isomorphism', place: 'NP', ask: 'Are two graphs the same, if we may rename the nodes?', check: 'Yes. Somebody shows the new names, and we compare all edges.', solve: 'Nobody knows. A method from 2015 is almost quick, but not quite.', all: noProof },
  { name: '3-SAT', place: 'complete', ask: 'Can a formula with three literals in each clause become true?', check: 'Yes. Put in the values, and read the formula once.', solve: 'No quick way is known. In the worst case, all methods so far take exponential time.', all: 'Yes. Cook and Levin showed that every problem in NP can be written as a formula, and later 3 literals were enough.' },
  { name: 'Clique', place: 'complete', ask: 'Are there k people who all know each other?', check: 'Yes. Somebody names the k people, and we ask every pair.', solve: 'No quick way is known, only trying a huge number of groups.', all: 'Yes. 3-SAT can be turned into Clique quickly. So Clique is at least as hard as 3-SAT.' },
  { name: 'Vertex cover', place: 'complete', ask: 'Can k nodes touch all edges of a graph?', check: 'Yes. Somebody names the k nodes, and we look at each edge once.', solve: 'No quick way is known for large k.', all: 'Yes. Clique can be turned into Vertex cover quickly, and Clique is hard.' },
  { name: 'Hamiltonian cycle', place: 'complete', ask: 'Is there a round trip that visits each node exactly once?', check: 'Yes. Somebody shows the round trip, and we follow it once.', solve: 'No quick way is known, only trying a huge number of ways.', all: 'Yes. Vertex cover can be turned into it quickly, and Vertex cover is hard.' },
  { name: 'Subset sum', place: 'complete', ask: 'Can some of these numbers add up to exactly k?', check: 'Yes. Somebody names the numbers, and we add them once.', solve: 'No quick way is known if the numbers have many digits.', all: 'Yes. 3-SAT can be turned into Subset sum quickly.' },
  { name: 'Tour up to k?', place: 'complete', ask: 'Is there a round trip through all towns with length k or less?', check: 'Yes. Somebody shows the trip, and we add up its roads.', solve: 'No quick way is known, only trying a huge number of trips.', all: 'Yes. Hamiltonian cycle can be turned into it quickly: a road that is missing gets a large length.' },
  { name: 'Shortest tour', place: 'hard', ask: 'Which round trip through all towns is the shortest?', check: 'No. It is not a yes-or-no question. And nobody knows a quick check that no shorter trip exists.', solve: 'No quick way is known.', all: 'Yes. Whoever finds the shortest tour can also answer “Tour up to k?”, and that one is hard already.' },
  { name: 'Halting problem', place: 'hard', ask: 'Does a given program ever stop?', check: 'No. No computer can answer this for all programs, so there cannot be a quick check either.', solve: 'No. Alan Turing showed in 1936 that no program at all can solve it.', all: 'Yes. Write a program that tries all answers and stops at a right one. “Does it stop?” then answers any problem in NP.' },
]
interface State { chosen: number; placed: boolean; lit: string }

function run({ chosen }: { chosen: number }) {
  const { name, place, ask, check, solve, all } = problems[chosen]
  let lit = ''
  let placed = false
  const { step, frames } = recorder([], (): State => ({ chosen, placed, lit }))
  step(0, `Where does “${name}” belong? It asks: ${ask}`)
  lit = 'NP'
  step(1, `Question 1: can a given answer be checked quickly? ${check} ${place === 'hard' ? 'So it is not in NP.' : 'So it is in NP.'}`)
  lit = 'P'
  step(2, `Question 2: can it be solved quickly? ${solve}${place === 'P' ? ' So it is in P.' : ''}`)
  lit = 'hard'
  step(3, `Question 3: can every problem in NP be turned into it quickly? ${all}`)
  lit = place
  placed = true
  if (place === 'P') step(4, `So “${name}” is in P. It is quick to solve, and quick to check too. “Quick” means polynomial time, such as n² or n³ steps.`)
  if (place === 'complete') step(5, `So “${name}” is in NP and NP-hard. That is called NP-complete. A quick method for it would give a quick method for all of NP.`)
  if (place === 'hard') step(6, `So “${name}” is NP-hard, but not in NP. It is at least as hard as everything in NP.`)
  if (place === 'NP') step(7, `So “${name}” is in NP, and nobody knows more. It may lie in P, or outside it.`)
  lit = ''
  step(place === 'P' ? 4 : place === 'complete' ? 5 : place === 'hard' ? 6 : 7, 'Is P the same as NP? Nobody knows. Most experts say no, and this map shows that case. There is a prize of one million dollars for the answer.')
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const wide = box.w > box.h * 1.6
  const high = box.h - 34
  const [W, H] = [box.w, high]
  type Room = { x: number; y: number; w: number; h: number; cols: number }
  const boxOf = (x: number, y: number, x2: number, y2: number, cols = 1): Room => ({ x: x * W, y: y * H, w: (x2 - x) * W, h: (y2 - y) * H, cols })
  // The two large boxes, the box of P, and the room for the problems of each part.
  const [np, hard, p] = wide ? [boxOf(0.01, 0.02, 0.71, 0.9), boxOf(0.47, 0.1, 0.99, 0.99), boxOf(0.03, 0.16, 0.25, 0.84)] : [boxOf(0.01, 0.01, 0.94, 0.7), boxOf(0.06, 0.36, 0.99, 0.99), boxOf(0.03, 0.09, 0.9, 0.23)]
  const rooms: Record<Place, Room> = wide
    ? { P: boxOf(0.035, 0.27, 0.245, 0.82), NP: boxOf(0.265, 0.27, 0.46, 0.7), complete: boxOf(0.48, 0.21, 0.7, 0.89), hard: boxOf(0.72, 0.27, 0.98, 0.7) }
    : { P: boxOf(0.09, 0.1, 0.89, 0.22, 3), NP: boxOf(0.05, 0.245, 0.9, 0.345, 2), complete: boxOf(0.08, 0.44, 0.92, 0.69, 2), hard: boxOf(0.09, 0.81, 0.96, 0.92, 2) }
  const frame = (id: string, a: Room, tone: Tone, on: boolean): Shape[] => [
    { id: `f:${id}`, kind: 'box', x: a.x + a.w / 2, y: a.y + a.h / 2, w: a.w, h: a.h, r: 14, tone, alpha: on ? 0.3 : 0.12 },
    { id: `l:${id}`, kind: 'box', x: a.x + a.w / 2, y: a.y + a.h / 2, w: a.w, h: a.h, r: 14, tone, hollow: true, width: on ? 4 : 2 },
  ]
  const title = (id: string, text: string, x: number, y: number): Shape => ({ id: `t:${id}`, kind: 'text', x: x * W, y: y * H, tone: 'ink', text, size: 14 })
  const out: Shape[] = [
    ...frame('np', np, 'focus', s.lit === 'NP' || s.lit === 'complete'), ...frame('hard', hard, 'red', s.lit === 'hard' || s.lit === 'complete'), ...frame('p', p, 'done', s.lit === 'P'),
    ...(wide ? [title('np', 'NP', 0.36, 0.1), title('hard', 'NP-hard', 0.85, 0.18), title('p', 'P', 0.14, 0.22), title('c', 'NP-complete', 0.59, 0.155)] : [title('np', 'NP', 0.5, 0.048), title('hard', 'NP-hard', 0.5, 0.76), title('p', 'P', 0.06, 0.16), title('c', 'NP-complete', 0.5, 0.4)]),
  ]
  for (const place of ['P', 'NP', 'complete', 'hard'] as const) {
    const room = rooms[place]
    const all = problems.filter(x => x.place === place)
    const lines = Math.ceil(all.length / room.cols)
    const h = Math.min(27, room.h / lines)
    const w = room.w / room.cols
    all.forEach((x, i) => {
      const mine = problems.indexOf(x) === s.chosen
      const at = mine && !s.placed ? { x: W / 2 + 30, y: box.h - 15, w: Math.min(170, W * 0.5), h: 26 } : { x: room.x + ((i % room.cols) + 0.5) * w, y: room.y + (room.h - lines * h) / 2 + (Math.floor(i / room.cols) + 0.5) * h, w: Math.min(170, w - 6), h: h - 3 }
      out.push({ id: `x:${x.name}`, kind: 'box', ...at, r: 5, tone: !mine ? 'sheet' : s.placed ? 'look' : 'move', text: x.name, size: Math.min(13, at.h * 0.62, (at.w - 4) / (x.name.length * 0.54)) })
    })
  }
  if (!s.placed) out.push({ id: 'where', kind: 'text', x: W / 2 - Math.min(170, W * 0.5) / 2 - 6, y: box.h - 15, tone: 'soft', text: 'Where to?', size: 13 })
  return out
}

const topic: Topic<{ chosen: number }, State> = {
  slug: 'p-np-np-hard-and-np-complete',
  title: 'P, NP, NP-hard and NP-complete',
  input: { kind: 'text', min: 1, max: 1, phoneMax: 1 },
  text: {
    fields: [['Problem', problems.map(p => p.name)]],
    samples: ['Shortest path', 'Factoring', 'Halting problem', 'Subset sum', 'Is n prime?', 'Shortest tour'].map(n => [n]),
    read: ([name]) => ({ chosen: Math.max(0, problems.findIndex(p => p.name === name)) }),
    show: ({ chosen }) => [problems[chosen].name],
  },
  start: { chosen: problems.findIndex(p => p.name === 'Clique') },
  legend: [['done', 'P'], ['focus', 'NP'], ['red', 'NP-hard'], ['look', 'Your problem']],
  pseudo: [
    'place(problem)',
    '  inNP = an answer can be checked quickly',
    '  inP = it can be solved quickly',
    '  hard = every NP problem turns into it',
    '  if inP, return "P"',
    '  if inNP and hard, return "NP-complete"',
    '  if hard, return "NP-hard, not in NP"',
    '  return "in NP, nobody knows more"',
  ],
  tall: true,
  run,
  draw,
}
export default topic

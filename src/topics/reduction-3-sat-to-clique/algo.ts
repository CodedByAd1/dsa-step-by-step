import type { Tone, Topic } from '../../engine/types.ts'
import { type Clause, not, randomClauses, readClauses, shown, spoken, variables, writeClauses } from '../../engine/formula.ts'
import { drawNetwork, type Net, type NetEdge, type NetNode, names } from '../../engine/network.ts'
import { plural, recorder } from '../../engine/record.ts'

/** One node for each literal. The nodes of a clause stand together. */
interface Spot extends NetNode { clause: number; lit: string }
function places(clauses: Clause[]): Spot[] {
  const sides: ((t: number) => [number, number])[] = clauses.length < 3
    ? [t => [0.12, t], t => [0.88, t]]
    : clauses.length < 4 ? [t => [0.02, 0.36 + t * 0.64], t => [0.2 + t * 0.6, 0], t => [0.98, 0.36 + t * 0.64]]
    : [t => [0, 0.2 + t * 0.6], t => [0.22 + t * 0.56, 0], t => [1, 0.2 + t * 0.6], t => [0.22 + t * 0.56, 1]]
  return clauses.flatMap((c, i) => c.map((lit, k): Spot => {
    const [x, y] = sides[i](c.length < 2 ? 0.5 : k / (c.length - 1))
    return { id: `${i + 1}${lit}`, label: shown(lit), x, y, tone: 'idle', clause: i, lit }
  }))
}

function run(clauses: Clause[]) {
  const spots = places(clauses)
  const k = clauses.length
  const edges: [Spot, Spot][] = []
  let shownTo = -1
  let pair: number[] = []
  let clique: Spot[] = []
  let over = false
  let failed = false
  let settings: string[] = []
  const { step, counts, frames } = recorder(['Nodes', 'Edges', 'Groups checked'], (): Net => ({
    directed: false,
    nodes: spots.filter(s => s.clause <= shownTo).map(({ id, label, x, y, clause }) => ({ id, label, x, y, tone: clique.some(c => c.id === id) ? 'done' : failed ? 'dim' : pair.includes(clause) || (!pair.length && clause === shownTo && !counts.Edges && !over) ? 'look' : 'idle' })),
    edges: edges.map(([a, b]): NetEdge => ({ a: a.id, b: b.id, tone: (clique.includes(a) && clique.includes(b) ? 'done' : pair.includes(a.clause) && pair.includes(b.clause) ? 'look' : null) as Tone | null })),
    rows: [
      { name: 'clauses', room: k, chars: 9, items: clauses.map((c, i) => ({ id: `c${i}`, text: c.map(shown).join(' '), tone: over ? (failed ? 'red' : 'done') : i === shownTo || pair.includes(i) ? 'look' : 'idle' })) },
      { name: 'true literals', room: variables(clauses).length, chars: 2, items: settings.map(l => ({ id: `s${l}`, text: shown(l), tone: 'done' })) },
    ],
  }))
  step(0, `Can this formula become true? We turn the question into another one: does a graph have ${plural(k, 'node')} that are all joined? Such a group is called a clique.`)
  clauses.forEach((c, i) => {
    shownTo = i
    counts.Nodes += c.length
    step(1, `Clause ${i + 1} is ${spoken(c)}. Draw one node for each of its literals. They stand side by side, and are never joined to each other.`)
  })
  shownTo = k
  for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) {
    pair = [i, j]
    const clash: string[] = []
    for (const a of spots) for (const b of spots) if (a.clause === i && b.clause === j) {
      if (a.lit === not(b.lit)) clash.push(`${a.label} and ${b.label}`)
      else edges.push([a, b])
    }
    counts.Edges = edges.length
    step(5, `Clauses ${i + 1} and ${j + 1}: join every two literals that can be true together. ${clash.length ? `But not ${clash.join(', or ')}: they are opposites.` : 'Here no two are opposites, so join all of them.'}`)
  }
  pair = []
  // Take one node of each clause, and see whether all of them are joined.
  const joined = (a: Spot, b: Spot) => edges.some(([p, q]) => (p === a && q === b) || (p === b && q === a))
  const search = (i: number, chosen: Spot[]): Spot[] | null => {
    if (i === k) {
      counts['Groups checked']++
      return chosen.every((a, x) => chosen.slice(0, x).every(b => joined(a, b))) ? chosen : null
    }
    for (const s of spots) if (s.clause === i) {
      const hit = search(i + 1, [...chosen, s])
      if (hit) return hit
    }
    return null
  }
  const hit = search(0, [])
  if (!hit) {
    over = failed = true
    step(8, `We took one node from each clause in all ${counts['Groups checked']} ways. In each group, two nodes are not joined. So there is no clique of size ${k}, and the formula can never become true.`)
    return frames
  }
  clique = hit
  step(6, `Here is a clique: ${plural(k, 'node')}, one from each clause, and ${k < 3 ? 'they are joined' : 'every two of them are joined'}. We found it as group number ${counts['Groups checked']}.`)
  settings = [...new Set(hit.map(s => s.lit))].sort((a, b) => (a.replace('-', '') < b.replace('-', '') ? -1 : 1))
  over = true
  const free = variables(clauses).filter(v => !settings.includes(v) && !settings.includes(not(v)))
  step(7, `Make these literals true: ${names(settings.map(shown))}. No two are opposites, because opposites are never joined. ${free.length ? `${names(free)} can be anything. ` : ''}Now each clause has a true literal.`)
  step(7, `So the formula can become true exactly when the graph has a clique of size ${k}. Drawing the graph is quick. So a quick method for cliques would solve 3-SAT quickly, too.`)
  return frames
}

const topic: Topic<Clause[], Net> = {
  slug: 'reduction-3-sat-to-clique',
  title: '3-SAT to Clique',
  input: { kind: 'text', min: 2, max: 4, phoneMax: 4 },
  text: {
    fields: ['2 to 4 clauses, with - for “not”'],
    samples: [
      ['A B -C / -A B C / A -B C'],
      ['A B / -A B / A -B / -A -B'],
      ['A B C / -A -B -C'],
      ['A -B C / -A B D / -C -D B / -A -B -C'],
    ],
    read: ([text], max) => readClauses(text, 2, max, 4),
    show: clauses => [writeClauses(clauses)],
    make: n => randomClauses(n, 3, 3),
    size: clauses => clauses.length,
  },
  start: [['A', '-B', '-C'], ['-A', 'B', 'C'], ['A', 'B', 'C']],
  legend: [['look', 'New'], ['done', 'Clique'], ['red', 'Impossible']],
  pseudo: [
    'satisfiable(formula with k clauses)',
    '  draw a node for each literal',
    '  for every two nodes u and v',
    '    if they are in different clauses',
    '    and not opposites, such as A and ¬A',
    '      join u and v',
    '  if k nodes are all joined',
    '    make these k literals true',
    '  else the formula is never true',
  ],
  tall: true,
  run,
  draw: drawNetwork,
}
export default topic

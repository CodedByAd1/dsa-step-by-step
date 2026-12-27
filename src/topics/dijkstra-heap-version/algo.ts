import type { Topic } from '../../engine/types.ts'
import { drawn, type GraphInput } from '../../engine/graphs.ts'
import { far, film, names, near, type Net, network, tapStart } from '../../engine/network.ts'

function run(g: GraphInput) {
  const adj = near(g)
  const dist = new Map([[g.start, 0]])
  /** The edge by which each node was reached. */
  const via = new Map<string, number>()
  const finished = new Set<string>()
  // The picture shows the entries in order. A sorted list gives the same answers as a heap.
  const heap: { serial: number; d: number; id: string }[] = []
  let serial = 0
  let taken: typeof heap[number] | null = null
  let fresh = -1
  let u = ''
  let v = ''
  let edge = -1
  let improved = false
  const { step, counts, frames } = film(g, ['Edges checked', 'Heap operations'], () => ({
    node: id => ({ tone: id === u ? 'focus' : id === v ? (improved ? 'move' : 'look') : finished.has(id) ? 'done' : 'idle', tag: far(dist.get(id)) }),
    edge: (_a, _b, i) => ({ tone: i === edge ? 'look' : [...via.values()].includes(i) ? 'done' : null, text: String(g.edges[i][2]) }),
    rows: [{ name: 'Heap, smallest first', items: [...(taken ? [taken] : []), ...heap].map(e => ({ id: `h${e.serial}`, text: `${e.id} ${e.d}`, tone: e === taken ? 'focus' : e.serial === fresh ? 'move' : 'idle' })), room: Math.min(8, g.edges.length + 1), chars: 4 }],
  }))
  function push(id: string, d: number) {
    fresh = serial
    heap.push({ serial: serial++, d, id })
    heap.sort((p, q) => p.d - q.d || (p.id < q.id ? -1 : 1))
    counts['Heap operations']++
  }

  step(2, `Start at ${g.start}. Its distance is 0. Every other distance is unknown, shown as ∞.`)
  push(g.start, 0)
  step(3, `Put ${g.start} into the heap. The heap always hands back the entry with the smallest distance.`)
  while (heap.length) {
    fresh = -1
    taken = heap.shift()!
    counts['Heap operations']++
    const { id, d } = taken
    u = id
    if (finished.has(u)) step(6, `Take out ${u} with distance ${d}. ${u} is already finished with a shorter distance, so skip this old entry.`)
    else {
      finished.add(u)
      step(7, `Take out ${u}, the closest one, at distance ${d}. No shorter path to ${u} is possible, so ${u} is finished.`)
      for (const { to, w, i } of adj.get(u)!) {
        v = to
        edge = i
        improved = false
        fresh = -1
        counts['Edges checked']++
        const old = dist.get(to)
        const next = d + w
        const cost = `Going to ${to} through ${u} costs ${d} + ${w} = ${next}.`
        if (old === undefined || next < old) {
          step(9, `${cost} That is ${old === undefined ? 'the first path we have found' : `shorter than ${old}`}.`)
          dist.set(to, next)
          via.set(to, i)
          improved = true
          push(to, next)
          step(11, `Write down ${next} for ${to} and put it into the heap.`)
        } else step(9, `${cost} That is not shorter than ${old}, so nothing changes.`)
      }
    }
    taken = null
    u = v = ''
    edge = -1
  }
  const lost = g.nodes.filter(n => !finished.has(n.id)).map(n => n.id)
  step(4, `The heap is empty, so we are done. The green lines are the shortest paths from ${g.start}.${lost.length ? ` There is no path to ${names(lost)}.` : ''}`)
  return frames
}

const topic: Topic<GraphInput, Net> = {
  ...network,
  ...tapStart,
  slug: 'dijkstra-heap-version',
  title: 'Dijkstra’s shortest paths',
  graph: { number: 'length', ends: ['Start from'] },
  start: drawn('A 4 45, B 30 6, C 32 90, D 50 48, E 72 4, F 74 92, G 97 46', 'A B 7, A C 3, B D 2, C D 2, B E 6, C F 8, D E 8, D F 4, E G 1, F G 5'),
  legend: [['focus', 'Taken from the heap'], ['look', 'Edge being checked'], ['move', 'Distance just improved'], ['done', 'Finished']],
  pseudo: [
    'dijkstra(graph, start)',
    '  distance of every node = infinity',
    '  distance of start = 0',
    '  add (0, start) to the heap',
    '  while the heap is not empty',
    '    take out (d, u), the smallest entry',
    '    if u is finished, skip it',
    '    mark u as finished',
    '    for each edge from u to v of length w',
    '      if d + w < distance of v',
    '        distance of v = d + w',
    '        add (d + w, v) to the heap',
  ],
  run,
}
export default topic

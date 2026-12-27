// Runs every graph animation on many random graphs and checks it against a separate, simpler method.
import test from 'node:test'
import assert from 'node:assert/strict'
import { type GraphInput, randomGraph, readGraph, writeGraph } from '../src/engine/graphs.ts'
import type { Net } from '../src/engine/network.ts'
import { pickInt } from '../src/engine/random.ts'
import { pseudoOf } from '../src/engine/record.ts'
import type { Frame, Topic } from '../src/engine/types.ts'
import { topics } from '../src/data/registry.ts'
import { checkSteps, seeded, some } from './check.ts'

const load = async (slug: string): Promise<Topic<GraphInput, Net>> => (await import(`../src/topics/${slug}/algo.ts`)).default
const phone = [{ w: 328, h: 300 }]
const laptop = [{ w: 812, h: 255 }, { w: 560, h: 230 }]
const compared = [{ w: 606, h: 170 }, { w: 421, h: 145 }, { w: 328, h: 165 }]

/** Runs the topic on random graphs like the ones its page offers, and on graphs that are cut apart or have loops where none belong. */
async function each(slug: string, times: number, check: (g: GraphInput, frames: Frame<Net>[]) => void) {
  const topic = await load(slug)
  const rnd = seeded(slug.length * 97 + times)
  const kind = topic.graph!
  const { min, max, phoneMax } = topic.input
  for (let t = 0; t <= times; t++) {
    const directed = kind.directed === 'choice' ? t % 2 === 0 : !!kind.directed
    const g = t ? randomGraph(kind, pickInt(min, max, rnd), directed, rnd) : topic.start
    if (t % 6 === 1) g.edges = g.edges.filter(() => rnd() < 0.7)
    if (t % 6 === 2 && kind.shape === 'ordered') g.edges = g.edges.map(([a, b, w]) => (rnd() < 0.3 ? [b, a, w] : [a, b, w]))
    if (!g.edges.length) continue
    if (kind.ends && kind.shape !== 'flow' && t) {
      g.start = g.nodes[pickInt(0, g.nodes.length - 1, rnd)].id
      if (g.end === g.start) g.end = g.nodes.find(n => n.id !== g.start)!.id
    }
    const before = JSON.stringify(g)
    const frames = topic.run(g)
    assert.equal(JSON.stringify(g), before, `${slug} changes its input`)
    check(g, frames)
    // The longest sentence the box has to hold.
    for (const f of frames) assert.ok(f.note.length <= 330, `${slug}: ${f.note.length} letters: ${f.note}`)
    checkSteps(topic, some(frames), [...(g.nodes.length <= phoneMax ? [...phone, ...compared] : []), ...laptop], pseudoOf(topic, g))
  }
}

/** Shortest distances between all nodes, by trying every edge again and again. Null with a negative cycle. */
function distances(g: GraphInput, length = (w: number) => w) {
  const ids = g.nodes.map(n => n.id)
  const all = new Map(ids.map(s => [s, new Map(ids.map(id => [id, id === s ? 0 : Infinity]))]))
  for (const d of all.values()) for (let round = 0; ; round++) {
    let changed = false
    for (const [a, b, w] of g.edges) for (const [p, q] of g.directed ? [[a, b]] : [[a, b], [b, a]]) {
      if (d.get(p)! + length(w) < d.get(q)!) { d.set(q, d.get(p)! + length(w)); changed = true }
    }
    if (!changed) break
    if (round > ids.length) return null
  }
  return all
}
const steps = (g: GraphInput) => distances(g, () => 1)!
const show = (d: number) => (d === Infinity ? '∞' : String(d).replace('-', '−'))
const last = (frames: Frame<Net>[]) => frames.at(-1)!
const node = (s: Net, id: string) => s.nodes.find(n => n.id === id)!
const without = (g: GraphInput, id: string): GraphInput => ({ ...g, nodes: g.nodes.filter(n => n.id !== id), edges: g.edges.filter(e => !e.includes(id)) })
const parts = (g: GraphInput) => { const d = steps({ ...g, directed: false }); return new Set(g.nodes.map(n => g.nodes.find(m => d.get(m.id)!.get(n.id)! < Infinity)!.id)).size }
/** The names in a row of the picture. */
const row = (s: Net, k: number) => s.rows[k].items.map(i => i.text)
const cells = (s: Net) => s.grid!.cells.map(r => r.map(c => c.text))

test('graph terms: degrees, paths and cycles are right', () => each('graph-terms-directed-multigraph-weighted', 150, (g, frames) => {
  assert.equal(frames.length, 12)
  for (const n of g.nodes) assert.equal(node(frames[3].state, n.id).tag, String(g.edges.filter(e => e.includes(n.id)).length))
  const d = steps(g).get(g.start)!
  assert.equal(frames[4].state.edges.filter(e => e.tone).length, Math.max(...[...d.values()].filter(x => x < Infinity)))
  const loop = frames[5].state.edges.filter(e => e.tone)
  assert.equal(loop.length > 0, g.edges.length > g.nodes.length - parts(g), 'finds a cycle exactly when there is one')
  for (const n of g.nodes) assert.ok([0, 2].includes(loop.filter(e => e.a === n.id || e.b === n.id).length))
}))

test('graph representations store every edge', () => each('graph-representations-adjacency-matrix-and-list', 100, (g, frames) => {
  const s = last(frames).state as Net & { lists: string[][] }
  const joined = (a: string, b: string) => g.edges.some(e => (e[0] === a && e[1] === b) || (!g.directed && e[0] === b && e[1] === a))
  g.nodes.forEach((a, r) => {
    assert.deepEqual(cells(s)[r], g.nodes.map(b => (joined(a.id, b.id) ? '1' : '0')))
    assert.deepEqual(s.lists[r].slice().sort(), g.nodes.map(b => b.id).filter(b => joined(a.id, b)))
  })
}))

test('Warshall finds every pair with a path', () => each('path-matrix-warshalls-algorithm', 100, (g, frames) => {
  const d = steps(g)
  const reaches = (a: string, b: string) => g.edges.some(e => e[0] === a && d.get(e[1])!.get(b)! < Infinity)
  assert.deepEqual(cells(last(frames).state), g.nodes.map(a => g.nodes.map(b => (reaches(a.id, b.id) ? '1' : '0'))))
}))

test('breadth-first search numbers the nodes with their fewest steps', () => each('breadth-first-search', 150, (g, frames) => {
  const d = steps(g).get(g.start)!
  const s = last(frames).state
  for (const n of s.nodes) assert.equal(n.tag, d.get(n.id)! < Infinity ? String(d.get(n.id)) : '')
  const levels = row(s, 1).map(id => d.get(id)!)
  assert.deepEqual(levels, levels.slice().sort((a, b) => a - b))
  assert.equal(levels.length, [...d.values()].filter(x => x < Infinity).length)
}))

test('depth-first search visits everything it can, always next to the way it came', () => each('depth-first-search', 150, (g, frames) => {
  const d = steps(g).get(g.start)!
  const s = last(frames).state
  assert.deepEqual(row(s, 1).slice().sort(), g.nodes.map(n => n.id).filter(id => d.get(id)! < Infinity).sort())
  // In a depth-first tree every edge joins a node with one above it. So on each new node, all earlier neighbours are on the stack or finished.
  for (const f of frames) {
    const stack = row(f.state, 0)
    for (let i = 1; i < stack.length; i++) assert.ok(g.edges.some(e => e.includes(stack[i]) && e.includes(stack[i - 1])))
  }
}))

test('connected components are the parts of the graph', () => each('connected-components', 150, (g, frames) => {
  const d = steps(g)
  const s = last(frames).state
  assert.equal(last(frames).counts.Components, parts(g))
  for (const a of s.nodes) for (const b of s.nodes) assert.equal(a.tag === b.tag, d.get(a.id)!.get(b.id)! < Infinity)
}))

const cyclic = (g: GraphInput) => (g.directed ? g.edges.some(([a, b]) => steps(g).get(b)!.get(a)! < Infinity) : g.edges.length > g.nodes.length - parts(g))
test('cycle detection finds a real cycle exactly when there is one', () => each('cycle-detection', 200, (g, frames) => {
  const red = last(frames).state.edges.filter(e => e.tone === 'red')
  assert.equal(red.length > 0, cyclic(g))
  const on = new Set(red.flatMap(e => [e.a, e.b]))
  assert.equal(on.size, red.length)
  for (const id of on) assert.ok(g.directed ? red.filter(e => e.a === id).length === 1 && red.filter(e => e.b === id).length === 1 : red.filter(e => e.a === id || e.b === id).length === 2)
}))

test('the bipartite check agrees with trying all colourings', () => {
  let yes = 0
  return each('bipartite-check', 120, (g, frames) => {
    const possible = Array.from({ length: 2 ** g.nodes.length }, (_, k) => k).some(k => g.edges.every(([a, b]) => ((k >> g.nodes.findIndex(n => n.id === a)) ^ (k >> g.nodes.findIndex(n => n.id === b))) & 1))
    const s = last(frames).state
    assert.equal(!s.edges.some(e => e.tone === 'red'), possible)
    if (possible) for (const [a, b] of g.edges) assert.notEqual(node(s, a).tone, node(s, b).tone)
    yes += Number(possible)
  }).then(() => assert.ok(yes > 30 && yes < 100, `${yes} of 121 graphs are bipartite`))
})

for (const slug of ['topological-sort-dfs', 'topological-sort-kahn']) {
  test(`${slug} puts every arrow the right way`, () => each(slug, 150, (g, frames) => {
    const order = row(last(frames).state, 1)
    if (cyclic(g)) return assert.ok(order.length < g.nodes.length && last(frames).state.nodes.some(n => n.tone === 'red'))
    assert.equal(new Set(order).size, g.nodes.length)
    for (const [a, b] of g.edges) assert.ok(order.indexOf(a) < order.indexOf(b))
  }))
}

for (const slug of ['strongly-connected-components-kosaraju', 'strongly-connected-components-tarjan']) {
  test(`${slug} groups the nodes that reach each other`, () => each(slug, 120, (g, frames) => {
    const d = steps(g)
    const { nodes } = last(frames).state
    // Tarjan writes other numbers above the nodes, so the groups are read from its sentences.
    const group = new Map(slug.endsWith('tarjan')
      ? frames.flatMap(f => { const m = /Component (\d+) is (.*)\.$/.exec(f.note); return m ? m[2].split(/, | and /).map((id): [string, string] => [id, m[1]]) : [] })
      : nodes.map(n => [n.id, n.tag!]))
    for (const a of nodes) for (const b of nodes) assert.equal(group.get(a.id) === group.get(b.id), d.get(a.id)!.get(b.id)! < Infinity && d.get(b.id)!.get(a.id)! < Infinity)
    assert.equal(group.size, nodes.length)
  }))
}

test('cut nodes and bridges are those whose loss splits the graph', () => each('articulation-points-and-bridges', 150, (g, frames) => {
  const s = last(frames).state
  const isolated = (id: string) => !g.edges.some(e => e.includes(id))
  for (const n of s.nodes) assert.equal(n.tone === 'red', !isolated(n.id) && parts(without(g, n.id)) > parts(g), n.id)
  s.edges.forEach((e, i) => assert.equal(e.tone === 'red', parts({ ...g, edges: g.edges.filter((_, k) => k !== i) }) > parts(g)))
}))

test('edges are in one biconnected component exactly when no node separates them', () => each('biconnected-components', 100, (g, frames) => {
  const group = new Map<string, number>()
  for (const f of frames) {
    // The edges that left the stack in this step form a component.
    const m = /They are component (\d+)/.exec(f.note)
    if (m) frames[frames.indexOf(f) - 1].state.rows[0].items.filter(e => !f.state.rows[0].items.some(k => k.id === e.id)).forEach(e => group.set(e.text, Number(m[1])))
  }
  assert.equal(group.size, g.edges.length)
  const apart = g.nodes.map(({ id }) => {
    const rest = without(g, id)
    const d = steps(rest)
    return (e: GraphInput['edges'][number]) => rest.nodes.find(n => d.get(n.id)!.get(e[0] === id ? e[1] : e[0])! < Infinity)!.id
  })
  for (const e of g.edges) for (const f of g.edges) assert.equal(group.get(`${e[0]}–${e[1]}`) === group.get(`${f[0]}–${f[1]}`), apart.every(side => side(e) === side(f)), `${e} ${f}`)
}))

test('Hierholzer walks along every edge once', () => {
  let walks = 0
  return each('euler-path-and-circuit-hierholzer', 200, (g, frames) => {
    const odd = g.nodes.filter(n => g.edges.filter(e => e.includes(n.id)).length % 2).length
    const joined = parts({ ...g, nodes: g.nodes.filter(n => g.edges.some(e => e.includes(n.id))) }) === 1
    const walk = row(last(frames).state, 1)
    if (odd > 2 || !joined) return assert.equal(walk.length, 0)
    walks++
    assert.equal(walk.length, g.edges.length + 1)
    const left = g.edges.map(e => [e[0], e[1]].sort().join())
    walk.slice(1).forEach((id, k) => { const at = left.indexOf([id, walk[k]].sort().join()); assert.ok(at >= 0); left.splice(at, 1) })
    if (!odd) assert.equal(walk[0], walk.at(-1))
  }).then(() => assert.ok(walks > 100))
})

for (const slug of ['shortest-paths-in-a-dag', 'dijkstra-array-version', 'dijkstra-heap-version', 'bellman-ford']) {
  test(`${slug} finds the shortest distances`, () => {
    let loops = 0
    return each(slug, 200, (g, frames) => {
      const s = last(frames).state
      if (slug === 'shortest-paths-in-a-dag' && cyclic(g)) return assert.equal(frames.length, 1)
      const all = distances(g)
      const want = all?.get(g.start)
      if (!all) {
        // Only a loop that can be reached from the start matters.
        const reached = steps(g).get(g.start)!
        const mine = { ...g, nodes: g.nodes.filter(n => reached.get(n.id)! < Infinity), edges: g.edges.filter(e => reached.get(e[0])! < Infinity) }
        if (distances(mine)) return
        loops++
        const red = s.edges.filter(e => e.tone === 'red')
        assert.ok(red.length > 1)
        assert.ok(s.edges.reduce((sum, e, i) => sum + (e.tone === 'red' ? g.edges[i][2] : 0), 0) < 0)
        assert.equal(new Set(red.map(e => e.a)).size, red.length)
        assert.deepEqual(red.map(e => e.a).sort(), red.map(e => e.b).sort())
        return
      }
      for (const n of s.nodes) assert.equal(n.tag, show(want!.get(n.id)!))
      assert.equal(s.edges.filter(e => e.tone === 'done').length, [...want!.values()].filter(d => d < Infinity).length - 1)
      if (slug.startsWith('dijkstra')) for (const f of frames) for (const n of f.state.nodes) if (n.tone === 'done') assert.equal(n.tag, show(want!.get(n.id)!), 'finished too early')
    }).then(() => assert.ok(slug !== 'bellman-ford' || loops > 2, `${loops} negative cycles`))
  })
}
test('Bellman-Ford also works with edges that go both ways', async () => {
  const topic = await load('bellman-ford')
  const rnd = seeded(8)
  for (let t = 0; t < 60; t++) {
    const g = randomGraph({ number: 'length' }, pickInt(2, 8, rnd), false, rnd)
    const want = distances(g)!.get(g.start)!
    for (const n of last(topic.run(g)).state.nodes) assert.equal(n.tag, show(want.get(n.id)!))
  }
})

for (const slug of ['floyd-warshall', 'johnsons-algorithm']) {
  test(`${slug} fills the table with the shortest distances`, () => each(slug, 150, (g, frames) => {
    const want = distances(g)
    if (!want) return assert.ok(last(frames).state.nodes.some(n => n.tone === 'red') && /negative cycle/.test(last(frames).note))
    assert.deepEqual(cells(last(frames).state), g.nodes.map(a => g.nodes.map(b => show(want.get(a.id)!.get(b.id)!))))
  }))
}

test('A* finds a shortest way and never finishes more nodes than Dijkstra', () => each('a-star-search', 200, (g, frames) => {
  const want = distances(g)!.get(g.start)!.get(g.end!)!
  const s = last(frames).state
  if (want === Infinity) return assert.match(last(frames).note, /no path/)
  assert.equal(s.edges.reduce((sum, e, i) => sum + (e.tone === 'done' ? g.edges[i][2] : 0), 0), want)
  const [, mine, other] = /A\* finished (\d+) nodes?\. Dijkstra would have finished (\d+)/.exec(last(frames).note)!
  assert.ok(Number(mine) <= Number(other) + 1, `${mine} and ${other}`)
}))

/** The smallest total of any set of edges that joins as much as all of them do. */
function smallestTree(g: GraphInput) {
  const size = g.nodes.length - parts(g)
  let best = Infinity
  for (let k = 0; k < 2 ** g.edges.length; k++) {
    const kept = g.edges.filter((_, i) => (k >> i) & 1)
    const total = kept.reduce((sum, e) => sum + e[2], 0)
    if (kept.length === size && total < best && parts({ ...g, edges: kept }) === parts(g)) best = total
  }
  return best
}
for (const slug of ['prims-algorithm', 'kruskals-algorithm', 'boruvkas-algorithm']) {
  test(`${slug} finds a smallest spanning tree`, () => each(slug, 120, (g, frames) => {
    const kept = g.edges.filter((_, i) => last(frames).state.edges[i].tone === 'done')
    const total = last(frames).counts['Total length']
    assert.equal(kept.reduce((sum, e) => sum + e[2], 0), total)
    // Prim stays in the part where it starts.
    const reached = steps(g).get(g.start)!
    const mine = slug.startsWith('prim') ? { ...g, nodes: g.nodes.filter(n => reached.get(n.id)! < Infinity), edges: g.edges.filter(e => reached.get(e[0])! < Infinity) } : g
    assert.equal(kept.length, mine.nodes.length - parts(mine))
    assert.equal(parts({ ...mine, edges: kept }), parts(mine))
    if (mine.edges.length <= 9) assert.equal(total, smallestTree(mine))
    // Larger graphs: a tree is smallest if no edge outside is shorter than the longest one on the way between its ends.
    for (const [a, b, w] of mine.edges) {
      const shorter = { ...mine, edges: kept.filter(e => e[2] <= w) }
      assert.ok(steps(shorter).get(a)!.get(b)! < Infinity, `${a}${b} ${w}`)
    }
  }))
}

for (const slug of ['maximum-flow-ford-fulkerson', 'maximum-flow-edmonds-karp', 'maximum-flow-dinic']) {
  test(`${slug} sends as much as the smallest cut lets through`, () => each(slug, 120, (g, frames) => {
    const others = g.nodes.map(n => n.id).filter(id => id !== g.start && id !== g.end)
    let cut = Infinity
    for (let k = 0; k < 2 ** others.length; k++) {
      const side = new Set([g.start, ...others.filter((_, i) => (k >> i) & 1)])
      cut = Math.min(cut, g.edges.reduce((sum, [a, b, c]) => sum + (side.has(a) && !side.has(b) ? c : 0), 0))
    }
    assert.equal(last(frames).counts['Total flow'], cut)
    for (const f of frames) {
      const sent = f.state.edges.map(e => Number(e.text!.split('/')[0]))
      sent.forEach((x, i) => assert.ok(x >= 0 && x <= g.edges[i][2]))
      for (const id of others) assert.equal(g.edges.reduce((sum, [a, b], i) => sum + (b === id ? sent[i] : 0) - (a === id ? sent[i] : 0), 0), 0, `${id} keeps something`)
    }
  }))
}

for (const slug of ['bipartite-matching-augmenting-paths', 'bipartite-matching-hopcroft-karp']) {
  test(`${slug} makes as many pairs as possible`, () => each(slug, 150, (g, frames) => {
    const most = (k: number, used: string[]): number => (k === g.edges.length ? used.length / 2 : Math.max(most(k + 1, used), g.edges[k].slice(0, 2).some(x => used.includes(x as string)) ? 0 : most(k + 1, [...used, g.edges[k][0], g.edges[k][1]])))
    const green = last(frames).state.edges.filter(e => e.tone === 'done')
    assert.equal(new Set(green.flatMap(e => [e.a, e.b])).size, green.length * 2)
    assert.equal(green.length, last(frames).counts.Pairs)
    if (g.edges.length <= 14) assert.equal(green.length, most(0, []))
  }))
}

test('the Hungarian method finds the cheapest choice', async () => {
  const topic = (await import('../src/topics/assignment-problem-hungarian-method/algo.ts')).default
  const rnd = seeded(5)
  const orders = (n: number): number[][] => (n ? orders(n - 1).flatMap(o => Array.from({ length: n }, (_, k) => [...o.slice(0, k), n - 1, ...o.slice(k)])) : [[]])
  for (let t = 0; t < 150; t++) {
    const n = pickInt(2, 6, rnd)
    const cost = t ? Array.from({ length: n }, () => Array.from({ length: n }, () => pickInt(0, t % 3 ? 99 : 6, rnd))) : topic.start
    const frames = topic.run(cost)
    const best = Math.min(...orders(cost.length).map(o => o.reduce((sum, c, r) => sum + cost[r][c], 0)))
    assert.match(frames.at(-1)!.note, new RegExp(`= ${best}\\.`))
    checkSteps(topic, frames, [...(cost.length <= 5 ? phone : []), ...laptop])
  }
})

test('random graphs stay clear and join what they should', () => {
  const rnd = seeded(6)
  for (let t = 0; t < 300; t++) {
    const n = pickInt(3, 12, rnd)
    for (const shape of [undefined, 'map', 'flow', 'ordered'] as const) {
      const g = randomGraph({ shape, number: 'length' }, n, shape === 'flow' || shape === 'ordered', rnd)
      assert.equal(new Set(g.nodes.map(p => p.id)).size, n)
      assert.ok(g.nodes.every(p => p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1))
      assert.equal(parts(g), 1)
      if (shape === 'ordered' || shape === 'flow') assert.ok(!cyclic(g))
    }
  }
})

test('typed graphs', () => {
  const old: GraphInput = { nodes: [], edges: [], start: 'C', directed: false }
  const read = (text: string, kind = {}, more = {}) => readGraph(text, 3, { number: 'length', ...kind }, { ...old, ...more })
  const g = read('a b 7\nB C 0; c a 12')
  assert.ok(typeof g !== 'string')
  assert.deepEqual(g.edges, [['A', 'B', 7], ['B', 'C', 0], ['C', 'A', 12]])
  assert.equal(g.start, 'C')
  assert.ok(g.nodes.every(n => n.x >= 0 && n.x <= 1 && n.y >= 0 && n.y <= 1))
  for (const bad of ['', 'A', 'A B', 'A B x', 'A A 3', 'A B -2', 'A B 1\nB A 2', 'A B 1\nC D 1']) assert.equal(typeof read(bad), 'string', bad)
  assert.equal(typeof read('A B 1\nB A 2', {}, { directed: true }), 'object')
  assert.equal(typeof read('A B 1\nA B 2', {}, { directed: true }), 'string')
  assert.equal((read('A B −2', { low: -99 }) as GraphInput).edges[0][2], -2)
  assert.equal((read('A B\nC', { number: undefined }) as GraphInput).nodes.length, 3)
  assert.deepEqual((read('1 A', { number: undefined, shape: 'sides' }) as GraphInput).edges, [['A', '1', 1]])
  assert.equal(typeof read('A B', { number: undefined, shape: 'sides' }), 'string')
  // A new node starts and ends the way if the old ones are gone, and never both.
  const flow = read('S A 1\nA T 2', { ends: ['Source', 'Sink'], shape: 'flow' }, { start: 'X', end: 'Y', directed: true }) as GraphInput
  assert.deepEqual([flow.start, flow.end, flow.nodes.find(n => n.id === 'A')!.x], ['S', 'T', 0.5])
})

test('the first graph of every page can be typed, and comes back the same', async () => {
  for (const { slug } of topics.filter(t => t.category === 'Graphs')) {
    const topic = await load(slug)
    if (!topic.graph) continue
    const back = readGraph(writeGraph(topic.start, topic.graph), topic.input.phoneMax, topic.graph, topic.start) as GraphInput
    assert.deepEqual([back.edges, back.start, back.end, back.directed, new Set(back.nodes)], [topic.start.edges, topic.start.start, topic.start.end, topic.start.directed, new Set(topic.start.nodes)], slug)
  }
})

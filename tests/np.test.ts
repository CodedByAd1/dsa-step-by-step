// Runs every animation of the category NP problems and approximation on many inputs and checks it against trying everything.
import test from 'node:test'
import assert from 'node:assert/strict'
import { type Clause, not, randomClauses, variables } from '../src/engine/formula.ts'
import { apart } from '../src/engine/geometry.ts'
import type { P } from '../src/engine/plane.ts'
import { around, shortestTour, spanning } from '../src/engine/tour.ts'
import { pickInt, points } from '../src/engine/random.ts'
import { each, runs } from './check.ts'

const many = <T>(n: number, make: (i: number) => T) => Array.from({ length: n }, (_, i) => make(i))
const groups = <T>(list: T[]) => many(2 ** list.length, set => list.filter((_, i) => set & (1 << i)))
/** Can this formula become true? Tries all settings. */
const possible = (clauses: Clause[]) => groups(variables(clauses)).some(yes => clauses.every(c => c.some(l => (l[0] === '-' ? !yes.includes(l[1]) : yes.includes(l)))))
const satisfies = (literals: string[], clauses: Clause[]) => clauses.every(c => c.some(l => literals.includes(l))) && !literals.some(l => literals.includes(not(l)))
const orders = (list: number[]): number[][] => (list.length < 2 ? [list] : list.flatMap(v => orders(list.filter(x => x !== v)).map(rest => [v, ...rest])))

test('every problem has a place on the map', () => runs('p-np-np-hard-and-np-complete', 60, (_, rnd) => ({ chosen: pickInt(0, 12, rnd) }), (_, end) => assert.ok(end.state.placed)))

test('SAT', () => runs('satisfiability-sat-and-3-sat', 300, (max, rnd) => randomClauses(pickInt(1, max, rnd), pickInt(3, 4, rnd), 1, rnd), (clauses, end) => {
  assert.equal(/can be satisfied/.test(end.note), possible(clauses))
  if (possible(clauses)) assert.ok(satisfies(end.state.nodes.filter((n: any) => n.tone === 'done' && n.parent >= 0).map((n: any) => n.text.replace('¬', '-')), clauses))
}))

test('3-SAT to Clique', () => runs('reduction-3-sat-to-clique', 300, (max, rnd) => randomClauses(pickInt(2, max, rnd), pickInt(3, 4, rnd), 1, rnd), (clauses, end) => {
  const { nodes, edges, rows } = end.state
  assert.equal(nodes.length, clauses.flat().length)
  assert.equal(!/no clique/.test(end.note), possible(clauses))
  if (!possible(clauses)) return
  const clique = nodes.filter((n: any) => n.tone === 'done')
  assert.equal(clique.length, clauses.length)
  assert.equal(edges.filter((e: any) => e.tone === 'done').length, (clique.length * (clique.length - 1)) / 2)
  assert.ok(satisfies(rows[1].items.map((i: any) => i.text.replace('¬', '-')), clauses))
}))

test('Clique to Vertex cover', () => each('reduction-clique-to-vertex-cover', 250, (g, frames) => {
  const joined = (a: string, b: string) => g.edges.some(e => e.includes(a) && e.includes(b))
  const largest = Math.max(...groups(g.nodes.map(n => n.id)).filter(s => s.every((a, i) => s.slice(0, i).every(b => joined(a, b)))).map(s => s.length))
  const clique = frames.at(-1)!.state.nodes.filter(n => n.tone === 'done').map(n => n.id)
  assert.equal(clique.length, largest)
  assert.ok(clique.every((a, i) => clique.slice(0, i).every(b => joined(a, b))))
}))

test('Hamiltonian cycle to Salesman', () => each('reduction-hamiltonian-cycle-to-travelling-salesman', 250, (g, frames) => {
  const ids = g.nodes.map(n => n.id)
  const joined = (a: number, b: number) => g.edges.some(e => e.includes(ids[a]) && e.includes(ids[b]))
  const cycle = orders(ids.slice(1).map((_, i) => i + 1)).some(o => [0, ...o].every((v, i, t) => joined(v, t[(i + 1) % t.length])))
  const last = frames.at(-1)!
  assert.equal(last.counts['Shortest tour'] === ids.length, cycle)
  assert.equal(last.state.nodes[0].tone, cycle ? 'done' : 'red')
}))

test('vertex cover is at most twice the smallest', () => each('vertex-cover-2-approximation', 250, (g, frames) => {
  const { nodes } = frames.at(-1)!.state
  const covers = (s: string[]) => g.edges.every(([a, b]) => s.includes(a) || s.includes(b))
  const cover = nodes.filter(n => n.tone === 'done').map(n => n.id)
  const best = nodes.filter(n => n.ring).map(n => n.id)
  const least = Math.min(...groups(g.nodes.map(n => n.id)).filter(covers).map(s => s.length))
  assert.ok(covers(cover) && covers(best) && best.length === least && cover.length <= 2 * least)
}))

for (const [slug, limit] of [['travelling-salesman-mst-2-approximation', 2], ['travelling-salesman-christofides', 1.5]] as const) {
  test(slug, () => runs(slug, 60, (max, rnd) => points(pickInt(3, max, rnd), 2, rnd).map(([x, y]) => [x, Math.floor(y * 0.6)] as P).filter((p, i, all) => all.findIndex(q => q[0] === p[0] && q[1] === p[1]) === i), (towns, end, frames) => {
    const tour = end.state.rows[0].items.map((i: any) => i.text.charCodeAt(0) - 65)
    assert.equal(tour.length, towns.length + 1)
    assert.equal(new Set(tour).size, towns.length)
    const long = around(towns, tour.slice(0, -1))
    const least = around(towns, shortestTour(towns))
    assert.ok(long < limit * least && long >= least - 1e-9)
    assert.ok(Math.abs(long - end.counts['Tour length']) < 0.06)
    if (towns.length <= 7) assert.ok(Math.abs(Math.min(...orders(towns.slice(1).map((_, i) => i + 1)).map(o => around(towns, [0, ...o]))) - least) < 1e-9)
    assert.equal(spanning(towns).length, towns.length - 1)
    assert.ok(spanning(towns).reduce((sum, [a, b]) => sum + apart(towns[a], towns[b]), 0) < least + 1e-9)
    assert.ok(frames.length < 40)
  }, true))
}

test('set cover', () => runs('set-cover-greedy-approximation', 250, (max, rnd) => many(pickInt(1, max, rnd), () => [...new Set(many(pickInt(1, 5, rnd), () => pickInt(1, 10, rnd)))].sort((a, b) => a - b)), (sets, end, frames) => {
  const goal = new Set(sets.flat()).size
  const least = Math.min(...groups(sets).filter(s => new Set(s.flat()).size === goal).map(s => s.length))
  const names = (f: any) => f.state.rows[1].items.map((i: any) => Number(i.text.slice(1)) - 1)
  assert.equal(new Set(names(frames.at(-2)).flatMap((i: number) => sets[i])).size, goal)
  assert.equal(names(end).length, least)
}))

test('bin packing', () => runs('bin-packing-first-fit', 250, (max, rnd) => {
  const room = pickInt(2, 20, rnd)
  return { room, sizes: many(pickInt(2, max, rnd), () => pickInt(1, room, rnd)) }
}, ({ sizes, room }, end) => {
  const bins: number[][] = end.state.bins
  assert.deepEqual(bins.flat().sort((a, b) => a - b), sizes.map((_, i) => i))
  const full = bins.map(b => b.reduce((sum, i) => sum + sizes[i], 0))
  assert.ok(full.every(f => f <= room))
  // Nothing would have fitted into an earlier bin.
  bins.forEach((b, k) => b.forEach(i => assert.ok(bins.slice(0, k).every(e => e.filter(j => j < i).reduce((sum, j) => sum + sizes[j], sizes[i]) > room))))
  const told = Number(/(?:other ways, too: |But )(\d+) bin/.exec(end.note)![1])
  assert.ok(told >= Math.ceil(sizes.reduce((a, b) => a + b, 0) / room) && told <= bins.length && bins.length <= 1.7 * told + 1e-9)
}))

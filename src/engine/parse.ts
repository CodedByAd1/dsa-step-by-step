import type { GraphInput } from './random.ts'

/** Each parser returns the input, or a sentence saying how to fix it. */
export function parseNumbers(text: string, min: number, max: number): number[] | string {
  const parts = text.split(/[\s,;]+/).filter(Boolean)
  const bad = parts.find(p => !/^\d{1,2}$/.test(p) || Number(p) < 1)
  if (bad) return `“${bad.slice(0, 12)}” will not work. Use whole numbers from 1 to 99.`
  if (parts.length < min || parts.length > max) return `Enter ${min} to ${max} numbers. You have ${parts.length}.`
  return parts.map(Number)
}

export function parseGraph(text: string, max: number): GraphInput | string {
  const edges: GraphInput['edges'] = []
  const ids = new Set<string>()
  for (const line of text.split(/[\n;,]+/).map(l => l.trim()).filter(Boolean)) {
    const m = /^([A-Za-z0-9]{1,2})\s+([A-Za-z0-9]{1,2})\s+(-?\d{1,2})$/.exec(line)
    if (!m) return `“${line.slice(0, 20)}” will not work. Write two node names and a length, such as A B 7.`
    const [a, b, w] = [m[1].toUpperCase(), m[2].toUpperCase(), Number(m[3])]
    if (w < 0) return `${a} to ${b} is ${w}. Dijkstra gives wrong answers with negative lengths, so use 0 or more.`
    if (a === b) return `The edge from ${a} to itself will not work. Join two different nodes.`
    if (edges.some(e => e.includes(a) && e.includes(b))) return `${a} and ${b} are joined twice. Keep one edge between them.`
    edges.push([a, b, w])
    ids.add(a).add(b)
  }
  if (!edges.length) return 'Enter at least one edge, such as A B 7.'
  if (ids.size > max) return `Use up to ${max} nodes. You have ${ids.size}.`
  const names = [...ids].sort()
  const nodes = names.map((id, i) => {
    const turn = Math.PI - (i / names.length) * 2 * Math.PI
    return { id, x: 0.5 + Math.cos(turn) * 0.48, y: 0.5 - Math.sin(turn) * 0.48 }
  })
  return { nodes, edges, start: names[0] }
}

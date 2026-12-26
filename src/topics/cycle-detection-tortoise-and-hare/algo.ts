import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { inside, plural, recorder } from '../../engine/record.ts'

/** A list of n nodes. The last one points back at node `back`, or at null. */
export interface Loop { n: number; back: number | null }
interface State extends Loop { names: [name: string, node: number][]; tones: Record<number, Tone> }

const letter = (i: number) => String.fromCharCode(65 + i)

function run({ n, back }: Loop) {
  const next = (i: number) => (i + 1 < n ? i + 1 : back)
  const name = (i: number | null) => (i === null ? 'null' : letter(i))
  let names: State['names'] = [['head', 0]]
  let tones: State['tones'] = {}
  const rec = recorder(['Links followed'], (): State => ({ n, back, names, tones }))
  const follow = (i: number) => {
    rec.counts['Links followed']++
    return next(i)
  }
  const show = (a: [string, number | null], b: [string, number | null]) => {
    names = [a, b].filter((x): x is [string, number] => x[1] !== null)
    tones = {}
    if (b[1] !== null) tones[b[1]] = 'move'
    if (a[1] !== null) tones[a[1]] = a[1] === b[1] ? 'focus' : 'look'
  }

  rec.step(0, `A list of ${plural(n, 'node')}. Does it end, or does it run in a circle for ever? Walking alone cannot tell, because a circle has no end.`)
  let slow = 0
  let fast: number | null = 0
  show(['slow', 0], ['fast', 0])
  rec.step(1, `Send two walkers from ${name(0)}. The tortoise (slow) takes one step at a time, and the hare (fast) takes two.`)
  while (fast !== null && next(fast) !== null) {
    slow = follow(slow)!
    fast = follow(follow(fast)!)
    show(['slow', slow], ['fast', fast])
    rec.step(4, `slow moves one step to ${name(slow)}. fast moves two steps to ${name(fast)}.`)
    if (slow === fast) break
  }
  if (fast === null || next(fast) === null) {
    show(['slow', slow], ['fast', fast])
    rec.step(6, fast === null ? 'fast has reached null. The list ends, so it has no loop.' : `${name(fast)} points at null, so fast cannot take two more steps. The list ends, so it has no loop.`)
    return rec.frames
  }
  rec.step(5, `They have met at ${name(slow)}. In a circle the hare gains one step each time, so it must catch the tortoise. The list has a loop.`)
  let a = 0
  let b = slow
  show(['a', a], ['b', b])
  rec.step(9, `Now find where the loop starts. Send a from the head, ${name(0)}, and b from the meeting place, ${name(b)}. Both take one step at a time.`)
  while (a !== b) {
    a = follow(a)!
    b = follow(b)!
    show(['a', a], ['b', b])
    rec.step(11, `a moves to ${name(a)}, and b moves to ${name(b)}.`)
  }
  names = [['start of the loop', a]]
  tones = Object.fromEntries(Array.from({ length: n - a }, (_, i) => [a + i, 'done' as Tone]))
  rec.step(12, `They are both at ${name(a)}, so the loop starts there. It holds ${plural(n - a, 'node')}.`)
  return rec.frames
}

function draw(s: State, box: Box): Shape[] {
  const straight = s.back ?? s.n
  const ring = s.n - straight
  // The straight part is a row on the left, and the loop is a ring on the right. The ring's own size follows from the space between nodes.
  const across = (p: number) => (ring > 2 ? p / Math.sin(Math.PI / ring) : ring ? p * 1.5 : p)
  let pitch = 74
  while (pitch > 16 && (straight * pitch + (ring ? across(pitch) : pitch) + pitch * 0.9 > box.w - 8 || (ring && across(pitch) + pitch * 0.62 + 56 > box.h))) pitch -= 0.5
  const r = Math.min(20, pitch * 0.31)
  const wide = ring ? across(pitch) : pitch
  const left = (box.w - straight * pitch - wide) / 2
  const cy = box.h / 2
  const cx = left + straight * pitch + wide / 2
  // An even ring would put its first node exactly on the left, where the straight part arrives.
  const angle = (k: number) => Math.PI + (k * 2 * Math.PI) / Math.max(1, ring)
  const at = (i: number) => (i < straight ? { x: left + i * pitch, y: cy } : { x: cx + (Math.cos(angle(i - straight)) * wide) / 2, y: cy + (Math.sin(angle(i - straight)) * wide) / 2 })
  const out: Shape[] = []
  for (let i = 0; i < s.n; i++) {
    const to = i + 1 < s.n ? i + 1 : s.back
    const p = at(i)
    if (to === i) {
      out.push({ id: 'self', kind: 'dot', x: p.x + r * 1.5, y: p.y, r: r * 0.95, tone: 'soft', hollow: true, width: 2 })
      out.push({ id: `l:${i}`, kind: 'line', x: p.x + r * 1.15, y: p.y - r * 1.05, x2: p.x + r * 0.82, y2: p.y - r * 0.67, tone: 'soft', width: 2, arrow: true })
      continue
    }
    const q = to === null ? { x: p.x + pitch, y: p.y } : at(to)
    const d = Math.hypot(q.x - p.x, q.y - p.y)
    const [ux, uy] = [(q.x - p.x) / d, (q.y - p.y) / d]
    const shift = ring === 2 && i >= straight ? r * 0.45 : 0 // two nodes that point at each other need two lines
    out.push({ id: `l:${i}`, kind: 'line', x: p.x + ux * r + uy * shift, y: p.y + uy * r - ux * shift, x2: q.x - ux * (to === null ? 17 : r + 2) + uy * shift, y2: q.y - uy * (r + 2) - ux * shift, tone: 'soft', width: 2, arrow: true })
    if (to === null) out.push({ id: 'null', kind: 'text', x: q.x, y: q.y, tone: 'soft', text: 'null', size: 14 })
  }
  for (let i = 0; i < s.n; i++) {
    const p = at(i)
    out.push({ id: `n:${i}`, kind: 'dot', x: p.x, y: p.y, r, tone: s.tones[i] ?? 'idle', text: letter(i), size: Math.max(9, r * 0.9) })
    const here = s.names.filter(x => x[1] === i)
    if (!here.length) continue
    const names = here.map(x => x[0]).join(', ')
    // In the straight part the second walker is named below, so two neighbours never collide. Round the ring, names go outside.
    const under = i > straight ? p.y > cy + 2 : i < straight && here[0] !== s.names[0]
    // Far left and far right on the ring, an arrow slants past the name, so the name moves away from it.
    const side = ring > 2 && i >= straight && Math.abs(p.y - cy) < wide * 0.2 ? Math.sign(p.x - cx) : 0
    out.push({ id: `name:${i}`, kind: 'text', x: inside(names, p.x + side * names.length * 3.6, { x: 0, w: box.w }), y: p.y + (under ? r + 11 : -r - 11), tone: 'ink', text: names, size: 14 })
  }
  return out
}

const topic: Topic<Loop, State> = {
  slug: 'cycle-detection-tortoise-and-hare',
  title: 'Cycle detection: tortoise and hare',
  input: { kind: 'loop', min: 1, max: 12, phoneMax: 10 },
  start: { n: 9, back: 3 },
  legend: [['look', 'slow, or a'], ['move', 'fast, or b'], ['focus', 'Both in one place'], ['done', 'The loop']],
  pseudo: [
    'findLoop(head)',
    '  slow = head, fast = head',
    '  while fast != null and fast.next != null',
    '    // one step, and two steps',
    '    slow = slow.next, fast = fast.next.next',
    '    if slow = fast, return loopStart(head, slow)',
    '  return no loop',
    '',
    'loopStart(head, meet)',
    '  a = head, b = meet',
    '  while a != b',
    '    a = a.next, b = b.next',
    '  return a',
  ],
  run,
  draw,
}
export default topic

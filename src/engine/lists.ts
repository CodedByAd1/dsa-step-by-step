import type { Action, Op, OpsInput, Tone } from './types.ts'
import { drawChain, linked, type Chain, type Node, type Work } from './links.ts'
import { plural } from './record.ts'

/** What the four kinds of linked list have in common. */
export const listOps: { word: string; actions: Action[] } = {
  word: 'list',
  actions: [
    { op: 'last', label: 'Insert last', takes: 'key', adds: true },
    { op: 'first', label: 'Insert first', takes: 'key', adds: true },
    { op: 'at', label: 'Insert at position', takes: 'place', adds: true },
    { op: 'deleteFirst', label: 'Delete first' },
    { op: 'deleteLast', label: 'Delete last' },
    { op: 'delete', label: 'Delete a key', takes: 'key' },
    { op: 'search', label: 'Search for a key', takes: 'key', looks: true },
  ],
}
export const listStart: OpsInput = { ops: [...[42, 17, 68, 25, 91].map((k): Op => ['last', k]), ['at', 53, 3]] }
export const listInput = { kind: 'ops' as const, min: 1, max: 10, phoneMax: 10 }
export const listLegend: [Tone, string][] = [['look', 'Being checked'], ['move', 'New, removed or just changed'], ['done', 'Result']]
export const drawList = (s: Chain, box: { w: number; h: number }) => drawChain(s, { x: 0, y: 0, ...box })

const count = (w: Work) => ({ 'Links followed': w.followed, 'Links changed': w.changed })
const ADDS = ['first', 'last', 'at']

/** Runs a linked list. `names` are the variables that belong to it, such as head. */
export function runList(ops: Op[], kind: { doubly?: boolean; circular?: boolean }, names: string[], actions: (l: ReturnType<typeof linked>) => Record<string, (key: number, place: number) => void>) {
  const l = linked({ ...kind, most: listInput.max, count })
  return l.play(ops, names, actions(l), ADDS, 'The list is empty. Insert a key to begin.')
}

/** The pseudocode of the operation that is being run. */
export const codeFor = (code: Record<string, string[]>, first = 'last') => ({ ops }: OpsInput<any>) => code[ops.at(-1)?.[0] ?? first]

export const underflow = 'The list is empty, so there is nothing to delete. This is called underflow.'
export const tooFar = (n: number, place: number) => `The list has ${plural(n, 'node')}, so there is no position ${place}.`

/** Search is the same walk in every list that ends in null. */
export const searchCode = [
  'search(key)',
  '  cur = head, p = 0',
  '  while cur != null',
  '    if cur.key = key, return p',
  '    cur = cur.next, p = p + 1',
  '  return not found',
]
export function search({ at, say, follow }: ReturnType<typeof linked>, key: number) {
  let cur: Node | null = at.head!
  say(0, `Search for ${key}.`)
  if (!cur) return say(5, `The list is empty, so ${key} is not in it.`)
  at.cur = cur
  say(1, `Start at the first node, ${cur.key}. A list has no shortcut to the middle.`, { look: cur })
  for (let p = 0; cur; p++) {
    if (cur.key === key) return say(3, `Found ${key} at position ${p}.`, { done: cur })
    const was: Node = cur
    at.cur = cur = follow(cur)
    say(4, cur ? `${was.key} is not ${key}. Follow its link to ${cur.key}.` : `${was.key} is not ${key}, and its link is null.`, { look: cur })
  }
  say(5, `That was the last node, so ${key} is not in the list.`)
}

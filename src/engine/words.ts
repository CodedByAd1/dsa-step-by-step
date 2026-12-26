import type { Action, Box, Op, OpsInput, Shape, Tone } from './types.ts'
import { replay } from './record.ts'
import { full, listed } from './searchtree.ts'
import { drawTree, type TreeDot } from './tree.ts'

/** Many of these begin alike, which is what these trees are made for. */
const WORDS = ['card', 'car', 'care', 'cat', 'cab', 'dog', 'do', 'dot', 'door', 'tea', 'ten', 'team', 'to', 'top', 'bat', 'bath', 'ball', 'bar', 'in', 'inn', 'sun', 'sung', 'star', 'stop', 'dance']
const actions: Action[] = [
  { op: 'insert', label: 'Insert', takes: 'key', adds: true },
  { op: 'delete', label: 'Delete', takes: 'key' },
  { op: 'search', label: 'Search', takes: 'key', looks: true },
  { op: 'starts', label: 'Starts with', takes: 'key', looks: true },
]
export const wordOps = { word: 'tree', asks: 'Word', words: WORDS, actions, full }
export const wordInput = { kind: 'ops' as const, min: 1, max: 12, phoneMax: 7 }
export const wordStart: OpsInput<string> = { ops: ['car', 'cat', 'do', 'dog', 'ten', 'card'].map((w): Op<string> => ['insert', w]) }
export const wordLegend: [Tone, string][] = [['look', 'Here now'], ['move', 'New, or being removed'], ['done', 'Result'], ['ink', 'Ring: a word ends here']]

export interface WordState<N = TreeDot> { nodes: N[]; word: string; at: number }

/** Runs the operations. `look` lists the nodes for the picture. */
export function wordTree<N>(look: () => N[], total: () => number) {
  let visited = 0
  const t = {
    word: '',
    /** Letters of the word that are already used. */
    at: 0,
    tones: new Map<object, Tone>(),
    edges: new Set<object>(),
    visit() { visited++ },
    paint(...tones: [object | null | undefined, Tone][]) { t.tones = new Map(tones.flatMap(([n, tone]) => (n ? [[n, tone] as const] : []))) },
    say(line: number, note: string) { rec.say(line, note) },
    play(ops: Op<string>[], act: Record<string, (word: string) => void>) {
      if (!ops.length) t.say(0, 'The tree is empty. Insert a word to begin.')
      const verbs: Record<string, string> = { insert: 'Insert', delete: 'Delete', search: 'Search for', starts: 'Find every word that starts with' }
      return rec.run<string>(ops, Object.fromEntries(Object.entries(act).map(([op, run]) => [op, (word: string) => {
        t.word = word
        t.say(0, `${verbs[op]} ${quote(word)}. Start at the root and go one letter at a time.`)
        run(word)
      }])), () => {
        visited = t.at = 0
        t.tones.clear()
        t.edges.clear()
      })
    },
  }
  const rec = replay(() => ({ 'Nodes visited': visited, 'Nodes in the tree': total() }), (): WordState<N> => ({ nodes: look(), word: t.word, at: t.at }))
  return t
}

export const quote = (s: string) => `“${s}”`
export const wordList = (words: string[]) => listed(words as any[])
export const notWhole = (word: string) => `All letters of ${quote(word)} are here, but no word ends at this node. So ${quote(word)} is only the start of longer words.`

/** The word itself, with the letters that are used up in colour. There is only room for it on taller pictures. */
export const TOP = 24
export function drawWord(s: WordState<any>, box: Box): Shape[] {
  if (box.h < 200) return []
  return s.word.split('').map((letter, i): Shape => ({ id: `w:${i}`, kind: 'box', x: 18 + i * 21, y: 17, w: 19, h: 22, r: 4, tone: i < s.at ? 'done' : i === s.at ? 'look' : 'idle', text: letter, size: 14 }))
}
export function drawLetters(s: WordState, box: Box): Shape[] {
  const top = box.h < 200 ? 0 : TOP
  return [...drawTree(s.nodes, { x: 8, y: top - 10, w: box.w - 16, h: box.h - top + 22 }, { part: 0.85, largest: 17 }), ...drawWord(s, box)]
}

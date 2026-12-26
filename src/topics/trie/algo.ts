import type { OpsInput, Topic } from '../../engine/types.ts'
import { codeFor } from '../../engine/lists.ts'
import { plural } from '../../engine/record.ts'
import type { TreeDot } from '../../engine/tree.ts'
import { drawLetters, notWhole, quote, wordInput, wordLegend, wordList, wordOps, wordStart, type WordState, wordTree } from '../../engine/words.ts'

interface Node { id: number; letter: string; kids: Node[]; end: boolean; up: Node | null }

function run({ ops }: OpsInput<string>) {
  let ids = 0
  const make = (letter: string, up: Node | null): Node => ({ id: ids++, letter, kids: [], end: false, up })
  const root = make('', null)
  const count = (n: Node): number => n.kids.reduce((sum, k) => sum + count(k), 1)
  const t = wordTree((): TreeDot[] => {
    const out: TreeDot[] = []
    let leaves = 0
    // Each leaf gets a column, with one free column between two leaves. A parent stands above the middle of its children.
    const visit = (n: Node, depth: number): number => {
      const places = n.kids.map(k => visit(k, depth + 1))
      const order = places.length ? (places[0] + places.at(-1)!) / 2 : 2 * leaves++
      out.push({ id: String(n.id), text: n.letter, order, depth, parent: n.up ? String(n.up.id) : undefined, tone: t.tones.get(n) ?? 'idle', edge: t.edges.has(n) ? 'focus' : undefined, ring: n.end ? 'ink' : undefined })
      return order
    }
    visit(root, 0)
    return out
  }, () => count(root) - 1)

  const name = (n: Node) => (n === root ? 'the root' : quote(n.letter))
  const below = (n: Node, start: string): string[] => [...(n.end ? [start] : []), ...n.kids.flatMap(k => below(k, start + k.letter))]
  /** Follows the letters. Returns the last node, or null when a letter is missing. */
  const follow = (word: string, hit: number, miss: number) => {
    let node = root
    for (const letter of word) {
      const next = node.kids.find(k => k.letter === letter)
      if (!next) {
        t.paint([node, 'look'])
        t.say(miss, `There is no ${quote(letter)} below ${name(node)}, so no word here starts with ${quote(word.slice(0, t.at + 1))}.`)
        return null
      }
      t.visit()
      t.at++
      t.edges.add(next)
      t.paint([next, 'look'])
      t.say(hit, `There is ${quote(letter)} below ${name(node)}. Follow that link.`)
      node = next
    }
    return node
  }

  return t.play(ops, {
    insert(word) {
      let node = root
      let fresh = 0
      for (const letter of word) {
        let next = node.kids.find(k => k.letter === letter)
        const old = !!next
        if (!next) {
          next = make(letter, node)
          fresh++
          node.kids.push(next)
          node.kids.sort((a, b) => (a.letter < b.letter ? -1 : 1))
        }
        t.visit()
        t.at++
        t.edges.add(next)
        t.paint([next, old ? 'look' : 'move'])
        t.say(old ? 4 : 3, old ? `There is already ${quote(letter)} below ${name(node)}, so share it.` : `There is no ${quote(letter)} below ${name(node)}, so add a new node for it.`)
        node = next
      }
      const known = node.end
      node.end = true
      t.paint([node, 'done'])
      t.say(5, known ? `A word already ends here, so ${quote(word)} was in the tree before.` : `Mark this node, because a word ends here. ${fresh ? `${quote(word)} needed ${plural(fresh, 'new node')}.` : `${quote(word)} needed no new node at all.`}`)
    },
    search(word) {
      const node = follow(word, 4, 3)
      if (!node) return
      t.paint([node, node.end ? 'done' : 'look'])
      t.say(5, node.end ? `The last node is marked, so ${quote(word)} is in the tree. It took ${plural(word.length, 'step')}, one for each letter, however many words there are.` : notWhole(word))
    },
    starts(word) {
      const node = follow(word, 4, 3)
      if (!node) return
      const all: Node[] = []
      const gather = (n: Node) => {
        all.push(n)
        n.kids.forEach(gather)
      }
      gather(node)
      t.edges.clear()
      t.paint(...all.map(n => [n, 'done'] as [Node, 'done']))
      t.say(5, `Every marked node from here down is the end of a word that starts with ${quote(word)}: ${wordList(below(node, word))}.`)
    },
    delete(word) {
      let node = follow(word, 1, 1)
      if (!node) return
      if (!node.end) return t.say(2, `${notWhole(word)} There is nothing to delete.`)
      node.end = false
      t.paint([node, 'move'])
      t.edges.clear()
      t.say(3, `Take away the mark at the end of ${quote(word)}. ${node.kids.length ? 'Longer words still use this node, so it stays.' : 'Nothing hangs below this node.'}`)
      while (node.up && !node.end && !node.kids.length) {
        const { up }: { up: Node | null } = node
        up!.kids = up!.kids.filter(k => k !== node)
        t.paint([up, 'look'])
        const done = up === root || up!.end || up!.kids.length
        t.say(5, `No word needs ${quote(node.letter)} any more, so remove it. ${up === root ? 'The root always stays.' : done ? `${name(up!)} stays, because ${up!.end ? 'a word ends there' : 'other words use it'}.` : `Now look at ${name(up!)}.`}`)
        node = up!
      }
      t.paint()
      t.say(0, `${quote(word)} is gone, and every other word is still here.`)
    },
  })
}

const topic: Topic<OpsInput<string>, WordState> = {
  slug: 'trie',
  title: 'Trie',
  input: wordInput,
  ops: { ...wordOps, word: 'trie' },
  start: wordStart,
  legend: wordLegend,
  pseudo: codeFor({
    insert: ['insert(word)', '  node = root', '  for each letter in word', '    if node has no child letter, add one', '    node = the child with that letter', '  mark node as the end of a word'],
    search: ['search(word)', '  node = root', '  for each letter in word', '    if there is no such child, return no', '    node = the child with that letter', '  return whether node is marked'],
    starts: ['startsWith(prefix)', '  node = root', '  for each letter in prefix', '    if there is no such child, return none', '    node = the child with that letter', '  return every marked node below node'],
    delete: ['delete(word)', '  follow the letters of word', '  if the last node is not marked, return', '  remove the mark', '  while node has no mark and no children', '    remove node and go up'],
  }, 'insert'),
  run,
  draw: drawLetters,
}
export default topic

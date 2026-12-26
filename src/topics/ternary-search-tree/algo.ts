import type { OpsInput, Topic } from '../../engine/types.ts'
import { codeFor } from '../../engine/lists.ts'
import { plural } from '../../engine/record.ts'
import type { TreeDot } from '../../engine/tree.ts'
import { drawLetters, notWhole, quote, wordInput, wordLegend, wordList, wordOps, wordStart, type WordState, wordTree } from '../../engine/words.ts'

type Side = 'left' | 'mid' | 'right'
interface Node { id: number; letter: string; left: Node | null; mid: Node | null; right: Node | null; end: boolean }

function run({ ops }: OpsInput<string>) {
  let ids = 0
  let root: Node | null = null
  const count = (n: Node | null): number => (n ? 1 + count(n.left) + count(n.mid) + count(n.right) : 0)
  const t = wordTree((): TreeDot[] => {
    const out: TreeDot[] = []
    let column = 0
    // A node stands right above its middle child, with the left part before it and the right part after it.
    const visit = (n: Node, depth: number, parent?: Node, side?: Side): number => {
      if (n.left) visit(n.left, depth + 1, n, 'left')
      const order = n.mid ? visit(n.mid, depth + 1, n, 'mid') : (column += 2)
      out.push({ id: String(n.id), text: n.letter, order, depth, parent: parent && String(parent.id), tone: t.tones.get(n) ?? 'idle', edge: t.edges.has(n) ? 'focus' : undefined, dash: side !== 'mid', ring: n.end ? 'ink' : undefined })
      if (n.right) visit(n.right, depth + 1, n, 'right')
      return order
    }
    if (root) visit(root, 0)
    return out.map(n => ({ ...n, order: n.order - 2 }))
  }, () => count(root))

  /** Follows the word. `path` holds each node on the way, and the side where it was left. */
  function follow(word: string, line: { same: number; other: number; miss: number }, adds = false, lost = `${quote(word)} is not in the tree`) {
    const path: [Node, Side][] = []
    let node: Node | null = root
    let fresh = 0
    for (;;) {
      const letter = word[t.at]
      const known = !!node
      if (!node) {
        const [last, side] = path.at(-1) ?? []
        if (!adds) {
          t.say(line.miss, last ? `There is nothing ${side === 'mid' ? `below ${quote(last.letter)}` : `on the ${side} of ${quote(last.letter)}`}, so ${lost}.` : `The tree is empty, so ${lost}.`)
          return null
        }
        node = { id: ids++, letter, left: null, mid: null, right: null, end: false }
        fresh++
        if (last) last[side!] = node
        else root = node
        t.edges.add(node)
        t.paint([node, 'move'])
        t.say(line.miss, `${last ? `There is nothing ${side === 'mid' ? `below ${quote(last.letter)}` : `on the ${side} of ${quote(last.letter)}`}` : 'The tree is empty'}, so add a node for ${quote(letter)}.`)
      }
      if (path.length) t.edges.add(node)
      t.visit()
      if (known) t.paint([node, 'look'])
      if (letter === node.letter) {
        t.at++
        if (t.at === word.length) {
          if (known) t.say(line.same, `${quote(letter)} is the same letter, and it is the last one of ${quote(word)}.`)
          path.push([node, 'mid'])
          return { node, path, fresh }
        }
        if (known) t.say(line.same, `${quote(letter)} is the same letter. Go down the middle to the next letter, ${quote(word[t.at])}.`)
        path.push([node, 'mid'])
        node = node.mid
      } else {
        const side: Side = letter < node.letter ? 'left' : 'right'
        t.say(line.other, `${quote(letter)} comes ${side === 'left' ? 'before' : 'after'} ${quote(node.letter)} in the alphabet, so go ${side}. The letter stays ${quote(letter)}.`)
        path.push([node, side])
        node = node[side]
      }
    }
  }
  const below = (n: Node | null, start: string): string[] => (n ? [...below(n.left, start), ...(n.end ? [start + n.letter] : []), ...below(n.mid, start + n.letter), ...below(n.right, start)] : [])

  return t.play(ops, {
    insert(word) {
      const { node, fresh } = follow(word, { same: 6, other: 5, miss: 3 }, true)!
      const known = node.end
      node.end = true
      t.paint([node, 'done'])
      t.say(7, known ? `A word already ends here, so ${quote(word)} was in the tree before.` : `Mark this node, because a word ends here. ${fresh ? `${quote(word)} needed ${plural(fresh, 'new node')}.` : `${quote(word)} needed no new node at all.`}`)
    },
    search(word) {
      const hit = follow(word, { same: 5, other: 4, miss: 3 })
      if (!hit) return
      t.paint([hit.node, hit.node.end ? 'done' : 'look'])
      t.say(6, hit.node.end ? `The last node is marked, so ${quote(word)} is in the tree. It took ${plural(hit.path.length, 'step')} for ${plural(word.length, 'letter')}.` : notWhole(word))
    },
    starts(word) {
      const hit = follow(word, { same: 5, other: 4, miss: 3 }, false, `no word starts with ${quote(word)}`)
      if (!hit) return
      const all: Node[] = [hit.node]
      const gather = (n: Node | null) => {
        if (!n) return
        all.push(n)
        gather(n.left)
        gather(n.mid)
        gather(n.right)
      }
      gather(hit.node.mid)
      t.edges.clear()
      t.paint(...all.map(n => [n, 'done'] as [Node, 'done']))
      t.say(6, `Every marked node here and below its middle link ends a word that starts with ${quote(word)}: ${wordList([...(hit.node.end ? [word] : []), ...below(hit.node.mid, word)])}.`)
    },
    delete(word) {
      const hit = follow(word, { same: 1, other: 1, miss: 1 })
      if (!hit) return
      if (!hit.node.end) return t.say(2, `${notWhole(word)} There is nothing to delete.`)
      hit.node.end = false
      t.edges.clear()
      t.paint([hit.node, 'move'])
      t.say(3, `Take away the mark at the end of ${quote(word)}. ${hit.node.mid ? 'Longer words still go through this node, so it stays.' : 'Nothing hangs below its middle link.'}`)
      const { path } = hit
      for (let i = path.length - 1; i >= 0; i--) {
        const [node] = path[i]
        if (node.end || node.mid) break
        const [parent, side] = path[i - 1] ?? []
        const next = node.left && node.right ? replaceBoth(node) : node.left ?? node.right
        if (parent) parent[side!] = next
        else root = next
        t.paint([next, 'done'], [parent, 'look'])
        t.say(5, `No word needs ${quote(node.letter)} any more, so remove it.${next ? ` ${quote(next.letter)} beside it takes its place.` : ''}`)
        if (next || side !== 'mid') break
      }
      t.paint()
      t.say(0, `${quote(word)} is gone, and every other word is still here.`)
    },
  })

  /** As in a binary search tree: the next letter on the right takes the place of a node with letters on both sides. */
  function replaceBoth(node: Node) {
    let up = node
    let next = node.right!
    while (next.left) [up, next] = [next, next.left]
    if (up !== node) {
      up.left = next.right
      next.right = node.right
    }
    next.left = node.left
    return next
  }
}

const walkCode = ['    if node = null, return not found', '    if letter != node.letter, go left or right', '    else go to the middle, take next letter']
const topic: Topic<OpsInput<string>, WordState> = {
  slug: 'ternary-search-tree',
  title: 'Ternary search tree',
  input: wordInput,
  ops: wordOps,
  start: wordStart,
  legend: wordLegend,
  pseudo: codeFor({
    insert: ['insert(word)', '  node = root, letter = first letter', '  until every letter is used', '    if node = null, make node(letter)', '    // a node has a left, middle, right link', '    if letter != node.letter, go left or right', '    else go to the middle, take next letter', '  mark the last node as the end of a word'],
    search: ['search(word)', '  node = root, letter = first letter', '  until every letter is used', ...walkCode, '  return whether the last node is marked'],
    starts: ['startsWith(prefix)', '  node = root, letter = first letter', '  until every letter is used', ...walkCode, '  return every word below the middle link'],
    delete: ['delete(word)', '  follow the letters of word', '  if the last node is not marked, return', '  remove the mark', '  while node has no mark and no middle', '    remove node as in a search tree, go up'],
  }, 'insert'),
  run,
  draw: drawLetters,
}
export default topic

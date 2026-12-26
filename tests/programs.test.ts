// Needs Python 3.10+ and g++ on the PATH. Compiled files go to .cache.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { promisify } from 'node:util'
import { ready } from '../src/data/registry.ts'

const sh = promisify(execFile)
const root = new URL('..', import.meta.url)
const opts = { cwd: root, env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } }
mkdirSync(new URL('.cache/bin/', root), { recursive: true })

const words = (s: string) => s.trim().split(/\s+/).join(' ')
// What each program prints when a student runs it as shown. The sorts all print the same list.
const prints: Record<string, { py: string; cpp: string; optimized?: string }> = {
  'avl-tree': { py: 'True False', cpp: 'found missing' },
  'dijkstra-heap-version': { py: "7 ['A', 'C', 'D']", cpp: '7 0 2 3' },
  'longest-common-subsequence': { py: 'ONE', cpp: 'ONE', optimized: '3' },
  'k-d-tree': { py: '(81, 35)', cpp: '81 35' },
  'external-merge-sort': { py: "['8', '17', '25', '42', '68', '91']", cpp: '8 17 25 42 68 91' },
  ...Object.fromEntries(['singly-linked-list', 'doubly-linked-list', 'circular-linked-list', 'circular-doubly-linked-list'].map(s => [s, { py: '[42, 68, 53, 25, 91] 3', cpp: '42 68 53 25 91 3' }])),
  'overflow-underflow-and-the-free-list': { py: 'overflow [25, 68, 42]', cpp: 'overflow 25 68 42' },
  'reversing-a-linked-list': { py: '[8, 91, 25, 68, 17, 42]', cpp: '8 91 25 68 17 42' },
  'merging-two-sorted-lists': { py: '[8, 17, 25, 34, 42, 53, 60, 91]', cpp: '8 17 25 34 42 53 60 91' },
  'cycle-detection-tortoise-and-hare': { py: 'D None', cpp: 'D no loop' },
  'polynomial-addition-with-linked-lists': { py: '[(5, 4), (4, 3), (9, 2), (11, 0)]', cpp: '5x^4 4x^3 9x^2 11x^0' },
  ...Object.fromEntries(['stack-using-an-array', 'stack-using-a-linked-list'].map(s => [s, { py: '68 17 42', cpp: '68 17 42' }])),
  ...Object.fromEntries(['queue-using-an-array', 'queue-using-a-linked-list', 'queue-using-two-stacks'].map(s => [s, { py: '42 17 68', cpp: '42 17 68' }])),
  'circular-queue': { py: '17 68 25', cpp: '17 68 25' },
  'deque': { py: '91 68 42', cpp: '91 68 42' },
  'priority-queue': { py: 'B D A C', cpp: 'B D A C' },
  'balanced-brackets': { py: 'True False', cpp: 'balanced not balanced' },
  'infix-to-postfix': { py: 'A B C D - * +', cpp: 'A B C D - * +' },
  'infix-to-prefix': { py: '- * + A B C D', cpp: '- * + A B C D' },
  'evaluating-a-postfix-expression': { py: '48', cpp: '48' },
  'binary-tree-terms-and-types-full-complete-extended': { py: '5 3 2 True True 6', cpp: '5 3 2 true true 6' },
  'binary-tree-array-and-linked-representation': { py: '[50, 30, 70, 20, 40, None, 80] 30 True', cpp: '50 30 70 20 40 -1 80 30 true' },
  'traversals-preorder-inorder-postorder-level-order': { py: 'A B D E C D B E A C D E B C A A B C D E', cpp: 'ABDEC DBEAC DEBCA ABCDE' },
  'building-a-tree-from-its-traversals': { py: 'DHEBFGCA ABDEHCFG', cpp: 'DHEBFGCA ABDEHCFG' },
  'expression-tree': { py: '((8 - 3) * (4 + 2)) 30', cpp: '((8 - 3) * (4 + 2)) 30' },
  'threaded-binary-tree': { py: '[20, 30, 40, 50, 60, 70, 80]', cpp: '20 30 40 50 60 70 80' },
  ...Object.fromEntries(['binary-search-tree', 'red-black-tree', 'splay-tree', 'treap', 'scapegoat-tree', 'multi-way-search-tree', '2-3-4-tree', 'b-tree', 'skip-list'].map(s => [s, { py: '[20, 40, 50, 60, 70, 80] True False', cpp: '20 40 50 60 70 80 found missing' }])),
  'b-plus-tree': { py: '[50, 60, 70, 80] True False', cpp: '50 60 70 80 found missing' },
  ...Object.fromEntries(['trie', 'compressed-trie-radix-tree', 'ternary-search-tree'].map(s => [s, { py: "['car', 'card'] True False", cpp: 'car card found missing' }])),
  'disjoint-sets-union-find': { py: 'True False False', cpp: 'true false false' },
  'lowest-common-ancestor': { py: 'B A', cpp: 'B A' },
}
const sorted = { py: '[8, 17, 25, 42, 68, 91]', cpp: '8 17 25 42 68 91' }

async function build(source: string, out: string) {
  const flags = ['-std=c++17', '-Wall', '-Wextra', '-Werror', ...(out.endsWith('all.exe') ? ['-Wno-return-type', '-Wno-unused-function', '-O1'] : ['-O0'])]
  await sh('g++', [...flags, source, '-o', out], opts)
  return (await sh(out, [], opts)).stdout
}

test('programs', { concurrency: Math.max(4, availableParallelism() - 4) }, async t => {
  const jobs = [
    t.test('python programs are correct', async () => assert.match((await sh('python', ['tests/programs.py'], opts)).stdout, /python ok/)),
    t.test('c++ programs are correct', async () => assert.match(await build('tests/programs.cpp', '.cache/bin/all.exe'), /c\+\+ ok/)),
    t.test('python trees are correct', async () => assert.match((await sh('python', ['tests/trees.py'], opts)).stdout, /trees ok/)),
    t.test('c++ trees are correct', async () => assert.match(await build('tests/trees.cpp', '.cache/bin/trees-all.exe'), /trees ok/)),
  ]
  for (const slug of ready) for (const version of ['readable', 'optimized'] as const) {
    const base = `src/topics/${slug}/${version}`
    const want = prints[slug] ?? sorted
    if (existsSync(new URL(`${base}.py`, root))) {
      jobs.push(t.test(`${base}.py runs as shown`, async () => assert.equal(words((await sh('python', [`${base}.py`], opts)).stdout), (version === 'optimized' && want.optimized) || want.py)))
    }
    if (existsSync(new URL(`${base}.cpp`, root))) {
      jobs.push(t.test(`${base}.cpp compiles and runs as shown`, async () => assert.equal(words(await build(`${base}.cpp`, `.cache/bin/${slug}-${version}.exe`)), (version === 'optimized' && want.optimized) || want.cpp)))
    }
  }
  await Promise.all(jobs)
})

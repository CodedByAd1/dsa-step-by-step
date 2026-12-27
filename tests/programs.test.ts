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
  'array-operations-traverse-insert-delete': { py: '42 [17, 50, 68, 25]', cpp: '42: 17 50 68 25' },
  'multidimensional-arrays-and-address-calculation': { py: '224 228 256', cpp: '224 228 256' },
  'sparse-matrix-as-triplets': { py: '(3, 4) [(0, 2, 3), (1, 0, 4), (2, 1, 5), (2, 3, 6)] True', cpp: '0 2 3 1 0 4 2 1 5 2 3 6 true' },
  ...Object.fromEntries(['simple', 'fast'].map(s => [`sparse-matrix-transpose-${s}`, { py: '[(0, 1, 4), (1, 2, 5), (2, 0, 3), (3, 2, 6)]', cpp: '0 1 4 1 2 5 2 0 3 3 2 6' }])),
  ...Object.fromEntries(['matrix-multiplication-standard', 'strassen-matrix-multiplication optimized'].map(s => [s, { py: '[[20, 16], [56, 34]]', cpp: '20 16 56 34' }])),
  ...Object.fromEntries(['matrix-multiplication-divide-and-conquer', 'strassen-matrix-multiplication'].map(s => [s, { py: '[[19, 22], [43, 50]]', cpp: '19 22 43 50' }])),
  'recursion-and-the-call-stack-factorial': { py: '120', cpp: '120' },
  'recursion-fibonacci': { py: '[0, 1, 1, 2, 3, 5, 8, 13, 21, 34]', cpp: '0 1 1 2 3 5 8 13 21 34' },
  'euclids-gcd': { py: '6 1', cpp: '6 1' },
  'fast-exponentiation': { py: '1594323', cpp: '1594323' },
  'tower-of-hanoi': { py: '1 A C 2 A B 1 C B 3 A C 1 B A 2 B C 1 A C', cpp: '1 A C 2 A B 1 C B 3 A C 1 B A 2 B C 1 A C' },
  'maximum-subarray-divide-and-conquer': { py: '6', cpp: '6' },
  'maximum-subarray-kadane': { py: '(6, 3, 6)', cpp: '6 3 6' },
  'sieve-of-eratosthenes': { py: '[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]', cpp: '2 3 5 7 11 13 17 19 23 29' },
  'graph-terms-directed-multigraph-weighted': { py: "['A', 'B', 'D'] 3 2 1 True True", cpp: 'ABD 3 2 1 1 1' },
  'graph-representations-adjacency-matrix-and-list': { py: '0 1 1 0 1 0 1 0 1 1 0 1 0 0 1 0 0 [1, 2] 1 [0, 2] 2 [0, 1, 3] 3 [2]', cpp: '0 1 1 0 1 0 1 0 1 1 0 1 0 0 1 0 0: 1 2 1: 0 2 2: 0 1 3 3: 2' },
  'graph-representations-adjacency-matrix-and-list optimized': { py: '[0, 2, 4, 7, 8] [1, 2, 0, 2, 0, 1, 3, 2] [0, 1, 3]', cpp: '0 2 4 7 8 1 2 0 2 0 1 3 2 0 1 3' },
  'path-matrix-warshalls-algorithm': { py: '0 1 1 1 0 0 1 1 0 0 0 1 0 0 0 0', cpp: '0 1 1 1 0 0 1 1 0 0 0 1 0 0 0 0' },
  'breadth-first-search': { py: "{'A': 0, 'B': 1, 'C': 1, 'D': 2, 'E': 3}", cpp: '0 1 1 2 3' },
  'depth-first-search': { py: "['A', 'B', 'D', 'C', 'E']", cpp: '0 1 3 2 4' },
  'connected-components': { py: "{'A': 1, 'B': 1, 'C': 2, 'D': 2, 'E': 3}", cpp: '1 1 2 2 3' },
  'cycle-detection': { py: 'True False False True', cpp: 'true false false true' },
  'bipartite-check': { py: "{'A': 0, 'B': 1, 'D': 1, 'C': 0} None", cpp: 'true 0 1 0 1 false' },
  'topological-sort-dfs': { py: "['B', 'A', 'C', 'D'] None", cpp: '1 0 2 3 0' },
  'topological-sort-kahn': { py: "['A', 'B', 'C', 'D'] None", cpp: '0 1 2 3 0' },
  'strongly-connected-components-kosaraju': { py: "[['A', 'C', 'B'], ['D', 'E']]", cpp: '1 1 1 2 2' },
  'strongly-connected-components-tarjan': { py: "[['E', 'D'], ['C', 'B', 'A']]", cpp: '2 2 2 1 1' },
  'articulation-points-and-bridges': { py: "['C', 'D'] [('D', 'E'), ('C', 'D')]", cpp: '2 3 3-4 2-3' },
  'biconnected-components': { py: "[('C', 'D')] [('A', 'B'), ('B', 'C'), ('C', 'A')]", cpp: '2-3 0-1 1-2 2-0' },
  'euler-path-and-circuit-hierholzer': { py: '[0, 4, 3, 2, 1, 3, 0, 1, 4] None', cpp: '0 4 3 2 1 3 0 1 4 0' },
  'shortest-paths-in-a-dag': { py: "{'A': 0, 'B': 4, 'C': 2, 'D': 1}", cpp: '0 4 2 1' },
  'dijkstra-array-version': { py: "{'A': 0, 'B': 7, 'C': 3, 'D': 5} C", cpp: '0 7 3 5 2' },
  'bellman-ford': { py: '[0, 4, 7, 9] None', cpp: 'true 0 4 7 9 false' },
  ...Object.fromEntries(['floyd-warshall', 'johnsons-algorithm'].map(s => [s, { py: '0 3 2 4 5 0 -1 1 6 9 0 2 4 7 6 0', cpp: '0 3 2 4 5 0 -1 1 6 9 0 2 4 7 6 0' }])),
  'a-star-search': { py: "(12, ['A', 'C', 'D'])", cpp: '0 2 3' },
  'prims-algorithm': { py: "[('A', 'C'), ('C', 'B'), ('B', 'D')] 9", cpp: '0-2 2-1 1-3 9' },
  'kruskals-algorithm': { py: '[(1, 3), (0, 2), (1, 2)] 9', cpp: '1-3 0-2 1-2 9' },
  'boruvkas-algorithm': { py: '[(0, 2), (1, 2), (1, 3)] 9', cpp: '0-2 1-3 1-2 9' },
  ...Object.fromEntries(['ford-fulkerson', 'edmonds-karp', 'dinic'].map(s => [`maximum-flow-${s}`, { py: '12', cpp: '12' }])),
  'bipartite-matching-augmenting-paths': { py: "[('A', 2), ('B', 1), ('C', 3)]", cpp: '1-0 0-1 2-2' },
  'bipartite-matching-hopcroft-karp': { py: "[('A', 2), ('B', 1), ('C', 3)]", cpp: '0-1 1-0 2-2' },
  'assignment-problem-hungarian-method': { py: '[0, 2, 1] 15', cpp: '0 2 1 15' },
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
  'sequential-search': { py: '3 -1', cpp: '3 -1' },
  'binary-search': { py: '2 -1', cpp: '2 -1' },
  ...Object.fromEntries(['jump-search', 'interpolation-search', 'exponential-search'].map(s => [s, { py: '4 -1', cpp: '4 -1' }])),
  'finding-minimum-and-maximum-divide-and-conquer': { py: '8 91', cpp: '8 91' },
  ...Object.fromEntries(['quickselect', 'randomized-select', 'median-of-medians', 'using-a-heap'].map(s => [`kth-smallest-${s}`, { py: '25', cpp: '25' }])),
  'approximate-selection-by-sampling': { py: 'True', cpp: 'close' },
  'dictionary-and-hash-functions-division-multiplication-mid-square-folding': { py: '38 10 64 4 Asha None', cpp: '38 10 64 4 Asha none' },
  ...Object.fromEntries(['separate-chaining', 'linear-probing', 'quadratic-probing', 'double-hashing', 'cuckoo-hashing', 'perfect-hashing'].map(s => [s, { py: 'True False', cpp: 'found missing' }])),
  'rehashing': { py: '5 5 5 11 True False', cpp: '5 5 5 11 found missing' },
  'universal-hashing': { py: '28 True', cpp: '28 few' },
  'extendible-hashing': { py: '[[12, 48], [5], [30, 26], [5]] True False', cpp: '| 12 48 | 5 | 30 26 | 5 | found missing' },
  'bloom-filter': { py: 'True False True', cpp: 'probably no probably' },
  'bloom-filter optimized': { py: 'True True', cpp: '1000 few wrong' },
  'min-heap': { py: '[8, 12, 18, 25, 33]', cpp: '8 12 18 25 33' },
  'max-heap': { py: '[95, 71, 65, 52, 40]', cpp: '95 71 65 52 40' },
  'd-ary-heap': { py: '[7, 11, 15, 22, 26, 30, 41]', cpp: '7 11 15 22 26 30 41' },
  'building-a-heap-in-linear-time': { py: '[42, 34, 38, 25, 12, 8, 17]', cpp: '42 34 38 25 12 8 17' },
  'min-max-heap': { py: '8 71 19 65', cpp: '8 71 19 65' },
  'deap': { py: '5 45 8 40', cpp: '5 45 8 40' },
  ...Object.fromEntries(['leftist-heap', 'skew-heap'].map(s => [s, { py: '[3, 5, 9, 14, 21]', cpp: '3 5 9 14 21' }])),
  'binomial-heap': { py: '[3, 6, 10, 19, 24]', cpp: '3 6 10 19 24' },
  'lazy-binomial-heap': { py: '[6, 10, 19, 24, 37]', cpp: '6 10 19 24 37' },
  'fibonacci-heap': { py: '3 [5, 10, 12, 17, 24]', cpp: '3 5 10 12 17 24' },
  'pairing-heap': { py: '[2, 4, 11, 19, 25]', cpp: '2 4 11 19 25' },
  'heap-and-search-tree-compared': { py: '(True, 9) (True, 4) 11 11', cpp: 'heap looked at 9, tree at 4. Smallest: 11 11' },
  'fibonacci-recursion-memoization-and-table': { py: '6765 6765 6765', cpp: '6765 6765 6765', optimized: '6765' },
  '0-1-knapsack': { py: '(37, [0, 1, 3])', cpp: '37: 0 1 3', optimized: '37' },
  'matrix-chain-multiplication': { py: "(26000, '((A(BC))D)')", cpp: '26000 ((A(BC))D)' },
  'optimal-binary-search-tree': { py: '26 (2, (0, None, (1, None, None)), (3, None, None))', cpp: '26: 2 0 1 3', optimized: '26' },
  'travelling-salesman-held-karp': { py: '(80, [0, 2, 3, 1, 0])', cpp: '80: 0 2 3 1 0' },
  'multistage-graph': { py: "(13, ['S', 'B', 'E', 'T'])", cpp: '13: 0 2 5 6' },
  'coin-change': { py: '[5, 5] None', cpp: '5 5 impossible' },
  'edit-distance': { py: '3 replace K by S, replace E by I, add G', cpp: '3 replace K by S replace E by I add G', optimized: '3' },
  'longest-increasing-subsequence': { py: '[10, 22, 33, 50, 60, 80]', cpp: '10 22 33 50 60 80' },
  'longest-increasing-subsequence optimized': { py: '[10, 22, 33, 41, 60, 80]', cpp: '10 22 33 41 60 80' },
  'rod-cutting': { py: '(22, [2, 6])', cpp: '22: 2 6' },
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
    t.test('python graphs are correct', async () => assert.match((await sh('python', ['tests/graphs.py'], opts)).stdout, /graphs ok/)),
    t.test('c++ graphs are correct', async () => assert.match(await build('tests/graphs.cpp', '.cache/bin/graphs-all.exe'), /graphs ok/)),
    t.test('python searches and hash tables are correct', async () => assert.match((await sh('python', ['tests/hashes.py'], opts)).stdout, /hashes ok/)),
    t.test('c++ searches and hash tables are correct', async () => assert.match(await build('tests/hashes.cpp', '.cache/bin/hashes-all.exe'), /hashes ok/)),
    t.test('python heaps are correct', async () => assert.match((await sh('python', ['tests/heaps.py'], opts)).stdout, /heaps ok/)),
    t.test('c++ heaps are correct', async () => assert.match(await build('tests/heaps.cpp', '.cache/bin/heaps-all.exe'), /heaps ok/)),
    t.test('python dynamic programming is correct', async () => assert.match((await sh('python', ['tests/dynamic.py'], opts)).stdout, /dynamic ok/)),
    t.test('c++ dynamic programming is correct', async () => assert.match(await build('tests/dynamic.cpp', '.cache/bin/dynamic-all.exe'), /dynamic ok/)),
    t.test('python arrays, matrices and recursion are correct', async () => assert.match((await sh('python', ['tests/arrays.py'], opts)).stdout, /arrays ok/)),
    t.test('c++ arrays, matrices and recursion are correct', async () => assert.match(await build('tests/arrays.cpp', '.cache/bin/arrays-all.exe'), /arrays ok/)),
  ]
  for (const slug of ready) for (const version of ['readable', 'optimized'] as const) {
    const base = `src/topics/${slug}/${version}`
    const want = prints[`${slug} ${version}`] ?? prints[slug] ?? sorted
    if (existsSync(new URL(`${base}.py`, root))) {
      jobs.push(t.test(`${base}.py runs as shown`, async () => assert.equal(words((await sh('python', [`${base}.py`], opts)).stdout), (version === 'optimized' && want.optimized) || want.py)))
    }
    if (existsSync(new URL(`${base}.cpp`, root))) {
      jobs.push(t.test(`${base}.cpp compiles and runs as shown`, async () => assert.equal(words(await build(`${base}.cpp`, `.cache/bin/${slug}-${version}.exe`)), (version === 'optimized' && want.optimized) || want.cpp)))
    }
  }
  await Promise.all(jobs)
})

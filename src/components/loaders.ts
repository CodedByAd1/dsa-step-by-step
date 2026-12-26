import type { Topic } from '../engine/types.ts'

/** Each topic is its own small file, downloaded only when someone opens it. */
const loaders: Record<string, () => Promise<{ default: Topic }>> = {
  'bubble-sort': () => import('../topics/bubble-sort/algo.ts'),
  'cocktail-sort': () => import('../topics/cocktail-sort/algo.ts'),
  'selection-sort': () => import('../topics/selection-sort/algo.ts'),
  'insertion-sort': () => import('../topics/insertion-sort/algo.ts'),
  'shell-sort': () => import('../topics/shell-sort/algo.ts'),
  'merge-sort': () => import('../topics/merge-sort/algo.ts'),
  'quick-sort-lomuto-partition': () => import('../topics/quick-sort-lomuto-partition/algo.ts'),
  'quick-sort-hoare-partition': () => import('../topics/quick-sort-hoare-partition/algo.ts'),
  'randomized-quick-sort': () => import('../topics/randomized-quick-sort/algo.ts'),
  'three-way-quick-sort': () => import('../topics/three-way-quick-sort/algo.ts'),
  'heap-sort': () => import('../topics/heap-sort/algo.ts'),
  'counting-sort': () => import('../topics/counting-sort/algo.ts'),
  'radix-sort': () => import('../topics/radix-sort/algo.ts'),
  'bucket-sort': () => import('../topics/bucket-sort/algo.ts'),
  'tree-sort': () => import('../topics/tree-sort/algo.ts'),
  'timsort': () => import('../topics/timsort/algo.ts'),
  'introsort': () => import('../topics/introsort/algo.ts'),
  'external-merge-sort': () => import('../topics/external-merge-sort/algo.ts'),
  'singly-linked-list': () => import('../topics/singly-linked-list/algo.ts'),
  'doubly-linked-list': () => import('../topics/doubly-linked-list/algo.ts'),
  'circular-linked-list': () => import('../topics/circular-linked-list/algo.ts'),
  'circular-doubly-linked-list': () => import('../topics/circular-doubly-linked-list/algo.ts'),
  'overflow-underflow-and-the-free-list': () => import('../topics/overflow-underflow-and-the-free-list/algo.ts'),
  'reversing-a-linked-list': () => import('../topics/reversing-a-linked-list/algo.ts'),
  'merging-two-sorted-lists': () => import('../topics/merging-two-sorted-lists/algo.ts'),
  'cycle-detection-tortoise-and-hare': () => import('../topics/cycle-detection-tortoise-and-hare/algo.ts'),
  'polynomial-addition-with-linked-lists': () => import('../topics/polynomial-addition-with-linked-lists/algo.ts'),
  'stack-using-an-array': () => import('../topics/stack-using-an-array/algo.ts'),
  'stack-using-a-linked-list': () => import('../topics/stack-using-a-linked-list/algo.ts'),
  'balanced-brackets': () => import('../topics/balanced-brackets/algo.ts'),
  'infix-to-postfix': () => import('../topics/infix-to-postfix/algo.ts'),
  'infix-to-prefix': () => import('../topics/infix-to-prefix/algo.ts'),
  'evaluating-a-postfix-expression': () => import('../topics/evaluating-a-postfix-expression/algo.ts'),
  'queue-using-an-array': () => import('../topics/queue-using-an-array/algo.ts'),
  'queue-using-a-linked-list': () => import('../topics/queue-using-a-linked-list/algo.ts'),
  'circular-queue': () => import('../topics/circular-queue/algo.ts'),
  'deque': () => import('../topics/deque/algo.ts'),
  'priority-queue': () => import('../topics/priority-queue/algo.ts'),
  'queue-using-two-stacks': () => import('../topics/queue-using-two-stacks/algo.ts'),
  'avl-tree': () => import('../topics/avl-tree/algo.ts'),
  'dijkstra-heap-version': () => import('../topics/dijkstra-heap-version/algo.ts'),
  'longest-common-subsequence': () => import('../topics/longest-common-subsequence/algo.ts'),
  'k-d-tree': () => import('../topics/k-d-tree/algo.ts'),
}

const loaded = new Map<string, Promise<Topic>>()
export function loadTopic(slug: string) {
  if (!loaded.has(slug)) loaded.set(slug, loaders[slug]().then(m => m.default))
  return loaded.get(slug)!
}

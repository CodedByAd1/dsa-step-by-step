import type { Topic } from '../engine/types.ts'

/** Each topic is its own small file, downloaded only when someone opens it. */
const loaders: Record<string, () => Promise<{ default: Topic }>> = {
  'quick-sort-lomuto-partition': () => import('../topics/quick-sort-lomuto-partition/algo.ts'),
  'merge-sort': () => import('../topics/merge-sort/algo.ts'),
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

import type { Topic } from '../../engine/types.ts'
import type { GraphInput } from '../../engine/graphs.ts'
import type { Net } from '../../engine/network.ts'
import { augment, flowTopic } from '../../engine/flow.ts'

const topic: Topic<GraphInput, Net> = {
  ...flowTopic,
  slug: 'maximum-flow-edmonds-karp',
  title: 'Edmonds-Karp',
  legend: [['look', 'Reached by the search'], ['move', 'Waiting in the queue'], ['done', 'Path from source to sink'], ['focus', 'Here now, or edge with flow'], ['soft', 'Full edge']],
  pseudo: [
    'edmondsKarp(graph, source, sink)',
    '  flow of every edge = 0',
    '  repeat',
    '    find the path with fewest edges, by BFS',
    '    if there is none, return the total',
    '    x = least free space on the path',
    '    for each edge on the path',
    '      forward: flow + x, backward: flow - x',
  ],
  run: g => augment(g, true),
}
export default topic

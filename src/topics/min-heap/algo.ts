import { inserts, plainHeap } from '../../engine/heaps.ts'

export default plainHeap({ slug: 'min-heap', title: 'Min heap', start: { ops: inserts(12, 25, 18, 40, 33, 51, 22, 64, 47, 8) } })

import { inserts, plainHeap } from '../../engine/heaps.ts'

export default plainHeap({ slug: 'max-heap', title: 'Max heap', max: true, start: { ops: inserts(88, 71, 65, 40, 52, 31, 58, 12, 27, 95) } })

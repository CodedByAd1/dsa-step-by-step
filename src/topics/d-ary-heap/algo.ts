import { inserts, plainHeap } from '../../engine/heaps.ts'

export default plainHeap({ slug: 'd-ary-heap', title: 'D-ary heap', d: 4, start: { ops: [...inserts(7, 15, 22, 11, 30, 41, 26, 19, 37, 55, 48, 29, 34), ['take']] } })

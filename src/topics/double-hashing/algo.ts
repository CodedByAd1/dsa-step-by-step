import type { OpsInput, Topic } from '../../engine/types.ts'
import { M, probe, probeCode, probing, type Table } from '../../engine/hashing.ts'

/** From 1 to 7. It must never be 0, or every try would hit the same place. */
const jump = (key: number) => 7 - (key % 7)
const place = (key: number, i: number) => (key + i * jump(key)) % M

const topic: Topic<OpsInput, Table> = {
  slug: 'double-hashing',
  title: 'Double hashing',
  ...probing,
  pseudo: probeCode('  step = 7 - key mod 7, for i = 0 to m - 1', '(key mod m + i * step) mod m'),
  run: input => probe(input, {
    place,
    sum: (key, i) => (i ? `step = 7 - ${key} mod 7 = ${jump(key)}, so (${key % M} + ${i} × ${jump(key)}) mod ${M} = ${place(key, i)}` : `${key} mod ${M} = ${place(key, 0)}`),
    tries: M,
    stuck: 'Every place has been tried.',
  }),
}
export default topic

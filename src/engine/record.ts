import type { Frame, Op, Topic } from './types.ts'

/** Collects the steps of a run. `snap` copies whatever the picture needs at that moment. */
export function recorder<S>(names: string[], snap: () => S) {
  const counts: Record<string, number> = Object.fromEntries(names.map(n => [n, 0]))
  const frames: Frame<S>[] = []
  return {
    counts,
    frames,
    step(line: number, note: string) {
      frames.push({ state: snap(), note, line, counts: { ...counts } })
    },
  }
}

/** Runs every operation so far, and records only the last one. `count` says how much work it has done. */
export function replay<S>(count: () => Record<string, number>, snap: () => S) {
  const rec = recorder([], snap)
  let quiet = false
  const say = (line: number, note: string) => {
    if (quiet) return
    Object.assign(rec.counts, count())
    rec.step(line, note)
  }
  return {
    say,
    run<K = number>(ops: Op<K>[], actions: Record<string, (key: K, place: number) => void>, begin: (last: boolean) => void) {
      ops.forEach(([op, key, place = 0], i) => {
        quiet = i < ops.length - 1
        begin(!quiet)
        actions[op](key!, place)
      })
      return rec.frames
    },
  }
}

export const pseudoOf = (topic: Topic, input: unknown) => (typeof topic.pseudo === 'function' ? topic.pseudo(input) : topic.pseudo)

export const clamp = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v))

/** Moves the middle of a short name, so that the whole name stays inside the area. */
export const inside = (text: string, x: number, a: { x: number; w: number }) => clamp(x, a.x + text.length * 3.5, a.x + a.w - text.length * 3.5)

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/** 1st, 2nd and so on. */
export const nth = (k: number) => `${k}${k % 100 > 10 && k % 100 < 14 ? 'th' : (['th', 'st', 'nd', 'rd'][k % 10] ?? 'th')}`

/** The most keys at this degree, when `max` is the usual number. */
export const roomFor = ({ ops }: Topic, degree: number, max: number) => Math.floor(max * (ops?.room?.(degree) ?? 1))

/** Leaves out what there is no room for: the last numbers, or each new key once the structure is full. */
export function shorten({ ops }: Topic, chosen: any, max: number) {
  if (!ops?.full) return chosen.length > max ? chosen.slice(0, max) : chosen
  const adds = ops.actions.filter(a => a.adds).map(a => a.op)
  const kept: Op<any>[] = []
  for (const op of chosen.ops as Op<any>[]) if (!adds.includes(op[0]) || !ops.full(kept, op[1], max)) kept.push(op)
  return kept.length < chosen.ops.length ? { ...chosen, ops: kept } : chosen
}

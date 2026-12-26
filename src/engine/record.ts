import type { Frame } from './types.ts'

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

export const clamp = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v))

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

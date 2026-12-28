import { useCallback, useEffect, useState } from 'react'

export const SPEEDS = [0.5, 1, 2, 4, 8]

/** With `voiced`, the voice calls next() after each sentence, in place of a fixed time. */
export function usePlayback(total: number, firstSpeed = 1, voiced = false) {
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(firstSpeed)
  const last = total - 1
  const wait = 1100 / speed

  useEffect(() => {
    if (!playing) return
    if (at >= last) return setPlaying(false)
    if (voiced) return
    const timer = setTimeout(() => setAt(at + 1), wait)
    return () => clearTimeout(timer)
  }, [playing, at, last, wait, voiced])

  const go = useCallback((to: number) => {
    setPlaying(false)
    setAt(Math.max(0, Math.min(last, to)))
  }, [last])
  const restart = useCallback((play: boolean) => {
    setAt(0)
    setPlaying(play)
  }, [])

  return {
    at: Math.min(at, last), last, playing, speed, setSpeed, go, restart, setPlaying,
    next: () => setAt(Math.min(last, at + 1)),
    toggle: () => (at >= last && !playing ? restart(true) : setPlaying(!playing)),
    /** How long shapes take to glide. Always shorter than the wait, so each step settles before the next. */
    glide: Math.min(450, wait * 0.7),
  }
}
export type Playback = ReturnType<typeof usePlayback>

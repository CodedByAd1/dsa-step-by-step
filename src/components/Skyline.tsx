'use client'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { drawBars } from '../engine/bars.ts'
import { numbers } from '../engine/random.ts'
import type { Box } from '../engine/types.ts'
import quick from '../topics/quick-sort-lomuto-partition/algo.ts'
import { Icon } from './Controls.tsx'
import { Stage } from './Stage.tsx'
import { usePlayback } from './usePlayback.ts'
import { useSmall } from './useSmall.ts'

const FIRST = [34, 71, 18, 55, 92, 26, 63, 9, 80, 47, 14, 88, 39, 67, 22, 51, 96, 30, 75, 12, 58, 84, 43, 20, 69, 36, 90, 61]

/** The top of the home page is a working quick sort, not a picture of one. */
export function Skyline() {
  const small = useSmall()
  const band = useRef<HTMLDivElement>(null)
  const [mixed, setMixed] = useState<number[] | null>(null)
  const values = useMemo(() => (mixed ?? FIRST).slice(0, small ? 14 : 28), [mixed, small])
  const frames = useMemo(() => quick.run(values), [values])
  const play = usePlayback(frames.length, 2)
  const { state, note } = frames[play.at]
  const draw = useCallback((box: Box) => drawBars(state, box), [state])
  const { setPlaying } = play

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let first = true
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) setPlaying(false) // do no work for a picture nobody can see
      else if (first) {
        first = false
        setPlaying(true)
      }
    })
    seen.observe(band.current!)
    return () => seen.disconnect()
  }, [setPlaying])

  return (
    <div className="skyline" data-theme="dark" ref={band}>
      <div className="wrap">
        <h1>See every step an algorithm takes</h1>
        <p className="lead">Pick a data structure or algorithm, give it your own input, and follow each step in plain English.</p>
        <p className="live"><strong>Quick sort, running now:</strong> {note}</p>
        <div className="live-buttons">
          <button type="button" onClick={play.toggle}><Icon name={play.playing ? 'pause' : 'play'} />{play.playing ? 'Pause' : 'Play'}</button>
          <button type="button" onClick={() => {
            setMixed(numbers(28, 'random'))
            play.restart(true)
          }}>Shuffle</button>
          <Link prefetch={false} href="/topics/quick-sort-lomuto-partition">Open quick sort</Link>
        </div>
      </div>
      <Stage draw={draw} glide={play.glide} label={`Bars being sorted by quick sort. ${note}`} />
    </div>
  )
}

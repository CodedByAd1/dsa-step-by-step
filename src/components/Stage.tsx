'use client'
import { type ReactNode, useEffect, useRef } from 'react'
import { createPainter, type Painter } from '../engine/paint.ts'
import type { Box, Shape } from '../engine/types.ts'

interface Props {
  draw: (box: Box) => Shape[]
  glide: number
  label: string
  onTap?: (x: number, y: number, box: Box) => void
  children?: ReactNode
}

export function Stage({ draw, glide, label, onTap, children }: Props) {
  const holder = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const painter = useRef<Painter | null>(null)
  const box = useRef<Box>({ w: 0, h: 0 })
  const current = useRef(draw)

  useEffect(() => {
    const p = (painter.current = createPainter(canvas.current!))
    const size = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect
      if (w < 50 || h < 50) return // too small to see, and too small to draw in
      box.current = { w, h }
      p.resize(w, h)
      p.show(current.current(box.current), 0)
    })
    size.observe(holder.current!)
    const theme = new MutationObserver(p.retheme)
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    return () => {
      size.disconnect()
      theme.disconnect()
      p.stop()
    }
  }, [])

  useEffect(() => {
    current.current = draw
    if (!box.current.w) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    painter.current!.show(draw(box.current), still ? 0 : glide)
    // Only a new picture should start a glide, not a change of speed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draw])

  return (
    <div className={onTap ? 'stage tappable' : 'stage'} ref={holder}>
      <canvas
        ref={canvas}
        role="img"
        aria-label={label}
        onClick={onTap && (e => {
          const r = e.currentTarget.getBoundingClientRect()
          onTap(e.clientX - r.left, e.clientY - r.top, box.current)
        })}
      />
      {children}
    </div>
  )
}

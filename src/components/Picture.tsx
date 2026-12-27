import { Fragment } from 'react'
import { arrowhead, outlined } from '../engine/paint.ts'
import type { Box, Shape } from '../engine/types.ts'

/** The same shapes the canvas draws, as a still image that needs no JavaScript. */
export function Picture({ shapes, box }: { shapes: Shape[]; box: Box }) {
  const f = (n: number) => Math.round(n * 10) / 10
  return (
    <svg className="picture" viewBox={`0 0 ${box.w} ${box.h}`} aria-hidden="true">
      {shapes.map(s => {
        const stroked = s.hollow || s.kind === 'line'
        const paint = stroked
          ? { fill: 'none', stroke: `var(--${s.tone})`, strokeWidth: s.width ?? 2 }
          : { fill: `var(--${s.tone})`, ...(outlined(s) && { stroke: `var(--edge-${s.tone}, none)`, strokeWidth: 1.5 }) }
        const text = s.text && <text x={f(s.x)} y={f(s.y)} fontSize={f(s.size ?? 14)} fill={`var(--${s.kind === 'text' ? '' : 'on-'}${s.tone})`}>{s.text}</text>
        const head = s.arrow && arrowhead(s)
        return (
          <g key={s.id} opacity={s.alpha}>
            {(stroked ? [{ ...paint, stroke: `var(--edge-${s.tone}, none)`, strokeWidth: (s.width ?? 2) + 2 }, paint] : [paint]).map((paint, i) => (
              <Fragment key={i}>
                {s.kind === 'line' && <line x1={f(s.x)} y1={f(s.y)} x2={f(s.x2!)} y2={f(s.y2!)} {...paint} />}
                {s.kind === 'dot' && <circle cx={f(s.x)} cy={f(s.y)} r={f(s.r!)} {...paint} />}
                {s.kind === 'area' && <polygon points={s.corners!.map(p => p.map(f).join()).join(' ')} {...paint} />}
                {s.kind === 'box' && <rect x={f(s.x - s.w! / 2)} y={f(s.y - s.h! / 2)} width={f(s.w!)} height={f(s.h!)} rx={s.r} {...paint} />}
              </Fragment>
            ))}
            {head && <polygon points={[head.tip, head.left, head.right].map(p => p.map(f).join()).join(' ')} fill={`var(--${s.tone})`} />}
            {text}
          </g>
        )
      })}
    </svg>
  )
}

'use client'
import { useEffect, useRef, useState } from 'react'
import {
  BoxGeometry, CanvasTexture, Color, DirectionalLight, EdgesGeometry, Group, HemisphereLight, LineBasicMaterial, LineSegments, Mesh,
  MeshLambertMaterial, PerspectiveCamera, Scene, SphereGeometry, Sprite, SpriteMaterial, WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { Tone } from '../engine/types.ts'
import { areas, type KdState } from '../topics/k-d-tree/algo.ts'

const ball = new SphereGeometry(1, 20, 14)
const block = new BoxGeometry(1, 1, 1)
const edges = new EdgesGeometry(block)

/** Data runs from 0 to 100 with z pointing up. Three.js has y pointing up. */
const spot = (p: number[]) => [p[0] / 50 - 1, p[2] / 50 - 1, 1 - p[1] / 50] as const

function createView(host: HTMLElement) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  host.append(renderer.domElement)
  const scene = new Scene()
  const camera = new PerspectiveCamera(34, 1, 0.1, 50)
  camera.position.set(3, 2.3, 5.1)
  const sun = new DirectionalLight(0xffffff, 1.6)
  sun.position.set(2, 5, 4)
  scene.add(new HemisphereLight(0xffffff, 0x8899aa, 2.2), sun)
  const group = new Group()
  scene.add(group)
  const orbit = new OrbitControls(camera, renderer.domElement)
  orbit.enablePan = orbit.enableZoom = false // keeps the page scrolling normally
  const render = () => renderer.render(scene, camera) // only when something changed, never in a loop
  orbit.addEventListener('change', render)

  const made = new Map<string, { dispose(): void }>()
  const keep = <T extends { dispose(): void }>(key: string, make: () => T) => {
    if (!made.has(key)) made.set(key, make())
    return made.get(key) as T
  }
  const css = (name: string) => getComputedStyle(host).getPropertyValue(`--${name}`).trim()
  // The points are too small for an outline, so the pale ones take the colour of the outline.
  const solid = (t: Tone) => keep(`solid ${t}`, () => new MeshLambertMaterial({ color: new Color(css(t === 'idle' || t === 'dim' ? `edge-${t}` : t)) }))
  const glass = (t: Tone, opacity: number) => keep(`glass ${t} ${opacity}`, () => new MeshLambertMaterial({ color: new Color(css(t)), transparent: true, opacity, depthWrite: false }))
  const wire = (t: Tone) => keep(`wire ${t}`, () => new LineBasicMaterial({ color: new Color(css(t)) }))
  const letter = (text: string) => keep(`letter ${text}`, () => {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const g = c.getContext('2d')!
    g.font = `700 46px ${getComputedStyle(host).fontFamily}`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = css('ink')
    g.fillText(text, 32, 34)
    return new SpriteMaterial({ map: new CanvasTexture(c), depthTest: false })
  })

  function box(low: number[], high: number[], t: Tone, opacity: number, outline?: Tone) {
    const [a, b] = [spot(low), spot(high)]
    const place = (o: Mesh | LineSegments) => {
      o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
      o.scale.set(Math.max(0.004, Math.abs(a[0] - b[0])), Math.max(0.004, Math.abs(a[1] - b[1])), Math.max(0.004, Math.abs(a[2] - b[2])))
      group.add(o)
    }
    if (opacity) place(new Mesh(block, glass(t, opacity)))
    if (outline) place(new LineSegments(edges, wire(outline)))
  }
  function dot(p: number[], r: number, t: Tone, opacity = 1) {
    const m = new Mesh(ball, opacity < 1 ? glass(t, opacity) : solid(t))
    m.position.set(...spot(p))
    m.scale.setScalar(r)
    group.add(m)
  }
  function label(text: string, p: number[], lift: number, size: number) {
    const s = new Sprite(letter(text))
    const [x, y, z] = spot(p)
    s.position.set(x, y + lift, z)
    s.scale.setScalar(size)
    group.add(s)
  }

  return {
    update(s: KdState) {
      group.clear()
      box([0, 0, 0], [100, 100, 100], 'line', 0, 'soft')
      for (const [k, axis] of ['x', 'y', 'z'].entries()) label(axis, [0, 1, 2].map(i => (i === k ? 108 : 0)), 0, 0.27)
      if (s.region) box(s.region.low, s.region.high, 'look', 0.16, 'look')
      for (const a of s.skipped) box(a.low, a.high, 'soft', 0.22)
      for (const n of s.nodes) {
        const v = s.points[n.i].p[n.axis]
        const flat = (side: number[]) => side.map((c, k) => (k === n.axis ? v : c))
        const now = n.tone === 'move' || n.tone === 'look'
        // While searching, only the walls that matter are drawn. All of them at once hide the points.
        if (s.query && !now && n.tone !== 'focus' && n.tone !== 'done') continue
        box(flat(n.low), flat(n.high), now ? n.tone : 'idle', now ? 0.45 : 0.16, now ? n.tone : 'idle')
      }
      for (const { p, name, tone } of s.points) {
        dot(p, 0.075, tone)
        label(name, p, 0.19, 0.27)
      }
      if (s.query) {
        dot(s.query, 0.085, 'move')
        if (s.best < Infinity) dot(s.query, s.best / 50, 'done', 0.18)
      }
      render()
    },
    resize(size: number) {
      renderer.setSize(size, size)
      render()
    },
    retheme() {
      for (const m of made.values()) m.dispose()
      made.clear()
    },
    destroy() {
      this.retheme()
      orbit.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}

export default function Cube({ state }: { state: KdState }) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<ReturnType<typeof createView> | null>(null)
  const latest = useRef(state)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const el = host.current!
    let v: ReturnType<typeof createView>
    try {
      v = view.current = createView(el)
    } catch {
      return setFailed(true) // no WebGL on this device
    }
    v.update(latest.current)
    const size = new ResizeObserver(([entry]) => {
      const { plane } = areas({ w: entry.contentRect.width, h: entry.contentRect.height })
      Object.assign(el.style, { left: `${plane.x}px`, top: `${plane.y}px`, width: `${plane.w}px`, height: `${plane.h}px` })
      v.resize(plane.w)
    })
    size.observe(el.parentElement!)
    const theme = new MutationObserver(() => {
      v.retheme()
      v.update(latest.current)
    })
    theme.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    return () => {
      size.disconnect()
      theme.disconnect()
      v.destroy()
      view.current = null
    }
  }, [])

  useEffect(() => {
    latest.current = state
    view.current?.update(state)
  }, [state])

  return (
    <div className="cube" ref={host}>
      {failed ? <p>This device cannot show 3D. The 2D plane teaches the same steps.</p> : <span>Drag to turn</span>}
    </div>
  )
}

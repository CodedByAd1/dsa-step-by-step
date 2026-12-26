/** What a colour means. Each one means the same thing on every page. */
export type Tone = 'idle' | 'dim' | 'look' | 'move' | 'focus' | 'done' | 'ink' | 'soft' | 'line' | 'sheet'

/** One thing on the stage. A shape that keeps its id between steps glides to its new place. */
export interface Shape {
  id: string
  kind: 'box' | 'dot' | 'line' | 'text'
  /** Centre of a box, dot or text. Start of a line. */
  x: number
  y: number
  /** End of a line. */
  x2?: number
  y2?: number
  w?: number
  h?: number
  /** Radius of a dot, corner radius of a box. */
  r?: number
  tone: Tone
  text?: string
  size?: number
  width?: number
  alpha?: number
  hollow?: boolean
  dash?: boolean
  clip?: Area
}

export interface Box { w: number; h: number }
export interface Area extends Box { x: number; y: number }

export interface Frame<S> {
  state: S
  /** One plain sentence saying what just happened. */
  note: string
  /** Index of the pseudocode line being run. */
  line: number
  counts: Record<string, number>
}

export type InputKind = 'numbers' | 'tree' | 'graph' | 'words' | 'points'

export interface Topic<I = any, S = any> {
  slug: string
  title: string
  input: { kind: InputKind; min: number; max: number; phoneMax: number }
  start: I
  legend: [Tone, string][]
  pseudo: string[]
  /** Needs a taller stage on phones. */
  tall?: boolean
  run(input: I): Frame<S>[]
  draw(state: S, box: Box): Shape[]
  /** Turns a tap on the stage into a new input. */
  tap?(input: I, state: S, box: Box, x: number, y: number): I | null
  tapHint?: string
}

export interface About {
  idea: string
  picture: string
  how: string[]
  cost: { name: string; value: string; why: string }[]
  use: string[]
  avoid: string[]
  /** What the optimized code does differently, or why there is none. */
  optimized: string
}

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
  /** A line that ends in an arrowhead. */
  arrow?: boolean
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

export type InputKind = 'numbers' | 'ops' | 'graph' | 'text' | 'points' | 'loop'

/** One thing done to a structure: its name, then the key and the position if it needs them. */
export type Op = [name: string, key?: number, place?: number]
/** The structure is rebuilt from every operation so far. Only the last one is animated. */
export interface OpsInput { ops: Op[] }
export interface Action {
  op: string
  label: string
  /** What has to be typed first. A place needs a key too. */
  takes?: 'key' | 'place'
  /** Puts something new in. The first action that adds is used to fill a random one. */
  adds?: boolean
  /** Changes nothing, so it can be dropped from the list of operations. */
  looks?: boolean
}

export interface Topic<I = any, S = any> {
  slug: string
  title: string
  input: { kind: InputKind; min: number; max: number; phoneMax: number; /** Numbers whose order does not matter. */ plain?: boolean }
  /** What the operations panel offers. Keys run from 1 to `top`, or to 99. */
  /** `asks` names the box for the number, if that is not a key. */
  ops?: { word: string; asks?: string; actions: Action[]; top?: number; full?(ops: Op[], key: number, max: number): boolean }
  /** What the text panel asks for. `read` returns the input, or a sentence saying how to fix the text. */
  text?: { fields: string[]; samples: string[][]; read(texts: string[], max: number): I | string; show(input: I): string[] }
  start: I
  legend: [Tone, string][]
  /** All of it, or only the part that this input runs. */
  pseudo: string[] | ((input: I) => string[])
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

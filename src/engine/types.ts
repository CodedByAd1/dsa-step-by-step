import type { GraphKind } from './graphs.ts'

/** What a colour means. Each one means the same thing on every page. */
export type Tone = 'idle' | 'dim' | 'look' | 'move' | 'focus' | 'done' | 'ink' | 'soft' | 'line' | 'sheet' | 'red' | 'black'

/** One thing on the stage. A shape that keeps its id between steps glides to its new place. */
export interface Shape {
  id: string
  kind: 'box' | 'dot' | 'line' | 'text' | 'area'
  /** Centre of a box, dot or text. Start of a line. */
  x: number
  y: number
  /** An area has any number of corners. It fades to its next form and does not glide. x and y are not used. */
  corners?: [number, number][]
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

/** One thing done to a structure: its name, then the key and the position if it needs them. Tries have words for keys. */
export type Op<K = number> = [name: string, key?: K, place?: number]
/** The structure is rebuilt from every operation so far. Only the last one is animated. */
export interface OpsInput<K = number> { ops: Op<K>[]; /** The most links of a node, in a tree where this can be chosen. */ degree?: number }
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
  input: { kind: InputKind; min: number; max: number; phoneMax: number; /** The most on the Compare page, if a half-width picture has room for fewer. */ pairMax?: number; /** Numbers whose order does not matter. */ plain?: boolean }
  /** What the operations panel offers. */
  ops?: {
    word: string
    /** Names the box for the key, if it holds something else. */
    asks?: string
    actions: Action[]
    /** Keys run from 1 to `top`, or to 99. */
    top?: number
    /** Names the second box and gives its smallest and largest number, if it is not a position. */
    second?: [name: string, low: number, high: number]
    /** Keys are words. These are used to fill a random one. */
    words?: string[]
    full?(ops: Op<any>[], key: any, max: number): boolean
    /** The degree at the start, if 3 to 6 can be chosen. */
    degree?: number
    /** How much of the usual number of keys the picture has room for at this degree, if not all. */
    room?(degree: number): number
  }
  /** What the text panel asks for. A field with a list of choices is a menu. `read` returns the input, or a sentence saying how to fix the text. */
  text?: { /** Asks for more than the topics it is compared with, such as a sorted list. */ strict?: boolean; fields: (string | [name: string, choices: string[]])[]; samples: string[][]; read(texts: string[], max: number): I | string; show(input: I): string[]; /** Makes a random input of this size, for inputs that hold a list. */ make?(size: number): I; size?(input: I): number }
  /** What the graph panel offers. */
  graph?: GraphKind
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

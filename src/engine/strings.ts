import type { Box, Shape, Tone } from './types.ts'
import { drawBoards, type Line } from './boards.ts'
import { recorder } from './record.ts'

export interface Find { text: string; word: string }

/** The longest word to look for, where the text may have `max` letters. */
const longestWord = (max: number) => (max > 16 ? 8 : 6)
/** What every page about finding a word asks for. */
export const findText = {
  fields: ['Text', 'Word to find'],
  samples: [['ABABCABABDAB', 'ABABD'], ['AAAAAAAAAB', 'AAAB'], ['THISISATEST', 'TEST'], ['BANANABANANA', 'ANA'], ['GCATGCAGAGAG', 'GCAGAG'], ['DATASTRUCTURE', 'STACK']],
  read(texts: string[], max: number): Find | string {
    const [text, word] = texts.map(t => t.replace(/\s+/g, '').toUpperCase())
    if (!/^[A-Z]+$/.test(text) || text.length < 2 || text.length > max) return `The text needs 2 to ${max} letters from A to Z.`
    if (!/^[A-Z]+$/.test(word) || word.length > longestWord(max)) return `The word needs 1 to ${longestWord(max)} letters from A to Z.`
    return word.length > text.length ? 'The word has to be shorter than the text.' : { text, word }
  },
  show: ({ text, word }: Find) => [text, word],
}
export const findStart: Find = { text: 'ABABCABABDAB', word: 'ABABD' }
export const findSize = { kind: 'text' as const, min: 2, max: 24, phoneMax: 14, pairMax: 16 }

export interface MatchState {
  /** Letters of the text, and the word below it, moved to the right by `shift`. */
  text: { text: string; tone: Tone }[]
  under: { text: string; tone: Tone }[]
  shift: number
  /** Place kept free, so that nothing changes its size between two texts. */
  columns: number
  /** Tables below, as in `drawBoards`. */
  ways: Line[][]
}

/** Lays a word under a text and records what is compared. */
export function matcher({ text, word }: Find, names: string[], ways: () => Line[][] = () => []) {
  const t = {
    text, word, shift: 0,
    /** Letters of the word that are known to be equal. */
    good: new Set<number>(),
    /** The letter of the word that is compared now, and whether it differs. */
    at: null as number | null, bad: false,
    /** Every place where the word begins. */
    found: [] as number[],
    /** Only the first letters of the word are shown. */
    shown: Infinity,
    /** Letters of the text that will not be looked at again. */
    passed: 0,
    clear() {
      t.good.clear()
      t.at = null
      t.bad = false
    },
  }
  const rec = recorder(names, (): MatchState => {
    const hit = t.good.size === t.word.length
    const mark = (j: number): Tone | null => (j === t.at ? (t.bad ? 'red' : 'look') : t.good.has(j) ? (hit ? 'done' : 'focus') : null)
    return {
      shift: t.shift, columns: text.length, ways: ways(),
      text: [...t.text].map((c, i) => ({ text: c, tone: (i - t.shift < t.word.length ? mark(i - t.shift) : null) ?? (t.text === text && t.found.some(f => i >= f && i < f + word.length) ? 'done' : i < t.passed ? 'dim' : 'idle') })),
      under: [...t.word].slice(0, Math.min(t.shown, t.text.length - t.shift)).map((c, j) => ({ text: c, tone: mark(j) ?? 'idle' })),
    }
  })
  return Object.assign(t, rec)
}

export const matchLegend: [Tone, string][] = [['look', 'Being compared'], ['focus', 'The same so far'], ['red', 'Different'], ['done', 'Found']]

/** The last sentence of every search. */
export const foundAll = (word: string, found: number[]) => (found.length ? `${word} is in the text ${found.length > 1 ? `${found.length} times, at the places ${found.join(', ')}` : `once, at place ${found[0]}`}.` : `${word} is not in the text.`)

export function drawMatch(s: MatchState, box: Box): Shape[] {
  const u = Math.min(s.ways.length ? 38 : 46, (box.w - 12) / s.columns)
  const h = Math.min(s.ways.length ? 32 : 42, u * 1.05, (box.h - 28) / (s.ways.length ? 4.6 : 2.4))
  const top = 2 * h + 26
  const left = (box.w - u * s.text.length) / 2
  const y = s.ways.length ? 16 : (box.h - top) / 2 + 12
  const size = Math.min(17, h * 0.62, u * 0.72)
  const x = (i: number) => left + (i + 0.5) * u
  const out: Shape[] = []
  s.text.forEach((c, i) => {
    out.push({ id: `i:${i}`, kind: 'text', x: x(i), y: y - 7, tone: 'soft', text: String(i), size: Math.min(11, u * 0.55) })
    out.push({ id: `t:${i}`, kind: 'box', x: x(i), y: y + h / 2 + 1, w: u - 2, h: h - 2, r: 4, tone: c.tone, text: c.text, size })
  })
  s.under.forEach((c, j) => out.push({ id: `w:${j}`, kind: 'box', x: x(s.shift + j), y: y + 1.5 * h + 5, w: u - 2, h: h - 2, r: 4, tone: c.tone, text: c.text, size }))
  return s.ways.length ? [...out, ...drawBoards({ ways: s.ways }, box, { x: 0, y: top + 2, w: box.w, h: box.h - top - 2 })] : out
}

/** A line of letters with a number below each of them. Long lines are broken in two. */
export interface Band { cells: { text: string; tone: Tone }[]; values: { text: string; tone: Tone }[]; name: string }
export function drawBand(s: Band, box: Box): Shape[] {
  const n = s.cells.length
  const lines = (box.w - 12) / n < 20 ? 2 : 1
  const per = Math.ceil(n / lines)
  const u = Math.min(46, (box.w - 12) / per)
  const h = Math.min(42, u * 1.1, (box.h - 18) / lines / 2.75)
  const block = 2 * h + 18
  const top = Math.max(2, (box.h - 16 - lines * block) / 2)
  const size = Math.min(17, h * 0.62, u * 0.72)
  const left = (box.w - per * u) / 2
  const out: Shape[] = []
  s.cells.forEach((c, i) => {
    const x = left + ((i % per) + 0.5) * u
    const y = top + Math.floor(i / per) * block + 13
    const v = s.values[i]
    out.push({ id: `i:${i}`, kind: 'text', x, y: y - 6, tone: 'soft', text: String(i), size: Math.min(10.5, u * 0.55) })
    out.push({ id: `c:${i}`, kind: 'box', x, y: y + h / 2 + 1, w: u - 2, h: h - 2, r: 4, tone: c.tone, text: c.text, size })
    out.push({ id: `v:${i}`, kind: 'box', x, y: y + 1.5 * h + 2, w: u - 2, h: h - 2, r: 4, tone: v.text ? v.tone : 'line', hollow: !v.text, width: 1, text: v.text, size: size * 0.92 })
  })
  out.push({ id: 'name', kind: 'text', x: box.w / 2, y: Math.min(box.h - 8, top + lines * block + 6), tone: 'soft', text: s.name, size: 12.5 })
  return out
}

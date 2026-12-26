// Needs Python 3.10+ and g++ on the PATH. Compiled files go to .cache.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { promisify } from 'node:util'
import { ready } from '../src/data/registry.ts'

const sh = promisify(execFile)
const root = new URL('..', import.meta.url)
const opts = { cwd: root, env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } }
mkdirSync(new URL('.cache/bin/', root), { recursive: true })

const words = (s: string) => s.trim().split(/\s+/).join(' ')
// What each program prints when a student runs it as shown. The sorts all print the same list.
const prints: Record<string, { py: string; cpp: string; optimized?: string }> = {
  'avl-tree': { py: 'True False', cpp: 'found missing' },
  'dijkstra-heap-version': { py: "7 ['A', 'C', 'D']", cpp: '7 0 2 3' },
  'longest-common-subsequence': { py: 'ONE', cpp: 'ONE', optimized: '3' },
  'k-d-tree': { py: '(81, 35)', cpp: '81 35' },
  'external-merge-sort': { py: "['8', '17', '25', '42', '68', '91']", cpp: '8 17 25 42 68 91' },
}
const sorted = { py: '[8, 17, 25, 42, 68, 91]', cpp: '8 17 25 42 68 91' }

async function build(source: string, out: string) {
  const flags = ['-std=c++17', '-Wall', '-Wextra', '-Werror', ...(out.endsWith('all.exe') ? ['-Wno-return-type', '-Wno-unused-function', '-O1'] : ['-O0'])]
  await sh('g++', [...flags, source, '-o', out], opts)
  return (await sh(out, [], opts)).stdout
}

test('programs', { concurrency: 6 }, async t => {
  const jobs = [
    t.test('python programs are correct', async () => assert.match((await sh('python', ['tests/programs.py'], opts)).stdout, /python ok/)),
    t.test('c++ programs are correct', async () => assert.match(await build('tests/programs.cpp', '.cache/bin/all.exe'), /c\+\+ ok/)),
  ]
  for (const slug of ready) for (const version of ['readable', 'optimized'] as const) {
    const base = `src/topics/${slug}/${version}`
    const want = prints[slug] ?? sorted
    if (existsSync(new URL(`${base}.py`, root))) {
      jobs.push(t.test(`${base}.py runs as shown`, async () => assert.equal(words((await sh('python', [`${base}.py`], opts)).stdout), (version === 'optimized' && want.optimized) || want.py)))
    }
    if (existsSync(new URL(`${base}.cpp`, root))) {
      jobs.push(t.test(`${base}.cpp compiles and runs as shown`, async () => assert.equal(words(await build(`${base}.cpp`, `.cache/bin/${slug}-${version}.exe`)), (version === 'optimized' && want.optimized) || want.cpp)))
    }
  }
  await Promise.all(jobs)
})

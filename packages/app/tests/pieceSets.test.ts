// Famiglie di pezzi: per ognuna di quelle in assets/pieces ci sono i dodici disegni e le loro regole CSS
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const dir = new URL('../src/assets/pieces/', import.meta.url)
const ROLES = { pawn: 'P', knight: 'N', bishop: 'B', rook: 'R', queen: 'Q', king: 'K' }
const store = readFileSync(new URL('../src/stores/pieceStore.ts', import.meta.url), 'utf8')
const sets = readdirSync(dir, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name)

for (const id of sets) {
  test(`pezzi ${id}: dodici disegni, senza risorse esterne, tutti usati dal CSS`, () => {
    const css = readFileSync(new URL(`${id}.css`, dir), 'utf8')
    for (const [color, letter] of [['white', 'w'], ['black', 'b']]) {
      for (const [role, piece] of Object.entries(ROLES)) {
        const svg = readFileSync(new URL(`${id}/${letter}${piece}.svg`, dir), 'utf8')
        assert.match(svg, /^<svg [^>]*viewBox="0 0 100 100"/)
        assert.doesNotMatch(svg, /<script|href="http|<image/)
        const line = css.split('\n').find(l => l.includes(`./${id}/${letter}${piece}.svg`))
        assert.ok(line?.includes(`:root[data-pieces='${id}']`) && line.includes(`piece.${role}.${color}`), `${role} ${color}`)
      }
    }
    assert.ok(store.includes(`id: '${id}'`) && store.includes(`assets/pieces/${id}.css`), 'manca in pieceStore.ts')
  })
}

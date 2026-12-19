// Simboli di annotazione: disegni, codici equivalenti, palette e legenda
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { NAG_GROUPS, hasNag, nagBookLabel, nagLabel, nagParts, toggleNagInList } from '../src/utils/nags'
import { NAG_GLYPHS } from '../src/utils/nagGlyphs'
import { symbolsLegendHtml } from '../src/utils/generatedSections'

const items = NAG_GROUPS.flatMap(g => g.items)

test('ogni simbolo ha un disegno e un significato; restano testo solo i segni di qualità', () => {
  assert.deepEqual(items.filter(i => !NAG_GLYPHS[i.code]).map(i => i.symbol), ['!', '?', '!!', '??', '!?', '?!'])
  for (const i of items) {
    assert.ok(!nagLabel(i.code).startsWith('nag.'), `nag.${i.code}`)
    assert.ok(!nagBookLabel(i.code).startsWith('book.'), `book.nag.${i.code}`)
  }
})

test('un codice appartiene a un solo simbolo', () => {
  const codes = items.flatMap(i => [i.code, ...(i.also ?? [])])
  assert.equal(new Set(codes).size, codes.length)
})

test('simboli di una mossa: prima la qualità come testo, poi i disegni; i codici sconosciuti non si mostrano', () => {
  assert.deepEqual(nagParts([36, 16, 1, 200]).map(p => [p.code, !!p.glyph]), [[1, false], [16, true], [36, true]])
  assert.deepEqual(nagParts(undefined), [])
})

test('i codici equivalenti si mostrano con lo stesso simbolo, una volta sola', () => {
  assert.deepEqual(nagParts([20]).map(p => p.code), [18])
  assert.deepEqual(nagParts([22, 23]).map(p => p.code), [22])
})

test('palette: un codice equivalente risulta acceso, si spegne e nei gruppi esclusivi viene sostituito', () => {
  const winning = items.find(i => i.code === 18)!
  assert.equal(hasNag([20], winning), true)
  assert.deepEqual(toggleNagInList([1, 20], 18), [1])
  assert.deepEqual(toggleNagInList([1, 20], 16), [1, 16])
  assert.deepEqual(toggleNagInList([36], 40), [36, 40])
})

test('legenda: disegni con il codice per l’editor, e i codici equivalenti in una riga sola', () => {
  const html = symbolsLegendHtml('Legenda', { nags: new Set([18, 20, 22]), check: false, mate: false })
  assert.equal(html.match(/data-nag="18"/g)?.length, 1)
  assert.match(html, /data-nag="22"><svg [^>]*viewBox="0 0 16 16"/)
  assert.match(html, />Zugzwang</)
})

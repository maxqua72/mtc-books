// Colori della scacchiera: la posizione libera e l'albero attivo si distinguono con qualunque scelta
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BOARD_THEMES, boardLook, visibleTheme } from '../src/utils/boardThemes'

test('con un albero attivo si vedono i colori scelti', () => {
  for (const b of BOARD_THEMES) assert.equal(visibleTheme(b.id, true), b)
})

test('la posizione libera è verde, ma marrone se i colori scelti sono già verdi', () => {
  for (const b of BOARD_THEMES) assert.equal(visibleTheme(b.id, false).id, b.id === 'green' ? 'wood' : 'free')
})

test('bordo e velo dell\'ultima mossa solo dove previsti', () => {
  assert.deepEqual(boardLook(visibleTheme('wood', true)).classes, { 'own-last': false, framed: false, halo: false })
  const look = boardLook(visibleTheme('queens-gambit', true))
  assert.deepEqual(look.classes, { 'own-last': true, framed: true, halo: true })
  assert.match(look.style['--board-frame'] ?? '', /^url\("data:image\/svg/)
})

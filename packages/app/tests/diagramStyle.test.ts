import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatVersionFor } from '@mtc/shared'
import {
  DEFAULT_DIAGRAM_STYLE, cleanDiagramStyle, diagramStyleClasses, parseStyleAttr, resolveDiagramStyle, turnAtTop,
} from '../src/utils/diagramStyle'
import { numberDiagrams, type ChapterDiagrams } from '../src/utils/diagramNumbering'
import { usedSides } from '../src/utils/diagramSizes'
import { fenToBoardString } from '../src/utils/chessFormatter'

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const d = (id: string, style: object | null = null) => ({ id, caption: '', style })

test('cascata: diagramma, poi capitolo, poi libro, poi predefinito', () => {
  assert.deepEqual(resolveDiagramStyle(undefined), DEFAULT_DIAGRAM_STYLE)
  const s = resolveDiagramStyle({ turnShape: 'square', numberPosition: 'top' }, { numberPosition: 'right' }, { numbered: false })
  assert.equal(s.turnShape, 'square')         // dal libro
  assert.equal(s.numberPosition, 'right')     // il capitolo vince sul libro
  assert.equal(s.numbered, false)             // il diagramma vince su tutti
  assert.equal(s.coordinates, true)           // predefinito
})

test('cascata: il formato del numero vale solo per il libro', () => {
  const s = resolveDiagramStyle({ numberFormat: 'continuous' }, { numberFormat: 'chapter' } as object, { numberFormat: 'chapter' } as object)
  assert.equal(s.numberFormat, 'continuous')
})

test('validazione: valori sconosciuti scartati, testo ripulito e troncato', () => {
  assert.deepEqual(cleanDiagramStyle({ numbered: 'no', numberPosition: 'bottom', turnShape: 'triangle', foo: 1 }), {})
  assert.deepEqual(cleanDiagramStyle({ numbered: false, turnHeight: 'mover' }), { numbered: false, turnHeight: 'mover' })
  assert.equal(cleanDiagramStyle({ numberPrefix: '  Eser<b>cizio\n ' }).numberPrefix, 'Eserbcizio')
  assert.equal(cleanDiagramStyle({ numberPrefix: 'x'.repeat(50) }).numberPrefix!.length, 30)
  assert.deepEqual(cleanDiagramStyle({ numberFormat: 'continuous' }), {})
  assert.deepEqual(cleanDiagramStyle({ numberFormat: 'continuous' }, true), { numberFormat: 'continuous' })
  assert.deepEqual(cleanDiagramStyle(null), {})
  assert.equal(parseStyleAttr('{"coordinates":false}')?.coordinates, false)
  assert.equal(parseStyleAttr('non json'), null)
  assert.equal(parseStyleAttr('{}'), null)
})

test('tratto dal lato di chi muove: segue l\'orientamento della scacchiera', () => {
  assert.equal(turnAtTop('mover', 'white', false), false)   // Bianco in basso, muove il Bianco: in basso
  assert.equal(turnAtTop('mover', 'black', false), true)
  assert.equal(turnAtTop('mover', 'white', true), true)     // invertito: il Bianco è in alto
  assert.equal(turnAtTop('mover', 'black', true), false)
  assert.equal(turnAtTop('top', 'white', true), true)
  assert.equal(turnAtTop('bottom', 'black', false), false)
})

test('classi: l\'aspetto predefinito resta quello di prima (pallino sotto il numero, a sinistra)', () => {
  assert.deepEqual(diagramStyleClasses(DEFAULT_DIAGRAM_STYLE, 'white', false), ['num-left', 'turn-left', 'turn-under-number'])
  const s = { ...DEFAULT_DIAGRAM_STYLE, numberPosition: 'top' as const, turnSide: 'right' as const, turnShape: 'square' as const, turnHeight: 'mover' as const }
  assert.deepEqual(diagramStyleClasses(s, 'white', false), ['num-top', 'turn-right', 'turn-square', 'turn-bottom'])
})

test('lati occupati: numero e tratto', () => {
  assert.deepEqual(usedSides('1.1', DEFAULT_DIAGRAM_STYLE), { left: true, right: false })
  assert.deepEqual(usedSides('1.1', { ...DEFAULT_DIAGRAM_STYLE, numberPosition: 'right' }), { left: true, right: true })
  assert.deepEqual(usedSides('', { ...DEFAULT_DIAGRAM_STYLE, turnShow: false }), { left: false, right: false })
  assert.deepEqual(usedSides('1.1', { ...DEFAULT_DIAGRAM_STYLE, numberPosition: 'top', turnSide: 'right' }), { left: false, right: true })
})

test('numerazione: un diagramma senza numero non fa avanzare il conteggio', () => {
  const chapters: ChapterDiagrams[] = [
    { sectionId: 'c1', diagrams: [d('a')] },
    { sectionId: 'c2', diagrams: [d('b'), d('x', { numbered: false }), d('c')] },
  ]
  const labels = numberDiagrams(chapters, undefined)
  assert.equal(labels.get('a')?.label, '1.1')
  assert.equal(labels.get('b')?.label, '2.1')
  assert.equal(labels.has('x'), false)
  assert.equal(labels.get('c')?.label, '2.2')
})

test('numerazione: capitolo senza numeri e libro a numerazione continua', () => {
  const chapters: ChapterDiagrams[] = [
    { sectionId: 'c1', diagrams: [d('a'), d('b')] },
    { sectionId: 'c2', style: { numbered: false }, diagrams: [d('x'), d('y', { numbered: true })] },
    { sectionId: 'c3', diagrams: [d('c')] },
  ]
  const labels = numberDiagrams(chapters, { numberFormat: 'continuous' })
  assert.deepEqual(['a', 'b', 'y', 'c'].map(id => labels.get(id)?.label), ['1', '2', '3', '4'])
  assert.equal(labels.has('x'), false)
  assert.equal(numberDiagrams(chapters, undefined).get('c')?.label, '3.1')
})

test('scacchiera senza coordinate: stessa misura, cornice semplice', () => {
  const withCoords = fenToBoardString(START).split('\n')
  const plain = fenToBoardString(START, false, { coordinates: false }).split('\n')
  assert.equal(plain.length, withCoords.length)
  plain.forEach((row, i) => assert.equal(row.length, withCoords[i].length))
  assert.equal(plain[1][0], '4')
  assert.equal(plain[plain.length - 1], '7888888889')
})

test('formato del file: versione 2 con uno stile proprio di diagramma', () => {
  assert.equal(formatVersionFor(['{"html":"<div data-type=\\"chess-diagram\\"></div>"}']), 1)
  assert.equal(formatVersionFor(['{"html":"<div data-diagram-style=\\"{}\\"></div>"}']), 2)
})

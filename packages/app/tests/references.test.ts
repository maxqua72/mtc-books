// Test dei riferimenti a capitoli e paragrafi e delle soluzioni: numeri dei titoli, posizione delle soluzioni,
// id dei titoli dei libri precedenti, versione del formato
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatVersionFor } from '@mtc/shared'
import { buildRefIndex, headingRefText, withHeadingIds, type RefSection } from '../src/utils/headingNumbering'

const sections: RefSection[] = [
  {
    sectionId: 'pre', type: 'text', title: 'Prefazione',
    headings: [{ id: 'h-pre', level: '1', text: 'Prefazione' }, { id: 'h-pre2', level: '2', text: 'Ringraziamenti' }],
    solutions: [],
  },
  {
    sectionId: 'c1', type: 'chapter', title: 'Aperture',
    headings: [
      { id: 'h1', level: '1', text: 'Aperture' },
      { id: 'h1-1', level: '2', text: 'Gambetto' },
      { id: 'h1-1-1', level: '3', text: 'Varianti' },
      { id: 'h1-2', level: '2', text: '' },
    ],
    solutions: [],
  },
  {
    sectionId: 'c2', type: 'chapter', title: 'Esercizi',
    headings: [{ id: 'h2', level: '1', text: 'Esercizi' }, { id: 'h2-1', level: '2', text: 'Soluzioni' }],
    solutions: [{ targetId: 'dg-a', headingId: 'h2-1' }, { targetId: 'dg-a', headingId: 'h2' }, { targetId: 'dg-b', headingId: null }],
  },
  {
    sectionId: 'app', type: 'text', title: 'Appendice',
    headings: [],
    solutions: [{ targetId: 'dg-c', headingId: null }],
  },
]

test('numeri dei titoli come nell\'indice: solo i capitoli, livelli 1-3', () => {
  const { headings } = buildRefIndex(sections, true, 'Senza titolo')
  assert.equal(headings.get('h-pre')?.number, '')
  assert.equal(headings.get('h-pre2')?.number, '')
  assert.equal(headings.get('h1')?.number, '1')
  assert.equal(headings.get('h1-1')?.number, '1.1')
  assert.equal(headings.get('h1-1-1')?.number, '1.1.1')
  assert.equal(headings.get('h1-2')?.number, '1.2')
  assert.equal(headings.get('h1-2')?.title, 'Senza titolo')
  assert.equal(headings.get('h2-1')?.number, '2.1')
  assert.equal(headings.get('h2-1')?.sectionId, 'c2')
})

test('numerazione spenta: nessun numero, il riferimento mostra il titolo', () => {
  const { headings } = buildRefIndex(sections, false, '?')
  assert.equal(headings.get('h1-1')?.number, '')
  assert.equal(headingRefText(headings.get('h1-1')!, 'number'), 'Gambetto')
})

test('testo del riferimento: numero, oppure numero e titolo', () => {
  const { headings } = buildRefIndex(sections, true, '?')
  assert.equal(headingRefText(headings.get('h1-1')!, 'number'), '1.1')
  assert.equal(headingRefText(headings.get('h1-1')!, 'full'), '1.1 Gambetto')
  assert.equal(headingRefText(headings.get('h-pre')!, 'number'), 'Prefazione')
})

test('posizione delle soluzioni: titolo che precede, capitolo, sezione senza numero; conta la prima', () => {
  const { solutions } = buildRefIndex(sections, true, '?')
  assert.deepEqual(solutions.get('dg-a'), { sectionId: 'c2', headingId: 'h2-1', place: '§ 2.1' })
  assert.equal(solutions.get('dg-b')?.place, '§ 2')
  assert.equal(solutions.get('dg-c')?.place, 'Appendice')
  assert.equal(solutions.has('dg-x'), false)
  // Numerazione spenta: il titolo
  assert.equal(buildRefIndex(sections, false, '?').solutions.get('dg-a')?.place, 'Soluzioni')
})

test('titoli senza id dei libri precedenti: l\'id si aggiunge all\'apertura, gli altri restano', () => {
  let n = 0
  const gen = () => `h_${++n}`
  const json = JSON.stringify({
    id: 's1',
    html: '<h2 data-toc-level="1">A</h2><p>x</p><h3 data-heading-id="h_old" data-toc-level="2">B</h3><h4 data-toc-level="3">C</h4>',
    trees: [],
  })
  const out = JSON.parse(withHeadingIds(json, gen))
  assert.equal(out.html,
    '<h2 data-heading-id="h_1" data-toc-level="1">A</h2><p>x</p><h3 data-heading-id="h_old" data-toc-level="2">B</h3><h4 data-heading-id="h_2" data-toc-level="3">C</h4>')
  assert.deepEqual(out.trees, [])
  // Niente da aggiungere: stessa stringa
  const plain = JSON.stringify({ html: '<p>testo</p>' })
  assert.equal(withHeadingIds(plain, gen), plain)
  assert.equal(withHeadingIds('non è json <h2>', gen), 'non è json <h2>')
})

test('versione del formato: 3 solo con riferimenti a titoli o soluzioni', () => {
  assert.equal(formatVersionFor(['{"html":"<h2 data-heading-id=\\"h_1\\">A</h2>"}']), 1)
  assert.equal(formatVersionFor(['{"html":"<p><span data-type=\\"section-ref\\" data-target-id=\\"h_1\\">1</span></p>"}']), 3)
  assert.equal(formatVersionFor(['{"html":"<table></table>"}', '{"html":"<span data-type=\\"solution-ref\\"></span>"}']), 3)
  assert.equal(formatVersionFor(['{"trees":[{"comment":"<span class=\\"section-ref\\"></span>"}]}']), 3)
})

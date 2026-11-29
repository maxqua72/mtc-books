import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Schema, type Node as PMNode } from '@tiptap/pm/model'
import { tableNodes } from '@tiptap/pm/tables'
import { formatVersionFor } from '@mtc/shared'
import { cellBorderCss, cellInsertPos, cleanBorderWidth, cleanColor, toggleTurn } from '../src/utils/tables'

// Schema minimo: paragrafi, tabelle e diagrammi di cella, come nell'editor
const schema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    paragraph: { group: 'block', content: 'text*' },
    text: {},
    cellDiagram: { group: 'cellBlock', atom: true },
    ...tableNodes({ tableGroup: 'block', cellContent: '(paragraph | cellDiagram)+', cellAttributes: {} }),
  },
})
const { doc, paragraph: p, table, table_row: row, table_cell: cell, cellDiagram } = schema.nodes
const txt = (s: string) => schema.text(s)

// | «Esercizio 1» | (vuoto) |   seguita da un paragrafo
const sample = (): PMNode => doc.create(null, [
  table.create(null, [row.create(null, [
    cell.create(null, [p.create(null, [txt('Esercizio 1')])]),
    cell.create(null, [p.create()]),
  ])]),
  p.create(null, [txt('Dopo')]),
])

/** Posizione dentro il testo `needle` (o nel paragrafo vuoto della seconda cella) */
const posOf = (d: PMNode, needle: string | null): number => {
  let found = -1
  d.descendants((node, pos) => {
    if (found >= 0) return false
    if (needle === null && node.type === p && node.content.size === 0) found = pos + 1
    else if (needle && node.isText && node.text!.includes(needle)) found = pos + 1
  })
  return found
}

test('tratto: Bianco e Nero si scambiano e l\'en passant si toglie', () => {
  assert.equal(toggleTurn('8/8/8/8/4Pp2/8/8/K6k b - e3 0 1'), '8/8/8/8/4Pp2/8/8/K6k w - - 0 1')
  assert.equal(toggleTurn('8/8/8/8/8/8/8/K6k w - - 0 1'), '8/8/8/8/8/8/8/K6k b - - 0 1')
})

test('stile: colori e spessori validi, il resto scartato', () => {
  assert.equal(cleanColor('#ABCDEF'), '#abcdef')
  assert.equal(cleanColor('red'), null)
  assert.equal(cleanColor('#fff; background:url(x)'), null)
  assert.equal(cleanBorderWidth('thick'), 'thick')
  assert.equal(cleanBorderWidth('9px'), null)
})

test('stile: bordo della cella', () => {
  assert.equal(cellBorderCss(null, null), '')
  assert.equal(cellBorderCss('none', '#ff0000'), 'border: none;')
  assert.equal(cellBorderCss('thick', null), 'border: 2pt solid #000000;')
  assert.equal(cellBorderCss(null, '#1d4ed8'), 'border: 0.5pt solid #1d4ed8;')
})

test('inserimento: con il cursore nel testo di una cella il diagramma va dopo il paragrafo, nella cella', () => {
  const d = sample()
  const at = cellInsertPos(d.resolve(posOf(d, 'Esercizio')))
  assert.notEqual(at, null)
  const $at = d.resolve(at!)
  assert.equal($at.parent.type, cell)
  assert.equal($at.nodeBefore?.textContent, 'Esercizio 1')
})

test('inserimento: in un paragrafo vuoto della cella il diagramma va prima del paragrafo, che resta sotto', () => {
  const d = sample()
  const at = cellInsertPos(d.resolve(posOf(d, null)))!
  const $at = d.resolve(at)
  assert.equal($at.parent.type, cell)
  assert.equal($at.nodeAfter?.type, p)
  assert.equal($at.nodeAfter?.content.size, 0)
})

test('inserimento: fuori da una tabella nessuna posizione di cella', () => {
  const d = sample()
  assert.equal(cellInsertPos(d.resolve(posOf(d, 'Dopo'))), null)
})

test('inserimento: un diagramma di cella selezionato riceve il nuovo diagramma subito dopo', () => {
  const d = doc.create(null, [table.create(null, [row.create(null, [
    cell.create(null, [cellDiagram.create(), p.create()]),
  ])])])
  // posizione subito dopo il diagramma, tra i blocchi della cella
  const cellPos = 2   // dentro table (1) e row (2)
  const afterDiagram = cellPos + 1 + d.nodeAt(cellPos)!.firstChild!.nodeSize
  assert.equal(cellInsertPos(d.resolve(afterDiagram)), afterDiagram)
})

test('formato del file: versione 2 solo con tabelle', () => {
  assert.equal(formatVersionFor(['{"html":"<p>testo</p>"}']), 1)
  assert.equal(formatVersionFor(['{"html":"<p>a</p>"}', '{"html":"<table class=\\"book-table\\"><tbody></tbody></table>"}']), 2)
})

// Riquadri di testo: inserimento, tastiera, uscita dal riquadro e versione del file
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Schema, type Node as PMNode } from '@tiptap/pm/model'
import { EditorState, TextSelection, type Command } from '@tiptap/pm/state'
import { formatVersionFor } from '@mtc/shared'
import { cellInsertPos } from '../src/utils/tables'
import { diagramAt, newDiagramNode } from '../src/utils/diagramDefaults'
import {
  boxBackspace, boxDelete, boxEnter, changeBoxStyle, cleanBoxColor, cleanBoxLook, deleteTextBox, insertTextBox,
  paragraphBesideBox, setBoxStyle, toggleBoxTitle, unwrapTextBox, wrapRange,
} from '../src/utils/textBox'

const schema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    paragraph: { group: 'block', content: 'text*' },
    heading: { group: 'block', content: 'text*' },
    bulletList: { group: 'block', content: 'listItem+' },
    orderedList: { group: 'block', content: 'listItem+' },
    listItem: { content: 'paragraph block*' },
    chessDiagram: { group: 'block', atom: true },
    cellDiagram: { group: 'cellBlock', atom: true },
    chessTreeBlock: { group: 'block', atom: true, selectable: false, attrs: { treeId: { default: null } } },
    textBox: {
      group: 'block', isolating: true, attrs: { look: { default: 'frame' }, color: { default: 'grey' } },
      content: 'textBoxTitle? (paragraph | bulletList | orderedList | chessTreeBlock | cellDiagram)+',
    },
    textBoxTitle: { content: 'text*' },
    text: {},
  },
  marks: { bold: {} },
})
const n = schema.nodes
const p = (s = '') => n.paragraph.create(null, s ? schema.text(s) : null)
const h = (s: string) => n.heading.create(null, schema.text(s))
const title = (s = '') => n.textBoxTitle.create(null, s ? schema.text(s) : null)
const box = (...c: PMNode[]) => n.textBox.create(null, c)
const doc = (...c: PMNode[]) => n.doc.create(null, c)
const style = { look: 'bar', color: 'sand' } as const

/** Stato con il cursore (o la selezione) alle posizioni date */
const at = (d: PMNode, from: number, to = from) =>
  EditorState.create({ doc: d, selection: TextSelection.create(d, from, to) })
const posOf = (d: PMNode, text: string): number => {
  let found = -1
  d.descendants((node, pos) => { if (found < 0 && node.isText && node.text!.includes(text)) found = pos })
  return found
}
const apply = (state: EditorState, command: Command): EditorState => {
  let next = state
  assert.equal(command(state, tr => { next = state.apply(tr) }), true)
  next.doc.check()
  return next
}
const shape = (d: PMNode) => d.toString()

test('inserimento: dopo il paragrafo del cursore, con il cursore nel titolo e un paragrafo sotto', () => {
  const s = apply(at(doc(p('Testo')), 3), insertTextBox(style))
  assert.equal(shape(s.doc), 'doc(paragraph("Testo"), textBox(textBoxTitle, paragraph), paragraph)')
  assert.equal(s.selection.$from.parent.type.name, 'textBoxTitle')
  assert.deepEqual({ ...s.doc.child(1).attrs }, style)
})

test('inserimento: prende il posto di un paragrafo vuoto', () => {
  const d = doc(p('A'), p(), p('B'))
  const s = apply(at(d, 4), insertTextBox(style))
  assert.equal(shape(s.doc), 'doc(paragraph("A"), textBox(textBoxTitle, paragraph), paragraph("B"))')
})

test('il testo selezionato viene racchiuso; una selezione con titoli o diagrammi no', () => {
  const d = doc(p('Uno'), p('Due'), p('Tre'))
  const s = apply(at(d, 2, posOf(d, 'Due') + 2), insertTextBox(style))
  assert.equal(shape(s.doc), 'doc(textBox(paragraph("Uno"), paragraph("Due")), paragraph("Tre"))')
  assert.equal(s.doc.textBetween(s.selection.from, s.selection.to, '|'), 'no|Du')

  const mixed = doc(p('Uno'), h('Titolo'), p('Tre'))
  const sel = at(mixed, 2, posOf(mixed, 'Titolo') + 2)
  assert.equal(wrapRange(sel), null)
  assert.equal(shape(apply(sel, insertTextBox(style)).doc),
    'doc(paragraph("Uno"), heading("Titolo"), textBox(textBoxTitle, paragraph), paragraph("Tre"))')
})

test('niente riquadri dentro un riquadro', () => {
  const d = doc(box(p('A')), p('B'))
  assert.equal(insertTextBox(style)(at(d, 3)), false)
  assert.equal(insertTextBox(style)(at(d, 3, posOf(d, 'B') + 1)), false)
})

test('Invio: dal titolo al testo, e da un paragrafo vuoto in fondo si esce', () => {
  const d = doc(box(title('T'), p()), p('Dopo'))
  const inText = apply(at(d, posOf(d, 'T') + 1), boxEnter)
  assert.equal(inText.selection.$from.parent.type.name, 'paragraph')
  assert.equal(shape(inText.doc), shape(d))
  // Testo ancora vuoto: si resta nel riquadro
  assert.equal(boxEnter(inText), false)

  const full = doc(box(p('A'), p()))
  const out = apply(at(full, posOf(full, 'A') + 3), boxEnter)
  assert.equal(shape(out.doc), 'doc(textBox(paragraph("A")), paragraph)')
  assert.equal(out.selection.$from.depth, 1)
})

test('Cancella: titolo vuoto e riquadro vuoto spariscono, il testo non si fonde con quello attorno', () => {
  const titled = doc(p('Su'), box(title(), p('A')))
  const noTitle = apply(at(titled, 6), boxBackspace)
  assert.equal(shape(noTitle.doc), 'doc(paragraph("Su"), textBox(paragraph("A")))')
  assert.equal(shape(apply(noTitle, boxBackspace).doc), shape(noTitle.doc))

  const empty = doc(p('Su'), box(p()))
  assert.equal(shape(apply(at(empty, 6), boxBackspace).doc), 'doc(paragraph("Su"), paragraph)')

  const d = doc(box(p('A'), p('B')), p('Giu'))
  assert.equal(boxDelete(at(d, posOf(d, 'B') + 1)), true)
  assert.equal(boxDelete(at(d, posOf(d, 'A') + 1)), false)
  assert.equal(boxDelete(at(d, posOf(d, 'Giu') + 3)), false)
})

test('menu: titolo, stile, scrivere sopra e sotto, eliminare', () => {
  const d = doc(box(p('A')))
  const s = at(d, 3)
  const titled = apply(s, toggleBoxTitle)
  assert.equal(shape(titled.doc), 'doc(textBox(textBoxTitle, paragraph("A")))')
  assert.equal(shape(apply(titled, toggleBoxTitle).doc), shape(d))
  const named = doc(box(title('T'), p('A')))
  assert.equal(shape(apply(at(named, 3), toggleBoxTitle).doc), 'doc(textBox(paragraph("T"), paragraph("A")))')
  assert.equal(apply(s, setBoxStyle(style)).doc.child(0).attrs.color, 'sand')
  assert.equal(shape(apply(s, paragraphBesideBox('before')).doc), 'doc(paragraph, textBox(paragraph("A")))')
  const below = apply(s, paragraphBesideBox('after'))
  assert.equal(shape(below.doc), 'doc(textBox(paragraph("A")), paragraph)')
  assert.equal(below.selection.$from.depth, 1)
  assert.equal(shape(apply(s, deleteTextBox).doc), 'doc(paragraph)')
})

test('togliere il riquadro lascia tutto il contenuto', () => {
  const d = doc(box(title('T'), p('A'), n.cellDiagram.create()), p('B'))
  const s = apply(at(d, 3), unwrapTextBox(() => n.chessDiagram.create()))
  assert.equal(shape(s.doc), 'doc(paragraph(bold("T")), paragraph("A"), chessDiagram, paragraph("B"))')
})

test('un diagramma inserito dal riquadro resta nel riquadro', () => {
  const d = doc(box(title('T'), p('A')), p('B'))
  const pos = cellInsertPos(d.resolve(posOf(d, 'A')))!
  assert.equal(d.resolve(pos).parent.type.name, 'textBox')
})

test('alberi di mosse: si racchiudono, restano togliendo il riquadro, e togliendo l\'unico il riquadro resta valido', () => {
  const tree = n.chessTreeBlock.create({ treeId: 't1' })
  const d = doc(p('Uno'), tree, p('Due'))
  const boxed = apply(at(d, 2, posOf(d, 'Due') + 2), insertTextBox(style))
  assert.equal(shape(boxed.doc), 'doc(textBox(paragraph("Uno"), chessTreeBlock, paragraph("Due")), paragraph)')
  assert.equal(shape(apply(boxed, unwrapTextBox(() => n.chessDiagram.create())).doc),
    'doc(paragraph("Uno"), chessTreeBlock, paragraph("Due"), paragraph)')

  const only = EditorState.create({ doc: doc(box(title('T'), tree), p()) })
  const cut = only.apply(only.tr.delete(4, 5))
  cut.doc.check()
  assert.equal(cut.doc.child(0).lastChild!.type.name, 'paragraph')
})

test('diagrammi: di cella nei riquadri, numerati fuori', () => {
  const d = doc(box(p('A')), p('B'))
  const diagram = newDiagramNode({} as never, '8/8/8/8/8/8/8/8 w - - 0 1', { flipped: true })
  const expected = { fen: diagram.attrs.fen, flipped: true, shapes: null }
  assert.deepEqual(diagramAt(d, 4, diagram), { type: 'cellDiagram', attrs: { ...expected, size: 'medium' } })
  // Misura predefinita scelta nelle Proprietà del libro
  const large = newDiagramNode({ diagramDefaultSize: 'large' } as never, diagram.attrs.fen)
  assert.equal((diagramAt(d, 4, large).attrs as { size: unknown }).size, 'large')
  assert.equal(diagramAt(d, d.child(0).nodeSize, diagram), diagram)
})

test('stile: valori sconosciuti al predefinito, mai un riquadro invisibile', () => {
  assert.equal(cleanBoxLook('x'), 'frame')
  assert.equal(cleanBoxColor('sage'), 'sage')
  assert.deepEqual(changeBoxStyle({ look: 'plain', color: 'sand' }, { color: 'white' }), { look: 'frame', color: 'white' })
  assert.deepEqual(changeBoxStyle({ look: 'bar', color: 'white' }, { look: 'plain' }), { look: 'plain', color: 'grey' })
})

test('file: un libro con riquadri chiede la versione 4, gli altri restano com\'erano', () => {
  assert.equal(formatVersionFor([JSON.stringify({ html: '<div data-look="bar" data-type="text-box" class="text-box"></div>' })]), 4)
  assert.equal(formatVersionFor([JSON.stringify({ html: '<p>text-box</p>' })]), 1)
})

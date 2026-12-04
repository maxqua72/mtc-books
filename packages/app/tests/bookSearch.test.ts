// Test di cerca e sostituisci: espressione, documento (testo, didascalie, celle), commenti delle mosse, sostituzione
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Schema, type Node as PMNode } from '@tiptap/pm/model'
import { EditorState } from '@tiptap/pm/state'
import {
  buildMatcher, commentText, findInSection, movesInReadingOrder, replaceInComment, replaceInTrees, replaceTextMatches,
  type CommentMatch, type TextMatch,
} from '../src/utils/bookSearch'
import type { ChessMoveNode, ChessTree } from '../src/stores/chessTreeStore'

// Schema minimo come quello dell'editor: titoli, paragrafi, didascalie dei diagrammi, blocchi di mosse, riferimenti
const schema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    paragraph: { group: 'block', content: 'inline*' },
    heading: { group: 'block', content: 'inline*' },
    chessDiagram: { group: 'block', content: 'inline*' },
    chessTreeBlock: { group: 'block', atom: true, attrs: { treeId: { default: null } } },
    diagramRef: { group: 'inline', inline: true, atom: true },
    text: { group: 'inline' },
  },
  marks: { bold: {} },
})
const { doc, paragraph: p, heading: h, chessDiagram: dg, chessTreeBlock: block, diagramRef: ref } = schema.nodes
const txt = (s: string, bold = false) => schema.text(s, bold ? [schema.marks.bold.create()] : [])

const move = (id: string, comment: string | null, children: ChessMoveNode[] = []): ChessMoveNode =>
  ({ id, san: 'e4', fen: '', moveNumber: 1, color: 'w', parentId: null, comment, children })
const tree = (id: string, rootNodes: ChessMoveNode[]): ChessTree =>
  ({ id, title: '', startingFen: '', rootNodes, activeNodeId: null })

const opts = (o: Partial<{ caseSensitive: boolean; wholeWord: boolean }> = {}) => ({ caseSensitive: false, wholeWord: false, ...o })

test('espressione: alla lettera, maiuscole, parola intera anche con lettere accentate', () => {
  assert.equal(buildMatcher('', opts()), null)
  assert.equal('a.b axb'.match(buildMatcher('a.b', opts()))!.length, 1)
  assert.equal('Torre torre'.match(buildMatcher('torre', opts()))!.length, 2)
  assert.equal('Torre torre'.match(buildMatcher('torre', opts({ caseSensitive: true })))!.length, 1)
  const word = buildMatcher('re', opts({ wholeWord: true }))!
  assert.equal('il re, torre, arrocco, perché re'.match(word)!.length, 2)
  assert.equal('rè re'.match(buildMatcher('r', opts({ wholeWord: true }))), null)
})

const sample = (): { d: PMNode; trees: ChessTree[] } => {
  const trees = [tree('t1', [move('m1', 'La torre <b>attiva</b>', [move('m2', 'torre')]), move('alt', 'variante con torre')])]
  const d = doc.create(null, [
    h.create(null, [txt('La torre')]),
    p.create(null, [txt('Una '), txt('torre', true), txt(' in settima'), ref.create(), txt('torre')]),
    block.create({ treeId: 't1' }),
    dg.create(null, [txt('Torre in settima')]),
  ])
  return { d, trees }
}

test('documento: titoli, testo, didascalie e commenti nell\'ordine di lettura', () => {
  const { d, trees } = sample()
  const found = findInSection(d, trees, buildMatcher('torre', opts())!)
  assert.deepEqual(found.map((m) => m.kind === 'text' ? d.textBetween(m.from, m.to) : `${m.nodeId}#${m.index}`),
    ['torre', 'torre', 'torre', 'm1#0', 'alt#0', 'm2#0', 'Torre'])
  assert.equal(found[1].excerpt.before, 'Una ')
  assert.equal(found[1].excerpt.after, ' in settima torre')
})

test('documento: una ricerca non attraversa un riferimento', () => {
  const d = doc.create(null, [p.create(null, [txt('to'), ref.create(), txt('rre')])])
  assert.equal(findInSection(d, [], buildMatcher('torre', opts())!).length, 0)
})

test('sostituzione nel testo: una transazione, formattazione del primo carattere', () => {
  const { d, trees } = sample()
  const state = EditorState.create({ schema, doc: d })
  const matches = findInSection(d, trees, buildMatcher('torre', opts())!).filter((m): m is TextMatch => m.kind === 'text')
  const tr = state.tr
  assert.equal(replaceTextMatches(tr, matches, 'donna'), 4)
  const out = state.apply(tr).doc
  assert.equal(out.child(0).textContent, 'La donna')
  assert.equal(out.child(1).textContent, 'Una donna in settimadonna')
  assert.ok(out.child(1).child(1).marks.some((m) => m.type.name === 'bold'))
  assert.equal(out.child(3).textContent, 'donna in settima')
  // Cancellazione: testo nuovo vuoto
  const tr2 = state.tr
  replaceTextMatches(tr2, matches.slice(0, 1), '')
  assert.equal(state.apply(tr2).doc.child(0).textContent, 'La ')
})

test('commenti: tag e riferimenti non si cercano, entità decodificate', () => {
  const html = 'A &amp; B <span class="diagram-ref" data-type="diagram-ref" data-target-id="d1" contenteditable="false">Diagramma 1.2</span> torre'
  assert.equal(commentText(html).includes('Diagramma'), false)
  assert.equal(commentText(html).startsWith('A & B'), true)
  const r = replaceInComment(html, buildMatcher('&', opts())!, 'e')
  assert.equal(r.count, 1)
  assert.ok(r.html.startsWith('A e B <span'))
  assert.ok(r.html.includes('Diagramma 1.2</span>'))
  // Il testo nuovo è sempre testo, mai markup
  assert.ok(replaceInComment('torre', buildMatcher('torre', opts())!, '<b>x</b>').html === '&lt;b&gt;x&lt;/b&gt;')
})

test('commenti: solo la k-esima occorrenza', () => {
  const r = replaceInComment('torre e torre e <i>torre</i>', buildMatcher('torre', opts())!, 'T', 2)
  assert.equal(r.html, 'torre e torre e <i>T</i>')
  assert.equal(r.count, 1)
})

test('alberi: ordine di lettura e sostituzione con mosse ripetute nei blocchi', () => {
  const t = tree('t1', [move('a', 'x', [move('b', 'x')]), move('c', 'x')])
  assert.deepEqual(movesInReadingOrder(t.rootNodes).map((m) => m.id), ['a', 'c', 'b'])
  // Blocco diviso: la mossa «b» compare anche nel blocco successivo (copia)
  const cont = tree('t2', [move('b', 'x')])
  const n = replaceInTrees([t, cont], buildMatcher('x', opts())!, 'y')
  assert.equal(n, 3)
  assert.equal(cont.rootNodes[0].comment, 'y')
  // Solo un'occorrenza scelta
  const t3 = tree('t3', [move('a', 'x x')])
  const only: CommentMatch[] = [{ kind: 'comment', treeId: 't3', nodeId: 'a', index: 1, excerpt: { before: '', match: '', after: '' } }]
  replaceInTrees([t3], buildMatcher('x', opts())!, 'y', only)
  assert.equal(t3.rootNodes[0].comment, 'x y')
  // Commento svuotato: nessun commento
  const t4 = tree('t4', [move('a', 'x')])
  replaceInTrees([t4], buildMatcher('x', opts())!, '')
  assert.equal(t4.rootNodes[0].comment, null)
})

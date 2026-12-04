// Test dell'esportazione PGN: blocchi divisi riuniti, diagrammi [#], tag del libro, testo del libro,
// giro esporta → importa con gli stessi alberi, simboli, frecce e diagrammi
import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createPinia, setActivePinia } from 'pinia'
import { useChessTreeStore, type ChessMoveNode } from '../src/stores/chessTreeStore'
import { parsePgnText, buildTreeFromGame } from '../src/utils/pgnImport'
import { splitForDiagrams, type InsertItem } from '../src/utils/pgnDiagrams'
import { buildPgnGames, commentHtmlToText, makePgnText, type DocBlock, type PgnExportOptions } from '../src/utils/pgnExport'
import { findNode } from '../src/utils/treeOps'

beforeEach(() => setActivePinia(createPinia()))

const CHESSBASE = readFileSync(new URL('./fixtures/chessbase-diagrams.pgn', import.meta.url), 'utf8')

const OPTS: PgnExportOptions = {
  bookTitle: 'Dall’apertura al finale', author: 'Autore', markDiagrams: true, includeText: true,
  commentText: (html) => commentHtmlToText(html, () => '?'),
}

/** Contenuto dell'albero senza id: mosse, simboli, commenti, frecce */
const shape = (nodes: ChessMoveNode[]): unknown =>
  nodes.map(n => [n.san, n.nags ?? [], (n.comment ?? '').replace(/\s+/g, ' '), (n.shapes ?? []).map(s => s.orig + (s.dest ?? '') + s.brush), shape(n.children)])

const importOne = (pgn: string) => {
  const { games } = parsePgnText(pgn)
  assert.equal(games.length, 1)
  return buildTreeFromGame(games[0])
}

const blocksOf = (items: InsertItem[]): DocBlock[] =>
  items.map(it => (it.kind === 'tree' ? { kind: 'tree', treeId: it.id } : { kind: 'diagram', fen: it.fen }))

test('giro completo: un albero diviso per i diagrammi esce come una partita e si reimporta uguale', () => {
  const original = importOne(CHESSBASE)
  const before = shape(structuredClone(original.tree.rootNodes))
  const fens = original.marks.afterNodeIds.map(id => findNode(original.tree.rootNodes, id)!.fen)

  const store = useChessTreeStore()
  store.trees.push(original.tree)
  const { items } = splitForDiagrams(store, original.tree, original.marks)
  assert.ok(store.trees.length > 1, 'l’albero è diviso in più blocchi')

  const games = buildPgnGames([{ title: '1. Partite', blocks: blocksOf(items), trees: store.trees }], OPTS)
  assert.equal(games.length, 1)
  assert.equal(games[0].treeIds.length, store.trees.length)
  const pgn = makePgnText(games)

  const again = importOne(pgn)
  assert.deepEqual(shape(again.tree.rootNodes), before)
  assert.deepEqual(again.marks.afterNodeIds.map(id => findNode(again.tree.rootNodes, id)!.fen), fens)
  // I tag della partita importata restano; si aggiungono quelli del libro
  assert.equal(again.tree.header?.White, original.tree.header?.White)
  assert.equal(again.tree.header?.BookTitle, 'Dall’apertura al finale')
})

test('albero scritto nel libro: posizione nel libro nei tag, FEN se non parte dall’inizio, testo come introduzione', () => {
  const { tree } = importOne('[FEN "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1"]\n\n1. Rd8# *')
  delete tree.header
  const games = buildPgnGames([{
    title: '2. Il mediogioco',
    blocks: [
      { kind: 'text', text: 'Testo prima del titolo.' },
      { kind: 'heading', label: '2.1 Il matto del corridoio' },
      { kind: 'text', text: 'Il Re è chiuso dai suoi pedoni.' },
      { kind: 'diagram', fen: tree.startingFen },
      { kind: 'tree', treeId: tree.id },
    ],
    trees: [tree],
  }], OPTS)
  const h = games[0].game.headers
  assert.equal(h.get('Event'), '2.1 Il matto del corridoio')
  assert.equal(h.get('ChapterName'), '2.1 Il matto del corridoio')
  assert.equal(h.get('BookChapter'), '2. Il mediogioco')
  assert.equal(h.get('Annotator'), 'Autore')
  assert.equal(h.get('SetUp'), '1')
  assert.equal(h.get('FEN'), tree.startingFen)
  assert.deepEqual(games[0].game.comments, ['Il Re è chiuso dai suoi pedoni.', '[#]'])

  const again = importOne(makePgnText(games))
  assert.equal(again.marks.atStart, true)
  assert.equal(again.tree.rootNodes[0].comment, 'Il Re è chiuso dai suoi pedoni.')
})

test('opzioni spente: niente [#] e niente testo del libro', () => {
  const { tree } = importOne('1. e4 e5 *')
  const e5 = tree.rootNodes[0].children[0]
  const games = buildPgnGames([{
    title: 'Prefazione',
    blocks: [{ kind: 'text', text: 'Introduzione' }, { kind: 'tree', treeId: tree.id }, { kind: 'diagram', fen: e5.fen }],
    trees: [tree],
  }], { ...OPTS, markDiagrams: false, includeText: false })
  const pgn = makePgnText(games)
  assert.ok(!pgn.includes('[#]'))
  assert.ok(!pgn.includes('Introduzione'))
  assert.match(pgn, /\[Event "Prefazione"\]/)
})

test('diagramma dopo l’ultima mossa del blocco: [#] dopo quella mossa; alberi senza mosse esclusi', () => {
  const { tree } = importOne('1. e4 e5 2. Nf3 *')
  const empty = { id: 'vuoto', title: 'Vuoto', startingFen: tree.startingFen, rootNodes: [], activeNodeId: null }
  const nf3 = tree.rootNodes[0].children[0].children[0]
  const games = buildPgnGames([{
    title: '1. Aperture',
    blocks: [{ kind: 'tree', treeId: 'vuoto' }, { kind: 'tree', treeId: tree.id }, { kind: 'diagram', fen: nf3.fen }],
    trees: [empty, tree],
  }], OPTS)
  assert.equal(games.length, 1)
  assert.match(makePgnText(games), /2\. Nf3 \{ \[#\] \}/)
})

test('frecce e cerchi come [%cal]/[%csl], simboli come $n', () => {
  const { tree } = importOne('1. e4 $1 { Centro [%cal Ge2e4] [%csl Rd5] } e5 *')
  const pgn = makePgnText(buildPgnGames([{ title: 'T', blocks: [{ kind: 'tree', treeId: tree.id }], trees: [tree] }], OPTS))
  assert.match(pgn, /1\. e4 \$1 \{ Centro \[%csl Rd5\] \[%cal Ge2e4\] \}|1\. e4 \$1 \{ Centro \[%cal Ge2e4\] \[%csl Rd5\] \}/)
})

test('commenti: tag tolti, entità decodificate, riferimenti risolti', () => {
  const html = 'Vedi <span class="diagram-ref" data-type="diagram-ref" data-target-id="dg_1" contenteditable="false">4.1</span> e '
    + '<span class="section-ref" data-type="section-ref" data-target-id="h_1" contenteditable="false" data-format="full">2</span>:<br><b>forte</b> &amp; bello'
  const text = commentHtmlToText(html, (type, id, full) => `${type}:${id}:${full}`)
  assert.equal(text, 'Vedi diagram-ref:dg_1:false e section-ref:h_1:true: forte & bello')
})

test('nome della partita: segno della soluzione che la precede; giocatori solo se veri', () => {
  const { tree } = importOne('[Event "Esercizio"]\n[White "?"]\n[Black "?"]\n\n1. e4 *')
  const games = buildPgnGames([{
    title: '5. Soluzioni',
    blocks: [
      { kind: 'heading', label: '5. Soluzioni' },
      { kind: 'text', text: 'Soluzione 4.1: il matto.', label: 'Soluzione 4.1' },
      { kind: 'tree', treeId: tree.id },
    ],
    trees: [tree],
  }], OPTS)
  const h = games[0].game.headers
  assert.equal(h.get('Event'), 'Esercizio')                       // partita importata: tag originale
  assert.equal(h.get('ChapterName'), '5. Soluzioni · Soluzione 4.1')
  assert.equal(h.get('BookSection'), '5. Soluzioni')
})

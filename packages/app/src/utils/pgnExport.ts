// Esportazione PGN (logica pura): gli alberi del libro diventano partite PGN.
// Un albero diviso in più blocchi si riunisce in una partita sola; commenti in testo semplice, simboli, frecce e cerchi
// ([%cal]/[%csl]), diagrammi del libro segnati con [#] (come ChessBase, e come li legge l'importazione dell'app).
// Il testo del libro tra un albero e l'altro può diventare il commento iniziale della partita.
// Chi chiama prepara le sezioni come elenco di blocchi (usePgnExport legge l'HTML dei capitoli).
import { parseSquare } from 'chessops/util'
import { ChildNode, defaultGame, makeComment, makePgn, type CommentShape, type Game, type PgnNodeData } from 'chessops/pgn'
import type { ChessMoveNode, ChessTree } from '../stores/chessTreeStore'
import { STANDARD_FEN, samePosition } from './fen'
import { printedEnd } from './treeOps'


/** Un blocco del testo di una sezione, nell'ordine del documento */
export type DocBlock =
  | { kind: 'heading'; label: string }   // «2.1 La forchetta» (numero e titolo, o solo il titolo)
  // Paragrafo, elenco, tabella... in testo semplice. `label`: nome breve per la partita che segue («Soluzione 4.1»)
  | { kind: 'text'; text: string; label?: string }
  | { kind: 'tree'; treeId: string }     // blocco di un albero di mosse
  | { kind: 'diagram'; fen: string }     // diagramma del libro

export interface PgnSectionInput {
  title: string           // «2. Il mediogioco» per un capitolo numerato, altrimenti il titolo della sezione
  blocks: DocBlock[]
  trees: ChessTree[]      // alberi della sezione (anche quelli dei blocchi divisi)
}

export interface PgnExportOptions {
  bookTitle: string
  author: string
  markDiagrams: boolean   // [#] dove nel libro c'è il diagramma della posizione
  includeText: boolean    // testo del libro come commento iniziale della partita
  /** Commento di una mossa (HTML ridotto) in testo semplice, con i riferimenti risolti */
  commentText: (html: string) => string
}

export interface PgnGameOut {
  game: Game<PgnNodeData>
  treeIds: string[]       // blocchi riuniti in questa partita, nell'ordine del documento
}

/** Limite di capitoli di uno studio Lichess: oltre conviene esportare per capitolo */
export const LICHESS_STUDY_MAX_CHAPTERS = 64

const DIAGRAM_MARK = '[#]'

// Nodo di lavoro: copia dell'albero con gli id originali (servono a riattaccare i blocchi e a segnare i diagrammi)
interface WorkNode { src: ChessMoveNode; extra: string[]; diagram: boolean; children: WorkNode[] }

const copyNodes = (nodes: ChessMoveNode[], byId: Map<string, WorkNode>): WorkNode[] => {
  const out: WorkNode[] = []
  // Visita iterativa: gli alberi possono essere molto profondi
  const stack: { from: ChessMoveNode[]; into: WorkNode[] }[] = [{ from: nodes, into: out }]
  while (stack.length) {
    const { from, into } = stack.pop()!
    for (const n of from) {
      const w: WorkNode = { src: n, extra: [], diagram: false, children: [] }
      byId.set(n.id, w)
      into.push(w)
      stack.push({ from: n.children, into: w.children })
    }
  }
  return out
}

interface WorkGame {
  root: ChessTree
  roots: WorkNode[]
  byId: Map<string, WorkNode>
  intro: string[]
  diagramAtStart: boolean
  section: string
  heading: string | null
  label: string | null
  treeIds: string[]
}

const toShapes = (n: ChessMoveNode): CommentShape[] =>
  (n.shapes ?? []).flatMap(s => {
    const from = parseSquare(s.orig)
    const to = s.dest ? parseSquare(s.dest) : from
    return from === undefined || to === undefined ? [] : [{ color: s.brush === 'red' ? 'red' : 'green', from, to } as CommentShape]
  })

const clean = (s: string) => s.replace(/\s+/g, ' ').trim()

function toChildNodes(nodes: WorkNode[], opts: PgnExportOptions): ChildNode<PgnNodeData>[] {
  const out: ChildNode<PgnNodeData>[] = []
  const stack: { from: WorkNode[]; into: ChildNode<PgnNodeData>[] }[] = [{ from: nodes, into: out }]
  while (stack.length) {
    const { from, into } = stack.pop()!
    for (const w of from) {
      const text = clean([w.src.comment ? opts.commentText(w.src.comment) : '', ...w.extra].filter(Boolean).join(' '))
      const shapes = toShapes(w.src)
      const comments: string[] = []
      if (text || shapes.length) comments.push(makeComment({ text, shapes }))
      if (w.diagram) comments.push(DIAGRAM_MARK)
      const data: PgnNodeData = { san: w.src.san }
      if (w.src.nags?.length) data.nags = [...w.src.nags]
      if (comments.length) data.comments = comments
      const node = new ChildNode(data)
      into.push(node)
      stack.push({ from: w.children, into: node.children })
    }
  }
  return out
}

const PLACEHOLDERS = ['', '?', '*', '????.??.??']

/** Tag della partita: quelli originali per una partita importata, altrimenti la posizione nel libro */
function headersFor(w: WorkGame, opts: PgnExportOptions): Map<string, string> {
  const place = w.heading ?? w.section
  // Nome della partita: la posizione nel libro, più il segno che la precede (per distinguere le soluzioni)
  const name = w.label ? `${place} · ${w.label}` : place
  const original = w.root.header ?? {}
  const real = (v: string | undefined): v is string => !!v && !PLACEHOLDERS.includes(v.trim())
  // Una partita importata ha almeno un tag con un valore vero (non i segnaposto «?» del PGN)
  const imported = Object.values(original).some(real)
  const h = new Map<string, string>()
  if (imported) {
    for (const [k, v] of Object.entries(original)) if (k !== 'FEN' && k !== 'SetUp') h.set(k, v)
  } else {
    // Le sette etichette obbligatorie del PGN; l'evento dice dove sta l'albero nel libro
    h.set('Event', name)
    h.set('Site', '?')
    h.set('Date', '????.??.??')
    h.set('Round', '?')
    h.set('White', '?')
    h.set('Black', '?')
    h.set('Result', '*')
  }
  if (!h.has('Result')) h.set('Result', '*')
  if (!samePosition(w.root.startingFen, STANDARD_FEN)) {
    h.set('SetUp', '1')
    h.set('FEN', w.root.startingFen)
  }
  if (opts.author && !h.has('Annotator')) h.set('Annotator', opts.author)
  if (opts.bookTitle) h.set('BookTitle', opts.bookTitle)
  h.set('BookChapter', w.section)
  h.set('BookSection', place)
  // Nome del capitolo negli studi Lichess: la posizione nel libro, con i giocatori se la partita li ha
  const players = real(original.White) || real(original.Black)
    ? ` · ${real(original.White) ? original.White : '?'} – ${real(original.Black) ? original.Black : '?'}` : ''
  h.set('ChapterName', name + players)
  return h
}

/**
 * Partite PGN delle sezioni, nell'ordine del libro. Un albero = una partita: i blocchi di un albero diviso si
 * riuniscono (ogni continuazione torna sotto la mossa in cui era stata tagliata). Gli alberi senza mosse non escono.
 */
export function buildPgnGames(sections: PgnSectionInput[], opts: PgnExportOptions): PgnGameOut[] {
  const games: WorkGame[] = []
  for (const section of sections) {
    const byTree = new Map(section.trees.map(t => [t.id, t]))
    const gameOfTree = new Map<string, WorkGame>()
    let heading: string | null = null
    let text: string[] = []
    let label: string | null = null
    let last: { tree: ChessTree; game: WorkGame } | null = null
    let diagramBefore: string | null = null   // FEN di un diagramma comparso dopo l'ultimo albero

    for (const block of section.blocks) {
      if (block.kind === 'heading') {
        heading = block.label
        label = null
        text = []          // il testo prima di un nuovo titolo appartiene all'argomento precedente
        continue
      }
      if (block.kind === 'text') {
        if (block.label) label = block.label
        if (opts.includeText && block.text.trim()) text.push(clean(block.text))
        continue
      }
      if (block.kind === 'diagram') {
        if (!opts.markDiagrams) continue
        // Diagramma della posizione in cui finisce il blocco precedente: [#] dopo quella mossa
        const end = last ? printedEnd(last.tree) : null
        const w = end ? last!.game.byId.get(end.id) : undefined
        if (w && samePosition(w.src.fen, block.fen)) w.diagram = true
        else diagramBefore = block.fen
        continue
      }

      const tree = byTree.get(block.treeId)
      if (!tree) continue
      const parentGame = tree.parentTreeId ? gameOfTree.get(tree.parentTreeId) : undefined
      const splitNode = parentGame && tree.splitAtNodeId ? parentGame.byId.get(tree.splitAtNodeId) : undefined

      if (parentGame && splitNode) {
        // Continuazione di un albero diviso: i suoi nodi tornano sotto la mossa del taglio
        splitNode.children.push(...copyNodes(tree.rootNodes, parentGame.byId))
        if (text.length) splitNode.extra.push(...text)
        parentGame.treeIds.push(tree.id)
        gameOfTree.set(tree.id, parentGame)
        last = { tree, game: parentGame }
      } else {
        const byId = new Map<string, WorkNode>()
        const game: WorkGame = {
          root: tree,
          roots: copyNodes(tree.rootNodes, byId),
          byId,
          intro: text,
          diagramAtStart: !!diagramBefore && samePosition(diagramBefore, tree.startingFen),
          section: section.title,
          heading,
          label,
          treeIds: [tree.id],
        }
        games.push(game)
        gameOfTree.set(tree.id, game)
        last = { tree, game }
      }
      text = []
      label = null
      diagramBefore = null
    }
  }

  return games.filter(w => w.roots.length > 0).map(w => {
    const game = defaultGame<PgnNodeData>(() => headersFor(w, opts))
    const intro = clean(w.intro.join(' '))
    game.comments = [...(intro ? [intro] : []), ...(w.diagramAtStart ? [DIAGRAM_MARK] : [])]
    game.moves.children = toChildNodes(w.roots, opts)
    return { game, treeIds: w.treeIds }
  })
}

/** Testo del file PGN: le partite separate da una riga vuota */
export const makePgnText = (games: PgnGameOut[]): string =>
  games.map(g => makePgn(g.game).trim()).join('\n\n') + '\n'

// ---------------------------------------------------------------------------
// Commenti: HTML ridotto → testo semplice
// ---------------------------------------------------------------------------
const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' }

/**
 * Commento di una mossa in testo semplice. I riferimenti (span con data-type e data-target-id) diventano il testo
 * restituito da `refText`; gli altri tag spariscono, `<br>` diventa uno spazio.
 */
export function commentHtmlToText(html: string, refText: (type: string, targetId: string, full: boolean) => string): string {
  return html
    .replace(/<span[^>]*data-type="((?:diagram|section)-ref)"[^>]*>.*?<\/span>/gs, (m, type: string) => {
      const id = /data-target-id="([^"]+)"/.exec(m)?.[1] ?? ''
      return refText(type, id, /data-format="full"/.test(m))
    })
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_m, e: string) => ENTITIES[e])
    .replace(/\s+/g, ' ')
    .trim()
}

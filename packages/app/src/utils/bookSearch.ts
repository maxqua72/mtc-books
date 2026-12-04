// Cerca e sostituisci: logica pura su documenti ProseMirror (testo, titoli, didascalie, celle) e sui commenti delle mosse.
// Nessun Vue né DOM: le sezioni chiuse arrivano già trasformate in documento da chi chiama (useBookSearch).
// La notazione delle mosse non si cerca: sta negli alberi, non nel testo; nei commenti si salta il testo dei riferimenti.
import type { Node as PMNode } from '@tiptap/pm/model'
import type { Transaction } from '@tiptap/pm/state'
import type { ChessMoveNode, ChessTree } from '../stores/chessTreeStore'

export interface SearchOptions {
  caseSensitive: boolean
  wholeWord: boolean
}

/** Limite dei risultati di una ricerca: oltre, l'elenco non serve più e l'interfaccia rallenterebbe */
export const MAX_MATCHES = 1000
/** Caratteri di contesto prima e dopo il testo trovato, negli estratti */
const CONTEXT = 30
/** Un nodo inline (riferimento, a capo) vale un carattere: nessuna ricerca lo attraversa */
const OBJECT_CHAR = '￼'

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Espressione per il testo cercato, alla lettera (niente caratteri speciali).
 * «Parola intera»: prima e dopo non ci sono lettere, cifre o «_» (anche accentate). Testo vuoto: null.
 */
export function buildMatcher(query: string, opts: SearchOptions): RegExp | null {
  if (!query) return null
  const body = escapeRegExp(query)
  const source = opts.wholeWord ? `(?<![\\p{L}\\p{N}_])${body}(?![\\p{L}\\p{N}_])` : body
  return new RegExp(source, opts.caseSensitive ? 'gu' : 'giu')
}

/** Intervalli [start, end) del testo trovato in una stringa */
export function findInString(text: string, re: RegExp): { start: number; end: number }[] {
  const out: { start: number; end: number }[] = []
  re.lastIndex = 0
  for (const m of text.matchAll(re)) {
    if (m[0].length === 0) continue
    out.push({ start: m.index!, end: m.index! + m[0].length })
  }
  return out
}

/** Estratto attorno al testo trovato, su una riga */
export function excerptOf(text: string, start: number, end: number) {
  const b = Math.max(0, start - CONTEXT)
  const a = Math.min(text.length, end + CONTEXT)
  const clean = (s: string) => s.replaceAll(OBJECT_CHAR, ' ').replace(/\s+/g, ' ')
  return {
    before: (b > 0 ? '…' : '') + clean(text.slice(b, start)),
    match: clean(text.slice(start, end)),
    after: clean(text.slice(end, a)) + (a < text.length ? '…' : ''),
  }
}

export type Excerpt = ReturnType<typeof excerptOf>

/** Testo trovato nel documento: posizioni ProseMirror */
export interface TextMatch {
  kind: 'text'
  from: number
  to: number
  excerpt: Excerpt
}

/** Testo trovato nel commento di una mossa: k-esima occorrenza nel commento */
export interface CommentMatch {
  kind: 'comment'
  treeId: string
  nodeId: string
  index: number
  excerpt: Excerpt
}

export type BookMatch = TextMatch | CommentMatch

/**
 * Tutte le occorrenze nella sezione, nell'ordine di lettura: blocchi di testo (paragrafi, titoli, didascalie dei
 * diagrammi, celle) e, al posto di ogni blocco di mosse, i commenti del suo albero.
 */
export function findInSection(doc: PMNode, trees: ChessTree[], re: RegExp, limit = MAX_MATCHES): BookMatch[] {
  const out: BookMatch[] = []
  const seenNodes = new Set<string>()   // un albero diviso in blocchi non conta due volte la stessa mossa
  const byId = new Map(trees.map((t) => [t.id, t]))
  doc.descendants((node, pos) => {
    if (out.length >= limit) return false
    if (node.type.name === 'chessTreeBlock') {
      const tree = byId.get(node.attrs.treeId)
      if (tree) out.push(...findInTreeComments(tree, re, seenNodes))
      return false
    }
    if (!node.isTextblock) return true
    // Stessa tecnica dei nodi inline di Figurines.ts: ogni nodo inline vale un carattere, gli indici restano posizioni
    const text = node.textBetween(0, node.content.size, undefined, OBJECT_CHAR)
    for (const m of findInString(text, re)) {
      out.push({ kind: 'text', from: pos + 1 + m.start, to: pos + 1 + m.end, excerpt: excerptOf(text, m.start, m.end) })
    }
    return false
  })
  return out.slice(0, limit)
}

/** Mosse nell'ordine in cui compaiono stampate: mossa, varianti alternative, poi il seguito della linea */
export function movesInReadingOrder(nodes: ChessMoveNode[]): ChessMoveNode[] {
  const out: ChessMoveNode[] = []
  const walk = (siblings: ChessMoveNode[]) => {
    // Iterativo sulla linea principale: una partita lunga non riempie lo stack
    let line = siblings
    while (line.length) {
      out.push(line[0])
      for (const alt of line.slice(1)) walk([alt])
      line = line[0].children ?? []
    }
  }
  walk(nodes)
  return out
}

function findInTreeComments(tree: ChessTree, re: RegExp, seen: Set<string>): CommentMatch[] {
  const out: CommentMatch[] = []
  for (const move of movesInReadingOrder(tree.rootNodes)) {
    if (!move.comment || seen.has(move.id)) continue
    seen.add(move.id)
    const text = commentText(move.comment)
    findInString(text, re).forEach((m, index) => {
      out.push({ kind: 'comment', treeId: tree.id, nodeId: move.id, index, excerpt: excerptOf(text, m.start, m.end) })
    })
  }
  return out
}

// --- Commenti: HTML con poca formattazione (sanitizeCommentHtml) ---

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' }
const decode = (s: string) => s.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e: string) => ENTITIES[e])
const encode = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/ /g, '&nbsp;')

/**
 * Pezzi del commento: tag, testo e riferimenti a diagrammi e titoli (il loro testo è un'etichetta calcolata, non si cerca).
 * Una ricerca non attraversa un tag: un testo diviso dalla formattazione non si trova, come nei programmi di scrittura
 * più semplici; nei commenti la formattazione è rara.
 */
function commentParts(html: string): { text: string | null; raw: string }[] {
  const parts: { text: string | null; raw: string }[] = []
  const re = /<span[^>]*data-type="(?:diagram|section)-ref"[^>]*>.*?<\/span>|<[^>]*>|[^<]+/gs
  for (const m of html.matchAll(re)) {
    const raw = m[0]
    parts.push({ text: raw.startsWith('<') ? null : decode(raw), raw })
  }
  return parts
}

/** Testo del commento come lo legge la ricerca: ogni tag o riferimento vale un carattere che nessuna ricerca attraversa */
export function commentText(html: string): string {
  return commentParts(html).map((p) => p.text ?? OBJECT_CHAR).join('')
}

/**
 * Sostituisce nel commento tutte le occorrenze o, con `only`, solo la k-esima (contata come in commentText).
 * Restituisce l'HTML nuovo e quante sostituzioni ha fatto.
 */
export function replaceInComment(html: string, re: RegExp, replacement: string, only?: number): { html: string; count: number } {
  let seen = 0
  let count = 0
  const out = commentParts(html).map((p) => {
    if (p.text === null) return p.raw
    let changed = false
    re.lastIndex = 0
    const text = p.text.replace(re, (m) => {
      const k = seen++
      if (m.length === 0 || (only !== undefined && k !== only)) return m
      count++
      changed = true
      return replacement
    })
    return changed ? encode(text) : p.raw
  })
  return { html: out.join(''), count }
}

// --- Sostituzione ---

/**
 * Sostituisce le occorrenze di testo con una sola transazione (un solo Ctrl+Z). Dall'ultima alla prima, così le
 * posizioni restano valide; il testo nuovo prende la formattazione del primo carattere sostituito.
 */
export function replaceTextMatches(tr: Transaction, matches: TextMatch[], replacement: string): number {
  const sorted = [...matches].sort((a, b) => b.from - a.from)
  for (const m of sorted) {
    const marks = tr.doc.resolve(m.from + 1).marks()
    if (replacement) tr.replaceWith(m.from, m.to, tr.doc.type.schema.text(replacement, marks))
    else tr.delete(m.from, m.to)
  }
  return sorted.length
}

/**
 * Sostituisce nei commenti delle mosse degli alberi indicati (tutti, o solo le occorrenze elencate).
 * Modifica gli alberi ricevuti; una mossa presente in più blocchi dello stesso albero cambia ovunque.
 */
export function replaceInTrees(trees: ChessTree[], re: RegExp, replacement: string, only?: CommentMatch[]): number {
  const wanted = only ? new Map(only.map((m) => [m.nodeId, new Set(only.filter((o) => o.nodeId === m.nodeId).map((o) => o.index))])) : null
  const done = new Map<string, string | null>()   // nodeId → commento nuovo (stesso risultato per le copie)
  let count = 0
  for (const tree of trees) {
    for (const move of movesInReadingOrder(tree.rootNodes)) {
      if (!move.comment) continue
      if (done.has(move.id)) { move.comment = done.get(move.id)!; continue }
      const indexes = wanted?.get(move.id)
      if (wanted && !indexes) continue
      let html = move.comment
      let n = 0
      if (indexes) {
        // Dall'ultima alla prima: le precedenti mantengono il loro numero d'ordine
        for (const k of [...indexes].sort((a, b) => b - a)) {
          const r = replaceInComment(html, re, replacement, k)
          html = r.html
          n += r.count
        }
      } else {
        const r = replaceInComment(html, re, replacement)
        html = r.html
        n = r.count
      }
      const next = commentText(html).trim() === '' && !/(diagram|section)-ref/.test(html) ? null : html
      done.set(move.id, next)
      if (n) { move.comment = next; count += n }
    }
  }
  return count
}

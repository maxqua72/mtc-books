// Esportazione PGN dall'app: legge i capitoli (HTML e alberi) e prepara i blocchi per utils/pgnExport.
// Funziona anche nella versione web: il file si scarica.
import type { ChessTree } from '../stores/chessTreeStore'
import { useChessBookStore } from '../stores/chessBookStore'
import { buildPgnGames, commentHtmlToText, makePgnText, type DocBlock, type PgnGameOut, type PgnSectionInput } from '../utils/pgnExport'
import { headingRefText } from '../utils/headingNumbering'
import { isContentSection } from '../utils/sectionOrder'
import { bookFileName } from '../utils/bookFileName'
import { downloadBlob } from '../utils/download'
import { bt } from '../i18n'

export type PgnScope = 'chapter' | 'book'

export interface PgnOptions {
  markDiagrams: boolean
  includeText: boolean
}

const store = () => useChessBookStore()

/** Testo dei riferimenti (nei commenti e nel testo del libro) secondo l'indice attuale */
function refText(type: string, targetId: string, full: boolean): string {
  const s = store()
  if (type === 'section-ref') {
    const h = s.headingLabels.get(targetId)
    return h ? headingRefText(h, full ? 'full' : 'number') : '?'
  }
  const label = s.diagramLabels.get(targetId)?.label ?? '?'
  return type === 'solution-ref' ? bt('book.solutionOf', { label }) : label
}

/** Blocchi del testo di una sezione, nell'ordine del documento */
function blocksOf(html: string): DocBlock[] {
  const s = store()
  const doc = new DOMParser().parseFromString(html, 'text/html')
  // Riferimenti: il testo salvato può essere vecchio, si riscrive dall'indice
  doc.querySelectorAll<HTMLElement>('[data-type$="-ref"][data-target-id]').forEach(el => {
    el.textContent = refText(el.dataset.type ?? '', el.dataset.targetId ?? '', el.dataset.format === 'full')
  })
  const blocks: DocBlock[] = []
  // Il contenuto di un riquadro conta come il resto del testo: può avere alberi di mosse
  const elements = Array.from(doc.body.children)
    .flatMap(el => (el.getAttribute('data-type') === 'text-box' ? Array.from(el.children) : [el]))
  for (const el of elements) {
    const type = el.getAttribute('data-type')
    if (type === 'chess-tree-block') {
      const treeId = el.getAttribute('data-tree-id')
      if (treeId) blocks.push({ kind: 'tree', treeId })
    } else if (type === 'chess-diagram') {
      const fen = el.getAttribute('fen')
      if (fen) blocks.push({ kind: 'diagram', fen })
    } else if (/^H[234]$/.test(el.tagName)) {
      const h = s.headingLabels.get(el.getAttribute('data-heading-id') ?? '')
      // Titolo 1 come nell'indice («5. Soluzioni»), gli altri come i riferimenti («2.1 La forchetta»)
      const label = !h ? (el.textContent ?? '').trim()
        : h.level === '1' && h.number ? `${h.number}. ${h.title}` : headingRefText(h, 'full')
      blocks.push({ kind: 'heading', label })
    } else {
      // Paragrafi, elenchi, tabelle: solo il testo (i diagrammi di cella non hanno testo).
      // «Soluzione 4.1» all'inizio di una soluzione dà il nome alla partita che segue
      const text = el.textContent ?? ''
      const solution = el.querySelector('[data-type="solution-ref"]')?.textContent ?? undefined
      if (text.trim()) blocks.push({ kind: 'text', text, ...(solution ? { label: solution } : {}) })
    }
  }
  return blocks
}

/** Sezioni da esportare: il capitolo aperto oppure tutti i capitoli e le sezioni con testo, nell'ordine del libro */
function collectSections(scope: PgnScope): PgnSectionInput[] {
  const s = store()
  // Il capitolo aperto passa dall'editor alla cache: così tutte le sezioni si leggono allo stesso modo
  window.dispatchEvent(new CustomEvent('request-editor-sync'))
  s.syncActiveSectionToCache()

  let chapter = 0
  const out: PgnSectionInput[] = []
  for (const section of s.sectionIndex) {
    if (section.type === 'chapter') chapter++
    if (!isContentSection(section.type)) continue
    if (scope === 'chapter' && section.id !== s.activeSectionId) continue
    let html = ''
    let trees: ChessTree[] = []
    try {
      const data = JSON.parse(s.zippedSectionsCache[section.id] || '{}')
      html = typeof data.html === 'string' ? data.html : ''
      trees = Array.isArray(data.trees) ? data.trees : []
    } catch { /* sezione illeggibile: niente da esportare */ }
    const numbered = section.type === 'chapter' && s.metadata.showNumbering   // come il Titolo 1: «2. Il mediogioco»
    out.push({ title: numbered ? `${chapter}. ${section.title}` : section.title, blocks: blocksOf(html), trees })
  }
  return out
}

/** Partite PGN del capitolo aperto o del libro */
export function pgnGames(scope: PgnScope, options: PgnOptions): PgnGameOut[] {
  const s = store()
  return buildPgnGames(collectSections(scope), {
    bookTitle: s.metadata.title,
    author: s.metadata.author,
    ...options,
    commentText: (html) => commentHtmlToText(html, refText),
  })
}

/** PGN della sola partita che contiene il blocco `treeId` (con gli altri blocchi dello stesso albero) */
export function pgnOfTree(treeId: string, options: PgnOptions): string | null {
  const game = pgnGames('chapter', options).find(g => g.treeIds.includes(treeId))
  return game ? makePgnText([game]) : null
}

/** Nome del file: dal titolo del libro, più quello del capitolo se si esporta un capitolo */
export function pgnFileName(scope: PgnScope | 'tree'): string {
  const s = store()
  const base = bookFileName(s.metadata.title).replace(/\.mtcbook$/, '')
  if (scope === 'book') return `${base}.pgn`
  const section = bookFileName(s.activeSectionInfo?.title ?? '').replace(/\.mtcbook$/, '')
  return `${base}_${section}${scope === 'tree' ? '_albero' : ''}.pgn`
}

/** Scarica il testo come file .pgn */
export const downloadPgn = (text: string, name: string) =>
  downloadBlob(new Blob([text], { type: 'application/x-chess-pgn' }), name)

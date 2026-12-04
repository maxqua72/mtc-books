// Analisi (parsing HTML) dei capitoli: diagrammi, riferimenti, titoli e «Soluzione di…».
// Il DOMParser è la parte costosa: il risultato si riusa finché la sorgente del capitolo non cambia.
import type { Ref } from 'vue'
import { extractTreeIds } from '../../utils/html'
import type { ChessTree } from '../chessTreeStore'
import { parseStyleAttr } from '../../utils/diagramStyle'
import type { DiagramStyleOverrides } from '../../utils/diagramStyle'
import type { HeadingLevel, ScannedHeading } from '../../utils/headingNumbering'

export interface SectionScan {
  diagrams: { id: string | null; caption: string; style: DiagramStyleOverrides | null }[]
  refTargets: string[]          // diagrammi citati (testo e commenti delle mosse)
  headingRefTargets: string[]   // titoli citati (testo e commenti delle mosse)
  headings: ScannedHeading[]
  solutions: { targetId: string; headingId: string | null }[]
  trees: ChessTree[]   // alberi presenti nel testo, nell'ordine in cui compaiono (per legenda e indici delle partite)
}

/** Sorgenti reattive da cui si legge il contenuto di un capitolo */
export interface ScanSources {
  activeSectionId: Ref<string | null>
  activeSectionHtml: Ref<string>
  zippedSectionsCache: Ref<Record<string, string>>
  activeTrees?: Ref<ChessTree[]>   // alberi del capitolo aperto (per gli altri stanno nella cache)
}

// Nei commenti l'ordine degli attributi è fisso (sanitizeCommentHtml e l'inserimento scrivono la stessa forma)
const REF_IN_COMMENT = /data-type="(diagram-ref|section-ref)"[^>]*?data-target-id="([\w-]{1,80})"/g
const LEVELS = new Set(['1', '2', '3'])

interface CommentRefs { diagrams: string[]; headings: string[] }

/** Id di diagrammi e titoli citati nei commenti delle mosse degli alberi usati dal capitolo */
function collectCommentRefs(trees: unknown, usedTreeIds: Set<string>): CommentRefs {
  const out: CommentRefs = { diagrams: [], headings: [] }
  if (!Array.isArray(trees)) return out
  const stack: any[] = []
  for (const t of trees) if (t && usedTreeIds.has(t.id) && Array.isArray(t.rootNodes)) stack.push(...t.rootNodes)
  while (stack.length) {
    const n = stack.pop()
    if (typeof n?.comment === 'string' && n.comment.includes('-ref')) {
      for (const m of n.comment.matchAll(REF_IN_COMMENT)) (m[1] === 'diagram-ref' ? out.diagrams : out.headings).push(m[2])
    }
    if (Array.isArray(n?.children)) stack.push(...n.children)
  }
  return out
}

// Fuori dalla reattività: un capitolo si rianalizza solo se la sua sorgente è cambiata
const sectionScanCache = new Map<string, { source: string; scan: SectionScan }>()

const scanSection = (sectionId: string, source: string, isJson: boolean): SectionScan => {
  const cached = sectionScanCache.get(sectionId)
  if (cached && cached.source === source) return cached.scan

  let html = source
  let trees: unknown = []
  if (isJson) {
    try {
      const parsed = source ? JSON.parse(source) : {}
      html = parsed.html || ''
      trees = parsed.trees
    } catch { html = '' }
  }

  const doc = new DOMParser().parseFromString(html, 'text/html')
  const treeIds = extractTreeIds(html)
  const byId = new Map((Array.isArray(trees) ? trees : []).filter((t: any) => t?.id).map((t: any) => [t.id, t as ChessTree]))

  const commentRefs = collectCommentRefs(trees, new Set(treeIds))

  // Titoli e «Soluzione di…» nell'ordine del testo: ogni soluzione sta sotto l'ultimo titolo che la precede
  const headings: ScannedHeading[] = []
  const solutions: SectionScan['solutions'] = []
  let lastHeading: string | null = null
  for (const el of Array.from(doc.querySelectorAll('[data-toc-level], [data-type="solution-ref"]'))) {
    if (el.getAttribute('data-type') === 'solution-ref') {
      const targetId = el.getAttribute('data-target-id')
      if (targetId) solutions.push({ targetId, headingId: lastHeading })
      continue
    }
    const level = el.getAttribute('data-toc-level') ?? ''
    if (!LEVELS.has(level)) continue
    const id = el.getAttribute('data-heading-id')
    headings.push({ id, level: level as HeadingLevel, text: el.textContent?.trim() ?? '' })
    lastHeading = id
  }

  const scan: SectionScan = {
    trees: treeIds.map(id => byId.get(id)).filter((t): t is ChessTree => !!t),
    diagrams: Array.from(doc.querySelectorAll('[data-type="chess-diagram"]')).map(el => ({
      id: el.getAttribute('data-id'),
      caption: el.querySelector('.diagram-caption')?.textContent?.trim() ?? '',
      style: parseStyleAttr(el.getAttribute('data-diagram-style')),
    })),
    refTargets: [
      ...Array.from(doc.querySelectorAll('[data-type="diagram-ref"]'))
        .map(el => el.getAttribute('data-target-id') || '')
        .filter(Boolean),
      ...commentRefs.diagrams,
    ],
    headingRefTargets: [
      ...Array.from(doc.querySelectorAll('[data-type="section-ref"]'))
        .map(el => el.getAttribute('data-target-id') || '')
        .filter(Boolean),
      ...commentRefs.headings,
    ],
    headings,
    solutions,
  }
  sectionScanCache.set(sectionId, { source, scan })
  return scan
}

/** Il capitolo attivo si legge dall'editor (HTML puro), gli altri dalla cache (JSON). Legge i ref: va chiamata dentro un computed. */
export function scanChapter(sectionId: string, src: ScanSources): SectionScan {
  if (sectionId !== src.activeSectionId.value) {
    return scanSection(sectionId, src.zippedSectionsCache.value[sectionId] || '', true)
  }
  const html = src.activeSectionHtml.value
  const scan = scanSection(sectionId, html, false)
  // Capitolo aperto: gli alberi stanno nello store, non nell'HTML
  const ids = extractTreeIds(html)
  const active = src.activeTrees?.value ?? []
  const trees = ids.map(id => active.find(t => t.id === id)).filter((t): t is ChessTree => !!t)
  const extra = collectCommentRefs(active, new Set(ids))
  return {
    ...scan,
    trees,
    refTargets: extra.diagrams.length ? [...scan.refTargets, ...extra.diagrams] : scan.refTargets,
    headingRefTargets: extra.headings.length ? [...scan.headingRefTargets, ...extra.headings] : scan.headingRefTargets,
  }
}

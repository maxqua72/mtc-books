// Pulizia dei dati letti da un .mtcbook: indice delle sezioni, alberi, commenti, FEN. Vedi docs/formato-mtcbook.md
import DOMPurify from 'dompurify'
import { Chess } from 'chess.js'
import type { ChessMoveNode, ChessTree } from '../stores/chessTreeStore'
import type { SectionIndexItem } from '../stores/chessBookStore'
import { STANDARD_FEN, isLegalFen, normalizeFen } from './fen'
import { cleanShapes } from './shapes'
import { newId } from './ids'
import { cleanDiagramStyle, isEmptyStyle } from './diagramStyle'
import { bt, t as translate } from '../i18n'

const SAFE_ID = /^[\w.-]{1,80}$/
const SECTION_TYPES = new Set(['cover', 'index', 'chapter', 'text', 'symbols', 'games', 'players', 'backcover'])
const SAN_RE = /^[KQRBNOa-h1-8x=+#-]{2,9}$/
const MAX_TREES = 500
const MAX_NODES = 50000
const MAX_DEPTH = 2000

// ---------------------------------------------------------------------------
// Commenti delle mosse: solo formattazione minima; gli attributi ammessi servono ai riferimenti ai diagrammi
// ---------------------------------------------------------------------------
const COMMENT_CONFIG = {
  ALLOWED_TAGS: ['b', 'strong', 'i', 'em', 'u', 'sub', 'sup', 'br', 'span'],
  ALLOWED_ATTR: ['data-type', 'data-target-id', 'data-format', 'class', 'contenteditable'],
  ALLOW_DATA_ATTR: false,
}
const DIAGRAM_REF_ID = /^[\w-]{1,80}$/

export const sanitizeCommentHtml = (html: unknown): string => {
  if (typeof html !== 'string' || !html) return ''
  const fragment = DOMPurify.sanitize(html, { ...COMMENT_CONFIG, RETURN_DOM_FRAGMENT: true }) as unknown as DocumentFragment

  fragment.querySelectorAll('span').forEach(span => {
    const id = span.getAttribute('data-target-id') ?? ''
    const type = span.getAttribute('data-type') ?? ''
    if ((type === 'diagram-ref' || type === 'section-ref') && DIAGRAM_REF_ID.test(id)) {
      // Forma canonica: solo questi attributi e in quest'ordine (sectionScan cerca data-type prima di data-target-id);
      // contenuto = solo testo (l'etichetta si riallinea dal renderer)
      const full = type === 'section-ref' && span.getAttribute('data-format') === 'full'
      for (const attr of Array.from(span.attributes)) span.removeAttribute(attr.name)
      span.setAttribute('class', type)
      span.setAttribute('data-type', type)
      span.setAttribute('data-target-id', id)
      span.setAttribute('contenteditable', 'false')
      if (full) span.setAttribute('data-format', 'full')
      span.textContent = span.textContent ?? ''
    } else {
      span.replaceWith(...Array.from(span.childNodes))
    }
  })

  const holder = document.createElement('div')
  holder.appendChild(fragment)
  return holder.innerHTML
}

// ---------------------------------------------------------------------------
// FEN: controllo strutturale (la legalità la verifica chess.js al caricamento)
// ---------------------------------------------------------------------------
export function isValidFen(fen: unknown): fen is string {
  if (typeof fen !== 'string' || fen.length > 100) return false
  const parts = fen.trim().split(/\s+/)
  if (parts.length < 2 || parts.length > 6) return false

  const ranks = parts[0].split('/')
  if (ranks.length !== 8) return false
  for (const rank of ranks) {
    let files = 0
    for (const ch of rank) {
      if (/[1-8]/.test(ch)) files += Number(ch)
      else if (/[pnbrqkPNBRQK]/.test(ch)) files++
      else return false
    }
    if (files !== 8) return false
  }

  if (parts[1] !== 'w' && parts[1] !== 'b') return false
  if (parts[2] !== undefined && !/^(-|[KQkq]{1,4})$/.test(parts[2])) return false
  if (parts[3] !== undefined && !/^(-|[a-h][36])$/.test(parts[3])) return false
  if (parts[4] !== undefined && !/^\d{1,4}$/.test(parts[4])) return false
  if (parts[5] !== undefined && !/^\d{1,4}$/.test(parts[5])) return false
  return true
}

// ---------------------------------------------------------------------------
// Alberi di mosse (da .mtcbook o IndexedDB): si ricostruiscono campo per campo
// ---------------------------------------------------------------------------
interface Ctx { count: number; ids: Set<string>; dropped: number }

// Rigioca la mossa dalla posizione del padre: colore, numero e FEN si ricavano da lì, mai dal file
function replayMove(parentFen: string, san: string) {
  try {
    const chess = new Chess(parentFen)
    const color = chess.turn()
    const moveNumber = chess.moveNumber()
    const played = chess.move(san)
    return { color, moveNumber, san: played.san, fen: chess.fen() }
  } catch {
    return null
  }
}

function cleanNode(raw: any, parentId: string | null, parentFen: string, ctx: Ctx, depth: number): ChessMoveNode | null {
  if (!raw || typeof raw !== 'object') return null
  if (depth > MAX_DEPTH || ctx.count >= MAX_NODES) return null
  if (typeof raw.san !== 'string' || !SAN_RE.test(raw.san)) { ctx.dropped++; return null }

  // Una mossa illegale dalla posizione del padre (albero corrotto) scarta il suo sottoalbero
  const played = replayMove(parentFen, raw.san)
  if (!played) { ctx.dropped++; return null }

  let id = typeof raw.id === 'string' && SAFE_ID.test(raw.id) ? raw.id : newId('move')
  if (ctx.ids.has(id)) id = newId('move')
  ctx.ids.add(id)
  ctx.count++

  const nags = Array.isArray(raw.nags)
    ? raw.nags.filter((n: unknown) => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= 255)
    : []

  const node: ChessMoveNode = {
    id,
    san: played.san,
    fen: played.fen,
    moveNumber: played.moveNumber,
    color: played.color,
    parentId,
    comment: sanitizeCommentHtml(raw.comment) || null,
    children: []
  }
  if (nags.length) node.nags = nags
  const shapes = cleanShapes(raw.shapes)
  if (shapes.length) node.shapes = shapes

  if (Array.isArray(raw.children)) {
    node.children = raw.children
      .map((c: unknown) => cleanNode(c, id, played.fen, ctx, depth + 1))
      .filter((c: ChessMoveNode | null): c is ChessMoveNode => c !== null)
  }
  return node
}

// Tag PGN dell'albero: solo coppie di stringhe con chiave semplice, lunghezze limitate
const MAX_HEADER_TAGS = 50
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

function cleanHeader(raw: unknown): Record<string, string> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const out: Record<string, string> = {}
  let count = 0
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (count >= MAX_HEADER_TAGS) break
    if (!/^[A-Za-z0-9_]{1,40}$/.test(key) || FORBIDDEN_KEYS.has(key) || typeof value !== 'string') continue
    out[key] = value.slice(0, 500)
    count++
  }
  return count ? out : undefined
}

export function sanitizeTrees(raw: unknown): ChessTree[] {
  if (!Array.isArray(raw)) return []
  const seenTrees = new Set<string>()
  const out: ChessTree[] = []

  for (const t of raw.slice(0, MAX_TREES)) {
    if (!t || typeof t !== 'object') continue
    if (typeof t.id !== 'string' || !SAFE_ID.test(t.id) || seenTrees.has(t.id)) continue
    seenTrees.add(t.id)

    const startingFen = typeof t.startingFen === 'string' && isValidFen(t.startingFen) && isLegalFen(t.startingFen)
      ? normalizeFen(t.startingFen)
      : STANDARD_FEN

    const ctx: Ctx = { count: 0, ids: new Set(), dropped: 0 }
    const rootNodes = (Array.isArray(t.rootNodes) ? t.rootNodes : [])
      .map((n: unknown) => cleanNode(n, null, startingFen, ctx, 0))
      .filter((n: ChessMoveNode | null): n is ChessMoveNode => n !== null)

    const safeOptId = (v: unknown) => (typeof v === 'string' && SAFE_ID.test(v) ? v : null)

    if (ctx.dropped > 0) {
      console.warn(`[sanitizeTrees] Albero «${t.id}»: scartati ${ctx.dropped} rami con mosse non legali dalla posizione del padre.`)
    }

    const header = cleanHeader(t.header)

    const smallInt = (v: unknown) => (Number.isInteger(v) && (v as number) > 0 && (v as number) <= 50 ? (v as number) : 0)
    const depthStart = smallInt(t.depthStart)
    const closeParens = smallInt(t.closeParens)
    const openCount = smallInt(t.openCount)
    const endNodeId = openCount && ctx.ids.has(t.endNodeId) ? (t.endNodeId as string) : null


    out.push({
      id: t.id,
      title: (typeof t.title === 'string' ? t.title : '').slice(0, 200) || translate('treeBlock.defaultTitle'),
      startingFen,
      ...(header ? { header, showHeader: t.showHeader === true } : {}),
      rootNodes,
      activeNodeId: ctx.ids.has(t.activeNodeId) ? t.activeNodeId : null,
      parentTreeId: safeOptId(t.parentTreeId),
      splitAtNodeId: safeOptId(t.splitAtNodeId),
      ...(depthStart ? { depthStart } : {}),
      ...(closeParens ? { closeParens } : {}),
      ...(endNodeId ? { endNodeId, openCount } : {}),
      ...(t.asVariation === true ? { asVariation: true } : {}),
    })
  }
  return out
}

// ---------------------------------------------------------------------------
// Indice delle sezioni: gli id finiscono in attributi HTML (export PDF)
// ---------------------------------------------------------------------------
/** Stile dei diagrammi di capitoli e sezioni di testo (il formato del numero vale solo per il libro) */
const sectionDiagramStyle = (type: unknown, raw: unknown) => {
  if (type !== 'chapter' && type !== 'text') return {}
  const style = cleanDiagramStyle(raw)
  return isEmptyStyle(style) ? {} : { diagramStyle: style }
}

export function sanitizeSectionIndex(raw: unknown): SectionIndexItem[] {
  if (!Array.isArray(raw)) return []
  const seen = new Set<string>()
  const out: SectionIndexItem[] = []

  for (const item of raw.slice(0, 1000)) {
    if (!item || typeof item !== 'object') continue
    const { id, type, title, syncTitle, diagramStyle } = item as Record<string, unknown>
    if (typeof id !== 'string' || !SAFE_ID.test(id) || seen.has(id)) continue
    if (!SECTION_TYPES.has(type as string)) continue
    seen.add(id)
    out.push({
      id, type: type as SectionIndexItem['type'],
      title: (typeof title === 'string' ? title : '').slice(0, 200) || bt('book.untitled'),
      ...((type === 'chapter' || type === 'text') && syncTitle === false ? { syncTitle: false } : {}),
      ...sectionDiagramStyle(type, diagramStyle),
    })
  }
  return out
}
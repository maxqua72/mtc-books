// Cerca e sostituisci: stato della barra di ricerca, occorrenze nella sezione aperta e in tutto il libro, sostituzioni.
// Stato unico per l'app (la barra e l'editor lo condividono); installBookSearch lo collega all'editor del libro.
// Sezione aperta: si legge l'editor; sezioni chiuse: si legge la cache, trasformando l'HTML con lo schema dell'editor,
// così formattazione e nodi (diagrammi, alberi, tabelle) restano intatti anche sostituendo.
import { nextTick, onBeforeUnmount, reactive, shallowRef, watch, type ShallowRef } from 'vue'
import type { Editor } from '@tiptap/vue-3'
import { createDocument, getHTMLFromFragment } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'
import { EditorState, TextSelection } from '@tiptap/pm/state'
import { useChessBookStore } from '../stores/chessBookStore'
import { useChessTreeStore, type ChessTree } from '../stores/chessTreeStore'
import { useNoticeStore } from '../stores/noticeStore'
import { isContentSection } from '../utils/sectionOrder'
import {
  MAX_MATCHES, buildMatcher, findInSection, findInString, movesInReadingOrder, replaceInTrees, replaceTextMatches,
  type BookMatch, type TextMatch,
} from '../utils/bookSearch'
import { setSearchHighlight } from '../extensions/SearchHighlight'
import { t } from '../i18n'

export type SearchScope = 'section' | 'book'

export interface SearchGroup {
  sectionId: string
  title: string
  matches: BookMatch[]
}

/** Stato della barra: lo leggono SearchBar e la barra degli strumenti */
export const search = reactive({
  open: false,
  replaceMode: false,
  query: '',
  replacement: '',
  caseSensitive: false,
  wholeWord: false,
  scope: 'section' as SearchScope,
  current: -1,          // occorrenza attuale nella sezione aperta
  focusSignal: 0,       // cresce per rimettere il cursore nel campo di ricerca (Ctrl+F con la barra già aperta)
})

/** Occorrenze nella sezione aperta, nell'ordine di lettura */
export const sectionMatches = shallowRef<BookMatch[]>([])
/** Occorrenze in tutto il libro, per sezione (solo con l'ambito «Tutto il libro») */
export const bookGroups = shallowRef<SearchGroup[]>([])
/** Le occorrenze superano il limite: l'elenco è incompleto */
export const tooMany = shallowRef(false)

let editorRef: ShallowRef<Editor | undefined> | null = null

const matcher = () => buildMatcher(search.query, search)
const currentEditor = () => editorRef?.value

// --- Sezioni chiuse: documento dalla cache, ricalcolato solo se la sezione è cambiata ---
const parsedCache = new Map<string, { source: string; doc: PMNode; trees: ChessTree[] }>()

function closedSection(editor: Editor, sectionId: string, source: string) {
  const hit = parsedCache.get(sectionId)
  if (hit && hit.source === source) return hit
  let html = ''
  let trees: ChessTree[] = []
  try {
    const parsed = JSON.parse(source || '{}')
    html = parsed.html || ''
    trees = Array.isArray(parsed.trees) ? parsed.trees : []
  } catch { /* sezione illeggibile: nessuna occorrenza */ }
  const entry = { source, doc: createDocument(html, editor.schema), trees }
  parsedCache.set(sectionId, entry)
  return entry
}

const contentSections = () => useChessBookStore().sectionIndex.filter((s) => isContentSection(s.type))

// --- Ricerca ---

/** Ricalcola le occorrenze (sezione aperta e, se serve, libro) e le evidenziazioni */
export function refreshSearch() {
  const editor = currentEditor()
  const store = useChessBookStore()
  const re = search.open ? matcher() : null
  if (!editor || editor.isDestroyed || !re) {
    sectionMatches.value = []
    bookGroups.value = []
    tooMany.value = false
    search.current = -1
    if (editor && !editor.isDestroyed) applyHighlights()
    return
  }
  const searchable = isContentSection(store.activeSectionInfo?.type)
  sectionMatches.value = searchable ? findInSection(editor.state.doc, useChessTreeStore().trees, re) : []
  if (search.current >= sectionMatches.value.length) search.current = sectionMatches.value.length - 1
  if (search.current < 0 && sectionMatches.value.length) search.current = 0

  if (search.scope === 'book') {
    const groups: SearchGroup[] = []
    let total = 0
    for (const s of contentSections()) {
      if (total >= MAX_MATCHES) break
      const matches = s.id === store.activeSectionId
        ? sectionMatches.value
        : (() => { const c = closedSection(editor, s.id, store.zippedSectionsCache[s.id] ?? ''); return findInSection(c.doc, c.trees, re) })()
      if (matches.length) {
        groups.push({ sectionId: s.id, title: s.title, matches: matches.slice(0, MAX_MATCHES - total) })
        total += matches.length
      }
    }
    bookGroups.value = groups
    tooMany.value = total >= MAX_MATCHES
  } else {
    bookGroups.value = []
    tooMany.value = sectionMatches.value.length >= MAX_MATCHES
  }
  applyHighlights()
}

/** Evidenzia: testo con le decorazioni dell'editor, commenti delle mosse con le evidenziazioni CSS del browser */
function applyHighlights() {
  const editor = currentEditor()
  if (!editor || editor.isDestroyed) return
  const matches = sectionMatches.value
  const current = matches[search.current]
  const ranges = matches.filter((m): m is TextMatch => m.kind === 'text')
  setSearchHighlight(editor, { ranges, current: current?.kind === 'text' ? ranges.indexOf(current) : -1 })

  const root = editor.view.dom
  root.querySelectorAll('.search-comment-current').forEach((el) => el.classList.remove('search-comment-current'))
  if (current?.kind === 'comment') {
    root.querySelector(`.comment-editable-text[data-node-id="${CSS.escape(current.nodeId)}"]`)?.classList.add('search-comment-current')
  }

  // Le evidenziazioni CSS non toccano il DOM dei commenti (che si modificano a mano): dove mancano, resta il riquadro
  const highlights = (globalThis.CSS as any)?.highlights as Map<string, unknown> | undefined
  const HighlightCtor = (globalThis as any).Highlight
  if (!highlights || !HighlightCtor) return
  const re = search.open ? matcher() : null
  if (!re || !matches.some((m) => m.kind === 'comment')) { highlights.delete('search-comment'); return }
  const rangesInComments: Range[] = []
  root.querySelectorAll('.comment-editable-text').forEach((el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement?.closest('.diagram-ref, .section-ref') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    })
    for (let n = walker.nextNode() as Text | null; n; n = walker.nextNode() as Text | null) {
      for (const m of findInString(n.data, re)) {
        const r = document.createRange()
        r.setStart(n, m.start)
        r.setEnd(n, m.end)
        rangesInComments.push(r)
      }
    }
  })
  highlights.set('search-comment', new HighlightCtor(...rangesInComments))
}

/** Porta in vista l'occorrenza i della sezione aperta (il testo trovato resta selezionato) */
export function goToMatch(i: number) {
  const editor = currentEditor()
  const m = sectionMatches.value[i]
  if (!editor || !m) return
  search.current = i
  if (m.kind === 'text') {
    const { state } = editor
    editor.view.dispatch(state.tr.setSelection(TextSelection.create(state.doc, m.from, m.to)).scrollIntoView())
    applyHighlights()
    // scrollIntoView di ProseMirror tiene il testo appena dentro il bordo: al centro si legge meglio
    const dom = editor.view.domAtPos(m.from).node as Node
    const el = dom.nodeType === Node.TEXT_NODE ? dom.parentElement : (dom as HTMLElement)
    el?.scrollIntoView({ block: 'center' })
  } else {
    applyHighlights()
    editor.view.dom.querySelector(`.comment-editable-text[data-node-id="${CSS.escape(m.nodeId)}"]`)
      ?.scrollIntoView({ block: 'center' })
  }
}

export function nextMatch(step: 1 | -1 = 1) {
  const n = sectionMatches.value.length
  if (!n) return
  goToMatch(((search.current < 0 ? (step > 0 ? -1 : 0) : search.current) + step + n) % n)
}

/** Apre la sezione del risultato scelto nell'elenco del libro e porta in vista l'occorrenza */
export async function openResult(sectionId: string, index: number) {
  const store = useChessBookStore()
  if (store.activeSectionId !== sectionId) {
    window.dispatchEvent(new CustomEvent('request-editor-sync'))
    await store.changeActiveSection(sectionId, store.activeSectionHtml)
    await nextTick()
    await new Promise<void>((r) => requestAnimationFrame(() => r()))
  }
  refreshSearch()
  goToMatch(Math.min(index, sectionMatches.value.length - 1))
}

// --- Sostituzione ---

const canReplace = () => !useChessBookStore().isLocked && !!matcher()

/** Commenti di tutte le mosse degli alberi: per «Annulla» */
const commentsOf = (trees: ChessTree[]) => {
  const out = new Map<string, string | null>()
  for (const tree of trees) for (const m of movesInReadingOrder(tree.rootNodes)) out.set(m.id, m.comment)
  return out
}
const restoreComments = (trees: ChessTree[], saved: Map<string, string | null>) => {
  for (const tree of trees) for (const m of movesInReadingOrder(tree.rootNodes)) if (saved.has(m.id)) m.comment = saved.get(m.id)!
}

/** Ridisegna i commenti e ricalcola le occorrenze quando i blocchi di mosse sono di nuovo nel DOM */
async function afterCommentsChanged() {
  useChessTreeStore().touchComments()
  await nextTick()
  refreshSearch()
}

/** Sostituisce l'occorrenza attuale e passa alla successiva */
export async function replaceCurrent() {
  const editor = currentEditor()
  const re = matcher()
  const m = sectionMatches.value[search.current]
  if (!editor || !re || !m || !canReplace()) return
  const index = search.current
  if (m.kind === 'text') {
    const tr = editor.state.tr
    replaceTextMatches(tr, [m], search.replacement)
    editor.view.dispatch(tr)
    refreshSearch()
  } else {
    replaceInTrees(useChessTreeStore().trees, re, search.replacement, [m])
    await afterCommentsChanged()
  }
  if (sectionMatches.value.length) goToMatch(Math.min(index, sectionMatches.value.length - 1))
}

/** Sostituisce tutte le occorrenze nella sezione aperta: il testo in una sola transazione (un solo Ctrl+Z) */
export async function replaceAllInSection() {
  const editor = currentEditor()
  const re = matcher()
  const store = useChessBookStore()
  const treeStore = useChessTreeStore()
  if (!editor || !re || !canReplace() || !sectionMatches.value.length) return

  const sectionId = store.activeSectionId
  const savedHtml = editor.getHTML()
  const savedComments = commentsOf(treeStore.trees)

  const tr = editor.state.tr
  let count = replaceTextMatches(tr, sectionMatches.value.filter((m): m is TextMatch => m.kind === 'text'), search.replacement)
  if (count) editor.view.dispatch(tr)
  const inComments = replaceInTrees(treeStore.trees, re, search.replacement)
  count += inComments
  if (inComments) await afterCommentsChanged()
  else refreshSearch()

  useNoticeStore().show({
    message: t('search.replacedSection', { n: count }),
    action: {
      label: t('blocks.undo'),
      run: async () => {
        // Solo se si è ancora nella stessa sezione: altrove l'editor contiene un altro testo
        if (store.activeSectionId !== sectionId || !currentEditor()) return
        currentEditor()!.commands.setContent(savedHtml)
        restoreComments(useChessTreeStore().trees, savedComments)
        await afterCommentsChanged()
      },
    },
  })
}

/** Quante occorrenze e in quante sezioni, per la conferma di «Sostituisci in tutto il libro» */
export const bookTotals = () => ({
  n: bookGroups.value.reduce((sum, g) => sum + g.matches.length, 0),
  sections: bookGroups.value.length,
})

/** Ricarica la sezione aperta dalla cache (dopo una sostituzione nel libro o il suo annullamento) */
async function reloadActiveSection() {
  const store = useChessBookStore()
  if (!store.activeSectionId) return
  await store.changeActiveSection(store.activeSectionId)
  await afterCommentsChanged()
}

/**
 * Sostituisce in tutte le sezioni (testo e commenti), sezione aperta compresa, lavorando sulla cache.
 * Un avviso con «Annulla» rimette per qualche secondo le copie precedenti delle sezioni cambiate.
 */
export async function replaceAllInBook() {
  const editor = currentEditor()
  const re = matcher()
  const store = useChessBookStore()
  if (!editor || !re || !canReplace()) return

  store.syncActiveSectionToCache({ html: editor.getHTML() })
  const before: Record<string, string> = {}
  let total = 0
  for (const s of contentSections()) {
    const source = store.zippedSectionsCache[s.id]
    if (!source) continue
    let parsed: any
    try { parsed = JSON.parse(source) } catch { continue }
    const doc = createDocument(parsed.html || '', editor.schema)
    const textMatches = findInSection(doc, [], re, Infinity).filter((m): m is TextMatch => m.kind === 'text')
    let n = 0
    let html = parsed.html || ''
    if (textMatches.length) {
      const tr = EditorState.create({ doc }).tr
      n += replaceTextMatches(tr, textMatches, search.replacement)
      html = getHTMLFromFragment(tr.doc.content, editor.schema)
    }
    const trees = Array.isArray(parsed.trees) ? parsed.trees : []
    n += replaceInTrees(trees, re, search.replacement)
    if (!n) continue
    before[s.id] = source
    store.zippedSectionsCache[s.id] = JSON.stringify({ ...parsed, html, trees })
    total += n
  }
  if (!total) return
  const changedActive = !!store.activeSectionId && store.activeSectionId in before
  if (changedActive) await reloadActiveSection()
  else refreshSearch()
  void store.persistToIndexedDB({ refreshDirty: true })

  useNoticeStore().show({
    message: t('search.replacedBook', { n: total, sections: Object.keys(before).length }),
    action: {
      label: t('blocks.undo'),
      run: async () => {
        for (const [id, json] of Object.entries(before)) store.zippedSectionsCache[id] = json
        if (store.activeSectionId && store.activeSectionId in before) await reloadActiveSection()
        else refreshSearch()
        void store.persistToIndexedDB({ refreshDirty: true })
      },
    },
  })
}

// --- Apertura e chiusura ---

/** Ctrl+F (solo cerca) o Ctrl+H (cerca e sostituisci). Il testo selezionato, se breve, diventa il testo cercato */
export function openSearch(replace: boolean) {
  const editor = currentEditor()
  const { from, to, empty } = editor?.state.selection ?? { from: 0, to: 0, empty: true }
  const selected = !empty && editor ? editor.state.doc.textBetween(from, to, ' ') : ''
  if (selected && selected.length <= 100 && !selected.includes('\n')) search.query = selected
  // Ctrl+H apre anche la sostituzione; Ctrl+F con la barra già aperta la lascia com'è
  if (replace) search.replaceMode = true
  else if (!search.open) search.replaceMode = false
  search.open = true
  search.focusSignal++
}

export function closeSearch() {
  search.open = false
  search.current = -1
  refreshSearch()
  currentEditor()?.commands.focus()
}

/**
 * Collega la ricerca all'editor del libro: scorciatoie, aggiornamento mentre si scrive o si cambia sezione.
 * Va chiamata una volta, dal componente che crea l'editor.
 */
export function installBookSearch(editor: ShallowRef<Editor | undefined>) {
  editorRef = editor
  const store = useChessBookStore()
  const treeStore = useChessTreeStore()

  let timer: ReturnType<typeof setTimeout> | null = null
  let jump = false   // dopo il ricalcolo, porta in vista la prima occorrenza
  const later = (ms = 150, toFirst = false) => {
    jump ||= toFirst
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      timer = null
      refreshSearch()
      if (jump && search.open && sectionMatches.value.length) goToMatch(0)
      jump = false
    }, ms)
  }

  // Nuovo testo o nuove opzioni: si riparte dalla prima occorrenza (chiudendo la barra, le evidenziazioni spariscono)
  watch(() => [search.query, search.caseSensitive, search.wholeWord, search.scope, search.open], () => {
    search.current = -1
    later(80, true)
  })
  // Modifiche al testo, ai commenti, alla struttura del libro
  // A barra chiusa non si fa nulla: niente lavoro mentre si scrive
  const onUpdate = () => { if (search.open) later() }
  watch(editor, (ed, old) => {
    old?.off('update', onUpdate)
    ed?.on('update', onUpdate)
  }, { immediate: true })
  watch(() => treeStore.trees, () => { if (search.open) later() }, { deep: true })
  watch(() => [store.activeSectionId, store.sectionIndex.length], () => { search.current = -1; if (search.open) nextTick(() => later(50)) })
  watch(() => store.zippedSectionsCache, () => { if (search.open && search.scope === 'book') later(300) }, { deep: true })

  const onKey = (e: KeyboardEvent) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || !store.isBookLoaded) return
    const key = e.key.toLowerCase()
    if (key !== 'f' && key !== 'h') return
    e.preventDefault()
    openSearch(key === 'h')
  }
  window.addEventListener('keydown', onKey)
  onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKey)
    editor.value?.off('update', onUpdate)
    if (timer) clearTimeout(timer)
    editorRef = null
  })
}

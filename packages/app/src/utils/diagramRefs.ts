// Riferimenti a diagrammi e a titoli dentro i commenti delle mosse (HTML in un contenteditable, fuori da Tiptap)
import { t } from '../i18n'
import { headingRefText, type HeadingLabel, type SectionRefFormat } from './headingNumbering'

export const DIAGRAM_REF_SELECTOR = 'span[data-type="diagram-ref"]'
export const SECTION_REF_SELECTOR = 'span[data-type="section-ref"]'

type Labels = ReadonlyMap<string, { label: string; caption: string }>

/** Riallinea etichetta (es. 1.3), tooltip e stato "orfano" dei riferimenti presenti in `root` */
export function refreshDiagramRefs(root: HTMLElement, labels: Labels, headings?: ReadonlyMap<string, HeadingLabel>) {
  root.querySelectorAll<HTMLElement>(DIAGRAM_REF_SELECTOR).forEach(el => {
    const info = labels.get(el.getAttribute('data-target-id') ?? '')
    const text = info?.label ?? '?'
    if (el.textContent !== text) el.textContent = text
    el.classList.toggle('is-broken', !info)
    el.title = info
      ? t('ref.goTo', { label: info.label, caption: info.caption ? ' — ' + info.caption : '' })
      : t('ref.orphan')
  })
  if (!headings) return
  root.querySelectorAll<HTMLElement>(SECTION_REF_SELECTOR).forEach(el => {
    const info = headings.get(el.getAttribute('data-target-id') ?? '')
    const format: SectionRefFormat = el.getAttribute('data-format') === 'full' ? 'full' : 'number'
    const text = info ? headingRefText(info, format) : '?'
    if (el.textContent !== text) el.textContent = text
    el.classList.toggle('is-broken', !info)
    el.title = info ? t('ref.goToHeading', { title: info.number ? `${info.number} ${info.title}` : info.title }) : t('ref.headingOrphan')
  })
}

/** Commento modificabile che contiene il cursore, con l'intervallo selezionato; null se il cursore non è in un commento */
function commentSelection(): { sel: Selection; range: Range } | null {
  const sel = window.getSelection()
  if (!sel || sel.rangeCount === 0) return null
  const range = sel.getRangeAt(0)
  const container = range.commonAncestorContainer
  const element = container instanceof Element ? container : container.parentElement
  const host = element?.closest<HTMLElement>('.comment-editable-text')
  if (!host || host.getAttribute('contenteditable') !== 'true') return null
  return { sel, range }
}

/** Il cursore è in un commento di mossa modificabile? */
export const isCaretInComment = (): boolean => commentSelection() !== null

/** Mette `span` al cursore seguito da uno spazio, con il cursore dopo entrambi */
function insertAtCaret(span: HTMLElement): boolean {
  const at = commentSelection()
  if (!at) return false
  const { sel, range } = at
  const space = document.createTextNode(' ')
  range.deleteContents()
  range.insertNode(space)   // prima lo spazio, poi il riferimento davanti: il cursore finisce dopo entrambi
  range.insertNode(span)
  range.setStartAfter(space)
  range.collapse(true)
  sel.removeAllRanges()
  sel.addRange(range)
  return true
}

// Stessa forma e stesso ordine degli attributi di sanitizeCommentHtml (sectionScan li cerca in quest'ordine)
function refSpan(type: string, targetId: string, label: string): HTMLSpanElement {
  const span = document.createElement('span')
  span.className = type
  span.setAttribute('data-type', type)
  span.setAttribute('data-target-id', targetId)
  span.setAttribute('contenteditable', 'false')
  span.textContent = label
  return span
}

/** Inserisce un riferimento nel commento che ha il cursore. false = il cursore non è in un commento modificabile. */
export function insertDiagramRefInComment(targetId: string, label: string): boolean {
  return insertAtCaret(refSpan('diagram-ref', targetId, label))
}

/** Come insertDiagramRefInComment, per un riferimento a un capitolo o paragrafo */
export function insertSectionRefInComment(targetId: string, format: SectionRefFormat, label: string): boolean {
  const span = refSpan('section-ref', targetId, label)
  if (format === 'full') span.setAttribute('data-format', 'full')
  return insertAtCaret(span)
}

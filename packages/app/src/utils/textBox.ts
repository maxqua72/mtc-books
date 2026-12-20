// Riquadri di testo (approfondimenti, promemoria, regole): aspetti, colori e comandi sul documento.
// I comandi hanno la forma di ProseMirror (stato, dispatch) e non dipendono da Tiptap: si provano da soli.
import { Fragment, type Node as PMNode, type ResolvedPos } from '@tiptap/pm/model'
import { Selection, TextSelection, type Command, type EditorState, type Transaction } from '@tiptap/pm/state'
import type { UiKey } from '../i18n'

// I valori sono salvati nel libro (data-look, data-color); misure e tinte sono in book-typography.css
export const BOX_LOOKS = [
  { id: 'frame', label: 'box.look.frame' },
  { id: 'bar', label: 'box.look.bar' },
  { id: 'double', label: 'box.look.double' },
  { id: 'plain', label: 'box.look.plain' },
] as const satisfies readonly { id: string; label: UiKey }[]
export type BoxLook = (typeof BOX_LOOKS)[number]['id']

export const BOX_COLORS = [
  { id: 'grey', label: 'box.color.grey' },
  { id: 'sand', label: 'box.color.sand' },
  { id: 'sage', label: 'box.color.sage' },
  { id: 'terracotta', label: 'box.color.terracotta' },
  { id: 'white', label: 'box.color.white' },
] as const satisfies readonly { id: string; label: UiKey }[]
export type BoxColor = (typeof BOX_COLORS)[number]['id']

export interface BoxStyle { look: BoxLook; color: BoxColor }
export const DEFAULT_BOX_STYLE: BoxStyle = { look: 'frame', color: 'grey' }

export const cleanBoxLook = (value: unknown): BoxLook => BOX_LOOKS.find(l => l.id === value)?.id ?? DEFAULT_BOX_STYLE.look
export const cleanBoxColor = (value: unknown): BoxColor => BOX_COLORS.find(c => c.id === value)?.id ?? DEFAULT_BOX_STYLE.color

/**
 * Stile dopo aver scelto un aspetto o un colore. Il solo fondo in bianco non si vedrebbe: in quel caso
 * cede l'altra scelta (fondo grigio, oppure cornice sottile).
 */
export function changeBoxStyle(current: BoxStyle, change: Partial<BoxStyle>): BoxStyle {
  const next = { ...current, ...change }
  if (next.look !== 'plain' || next.color !== 'white') return next
  return change.color ? { ...next, look: 'frame' } : { ...next, color: 'grey' }
}

/** Spazio tolto in larghezza da margini interni e bordo più largo (book-typography.css) */
export const BOX_INSET_MM = 11

const BOX = 'textBox'
const TITLE = 'textBoxTitle'
/** Blocchi che un riquadro può racchiudere; i diagrammi di cella ci entrano solo con «Inserisci Diagramma» */
const WRAPPABLE = ['paragraph', 'bulletList', 'orderedList', 'chessTreeBlock']

export interface BoxAt { node: PMNode; pos: number; depth: number }

/** Il riquadro che contiene la posizione, o null */
export function boxAt($pos: ResolvedPos): BoxAt | null {
  for (let d = $pos.depth; d > 0; d--) {
    if ($pos.node(d).type.name === BOX) return { node: $pos.node(d), pos: $pos.before(d), depth: d }
  }
  return null
}

const isEmptyParagraph = (node: PMNode | null | undefined) =>
  node?.type.name === 'paragraph' && node.content.size === 0

const titleOf = (box: PMNode): PMNode | null => (box.firstChild?.type.name === TITLE ? box.firstChild : null)

/** Cursore nel primo punto utile da `pos` in avanti */
const cursorAt = (tr: Transaction, pos: number) => tr.setSelection(Selection.near(tr.doc.resolve(pos), 1))

/** Blocchi di primo livello toccati dalla selezione, se il riquadro li può racchiudere tutti */
export function wrapRange(state: EditorState): { from: number; to: number } | null {
  const { $from, $to, empty } = state.selection
  if (empty || boxAt($from) || boxAt($to)) return null
  const first = $from.index(0)
  const last = $to.depth === 0 ? $to.index(0) - 1 : $to.index(0)
  if (last < first) return null
  let from = 0
  for (let i = 0; i < first; i++) from += state.doc.child(i).nodeSize
  let to = from
  for (let i = first; i <= last; i++) {
    const node = state.doc.child(i)
    if (!WRAPPABLE.includes(node.type.name)) return null
    to += node.nodeSize
  }
  return { from, to }
}

/** Dopo un riquadro in fondo al capitolo serve un paragrafo, per continuare a scrivere */
const ensureParagraphAfter = (tr: Transaction, after: number) => {
  if (after >= tr.doc.content.size) tr.insert(after, tr.doc.type.schema.nodes.paragraph!.create())
}

/**
 * Racchiude il testo selezionato in un riquadro. Senza testo selezionato (o se la selezione contiene titoli,
 * diagrammi o tabelle) ne inserisce uno vuoto dopo il blocco del cursore, con il cursore nel titolo.
 */
export const insertTextBox = (style: BoxStyle): Command => (state, dispatch) => {
  const { $from, $to } = state.selection
  if (boxAt($from) || boxAt($to)) return false
  if (!dispatch) return true
  const { textBox, textBoxTitle, paragraph } = state.schema.nodes
  const tr = state.tr

  const range = wrapRange(state)
  if (range) {
    const box = textBox!.create(style, state.doc.slice(range.from, range.to).content)
    tr.replaceWith(range.from, range.to, box)
    ensureParagraphAfter(tr, range.from + box.nodeSize)
    // Il testo resta selezionato: ora è un livello più dentro
    if ($from.depth && $to.depth) tr.setSelection(TextSelection.create(tr.doc, $from.pos + 1, $to.pos + 1))
  } else {
    const box = textBox!.create(style, [textBoxTitle!.create(), paragraph!.create()])
    const replace = state.selection.empty && $from.depth === 1 && isEmptyParagraph($from.parent)
    const at = replace ? $from.before(1) : $to.depth ? $to.after(1) : $to.pos
    if (replace) tr.replaceWith(at, $from.after(1), box)
    else tr.insert(at, box)
    ensureParagraphAfter(tr, at + box.nodeSize)
    tr.setSelection(TextSelection.create(tr.doc, at + 2))
  }
  dispatch(tr.scrollIntoView())
  return true
}

/** Cambia aspetto e colore del riquadro del cursore */
export const setBoxStyle = (style: BoxStyle): Command => (state, dispatch) => {
  const box = boxAt(state.selection.$from)
  if (!box) return false
  dispatch?.(state.tr.setNodeMarkup(box.pos, undefined, { ...box.node.attrs, ...style }))
  return true
}

/** Aggiunge il titolo; se c'è già lo toglie, e il suo testo diventa un paragrafo normale */
export const toggleBoxTitle: Command = (state, dispatch) => {
  const box = boxAt(state.selection.$from)
  if (!box) return false
  if (!dispatch) return true
  const tr = state.tr
  const at = box.pos + 1
  const title = titleOf(box.node)
  if (!title) {
    tr.insert(at, state.schema.nodes[TITLE]!.create())
    tr.setSelection(TextSelection.create(tr.doc, at + 1))
  } else if (title.content.size) {
    tr.setNodeMarkup(at, state.schema.nodes.paragraph!)
  } else {
    tr.delete(at, at + title.nodeSize)
    cursorAt(tr, at)
  }
  dispatch(tr.scrollIntoView())
  return true
}

/**
 * Toglie il riquadro e lascia il contenuto: il titolo diventa un paragrafo in grassetto. `toDiagram` trasforma
 * un diagramma di cella, che fuori non è ammesso, in un diagramma normale.
 */
export const unwrapTextBox = (toDiagram: (cell: PMNode) => PMNode): Command => (state, dispatch) => {
  const box = boxAt(state.selection.$from)
  if (!box) return false
  if (!dispatch) return true
  const { paragraph } = state.schema.nodes
  const bold = state.schema.marks.bold
  const nodes: PMNode[] = []
  box.node.forEach(child => {
    if (child.type.name === TITLE) {
      if (!child.content.size) return
      const inline: PMNode[] = []
      child.content.forEach(n => inline.push(bold ? n.mark(bold.create().addToSet(n.marks)) : n))
      nodes.push(paragraph!.create(null, inline))
    } else nodes.push(child.type.name === 'cellDiagram' ? toDiagram(child) : child)
  })
  const tr = state.tr.replaceWith(box.pos, box.pos + box.node.nodeSize,
    Fragment.from(nodes.length ? nodes : [paragraph!.create()]))
  cursorAt(tr, box.pos)
  dispatch(tr.scrollIntoView())
  return true
}

/** Elimina il riquadro con tutto il contenuto */
export const deleteTextBox: Command = (state, dispatch) => {
  const box = boxAt(state.selection.$from)
  if (!box) return false
  if (!dispatch) return true
  const tr = state.tr
  const end = box.pos + box.node.nodeSize
  if (box.node.nodeSize === state.doc.content.size) tr.replaceWith(box.pos, end, state.schema.nodes.paragraph!.create())
  else tr.delete(box.pos, end)
  cursorAt(tr, Math.min(box.pos, tr.doc.content.size))
  dispatch(tr.scrollIntoView())
  return true
}

/** Cursore in un paragrafo sopra o sotto il riquadro: usa quello vuoto, se c'è già */
export const paragraphBesideBox = (where: 'before' | 'after'): Command => (state, dispatch) => {
  const box = boxAt(state.selection.$from)
  if (!box) return false
  if (!dispatch) return true
  const tr = state.tr
  const at = where === 'before' ? box.pos : box.pos + box.node.nodeSize
  const $at = state.doc.resolve(at)
  const neighbour = where === 'before' ? $at.nodeBefore : $at.nodeAfter
  const start = isEmptyParagraph(neighbour) ? (where === 'before' ? at - 2 : at) : at
  if (!isEmptyParagraph(neighbour)) tr.insert(at, state.schema.nodes.paragraph!.create())
  dispatch(tr.setSelection(TextSelection.create(tr.doc, start + 1)).scrollIntoView())
  return true
}

// --- Tastiera ---

/**
 * Invio alla fine del titolo: passa al testo sotto, se è ancora vuoto. Invio in un paragrafo vuoto in fondo
 * al riquadro: esce dal riquadro, come dall'ultima voce vuota di un elenco.
 */
export const boxEnter: Command = (state, dispatch) => {
  const { $from, empty } = state.selection
  const box = boxAt($from)
  if (!empty || !box || $from.depth !== box.depth + 1) return false
  const index = $from.index(box.depth)

  if ($from.parent.type.name === TITLE) {
    if ($from.parentOffset < $from.parent.content.size || !isEmptyParagraph(box.node.maybeChild(index + 1))) return false
    dispatch?.(state.tr.setSelection(TextSelection.create(state.doc, $from.after() + 1)).scrollIntoView())
    return true
  }

  const previous = index > 0 ? box.node.child(index - 1) : null
  if (!isEmptyParagraph($from.parent) || index !== box.node.childCount - 1 || !previous || previous.type.name === TITLE) return false
  if (!dispatch) return true
  const tr = state.tr.delete($from.before(), $from.after())
  const after = tr.mapping.map(box.pos + box.node.nodeSize)
  if (!isEmptyParagraph(tr.doc.resolve(after).nodeAfter)) tr.insert(after, state.schema.nodes.paragraph!.create())
  dispatch(tr.setSelection(TextSelection.create(tr.doc, after + 1)).scrollIntoView())
  return true
}

/**
 * Cancella indietro all'inizio del riquadro: toglie il titolo vuoto, o il riquadro se è tutto vuoto;
 * altrimenti non fa niente, così il testo non si fonde con quello sopra.
 */
export const boxBackspace: Command = (state, dispatch) => {
  const { $from, empty } = state.selection
  const box = boxAt($from)
  if (!empty || !box || $from.depth !== box.depth + 1 || $from.parentOffset > 0 || $from.index(box.depth) > 0) return false

  if ($from.parent.type.name === TITLE) {
    if ($from.parent.content.size === 0) return toggleBoxTitle(state, dispatch)
  } else if (box.node.childCount === 1 && isEmptyParagraph($from.parent) && dispatch) {
    const tr = state.tr.replaceWith(box.pos, box.pos + box.node.nodeSize, state.schema.nodes.paragraph!.create())
    dispatch(tr.setSelection(TextSelection.create(tr.doc, box.pos + 1)))
  }
  return true
}

/** Canc alla fine del riquadro: non fa niente, così il testo sotto non ci entra per sbaglio */
export const boxDelete: Command = state => {
  const { $from, empty } = state.selection
  const box = boxAt($from)
  return empty && !!box && $from.end(box.depth) === $from.pos + ($from.depth - box.depth)
}

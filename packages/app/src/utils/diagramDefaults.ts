// Attributi di un diagramma nuovo: dimensione e allineamento predefiniti del libro (Proprietà del libro)
import type { BookMetadata } from '../stores/book/types'
import type { Node as PMNode } from '@tiptap/pm/model'
import type { BoardShape } from './shapes'
import { cellDepth } from './tables'

/** Nodo chessDiagram da inserire con insertContentAt */
export function newDiagramNode(meta: BookMetadata, fen: string, opts: { flipped?: boolean; shapes?: BoardShape[] | null } = {}) {
  return {
    type: 'chessDiagram',
    attrs: {
      fen,
      flipped: !!opts.flipped,
      shapes: opts.shapes?.length ? opts.shapes : null,
      size: meta.diagramDefaultSize ?? null,      // null = media
      align: meta.diagramDefaultAlign ?? 'center',
    },
  }
}

/**
 * Il diagramma adatto alla posizione `pos`: nelle celle e nei riquadri non ci sono diagrammi numerati,
 * quindi lì diventa un diagramma di cella
 */
export function diagramAt(doc: PMNode, pos: number, diagram: ReturnType<typeof newDiagramNode>) {
  if (cellDepth(doc.resolve(pos)) === null) return diagram
  const { fen, flipped, shapes } = diagram.attrs
  return { type: 'cellDiagram', attrs: { fen, flipped, shapes } }
}

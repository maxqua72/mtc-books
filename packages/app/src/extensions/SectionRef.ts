// Nodi Tiptap dei riferimenti a capitoli e paragrafi («2.1», «2.1 Elementi tattici») e di «Soluzione di…» (esercizi).
// Inline e atomici come il riferimento a un diagramma: il testo mostrato si ricalcola sempre dall'indice del libro.
import { Node, mergeAttributes } from '@tiptap/core'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import ReferenceNode from '../components/ReferenceNode.vue'
import { useChessBookStore } from '../stores/chessBookStore'
import { headingRefText, type SectionRefFormat } from '../utils/headingNumbering'
import { bt } from '../i18n'
import { parseIdAttr } from './uniqueIds'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    sectionRef: {
      insertSectionRef: (targetId: string, format: SectionRefFormat) => ReturnType
    }
    solutionRef: {
      insertSolutionRef: (diagramId: string) => ReturnType
    }
  }
}

/** Testo di un riferimento a un titolo, «?» se il titolo non c'è più */
export const sectionRefLabel = (targetId: string, format: SectionRefFormat): string => {
  const info = useChessBookStore().headingLabels.get(targetId)
  return info ? headingRefText(info, format) : '?'
}

/** Testo del segno di soluzione: «Soluzione 4.1», nella lingua del libro */
export const solutionRefLabel = (diagramId: string): string =>
  bt('book.solutionOf', { label: useChessBookStore().diagramLabels.get(diagramId)?.label ?? '?' })

const targetIdAttr = {
  default: null,
  parseHTML: (element: HTMLElement) => parseIdAttr(element.getAttribute('data-target-id')),
  renderHTML: (attributes: Record<string, unknown>) =>
    (attributes.targetId ? { 'data-target-id': attributes.targetId } : {}),
}

export const SectionRef = Node.create({
  name: 'sectionRef',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,

  addAttributes() {
    return {
      targetId: targetIdAttr,
      // 'number' = «2.1», 'full' = «2.1 Elementi tattici»
      format: {
        default: 'number',
        parseHTML: element => (element.getAttribute('data-format') === 'full' ? 'full' : 'number'),
        renderHTML: attributes => (attributes.format === 'full' ? { 'data-format': 'full' } : {}),
      },
    }
  },

  parseHTML() {
    return [{ tag: 'span[data-type="section-ref"]' }]
  },

  // L'HTML salvato contiene il testo corrente (utile a chi legge l'HTML senza editor)
  renderHTML({ node, HTMLAttributes }) {
    return [
      'span',
      mergeAttributes(HTMLAttributes, { 'data-type': 'section-ref', class: 'section-ref' }),
      sectionRefLabel(node.attrs.targetId, node.attrs.format),
    ]
  },

  addNodeView() {
    return VueNodeViewRenderer(ReferenceNode)
  },

  addCommands() {
    return {
      insertSectionRef: (targetId, format) => ({ commands }) =>
        commands.insertContent({ type: this.name, attrs: { targetId, format } }),
    }
  },
})

export const SolutionRef = Node.create({
  name: 'solutionRef',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: true,

  addAttributes() {
    return { targetId: targetIdAttr }   // id del diagramma dell'esercizio
  },

  parseHTML() {
    return [{ tag: 'span[data-type="solution-ref"]' }]
  },

  renderHTML({ node, HTMLAttributes }) {
    return [
      'span',
      mergeAttributes(HTMLAttributes, { 'data-type': 'solution-ref', class: 'solution-ref' }),
      solutionRefLabel(node.attrs.targetId),
    ]
  },

  addNodeView() {
    return VueNodeViewRenderer(ReferenceNode)
  },

  addCommands() {
    return {
      insertSolutionRef: (diagramId) => ({ commands }) =>
        commands.insertContent({ type: this.name, attrs: { targetId: diagramId } }),
    }
  },
})

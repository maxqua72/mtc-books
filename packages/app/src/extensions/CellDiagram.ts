// Diagramma in una cella di tabella o in un riquadro: senza didascalia e senza numero.
// Nella cella è largo quanto la cella; nel riquadro ha una delle tre misure dei diagrammi del testo.
// È un tipo di nodo diverso da chessDiagram: resta fuori da numerazione, indice dei diagrammi e riferimenti.
import { Node, mergeAttributes } from '@tiptap/core'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import { fenToBoardString } from '../utils/chessFormatter'
import { isValidFen } from '../utils/sanitize'
import { cleanShapes } from '../utils/shapes'
import { STANDARD_FEN } from '../utils/fen'
import CellDiagramNode from '../components/CellDiagramNode.vue'

export const CellDiagram = Node.create({
  name: 'cellDiagram',
  // Solo nelle celle (BookTable) e nei riquadri (TextBox): altrove questo nodo non è ammesso
  group: 'cellBlock',
  atom: true,
  selectable: true,
  draggable: false,

  addAttributes() {
    return {
      fen: {
        default: STANDARD_FEN,
        parseHTML: element => {
          const fen = element.getAttribute('fen')
          return isValidFen(fen) ? fen : STANDARD_FEN
        },
      },
      flipped: {
        default: false,
        parseHTML: element => element.getAttribute('data-flipped') === 'true',
        renderHTML: attributes => (attributes.flipped ? { 'data-flipped': 'true' } : {}),
      },
      // Misura nei riquadri (small, medium, large); null nelle celle, dove decide la larghezza della colonna
      size: {
        default: null,
        parseHTML: element => {
          const size = element.getAttribute('data-size')
          if (size === 'small' || size === 'medium' || size === 'large') return size
          return element.closest('[data-type="text-box"]') ? 'medium' : null
        },
        renderHTML: attributes => (attributes.size ? { 'data-size': attributes.size } : {}),
      },
      // Segno di chi muove (il colore lo dà il FEN): null = come lo stile del capitolo o del libro
      turnShow: {
        default: null,
        parseHTML: element => {
          const v = element.getAttribute('data-turn')
          return v === 'show' ? true : v === 'hide' ? false : null
        },
        renderHTML: attributes =>
          attributes.turnShow === true ? { 'data-turn': 'show' }
            : attributes.turnShow === false ? { 'data-turn': 'hide' } : {},
      },
      shapes: {
        default: null,
        parseHTML: element => {
          try {
            const list = cleanShapes(JSON.parse(element.getAttribute('data-shapes') || '[]'))
            return list.length ? list : null
          } catch {
            return null
          }
        },
        renderHTML: attributes =>
          Array.isArray(attributes.shapes) && attributes.shapes.length
            ? { 'data-shapes': JSON.stringify(attributes.shapes) }
            : {},
      },
    }
  },

  parseHTML() {
    return [{ tag: 'div[data-type="cell-diagram"]' }]
  },

  // HTML salvato nel libro (il PDF parte invece dal DOM dell'editor, con le frecce già disegnate)
  renderHTML({ node, HTMLAttributes }) {
    const fen = (node.attrs.fen as string) || STANDARD_FEN
    const turnClass = fen.trim().split(/\s+/)[1] === 'b' ? 'black' : 'white'
    return [
      'div',
      mergeAttributes(HTMLAttributes, { 'data-type': 'cell-diagram', class: 'cell-diagram' }),
      [
        'div',
        { class: 'diagram-card' },
        [
          'div',
          { class: 'board-wrapper' },
          ...(node.attrs.turnShow === false ? [] : [['div', { class: `turn-indicator ${turnClass}` }]]),
          ['pre', { class: 'chess-pure-text' }, fenToBoardString(fen, !!node.attrs.flipped)],
        ],
      ],
    ]
  },

  addNodeView() {
    return VueNodeViewRenderer(CellDiagramNode)
  },
})

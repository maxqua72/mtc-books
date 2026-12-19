// Nodo Tiptap dei simboli di annotazione nella legenda: Tiptap conserva solo gli elementi del suo schema e
// scarterebbe l'<svg>, quindi il disegno si ricostruisce dal codice (data-nag). Nessun comando lo inserisce nel testo.
import { Node, mergeAttributes } from '@tiptap/core'
import { NAG_GLYPHS, nagGlyphAttrs } from '../utils/nagGlyphs'
import { nagBookLabel } from '../utils/nags'

export const NagSymbol = Node.create({
  name: 'nagSymbol',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: false,

  addAttributes() {
    return {
      nag: {
        default: 0,
        parseHTML: element => Number(element.getAttribute('data-nag')) || 0,
        renderHTML: attributes => ({ 'data-nag': String(attributes.nag) }),
      },
    }
  },

  // Solo i codici che hanno un disegno: gli altri restano testo normale
  parseHTML() {
    return [{
      tag: 'span[data-type="nag-symbol"]',
      getAttrs: element => (NAG_GLYPHS[Number(element.getAttribute('data-nag'))] ? null : false),
    }]
  },

  renderHTML({ node, HTMLAttributes }) {
    const glyph = NAG_GLYPHS[node.attrs.nag as number]
    const attrs = mergeAttributes(HTMLAttributes, { 'data-type': 'nag-symbol' })
    if (!glyph) return ['span', attrs]
    // Il nome dell'elemento porta lo spazio dei nomi SVG: senza, il browser non lo disegna
    return ['span', attrs, ['http://www.w3.org/2000/svg svg', nagGlyphAttrs(glyph, nagBookLabel(node.attrs.nag)),
      ['http://www.w3.org/2000/svg path', { d: glyph.d }]]]
  },
})

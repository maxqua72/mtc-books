// Titoli del libro (Titolo 1, 2, 3 = h2, h3, h4): livello nell'indice e id stabile per i riferimenti
import Heading, { type HeadingOptions } from '@tiptap/extension-heading'
import { newUuid } from '../utils/ids'
import { useChessBookStore } from '../stores/chessBookStore'
import { parseIdAttr, uniqueIdPlugin } from './uniqueIds'

/** Livello HTML del titolo → livello nell'indice: Titolo 1, 2 e 3 sono h2, h3 e h4 */
export const TOC_LEVELS: Record<number, string> = { 2: '1', 3: '2', 4: '3' }

export const CustomHeading = Heading.extend({
  addOptions(): HeadingOptions {
    return {
      levels: [2, 3, 4],
      HTMLAttributes: {},
    }
  },

  addAttributes() {
    return {
      ...this.parent?.(),
      'toc-level': {
        default: null,
        parseHTML: element => {
          return element.getAttribute('data-toc-level') ||
                 (TOC_LEVELS[Number(element.tagName.slice(1))] ?? null)
        },
        renderHTML: attributes => {
          const level = attributes['toc-level'] ||
                        (TOC_LEVELS[attributes.level] ?? null)

          if (!level) return {}
          return { 'data-toc-level': level }
        },
      },
      // Identificativo stabile: serve ai riferimenti a capitoli e paragrafi.
      // Non è l'attributo HTML id: nel PDF quello lo assegna pdf-core ai titoli per l'indice
      id: {
        default: null,
        parseHTML: element => parseIdAttr(element.getAttribute('data-heading-id')),
        renderHTML: attributes => (attributes.id ? { 'data-heading-id': attributes.id } : {}),
      },
    }
  },

  // Cambiare livello (toggleHeading/setNode) copia gli attributi: l'id resta e i riferimenti seguono il titolo
  addProseMirrorPlugins() {
    return [
      uniqueIdPlugin({
        key: 'headingUniqueId',
        nodeName: this.name,
        generate: () => newUuid('h'),
        idsElsewhere: () => useChessBookStore().headingIdsOutsideActive(),
      }),
    ]
  },
})

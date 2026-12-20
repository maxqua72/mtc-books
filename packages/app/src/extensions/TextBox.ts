// Riquadro di testo con fondo colorato: titolo facoltativo, paragrafi, elenchi, alberi di mosse e diagrammi di cella.
// Niente titoli del libro, diagrammi numerati o tabelle: complicherebbero indice e numerazione.
// I comandi sono in utils/textBox.ts, l'aspetto in book-typography.css (uguale nell'editor e nel PDF)
import { Extension, Node, mergeAttributes } from '@tiptap/core'
import type { Command } from '@tiptap/pm/state'
import { boxBackspace, boxDelete, boxEnter, cleanBoxColor, cleanBoxLook, DEFAULT_BOX_STYLE } from '../utils/textBox'

const TextBox = Node.create({
  name: 'textBox',
  group: 'block',
  content: 'textBoxTitle? (paragraph | bulletList | orderedList | chessTreeBlock | cellDiagram)+',
  defining: true,
  isolating: true,     // Invio e Cancella non spezzano il riquadro e non lo fondono con il testo attorno
  selectable: false,   // un clic non lo seleziona intero: si elimina dal menu «Riquadro»

  addAttributes() {
    return {
      look: {
        default: DEFAULT_BOX_STYLE.look,
        parseHTML: element => cleanBoxLook(element.getAttribute('data-look')),
        renderHTML: attributes => ({ 'data-look': attributes.look }),
      },
      color: {
        default: DEFAULT_BOX_STYLE.color,
        parseHTML: element => cleanBoxColor(element.getAttribute('data-color')),
        renderHTML: attributes => ({ 'data-color': attributes.color }),
      },
    }
  },

  parseHTML() {
    return [{ tag: 'div[data-type="text-box"]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'text-box', class: 'text-box' }), 0]
  },
})

const TextBoxTitle = Node.create({
  name: 'textBoxTitle',
  content: 'inline*',
  selectable: false,

  parseHTML() {
    return [{ tag: 'p[data-type="text-box-title"]', priority: 1001 }]   // prima del paragrafo normale
  },

  renderHTML({ HTMLAttributes }) {
    return ['p', mergeAttributes(HTMLAttributes, { 'data-type': 'text-box-title', class: 'text-box-title' }), 0]
  },
})

const TextBoxKeys = Extension.create({
  name: 'textBoxKeys',
  priority: 900,   // dopo ProtectChessNodes, prima dei tasti standard di Tiptap
  addKeyboardShortcuts() {
    const run = (command: Command) => () => command(this.editor.state, this.editor.view.dispatch)
    return {
      Enter: run(boxEnter),
      Backspace: run(boxBackspace),
      'Mod-Backspace': run(boxBackspace),
      'Shift-Backspace': run(boxBackspace),
      Delete: run(boxDelete),
      'Mod-Delete': run(boxDelete),
    }
  },
})

export const textBoxExtensions = [TextBox, TextBoxTitle, TextBoxKeys]

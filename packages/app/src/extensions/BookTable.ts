// Tabelle nel testo del libro. Le celle contengono testo, elenchi e diagrammi di cella (CellDiagram):
// niente titoli (rovinerebbero indice e numerazione), alberi di mosse, diagrammi numerati o tabelle annidate.
// Ogni cella può avere sfondo, colore e spessore del bordo propri.
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import { cellBorderCss, cleanBorderWidth, cleanColor } from '../utils/tables'

const CELL_CONTENT = '(paragraph | bulletList | orderedList | cellDiagram)+'

// Attributi di stile salvati come data-*; lo style inline li applica uguale in editor e PDF
const styleAttributes = () => ({
  background: {
    default: null,
    parseHTML: (el: HTMLElement) => cleanColor(el.getAttribute('data-background')),
    renderHTML: (attrs: Record<string, any>) => {
      const color = cleanColor(attrs.background)
      return color ? { 'data-background': color, style: `background-color: ${color};` } : {}
    },
  },
  borderColor: {
    default: null,
    parseHTML: (el: HTMLElement) => cleanColor(el.getAttribute('data-border-color')),
    renderHTML: (attrs: Record<string, any>) => {
      const color = cleanColor(attrs.borderColor)
      return color ? { 'data-border-color': color } : {}
    },
  },
  borderWidth: {
    default: null,
    parseHTML: (el: HTMLElement) => cleanBorderWidth(el.getAttribute('data-border-width')),
    // Il bordo dipende da spessore e colore insieme: lo style lo scrive questo attributo
    renderHTML: (attrs: Record<string, any>) => {
      const width = cleanBorderWidth(attrs.borderWidth)
      const css = cellBorderCss(width, cleanColor(attrs.borderColor))
      return {
        ...(width ? { 'data-border-width': width } : {}),
        ...(css ? { style: css } : {}),
      }
    },
  },
})

export const BookTableCell = TableCell.extend({
  content: CELL_CONTENT,
  addAttributes() {
    return { ...this.parent?.(), ...styleAttributes() }
  },
})

export const BookTableHeader = TableHeader.extend({
  content: CELL_CONTENT,
  addAttributes() {
    return { ...this.parent?.(), ...styleAttributes() }
  },
})

export const BookTable = Table.configure({
  resizable: false,
  // Colonne di uguale larghezza su tutta la riga (book-typography.css): nessuna larghezza in px salvata
  cellMinWidth: 40,
  HTMLAttributes: { class: 'book-table' },
})

export const bookTableExtensions = [BookTable, TableRow, BookTableHeader, BookTableCell]

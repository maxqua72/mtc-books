// Numeri dei diagrammi: unica fonte per editor, riferimenti e PDF (il numero è testo nel DOM, non un contatore CSS)
import { resolveDiagramStyle, type BookDiagramStyleOverrides, type DiagramStyleOverrides } from './diagramStyle'

export interface ChapterDiagrams {
  sectionId: string
  style?: DiagramStyleOverrides | null                    // stile del capitolo
  diagrams: { id: string | null; caption: string; style?: DiagramStyleOverrides | null }[]
}

export interface DiagramLabel { label: string; caption: string; sectionId: string }

/**
 * Etichette dei diagrammi numerati, per id. Contano solo i capitoli, nell'ordine del libro.
 * Un diagramma senza numero non ha etichetta e non fa avanzare il conteggio.
 * Formato per capitolo: «capitolo.progressivo» (2.5); continuo: progressivo in tutto il libro (37).
 */
export function numberDiagrams(chapters: ChapterDiagrams[], book: BookDiagramStyleOverrides | null | undefined): Map<string, DiagramLabel> {
  const labels = new Map<string, DiagramLabel>()
  const continuous = resolveDiagramStyle(book).numberFormat === 'continuous'
  let total = 0
  chapters.forEach((chapter, i) => {
    let inChapter = 0
    for (const d of chapter.diagrams) {
      if (!resolveDiagramStyle(book, chapter.style, d.style).numbered) continue
      inChapter++
      total++
      if (d.id) {
        labels.set(d.id, {
          label: continuous ? String(total) : `${i + 1}.${inChapter}`,
          caption: d.caption,
          sectionId: chapter.sectionId,
        })
      }
    }
  })
  return labels
}

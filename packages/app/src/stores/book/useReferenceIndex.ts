// Indice dei riferimenti: numeri dei diagrammi, numeri dei titoli, posizione delle soluzioni e riferimenti non risolti
import { computed, type Ref } from 'vue'
import { scanChapter, type ScanSources } from './sectionScan'
import type { BookMetadata, SectionIndexItem } from './types'
import { numberDiagrams, type ChapterDiagrams } from '../../utils/diagramNumbering'
import { buildRefIndex, type RefSection } from '../../utils/headingNumbering'
import { isContentSection } from '../../utils/sectionOrder'
import { bt } from '../../i18n'

export type { DiagramLabel } from '../../utils/diagramNumbering'
export type { HeadingLabel, SolutionPlace } from '../../utils/headingNumbering'

/**
 * Indice dei riferimenti del libro, ricalcolato quando cambia un capitolo (l'analisi dei capitoli è in cache).
 * I diagrammi si numerano solo nei capitoli; titoli e soluzioni valgono anche nelle sezioni senza numero.
 */
export function useReferenceIndex(sectionIndex: Ref<SectionIndexItem[]>, src: ScanSources, metadata: Ref<BookMetadata>) {
  const data = computed(() => {
    const chapters: ChapterDiagrams[] = []
    const sections: RefSection[] = []
    const refTargets: string[] = []
    const headingRefTargets: string[] = []

    for (const section of sectionIndex.value) {
      if (!isContentSection(section.type)) continue
      const scan = scanChapter(section.id, src)
      // stessa regola del PDF: i diagrammi contano solo nei capitoli
      if (section.type === 'chapter') chapters.push({ sectionId: section.id, style: section.diagramStyle, diagrams: scan.diagrams })
      sections.push({
        sectionId: section.id,
        type: section.type === 'chapter' ? 'chapter' : 'text',
        title: section.title,
        headings: scan.headings,
        solutions: scan.solutions,
      })
      refTargets.push(...scan.refTargets, ...scan.solutions.map(s => s.targetId))
      headingRefTargets.push(...scan.headingRefTargets)
    }
    return {
      diagrams: numberDiagrams(chapters, metadata.value.diagramStyle),
      ...buildRefIndex(sections, metadata.value.showNumbering, bt('book.toc.untitled')),
      refTargets,
      headingRefTargets,
    }
  })

  const diagramLabels = computed(() => data.value.diagrams)
  const diagramList = computed(() => Array.from(diagramLabels.value, ([id, v]) => ({ id, ...v })))
  const headingLabels = computed(() => data.value.headings)
  const headingList = computed(() => Array.from(headingLabels.value, ([id, v]) => ({ id, ...v })))
  const solutionPlaces = computed(() => data.value.solutions)
  /** Riferimenti (a diagrammi, titoli, esercizi) il cui bersaglio non c'è più: nel testo mostrano «?» */
  const unresolvedRefs = computed(() => [
    ...data.value.refTargets.filter(id => !diagramLabels.value.has(id)),
    ...data.value.headingRefTargets.filter(id => !headingLabels.value.has(id)),
  ])

  return { diagramLabels, diagramList, headingLabels, headingList, solutionPlaces, unresolvedRefs }
}

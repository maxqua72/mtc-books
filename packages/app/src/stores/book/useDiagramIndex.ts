// Numerazione dei diagrammi e riferimenti incrociati
import { computed, type Ref } from 'vue'
import { scanChapter, type ScanSources } from './sectionScan'
import type { BookMetadata, SectionIndexItem } from './types'
import { numberDiagrams, type ChapterDiagrams } from '../../utils/diagramNumbering'

export type { DiagramLabel } from '../../utils/diagramNumbering'

export function useDiagramIndex(sectionIndex: Ref<SectionIndexItem[]>, src: ScanSources, metadata: Ref<BookMetadata>) {
  const diagramData = computed(() => {
    const chapters: ChapterDiagrams[] = []
    const refTargets: string[] = []

    for (const section of sectionIndex.value) {
      if (section.type !== 'chapter') continue // stessa regola del PDF: contano solo i capitoli
      const scan = scanChapter(section.id, src)
      chapters.push({ sectionId: section.id, style: section.diagramStyle, diagrams: scan.diagrams })
      refTargets.push(...scan.refTargets)
    }
    return { labels: numberDiagrams(chapters, metadata.value.diagramStyle), refTargets }
  })

  const diagramLabels = computed(() => diagramData.value.labels)
  const diagramList = computed(() =>
    Array.from(diagramLabels.value, ([id, v]) => ({ id, ...v }))
  )
  const unresolvedDiagramRefs = computed(() =>
    diagramData.value.refTargets.filter(id => !diagramLabels.value.has(id))
  )

  return { diagramLabels, diagramList, unresolvedDiagramRefs }
}

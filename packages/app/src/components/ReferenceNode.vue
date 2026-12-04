<!-- Vista dei riferimenti a capitoli e paragrafi e di «Soluzione di…»: testo sempre aggiornato dall'indice del libro.
     Clic = seleziona (si cancella con Backspace); Ctrl+clic = va al titolo citato o al diagramma dell'esercizio -->
<template>
  <node-view-wrapper
    as="span"
    :class="[cls, { 'is-broken': broken, 'is-selected': selected }]"
    :data-type="isSolution ? 'solution-ref' : 'section-ref'"
    :data-target-id="node.attrs.targetId"
    :title="title"
    @click="onClick"
  >{{ label }}</node-view-wrapper>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { nodeViewProps, NodeViewWrapper } from '@tiptap/vue-3'
import { useChessBookStore } from '../stores/chessBookStore'
import { goToDiagram, goToHeading } from '../composables/useGoToDiagram'
import { sectionRefLabel, solutionRefLabel } from '../extensions/SectionRef'
import { t } from '../i18n'

const props = defineProps(nodeViewProps)
const store = useChessBookStore()

const isSolution = computed(() => props.node.type.name === 'solutionRef')
const cls = computed(() => (isSolution.value ? 'solution-ref' : 'section-ref'))
const targetId = computed(() => props.node.attrs.targetId as string)

const broken = computed(() => isSolution.value
  ? !store.diagramLabels.has(targetId.value)
  : !store.headingLabels.has(targetId.value))

const label = computed(() => isSolution.value
  ? solutionRefLabel(targetId.value)
  : sectionRefLabel(targetId.value, props.node.attrs.format))

const title = computed(() => {
  if (broken.value) return isSolution.value ? t('ref.orphan') : t('ref.headingOrphan')
  if (isSolution.value) return t('ref.goToExercise', { label: store.diagramLabels.get(targetId.value)!.label })
  const h = store.headingLabels.get(targetId.value)!
  return t('ref.goToHeading', { title: h.number ? `${h.number} ${h.title}` : h.title })
})

const onClick = (event: MouseEvent) => {
  if (!(event.ctrlKey || event.metaKey) || broken.value) return
  event.preventDefault()
  void (isSolution.value ? goToDiagram(props.editor, targetId.value) : goToHeading(props.editor, targetId.value))
}
</script>

<style scoped>
.section-ref, .solution-ref { cursor: pointer; }
.is-selected { outline: 2px solid var(--t-link-ring, #93c5fd); }
</style>

<!-- Finestra «Stile del diagramma»: stile di un singolo diagramma, con anteprima ed eredità dal capitolo -->
<template>
  <BaseModal :is-open="isOpen" labelledby="diagram-style-title" width-class="max-w-xl" @close="emit('close')">
    <div class="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
      <h3 id="diagram-style-title" class="text-lg font-semibold text-neutral-900">Stile del diagramma</h3>
      <button @click="emit('close')" aria-label="Chiudi"
        class="text-neutral-400 hover:text-neutral-700 transition p-1 rounded-md hover:bg-neutral-100">✕</button>
    </div>

    <div class="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
      <p class="text-xs text-neutral-500">
        Vale solo per questo diagramma. Le opzioni lasciate su «Come il capitolo» seguono le
        <strong>Opzioni del capitolo</strong> e le <strong>Proprietà del libro</strong>.
      </p>
      <DiagramPreview :diagram-style="effective" :fen="fen" :flipped="flipped" :label="label"
        :size-px="Math.min(sizePx, 16)" :numbered="showNumbering" />
      <DiagramStyleFields :model-value="modelValue" inherit="chapter" :parent-style="parentStyle"
        :show-numbering="showNumbering" :disabled="disabled" @update:model-value="emit('update:modelValue', $event)" />
    </div>

    <div class="border-t border-neutral-200 px-6 py-3 flex justify-between">
      <button @click="emit('update:modelValue', {})" :disabled="disabled || isEmptyStyle(modelValue)"
        class="text-sm font-medium text-neutral-700 px-3 py-2 rounded-lg hover:bg-neutral-100 disabled:opacity-40 disabled:hover:bg-transparent">
        Ripristina
      </button>
      <button @click="emit('close')"
        class="bg-neutral-900 text-white px-4 py-2 text-sm font-medium rounded-lg hover:bg-neutral-800 transition">
        Chiudi
      </button>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BaseModal from '../BaseModal.vue'
import DiagramStyleFields from './DiagramStyleFields.vue'
import DiagramPreview from './DiagramPreview.vue'
import { isEmptyStyle, type BookDiagramStyle, type DiagramStyleOverrides } from '../../utils/diagramStyle'

const props = defineProps<{
  isOpen: boolean
  modelValue: DiagramStyleOverrides | null | undefined
  parentStyle: BookDiagramStyle   // stile del capitolo già risolto
  fen: string
  flipped: boolean
  label: string
  sizePx: number
  showNumbering: boolean          // false nelle sezioni senza numero
  disabled: boolean
}>()
const emit = defineEmits<{
  (e: 'update:modelValue', value: DiagramStyleOverrides): void
  (e: 'close'): void
}>()

const effective = computed(() => ({ ...props.parentStyle, ...(props.modelValue ?? {}) }))
</script>

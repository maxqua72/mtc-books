<template>
  <BaseModal :is-open="isOpen" width-class="max-w-lg" panel-class="p-6 max-h-[92vh]" overlay-class="bg-black/50 backdrop-blur-sm" @close="close">
      
      <!-- Intestazione -->
      <div class="flex items-center justify-between border-b border-neutral-100 pb-3 mb-3 shrink-0">
        <h3 class="text-lg font-semibold text-neutral-900 font-serif">Proprietà del Libro</h3>
        <button @click="close" class="text-neutral-400 hover:text-neutral-600 transition p-1 rounded-md hover:bg-neutral-100">
          ✕
        </button>
      </div>

      <!-- Schede: intestazione, schede e pulsante restano fermi, scorre solo il contenuto -->
      <div role="tablist" aria-label="Sezioni delle proprietà" class="flex gap-1 mb-4 shrink-0 border-b border-neutral-100">
        <button v-for="t in TABS" :key="t.id" type="button" role="tab" :id="`book-tab-${t.id}`"
          :aria-selected="tab === t.id" :aria-controls="`book-panel-${t.id}`" @click="tab = t.id"
          class="px-3 py-1.5 text-sm font-medium -mb-px border-b-2 transition"
          :class="tab === t.id ? 'border-neutral-900 text-neutral-900' : 'border-transparent text-neutral-500 hover:text-neutral-800'">
          {{ t.label }}
        </button>
      </div>

      <p v-if="store.isLocked" class="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1.5 mb-3 shrink-0">
        Documento in sola lettura: abilita le modifiche dall'intestazione per cambiare queste impostazioni.
      </p>

      <!-- Corpo del Form -->
      <!-- Il fieldset non fa da contenitore che scorre: lo fa il div -->
      <div class="flex-1 min-h-0 overflow-y-auto pr-1">
      <fieldset :disabled="store.isLocked" class="border-0 p-0 m-0 min-w-0">
        <!-- Generale -->
        <div v-show="tab === 'general'" id="book-panel-general" role="tabpanel" aria-labelledby="book-tab-general" class="space-y-4">
        <!-- Titolo -->
        <div>
          <label class="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">Titolo del Libro</label>
          <input type="text" v-model="store.metadata.title" class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500" />
        </div>

        <!-- Autore -->
        <div>
          <label class="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">Autore</label>
          <input type="text" v-model="store.metadata.author" class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500" />
        </div>

          <!-- Numerazione Titoli -->
          <label class="flex items-center gap-3 cursor-pointer select-none">
            <input type="checkbox" v-model="store.metadata.showNumbering" class="rounded border-neutral-300 text-neutral-900 focus:ring-neutral-500 h-4 w-4" />
            <div>
              <span class="text-sm font-medium text-neutral-800">Mostra numerazione automatica</span>
              <p class="text-xs text-neutral-400">Aggiunge i prefissi numerici ai capitoli (es: 1., 1.1) nell'editor e nell'indice</p>
            </div>
          </label>
        </div>

        <!-- Pagina -->
        <div v-show="tab === 'page'" id="book-panel-page" role="tabpanel" aria-labelledby="book-tab-page" class="space-y-4">
        <!-- Formato Pagina -->
        <div>
          <label class="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">Formato di Stampa (Layout)</label>
          <select v-model="store.metadata.pageFormat" class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 bg-white">
            <option value="a4">A4 Standard (210 x 297 mm)</option>
            <option value="crown-quarto">Crown Quarto (189 x 246 mm)</option>
            <option value="b-format">B-Format (129 x 198 mm)</option>
          </select>
        </div>

        <!-- Rilegatura -->
        <div>
          <label for="book-binding" class="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">Rilegatura</label>
          <select id="book-binding" v-model="binding" class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 bg-white">
            <option value="none">Nessuna</option>
            <option value="left">A sinistra (solo fronte)</option>
            <option value="duplex">Fronte/retro</option>
          </select>
          <p class="text-xs text-neutral-400 mt-1">{{ bindingHint }}</p>
        </div>

        <!-- Spaziatura -->
        <div>
          <label class="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2">Spaziatura (mm)</label>
          <div class="grid grid-cols-3 gap-3">
            <div>
              <span class="block text-[11px] text-neutral-500 mb-1">Tra paragrafi</span>
              <input type="number" min="0" max="30" step="0.5" v-model.number="store.metadata.paragraphSpacing"
                class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500" />
            </div>
            <div>
              <span class="block text-[11px] text-neutral-500 mb-1">Intorno ai diagrammi</span>
              <input type="number" min="0" max="30" step="0.5" v-model.number="store.metadata.diagramSpacing"
                class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500" />
            </div>
            <div>
              <span class="block text-[11px] text-neutral-500 mb-1">Intorno alle varianti</span>
              <input type="number" min="0" max="30" step="0.5" v-model.number="store.metadata.variationSpacing"
                class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500" />
            </div>
          </div>
          <p class="text-xs text-neutral-400 mt-1">Valgono per tutto il libro, nell'editor e nel PDF.</p>
        </div>

          <!-- Doppia Colonna -->
          <label class="flex items-center gap-3 select-none" :class="columnsAvailable ? 'cursor-pointer' : 'cursor-not-allowed'">
            <input type="checkbox" v-model="twoColumnsChecked" :disabled="!columnsAvailable" class="rounded border-neutral-300 text-neutral-900 focus:ring-neutral-500 h-4 w-4" />
            <div>
              <span class="text-sm font-medium" :class="columnsAvailable ? 'text-neutral-800' : 'text-neutral-400'">Layout a due colonne</span>
              <p class="text-xs text-neutral-400">
                {{ columnsAvailable
                  ? 'Dispone il testo in due colonne affiancate (stile rivista di scacchi)'
                  : 'Non disponibile con B-Format: le colonne sarebbero troppo strette.' }}
              </p>
            </div>
          </label>
          <p v-if="!columnsAvailable && store.metadata.isTwoColumns" class="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1.5">
            Il libro resta a colonna unica. Le due colonne tornano se scegli A4 o Crown Quarto.
          </p>
        </div>

        <!-- Diagrammi: dimensione e allineamento dei nuovi, stile di tutti -->
        <div v-show="tab === 'diagrams'" id="book-panel-diagrams" role="tabpanel" aria-labelledby="book-tab-diagrams" class="space-y-4">
          <div>
            <label class="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2">Nuovi diagrammi</label>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label for="diagram-default-size" class="block text-[11px] text-neutral-500 mb-1">Dimensione</label>
              <select id="diagram-default-size" v-model="diagramSize"
                class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 bg-white">
                <option value="small">Piccola</option>
                <option value="medium">Media</option>
                <option value="large">Grande</option>
              </select>
            </div>
            <div>
              <label for="diagram-default-align" class="block text-[11px] text-neutral-500 mb-1">Allineamento</label>
              <select id="diagram-default-align" v-model="diagramAlign"
                class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 bg-white">
                <option value="left">A sinistra</option>
                <option value="center">Al centro</option>
                <option value="right">A destra</option>
              </select>
            </div>
          </div>
          <p class="text-xs text-neutral-400 mt-1">Valgono per i diagrammi inseriti da ora in poi: quelli già nel libro non cambiano.</p>
          </div>
          <div>
            <label class="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">Stile dei diagrammi</label>
            <p class="text-xs text-neutral-400 mb-3">Numerazione, tratto e coordinate di tutti i diagrammi del libro, anche di quelli già inseriti. Un capitolo o un singolo diagramma possono cambiarli.</p>
            <DiagramPreview :diagram-style="bookStyle" :label="bookStyle.numberFormat === 'continuous' ? '12' : '1.2'" class="mb-3" />
            <DiagramStyleFields :model-value="store.metadata.diagramStyle" inherit="none"
              :parent-style="DEFAULT_DIAGRAM_STYLE" show-format @update:model-value="setBookStyle" />
          </div>
        </div>
      </fieldset>
      </div>

      <!-- Pulsante di Chiusura -->
      <div class="border-t border-neutral-100 pt-3 mt-4 flex justify-end shrink-0">
        <button @click="close" class="bg-neutral-900 text-white px-4 py-2 text-sm font-medium rounded-lg hover:bg-neutral-800 transition">
          Salva e Chiudi
        </button>
      </div>

  </BaseModal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useChessBookStore } from '../stores/chessBookStore'
import { twoColumnsAvailable } from '../utils/twoColumns'
import { BINDING_MM, normalizeBinding, type Binding } from '../utils/binding'
import BaseModal from './BaseModal.vue'
import DiagramStyleFields from './diagram/DiagramStyleFields.vue'
import DiagramPreview from './diagram/DiagramPreview.vue'
import { DEFAULT_DIAGRAM_STYLE, isEmptyStyle, resolveDiagramStyle, type BookDiagramStyleOverrides } from '../utils/diagramStyle'

const props = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits(['close'])

const store = useChessBookStore()

// Schede: la scelta resta finché la finestra è aperta; si riparte da «Generale»
const TABS = [
  { id: 'general', label: 'Generale' },
  { id: 'page', label: 'Pagina' },
  { id: 'diagrams', label: 'Diagrammi' },
] as const
const tab = ref<(typeof TABS)[number]['id']>('general')
watch(() => props.isOpen, open => { if (open) tab.value = 'general' })

// Stile dei diagrammi: si salvano solo le opzioni diverse dal predefinito (i libri esistenti non cambiano)
const bookStyle = computed(() => resolveDiagramStyle(store.metadata.diagramStyle))
const setBookStyle = (value: BookDiagramStyleOverrides) => {
  const changed = Object.fromEntries(Object.entries(value)
    .filter(([k, v]) => DEFAULT_DIAGRAM_STYLE[k as keyof typeof DEFAULT_DIAGRAM_STYLE] !== v))
  if (isEmptyStyle(changed)) delete store.metadata.diagramStyle
  else store.metadata.diagramStyle = changed
}

const columnsAvailable = computed(() => twoColumnsAvailable(store.metadata.pageFormat))

// Con un formato escluso la casella appare spenta, ma la preferenza salvata resta per quando si cambia formato
const twoColumnsChecked = computed({
  get: () => columnsAvailable.value && store.metadata.isTwoColumns,
  set: (value: boolean) => { store.metadata.isTwoColumns = value },
})

// I libri salvati prima della rilegatura non hanno il campo: la tendina mostra «Nessuna»
const binding = computed({
  get: () => normalizeBinding(store.metadata.binding),
  set: (value: Binding) => { store.metadata.binding = value },
})

// Nuovi diagrammi: «Media» e «Al centro» sono i valori predefiniti e non si salvano (i libri esistenti non cambiano)
const diagramSize = computed({
  get: () => store.metadata.diagramDefaultSize ?? 'medium',
  set: (value: 'small' | 'medium' | 'large') => {
    if (value === 'medium') delete store.metadata.diagramDefaultSize
    else store.metadata.diagramDefaultSize = value
  },
})
const diagramAlign = computed({
  get: () => store.metadata.diagramDefaultAlign ?? 'center',
  set: (value: 'left' | 'center' | 'right') => {
    if (value === 'center') delete store.metadata.diagramDefaultAlign
    else store.metadata.diagramDefaultAlign = value
  },
})

const bindingHint = computed(() => ({
  none: 'Margini normali su tutte le pagine.',
  left: `Aggiunge ${BINDING_MM} mm al margine sinistro di ogni pagina, per stampare su una sola facciata.`,
  duplex: `Aggiunge ${BINDING_MM} mm al margine interno: a sinistra nelle pagine dispari, a destra nelle pari.`,
})[binding.value])

const close = () => {
  emit('close')
}
</script>
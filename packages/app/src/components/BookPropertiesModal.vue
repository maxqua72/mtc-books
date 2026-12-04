<template>
  <BaseModal :is-open="isOpen" width-class="max-w-lg" panel-class="p-6 max-h-[92vh]" overlay-class="bg-black/50 backdrop-blur-sm" @close="close">
      
      <!-- Intestazione -->
      <div class="flex items-center justify-between border-b border-neutral-100 pb-3 mb-3 shrink-0">
        <h3 class="text-lg font-semibold text-neutral-900 font-serif">{{ t('props.title') }}</h3>
        <button @click="close" class="text-neutral-400 hover:text-neutral-600 transition p-1 rounded-md hover:bg-neutral-100">
          ✕
        </button>
      </div>

      <!-- Schede: intestazione, schede e pulsante restano fermi, scorre solo il contenuto -->
      <div role="tablist" :aria-label="t('props.tabs')" class="flex gap-1 mb-4 shrink-0 border-b border-neutral-100">
        <button v-for="tb in TABS" :key="tb.id" type="button" role="tab" :id="`book-tab-${tb.id}`"
          :aria-selected="tab === tb.id" :aria-controls="`book-panel-${tb.id}`" @click="tab = tb.id"
          class="px-3 py-1.5 text-sm font-medium -mb-px border-b-2 transition"
          :class="tab === tb.id ? 'border-neutral-900 text-neutral-900' : 'border-transparent text-neutral-500 hover:text-neutral-800'">
          {{ t(tb.label) }}
        </button>
      </div>

      <p v-if="store.isLocked" class="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1.5 mb-3 shrink-0">
        {{ t('props.locked') }}
      </p>

      <!-- Corpo del Form -->
      <!-- Il fieldset non fa da contenitore che scorre: lo fa il div -->
      <div class="flex-1 min-h-0 overflow-y-auto pr-1">
      <fieldset :disabled="store.isLocked" class="border-0 p-0 m-0 min-w-0">
        <!-- Generale -->
        <div v-show="tab === 'general'" id="book-panel-general" role="tabpanel" aria-labelledby="book-tab-general" class="space-y-4">
        <!-- Titolo -->
        <div>
          <label class="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">{{ t('props.bookTitle') }}</label>
          <input type="text" v-model="store.metadata.title" class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500" />
        </div>

        <!-- Autore -->
        <div>
          <label class="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">{{ t('props.author') }}</label>
          <input type="text" v-model="store.metadata.author" class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500" />
        </div>

        <!-- Lingua dei testi che l'app scrive nel libro -->
        <div>
          <label for="book-language" class="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">{{ t('props.bookLanguage') }}</label>
          <select id="book-language" v-model="bookLang" class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 bg-white">
            <option v-for="l in languages" :key="l.code" :value="l.code">{{ l.name }}</option>
            <!-- Libro in una lingua che su questo dispositivo non c'è: la scelta resta visibile invece di un campo vuoto -->
            <option v-if="missingLanguage" :value="bookLang">{{ t('props.bookLanguageMissing', { code: bookLang }) }}</option>
          </select>
          <p v-if="missingLanguage" class="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-1.5 mt-1">
            {{ t('props.bookLanguageMissingHint', { code: bookLang }) }}
          </p>
          <p class="text-xs text-neutral-400 mt-1">{{ t('props.bookLanguageHint') }} {{ t('props.moreLanguages') }}</p>
        </div>

          <!-- Numerazione Titoli -->
          <label class="flex items-center gap-3 cursor-pointer select-none">
            <input type="checkbox" v-model="store.metadata.showNumbering" class="rounded border-neutral-300 text-neutral-900 focus:ring-neutral-500 h-4 w-4" />
            <div>
              <span class="text-sm font-medium text-neutral-800">{{ t('props.numbering') }}</span>
              <p class="text-xs text-neutral-400">{{ t('props.numberingHint') }}</p>
            </div>
          </label>
        </div>

        <!-- Pagina -->
        <div v-show="tab === 'page'" id="book-panel-page" role="tabpanel" aria-labelledby="book-tab-page" class="space-y-4">
        <!-- Formato Pagina -->
        <div>
          <label class="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">{{ t('props.pageFormat') }}</label>
          <select v-model="store.metadata.pageFormat" class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 bg-white">
            <option value="a4">{{ t('props.format.a4') }}</option>
            <option value="crown-quarto">{{ t('props.format.crown') }}</option>
            <option value="b-format">{{ t('props.format.b') }}</option>
          </select>
        </div>

        <!-- Rilegatura -->
        <div>
          <label for="book-binding" class="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">{{ t('props.binding') }}</label>
          <select id="book-binding" v-model="binding" class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 bg-white">
            <option value="none">{{ t('props.binding.none') }}</option>
            <option value="left">{{ t('props.binding.left') }}</option>
            <option value="duplex">{{ t('props.binding.duplex') }}</option>
          </select>
          <p class="text-xs text-neutral-400 mt-1">{{ bindingHint }}</p>
        </div>

        <!-- Spaziatura -->
        <div>
          <label class="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2">{{ t('props.spacing') }}</label>
          <div class="grid grid-cols-3 gap-3">
            <div>
              <span class="block text-[11px] text-neutral-500 mb-1">{{ t('props.spacing.paragraphs') }}</span>
              <input type="number" min="0" max="30" step="0.5" v-model.number="store.metadata.paragraphSpacing"
                class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500" />
            </div>
            <div>
              <span class="block text-[11px] text-neutral-500 mb-1">{{ t('props.spacing.diagrams') }}</span>
              <input type="number" min="0" max="30" step="0.5" v-model.number="store.metadata.diagramSpacing"
                class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500" />
            </div>
            <div>
              <span class="block text-[11px] text-neutral-500 mb-1">{{ t('props.spacing.variations') }}</span>
              <input type="number" min="0" max="30" step="0.5" v-model.number="store.metadata.variationSpacing"
                class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500" />
            </div>
          </div>
          <p class="text-xs text-neutral-400 mt-1">{{ t('props.spacingHint') }}</p>
        </div>

          <!-- Doppia Colonna -->
          <label class="flex items-center gap-3 select-none" :class="columnsAvailable ? 'cursor-pointer' : 'cursor-not-allowed'">
            <input type="checkbox" v-model="twoColumnsChecked" :disabled="!columnsAvailable" class="rounded border-neutral-300 text-neutral-900 focus:ring-neutral-500 h-4 w-4" />
            <div>
              <span class="text-sm font-medium" :class="columnsAvailable ? 'text-neutral-800' : 'text-neutral-400'">{{ t('props.twoColumns') }}</span>
              <p class="text-xs text-neutral-400">
                {{ columnsAvailable
                  ? t('props.twoColumnsHint')
                  : t('props.twoColumnsUnavailable') }}
              </p>
            </div>
          </label>
          <p v-if="!columnsAvailable && store.metadata.isTwoColumns" class="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1.5">
            {{ t('props.twoColumnsOff') }}
          </p>
        </div>

        <!-- Diagrammi: dimensione e allineamento dei nuovi, stile di tutti -->
        <div v-show="tab === 'diagrams'" id="book-panel-diagrams" role="tabpanel" aria-labelledby="book-tab-diagrams" class="space-y-4">
          <div>
            <label class="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-2">{{ t('props.newDiagrams') }}</label>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label for="diagram-default-size" class="block text-[11px] text-neutral-500 mb-1">{{ t('props.size') }}</label>
              <select id="diagram-default-size" v-model="diagramSize"
                class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 bg-white">
                <option value="small">{{ t('props.size.small') }}</option>
                <option value="medium">{{ t('props.size.medium') }}</option>
                <option value="large">{{ t('props.size.large') }}</option>
              </select>
            </div>
            <div>
              <label for="diagram-default-align" class="block text-[11px] text-neutral-500 mb-1">{{ t('props.align') }}</label>
              <select id="diagram-default-align" v-model="diagramAlign"
                class="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 bg-white">
                <option value="left">{{ t('props.align.left') }}</option>
                <option value="center">{{ t('props.align.center') }}</option>
                <option value="right">{{ t('props.align.right') }}</option>
              </select>
            </div>
          </div>
          <p class="text-xs text-neutral-400 mt-1">{{ t('props.newDiagramsHint') }}</p>
          </div>
          <div>
            <label class="block text-xs font-medium text-neutral-500 uppercase tracking-wider mb-1">{{ t('props.diagramStyle') }}</label>
            <p class="text-xs text-neutral-400 mb-3">{{ t('props.diagramStyleHint') }}</p>
            <DiagramPreview :diagram-style="bookStyle" :label="bookStyle.numberFormat === 'continuous' ? '12' : '1.2'" class="mb-3" />
            <DiagramStyleFields :model-value="store.metadata.diagramStyle" inherit="none"
              :parent-style="defaultStyle" show-format @update:model-value="setBookStyle" />
          </div>
        </div>
      </fieldset>
      </div>

      <!-- Pulsante di Chiusura -->
      <div class="border-t border-neutral-100 pt-3 mt-4 flex justify-end shrink-0">
        <button @click="close" class="bg-neutral-900 text-white px-4 py-2 text-sm font-medium rounded-lg hover:bg-neutral-800 transition">
          {{ t('props.saveClose') }}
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
import { defaultDiagramStyle, isEmptyStyle, resolveDiagramStyle, type BookDiagramStyleOverrides } from '../utils/diagramStyle'
import { languages, t, type UiKey } from '../i18n'

const props = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits(['close'])

const store = useChessBookStore()

// Schede: la scelta resta finché la finestra è aperta; si riparte da «Generale»
const TABS: readonly { id: 'general' | 'page' | 'diagrams'; label: UiKey }[] = [
  { id: 'general', label: 'props.tab.general' },
  { id: 'page', label: 'props.tab.page' },
  { id: 'diagrams', label: 'props.tab.diagrams' },
]
const tab = ref<(typeof TABS)[number]['id']>('general')
watch(() => props.isOpen, open => { if (open) tab.value = 'general' })

// Stile dei diagrammi: si salvano solo le opzioni diverse dal predefinito (i libri esistenti non cambiano)
// I valori predefiniti dipendono dalla lingua del libro (il testo prima del numero)
const defaultStyle = computed(() => defaultDiagramStyle())
const bookStyle = computed(() => resolveDiagramStyle(store.metadata.diagramStyle))
const setBookStyle = (value: BookDiagramStyleOverrides) => {
  const changed = Object.fromEntries(Object.entries(value)
    .filter(([k, v]) => defaultStyle.value[k as keyof typeof defaultStyle.value] !== v))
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
  none: t('props.bindingHint.none'),
  left: t('props.bindingHint.left', { mm: BINDING_MM }),
  duplex: t('props.bindingHint.duplex', { mm: BINDING_MM }),
})[binding.value])

// Lingua del libro: l'italiano non si salva (è il valore dei libri che non hanno il campo)
const bookLang = computed({
  get: () => store.metadata.language ?? 'it',
  set: (code: string) => {
    if (code === 'it') delete store.metadata.language
    else store.metadata.language = code
  },
})
// Lingua del libro senza pacchetto su questo dispositivo: i testi stampati escono in inglese
const missingLanguage = computed(() => !languages.value.some(l => l.code === bookLang.value))

const close = () => {
  emit('close')
}
</script>
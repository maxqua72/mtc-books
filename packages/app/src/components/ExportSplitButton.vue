<template>
  <!-- Pulsante principale: PDF (nel web spiega che il PDF si fa con l'app desktop). La freccia apre il menu:
       capitolo o libro in PDF (solo desktop; la voce scelta diventa l'azione del pulsante) ed «Esporta in PGN…», anche nel web -->
  <div class="relative inline-flex items-center" v-click-outside="close">
    <button v-if="!pdfAvailable" @click="showPdfDesktopNotice()" v-tooltip.desc="t('export.desktopOnly')"
      class="px-3 py-1.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-l shadow transition cursor-pointer border-r border-blue-700 active:bg-blue-800 inline-flex items-center gap-2">
      {{ t('export.pdf') }}
      <span class="px-1.5 py-px rounded bg-white/20 text-[10px] font-semibold uppercase tracking-wide">{{ t('export.desktopBadge') }}</span>
    </button>
    <button v-else @click="execute"
      class="px-4 py-1.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-l shadow transition cursor-pointer border-r border-blue-700 active:bg-blue-800">
      {{ t(current.label) }}
    </button>

    <button @click="isOpen = !isOpen" :aria-label="t('export.choose')"
      class="px-2 py-1.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-r shadow transition mr-2 cursor-pointer self-stretch flex items-center justify-center active:bg-blue-800"
      aria-haspopup="true" :aria-expanded="isOpen">
      <svg class="w-3 h-3 transition-transform duration-200" :class="{ 'rotate-180': isOpen }" fill="none"
        stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7" />
      </svg>
    </button>

    <div v-if="isOpen"
      class="absolute right-2 top-full mt-1 w-56 bg-white border border-neutral-200 rounded shadow-lg z-50 py-1 font-sans">
      <template v-if="pdfAvailable">
        <button v-for="m in MODES" :key="m.id" @click="select(m.id)"
          class="w-full text-left px-4 py-2 text-xs text-neutral-700 hover:bg-neutral-50 flex items-center justify-between cursor-pointer">
          <div class="flex flex-col">
            <span class="font-semibold text-blue-700">{{ t(m.label) }}</span>
            <span class="text-[10px] text-neutral-400 font-normal">{{ t(m.hint) }}</span>
          </div>
          <svg v-if="mode === m.id" class="w-3 h-3 text-blue-600 shrink-0 ml-2" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clip-rule="evenodd" />
          </svg>
        </button>
        <div class="border-t border-neutral-100 my-1"></div>
      </template>
      <button @click="openPgn"
        class="w-full text-left px-4 py-2 text-xs text-neutral-700 hover:bg-neutral-50 flex flex-col cursor-pointer">
        <span class="font-semibold text-blue-700">{{ t('export.pgn') }}</span>
        <span class="text-[10px] text-neutral-400 font-normal">{{ t('export.pgnHint') }}</span>
      </button>
    </div>

    <PgnExportModal :is-open="pgnOpen" @close="pgnOpen = false" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useChessBookStore } from '../stores/chessBookStore'
import { vClickOutside } from '../directives/clickOutside'
import { vTooltip } from '../directives/tooltip'
import { capabilities } from '../platform'
import { showPdfDesktopNotice } from '../platform/pdfNotice'
import { t, type UiKey } from '../i18n'
import PgnExportModal from './PgnExportModal.vue'

const pdfAvailable = capabilities.localPdf || capabilities.cloudPdf

type ExportMode = 'chapter-server' | 'book-server'

const MODES: { id: ExportMode; label: UiKey; hint: UiKey }[] = [
  { id: 'chapter-server', label: 'export.chapter', hint: 'export.chapterHint' },
  { id: 'book-server', label: 'export.book', hint: 'export.bookHint' },
]

const store = useChessBookStore()
const isOpen = ref(false)
// La voce del menu esporta subito e resta come azione del pulsante principale per le volte successive
const mode = ref<ExportMode>('chapter-server')
const current = computed(() => MODES.find(m => m.id === mode.value)!)

const close = () => { isOpen.value = false }

// PGN: non è una scelta che resta sul pulsante, apre la sua finestra
const pgnOpen = ref(false)
const openPgn = () => { close(); pgnOpen.value = true }
const select = (id: ExportMode) => { mode.value = id; close(); execute() }

const execute = () => {
  if (mode.value === 'chapter-server') store.triggerServerChapterPdfExport()
  else store.triggerServerFullBookPdfExport()
}
</script>

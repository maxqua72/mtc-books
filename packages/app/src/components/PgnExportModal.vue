<!-- Finestra «Esporta in PGN»: capitolo aperto o libro intero, diagrammi segnati con [#], testo del libro come commento.
     Mostra quante partite escono e avvisa se sono troppe per uno studio Lichess. La logica è in usePgnExport -->
<template>
  <BaseModal :is-open="isOpen" width-class="max-w-md" panel-class="max-h-[92vh]" labelledby="pgn-title" @close="emit('close')">
    <div class="flex items-center justify-between px-6 pt-4 pb-3 border-b border-neutral-200 shrink-0">
      <h3 id="pgn-title" class="text-lg font-semibold text-neutral-900">{{ t('pgnExport.title') }}</h3>
      <button @click="emit('close')" :aria-label="t('common.close')"
        class="text-neutral-400 hover:text-neutral-700 transition p-1 rounded-md hover:bg-neutral-100">✕</button>
    </div>

    <div class="flex-1 min-h-0 overflow-y-auto px-6 py-4 space-y-4 text-sm text-neutral-800">
      <fieldset class="space-y-1.5">
        <legend class="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-1">{{ t('pgnExport.what') }}</legend>
        <label class="flex items-center gap-2 cursor-pointer" :class="{ 'opacity-50': !chapterAvailable }">
          <input type="radio" value="chapter" v-model="scope" :disabled="!chapterAvailable" />
          {{ t('pgnExport.chapter', { title: chapterTitle }) }}
        </label>
        <label class="flex items-center gap-2 cursor-pointer">
          <input type="radio" value="book" v-model="scope" />
          {{ t('pgnExport.book') }}
        </label>
      </fieldset>

      <label class="flex items-start gap-2 cursor-pointer">
        <input type="checkbox" v-model="markDiagrams" class="mt-0.5" />
        <span>
          {{ t('pgnExport.markDiagrams') }}
          <span class="block text-[11px] text-neutral-500 leading-snug">{{ t('pgnExport.markDiagramsHint') }}</span>
        </span>
      </label>
      <label class="flex items-start gap-2 cursor-pointer">
        <input type="checkbox" v-model="includeText" class="mt-0.5" />
        <span>
          {{ t('pgnExport.includeText') }}
          <span class="block text-[11px] text-neutral-500 leading-snug">{{ t('pgnExport.includeTextHint') }}</span>
        </span>
      </label>

      <p class="text-xs text-neutral-600" aria-live="polite">{{ countText }}</p>
      <p v-if="count > LICHESS_STUDY_MAX_CHAPTERS" class="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-1.5">
        {{ t('pgnExport.lichessLimit', { max: LICHESS_STUDY_MAX_CHAPTERS }) }}
      </p>
    </div>

    <div class="border-t border-neutral-200 px-6 py-3 flex justify-end gap-2 shrink-0">
      <button @click="emit('close')"
        class="px-4 py-2 text-sm font-medium rounded-lg border border-neutral-300 hover:bg-neutral-50 transition">
        {{ t('common.cancel') }}
      </button>
      <button @click="doExport" :disabled="count === 0"
        class="bg-neutral-900 text-white px-4 py-2 text-sm font-medium rounded-lg hover:bg-neutral-800 transition disabled:opacity-40 disabled:cursor-not-allowed">
        {{ t('pgnExport.export') }}
      </button>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import BaseModal from './BaseModal.vue'
import { useChessBookStore } from '../stores/chessBookStore'
import { downloadPgn, pgnFileName, pgnGames, type PgnScope } from '../composables/usePgnExport'
import { LICHESS_STUDY_MAX_CHAPTERS, makePgnText, type PgnGameOut } from '../utils/pgnExport'
import { isContentSection } from '../utils/sectionOrder'
import { t } from '../i18n'

const props = defineProps<{ isOpen: boolean }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const store = useChessBookStore()
const chapterAvailable = computed(() => isContentSection(store.activeSectionInfo?.type))
const chapterTitle = computed(() => store.activeSectionInfo?.title ?? '')

const scope = ref<PgnScope>('chapter')
const markDiagrams = ref(true)
const includeText = ref(true)
const games = ref<PgnGameOut[]>([])

// All'apertura: il capitolo aperto se ha testo, altrimenti il libro
watch(() => props.isOpen, open => {
  if (open) scope.value = chapterAvailable.value ? 'chapter' : 'book'
}, { immediate: true })

// Le partite si ricalcolano quando cambia una scelta, solo con la finestra aperta
watch([() => props.isOpen, scope, markDiagrams, includeText], () => {
  if (!props.isOpen) return
  games.value = pgnGames(scope.value, { markDiagrams: markDiagrams.value, includeText: includeText.value })
}, { immediate: true })

const count = computed(() => games.value.length)
const countText = computed(() => count.value ? t('pgnExport.count', { n: count.value }) : t('pgnExport.none'))

const doExport = () => {
  downloadPgn(makePgnText(games.value), pgnFileName(scope.value))
  emit('close')
}
</script>

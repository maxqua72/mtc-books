<!-- Console sotto la scacchiera: schede FEN, Importa PGN, Motore e Simboli, comandi dell'albero attivo -->
<template>
  <div class="w-[400px] bg-white border border-neutral-200 rounded-lg p-4 shadow-sm space-y-4">

    <TreeStatusBar />

    <div class="flex items-center justify-between border-b border-neutral-100 pb-2">
      <span class="text-xs font-bold text-neutral-400 uppercase tracking-wider">{{ t('console.title') }}</span>
      <div class="flex items-center gap-3">
        <button @click="emit('clearShapes')"
          class="text-xs font-semibold text-neutral-500 hover:text-neutral-900 transition underline underline-offset-4"
          v-tooltip.desc="t('console.shapesHint')">
          {{ t('console.clearShapes') }}
        </button>
        <button v-if="showReset" @click="emit('reset')" v-tooltip.desc="resetTitle"
          class="text-xs font-semibold text-neutral-500 hover:text-neutral-900 transition underline underline-offset-4">
          {{ t('console.reset') }}
        </button>
      </div>
    </div>

    <div class="space-y-3">
      <div class="flex border-b border-neutral-200 text-xs font-semibold">
        <button @click="activeTab = 'fen'"
          :class="activeTab === 'fen' ? 'border-b-2 border-black text-black' : 'text-neutral-400 hover:text-neutral-600'"
          class="pb-1.5 px-2 transition">{{ t('console.tab.fen') }}</button>
        <button @click="activeTab = 'pgn'"
          :class="activeTab === 'pgn' ? 'border-b-2 border-black text-black' : 'text-neutral-400 hover:text-neutral-600'"
          class="pb-1.5 px-2 transition">{{ t('console.tab.pgn') }}</button>
        <!-- Anche sul web, dove spiega che il motore è nell'app desktop: così la funzione si scopre -->
        <button @click="activeTab = 'engine'"
          :class="activeTab === 'engine' ? 'border-b-2 border-black text-black' : 'text-neutral-400 hover:text-neutral-600'"
          class="pb-1.5 px-2 transition">{{ t('console.tab.engine') }}</button>
        <button v-if="showNags" @click="activeTab = 'nags'"
          :class="activeTab === 'nags' ? 'border-b-2 border-black text-black' : 'text-neutral-400 hover:text-neutral-600'"
          class="pb-1.5 px-2 transition">
          {{ t('console.tab.nags') }}
          <span v-if="activeNags.length"
            class="ml-1 inline-block min-w-[16px] px-1 rounded-full bg-neutral-900 text-white text-[10px] leading-4 text-center">
            {{ activeNags.length }}
          </span>
        </button>
      </div>

      <FenPanel v-if="activeTab === 'fen'" :current-fen="currentFen" @update-fen="emit('updateFen', $event)"
        @edit="emit('openEditor')" />
      <!-- Dopo un'importazione riuscita si torna a FEN: il nuovo albero è attivo, pronto per i diagrammi -->
      <PgnImportPanel v-else-if="activeTab === 'pgn'" @imported="activeTab = 'fen'" />
      <NagPalette v-else-if="activeTab === 'nags'" :active-nags="activeNags" @toggle="toggleNag" />
      <component :is="EnginePanel" v-if="EnginePanel" v-show="activeTab === 'engine'" />
      <div v-else-if="activeTab === 'engine'" class="space-y-2 text-xs text-neutral-600">
        <p>{{ t('console.engineWeb') }}</p>
        <p>{{ t('console.engineWebContinue') }}</p>
        <a :href="DOWNLOAD_URL" target="_blank" rel="noopener noreferrer"
          class="inline-block font-semibold text-neutral-900 underline underline-offset-4 hover:text-neutral-600">
          {{ t('welcome.download') }}
        </a>
      </div>
    </div>

    <!-- Nella scheda Importa PGN l'unica azione è «Importa nel documento»: gli altri inserimenti
         seguirebbero regole diverse dal riquadro del PGN e confonderebbero la destinazione -->
    <div v-if="activeTab !== 'pgn'" class="flex flex-wrap gap-2 pt-2">
      <button @click="emit('insertDiagram')" :disabled="!inChapter || locked" v-tooltip.desc="diagramTitle" data-tour="insert-diagram"
        @mouseenter="setPreview(true)" @mouseleave="setPreview(false)" @focus="setPreview(true)" @blur="setPreview(false)"
        class="flex-1 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded text-xs tracking-wide transition uppercase font-bold shadow-sm border border-neutral-200 disabled:opacity-40 disabled:cursor-not-allowed">
        {{ t('console.insertDiagram') }}
      </button>

      <button v-if="tree && treeStore.activeNodeId && !locked" @click="emit('deleteBranch')"
        class="py-2 px-3 bg-red-50 hover:bg-red-100 text-red-600 rounded text-xs transition uppercase font-bold border border-red-200"
        v-tooltip.desc="t('console.deleteFromHereHint')">
        {{ t('console.deleteFromHere') }}
      </button>

      <!-- Riordino delle varianti: agisce sulla linea che contiene la mossa selezionata -->
      <div v-if="showReorder" class="w-full flex gap-2">
        <button @click="emit('promoteVariation')" :disabled="!canPromote" v-tooltip.desc="promoteTitle" class="reorder-btn"><i
            class="fa-solid fa-arrow-up"></i> {{ t('console.promote') }}</button>
        <button @click="emit('makeMainLine')" :disabled="!canPromote" v-tooltip.desc="mainTitle" class="reorder-btn"><i
            class="fa-solid fa-angles-up"></i> {{ t('console.makeMain') }}</button>
        <button @click="emit('demoteVariation')" :disabled="!canDemote" v-tooltip.desc="demoteTitle" class="reorder-btn"><i
            class="fa-solid fa-arrow-down"></i> {{ t('console.demote') }}</button>
      </div>

      <button v-if="!tree || fenLocked" @click="emit('newTree')" :disabled="!inChapter || locked" v-tooltip.desc="newTreeTitle"
        class="w-full py-2 bg-white hover:bg-neutral-50 text-neutral-700 rounded text-xs transition font-semibold border border-neutral-300 disabled:opacity-40 disabled:cursor-not-allowed">
        {{ t('console.newTree') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineAsyncComponent, ref, computed, watch, onBeforeUnmount } from 'vue'
import { useChessTreeStore } from '../../stores/chessTreeStore'
import { useChessBookStore } from '../../stores/chessBookStore'
import TreeStatusBar from './TreeStatusBar.vue'
import NagPalette from './NagPalette.vue'
import FenPanel from './FenPanel.vue'
import PgnImportPanel from './PgnImportPanel.vue'
import { capabilities } from '../../platform'
import { DOWNLOAD_URL } from '@mtc/shared'
import { vTooltip } from '../../directives/tooltip'
import { canSplitAt } from '../../utils/treeOps'
import { isContentSection } from '../../utils/sectionOrder'
import { t } from '../../i18n'

defineProps<{
  currentFen: string
}>()

const emit = defineEmits<{
  (e: 'reset'): void
  (e: 'insertDiagram'): void
  (e: 'deleteBranch'): void
  (e: 'updateFen', newFen: string): void
  (e: 'openEditor'): void
  (e: 'newTree'): void
  (e: 'clearShapes'): void
  (e: 'promoteVariation'): void
  (e: 'makeMainLine'): void
  (e: 'demoteVariation'): void
}>()

const treeStore = useChessTreeStore()
const bookStore = useChessBookStore()
// Il pannello del motore esiste solo nel desktop e si scarica solo lì
const engineAvailable = capabilities.engine
const EnginePanel = engineAvailable ? defineAsyncComponent(() => import('./EnginePanel.vue')) : null
const activeTab = ref<'fen' | 'pgn' | 'engine' | 'nags'>('fen')

const tree = computed(() => treeStore.currentTree)
const fenLocked = computed(() => treeStore.isFenLocked)
const showReset = computed(() => !tree.value || treeStore.isCurrentTreeEmpty)
// Diagrammi e alberi si inseriscono nei capitoli e nelle sezioni senza numero (copertina e indice non hanno testo)
const inChapter = computed(() => isContentSection(bookStore.activeSectionInfo?.type))
// Sola lettura: l'albero del documento non si modifica; la posizione libera e la navigazione restano attive
const locked = computed(() => bookStore.isLocked)

// Tooltip dei comandi: dove finisce ciò che si inserisce, oppure perché il comando è disattivato
const blockedReason = computed(() =>
  !inChapter.value ? t('console.noChapter')
    : locked.value ? t('console.readOnly')
      : null)

// Stesse regole dell'inserimento (useBlockInsertion)
const diagramTitle = computed(() => {
  if (blockedReason.value) return blockedReason.value
  const tr = tree.value
  const node = treeStore.currentNode
  const where = !tr ? t('console.where.cursor')
    : tr.rootNodes.length > 0 && !node ? t('console.where.beforeBlock')
      : node && canSplitAt(tr, node.id) ? t('console.where.split')
        : t('console.where.afterBlock')
  return t('console.insertDiagramHint', { where })
})

// Anteprima della destinazione nel documento (riquadro tratteggiato), solo se il pulsante è utilizzabile
const setPreview = (on: boolean) => { bookStore.diagramPreview = on && inChapter.value && !locked.value }
watch(activeTab, () => setPreview(false))
onBeforeUnmount(() => setPreview(false))

const newTreeTitle = computed(() => blockedReason.value ??
  t('console.newTreeHint', { where: tree.value ? t('console.where.rightAfterBlock') : t('console.where.cursor') }))

const resetTitle = computed(() => tree.value
  ? t('console.resetTree')
  : t('console.resetFree'))

// Riordino varianti: la riga compare solo se la mossa attiva ha qualcosa da spostare;
// se l'albero è diviso in blocchi i pulsanti restano visibili ma disabilitati, con il motivo nel tooltip
const moves = computed(() => treeStore.variationMoves)
const showReorder = computed(() => !!tree.value && !!treeStore.activeNodeId && !locked.value
  && (!!moves.value.promote || !!moves.value.demote))
const canPromote = computed(() => !!moves.value.promote && !moves.value.blocked)
const canDemote = computed(() => !!moves.value.demote && !moves.value.blocked)
const moveLabel = (n: { moveNumber: number; color: 'w' | 'b'; san: string }) =>
  `${n.moveNumber}${n.color === 'w' ? '.' : '...'} ${n.san}`
const reorderTitle = (target: typeof moves.value.promote, text: (label: string) => string, none: string) =>
  moves.value.blocked ?? (target ? text(moveLabel(target)) : none)
const promoteTitle = computed(() => reorderTitle(moves.value.promote,
  l => t('console.promoteHint', { move: l }),
  t('console.alreadyMain')))
const mainTitle = computed(() => reorderTitle(moves.value.promote,
  l => t('console.makeMainHint', { move: l }),
  t('console.alreadyMain')))
const demoteTitle = computed(() => reorderTitle(moves.value.demote,
  l => t('console.demoteHint', { move: l }),
  t('console.noAlternative')))

// I simboli si assegnano alla mossa attiva di un albero del documento
const showNags = computed(() => !!tree.value && !!treeStore.currentNode && !locked.value)

// Senza una mossa attiva (o in sola lettura) il tab Simboli sparisce: si torna a FEN
watch(showNags, ok => { if (!ok && activeTab.value === 'nags') activeTab.value = 'fen' })

const activeNags = computed(() => treeStore.currentNode?.nags ?? [])
const toggleNag = (code: number) => {
  const id = treeStore.activeNodeId
  if (id) treeStore.toggleNag(id, code)
}
</script>

<style scoped>
.reorder-btn {
  flex: 1;
  padding: 0.4rem 0.25rem;
  border-radius: 0.25rem;
  border: 1px solid var(--color-neutral-300, #d4d4d4);
  background: var(--color-neutral-50, #fafafa);
  color: var(--color-neutral-700, #404040);
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  transition: background 0.15s;
}

.reorder-btn:hover:not(:disabled) {
  background: var(--color-neutral-100, #f5f5f5);
}

.reorder-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
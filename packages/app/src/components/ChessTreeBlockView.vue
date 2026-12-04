<template>
  <!-- data-page-anchor: nel PDF gli indici delle partite e dei giocatori trovano qui la pagina della partita -->
  <node-view-wrapper class="chess-tree-block-container" :data-page-anchor="`tree-${props.node.attrs.treeId}`"
    :class="{ 'is-active-tree': isActive, 'is-pgn-target': !!pgnBadge, 'beside-float': !!floatStyle }"
    :style="floatStyle ?? undefined" @mousedown="onMouseDown" @click="activateTree">
    <div v-if="pgnBadge" class="pgn-target-badge" contenteditable="false">{{ pgnBadge }}</div>
    <!-- Header comandi stile Gmail: compare in posizione assoluta solo all'hover del blocco -->
    <div class="block-header">
      <span class="game-title">
        <i class="fa-solid fa-sitemap"></i>
        {{ currentTree?.title || t('treeBlock.defaultTitle') }}
      </span>
      <button v-if="!locked" @click.stop="insertParagraph('before')" class="action-btn"
        v-tooltip="t('treeBlock.paragraphBefore')">¶↑</button>
      <button v-if="!locked" @click.stop="insertParagraph('after')" class="action-btn"
        v-tooltip="t('treeBlock.paragraphAfter')">¶↓</button>
      <button v-if="currentTree" @click.stop="copyBlock" class="action-btn"
        v-tooltip="copied ? t('treeBlock.copied') : t('treeBlock.copy')">
        <i :class="['fa-solid', copied ? 'fa-check' : 'fa-copy']"></i>
      </button>
      <!-- PGN dell'albero (con gli altri blocchi dello stesso albero): negli appunti o in un file -->
      <button v-if="hasMoves" @click.stop="copyPgn" class="action-btn"
        v-tooltip="pgnCopied ? t('treeBlock.pgnCopied') : t('treeBlock.copyPgn')" :aria-label="t('treeBlock.copyPgn')">
        <i :class="['fa-solid', pgnCopied ? 'fa-check' : 'fa-clipboard']"></i>
      </button>
      <button v-if="hasMoves" @click.stop="exportPgn" class="action-btn"
        v-tooltip="t('treeBlock.exportPgn')" :aria-label="t('treeBlock.exportPgn')">
        <i class="fa-solid fa-file-arrow-down"></i>
      </button>
      <button v-if="currentTree && !locked" @click.stop="cutBlock" class="action-btn"
        v-tooltip="t('treeBlock.cut')">
        <i class="fa-solid fa-scissors"></i>
      </button>
      <button v-if="!locked" @click.stop="deleteBlock" class="delete-btn" v-tooltip="t('treeBlock.delete')">
        <i class="fa-solid fa-trash-can"></i>
      </button>
    </div>

    <div v-if="headerView" class="tree-pgn-header" contenteditable="false">
      <div v-if="headerView.players || headerView.result" class="tph-main">
        <span class="tph-players">{{ headerView.players }}</span>
        <span v-if="headerView.result" class="tph-result">{{ headerView.result }}</span>
      </div>
      <div v-if="headerView.event" class="tph-event">{{ headerView.event }}</div>
      <div v-if="headerView.opening" class="tph-opening">{{ headerView.opening }}</div>
    </div>

    <div class="block-content" ref="contentEl">
      <!-- Blocco senza albero nello store: non attivabile, nessun albero vuoto creato di nascosto -->
      <div v-if="!currentTree" class="empty-tree-placeholder is-orphan">
        {{ t('treeBlock.notFound') }}
      </div>

      <!-- Albero vuoto: placeholder -->
      <div v-else-if="currentTree.rootNodes.length === 0" class="empty-tree-placeholder">
        {{ t('treeBlock.empty') }}
      </div>

      <!-- Altrimenti avvia il ciclo ricorsivo di notazione -->
      <template v-else>
        <ChessMoveRenderer :key="`${currentTree.rootNodes[0].id}:${treeStore.commentsVersion}`" :nodes="currentTree.rootNodes"
          :tree-id="props.node.attrs.treeId" :is-variant-context="variantContext" :open-ids="openIds" />
        <span v-if="closers" class="tree-closers">{{ closers }}</span>
      </template>
    </div>
  </node-view-wrapper>
</template>

<script setup lang="ts">
import { nodeViewProps, NodeViewWrapper } from '@tiptap/vue-3'
import { computed, ref, watch } from 'vue'
import { useChessTreeStore } from '../stores/chessTreeStore'
import { usePgnImportStore } from '../stores/pgnImportStore'
import { useChessBookStore } from '../stores/chessBookStore'
import ChessMoveRenderer from './ChessMoveRenderer.vue'
import { getHeaderView } from '../utils/pgnHeader'
import { printsAsVariation, variationRootsOnPath } from '../utils/treeOps'
import { writeTreeClipMarker } from '../utils/treeClipboard'
import { useInsertParagraph } from '../composables/useInsertParagraph'
import { vTooltip } from '../directives/tooltip'
import { besideFloatStyle } from '../extensions/FloatAwareHighlight'
import { t } from '../i18n'
import { downloadPgn, pgnFileName, pgnOfTree } from '../composables/usePgnExport'

defineOptions({
  name: 'ChessTreeBlockView'
})

const props = defineProps(nodeViewProps)
const treeStore = useChessTreeStore()
const pgnStore = usePgnImportStore()
const bookStore = useChessBookStore()
const locked = computed(() => bookStore.isLocked)   // sola lettura: restano visibili solo titolo e copia

const pgnBadge = computed(() => {
  const badge = pgnStore.targetBadge
  return badge && badge.treeId === props.node.attrs.treeId ? badge.text : null
})

const currentTree = computed(() => {
  return treeStore.trees.find(t => t.id === props.node.attrs.treeId)
})

// Il click riattiva sempre l'albero e riallinea la scacchiera, anche se era già quello attivo
const activateTree = () => {
  const id = props.node.attrs.treeId
  if (!id || !currentTree.value) return
  treeStore.activateTree(id)
}

const isActive = computed(() => treeStore.activeTreeId === props.node.attrs.treeId)

// Accanto a un diagramma a margine: sfondo e barra non passano sotto il diagramma (FloatAwareHighlight)
const floatStyle = computed(() => besideFloatStyle(props.decorations as never))

// Intestazione ricavata dai tag PGN (solo se l'albero la ha e l'interruttore è acceso)
const headerView = computed(() => {
  const tree = currentTree.value
  return tree?.showHeader ? getHeaderView(tree.header) : null
})

// Blocco che continua una variante, o impostato «Stampa come variante»: mosse senza grassetto, commenti in linea
const variantContext = computed(() => !!currentTree.value && printsAsVariation(currentTree.value))

// Varianti rimaste aperte alla fine del blocco (la parentesi si chiude in un blocco successivo)
const NO_IDS: ReadonlySet<string> = new Set()
const openIds = computed<ReadonlySet<string>>(() => {
  const tree = currentTree.value
  if (!tree?.endNodeId || !tree.openCount) return NO_IDS
  return new Set(variationRootsOnPath(tree.rootNodes, tree.endNodeId).slice(0, tree.openCount))
})

// Parentesi che questo blocco chiude: aperte in un blocco precedente
const closers = computed(() => ')'.repeat(currentTree.value?.closeParens ?? 0))

const onMouseDown = (event: MouseEvent) => {
  const wrapper = event.currentTarget as HTMLElement
  const target = event.target as HTMLElement

  // Commenti editabili, input e bottoni mantengono il comportamento nativo.
  // Il controllo "wrapper.contains" serve perché .ProseMirror è a sua volta contenteditable
  const editable = target.closest(
    '[contenteditable]:not([contenteditable="false"]), input, textarea, button'
  )
  if (editable && editable !== wrapper && wrapper.contains(editable)) return

  event.preventDefault()          // il browser non sposta il cursore nel paragrafo vicino
  props.editor.commands.blur()    // niente focus nel testo: nessun paragrafo evidenziato
}

// Paragrafo sopra/sotto il blocco: i blocchi non si possono "attraversare" col cursore, serve un comando esplicito
const insertParagraph = useInsertParagraph(props)

// Copia: istantanea dell'albero negli appunti interni; il blocco resta dov'è
const copied = ref(false)
const copyBlock = () => {
  const id = props.node.attrs.treeId
  if (!id || !treeStore.copyTree(id, 'copy')) return
  void writeTreeClipMarker()
  copied.value = true
  setTimeout(() => { copied.value = false }, 1500)
}

// PGN: «Copia PGN» è pensato per incollarlo in un'analisi (Lichess): niente [#], che lì sarebbe testo.
// Il file esportato segna invece i diagrammi, come l'esportazione del libro.
const hasMoves = computed(() => (currentTree.value?.rootNodes.length ?? 0) > 0)
const pgnCopied = ref(false)
const copyPgn = async () => {
  const text = pgnOfTree(props.node.attrs.treeId, { markDiagrams: false, includeText: true })
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
    pgnCopied.value = true
    setTimeout(() => { pgnCopied.value = false }, 1500)
  } catch {
    alert(t('treeBlock.pgnCopyError'))
  }
}
const exportPgn = () => {
  const text = pgnOfTree(props.node.attrs.treeId, { markDiagrams: true, includeText: true })
  if (text) downloadPgn(text, pgnFileName('tree'))
}

// Taglia: istantanea + rimozione del blocco. L'albero resta nello store (come per l'eliminazione),
// quindi Ctrl+Z ripristina il blocco con i suoi dati.
const cutBlock = () => {
  const id = props.node.attrs.treeId
  if (!id || !treeStore.copyTree(id, 'cut')) return
  void writeTreeClipMarker()
  props.deleteNode()
}

// L'albero resta nello store (diventa orfano e viene ripulito al salvataggio): così Ctrl+Z ripristina anche i dati
const deleteBlock = () => {
  if (confirm(t('treeBlock.deleteConfirm'))) {
    props.deleteNode()
  }
}

// Porta in vista la mossa attiva di QUESTO albero. Un solo watcher per blocco, non uno per ogni mossa.
const contentEl = ref<HTMLElement | null>(null)

watch(
  [() => treeStore.activeTreeId, () => treeStore.activeNodeId],
  () => {
    if (!isActive.value || !treeStore.activeNodeId) return
    contentEl.value
      ?.querySelector('.chess-move-item.is-active')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
  },
  { flush: 'post' }   // dopo il render: la classe .is-active è già applicata
)
</script>

<style scoped>
.chess-tree-block-container {
  /* Padding (6px) e bordo (1px) stanno dentro il riquadro: li sottraiamo
     perché lo spazio visibile coincida con quello del PDF, dove non ci sono */
  margin-top: max(0px, calc(var(--variation-spacing, 4mm) - 7px));
  margin-bottom: max(0px, calc(var(--variation-spacing, 4mm) - 7px));
  display: block;
  position: relative;

  /* L'effetto allargamento: aggiungiamo spazio interno ma lo compensiamo 
     portando il riquadro all'esterno con i margini negativi */
  padding: 6px;
  margin-left: -7px;
  /* Sposta il riquadro a sinistra (-6px padding - 1px bordo) */
  margin-right: -7px;
  /* Sposta il riquadro a destra */

  border: 1px solid transparent;
  border-radius: 6px;
  transition: background-color 0.2s, border-color 0.2s;
}

/* Quando il mouse passa sopra il blocco intero della partita */
.chess-tree-block-container:hover {
  background-color: color-mix(in srgb, var(--t-accent-wash) 70%, transparent);
  border-color: color-mix(in srgb, var(--t-accent), #ffffff 80%);
}

/* Header comandi nascosto di base */
.block-header {
  display: none;
  position: absolute;
  top: -14px;
  right: 10px;
  background: var(--t-surface-bg);
  border: 1px solid var(--t-surface-border);
  border-radius: 6px;
  padding: 2px;
  align-items: center;
  gap: 2px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.12);
  z-index: 20;
}

/* Mostra l'header comandi solo all'hover */
.chess-tree-block-container:hover .block-header {
  display: flex;
}

.chess-tree-block-container.is-active-tree {
  background-color: var(--t-accent-wash, rgba(239, 246, 255, 0.4));
}

/* Stessa linea dei paragrafi (-12px), compensando il margin-left: -7px del blocco */
.chess-tree-block-container.is-active-tree::before {
  content: '';
  position: absolute;
  left: -5px;
  top: 0;
  bottom: 0;
  width: 3px;
  background-color: var(--t-accent, #3b82f6);
  border-radius: 2px;
}

/* Accanto a un diagramma a margine (FloatAwareHighlight, stesse regole dei paragrafi in BookEditor.vue):
   sfondo e barra non passano sotto il diagramma, il bordo dell'hover non lo attraversa */
.chess-tree-block-container.beside-float:hover,
.chess-tree-block-container.beside-float.is-active-tree {
  --bf-wash: var(--t-accent-wash, rgba(239, 246, 255, 0.4));
  border-color: transparent;
  background-color: transparent;
  background-image: linear-gradient(var(--bf-wash), var(--bf-wash)), linear-gradient(var(--bf-wash), var(--bf-wash));
  background-repeat: no-repeat;
  background-position: var(--bf-left) 0, 0 var(--bf-h);
  background-size: max(0px, calc(100% - var(--bf-left) - var(--bf-right))) var(--bf-h), 100% max(0px, calc(100% - var(--bf-h)));
}

.chess-tree-block-container.beside-float:hover:not(.is-active-tree) {
  --bf-wash: color-mix(in srgb, var(--t-accent-wash) 70%, transparent);
}

.chess-tree-block-container.beside-float.is-active-tree::before {
  --bf-bar: var(--t-accent, #3b82f6);
  width: calc(var(--bf-left) + 3px);
  background-color: transparent;
  background-image: linear-gradient(var(--bf-bar), var(--bf-bar)), linear-gradient(var(--bf-bar), var(--bf-bar));
  background-repeat: no-repeat;
  background-position: var(--bf-left) 0, 0 var(--bf-h);
  background-size: 3px var(--bf-h), 3px max(0px, calc(100% - var(--bf-h)));
  border-radius: 0;
}

.game-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 8px 0 6px;
  margin-right: 2px;
  border-right: 1px solid var(--t-surface-border);
  font-size: 0.75rem;
  font-family: ui-sans-serif, system-ui, sans-serif;
  font-weight: 500;
  color: var(--t-text-muted);
}

.game-title i {
  font-size: 11px;
  color: var(--t-accent);
}

.action-btn,
.delete-btn {
  min-width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: var(--t-text-muted);
  font-size: 0.75rem;
  font-weight: 600;
  font-family: ui-sans-serif, system-ui, sans-serif;
  cursor: pointer;
  transition: background-color 0.12s, color 0.12s;
}

.action-btn:hover {
  background-color: var(--t-surface-hover);
  color: var(--t-text);
}

.delete-btn:hover {
  background-color: color-mix(in srgb, #dc2626 14%, transparent);
  color: #dc2626;
}

.block-content {
  padding: 0;
  line-height: 1.6;
  font-family: Lora, Georgia, Cambria, serif;
}

/* Riquadri con bordo dentro il blocco (segnaposto, intestazione PGN): flow-root li fa restringere
   accanto a un diagramma a margine, altrimenti sarebbero larghi quanto il foglio e il bordo
   passerebbe sotto il diagramma */
.empty-tree-placeholder,
.tree-pgn-header {
  display: flow-root;
}

.empty-tree-placeholder {
  color: #9ca3af;
  font-style: italic;
  font-size: 0.95rem;
  padding: 8px;
  border: 1px dashed #cbd5e1;
  border-radius: 4px;
}

.chess-tree-block-container.is-pgn-target {
  outline: 2px dashed var(--t-accent, #3b82f6);
  outline-offset: 3px;
  background-color: var(--t-accent-tint, rgba(59, 130, 246, 0.05));
}

.pgn-target-badge {
  display: inline-block;
  margin: 0 0 6px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--t-accent-soft, #dbeafe);
  color: var(--t-accent-text, #1d4ed8);
  font: 600 11px ui-sans-serif, system-ui, sans-serif;
  user-select: none;
}

.empty-tree-placeholder.is-orphan {
  color: #b91c1c;
  border-color: #fca5a5;
  background-color: #fef2f2;
}

/* Intestazione ricavata dai tag PGN (le stesse classi hanno le regole di stampa in pdf-print.css) */
.tree-pgn-header {
  margin: 0 0 6px;
  padding: 0 0 4px;
  border-bottom: 1px solid #d4d4d4;
  font-family: Lora, Georgia, Cambria, serif;
  user-select: none;
}

.tph-main {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  font-weight: 700;
  font-size: 11pt;
  color: #171717;
}

.tph-result {
  white-space: nowrap;
}

.tph-event {
  font-size: 9.5pt;
  color: #525252;
}

.tph-opening {
  font-size: 9.5pt;
  font-style: italic;
  color: #525252;
}

/* Stesso aspetto delle parentesi di ChessMoveRenderer */
.tree-closers {
  font-weight: normal;
  color: #111827;
}

/* Stampa dal browser: il PDF del libro non riceve gli stili scoped e usa pdf-print.css */
@media print {
  .chess-tree-block-container {
    padding: 0 !important;
    margin-left: 0 !important;
    margin-right: 0 !important;
    border: none !important;
    background-color: transparent !important;
  }

  .chess-tree-block-container::before {
    display: none !important;
  }


  .block-header {
    display: none !important;
  }
}
</style>
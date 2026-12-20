<template>
  <!-- Menu «Riquadro»: fuori da un riquadro lo inserisce (o racchiude il testo selezionato), dentro lo modifica -->
  <ToolbarMenu :title="t('box.menu')" :active="!!box" :disabled="!canEdit" panel-class="w-64 py-1">
    <template #button><i class="fa-solid fa-note-sticky"></i></template>
    <template #default="{ close }">
      <p :class="heading">{{ t('box.look') }}</p>
      <div class="grid grid-cols-2 gap-1.5 px-3 pb-1.5">
        <button v-for="l in BOX_LOOKS" :key="l.id" type="button" @mousedown.prevent @click="choose({ look: l.id })"
          :aria-pressed="style.look === l.id" :class="[option, style.look === l.id ? optionOn : '']">
          <span class="box-sample" :data-look="l.id" :data-color="sampleColor(l.id)" aria-hidden="true"></span>
          {{ t(l.label) }}
        </button>
      </div>

      <p :class="heading">{{ t('box.color') }}</p>
      <div class="flex items-center gap-1 px-3 pb-2">
        <button v-for="c in BOX_COLORS" :key="c.id" type="button" @mousedown.prevent @click="choose({ color: c.id })"
          v-tooltip="t(c.label)" :aria-label="t(c.label)" :aria-pressed="style.color === c.id"
          :class="[swatch, style.color === c.id ? optionOn : '']">
          <span class="box-sample" data-look="frame" :data-color="c.id" aria-hidden="true"></span>
        </button>
      </div>

      <div :class="divider"></div>
      <template v-if="!box">
        <button role="menuitem" :class="item" class="font-semibold" @mousedown.prevent
          @click="run(insertTextBox(style)); close()">
          <i class="fa-solid fa-plus w-4 text-center text-neutral-500"></i>
          {{ canWrap ? t('box.wrap') : t('box.insert') }}
        </button>
        <p v-if="hasSelection && !canWrap" class="px-3 pb-1 text-[11px] text-neutral-500 leading-snug">{{ t('box.cannotWrap') }}</p>
      </template>

      <template v-else>
        <button role="menuitem" :class="item" @mousedown.prevent @click="run(toggleBoxTitle); close()">
          <i class="fa-solid fa-heading w-4 text-center text-neutral-500"></i> {{ t('box.title') }}
          <i v-if="hasTitle" class="fa-solid fa-check ml-auto text-[10px]"></i>
        </button>
        <button role="menuitem" :class="item" @mousedown.prevent @click="run(paragraphBesideBox('before')); close()">
          <i class="fa-solid fa-arrow-up w-4 text-center text-neutral-500"></i> {{ t('box.writeAbove') }}
        </button>
        <button role="menuitem" :class="item" @mousedown.prevent @click="run(paragraphBesideBox('after')); close()">
          <i class="fa-solid fa-arrow-down w-4 text-center text-neutral-500"></i> {{ t('box.writeBelow') }}
        </button>
        <button role="menuitem" :class="item" @mousedown.prevent @click="run(unwrapTextBox(toDiagram)); close()">
          <i class="fa-regular fa-square-minus w-4 text-center text-neutral-500"></i> {{ t('box.unwrap') }}
        </button>

        <div :class="divider"></div>
        <button role="menuitem" :class="item" class="text-red-600" @mousedown.prevent @click="close(); deleteBox()">
          <i class="fa-solid fa-trash-can w-4 text-center"></i> {{ t('box.delete') }}
        </button>
      </template>
    </template>
  </ToolbarMenu>
</template>

<script lang="ts">
import { ref } from 'vue'
import { DEFAULT_BOX_STYLE, type BoxStyle } from '../../utils/textBox'

// Ultimo stile scelto: i riquadri nuovi lo ripropongono, così quelli di un libro restano uguali tra loro
const lastStyle = ref<BoxStyle>({ ...DEFAULT_BOX_STYLE })
</script>

<script setup lang="ts">
import { computed } from 'vue'
import type { Editor } from '@tiptap/vue-3'
import type { Command } from '@tiptap/pm/state'
import type { Node as PMNode } from '@tiptap/pm/model'
import ToolbarMenu from './ToolbarMenu.vue'
import { useChessBookStore } from '../../stores/chessBookStore'
import { isContentSection } from '../../utils/sectionOrder'
import { newDiagramNode } from '../../utils/diagramDefaults'
import { treeIdsInDoc } from '../../utils/editorDoc'
import { vTooltip } from '../../directives/tooltip'
import {
  BOX_COLORS, BOX_LOOKS, boxAt, changeBoxStyle, deleteTextBox, insertTextBox, paragraphBesideBox, setBoxStyle,
  toggleBoxTitle, unwrapTextBox, wrapRange, type BoxLook,
} from '../../utils/textBox'
import { t } from '../../i18n'

const props = defineProps<{ editor: Editor }>()

const heading = 'px-3 pt-1.5 pb-1 text-[11px] font-semibold text-neutral-500'
const item = 'w-full text-left px-3 py-1.5 text-xs flex items-center gap-2 hover:bg-neutral-100'
const divider = 'h-px bg-neutral-200 my-1'
const option = 'flex items-center gap-2 px-1.5 py-1 text-[11px] text-left rounded border border-neutral-200 text-neutral-700 hover:bg-neutral-100'
const optionOn = 'ring-2 ring-neutral-800'
const swatch = 'rounded p-0.5 hover:ring-1 hover:ring-neutral-500'

// Dallo store, non da editor.isEditable, che non è reattivo (come in TableMenu)
const store = useChessBookStore()
const canEdit = computed(() => !store.isLocked && isContentSection(store.activeSectionInfo?.type))

const box = computed(() => boxAt(props.editor.state.selection.$from))
const hasTitle = computed(() => box.value?.node.firstChild?.type.name === 'textBoxTitle')
const hasSelection = computed(() => !props.editor.state.selection.empty)
const canWrap = computed(() => !!wrapRange(props.editor.state))
const style = computed<BoxStyle>(() => (box.value ? box.value.node.attrs as BoxStyle : lastStyle.value))

const run = (command: Command) => {
  if (!canEdit.value) return
  props.editor.view.focus()
  command(props.editor.state, props.editor.view.dispatch)
}

// Come per un albero da solo, le mosse non si eliminano senza conferma
const deleteBox = () => {
  if (box.value && treeIdsInDoc(box.value.node).length && !confirm(t('box.deleteConfirm'))) return
  run(deleteTextBox)
}

// Dentro un riquadro cambia subito il suo aspetto; fuori prepara quello del prossimo
const choose = (change: Partial<BoxStyle>) => {
  const { look, color } = changeBoxStyle(style.value, change)
  lastStyle.value = { look, color }
  if (box.value) run(setBoxStyle({ look, color }))
}

// Il campione del «solo fondo» in bianco sarebbe invisibile
const sampleColor = (look: BoxLook) => (look === 'plain' && style.value.color === 'white' ? 'grey' : style.value.color)

// Fuori dal riquadro il diagramma conserva la misura (nei diagrammi del testo la media si salva come null)
const toDiagram = ({ attrs }: PMNode) => {
  const diagram = newDiagramNode(store.metadata, attrs.fen, { flipped: attrs.flipped, shapes: attrs.shapes })
  diagram.attrs.size = attrs.size === 'medium' ? null : attrs.size
  return props.editor.schema.nodeFromJSON(diagram)
}
</script>

<style scoped>
/* Campione: le stesse variabili dei riquadri (book-typography.css), in piccolo */
.box-sample {
  display: block;
  flex-shrink: 0;
  width: 24px;
  height: 18px;
  background: var(--box-bg);
}
.box-sample[data-look="frame"] { border: 1px solid var(--box-edge); }
.box-sample[data-look="bar"] { border-left: 4px solid var(--box-edge); }
.box-sample[data-look="double"] { border: 3px double var(--box-edge); }
</style>

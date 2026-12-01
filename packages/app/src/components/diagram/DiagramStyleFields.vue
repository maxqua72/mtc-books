<template>
  <!-- Opzioni dello stile dei diagrammi: le stesse per libro, capitolo e singolo diagramma.
       Nel capitolo e nel diagramma ogni opzione può restare «Come il libro» / «Come il capitolo». -->
  <fieldset :disabled="disabled" class="space-y-3 border-0 p-0 m-0 min-w-0">
    <div v-for="group in visibleGroups" :key="group.title">
      <p class="text-[11px] font-semibold text-neutral-500 mb-1.5">{{ group.title }}</p>
      <div class="grid grid-cols-2 gap-x-3 gap-y-2">
        <div v-for="f in group.fields" :key="f.key" :class="{ 'col-span-2': f.wide }">
          <label :for="`${uid}-${f.key}`" class="block text-[11px] text-neutral-500 mb-1">{{ f.label }}</label>
          <input v-if="f.key === 'numberPrefix'" :id="`${uid}-${f.key}`" type="text" :maxlength="NUMBER_PREFIX_MAX"
            :value="current.numberPrefix ?? ''" :placeholder="inherit === 'none' ? '' : parentStyle.numberPrefix"
            @change="setPrefix(($event.target as HTMLInputElement).value)" :class="control" />
          <p v-if="f.key === 'numberPrefix' && inherit !== 'none'" class="text-[11px] text-neutral-400 mt-0.5">
            Vuoto: {{ inheritLabel.toLowerCase() }}.
          </p>
          <select v-else :id="`${uid}-${f.key}`" :value="selectValue(f.key)" :class="control"
            @change="setValue(f.key, ($event.target as HTMLSelectElement).value)">
            <option v-if="inherit !== 'none'" :value="INHERIT">{{ inheritLabel }} ({{ optionLabel(f, parentValue(f.key)) }})</option>
            <option v-for="o in f.options" :key="o.value" :value="o.value">{{ o.label }}</option>
          </select>
        </div>
      </div>
    </div>
  </fieldset>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue'
import {
  NUMBER_PREFIX_MAX, STYLE_LABELS, cleanDiagramStyle, cleanPrefix,
  type BookDiagramStyle, type BookDiagramStyleOverrides,
} from '../../utils/diagramStyle'

const props = withDefaults(defineProps<{
  /** Valori impostati a questo livello (le opzioni assenti si ereditano) */
  modelValue: BookDiagramStyleOverrides | null | undefined
  /** none = libro (nessuna eredità); book = capitolo; chapter = singolo diagramma */
  inherit: 'none' | 'book' | 'chapter'
  /** Stile del livello sopra: valori ereditati e anteprima dell'opzione «Come…» */
  parentStyle: BookDiagramStyle
  showFormat?: boolean
  showNumbering?: boolean
  disabled?: boolean
}>(), { showFormat: false, showNumbering: true, disabled: false })

const emit = defineEmits<{ (e: 'update:modelValue', value: BookDiagramStyleOverrides): void }>()

const uid = useId()
const INHERIT = '__inherit'
const control = 'w-full border border-neutral-200 rounded-lg px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 bg-white disabled:opacity-60'
const inheritLabel = computed(() => props.inherit === 'chapter' ? 'Come il capitolo' : 'Come il libro')

type Key = keyof BookDiagramStyle
interface Field { key: Key; label: string; options: { value: string; label: string }[]; wide?: boolean }

const YES_NO = [{ value: 'true', label: 'Sì' }, { value: 'false', label: 'No' }]
const choices = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }))

const current = computed<BookDiagramStyleOverrides>(() => props.modelValue ?? {})
/** Stile effettivo a questo livello: decide quali opzioni contano */
const effective = computed<BookDiagramStyle>(() => ({ ...props.parentStyle, ...current.value }))

const visibleGroups = computed(() => {
  const e = effective.value
  const numbering: Field[] = !props.showNumbering ? [] : [
    { key: 'numbered', label: 'Numerato', options: YES_NO },
    ...(e.numbered ? [
      { key: 'numberPosition' as Key, label: 'Posizione del numero', options: choices(STYLE_LABELS.numberPosition) },
      e.numberPosition === 'top'
        ? { key: 'numberPrefix' as Key, label: 'Testo prima del numero', options: [] }
        : { key: 'numberLook' as Key, label: 'Aspetto del numero', options: choices(STYLE_LABELS.numberLook) },
      ...(props.showFormat ? [{ key: 'numberFormat' as Key, label: 'Formato del numero', options: choices(STYLE_LABELS.numberFormat), wide: true }] : []),
    ] : []),
  ]
  const turn: Field[] = [
    { key: 'turnShow', label: 'Mostra chi muove', options: YES_NO },
    ...(e.turnShow ? [
      { key: 'turnShape' as Key, label: 'Forma', options: choices(STYLE_LABELS.turnShape) },
      { key: 'turnSide' as Key, label: 'Lato', options: choices(STYLE_LABELS.turnSide) },
      { key: 'turnHeight' as Key, label: 'Altezza', options: choices(STYLE_LABELS.turnHeight) },
    ] : []),
  ]
  return [
    { title: 'Numerazione', fields: numbering },
    { title: 'Tratto', fields: turn },
    { title: 'Scacchiera', fields: [{ key: 'coordinates' as Key, label: 'Coordinate', options: YES_NO }] },
  ].filter(g => g.fields.length)
})

const parentValue = (key: Key) => String(props.parentStyle[key])
const optionLabel = (f: Field, value: string) => f.options.find(o => o.value === value)?.label ?? value
const selectValue = (key: Key) => key in current.value ? String(current.value[key]) : (props.inherit === 'none' ? String(props.parentStyle[key]) : INHERIT)

const emitWith = (key: Key, value: unknown) => {
  const next: Record<string, unknown> = { ...current.value }
  if (value === undefined) delete next[key]
  else next[key] = value
  emit('update:modelValue', cleanDiagramStyle(next, props.showFormat))
}

const setValue = (key: Key, raw: string) => {
  if (raw === INHERIT) return emitWith(key, undefined)
  emitWith(key, raw === 'true' ? true : raw === 'false' ? false : raw)
}

// Nel libro il testo può essere vuoto (solo il numero); nel capitolo e nel diagramma vuoto = eredita
const setPrefix = (raw: string) => {
  const value = cleanPrefix(raw)
  emitWith('numberPrefix', value || props.inherit === 'none' ? value : undefined)
}
</script>
